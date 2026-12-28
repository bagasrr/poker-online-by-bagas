# Master Backlog (`poker-online`)

> **Status Saat Ini:** Phase 1 MVP (**Capsa Banting / Big Two** — 4 pemain, 13 kartu, Bomb, rematch pemenang jalan duluan) **SELESAI & TERVERIFIKASI** di atas stack **100% Vercel (Next.js 15.5.31 App Router + Supabase Postgres & Realtime Broadcast)**.

---

## Phase 0 — Inisialisasi & Spesifikasi
- [x] **0.1** Riset opsi fondasi & kesepakatan arsitektur (engine modular sendiri + UI modern responsif semua perangkat)
- [x] **0.2** Inisialisasi `AGENTS.md` dari template standar + aturan domain kartu & anti-cheat
- [x] **0.3** Rancang `docs/PRD.md` v1.1 (Capsa Banting MVP + stack Next.js Vercel & Supabase)
- [x] **0.4** Susun backlog terperinci di `TASK.md`
- [x] **0.5** Persetujuan user & instruksi eksekusi penuh ("gas langsung buat")

---

## Phase 1A — Setup Next.js + Supabase Migration & Kontrak
- [x] **1A.1** Dokumentasikan kontrak REST API, Realtime Broadcast & `localStorage` (`docs/contracts/api-and-realtime.md`)
- [x] **1A.2** Inisialisasi proyek Next.js 15 (App Router, TypeScript strict, Tailwind CSS v4, ESLint, Vitest) & git repo
- [x] **1A.3** Buat migrasi Supabase `supabase/migrations/20261228000001_create_rooms.sql` (`public.rooms` + RLS terkunci server-side)

---

## Phase 1B — Pure Game Engine Capsa Banting (`src/lib/games/capsa-banting/`)
- [x] **1B.1** Tipe kartu, urutan `3–2`, suit `♦ < ♣ < ♥ < ♠`, sorting & formatting helpers (`types.ts`)
- [x] **1B.2** Deteksi & komparasi kombinasi (`combos.ts`): Single, Pair, Tris, 5-kartu (Straight + wrap `2-3-4-5-6` / `A-2-3-4-5`, Flush, Full House, Four of a Kind + 1, Straight Flush / Royal Flush) + aturan **Bomb**
- [x] **1B.3** Pengocok dek 52 kartu CSPRNG (`crypto.randomInt`) & bagi rata 4×13 (`deck.ts`)
- [x] **1B.4** State machine ronde (`engine.ts`): `3♦` pembuka vs rematch pemenang, Play/Pass/Free Turn, auto-timeout, akhir ronde & `sanitizeRoomForPlayer` anti-cheat
- [x] **1B.5** Unit test Vitest menyeluruh untuk semua aturan, Bomb, rematch, timeout & anti-cheat (`11/11 passed`)

---

## Phase 1C — Server Room Store, Realtime & Next.js API Routes
- [x] **1C.1** Helper Supabase server/client + `broadcastRoomUpdate` (`channel.httpSend`) + fallback lokal SSE
- [x] **1C.2** Room store (`src/lib/rooms/store.ts`) dengan optimistic concurrency (`version`), kode 6 karakter unik & auto-cleanup ruangan kosong >15 menit
- [x] **1C.3** Route Handlers: `POST /api/rooms`, `GET /api/rooms/[code]`, `join`, `settings`, `kick`, `start`, `action`, `events` (SSE dev fallback)

---

## Phase 1D — Frontend Theme Tokens, Local Storage, Home & Lobby
- [x] **1D.1** Setup Tailwind CSS + theme tokens `[data-theme="classic-green"]` (Classic Casino Dark Green)
- [x] **1D.2** Modul `localStorage` (`localStats.ts`): nickname, tema, winrate per `gameType` + deduplikasi ronde, token reconnect per ruangan
- [x] **1D.3** Hook `useRoom`: sinkronisasi real-time (Supabase Broadcast / SSE), refetch tersanitasi, countdown turn timer, race-condition guard & reconnect resync
- [x] **1D.4** Halaman Utama (`src/app/page.tsx`): Nickname, ringkasan Winrate lokal + reset dengan konfirmasi, Buat Ruangan (pemilih game multi-game ready & Turn Timer), Gabung Ruangan (`/?room=KODE`)
- [x] **1D.5** Halaman Lobby (`RoomLobby.tsx`): Kode ruangan besar, Salin Kode & Salin Link, 4 kursi, Kick, Turn Timer, tombol Mulai Permainan (wajib 4/4)

---

## Phase 1E — Frontend Meja Capsa Banting Responsif Semua Perangkat
- [x] **1E.1** Komponen kartu `PlayingCard.tsx` (tajam, terbaca saat tumpang tindih & dipilih di layar HP)
- [x] **1E.2** Meja `GameTable.tsx` (`100dvh`, nol scroll/overflow di `360px–430px` portrait/landscape, tablet & desktop) + 3 panel lawan + tengah meja + indikator `3♦` / *Free Turn* / *Bomb*
- [x] **1E.3** 13-Card Hand Tray interaktif: pilih 1–5 kartu, **Urut: Nilai / Kembang**, **Batal Pilih**, preview kombinasi real-time, tombol **Pass** & **Keluarkan Kartu**
- [x] **1E.4** Modal hasil ronde (`RoundResultModal.tsx`): pemenang, sisa kartu lawan, update Winrate lokal, tombol **Main Lagi** (Host) & **Kembali ke Beranda**

---

## Phase 1F — Verifikasi Menyeluruh & Rilis MVP
- [x] **1F.1** Upgrade `next@15.5.31` & jalankan `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build` (semua exit 0)
- [x] **1F.2** Verifikasi **Playwright** 4 browser context bersamaan (`360×800`, `390×844`, `844×390`, `1280×800`): nol overflow, seluruh 13 kartu & tombol dalam viewport, anti-cheat payload, `3♦` pembuka, reconnect refresh, 3-Pass Free Turn, Ronde 1 selesai, Winrate `localStorage` + deduplikasi reload, dan rematch pemenang jalan duluan
- [x] **1F.3** Sinkronisasi dokumentasi & `graphify update .`
- [x] **1F.4** Commit bersih seluruh perubahan Phase 1 MVP ke Git

---

## Phase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game (Berikutnya)
- [ ] **2.1** Integrasi Supabase Auth (Email / Google OAuth) via Supabase CLI
- [ ] **2.2** Skema database winrate akun + pencatatan winrate server-side saat user login
- [ ] **2.3** Fitur migrasi/sinkronisasi statistik dari `localStorage` ke akun saat login pertama kali
- [ ] **2.4** Theme Switcher (tambahan tema meja di luar Classic Casino Dark Green)
- [ ] **2.5** Ekspansi Multi-Game (Capsa Susun / Texas Hold'em) & Bot AI opsional
- [ ] **2.6** Deploy produksi ke Vercel + koneksi project Supabase (`supabase db push`)
