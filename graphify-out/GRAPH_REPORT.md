# Graph Report - poker-online  (2027-01-02)

## Corpus Check
- 134 files · ~118,074 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 1038 nodes · 3046 edges · 73 communities (61 shown, 12 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 136 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b9f162ef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- GameTable.tsx
- shop/route.ts
- capsa-banting/types.ts
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- shop/catalog.ts
- Master Backlog (`poker-online`)
- DominoTable.tsx
- feedback/route.ts
- about/page.tsx
- start/route.ts
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- app/page.tsx
- postcss.config.mjs
- 20270101024352_create_feedback.sql
- steps
- store.ts
- combos.ts
- 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)
- 20270101042153_phase3_economy_history_shop_orders.sql
- 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel
- 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP
- 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1
- capsa-banting/engine.ts
- domino-gaple/engine.ts
- jsonNoStore
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- FeltCrew — Master Business & Product Roadmap Tracker
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- rooms/route.ts
- LiveChatPanel.tsx
- ProfileModal.tsx
- bot.ts
- history/route.ts
- supabase/server.ts
- shareCard.ts
- AvatarId
- GoogleSignInButton.tsx
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)
- feltcoins.ts
- lifecycle.ts
- Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)
- localStats.ts
- 2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two
- checkout/route.ts
- useRoom.ts
- social/catalog.ts
- useVoiceChat
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)
- 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)
- 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C
- sfx.ts
- cms/types.ts
- FeltCrew Design System (`docs/DESIGN_SYSTEM.md`)
- eslint.config.mjs
- useVoiceChat.ts
- Global AI Agent Instructions (`poker-online`)
- dependencies
- scripts
- 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)
- 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game)
- 2027-01-01 — Phase 5B: Spectate Ruang Publik, Live Chat, Stiker Berbayar Viewer & Config Admin
- 2027-01-02 — Persetujuan & Rencana Eksekusi Phase 7A + Phase 7B

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 78 edges
2. `getSupabaseServerClient()` - 65 edges
3. `Traceability Log (`poker-online`)` - 39 edges
4. `GameTable()` - 35 edges
5. `getAuthenticatedUser()` - 30 edges
6. `requireAdmin()` - 28 edges
7. `getOrCreateProfile()` - 27 edges
8. `HomeContent()` - 26 edges
9. `sanitizeRoomForPlayer()` - 26 edges
10. `AvatarId` - 24 edges

## Surprising Connections (you probably didn't know these)
- `A. Implementasi Produk & Teknis (`Phase 3A`)` --references--> `RoundResultModal()`  [INFERRED]
  docs/ROADMAP.md → src/components/RoundResultModal.tsx
- `2027-01-02 — Persetujuan Phase 8 (Design System, Startup UX Copy, i18n & Structured API Errors, & Layout Fixes)` --references--> `RoundResultModal()`  [INFERRED]
  log.md → src/components/RoundResultModal.tsx
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts

## Import Cycles
- None detected.

## Communities (73 total, 12 thin omitted)

### Community 0 - "GameTable.tsx"
Cohesion: 0.26
Nodes (19): Repository Structure, 3. Component Standards, 2027-01-01 — Phase 5F: Penyederhanaan Hasil Ronde, Badge `1st`–`LOSER`, & Tombol `"Bagikan Hasil"`, EmoteBubble(), finishCalloutMeta(), GameTable(), OpponentCards(), OpponentSeat() (+11 more)

### Community 1 - "shop/route.ts"
Cohesion: 0.22
Nodes (14): dynamic, GET(), dynamic, GET(), POST(), getCmsShopItems(), getAuthFeatureFlags(), getDeploymentCountry() (+6 more)

### Community 2 - "capsa-banting/types.ts"
Cohesion: 0.10
Nodes (25): `Card`, `Suit`, `Rank`, PlayingCardProps, SIZE_CLASSES, StraightInfo, createShuffledDeck(), ALL_RANKS, ALL_SUITS, Card (+17 more)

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
Cohesion: 0.12
Nodes (15): 1. Permintaan & Persetujuan User, 2027-01-01 — Konfirmasi Domain `feltcrew.com` & Push Branch `development`, 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate), 2027-01-01 — Phase 2D: Rebrand ke `FeltCrew` & Redesign Landing Page (5 Founder Upgrades), 2027-01-01 — Phase 4: Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading, 2027-01-01 — Phase 5C (Toggle Rekomendasi Kartu & Batu, Default: Mati) & Rilis Tag `v1.0.0`, 2027-01-01 — Phase 5D: Meja Bulat Simetris (`jam 3, 5, 7, 9`) & Badge `1st`–`4th` (+7 more)

