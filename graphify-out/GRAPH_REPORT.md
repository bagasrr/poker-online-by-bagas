# Graph Report - poker-online  (2026-12-28)

## Corpus Check
- 36 files · ~20,926 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 315 nodes · 668 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c99b3b0`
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
- next
- Global AI Agent Instructions (`poker-online`)
- 20261228000001_create_rooms.sql
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `sanitizeRoomForPlayer()` - 18 edges
2. `compilerOptions` - 17 edges
3. `jsonNoStore()` - 15 edges
4. `mutateRoom()` - 15 edges
5. `GameTable()` - 13 edges
6. `Card` - 13 edges
7. `evaluateCombo()` - 13 edges
8. `useRoom()` - 12 edges
9. `applyPlay()` - 12 edges
10. `SanitizedRoomState` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- ``SanitizedRoomState`` --references--> `SanitizedRoomState`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/games/capsa-banting/types.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts
- `Repository Structure` --references--> `useRoom()`  [INFERRED]
  AGENTS.md → src/hooks/useRoom.ts

## Import Cycles
- None detected.

## Communities (13 total, 3 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.09
Nodes (47): dynamic, POST(), canBeat(), compareStrength(), detectStraight(), evaluateCombo(), getRankCounts(), StraightInfo (+39 more)

### Community 1 - "store.ts"
Cohesion: 0.11
Nodes (41): dynamic, GET(), dynamic, POST(), dynamic, POST(), dynamic, GET() (+33 more)

### Community 2 - "localStats.ts"
Cohesion: 0.17
Nodes (24): nextConfig, next, HomeContent(), HomePage(), TIMER_OPTIONS, RoomPage(), useRoom(), GameType (+16 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.20
Nodes (19): Repository Structure, react, GameTable(), GameTableProps, OpponentSeat(), TIMER_OPTIONS, PlayingCard(), PlayingCardProps (+11 more)

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (44): compat, __dirname, eslintConfig, __filename, dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1 (+36 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Master Backlog (`poker-online`)"
Cohesion: 0.07
Nodes (28): 1. Keputusan User (Putaran 3), 1. Keputusan User (Putaran 4), 1. Klarifikasi User (Putaran 2), 1. Permintaan Awal User, 1. Permintaan User, 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP (+20 more)

### Community 8 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.17
Nodes (11): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, `Card`, `Suit`, `Rank`, Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting), `SanitizedRoomState` (+3 more)

### Community 13 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SanitizedRoomState` connect `GameTable.tsx` to `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `types.ts`, `Master Backlog (`poker-online`)`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09350649350649351 - nodes in this community are weakly interconnected._
- **Why does `2. Rencana & Usulan Perubahan Kontrak` connect `Master Backlog (`poker-online`)` to `GameTable.tsx`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10775510204081633 - nodes in this community are weakly interconnected._
- **Why does `react` connect `GameTable.tsx` to `localStats.ts`, `package.json`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05142857142857143 - nodes in this community are weakly interconnected._