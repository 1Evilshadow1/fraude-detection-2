"""T28 - Robustesse : erreurs typiques autour de Flask et du LLM (ENF-07).
Technique : estimation d'erreurs. Simulations : 429, 503, délai d'attente, réponse vide,
fichier corrompu, copie vide, caractères arabes. Aucun appel réseau réel (faux client LLM).
Responsable : Omar ZAIRI."""
import httpx
import openai
import pytest

import flask_service as fs
from conftest import FakeClient, llm_json

pytestmark = pytest.mark.t28


def _copies(*textes):
    return [{"copie_id": str(i + 1), "nom": f"Etudiant{i + 1}", "contenu": t} for i, t in enumerate(textes)]


def _analyser(http, textes):
    return http.post("/analyser", json={"examen_id": 1, "examen_titre": "Test", "copies": _copies(*textes)})


def _erreur_http(classe, statut):
    requete = httpx.Request("POST", "https://openrouter.ai/api/v1/chat/completions")
    reponse = httpx.Response(statut, request=requete)
    return classe(f"HTTP {statut}", response=reponse, body=None)


# ── Erreurs du fournisseur LLM ───────────────────────────────────────────────

@pytest.mark.xfail(strict=True, reason="BUG-07 : une erreur LLM (429/503) dans compare_pair() n'est pas interceptée "
                                       "-> page HTML 500 de Flask au lieu d'un JSON {erreur} exploitable par Spring")
@pytest.mark.parametrize("erreur", [
    _erreur_http(openai.RateLimitError, 429),
    _erreur_http(openai.InternalServerError, 503),
], ids=["429-rate-limit", "503-indisponible"])
def test_erreur_llm_renvoie_un_json_d_erreur_propre(http, fake_client_factory, erreur):
    fake_client_factory([erreur])
    rep = _analyser(http, ["texte A", "texte B"])
    assert rep.status_code >= 500 or rep.status_code == 429
    assert rep.is_json and "erreur" in rep.get_json()


def test_erreur_llm_ne_renvoie_jamais_un_succes(http, fake_client_factory):
    """Garde-fou : même sans gestion propre, une erreur LLM ne doit pas produire un faux rapport 200."""
    fake_client_factory([_erreur_http(openai.InternalServerError, 503)])
    rep = _analyser(http, ["texte A", "texte B"])
    assert rep.status_code >= 500


@pytest.mark.xfail(strict=True, reason="BUG-09 : aucun timeout explicite sur le client OpenAI (défaut 600 s) "
                                       "alors que Spring abandonne à 120 s -> requêtes zombies")
def test_delai_d_attente_du_client_openai_est_borne_a_120s_au_plus():
    """Le client doit expirer avant le timeout asynchrone de Spring (120 s)."""
    client = fs.get_client()
    assert client.timeout is not None
    assert float(getattr(client.timeout, "read", client.timeout)) <= 120


# ── Réponses dégradées du LLM ────────────────────────────────────────────────

@pytest.mark.xfail(strict=True, reason="BUG-07 : contenu de réponse LLM None (réponse vide) -> AttributeError non gérée")
def test_reponse_llm_vide_none_n_entraine_pas_d_exception():
    client = FakeClient([None])
    fs.compare_pair("Alice", "a", "1", "Bob", "b", "2", client)


def test_reponse_llm_chaine_vide_utilise_le_repli():
    res = fs.compare_pair("Alice", "a", "1", "Bob", "b", "2", FakeClient([""]))
    assert res["similarityScore"] == 0
    assert res["fraudIndicators"] == ["Impossible de parser la réponse IA."]


# ── Fichiers et textes problématiques ────────────────────────────────────────

def test_fichier_pdf_corrompu_renvoie_une_erreur_json_claire(http, fake_client_factory, tmp_path):
    fake_client_factory([llm_json(10)])
    corrompu = tmp_path / "corrompu.pdf"
    corrompu.write_bytes(b"%PDF-1.4 ceci n'est pas un vrai pdf \x00\x01\x02")
    corps = {"examen_id": 1, "copies": [
        {"copie_id": "1", "nom": "Alice", "chemin": str(corrompu), "contenu": ""},
        {"copie_id": "2", "nom": "Bob", "contenu": "texte"},
    ]}
    rep = http.post("/analyser", json=corps)
    assert rep.status_code == 500
    assert rep.is_json
    assert "Alice" in rep.get_json()["erreur"]


@pytest.mark.xfail(strict=True, reason="BUG-08 : une copie sans texte exploitable est quand même envoyée au LLM "
                                       "(comparaison de texte vide) au lieu d'être signalée")
def test_copie_vide_ne_doit_pas_etre_comparee_silencieusement(http, fake_client_factory):
    client = fake_client_factory([llm_json(10)])
    rep = _analyser(http, ["", "texte B"])
    assert rep.status_code == 400 or client.calls == []


def test_texte_arabe_traverse_le_service_sans_alteration(http, fake_client_factory):
    arabe = "هذا نص الإجابة الخاصة بالطالب"
    client = fake_client_factory([llm_json(77, verdict="تشابه كبير بين النصين")])
    rep = _analyser(http, [arabe, arabe + " مع تعديل"])
    assert rep.status_code == 200
    resultat = rep.get_json()["resultats"][0]
    assert resultat["verdict"] == "تشابه كبير بين النصين"
    assert arabe in client.prompts()[0]


def test_texte_arabe_est_tronque_par_caracteres_et_non_par_octets():
    texte = "ب" * 3001
    assert len(fs.truncate_text(texte)) == 3000


def test_corps_json_absent_renvoie_une_erreur(http):
    rep = http.post("/analyser", data="pas du json", content_type="application/json")
    assert rep.status_code >= 400
