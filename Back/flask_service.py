#!/usr/bin/env python3

import os
import re
import sys
import json
import base64
from pathlib import Path
from itertools import combinations
from datetime import datetime

from flask import Flask, request, jsonify

# ── Auto-install si nécessaire ────────────────────────────────────────────────
def install(pkg):
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", pkg, "-q"])

try:
    from openai import OpenAI
except ImportError:
    install("openai"); from openai import OpenAI

try:
    import fitz
except ImportError:
    install("pymupdf"); import fitz

try:
    import docx as python_docx
except ImportError:
    install("python-docx"); import docx as python_docx

# ─────────────────────────────────────────────────────────────────────────────

app = Flask(__name__)

OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
VISION_MODEL        = "nvidia/nemotron-3.5-super-vl:free"
TEXT_MODEL          = "nvidia/nemotron-3.5-super-vl:free"

FRAUD_LEVELS = {
    (0,  30):  "🟢 Très faible",
    (30, 55):  "🟡 Faible",
    (55, 70):  "🟠 Modérée",
    (70, 85):  "🔴 Élevée",
    (85, 101): "🚨 Très élevée",
}

# ── fonctions utilitaires (repris de text_extractor.py) ────────────────────────────────────

def get_client() -> OpenAI:
    # Priorité au .env local : la variable d'environnement shell peut pointer
    # vers un autre workspace dont les guardrails bloquent nos modèles.
    key = None
    env_file = Path(__file__).resolve().parent / ".env"
    if env_file.exists():
        for line in env_file.read_text().splitlines():
            if line.startswith("OPENROUTER_API_KEY="):
                key = line.split("=", 1)[1].strip()
                break
    if not key:
        key = os.getenv("OPENROUTER_API_KEY")
    if not key:
        raise RuntimeError("OPENROUTER_API_KEY manquant dans les variables d'environnement")
    return OpenAI(api_key=key, base_url=OPENROUTER_BASE_URL)


def fraud_label(score: int) -> str:
    for (lo, hi), label in FRAUD_LEVELS.items():
        if lo <= score < hi:
            return label
    return "Inconnu"


def image_to_base64(path: Path) -> tuple[str, str]:
    ext = path.suffix.lower()
    mime_map = {".jpg": "image/jpeg", ".jpeg": "image/jpeg",
                ".png": "image/png", ".gif": "image/gif", ".webp": "image/webp"}
    mime = mime_map.get(ext, "image/png")
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode(), mime


def pdf_to_images_b64(path: Path) -> list[tuple[str, str]]:
    doc = fitz.open(str(path))
    pages = []
    for page in doc:
        pix = page.get_pixmap(dpi=150)
        pages.append((base64.b64encode(pix.tobytes("png")).decode(), "image/png"))
    doc.close()
    return pages


def extract_docx_text(path: Path) -> str:
    d = python_docx.Document(str(path))
    lines = [p.text for p in d.paragraphs if p.text.strip()]
    for table in d.tables:
        for row in table.rows:
            row_text = " | ".join(c.text.strip() for c in row.cells if c.text.strip())
            if row_text:
                lines.append(row_text)
    return "\n".join(lines)


def normalize_path(chemin: str) -> Path:        # cette fonction gère les chemins Windows reçus sur Linux et vice-versa
    chemin = chemin.strip()
    chemin = chemin.replace("\\", "/")
    # supprimer le drive letter Windows s'il est présent sur un système Unix (ex: "C:/uploads/copie1.pdf" → "/uploads/copie1.pdf")
    if os.name != "nt" and re.match(r'^[A-Za-z]:/', chemin):
        chemin = chemin[2:]
    return Path(os.path.normpath(chemin))


