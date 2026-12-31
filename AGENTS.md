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
  `src/routing.ts` (hand-rolled `pushState`). Add routes there, not in a router.
- **No state library and no axios.** All state lives in `src/useWorkspace.ts`
  (one custom hook); `src/App.tsx` only reads the URL and picks a page. Data is
  passed down as props to `src/pages/*`, reusable pieces live in
  `src/components/*`. All HTTP is raw `fetch` wrapped in `apiFetch()` in
  `src/api.ts`.
- **`src/api.ts` is the backend contract.** Backend DTOs are declared inline
  there and mapped to the view models in `src/types.ts`. When the backend shape
  changes, update the interfaces + mappers in `api.ts`, not the components.
- Auth is a stateless JWT in `localStorage` (`recallr_session_token`);
  a 401 clears it and redirects to `/login`. Sign-out is client-side only.
- Chats are saved by the backend (`/api/v1/chat`). `src/useChat.ts` holds the one open
  chat, used by both the chat page and the item page; `useWorkspace` composes it. A chat
  with a null id is a draft, created on its first message, then `/chat/:id` is its URL.
- `src/components/AiSettings.tsx` (Settings) manages the user's own API keys and favorite
  models (`/api/v1/ai`). A key is only ever sent, never returned; `ownKey` models skip the daily limit.
- Notes (`isNote`) are library items saved from an answer: no `url`, no retry.

## Styling conventions

- **shadcn/ui is the design system.** `components.json` points the CLI at
  `src/index.css` and `@/components/ui`; primitives in `src/components/ui/` are
  vendored (regenerate with `npx shadcn@latest add <name>`, don't hand-restyle
  them). Compose them in `src/components/` and `src/pages/`.
- Tailwind v4 via `@import "tailwindcss"`; **all colour lives as CSS custom
  properties in the `:root` / `.dark` blocks of `src/index.css`**, exposed to
  Tailwind through `@theme inline`. Use the utilities (`bg-background`,
  `text-muted-foreground`, `border`, `bg-card`, `rounded-xl`) — never raw hex or
  `oklch()` in components. The old Material-3 tokens (`bg-surface`,
  `text-on-surface`, `space-*`, `headline-*`, `label-*`) no longer exist.
- Icons are **lucide-react** (`size-4` in controls, `size-4` in nav). The API's
  Material Symbols icon names are mapped to lucide in `src/components/ItemIcon.tsx`.
- Fonts are **Geist** (all prose and UI) and **Geist Mono** (metadata via `ItemMeta`, counts, quotas),
  loaded from Google Fonts in `index.html` — no local font assets, no serif.
- Styling rules for new surfaces are in `DESIGN.md` (flat bordered surfaces, no
  shadows on cards, no second accent hue).

## Gotchas

- `vite.config.ts` has a custom `copy-unbundled-src-assets` plugin that copies
  `src/assets/` into `dist/` so root-relative URLs (`/src/assets/...`) survive
  the build. Do not remove it.
- Path alias `@` maps to **`src/`** (both `vite.config.ts` `resolve.alias` and
  `tsconfig.json` `paths`), matching shadcn's `@/components`, `@/lib/utils`.
- `api.ts` has a stale comment claiming dev runs on port 5175; the config says
  3000. Trust `vite.config.ts`.
- Git repo currently has staged-but-uncommitted files and no commits yet;
  `design/*.html` mockups are staged but absent from the working tree.
