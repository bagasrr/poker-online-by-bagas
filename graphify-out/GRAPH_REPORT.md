# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 105 files · ~79,291 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 801 nodes · 2257 edges · 44 communities (39 shown, 5 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 68 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `868c438e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- types.ts
- getAppMode
- RoundResultModal.tsx
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- GameTable.tsx
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- lifecycle.ts
- Master Backlog (`poker-online`)
- account/server.ts
- feedback/route.ts
- layout.tsx
- domino-gaple/engine.ts
- shop/catalog.ts
- 20261228000001_create_rooms.sql
- postcss.config.mjs
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- 20270101024352_create_feedback.sql
- steps
- 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)
- SanitizedRoomState
- 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)
- 20270101042153_phase3_economy_history_shop_orders.sql
- 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel
- 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP
- 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1
- jsonNoStore
- rooms/route.ts
- supabase/server.ts
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- localStats.ts
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- store.ts
- feltcoins.ts
- app/page.tsx
- social/catalog.ts
- admin/page.tsx
- checkout/route.ts
- [code]/page.tsx
- useVoiceChat.ts
- GameType
- Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 69 edges
2. `getSupabaseServerClient()` - 59 edges
3. `GameTable()` - 27 edges
4. `requireAdmin()` - 27 edges
5. `sanitizeRoomForPlayer()` - 25 edges
6. `getAuthenticatedUser()` - 24 edges
7. `HomeContent()` - 23 edges
8. `getOrCreateProfile()` - 23 edges
9. `AvatarId` - 22 edges
10. `getAppMode()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `A. Implementasi Produk & Teknis (`Phase 3A`)` --references--> `LeaderboardModal()`  [INFERRED]
  docs/ROADMAP.md → src/components/LeaderboardModal.tsx
- `A. Implementasi Produk & Teknis (`Phase 3A`)` --references--> `RoundResultModal()`  [INFERRED]
  docs/ROADMAP.md → src/components/RoundResultModal.tsx
- `Phase 3B — Poin 2: Etalase Monetisasi (Toko Kosmetik, Tema Meja, Club Pass *Host-Halo* & Midtrans QRIS)` --references--> `ShopModal()`  [INFERRED]
  TASK.md → src/components/ShopModal.tsx
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts

## Import Cycles
- None detected.

## Communities (44 total, 5 thin omitted)

### Community 0 - "types.ts"
Cohesion: 0.07
Nodes (71): `Card`, `Suit`, `Rank`, 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 2. Rencana & Usulan Perubahan Kontrak, 3. Hasil Verifikasi, 3. Laporan Penyelesaian Phase 1G, 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7) (+63 more)

### Community 1 - "getAppMode"
Cohesion: 0.12
Nodes (22): dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic, POST() (+14 more)

### Community 2 - "RoundResultModal.tsx"
Cohesion: 0.14
Nodes (18): react, AuthModalProps, LeaderboardModalProps, ProfileModalProps, RANK_LABELS, RoundResultModalProps, UseAuthReturn, CloudGameStats (+10 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "GameTable.tsx"
Cohesion: 0.15
Nodes (29): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, Repository Structure, EmoteBubble(), GameTable() (+21 more)

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (42): compat, __dirname, eslintConfig, __filename, dependencies, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1 (+34 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.10
Nodes (19): 1. Keputusan User (Roadmap 3 Gelombang), 1. Klarifikasi User (Putaran 2), 1. Permintaan & Keputusan User, 1. Permintaan User, 1. Permintaan User, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV) (+11 more)

### Community 8 - "lifecycle.ts"
Cohesion: 0.19
Nodes (18): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2. Implementasi, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost() (+10 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.11
Nodes (18): Backlog Lanjutan, Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat (+10 more)

### Community 10 - "account/server.ts"
Cohesion: 0.12
Nodes (23): dynamic, GET(), PATCH(), dynamic, GET(), dynamic, GET(), dynamic (+15 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.15
Nodes (15): AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, dynamic, g, getClientKey(), lastSubmitByClient (+7 more)

### Community 14 - "domino-gaple/engine.ts"
Cohesion: 0.11
Nodes (39): dynamic, POST(), DominoTable(), DominoTableProps, DominoTileView(), PIP_POSITIONS, PipFace(), GameTableProps (+31 more)

### Community 15 - "shop/catalog.ts"
Cohesion: 0.09
Nodes (26): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+18 more)

### Community 18 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.17
Nodes (11): 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 8. Pembaruan Halaman `/about` & Kotak Saran (`POST /api/feedback`), 9. Pembaruan Fase 2B & 2C (Gelombang 2: Voice Chat & Gelombang 3: Akun Opsional + Cloud Winrate), Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting) (+3 more)

### Community 20 - "steps"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID (+13 more)

### Community 21 - "2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1J

### Community 22 - "SanitizedRoomState"
Cohesion: 0.14
Nodes (15): 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK), 1. Permintaan User, 1. Permintaan User, 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rancangan & Usulan Perubahan Kontrak (+7 more)

### Community 23 - "2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 3. Laporan Penyelesaian Phase 1H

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
Cohesion: 0.14
Nodes (34): dynamic, GET(), dynamic, GET(), PATCH(), DELETE(), dynamic, GET() (+26 more)

### Community 29 - "rooms/route.ts"
Cohesion: 0.17
Nodes (24): dynamic, MIME_TO_EXT, POST(), dynamic, GET(), PATCH(), dynamic, POST() (+16 more)

### Community 30 - "supabase/server.ts"
Cohesion: 0.14
Nodes (17): dynamic, lastEmoteByPlayer, POST(), dynamic, GET(), getUserInventory(), isValidRoomCode(), broadcastRoomEmote() (+9 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "localStats.ts"
Cohesion: 0.30
Nodes (17): getOptionalAuthHeader(), useRoom(), clearRoomSession(), defaultStore(), emptyGameStats(), getGameStats(), getSavedAvatar(), loadLocalStats() (+9 more)

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "store.ts"
Cohesion: 0.28
Nodes (16): DELETE(), dynamic, cleanupStaleRooms(), createRoom(), deleteRoom(), getMemoryStore(), getRoom(), globalRoomStore (+8 more)

### Community 35 - "feltcoins.ts"
Cohesion: 0.20
Nodes (15): dynamic, POST(), advanceDailyQuests(), claimDailyQuest(), computeDailyClaim(), computeRoundReward(), DAILY_QUEST_DEFS, DAILY_STREAK_REWARDS (+7 more)

### Community 36 - "app/page.tsx"
Cohesion: 0.29
Nodes (14): MobileTab, PLAYABLE_GAMES, TIMER_OPTIONS, InlineSpinner(), LoadingModalOverlay(), RewardBurstModal(), LeaderboardModal(), AvatarPicker() (+6 more)

### Community 37 - "social/catalog.ts"
Cohesion: 0.14
Nodes (16): AvatarPickerProps, AvatarSvg(), PlayerAvatarProps, SIZE_CLASSES, LeaderboardEntry, PublicRoomSummary, AVATAR_LIST, AVATAR_SET (+8 more)

### Community 38 - "admin/page.tsx"
Cohesion: 0.15
Nodes (10): nextConfig, next, AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminTab, AdminUserRow, useAuth() (+2 more)

### Community 39 - "checkout/route.ts"
Cohesion: 0.36
Nodes (10): dynamic, POST(), dynamic, POST(), resolvePurchasableItem(), createMidtransSnapTransaction(), fulfillPaidItem(), getMidtransConfig() (+2 more)

### Community 40 - "[code]/page.tsx"
Cohesion: 0.36
Nodes (10): HomeContent(), HomePage(), RoomPage(), AuthModal(), RoundResultModal(), clearPendingRoomAction(), peekPendingRoomAction(), PendingRoomAction (+2 more)

### Community 41 - "useVoiceChat.ts"
Cohesion: 0.39
Nodes (7): @supabase/supabase-js, ICE_SERVERS, PeerEntry, useVoiceChat(), VoiceSignalPayload, getSupabaseBrowserClient(), isSupabaseClientConfigured()

### Community 42 - "GameType"
Cohesion: 0.33
Nodes (6): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), RoomPreview, MatchHistoryEntry, SiteSettings, GameType, LocalStatsV1

### Community 43 - "Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)"
Cohesion: 0.33
Nodes (6): Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate), Phase 2A-Fix — Auto-Inactive AFK (90d), Transfer Host & Daftar Ruangan Publik Aktif, Phase 2A — Gelombang 1: Rebrand Big Two, Layout Meja Adaptif, Avatar & Stiker Reaksi, Phase 2B — Gelombang 2: Voice Chat di Meja (WebRTC Mesh Audio + Supabase Signaling), Phase 2C — Gelombang 3: Akun Opsional (Email OTP + Google OAuth Ber-Flag Env), Custom Avatar & Cloud Winrate, Phase 2D — Rebrand FeltCrew & Redesign Landing Page (Founder Upgrades)

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `types.ts`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `lifecycle.ts`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `SanitizedRoomState`, `2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `sanitizeRoomForPlayer()` (e.g. with `3. Laporan Penyelesaian Phase 1G` and `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)`) actually correct?**
  _`sanitizeRoomForPlayer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06946778711484594 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `SanitizedRoomState` to `localStats.ts`, `types.ts`, `RoundResultModal.tsx`, `GameTable.tsx`, `Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)`, `domino-gaple/engine.ts`, `shop/catalog.ts`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `getAppMode` be split into smaller, more focused modules?**
  _Cohesion score 0.12413793103448276 - nodes in this community are weakly interconnected._
- **Why does `react` connect `RoundResultModal.tsx` to `localStats.ts`, `app/page.tsx`, `package.json`, `admin/page.tsx`, `GameTable.tsx`, `[code]/page.tsx`, `useVoiceChat.ts`, `feedback/route.ts`, `domino-gaple/engine.ts`, `shop/catalog.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `RoundResultModal.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13768115942028986 - nodes in this community are weakly interconnected._