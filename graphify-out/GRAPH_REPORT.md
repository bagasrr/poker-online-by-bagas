# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 123 files · ~103,258 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 944 nodes · 2716 edges · 63 communities (55 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 111 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `026c4900`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- GameTable.tsx
- capsa-banting/engine.ts
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- capsa-banting/types.ts
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- shop/catalog.ts
- Master Backlog (`poker-online`)
- domino-gaple/engine.ts
- feedback/route.ts
- react
- store.ts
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
- social/catalog.ts
- eslint.config.mjs
- jsonNoStore
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- capsa-banting/engine.ts
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- getSupabaseServerClient
- dependencies
- scripts
- admin/page.tsx
- domino-gaple/engine.ts
- supabase/server.ts
- useVoiceChat.ts
- app/page.tsx
- [code]/page.tsx
- AvatarId
- combos.ts
- account/server.ts
- lifecycle.ts
- Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)
- AdminCrudDrawers.tsx
- checkout/route.ts
- RoundResultModal.tsx
- GoogleSignInButton.tsx
- upload/route.ts
- layout.tsx
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)
- 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)
- 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C
- 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 71 edges
2. `getSupabaseServerClient()` - 60 edges
3. `GameTable()` - 35 edges
4. `Traceability Log (`poker-online`)` - 33 edges
5. `requireAdmin()` - 28 edges
6. `getAuthenticatedUser()` - 28 edges
7. `HomeContent()` - 25 edges
8. `sanitizeRoomForPlayer()` - 25 edges
9. `getOrCreateProfile()` - 25 edges
10. `AvatarId` - 22 edges

## Surprising Connections (you probably didn't know these)
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `Phase 3B — Poin 2: Etalase Monetisasi (Toko Kosmetik, Tema Meja, Club Pass *Host-Halo* & Midtrans QRIS)` --references--> `ShopModal()`  [INFERRED]
  TASK.md → src/components/ShopModal.tsx
