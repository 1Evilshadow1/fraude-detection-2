# Rapport de tests de sécurité dynamiques — ExamGuard

**Responsable :** Omar ZAIRI · **Outil :** Postman / Newman 6 (collection `quality/security/ExamGuard-Securite.postman_collection.json`)
**Cible :** backend Spring Boot (`http://localhost:8084`) sur base MySQL jetable, jeu de données `quality/security/seed-securite.sql`
**Référentiel :** OWASP Top 10 (2021) · **Date d'exécution :** 18/10/2026

## 1. Résultat global

| Indicateur | Valeur |
|---|---|
| Requêtes exécutées | 48 (0 en erreur réseau) |
| Scripts de test exécutés | 34 (0 erreur de script) |
| Assertions | 38 — **17 réussies / 21 échouées** |
| Vulnérabilités distinctes prouvées | **11** (certaines assertions partagent une même cause) |

Principe : chaque assertion décrit le comportement **sécurisé attendu**. Une assertion qui échoue est donc une vulnérabilité prouvée, pas un test cassé.

Preuves : `preuves/08-newman-securite.png` (capture), `preuves/newman-securite.html` (rapport détaillé), `preuves/logs/08-newman-securite.txt` (journal brut), `preuves/logs/newman-junit.xml` (JUnit, importable dans l'outil de gestion de tests).

## 2. Registre des vulnérabilités

| ID | Gravité | OWASP | Scénarios | Constat observé |
|---|---|---|---|---|
| VULN-01 | Moyenne | A07 | S01–S04 | Requête sans jeton, jeton falsifié, `alg=none` ou expiré : réponse **403** au lieu de **401** (le plan T03 exige 401). Le rejet fonctionne, mais le code HTTP est faux. |
| VULN-02 | **Critique** | A02 / A05 | S05 | Un jeton ADMIN forgé avec le secret `jwt.secret` versionné dans `application.properties` est **accepté** (200). Quiconque lit le dépôt peut se fabriquer un accès. |
| VULN-03 | **Critique** | A01 | S06, S07 | Un professeur liste tous les comptes (`/Users` → 200) et **crée un compte ADMIN** (`/AddUser` → 202) : aucun contrôle de rôle sur les endpoints de gestion de comptes. |
| VULN-04 | Haute | A01 | S08–S11 | IDOR sur `/api/examens/{id}` : un professeur lit, modifie et **supprime** l'examen d'un autre enseignant, et lit ses copies (200 au lieu de 403/404). |
| VULN-05 | Haute | A01 | S12 | `GET /deleteProf/{id}` supprime un compte pour n'importe quel utilisateur authentifié, et via une méthode GET (exposé au CSRF et aux préchargements). |
| VULN-06 | **Critique** | A02 | S13, S16 | Les mots de passe sont exposés par l'API (`"mdp"` dans `/Users`) et un compte créé par `/AddUser` est **stocké et renvoyé en clair**. |
| VULN-07 | Haute | A02 / A07 | S14 | Le hash BCrypt d'un compte est accepté comme mot de passe à la connexion (*pass-the-hash*) : la fuite d'un hash équivaut à celle du mot de passe. |
| VULN-08 | Moyenne | A04 / A05 | S20, S24 | Aucune validation d'entrée : durée d'examen négative et JSON malformé aboutissent à un **403 générique** au lieu d'un 400 explicite. |
| VULN-09 | Haute | A04 / A08 | S21, S22 | Dépôt de copie : un fichier `.exe` et un fichier vide sont **acceptés** (201). Aucun contrôle d'extension, de type MIME ni de taille minimale. |
| VULN-10 | Haute | A05 | S23 | CORS : l'origine hostile `https://evil.example` est réfléchie avec `Access-Control-Allow-Credentials: true`. |
| VULN-11 | Moyenne | A07 | S29 | Aucune limitation de débit ni verrouillage : 15 échecs de connexion consécutifs répondent tous 401. |

## 3. Contrôles qui tiennent (17 assertions réussies)

Connexion et création d'examen (préparation), création de compte (S15), injection SQL dans le login (S17) et dans un paramètre de chemin, sans fuite de trace SQL/Java (S18), réponses servies en JSON avec `X-Content-Type-Options: nosniff` (S19), `X-Frame-Options` présent (S25), `/actuator/env` non exposé (S26), message d'erreur identique pour email inconnu et mot de passe erroné (S27), usurpation de rôle à la connexion refusée (S28).

## 4. Fiabilité de la campagne (limites assumées)

- **Faux positifs écartés.** Une première exécution produisait 20 échecs dont plusieurs provenaient de la collection elle-même : `S15` (rôle `PROFESSEUR` refusé par `/AddUser`), `S16` (`GET /User` exige un corps de requête) et surtout `S21`/`S22`, qui passaient à vide parce que `S11` avait supprimé l'examen cible (le contrôleur renvoie 404 pour toute `RuntimeException`). Corrections : tests destructifs (S10–S12) exécutés en dernier, garde-fou `S21b` qui vérifie que l'examen cible existe, `S16` lit désormais `/Users`.
- **Brute-force (S29).** La rafale est maintenant réellement envoyée (15 requêtes depuis le script de test) ; une seule requête ne prouvait rien.
- **HSTS non testé.** Spring Security n'émet `Strict-Transport-Security` que sur HTTPS ; l'assertion en HTTP local était invalide. Elle est remplacée par `X-Frame-Options` ; HSTS reste à vérifier en pré-production HTTPS (par exemple avec OWASP ZAP).
- **Périmètre.** Test boîte noire de l'API REST sur base jetable ; ni DAST d'interface web, ni test de charge. Les mots de passe du jeu de données ne servent qu'à cet environnement.

## 5. Corrections recommandées (par priorité)

1. **VULN-02** : sortir `jwt.secret` du dépôt (variable d'environnement), le régénérer, purger l'historique Git.
2. **VULN-03 / VULN-05** : `@PreAuthorize("hasRole('ADMIN')")` (ou `requestMatchers(...).hasRole`) sur les endpoints de comptes ; remplacer `GET /deleteProf` par `DELETE`.
3. **VULN-06 / VULN-07** : hacher à l'écriture avec BCrypt, comparer uniquement via `PasswordEncoder.matches`, retirer `mdp` des réponses (DTO).
4. **VULN-04** : vérifier la propriété de l'examen (`examen.getProfesseur().getId() == utilisateurCourant`) dans le service.
5. **VULN-09** : liste blanche d'extensions (`pdf`, `docx`), taille min/max, vérification du type réel.
6. **VULN-01 / VULN-08** : `AuthenticationEntryPoint` renvoyant 401, `@Valid` + `@RestControllerAdvice` pour des 400 explicites.
7. **VULN-10 / VULN-11** : restreindre les origines CORS à celles du frontend, ajouter un limiteur de débit (Bucket4j) ou un verrouillage temporaire.

## 6. Reproduire

```bash
docker compose -f quality/docker-compose.quality.yml up -d mysql-test
docker exec -i examguard-mysql-test mysql -uroot -proot railway < quality/security/seed-securite.sql
cd Back && ./mvnw spring-boot:run          # autre terminal
cd quality/security && python build_postman.py   # régénère la collection
npx -p newman newman run ExamGuard-Securite.postman_collection.json --working-dir .
```