def extract_text(nom: str, chemin: str, contenu: str, client: OpenAI) -> str:  #
    if chemin:
        path = normalize_path(chemin)
        app.logger.info(f"Chemin reçu: '{chemin}' → normalisé: '{path}'")
        if path.exists():
            ext = path.suffix.lower()

            if ext == ".docx":
                text = extract_docx_text(path)
                if text.strip():
                    return text

            elif ext == ".pdf":
                prompt = (
                    "Ceci est une copie de réponses d’un étudiant à un examen. "
                    "Extrayez TOUT le texte écrit exactement tel qu’il apparaît  "
                    "y compris chaque réponse, phrase et mot. "
                    "Conservez l’ordre. Ne faites aucun résumé. Renvoyez uniquement le texte brut."
                )
                pages = pdf_to_images_b64(path)
                all_text = []
                for img_b64, mime in pages:
                    resp = client.chat.completions.create(
                        model=VISION_MODEL,
                        messages=[{"role": "user", "content": [
                            {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{img_b64}"}},
                            {"type": "text", "text": prompt}
                        ]}],
                        extra_body={"reasoning": {"exclude": True}}
                    )
                    all_text.append(resp.choices[0].message.content or "")
                text = "\n\n".join(all_text)
                if text.strip():
                    return text

            elif ext in (".jpg", ".jpeg", ".png", ".gif", ".webp"):
                prompt = (
                    "Ceci est une copie de réponses d’un étudiant à un examen. "
                    "Extrayez TOUT le texte écrit exactement tel qu’il apparaît — "
                    "y compris chaque réponse, phrase et mot. "
                    "Conservez l’ordre. Ne faites aucun résumé. Renvoyez uniquement le texte brut."
                )
                img_b64, mime = image_to_base64(path)
                resp = client.chat.completions.create(
                    model=VISION_MODEL,
                    messages=[{"role": "user", "content": [
                        {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{img_b64}"}},
                        {"type": "text", "text": prompt}
                    ]}]
                )
                text = resp.choices[0].message.content
                if text.strip():
                    return text

            else:
                app.logger.warning(f"Extension non supportée : {ext} pour {chemin}")
        else:
            app.logger.warning(f"Fichier introuvable : {chemin}")

    if contenu and contenu.strip():
        return contenu.strip()

    return ""

def extraire_json(raw: str):
    """Extrait et parse le JSON renvoyé par l'IA. Retourne None si invalide/tronqué."""
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        # JSON tronqué (finish_reason=length) : on ferme les guillemets /
        # crochets / accolades encore ouverts avant d'abandonner.
        balance = []
        in_str = False
        esc = False
        for ch in raw:
            if esc:
                esc = False
                continue
            if ch == "\\":
                esc = True
                continue
            if ch == '"':
                in_str = not in_str
            elif not in_str:
                if ch in "[{":
                    balance.append("}" if ch == "{" else "]")
                elif ch in "]}" and balance:
                    balance.pop()
        complet = raw
        if in_str:
            complet += '"'
        while balance:
            complet += balance.pop()
        try:
            return json.loads(complet)
        except json.JSONDecodeError:
            return None


#   Compare deux copies et retourne un dict de résultats
def compare_pair(nom_a: str, texte_a: str, copie_a_id: str, nom_b: str, texte_b: str, copie_b_id: str, client: OpenAI) -> dict:

    prompt = f"""Tu es un expert en détection de fraude académique.

Voici les réponses extraites de deux examens d'étudiants. Analyse-les attentivement et détermine la probabilité que l'un ait copié sur l'autre.

=== Examen de {nom_a} ===
{texte_a[:3000]}

=== Examen de {nom_b} ===
{texte_b[:3000]}

Réponds UNIQUEMENT avec un objet JSON valide dans ce format exact (pas de markdown, pas d'explication en dehors du JSON). Tous les textes doivent être en français :
{{
  "similarity_score": <entier 0-100>,
  "fraud_indicators": ["<exemple>", "<exemple>"],
  "unique_differences": ["<différence>", "<différence>"],
  "verdict": "<2 phrases de conclusion en français, PAS plus>",
  "most_suspicious_sections": "<texte suspect correspondant ou 'Aucun'>"
}}"""

    # Le modèle (gratuit) raisonne parfois malgré "reasoning.exclude" et épuise
    # le budget de tokens avant de finir d'écrire le JSON → contenu vide OU tronqué
    # (finish_reason=length). On réessaie avec un budget plus large tant que la
    # réponse n'est pas un JSON valide et complet.
    raw = ""
    result = None
    try:
        for max_tokens in (4000, 8000, 16000):
            resp = client.chat.completions.create(
                model=TEXT_MODEL,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=max_tokens,
                extra_body={"reasoning": {"exclude": True}},
            )
            raw = ((resp.choices[0].message.content) or "").strip()
            if not raw:
                app.logger.warning(
                    f"Réponse IA vide (finish_reason={resp.choices[0].finish_reason}), retry à max_tokens plus grand..."
                )
                continue
            candidat = extraire_json(raw)
            if candidat is not None:
                result = candidat
                break
            app.logger.warning(f"JSON IA tronqué/invalide (finish_reason={resp.choices[0].finish_reason}), retry...")
    except Exception as e:
        app.logger.error(f"Erreur OpenRouter pendant la comparaison : {e}")
        return {
            "similarity_score": 0,
            "fraud_indicators": ["Analyse IA indisponible temporairement."],
            "unique_differences": [],
            "verdict": "Le fournisseur IA n'a pas pu répondre. Veuillez relancer l'analyse.",
            "most_suspicious_sections": "Aucun",
            "etudiantA": nom_a,
            "etudiantB": nom_b,
            "copieAId": int(copie_a_id) if copie_a_id else None,
            "copieBId": int(copie_b_id) if copie_b_id else None,
            "niveauRisque": fraud_label(0),
            "similarityScore": 0,
        }

    if result is None:
        # Tous les essais ont échoué : dernière tentative de sauvetage du texte brut
        result = {
            "similarity_score": 0,
            "fraud_indicators": ["Impossible de parser la réponse IA."],
            "unique_differences": [],
            "verdict": raw or "Réponse IA vide.",
            "most_suspicious_sections": "Aucun"
        }

    score = result.get("similarity_score", 0)
    result["etudiantA"]              = nom_a
    result["etudiantB"]              = nom_b
    result["copieAId"]               = int(copie_a_id) if copie_a_id else None
    result["copieBId"]               = int(copie_b_id) if copie_b_id else None
    result["niveauRisque"]           = fraud_label(score)
    result["similarityScore"]        = score
    result["fraudIndicators"]        = result.get("fraud_indicators", [])
    result["uniqueDifferences"]      = result.get("unique_differences", [])
    result["mostSuspiciousSections"] = result.get("most_suspicious_sections", "")

    return result


# ── Endpoints Flask ───────────────────────────────────────────────────────────

@app.route("/health", methods=["GET"])      #    pour vérification que le service tourne
def health():
    return jsonify({"statut": "ok", "service": "Détection de Fraude IA", "heure": datetime.now().isoformat()})


@app.route("/analyser", methods=["POST"])
def analyser():
    """
    Reçoit de Spring Boot :
    {
      "examen_id": 42,
      "examen_titre": "Examen Final",
      "copies": [
        {
          "copie_id": "1",
          "etudiant_id": "10",
          "nom": "Ali Ben Salah",
          "chemin": "/uploads/copie1.pdf",
          "contenu": "texte déjà extrait (optionnel)"
        },
        ...
      ]
    }

    Retourne :
    {
      "examenId": 42,
      "titreExamen": "Examen Final",
      "dateAnalyse": "...",
      "nombreCopiesAnalysees": 3,
      "nombrePairesComparees": 3,
      "nombrePairesArisque": 1,
      "resultats": [ { ...ResultatPaireDTO... }, ... ]
    }
    """
    data = request.get_json(force=True)
    if not data:
        return jsonify({"erreur": "Corps JSON manquant"}), 400

    examen_id    = data.get("examen_id")
    examen_titre = data.get("examen_titre", "")
    copies_raw   = data.get("copies", [])

    if len(copies_raw) < 2:
        return jsonify({"erreur": "Au moins 2 copies sont requises"}), 400

    try:
        client = get_client()
    except RuntimeError as e:
        return jsonify({"erreur": str(e)}), 500

    # ── Étape 1 : Extraction de texte ─────────────────────────────────────────
    app.logger.info(f"Extraction du texte pour {len(copies_raw)} copies...")
    textes = {}   # copie_id → texte
    noms   = {}   # copie_id → nom étudiant

    for c in copies_raw:
        cid     = c.get("copie_id", "?")
        nom     = c.get("nom", f"Étudiant_{cid}")
        chemin  = c.get("chemin", "")
        contenu = c.get("contenu", "")

        noms[cid] = nom
        try:
            textes[cid] = extract_text(nom, chemin, contenu, client)
        except Exception as e:
            app.logger.error(f"   Erreur extraction pour {nom}: {e}")
            return jsonify({"erreur": f"Erreur lors de l'extraction du texte pour {nom}: {str(e)}"}), 500
        app.logger.info(f"   {nom} — {len(textes[cid])} caractères extraits")

    # ── Étape 2 : Comparaison pairwise ────────────────────────────────────────
    ids = list(textes.keys())
    paires = list(combinations(ids, 2))
    app.logger.info(f"Comparaison de {len(paires)} paire(s)...")

    resultats = []
    nb_a_risque = 0

    for id_a, id_b in paires:
        res = compare_pair(
            noms[id_a], textes[id_a], id_a,
            noms[id_b], textes[id_b], id_b,
            client
        )
        resultats.append(res)
        if res.get("similarity_score", 0) >= 70:
            nb_a_risque += 1
        app.logger.info(f"  {noms[id_a]} vs {noms[id_b]} → {res.get('similarity_score')}%")

    # ── Réponse finale ────────────────────────────────────────────────────────
    max_score = max((r.get("similarity_score", 0) for r in resultats), default=0)

    rapport = {
        "examenId":              examen_id,
        "titreExamen":           examen_titre,
        "dateAnalyse":           datetime.now().isoformat(),
        "nombreCopiesAnalysees": len(copies_raw),
        "nombrePairesComparees": len(paires),
        "nombrePairesArisque":   nb_a_risque,
        "similariteMaximale":    max_score,
        "resultats":             resultats
    }

    return jsonify(rapport), 200


# ── Lancement ─────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("   Microservice IA démarré sur http://localhost:5000")
    print("   Endpoints : POST /analyser  |  GET /health")
    app.run(host="0.0.0.0", port=5000, debug=False)
