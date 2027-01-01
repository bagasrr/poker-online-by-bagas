# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 118 files · ~97,111 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 903 nodes · 2615 edges · 51 communities (44 shown, 7 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 105 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dc7e16fd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capsa-banting/types.ts
- store.ts
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- Global AI Agent Instructions (`poker-online`)
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- app/page.tsx
- Master Backlog (`poker-online`)
- jsonNoStore
- feedback/route.ts
- layout.tsx
- domino-gaple/engine.ts
- FeltCrew — Master Business & Product Roadmap Tracker
- useRoom.ts
- postcss.config.mjs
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
- supabase/server.ts
- react
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- checkout/route.ts
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- account/server.ts
- overview/route.ts
- [code]/page.tsx
- admin/page.tsx
- feltcoins.ts
- social/catalog.ts
- useVoiceChat.ts
- next
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C
- 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi)
- RoundResultModal.tsx
- lifecycle.ts
- 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)
- 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 71 edges
2. `getSupabaseServerClient()` - 60 edges
3. `GameTable()` - 31 edges
4. `getAuthenticatedUser()` - 28 edges
5. `requireAdmin()` - 28 edges
6. `Traceability Log (`poker-online`)` - 28 edges
7. `sanitizeRoomForPlayer()` - 25 edges
8. `getOrCreateProfile()` - 25 edges
9. `HomeContent()` - 24 edges
10. `AvatarId` - 22 edges

## Surprising Connections (you probably didn't know these)
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`)` --references--> `invalidateCmsCache()`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/cms/server.ts
- `12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu)` --references--> `invalidateCmsCache()`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/cms/server.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts

## Import Cycles
- None detected.

## Communities (51 total, 7 thin omitted)

### Community 0 - "capsa-banting/types.ts"
Cohesion: 0.05
Nodes (89): `Card`, `Suit`, `Rank`, 2. Implementasi & Verifikasi, 2. Rencana & Usulan Perubahan Kontrak, 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), EmoteBubble(), GameTable(), OpponentCards(), OpponentSeat() (+81 more)

### Community 1 - "store.ts"
Cohesion: 0.06
Nodes (78): 11. Pembaruan Fase 5B (Spectate Ruang Publik, Live Chat & Stiker Viewer), 1. Laporan Bug & Permintaan User, 1. Permintaan & Persetujuan User, 2027-01-01 — Phase 5B: Spectate Ruang Publik, Live Chat, Stiker Berbayar Viewer & Config Admin, 2. Implementasi & Verifikasi, 3. Laporan Penyelesaian Phase 1G, dynamic, GET() (+70 more)

