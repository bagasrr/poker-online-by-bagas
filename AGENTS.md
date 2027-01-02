# Global AI Agent Instructions (`poker-online`)

## Project Architecture

This project (**`poker-online`**) is a web-based real-time multiplayer card game platform built for playing with friends via private room codes across all devices (mobile, tablet, desktop), deployed **100% on the Vercel ecosystem** (**Next.js App Router + Supabase**).

- **Phase 1 (MVP) Game Mode:** **Capsa Banting (Big Two)** — exact **4 players**, 13 cards each, server-authoritative rules, **Bomb** enabled, rematch winner leads when roster unchanged, Bahasa Indonesia UI with standard card terms, default **Classic Casino Dark Green** theme (built with CSS theme tokens for future theme switching).
- **Future Multi-Game Extensibility:** Room management, API routes, Realtime Broadcast, and winrate tracking are cleanly separated from the game-specific rules engine (`gameType: 'capsa-banting'`, extensible to `'capsa-susun'`, `'texas-holdem'`, etc. in future phases).

Stack:
- **Frontend & Serverless API (`src/app/`):** Next.js (App Router) + React + TypeScript (strict mode) + Tailwind CSS — single repo deployable directly to **Vercel**.
- **Game Engine Layer (`src/lib/games/`):** Modular pure-TypeScript game engines per `gameType` (starting with `capsa-banting`: 52-card CSPRNG dealing, suit/rank comparison, combo detection for Single/Pair/Tris/5-card poker hands, Bomb rules, round & rematch state machine). Shared between server (authoritative) and client (instant combo preview).
- **Database & Realtime (`supabase/` & `src/lib/supabase/`):**
  - **Production (Vercel):** **Supabase Postgres** (`public.rooms` with RLS enabled, accessed strictly server-side via `SUPABASE_SERVICE_ROLE_KEY`) + **Supabase Realtime Broadcast** (`channel.httpSend('room_updated', { version })` — stateless HTTP push from Route Handlers; clients refetch sanitized state via `GET /api/rooms/[code]`).
  - **Local Dev / Test Fallback:** When Supabase env vars are unset, uses an in-memory `globalThis` Map + SSE stream (`/api/rooms/[code]/events`) so local development and automated E2E tests work without cloud credentials.
- **Authentication & Persistence:**
  - **Phase 1 (MVP):** Guest-first (no login required — nickname + room code). Player winrate & stats persist in browser `localStorage` (`poker_online_stats_v1`, keyed per `gameType`).
  - **Phase 2 (Optional Accounts):** Optional login (Supabase Auth + PostgreSQL) to persist winrate & match history to the user's account and sync/migrate existing `localStorage` stats upon sign-in.

## Repository Structure

- `src/app/`: Next.js App Router pages (`page.tsx` Home, `room/[code]/page.tsx` Room/Table) and server-authoritative API routes (`src/app/api/rooms/**`)
- `src/components/`: Reusable responsive UI components (`RoomLobby`, `GameTable`, `PlayingCard`, `RoundResultModal`)
- `src/hooks/`: Client hooks (`useRoom` for Realtime Broadcast / SSE sync + turn countdown)
- `src/lib/games/capsa-banting/`: Pure TypeScript rules engine (`types.ts`, `combos.ts`, `deck.ts`, `engine.ts`, `__tests__/engine.test.ts`)
- `src/lib/rooms/`: Room store (`store.ts` with Supabase Postgres + local fallback) and optimistic concurrency helpers
- `src/lib/supabase/`: Server & client Supabase helpers (`server.ts`, `client.ts`)
- `src/lib/storage/`: Browser `localStorage` helpers (`localStats.ts`) for nickname, theme, winrate stats, and reconnect session tokens
- `supabase/migrations/`: Authoritative Postgres SQL migrations (`public.rooms` with RLS)
- `docs/`: Central project documentation and authoritative specifications
  - `docs/PRD.md`: Product Requirements Document, Capsa Banting rules, Vercel + Supabase architecture, multi-game roadmap
  - `docs/DESIGN_SYSTEM.md`: **Authoritative Design System** (theme tokens, spacing invariants, table rail clearance including 3D skirt, zero-overlap spatial zones, directional seat alignment, components & Playwright checks)
  - `docs/ROADMAP.md`: Master Business & Product Roadmap Tracker (Stage 0–5, daily progress monitoring checklist for founder & AI sessions)
  - `docs/contracts/api-and-realtime.md`: Authoritative REST API, Realtime Broadcast, `SanitizedRoomState`, structured errors, and `localStorage` contracts
