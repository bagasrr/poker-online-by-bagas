# Graph Report - poker-online  (2027-01-01)

## Corpus Check
- 118 files · ~99,735 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .css 1)

## Summary
- 916 nodes · 2655 edges · 48 communities (43 shown, 5 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 110 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `89597a85`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sfx.ts
- capsa-banting/engine.ts
- Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)
- Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)
- capsa-banting/types.ts
- package.json
- compilerOptions
- Traceability Log (`poker-online`)
- GameTable
- Master Backlog (`poker-online`)
- domino-gaple/engine.ts
- feedback/route.ts
- next
- store.ts
- FeltCrew — Master Business & Product Roadmap Tracker
- 3. Laporan Penyelesaian Phase 1G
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
- jsonNoStore
- 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci
- domino-gaple/engine.ts
- 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)
- 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)
- shop/catalog.ts
- dependencies
- scripts
- admin/page.tsx
- supabase/server.ts
- useVoiceChat.ts
- app/page.tsx
- combos.ts
- getSupabaseServerClient
- lifecycle.ts
- checkout/route.ts
- Global AI Agent Instructions (`poker-online`)

## God Nodes (most connected - your core abstractions)
1. `jsonNoStore()` - 71 edges
2. `getSupabaseServerClient()` - 60 edges
3. `GameTable()` - 35 edges
4. `Traceability Log (`poker-online`)` - 34 edges
5. `requireAdmin()` - 28 edges
6. `getAuthenticatedUser()` - 28 edges
7. `sanitizeRoomForPlayer()` - 25 edges
8. `getOrCreateProfile()` - 25 edges
9. `HomeContent()` - 24 edges
10. `AvatarId` - 22 edges

## Surprising Connections (you probably didn't know these)
- `Phase 1K — Bugfix Pass-Lock Putaran & Bot AI Kombinasi` --references--> `applyPlay()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)` --references--> `sanitizeRoomForPlayer()`  [INFERRED]
  TASK.md → src/lib/games/capsa-banting/engine.ts
- `Catatan Update Harian` --references--> `sanitizeRoomForSpectator()`  [INFERRED]
  docs/ROADMAP.md → src/lib/games/capsa-banting/engine.ts
- `Phase 1C — Server Room Store, Realtime & Next.js API Routes` --references--> `broadcastRoomUpdate()`  [INFERRED]
  TASK.md → src/lib/supabase/server.ts
- `Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby` --references--> `useRoom()`  [INFERRED]
  TASK.md → src/hooks/useRoom.ts

## Import Cycles
- None detected.

## Communities (48 total, 5 thin omitted)

### Community 0 - "sfx.ts"
Cohesion: 0.48
Nodes (11): getAudioContext(), isSoundMuted(), playCardSlapSfx(), playComboSfx(), playEmoteSfx(), playFinishRankSfx(), playLowCardAlertSfx(), playTone() (+3 more)

### Community 1 - "capsa-banting/engine.ts"
Cohesion: 0.17
Nodes (19): 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7), BotMove, chooseBotMove(), groupByRank(), listCandidateCombos(), pickWeakest(), recommendMove(), canBeat() (+11 more)

