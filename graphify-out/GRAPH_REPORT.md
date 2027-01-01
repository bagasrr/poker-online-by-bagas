# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 56 files · ~43,318 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 503 nodes · 1236 edges · 20 communities (15 shown, 5 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `70eaef4e`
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
- lifecycle.ts
- SanitizedRoomState
- Global AI Agent Instructions (`poker-online`)
- feedback/route.ts
- layout.tsx
- eslint.config.mjs
- dependencies
- 20261228000001_create_rooms.sql
- postcss.config.mjs
- scripts
- 20270101024352_create_feedback.sql

## God Nodes (most connected - your core abstractions)
1. `GameTable()` - 27 edges
2. `jsonNoStore()` - 25 edges
3. `sanitizeRoomForPlayer()` - 24 edges
4. `getAppMode()` - 22 edges
5. `SanitizedRoomState` - 18 edges
6. `Master Backlog (`poker-online`)` - 17 edges
7. `Traceability Log (`poker-online`)` - 17 edges
8. `mutateRoom()` - 17 edges
9. `compilerOptions` - 17 edges
10. `evaluateCombo()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts
- `Phase 1K — Bugfix Pass-Lock Putaran & Bot AI Kombinasi` --references--> `applyPlay()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx

## Import Cycles
- None detected.

## Communities (20 total, 5 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.08
Nodes (58): `Card`, `Suit`, `Rank`, 1. Laporan Bug & Permintaan User, GameTableProps, PlayingCardProps, SIZE_CLASSES, UseRoomReturn, BotMove, groupByRank() (+50 more)

### Community 1 - "store.ts"
Cohesion: 0.07
Nodes (66): dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic, lastEmoteByPlayer (+58 more)

### Community 2 - "catalog.ts"
Cohesion: 0.08
Nodes (52): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), nextConfig, next, react, AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS (+44 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.14
Nodes (33): Repository Structure, EmoteBubble(), GameTable(), OpponentCards(), OpponentSeat(), RANK_LABELS, scatterForPlay(), stickerStyleForCombo() (+25 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.04
Nodes (46): 1. Keputusan User, 1. Keputusan User (Putaran 3), 1. Keputusan User (Putaran 4), 1. Keputusan User (Roadmap 3 Gelombang), 1. Klarifikasi User (Putaran 2), 1. Laporan Bug User, 1. Permintaan Awal User, 1. Permintaan & Keputusan User (+38 more)

### Community 8 - "lifecycle.ts"
Cohesion: 0.14
Nodes (24): 2. Implementasi, 2. Rencana & Usulan Perubahan Kontrak, dynamic, POST(), chooseBotMove(), isValidCard(), isValidRank(), isValidSuit() (+16 more)

### Community 9 - "SanitizedRoomState"
Cohesion: 0.05
Nodes (45): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK), 8. Pembaruan Halaman `/about` & Kotak Saran (`POST /api/feedback`), Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting) (+37 more)

### Community 10 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

### Community 11 - "feedback/route.ts"
Cohesion: 0.17
Nodes (13): vitest@^3.2.4, vitest, dynamic, g, getClientKey(), lastSubmitByClient, LocalFeedbackRecord, POST() (+5 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.20
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom, @supabase/supabase-js

### Community 18 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SanitizedRoomState` connect `SanitizedRoomState` to `types.ts`, `catalog.ts`, `GameTable.tsx`, `Traceability Log (`poker-online`)`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08364389233954451 - nodes in this community are weakly interconnected._
- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `SanitizedRoomState`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `SanitizedRoomState` (e.g. with `Repository Structure` and `7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK)`) actually correct?**
  _`SanitizedRoomState` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07437518819632641 - nodes in this community are weakly interconnected._
- **Why does `react` connect `catalog.ts` to `GameTable.tsx`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._