#!/usr/bin/env python3
"""
🤖 Microservice IA — Détection de Fraude
=========================================
Flask API qui expose la logique de text_extractor.py
via un endpoint REST consommé par Spring Boot.

Démarrage :
  pip install flask openai pymupdf python-docx
  export OPENROUTER_API_KEY=sk-...
  python flask_service.py

Endpoint :
  POST /analyser   → reçoit les copies, retourne le rapport JSON
  GET  /health     → vérification que le service tourne
"""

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
VISION_MODEL        = "openrouter/free"
TEXT_MODEL          = "openrouter/free"

FRAUD_LEVELS = {
    (0,  30):  "🟢 Very Low",
    (30, 55):  "🟡 Low",
    (55, 70):  "🟠 Moderate",
    (70, 85):  "🔴 High",
    (85, 101): "🚨 Very High",
}

# ── Helpers (repris de text_extractor.py) ────────────────────────────────────

def get_client() -> OpenAI:
    key ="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"
    if not key:
        raise RuntimeError("OPENROUTER_API_KEY manquant dans les variables d'environnement")
    return OpenAI(api_key=key, base_url=OPENROUTER_BASE_URL)


def fraud_label(score: int) -> str:
    for (lo, hi), label in FRAUD_LEVELS.items():
        if lo <= score < hi:
            return label
    return "❓ Unknown"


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


def normalize_path(chemin: str) -> Path:
    """
    Normalise un chemin pour qu'il fonctionne quel que soit l'OS d'origine.
    Gère les chemins Windows (C:\\Users\\...) reçus sur Linux et vice-versa.
    """
    chemin = chemin.strip()
    chemin = chemin.replace("\\", "/")
    # Strip Windows drive letter (e.g. "C:/") when running on Linux
    if os.name != "nt" and re.match(r'^[A-Za-z]:/', chemin):
        chemin = chemin[2:]
    return Path(os.path.normpath(chemin))


def extract_text(nom: str, chemin: str, contenu: str, client: OpenAI) -> str:
    """
    Extrait le texte d'une copie.
    Priorité : fichier sur disque → contenu fourni par Spring → vide
    """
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
                    "This is a student's exam answer sheet. "
                    "Extract ALL the written text exactly as it appears — "
                    "including every answer, sentence, and word. "
                    "Preserve the order. Do not summarize. Output raw text only."
                )
                pages = pdf_to_images_b64(path)
                all_text = []
                for img_b64, mime in pages:
                    resp = client.chat.completions.create(
                        model=VISION_MODEL,
                        messages=[{"role": "user", "content": [
                            {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{img_b64}"}},
                            {"type": "text", "text": prompt}
                        ]}]
                    )
                    all_text.append(resp.choices[0].message.content)
                text = "\n\n".join(all_text)
                if text.strip():
                    return text

            elif ext in (".jpg", ".jpeg", ".png", ".gif", ".webp"):
                prompt = (
                    "This is a student's exam answer sheet. "
                    "Extract ALL the written text exactly as it appears — "
                    "including every answer, sentence, and word. "
                    "Preserve the order. Do not summarize. Output raw text only."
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


def compare_pair(nom_a: str, texte_a: str, copie_a_id: str,
                 nom_b: str, texte_b: str, copie_b_id: str,
                 client: OpenAI) -> dict:
    """Compare deux copies et retourne un dict de résultats."""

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
  "verdict": "<un paragraphe de conclusion en français>",
  "most_suspicious_sections": "<texte suspect correspondant ou 'Aucun'>"
}}"""

    resp = client.chat.completions.create(
        model=TEXT_MODEL,
        messages=[{"role": "user", "content": prompt}]
    )

    raw = resp.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    try:
        result = json.loads(raw)
    except json.JSONDecodeError:
        result = {
            "similarity_score": 0,
            "fraud_indicators": ["Impossible de parser la réponse IA."],
            "unique_differences": [],
            "verdict": raw,
            "most_suspicious_sections": "None"
        }

    score = result.get("similarity_score", 0)
    result["etudiantA"]           = nom_a
    result["etudiantB"]           = nom_b
    result["copieAId"]            = int(copie_a_id) if copie_a_id else None
    result["copieBId"]            = int(copie_b_id) if copie_b_id else None
    result["niveauRisque"]        = fraud_label(score)
    result["similarityScore"]     = score

    return result


# ── Endpoints Flask ───────────────────────────────────────────────────────────

@app.route("/health", methods=["GET"])
def health():
    """Vérification que le service tourne."""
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
        textes[cid] = extract_text(nom, chemin, contenu, client)
        app.logger.info(f"  ✅ {nom} — {len(textes[cid])} caractères extraits")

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
    print("🚀 Microservice IA démarré sur http://localhost:5000")
    print("   Endpoints : POST /analyser  |  GET /health")
    app.run(host="0.0.0.0", port=5000, debug=False)
