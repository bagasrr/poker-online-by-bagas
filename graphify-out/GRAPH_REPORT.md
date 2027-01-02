# Graph Report - poker-online  (2027-01-02)

## Corpus Check
- 136 files · ~120,310 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 1054 nodes · 3127 edges · 67 communities (57 shown, 10 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 145 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3fc54ad6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- FeltCrew — Master Business & Product Roadmap Tracker
- getAppMode
- checkout/route.ts
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- shop/catalog.ts
- Master Backlog (`poker-online`)
- emote/route.ts
- feedback/route.ts
- about/page.tsx
- GoogleSignInButton.tsx
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- app/page.tsx
- postcss.config.mjs
- 20270101024352_create_feedback.sql
- steps
- store.ts
- vitest
- 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)
- 20270101042153_phase3_economy_history_shop_orders.sql
- 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel
- 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP
- 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1
- rooms/route.ts
- capsa-banting/types.ts
- jsonNoStore
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- recordServerRoundStats
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- rooms/route.ts
- errors/catalog.ts
- start/route.ts
- Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)
- RewardedAdModal
- supabase/server.ts
- shareCard.ts
- AvatarId
- 5. Skema `localStorage`
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)
- feltcoins.ts
- lifecycle.ts
- Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)
- localStats.ts
- 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C
- DominoTable.tsx
- social/catalog.ts
- useVoiceChat
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)
- Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading
- FeltCrew Design System (`docs/DESIGN_SYSTEM.md`)
- eslint.config.mjs
- Global AI Agent Instructions (`poker-online`)
- dependencies
- scripts
- 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game)
- events/route.ts

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 78 edges
2. `getSupabaseServerClient()` - 65 edges
3. `Traceability Log (`poker-online`)` - 40 edges
4. `GameTable()` - 36 edges
5. `getAuthenticatedUser()` - 30 edges
6. `requireAdmin()` - 28 edges
7. `getOrCreateProfile()` - 27 edges
8. `HomeContent()` - 26 edges
9. `sanitizeRoomForPlayer()` - 26 edges
10. `AvatarId` - 24 edges

## Surprising Connections (you probably didn't know these)
- `2027-01-01 — Phase 5D: Meja Bulat Simetris (`jam 3, 5, 7, 9`) & Badge `1st`–`4th`` --references--> `TableRimSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `Phase 10 — Perbaikan Bubble Emote Desktop/Mobile, Tab `Terbuka`/`Terkunci` & Pin Favorit` --references--> `useAuth()`  [INFERRED]
  TASK.md → src/hooks/useAuth.ts
- `Phase 2C — Gelombang 3: Akun Opsional (Email OTP + Google OAuth Ber-Flag Env), Custom Avatar & Cloud Winrate` --references--> `recordServerRoundStats()`  [INFERRED]
  TASK.md → src/lib/account/server.ts
- `16. Pembaruan Fase 10B (Favorit Stiker di Supabase DB)` --references--> `sanitizeFavoriteEmotes()`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/social/catalog.ts

## Import Cycles
- None detected.

## Communities (67 total, 10 thin omitted)

### Community 0 - "FeltCrew — Master Business & Product Roadmap Tracker"
Cohesion: 0.13
Nodes (14): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+6 more)

### Community 1 - "getAppMode"
Cohesion: 0.19
Nodes (15): dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic, POST() (+7 more)

### Community 2 - "checkout/route.ts"
Cohesion: 0.31
Nodes (10): dynamic, POST(), dynamic, POST(), resolvePurchasableItem(), createMidtransSnapTransaction(), fulfillPaidItem(), getMidtransConfig() (+2 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1J

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+13 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.10
Nodes (19): 1. Permintaan & Persetujuan User, 1. Permintaan User, 2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two, 2027-01-01 — Konfirmasi Domain `feltcrew.com` & Push Branch `development`, 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate), 2027-01-01 — Phase 2D: Rebrand ke `FeltCrew` & Redesign Landing Page (5 Founder Upgrades), 2027-01-01 — Phase 4: Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading (+11 more)

### Community 8 - "shop/catalog.ts"
Cohesion: 0.06
Nodes (67): 13. Pembaruan Fase 6 (Aset Tema Dinamis Desktop/Mobile, Auto-WebP Upload & Tema Personal-Only), 2. Implementasi & Verifikasi, 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C, lucide-react, AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminSection (+59 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.13
Nodes (14): Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat, Phase 1F — Verifikasi Menyeluruh & Rilis MVP (+6 more)

### Community 10 - "emote/route.ts"
Cohesion: 0.26
Nodes (10): dynamic, GET(), dynamic, lastEmoteByPlayer, POST(), getUserInventory(), isUserBannedById(), getCmsStickers() (+2 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.23
Nodes (10): dynamic, g, getClientKey(), lastSubmitByClient, LocalFeedbackRecord, POST(), CATEGORY_SET, FEEDBACK_CATEGORIES (+2 more)

### Community 13 - "about/page.tsx"
Cohesion: 0.12
Nodes (10): nextConfig, next, AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, metadata, viewport (+2 more)

### Community 14 - "GoogleSignInButton.tsx"
Cohesion: 0.22
Nodes (10): 1. Permintaan User, 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`, 2. Implementasi & Verifikasi, generateNoncePair(), GoogleAccountsId, GoogleCredentialResponse, GoogleSignInButton(), GoogleSignInButtonProps (+2 more)

