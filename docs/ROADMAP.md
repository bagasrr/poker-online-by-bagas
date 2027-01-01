# FeltCrew — Master Business & Product Roadmap Tracker

> **Panduan Monitoring Harian (Untuk Founder & AI Agent):**
> Setiap kali sesi baru dibuka atau saat founder bertanya *"sampai stage berapa kita sekarang / apa yang belum diimplementasi?"*, baca file ini (`docs/ROADMAP.md`) bersama `TASK.md` dan berikan ringkasan progres, persentase per stage, item yang belum selesai, dan prioritas hari ini.
> **Aturan Bisnis Wajib (Indonesia):** **100% Social Casino Legal (Zero Cash-Out / Tanpa Taruhan Uang Asli).** Semua koin (`FeltCoins`) bersifat hiburan non-cashable; monetisasi murni dari kosmetik, status sosial, kenyamanan (*Club Pass*), *rewarded ads* opsional, dan sponsor/event B2B.

---

## Dashboard Status Saat Ini

- **Tanggal Update Terakhir:** 2027-01-01
- **Stage Aktif:** **Stage 1 — Viral Loop, Brand & Retensi Awal** (Fondasi Produk Live di `https://poker-online-pi.vercel.app`)
- **Produk yang Sudah Live:**
  - Core Engine **Big Two** (4 pemain, 13 kartu, aturan Bomb Global, +Bot 1-klik di semua mode, Saran Kartu Otomatis, animasi kocok/bagi/tumpuk meja)
  - Sosial & Interaksi: **Voice Chat WebRTC di Meja**, **6 Stiker Tengil Real-Time**, **8 Avatar Preset + Upload Custom Avatar**, **Ruangan Privat & Publik**, Auto-AFK & Transfer Host
  - Akun Opsional: **Login Email OTP + Google OAuth** (ber-flag env), **Cloud Winrate** (Supabase Postgres) + Migrasi 1-klik dari `localStorage`
  - Brand & Web: Rebrand **FeltCrew**, Logo & Favicon WebP super ringan (`38 KB` & `4,6 KB`), Landing Page *above-the-fold*, halaman `/about` + Kotak Saran (`public.feedback`), Auto-Deploy CI/CD GitHub Actions → Vercel

| Stage | Fokus Utama | Status | Progres |
| :--- | :--- | :---: | :---: |
| **Stage 0** | Fondasi Produk MVP + Sosial + Brand `FeltCrew` | Selesai & Live | **100%** |
| **Stage 1** | Viral Loop, PWA, Distribusi Organik & Aset Brand (`feltcrew.com`) | **Sedang Berjalan** | **15%** |
| **Stage 2** | Psikologi Retensi *Social Casino* (`FeltCoins`, Daily Streak, Leaderboard, Turnamen) | Belum Dimulai | **0%** |
| **Stage 3** | 4 Mesin Monetisasi Legal (Toko Kosmetik, Tema Meja, Club Pass Host-Halo, QRIS, Ads, B2B) | Belum Dimulai | **0%** |
| **Stage 4** | Ekspansi Multi-Game (`Domino Gaple` / `Capsa Susun` / `Texas Hold'em`) | Belum Dimulai | **0%** |
| **Stage 5** | Scale Infrastruktur, Optimasi Konversi & Ekspansi Global | Belum Dimulai | **0%** |

---

## Stage 1 — Viral Loop, PWA & Distribusi Organik (Target: 0 → 1.000 WAU)

### A. Implementasi Produk & Teknis (`Phase 3A`)
- [x] **1.1** Rebrand ke **FeltCrew**, Logo & Favicon WebP ringan, OpenGraph/Twitter preview
- [ ] **1.2** Aktifkan **PWA (*Add to Home Screen*)** (`manifest.webmanifest` + meta Apple Web App) agar terasa seperti aplikasi native tanpa potongan 30% App Store/Play Store
- [ ] **1.3** Fitur **"Bagikan Kartu Hasil Ronde"** (generate gambar hasil ronde via HTML5 Canvas dengan peringkat 1–4, highlight Bomb/sisa kartu, dan watermark `feltcrew.com` siap share ke WA Group & IG Story)
- [ ] **1.4** Link referral undangan teman sederhana (`?ref=...`) untuk melacak undangan organik

### B. Aksi Founder (Non-Coding / Bisnis)
- [ ] **1.5** Beli domain **`feltcrew.com`** (~Rp180rb/tahun) & hubungkan ke Vercel + update `NEXT_PUBLIC_SITE_URL` + Supabase Redirect URL
- [ ] **1.6** Aktifkan **Google OAuth Provider** di Dashboard Supabase (agar tombol *Masuk dengan Google* langsung aktif di produksi)
- [ ] **1.7** Publikasikan 5 video pendek perdana di **TikTok / IG Reels** (momen rusuh Voice Chat + banting Bomb motong `2♠` + stiker tengil + CTA *"Main langsung di browser: feltcrew.com"*)
- [ ] **1.8** Sebar ke 3–5 komunitas tongkrongan awal (grup WA, Discord kampus/kantor, grup main kartu) untuk mendapatkan 50 pemain organik pertama & kumpulkan feedback dari `/about`

---

## Stage 2 — Psikologi Retensi *Social Casino* (Target: D7 Retention > 20%)

