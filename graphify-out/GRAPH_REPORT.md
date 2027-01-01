# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 51 files · ~40,992 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 477 nodes · 1192 edges · 26 communities (22 shown, 4 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8f1e2232`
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
- SanitizedPlayer
- lifecycle.ts
- SanitizedRoomState
- Global AI Agent Instructions (`poker-online`)
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- layout.tsx
- Traceability Log (`poker-online`)
- 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel
- 20261228000001_create_rooms.sql
- postcss.config.mjs
- 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP
- 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1
- 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik
- 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)
- 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)

## God Nodes (most connected - your core abstractions)
1. `GameTable()` - 27 edges
2. `sanitizeRoomForPlayer()` - 24 edges
3. `jsonNoStore()` - 23 edges
4. `getAppMode()` - 22 edges
5. `SanitizedRoomState` - 18 edges
6. `Master Backlog (`poker-online`)` - 17 edges
7. `mutateRoom()` - 17 edges
8. `compilerOptions` - 17 edges
9. `evaluateCombo()` - 16 edges
10. `applyPlay()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts
- `Phase 1J — Toggle Runtime `DEV` ↔ `TEST` (Tanpa Edit `.env`)` --references--> `SanitizedRoomState`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/types.ts
- `Phase 1K — Bugfix Pass-Lock Putaran & Bot AI Kombinasi` --references--> `applyPlay()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts

## Import Cycles
- None detected.

## Communities (26 total, 4 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.08
Nodes (60): `Card`, `Suit`, `Rank`, 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), dynamic, POST() (+52 more)

### Community 1 - "store.ts"
Cohesion: 0.07
Nodes (67): dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic, lastEmoteByPlayer (+59 more)

### Community 2 - "catalog.ts"
Cohesion: 0.08
Nodes (58): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), nextConfig, next, react, HomeContent(), HomePage(), TIMER_OPTIONS, RoomPage() (+50 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.12
Nodes (38): Repository Structure, 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, EmoteBubble(), GameTable(), OpponentCards() (+30 more)

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (42): compat, __dirname, eslintConfig, __filename, dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1 (+34 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "SanitizedPlayer"
Cohesion: 0.20
Nodes (10): 1. Permintaan User, 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 2. Rancangan & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1H, 3. Laporan Penyelesaian Phase 1I (+2 more)

### Community 8 - "lifecycle.ts"
Cohesion: 0.27
Nodes (14): 2. Implementasi, AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost(), DISCONNECT_GRACE_MS, isPlayerAbandonedPlaying(), isPlayerAfk(), pickNextHostId() (+6 more)

### Community 9 - "SanitizedRoomState"
Cohesion: 0.10
Nodes (20): Backlog Lanjutan, Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat (+12 more)

### Community 10 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

### Community 11 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.18
Nodes (10): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK), Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting), `SanitizedRoomState` (+2 more)

### Community 14 - "Traceability Log (`poker-online`)"
Cohesion: 0.29
Nodes (6): 1. Klarifikasi User (Putaran 2), 1. Laporan Bug User, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan, Traceability Log (`poker-online`)

### Community 15 - "2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel"
Cohesion: 0.50
Nodes (4): 1. Keputusan User, 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel, 2. Implementasi & Temuan Produksi, 3. Hasil Verifikasi Live Produksi

### Community 18 - "2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP"
Cohesion: 0.50
Nodes (4): 1. Keputusan User (Putaran 4), 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP, 2. Rencana Eksekusi, 3. Laporan Penyelesaian Phase 1 (MVP)

### Community 19 - "2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1"
Cohesion: 0.50
Nodes (4): 1. Permintaan Awal User, 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1, 2. Hasil Riset & Usulan, 3. Keputusan User (Putaran 1)

### Community 20 - "2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik"
Cohesion: 0.50
Nodes (4): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse)

### Community 21 - "2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1J

### Community 22 - "2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV), 2. Rancangan Teknis (Tanpa Perubahan Kontrak / Tanpa Library Baru), 3. Laporan Penyelesaian Phase 1L

### Community 23 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 24 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 25 - "2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rencana & Usulan Perubahan Kontrak

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SanitizedRoomState` connect `GameTable.tsx` to `types.ts`, `catalog.ts`, `SanitizedPlayer`, `SanitizedRoomState`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `types.ts`, `GameTable.tsx`, `SanitizedPlayer`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `SanitizedRoomState` (e.g. with `Repository Structure` and `7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK)`) actually correct?**
  _`SanitizedRoomState` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07434616514839847 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `package.json` to `types.ts`, `store.ts`, `catalog.ts`, `lifecycle.ts`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._