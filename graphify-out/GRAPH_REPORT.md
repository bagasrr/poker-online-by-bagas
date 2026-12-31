# Graph Report - poker-online  (2026-12-31)

## Corpus Check
- 40 files · ~26,288 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 351 nodes · 804 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4fce4614`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- types.ts
- store.ts
- localStats.ts
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- types.ts
- package.json
- compilerOptions
- Master Backlog (`poker-online`)
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- Master Backlog (`poker-online`)
- Global AI Agent Instructions (`poker-online`)
- next
- 20261228000001_create_rooms.sql
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `sanitizeRoomForPlayer()` - 22 edges
2. `getAppMode()` - 17 edges
3. `jsonNoStore()` - 17 edges
4. `mutateRoom()` - 17 edges
5. `compilerOptions` - 17 edges
6. `evaluateCombo()` - 16 edges
7. `Card` - 15 edges
8. `GameTable()` - 14 edges
9. `SanitizedRoomState` - 14 edges
10. `sortCardsByRank()` - 14 edges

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

## Communities (14 total, 3 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.12
Nodes (33): dynamic, POST(), BotMove, chooseBotMove(), groupByRank(), listCandidateCombos(), pickWeakest(), canBeat() (+25 more)

### Community 1 - "store.ts"
Cohesion: 0.10
Nodes (46): BOT_NAMES, dynamic, POST(), dynamic, GET(), dynamic, POST(), dynamic (+38 more)

### Community 2 - "localStats.ts"
Cohesion: 0.15
Nodes (28): nextConfig, next, react, HomeContent(), HomePage(), TIMER_OPTIONS, RoomPage(), RoomPreview (+20 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "types.ts"
Cohesion: 0.09
Nodes (49): Repository Structure, `Card`, `Suit`, `Rank`, 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, GameTable(), GameTableProps (+41 more)

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (42): compat, __dirname, eslintConfig, __filename, dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1 (+34 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Master Backlog (`poker-online`)"
Cohesion: 0.08
Nodes (26): 1. Keputusan User (Putaran 3), 1. Keputusan User (Putaran 4), 1. Klarifikasi User (Putaran 2), 1. Permintaan Awal User, 1. Permintaan User, 1. Permintaan User, 1. Permintaan User, 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci (+18 more)

### Community 8 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.20
Nodes (9): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting), `SanitizedRoomState`, Statistik & Preferensi (`poker_online_stats_v1`) (+1 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.18
Nodes (10): Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat, Phase 1F — Verifikasi Menyeluruh & Rilis MVP (+2 more)

### Community 10 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SanitizedRoomState` connect `types.ts` to `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `types.ts`, `localStats.ts`, `Master Backlog (`poker-online`)`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11627906976744186 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `package.json` to `types.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10102843315184513 - nodes in this community are weakly interconnected._
- **Why does `Traceability Log (`poker-online`)` connect `Master Backlog (`poker-online`)` to `types.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `localStats.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1497326203208556 - nodes in this community are weakly interconnected._