### A. Implementasi Produk & Teknis (`Phase 3A`)
- [ ] **2.1** Sistem **`FeltCoins`** (koin virtual hiburan non-cashable): migrasi DB Supabase (`coins`, `rank_points`, `streak_days`, `last_daily_claim_at`), sinkronisasi Guest `localStorage` → Akun, dan hadiah koin otomatis tiap akhir ronde (Juara 1–4 + bonus banting Bomb)
- [ ] **2.2** **Daily Login Streak** (klaim harian 7 hari berjenjang: Hari 1 `+100` → Hari 7 `+1.000 FeltCoins`) + badge pengingat di Beranda
- [ ] **2.3** **Misi Harian Sederhana** (*Daily Quests*, mis. *"Main 3 ronde"*, *"Menang 1 ronde"*, *"Keluarkan kombinasi 5 kartu"*) dengan klaim hadiah FeltCoins
- [ ] **2.4** **Leaderboard Mingguan / Musiman & Tier Rank** (*Pemula → Jagoan → Bandar → High Roller → **Raja Meja***) di halaman/modal Papan Peringkat (`GET /api/leaderboard`)

### B. Retensi Lanjutan (Setelah Trafik > 500 WAU)
- [ ] **2.5** Pilihan **Tier Meja Publik** berbasis FeltCoins (Meja Santai, Meja Serius, Meja Sultan)
- [ ] **2.6** **Turnamen Akhir Pekan (*Weekend Cup*)** 16–32 pemain berhadiah Badge & Frame Avatar Musiman

---

## Stage 3 — 4 Mesin Monetisasi Legal (Target: Konversi Bayar 2%–5%)

### A. Etalase Kosmetik & Club Pass (`Phase 3B`)
- [ ] **3.1** **Theme Switcher & 4 Tema Meja CSS Tokens**: Classic Emerald (Gratis) + 3 Tema Premium (*Royal Gold Casino*, *Neon Cyberpunk*, *Meja Warkop Kayu*) + Belakang Kartu custom
- [ ] **3.2** **Toko Kosmetik (`Shop`)**: beli Tema Meja, Pack Stiker Tengil Premium, Frame Avatar, dan Efek Animasi Bomb menggunakan **FeltCoins** maupun **Checkout QRIS**
- [ ] **3.3** **FeltCrew Club Pass (*Host-Halo Effect*)**: cukup 1 Host berlangganan Club Pass (Rp19rb–Rp29rb/bln), seluruh 4 pemain di ruangannya ikut menikmati Tema Meja VIP, badge VIP emas, dan pengalaman bebas iklan
- [ ] **3.4** **Integrasi Pembayaran QRIS / e-Wallet** (endpoint `POST /api/payments/checkout` & `POST /api/payments/webhook` dengan verifikasi signature server-side, siap mode Sandbox → Live saat akun merchant aktif)

### B. Aksi Founder & Monetisasi Tambahan (Non-Coding / Setelah Trafik Tumbuh)
- [ ] **3.5** Daftar & verifikasi akun merchant Payment Gateway Indonesia (**Midtrans** / **Xendit** / **Duitku**) untuk aktifkan QRIS, GoPay, OVO, Dana live
- [ ] **3.6** Aktifkan **Rewarded Video Ads** opsional (*tonton iklan 20d untuk +500 FeltCoins / coba Tema VIP 1 jam* — tanpa banner murahan)
- [ ] **3.7** Paket **B2B Branded Table & Sponsorship Turnamen** (Rp3–15 Juta/event saat MAU > 5.000)

---

## Stage 4 — Ekspansi Multi-Game & *Moat* (`Phase 3C`)

- [ ] **4.1** **Game #2** (pilihan prioritas founder: **Domino Gaple** atau **Capsa Susun**) — engine murni di `src/lib/games/<gameType>/`, UI meja responsif, +Bot, unit test & Playwright E2E, berbagi 1 akun, 1 saldo FeltCoins, & 1 koleksi tema/stiker
- [ ] **4.2** **Game #3** (salah satu yang tersisa: **Capsa Susun** / **Domino Gaple** / **Texas Hold'em Social**)
- [ ] **4.3** Pemilih Game dinamis di Beranda & daftar Ruangan Publik per jenis game

---

## Stage 5 — Scale, Unit Economics & Ekspansi Global

- [ ] **5.1** Dashboard Analitik Founder (DAU/WAU/MAU, Retensi D1/D7, Konversi Bayar, ARPPU)
- [ ] **5.2** Tambah **TURN Server** (mis. Cloudflare Calls / Metered) bila volume Voice Chat lintas jaringan NAT ketat mulai tinggi
- [ ] **5.3** Dukungan **Multi-Bahasa (ID / EN)** untuk pasar global **Big Two** & **Texas Hold'em** di `feltcrew.com`

---

## Catatan Update Harian

| Tanggal | Ringkasan Progres | Stage |
| :--- | :--- | :--- |
| **2027-01-01** | Stage 0 selesai 100% & live (`aa4fe17`): Big Two, Voice Chat WebRTC, Stiker Tengil, Login Opsional OTP/Google + Cloud Winrate, Rebrand FeltCrew, Logo & Favicon WebP (`38 KB` / `4,6 KB`), CI/CD Auto-Deploy Vercel. Roadmap bisnis 5-Stage & backlog Phase 3A–3C dicatat. | Stage 0 → Stage 1 |
