# Graph Report - poker-online  (2026-12-31)

## Corpus Check
- 51 files · ~39,562 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 474 nodes · 1183 edges · 19 communities (15 shown, 4 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 53 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `12e37028`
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
- Master Backlog (`poker-online`)
- Global AI Agent Instructions (`poker-online`)
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- layout.tsx
- SanitizedRoomState
- 3. Laporan Penyelesaian Phase 1G
- 20261228000001_create_rooms.sql
- postcss.config.mjs
- Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)

## God Nodes (most connected - your core abstractions)
1. `GameTable()` - 26 edges
2. `sanitizeRoomForPlayer()` - 24 edges
3. `jsonNoStore()` - 23 edges
4. `getAppMode()` - 22 edges
5. `SanitizedRoomState` - 18 edges
6. `Master Backlog (`poker-online`)` - 17 edges
7. `mutateRoom()` - 17 edges
8. `compilerOptions` - 17 edges
9. `Traceability Log (`poker-online`)` - 16 edges
10. `evaluateCombo()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts
- `Phase 1K — Bugfix Pass-Lock Putaran & Bot AI Kombinasi` --references--> `applyPlay()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts

## Import Cycles
- None detected.

## Communities (19 total, 4 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.08
Nodes (60): `Card`, `Suit`, `Rank`, 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, dynamic, POST(), PlayingCard() (+52 more)

### Community 1 - "store.ts"
Cohesion: 0.07
Nodes (66): dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic, lastEmoteByPlayer (+58 more)

### Community 2 - "catalog.ts"
Cohesion: 0.09
Nodes (51): nextConfig, next, react, HomeContent(), HomePage(), TIMER_OPTIONS, RoomPage(), ModeToggle() (+43 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.17
Nodes (30): EmoteBubble(), GameTable(), GameTableProps, OpponentCards(), OpponentSeat(), RANK_LABELS, scatterForPlay(), stickerStyleForCombo() (+22 more)

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (42): compat, __dirname, eslintConfig, __filename, dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1 (+34 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.05
Nodes (38): 1. Keputusan User, 1. Keputusan User (Putaran 3), 1. Keputusan User (Putaran 4), 1. Keputusan User (Roadmap 3 Gelombang), 1. Klarifikasi User (Putaran 2), 1. Laporan Bug User, 1. Permintaan Awal User, 1. Permintaan & Keputusan User (+30 more)

### Community 8 - "lifecycle.ts"
Cohesion: 0.13
Nodes (26): 1. Permintaan User, 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 2. Implementasi, 2. Rancangan & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1H (+18 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.14
Nodes (13): Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat, Phase 1F — Verifikasi Menyeluruh & Rilis MVP (+5 more)

### Community 10 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.29
Nodes (6): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, Repository Structure

### Community 11 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.18
Nodes (10): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 4. Event Realtime Broadcast, 5. Skema `localStorage`, 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting), Statistik & Preferensi (`poker_online_stats_v1`), Token Sesi Reconnect (`poker_online_session_<ROOM_CODE>`) (+2 more)

### Community 14 - "SanitizedRoomState"
Cohesion: 0.33
Nodes (6): 3. Tipe Data Utama, 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK), `SanitizedRoomState`, RoundResultModalProps, SanitizedRoomState, Phase 1J — Toggle Runtime `DEV` ↔ `TEST` (Tanpa Edit `.env`)

### Community 15 - "3. Laporan Penyelesaian Phase 1G"
Cohesion: 0.40
Nodes (6): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, RoomStatus, Phase 1G — Revisi UX: Waiting di Meja Hijau, Countdown, Animasi Shuffle & Bagi Kartu

### Community 18 - "Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)"
Cohesion: 0.33
Nodes (6): Backlog Lanjutan, Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate), Phase 2A-Fix — Auto-Inactive AFK (90d), Transfer Host & Daftar Ruangan Publik Aktif, Phase 2A — Gelombang 1: Rebrand Big Two, Layout Meja Adaptif, Avatar & Stiker Reaksi, Phase 2B — Gelombang 2: Voice Chat di Meja (WebRTC Mesh Audio + Supabase Signaling), Phase 2C — Gelombang 3: Akun Opsional (Email OTP + Google OAuth Ber-Flag Env), Custom Avatar & Cloud Winrate

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SanitizedRoomState` connect `SanitizedRoomState` to `types.ts`, `catalog.ts`, `GameTable.tsx`, `Traceability Log (`poker-online`)`, `lifecycle.ts`, `Global AI Agent Instructions (`poker-online`)`, `3. Laporan Penyelesaian Phase 1G`, `Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07990867579908675 - nodes in this community are weakly interconnected._
- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `types.ts`, `lifecycle.ts`, `3. Laporan Penyelesaian Phase 1G`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `SanitizedRoomState` (e.g. with `Repository Structure` and `7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK)`) actually correct?**
  _`SanitizedRoomState` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07464002350866882 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `package.json` to `types.ts`, `store.ts`, `lifecycle.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._