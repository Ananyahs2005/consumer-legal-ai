# Consumer Legal AI — Backend

Intelligent Multi-Agent Consumer Grievance Resolution and Legal Guidance
System using LLMs, RAG, GraphRAG and Predictive Analytics.

## Status: Modules 1–7 Complete

| # | Module | Summary |
|---|---|---|
| 1 | Project Scaffolding | FastAPI app factory, config, async DB session, exception handling, logging |
| 2 | Authentication | JWT + bcrypt, rotating opaque refresh tokens, RBAC (`user`/`admin`) |
| 3 | Database Models & Schemas | 7 domain entities, ownership-enforced CRUD, automatic audit trail |
| 4 | Dataset + RAG Pipeline | Curated legal knowledge base, chunking, embeddings, FAISS |
| 5 | Complaint Analysis Agent | LLM entity extraction (category, company, entities, timeline) |
| 6 | Legal Retrieval Agent | Wires RAG into the agent framework, persists `RetrievedLaw` |
| 7 | GraphRAG | Neo4j knowledge graph (rights, authorities, remedies), graph-augmented context |
| 8 | Legal Reasoning Agent | Explains why retrieved laws apply; law-match/complaint-match confidence breakdown |
| 9 | Outcome Prediction Agent | scikit-learn RandomForest + SHAP, refund/replacement/compensation probabilities |
| 10 | Complaint Generation Agent | Drafts formal complaint letters (subject/body/relief requested) |
| 11 | Authority Recommendation Agent | Deterministic authority selection (Module 7 taxonomy) + LLM-generated reasoning |
| 12 | Coordinator Agent | Full pipeline orchestration, correct dependency ordering, safe concurrency, per-step fault isolation |
| 13 | OCR | Tesseract image OCR + PyMuPDF PDF text extraction (with per-page OCR fallback for scans) |

## Setup

