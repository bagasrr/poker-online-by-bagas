# Graph Report - poker-online  (2027-01-02)

## Corpus Check
- 133 files · ~116,421 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 1027 nodes · 3010 edges · 57 communities (47 shown, 10 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 133 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `79bb4a91`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- GameTable.tsx
- authFlags.ts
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
- layout.tsx
- store.ts
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- app/page.tsx
- postcss.config.mjs
- 20270101024352_create_feedback.sql
- steps
- getAppMode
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
- errors/catalog.ts
- applyPlay
- bot.ts
- history/route.ts
- supabase/server.ts
- shareCard.ts
- 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu)
- 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)
- feltcoins.ts
- lifecycle.ts
- Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)
- 2027-01-01 — Phase 4: Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading
- 2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)
- SanitizedPlayer
- 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 78 edges
2. `getSupabaseServerClient()` - 65 edges
3. `Traceability Log (`poker-online`)` - 38 edges
4. `GameTable()` - 35 edges
5. `getAuthenticatedUser()` - 30 edges
6. `requireAdmin()` - 28 edges
7. `getOrCreateProfile()` - 27 edges
8. `sanitizeRoomForPlayer()` - 26 edges
9. `HomeContent()` - 26 edges
10. `SanitizedRoomState` - 24 edges

## Surprising Connections (you probably didn't know these)
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `A. Implementasi Produk & Teknis (`Phase 3A`)` --references--> `RoundResultModal()`  [INFERRED]
  docs/ROADMAP.md → src/components/RoundResultModal.tsx
- `9. Pembaruan Fase 2B & 2C (Gelombang 2: Voice Chat & Gelombang 3: Akun Opsional + Cloud Winrate)` --references--> `mutateRoom()`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/rooms/store.ts
- `15. Pembaruan Fase 8 (Design System, Kamus i18n & Kontrak Error API Terstruktur)` --references--> `jsonNoStore()`  [INFERRED]
  docs/contracts/api-and-realtime.md → src/lib/rooms/store.ts
- `Phase 8 — Design System, Startup-Grade UX/Copy, i18n & Structured API Errors, & Perbaikan Layout Meja/Chat` --references--> `jsonNoStore()`  [INFERRED]
  TASK.md → src/lib/rooms/store.ts

## Import Cycles
- None detected.

## Communities (57 total, 10 thin omitted)

### Community 0 - "GameTable.tsx"
Cohesion: 0.07
Nodes (59): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, Repository Structure, UX Writing & Copy Standards (Startup Grade), 1. Foundations & Theme Tokens (+51 more)

### Community 1 - "authFlags.ts"
Cohesion: 0.15
Nodes (16): dynamic, GET(), dynamic, lastEmoteByPlayer, POST(), getUserInventory(), isUserBannedById(), fallbackStickers() (+8 more)

### Community 2 - "capsa-banting/types.ts"
Cohesion: 0.09
Nodes (26): ModeToggleProps, ActivePotState, ENTRY_STAKE_OPTIONS, PotContribution, PotLayer, PotPayoutRow, PotSettlementSummary, createShuffledDeck() (+18 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1J

### Community 5 - "package.json"
Cohesion: 0.05
Nodes (41): compat, __dirname, eslintConfig, __filename, dependencies, lucide-react@^1.98.0, next@^15.5.31, react@^19.3.1 (+33 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.11
Nodes (18): 1. Klarifikasi User (Putaran 2), 1. Laporan Bug & Akar Masalah, 1. Permintaan & Persetujuan User, 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game), 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host), 2027-01-01 — Konfirmasi Domain `feltcrew.com` & Push Branch `development`, 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate) (+10 more)

