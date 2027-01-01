# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 69 files · ~52,225 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 582 nodes · 1467 edges · 33 communities (27 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 57 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7ad4130b`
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
- 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik
- feedback/route.ts
- layout.tsx
- eslint.config.mjs
- dependencies
- 20261228000001_create_rooms.sql
- postcss.config.mjs
- scripts
- 20270101024352_create_feedback.sql
- steps
- vitest
- PlayerSeatState
- auth.users
- 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel
- 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP
- 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1
- 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 32 edges
2. `GameTable()` - 27 edges
3. `sanitizeRoomForPlayer()` - 24 edges
4. `getSupabaseServerClient()` - 24 edges
5. `getAppMode()` - 22 edges
6. `AvatarId` - 20 edges
7. `Traceability Log (`poker-online`)` - 20 edges
8. `mutateRoom()` - 19 edges
9. `sanitizeAvatarId()` - 19 edges
10. `SanitizedRoomState` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Phase 1K — Bugfix Pass-Lock Putaran & Bot AI Kombinasi` --references--> `applyPlay()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 2C — Gelombang 3: Akun Opsional (Email OTP + Google OAuth Ber-Flag Env), Custom Avatar & Cloud Winrate` --references--> `recordServerRoundStats()`  [INFERRED]
  TASK.md → src/lib/account/server.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `9. Pembaruan Fase 2B & 2C (Gelombang 2: Voice Chat & Gelombang 3: Akun Opsional + Cloud Winrate)` --references--> `mutateRoom()`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/rooms/store.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts

## Import Cycles
- None detected.

## Communities (33 total, 6 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.08
Nodes (65): `Card`, `Suit`, `Rank`, 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), dynamic, POST() (+57 more)

### Community 1 - "store.ts"
Cohesion: 0.06
Nodes (84): dynamic, GET(), POST(), dynamic, MIME_TO_EXT, POST(), dynamic, GET() (+76 more)

### Community 2 - "catalog.ts"
Cohesion: 0.06
Nodes (75): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), react, @supabase/supabase-js, HomeContent(), HomePage(), MobileTab, TIMER_OPTIONS, RoomPage() (+67 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.14
Nodes (33): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, Repository Structure, EmoteBubble(), GameTable() (+25 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.29
Nodes (6): 1. Klarifikasi User (Putaran 2), 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate), 2027-01-01 — Phase 2D: Rebrand ke `FeltCrew` & Redesign Landing Page (5 Founder Upgrades), Traceability Log (`poker-online`)

### Community 8 - "lifecycle.ts"
Cohesion: 0.27
Nodes (14): 2. Implementasi, AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost(), DISCONNECT_GRACE_MS, isPlayerAbandonedPlaying(), isPlayerAfk(), pickNextHostId() (+6 more)

### Community 9 - "SanitizedRoomState"
Cohesion: 0.05
Nodes (45): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK), 8. Pembaruan Halaman `/about` & Kotak Saran (`POST /api/feedback`), 9. Pembaruan Fase 2B & 2C (Gelombang 2: Voice Chat & Gelombang 3: Akun Opsional + Cloud Winrate) (+37 more)

### Community 10 - "2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik"
Cohesion: 0.50
Nodes (4): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse)

### Community 11 - "feedback/route.ts"
Cohesion: 0.15
Nodes (15): AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, dynamic, g, getClientKey(), lastSubmitByClient (+7 more)

### Community 13 - "layout.tsx"
Cohesion: 0.22
Nodes (5): nextConfig, next@^15.5.31, next, metadata, viewport

### Community 14 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "dependencies"
Cohesion: 0.40
Nodes (5): dependencies, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom

### Community 18 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 20 - "steps"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID (+13 more)

### Community 23 - "PlayerSeatState"
Cohesion: 0.22
Nodes (9): 1. Permintaan User, 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 2. Rancangan & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1H, 3. Laporan Penyelesaian Phase 1I (+1 more)

### Community 25 - "2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel"
Cohesion: 0.50
Nodes (4): 1. Keputusan User, 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel, 2. Implementasi & Temuan Produksi, 3. Hasil Verifikasi Live Produksi

### Community 26 - "2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP"
Cohesion: 0.50
Nodes (4): 1. Keputusan User (Putaran 4), 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP, 2. Rencana Eksekusi, 3. Laporan Penyelesaian Phase 1 (MVP)

### Community 27 - "2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1"
Cohesion: 0.50
Nodes (4): 1. Permintaan Awal User, 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1, 2. Hasil Riset & Usulan, 3. Keputusan User (Putaran 1)

### Community 30 - "2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV), 2. Rancangan Teknis (Tanpa Perubahan Kontrak / Tanpa Library Baru), 3. Laporan Penyelesaian Phase 1L

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 35 - "2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rencana & Usulan Perubahan Kontrak

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `types.ts`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `SanitizedRoomState`, `2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik`, `PlayerSeatState`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07559107559107558 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `SanitizedRoomState` to `types.ts`, `catalog.ts`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `GameTable.tsx`, `PlayerSeatState`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06318681318681318 - nodes in this community are weakly interconnected._
- **Why does `react` connect `catalog.ts` to `feedback/route.ts`, `GameTable.tsx`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `catalog.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06342072409488139 - nodes in this community are weakly interconnected._