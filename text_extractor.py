#!/usr/bin/env python3
"""
🎓 Exam Fraud Detector
======================
Workflow:
  1. Professor uploads multiple student exam files (image/PDF/DOCX)
  2. Text is extracted from each exam via OpenRouter (free vision AI)
  3. All exams are compared pairwise by AI to detect copying
  4. A fraud report is generated with similarity scores and evidence

Requirements:
  pip install openai pymupdf python-docx
  Free API key from: https://openrouter.ai
"""

import os
import sys
import base64
import mimetypes
import json
from pathlib import Path
from itertools import combinations
from datetime import datetime

# ── Auto-install dependencies ─────────────────────────────────────────────────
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

# ─────────────────────────────────────────────────────────────────────────────

OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
VISION_MODEL        = "openrouter/free"   # auto-selects best free vision model
TEXT_MODEL          = "openrouter/free"   # auto-selects best free text model
SUPPORTED_EXT       = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf", ".docx"}

FRAUD_LEVELS = {
    (0,  30):  ("🟢 Very Low",   "No significant similarities detected."),
    (30, 55):  ("🟡 Low",        "Minor similarities, likely coincidental."),
    (55, 70):  ("🟠 Moderate",   "Noticeable similarities. Worth reviewing manually."),
    (70, 85):  ("🔴 High",       "Strong similarities. Likely copying involved."),
    (85, 101): ("🚨 Very High",  "Extremely similar. Strong evidence of fraud."),
}


# ── Helpers ───────────────────────────────────────────────────────────────────

def get_api_key() -> str:
    # Try to load from .env file first
    env_file = Path(__file__).parent / ".env"
    if env_file.exists():
        for line in env_file.read_text().splitlines():
            line = line.strip()
            if line.startswith("OPENROUTER_API_KEY=") and not line.startswith("#"):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
                if key:
                    print("🔑 API key loaded from .env file.")
                    return key

    # Fallback to environment variable
    key = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if not key:
        print("❌ OPENROUTER_API_KEY not found in .env or environment. Exiting.")
        sys.exit(1)
    return key


def fraud_label(score: int) -> tuple[str, str]:
    for (lo, hi), result in FRAUD_LEVELS.items():
        if lo <= score < hi:
            return result
    return ("❓ Unknown", "")


def image_to_base64(path: Path) -> tuple[str, str]:
    ext = path.suffix.lower()
    mime_map = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
                ".gif": "image/gif", ".webp": "image/webp"}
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


def extract_docx(path: Path) -> str:
    d = docx.Document(str(path))
    lines = [p.text for p in d.paragraphs if p.text.strip()]
    for table in d.tables:
        for row in table.rows:
            row_text = " | ".join(c.text.strip() for c in row.cells if c.text.strip())
            if row_text:
                lines.append(row_text)
    return "\n".join(lines)


# ── Step 1: Collect exam files ────────────────────────────────────────────────

def collect_files() -> list[Path]:
    print("\n📁 Enter student exam file paths one by one.")
    print("   Supported formats: image (jpg/png), PDF, DOCX")
    print("   Type 'done' when finished.\n")

    files = []
    while True:
        idx = len(files) + 1
        raw = input(f"  Student {idx} file path (or 'done'): ").strip().strip('"').strip("'")
        if raw.lower() == "done":
            if len(files) < 2:
                print("   ⚠️  Please add at least 2 exams to compare.")
                continue
            break
        path = Path(raw)
        if not path.exists():
            print(f"   ❌ File not found: {path}")
            continue
        if path.suffix.lower() not in SUPPORTED_EXT:
            print(f"   ❌ Unsupported format: {path.suffix}")
            continue
        # Ask for student name
        name = input(f"  Student {idx} name/ID: ").strip() or f"Student_{idx}"
        files.append((name, path))
        print(f"   ✅ Added: {name} → {path.name}\n")

    return files


# ── Step 2: Extract text from each exam ──────────────────────────────────────

