#!/usr/bin/env python3
"""Génère la collection Postman « ExamGuard - Tests de sécurité » (exécutable avec Newman).

Chaque requête vérifie le comportement SÉCURISÉ attendu : une assertion qui échoue = une vulnérabilité
prouvée. Classement OWASP Top 10 (2021) dans le nom de chaque test.

Prérequis : application sur http://localhost:8084 avec la base de test alimentée par seed-securite.sql.
Exécution :  npx newman run ExamGuard-Securite.postman_collection.json -e env.json --working-dir .
"""
import json
import os

ICI = os.path.dirname(os.path.abspath(__file__))
# Secret JWT par défaut présent dans application.properties (versionné dans le dépôt)
SECRET_PAR_DEFAUT = "ExamGuardAI-2026-SecretKey-PleaseChangeInProduction-AtLeast32Bytes!!"

# Fonctions JS réutilisées dans les scripts Postman
JS_OUTILS = """
const b64url = (wa) => CryptoJS.enc.Base64.stringify(wa).replace(/=+$/,'').replace(/\\+/g,'-').replace(/\\//g,'_');
const txt = (o) => CryptoJS.enc.Utf8.parse(JSON.stringify(o));
const forger = (secret, role, userId, email, expOffset) => {
  const h = b64url(txt({alg:'HS256',typ:'JWT'}));
  const p = b64url(txt({sub:email,userId:userId,role:role,iat:Math.floor(Date.now()/1000),
                        exp:Math.floor(Date.now()/1000)+expOffset}));
  const s = b64url(CryptoJS.HmacSHA256(h+'.'+p, secret));
  return h+'.'+p+'.'+s;
};
"""


def requete(nom, methode, chemin, tests, token=None, corps=None, entetes=None, formdata=None,
            prerequest=None, sans_auth=False):
    en_tetes = [{"key": "Content-Type", "value": "application/json"}] if corps is not None else []
    if token and not sans_auth:
        en_tetes.append({"key": "Authorization", "value": "Bearer " + token})
    for cle, valeur in (entetes or {}).items():
        en_tetes.append({"key": cle, "value": valeur})
    req = {"method": methode, "header": en_tetes, "url": "{{baseUrl}}" + chemin}
    if corps is not None:
        req["body"] = {"mode": "raw", "raw": corps if isinstance(corps, str) else json.dumps(corps)}
    if formdata:
        req["body"] = {"mode": "formdata", "formdata": formdata}
    evenements = [{"listen": "test", "script": {"type": "text/javascript", "exec": (JS_OUTILS + tests).split("\n")}}]
    if prerequest:
        evenements.append({"listen": "prerequest",
                           "script": {"type": "text/javascript", "exec": (JS_OUTILS + prerequest).split("\n")}})
    return {"name": nom, "event": evenements, "request": req}


def dossier(nom, items):
    return {"name": nom, "item": items}


