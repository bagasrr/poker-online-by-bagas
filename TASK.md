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

## Phase 1G — Revisi UX: Waiting di Meja Hijau, Countdown, Animasi Shuffle & Bagi Kartu
- [x] **1G.1** Perbarui kontrak `docs/contracts/api-and-realtime.md` (`RoomStatus`: `'starting'`, field `countdownEndsAt` & `serverNow` pada `SanitizedRoomState`; tanpa perubahan skema DB / endpoint baru)
- [x] **1G.2** Perbarui pure engine Capsa Banting (`types.ts`, `engine.ts`) untuk alur `starting` (countdown 3d → shuffle 1,8d → deal 1,2d → `playing`), sembunyikan kartu sebelum shuffle selesai, dan tunda `turnExpiresAt` hingga kartu selesai dibagiin
- [x] **1G.3** Tambahkan unit test Vitest untuk fase countdown/shuffle/deal (`12/12 passed`)
- [x] **1G.4** Pindahkan tampilan waiting/lobby langsung ke dalam meja hijau `GameTable.tsx` (kode ruangan, Salin Kode/Link, Turn Timer, 4 kursi meja, tombol Keluarkan untuk Host, tombol Mulai Permainan) & hapus komponen terpisah `RoomLobby.tsx`
- [x] **1G.5** Tambahkan animasi CSS GPU-accelerated (tanpa library baru) di `globals.css` & `GameTable.tsx`: punggung kartu kasino, countdown `3–2–1`, animasi kocok (*riffle shuffle*), dan animasi bagi 13 kartu berurutan ke 4 kursi (`prefers-reduced-motion` aman)
- [x] **1G.6** Sinkronkan `useRoom.ts` (offset waktu `serverNow` & auto-trigger transisi setelah shuffle selesai) dan perbarui `docs/PRD.md`
- [x] **1G.7** Verifikasi menyeluruh (`test`, `typecheck`, `lint`, `build`, Playwright 4 pemain + inspeksi visual screenshot waiting/countdown/shuffle/deal), `graphify update .`, dan commit Git

---

## Phase 1H — Bot Testing, Animasi Lempar Kartu ke Meja & Kartu Belakang Lawan
- [x] **1H.1** Perbarui kontrak `docs/contracts/api-and-realtime.md`: tambah `isBot?: boolean` pada `SanitizedPlayer`/`PlayerSeatState`, endpoint `POST /api/rooms/[code]/bots` (Host mengisi kursi kosong dengan Bot saat lobby), serta aksi `{ type: 'bot-step' }` pada `POST /api/rooms/[code]/action`
- [x] **1H.2** Implementasi modul AI sederhana server-side `src/lib/games/capsa-banting/bot.ts` (`chooseBotMove`: pembuka wajib `3♦`, Free Turn, balas Single/Pair/Tris/5-kartu terendah yang sah, Bomb vs `2`, atau Pass; aman di serverless Vercel) + unit test Vitest (`bot.test.ts`)
- [x] **1H.3** Implementasi `POST /api/rooms/[code]/bots` & dukungan `{ type: 'bot-step' }` di `POST /api/rooms/[code]/action` (idempotent via optimistic concurrency `version`) + trigger otomatis berjeda ~`900ms` di `useRoom.ts`
- [x] **1H.4** Tambahkan tombol **"+ Isi Bot"** di tengah meja hijau (khusus Host saat `status === 'lobby'` dan pemain `< 4`; Bot tetap bisa dikeluarkan dengan tombol `Keluarkan`)
- [x] **1H.5** Ganti teks jumlah kartu lawan (`"13 kartu"`) dengan **barisan/kipas punggung kartu kasino (`.card-back`)** sesuai sisa kartu asli lawan (responsif nol overflow di `360px`–`1280px`, tetap punya `aria-label` aksesibilitas)
- [x] **1H.6** Tambahkan animasi CSS GPU-accelerated **lempar/taruh kartu ke tengah meja** sesuai arah kursi pengirim (`from-bottom`, `from-left`, `from-top`, `from-right`) + efek dampak khusus saat **Bomb** (`prefers-reduced-motion` aman)
- [x] **1H.7** Verifikasi menyeluruh (`test` 16/16, `typecheck`, `lint`, `build`, **Playwright 1 pemain + 3 Bot** mobile `360×800` & desktop `1280×800` + inspeksi visual screenshot), `graphify update .`, dan commit Git

---

