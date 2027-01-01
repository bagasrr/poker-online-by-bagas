# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 107 files · ~81,099 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 811 nodes · 2285 edges · 45 communities (40 shown, 5 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 73 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1838a2e4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- types.ts
- store.ts
- useAuth.ts
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- RoundResultModal.tsx
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- lifecycle.ts
- Master Backlog (`poker-online`)
- getAuthenticatedUser
- feedback/route.ts
- layout.tsx
- domino-gaple/engine.ts
- FeltCrew — Master Business & Product Roadmap Tracker
- 20261228000001_create_rooms.sql
- postcss.config.mjs
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- 20270101024352_create_feedback.sql
- steps
- 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)
- SanitizedPlayer
- 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)
- 20270101042153_phase3_economy_history_shop_orders.sql
- 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel
- 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP
- 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1
- jsonNoStore
- leaderboard/route.ts
- supabase/server.ts
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- localStats.ts
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- account/server.ts
- HomeContent
- social/catalog.ts
- admin/page.tsx
- checkout/route.ts
- [code]/page.tsx
- useVoiceChat.ts
- app/page.tsx
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 69 edges
2. `getSupabaseServerClient()` - 59 edges
3. `requireAdmin()` - 28 edges
4. `GameTable()` - 27 edges
5. `sanitizeRoomForPlayer()` - 25 edges
6. `getAuthenticatedUser()` - 24 edges
7. `getOrCreateProfile()` - 23 edges
8. `HomeContent()` - 23 edges
9. `Traceability Log (`poker-online`)` - 22 edges
10. `AvatarId` - 22 edges

## Surprising Connections (you probably didn't know these)
- `Phase 2C — Gelombang 3: Akun Opsional (Email OTP + Google OAuth Ber-Flag Env), Custom Avatar & Cloud Winrate` --references--> `recordServerRoundStats()`  [INFERRED]
  TASK.md → src/lib/account/server.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts
- `Phase 1J — Toggle Runtime `DEV` ↔ `TEST` (Tanpa Edit `.env`)` --references--> `SanitizedRoomState`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/types.ts

## Import Cycles
- None detected.

## Communities (45 total, 5 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.06
Nodes (72): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, Repository Structure, `Card`, `Suit`, `Rank`, 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7) (+64 more)

### Community 1 - "store.ts"
Cohesion: 0.06
Nodes (83): 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, 3. Laporan Penyelesaian Phase 1G, dynamic, GET(), POST() (+75 more)

### Community 2 - "useAuth.ts"
Cohesion: 0.36
Nodes (6): AuthModalProps, useAuth(), AuthFeatureFlags, getAuthFeatureFlags(), parseFlag(), SUPABASE_ENV

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "RoundResultModal.tsx"
Cohesion: 0.28
Nodes (7): RANK_LABELS, RoundResultModalProps, RANK_LABELS, renderRoundResultCard(), ShareCardPayload, shareOrDownloadResultCard(), ShareResultRow

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (40): compat, __dirname, eslintConfig, __filename, dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1 (+32 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.18
Nodes (10): 1. Klarifikasi User (Putaran 2), 1. Permintaan & Persetujuan User, 1. Permintaan User, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate), 2027-01-01 — Phase 2D: Rebrand ke `FeltCrew` & Redesign Landing Page (5 Founder Upgrades), 2027-01-01 — Phase 4: Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading (+2 more)

### Community 8 - "lifecycle.ts"
Cohesion: 0.19
Nodes (18): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2. Implementasi, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost() (+10 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.08
Nodes (25): Backlog Lanjutan, Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat (+17 more)

### Community 10 - "getAuthenticatedUser"
Cohesion: 0.15
Nodes (19): dynamic, POST(), dynamic, GET(), dynamic, MIME_TO_EXT, POST(), dynamic (+11 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.15
Nodes (15): AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, dynamic, g, getClientKey(), lastSubmitByClient (+7 more)

### Community 14 - "domino-gaple/engine.ts"
Cohesion: 0.12
Nodes (39): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, DominoTable(), DominoTableProps, DominoTileView(), PIP_POSITIONS, PipFace() (+31 more)

### Community 15 - "FeltCrew — Master Business & Product Roadmap Tracker"
Cohesion: 0.13
Nodes (14): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+6 more)

### Community 18 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.14
Nodes (13): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK), 8. Pembaruan Halaman `/about` & Kotak Saran (`POST /api/feedback`) (+5 more)

### Community 20 - "steps"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID (+13 more)

### Community 21 - "2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1J

### Community 22 - "SanitizedPlayer"
Cohesion: 0.20
Nodes (10): 1. Permintaan User, 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 2. Rancangan & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1H, 3. Laporan Penyelesaian Phase 1I (+2 more)

### Community 23 - "2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV), 2. Rancangan Teknis (Tanpa Perubahan Kontrak / Tanpa Library Baru), 3. Laporan Penyelesaian Phase 1L