### Community 2 - "Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)"
Cohesion: 0.13
Nodes (14): 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`), 12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu), 1. Keamanan & Privasi Anti-Cheat, 2. Daftar Endpoint REST (Next.js Route Handlers), 3. Tipe Data Utama, 4. Event Realtime Broadcast, 5. Skema `localStorage`, 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK) (+6 more)

### Community 3 - "Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)"
Cohesion: 0.07
Nodes (29): 10. Kriteria Keberhasilan MVP (Acceptance Criteria), 1.1 Masalah, 1.2 Tujuan Produk, 1. Latar Belakang & Tujuan Produk, 2. Target Pengguna, 3.1 Fase 1 — MVP (Capsa Banting / Big Two), 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game, 3. Ruang Lingkup & Pembagian Fase (+21 more)

### Community 4 - "capsa-banting/types.ts"
Cohesion: 0.11
Nodes (23): 2. Rancangan & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, 2. Rencana & Usulan Perubahan Kontrak, createShuffledDeck(), ALL_RANKS, ALL_SUITS, compareCards(), DominoChainTile (+15 more)

### Community 5 - "package.json"
Cohesion: 0.13
Nodes (21): devDependencies, eslint@^9, eslint-config-next@^15.5.31, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22, @types/react@^19, @types/react-dom@^19 (+13 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 7 - "Traceability Log (`poker-online`)"
Cohesion: 0.07
Nodes (28): 1. Klarifikasi User (Putaran 2), 1. Permintaan & Keputusan User, 1. Permintaan & Persetujuan User, 1. Permintaan User (12 Poin), 1. Permintaan User, 1. Permintaan User, 1. Permintaan User, 1. Permintaan User (+20 more)

### Community 8 - "GameTable"
Cohesion: 0.24
Nodes (13): 2027-01-01 — Phase 5E: Action Callout Pemenang (`1st`–`3rd`) & Emote Tetap Aktif Setelah Menang, 2027-01-01 — Phase 5F: Penyederhanaan Hasil Ronde, Badge `1st`–`LOSER`, & Tombol `"Bagikan Hasil"`, EmoteBubble(), finishCalloutMeta(), GameTable(), OpponentCards(), OpponentSeat(), scatterForPlay() (+5 more)

### Community 9 - "Master Backlog (`poker-online`)"
Cohesion: 0.05
Nodes (43): recordServerRoundStats(), shouldCountForWinrate(), advanceDailyQuests(), claimDailyQuest(), computeRoundReward(), DAILY_QUEST_DEFS, DAILY_STREAK_REWARDS, DailyQuestDef (+35 more)

### Community 10 - "domino-gaple/engine.ts"
Cohesion: 0.18
Nodes (25): DominoTable(), DominoTableProps, DominoTileView(), PIP_POSITIONS, PipFace(), GameTableProps, TIMER_OPTIONS, ModeToggle() (+17 more)

### Community 11 - "feedback/route.ts"
Cohesion: 0.21
Nodes (11): dynamic, g, getClientKey(), lastSubmitByClient, LocalFeedbackRecord, POST(), CATEGORY_SET, FEEDBACK_CATEGORIES (+3 more)

### Community 13 - "next"
Cohesion: 0.18
Nodes (5): nextConfig, next@^15.5.31, next, metadata, viewport

### Community 14 - "store.ts"
Cohesion: 0.06
Nodes (73): 11. Pembaruan Fase 5B (Spectate Ruang Publik, Live Chat & Stiker Viewer), 1. Permintaan & Persetujuan User, 2027-01-01 — Phase 5B: Spectate Ruang Publik, Live Chat, Stiker Berbayar Viewer & Config Admin, 2. Implementasi & Verifikasi, vitest, dynamic, GET(), POST() (+65 more)

### Community 15 - "FeltCrew — Master Business & Product Roadmap Tracker"
Cohesion: 0.13
Nodes (14): A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`), A. Implementasi Produk & Teknis (`Phase 3A`), A. Implementasi Produk & Teknis (`Phase 3A`), B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh), B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!), B. Retensi Lanjutan (Setelah Trafik > 500 WAU), Catatan Update Harian, Dashboard Status Saat Ini (+6 more)

### Community 16 - "3. Laporan Penyelesaian Phase 1G"
Cohesion: 0.40
Nodes (6): 1. Permintaan User, 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu), 2. Rencana & Usulan Perubahan Kontrak, 3. Laporan Penyelesaian Phase 1G, RoomStatus, Phase 1G — Revisi UX: Waiting di Meja Hijau, Countdown, Animasi Shuffle & Bagi Kartu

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
Cohesion: 0.18
Nodes (18): 3. Laporan Penyelesaian Phase 5, dynamic, GET(), dynamic, lastChatBySender, POST(), GET(), GET() (+10 more)

### Community 29 - "eslint.config.mjs"
Cohesion: 0.20
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 30 - "jsonNoStore"
Cohesion: 0.16
Nodes (32): dynamic, GET(), DELETE(), dynamic, dynamic, GET(), PATCH(), DELETE() (+24 more)

### Community 31 - "2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Putaran 3), 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci, 2. Tindakan yang Dijalankan

### Community 32 - "domino-gaple/engine.ts"
Cohesion: 0.20
Nodes (21): 1. Laporan Bug & Permintaan User, 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi), 2. Perbaikan Akar Masalah, 3. Hasil Verifikasi, dynamic, POST(), applyPass(), applyPlay() (+13 more)

### Community 33 - "2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)"
Cohesion: 0.67
Nodes (3): 1. Laporan Bug User, 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass), 2. Akar Masalah & Perbaikan

