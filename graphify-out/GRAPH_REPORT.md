# Graph Report - poker-online  (2026-12-31)

## Corpus Check
- 43 files · ~27,494 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 369 nodes · 855 edges · 18 communities (15 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4077c6c3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- types.ts
- store.ts
- localStats.ts
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- GameTable.tsx
- package.json
- compilerOptions
- Master Backlog (`poker-online`)
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- Master Backlog (`poker-online`)
- Global AI Agent Instructions (`poker-online`)
- next
- eslint.config.mjs
- scripts
- dependencies
- vitest
- 20261228000001_create_rooms.sql
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `getAppMode()` - 22 edges
2. `sanitizeRoomForPlayer()` - 22 edges
3. `jsonNoStore()` - 20 edges
4. `mutateRoom()` - 17 edges
5. `compilerOptions` - 17 edges
6. `SanitizedRoomState` - 16 edges
7. `evaluateCombo()` - 16 edges
8. `GameTable()` - 15 edges
9. `Card` - 15 edges
10. `sortCardsByRank()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts
- ``SanitizedRoomState`` --references--> `SanitizedRoomState`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/games/capsa-banting/types.ts
- `2. Rancangan & Usulan Perubahan Kontrak` --references--> `SanitizedRoomState`  [INFERRED]
  log.md → src/lib/games/capsa-banting/types.ts
- `Phase 1J — Toggle Runtime `DEV` ↔ `TEST` (Tanpa Edit `.env`)` --references--> `SanitizedRoomState`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/types.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts

## Import Cycles
- None detected.

## Communities (18 total, 3 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.09
Nodes (52): dynamic, POST(), BotMove, chooseBotMove(), groupByRank(), listCandidateCombos(), pickWeakest(), canBeat() (+44 more)

### Community 1 - "store.ts"
Cohesion: 0.09
Nodes (53): dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic, GET() (+45 more)

### Community 2 - "localStats.ts"
Cohesion: 0.15
Nodes (29): react, HomeContent(), HomePage(), TIMER_OPTIONS, RoomPage(), ModeToggle(), ModeToggleProps, RoomPreview (+21 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.18
Nodes (22): Repository Structure, GameTable(), GameTableProps, OpponentCards(), OpponentSeat(), RANK_LABELS, scatterForPlay(), TIMER_OPTIONS (+14 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Master Backlog (`poker-online`)"
Cohesion: 0.07
Nodes (30): 1. Keputusan User (Putaran 3), 1. Keputusan User (Putaran 4), 1. Klarifikasi User (Putaran 2), 1. Permintaan Awal User, 1. Permintaan User, 1. Permintaan User, 1. Permintaan User, 1. Permintaan User (+22 more)

### Community 8 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.17
Nodes (11): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, `Card`, `Suit`, `Rank`, Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting), `SanitizedRoomState` (+3 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.12
Nodes (17): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, RoomStatus, Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak (+9 more)

### Community 10 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

### Community 11 - "next"
Cohesion: 0.22
Nodes (5): nextConfig, next@^15.5.31, next, metadata, viewport

### Community 12 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 13 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 14 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom, @supabase/supabase-js

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SanitizedRoomState` connect `GameTable.tsx` to `types.ts`, `localStats.ts`, `Master Backlog (`poker-online`)`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `Master Backlog (`poker-online`)`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0889423076923077 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `types.ts`, `store.ts`, `package.json`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09000452284034374 - nodes in this community are weakly interconnected._
- **Why does `react` connect `localStats.ts` to `GameTable.tsx`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `localStats.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14789915966386555 - nodes in this community are weakly interconnected._