### Community 15 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.13
Nodes (14): 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`), 12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu), 15. Pembaruan Fase 8 (Design System, Kamus i18n & Kontrak Error API Terstruktur), 16. Pembaruan Fase 10B (Favorit Stiker di Supabase DB), 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast (+6 more)

### Community 16 - "app/page.tsx"
Cohesion: 0.13
Nodes (29): react, HomeContent(), HomePage(), MobileTab, PLAYABLE_GAMES, TIMER_OPTIONS, RoomPage(), RoomPageContent() (+21 more)

### Community 20 - "steps"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID (+13 more)

### Community 21 - "store.ts"
Cohesion: 0.27
Nodes (15): cleanupStaleRooms(), createRoom(), deleteRoom(), getMemoryStore(), getRoom(), globalRoomStore, jsonError(), listPublicRooms() (+7 more)

### Community 22 - "vitest"
Cohesion: 0.36
Nodes (5): vitest, getAuthFeatureFlags(), isPaymentEnabled(), parseFlag(), SUPABASE_ENV

### Community 23 - "2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV), 2. Rancangan Teknis (Tanpa Perubahan Kontrak / Tanpa Library Baru), 3. Laporan Penyelesaian Phase 1L

### Community 24 - "20270101042153_phase3_economy_history_shop_orders.sql"
Cohesion: 0.10
Nodes (21): public.rooms, rooms_updated_at_idx, public.player_stats, public.profiles, idx_match_history_user_played, idx_orders_user_created, idx_profiles_leaderboard, public.match_history (+13 more)

### Community 25 - "2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel"
Cohesion: 0.50
Nodes (4): 1. Keputusan User, 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel, 2. Implementasi & Temuan Produksi, 3. Hasil Verifikasi Live Produksi

### Community 26 - "2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP"
Cohesion: 0.50
Nodes (4): 1. Keputusan User (Putaran 4), 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP, 2. Rencana Eksekusi, 3. Laporan Penyelesaian Phase 1 (MVP)

### Community 27 - "2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1"
Cohesion: 0.50
Nodes (4): 1. Permintaan Awal User, 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1, 2. Hasil Riset & Usulan, 3. Keputusan User (Putaran 1)

### Community 28 - "rooms/route.ts"
Cohesion: 0.18
Nodes (21): 11. Pembaruan Fase 5B (Spectate Ruang Publik, Live Chat & Stiker Viewer), dynamic, POST(), dynamic, GET(), dynamic, PATCH(), dynamic (+13 more)

### Community 29 - "capsa-banting/types.ts"
Cohesion: 0.06
Nodes (93): Repository Structure, `Card`, `Suit`, `Rank`, 3. Component Standards, 2027-01-01 — Phase 5F: Penyederhanaan Hasil Ronde, Badge `1st`–`LOSER`, & Tombol `"Bagikan Hasil"`, 2. Implementasi & Verifikasi, 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), EmoteBubble(), finishCalloutMeta() (+85 more)

### Community 30 - "jsonNoStore"
Cohesion: 0.15
Nodes (37): dynamic, GET(), DELETE(), dynamic, dynamic, GET(), PATCH(), DELETE() (+29 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "recordServerRoundStats"
Cohesion: 0.25
Nodes (7): dynamic, GET(), applyRoundToStatsRow(), computeWinRate(), getLeaderboard(), recordServerRoundStats(), computeRoundReward()

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 35 - "rooms/route.ts"
Cohesion: 0.12
Nodes (33): dynamic, GET(), dynamic, MIME_TO_EXT, POST(), dynamic, GET(), PATCH() (+25 more)

### Community 36 - "errors/catalog.ts"
Cohesion: 0.25
Nodes (10): createStructuredError(), ErrorCode, inferErrorCode(), makeTraceId(), resolveUiError(), sanitizeSafeMessage(), StructuredApiError, VALID_CODES (+2 more)

### Community 37 - "start/route.ts"
Cohesion: 0.38
Nodes (5): dynamic, POST(), shouldCountForWinrate(), ActivePotState, RoomState

### Community 38 - "Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)"
Cohesion: 0.33
Nodes (6): Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate), Phase 2A-Fix — Auto-Inactive AFK (90d), Transfer Host & Daftar Ruangan Publik Aktif, Phase 2A — Gelombang 1: Rebrand Big Two, Layout Meja Adaptif, Avatar & Stiker Reaksi, Phase 2B — Gelombang 2: Voice Chat di Meja (WebRTC Mesh Audio + Supabase Signaling), Phase 2C — Gelombang 3: Akun Opsional (Email OTP + Google OAuth Ber-Flag Env), Custom Avatar & Cloud Winrate, Phase 2D — Rebrand FeltCrew & Redesign Landing Page (Founder Upgrades)

### Community 39 - "RewardedAdModal"
Cohesion: 0.50
Nodes (4): 14. Pembaruan Fase 7A & 7B (Rating Opsi A, Ban/Koin Admin, `PAYMENT_AVAILABLE`/`COUNTRY`, Statistik Sesi, Share Card Tema, Stake Pool & Rewarded Ads), RewardedAdModal(), Backlog Lanjutan, Phase 7B — Pool Koin Meja Publik (All-In Side-Pot) & Rewarded Ads Refill

### Community 40 - "supabase/server.ts"
Cohesion: 0.12
Nodes (15): ALLOWED_FOLDERS, dynamic, MIME_TO_EXT, dynamic, lastChatBySender, POST(), broadcastRoomChat(), ChatBus (+7 more)

### Community 41 - "shareCard.ts"
Cohesion: 0.09
Nodes (30): 1. Permintaan User, 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 2027-01-02 — Phase 9: Grafik Garis Statistik Sesi (Ronde 2+) Berwarna Avatar + Animasi, 2. Rancangan & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1H (+22 more)

### Community 42 - "AvatarId"
Cohesion: 0.27
Nodes (9): AvatarPickerProps, AvatarSvg(), PlayerAvatarProps, SIZE_CLASSES, ProfileModalProps, UseAuthReturn, CloudGameStats, AVATAR_LIST (+1 more)

### Community 43 - "5. Skema `localStorage`"
Cohesion: 0.67
Nodes (3): 5. Skema `localStorage`, Statistik & Preferensi (`poker_online_stats_v1`), Token Sesi Reconnect (`poker_online_session_<ROOM_CODE>`)

### Community 44 - "2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rencana & Usulan Perubahan Kontrak

### Community 47 - "feltcoins.ts"
Cohesion: 0.12
Nodes (24): dynamic, POST(), RewardedAdModalProps, AD_REFILL_COOLDOWN_MS, AD_REFILL_MAX_PER_DAY, AD_REFILL_REWARD_COINS, AdRefillState, advanceDailyQuests() (+16 more)

### Community 48 - "lifecycle.ts"
Cohesion: 0.19
Nodes (18): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2. Implementasi, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost() (+10 more)

### Community 49 - "Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)"
Cohesion: 0.18
Nodes (10): 1. Background Ruangan (`roomBgImageUrl`), 2. Tekstur Meja Desktop (`tableSurfaceDesktopImageUrl`), 3. Tekstur Meja Mobile (`tableSurfaceMobileImageUrl`), 4. Belakang Kartu / Card Back (`cardBackImageUrl`), 5. Thumbnail Preview Toko (`previewImageUrl`), 6. Banner Action / Callout (`actionBannerImageUrl`) *(Opsional)*, 7. Frame / Border Avatar (`avatarFrameImageUrl`) *(Opsional)*, 8. Background Kartu Share IG Story / WA (`shareCardBgImageUrl`) *(Opsional)* (+2 more)

### Community 50 - "localStats.ts"
Cohesion: 0.23
Nodes (22): useAuth(), getOptionalAuthHeader(), RoomPreview, useRoom(), GameType, clearRoomSession(), defaultStore(), emptyGameStats() (+14 more)

### Community 53 - "DominoTable.tsx"
Cohesion: 0.09
Nodes (54): 1. Laporan Bug & Permintaan User, 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 2. Rencana & Usulan Perubahan Kontrak, 3. Hasil Verifikasi, 3. Laporan Penyelesaian Phase 1G (+46 more)

### Community 54 - "social/catalog.ts"
Cohesion: 0.12
Nodes (24): 2027-01-02 — Phase 10: Perbaikan Bubble Emote Desktop/Mobile, Tab `Terbuka`/`Terkunci` & Pin Favorit, EmotePicker(), LiveChatPanelProps, RoomChatEvent, AVATAR_IDS, AVATAR_LINE_COLOR_MAP, AVATAR_SET, AvatarMeta (+16 more)

### Community 55 - "useVoiceChat"
Cohesion: 0.22
Nodes (14): 1. Laporan Bug & Akar Masalah, 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host), 2. Perbaikan & Verifikasi, @supabase/supabase-js, PeerEntry, useVoiceChat(), VoiceSignalPayload, isSupabaseClientConfigured() (+6 more)

### Community 56 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 57 - "2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User (12 Poin), 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`), 2. Konfirmasi User, 3. Laporan Penyelesaian Phase 5

