#!/usr/bin/env python3


import os
import sys
import base64
import mimetypes
import json
from pathlib import Path
from itertools import combinations
from datetime import datetime

# installer les dependances automatiquement
def install(pkg):
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", pkg, "-q"])

try:
    from openai import OpenAI
except ImportError:
    print("Installing openai..."); install("openai")
    from openai import OpenAI

try:
    import fitz
except ImportError:
    print("Installing pymupdf..."); install("pymupdf")
    import fitz

try:
    import docx
except ImportError:
    print("Installing python-docx..."); install("python-docx")
    import docx


OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
VISION_MODEL        = "openrouter/free"   # selectionner le model visuel gratuit disponible depuis open router
TEXT_MODEL          = "openrouter/free"   # selectionner le model textuel gratuit disponible depuis open router
SUPPORTED_EXT       = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf", ".docx"} 

FRAUD_LEVELS = {                     # définition des niveaux de similarité
    (0,  30):  ("🟢 Très faible",   "Aucune similarité significative détectée."),
    (30, 55):  ("🟡 Faible",        "Similarités mineures, probablement coïncidentielles."),
    (55, 70):  ("🟠 Modérée",       "Similarités notables. À vérifier manuellement."),
    (70, 85):  ("🔴 Élevée",        "Fortes similarités. Copie probable."),
    (85, 101): ("🚨 Très élevée",   "Extrêmement similaire. Forte preuve de fraude."),
}


# fonctions utilitaires

def get_api_key() -> str:
    # essaye de charger la clé API depuis le fichier .env local
    env_file = Path(__file__).parent / ".env"          #cherche le fichier dans le dossier du script
    if env_file.exists():                              # si existe il lit ligne par ligne et essaye de trouver la clé
        for line in env_file.read_text().splitlines():
            line = line.strip()                         # supprime les espaces inutiles pour éviter les erreurs 
            if line.startswith("OPENROUTER_API_KEY=") and not line.startswith("#"):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
                if key:
                    print(" Clé recharché depuis le fichier .env ")
                    return key

    # si pas trouvé il le recherche depuis les variables d'environnement de systeme
    key = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if not key:
        print("❌ Clé OPENROUTER_API_KEY pas trouvé ni dans .env ni dans les variables d'environnement.")
        sys.exit(1)
    return key


def fraud_label(score: int) -> tuple[str, str]:   #cette fonction prend un score de similarité et retourne une etiquette depuis les etiquettes deja definis dans le dictionnaire FRAUD_LEVELS
    for (lo, hi), result in FRAUD_LEVELS.items():
        if lo <= score < hi:
            return result
    return ("inconnu", "")


def image_to_base64(path: Path) -> tuple[str, str]:
    ext = path.suffix.lower()          #recupere l'extension du fichier pour determiner le type mime
    mime_map = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",".gif": "image/gif", ".webp": "image/webp"} #le mime sert a identifier le type de fichier afin de finalement
    mime = mime_map.get(ext, "image/png")
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode(), mime    #les convertir en base64 pour les envoyer à sans probleme


def pdf_to_images_b64(path: Path) -> list[tuple[str, str]]:   #meme chose pour pdf elle retourne une liste des pages converties en images base64 avec leur type mime respectif pour les envoyer à l'ia
    doc = fitz.open(str(path))
    pages = []
    for page in doc:
        pix = page.get_pixmap(dpi=150) 
        pages.append((base64.b64encode(pix.tobytes("png")).decode(), "image/png")) #convertit chaque page en image png puis en base64
    doc.close()
    return pages


def extract_docx(path: Path) -> str:   #pour les fichiers docx on peut extraire le texte directement sans passer par l'ia
    d = docx.Document(str(path))
    lines = [p.text for p in d.paragraphs if p.text.strip()]
    for table in d.tables:                             # si il existe des tableaux dans le document on les parcours et on extrait le texte de chaque cellule pour ne rien perdre
        for row in table.rows:
            row_text = " | ".join(c.text.strip() for c in row.cells if c.text.strip())
            if row_text:
                lines.append(row_text)
    return "\n".join(lines)


# ── Étape 1 : Collecter les fichiers d examen ────────────────────────────────────────────────

