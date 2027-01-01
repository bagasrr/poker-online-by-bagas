# FeltCrew — Master Business & Product Roadmap Tracker

> **Panduan Monitoring Harian (Untuk Founder & AI Agent):**
> Setiap kali sesi baru dibuka atau saat founder bertanya *"sampai stage berapa kita sekarang / apa yang belum diimplementasi?"*, baca file ini (`docs/ROADMAP.md`) bersama `TASK.md` dan berikan ringkasan progres, persentase per stage, item yang belum selesai, dan prioritas hari ini.
> **Aturan Bisnis Wajib (Indonesia):** **100% Social Casino Legal (Zero Cash-Out / Tanpa Taruhan Uang Asli).** Semua koin (`FeltCoins`) bersifat hiburan non-cashable; monetisasi murni dari kosmetik, status sosial, kenyamanan (*Club Pass*), *rewarded ads* opsional, dan sponsor/event B2B.

---

## Dashboard Status Saat Ini

- **Tanggal Update Terakhir:** 2027-01-01
- **Stage Aktif:** **Stage 1–4 Produk SIAP (Menunggu Aksi Bisnis Founder: Domain, Google OAuth Dashboard, Konten TikTok, & Merchant Midtrans Live)**
- **Produk yang Sudah Dibangun & Terverifikasi (`Phase 3A + 3B + 3C`):**
  - **Wajib Login Google saat Buat / Gabung Ruangan** (auto-resume setelah redirect) + **Rekap Riwayat Pertandingan (`public.match_history` + `/api/history`)**
  - **PWA (`manifest.webmanifest`)** + **Kartu Share Hasil Ronde (WA / IG Story PNG Canvas)**
  - **Ekonomi Virtual `FeltCoins`**, **Daily Login Streak 7 Hari (WIB)**, **Misi Harian**, & **Leaderboard Top 20 (`Pemula → Raja Meja`)**
  - **Toko Kosmetik (`ShopModal`)**, **4 Tema Meja CSS** (*Classic Emerald*, *Royal Gold*, *Neon Cyberpunk*, *Warkop Kayu*), **Efek Bomb**, **Pack Stiker Sultan**, **FeltCrew Club Pass (*Host-Halo Effect*)**, & **Midtrans QRIS Checkout + Webhook SHA-512** (mode Sandbox siap pakai hingga API Key live diisi)
  - **Game #2 Multi-Game: Domino Gaple (4 pemain, 28 batu, Balak `[6|6]`, +Bot AI, Saran Batu, meja responsif)**

| Stage | Fokus Utama | Status | Progres |
| :--- | :--- | :---: | :---: |
| **Stage 0** | Fondasi Produk MVP + Sosial + Brand `FeltCrew` | Selesai & Live | **100%** |
| **Stage 1** | Viral Loop, PWA, Wajib Login Google & Distribusi Organik (`feltcrew.com`) | **Produk Selesai · Aksi Founder Pending** | **50%** |
| **Stage 2** | Psikologi Retensi *Social Casino* (`FeltCoins`, Daily Streak, Misi, Leaderboard, Match History) | **Core Selesai** | **70%** |
| **Stage 3** | 4 Mesin Monetisasi Legal (Toko Kosmetik, Tema Meja, Club Pass Host-Halo, Midtrans QRIS) | **Teknis Selesai · Merchant Live Pending** | **60%** |
| **Stage 4** | Ekspansi Multi-Game (`Domino Gaple` selesai · `Capsa Susun` / `Texas Hold'em` berikutnya) | **Game #2 Selesai** | **55%** |
| **Stage 5** | Scale Infrastruktur, Analitik, TURN Server & Ekspansi Global | Belum Dimulai | **0%** |

---

## Stage 1 — Viral Loop, PWA, Google Gate & Distribusi Organik (Target: 0 → 1.000 WAU)

### A. Implementasi Produk & Teknis (`Phase 3A`)
- [x] **1.1** Rebrand ke **FeltCrew**, Logo & Favicon WebP ringan (`38 KB` / `4,6 KB`), OpenGraph/Twitter preview
- [x] **1.2** Aktifkan **PWA (*Add to Home Screen*)** (`src/app/manifest.ts` + Apple Web App meta)
- [x] **1.3** Fitur **"Bagikan Kartu Hasil Ronde"** (HTML5 Canvas PNG `1080×1350` + `navigator.share` & fallback download di `RoundResultModal`)
- [x] **1.4** **Wajib Login Google saat Buat / Gabung Ruangan** (auto-resume setelah redirect + penegakan server-side `401`) & **Rekap Riwayat Pertandingan (`public.match_history` + `/api/history`)**