## Phase 1I — Revisi Terpadu: Animasi Bagi Kartu, Tumpukan Kartu Bersinar, `APP_MODE` & Flow Juara 1–4
- [x] **1I.1** Perbarui kontrak `docs/contracts/api-and-realtime.md` & `.env.example`: `APP_MODE=dev|test|prod` (default `prod`), `DEAL_MS=2200`, `tablePile`, `finishOrder`, `finishRank`, `rematchReadyIds`, `appMode`, serta aksi `{ type: 'rematch-ready' }` (dan batasi `POST /api/rooms/[code]/bots` hanya saat `APP_MODE=dev`)
- [x] **1I.2** Tambahkan helper env mode server-side `src/lib/config/appMode.ts` (`'dev' | 'test' | 'prod'`, default `'prod'`) dan terapkan pembatasan Bot & `revealedHand` anti-cheat (Dev boleh intip kartu & pakai Bot; Test & Prod strictly PvP anti-cheat)
- [x] **1I.3** Perbarui engine Capsa Banting (`types.ts`, `engine.ts`) & unit tests: `tablePile` (reset saat Free Turn), flow **Juara 1–4**, oper *Free Turn* searah jarum jam saat pemilik *lastPlay* habis kartu, izin keluar (`leave`) setelah finis / `Udahan`, dan `Ikut Lagi` (`rematch-ready` / Host mulai ulang)
- [x] **1I.4** Perbaiki **animasi pembagian kartu** (`GameTable.tsx`, `globals.css`, `useRoom.ts`): layer kartu terbang di luar `overflow-hidden` oval tengah (gelombang ke 4 kursi), `DEAL_MS=2200ms`, stagger 13 kartu tangan ~`110ms`, promosi tepat di `shuffleEndsAt`
- [x] **1I.5** Render **tumpukan kartu acak alami** di tengah meja (kartu lama tetap terlihat sedikit redup di bawah) + **glow emas berdenyut** pada kartu/kombinasi paling akhir di meja + label kombinasi
- [x] **1I.6** Render **Dev Mode card inspector** (kartu lawan terbuka mini jika `appMode === 'dev'`, badge `DEV`), status menunggu/nonton + tombol **Keluar** bagi pemain yang sudah finis, serta modal akhir ronde **Juara 1–4** dengan tombol **Ikut Lagi** & **Udahan**
- [x] **1I.7** Verifikasi menyeluruh (`test` 16/16, `typecheck`, `lint`, `build`, Playwright `APP_MODE=dev` & `APP_MODE=test` + inspeksi visual screenshot), `graphify update .`, dan commit Git

---

## Phase 1J — Toggle Runtime `DEV` ↔ `TEST` (Tanpa Edit `.env`)
- [x] **1J.1** Perbarui kontrak `docs/contracts/api-and-realtime.md`: tambah endpoint `GET /api/mode` & `POST /api/mode` (terkunci `403` bila env `APP_MODE=prod`/kosong) dan field opsional `canToggleMode?: boolean` pada `SanitizedRoomState`
- [x] **1J.2** Perbarui `src/lib/config/appMode.ts` untuk mendukung override in-memory `globalThis.__pokerModeOverride` khusus saat env dasar `dev` atau `test` (tidak pernah aktif di `prod`) + unit tests (`appMode.test.ts`)
- [x] **1J.3** Buat route `src/app/api/mode/route.ts` + broadcast SSE `version: 0` dan helper `refresh()` di `useRoom.ts` agar kartu lawan & tombol Bot langsung menyesuaikan
- [x] **1J.4** Tambahkan toggle kompak **`DEV | TEST`** (`src/components/ModeToggle.tsx`) di Beranda (`src/app/page.tsx`) dan top bar meja hijau (`src/components/GameTable.tsx`) — tersembunyi otomatis saat `APP_MODE=prod`
- [x] **1J.5** Verifikasi (`test` 18/18, `typecheck`, `lint`, `build`, Playwright toggle `DEV ↔ TEST` + cek `403` saat `APP_MODE=prod`), `graphify update .`, dan commit Git

---

## Phase 1K — Bugfix Pass-Lock Putaran & Bot AI Kombinasi
- [x] **1K.1** Perbaiki bug **pass-lock** di `src/lib/games/capsa-banting/engine.ts` (`applyPlay` wajib mempertahankan `passedSeats` selama putaran masih sama dan melewati pemain yang sudah Pass hingga semua Pass / *Free Turn*)
- [x] **1K.2** Tingkatkan AI Bot di `src/lib/games/capsa-banting/bot.ts` agar saat *Free Turn* maupun pembuka `3♦` aktif mengeluarkan kombinasi (**5-kartu → Tris → Pair → Single**, serta tidak sembarang memecah Pair/Tris saat membalas Single)
- [x] **1K.3** Tambahkan unit test regresi di `engine.test.ts` & `bot.test.ts` (`21/21 passed`), jalankan `typecheck`, `lint`, `build`, Playwright, `graphify update .`, dan commit Git

---

## Phase 1L — Turn Indicator & Countdown Menonjol, Stiker Kombinasi, Sound Effect & Fix Header Mobile Dev Mode
- [x] **1L.1** Buat modul audio ringan browser-native `src/lib/audio/sfx.ts` (Web Audio API chime/card-slap/fanfare/bomb + `speechSynthesis` callout `"Your turn"`, `"Pair 4"`, `"Flush"`, `"Full House"`, dll.) lengkap dengan toggle Mute tersimpan di `localStorage` (`poker_online_muted_v1`)
- [x] **1L.2** Pisahkan baris `<header>` utilitas (`kode`, `R1`, `DEV|TEST`, mute, `Keluar`) dari kursi lawan atas (`topPlayer`) di `src/components/GameTable.tsx` sehingga di mobile mode `DEV` tidak bertumpuk di samping tombol `DEV`
- [x] **1L.3** Tambahkan **banner giliran + countdown besar di tengah atas meja** (di luar oval agar tidak terpotong di `360px`; glow emas saat `"GILIRANMU"`, berubah merah berdenyut saat `≤ 5` detik)
- [x] **1L.4** Tambahkan **stiker animasi kombinasi** (*Pair, Tris, Straight, Flush, Full House, Bomb/Straight Flush*) di atas meja saat kartu mendarat (`anim-sticker-pop`) + sinkronkan trigger suara & mute button
- [x] **1L.5** Verifikasi menyeluruh (`test` 21/21, `typecheck`, `lint`, `build`, Playwright mobile `360×800` & landscape `844×390` mode `DEV` + stiker `FULL HOUSE 2!` di desktop `1280×800`), `graphify update .`, dan commit Git

