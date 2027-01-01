# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 118 files · ~99,328 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 913 nodes · 2649 edges · 60 communities (53 shown, 7 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 107 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f751433e`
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
- ProfileModal.tsx
- Master Backlog (`poker-online`)
- domino-gaple/engine.ts
- feedback/route.ts
- next
- store.ts
- FeltCrew — Master Business & Product Roadmap Tracker
- KineticGameTitle.tsx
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
- cms/server.ts
- eslint.config.mjs
- requireAdmin
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- domino-gaple/engine.ts
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- account/server.ts
- dependencies
- scripts
- admin/page.tsx
- social/catalog.ts
- supabase/server.ts
- useVoiceChat.ts
- useRoom.ts
- 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)
- 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)
- combos.ts
- getSupabaseServerClient
- lifecycle.ts
- AvatarId
- 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)
- checkout/route.ts
- [code]/page.tsx
- jsonNoStore
- 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)
- bot.ts
- Global AI Agent Instructions (`poker-online`)
- vitest
- 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`
- 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game)

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 71 edges
2. `getSupabaseServerClient()` - 60 edges
3. `GameTable()` - 35 edges
4. `Traceability Log (`poker-online`)` - 31 edges
5. `getAuthenticatedUser()` - 28 edges
6. `requireAdmin()` - 28 edges
7. `getOrCreateProfile()` - 25 edges
8. `sanitizeRoomForPlayer()` - 25 edges
9. `HomeContent()` - 24 edges
10. `AvatarId` - 22 edges

## Surprising Connections (you probably didn't know these)
- `2027-01-01 — Phase 5D: Meja Bulat Simetris (`jam 3, 5, 7, 9`) & Badge `1st`–`4th`` --references--> `TableRimSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `3. Laporan Penyelesaian Phase 1L` --references--> `OpponentSeat()`  [INFERRED]
  log.md → src/components/GameTable.tsx
- `A. Implementasi Produk & Teknis (`Phase 3A`)` --references--> `RoundResultModal()`  [INFERRED]
  docs/ROADMAP.md → src/components/RoundResultModal.tsx
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts

## Import Cycles
- None detected.

## Communities (60 total, 7 thin omitted)

### Community 0 - "GameTable.tsx"
Cohesion: 0.20
Nodes (28): Repository Structure, EmoteBubble(), finishCalloutMeta(), GameTable(), OpponentCards(), OpponentSeat(), scatterForPlay(), stickerStyleForCombo() (+20 more)

### Community 1 - "capsa-banting/engine.ts"
Cohesion: 0.16
Nodes (21): 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, dynamic, POST(), dealFourHands(), applyPass() (+13 more)

### Community 2 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.13
Nodes (14): 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`), 12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu), 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK) (+6 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "capsa-banting/types.ts"
Cohesion: 0.09
Nodes (31): `Card`, `Suit`, `Rank`, 2. Rencana & Usulan Perubahan Kontrak, ModeToggleProps, PlayingCardProps, SIZE_CLASSES, StraightInfo, createShuffledDeck(), ALL_RANKS (+23 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (20): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+12 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.13
Nodes (14): 1. Permintaan & Persetujuan User, 1. Permintaan User, 1. Permintaan User, 2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two, 2027-01-01 — Konfirmasi Domain `feltcrew.com` & Push Branch `development`, 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`), 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate), 2027-01-01 — Phase 2D: Rebrand ke `FeltCrew` & Redesign Landing Page (5 Founder Upgrades) (+6 more)

### Community 8 - "ProfileModal.tsx"
Cohesion: 0.26
Nodes (17): 2. Implementasi & Verifikasi, 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C, lucide-react, MobileTab, PLAYABLE_GAMES, TIMER_OPTIONS, InlineSpinner(), LoadingModalOverlay() (+9 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.05
Nodes (38): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, RoomStatus, Backlog Lanjutan, Master Backlog (`poker-online`), Phase 0 — Inisialisasi & Spesifikasi (+30 more)

### Community 10 - "domino-gaple/engine.ts"
Cohesion: 0.22
Nodes (20): react, DominoTable(), DominoTableProps, DominoTileView(), PIP_POSITIONS, PipFace(), GameTableProps, ModeToggle() (+12 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.22
Nodes (11): dynamic, g, getClientKey(), lastSubmitByClient, LocalFeedbackRecord, POST(), CATEGORY_SET, FEEDBACK_CATEGORIES (+3 more)

### Community 13 - "next"
Cohesion: 0.18
Nodes (5): nextConfig, next@^15.5.31, next, metadata, viewport

### Community 14 - "store.ts"
Cohesion: 0.06
Nodes (67): 11. Pembaruan Fase 5B (Spectate Ruang Publik, Live Chat & Stiker Viewer), 1. Permintaan & Persetujuan User, 2027-01-01 — Phase 5B: Spectate Ruang Publik, Live Chat, Stiker Berbayar Viewer & Config Admin, 2. Implementasi & Verifikasi, dynamic, GET(), POST(), BOT_NAMES (+59 more)

### Community 15 - "FeltCrew — Master Business & Product Roadmap Tracker"
Cohesion: 0.13
Nodes (14): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+6 more)

### Community 16 - "KineticGameTitle.tsx"
Cohesion: 0.50
Nodes (3): KineticGameTitle(), SLIDES, TitleSlide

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

### Community 28 - "cms/server.ts"
Cohesion: 0.15
Nodes (23): 3. Laporan Penyelesaian Phase 5, DELETE(), dynamic, PATCH(), POST(), sanitizeSlug(), VALID_TYPES, DELETE() (+15 more)

### Community 29 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 30 - "requireAdmin"
Cohesion: 0.22
Nodes (14): dynamic, GET(), GET(), GET(), dynamic, MIME_TO_EXT, POST(), dynamic (+6 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "domino-gaple/engine.ts"
Cohesion: 0.23
Nodes (17): dynamic, POST(), EngineResult, applyDominoPass(), applyDominoPlay(), applyDominoTimeout(), buildFinalDominoRanking(), chooseDominoBotMove() (+9 more)

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 35 - "account/server.ts"
Cohesion: 0.14
Nodes (23): dynamic, dynamic, GET(), applyRoundToStatsRow(), AuthenticatedUser, computeWinRate(), getLeaderboard(), mapProfileRow() (+15 more)

### Community 36 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, lucide-react@^1.98.0, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom

### Community 37 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 38 - "admin/page.tsx"
Cohesion: 0.08
Nodes (41): AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminSection, AdminUserRow, DEFAULT_META, NAV_ITEMS, dynamic (+33 more)

### Community 39 - "social/catalog.ts"
Cohesion: 0.11
Nodes (19): LiveChatPanelProps, RoomChatEvent, AVATAR_LIST, AVATAR_SET, AvatarMeta, DEFAULT_AVATAR_ID, EMOTE_IDS, EMOTE_LIST (+11 more)

### Community 40 - "supabase/server.ts"
Cohesion: 0.16
Nodes (13): dynamic, lastEmoteByPlayer, POST(), broadcastRoomEmote(), ChatBus, ChatListener, EmoteBus, EmoteListener (+5 more)

### Community 41 - "useVoiceChat.ts"
Cohesion: 0.22
Nodes (15): 1. Laporan Bug & Akar Masalah, 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host), 2. Perbaikan & Verifikasi, @supabase/supabase-js, PeerEntry, useVoiceChat(), VoiceSignalPayload, getSupabaseBrowserClient() (+7 more)

### Community 42 - "useRoom.ts"
Cohesion: 0.19
Nodes (24): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), getOptionalAuthHeader(), RoomPreview, useRoom(), MatchHistoryEntry, SiteSettings, GameType, sanitizeAvatarId() (+16 more)

