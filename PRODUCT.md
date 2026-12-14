# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: knowledge workers and researchers who read a lot for work. Situation: they save articles and
videos across a working day and never get back to most of them. Job to be done: get the substance
back out of what they saved — query their own library and see which saved item an answer came from —
without re-finding or re-reading the sources.

## Product Purpose

Recallr is a personal reading library. Users save articles and videos, the service summarizes each
one, and a chat answers questions grounded in the user's own saved material with numbered citations
back to the items used. Success means a user retrieves what they saved (and what it said) faster than
they could by searching the open web or re-reading.

## Positioning

Two co-equal pillars, both built on the user's own saved items rather than a general corpus:

1. **Retrieval chat with citations** — answers cite the specific saved items they draw from.
2. **Resurfacing forgotten saves** — saved material is brought back into view instead of accumulating
   as a graveyard.

A general-purpose assistant cannot truthfully copy either: it has neither the user's library nor the
per-item grounding.

## Operating Context

- Sessions happen inside a workday, often in short bursts between other tasks, on desktop web.
- Saves arrive from around the web (articles, videos); each item has a domain, author, and a
  processing status (Pending, Processing, Ready, Failed) because summarization is asynchronous.
- A curated library can be published as a read-only public link (share token; revocable and
  regenerable) for colleagues and collaborators.
- Data lives in a separate Spring Boot backend with PostgreSQL + pgvector; this repo is the frontend
  only and renders nothing past login without it.

## Capabilities and Constraints

Confirmed functionality:

- Sign in / sign up with username + password; stateless JWT stored client-side; 401 clears it and
  returns to login. Sign-out is client-side only.
- Library of saved items: title, URL, domain, author, type (article | video), summary, read state,
  processing status, and error message on failure.
- Item detail with embedded reading/video view.
- Chat over the library with per-answer source references (number, item, title, domain). Chat history
  is in-memory only — the backend does not persist conversations.
- Plans: FREE and PRO. Per-day quotas on saves and chat questions (limits are supplied by the
  backend; no price points are evidenced), plus a total saved count.
- Public shared-library view by share token, with revoke/regenerate.

Constraints:

- Frontend-only Vite + React 19 + TypeScript + Tailwind v4 SPA. No router library, no state library,
  no axios, no test runner; `src/api.ts` is the backend contract and `src/useWorkspace.ts` holds
  state.
- Dev server is pinned to port 3000 (backend CORS allowlist).
- No pricing page, no billing UI, no team accounts, no email flows are present; do not invent them.

## Brand Commitments

- Name and wordmark: lowercase "recallr." (serif wordmark with a filled dot). Fixed.
- Warm off-white surfaces with a deep green primary; Material-3-style token palette in
  `src/index.css`. Fixed.
- Newsreader serif headlines paired with Inter for UI/body. Fixed.
- Tone evidenced by the current UI: calm, editorial, restrained — a reading surface, not a hypey
  productivity tool. Not yet confirmed in writing; treat as a strong default, not a rule.

## Evidence on Hand

- Real product code and UI in `src/` (library, item, chat, settings, share, login) — usable as the
  truthful description of behavior.
- No customer quotes, testimonials, case studies, press, logos, screenshots, or usage benchmarks
  exist in this repo. Do not fabricate them.
- No real article content is bundled; fixtures/demos must come from the backend or the user.

## Product Principles

1. Citations are the product: any answer must show which of the user's saves it came from.
2. Saved material stays theirs: sharing is explicit, revocable, and read-only.
3. Quiet by default: the interface stays a calm reading surface; chrome never competes with content.
4. Processing is honest: asynchronous status and failures are shown, never hidden behind optimistic
   success.
5. Workday scale: users arrive in short bursts, so the path from landing to "the thing I saved" stays
   a few actions deep.

## Accessibility & Inclusion

No formal standard has been established for the product. The existing code uses semantic landmarks,
ARIA roles on tabs and labeled controls, and visible focus styles; future work must not regress that
and should treat WCAG 2.2 AA contrast and keyboard reachability as the working bar.
