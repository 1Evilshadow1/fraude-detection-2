#!/usr/bin/env python3
"""Exécute le test manuel T04 contre le microservice Flask réel (POST /analyser) et imprime un tableau.

Prérequis : Flask démarré (python flask_service.py) avec accès au LLM, copies générées par
generer_copies_T04.py. Chaque paire est analysée N fois (le LLM n'est pas déterministe).

Usage : python executer_T04.py [--url http://localhost:5000] [--runs 3]
"""
import argparse
import json
import os
import urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
PAIRES = [
    ("Identiques", "paire1_identique_A.docx", "paire1_identique_B.docx", "risque maximal (>= 85)"),
    ("Paraphrasées", "paire2_paraphrasee_A.docx", "paire2_paraphrasee_B.docx", "risque élevé (>= 70)"),
    ("Indépendantes", "paire3_independante_A.docx", "paire3_independante_B.docx", "risque faible (< 55)"),
]


def analyser(url, fichier_a, fichier_b):
    corps = {
        "examen_id": 0,
        "examen_titre": "T04 - fiabilité de la détection",
        "copies": [
            {"copie_id": "1", "nom": "Etudiant A", "chemin": os.path.join(ICI, "T04", fichier_a)},
            {"copie_id": "2", "nom": "Etudiant B", "chemin": os.path.join(ICI, "T04", fichier_b)},
        ],
    }
    requete = urllib.request.Request(url + "/analyser", data=json.dumps(corps).encode("utf-8"),
                                     headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(requete, timeout=180) as reponse:
        return json.load(reponse)["resultats"][0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://localhost:5000")
    ap.add_argument("--runs", type=int, default=3)
    a = ap.parse_args()

    print(f"{'Type de paire':<15}{'Essai':<7}{'Score':<7}{'Niveau de risque':<20}Attendu")
    print("-" * 78)
    for libelle, fa, fb, attendu in PAIRES:
        for essai in range(1, a.runs + 1):
            try:
                r = analyser(a.url, fa, fb)
                print(f"{libelle:<15}{essai:<7}{r['similarityScore']:<7}{r['niveauRisque']:<20}{attendu}")
            except Exception as erreur:  # noqa: BLE001 - on veut afficher toute erreur d'exécution
                print(f"{libelle:<15}{essai:<7}{'ERREUR':<7}{str(erreur)[:48]:<20}{attendu}")


if __name__ == "__main__":
    main()
