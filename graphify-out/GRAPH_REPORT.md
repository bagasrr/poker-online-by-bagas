# Graph Report - poker-online  (2026-12-28)

## Corpus Check
- 37 files · ~19,138 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 305 nodes · 639 edges · 18 communities (15 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 16 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- types.ts
- store.ts
- localStats.ts
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- engine.ts
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- Master Backlog (`poker-online`)
- eslint.config.mjs
- next
- scripts
- Global AI Agent Instructions (`poker-online`)
- dependencies
- vitest
- 20261228000001_create_rooms.sql
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `sanitizeRoomForPlayer()` - 18 edges
2. `compilerOptions` - 17 edges
3. `mutateRoom()` - 15 edges
4. `jsonNoStore()` - 15 edges
5. `GameTable()` - 13 edges
6. `evaluateCombo()` - 13 edges
7. `Card` - 13 edges
8. `SanitizedRoomState` - 12 edges
9. `useRoom()` - 11 edges
10. `applyPlay()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- ``SanitizedRoomState`` --references--> `SanitizedRoomState`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/games/capsa-banting/types.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts
- `Repository Structure` --references--> `RoomLobby()`  [INFERRED]
  AGENTS.md → src/components/RoomLobby.tsx

## Import Cycles
- None detected.

## Communities (18 total, 3 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.10
Nodes (45): Repository Structure, `Card`, `Suit`, `Rank`, GameTable(), GameTableProps, OpponentBadge(), PlayingCard(), PlayingCardProps, SIZE_CLASSES (+37 more)

### Community 1 - "store.ts"
Cohesion: 0.11
Nodes (40): dynamic, GET(), dynamic, POST(), dynamic, POST(), dynamic, GET() (+32 more)

### Community 2 - "localStats.ts"
Cohesion: 0.16
Nodes (28): react@^19.3.1, react, HomeContent(), HomePage(), TIMER_OPTIONS, RoomPage(), RoomLobby(), RoomPreview (+20 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (28): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+20 more)

### Community 4 - "engine.ts"
Cohesion: 0.18
Nodes (17): dynamic, POST(), createShuffledDeck(), dealFourHands(), applyPass(), applyPlay(), applyTimeout(), EngineResult (+9 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.14
Nodes (13): 1. Keputusan User (Putaran 3), 1. Keputusan User (Putaran 4), 1. Klarifikasi User (Putaran 2), 1. Permintaan Awal User, 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP, 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1 (+5 more)

### Community 8 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.20
Nodes (9): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting), `SanitizedRoomState`, Statistik & Preferensi (`poker_online_stats_v1`) (+1 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.20
Nodes (9): Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat, Phase 1F — Verifikasi Menyeluruh & Rilis MVP (+1 more)

### Community 10 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 11 - "next"
Cohesion: 0.25
Nodes (4): nextConfig, next, metadata, viewport

### Community 12 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 13 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

### Community 14 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, next@^15.5.31, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom, @supabase/supabase-js

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `localStats.ts` to `types.ts`, `package.json`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09568627450980392 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `localStats.ts`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11054421768707483 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `engine.ts`, `package.json`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._