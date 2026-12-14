# AGENTS.md

Frontend-only Vite + React 19 + TypeScript + Tailwind v4 SPA for Recallr.
All data comes from a separate Spring Boot backend at `../recallr-backend`
(PostgreSQL + pgvector). There is no local data layer, no mocks, no tests.

## Commands

- `npm run dev` — dev server on **port 3000** (hardcoded in `vite.config.ts`;
  the backend's `cors.allowed-origins` only allows this port — do not change it).
- `npm run lint` — this is `tsc --noEmit`, the **only** static check. There is
  no ESLint, Prettier, or test runner; do not invent test/lint commands.
- `npm run build` — production build to `dist/` (gitignored). Run
  `npm run lint && npm run build` to verify a change.
- Backend must be running (`../recallr-backend`, default `http://localhost:8080`)
  for the app to render anything past the login screen.

## Environment

- `VITE_API_BASE_URL` read from `.env` (default `http://localhost:8080`).
  `.env` is gitignored; `.env.example` is committed — keep it in sync.
- `DISABLE_HMR=true` disables HMR and file watching in `vite.config.ts`
  (used by AI Studio). Leave that block alone.

## Architecture (the parts you can't guess)

- **No router library.** Routes are parsed by `parseLocation()` in
  `src/App.tsx` (hand-rolled `pushState`). Add routes there, not in a router.
- **No state library and no axios.** All state lives in `src/App.tsx` and is
  passed down as props to `src/components/*`. All HTTP is raw `fetch` wrapped
  in `apiFetch()` in `src/api.ts`.
- **`src/api.ts` is the backend contract.** Backend DTOs are declared inline
  there and mapped to the view models in `src/types.ts`. When the backend shape
  changes, update the interfaces + mappers in `api.ts`, not the components.
- Auth is a stateless JWT in `localStorage` (`recallr_session_token`);
  a 401 clears it and redirects to `/login`. Sign-out is client-side only.
- Chat history is in-memory only — the backend does not persist conversations.

## Styling conventions

- Tailwind v4 via `@import "tailwindcss"`; **all design tokens live in the
  `@theme` block of `src/index.css`** (Material 3-style colors, `space-*`
  spacing, `headline-*`/`title-*`/`label-*`/`body-*` typography). Use those
  token utilities (e.g. `text-headline-sm`, `px-space-lg`, `bg-surface`) instead
  of arbitrary values or default Tailwind scale.
- Icons are **Material Symbols ligature names** inside
  `<span class="material-symbols-outlined">` (font loaded in `index.html`).
  `lucide-react` is in `package.json` but unused in `src/` — follow the
  Material Symbols pattern instead of importing from it.
- Fonts (Inter, Newsreader, Material Symbols) load from Google Fonts in
  `index.html` — no local font assets.

## Gotchas

- `vite.config.ts` has a custom `copy-unbundled-src-assets` plugin that copies
  `src/assets/` into `dist/` so root-relative URLs (`/src/assets/...`) survive
  the build. Do not remove it.
- Path alias `@` maps to the repo root (also in `tsconfig.json` `paths`).
- `api.ts` has a stale comment claiming dev runs on port 5175; the config says
  3000. Trust `vite.config.ts`.
- Git repo currently has staged-but-uncommitted files and no commits yet;
  `design/*.html` mockups are staged but absent from the working tree.
