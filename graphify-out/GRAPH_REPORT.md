# Graph Report - poker-online  (2026-12-31)

## Corpus Check
- 49 files · ~35,214 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 449 nodes · 1091 edges · 15 communities (12 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2f996f7c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- types.ts
- store.ts
- catalog.ts
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- GameTable.tsx
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- useRoom.ts
- Global AI Agent Instructions (`poker-online`)
- store.ts
- 20261228000001_create_rooms.sql
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `GameTable()` - 26 edges
2. `sanitizeRoomForPlayer()` - 24 edges
3. `getAppMode()` - 22 edges
4. `jsonNoStore()` - 22 edges
5. `SanitizedRoomState` - 17 edges
6. `Master Backlog (`poker-online`)` - 17 edges
7. `mutateRoom()` - 17 edges
8. `compilerOptions` - 17 edges
9. `applyPlay()` - 16 edges
10. `evaluateCombo()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts
- `Phase 1K — Bugfix Pass-Lock Putaran & Bot AI Kombinasi` --references--> `applyPlay()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `2. Rancangan & Usulan Perubahan Kontrak` --references--> `SanitizedRoomState`  [INFERRED]
  log.md → src/lib/games/capsa-banting/types.ts

## Import Cycles
- None detected.

## Communities (15 total, 3 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.11
Nodes (36): 1. Laporan Bug & Permintaan User, vitest, dynamic, POST(), createShuffledDeck(), dealFourHands(), applyPass(), applyPlay() (+28 more)

### Community 1 - "store.ts"
Cohesion: 0.12
Nodes (35): dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic, POST() (+27 more)

### Community 2 - "catalog.ts"
Cohesion: 0.09
Nodes (45): nextConfig, next, react, metadata, viewport, HomeContent(), HomePage(), TIMER_OPTIONS (+37 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.10
Nodes (48): Repository Structure, EmoteBubble(), GameTable(), OpponentCards(), OpponentSeat(), RANK_LABELS, scatterForPlay(), stickerStyleForCombo() (+40 more)

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (41): compat, __dirname, eslintConfig, __filename, dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1 (+33 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.04
Nodes (48): 1. Keputusan User, 1. Keputusan User (Putaran 3), 1. Keputusan User (Putaran 4), 1. Keputusan User (Roadmap 3 Gelombang), 1. Klarifikasi User (Putaran 2), 1. Laporan Bug User, 1. Permintaan Awal User, 1. Permintaan User (+40 more)

### Community 8 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.18
Nodes (10): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 4. Event Realtime Broadcast, 5. Skema `localStorage`, 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting), Statistik & Preferensi (`poker_online_stats_v1`), Token Sesi Reconnect (`poker_online_session_<ROOM_CODE>`) (+2 more)

### Community 9 - "useRoom.ts"
Cohesion: 0.06
Nodes (42): 3. Tipe Data Utama, `Card`, `Suit`, `Rank`, `SanitizedRoomState`, 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, GameTableProps (+34 more)

### Community 10 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

### Community 11 - "store.ts"
Cohesion: 0.13
Nodes (29): dynamic, lastEmoteByPlayer, POST(), dynamic, GET(), cleanupStaleRooms(), createRoom(), deleteRoom() (+21 more)

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SanitizedRoomState` connect `useRoom.ts` to `types.ts`, `GameTable.tsx`, `Traceability Log (`poker-online`)`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10545790934320073 - nodes in this community are weakly interconnected._
- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `useRoom.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `SanitizedRoomState` (e.g. with `Repository Structure` and ``SanitizedRoomState``) actually correct?**
  _`SanitizedRoomState` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12395929694727105 - nodes in this community are weakly interconnected._
- **Why does `react` connect `catalog.ts` to `useRoom.ts`, `GameTable.tsx`, `package.json`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._