### Community 34 - "2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)"
Cohesion: 0.67
Nodes (3): 1. Keputusan User (Roadmap 3 Gelombang), 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi), 2. Implementasi Gelombang 1

### Community 35 - "shop/catalog.ts"
Cohesion: 0.19
Nodes (14): dynamic, MIME_TO_EXT, POST(), dynamic, POST(), getOrCreateProfile(), mapProfileRow(), canEquipBombFx() (+6 more)

### Community 36 - "dependencies"
Cohesion: 0.33
Nodes (6): dependencies, lucide-react@^1.98.0, react@^19.3.1, react-dom@^19.3.1, @supabase/supabase-js@2.103.0, react-dom

### Community 37 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 38 - "admin/page.tsx"
Cohesion: 0.10
Nodes (29): 1. Permintaan User, 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`, 2. Implementasi & Verifikasi, AdminFeedback, AdminOverviewRoom, AdminPortalPage(), AdminSection, AdminUserRow (+21 more)

### Community 40 - "supabase/server.ts"
Cohesion: 0.13
Nodes (15): dynamic, MIME_TO_EXT, dynamic, lastEmoteByPlayer, POST(), getUserInventory(), broadcastRoomEmote(), ChatBus (+7 more)

### Community 41 - "useVoiceChat.ts"
Cohesion: 0.22
Nodes (15): 1. Laporan Bug & Akar Masalah, 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host), 2. Perbaikan & Verifikasi, @supabase/supabase-js, PeerEntry, useVoiceChat(), VoiceSignalPayload, getSupabaseBrowserClient() (+7 more)

### Community 42 - "app/page.tsx"
Cohesion: 0.05
Nodes (103): 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi), 2. Implementasi & Verifikasi, 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C, lucide-react, react, AboutPage(), CATEGORIES, OTHER_PROJECTS (+95 more)

### Community 45 - "combos.ts"
Cohesion: 0.12
Nodes (29): `Card`, `Suit`, `Rank`, 2. Implementasi & Verifikasi, PlayingCard(), PlayingCardProps, SIZE_CLASSES, ComboGroup, compareFiveComboCandidate(), compareStrength() (+21 more)

### Community 47 - "getSupabaseServerClient"
Cohesion: 0.13
Nodes (22): dynamic, POST(), dynamic, GET(), dynamic, GET(), dynamic, GET() (+14 more)

### Community 48 - "lifecycle.ts"
Cohesion: 0.19
Nodes (18): 1. Permintaan & Keputusan User, 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik, 2. Implementasi, 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik), 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse), AFK_INACTIVE_MS, AFK_TURN_FALLBACK_MS, assignHost() (+10 more)

### Community 51 - "checkout/route.ts"
Cohesion: 0.31
Nodes (10): dynamic, POST(), dynamic, POST(), resolvePurchasableItem(), createMidtransSnapTransaction(), fulfillPaidItem(), getMidtransConfig() (+2 more)

### Community 56 - "Global AI Agent Instructions (`poker-online`)"
Cohesion: 0.29
Nodes (6): Completion Report, Domain-Specific Card Game Rules (Mandatory), General Operating Rules, Global AI Agent Instructions (`poker-online`), Project Architecture, Repository Structure

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Traceability Log (`poker-online`)` connect `Traceability Log (`poker-online`)` to `domino-gaple/engine.ts`, `2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)`, `2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)`, `admin/page.tsx`, `GameTable`, `useVoiceChat.ts`, `store.ts`, `3. Laporan Penyelesaian Phase 1G`, `lifecycle.ts`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)`, `2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)`, `2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel`, `2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP`, `2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1`, `2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `GameTable()` (e.g. with `Repository Structure` and `Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)`) actually correct?**
  _`GameTable()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `SanitizedRoomState` connect `domino-gaple/engine.ts` to `capsa-banting/engine.ts`, `Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)`, `capsa-banting/types.ts`, `Master Backlog (`poker-online`)`, `app/page.tsx`, `3. Laporan Penyelesaian Phase 1G`, `2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)`, `Global AI Agent Instructions (`poker-online`)`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireAdmin()` (e.g. with `2. Implementasi & Verifikasi` and `Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading`) actually correct?**
  _`requireAdmin()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `react` connect `app/page.tsx` to `dependencies`, `package.json`, `admin/page.tsx`, `useVoiceChat.ts`, `domino-gaple/engine.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._