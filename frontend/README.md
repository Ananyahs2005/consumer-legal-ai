# Consumer Legal AI — Frontend

Module 14 deliverable: the React frontend foundation for the Consumer
Legal AI backend. This module covers project scaffolding, authentication,
routing, and the shared layout shell only — the business pages
(Complaints, History, Predictions, Knowledge Graph, Analytics, …) are
placeholder pages, already routed, to be filled in by Modules 15–17.

## Tech Stack

- React 18 + Vite
- Material UI (MUI) v5
- React Router DOM v6
- Axios
- React Context API (auth + UI state)

## Setup

```bash
cd frontend
npm install
cp .env.example .env   # adjust VITE_API_BASE_URL if your backend isn't on localhost:8000
npm run dev
```

The app runs at `http://localhost:5173` by default and expects the
backend at `http://localhost:8000/api/v1` (see the backend's own
README for how to start it). The backend's default `CORS_ORIGINS`
already allows `http://localhost:5173`.

## Available Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — production build to `dist/`
- `npm run preview` — preview the production build locally
- `npm run lint` — run ESLint

## Folder Structure

```
src/
├── api/            # axios instance + endpoint path constants
├── assets/         # static assets
├── components/
│   ├── common/     # PageLoader, LoadingSpinner, ErrorBoundary,
│   │                 ConfirmDialog, SnackbarProvider, EmptyState
│   ├── layout/      # AppLayout, AuthLayout, Topbar, Sidebar, Footer
│   └── ui/          # reserved for Module 15+ shared UI primitives
├── context/         # AuthContext, UIContext
├── hooks/           # useAuth, useUI
├── pages/           # route-level page components
├── routes/          # AppRoutes, ProtectedRoute, PublicOnlyRoute, AdminRoute
├── services/        # authService (wraps backend auth endpoints)
├── theme/           # MUI theme (palette, typography)
├── utils/           # constants, tokenStorage, helpers
├── App.jsx
└── main.jsx
```

## What's Implemented

- **Auth**: login, register, JWT (access + refresh) storage,
  automatic refresh-token rotation on 401 via an Axios response
  interceptor, logout, and session restoration on page load.
- **Routing**: all routes listed in the spec are configured
  (`/`, `/login`, `/register`, `/dashboard`, `/complaints`,
  `/history`, `/predictions`, `/letters`, `/authority`, `/graph`,
  `/analytics`, `/profile`, `/settings`, `/admin`). Business pages
  render a shared `PlaceholderPage` until Modules 15–17 build them.
- **Route guards**: `ProtectedRoute` (must be authenticated),
  `PublicOnlyRoute` (must NOT be authenticated — used for
  login/register), `AdminRoute` (must have the `admin` role).
- **Layout**: responsive top bar + collapsible/drawer sidebar (a
  temporary overlay drawer on mobile, a permanent drawer on desktop),
  footer, and an `AuthLayout` for the login/register screens.
- **Theme**: a professional MUI theme (palette, typography,
  breakpoints, component style overrides).

## Not Implemented (by design — later modules)

Dashboards, analytics widgets, the React Flow knowledge-graph view,
and Chart.js visualizations all belong to Modules 15–17 and are
intentionally left as placeholders here.