### Community 8 - "shop/catalog.ts"
Cohesion: 0.05
Nodes (70): 13. Pembaruan Fase 6 (Aset Tema Dinamis Desktop/Mobile, Auto-WebP Upload & Tema Personal-Only), 2027-01-01 — Phase 6: Meja Oval Lebar 3D Tilt, Aset Tema Dinamis (Desktop/Mobile + Auto-WebP), & Tema Personal-Only, 2. Implementasi & Verifikasi, AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminSection, AdminUserRow (+62 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.08
Nodes (24): Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi, Phase 1A — Setup Next.js + Supabase Migration & Kontrak, Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`), Phase 1C — Server Room Store, Realtime & Next.js API Routes, Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby, Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat, Phase 1F — Verifikasi Menyeluruh & Rilis MVP (+16 more)

### Community 10 - "DominoTable.tsx"
Cohesion: 0.11
Nodes (37): 2. Perbaikan & Verifikasi, @supabase/supabase-js, StickerDrawerProps, DominoTable(), DominoTableProps, DominoTileView(), PIP_POSITIONS, PipFace() (+29 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.23
Nodes (10): dynamic, g, getClientKey(), lastSubmitByClient, LocalFeedbackRecord, POST(), CATEGORY_SET, FEEDBACK_CATEGORIES (+2 more)

### Community 14 - "store.ts"
Cohesion: 0.17
Nodes (21): DELETE(), dynamic, dynamic, POST(), PublicRoomSummary, cleanupStaleRooms(), createRoom(), deleteRoom() (+13 more)

### Community 15 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.12
Nodes (16): 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`), 11. Pembaruan Fase 5B (Spectate Ruang Publik, Live Chat & Stiker Viewer), 12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu), 15. Pembaruan Fase 8 (Design System, Kamus i18n & Kontrak Error API Terstruktur), 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast (+8 more)

### Community 16 - "app/page.tsx"
Cohesion: 0.05
Nodes (87): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), 2027-01-02 — Phase 7C: Auto-Sinkron Data Lokal Saat Login & Pemerataan Jarak 4 Kursi Desktop, nextConfig, lucide-react, next, react, AboutPage(), CATEGORIES (+79 more)

### Community 20 - "steps"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID (+13 more)

### Community 21 - "getAppMode"
Cohesion: 0.13
Nodes (21): dynamic, GET(), POST(), BOT_NAMES, dynamic, POST(), dynamic, POST() (+13 more)

### Community 22 - "combos.ts"
Cohesion: 0.15
Nodes (26): `Card`, `Suit`, `Rank`, 2. Implementasi & Verifikasi, PlayingCardProps, SIZE_CLASSES, ComboGroup, compareFiveComboCandidate(), compareStrength(), detectStraight() (+18 more)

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
Cohesion: 0.17
Nodes (17): dealFourHands(), EngineResult, getActivePotTotal(), samePlayerRoster(), sanitizeRoomForPlayer(), sanitizeRoomForSpectator(), startRound(), toSanitizedLastPlay() (+9 more)

### Community 29 - "domino-gaple/engine.ts"
Cohesion: 0.24
Nodes (17): dynamic, POST(), settleTablePot(), appendRoundHistory(), buildRoundHistoryEntry(), applyDominoPass(), applyDominoPlay(), applyDominoTimeout() (+9 more)

### Community 30 - "jsonNoStore"
Cohesion: 0.13
Nodes (39): dynamic, GET(), dynamic, GET(), PATCH(), DELETE(), dynamic, GET() (+31 more)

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
Cohesion: 0.13
Nodes (32): POST(), dynamic, MIME_TO_EXT, POST(), dynamic, GET(), PATCH(), dynamic (+24 more)

### Community 36 - "errors/catalog.ts"
Cohesion: 0.25
Nodes (10): createStructuredError(), ErrorCode, inferErrorCode(), makeTraceId(), resolveUiError(), sanitizeSafeMessage(), StructuredApiError, VALID_CODES (+2 more)

### Community 37 - "applyPlay"
Cohesion: 0.26
Nodes (12): 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, 3. Laporan Penyelesaian Phase 1G, applyPass(), applyPlay(), applyTimeout() (+4 more)

### Community 38 - "bot.ts"
Cohesion: 0.38
Nodes (10): 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), BotMove, chooseBotMove(), groupByRank(), listCandidateCombos(), pickWeakest(), recommendMove(), canBeat() (+2 more)

### Community 39 - "history/route.ts"
Cohesion: 0.67
Nodes (3): dynamic, GET(), getUserMatchHistory()