### Community 61 - "Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading"
Cohesion: 0.15
Nodes (13): Phase 10 — Perbaikan Bubble Emote Desktop/Mobile, Tab `Terbuka`/`Terkunci` & Pin Favorit, Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading, Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`), Phase 5B — Spectate Ruang Publik, Live Chat, Stiker Viewer & Config Admin (Branch `development`), Phase 5C — Toggle Rekomendasi Kartu & Batu di Admin Dashboard (Default: Mati), Phase 5D — Meja Bulat Simetris (Jam 3, 5, 7, 9) & Badge Peringkat `1st`–`4th`, Phase 5E — Action Callout Pemenang (`1st`–`3rd`) & Emote Tetap Aktif Setelah Menang, Phase 5F — Penyederhanaan Hasil Ronde (`WINNER 1st` / `2nd` / `3rd` / `Loser`), Badge `1st`–`LOSER`, & Tombol `"Bagikan Hasil"` (+5 more)

### Community 63 - "FeltCrew Design System (`docs/DESIGN_SYSTEM.md`)"
Cohesion: 0.18
Nodes (10): 1. Foundations & Theme Tokens, 2.1 Table Rail Clearance (Visual Edge, Including 3D Skirt), 2.2 Fixed Spatial Zones (Table View), 2.3 Directional Seat Alignment, 2.4 Viewport Fit (No Overflow), 2. Mandatory Anti-Overlap & Spatial Clearance Invariants, 4. UX Writing & Copy Standards (Startup Grade), 5. Playwright Verification Contract (Mandatory for UI Tasks) (+2 more)

### Community 64 - "eslint.config.mjs"
Cohesion: 0.20
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 66 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.29
Nodes (6): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, UX Writing & Copy Standards (Startup Grade)

### Community 67 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, lucide-react@^1.98.0, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom

### Community 68 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 71 - "events/route.ts"
Cohesion: 0.22
Nodes (12): 1. Permintaan & Persetujuan User, 2027-01-01 — Phase 5B: Spectate Ruang Publik, Live Chat, Stiker Berbayar Viewer & Config Admin, 2. Implementasi & Verifikasi, dynamic, GET(), isValidRoomCode(), normalizeRoomCode(), getLocalChatBus() (+4 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `GoogleSignInButton.tsx`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `capsa-banting/types.ts`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `shareCard.ts`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `lifecycle.ts`, `2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C`, `DominoTable.tsx`, `social/catalog.ts`, `useVoiceChat`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)`, `2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game)`, `events/route.ts`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `jsonNoStore()` (e.g. with `15. Pembaruan Fase 8 (Design System, Kamus i18n & Kontrak Error API Terstruktur)` and `Phase 8 — Design System, Startup-Grade UX/Copy, i18n & Structured API Errors, & Perbaikan Layout Meja/Chat`) actually correct?**
  _`jsonNoStore()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `FeltCrew — Master Business & Product Roadmap Tracker` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `DominoTable.tsx` to `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)`, `RewardedAdModal`, `shop/catalog.ts`, `shareCard.ts`, `Master Backlog (`poker-online`)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `app/page.tsx`, `localStats.ts`, `capsa-banting/types.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `GameTable()` (e.g. with `Repository Structure` and `Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)`) actually correct?**
  _`GameTable()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading` connect `Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading` to `RewardedAdModal`, `Master Backlog (`poker-online`)`, `shareCard.ts`, `capsa-banting/types.ts`, `jsonNoStore`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._