### B. Aksi Founder (Non-Coding / Bisnis — PRIORITAS SEKARANG!)
- [ ] **1.5** **Aktifkan Google OAuth Provider di Dashboard Supabase** (pasang Google Client ID/Secret & Redirect URL `https://poker-online-pi.vercel.app`) — **WAJIB sebelum push live agar gerbang login Google langsung bekerja!**
- [ ] **1.6** Beli domain **`feltcrew.com`** (~Rp180rb/tahun) & hubungkan ke Vercel + update env `NEXT_PUBLIC_SITE_URL` + Supabase Redirect URL
- [ ] **1.7** Publikasikan 5 video pendek perdana di **TikTok / IG Reels** (momen rusuh Voice Chat + banting Bomb / Gaple buntu + CTA *"Main langsung di browser: feltcrew.com"*)
- [ ] **1.8** Sebar ke 3–5 komunitas tongkrongan awal (grup WA, Discord kampus/kantor) untuk 50 user organik pertama

---

## Stage 2 — Psikologi Retensi *Social Casino* (Target: D7 Retention > 20%)

### A. Implementasi Produk & Teknis (`Phase 3A`)
- [x] **2.1** Sistem **`FeltCoins`** (non-cashable): migrasi DB Supabase (`20270101042153_phase3_economy_history_shop_orders.sql` sudah diterapkan), hadiah koin + RP otomatis tiap akhir ronde (bonus Bomb & VIP +25%)
- [x] **2.2** **Daily Login Streak 7 Hari (WIB)** (`POST /api/daily-claim` + badge notifikasi hijau di Navbar)
- [x] **2.3** **Misi Harian** (*Main 1 ronde*, *Main 3 ronde*, *Juara 1 hari ini*) + klaim hadiah FeltCoins
- [x] **2.4** **Leaderboard Top 20 & Tier Rank** (*Pemula → Jagoan → Bandar → High Roller → **Raja Meja***) via `GET /api/leaderboard` & `LeaderboardModal`

### B. Retensi Lanjutan (Setelah Trafik > 500 WAU)
- [ ] **2.5** Pilihan **Tier Meja Publik** berbasis FeltCoins (Meja Santai, Meja Serius, Meja Sultan)
- [ ] **2.6** **Turnamen Akhir Pekan (*Weekend Cup*)** 16–32 pemain berhadiah Badge & Frame Avatar Musiman

---

## Stage 3 — 4 Mesin Monetisasi Legal (Target: Konversi Bayar 2%–5%)

### A. Etalase Kosmetik, Club Pass & Midtrans QRIS (`Phase 3B`)
- [x] **3.1** **Theme Switcher & 4 Tema Meja CSS Tokens**: Classic Emerald (Gratis), *Royal Gold Casino*, *Neon Cyberpunk*, *Meja Warkop Kayu*
- [x] **3.2** **Toko Kosmetik (`ShopModal` & `/api/shop`)**: beli Tema Meja, Efek Bomb, & Pack Stiker Sultan dengan FeltCoins atau QRIS + pasang langsung
- [x] **3.3** **FeltCrew Club Pass (*Host-Halo Effect*)**: tema meja VIP & badge `👑 VIP` Host otomatis berlaku untuk semua 4 pemain di ruangan
- [x] **3.4** **Integrasi Pembayaran Midtrans QRIS / e-Wallet** (`POST /api/payments/checkout`, `POST /api/payments/webhook` dengan verifikasi signature SHA-512; Mode Sandbox Demo siap diuji sekarang, tinggal pasang `MIDTRANS_SERVER_KEY` di Vercel saat merchant live!)

### B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh)
- [ ] **3.5** Daftar & verifikasi akun merchant **Midtrans** lalu pasang `MIDTRANS_SERVER_KEY` & `MIDTRANS_IS_PRODUCTION=true` di Vercel + daftarkan webhook URL `https://feltcrew.com/api/payments/webhook`
- [ ] **3.6** Aktifkan **Rewarded Video Ads** opsional (*tonton iklan 20d untuk +500 FeltCoins / coba Tema VIP 1 jam*)
- [ ] **3.7** Paket **B2B Branded Table & Sponsorship Turnamen** (Rp3–15 Juta/event saat MAU > 5.000)

---

## Stage 4 — Ekspansi Multi-Game & *Moat* (`Phase 3C`)

- [x] **4.1** **Game #2: Domino Gaple** (`src/lib/games/domino-gaple/`, 4 pemain × 7 batu, Balak `[6|6]`, deadlock Gaple titik terkecil, Bot AI, Saran Kartu, `DominoTable.tsx`, unit test & Playwright E2E)
- [x] **4.2** Pemilih Game dinamis (`Big Two` | `Domino Gaple`) di Beranda & badge jenis game di daftar Ruangan Publik + Riwayat Pertandingan
- [ ] **4.3** **Game #3** (**Capsa Susun** atau **Texas Hold'em Social**)

