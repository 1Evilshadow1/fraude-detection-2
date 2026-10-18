#!/usr/bin/env python3
"""Génère les 6 copies DOCX du test T04 (fiabilité de la détection selon le type de paire).

Sujet d'examen : « Expliquez le principe d'encapsulation en programmation orientée objet
et donnez un exemple en Java. »

  Paire 1 - identique      : copie_identique_A.docx == copie_identique_B.docx
  Paire 2 - paraphrasée    : mêmes idées, vocabulaire et ordre des phrases différents
  Paire 3 - indépendante   : deux étudiants différents, réponses rédigées séparément

Résultat attendu (plan de test) : identiques -> risque maximal ; paraphrasées -> risque élevé ;
indépendantes -> risque faible.

Usage : python generer_copies_T04.py [dossier_de_sortie]   (nécessite python-docx)
"""
import os
import sys

import docx

SUJET = "Expliquez le principe d'encapsulation en programmation orientée objet et donnez un exemple en Java."

COPIE_REFERENCE = [
    "L'encapsulation est un principe fondamental de la programmation orientée objet. Elle consiste à regrouper "
    "les données (attributs) et les méthodes qui les manipulent au sein d'une même classe, tout en cachant "
    "l'état interne de l'objet au monde extérieur.",
    "Pour cela, on déclare les attributs avec le modificateur private et on fournit des méthodes publiques "
    "(getters et setters) qui contrôlent l'accès. Ainsi, une classe peut valider les valeurs avant de les "
    "modifier et garantir la cohérence de ses données.",
    "Exemple en Java : la classe CompteBancaire possède un attribut private double solde. La méthode "
    "deposer(double montant) vérifie que le montant est positif avant d'ajouter au solde, et getSolde() "
    "permet de le consulter sans pouvoir le modifier directement.",
    "Les avantages sont la sécurité des données, la maintenabilité du code et la possibilité de changer "
    "l'implémentation interne sans impacter les classes qui utilisent l'objet.",
]

COPIE_PARAPHRASEE = [
    "En POO, l'encapsulation désigne le fait de protéger l'état interne d'un objet. Les variables membres et "
    "les opérations qui agissent dessus sont réunies dans une seule classe et l'extérieur n'y accède pas "
    "librement.",
    "Concrètement, les champs sont déclarés private ; la classe expose des accesseurs et des mutateurs publics "
    "qui filtrent les accès. De cette façon, la classe peut contrôler les valeurs affectées et rester dans un "
    "état valide.",
    "Prenons en Java une classe CompteBancaire dont le champ solde est private de type double. Une méthode "
    "deposer(double montant) refuse un montant négatif avant de mettre à jour le solde ; on lit celui-ci via "
    "getSolde() mais on ne peut pas l'écrire directement.",
    "Cela apporte de la sécurité pour les données, un code plus facile à maintenir et la liberté de modifier "
    "le fonctionnement interne sans casser les classes clientes.",
]

COPIE_INDEPENDANTE = [
    "Encapsulation : c'est cacher les détails d'un objet derrière une interface simple. Le programmeur qui "
    "utilise la classe n'a pas besoin de savoir comment elle fonctionne à l'intérieur.",
    "En Java on y arrive avec les niveaux de visibilité : private, protected, public et le niveau par défaut "
    "du package. Une classe Voiture peut garder son niveau de carburant privé et proposer une méthode "
    "faireLePlein(int litres) ; la méthode refuse les valeurs qui dépassent la capacité du réservoir.",
    "Je pense aussi à la différence avec l'abstraction : l'abstraction décrit ce que fait l'objet, "
    "l'encapsulation protège comment il le fait. Les deux notions se complètent mais ne sont pas identiques.",
    "En résumé, sans encapsulation n'importe quelle partie du programme pourrait modifier les attributs et "
    "introduire des bugs difficiles à retrouver.",
]


def ecrire(chemin, paragraphes):
    document = docx.Document()
    document.add_heading("Examen de POO - réponse à la question 1", level=1)
    document.add_paragraph(SUJET)
    for paragraphe in paragraphes:
        document.add_paragraph(paragraphe)
    document.save(chemin)


def main():
    sortie = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "T04")
    os.makedirs(sortie, exist_ok=True)
    ecrire(os.path.join(sortie, "paire1_identique_A.docx"), COPIE_REFERENCE)
    ecrire(os.path.join(sortie, "paire1_identique_B.docx"), COPIE_REFERENCE)
    ecrire(os.path.join(sortie, "paire2_paraphrasee_A.docx"), COPIE_REFERENCE)
    ecrire(os.path.join(sortie, "paire2_paraphrasee_B.docx"), COPIE_PARAPHRASEE)
    ecrire(os.path.join(sortie, "paire3_independante_A.docx"), COPIE_REFERENCE)
    ecrire(os.path.join(sortie, "paire3_independante_B.docx"), COPIE_INDEPENDANTE)
    print("6 copies générées dans", sortie)


if __name__ == "__main__":
    main()
