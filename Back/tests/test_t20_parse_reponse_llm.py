"""T20 - Analyse de la réponse du LLM : couvrir toutes les branches (EXF-09, ENF-07).
Technique : couverture des décisions (branches) sur parse_llm_response() et compare_pair().
Cas : JSON valide, JSON tronqué, texte libre, score = 150, JSON sans champ « verdict ».
Responsable : Omar ZAIRI."""
import json

import pytest

import flask_service as fs
from conftest import FakeClient, llm_json

pytestmark = pytest.mark.t20

NIVEAU_TRES_FAIBLE = "🟢 Très faible"


def _compare(reponse_llm):
    client = FakeClient([reponse_llm])
    return fs.compare_pair("Alice", "texte A", "1", "Bob", "texte B", "2", client)


# ── Branche : JSON valide ────────────────────────────────────────────────────

def test_json_valide_est_extrait_correctement():
    res = fs.parse_llm_response(llm_json(82))
    assert res["similarity_score"] == 82
    assert res["verdict"] == "verdict de test"


def test_json_valide_dans_une_balise_markdown_json():
    res = fs.parse_llm_response("```json\n" + llm_json(40) + "\n```")
    assert res["similarity_score"] == 40


def test_json_valide_dans_une_balise_markdown_sans_langage():
    res = fs.parse_llm_response("```\n" + llm_json(41) + "\n```")
    assert res["similarity_score"] == 41


def test_compare_pair_json_valide_renseigne_les_champs_du_dto():
    res = _compare(llm_json(90))
    assert res["similarityScore"] == 90
    assert res["niveauRisque"] == "🚨 Très élevée"
    assert res["etudiantA"] == "Alice" and res["etudiantB"] == "Bob"
    assert res["copieAId"] == 1 and res["copieBId"] == 2


# ── Branche : JSON invalide / tronqué / texte libre (except JSONDecodeError) ──

@pytest.mark.parametrize("brut", [
    '{"similarity_score": 85, "fraud_indicators": ["a", "b"',   # JSON tronqué
    "Les deux copies sont très similaires.",                    # texte libre
    "",                                                         # réponse vide
], ids=["json-tronque", "texte-libre", "reponse-vide"])
def test_reponse_non_json_ne_plante_pas_et_renvoie_le_repli(brut):
    res = fs.parse_llm_response(brut)
    assert res["similarity_score"] == 0
    assert res["fraud_indicators"] == ["Impossible de parser la réponse IA."]
    assert res["verdict"] == brut.strip()


@pytest.mark.xfail(strict=True, reason="BUG-02 : une réponse LLM inexploitable donne score 0 = « Très faible » "
                                       "(faux négatif silencieux) au lieu de « paire non analysée »")
@pytest.mark.parametrize("brut", ['{"similarity_score": 85, "fraud_ind', "texte libre"])
def test_paire_non_analysee_ne_doit_pas_etre_classee_tres_faible(brut):
    res = _compare(brut)
    assert res["niveauRisque"] != NIVEAU_TRES_FAIBLE


# ── Branche : score hors bornes (150) ────────────────────────────────────────

@pytest.mark.xfail(strict=True, reason="BUG-03 : score LLM non borné - 150 est propagé tel quel "
                                       "et le niveau de risque devient « Inconnu »")
def test_score_150_est_rejete_ou_ramene_entre_0_et_100():
    res = _compare(llm_json(150))
    assert 0 <= res["similarityScore"] <= 100
    assert res["niveauRisque"] != "Inconnu"


def test_score_150_etat_actuel_documente():
    """Caractérisation (état actuel) : le score 150 est propagé et classé « Inconnu »."""
    res = _compare(llm_json(150))
    assert res["similarityScore"] == 150
    assert res["niveauRisque"] == "Inconnu"


# ── Branche : JSON sans champ « verdict » ────────────────────────────────────

def test_json_sans_verdict_ne_plante_pas():
    brut = json.dumps({"similarity_score": 60, "fraud_indicators": [], "unique_differences": [],
                       "most_suspicious_sections": "Aucun"})
    res = _compare(brut)
    assert res["similarityScore"] == 60
    assert res["niveauRisque"] == "🟠 Modérée"


@pytest.mark.xfail(strict=True, reason="BUG-04 : le champ « verdict » absent n'est pas complété par une valeur par défaut")
def test_json_sans_verdict_recoit_un_verdict_par_defaut():
    brut = json.dumps({"similarity_score": 60})
    res = _compare(brut)
    assert isinstance(res.get("verdict"), str) and res["verdict"]


# ── Branches non prévues : JSON valide mais de forme inattendue ──────────────

@pytest.mark.xfail(strict=True, reason="BUG-05 : JSON valide mais non-objet (liste) -> AttributeError non gérée")
def test_json_valide_mais_liste_est_gere_sans_exception():
    _compare("[1, 2, 3]")


@pytest.mark.xfail(strict=True, reason="BUG-05 : score fourni en chaîne (« 85 ») -> TypeError non gérée")
def test_score_en_chaine_est_gere_sans_exception():
    res = _compare(llm_json("85"))
    assert res["similarityScore"] in (85, "85")
