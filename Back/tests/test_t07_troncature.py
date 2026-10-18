"""T07 - Tronquer le texte envoyé au LLM à 3 000 caractères (EXF-08).
Technique : analyse des valeurs limites (0, 1, 2 999, 3 000, 3 001).
Responsable : Omar ZAIRI."""
import pytest

import flask_service as fs
from conftest import FakeClient, llm_json

pytestmark = pytest.mark.t07


@pytest.mark.parametrize("longueur", [0, 1, 2999, 3000])
def test_texte_inferieur_ou_egal_a_la_limite_reste_inchange(longueur):
    texte = "a" * longueur
    assert fs.truncate_text(texte) == texte


def test_texte_de_3001_caracteres_est_tronque_a_3000():
    resultat = fs.truncate_text("b" * 3001)
    assert len(resultat) == 3000
    assert resultat == "b" * 3000


@pytest.mark.parametrize("longueur", [0, 1, 2999, 3000, 3001, 10_000])
def test_longueur_jamais_superieure_a_3000(longueur):
    assert len(fs.truncate_text("x" * longueur)) <= 3000


def test_la_limite_est_bien_3000():
    assert fs.MAX_CHARS_PROMPT == 3000


def test_le_prompt_envoye_au_llm_contient_au_plus_3000_caracteres_par_copie():
    """Intégration : la troncature est bien appliquée dans compare_pair()."""
    client = FakeClient([llm_json(10)])
    fs.compare_pair("Alice", "A" * 5000, "1", "Bob", "B" * 3001, "2", client)

    prompt = client.prompts()[0]
    bloc_a = prompt.split("=== Examen de Alice ===")[1].split("=== Examen de Bob ===")[0].strip()
    bloc_b = prompt.split("=== Examen de Bob ===")[1].split("Réponds UNIQUEMENT")[0].strip()
    assert len(bloc_a) == 3000
    assert len(bloc_b) == 3000
