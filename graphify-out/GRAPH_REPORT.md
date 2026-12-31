# Graph Report - poker-online  (2026-12-31)

## Corpus Check
- 39 files · ~23,587 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 334 nodes · 747 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bd358af2`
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
- eslint.config.mjs
- next
- 20261228000001_create_rooms.sql
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `sanitizeRoomForPlayer()` - 21 edges
2. `jsonNoStore()` - 17 edges
3. `mutateRoom()` - 17 edges
4. `compilerOptions` - 17 edges
5. `evaluateCombo()` - 16 edges
6. `Card` - 15 edges
7. `sortCardsByRank()` - 14 edges
8. `GameTable()` - 13 edges
9. `useRoom()` - 12 edges
10. `applyPlay()` - 12 edges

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
Nodes (52): vitest, dynamic, POST(), BotMove, chooseBotMove(), groupByRank(), listCandidateCombos(), pickWeakest() (+44 more)

### Community 1 - "store.ts"
Cohesion: 0.10
Nodes (44): BOT_NAMES, dynamic, POST(), dynamic, GET(), dynamic, POST(), dynamic (+36 more)

### Community 2 - "localStats.ts"
Cohesion: 0.13
Nodes (32): nextConfig, next, react, HomeContent(), HomePage(), TIMER_OPTIONS, RoomPage(), GameTableProps (+24 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.12
Nodes (25): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, Repository Structure, 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu) (+17 more)

### Community 5 - "package.json"
Cohesion: 0.07
Nodes (37): dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, devDependencies, eslint@^9, eslint-config-next@^15.5.31 (+29 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Master Backlog (`poker-online`)"
Cohesion: 0.07
Nodes (28): 1. Keputusan User (Putaran 3), 1. Keputusan User (Putaran 4), 1. Klarifikasi User (Putaran 2), 1. Permintaan Awal User, 1. Permintaan User, 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP (+20 more)

### Community 8 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.17
Nodes (11): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, `Card`, `Suit`, `Rank`, Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting), `SanitizedRoomState` (+3 more)

### Community 9 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (4): compat, __dirname, eslintConfig, __filename

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `types.ts` to `eslint.config.mjs`, `package.json`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09134615384615384 - nodes in this community are weakly interconnected._
- **Why does `Traceability Log (`poker-online`)` connect `Master Backlog (`poker-online`)` to `GameTable.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1013277428371768 - nodes in this community are weakly interconnected._
- **Why does `react` connect `localStats.ts` to `GameTable.tsx`, `package.json`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `localStats.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13086770981507823 - nodes in this community are weakly interconnected._