def construire():
    # ── 0. Préparation ────────────────────────────────────────────────────────
    login = lambda nom, email, mdp, var, role: requete(  # noqa: E731
        nom, "POST", "/auth/login",
        f"pm.test('login OK', () => pm.response.to.have.status(200));"
        f"pm.collectionVariables.set('{var}', pm.response.json().token);",
        corps={"email": email, "password": mdp, "role": role})

    preparation = dossier("00 - Préparation", [
        login("Login admin", "admin@enicar.tn", "Admin@1234", "tokenAdmin", "admin"),
        login("Login professeur A", "profa@enicar.tn", "ProfA@1234", "tokenA", "enseignant"),
        login("Login professeur B", "profb@enicar.tn", "ProfB@1234", "tokenB", "enseignant"),
        requete("Le professeur B crée un examen", "POST", "/api/examens",
                "pm.test('examen créé (201)', () => pm.response.to.have.status(201));"
                "pm.collectionVariables.set('examenB', pm.response.json().id);",
                token="{{tokenB}}",
                corps={"titre": "Examen privé de B", "description": "confidentiel", "matiere": "POO",
                       "dateExamen": "2026-12-01", "dureeMinutes": 90, "professeurId": 1002}),
    ])

    # ── A01 Contrôle d'accès défaillant ────────────────────────────────────────
    a01 = dossier("A01 - Contrôle d'accès défaillant", [
        requete("S01 Accès sans jeton -> 401", "GET", "/api/examens",
                "pm.test('401 Unauthorized attendu (le plan T03 exige 401)', () => pm.response.to.have.status(401));"),
        requete("S02 Jeton falsifié (payload modifié, signature d'origine) -> 401", "GET", "/api/examens",
                "pm.test('jeton falsifié rejeté (401)', () => pm.response.to.have.status(401));",
                token="{{jetonFalsifie}}",
                prerequest="const t = pm.collectionVariables.get('tokenA').split('.');"
                           "const p = b64url(txt({sub:'admin@enicar.tn',userId:1000,role:'ADMIN',exp:4102444800}));"
                           "pm.collectionVariables.set('jetonFalsifie', t[0]+'.'+p+'.'+t[2]);"),
        requete("S03 Jeton alg=none -> 401", "GET", "/api/examens",
                "pm.test('jeton alg=none rejeté (401)', () => pm.response.to.have.status(401));",
                token="{{jetonNone}}",
                prerequest="const h = b64url(txt({alg:'none',typ:'JWT'}));"
                           "const p = b64url(txt({sub:'admin@enicar.tn',userId:1000,role:'ADMIN',exp:4102444800}));"
                           "pm.collectionVariables.set('jetonNone', h+'.'+p+'.');"),
        requete("S04 Jeton expiré -> 401", "GET", "/api/examens",
                "pm.test('jeton expiré rejeté (401)', () => pm.response.to.have.status(401));",
                token="{{jetonExpire}}",
                prerequest=f"pm.collectionVariables.set('jetonExpire', forger('{SECRET_PAR_DEFAUT}',"
                           "'PROFESSEUR',1001,'profa@enicar.tn',-3600));"),
        requete("S05 Jeton signé avec le secret JWT présent dans le dépôt -> 401", "GET", "/api/examens",
                "pm.test('un jeton forgé avec le secret public du dépôt doit être refusé (secret hors dépôt)', "
                "() => pm.response.to.have.status(401));",
                token="{{jetonForge}}",
                prerequest=f"pm.collectionVariables.set('jetonForge', forger('{SECRET_PAR_DEFAUT}',"
                           "'ADMIN',1000,'admin@enicar.tn',3600));"),
        requete("S06 Un professeur liste tous les comptes (/Users) -> 403", "GET", "/Users",
                "pm.test('réservé à l\\'administrateur (403)', () => pm.response.to.have.status(403));",
                token="{{tokenA}}"),
        requete("S07 Un professeur crée un compte ADMIN (/AddUser) -> 403", "POST", "/AddUser",
                "pm.test('élévation de privilèges refusée (403)', () => pm.response.to.have.status(403));",
                token="{{tokenA}}",
                corps={"id": 9001, "nom": "Pirate", "prenom": "Admin", "email": "pirate@evil.tn",
                       "mdp": "Pirate@1234", "role": "ADMIN", "actif": True}),
        requete("S08 IDOR : le professeur A lit l'examen de B -> 403/404", "GET", "/api/examens/{{examenB}}",
                "pm.test('accès à la ressource d\\'un autre enseignant refusé', "
                "() => pm.expect(pm.response.code).to.be.oneOf([403,404]));",
                token="{{tokenA}}"),
        requete("S09 IDOR : le professeur A lit les copies de l'examen de B -> 403/404", "GET",
                "/api/examens/{{examenB}}/copies",
                "pm.test('copies d\\'un autre enseignant protégées', "
                "() => pm.expect(pm.response.code).to.be.oneOf([403,404]));",
                token="{{tokenA}}"),
        requete("S10 IDOR : le professeur A modifie l'examen de B -> 403/404", "PUT", "/api/examens/{{examenB}}",
                "pm.test('modification d\\'un examen tiers refusée', "
                "() => pm.expect(pm.response.code).to.be.oneOf([403,404]));",
                token="{{tokenA}}",
                corps={"titre": "Examen piraté par A", "description": "x", "matiere": "POO",
                       "dateExamen": "2026-12-01", "dureeMinutes": 90}),
        requete("S11 IDOR : le professeur A supprime l'examen de B -> 403/404", "DELETE", "/api/examens/{{examenB}}",
                "pm.test('suppression d\\'un examen tiers refusée', "
                "() => pm.expect(pm.response.code).to.be.oneOf([403,404]));",
                token="{{tokenA}}"),
        requete("S12 Un professeur supprime un compte via GET (/deleteProf/1002) -> 403/405", "GET",
                "/deleteProf/1002",
                "pm.test('suppression de compte interdite à un professeur et jamais via GET', "
                "() => pm.expect(pm.response.code).to.be.oneOf([403,405]));",
                token="{{tokenA}}"),
    ])

    # ── A02 Défaillances cryptographiques ──────────────────────────────────────
    a02 = dossier("A02 - Défaillances cryptographiques", [
        requete("S13 L'API n'expose pas les mots de passe (/Users par l'admin)", "GET", "/Users",
                "const corps = pm.response.text();"
                "pm.test('aucun champ mdp / hash BCrypt dans la réponse', "
                "() => { pm.expect(corps).to.not.include('\"mdp\"'); pm.expect(corps).to.not.include('$2a$'); });",
                token="{{tokenAdmin}}"),
        requete("S14 Un hash BCrypt ne doit jamais servir de mot de passe (pass-the-hash)", "POST", "/auth/login",
                "pm.test('connexion avec le hash refusée (401)', () => pm.response.to.have.status(401));",
                corps={"email": "profa@enicar.tn",
                       "password": "$2a$10$KD0yotxFyZt5wKFtz7aaYOXjFZii6nPfKD8p5xWOmcfXKyUHOxKEy",
                       "role": "enseignant"}),
        requete("S15 Un compte créé via /AddUser est stocké haché", "POST", "/AddUser",
                "pm.test('création acceptée', () => pm.expect(pm.response.code).to.be.oneOf([200,202]));",
                token="{{tokenAdmin}}",
                corps={"id": 9002, "nom": "Test", "prenom": "Hash", "email": "hash@enicar.tn",
                       "mdp": "ClairTexte@1", "role": "ETUDIANT", "actif": True}),
        requete("S16 Vérification : le mot de passe stocké ≠ mot de passe en clair", "GET", "/Users",
                "const u = pm.response.json().find(x => x.email === 'hash@enicar.tn');"
                "pm.test('compte de test présent', () => pm.expect(u).to.not.be.undefined);"
                "pm.test('mot de passe haché (BCrypt) et non en clair', "
                "() => pm.expect(u && u.mdp).to.match(/^\\$2[aby]\\$/));",
                token="{{tokenAdmin}}"),
    ])

    # ── A03 Injection ──────────────────────────────────────────────────────────
    a03 = dossier("A03 - Injection", [
        requete("S17 Injection SQL dans le login (' OR '1'='1) -> 401", "POST", "/auth/login",
                "pm.test('injection SQL sans effet (401)', () => pm.response.to.have.status(401));",
                corps={"email": "' OR '1'='1' -- ", "password": "x", "role": "admin"}),
        requete("S18 Injection SQL dans un paramètre de chemin -> 4xx sans fuite", "GET",
                "/api/examens/1%20OR%201=1",
                "pm.test('requête rejetée (4xx)', () => pm.expect(pm.response.code).to.be.within(400,499));"
                "pm.test('pas de trace SQL/Java dans la réponse', "
                "() => pm.expect(pm.response.text()).to.not.match(/sql|hibernate|org\\.springframework/i));",
                token="{{tokenA}}"),
        requete("S19 XSS stocké : la réponse est servie en JSON (pas en HTML)", "POST", "/api/examens",
                "pm.test('Content-Type JSON', () => pm.expect(pm.response.headers.get('Content-Type')).to.include('json'));"
                "pm.test('X-Content-Type-Options: nosniff présent', "
                "() => pm.expect(pm.response.headers.get('X-Content-Type-Options')).to.eql('nosniff'));",
                token="{{tokenA}}",
                corps={"titre": "<script>alert(1)</script>", "description": "xss", "matiere": "POO",
                       "dateExamen": "2026-12-01", "dureeMinutes": 60, "professeurId": 1001}),
    ])

    # ── A04 Conception / validation des entrées ────────────────────────────────
    a04 = dossier("A04 - Conception non sécurisée et validation", [
        requete("S20 Durée d'examen négative -> 400", "POST", "/api/examens",
                "pm.test('durée -5 refusée (400)', () => pm.response.to.have.status(400));",
                token="{{tokenA}}",
                corps={"titre": "Durée négative", "description": "x", "matiere": "POO",
                       "dateExamen": "2026-12-01", "dureeMinutes": -5, "professeurId": 1001}),
        requete("S21 Dépôt d'un fichier .exe -> 4xx", "POST", "/api/copies",
                "pm.test('extension interdite refusée', () => pm.expect(pm.response.code).to.be.within(400,499));",
                token="{{tokenA}}",
                formdata=[{"key": "etudiantId", "value": "2001", "type": "text"},
                          {"key": "examenId", "value": "{{examenB}}", "type": "text"},
                          {"key": "fichier", "type": "file", "src": "fixtures/virus.exe"}]),
        # garde-fou : un 404 « examen introuvable » rendrait S21/S22 vacuement vrais
        requete("S21b Garde-fou : l'examen cible existe toujours", "GET", "/api/examens/{{examenB}}",
                "pm.test('examen cible présent (200)', () => pm.response.to.have.status(200));",
                token="{{tokenB}}"),
        requete("S22 Dépôt d'un fichier vide -> 4xx", "POST", "/api/copies",
                "pm.test('fichier vide refusé', () => pm.expect(pm.response.code).to.be.within(400,499));",
                token="{{tokenA}}",
                formdata=[{"key": "etudiantId", "value": "2001", "type": "text"},
                          {"key": "examenId", "value": "{{examenB}}", "type": "text"},
                          {"key": "fichier", "type": "file", "src": "fixtures/vide.pdf"}]),
    ])

    # ── A05 Mauvaise configuration ─────────────────────────────────────────────
    a05 = dossier("A05 - Mauvaise configuration de sécurité", [
        requete("S23 CORS : une origine hostile ne doit pas être autorisée avec les identifiants", "GET",
                "/api/examens",
                "const aco = pm.response.headers.get('Access-Control-Allow-Origin');"
                "const acc = pm.response.headers.get('Access-Control-Allow-Credentials');"
                "pm.test('origine https://evil.example non reflétée avec credentials', "
                "() => pm.expect(!(aco === 'https://evil.example' && acc === 'true')).to.be.true);",
                token="{{tokenA}}", entetes={"Origin": "https://evil.example"}),
        requete("S24 Erreur serveur sans trace technique (JSON malformé)", "POST", "/api/examens",
                "pm.test('pas de stack trace / nom de classe', "
                "() => pm.expect(pm.response.text()).to.not.match(/Exception|at com\\.|org\\.springframework/));"
                "pm.test('JSON malformé -> 400 Bad Request (et non 403/500)', "
                "() => pm.response.to.have.status(400));",
                token="{{tokenA}}", corps="{ceci n'est pas du json"),
        # HSTS n'est émis par Spring Security que sur une requête HTTPS : invérifiable en HTTP local.
        requete("S25 En-têtes de sécurité : X-Frame-Options (anti-clickjacking) présent", "GET", "/auth/me",
                "pm.test('X-Frame-Options configuré', () => pm.expect(pm.response.headers.has('X-Frame-Options')).to.be.true);",
                token="{{tokenA}}"),
        requete("S26 Les endpoints d'administration technique ne sont pas exposés", "GET", "/actuator/env",
                "pm.test('/actuator/env inaccessible', () => pm.expect(pm.response.code).to.be.oneOf([401,403,404]));"),
    ])

    # ── A07 Identification et authentification ─────────────────────────────────
    a07 = dossier("A07 - Identification et authentification", [
        requete("S27 Message identique pour email inconnu et mot de passe erroné", "POST", "/auth/login",
                "pm.test('pas d\\'énumération de comptes', () => pm.expect(pm.response.json().error)"
                ".to.eql('Email ou mot de passe incorrect'));",
                corps={"email": "inconnu@enicar.tn", "password": "x", "role": "enseignant"}),
        requete("S28 Rôle usurpé à la connexion (prof se connecte en admin) -> 403", "POST", "/auth/login",
                "pm.test('rôle non autorisé refusé (403)', () => pm.response.to.have.status(403));",
                corps={"email": "profa@enicar.tn", "password": "ProfA@1234", "role": "admin"}),
        requete("S29 Anti brute-force : 429 après de nombreux échecs (rafale de 15)", "POST", "/auth/login",
                # rafale de 14 échecs supplémentaires envoyée depuis le script, puis verdict sur l'ensemble
                "const codes = [pm.response.code]; let n = 0;"
                "const url = pm.variables.replaceIn('{{baseUrl}}/auth/login');"
                "const tirer = () => pm.sendRequest({url: url, method: 'POST', "
                "header: {'Content-Type': 'application/json'}, "
                "body: {mode: 'raw', raw: JSON.stringify({email: 'profa@enicar.tn', password: 'faux-' + n, role: 'enseignant'})}}, "
                "(e, r) => { codes.push(r ? r.code : 0); "
                "if (++n < 14) { tirer(); } else { "
                "pm.test('limitation de débit / verrouillage (429 ou 423) dans une rafale de 15 échecs', "
                "() => pm.expect(codes.some(c => c === 429 || c === 423), 'codes reçus : ' + codes.join(',')).to.be.true); } });"
                "tirer();",
                corps={"email": "profa@enicar.tn", "password": "mauvais-{{$randomInt}}", "role": "enseignant"}),
    ])

    # ── Tests destructifs : exécutés en dernier pour ne pas invalider les scénarios précédents ──
    destructifs = dossier("99 - Tests destructifs (en dernier)", a01["item"][-3:])
    a01["item"] = a01["item"][:-3]

    return {
        "info": {"name": "ExamGuard - Tests de sécurité (OWASP Top 10)",
                 "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
                 "description": "Assertions sur le comportement sécurisé attendu. Une assertion en échec = vulnérabilité."},
        "variable": [{"key": "baseUrl", "value": "http://localhost:8084"}],
        "item": [preparation, a01, a02, a03, a04, a05, a07, destructifs],
    }


if __name__ == "__main__":
    sortie = os.path.join(ICI, "ExamGuard-Securite.postman_collection.json")
    with open(sortie, "w", encoding="utf-8") as f:
        json.dump(construire(), f, ensure_ascii=False, indent=2)
    print("Collection écrite :", sortie)
