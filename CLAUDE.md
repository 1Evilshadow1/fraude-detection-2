# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Exam fraud detection platform with two services: a Spring Boot backend (Java 17) managing exams, students, and copies, and a Python Flask microservice that performs AI-powered pairwise plagiarism analysis using OpenRouter's free models.

## Build & Run

### Spring Boot (port 8084)
```bash
./mvnw spring-boot:run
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
- `OPENROUTER_API_KEY` set in `.env` file at project root

## Architecture

**Two-service design:** Spring Boot is the main API and persistence layer. When fraud analysis is triggered (`POST /api/analyses/examen/{id}`), `AnalyseService` loads exam copies from MySQL, sends them to the Flask microservice at `POST /analyser`, receives similarity scores, and persists the report.

**Flask microservice (`flask_service.py`):** Extracts text from exam files (PDF via PyMuPDF vision, DOCX via python-docx, images via OpenRouter vision API), then compares all pairs using an LLM prompt that returns a JSON similarity report. `text_extractor.py` is a standalone CLI version of the same logic. **Extraction priority:** file on disk first (`cheminFichier`), then `contenu` field as fallback — this ensures the full document content is always used when a file is available.

**Data flow for fraud detection:**
1. Spring loads `Copie` entities (with file paths and/or pre-extracted text) for a given `Examen`
2. Sends to Flask `/analyser` as JSON (copie_id, student name, file path, optional content)
3. Flask reads the file from disk if available (DOCX/PDF/image), falls back to `contenu` text
4. Pairwise LLM comparison, returns `RapportDTO`-shaped JSON
4. Spring persists results as `Rapport` entity with raw JSON in `resultats_json` (LONGTEXT)

**Rapport lifecycle:** statut transitions through `EN_COURS` → `TERMINE` | `ERREUR`

## Key API Endpoints

- `POST /api/analyses/examen/{examenId}` — trigger fraud analysis
- `GET /api/analyses/examen/{examenId}` — list all reports for an exam
- `GET /api/analyses/examen/{examenId}/dernier` — latest report
- `POST /api/copies` — submit a student copy (with validation, returns 400/404 on bad input)
- `GET /api/copies/examen/{examenId}` — list copies for an exam
- `PATCH /api/copies/{id}/note?note=X` — grade a copy
- `GET /api/etudiants/{id}` — get student by ID
- Flask: `POST /analyser`, `GET /health`

## Domain Model

Core entities: `Examen` (belongs to `Prof`), `Copie` (belongs to `Examen` + `Etudiant`), `Rapport` (belongs to `Examen`). Supporting: `Prof`, `Etudiant`, `Mat` (matiere), `User`/`Role`.

`RapportDTO` and `ResultatPaireDTO` are the DTOs exchanged between Spring and Flask — they map to the Flask `/analyser` response format.

## Configuration

- `ia.service.url` in `application.properties` controls the Flask microservice URL (default `http://localhost:5000`)
- Async request timeout is 120s (`spring.mvc.async.request-timeout`) because LLM analysis can be slow
- Hibernate ddl-auto is `update` — schema changes auto-apply
- `AppConfig` registers `JavaTimeModule` on `ObjectMapper` for LocalDateTime serialization