### Community 8 - "shop/catalog.ts"
Cohesion: 0.09
Nodes (33): 13. Pembaruan Fase 6 (Aset Tema Dinamis Desktop/Mobile, Auto-WebP Upload & Tema Personal-Only), AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminSection, AdminUserRow, DEFAULT_META, NAV_ITEMS (+25 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.07
Nodes (27): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, RoomStatus, Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak (+19 more)

### Community 10 - "DominoTable.tsx"
Cohesion: 0.25
Nodes (14): DominoTable(), DominoTileView(), PIP_POSITIONS, PipFace(), ModeToggle(), ModeToggleProps, AppMode, getLegalDominoSides() (+6 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.23
Nodes (10): dynamic, g, getClientKey(), lastSubmitByClient, LocalFeedbackRecord, POST(), CATEGORY_SET, FEEDBACK_CATEGORIES (+2 more)

### Community 13 - "about/page.tsx"
Cohesion: 0.12
Nodes (10): nextConfig, next, AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, metadata, viewport (+2 more)

### Community 14 - "start/route.ts"
Cohesion: 0.27
Nodes (8): dynamic, POST(), isUserBannedById(), ActivePotState, ENTRY_STAKE_OPTIONS, PotContribution, PotLayer, PotPayoutRow

### Community 15 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.06
Nodes (32): 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`), 11. Pembaruan Fase 5B (Spectate Ruang Publik, Live Chat & Stiker Viewer), 12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu), 14. Pembaruan Fase 7A & 7B (Rating Opsi A, Ban/Koin Admin, `PAYMENT_AVAILABLE`/`COUNTRY`, Statistik Sesi, Share Card Tema, Stake Pool & Rewarded Ads), 15. Pembaruan Fase 8 (Design System, Kamus i18n & Kontrak Error API Terstruktur), 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama (+24 more)

### Community 16 - "app/page.tsx"
Cohesion: 0.17
Nodes (23): react, HomeContent(), HomePage(), MobileTab, PLAYABLE_GAMES, TIMER_OPTIONS, RoomPage(), RoomPageContent() (+15 more)

### Community 20 - "steps"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID (+13 more)

### Community 21 - "store.ts"
Cohesion: 0.06
Nodes (60): 2. Implementasi & Verifikasi, DELETE(), dynamic, dynamic, GET(), POST(), BOT_NAMES, dynamic (+52 more)

### Community 22 - "combos.ts"
Cohesion: 0.30
Nodes (16): 2. Implementasi & Verifikasi, ComboGroup, compareFiveComboCandidate(), compareStrength(), detectStraight(), evaluateCombo(), findBestFiveCardCombo(), getRankCounts() (+8 more)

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

### Community 28 - "capsa-banting/engine.ts"
Cohesion: 0.16
Nodes (20): dynamic, GET(), dealFourHands(), applyPass(), applyTimeout(), EngineResult, getActivePotTotal(), nextTurnExpiresAt() (+12 more)

### Community 29 - "domino-gaple/engine.ts"
Cohesion: 0.16
Nodes (26): 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, vitest, dynamic, POST(), settleTablePot() (+18 more)

### Community 30 - "jsonNoStore"
Cohesion: 0.12
Nodes (40): 3. Laporan Penyelesaian Phase 5, dynamic, GET(), dynamic, GET(), PATCH(), DELETE(), dynamic (+32 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "FeltCrew — Master Business & Product Roadmap Tracker"
Cohesion: 0.13
Nodes (14): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+6 more)

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 35 - "rooms/route.ts"
Cohesion: 0.20
Nodes (23): dynamic, POST(), dynamic, MIME_TO_EXT, POST(), dynamic, GET(), PATCH() (+15 more)

### Community 36 - "LiveChatPanel.tsx"
Cohesion: 0.31
Nodes (6): LiveChatPanelProps, CmsSticker, RoomChatEvent, ErrorMessageKey, MESSAGES, EMOTE_LIST

### Community 37 - "ProfileModal.tsx"
Cohesion: 0.18
Nodes (21): 2. Implementasi & Verifikasi, 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C, lucide-react, InlineSpinner(), LoadingModalOverlay(), RewardBurstModal(), LeaderboardModal(), ProfileModal() (+13 more)

### Community 38 - "bot.ts"
Cohesion: 0.33
Nodes (10): 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), BotMove, groupByRank(), listCandidateCombos(), pickWeakest(), recommendMove(), canBeat(), EvaluatedCombo (+2 more)

### Community 39 - "history/route.ts"
Cohesion: 0.67
Nodes (3): dynamic, GET(), getUserMatchHistory()

### Community 40 - "supabase/server.ts"
Cohesion: 0.10
Nodes (19): ALLOWED_FOLDERS, dynamic, MIME_TO_EXT, dynamic, lastChatBySender, dynamic, lastEmoteByPlayer, broadcastRoomChat() (+11 more)

### Community 41 - "shareCard.ts"
Cohesion: 0.14
Nodes (20): 2027-01-02 — Phase 9: Grafik Garis Statistik Sesi (Ronde 2+) Berwarna Avatar + Animasi, buildSmoothPath(), RANK_ROWS, SessionRankChart(), SessionRankChartProps, yForRank(), PotSettlementSummary, RoomRoundHistoryEntry (+12 more)

### Community 42 - "AvatarId"
Cohesion: 0.17
Nodes (16): AuthModalProps, LeaderboardModalProps, AvatarPickerProps, AvatarSvg(), PlayerAvatarProps, SIZE_CLASSES, ProfileModalProps, UseAuthReturn (+8 more)

### Community 43 - "GoogleSignInButton.tsx"
Cohesion: 0.22
Nodes (10): 1. Permintaan User, 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`, 2. Implementasi & Verifikasi, generateNoncePair(), GoogleAccountsId, GoogleCredentialResponse, GoogleSignInButton(), GoogleSignInButtonProps (+2 more)

### Community 44 - "2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rencana & Usulan Perubahan Kontrak

### Community 47 - "feltcoins.ts"
Cohesion: 0.12
Nodes (30): dynamic, GET(), RewardedAdModalProps, applyRoundToStatsRow(), AuthenticatedUser, computeWinRate(), deriveDisplayName(), emptyCloudStats() (+22 more)

### Community 48 - "lifecycle.ts"
Cohesion: 0.19
Nodes (18): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2. Implementasi, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost() (+10 more)

### Community 49 - "Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)"
Cohesion: 0.18
Nodes (10): 1. Background Ruangan (`roomBgImageUrl`), 2. Tekstur Meja Desktop (`tableSurfaceDesktopImageUrl`), 3. Tekstur Meja Mobile (`tableSurfaceMobileImageUrl`), 4. Belakang Kartu / Card Back (`cardBackImageUrl`), 5. Thumbnail Preview Toko (`previewImageUrl`), 6. Banner Action / Callout (`actionBannerImageUrl`) *(Opsional)*, 7. Frame / Border Avatar (`avatarFrameImageUrl`) *(Opsional)*, 8. Background Kartu Share IG Story / WA (`shareCardBgImageUrl`) *(Opsional)* (+2 more)

### Community 50 - "localStats.ts"
Cohesion: 0.32
Nodes (15): useRoom(), clearRoomSession(), defaultStore(), emptyGameStats(), getGameStats(), loadLocalStats(), loadRoomSession(), recordRoundResult() (+7 more)

### Community 52 - "checkout/route.ts"
Cohesion: 0.31
Nodes (10): dynamic, POST(), dynamic, POST(), resolvePurchasableItem(), createMidtransSnapTransaction(), fulfillPaidItem(), getMidtransConfig() (+2 more)

### Community 53 - "useRoom.ts"
Cohesion: 0.31
Nodes (13): DominoTableProps, GameTableProps, RoundResultModalProps, UseRoomReturn, UseVoiceChatReturn, DominoTile, IntroPhase, MAX_PLAYERS (+5 more)

### Community 54 - "social/catalog.ts"
Cohesion: 0.16
Nodes (12): AVATAR_LINE_COLOR_MAP, AVATAR_SET, AvatarMeta, DEFAULT_AVATAR_ID, EMOTE_IDS, EMOTE_MAP, EmoteId, EmoteMeta (+4 more)

### Community 55 - "useVoiceChat"
Cohesion: 0.30
Nodes (10): 1. Laporan Bug & Akar Masalah, 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host), 2. Perbaikan & Verifikasi, useVoiceChat(), computeMeshActions(), DEFAULT_STUN_SERVERS, isInitiator(), MeshActions (+2 more)

### Community 56 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 57 - "2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User (12 Poin), 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`), 2. Konfirmasi User

### Community 58 - "2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1H

### Community 60 - "sfx.ts"
Cohesion: 0.48
Nodes (11): getAudioContext(), isSoundMuted(), playCardSlapSfx(), playComboSfx(), playEmoteSfx(), playFinishRankSfx(), playLowCardAlertSfx(), playTone() (+3 more)

### Community 61 - "cms/types.ts"
Cohesion: 0.22
Nodes (10): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), ShopModalProps, RoomPreview, MatchHistoryEntry, DEFAULT_SITE_SETTINGS, PublicCmsConfig, SiteSettings, GameType (+2 more)

