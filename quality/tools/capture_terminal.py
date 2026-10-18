#!/usr/bin/env python3
"""Transforme la sortie d'une commande en capture d'écran « terminal » (preuve d'exécution).

Usage :
    python capture_terminal.py --title "T07 - pytest" --cmd "pytest -q" --input sortie.txt --out preuves/01.png

La sortie est colorée (vert = succès, rouge = échec, jaune = avertissement / défaut connu),
horodatée, puis rendue en PNG via Chrome headless. Aucune dépendance Python externe.
"""
import argparse
import html
import os
import re
import socket
import subprocess
import sys
import tempfile
from datetime import datetime

ANSI = re.compile(r"\x1b\[[0-9;?]*[A-Za-z]")
CHROME_CANDIDATS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
]

VERT = re.compile(r"(PASSED|passed|BUILD SUCCESS|SUCCESS|Failures: 0, Errors: 0|\bOK\b|✓|Quality Gate.*(passed|OK)|0 vulnerabilities)")
ROUGE = re.compile(r"(FAILED|FAIL\b|ERROR|BUILD FAILURE|\bfailed\b|✗|CRITICAL|HIGH|Quality Gate.*(failed|ERROR)|AssertionError)")
JAUNE = re.compile(r"(XFAIL|xfailed|xfail|WARNING|WARN|SKIPPED|skipped|MEDIUM|BUG-\d+)")


def colorier(ligne: str) -> str:
    echappee = html.escape(ligne)
    if re.search(r"XFAIL|xfailed|xfail", ligne):   # défaut connu documenté : jaune, pas rouge
        return f'<span class="j">{echappee}</span>'
    if ROUGE.search(ligne):
        return f'<span class="r">{echappee}</span>'
    if JAUNE.search(ligne):
        return f'<span class="j">{echappee}</span>'
    if VERT.search(ligne):
        return f'<span class="v">{echappee}</span>'
    return echappee


def trouver_chrome() -> str:
    for chemin in CHROME_CANDIDATS:
        if os.path.exists(chemin):
            return chemin
    sys.exit("Chrome / Edge introuvable : installez-en un ou ajustez CHROME_CANDIDATS.")


def construire_html(titre, commande, lignes, largeur):
    corps = "\n".join(colorier(l) for l in lignes)
    horodatage = datetime.now().strftime("%d/%m/%Y %H:%M:%S")
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
body {{ margin:0; background:#0d1117; font-family:Consolas,'Cascadia Mono',monospace; }}
.barre {{ background:#161b22; color:#c9d1d9; padding:10px 16px; font:600 14px 'Segoe UI',Arial,sans-serif;
         border-bottom:1px solid #30363d; display:flex; justify-content:space-between; }}
.barre small {{ font-weight:400; color:#8b949e; }}
.cmd {{ color:#58a6ff; padding:12px 16px 0; font-size:13px; }}
pre {{ margin:0; padding:10px 16px 16px; color:#c9d1d9; font-size:13px; line-height:1.4; white-space:pre-wrap;
      word-break:break-all; width:{largeur - 40}px; }}
.v {{ color:#3fb950; }} .r {{ color:#ff7b72; }} .j {{ color:#d29922; }}
</style></head><body>
<div class="barre"><span>● ● ●&nbsp;&nbsp;{html.escape(titre)}</span>
<small>{html.escape(socket.gethostname())} — {horodatage}</small></div>
<div class="cmd">$ {html.escape(commande)}</div>
<pre>{corps}</pre></body></html>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--title", required=True)
    ap.add_argument("--cmd", required=True, help="commande affichée en en-tête")
    ap.add_argument("--input", required=True, help="fichier texte contenant la sortie")
    ap.add_argument("--out", required=True, help="PNG de sortie")
    ap.add_argument("--width", type=int, default=1400)
    ap.add_argument("--max-lines", type=int, default=70, help="n'affiche que les N dernières lignes")
    ap.add_argument("--head", action="store_true", help="garde les N premières lignes au lieu des dernières")
    a = ap.parse_args()

    with open(a.input, encoding="utf-8", errors="replace") as f:
        lignes = [ANSI.sub("", l.rstrip("\r\n")) for l in f]
    lignes = lignes[: a.max_lines] if a.head else lignes[-a.max_lines:]

    hauteur = min(max(len(lignes) * 19 + 110, 240), 4000)
    page = construire_html(a.title, a.cmd, lignes, a.width)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as tmp:
        tmp.write(page)
    try:
        subprocess.run([trouver_chrome(), "--headless=new", "--disable-gpu", "--hide-scrollbars",
                        f"--window-size={a.width},{hauteur}", f"--screenshot={os.path.abspath(a.out)}",
                        "file:///" + tmp.name.replace("\\", "/")],
                       check=True, capture_output=True, timeout=60)
    finally:
        os.unlink(tmp.name)
    print("Capture écrite :", a.out)


if __name__ == "__main__":
    main()