---

## Stage 5 — Scale, Unit Economics & Ekspansi Global

- [ ] **5.1** Dashboard Analitik Founder (DAU/WAU/MAU, Retensi D1/D7, Konversi Bayar, ARPPU)
- [ ] **5.2** Tambah **TURN Server** (Cloudflare Calls / Metered) saat volume Voice Chat lintas NAT ketat meningkat
- [ ] **5.3** Dukungan **Multi-Bahasa (ID / EN)** untuk ekspansi global di `feltcrew.com`

---

## Catatan Update Harian

| Tanggal | Ringkasan Progres | Stage |
| :--- | :--- | :--- |
| **2027-01-01 (Pagi)** | Stage 0 selesai 100% & live (`aa4fe17`): Big Two, Voice Chat WebRTC, Stiker Tengil, Login Opsional, Rebrand FeltCrew, Logo & Favicon WebP (`38 KB`/`4,6 KB`), CI/CD Auto-Deploy Vercel. | Stage 0 → Stage 1 |
| **2027-01-01 (Siang)** | **Phase 3A + 3B + 3C selesai & terverifikasi penuh (`50/50` test, Playwright E2E, migrasi Supabase live):** Wajib Login Google saat Buat/Gabung Ruangan + Auto-Resume, Match History (`public.match_history`), PWA, Share Kartu Hasil Ronde, FeltCoins + Daily Streak + Misi Harian + Leaderboard, Toko Kosmetik + 4 Tema Meja + Club Pass *Host-Halo* + Midtrans QRIS (Sandbox/Live), dan Game #2 **Domino Gaple**! Menunggu konfirmasi push & aktivasi Google OAuth di Supabase Dashboard. | Stage 1–4 Produk Ready |
| **2027-01-01 (Sore)** | **Phase 4 selesai & terverifikasi penuh (`52/52` test, Playwright E2E, migrasi Supabase live):** Akun `bagasramadhan239@gmail.com` di-upgrade **Admin + VIP Selamanya**; Portal Admin **`/admin`** (5 tab: Ringkasan & Sakelar Game ON/OFF, CMS Website, Upload Stiker custom, Toko & Template Berbayar, Pengguna & VIP); Privasi Email 100% di meja; pertandingan **vs Bot** dicatat di Riwayat tanpa masuk Winrate/RP PvP; serta **Loading Modal & Coin Claim Burst Animation**. Committed lokal (menunggu konfirmasi push user). | Stage 1–4 Produk + Admin Ready |
| **2027-01-01 (Fase 5 — Selesai di `development`)** | **Phase 5 selesai & terverifikasi penuh (`64/64` test, build 0 warning, migrasi index Supabase live, Playwright Desktop & Mobile bersih):** CI/CD tag-only (`v*`), `PAYMENT_ENABLE` (default `false` + popup *"Maaf Pembayaran Belum Tersedia"*), ikon **`lucide-react`**, navbar ringkas, **Kinetic Split-Flap Title** & CTA marketing strategist, meja desktop **diamond 30°** (`Big Two` & `Domino Gaple`), infinite scroll Ruangan Publik, index/cache/pagination DB & Admin API, serta redesign **`/admin`** sidebar dashboard dengan CRUD drawer penuh. **Pending terakhir:** upgrade meja 3D **Three.js**. | Stage 4–5 Polish & Scale |
| **2027-01-01 (Fase 5B — Selesai di `development`)** | **Phase 5B selesai & terverifikasi penuh (`67/67` test, 0 warning, migrasi Supabase live, Playwright E2E bersih):** Mode **Spectate Ruang Publik** (wajib login Google, anti-cheat server `sanitizeRoomForSpectator` tanpa bocoran kartu tangan selama ronde berjalan), **Live Chat Ruang Publik** real-time (stateless Broadcast `room_chat`, wajib login Google), **stiker berbayar viewer** tervalidasi kepemilikan di server (`isVip` / pack / satuan), serta sakelar **Mode Menonton** & **Live Chat** di Portal Admin `/admin`. | Stage 4–5 Social Engagement |
| **2027-01-01 (Fase 5C + Rilis `v1.0.0`)** | **Phase 5C selesai & terverifikasi (`68/68` test, 0 warning, migrasi Supabase live, Playwright bersih):** Toggle **Rekomendasi Kartu & Batu** (`card_recommendation_enabled`, default **`false`/Mati**) di `/admin` untuk Big Two & Domino Gaple. Default URL diperbarui ke **`https://feltcrew.com`** dan dirilis via Git tag **`v1.0.0`** (CI/CD tag-only Vercel). | Stage 5 Production Release |
