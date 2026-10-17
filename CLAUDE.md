# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Fraud detection ("ExamGuard") for exam answer sheets: a Spring Boot backend compares student copies (PDF/DOCX) for similarity using an AI microservice, and a React frontend lets enseignants (teachers) upload exams, run analyses, and view fraud reports; admins manage accounts/étudiants/matières.

Three components:

1. **Back/** — Spring Boot 4 (`com.example.ProjetSpring`, Java 17), MySQL via JPA, JWT auth. Runs on port **8084**.
2. **Back/flask_service.py** — Python Flask AI microservice on port **5000** that extracts text from PDF/DOCX and calls an OpenRouter LLM (`nvidia/nemotron-nano-12b-v2-vl:free`) to score similarity between copy pairs. Requires `OPENROUTER_API_KEY` env var (see `Back/.env`).
3. **Front/fraude-detection-front/** — Create React App (React 19, MUI 9, react-router 7, axios).

## Commands

Backend (from `Back/`):
```bash
./mvnw spring-boot:run          # run backend on :8084
./mvnw clean package -DskipTests
./mvnw test                     # tests (src/test/java/...)
python3 flask_service.py        # run AI microservice on :5000
```

Frontend (from `Front/fraude-detection-front/`):
```bash
npm start        # dev server
npm run build    # CI=false && react-scripts build
npm test         # react-scripts test
```

Docker: both have `dockerfile`s (backend multi-stage Maven build → JRE 21; frontend builds static assets).

## Architecture

- The Spring backend calls the Flask service at `ia.service.url` (default `http://localhost:5000`, set in `Back/src/main/resources/application.properties`) using a `RestTemplate` in `Services/AnalyseService.java`. `AnalyseController` (`/api/analyses/examen/{id}`) builds a JSON payload of copies (path + extracted text) and expects a `RapportDTO` back, which it persists as a `Rapport` entity.
- The Flask service returns similarity scores mapped into `FRAUD_LEVELS` tiers; results per pair go to `ResultatPaireDTO`.
- Auth: `security/SecurityConfig` + `JwtAuthenticationFilter`/`JwtUtil` (JWT secret/expiry in `application.properties`). Frontend stores the token in `localStorage` under `examguard_token` and attaches it via an axios interceptor in `src/services/api.js`.
- Frontend base URL: `REACT_APP_API_URL` env var, defaulting to the Railway deployment `https://frauddetection2-production.up.railway.app` — set it to `http://localhost:8084` for local dev.
- All API paths are under `/api/...` (controllers: Auth, Account, Prof, Etudiant, Examen, Copie, Mat, Analyse).
- Domain entities (User/Prof/Etudiant/Examen/Copie/Rapport/Mat/Role/Resultat) in `models/`, Spring Data repos in `repository/`, business logic in `Services/`, REST in `Controller/`.
- Config notes: `ddl-auto=update` (schema auto-migrated from entities), multipart upload limit 50MB, CORS in `config/CorsConfig.java`, 120s async timeout for long analyses.
- Commit messages and code comments in the repo are largely in French; the UI is French-language — follow that convention.
