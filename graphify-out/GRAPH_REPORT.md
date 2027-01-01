# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 113 files · ~91,805 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 875 nodes · 2491 edges · 52 communities (49 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3a37fa61`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capsa-banting/types.ts
- store.ts
- eslint.config.mjs
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- AvatarId
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- dependencies
- Master Backlog (`poker-online`)
- scripts
- feedback/route.ts
- about/page.tsx
- domino-gaple/engine.ts
- FeltCrew — Master Business & Product Roadmap Tracker
- jsonNoStore
- postcss.config.mjs
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- 20270101024352_create_feedback.sql
- steps
- 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)
- 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)
- 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)
- 20270101042153_phase3_economy_history_shop_orders.sql
- 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel
- 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP
- 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1
- getSupabaseServerClient
- Global AI Agent Instructions (`poker-online`)
- account/server.ts
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- localStats.ts
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- feltcoins.ts
- social/catalog.ts
- ProfileModal.tsx
- admin/page.tsx
- checkout/route.ts
- app/page.tsx
- useVoiceChat.ts
- supabase/server.ts
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)
- 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)
- shop/catalog.ts
- [code]/page.tsx
- 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik
- upload/route.ts
- 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)
- 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 69 edges
2. `getSupabaseServerClient()` - 59 edges
3. `GameTable()` - 29 edges
4. `requireAdmin()` - 28 edges
5. `Traceability Log (`poker-online`)` - 26 edges
6. `sanitizeRoomForPlayer()` - 25 edges
7. `getAuthenticatedUser()` - 24 edges
8. `HomeContent()` - 24 edges
9. `getOrCreateProfile()` - 23 edges
10. `AvatarId` - 22 edges

## Surprising Connections (you probably didn't know these)
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`)` --references--> `ShopModal()`  [INFERRED]
  docs/ROADMAP.md → src/components/ShopModal.tsx
- `Dashboard Status Saat Ini` --references--> `ShopModal()`  [INFERRED]
  docs/ROADMAP.md → src/components/ShopModal.tsx
- `Phase 3B — Poin 2: Etalase Monetisasi (Toko Kosmetik, Tema Meja, Club Pass *Host-Halo* & Midtrans QRIS)` --references--> `ShopModal()`  [INFERRED]
  TASK.md → src/components/ShopModal.tsx
- `7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK)` --references--> `SanitizedRoomState`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/games/capsa-banting/types.ts

## Import Cycles
- None detected.

## Communities (52 total, 3 thin omitted)

### Community 0 - "capsa-banting/types.ts"
Cohesion: 0.05
Nodes (97): 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Implementasi & Verifikasi, 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, vitest, EmoteBubble(), GameTable() (+89 more)

### Community 1 - "store.ts"
Cohesion: 0.06
Nodes (71): 2. Implementasi, dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic (+63 more)

### Community 2 - "eslint.config.mjs"
Cohesion: 0.20
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "AvatarId"
Cohesion: 0.13
Nodes (21): react, LeaderboardModalProps, AvatarPickerProps, PlayerAvatarProps, ProfileModalProps, RANK_LABELS, RoundResultModal(), RoundResultModalProps (+13 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+13 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.15
Nodes (12): 1. Klarifikasi User (Putaran 2), 1. Permintaan & Persetujuan User, 1. Permintaan User, 1. Permintaan User, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two, 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate) (+4 more)

### Community 8 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, lucide-react@^1.98.0, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.07
Nodes (29): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, RoomStatus, Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak (+21 more)

### Community 10 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 11 - "feedback/route.ts"
Cohesion: 0.15
Nodes (15): AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, dynamic, g, getClientKey(), lastSubmitByClient (+7 more)

### Community 13 - "about/page.tsx"
Cohesion: 0.18
Nodes (5): nextConfig, next@^15.5.31, next, metadata, viewport

### Community 14 - "domino-gaple/engine.ts"
Cohesion: 0.13
Nodes (38): dynamic, POST(), DominoTable(), DominoTableProps, DominoTileView(), PIP_POSITIONS, PipFace(), GameTableProps (+30 more)

### Community 15 - "FeltCrew — Master Business & Product Roadmap Tracker"
Cohesion: 0.13
Nodes (14): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+6 more)

### Community 16 - "jsonNoStore"
Cohesion: 0.19
Nodes (17): DELETE(), dynamic, dynamic, POST(), dynamic, GET(), dynamic, MIME_TO_EXT (+9 more)