### Community 2 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.12
Nodes (16): 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`), 12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu), 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi) (+8 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (44): compat, __dirname, eslintConfig, __filename, dependencies, lucide-react@^1.98.0, next@^15.5.31, react@^19.3.1 (+36 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.17
Nodes (11): 1. Klarifikasi User (Putaran 2), 1. Permintaan & Persetujuan User, 1. Permintaan User, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two, 2027-01-01 — Konfirmasi Domain `feltcrew.com` & Push Branch `development`, 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate) (+3 more)

### Community 8 - "app/page.tsx"
Cohesion: 0.19
Nodes (22): 2. Implementasi & Verifikasi, lucide-react, MobileTab, PLAYABLE_GAMES, TIMER_OPTIONS, InlineSpinner(), LoadingModalOverlay(), RewardBurstModal() (+14 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.08
Nodes (23): Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat, Phase 1F — Verifikasi Menyeluruh & Rilis MVP (+15 more)

### Community 10 - "jsonNoStore"
Cohesion: 0.16
Nodes (21): DELETE(), dynamic, dynamic, POST(), dynamic, GET(), dynamic, MIME_TO_EXT (+13 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.15
Nodes (15): AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, dynamic, g, getClientKey(), lastSubmitByClient (+7 more)

### Community 14 - "domino-gaple/engine.ts"
Cohesion: 0.12
Nodes (39): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, DominoTable(), DominoTableProps, DominoTileView(), PIP_POSITIONS, PipFace() (+31 more)

### Community 15 - "FeltCrew — Master Business & Product Roadmap Tracker"
Cohesion: 0.13
Nodes (14): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+6 more)

### Community 16 - "useRoom.ts"
Cohesion: 0.27
Nodes (17): getOptionalAuthHeader(), useRoom(), clearRoomSession(), defaultStore(), emptyGameStats(), GameStats, loadLocalStats(), loadRoomSession() (+9 more)

### Community 20 - "steps"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID (+13 more)

### Community 21 - "2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1J

### Community 22 - "2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 3. Laporan Penyelesaian Phase 1H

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
Cohesion: 0.18
Nodes (26): dynamic, GET(), PATCH(), DELETE(), dynamic, GET(), PATCH(), POST() (+18 more)

### Community 29 - "supabase/server.ts"
Cohesion: 0.13
Nodes (16): dynamic, MIME_TO_EXT, dynamic, lastEmoteByPlayer, POST(), getUserInventory(), broadcastRoomEmote(), ChatBus (+8 more)

### Community 30 - "react"
Cohesion: 0.16
Nodes (15): 3. Laporan Penyelesaian Phase 5, react, KineticGameTitle(), SLIDES, TitleSlide, LeaderboardModalProps, LiveChatPanelProps, ShopModal() (+7 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "checkout/route.ts"
Cohesion: 0.33
Nodes (10): dynamic, POST(), dynamic, POST(), resolvePurchasableItem(), createMidtransSnapTransaction(), fulfillPaidItem(), getMidtransConfig() (+2 more)

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 35 - "account/server.ts"
Cohesion: 0.12
Nodes (25): dynamic, GET(), dynamic, POST(), dynamic, POST(), applyRoundToStatsRow(), AuthenticatedUser (+17 more)

### Community 36 - "overview/route.ts"
Cohesion: 0.27
Nodes (10): dynamic, GET(), GET(), dynamic, GET(), buildPaginationMeta(), PaginationParams, parsePagination() (+2 more)

### Community 37 - "[code]/page.tsx"
Cohesion: 0.32
Nodes (12): HomeContent(), HomePage(), RoomPage(), RoomPageContent(), AuthModal(), LiveChatPanel(), clearPendingRoomAction(), peekPendingRoomAction() (+4 more)

### Community 38 - "admin/page.tsx"
Cohesion: 0.08
Nodes (39): AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminSection, AdminUserRow, DEFAULT_META, NAV_ITEMS, GRADIENT_PRESETS (+31 more)

### Community 39 - "feltcoins.ts"
Cohesion: 0.24
Nodes (12): advanceDailyQuests(), claimDailyQuest(), computeDailyClaim(), computeRoundReward(), DAILY_QUEST_DEFS, DAILY_STREAK_REWARDS, DailyQuestDef, DailyQuestsState (+4 more)

### Community 40 - "social/catalog.ts"
Cohesion: 0.20
Nodes (10): AVATAR_IDS, AVATAR_LIST, AVATAR_SET, AvatarMeta, DEFAULT_AVATAR_ID, EMOTE_IDS, EMOTE_MAP, EmoteId (+2 more)

### Community 41 - "useVoiceChat.ts"
Cohesion: 0.25
Nodes (13): 1. Laporan Bug & Akar Masalah, 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host), 2. Perbaikan & Verifikasi, PeerEntry, useVoiceChat(), VoiceSignalPayload, isSupabaseClientConfigured(), computeMeshActions() (+5 more)

### Community 43 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 44 - "2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C, 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C

### Community 45 - "2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi)"
Cohesion: 0.67
Nodes (3): 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi

### Community 47 - "RoundResultModal.tsx"
Cohesion: 0.15
Nodes (17): Repository Structure, AuthModalProps, ProfileModalProps, RANK_LABELS, RoundResultModal(), RoundResultModalProps, useAuth(), UseAuthReturn (+9 more)

### Community 48 - "lifecycle.ts"
Cohesion: 0.12
Nodes (26): 1. Permintaan & Keputusan User, 1. Permintaan User, 1. Permintaan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Implementasi, 2. Rancangan & Usulan Perubahan Kontrak (+18 more)

### Community 50 - "2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User (12 Poin), 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`), 2. Konfirmasi User

### Community 51 - "2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`, 2. Implementasi & Verifikasi

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `store.ts`, `useVoiceChat.ts`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C`, `2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi)`, `domino-gaple/engine.ts`, `lifecycle.ts`, `2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)`, `2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew``, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `GameTable()` (e.g. with `Repository Structure` and `Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)`) actually correct?**
  _`GameTable()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `capsa-banting/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05406434418427565 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `domino-gaple/engine.ts` to `capsa-banting/types.ts`, `store.ts`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `Master Backlog (`poker-online`)`, `RoundResultModal.tsx`, `lifecycle.ts`, `useRoom.ts`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `react`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireAdmin()` (e.g. with `2. Implementasi & Verifikasi` and `Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading`) actually correct?**
  _`requireAdmin()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06315789473684211 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `capsa-banting/types.ts`, `[code]/page.tsx`, `package.json`, `admin/page.tsx`, `app/page.tsx`, `useVoiceChat.ts`, `feedback/route.ts`, `domino-gaple/engine.ts`, `RoundResultModal.tsx`, `useRoom.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._