### Community 63 - "FeltCrew Design System (`docs/DESIGN_SYSTEM.md`)"
Cohesion: 0.18
Nodes (10): 1. Foundations & Theme Tokens, 2.1 Table Rail Clearance (Visual Edge, Including 3D Skirt), 2.2 Fixed Spatial Zones (Table View), 2.3 Directional Seat Alignment, 2.4 Viewport Fit (No Overflow), 2. Mandatory Anti-Overlap & Spatial Clearance Invariants, 4. UX Writing & Copy Standards (Startup Grade), 5. Playwright Verification Contract (Mandatory for UI Tasks) (+2 more)

### Community 64 - "eslint.config.mjs"
Cohesion: 0.20
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 65 - "useVoiceChat.ts"
Cohesion: 0.39
Nodes (6): @supabase/supabase-js, getOptionalAuthHeader(), PeerEntry, VoiceSignalPayload, getSupabaseBrowserClient(), isSupabaseClientConfigured()

### Community 66 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.29
Nodes (6): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, UX Writing & Copy Standards (Startup Grade)

### Community 67 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, lucide-react@^1.98.0, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom

### Community 68 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 69 - "2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1I

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `GameTable.tsx`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `Master Backlog (`poker-online`)`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `domino-gaple/engine.ts`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `shareCard.ts`, `GoogleSignInButton.tsx`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `lifecycle.ts`, `2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two`, `useVoiceChat`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)`, `2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)`, `2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C`, `2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)`, `2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game)`, `2027-01-01 — Phase 5B: Spectate Ruang Publik, Live Chat, Stiker Berbayar Viewer & Config Admin`, `2027-01-02 — Persetujuan & Rencana Eksekusi Phase 7A + Phase 7B`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `jsonNoStore()` (e.g. with `15. Pembaruan Fase 8 (Design System, Kamus i18n & Kontrak Error API Terstruktur)` and `Phase 8 — Design System, Startup-Grade UX/Copy, i18n & Structured API Errors, & Perbaikan Layout Meja/Chat`) actually correct?**
  _`jsonNoStore()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `capsa-banting/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._
- **Why does `Master Backlog (`poker-online`)` connect `Master Backlog (`poker-online`)` to `ProfileModal.tsx`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `GameTable()` (e.g. with `Repository Structure` and `Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)`) actually correct?**
  _`GameTable()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `react` connect `app/page.tsx` to `GameTable.tsx`, `useVoiceChat.ts`, `dependencies`, `LiveChatPanel.tsx`, `package.json`, `ProfileModal.tsx`, `shop/catalog.ts`, `shareCard.ts`, `AvatarId`, `DominoTable.tsx`, `GoogleSignInButton.tsx`, `about/page.tsx`, `feltcoins.ts`, `useRoom.ts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._