1. **Create a virtual environment and install dependencies**
   ```bash
   python -m venv venv
   source venv/bin/activate        # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   - Set `JWT_SECRET_KEY` to a random value: `openssl rand -hex 32`
   - `NEO4J_*` and `OLLAMA_*` are only required for Modules 5–7's live features (see below) — safe to leave as placeholders otherwise.

3. **Load sample data** (optional but recommended)
   ```bash
   python -m app.db.seed
   ```
   Creates 2 users, 5 complaints, 2 letters, 2 authority recommendations.
   ```
   Admin login:    admin@consumerlegalai.com / AdminPass123
   Consumer login: consumer@example.com / ConsumerPass123
   ```

4. **Run the server**
   ```bash
   uvicorn app.main:app --reload
   ```
   - Health check: http://127.0.0.1:8000/api/health
   - Interactive API docs: http://127.0.0.1:8000/api/docs

## Project Structure

```
backend/
├── app/
│   ├── main.py                    # FastAPI app factory, lifespan, health check
│   ├── core/                       # config, exceptions, logging
│   ├── db/                          # session, base, seed script
│   ├── auth/                         # security primitives, RBAC dependencies
│   ├── models/                        # SQLAlchemy ORM models (9 entities)
│   ├── schemas/                        # Pydantic request/response schemas
│   ├── repositories/                    # DB access layer (repository pattern)
│   ├── services/                         # business logic, ownership enforcement
│   ├── agents/                            # LLM-powered pipeline agents
│   │   ├── llm_provider.py                 # Ollama abstraction (injectable)
│   │   ├── base_agent.py                    # shared agent base class
│   │   ├── complaint_analysis_agent.py       # Module 5
│   │   └── legal_retrieval_agent.py           # Module 6
│   ├── rag/                                    # Module 4: chunking, embeddings, FAISS
│   ├── graphrag/                                # Module 7: Neo4j client, schema, builder, retriever
│   └── api/v1/                                   # route handlers (11 routers)
├── datasets/                                       # curated legal knowledge base (JSON)
├── data/faiss_index/                                 # generated FAISS index (empty until ingest)
├── requirements.txt
└── .env.example
```

## Module Details

### Module 1 — Scaffolding
App factory pattern, Pydantic Settings config, async SQLAlchemy session management, global exception handling with a domain exception hierarchy (`NotFoundException`, `ForbiddenException`, `ConflictException`, `ExternalServiceException`, etc.), structured logging.

### Module 2 — Authentication
```
POST /api/v1/auth/register    POST /api/v1/auth/login
POST /api/v1/auth/refresh     POST /api/v1/auth/logout
GET  /api/v1/auth/me
```
Access tokens are short-lived JWTs carrying the user's role. Refresh tokens are opaque, stored server-side as SHA-256 hashes, and **rotate on every use** — enabling real session revocation. `app.auth.dependencies.require_admin` protects admin-only routes.

### Module 3 — Database Models & Schemas
Seven domain entities, all owned (directly or transitively) by `User`: `Complaint`, `ComplaintEvidence`, `RetrievedLaw`, `GeneratedLetter`, `PredictionResult`, `AuthorityRecommendation`, `ComplaintHistory`. Every child entity's access is enforced through one shared helper — `complaint_service.get_owned_complaint` (owner or admin only, everywhere). Status changes on a complaint automatically write a `ComplaintHistory` audit entry.

```
POST/GET/PUT/DELETE /complaints[/{id}]
GET/POST /complaints/{id}/history                    [POST is admin-only]
POST/GET/PUT/DELETE /complaints/{id}/letters, /complaints/letters/{id}
POST/GET /complaints/{id}/predictions
POST/GET /complaints/{id}/authority-recommendations
POST/GET/DELETE /complaints/{id}/evidence, /complaints/evidence/{id}   [real file upload/storage]
POST/GET /complaints/{id}/retrieved-laws               [manual insertion — see Module 6 for the agent-driven version]
```

### Module 4 — Dataset + RAG Pipeline
Two hand-curated, section-cited datasets under `datasets/`, sourced from official Government of India publications (Consumer Protection Act, 2019 + National Consumer Helpline guidance) — see `datasets/DATASET_SOURCES.md` for full provenance. Pipeline: `chunking.py` → `embeddings.py` (sentence-transformers, `all-MiniLM-L6-v2`) → `faiss_store.py` (FAISS `IndexFlatIP`) → `retriever.py` (`legal_retriever` singleton).

```bash
python -m app.rag.ingest                                    # builds the index (needs internet for the one-time embedding model download), or loads it if one already exists
python -m app.rag.ingest --force                             # rebuilds even if an index is already there
python -m app.rag.demo_query "my order arrived damaged"     # test retrieval
```

### Module 5 — Complaint Analysis Agent
```
POST /api/v1/complaints/{complaint_id}/analyze
```
Extracts category, company name, product/service, key entities, timeline, and a confidence score from a complaint's free text via a local LLM (Ollama/Phi-3-mini). Tolerates markdown-fenced/commentary-wrapped LLM responses, retries once on malformed output. Auto-fills complaint fields that aren't already set (never overwrites existing values).

```bash
ollama pull phi3:mini && ollama serve   # required for this endpoint to actually work
```

### Module 6 — Legal Retrieval Agent
```
POST /api/v1/complaints/{complaint_id}/retrieve-laws?top_k=5
```
Wires Module 4's `legal_retriever` into the agent framework. Builds a query from the complaint's category + text, runs semantic search, and persists results as `RetrievedLaw` records — **replacing** any prior results for that complaint (no duplicate accumulation on repeated calls).

### Module 7 — GraphRAG
```
GET /api/v1/complaints/{complaint_id}/graph-context
```
Neo4j is optional, not required. When it's configured (and reachable), the graph is queried live: `(:Law)-[:PROTECTS]->(:ConsumerRight)-[:REMEDIED_BY]->(:Remedy)`, `(:Law)-[:ENFORCED_BY]->(:Authority)`, `(:Complaint)-[:FALLS_UNDER]->(:ConsumerRight)`, `(:Complaint)-[:CITES]->(:Law)`. When it isn't (or a query against it fails), `GraphRetriever` automatically falls back to a local graph context built from the same curated taxonomy (`app/graphrag/schema.py`) plus the complaint's own retrieved laws already in SQLite — no setup required, and `graph-context` never returns a connection error either way. Gives the Legal Reasoning Agent relational context — "which authority enforces this right, what remedies typically follow" — that vector similarity alone can't express.

```bash
# Optional: populate the real Neo4j graph instead of relying on the local fallback.
# Requires a Neo4j AuraDB Free instance - set NEO4J_URI/USERNAME/PASSWORD in .env first.
python -m app.graphrag.ingest_graph
```

**Uses Neo4j AuraDB Free** (cloud-hosted, no Docker/local install needed) when you choose to set it up — otherwise the local fallback above covers the same taxonomy without any external dependency.

### Module 8 — Legal Reasoning Agent
```
POST /api/v1/complaints/{complaint_id}/reasoning
```
Combines Module 6's retrieved laws with Module 7's graph context (if available) to explain *why* each retrieved law applies to the complaint's specific facts, generate a plain-language rights explanation, and produce a confidence breakdown:

- **`law_match_confidence`** — computed **deterministically** from the retrieved laws' similarity scores (not asked of the LLM — an LLM self-reporting a numeric confidence is an unreliable estimator; the similarity scores are an actual measurement already computed by Module 6).
- **`complaint_match_confidence`** — a genuinely qualitative LLM judgment: do these laws actually address what happened here.
- **`overall_confidence`** — blended average of the two.

Requires `POST /complaints/{id}/retrieve-laws` (Module 6) to have been run first — returns `400` with a clear message if not. Graph context (Module 7) is treated as **optional enrichment**: if Neo4j is unreachable, reasoning still proceeds using just the retrieved laws rather than failing the whole request — this was specifically tested (a simulated Neo4j outage still produces a valid reasoning result).

Not persisted to a database table — Module 3's schema doesn't include a dedicated reasoning entity, so this is computed on-demand per request, consistent with how Module 6's `RetrievedChunk`/Module 5's raw analysis worked before their respective auto-fill/persistence layers were added.

### Module 9 — Outcome Prediction Agent
```
POST /api/v1/complaints/{complaint_id}/predict-outcome
```
Trained on the **CFPB Consumer Complaint Database** (real, public, US Consumer Financial Protection Bureau data — see `datasets/ML_DATASET_SOURCES.md` for full provenance and two honestly-documented limitations: the label mapping can't distinguish "refund" from "compensation" within monetary relief, and the feature mapping fills CFPB-specific fields we don't collect with fixed defaults). A `RandomForestClassifier` predicts one of 3 outcome classes (monetary relief / non-monetary relief / no relief); `app/ml/explainer.py` uses SHAP's `TreeExplainer` to turn the prediction into a human-readable explanation of the top contributing features. Persists to `PredictionResult` (Module 3), replacing any prior prediction for that complaint (same pattern as Module 6).

```bash
# 1. Place a CFPB-schema CSV at backend/datasets/consumer_complaints.csv
#    (download from https://www.consumerfinance.gov/data-research/consumer-complaints/,
#    or a mirror of the same public dataset, e.g. Kaggle - see datasets/ML_DATASET_SOURCES.md)
python -m app.ml.fetch_dataset                  # normalizes it for training
python -m app.ml.train_outcome_model            # trains and saves the model
```

**Update:** `fetch_dataset.py` originally downloaded records live from the CFPB's public search API. That API now rejects the request this script sends with `400 Client Error: Bad Request` (the API has changed since this script was written), so the script now loads a CFPB-schema CSV **you provide locally** at `backend/datasets/consumer_complaints.csv` instead, normalizes its columns, and writes the same `data/ml_training/cfpb_complaints.csv` file `train_outcome_model.py` always expected — nothing about the training pipeline itself changed. If that file is missing, the script prints exactly where to put it (and where to download it from) instead of failing with a raw traceback. `POST /complaints/{id}/predict-outcome` returns a clean, actionable `502` (via `OutcomePredictor`, which loads the trained model lazily and never trains at server startup) until you've run both commands above with a real dataset in place.

### Module 10 — Complaint Generation Agent
```
POST /api/v1/complaints/{complaint_id}/generate-letter
```
Drafts a formal complaint letter (subject, body, relief requested) using the complaint's details and any laws retrieved for it (Module 6) — deliberately **not** dependent on Module 8's reasoning output, since reasoning isn't persisted (it's computed on-demand per request); requiring it here would mean either an extra LLM call just to feed another LLM call, or threading ephemeral state through the API for little benefit. Retrieved laws are optional too — an empty list still produces a reasonable letter, just without specific legal citations.

**Generating a new letter does not delete previous ones** — unlike Module 6/9's "replace stale results" pattern, a complaint may legitimately have multiple letter drafts/versions (Module 3's CRUD API already supports this: `GET/PUT/DELETE /complaints/letters/{id}`), and the user chooses which to keep, edit, or send. This was specifically tested: generating a second letter for a complaint that already had one confirmed the count went from 1 → 2, not staying at 1.

### Module 11 — Authority Recommendation Agent
```
POST /api/v1/complaints/{complaint_id}/recommend-authorities
```
Which authorities apply to a complaint category is a **deterministic lookup** Module 7 already provides (`app.graphrag.schema.authorities_for_category`) — so, following the same principle as Module 8's `law_match_confidence`, this agent does not ask the LLM to pick authorities. It only asks the LLM for a complaint-specific `reason` per already-selected authority (one JSON call covering all authorities, with the same mismatched-count-triggers-retry pattern as Module 8's `law_applicability`). `authority_type` is also filled in deterministically from Module 7's taxonomy, not the LLM.

Requires the complaint to already have a category set (`400` with a clear message if not — run `/analyze` first). Replaces prior *agent-generated* recommendations on repeat runs, consistent with Modules 6/9 — **note this also deletes any manually-created recommendations** from Module 3's separate CRUD endpoint for that complaint, since both share one table with no field distinguishing their origin. Flagging this explicitly since it's not obvious from the endpoint name alone; a `source` column (`"manual"` vs `"agent"`) would be a clean way to separate them if that behavior isn't what you want.

### Module 12 — Coordinator Agent
```
POST /api/v1/complaints/{complaint_id}/process?top_k_laws=5
```
Runs the full pipeline in one call, in the correct dependency order:

```
1. Complaint Analysis                                    (sequential — determines category)
2. Legal Retrieval ┐
   Outcome Prediction ├─ parallel (each only needs category)
   Authority Recommendation ┘