---

## Phase 1M — Bugfix Stiker & Sound Kombinasi Muncul Ulang Saat Pass
- [x] **1M.1** Perbaiki deduplikasi trigger stiker & sound kombinasi di `src/components/GameTable.tsx` (ganti `state.version` dengan `state.tablePile.length` dan reset `lastPlayedKeyRef` saat `!state.lastPlay`) agar stiker & suara hanya muncul sekali per kartu baru yang dimainkan, tidak mengulang saat pemain lain Pass
- [x] **1M.2** Verifikasi (`test`, `typecheck`, `lint`, `build`), `graphify update .`, dan commit Git

---

## Phase 1N — Push GitHub, Migrasi Supabase Produksi & Deploy Vercel
- [x] **1N.1** Tambah remote `origin` (`https://github.com/bagasrr/poker-online-by-bagas.git`) dan push branch aktif `master`
- [x] **1N.2** Terapkan migrasi `public.rooms` (RLS aktif, 0 policy publik) + migrasi `grant_service_role_rooms` (`service_role` only, `anon`/`authenticated` di-revoke) ke project Supabase **Poker Online** (`hpnxuevtsqcwmkrzmmxb`, region `ap-southeast-1`) via `supabase db push`
- [x] **1N.3** Link project Vercel `poker-online` (terhubung ke GitHub), set 4 env produksi (`APP_MODE=prod`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`), dan deploy via `vercel --prod` (`https://poker-online-pi.vercel.app`)
- [x] **1N.4** Smoke test live produksi (beranda `200`, `APP_MODE=prod` terkunci `403`, buat & gabung room persist di Supabase Postgres, bot terkunci `403`, pembersihan data smoke test)

---

## Phase 2 — Roadmap 3 Gelombang (Big Two UX, Voice Chat, Akun Opsional & Cloud Winrate)

### Phase 2A — Gelombang 1: Rebrand Big Two, Layout Meja Adaptif, Avatar & Stiker Reaksi
- [x] **2A.1** Rebrand seluruh wording user-facing dari *"Capsa Banting"* menjadi **`Big Two`** (`layout.tsx`, `page.tsx`, `room/[code]/page.tsx`, `GameTable.tsx`, `RoundResultModal.tsx`, `docs/`)
- [x] **2A.2** Tambah katalog 8 avatar SVG lucu (Kucing Oren, Kucing Tuxedo, Kucing Kece, Shiba, Panda, Rubah, Burung Hantu, Robot) di `src/lib/social/catalog.ts` + `src/components/PlayerAvatar.tsx`, simpan di `localStorage` dan sertakan di `SanitizedRoomState`
- [x] **2A.3** Desain ulang layout meja adaptif di `GameTable.tsx` (Desktop & Landscape: rel samping kiri-kanan ala Texas Hold'em dengan zona atas lega; HP Portrait: 3 avatar kompak sejajar + oval hijau selebar layar) + Top Stage khusus Banner Combo (`FLUSH!`, `FULL HOUSE!`, `BOMB!`) & Countdown
- [x] **2A.4** Tambah Stiker Reaksi Tengil real-time (`POST /api/rooms/[code]/emote` + Broadcast `room_emote` / SSE + popover 6 stiker + gelembung di avatar + SFX), alarm merah **`1 KARTU!`**, dan mahkota pemegang kendali meja (`👑`)
- [x] **2A.5** Verifikasi (`test` 24/24, `typecheck`, `lint`, `build`, Playwright Desktop `1280×800`, HP Portrait `360×800`, Landscape `844×390`), `graphify update .`, commit, push `master`, dan deploy produksi Vercel

### Phase 2A-Fix — Auto-Inactive AFK (90d), Transfer Host & Daftar Ruangan Publik Aktif
- [x] **2AF.1** Tambah logika lifecycle AFK & transfer Host (`src/lib/rooms/lifecycle.ts`, batas AFK 90d, grace tutup tab 18d, transfer Host sesuai urutan masuk `joinedAt`, auto-kick AFK pada ronde berikutnya, auto-delete ruangan kosong/ditinggalkan)
- [x] **2AF.2** Tambah endpoint `GET /api/rooms` (daftar ruangan publik aktif tanpa bocor kartu/token), field `isPublic` (default Privat) di `POST /api/rooms` & `PATCH /api/rooms/[code]/settings`, serta `{ type: 'ping' }` + `{ type: 'disconnect' }` di `action` & `useRoom.ts`
- [x] **2AF.3** Tambah toggle **Privat | Publik** di Beranda & Lobby meja serta seksi **"Ruangan Publik Aktif"** (auto-refresh 10d + tombol Gabung 1-klik) di `src/app/page.tsx`
- [x] **2AF.4** Tambah unit test `lifecycle.test.ts`, verifikasi (`test` 29/29, `typecheck`, `lint`, `build`, Playwright Desktop & Mobile `360px`), `graphify update .`, commit, push `master`, dan deploy Vercel produksi
- [x] **2AF.5** Aktifkan tombol **`+ Tambah Bot`** di semua mode termasuk `prod` (menambah tepat 1 Bot acak per klik dengan nama & avatar unik, kartu Bot tetap tertutup di `prod`), verifikasi & deploy produksi Vercel
- [x] **2AF.6** Tambah aturan **Bomb vs Single 2 langsung akhiri ronde** (direvisi ke standar Global di 2AF.7)
- [x] **2AF.7** Revisi aturan Bomb ke **Standar Global Big Two** (`Four of a Kind` potong Single `2`, `Straight Flush` potong Single `2` & Pair `2`, lanjut *Free Turn* saat semua Pass) + tambah fitur **Rekomendasi Kartu Otomatis** (kartu naik ter-highlight saat giliranmu, langsung turun seketika bila klik kartu lain, plus tombol **`Saran`**) — commit lokal saja, tunggu konfirmasi user sebelum push ke `master`
- [x] **2AF.8** Tambah halaman **`/about`** (info aplikasi, profil pengembang **Bagas Ramadhan / `bagasrr`**, tautan **KanjiPaham** & **Portfolio**, 4 saluran kontak & sosial media + tombol salin email, serta **Kotak Saran & Laporan Bug** terhubung ke `POST /api/feedback` → tabel Supabase `public.feedback` ber-RLS ketat) — commit lokal, tunggu konfirmasi user sebelum push ke `master`
- [x] **2AF.9** Setup CI/CD auto-deploy Vercel via GitHub Actions (`.github/workflows/deploy-vercel.yml`) untuk push ke `master`/`main` + set secret `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `VERCEL_TOKEN` (terverifikasi sukses live run `53081598687`)

### Phase 2B — Gelombang 2: Voice Chat di Meja (WebRTC Mesh Audio + Supabase Signaling)
- [x] **2B.1** Integrasi WebRTC Mesh Audio-Only di meja (`src/hooks/useVoiceChat.ts`) via Supabase Realtime channel `voice:${roomCode}` (`voice_signal` + Presence) & Google STUN
- [x] **2B.2** Kontrol Voice di `GameTable.tsx`: tombol Gabung Voice (izin mic), Mute/Unmute Mic, Tutup Voice, ring hijau menyala di avatar saat berbicara (VAD lokal), dan mute per-pemain

### Phase 2C — Gelombang 3: Akun Opsional (Email OTP + Google OAuth Ber-Flag Env), Custom Avatar & Cloud Winrate
- [x] **2C.1** Integrasi Supabase Auth opsional dengan feature flag env (`NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED` & `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED`), `useAuth.ts`, `AuthModal.tsx`, dan `ProfileModal.tsx`
- [x] **2C.2** Migrasi tabel `public.profiles` + `public.player_stats` (RLS ketat) + bucket Storage `avatars` (`20270101032456_create_profiles_and_stats.sql`) + endpoint `/api/profile` & `/api/profile/avatar`
- [x] **2C.3** Pencatatan winrate server-side di `store.ts` (`recordServerRoundStats`) untuk akun login + fitur migrasi 1-klik dari `localStorage` (`POST /api/stats/migrate`) + unit test & verifikasi Playwright

### Phase 2D — Rebrand FeltCrew & Redesign Landing Page (Founder Upgrades)
- [x] **2D.1** Rebrand identitas aplikasi ke **`FeltCrew`** (custom SVG favicon `src/app/icon.svg`, metadata OpenGraph/Twitter di `layout.tsx`, halaman `/about`, dan undangan ruangan)
- [x] **2D.2** Redesign landing page (`src/app/page.tsx`): Top Navbar bersih, Hero ringkas + strip keunggulan (`Voice Chat`, `Stiker Tengil`, `Saran Kartu`, `+Bot`), Identity Bar 1-baris + drawer Avatar, conditional Stats Strip (tanpa kotak `0/0/0%` untuk pengguna baru), tab cepat HP (`Buat Meja | Gabung Kode | Publik`), shortcut live meja publik, dan accordion aturan singkat
- [x] **2D.3** Verifikasi (`test`, `typecheck`, `lint`, `build`, Playwright above-the-fold Desktop `1280×800` & Mobile `360×800`), `graphify update .`, dan commit lokal (tunggu konfirmasi push user)
- [x] **2D.4** Konversi logo `Emerald FeltCrew Casino Emblem.png` ke WebP ringan (`public/feltcrew-logo.webp` & `public/feltcrew-icon.webp`) dan pasang di Navbar, halaman `/about`, layar undangan ruangan, serta favicon tab browser & metadata OpenGraph/Twitter + hapus PNG mentah `2,2 MB` + push & verify live Vercel

---

## Phase 3 — Monetisasi & Pertumbuhan Bisnis *Social Casino* (`docs/ROADMAP.md`)

### Phase 3A — Poin 1: Wajib Login Google, Match History, PWA, Share Card, FeltCoins, Daily Streak & Leaderboard
- [x] **3A.1** Tambah **PWA Manifest** (`src/app/manifest.ts`) & konfigurasi *Add to Home Screen* mobile-first
- [x] **3A.2** Tambah fitur **"Bagikan Kartu Hasil Ronde"** di `RoundResultModal` (generate gambar PNG `1080×1350` via HTML5 Canvas dengan peringkat 1–4 & watermark `feltcrew.com`, `navigator.share` + fallback download)
- [x] **3A.3** Migrasi DB Supabase (`20270101042153_phase3_economy_history_shop_orders.sql` diterapkan ke produksi), **Wajib Login Google saat Buat/Gabung Ruangan** (auto-resume `sessionStorage` + penegakan server `401`), **`public.match_history`** + `GET /api/history`, **`FeltCoins` + Daily Streak + Misi Harian** (`POST /api/daily-claim`), & **`GET /api/leaderboard`**
- [x] **3A.4** UI `LeaderboardModal` (Top 20 + Streak + Misi), tab **Riwayat Pertandingan** di `ProfileModal`, unit test `feltcoins.test.ts` & Playwright E2E

### Phase 3B — Poin 2: Etalase Monetisasi (Toko Kosmetik, Tema Meja, Club Pass *Host-Halo* & Midtrans QRIS)
- [x] **3B.1** Katalog Kosmetik & **Theme Switcher** (`src/lib/shop/catalog.ts` + 4 tema `[data-theme]` di `globals.css`): Classic Emerald (Gratis), *Royal Gold Casino*, *Neon Cyberpunk*, *Meja Warkop Kayu*, Efek Bomb, Pack Stiker Sultan, & **FeltCrew Club Pass**
- [x] **3B.2** Tabel `public.user_inventory` & `public.orders` (RLS ketat), `GET/POST /api/shop`, serta **Host-Halo Effect** (`roomTheme` & `hostIsVip` berlaku ke seluruh meja)
- [x] **3B.3** Arsitektur Checkout & Webhook **Midtrans QRIS** (`src/lib/payments/midtrans.ts`, `POST /api/payments/checkout`, `POST /api/payments/webhook` dengan verifikasi SHA-512; Mode Sandbox Demo siap pakai hingga `MIDTRANS_SERVER_KEY` diisi)
- [x] **3B.4** UI `ShopModal`, unit test `midtrans.test.ts`, & verifikasi Playwright Desktop/Mobile

### Phase 3C — Poin 3: Ekspansi Game #2 — Domino Gaple (Multi-Game)
- [x] **3C.1** Bangun pure TypeScript engine **Domino Gaple** (`src/lib/games/domino-gaple/rules.ts` & `engine.ts`: 28 batu CSPRNG, 4×7, Balak `[6|6]`, deadlock Gaple titik terkecil, Bot AI & Saran Batu) + unit test `engine.test.ts`
- [x] **3C.2** Integrasikan `domino-gaple` ke Room Store, API Routes (`start`, `action`), pemilih game di Beranda & Ruangan Publik, serta meja responsif `src/components/DominoTable.tsx`
- [x] **3C.3** Verifikasi penuh (`test` 50/50, `typecheck`, `lint`, `build`, Playwright Desktop & Mobile + live 4-pemain Domino Gaple), `graphify update .` (`731 nodes, 1974 edges`), dan sinkronisasi `docs/ROADMAP.md` & `log.md`

---

## Phase 4 — Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading
- [x] **4.1** Migrasi DB Supabase: `profiles.role` + `profiles.is_lifetime_vip` (upgrade `bagasramadhan239@gmail.com` → Admin + VIP Selamanya), `match_history.has_bots`, `public.site_settings`, `public.cms_stickers`, `public.cms_shop_items`, & bucket Storage `cms-assets` (RLS ketat `service_role` only)
- [x] **4.2** Server CMS & Admin APIs (`/api/config`, `/api/admin/settings`, `/api/admin/stickers`, `/api/admin/shop-items`, `/api/admin/upload`, `/api/admin/overview`, `/api/admin/users`, `/api/admin/rooms/[code]`) dengan `requireAdmin` ketat
- [x] **4.3** Privasi Email 100% di meja & API publik + kecualikan pertandingan vs Bot (`has_bots = true`) dari hitungan Winrate & Leaderboard sambil tetap mencatatnya di `match_history` (terlihat di tab Riwayat dengan badge `vs Bot` / `PvP`)
- [x] **4.4** Bangun Portal Admin **`/admin`** (5 tab: Ringkasan & Sakelar Game, CMS Website, Upload & Kelola Stiker, Toko & Template Berbayar, Pengguna & VIP) + tombol `⚙️ Admin` khusus admin di Navbar
- [x] **4.5** Integrasi live CMS ke Beranda, Meja (`Big Two` & `Domino Gaple` mendukung stiker gambar custom + blokir game nonaktif), serta komponen **Loading Modal & Coin Claim Burst Animation** (`ActionFeedbackOverlay.tsx` + `.anim-modal-pop`)
- [x] **4.6** Unit test, `typecheck`, `lint`, `build`, Playwright Desktop & Mobile (`/`, `/admin`, loading & modal), `graphify update .`, dan sinkronisasi `docs/ROADMAP.md` & `log.md`
- [x] **4.7** Bugfix Voice Chat full-mesh antar sesama non-host (`src/lib/voice/mesh.ts`, `src/hooks/useVoiceChat.ts`): sinyal `hello`/`bye`/`nudge`, buffer `earlyIce`, polite-peer glare rollback, DOM-mounted `<audio>` + autoplay retry, watchdog 3d, dan env opsional `NEXT_PUBLIC_VOICE_ICE_SERVERS`
- [x] **4.8** Tambah mode **Urut: Kombo** (`partitionCardsByCombo` & `sortCardsByCombo` di `combos.ts`, siklus tombol `Nilai → Kembang → Kombo`, pemisah grup halus di Desktop & ringkasan kombo di `GameTable.tsx`, unit test & Playwright Desktop/Mobile)
- [x] **4.9** Integrasi **Google Identity Services (GIS) Popup** + `supabase.auth.signInWithIdToken` (`GoogleSignInButton.tsx`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`) agar layar login Google menampilkan brand **FeltCrew** (bukan `supabase.co`) secara gratis dengan fallback redirect otomatis

### Phase 5 — Desktop 30° Diamond Table, Admin Sidebar + CRUD, Optimasi Query, Infinite Scroll, Kinetic Title, `PAYMENT_ENABLE` & `lucide-react` (Branch `development`)
- [x] **5.1** Buat branch `development` & ubah CI/CD Vercel (`.github/workflows/deploy-vercel.yml`) agar **hanya deploy saat push Git tag `v*`** (bukan merge ke `master`)
- [x] **5.2** Tambah env flag `PAYMENT_ENABLE` (default `false`), enforce `503` di `/api/payments/checkout`, ekspos di `/api/config` & `/api/shop`, serta popup **`"Maaf Pembayaran Belum Tersedia"`** di `ShopModal`
- [x] **5.3** Install **`lucide-react`** & ganti ikon emotikon struktural di Navbar, Beranda, `GameTable`, `DominoTable`, Modal, `/about`, dan `/admin`
- [x] **5.4** Bangun **`KineticGameTitle`** (Split-Flap / Vertical Letter Roll: `POKER BIG TWO` → `POKER TEXAS HOLDEM` → `DOMINO GAPLE`), rapikan Top Navbar dengan menu dropdown ringkas, dan terapkan CTA marketing strategist (`Main Sekarang — Gratis`, `Gabung Meja Publik`, `Buat Meja & Ajak Teman`)
- [x] **5.5** Ubah layout meja **Desktop** (`Big Two` & `Domino Gaple`) menjadi **diamond / persegi miring `30°`** dengan 1 pemain di tiap 4 sisi (mobile tetap ringkas & bebas overflow)
- [x] **5.6** Implementasi **Infinite Scroll** (awal `10`, muat berikutnya saat scroll via `IntersectionObserver`) untuk daftar **Ruangan Publik Aktif**
- [x] **5.7** Optimasi database & query: migrasi index Supabase, caching TTL 30d + invalidasi pada CMS `/api/config`, serta pagination server-side di `/api/admin/{overview,users,stickers,shop-items}`
- [x] **5.8** Redesign **Portal Admin (`/admin`)** menjadi dashboard sidebar profesional (zero emotikon, Bahasa Indonesia formal, client cache, pagination bar) dengan Detail View & form CRUD lengkap untuk CMS Website, Katalog Tema/Toko, dan Koleksi Stiker
- [x] **5.9** Update kontrak docs, unit test, `typecheck`, `lint`, `build`, `graphify update .`, verifikasi Playwright (`1280×800` & `360×800`), dan commit lokal di branch `development`

### Phase 5B — Spectate Ruang Publik, Live Chat, Stiker Viewer & Config Admin (Branch `development`)
- [x] **5B.1** Migrasi DB Supabase (`spectate_enabled`, `live_chat_enabled` di `public.site_settings`) + pembaruan `src/lib/cms/` & `/api/admin/settings`
- [x] **5B.2** Anti-cheat `sanitizeRoomForSpectator` (nol bocoran kartu saat ronde berjalan), `GET /api/rooms/[code]?spectate=1` (wajib login), & daftar ruang publik `canSpectate`
- [x] **5B.3** Broadcast `room_chat` (Supabase Realtime + SSE lokal) & `POST /api/rooms/[code]/chat` (wajib login, validasi teks & kepemilikan stiker berbayar viewer)
- [x] **5B.4** UI `LiveChatPanel`, mode read-only penonton di `GameTable` & `DominoTable`, tombol **`Tonton`** di Beranda & invite page, serta toggle **Mode Menonton** & **Live Chat** di `/admin`
- [x] **5B.5** Unit test, `typecheck`, `lint`, `build`, Playwright E2E, `graphify update .`, update `docs/`, dan commit lokal di `development`

### Phase 5C — Toggle Rekomendasi Kartu & Batu di Admin Dashboard (Default: Mati)
- [x] **5C.1** Migrasi DB Supabase (`card_recommendation_enabled` default `false`), CMS & `/api/admin/settings`, prop `recommendationEnabled` di `GameTable`, `DominoTable`, `page.tsx`, serta sakelar **Rekomendasi Kartu & Batu** di `/admin` + verifikasi unit test, build & Playwright

### Phase 5D — Meja Bulat Simetris (Jam 3, 5, 7, 9) & Badge Peringkat `1st`–`4th`
- [x] **5D.1** Ubah meja **Desktop & Mobile Landscape** (`GameTable.tsx` & `DominoTable.tsx`) menjadi **lingkaran/bundar** dengan 4 kursi simetris searah jarum jam (`jam 3`, `jam 5`, `jam 7`, `jam 9`), avatar menempel border meja (termasuk avatar sendiri `KAMU`), kartu lawan menjauhi border, HUD Timer/Combo bebas di sisi atas, dan badge `1st`–`4th` langsung di avatar — Mobile Portrait tetap utuh

### Phase 5E — Action Callout Pemenang (`1st`–`3rd`) & Emote Tetap Aktif Setelah Menang
- [x] **5E.1** Tambah banner action callout pemenang (`1st Winner!`, `2nd Place!`, `3rd Place!`) + SFX chime halus di `GameTable.tsx` & `sfx.ts` (muncul sekali per pemenang, aman saat refresh/Pass), serta aktifkan kembali tombol & popover stiker/emote di `spectate-bar` saat pemain sudah habis kartu (`iFinished`)

### Phase 5F — Penyederhanaan Hasil Ronde (`WINNER 1st` / `2nd` / `3rd` / `Loser`), Badge `1st`–`LOSER`, & Tombol `"Bagikan Hasil"`
- [x] **5F.1** Seragamkan badge peringkat (`1st`, `2nd`, `3rd`, `LOSER`) di `catalog.ts`, `RoundResultModal.tsx`, `GameTable.tsx`, `DominoTable.tsx`, dan `shareCard.ts`; ubah headline hasil menjadi `WINNER 1st` / `2nd` / `3rd` / `Loser`; sederhanakan tombol share menjadi `"Bagikan Hasil"` (ikon `Share2` Lucide); verifikasi Playwright dengan browser visible (`headless: false`)

### Phase 6 — Meja Desktop Oval Lebar 3D Tilt, Sistem Aset Tema Dinamis (Desktop/Mobile + Auto-WebP), & Tema Personal-Only
- [x] **6.0** Migrasi `cms_shop_items.theme_assets` + default theme `theme-classic-green`, upload aset terstruktur dengan auto-konversi WebP di browser, CRUD Admin drawer (7 slot aset termasuk meja Desktop & Mobile + color picker + live preview), meja desktop/landscape oval lebar dengan 3D `rotateX` tilt (tetap centered, tidak digeser ke atas), tema personal-only per user (hapus Host-Halo), update kontrak docs & panduan prompt aset AI

### Phase 6B — Polish LiveChat, Arah Deal/Shuffle, Margin Kursi Meja, Combo Sort Kanan, Cursor, Tailwind v4 Lint & Panduan Aset Admin
- [x] **6B.1** Naikkan ikon & rapikan kotak LiveChat (mobile kanan ringkas di bawah lawan atas, desktop pojok bawah kanan); perbaiki arah deal/shuffle (mobile `6/11/12/1`, desktop `3/5/7/9`); lebarkan + geser meja desktop sedikit ke atas & beri margin seragam untuk 4 kursi (`3/5/7/9`); tambah global `cursor-pointer`; bersihkan warning ESLint & Tailwind v4 canonical classes; tambah panduan upload + salin prompt AI di `/admin`; balik urutan **Urut: Kombo** sehingga kombo terkuat di kanan

### Phase 7A — Governance, Rating (Opsi A), Payment/Country Gates, Quick-Start UX, Statistik Sesi & Themed Share Card
- [x] **7A.1** Migrasi DB Supabase `20270102000000_phase7a_user_ban_and_coin_adjust.sql` (`is_banned`, `banned_reason`, `banned_at` + partial index)
- [x] **7A.2** Ganti label `RP` → **`Rating`** di seluruh UI + formula skill/WR-driven Opsi A (`1st: +25, 2nd: +10, 3rd: -5, 4th: -15`, Bomb `+5`, floor `0`, bot `0`) + tampilkan `WR %` di Leaderboard & kecualikan user diban
- [x] **7A.3** Tambah env `PAYMENT_AVAILABLE` (fallback `PAYMENT_ENABLE`, default `false`) & `COUNTRY` (default `'ID'`); sembunyikan tombol Toko saat nonaktif, blokir beli (`503`), tetap izinkan `equip`, & tambah tab **Koleksi** di `ProfileModal`
- [x] **7A.4** Portal Admin (`/admin`): tambah kontrol **`± Koin`** & **`Ban` / `Cabut Ban`** (alasan ban + guard `403` lintas API pemain)
- [x] **7A.5** Quick-Start Modal (`"Main Sekarang — Gratis"`) di Beranda + perbaikan tampilan error `GET /api/profile` pada `useAuth.ts`
- [x] **7A.6** Simpan `roundHistory` (`R1..R20`) pada Big Two & Domino Gaple, tambah tab **Statistik Sesi (`R1–RN`)** di `RoundResultModal`, slot aset tema #8 (`shareCardBgImageUrl`), & render **Share Card `1080×1350`** dinamis sesuai tema aktif

### Phase 7B — Pool Koin Meja Publik (All-In Side-Pot) & Rewarded Ads Refill
- [x] **7B.1** Migrasi DB Supabase `20270102010000_phase7b_ad_refill.sql` (`ad_refills jsonb`)
- [x] **7B.2** Engine pure **`settleTablePot`** (`src/lib/economy/pot.ts`) dengan layered All-In side-pots (`75%/25%`, `5%` coin sink, uncontested refund 0% sink) + unit test
- [x] **7B.3** Integrasi `entryStake` (`0 / 100 / 500 / 2.000 FeltCoins`) khusus Meja Publik (badge di list ruang publik, escrow saat mulai PvP, payout saat finis)
- [x] **7B.4** API `POST /api/rewards/ad-refill` (`+100 FeltCoins`, maks `5×/hari` WIB, cooldown `15d`) + modal `RewardedAdModal` (5 detik placeholder siap hubungkan ke Google Ads SDK)

### Phase 7C — Auto-Sinkron Statistik Lokal Saat Login & Pemerataan Jarak 4 Kursi Desktop
- [x] **7C.1** Ganti tombol manual *"Pindahkan Data Lokal"* di Beranda & `ProfileModal` dengan auto-sinkron senyap di `useAuth` saat user login (+ guard `assertNotBanned` di `/api/stats/migrate` & reset `localStorage` setelah sukses)
- [x] **7C.2** Geser kursi 2 (`jam 5`) & kursi 3 (`jam 7`) pada mode desktop (`GameTable.tsx` & `DominoTable.tsx`) mendekat ke arah jam 6 dengan jarak antar-kursi dan jarak ke border meja seragam

### Phase 8 — Design System, Startup-Grade UX/Copy, i18n & Structured API Errors, & Perbaikan Layout Meja/Chat
- [x] **8.1** Buat `docs/DESIGN_SYSTEM.md` & perbarui `AGENTS.md` (wajib patuhi Design System + standar `UX Writing & Copy Standards (Startup Grade)`)
- [x] **8.2** Buat kamus i18n terpusat (`src/lib/i18n/messages.ts`) & registry error API terstruktur `{ code, message, fieldErrors?, traceId }` (`src/lib/errors/catalog.ts` + upgrade `jsonNoStore` untuk semua route API)
- [x] **8.3** Perbaiki Defect #1: seragamkan jarak visual 4 kursi di luar border meja desktop **termasuk 3D rail `box-shadow` skirt 12px** (`GameTable.tsx` & `DominoTable.tsx`)
- [x] **8.4** Perbaiki Defect #2: pindahkan tombol & kotak **Live Chat** ke **sebelah KIRI** pada **Desktop & Mobile**, ubah judul ke `"Live Chat"`, dan rata-kanan status giliran + tombol `Urut` pada desktop
- [x] **8.5** Perbaiki Defect #3: rata kanan penuh teks, badge, tombol `Keluarkan`, & kartu lawan pada kursi sisi kiri (**Player 3 & 4**) di `GameTable.tsx` & `DominoTable.tsx`
- [x] **8.6** Ganti banner teks panjang *"Mode Latihan (vs Bot)..."* di `RoundResultModal.tsx` dengan ikon robot ringkas + hover tooltip `"Tercatat di Riwayat, tidak dihitung ke Winrate PvP"`

### Phase 9 — Grafik Garis Statistik Sesi (Ronde 2+) Berwarna Avatar + Animasi Render
- [x] **9.1** Tambah `lineColor` & `assignPlayerChartColors` di `src/lib/social/catalog.ts` + animasi SVG `.anim-chart-line` / `.anim-chart-dot` di `src/app/globals.css`
- [x] **9.2** Buat `src/components/SessionRankChart.tsx` (Ronde 1 tetap tabel, Ronde 2+ otomatis menjadi line graph animasi dengan avatar, nama, delta posisi & legend interaktif) dan integrasikan ke `RoundResultModal.tsx` + Canvas Line Graph di `shareCard.ts`

### Phase 10 — Perbaikan Bubble Emote Desktop/Mobile, Tab `Terbuka`/`Terkunci` & Pin Favorit
- [x] **10.1** Perbaiki error emote ditelan senyap (`useRoom.ts`), posisikan bubble di atas avatar (`GameTable.tsx` & `DominoTable.tsx`), fallback CMS defensif, dan buat `EmotePicker.tsx` reusable dengan tab `Terbuka`/`Terkunci` + pin favorit ke paling atas (`localStorage`)
- [x] **10.2** Simpan daftar stiker favorit ke Supabase DB (`public.profiles.favorite_emotes text[]`) via `GET/PATCH /api/profile` dengan update optimistik di `useAuth` & sinkron lintas perangkat + rilis `v1.2.0`

### Backlog Lanjutan
- [ ] **Pending (Privat)** Validasi minimum FeltCoins untuk Meja Privat (saat ini di-bypass agar mabar bareng teman tetap bebas; evaluasi ulang saat monetisasi penuh)
- [ ] **4.1** Integrasi Google AdSense / H5 Games Ads SDK ke `RewardedAdModal` & paket B2B Branded Table
- [ ] **4.2** Turnamen Akhir Pekan (*Weekend Cup*) & Tier Meja Publik berbasis FeltCoins
- [ ] **4.3** Multi-Bahasa (`ID / EN`) & TURN Server untuk scale Voice Chat global
- [ ] **6.1** Upgrade visual meja 3D interaktif menggunakan **Three.js** *(pending terakhir)*