### Community 18 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.12
Nodes (15): 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`), 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK), 8. Pembaruan Halaman `/about` & Kotak Saran (`POST /api/feedback`) (+7 more)

### Community 20 - "steps"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID (+13 more)

### Community 21 - "2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1J

### Community 22 - "2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1H

### Community 23 - "2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV), 2. Rancangan Teknis (Tanpa Perubahan Kontrak / Tanpa Library Baru), 3. Laporan Penyelesaian Phase 1L

### Community 24 - "20270101042153_phase3_economy_history_shop_orders.sql"
Cohesion: 0.11
Nodes (20): public.rooms, rooms_updated_at_idx, public.player_stats, public.profiles, idx_match_history_user_played, idx_orders_user_created, idx_profiles_leaderboard, public.match_history (+12 more)

### Community 25 - "2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel"
Cohesion: 0.50
Nodes (4): 1. Keputusan User, 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel, 2. Implementasi & Temuan Produksi, 3. Hasil Verifikasi Live Produksi

### Community 26 - "2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP"
Cohesion: 0.50
Nodes (4): 1. Keputusan User (Putaran 4), 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP, 2. Rencana Eksekusi, 3. Laporan Penyelesaian Phase 1 (MVP)

### Community 27 - "2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1"
Cohesion: 0.50
Nodes (4): 1. Permintaan Awal User, 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1, 2. Hasil Riset & Usulan, 3. Keputusan User (Putaran 1)

### Community 28 - "getSupabaseServerClient"
Cohesion: 0.13
Nodes (39): dynamic, GET(), dynamic, GET(), PATCH(), DELETE(), dynamic, GET() (+31 more)

### Community 29 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

### Community 30 - "account/server.ts"
Cohesion: 0.16
Nodes (18): dynamic, GET(), dynamic, POST(), applyRoundToStatsRow(), AuthenticatedUser, computeWinRate(), deriveDisplayName() (+10 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "localStats.ts"
Cohesion: 0.30
Nodes (15): Repository Structure, useRoom(), clearRoomSession(), defaultStore(), emptyGameStats(), loadLocalStats(), loadRoomSession(), recordRoundResult() (+7 more)

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 35 - "feltcoins.ts"
Cohesion: 0.25
Nodes (14): 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C, LeaderboardModal(), advanceDailyQuests(), claimDailyQuest(), computeDailyClaim(), DAILY_QUEST_DEFS, DAILY_STREAK_REWARDS, DailyQuestDef (+6 more)

### Community 36 - "social/catalog.ts"
Cohesion: 0.18
Nodes (11): AVATAR_IDS, AVATAR_LIST, AVATAR_SET, AvatarMeta, DEFAULT_AVATAR_ID, EMOTE_IDS, EMOTE_LIST, EMOTE_MAP (+3 more)

### Community 37 - "ProfileModal.tsx"
Cohesion: 0.22
Nodes (14): 2. Implementasi & Verifikasi, lucide-react, InlineSpinner(), LoadingModalOverlay(), RewardBurstModal(), AvatarPicker(), AvatarSvg(), PlayerAvatar() (+6 more)

### Community 38 - "admin/page.tsx"
Cohesion: 0.09
Nodes (32): AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminSection, AdminUserRow, DEFAULT_META, NAV_ITEMS, GRADIENT_PRESETS (+24 more)

### Community 39 - "checkout/route.ts"
Cohesion: 0.33
Nodes (10): dynamic, POST(), dynamic, POST(), resolvePurchasableItem(), createMidtransSnapTransaction(), fulfillPaidItem(), getMidtransConfig() (+2 more)

### Community 40 - "app/page.tsx"
Cohesion: 0.12
Nodes (19): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), HomePage(), MobileTab, PLAYABLE_GAMES, TIMER_OPTIONS, KineticGameTitle(), SLIDES, TitleSlide (+11 more)

### Community 41 - "useVoiceChat.ts"
Cohesion: 0.21
Nodes (16): 1. Laporan Bug & Akar Masalah, 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host), 2. Perbaikan & Verifikasi, @supabase/supabase-js, getOptionalAuthHeader(), PeerEntry, useVoiceChat(), VoiceSignalPayload (+8 more)

### Community 42 - "supabase/server.ts"
Cohesion: 0.19
Nodes (12): dynamic, lastEmoteByPlayer, POST(), getUserInventory(), broadcastRoomEmote(), EmoteBus, EmoteListener, getLocalEmoteBus() (+4 more)

### Community 43 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 44 - "2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rencana & Usulan Perubahan Kontrak

### Community 45 - "2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1I

### Community 46 - "shop/catalog.ts"
Cohesion: 0.33
Nodes (8): dynamic, POST(), mapProfileRow(), canEquipBombFx(), canEquipTheme(), DEFAULT_BOMB_FX_ID, sanitizeBombFx(), sanitizeTableTheme()

### Community 47 - "[code]/page.tsx"
Cohesion: 0.41
Nodes (10): HomeContent(), RoomPage(), AuthModal(), useAuth(), clearPendingRoomAction(), peekPendingRoomAction(), PendingRoomAction, savePendingRoomAction() (+2 more)

### Community 48 - "2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik"
Cohesion: 0.40
Nodes (5): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7)

### Community 49 - "upload/route.ts"
Cohesion: 0.50
Nodes (3): dynamic, MIME_TO_EXT, POST()

### Community 50 - "2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User (12 Poin), 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`), 2. Konfirmasi User

### Community 51 - "2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`, 2. Implementasi & Verifikasi

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `capsa-banting/types.ts`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `Master Backlog (`poker-online`)`, `useVoiceChat.ts`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)`, `2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik`, `2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)`, `2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew``, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `GameTable()` (e.g. with `Repository Structure` and `Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)`) actually correct?**
  _`GameTable()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `capsa-banting/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0534134007585335 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `domino-gaple/engine.ts` to `localStats.ts`, `capsa-banting/types.ts`, `AvatarId`, `ProfileModal.tsx`, `Master Backlog (`poker-online`)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireAdmin()` (e.g. with `2. Implementasi & Verifikasi` and `Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading`) actually correct?**
  _`requireAdmin()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06478578892371996 - nodes in this community are weakly interconnected._
- **Why does `react` connect `AvatarId` to `capsa-banting/types.ts`, `feltcoins.ts`, `package.json`, `admin/page.tsx`, `ProfileModal.tsx`, `dependencies`, `app/page.tsx`, `useVoiceChat.ts`, `feedback/route.ts`, `domino-gaple/engine.ts`, `[code]/page.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._