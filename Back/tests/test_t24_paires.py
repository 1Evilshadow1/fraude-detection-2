"""T24 - generate_pairs : couvrir les chemins de la boucle (EXF-08).
Technique : couverture des chemins (0 itération, 1 itération, 2 copies, plusieurs copies).
Responsable : Omar ZAIRI."""
import pytest

import flask_service as fs
from conftest import llm_json

pytestmark = pytest.mark.t24


@pytest.mark.parametrize(
    "n, attendu",
    [(0, 0), (1, 0), (2, 1), (5, 10)],
    ids=["0-copie", "1-copie", "2-copies", "5-copies"],
)
def test_nombre_de_paires_est_n_fois_n_moins_1_sur_2(n, attendu):
    ids = [str(i) for i in range(n)]
    assert len(fs.generate_pairs(ids)) == attendu


def test_aucune_copie_n_est_comparee_a_elle_meme():
    paires = fs.generate_pairs(["a", "b", "c", "d", "e"])
    assert all(x != y for x, y in paires)


def test_aucune_paire_en_double_ni_inversee():
    paires = fs.generate_pairs(["a", "b", "c", "d", "e"])
    canoniques = {frozenset(p) for p in paires}
    assert len(canoniques) == len(paires)


def test_deux_copies_donnent_exactement_la_paire_attendue():
    assert fs.generate_pairs(["x", "y"]) == [("x", "y")]


def _copie(cid, nom, contenu):
    c = {"nom": nom, "contenu": contenu}
    if cid is not None:
        c["copie_id"] = cid
    return c


def test_endpoint_compare_toutes_les_paires(http, fake_client_factory):
    fake_client_factory([llm_json(10)])
    corps = {"examen_id": 1, "examen_titre": "Maths",
             "copies": [_copie(str(i), f"E{i}", f"texte {i}") for i in range(4)]}
    rep = http.post("/analyser", json=corps)
    assert rep.status_code == 200
    donnees = rep.get_json()
    assert donnees["nombrePairesComparees"] == 6
    assert len(donnees["resultats"]) == 6


@pytest.mark.xfail(strict=True, reason="BUG-06 : copies sans copie_id fusionnées sous la clé '?' "
                                       "(dictionnaire textes/noms) -> 0 paire, aucune alerte")
def test_copies_sans_identifiant_sont_quand_meme_comparees(http, fake_client_factory):
    fake_client_factory([llm_json(10)])
    corps = {"examen_id": 1, "examen_titre": "Maths",
             "copies": [_copie(None, "Alice", "texte A"), _copie(None, "Bob", "texte B")]}
    rep = http.post("/analyser", json=corps)
    assert rep.status_code == 200
    assert rep.get_json()["nombrePairesComparees"] == 1


def test_une_seule_copie_est_refusee_avec_400(http, fake_client_factory):
    fake_client_factory([llm_json(10)])
    rep = http.post("/analyser", json={"examen_id": 1, "copies": [_copie("1", "Alice", "t")]})
    assert rep.status_code == 400
    assert "2 copies" in rep.get_json()["erreur"]