def extract_text_from_file(name: str, path: Path, client: OpenAI) -> str:
    ext = path.suffix.lower()
    print(f"\n  📄 Extracting text from {name}'s exam ({path.name})...")

    if ext == ".docx":
        text = extract_docx(path)
        print(f"     ✅ Done (DOCX, no API needed)")
        return text

    prompt = (
        "This is a student's exam answer sheet. "
        "Extract ALL the written text exactly as it appears — "
        "including every answer, sentence, and word. "
        "Preserve the order. Do not summarize. Output raw text only."
    )

    if ext == ".pdf":
        pages = pdf_to_images_b64(path)
        all_text = []
        for i, (img_b64, mime) in enumerate(pages, 1):
            print(f"     ⏳ Page {i}/{len(pages)}...")
            resp = client.chat.completions.create(
                model=VISION_MODEL,
                messages=[{"role": "user", "content": [
                    {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{img_b64}"}},
                    {"type": "text", "text": prompt}
                ]}]
            )
            all_text.append(resp.choices[0].message.content)
        text = "\n\n".join(all_text)
    else:
        img_b64, mime = image_to_base64(path)
        resp = client.chat.completions.create(
            model=VISION_MODEL,
            messages=[{"role": "user", "content": [
                {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{img_b64}"}},
                {"type": "text", "text": prompt}
            ]}]
        )
        text = resp.choices[0].message.content

    print(f"     ✅ Done")
    return text


# ── Step 3: Compare pair of exams ─────────────────────────────────────────────

def compare_exams(name_a: str, text_a: str, name_b: str, text_b: str, client: OpenAI) -> dict:
    print(f"\n  🔍 Comparing {name_a} vs {name_b}...")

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

    # Strip markdown code fences if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    try:
        result = json.loads(raw)
    except json.JSONDecodeError:
        # Fallback if JSON parsing fails
        result = {
            "similarity_score": 0,
            "fraud_indicators": ["Could not parse AI response."],
            "unique_differences": [],
            "verdict": raw,
            "most_suspicious_sections": "None"
        }

    result["pair"] = (name_a, name_b)
    print(f"     ✅ Similarity score: {result.get('similarity_score', '?')}%")
    return result


# ── Step 4: Generate report ───────────────────────────────────────────────────

def generate_report(results: list[dict], output_path: Path):
    now = datetime.now().strftime("%Y-%m-%d %H:%M")
    lines = []

    lines.append("=" * 65)
    lines.append("         🎓 EXAM FRAUD DETECTION REPORT")
    lines.append(f"         Generated: {now}")
    lines.append("=" * 65)
    lines.append("")

    # Summary table
    lines.append("📊 SUMMARY")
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
        lines.append(f"⚠️  {len(high_risk)} HIGH-RISK pair(s) detected — see details below.")
    else:
        lines.append("✅  No high-risk pairs detected.")

    lines.append("")

    # Detailed breakdown
    lines.append("=" * 65)
    lines.append("📋 DETAILED ANALYSIS")
    lines.append("=" * 65)

    for r in sorted(results, key=lambda x: x.get("similarity_score", 0), reverse=True):
        score = r.get("similarity_score", 0)
        label, desc = fraud_label(score)
        lines.append("")
        lines.append(f"👥 {r['pair'][0]}  vs  {r['pair'][1]}")
        lines.append(f"   Risk Level : {label}")
        lines.append(f"   Score      : {score}%  — {desc}")
        lines.append("")
        lines.append("   🚩 Fraud Indicators:")
        for ind in r.get("fraud_indicators", []):
            lines.append(f"      • {ind}")
        lines.append("")
        lines.append("   ✅ Differences (suggests independent work):")
        for diff in r.get("unique_differences", []):
            lines.append(f"      • {diff}")
        lines.append("")
        lines.append("   📝 Verdict:")
        for sentence in r.get("verdict", "").split(". "):
            if sentence.strip():
                lines.append(f"      {sentence.strip()}.")
        lines.append("")
        suspicious = r.get("most_suspicious_sections", "None")
        if suspicious and suspicious.lower() != "none":
            lines.append("   🔎 Most Suspicious Matching Text:")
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
    print("║          🎓 EXAM FRAUD DETECTION SYSTEM                  ║")
    print("║          Powered by OpenRouter (Free AI)                  ║")
    print("╚═══════════════════════════════════════════════════════════╝")

    api_key = get_api_key()
    client = OpenAI(api_key=api_key, base_url=OPENROUTER_BASE_URL)

    # Step 1: Collect files
    exam_files = collect_files()
    print(f"\n✅ {len(exam_files)} exams collected.")

    # Step 2: Extract text
    print("\n" + "─" * 65)
    print("STEP 1/2 — Extracting text from all exams...")
    print("─" * 65)
    exams = {}
    for name, path in exam_files:
        text = extract_text_from_file(name, path, client)
        exams[name] = text
        if not text.strip():
            print(f"  ⚠️  Warning: No text extracted from {name}'s exam.")

    # Step 3: Compare all pairs
    print("\n" + "─" * 65)
    pairs = list(combinations(exams.keys(), 2))
    print(f"STEP 2/2 — Comparing {len(pairs)} exam pair(s)...")
    print("─" * 65)

    results = []
    for name_a, name_b in pairs:
        result = compare_exams(name_a, exams[name_a], name_b, exams[name_b], client)
        results.append(result)

    # Step 4: Generate report
    print("\n" + "─" * 65)
    print("📊 Generating fraud report...")
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    report_path = Path(f"fraud_report_{timestamp}.txt")
    report_text = generate_report(results, report_path)

    print("\n" + "=" * 65)
    print(report_text)
    print(f"\n💾 Report saved to: {report_path.resolve()}")
    print("✅ Done!")


if __name__ == "__main__":
    main()