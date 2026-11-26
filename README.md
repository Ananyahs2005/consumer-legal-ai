# Consumer Legal AI

Intelligent multi-agent consumer grievance resolution and legal
guidance system using LLMs, RAG, GraphRAG, and predictive analytics.

The project has two parts:

- **`backend/`** — FastAPI backend (Modules 1–13, complete). See
  `backend/README.md` for full module-by-module documentation.
- **`frontend/`** — React (Vite + MUI) frontend. Module 14
  (foundation: auth, routing, layout) is complete; Modules 15–17
  (the business pages) are placeholders for now. See
  `frontend/README.md` for details.

## Running the Full Stack

### 1. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # or your preferred env tool
pip install -r requirements.txt
cp .env.example .env    # set JWT_SECRET_KEY and any other values you need
uvicorn app.main:app --reload
```

The API is served at `http://localhost:8000`, with interactive docs
at `http://localhost:8000/api/docs`.

### 2. Frontend

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env    # defaults to http://localhost:8000/api/v1
npm run dev
```

The app is served at `http://localhost:5173` and talks to the
backend via the URL configured in `frontend/.env`.

### 3. Sign in

Open `http://localhost:5173`, register a new account, then log in.
You'll land on the dashboard, from which the sidebar links to every
route in the spec — most render a "coming soon" placeholder until
Modules 15–17 are built.

## Project Status

| Modules | Scope | Status |
|---|---|---|
| 1–13 | Backend: auth, DB models, complaint APIs, agents (analysis, retrieval, reasoning, generation, authority, outcome prediction), coordinator, OCR, GraphRAG, history, evidence | ✅ Complete |
| 14 | Frontend foundation: Vite/MUI scaffolding, auth, routing, Axios, theme, layout | ✅ Complete |
| 15 | Business dashboards (Complaints, History, Predictions, Letters, Authority, Profile, Settings, Admin) | ✅ Complete  |
| 16 | Knowledge Graph visualization (React Flow) |  ✅ Complete  |
| 17 | Analytics (charts) | ✅ Completed |


## screenshots

<img width="640" height="702" alt="image" src="https://github.com/user-attachments/assets/46124e84-c583-4bb9-925f-edb43fe5e06c" />
<img width="1686" height="685" alt="image" src="https://github.com/user-attachments/assets/9b742529-f714-42df-8ac0-0da5bc44b5c1" />
<img width="968" height="688" alt="image" src="https://github.com/user-attachments/assets/8e2e9f95-2e29-4b89-ab58-3cf676fc0ae3" />
<img width="1205" height="688" alt="image" src="https://github.com/user-attachments/assets/6e01257c-6c28-4268-bbf8-dd66f90da63f" />



