# Traceability Log (`poker-online`)

## 2026-12-28 — Riset Awal, Diskusi Arsitektur & Draft PRD v1

### 1. Permintaan Awal User
- User ingin membuat aplikasi web **poker-online** agar bisa bermain bersama teman jarak jauh dengan memasukkan **kode ruangan (room code)**.
- Meminta riset apakah ada dataset poker atau repo Git open-source yang bisa dipakai dulu lalu di-improve, lalu diskusi rencana sebelum membuat PRD.

### 2. Hasil Riset & Usulan
- Dijelaskan bahwa permainan kartu tidak memerlukan dataset ML; cukup library/engine aturan deterministik.
- Disajikan 3 opsi: Opsi A (clone repo ringan existing), Opsi B (clone repo MERN), Opsi C (pakai engine/evaluator siap pakai + bangun UI modern sendiri).

### 3. Keputusan User (Putaran 1)
- **Fondasi:** Memilih **Opsi C** (bangun UI sendiri dengan engine terstruktur).
- **Auth & Winrate:** Bisa dimainkan **tanpa login (Guest Mode)** dengan **winrate tersimpan di `localStorage`**; jika **login** (Fase 2), winrate tersimpan ke akun.
- **Target Perangkat MVP:** Harus berjalan baik di **semua perangkat** (HP, tablet, desktop).
- **Setup:** Menyetujui pembuatan `AGENTS.md` dari template standar + penyesuaian kebutuhan project.

---

## 2026-12-28 — Klarifikasi Jenis Game & Revisi PRD v2 (Capsa Banting + Multi-Game)

### 1. Klarifikasi User (Putaran 2)
- **Bahasa UI:** Bahasa Indonesia dengan istilah standar game kartu.
- **Pengaturan Host MVP:** Cukup yang sederhana (Turn Timer).
- **Tema Visual:** Default **Classic Casino Dark Green**, dirancang agar ke depannya bisa ganti tema lain.
- **Jenis Game:** User mengklarifikasi bahwa yang dimaksud adalah **Capsa Banting (Big Two)** — 4 orang, masing-masing 13 kartu — untuk MVP, dengan visi **multi-game** di fase selanjutnya.

---

## 2026-12-28 — Finalisasi Aturan Capsa Banting, PRD v1.0 Lengkap & Backlog Terperinci

### 1. Keputusan User (Putaran 3)
- **Jumlah Pemain MVP:** Wajib **pas 4 orang**.
- **Aturan Bomb:** **Aktif** (`Four of a Kind + 1` dan `Straight Flush` dapat memotong kartu `2` tunggal).
- **Giliran Pertama Ronde Berikutnya (Rematch):** Jika komposisi 4 pemain **sama**, mulai dari **pemenang ronde sebelumnya (bebas kombinasi)**; jika pemain berubah atau ronde pertama, mulai dari pemegang **3♦**.
- Meminta PRD dirancang lengkap beserta `TASK.md` terperinci, lalu dikonfirmasi kembali ke user.

### 2. Tindakan yang Dijalankan
- Memfinalisasi [docs/PRD.md](file:///Users/bagasrr/Documents/code/poker-online/docs/PRD.md) v1.0 secara menyeluruh (aturan deterministik Capsa Banting, Bomb, rematch, alur UI/UX semua perangkat, skema `localStorage` winrate per game, anti-cheat, arsitektur monorepo, dan acceptance criteria).
- Menyusun backlog terperinci per sub-fase (Phase 0, 1A–1F, Phase 2) di [TASK.md](file:///Users/bagasrr/Documents/code/poker-online/TASK.md).

---

## 2026-12-28 — Penyesuaian Stack Full Ekosistem Vercel (Next.js + Supabase) & Mulai Eksekusi MVP

### 1. Keputusan User (Putaran 4)
- Meminta stack **100% bisa dijalankan di ekosistem Vercel** dan menanyakan jaminan real-time dibanding `Socket.io`.
- Setelah dijelaskan bahwa **Next.js (Vercel) + Supabase Postgres & Realtime Broadcast** tetap 100% real-time via WebSocket, user menyetujui dan menginstruksikan **"gas langsung buat"**.

### 2. Rencana Eksekusi
- Memperbarui `AGENTS.md`, `docs/PRD.md` v1.1, `TASK.md`, dan membuat `docs/contracts/api-and-realtime.md`.
- Membangun Phase 1 MVP dalam 1 proyek Next.js App Router + TypeScript strict + Tailwind CSS + Vitest + migrasi Supabase `public.rooms` (RLS terkunci) + fallback lokal memori & SSE untuk dev/test tanpa kredensial cloud.
- Verifikasi akhir: Vitest, `tsc --noEmit`, ESLint, `next build`, Playwright 4-player E2E (mobile portrait/landscape + desktop), Graphify, dan commit Git.

### 3. Laporan Penyelesaian Phase 1 (MVP)
- **Implementasi:** Seluruh fitur MVP Capsa Banting (wajib 4 pemain, 13 kartu/pemain, dek CSPRNG, Single/Pair/Tris/5-kartu + wrap straight `2-3-4-5-6` & `A-2-3-4-5`, aturan Bomb memotong `2` tunggal, siklus Pass/Free Turn, rematch pemenang jalan duluan jika 4 pemain sama, reconnect via `playerToken`, auto-timeout, Winrate lokal `poker_online_stats_v1` dengan deduplikasi ronde, serta arsitektur multi-game & theme tokens `classic-green`) selesai dibangun.
- **Upgrade Keamanan:** Next.js diperbarui ke `15.5.31` untuk menutup peringatan `CVE-2025-66478` pada `15.3.4` sebelum deploy ke Vercel.
- **Perbaikan Bug yang Ditemukan saat Verifikasi:**
  1. Menghapus `next/font/google` dari `layout.tsx` agar build tidak bergantung koneksi eksternal (memakai font sistem bersih).
  2. Memperbaiki *race condition* pada `src/hooks/useRoom.ts` di mana respons `GET /api/rooms/[code]` tanpa token yang datang terlambat bisa menghapus token sesi baru dari `localStorage`, serta menambahkan `try/catch` & resync pada reconnect SSE.
  3. Menambahkan ignore `.next/**` di `eslint.config.mjs`.
  4. Merapikan tampilan kartu terpilih (`PlayingCard.tsx`: hapus `z-20`, hover lift khusus `md:`) agar rank/suit kartu tetangga tetap terbaca penuh, serta menyembunyikan teks aksi panjang di tinggi viewport landscape pendek (`GameTable.tsx`).
- **Hasil Verifikasi:**
  - `npm run test` (Vitest): **11/11 passed**.
  - `npm run typecheck` (`tsc --noEmit`): **exit 0**.
  - `npm run lint` (`eslint`): **exit 0**.
  - `npm run build` (`next@15.5.31`): **exit 0**.
  - **Playwright 4-Player E2E** (`360×800`, `390×844`, `844×390`, `1280×800`): **ALL CHECKS PASSED** — nol overflow (`scrollWidth === innerWidth`), seluruh 13 kartu & tombol dalam viewport, anti-cheat payload terkonfirmasi, langkah pembuka `3♦`, reload reconnect (12 kartu utuh), 3-Pass Free Turn, ronde selesai (pemenang Deni dalam 63 langkah), `localStorage` winrate + anti double-count saat reload, dan rematch (pemenang sebelumnya jalan duluan bebas).