### Community 40 - "supabase/server.ts"
Cohesion: 0.16
Nodes (18): 2. Implementasi & Verifikasi, dynamic, GET(), isValidRoomCode(), broadcastRoomChat(), ChatBus, ChatListener, EmoteBus (+10 more)

### Community 41 - "shareCard.ts"
Cohesion: 0.25
Nodes (10): RANK_BADGE_LABELS, BUILTIN_PALETTES, drawCoverImage(), loadCorsImage(), RANK_COLORS, renderRoundResultCard(), resolvePalette(), shareOrDownloadResultCard() (+2 more)

### Community 42 - "2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak

### Community 43 - "2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`, 2. Implementasi & Verifikasi

### Community 44 - "2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rencana & Usulan Perubahan Kontrak

### Community 47 - "feltcoins.ts"
Cohesion: 0.10
Nodes (37): 14. Pembaruan Fase 7A & 7B (Rating Opsi A, Ban/Koin Admin, `PAYMENT_AVAILABLE`/`COUNTRY`, Statistik Sesi, Share Card Tema, Stake Pool & Rewarded Ads), vitest, dynamic, dynamic, GET(), RewardedAdModal(), RewardedAdModalProps, applyRoundToStatsRow() (+29 more)

### Community 48 - "lifecycle.ts"
Cohesion: 0.19
Nodes (18): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2. Implementasi, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost() (+10 more)

### Community 49 - "Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)"
Cohesion: 0.18
Nodes (10): 1. Background Ruangan (`roomBgImageUrl`), 2. Tekstur Meja Desktop (`tableSurfaceDesktopImageUrl`), 3. Tekstur Meja Mobile (`tableSurfaceMobileImageUrl`), 4. Belakang Kartu / Card Back (`cardBackImageUrl`), 5. Thumbnail Preview Toko (`previewImageUrl`), 6. Banner Action / Callout (`actionBannerImageUrl`) *(Opsional)*, 7. Frame / Border Avatar (`avatarFrameImageUrl`) *(Opsional)*, 8. Background Kartu Share IG Story / WA (`shareCardBgImageUrl`) *(Opsional)* (+2 more)

### Community 56 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 57 - "2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User (12 Poin), 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`), 2. Konfirmasi User, 3. Laporan Penyelesaian Phase 5

### Community 58 - "SanitizedPlayer"
Cohesion: 0.22
Nodes (9): 1. Permintaan User, 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan), 2. Rancangan & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1H, 3. Laporan Penyelesaian Phase 1I (+1 more)

### Community 59 - "2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C, 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `GameTable.tsx`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `shop/catalog.ts`, `app/page.tsx`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `applyPlay`, `2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu)`, `2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew``, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `lifecycle.ts`, `2027-01-01 — Phase 4: Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading`, `2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)`, `SanitizedPlayer`, `2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `jsonNoStore()` (e.g. with `15. Pembaruan Fase 8 (Design System, Kamus i18n & Kontrak Error API Terstruktur)` and `Phase 8 — Design System, Startup-Grade UX/Copy, i18n & Structured API Errors, & Perbaikan Layout Meja/Chat`) actually correct?**
  _`jsonNoStore()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `GameTable.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06605222734254992 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `DominoTable.tsx` to `GameTable.tsx`, `capsa-banting/types.ts`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `Master Backlog (`poker-online`)`, `2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `feltcoins.ts`, `app/page.tsx`, `SanitizedPlayer`, `capsa-banting/engine.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `GameTable()` (e.g. with `Repository Structure` and `Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)`) actually correct?**
  _`GameTable()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `capsa-banting/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08735632183908046 - nodes in this community are weakly interconnected._
- **Why does `jsonNoStore()` connect `jsonNoStore` to `GameTable.tsx`, `authFlags.ts`, `rooms/route.ts`, `errors/catalog.ts`, `history/route.ts`, `shop/catalog.ts`, `feedback/route.ts`, `store.ts`, `feltcoins.ts`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `getAppMode`, `domino-gaple/engine.ts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._