### Community 24 - "20270101042153_phase3_economy_history_shop_orders.sql"
Cohesion: 0.16
Nodes (12): public.player_stats, public.profiles, idx_match_history_user_played, idx_orders_user_created, idx_profiles_leaderboard, public.match_history, public.orders, public.user_inventory (+4 more)

### Community 25 - "2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel"
Cohesion: 0.50
Nodes (4): 1. Keputusan User, 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel, 2. Implementasi & Temuan Produksi, 3. Hasil Verifikasi Live Produksi

### Community 26 - "2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP"
Cohesion: 0.50
Nodes (4): 1. Keputusan User (Putaran 4), 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP, 2. Rencana Eksekusi, 3. Laporan Penyelesaian Phase 1 (MVP)

### Community 27 - "2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1"
Cohesion: 0.50
Nodes (4): 1. Permintaan Awal User, 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1, 2. Hasil Riset & Usulan, 3. Keputusan User (Putaran 1)

### Community 28 - "jsonNoStore"
Cohesion: 0.13
Nodes (37): dynamic, GET(), DELETE(), dynamic, dynamic, GET(), PATCH(), DELETE() (+29 more)

### Community 29 - "leaderboard/route.ts"
Cohesion: 0.67
Nodes (3): dynamic, GET(), getLeaderboard()

### Community 30 - "supabase/server.ts"
Cohesion: 0.15
Nodes (13): dynamic, MIME_TO_EXT, dynamic, lastEmoteByPlayer, POST(), getUserInventory(), broadcastRoomEmote(), EmoteBus (+5 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "localStats.ts"
Cohesion: 0.30
Nodes (17): getOptionalAuthHeader(), useRoom(), clearRoomSession(), defaultStore(), emptyGameStats(), getGameStats(), getSavedAvatar(), loadLocalStats() (+9 more)

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 35 - "account/server.ts"
Cohesion: 0.11
Nodes (28): vitest, dynamic, GET(), applyRoundToStatsRow(), AuthenticatedUser, computeWinRate(), mapProfileRow(), MatchHistoryPlayerSummary (+20 more)

### Community 36 - "HomeContent"
Cohesion: 0.20
Nodes (21): HomeContent(), InlineSpinner(), LeaderboardModal(), LeaderboardModalProps, AvatarPicker(), AvatarPickerProps, AvatarSvg(), PlayerAvatar() (+13 more)

### Community 37 - "social/catalog.ts"
Cohesion: 0.18
Nodes (11): AVATAR_IDS, AVATAR_LIST, AVATAR_SET, AvatarMeta, DEFAULT_AVATAR_ID, EMOTE_IDS, EMOTE_LIST, EMOTE_MAP (+3 more)

### Community 38 - "admin/page.tsx"
Cohesion: 0.22
Nodes (13): 2. Implementasi & Verifikasi, 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C, react, AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminTab, AdminUserRow (+5 more)

### Community 39 - "checkout/route.ts"
Cohesion: 0.21
Nodes (15): dynamic, POST(), dynamic, POST(), dynamic, GET(), POST(), resolvePurchasableItem() (+7 more)

### Community 40 - "[code]/page.tsx"
Cohesion: 0.22
Nodes (10): nextConfig, next, RoomPage(), AuthModal(), RoundResultModal(), clearPendingRoomAction(), peekPendingRoomAction(), PendingRoomAction (+2 more)

### Community 41 - "useVoiceChat.ts"
Cohesion: 0.28
Nodes (12): @supabase/supabase-js, PeerEntry, useVoiceChat(), VoiceSignalPayload, getSupabaseBrowserClient(), isSupabaseClientConfigured(), computeMeshActions(), DEFAULT_STUN_SERVERS (+4 more)

### Community 42 - "app/page.tsx"
Cohesion: 0.16
Nodes (15): HomePage(), MobileTab, PLAYABLE_GAMES, TIMER_OPTIONS, ShopModalProps, RoomPreview, MatchHistoryEntry, DEFAULT_SITE_SETTINGS (+7 more)

### Community 43 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 44 - "2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rencana & Usulan Perubahan Kontrak

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `store.ts`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `lifecycle.ts`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `domino-gaple/engine.ts`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `SanitizedPlayer`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireAdmin()` (e.g. with `2. Implementasi & Verifikasi` and `Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading`) actually correct?**
  _`requireAdmin()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06296296296296296 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `domino-gaple/engine.ts` to `types.ts`, `localStats.ts`, `store.ts`, `RoundResultModal.tsx`, `admin/page.tsx`, `Master Backlog (`poker-online`)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `SanitizedPlayer`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0578790141896938 - nodes in this community are weakly interconnected._
- **Why does `react` connect `admin/page.tsx` to `types.ts`, `localStats.ts`, `useAuth.ts`, `HomeContent`, `package.json`, `RoundResultModal.tsx`, `[code]/page.tsx`, `useVoiceChat.ts`, `app/page.tsx`, `feedback/route.ts`, `domino-gaple/engine.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._