- `10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`)` --references--> `invalidateCmsCache()`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/cms/server.ts
- `12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu)` --references--> `invalidateCmsCache()`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/cms/server.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts

## Import Cycles
- None detected.

## Communities (63 total, 8 thin omitted)

### Community 0 - "GameTable.tsx"
Cohesion: 0.10
Nodes (41): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, Repository Structure, 2027-01-01 — Phase 5D: Meja Bulat Simetris (`jam 3, 5, 7, 9`) & Badge `1st`–`4th`, 2027-01-01 — Phase 5F: Penyederhanaan Hasil Ronde, Badge `1st`–`LOSER`, & Tombol `"Bagikan Hasil"` (+33 more)

### Community 1 - "capsa-banting/engine.ts"
Cohesion: 0.22
Nodes (12): 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), BotMove, chooseBotMove(), groupByRank(), listCandidateCombos(), pickWeakest(), recommendMove(), canBeat() (+4 more)

### Community 2 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.14
Nodes (13): 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`), 12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu), 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 4. Event Realtime Broadcast, 5. Skema `localStorage`, 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK) (+5 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "capsa-banting/types.ts"
Cohesion: 0.11
Nodes (25): 3. Tipe Data Utama, `Card`, `Suit`, `Rank`, `SanitizedRoomState`, 2. Rancangan & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, ModeToggleProps, AppMode (+17 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+13 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.13
Nodes (14): 1. Klarifikasi User (Putaran 2), 1. Permintaan & Persetujuan User, 1. Permintaan User, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two, 2027-01-01 — Konfirmasi Domain `feltcrew.com` & Push Branch `development`, 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate) (+6 more)

### Community 8 - "shop/catalog.ts"
Cohesion: 0.15
Nodes (17): ShopModalProps, DEFAULT_SITE_SETTINGS, PublicCmsConfig, BuiltInThemeId, canEquipTheme(), DEFAULT_BOMB_FX_ID, DEFAULT_THEME_ID, FREE_THEMES (+9 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.07
Nodes (29): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, RoomStatus, Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak (+21 more)

### Community 10 - "domino-gaple/engine.ts"
Cohesion: 0.21
Nodes (21): DominoTable(), DominoTableProps, DominoTileView(), PIP_POSITIONS, PipFace(), GameTableProps, ModeToggle(), UseRoomReturn (+13 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.23
Nodes (10): dynamic, g, getClientKey(), lastSubmitByClient, LocalFeedbackRecord, POST(), CATEGORY_SET, FEEDBACK_CATEGORIES (+2 more)

### Community 13 - "react"
Cohesion: 0.12
Nodes (12): nextConfig, next, react, AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, KineticGameTitle() (+4 more)

### Community 14 - "store.ts"
Cohesion: 0.07
Nodes (66): 11. Pembaruan Fase 5B (Spectate Ruang Publik, Live Chat & Stiker Viewer), 1. Permintaan & Persetujuan User, 2027-01-01 — Phase 5B: Spectate Ruang Publik, Live Chat, Stiker Berbayar Viewer & Config Admin, 2. Implementasi & Verifikasi, dynamic, GET(), POST(), BOT_NAMES (+58 more)

### Community 15 - "FeltCrew — Master Business & Product Roadmap Tracker"
Cohesion: 0.12
Nodes (16): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+8 more)

### Community 16 - "useRoom.ts"
Cohesion: 0.23
Nodes (21): getOptionalAuthHeader(), RoomPreview, useRoom(), SiteSettings, GameType, clearRoomSession(), defaultStore(), emptyGameStats() (+13 more)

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

### Community 28 - "social/catalog.ts"
Cohesion: 0.13
Nodes (17): StickerDrawerProps, LiveChatPanelProps, CmsSticker, RoomChatEvent, AVATAR_IDS, AVATAR_LIST, AVATAR_SET, AvatarMeta (+9 more)

### Community 29 - "eslint.config.mjs"
Cohesion: 0.20
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 30 - "jsonNoStore"
Cohesion: 0.12
Nodes (38): 3. Laporan Penyelesaian Phase 5, dynamic, GET(), DELETE(), dynamic, dynamic, GET(), PATCH() (+30 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "capsa-banting/engine.ts"
Cohesion: 0.14
Nodes (25): 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, dynamic, POST(), createShuffledDeck(), dealFourHands() (+17 more)

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 35 - "getSupabaseServerClient"
Cohesion: 0.20
Nodes (19): dynamic, GET(), dynamic, MIME_TO_EXT, POST(), dynamic, GET(), PATCH() (+11 more)

### Community 36 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, lucide-react@^1.98.0, next@^15.5.31, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom

### Community 37 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 38 - "admin/page.tsx"
Cohesion: 0.21
Nodes (13): 13. Pembaruan Fase 6 (Aset Tema Dinamis Desktop/Mobile, Auto-WebP Upload & Tema Personal-Only), AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminSection, AdminUserRow, DEFAULT_META, NAV_ITEMS (+5 more)

### Community 39 - "domino-gaple/engine.ts"
Cohesion: 0.28
Nodes (13): vitest, DominoChainTile, applyDominoPass(), applyDominoPlay(), applyDominoTimeout(), buildFinalDominoRanking(), chooseDominoBotMove(), createDominoSet() (+5 more)

### Community 40 - "supabase/server.ts"
Cohesion: 0.11
Nodes (24): dynamic, lastChatBySender, POST(), dynamic, lastEmoteByPlayer, POST(), getUserInventory(), CacheEntry (+16 more)

### Community 41 - "useVoiceChat.ts"
Cohesion: 0.22
Nodes (14): 1. Laporan Bug & Akar Masalah, 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host), 2. Perbaikan & Verifikasi, @supabase/supabase-js, PeerEntry, useVoiceChat(), VoiceSignalPayload, isSupabaseClientConfigured() (+6 more)

### Community 42 - "app/page.tsx"
Cohesion: 0.20
Nodes (20): 2. Implementasi & Verifikasi, lucide-react, HomePage(), MobileTab, PLAYABLE_GAMES, TIMER_OPTIONS, InlineSpinner(), LoadingModalOverlay() (+12 more)

### Community 43 - "[code]/page.tsx"
Cohesion: 0.34
Nodes (12): HomeContent(), RoomPage(), RoomPageContent(), AuthModal(), LiveChatPanel(), useAuth(), clearPendingRoomAction(), peekPendingRoomAction() (+4 more)

### Community 44 - "AvatarId"
Cohesion: 0.26
Nodes (11): AuthModalProps, LeaderboardModalProps, AvatarPickerProps, PlayerAvatarProps, ProfileModalProps, UseAuthReturn, CloudGameStats, LeaderboardEntry (+3 more)

### Community 45 - "combos.ts"
Cohesion: 0.19
Nodes (23): 2. Implementasi & Verifikasi, PlayingCard(), PlayingCardProps, SIZE_CLASSES, ComboGroup, compareFiveComboCandidate(), compareStrength(), detectStraight() (+15 more)

### Community 47 - "account/server.ts"
Cohesion: 0.11
Nodes (29): dynamic, POST(), dynamic, GET(), applyRoundToStatsRow(), AuthenticatedUser, computeWinRate(), deriveDisplayName() (+21 more)

### Community 48 - "lifecycle.ts"
Cohesion: 0.19
Nodes (18): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2. Implementasi, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost() (+10 more)

### Community 49 - "Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)"
Cohesion: 0.20
Nodes (9): 1. Background Ruangan (`roomBgImageUrl`), 2. Tekstur Meja Desktop (`tableSurfaceDesktopImageUrl`), 3. Tekstur Meja Mobile (`tableSurfaceMobileImageUrl`), 4. Belakang Kartu / Card Back (`cardBackImageUrl`), 5. Thumbnail Preview Toko (`previewImageUrl`), 6. Banner Action / Callout (`actionBannerImageUrl`) *(Opsional)*, 7. Frame / Border Avatar (`avatarFrameImageUrl`) *(Opsional)*, Palet Warna Fallback Rekomendasi (`Classic Casino Hijau`) (+1 more)

### Community 50 - "AdminCrudDrawers.tsx"
Cohesion: 0.22
Nodes (9): GRADIENT_PRESETS, SHOP_TYPE_LABELS, ShopItemDrawerProps, TONE_PRESETS, PaginationMeta, CmsShopItemRecord, ShopItemType, THEME_ASSET_SLOTS (+1 more)

### Community 51 - "checkout/route.ts"
Cohesion: 0.31
Nodes (10): dynamic, POST(), dynamic, POST(), resolvePurchasableItem(), createMidtransSnapTransaction(), fulfillPaidItem(), getMidtransConfig() (+2 more)

### Community 52 - "RoundResultModal.tsx"
Cohesion: 0.27
Nodes (8): RoundResultModal(), RoundResultModalProps, RANK_BADGE_LABELS, RANK_COLORS, renderRoundResultCard(), ShareCardPayload, shareOrDownloadResultCard(), ShareResultRow

### Community 53 - "GoogleSignInButton.tsx"
Cohesion: 0.32
Nodes (7): generateNoncePair(), GoogleAccountsId, GoogleCredentialResponse, GoogleSignInButton(), GoogleSignInButtonProps, loadGsiScript(), Window

### Community 54 - "upload/route.ts"
Cohesion: 0.40
Nodes (4): ALLOWED_FOLDERS, dynamic, MIME_TO_EXT, POST()

### Community 56 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 57 - "2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User (12 Poin), 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`), 2. Konfirmasi User

### Community 58 - "2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 3. Laporan Penyelesaian Phase 1I

### Community 59 - "2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C, 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C

### Community 60 - "2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`, 2. Implementasi & Verifikasi

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `GameTable.tsx`, `Master Backlog (`poker-online`)`, `store.ts`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`, `capsa-banting/engine.ts`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `useVoiceChat.ts`, `lifecycle.ts`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)`, `2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)`, `2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C`, `2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew``, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `GameTable()` (e.g. with `Repository Structure` and `Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)`) actually correct?**
  _`GameTable()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `GameTable.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10465116279069768 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `capsa-banting/types.ts` to `GameTable.tsx`, `capsa-banting/engine.ts`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `Master Backlog (`poker-online`)`, `domino-gaple/engine.ts`, `useRoom.ts`, `RoundResultModal.tsx`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireAdmin()` (e.g. with `2. Implementasi & Verifikasi` and `Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading`) actually correct?**
  _`requireAdmin()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `GameTable.tsx`, `dependencies`, `package.json`, `admin/page.tsx`, `capsa-banting/types.ts`, `shop/catalog.ts`, `useVoiceChat.ts`, `app/page.tsx`, `[code]/page.tsx`, `AvatarId`, `domino-gaple/engine.ts`, `useRoom.ts`, `AdminCrudDrawers.tsx`, `RoundResultModal.tsx`, `GoogleSignInButton.tsx`, `social/catalog.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._