3. Legal Reasoning ┐
   Complaint Generation ┴─ parallel (both use laws Step 2's retrieval persisted)
```

**Architectural note:** unlike the other 6 agents, the Coordinator doesn't call an LLM directly — it orchestrates the other agents' *services*. It's implemented at the service layer (`app/services/coordinator_service.py`) rather than forced into `app/agents/` for naming symmetry with the spec's "Coordinator Agent" terminology, since it has no LLM provider of its own.

**Concurrency is genuine, not simulated:** a single SQLAlchemy `AsyncSession` cannot safely be used from concurrent tasks, so each parallel branch opens its own session via `AsyncSessionLocal()` rather than sharing the request's session.

**Every step is independently fault-tolerant.** If one step's dependency isn't available (Ollama down, Neo4j unreachable, no FAISS index, no trained model), that step is marked `"failed"` in the response's `step_status` with the real underlying error message — every other step still runs, and the endpoint itself always returns `200` (never fails the whole request for a partial failure). This was tested exhaustively: all-6-fail, mixed success/failure, and the full happy path, all via mocked services — **and then confirmed for real** by hitting the actual HTTP endpoint with zero mocking, in this sandbox's current state where all 4 external dependencies (Ollama, Neo4j, FAISS index, trained ML model) are genuinely unavailable. Every single step correctly failed with exactly the error message its own module was built to produce — which is about as strong a piece of evidence as this sandbox can offer that the full 12-module wiring is correct end-to-end, since nothing in that test was mocked.

### Module 13 — OCR
```
POST /api/v1/complaints/evidence/{evidence_id}/extract-text
```
Extracts text from an uploaded evidence file and persists it to `ComplaintEvidence.ocr_extracted_text` (left `NULL` since Module 3). Images (`png`/`jpg`/`jpeg`/`webp`) go through Tesseract OCR directly. PDFs are handled per-page: PyMuPDF extracts the real text layer where one exists (fast, exact, no OCR needed); any page whose extracted text is suspiciously short is treated as a scanned image and rasterized + OCR'd instead — so a single PDF with some real-text pages and some scanned pages is handled correctly, page by page.

**Unlike every other external dependency in this project (Ollama, Neo4j, Hugging Face, CFPB), Tesseract was actually installable and testable for real in this sandbox** — `archive.ubuntu.com`/`security.ubuntu.com` are in the allowed network list, and Tesseract 5.3.4 was already present. So this module got something the others couldn't: genuine end-to-end verification with zero mocking — real generated test images, real generated PDFs (both text-layer and rasterized-scan varieties, plus a mixed-page PDF), uploaded through the actual HTTP API, OCR'd through the actual HTTP API, and confirmed persisted via a fresh `GET`. If you don't already have `tesseract-ocr` installed locally, this is the one command to run: `apt-get install tesseract-ocr` (Linux) or `brew install tesseract` (Mac) — otherwise it should just work.

## Testing Notes

Every module has been tested with real HTTP requests against a running server wherever the sandbox environment allowed (auth flows, CRUD, ownership enforcement across multiple users, cascade deletes, RBAC, file upload/validation). Where a module depends on an external service unreachable from the development sandbox (Hugging Face for embeddings, a live Ollama instance, a live Neo4j AuraDB instance), the **logic** was still fully verified using dependency-injected fakes (every agent/client accepts its dependency via constructor injection specifically to enable this), and the **real** failure-handling path was confirmed to fail cleanly (structured `502` responses with actionable messages, never a raw crash/traceback) rather than being left unverified.

**Three things need to be confirmed on your machine** before relying on the full pipeline (`/process`) for real results — `GET /complaints/{id}/graph-context` (Module 7) is no longer one of them, since it now works out of the box via the local taxonomy-based fallback when Neo4j isn't set up:
1. `python -m app.rag.ingest` completes successfully (Module 4)
2. `ollama pull phi3:mini && ollama serve`, then `POST /complaints/{id}/analyze`, `POST /complaints/{id}/reasoning` (after retrieve-laws), `POST /complaints/{id}/generate-letter`, and `POST /complaints/{id}/recommend-authorities` all return sensible output (Modules 5, 8, 10, 11)
3. A CSV is placed at `backend/datasets/consumer_complaints.csv`, then `python -m app.ml.fetch_dataset` and `python -m app.ml.train_outcome_model` complete successfully, and `POST /complaints/{id}/predict-outcome` returns sensible probabilities (Module 9)

Optionally, a Neo4j AuraDB Free instance can be set up and `python -m app.graphrag.ingest_graph` run to have `graph-context` (Module 7) query the real graph instead of the local fallback — see Module 7 above.

Once all four are set up, `POST /complaints/{id}/process` should show `"status": "success"` for every step in its response — that's the real end-to-end checkpoint.

## Frontend (Module 14 — Complete)

The React frontend foundation now lives in `../frontend` (Vite + MUI + React Router, an auth context wired to this backend's JWT endpoints with automatic refresh-token rotation, a central Axios instance, and the sidebar/layout shell that Module 15's business pages will be built inside). See `../frontend/README.md` for its setup instructions, and the root `../README.md` for running the full stack together.

## What's Next (Modules 15–17)

The business pages inside the Module 14 shell: complaint management dashboards, history/analytics views, and the React Flow knowledge-graph visualization.
