# Recallr frontend

Vite + React + TypeScript SPA for Recallr. This is a **frontend-only** project —
all data comes from the Recallr Spring Boot backend (`../recallr-backend`).

## Run locally

1. Start the backend (see the backend repo's README; needs PostgreSQL + pgvector).
2. `npm install`
3. `npm run dev` — serves on http://localhost:3000 (port must be in the
   backend's `cors.allowed-origins`).
4. `VITE_API_BASE_URL` (`.env`, default `http://localhost:8080`) points at the
   backend; set it to the deployed URL for production builds.

## Scripts

- `npm run dev` — dev server
- `npm run build` — production build to `dist/`
- `npm run preview` — serve the production build locally
- `npm run lint` — type-check (`tsc --noEmit`)