- `TASK.md`: Master project backlog and checklist
- `log.md`: Traceability log for proposed plans, user approvals, decisions, and completion reports
- `graphify-out/`: Persistent Graphify knowledge graph (`GRAPH_REPORT.md`, `graph.json`, `graph.html`, `manifest.json`)

## Domain-Specific Card Game Rules (Mandatory)

1. **Server-Authoritative & Anti-Cheat Privacy:** All deck shuffling (using `node:crypto` `randomInt` Fisher-Yates CSPRNG), card dealing, move/combination validation, Bomb checks, pass/free-turn resolution, timeout auto-actions, and winner evaluation MUST run exclusively in Next.js Route Handlers. NEVER include another player's private hand cards in any API response or Realtime Broadcast payload before round end (`status === 'finished'`).
2. **State Sanitization Per Player:** Every `GET /api/rooms/[code]` response and mutation response MUST pass through `sanitizeRoomForPlayer(room, playerId)` so each player only receives their own `myHand` plus public table state (`lastPlay`, `currentTurnSeat`, opponents' `cardCount`).
3. **RLS Lock-Down on `public.rooms`:** Because `public.rooms.state` holds all players' private hands server-side, `public.rooms` MUST have RLS enabled with **no `anon`/`authenticated` policies** — only server-side Route Handlers using `SUPABASE_SERVICE_ROLE_KEY` may read/write it.
4. **Stateless Realtime Signals Only:** Supabase Realtime Broadcast (`room_updated`) carries only `{ version }` — NEVER hand cards or private tokens. Clients fetch their sanitized snapshot using their `x-player-token`.
5. **Multi-Game Separation (YAGNI-Clean):** Keep room store and API routes generic with a `gameType` discriminator (`'capsa-banting'` for MVP), and isolate Capsa Banting rules inside `src/lib/games/capsa-banting/` so future games (Capsa Susun, Texas Hold'em) can be added cleanly.
6. **Reconnect Resilience:** Maintain `playerToken` per room in `localStorage` so a refreshing or reconnecting player reclaims their seat and exact hand seamlessly.
7. **All-Device Responsive 13-Card Hand UX:** Displaying, sorting, selecting multiple cards (up to 5), and playing/passing from a 13-card hand MUST be smooth and ergonomic on mobile (`360px–430px` portrait & landscape) as well as tablet and desktop without clipped cards, unreachable buttons, or horizontal page overflow.
8. **Winrate Storage Boundary:** In Guest Mode, winrate stats are stored locally in `localStorage` under `poker_online_stats_v1` with round-id deduplication so refreshing never double-counts. When Phase 2 Auth is active, authenticated winrate updates MUST be recorded server-side (not blindly trusted from client `localStorage` except during explicit one-time guest migration).

## General Operating Rules

1. **Read Authoritative Context First:** Read this `AGENTS.md`, `TASK.md`, and relevant documents in `docs/` (`docs/PRD.md`, `docs/DESIGN_SYSTEM.md`, `docs/contracts/`) before implementing changes.
1b. **Mandatory Design System Compliance (`docs/DESIGN_SYSTEM.md`):** Every AI agent or developer editing Frontend UI **MUST** obey all spatial invariants in `docs/DESIGN_SYSTEM.md` — zero overlap between any assets/buttons/panels, uniform visual clearance outside table borders (**including 3D rail `box-shadow` skirt**), directional seat alignment matching avatar side, `lucide-react` iconography, global `cursor-pointer`, and the fixed spatial zones (Live Chat LEFT on Desktop & Mobile; Status + Sort RIGHT on Desktop).
2. **Respect Module Boundaries & Phased Scope:** Work strictly within the approved project phase (Phase 1 MVP Capsa Banting vs Phase 2 Account/Cloud Sync & Future Game Modes). Never implement out-of-scope features without explicit user authorization.
3. **Coding & UI Standards:** Follow strict TypeScript (no `any`), mobile-first responsive design (`360px–430px` before `md:`/`lg:`), modular components/hooks, clean separation between pure game rules and transport/UI layers, and DRY code.
4. **No Invented Contracts or Schema:** Do not invent API endpoints, payload fields, or database columns outside the authoritative specs in `docs/contracts/api-and-realtime.md`.
5. **Shared Contract Governance:** Never alter shared API contracts or database schemas silently:
   1. Document the proposed addition or modification.
   2. Specify the affected endpoints, schemas, or tables.
   3. Request and wait for explicit approval from the user before modifying contract files or writing dependent code.
6. **Secret & Credential Hygiene:** Never expose, log to stdout, or commit secrets, database credentials, API keys, `SUPABASE_SERVICE_ROLE_KEY`, or session tokens.
7. **Strict Plan -> Confirm -> Implement (No Auto-Coding):** Untuk **setiap** permintaan coding, revisi UI, bugfix, refactor, konfigurasi, maupun perubahan file apa pun (sekecil apa pun), **WAJIB** menjelaskan proposal/rancangan perubahan terlebih dahulu dan **BERHENTI menunggu persetujuan eksplisit user** (*"acc" / "gas" / "ok" / "lanjut"*) sebelum mengedit file atau menjalankan perubahan. Jangan pernah mengasumsikan daftar bug/revisi dari user sebagai izin langsung coding kecuali user secara eksplisit menuliskan kata perintah eksekusi langsung (mis. *"langsung gas tanpa plan"*).
8. **Traceability Log (`log.md`):** Always record every proposed plan, question to the user, user response/approval (and rationale), and post-coding completion report in root `log.md`.
9. **Backlog & Task Tracking (`TASK.md`):** Whenever the user assigns a new feature, revision, or bugfix task, ALWAYS record it first in root `TASK.md` as `- [ ]` or `- [~]`, and mark it `- [x]` ONLY after implementation, automated tests, and verification pass.
10. **No Premature Completion:** Never claim a task is complete (`[x]`) unless implementation and all relevant automated checks/builds/tests (`test`, `typecheck`, `lint`, `build`, and Playwright UI verification where applicable) have been executed and verified.
11. **Graphify Token Maintenance (Every Session & Task):** At the start of every new session or before searching/reading the codebase, consult `graphify-out/GRAPH_REPORT.md` and `graphify query` / `explain` / `path` against `graphify-out/graph.json` once initialized. After modifying code files, run `graphify update .` (AST-only, zero API token cost) to keep the graph current.
12. **Playwright Real-Browser UI Verification:** Whenever implementing or debugging Frontend UI, layout (responsive `360px–430px` mobile and desktop card table views, 13-card hand tray, modals, action buttons), or routing behavior, ALWAYS open and verify the live web page using **Playwright** (inspecting actual DOM bounding boxes, scroll behavior, and screenshots) in addition to automated unit/lint/build checks.
13. **Commit Before New Analysis:** Whenever previous completed/verified changes are still uncommitted in the working tree, commit them cleanly to Git (Conventional Commits `type(scope): concise description`) **before** analyzing or starting a new task/request. Always push ONLY to the currently checked-out active branch (`HEAD`).
14. **Mandatory `ponytail` Skill Discipline (All Coding Tasks, Level: `full`):** For every coding, bugfix, refactoring, code review, and feature design task, load and apply `~/.gemini/config/plugins/ponytail/skills/ponytail/SKILL.md` (default level: **`full`**). Mark deliberate simplifications/ceilings with a `ponytail:` comment. Never simplify away trust-boundary input validation, anti-cheat server validation, RLS security, data-loss safeguards, error handling, accessibility basics, approved contracts, or automated/Playwright verification.
15. **Knowledge & Business Flow Documentation Sync (`docs/`):** Whenever implementing a new user/system flow or updating a game/business rule, update `docs/` (`PRD.md`, `docs/contracts/`) before marking the task complete.
16. **CLI-First Tooling:** Prefer official terminal CLIs (`supabase` CLI) over MCP servers unless explicitly requested.
17. **Safe Operations:** Never run destructive Git, database, or filesystem operations without explicit user confirmation.
18. **User-Friendly Copy & Error/Success Wording:** Ensure ALL user-facing text follows the **UX Writing & Copy Standards (Startup Grade)** below in clear, natural Bahasa Indonesia (with standard card terms like *Single, Pair, Tris, Straight, Flush, Full House, Four of a Kind, Straight Flush, Bomb, Pass*).

## UX Writing & Copy Standards (Startup Grade)
- Tone: concise, calm, human, zero blame, active voice.
- Never use raw stack traces, SQL/DB jargon, HTTP codes alone, or generic "Something went wrong".
- Every UI error must follow: [What happened in plain words] + [Why/Context if safe] + [Actionable next step].
- Button labels: Verb + Object (e.g., "Save changes", "Retry payment"), max 3 words.
- Empty states: explain value + 1 primary CTA.
- Destructive actions: state consequence + reversible/irreversible cue.
- Localization: keep copy keys in i18n/messages dictionary (`src/lib/i18n/messages.ts`); avoid hardcoded strings in JSX/TSX.
- API errors: return structured `{ code, message, fieldErrors?, traceId }`; map `code` -> UI copy in a single registry (`src/lib/errors/catalog.ts`, no raw backend messages leaked to UI).

## Completion Report

At the conclusion of each task, report:

- What was implemented
- Files created or modified
- Automated tests, builds, and Playwright checks executed and their results
- Outstanding issues or blockers
- Contract change proposals submitted (if any)