### Community 43 - "2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)"
Cohesion: 0.67
Nodes (3): 1. Permintaan & Keputusan User, 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran), 2. Implementasi

### Community 44 - "2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)"
Cohesion: 0.50
Nodes (4): 1. Permintaan User, 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal), 2. Rancangan & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1I

### Community 45 - "combos.ts"
Cohesion: 0.28
Nodes (17): 2. Implementasi & Verifikasi, ComboGroup, compareFiveComboCandidate(), compareStrength(), detectStraight(), evaluateCombo(), findBestFiveCardCombo(), getRankCounts() (+9 more)

### Community 47 - "getSupabaseServerClient"
Cohesion: 0.18
Nodes (21): POST(), dynamic, GET(), dynamic, MIME_TO_EXT, POST(), dynamic, GET() (+13 more)

### Community 48 - "lifecycle.ts"
Cohesion: 0.19
Nodes (18): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2. Implementasi, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost() (+10 more)

### Community 49 - "AvatarId"
Cohesion: 0.18
Nodes (15): AuthModalProps, LeaderboardModalProps, AvatarPickerProps, AvatarSvg(), PlayerAvatarProps, SIZE_CLASSES, ProfileModalProps, RoundResultModalProps (+7 more)

### Community 50 - "2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User (12 Poin), 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`), 2. Konfirmasi User

### Community 51 - "checkout/route.ts"
Cohesion: 0.31
Nodes (10): dynamic, POST(), dynamic, POST(), resolvePurchasableItem(), createMidtransSnapTransaction(), fulfillPaidItem(), getMidtransConfig() (+2 more)

### Community 52 - "[code]/page.tsx"
Cohesion: 0.20
Nodes (17): AboutPage(), CATEGORIES, OTHER_PROJECTS, SOCIAL_LINKS, HomeContent(), HomePage(), RoomPage(), RoomPageContent() (+9 more)

### Community 53 - "jsonNoStore"
Cohesion: 0.23
Nodes (12): DELETE(), dynamic, dynamic, GET(), PATCH(), dynamic, lastChatBySender, POST() (+4 more)

### Community 54 - "2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja), 2. Rencana & Usulan Perubahan Kontrak

### Community 55 - "bot.ts"
Cohesion: 0.44
Nodes (8): 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), BotMove, chooseBotMove(), groupByRank(), listCandidateCombos(), pickWeakest(), recommendMove(), canBeat()

### Community 56 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.33
Nodes (5): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture

### Community 58 - "2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`"
Cohesion: 0.67
Nodes (3): 1. Permintaan User, 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`, 2. Implementasi & Verifikasi

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `capsa-banting/engine.ts`, `Master Backlog (`poker-online`)`, `store.ts`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `useVoiceChat.ts`, `2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)`, `2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)`, `lifecycle.ts`, `2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`, `2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew``, `2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game)`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `GameTable()` (e.g. with `Repository Structure` and `Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)`) actually correct?**
  _`GameTable()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `domino-gaple/engine.ts` to `GameTable.tsx`, `capsa-banting/engine.ts`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `capsa-banting/types.ts`, `admin/page.tsx`, `Master Backlog (`poker-online`)`, `useRoom.ts`, `2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)`, `AvatarId`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `react` connect `domino-gaple/engine.ts` to `GameTable.tsx`, `dependencies`, `package.json`, `admin/page.tsx`, `social/catalog.ts`, `ProfileModal.tsx`, `useVoiceChat.ts`, `useRoom.ts`, `KineticGameTitle.tsx`, `AvatarId`, `[code]/page.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `capsa-banting/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0855614973262032 - nodes in this community are weakly interconnected._