def collect_files() -> list[Path]:
    print("\n Entrez les chemins des fichiers d examen des étudiants un par un")
    print("   Formats supportés : image (jpg/png), PDF, DOCX")
    print("   Tapez 'done' une fois terminé.\n")

    files = []
    while True:
        idx = len(files) + 1
        raw = input(f"  Student {idx} chemain de fichier (ou 'done'): ").strip().strip('"').strip("'") #demande chemain de fichier et supprime les espaces et les guillemets 
        if raw.lower() == "done":
            if len(files) < 2:
                print("   il faut minimum 2 copies dexamen pour comparer...")
                continue
            break
        path = Path(raw) 
        if not path.exists():
            print(f"  Fichier non trouvé: {path}")
            continue
        if path.suffix.lower() not in SUPPORTED_EXT:
            print(f"  Format non supporté: {path.suffix}")
            continue
        # recupere le nom de l'etudiant
        name = input(f"  Etudiant {idx} nom/ID: ").strip() or f"Student_{idx}"
        files.append((name, path))
        print(f"   Ajouté: {name} → {path.name}\n")
    return files


# ── Étape 2 : Extraire le texte de chaque examen ──────────────────────────────────────

def extract_text_from_file(name: str, path: Path, client: OpenAI) -> str:
    ext = path.suffix.lower()
    print(f"\n Extrayant le texte de l'examen de {name} ({path.name})...")

    if ext == ".docx":
        text = extract_docx(path)
        print(f"  Terminé (DOCX, pas besoin d'API)")
        return text

    prompt = (                                                                     #le prompt a donner pour l'ia pour bien extraire toute le texte 
        "Ceci est une copie de réponses d’un étudiant à un examen. "
        "Extrayez TOUT le texte écrit exactement tel qu’il apparaît "
        "y compris toutes les réponses, phrases et mots. "
        "Conservez l’ordre. Ne faites aucun résumé. Ne renvoyez que du texte brut."
    )

    if ext == ".pdf":
        pages = pdf_to_images_b64(path)
        all_text = []
        for i, (img_b64, mime) in enumerate(pages, 1):         # traiter chaque page de pdf comme une image 
            print(f"  Page {i}/{len(pages)}...")
            resp = client.chat.completions.create(
                model=VISION_MODEL,
                messages=[{"role": "user", "content": [
                    {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{img_b64}"}}, #creation de dataurl pour envoyer l'image à l'ia sans besoin de la stocker quelque part
                    {"type": "text", "text": prompt}
                ]}]
            )
            all_text.append(resp.choices[0].message.content) #concatene le texte de chaque page pour avoir le texte complet du pdf
        text = "\n\n".join(all_text) 
    else:           #si non il lit le contenu par ocr directement depuis l'image
        img_b64, mime = image_to_base64(path)
        resp = client.chat.completions.create(
            model=VISION_MODEL,
            messages=[{"role": "user", "content": [
                {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{img_b64}"}},
                {"type": "text", "text": prompt}
            ]}]
        )
        text = resp.choices[0].message.content

    print(f"  Terminé")
    return text


# ── Étape 3 : Comparer les paires d'examens ──────────────────────────────────────

def compare_exams(name_a: str, text_a: str, name_b: str, text_b: str, client: OpenAI) -> dict:
    print(f"\n  Comparaison {name_a} vs {name_b}...")

    prompt = f"""Tu es un expert en détection de fraude académique.
Voici les réponses extraites de deux examens d'étudiants. Analyse-les attentivement et détermine la probabilité que l'un ait copié sur l'autre.
=== Examen de {name_a} ===
{text_a[:3000]}
=== Examen de {name_b} ===
{text_b[:3000]}
Réponds UNIQUEMENT avec un objet JSON valide dans ce format exact (pas de markdown, pas d'explication en dehors du JSON). Tous les textes doivent être en français :
{{
  "similarity_score": <entier 0-100>,
  "fraud_indicators": [
    "<exemple spécifique de similarité suspecte>",
    "<autre exemple si applicable>"
  ],
  "unique_differences": [
    "<différence clé suggérant un travail indépendant>",
    "<autre différence si applicable>"
  ],
  "verdict": "<un paragraphe de conclusion en français>",
  "most_suspicious_sections": "<citer le texte suspect correspondant ou 'Aucun'>"
}}"""

    resp = client.chat.completions.create(
        model=TEXT_MODEL,
        messages=[{"role": "user", "content": prompt}]
    )

    raw = resp.choices[0].message.content.strip()

    # supprimer les éventuels blocs de code markdown pour ne garder que le JSON brut
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    try:
        result = json.loads(raw)
    except json.JSONDecodeError:
        # fallback
        result = {
            "similarity_score": 0,
            "fraud_indicators": ["Impossible de parser la réponse de l'IA, format JSON invalide."],
            "unique_differences": [],
            "verdict": raw,
            "most_suspicious_sections": "None"
        }

    result["pair"] = (name_a, name_b)
    print(f" Score de similarité: {result.get('similarity_score', '?')}%")
    return result


# ── Étape 4: Générer le rapport ──────────────────────────────────────────────

def generate_report(results: list[dict], output_path: Path):
    now = datetime.now().strftime("%Y-%m-%d %H:%M")
    lines = []

    lines.append("=" * 65)
    lines.append("   RAPPORT DE DÉTECTION DE FRAUDE AUX EXAMENS")
    lines.append(f"         Generated: {now}")
    lines.append("=" * 65)
    lines.append("")

    # table de résumé
    lines.append(" RÉSUMÉ DES SIMILARITÉS")
    lines.append("-" * 65)
    lines.append(f"{'Pair':<35} {'Score':>7}  {'Risk Level'}")
    lines.append("-" * 65)

    high_risk = []
    for r in sorted(results, key=lambda x: x.get("similarity_score", 0), reverse=True):
        score = r.get("similarity_score", 0)
        label, _ = fraud_label(score)
        pair_str = f"{r['pair'][0]}  vs  {r['pair'][1]}"
        lines.append(f"{pair_str:<35} {score:>6}%  {label}")
        if score >= 70:
            high_risk.append(r)

    lines.append("")

    if high_risk:
        lines.append(f"  {len(high_risk)} HIGH-RISK paires détectées.")
    else:
        lines.append("  Aucune paire à haut risque détectée.")

    lines.append("")

    # Detailed breakdown
    lines.append("=" * 65)
    lines.append(" ANALYSE DÉTAILLÉE")
    lines.append("=" * 65)

    for r in sorted(results, key=lambda x: x.get("similarity_score", 0), reverse=True):
        score = r.get("similarity_score", 0)
        label, desc = fraud_label(score)
        lines.append("")
        lines.append(f" {r['pair'][0]}  vs  {r['pair'][1]}")
        lines.append(f"   Risk Level : {label}")
        lines.append(f"   Score      : {score}%  — {desc}")
        lines.append("")
        lines.append("   Indicateurs de fraude:")
        for ind in r.get("fraud_indicators", []):
            lines.append(f"      • {ind}")
        lines.append("")
        lines.append("   Différences (suggèrent un travail indépendant):")
        for diff in r.get("unique_differences", []):
            lines.append(f"      • {diff}")
        lines.append("")
        lines.append("    Verdict:")
        for sentence in r.get("verdict", "").split(". "):
            if sentence.strip():
                lines.append(f"      {sentence.strip()}.")
        lines.append("")
        suspicious = r.get("most_suspicious_sections", "None")
        if suspicious and suspicious.lower() != "none":
            lines.append("    Sections les plus suspectes:")
            lines.append(f"      \"{suspicious}\"")
        lines.append("-" * 65)

    lines.append("")
    lines.append("End of Report")
    lines.append("=" * 65)

    report_text = "\n".join(lines)
    output_path.write_text(report_text, encoding="utf-8")
    return report_text


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    print()
    print("╔═══════════════════════════════════════════════════════════╗")
    print("║          🎓 SYSTÈME DE DÉTECTION DE FRAUDE AUX EXAMENS   ║")
    print("║          Propulsé par OpenRouter (IA gratuite)           ║")
    print("╚═══════════════════════════════════════════════════════════╝")
    api_key = get_api_key()
    client = OpenAI(api_key=api_key, base_url=OPENROUTER_BASE_URL)

    # etape 1: collecter les fichiers d'examen
    exam_files = collect_files()
    print(f"\n {len(exam_files)} exameins collectés")

    # etape 2: extraire le texte de chaque examen
    print("\n" + "─" * 65)
    print("STEP 1/2 — Extraire le texte de chaque examen...")
    print("─" * 65)
    exams = {}
    for name, path in exam_files:
        text = extract_text_from_file(name, path, client)
        exams[name] = text
        if not text.strip():
            print(f" Aucun texte extrait de l'examen de {name}.")

    # etape 3: Comparer toutes les paires
    print("\n" + "─" * 65)
    pairs = list(combinations(exams.keys(), 2))
    print(f"STEP 2/2 — en cours de comparaison de {len(pairs)} paires...")
    print("─" * 65)

    results = []
    for name_a, name_b in pairs:
        result = compare_exams(name_a, exams[name_a], name_b, exams[name_b], client)
        results.append(result)

    # etape 4: générer le rapport
    print("\n" + "─" * 65)
    print("génération du rapport...")
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    report_path = Path(f"fraud_report_{timestamp}.txt")
    report_text = generate_report(results, report_path)

    print("\n" + "=" * 65)
    print(report_text)
    print(f"\n Rapport enregistré à: {report_path.resolve()}")
    print("Fini!")


if __name__ == "__main__":
    main()