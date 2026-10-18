"""Fixtures communes aux tests du microservice Flask (aucun appel réseau réel)."""
import os
import sys
from types import SimpleNamespace

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import flask_service  # noqa: E402


class FakeClient:
    """Faux client OpenAI : renvoie (ou lève) les réponses programmées, dans l'ordre.
    Le dernier élément est répété si la liste est épuisée."""

    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []
        self.chat = SimpleNamespace(completions=SimpleNamespace(create=self._create))

    def _create(self, **kwargs):
        self.calls.append(kwargs)
        reply = self.replies.pop(0) if len(self.replies) > 1 else self.replies[0]
        if isinstance(reply, Exception):
            raise reply
        message = SimpleNamespace(content=reply)
        return SimpleNamespace(choices=[SimpleNamespace(message=message)])

    def prompts(self):
        """Textes des prompts envoyés au LLM."""
        return [c["messages"][0]["content"] for c in self.calls]


@pytest.fixture
def fake_client_factory(monkeypatch):
    """Installe un FakeClient à la place de get_client() et le retourne."""

    def install(replies):
        client = FakeClient(replies)
        monkeypatch.setattr(flask_service, "get_client", lambda: client)
        return client

    return install


@pytest.fixture
def http():
    """Client de test Flask."""
    flask_service.app.config["TESTING"] = False  # on veut le comportement réel (500 géré par Flask)
    return flask_service.app.test_client()


def llm_json(score=50, **extra):
    """Réponse JSON bien formée du LLM, sérialisée."""
    import json

    body = {
        "similarity_score": score,
        "fraud_indicators": ["indice"],
        "unique_differences": ["différence"],
        "verdict": "verdict de test",
        "most_suspicious_sections": "Aucun",
    }
    body.update(extra)
    return json.dumps(body, ensure_ascii=False)
