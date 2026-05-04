# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Exam fraud detection platform with three components: a Spring Boot backend (Java 17, port 8084), a React frontend (MUI, port 3000), and a Python Flask microservice (port 5000) that performs AI-powered pairwise plagiarism analysis using OpenRouter's free models.

## Build & Run

### Spring Boot (port 8084)
```bash
./mvnw spring-boot:run
```

### React frontend (port 3000)
```bash
cd Front/fraude-detection-front
npm start
```

### Python Flask microservice (port 5000)
```bash
# Requires OPENROUTER_API_KEY in .env or environment
source venv/bin/activate
python flask_service.py
```

### Tests
```bash
./mvnw test
```

### Prerequisites
- MySQL database `projetspring` on localhost:3306 (root, no password by default — see application.properties)
- Python 3.10+ with venv (`pip install -r requirements.txt`)
- Node.js 18+ for the frontend (`npm install` in `Front/fraude-detection-front`)
- `OPENROUTER_API_KEY` set in `.env` file at project root

## Architecture

**Three-component design:** React frontend communicates with the Spring Boot backend via REST (axios, base URL `http://localhost:8084`). Spring Boot is the main API and persistence layer. When fraud analysis is triggered, `AnalyseService` loads exam copies from MySQL, sends them to the Flask microservice at `POST /analyser`, receives similarity scores, and persists the report.

### Frontend (`Front/fraude-detection-front`)
- React 19 + MUI 9 + react-router-dom 7 + axios
- Two role-based layouts: `AdminLayout` (`/admin/*`) and `EnseignantLayout` (`/enseignant/*`)
- JWT authentication: token stored in `localStorage` as `examguard_token`, sent via `Authorization: Bearer` header (configured in `services/api.js`)
- Service files in `src/services/`: `api.js` (axios instance), `authService.js`, `enseignantService.js`, `adminService.js`
- Auth context in `src/context/AuthContext.jsx` — provides `login`, `logout`, `user`, `isAuthenticated`

### Backend (Spring Boot)
- **Security:** Spring Security + JWT (`security/` package). Stateless sessions, BCrypt password encoder. `/auth/**` endpoints are public, all others require a valid JWT.
- **Auth flow:** `POST /auth/login` validates credentials, maps frontend roles (`admin`→`ADMIN`, `enseignant`→`PROFESSEUR`), returns `{token, user}`. Supports both BCrypt and plain-text passwords for migration.
- **JwtUtil** generates/validates tokens with claims: `sub` (email), `userId`, `role`. Secret and expiration configured in `application.properties` (`jwt.secret`, `jwt.expiration`).
- **JwtAuthenticationFilter** extracts Bearer token, sets `SecurityContextHolder` with `ROLE_` prefix authorities.
- **CORS** configured in `SecurityConfig` (allows all origin patterns, credentials enabled, all methods including PATCH).

**Flask microservice (`flask_service.py`):** Extracts text from exam files (PDF via PyMuPDF vision, DOCX via python-docx, images via OpenRouter vision API), then compares all pairs using an LLM prompt that returns a JSON similarity report. `text_extractor.py` is a standalone CLI version of the same logic. **Extraction priority:** file on disk first (`cheminFichier`), then `contenu` field as fallback.

**Data flow for fraud detection:**
1. Spring loads `Copie` entities (with file paths and/or pre-extracted text) for a given `Examen`
2. Sends to Flask `/analyser` as JSON (copie_id, student name, file path, optional content)
3. Flask reads the file from disk if available (DOCX/PDF/image), falls back to `contenu` text
4. Pairwise LLM comparison, returns `RapportDTO`-shaped JSON
5. Spring persists results as `Rapport` entity with raw JSON in `resultats_json` (LONGTEXT)

**Rapport lifecycle:** statut transitions through `EN_COURS` → `TERMINE` | `ERREUR`

## Key API Endpoints

### Authentication
- `POST /auth/login` — `{email, password, role}` → `{token, user}`
- `GET /auth/me` — current user profile (requires JWT)
- `POST /auth/logout` — no-op (client clears token)

### Examen & Copies (all require JWT)
- `POST /api/examens` — create exam
- `GET /api/examens/professeur/{profId}` — exams by professor
- `POST /api/copies` — submit a student copy
- `GET /api/copies/examen/{examenId}` — list copies for an exam
- `PATCH /api/copies/{id}/note?note=X` — grade a copy

### Fraud Analysis
- `POST /api/analyses/examen/{examenId}` — trigger fraud analysis
- `GET /api/analyses/examen/{examenId}` — list all reports for an exam
- `GET /api/analyses/examen/{examenId}/dernier` — latest report

### Admin (legacy endpoints, no `/api` prefix)
- `GET /allProf`, `POST /addProf`, `GET /deleteProf/{id}`
- `GET /AllMat`, `POST /addMat/{id}`, `GET /deleteMat/{id}`

### Flask
- `POST /analyser`, `GET /health`

## Domain Model

Core entities: `Examen` (belongs to `Prof`), `Copie` (belongs to `Examen` + `Etudiant`), `Rapport` (belongs to `Examen`). Supporting: `Prof`, `Etudiant`, `Mat` (matiere), `User`/`Role`.

**Inheritance:** `User` uses `TABLE_PER_CLASS` — each subclass (`Prof` → `professeur_tab`, `Etudiant` → `etudiant_tab`) has its own table. IDs are manually assigned (no `@GeneratedValue`). Use custom `findXxxById()` methods (e.g. `findProfById`) instead of the inherited `CrudRepository.findById()` which generates problematic UNION queries across all tables in the hierarchy.

`RapportDTO` and `ResultatPaireDTO` are the DTOs exchanged between Spring and Flask — they map to the Flask `/analyser` response format.

## Configuration

- `ia.service.url` in `application.properties` controls the Flask microservice URL (default `http://localhost:5000`)
- `jwt.secret` and `jwt.expiration` (default 24h) in `application.properties`
- Async request timeout is 120s (`spring.mvc.async.request-timeout`) because LLM analysis can be slow
- Hibernate ddl-auto is `update` — schema changes auto-apply
- `AppConfig` registers `JavaTimeModule` on `ObjectMapper` for LocalDateTime serialization
- Frontend API base URL: `REACT_APP_API_URL` env var or defaults to `http://localhost:8084`

## Known Issues / Missing Endpoints

The following frontend service calls do not yet have matching backend endpoints:
- `PUT /profs/{id}` — update professor
- `PUT /matieres/{id}` — update matiere
- `GET /admin/stats`, `GET /admin/activity` — admin dashboard
- `GET /enseignant/profil`, `PUT /enseignant/profil` — teacher profile
- `GET /enseignant/liste-noire`, `DELETE /enseignant/liste-noire/{id}` — blacklist
