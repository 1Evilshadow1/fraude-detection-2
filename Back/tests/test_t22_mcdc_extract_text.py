"""T22 - MC/DC sur la décision composée réelle du microservice (EXF-08).

Le plan de test proposait la décision d'exemple « nbCopies < 2 || flaskIndisponible » avec la consigne
« à remplacer par une décision composée réelle du code ». La décision composée réelle retenue est le
repli de extract_text() dans flask_service.py :

    if contenu and contenu.strip():      # A = contenu non vide/None,  B = contenu.strip() non vide
        return contenu.strip()

MC/DC pour `A and B` : 3 cas suffisent (n + 1). A et B sont couplées (si A est faux, B n'est pas
évaluée : court-circuit) -> MC/DC « masquant ».

    Cas | A | B | Décision | Résultat
    ----+---+---+----------+------------------------------
     1  | V | V |   V      | texte du contenu retourné
     2  | V | F |   F      | "" (contenu = espaces seuls)
     3  | F | - |   F      | "" (contenu vide ou None)

Paire indépendante pour A : cas 1 vs 3 ; paire indépendante pour B : cas 1 vs 2.
Responsable : Omar ZAIRI."""
import pytest

import flask_service as fs
from conftest import FakeClient

pytestmark = pytest.mark.t22


@pytest.fixture
def client():
    return FakeClient(["ne doit jamais être appelé"])


def test_cas1_A_vrai_B_vrai_decision_vraie(client):
    assert fs.extract_text("Alice", "", "  réponse de l'étudiant  ", client) == "réponse de l'étudiant"
    assert client.calls == []


def test_cas2_A_vrai_B_faux_decision_fausse(client):
    assert fs.extract_text("Alice", "", "   \n\t  ", client) == ""


@pytest.mark.parametrize("contenu", ["", None], ids=["chaine-vide", "none"])
def test_cas3_A_faux_decision_fausse(client, contenu):
    assert fs.extract_text("Alice", "", contenu, client) == ""


# ── Décisions voisines de extract_text (complément de couverture) ────────────

def test_fichier_introuvable_repli_sur_le_contenu(client):
    assert fs.extract_text("Alice", "/chemin/inexistant.pdf", "texte de repli", client) == "texte de repli"


def test_extension_non_supportee_repli_sur_le_contenu(client, tmp_path):
    fichier = tmp_path / "copie.xyz"
    fichier.write_text("binaire")
    assert fs.extract_text("Alice", str(fichier), "repli", client) == "repli"


def test_docx_est_extrait_sans_appel_au_llm(client, tmp_path):
    import docx

    document = docx.Document()
    document.add_paragraph("Première réponse")
    document.add_paragraph("")  # paragraphe vide ignoré
    document.add_paragraph("Deuxième réponse")
    chemin = tmp_path / "copie.docx"
    document.save(chemin)

    texte = fs.extract_text("Alice", str(chemin), "", client)
    assert texte == "Première réponse\nDeuxième réponse"
    assert client.calls == []


def test_docx_vide_repli_sur_le_contenu(client, tmp_path):
    import docx

    chemin = tmp_path / "vide.docx"
    docx.Document().save(chemin)
    assert fs.extract_text("Alice", str(chemin), "contenu BD", client) == "contenu BD"
