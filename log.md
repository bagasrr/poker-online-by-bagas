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

---

## 2026-12-28 — Usulan Revisi Phase 1G (Waiting di Meja Hijau, Countdown, Shuffle & Bagi Kartu)

### 1. Permintaan User
- Waiting room dipindah langsung ke dalam **meja hijau** (bukan kartu lobby terpisah di luar meja), lengkap dengan tombol **Mulai Permainan**.
- Saat mulai (termasuk rematch), jalankan alur **Countdown → Kocok Kartu (Shuffle) → Bagi Kartu (Deal)** dengan animasi sebelum permainan aktif.

### 2. Rencana & Usulan Perubahan Kontrak
- **Perubahan Kontrak (`docs/contracts/api-and-realtime.md`):**
  - Menambah nilai status `'starting'` pada `RoomStatus` (`'lobby' | 'starting' | 'playing' | 'finished'`).
  - Menambah `countdownEndsAt: number | null` pada state room (untuk alur 3s countdown → 1,8s shuffle → 1,2s deal) dan `serverNow?: number` pada `SanitizedRoomState` untuk sinkronisasi waktu antar perangkat.
  - Tidak ada perubahan tabel database `public.rooms` dan tidak ada endpoint REST baru (transisi otomatis memakai `POST /api/rooms/[code]/action` `{ type: 'timeout' }` yang sudah ada).
- **UI & Engine:** Menyatukan tampilan waiting ke `GameTable.tsx` (hapus `RoomLobby.tsx`), tambah animasi CSS murni (countdown, riffle shuffle dengan punggung kartu kasino, dan deal staggered 13 kartu), tahan timer giliran pertama & pengiriman `myHand` sampai tahap shuffle selesai.
- **Status:** Disetujui user ("gas"). Selesai diimplementasikan & terverifikasi.

### 3. Laporan Penyelesaian Phase 1G
- **Implementasi:**
  - Waiting room dipindah langsung ke meja hijau (`GameTable.tsx`) — menghapus komponen terpisah `RoomLobby.tsx`. 4 posisi kursi meja mengelilingi felt hijau lengkap dengan kode ruangan, Salin Kode/Link, pilihan batas waktu giliran (`20d` / `30d` / `Bebas` / `Tanpa Batas`), tombol `Keluarkan` (Host), dan tombol `Mulai Permainan`.
  - Kontrak & engine diperbarui (`RoomStatus`: `'starting'`, `countdownEndsAt`, `serverNow`, `getIntroPhase` di `types.ts` agar browser-safe) untuk alur **Countdown (3d) → Riffle Shuffle (1,8d) → Deal (1,2d) → Playing**, termasuk saat rematch.
  - Selama countdown & shuffle, `sanitizeRoomForPlayer` menyembunyikan `myHand` (`[]`) dan `cardCount` lawan (`0`); timer giliran pertama baru berjalan setelah kartu selesai dibagikan.
  - Animasi CSS murni di `globals.css`: punggung kartu kasino merah-emas, `countdown-pop` (`3→2→1`), `shuffle-left/mid/right`, `card-deal-in` berurutan untuk 13 kartu, dan kartu menyebar ke 3 kursi lawan (`prefers-reduced-motion` aman).
- **Perbaikan selama verifikasi:**
  - Memindahkan `getIntroPhase` dari `engine.ts` ke `types.ts` agar client bundle tidak menarik `node:crypto`.
  - Memperbaiki `countdown-pop` agar angka langsung `opacity: 1` sejak frame pertama (tidak berkedip kosong).
  - Merapikan tombol `Keluarkan` di bawah nama/status pada `OpponentSeat` dan label `Bebas` di mobile `360px` agar area tengah meja hijau lapang.
- **Hasil Verifikasi:**
  - `npm run test` (Vitest): **12/12 passed**.
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
  - **Playwright 4-Player E2E (`56ZHPW`):** **ALL PHASE 1G CHECKS PASSED** (waiting di meja hijau tanpa overflow di 4 viewport, countdown + anti-cheat hidden hand, shuffle, deal 13 kartu, pembuka `3♦`, reload reconnect, ronde 1 selesai, rematch countdown + pemenang sebelumnya jalan duluan).
  - `graphify update .`: `315 nodes, 668 edges, 13 communities`.

---

## 2026-12-31 — Usulan Revisi Phase 1H (Bot Testing, Animasi Taruh Kartu & Punggung Kartu Lawan)

### 1. Permintaan User
- Menambahkan **Bot** supaya tidak perlu membuka 4 tab/browser terpisah saat testing.
- Menambahkan **animasi penyerahan/lempar kartu ke tengah meja** saat kartu dikeluarkan.
- Mengganti teks angka sisa kartu lawan dengan **tampilan belakang kartu (card back)** seperti di meja asli.

### 2. Rencana & Usulan Perubahan Kontrak
- **Perubahan Kontrak (`docs/contracts/api-and-realtime.md`):**
  - Menambah field opsional `isBot?: boolean` pada `PlayerSeatState` & `SanitizedPlayer`.
  - Menambah endpoint `POST /api/rooms/[code]/bots` (Host mengisi kursi kosong dengan Bot di fase lobby; tanpa perubahan skema DB `public.rooms`).
  - Menambah tipe aksi `{ type: 'bot-step' }` pada `POST /api/rooms/[code]/action` agar giliran Bot dieksekusi server-authoritative secara aman di serverless Vercel (idempotent via optimistic concurrency `version`).
- **UI & Animasi:**
  - Tombol **"+ Isi Bot"** di tengah meja hijau saat lobby (khusus Host, `playerCount < 4`); Bot bisa dikeluarkan via tombol `Keluarkan` yang sudah ada.
  - Kipas punggung kartu (`.card-back`) real-time di tiap kursi lawan menggantikan label angka `"X kartu"` (responsif `360px`–`1280px`, tetap aksesibel lewat `aria-label`).
  - Animasi CSS lempar kartu ke tengah meja sesuai arah kursi pengirim (bawah/kiri/atas/kanan) + efek impact khusus saat Bomb.
- **Status:** Disetujui user ("gas"). Selesai diimplementasikan & terverifikasi (ronde bersama Bot tetap dihitung di statistik `localStorage` lokal).

### 3. Laporan Penyelesaian Phase 1H
- **Implementasi:**
  - Bot AI server-side (`src/lib/games/capsa-banting/bot.ts`) + endpoint `POST /api/rooms/[code]/bots` + aksi `{ type: 'bot-step' }` di `POST /api/rooms/[code]/action` (aman di serverless Vercel, idempotent via optimistic concurrency `version`).
  - Tombol **"+ Isi Bot (X kursi)"** di tengah meja hijau (`GameTable.tsx`) khusus Host saat menunggu (`playerCount < 4`), dan trigger giliran Bot otomatis berjeda ~`900ms` di `useRoom.ts`.
  - Tampilan sisa kartu lawan diganti dengan kipas punggung kartu kasino (`.card-back`) sesuai sisa kartu asli (`aria-label="Sisa X kartu"`), nol overflow di `360×800` & `1280×800`.
  - Animasi lempar/taruh kartu ke tengah meja sesuai arah kursi pengirim (`anim-play-from-bottom/left/top/right`) + efek `anim-bomb-impact` saat Bomb (`prefers-reduced-motion` aman).
- **Hasil Verifikasi:**
  - `npm run test` (Vitest): **16/16 passed** (`engine.test.ts` 12 + `bot.test.ts` 4).
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
  - **Playwright 1 Pemain + 3 Bot** (`WJSWE4` `360×800`, `59GQ68` `1280×800`): **ALL PHASE 1H CHECKS PASSED** (isi 3 Bot 1 klik, 13 punggung kartu lawan tampil tanpa teks `"13 kartu"`, nol overflow, animasi lempar kartu aktif, Bot jalan otomatis).
  - `graphify update .`: `334 nodes, 747 edges, 13 communities`.

---

## 2026-12-31 — Usulan Revisi Phase 1I (Animasi Bagi Kartu & Tumpukan Kartu Bersinar di Meja)

### 1. Permintaan User
- Animasi kocok sudah oke, tetapi **animasi pembagian kartu** belum terlihat jelas — minta dibuat nyata.
- Kartu yang ditaruh di meja **tidak hilang** ketika ditimpa (misal `3♦` dilawan `3♠`, keduanya tetap terlihat di meja dengan posisi sedikit acak alami).
- Kartu/kombinasi **paling akhir di meja** diberi **highlight bersinar** agar semua pemain langsung tahu kartu terakhir apa yang harus dikalahkan.

### 2. Rencana & Usulan Perubahan Kontrak
- **Akar masalah animasi deal sebelumnya:** `deal-fly-*` berada di dalam oval tengah ber-`overflow-hidden` sehingga kartu terpotong, plus `DEAL_MS` terlalu singkat (`1200ms`).
- **Solusi animasi deal:** Naikkan `DEAL_MS` ke `2200ms`, render gelombang kartu `.card-back` yang terbang ke 4 kursi **di atas layer meja penuh (bukan terpotong oval)**, percepat trigger promosi `'starting' -> 'playing'` tepat di `shuffleEndsAt`, dan buat stagger 13 kartu tangan lebih jelas.
- **Perubahan Kontrak (`docs/contracts/api-and-realtime.md`):**
  - Tambah `tablePile: SanitizedLastPlay[]` pada `SanitizedRoomState` (`LastPlay[]` pada `RoomState`). Tidak ada perubahan tabel database maupun endpoint baru.
- **Visual tumpukan kartu:** Kartu sebelumnya ditumpuk dengan rotasi/offset acak deterministik dan sedikit redup di bawah; kombinasi terbaru berada paling atas dengan **glow emas berdenyut** + label kombinasi.
- **Status:** Direvisi & digabung dengan permintaan `APP_MODE` (`dev` | `test` | `prod`) dan flow main sampai Juara 1–4.

---

## 2026-12-31 — Rancangan Terpadu Phase 1I (`APP_MODE`, Flow Juara 1–4, Tumpukan Bersinar & Animasi Deal)

### 1. Permintaan User
- **Posisi kartu di meja:** Ikut rekomendasi (reset tumpukan kartu saat semua pemain aktif Pass / *Free Turn*).
- **Env `APP_MODE` (`dev` | `test` | `prod`):**
  - `dev`: bisa pakai Bot + bisa melihat kartu lawan/Bot lain untuk mempermudah debugging.
  - `test`: harus PvP mengikuti `prod` (tanpa Bot, tanpa intip kartu).
  - `prod`: produksi PvP murni (tanpa Bot, tanpa intip kartu).
- **Flow seperti meja asli:** ketika 1 orang habis kartu (menang), permainan **tetap lanjut** untuk pemain yang tersisa (Juara 1 → 2 → 3 → 4). Pemain yang sudah menang bisa menunggu/menonton atau klik **Keluar**. Saat semua selesai, muncul tombol **Ikut Lagi** atau **Udahan**.
- Minta dirancang terlebih dahulu sebelum dikoding.

### 2. Rancangan & Usulan Perubahan Kontrak
- **Env server-side:** `APP_MODE=dev|test|prod` di `.env.example` (default aman: `'prod'`).
- **Kontrak (`docs/contracts/api-and-realtime.md`):** Tanpa perubahan tabel DB `public.rooms` dan tanpa endpoint baru.
  - Tambah `AppMode = 'dev' | 'test' | 'prod'`, naikkan `DEAL_MS` ke `2200ms`.
  - `RoomState`: tambah `tablePile: LastPlay[]`, `finishOrder: string[]`, `rematchReadyIds: string[]`.
  - `SanitizedPlayer`: tambah `finishRank?: number`, `readyForRematch?: boolean`.
  - `SanitizedRoomState`: tambah `appMode: AppMode`, `tablePile: SanitizedLastPlay[]`, `finishOrder: string[]`, `myFinishRank: number | null`.
  - `POST /api/rooms/[code]/action`: tambah `{ type: 'rematch-ready' }`; perluas `{ type: 'leave' }` agar pemain yang sudah finis atau selesai ronde bisa keluar bersih (dan mengembalikan sisa pemain ke `'lobby'` di meja hijau jika ada yang klik `Udahan`).
  - `POST /api/rooms/[code]/bots`: hanya diizinkan saat `APP_MODE === 'dev'` (`403` pada `test` & `prod`).
- **Status:** Disetujui user ("gas"). Selesai diimplementasikan & terverifikasi di mode `dev` maupun `test`.

### 3. Laporan Penyelesaian Phase 1I
- **Implementasi:**
  - `src/lib/config/appMode.ts` & `.env.example`: konfigurasi env server-side `APP_MODE=dev|test|prod` (default aman: `'prod'`). Mode `dev` mengizinkan Bot & menampilkan kartu terbuka lawan (`DEV` badge); mode `test` & `prod` murni PvP anti-cheat (`403` untuk `/bots`, kartu lawan selalu tertutup).
  - Animasi pembagian kartu (`DEAL_MS=2200ms`): layer `deal-fly-layer` di luar oval `overflow-hidden` menembakkan gelombang kartu `.card-back` ke keempat arah kursi, plus stagger 13 kartu tangan `110ms/kartu`.
  - Tumpukan kartu (`tablePile`): kartu putaran aktif tetap terlihat menumpuk dengan rotasi/offset acak deterministik dan sedikit redup di bawah; kartu/kombinasi paling akhir di atas diberi efek **glow emas berdenyut (`anim-latest-glow`)**. Reset otomatis saat semua pemain aktif Pass (*Free Turn*).
  - Flow meja asli **Juara 1 → 2 → 3 → Terakhir**: ronde terus berjalan setelah pemain pertama habis kartu, melewati pemain yang sudah finis, mengoper *Free Turn* searah jarum jam jika pemilik `lastPlay` sudah habis, bar menonton + tombol **Keluar** bagi yang sudah finis, serta modal akhir ronde dengan peringkat lengkap dan tombol **Ikut Lagi** / **Udahan**.
- **Hasil Verifikasi:**
  - `npm run test` (Vitest): **16/16 passed**.
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
  - **Playwright `APP_MODE=dev`** (`2V2SDN`, `1280×800`): PASSED (deal flying layer ke 4 kursi, kartu lawan terbuka, `tablePile` tumpuk + glow emas, main sampai Juara 1–4 + modal **Ikut Lagi** / **Udahan**).
  - **Playwright `APP_MODE=test`** (`ATQNV8`, `360×800`): PASSED (tanpa badge DEV, tanpa tombol Bot, `403` pada `/bots`, nol bocoran kartu lawan, 13 punggung kartu rapi).
  - `graphify update .`: `351 nodes, 804 edges, 14 communities`.

---

## 2026-12-31 — Usulan Revisi Phase 1J (Toggle `DEV` ↔ `TEST` Tanpa Edit `.env`)

### 1. Permintaan User
- Menambahkan **toggle** di UI untuk berpindah antara mode **`dev`** dan **`test`** tanpa perlu mengedit `.env`.

### 2. Rancangan & Usulan Perubahan Kontrak
- **Keamanan Anti-Cheat:** Toggle **hanya aktif** ketika server berjalan dengan env `APP_MODE=dev` atau `APP_MODE=test`. Saat `APP_MODE=prod` (atau kosong/default produksi), toggle disembunyikan total dan endpoint menolak dengan `403`.
- **Perubahan Kontrak (`docs/contracts/api-and-realtime.md`):**
  - Tambah `GET /api/mode` → `{ mode, canToggle }` dan `POST /api/mode` (`{ mode: 'dev' | 'test' }`).
  - Tambah field opsional `canToggleMode?: boolean` pada `SanitizedRoomState`.
  - Tidak ada perubahan tabel database `public.rooms`.
- **UI:** Switch kompak **`DEV | TEST`** di Beranda dan pojok atas meja hijau; mengubah mode langsung me-refresh state ruangan (kartu lawan terbuka ↔ tertutup, tombol Bot muncul ↔ hilang).
- **Status:** Disetujui user ("gas"). Selesai diimplementasikan & terverifikasi.

### 3. Laporan Penyelesaian Phase 1J
- **Implementasi:**
  - `src/lib/config/appMode.ts` & `src/app/api/mode/route.ts`: endpoint `GET /api/mode` dan `POST /api/mode` dengan override in-memory khusus saat env dasar `APP_MODE=dev` atau `test`. Pada `APP_MODE=prod` / kosong, toggle tidak pernah aktif dan `POST /api/mode` mengembalikan **`403`**.
  - `src/components/ModeToggle.tsx`: switch kompak **`DEV | TEST`** di Beranda dan top bar meja hijau (otomatis tersembunyi di `prod`), langsung memicu refetch state sehingga kartu lawan & tombol Bot berpindah seketika.
- **Hasil Verifikasi:**
  - `npm run test` (Vitest): **18/18 passed** (`engine` 12 + `bot` 4 + `appMode` 2).
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
  - **Playwright:** live toggle `DEV ↔ TEST` di lobby & tengah permainan (`:3000`) PASSED; mode `prod` (`:3001`) menyembunyikan toggle & menolak `POST /api/mode` dengan `403` PASSED.
  - `graphify update .`: `369 nodes, 855 edges, 18 communities`.

---

## 2026-12-31 — Phase 1K (Bugfix Pass-Lock Putaran & Upgrade Bot AI Kombinasi)

### 1. Laporan Bug & Permintaan User
- **Bug:** Setelah pemain memilih **Pass 1×** di sebuah putaran, giliran masih kembali ke pemain tersebut sebelum putaran berakhir (akibat `applyPlay` mengosongkan `passedSeats: []` dan `findNextSeatWithCards` tidak melewati pemain yang sudah Pass).
- **Bot AI:** Bot punya kombinasi kartu tetapi selalu hanya mengeluarkan 1 kartu (*Single*) saat *Free Turn* atau pembuka `3♦`.

### 2. Perbaikan Akar Masalah
- `engine.ts` (`applyPlay`): mempertahankan `passedSeats` selama putaran aktif, melewati kursi di `passedSeats` saat memilih `nextSeat`, dan hanya membersihkan `passedSeats` ketika putaran selesai (*Free Turn* / akhir ronde).
- `bot.ts` (`chooseBotMove`): memprioritaskan kombinasi saat memimpin putaran (`5-kartu` → `Tris` → `Pair` → `Single`, termasuk saat pembuka `3♦`) dan menjaga agar tidak memecah Pair/Tris saat membalas *Single* jika tersedia kartu tunggal lain.

### 3. Hasil Verifikasi
- `npm run test` (Vitest): **21/21 passed** (`engine` 14 + `bot` 5 + `appMode` 2).
- `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
- **Playwright `APP_MODE=dev`** (`1280×800`): PASSED (deal flying, kartu lawan terbuka, `tablePile` + glow emas, full Juara 1–4 + **Ikut Lagi** / **Udahan**).

---

## 2026-12-31 — Usulan Revisi Phase 1L (Turn Spotlight, Stiker Combo, Sound Effect & Fix Mobile Header DEV)

### 1. Permintaan User
- Indikator giliran jalan & countdown masih terlalu kecil/datar di laptop; minta dibuat menonjol di tengah atas meja.
- Tambah **sound effect** saat giliran sendiri (*"your turn"*) dan saat kombinasi keluar (*"PAIR 4"*, *Flush*, *Full House*, *Bomb*, dll.) + **stiker kombinasi** ala kasino.
- Perbaiki layout **mobile mode `DEV`** karena kursi lawan atas (`Bot Citra`) berdempetan dengan tombol `DEV`.

### 2. Rancangan Teknis (Tanpa Perubahan Kontrak / Tanpa Library Baru)
- **Audio native browser (`src/lib/audio/sfx.ts`):** Web Audio API (chime giliran, suara banting kartu, fanfare bertingkat per combo, boom Bomb) + `window.speechSynthesis` (callout `"Your turn"`, `"Pair 4"`, dll.) + tombol mute tersimpan di `localStorage`.
- **Layout header (`GameTable.tsx`):** Memisahkan baris utility header (`roomCode`, `DEV|TEST`, mute, `Keluar`) dari baris kursi lawan atas (`topPlayer`) agar simetris di mobile mode `DEV`.
- **Turn Spotlight:** Banner giliran & lingkaran countdown besar di tengah atas area felt (emas berdenyut saat giliran sendiri, merah saat `≤ 5d`).
- **Stiker Kombinasi:** Pop-up stiker kasino GPU-accelerated (`Pair`, `Tris`, `Straight`, `Flush`, `Full House`, `Four of a Kind / Bomb`, `Straight Flush`).
- **Status:** Disetujui user ("ok gas"). Selesai diimplementasikan & terverifikasi.

### 3. Laporan Penyelesaian Phase 1L
- **Implementasi:**
  - `src/lib/audio/sfx.ts`: audio browser-native via Web Audio API (chime giliran, suara banting kartu, fanfare bertingkat per kombinasi, boom Bomb) + `speechSynthesis` callout (`"Your turn"`, `"Pair 4"`, `"Flush"`, `"Full House"`, `"Bomb!"`) + tombol Mute tersimpan di `localStorage` (`poker_online_muted_v1`).
  - `src/components/GameTable.tsx` & `src/app/globals.css`: memisahkan `<header>` utilitas (`kode`, `R1`, `DEV|TEST`, mute, `Keluar`) dari `OpponentSeat` atas (`Bot Citra`); menambahkan banner **Turn Spotlight + Countdown** menonjol di tengah atas meja (di luar oval agar tidak terpotong di `360px`, glow emas saat giliran sendiri, merah berdenyut saat `≤ 5d`); serta pop-up **stiker animasi kombinasi** kasino (`anim-sticker-pop`).
  - `src/app/room/[code]/page.tsx`: geser toast ke `top-12` agar tidak menutupi tombol `DEV|TEST`.
- **Hasil Verifikasi:**
  - `npm run test` (Vitest): **21/21 passed**.
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
  - **Playwright (`APP_MODE=dev`):** mobile `360×800` & landscape `844×390` nol overflow, `opponent-top` rapi di bawah `<header>`, mute toggle berfungsi, dan stiker **`FULL HOUSE 2!`** terverifikasi di desktop `1280×800`.
  - `graphify update .`: `391 nodes, 910 edges, 14 communities`.

---

## 2026-12-31 — Bugfix Phase 1M (Stiker & Sound Kombinasi Muncul Ulang Saat Pass)

### 1. Laporan Bug User
- Pop-up stiker kombinasi (mis. `"FLUSH"`) dan efek suara ikut muncul ulang ketika pemain lain memilih **Pass**.
- Perilaku yang diharapkan: stiker dan suara hanya muncul **sekali** saat kartu/kombinasi pertama kali dimainkan ke meja, tidak muncul ulang saat Pass, dan baru muncul lagi ketika ada lawan yang mengeluarkan kombinasi baru (mis. `"FULL HOUSE"`).

### 2. Akar Masalah & Perbaikan
- `src/components/GameTable.tsx`: `key` deduplikasi di `useEffect` stiker/suara sebelumnya menyertakan `state.version` (yang ikut naik saat pemain lain Pass meskipun `state.lastPlay` tidak berubah).
- Diganti dengan `state.tablePile.length` (baik di `key` maupun dependency array) karena `tablePile` hanya bertambah saat ada kartu baru yang dimainkan ke meja, dan di-reset ke `[]` saat *Free Turn* / ronde baru. `lastPlayedKeyRef.current` juga di-reset saat `!state.lastPlay`.
- **Hasil Verifikasi:**
  - `npm run test` (Vitest): **21/21 passed** (`appMode` 2 + `bot` 5 + `engine` 14).
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
  - `graphify update .`: `396 nodes, 916 edges, 21 communities`.
- Status: Selesai & terverifikasi.

---

## 2026-12-31 — Phase 1N: Push GitHub, Setup Supabase Produksi & Deploy Vercel

### 1. Keputusan User
- Push repository ke `https://github.com/bagasrr/poker-online-by-bagas.git` pada branch aktif `master`.
- Sambungkan Supabase (Postgres + Realtime Broadcast) sebelum/bersamaan dengan deploy produksi Vercel agar multiplayer antar teman stabil di serverless.
- Set `APP_MODE=prod` di Vercel (PvP murni, tanpa Bot, tanpa tombol toggle `DEV|TEST`).

### 2. Implementasi & Temuan Produksi
- **GitHub:** Remote `origin` ditambahkan dan branch `master` di-push (`ca8ec65`). `.gitignore` diperketat dengan `.vercel/` dan `supabase/.temp/`.
- **Supabase (`Poker Online`, ref `hpnxuevtsqcwmkrzmmxb`, region `ap-southeast-1`):**
  - Push migrasi `20261228000001_create_rooms.sql` (`public.rooms`, `rowsecurity = true`, `policy_count = 0`).
  - Temuan smoke test awal: `POST /api/rooms` mengembalikan `permission denied for table rooms` karena default privileges tabel baru dari login role CLI tidak otomatis memberi grant ke `service_role`.
  - Perbaikan: membuat dan menerapkan migrasi `supabase/migrations/20261231041509_grant_service_role_rooms.sql` (`revoke all ... from anon, authenticated;` + `grant select, insert, update, delete ... to service_role;`).
- **Vercel (`bagas-ramadhan-rusnadis-projects/poker-online`):**
  - Terhubung otomatis ke GitHub `bagasrr/poker-online-by-bagas`.
  - 4 environment variable produksi (`APP_MODE=prod`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` sebagai Secret) diset langsung via CLI tanpa mencetak secret ke log/repo.
  - Deploy produksi sukses (`vercel --prod`): **https://poker-online-pi.vercel.app**.

### 3. Hasil Verifikasi Live Produksi
- `GET https://poker-online-pi.vercel.app/` → `200 OK`
- `GET /api/mode` → `{"mode":"prod","canToggle":false}` & `POST /api/mode` → `403` (terkunci `prod`)
- `POST /api/rooms` → `201` (`appMode: "prod"`), `GET /api/rooms/<code>` → `200`, `POST /api/rooms/<code>/join` → `200` (2 pemain tersimpan di Supabase Postgres + Realtime Broadcast tanpa error di runtime log)
- `POST /api/rooms/<code>/bots` → `403` (Bot nonaktif di `prod`)
- Data room smoke test dibersihkan dari `public.rooms` (`remaining_rows: 0`).

---

## 2026-12-31 — Rencana & Implementasi Phase 2A (Gelombang 1: Big Two, Layout Adaptif, Avatar & Stiker Reaksi)

### 1. Keputusan User (Roadmap 3 Gelombang)
- **Urutan:** Bertahap Gelombang 1 → 2 → 3 (setiap gelombang selesai langsung diuji & deploy ke Vercel).
- **Wording:** Ganti semua label user-facing `"Capsa Banting"` → **`Big Two`**.
- **Layout meja:** **Adaptif** — Desktop & Landscape: rel samping kiri-kanan ala Texas Hold'em dengan zona atas 100% lega untuk Banner Combo (`FLUSH!`, `FULL HOUSE!`, `BOMB!`) & Countdown; HP Portrait: 3 avatar kompak sejajar di atas banner agar oval hijau selebar layar.
- **Gelombang 3 (Login Opsional):** Email OTP + Google OAuth dengan **feature flag di env** agar OTP bisa dinonaktifkan sewaktu-waktu jika kuota gratis terbatas dan fallback mulus ke Google OAuth.

### 2. Implementasi Gelombang 1
- `src/lib/social/catalog.ts` & `__tests__/catalog.test.ts`: 8 avatar preset (3 kucing lucu + 5 hewan/robot) + 6 stiker reaksi tengil + sanitizer & validator.
- `src/components/PlayerAvatar.tsx`: ilustrasi SVG crisp ringan + dukungan `avatarUrl` untuk Gelombang 3 + `AvatarPicker`.
- `src/app/api/rooms/[code]/emote/route.ts`, `src/lib/supabase/server.ts`, `src/app/api/rooms/[code]/events/route.ts`, `src/hooks/useRoom.ts`: stiker reaksi real-time stateless via Supabase Realtime Broadcast (`room_emote`) + SSE lokal dengan cooldown 1,4 detik.
- `src/components/GameTable.tsx` & `PlayingCard.tsx`: layout adaptif Texas Hold'em + Top Stage Banner + gelembung stiker reaksi + alarm merah **`1 KARTU!`** (+ `playLowCardAlertSfx`) + mahkota kendali meja (`👑`) + penyesuaian tinggi khusus landscape `844×390`.
- **Hasil Verifikasi Gelombang 1:**
  - `npm run test` (Vitest): **24/24 passed** (`appMode` 2 + `catalog` 3 + `bot` 5 + `engine` 14).
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
  - **Playwright (`APP_MODE=dev`):**
    - Desktop `1280×800`: wording **Big Two** bersih, 8 avatar tampil, rel samping kiri-kanan rapi, Banner Combo **`STRAIGHT A-5!`** di Top Stage bebas tumpukan kartu, emote `😹 Hahaha!` tampil.
    - Mobile Portrait `360×800`: 3 avatar kompak sejajar di atas, lebar oval hijau penuh `344px`, nol overflow.
    - Mobile Landscape `844×390`: rel samping rapi + kartu tangan & oval bersih tanpa tumpang tindih.
  - `graphify update .`: `449 nodes, 1091 edges, 15 communities`.
- Status: Selesai, terverifikasi, siap push & deploy produksi Vercel.

---

## 2026-12-31 — Phase 2A-Fix: Auto-Inactive Ruangan AFK (90d), Transfer Host & Daftar Ruangan Publik

### 1. Permintaan & Keputusan User
- **Bugfix ruangan tidak aktif:** Jika Host/pemain menutup tab atau browser HP terlalu lama, ruangan otomatis menjadi tidak aktif (batas AFK **90 detik**, grace tutup tab **18 detik**).
- **Aturan AFK saat game berjalan:** Permainan tetap lanjut (pemain AFK ter-skip saat waktunya habis), lalu **pada ronde berikutnya pemain AFK otomatis dikeluarkan** (kembali ke lobby jika `< 4` pemain). Jika Host AFK sebelum atau saat ronde berjalan, hak Host otomatis berpindah ke **pemain aktif yang masuk paling awal setelahnya** (`joinedAt`).
- **Daftar Ruangan Publik:** Tambah daftar ruangan aktif yang bisa di-join publik di Beranda, dengan visibilitas **default Privat** dan toggle pilihan **Publik** saat buat ruangan maupun di lobby.

### 2. Implementasi
- `src/lib/rooms/lifecycle.ts` & `__tests__/lifecycle.test.ts`: logika murni `isPlayerAfk`, `pickNextHostId` (urutan `joinedAt`), `reconcileRoomLifecycle`, dan `pruneAfkForNextRound`.
- `src/lib/rooms/store.ts`: `getRoom` otomatis merekonsiliasi/menghapus ruangan mati; tambah `touchPlayerHeartbeat` (senyap tanpa bump `version`) dan `listPublicRooms` (hanya metadata publik aman).
- `src/app/api/rooms/route.ts`, `settings/route.ts`, `action/route.ts`, `start/route.ts`, `join/route.ts`, `[code]/route.ts`: wire `GET /api/rooms`, `isPublic`, `{ type: 'ping' }`, `{ type: 'disconnect' }`, dan auto-prune AFK saat mulai ronde berikutnya.
- `src/hooks/useRoom.ts`, `src/app/page.tsx`, `src/components/GameTable.tsx`: heartbeat 25d + `pagehide` keepalive beacon, toggle `Privat | Publik`, dan panel **Ruangan Publik Aktif** dengan tombol 1-klik **Gabung**.
- **Hasil Verifikasi Phase 2A-Fix:**
  - `npm run test` (Vitest): **29/29 passed** (`lifecycle` 5 + `catalog` 3 + `appMode` 2 + `bot` 5 + `engine` 14).
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`): **exit 0**.
  - **Playwright:** default Privat tersembunyi dari daftar publik, ubah ke Publik di lobby langsung muncul di **Ruangan Publik Aktif** pada Desktop & Mobile `360px` (nol overflow), tombol 1-klik **Gabung** langsung masuk ke meja yang sama.
  - `graphify update .`: `473 nodes, 1182 edges, 16 communities`.
- Status: Selesai, terverifikasi, siap push & deploy produksi Vercel.

### 3. Tambahan Permintaan User (`+ Tambah Bot` di Produksi — 1 Bot Acak per Klik)
- `src/app/api/rooms/[code]/bots/route.ts`: membuka akses `POST /api/rooms/[code]/bots` untuk Host di semua mode (`prod`, `test`, `dev`), diubah menjadi menambahkan tepat **1 Bot acak per klik** (memilih nama acak dari 12 nama Bot & avatar acak unik yang belum dipakai). Kartu tangan Bot tetap 100% tertutup di mode `prod`/`test`.
- `src/components/GameTable.tsx`: menampilkan tombol **`+ Tambah Bot`** untuk Host di lobby saat kursi `< 4/4` di semua mode.

### 4. Aturan Baru Bomb vs Single 2 (Instant Win Ronde + Global Defuse)
- **Keputusan User:**
  - Hanya **Single `2`** yang di-Bomb memicu kondisi selesai ronde jika tidak di-defuse.
  - **Semua pemain di meja** berhak ikut *Bomb Defuse* dengan Bomb lebih kuat (`passedSeats` di-reset saat Bomb / Bomb Defuse dimainkan); jika semua Pass, **ronde langsung berakhir** dan pelempar Bomb terakhir menjadi **Juara 1 (Pemenang Ronde)**.
  - Mulai sekarang **dilarang push ke `master` / deploy Vercel sebelum konfirmasi user**.
- **Implementasi:** `src/lib/games/capsa-banting/engine.ts`, `__tests__/engine.test.ts` (+3 test skenario Bomb instant-win, Bomb Defuse, dan 5-kartu biasa non-Bomb), `src/app/page.tsx`, `docs/PRD.md`.

### 5. Revisi Aturan Bomb Global & Fitur Rekomendasi Kartu Otomatis (Phase 2AF.7)
- **Keputusan User:**
  - Mengubah aturan Bomb kembali ke **Standar Global Big Two Penuh**: **Four of a Kind (+1)** memotong **Single `2`**, **Straight Flush** memotong **Single `2`** dan **Pair `2`**, dan bila semua Pass lanjut **Free Turn** (bukan instant win ronde).
  - Menambahkan **Rekomendasi Kartu Otomatis** di semua giliran pemain (membalas meja, pembuka `3♦`, maupun *Free Turn*): kartu rekomendasi otomatis ter-highlight naik seperti selected (dengan ring hijau emerald & badge `Saran: ...`), dan **seketika langsung turun** bila pemain memilih kartu lain atau membatalkan, plus tombol kecil **`Saran`** untuk memanggil ulang.
- **Implementasi:** `combos.ts` (`canBeat` Pair 2 oleh Straight Flush), `engine.ts` (Global Free Turn + `cutTwo`), `bot.ts` (export pure `recommendMove`), `PlayingCard.tsx` (`recommended` highlight), `GameTable.tsx` (auto-lift sekali per giliran + instant drop saat klik kartu lain + tombol `Saran`), `engine.test.ts`, `page.tsx`, `docs/PRD.md`.

---

## 2027-01-01 — Phase 2AF.8: Halaman `/about` (Profil Pengembang, Kontak & Kotak Saran)

### 1. Permintaan & Keputusan User
- Menambah halaman `/about` dengan profil **Bagas Ramadhan (`bagasrr`)** diambil dari `https://kanjipaham.vercel.app/info`, tautan **KanjiPaham** & **Portfolio (`www.bagasrr.my.id`)**, 4 kontak sosial (LinkedIn, GitHub, Instagram, Email + tombol salin), serta **Kotak Saran** yang tersimpan aman ke tabel Supabase **`public.feedback`**.

### 2. Implementasi
- `supabase/migrations/20270101024352_create_feedback.sql`: tabel `public.feedback` (`bigint identity`, RLS aktif, 0 policy publik, `service_role` only) — sudah diterapkan ke project Supabase **Poker Online** (`hpnxuevtsqcwmkrzmmxb`).
- `src/lib/feedback/validate.ts`, `__tests__/validate.test.ts`, `src/app/api/feedback/route.ts`: validasi input, cooldown 15d anti-spam, penyimpanan ke Supabase Postgres (fallback in-memory lokal).
- `src/app/about/page.tsx` & `src/app/page.tsx`: halaman `/about` mobile-first bertema Classic Casino Dark Green + link `Tentang & Saran` di Beranda.
- **Hasil Verifikasi:** `npm run test` (**34/34 passed**), `typecheck`, `lint`, `build` (`next@15.5.31`) exit 0; Playwright Desktop `1280×800` & Mobile `360×800` nol overflow + form Kotak Saran terverifikasi; `graphify update .` (`503 nodes, 1236 edges, 20 communities`). Commit lokal (menunggu konfirmasi user sebelum push ke `master`).

---

## 2027-01-01 — Phase 2AF.9: Setup Auto-Deploy Vercel via GitHub Actions (`master` & `main`)
- **Kebutuhan:** Koneksi lokal ke `api.vercel.com` sedang timeout dan Vercel GitHub App belum aktif di repo; user meminta setup auto-deploy saat push ke `master`/`main`.
- **Implementasi:** Membuat `.github/workflows/deploy-vercel.yml` (menjalankan `npm run test && typecheck && lint` lalu `vercel pull/build/deploy --prod` di runner GitHub), serta mengisi secret `VERCEL_ORG_ID` dan `VERCEL_PROJECT_ID` via `gh secret set`. Menunggu user mengisi `VERCEL_TOKEN` sekali di Terminal lalu konfirmasi push ke `master`.
- **Verifikasi:** Setelah `VERCEL_TOKEN` diisi, push `b359e71` memicu run `53081598687` sukses dalam 1m 5d; `/about` (`200 OK`) & `POST /api/feedback` (`201 OK`) terverifikasi live.

---

## 2027-01-01 — Phase 2B & 2C (Gelombang 2: Voice Chat + Gelombang 3: Login Opsional, Custom Avatar & Cloud Winrate)
- **Implementasi Gelombang 2 (Voice Chat):**
  - `src/hooks/useVoiceChat.ts`: WebRTC Mesh Audio-Only via Supabase Realtime (`voice:${roomCode}` Presence + Broadcast `voice_signal`) + Google STUN + VAD lokal (`AnalyserNode`) untuk ring hijau menyala saat bicara.
  - `src/components/GameTable.tsx` & `src/app/room/[code]/page.tsx`: tombol `🎙️ Voice`, Mute/Unmute Mic, Tutup Voice, ring suara hijau di avatar, dan tombol mute per-pemain pada tiap lawan yang aktif di voice.
- **Implementasi Gelombang 3 (Akun Opsional & Cloud Winrate):**
  - Migrasi `supabase/migrations/20270101032456_create_profiles_and_stats.sql` (`public.profiles`, `public.player_stats`, bucket Storage `avatars`, RLS ketat `service_role` only) — sudah diterapkan ke project Supabase **Poker Online**.
  - `src/lib/config/authFlags.ts`: feature flag env `NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED` & `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED`.
  - `src/lib/account/server.ts`, `src/app/api/profile/route.ts`, `src/app/api/profile/avatar/route.ts`, `src/app/api/stats/migrate/route.ts`, `src/lib/rooms/store.ts`: autentikasi server-side (`supabase.auth.getUser(jwt)`), profil + unggah foto custom (maks. 2 MB), pencatatan winrate otomatis server-side saat ronde selesai, dan migrasi 1-klik dari `localStorage`.
  - `src/hooks/useAuth.ts`, `src/components/AuthModal.tsx`, `src/components/ProfileModal.tsx`, `src/app/page.tsx`, `src/components/RoundResultModal.tsx`: UI Login opsional (Google OAuth + Email OTP 6 digit) & kelola profil/statistik cloud.
- **Hasil Verifikasi:** `npm run test` (**40/40 passed**), `typecheck`, `lint`, `build` (`next@15.5.31`) exit 0; Playwright Desktop `1280×800` & Mobile `360×800` nol overflow + endpoint `/api/profile`, `/api/profile/avatar`, `/api/stats/migrate` ketat `401` tanpa sesi; `graphify update .` (`579 nodes, 1464 edges, 36 communities`). Commit lokal (menunggu konfirmasi user sebelum push ke `master`).

---

## 2027-01-01 — Phase 2D: Rebrand ke `FeltCrew` & Redesign Landing Page (5 Founder Upgrades)
- **Keputusan User:** Memilih nama brand **`FeltCrew`** (`feltcrew.com` terverifikasi belum terdaftar via Verisign RDAP) dan menyetujui 5 perbaikan landing page.
- **Implementasi:**
  - `src/app/icon.svg`, `src/app/layout.tsx`, `src/app/about/page.tsx`, `src/app/room/[code]/page.tsx`: favicon SVG sekop emas `FeltCrew` + metadata OpenGraph/Twitter + konsistensi copy brand.
  - `src/app/page.tsx`: Top Navbar bersih, Hero ringkas + strip keunggulan, Identity Bar 1 baris dengan drawer Avatar opsional, conditional Stats Bar (tidak memakan layar untuk pengunjung baru `0 main`), tab cepat HP (`Buat Meja | Gabung Kode | Publik`), live shortcut meja publik, dan accordion aturan singkat.
- **Hasil Verifikasi:** `npm run test` (**40/40 passed**), `typecheck`, `lint`, `build` (`next@15.5.31`) exit 0; Playwright Desktop `1280×800` (`Buat Ruangan` bottom `587px <= 800px`, nol overflow, `stats-bar` tersembunyi untuk tamu baru, drawer avatar berfungsi) & Mobile `360×800` (`Buat Ruangan` bottom `707px <= 800px`, nol overflow, tab cepat HP rapi); inspeksi visual screenshot Desktop & Mobile bersih; `graphify update .` (`582 nodes, 1467 edges, 33 communities`). Commit lokal (menunggu konfirmasi user sebelum push ke `master`).
- **Update Logo & Favicon WebP (2D.4):** Mengonversi `public/Emerald FeltCrew Casino Emblem.png` (`2,2 MB`) via `sharp` (sudah terpasang) menjadi `public/feltcrew-logo.webp` (`480×320`, `38 KB`, tepi di-feather halus) dan `public/feltcrew-icon.webp` (`128×128`, `4,6 KB`, badge emerald sudut membulat untuk tab browser terang maupun gelap); menghapus `src/app/icon.svg`, memasang `metadataBase`, `icons`, `openGraph.images`, `twitter.images` di `src/app/layout.tsx`, serta menampilkan logo WebP di `src/app/page.tsx`, `src/app/about/page.tsx`, dan `src/app/room/[code]/page.tsx`. Terverifikasi `test` 40/40, `typecheck`, `lint`, `build` (tanpa warning), `graphify update .`, serta Playwright (`<link rel="icon" href="/feltcrew-icon.webp" type="image/webp">` `200 OK`, logo loaded & visual Desktop/Mobile/`/about` bersih). File PNG mentah dihapus (`aa4fe17`), seluruh 4 commit di-push ke `origin/master`, dan auto-deploy Vercel (run `53085479311`) sukses & terverifikasi live.

---

## 2027-01-01 — Roadmap Bisnis Social Casino 5-Stage & Proposal Kontrak Phase 3A–3C

### 1. Permintaan User
- Mencatat rencana strategi bisnis *Social Casino* (100% legal tanpa *cash-out*) sebagai checklist harian yang bisa dipantau tiap kali membuka AI (menunjukkan stage saat ini dan item yang belum selesai).
- Melanjutkan coding untuk 3 poin eksekusi:
  - **Phase 3A:** PWA + Kartu Share Hasil Ronde + `FeltCoins`, Daily Streak, Misi Harian & Leaderboard Mingguan.
  - **Phase 3B:** Toko Kosmetik (Tema Meja, Pack Stiker, Efek Bomb), FeltCrew Club Pass (*Host-Halo*), & Checkout QRIS.
  - **Phase 3C:** Game #2 Multi-Game (**Domino Gaple** atau **Capsa Susun**).

### 2. Persetujuan User & Implementasi Penuh Phase 3A + 3B + 3C
- **Keputusan User:**
  1. Wajib Login Google saat klik **Buat Ruangan / Gabung Ruangan** (auto-resume setelah redirect) + rekap penuh **Riwayat Pertandingan (`public.match_history`)**.
  2. Payment Gateway QRIS: **Midtrans (QRIS / GoPay / OVO / Dana)** mulai mode Sandbox Demo hingga `MIDTRANS_SERVER_KEY` live diisi.
  3. Game #2 Multi-Game: **Domino Gaple** (4 pemain × 7 batu).
- **Migrasi Supabase Diterapkan ke Produksi (`Poker Online`, `hpnxuevtsqcwmkrzmmxb`):**
  - `supabase/migrations/20270101042153_phase3_economy_history_shop_orders.sql`: memperluas `public.profiles` + membuat `public.match_history`, `public.user_inventory`, dan `public.orders` (seluruh 5 tabel terverifikasi `rowsecurity = true`, zero policy publik, `service_role` only).
- **Implementasi:**
  - **Phase 3A:** `src/app/manifest.ts`, `src/lib/social/shareCard.ts`, `src/lib/auth/pendingAction.ts`, `src/lib/economy/feltcoins.ts` (`__tests__/feltcoins.test.ts`), `src/app/api/daily-claim/route.ts`, `src/app/api/leaderboard/route.ts`, `src/app/api/history/route.ts`, `LeaderboardModal.tsx`, tab Riwayat di `ProfileModal.tsx`, tombol Share di `RoundResultModal.tsx`, dan gerbang login Google di `page.tsx`, `room/[code]/page.tsx`, `api/rooms/route.ts`, `api/rooms/[code]/join/route.ts`.
  - **Phase 3B:** `src/lib/shop/catalog.ts`, `src/lib/payments/midtrans.ts` (`__tests__/midtrans.test.ts`), `src/app/api/shop/route.ts`, `src/app/api/payments/checkout/route.ts`, `src/app/api/payments/webhook/route.ts`, `ShopModal.tsx`, 4 tema CSS di `globals.css`, dan *Host-Halo Effect* (`roomTheme` & `hostIsVip`).
  - **Phase 3C:** `src/lib/games/domino-gaple/rules.ts`, `engine.ts` (`__tests__/engine.test.ts`), dispatch di `start/route.ts` & `action/route.ts`, `DominoTable.tsx`, dan pemilih game di `page.tsx`.
- **Hasil Verifikasi:**
  - `npm run test` (Vitest): **50/50 passed** (11 file test).
  - `npm run typecheck`, `npm run lint`, `npm run build` (`next@15.5.31`, 0 warning): **exit 0**.
  - **Playwright E2E + Inspeksi Visual:** `/manifest.webmanifest` `200 OK`; endpoint sensitif (`/api/history`, `/api/daily-claim`, `/api/shop` POST, `/api/payments/checkout`) ketat `401` tanpa sesi; Home Desktop (`ctaBottom: 660 <= 800`), Home Mobile `360×800` (`ctaBottom: 738 <= 800`), `ShopModal`, `LeaderboardModal`, dan live meja **Domino Gaple** (4 pemain + 3 Bot + 7 batu) semua nol overflow dan visual bersih.
  - `graphify update .`: `731 nodes, 1974 edges, 35 communities`.
- **Status:** Committed lokal di `master` (menunggu konfirmasi user sebelum push ke `origin/master`).

---

## 2027-01-01 — Phase 4: Super-Admin Lifetime VIP, Portal Admin CMS (`/admin`), Privasi Email, Bot-Winrate Guard & Animasi Loading

### 1. Permintaan & Persetujuan User
- Upgrade akun `bagasramadhan239@gmail.com` menjadi **Admin + VIP Selamanya**.
- Bangun Portal Admin `/admin` untuk CMS website, upload stiker berbayar/gratis, atur template toko berbayar, kelola pengguna/VIP, dan **sakelar aktif/nonaktif game yang berjalan**.
- Pastikan **email pemain tetap privat** di meja (hanya `nickname` yang terlihat).
- Pertandingan **vs Bot** tetap dicatat di Riwayat (`match_history.has_bots = true`), tetapi **tidak dihitung ke Winrate / Leaderboard PvP**.
- Tambah **loading animation / modal box** dan animasi klaim koin saat fetch/POST/klaim hadiah.

### 2. Implementasi & Verifikasi
- **Migrasi Supabase Produksi (`20270101055214_phase4_admin_cms_lifetime_vip_and_bot_flag.sql`):** sudah diterapkan ke `Poker Online` (`hpnxuevtsqcwmkrzmmxb`); `bagasramadhan239@gmail.com` terverifikasi `role = 'admin'`, `is_lifetime_vip = true`, `club_pass_until = '2099-12-31 23:59:59+00'`, serta seluruh 5 tabel baru/terubah (`cms_shop_items`, `cms_stickers`, `match_history`, `profiles`, `site_settings`) terverifikasi `rowsecurity = true`.
- **Server & API:** `src/lib/cms/types.ts`, `src/lib/cms/server.ts`, `src/app/api/config/route.ts`, `src/app/api/admin/{overview,settings,stickers,shop-items,upload,users}/route.ts`, `src/app/api/admin/rooms/[code]/route.ts`, `requireAdmin` (verifikasi `401` sebelum cek DB, dan cek `profiles.role === 'admin'`), `shouldCountForWinrate` di `src/lib/account/server.ts`, dan pembaruan `/api/rooms`, `/api/rooms/[code]/emote`, `/api/shop`, `/api/payments/{checkout,webhook}`.
- **UI & Animasi:** `src/app/admin/page.tsx` (5 tab), `src/components/ActionFeedbackOverlay.tsx` (`LoadingModalOverlay`, `RewardBurstModal`, `InlineSpinner`), `.anim-modal-pop` & `.anim-coin-burst` di `globals.css`, serta integrasi CMS live & stiker gambar di `page.tsx`, `room/[code]/page.tsx`, `GameTable.tsx`, `DominoTable.tsx`, `LeaderboardModal.tsx`, `ShopModal.tsx`, `ProfileModal.tsx`, `RoundResultModal.tsx`, dan `AuthModal.tsx`.
- **Hasil Verifikasi:** `npm run test` (**52/52 passed**, 12 file test termasuk `privacy.test.ts`), `typecheck`, `lint`, `build` (**0 warning**), `graphify update .` (`801 nodes, 2257 edges, 44 communities`); Playwright E2E (`/api/config` `200 OK` dengan 10 stiker & 7 item toko; **seluruh 11 endpoint admin ketat `401`** tanpa sesi; Desktop & Mobile `/` dan `/admin` guard nol overflow).
- **Status:** Committed lokal di `master` (menunggu konfirmasi user sebelum push ke `origin/master`).

---

## 2027-01-01 — Bugfix Voice Chat Full-Mesh (Non-Host Hanya Terhubung ke Host)

### 1. Laporan Bug & Akar Masalah
- **Gejala:** Saat open mic, Host bisa terhubung dengan suara semua pemain, tetapi pemain non-host hanya bisa mendengar/ngobrol dengan Host saja (tidak saling terhubung ke sesama non-host).
- **Akar Masalah (`src/hooks/useVoiceChat.ts`):**
  1. Offer hanya dikirim **satu kali** saat `presence: sync`. Saat pemain C baru subscribe, offer dari pemain B sering terkirim lebih dulu dan terbuang; karena `peersRef.current.has(C)` sudah `true`, B tidak pernah mengirim ulang.
  2. ICE candidate yang tiba sebelum `offer` langsung dibuang (`if (!entry) return;`).
  3. Tidak ada *glare rollback* dan tidak ada watchdog retry bila koneksi macet di `connecting`.
  4. Elemen `<audio>` dibuat di memori tanpa dipasang ke DOM dan tidak di-retry `play()` saat interaksi user bila browser memblokir autoplay peer ke-2/ke-3.
  5. Hanya memakai 2 STUN Google tanpa slot env TURN relay untuk jaringan 4G/5G CGNAT ketat.

### 2. Perbaikan & Verifikasi
- `src/lib/voice/mesh.ts` + `__tests__/mesh.test.ts`: helper murni `parseIceServers` (4 STUN default + dukungan JSON `NEXT_PUBLIC_VOICE_ICE_SERVERS`), `isInitiator`, dan `computeMeshActions`.
- `src/hooks/useVoiceChat.ts`: sinyal `hello`/`bye`/`nudge` + `knownPeersRef`, buffer `earlyIceRef` (maks. 50/peer), *polite-peer glare rollback*, hidden `<div data-voice-audio-root>` di `document.body` + retry `play()` saat `pointerdown`, watchdog retry **3 detik**, dan `oniceconnectionstatechange` recovery.
- `.env.example`: dokumentasi env opsional `NEXT_PUBLIC_VOICE_ICE_SERVERS` untuk TURN server bila dua pemain berada di belakang symmetric NAT/CGNAT seluler.
- **Hasil Verifikasi:** `npm run test` (**55/55 passed**, 13 file test), `typecheck`, `lint`, `build` (**0 warning**), dan `graphify update .` (`811 nodes, 2285 edges, 45 communities`).
- **Status:** Committed lokal di `master` (menunggu konfirmasi user sebelum push ke `origin/master`).

---

## 2027-01-01 — Fitur Urut Kartu by Kombo (`Urut: Kombo`) di Big Two

### 1. Permintaan User
- Menambahkan opsi pengurutan kartu di tangan berdasarkan kombinasi (`Urut: Kombo`).

### 2. Implementasi & Verifikasi
- `src/lib/games/capsa-banting/combos.ts`: menambah helper murni `partitionCardsByCombo` & `sortCardsByCombo` — mengekstrak kombo 5 kartu terkuat terlebih dahulu (*Straight Flush > Four of a Kind > Full House > Flush > Straight*; untuk *Four of a Kind / Full House* memilih *kicker* terendah agar kartu tinggi seperti `A`/`2` tetap bebas), lalu *Tris*, *Pair*, dan sisa *Single* menaik.
- `src/components/GameTable.tsx`: memperluas tombol `sort-mode-btn` menjadi siklus **`Urut: Nilai` → `Urut: Kembang` → `Urut: Kombo`**, memberi jarak halus antar grup di Desktop (`md:-ml-2`, jarak HP `360px` tetap rapat agar 13 kartu tidak meluber), dan menampilkan ringkasan kombo terdeteksi di baris atas tangan saat mode `Kombo` aktif.
- `src/lib/games/capsa-banting/__tests__/engine.test.ts`: menambah 3 unit test untuk pengelompokan 5-kartu/kicker terendah, Tris/Pair terpisah, dan tangan tanpa kombo/kosong.
- **Hasil Verifikasi:** `npm run test` (**58/58 passed**, 13 file test), `typecheck`, `lint`, `build` (**0 warning**), `graphify update .` (`820 nodes, 2319 edges, 47 communities`); Playwright Desktop `1280×800` & Mobile `360×800` (siklus `Urut: Nilai → Kembang → Kombo`, 13 kartu rapi & nol overflow, inspeksi screenshot bersih — contoh live mengelompokkan Straight A–5, Pair 8, Pair 9, lalu Single).
- **Status:** Committed lokal di `master` (menunggu konfirmasi user sebelum push ke `origin/master`).

---

## 2027-01-01 — Google Sign-In Popup (`Google Identity Services` + `signInWithIdToken`) untuk Branding `FeltCrew`

### 1. Permintaan User
- Menghilangkan tulisan domain `supabase.co` di halaman login Google dengan opsi 1 (gratis, popup Google Identity Services langsung dari domain web sendiri).

### 2. Implementasi & Verifikasi
- `src/lib/config/authFlags.ts` + `__tests__/authFlags.test.ts`: menambah `googleClientId` dari env `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- `src/hooks/useAuth.ts`: menambah `signInWithGoogleIdToken(idToken, rawNonce)` memakai `supabase.auth.signInWithIdToken({ provider: 'google', token, nonce })`.
- `src/components/GoogleSignInButton.tsx`: memuat `https://accounts.google.com/gsi/client` sekali, membuat nonce kriptografi (`crypto.getRandomValues` + SHA-256), menampilkan popup login resmi Google berbahasa Indonesia, dan fallback otomatis ke redirect OAuth jika `NEXT_PUBLIC_GOOGLE_CLIENT_ID` belum di-set atau script terblokir ad-blocker.
- `src/components/AuthModal.tsx`, `src/app/page.tsx`, `src/app/room/[code]/page.tsx`, `src/app/admin/page.tsx`: menghubungkan `GoogleSignInButton` & `signInWithGoogleIdToken`.
- `.env.example`: dokumentasi `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- **Hasil Verifikasi:** `npm run test` (**59/59 passed**, 13 file test), `typecheck`, `lint`, `build` (**0 warning**), dan `graphify update .` (`831 nodes, 2342 edges, 43 communities`).
- **Status:** Committed lokal di `master` (menunggu konfirmasi user sebelum push ke `origin/master`).

---

## 2027-01-01 — Rencana & Persetujuan Phase 5 (12-Item Upgrade di Branch `development`)

### 1. Permintaan User (12 Poin)
1. Meja desktop berbentuk diamond/persegi miring `30°` dengan 1 pemain di tiap sisi (mobile tetap aman).
2. Redesign `/admin` dengan sidebar dashboard profesional (minim emotikon, wording formal Bahasa Indonesia).
3. Detail View & CRUD form lengkap untuk setiap tema/produk, stiker, dan CMS website di `/admin`.
4. Optimasi fetching data: caching, database indexing, dan server-side pagination di `/admin`.
5. Infinite scroll untuk daftar **Ruangan Publik Aktif** (awal `10`, muat lagi saat scroll).
6. Audit homepage & CTA marketing strategist + judul animasi **Split-Flap / Vertical Letter Roll** (`POKER BIG TWO` → `POKER TEXAS HOLDEM` → `DOMINO GAPLE` tanpa `POKER`).
7. Env flag `PAYMENT_ENABLE` (default `false`); bila `false` tampilkan popup **`"Maaf Pembayaran Belum Tersedia"`**.
8. Rapikan Top Navbar agar tidak penuh tombol.
9. Audit UI/UX & ganti ikon emotikon struktural dengan React icons (**`lucide-react`**).
10. Gunakan branch **`development`** (buat dari `master`).
11. Pipeline Vercel hanya terpicu saat push Git tag **`v*`** (bukan merge ke `master`).
12. Upgrade visual 3D **Three.js** dicatat sebagai item backlog pending terakhir.

### 2. Konfirmasi User
- Menyetujui seluruh rancangan & CTA rekomendasi marketing strategist (`Main Sekarang — Gratis`, `Gabung Meja Publik`, `Buat Meja & Ajak Teman`).
- Memilih **`lucide-react`** untuk library ikon.
- Menyetujui pola tag deploy **`v*`**.
- Meminta `public/Emerald FeltCrew Casino Emblem.png` **tidak dihapus** (tetap disimpan).
- Status: **Selesai & Terverifikasi di branch `development`** (Commit #1 lokal).

### 3. Laporan Penyelesaian Phase 5
- **Migrasi Supabase Produksi (`20270101160000_phase5_indexes_and_query_optimization.sql`):** berhasil diterapkan ke `Poker Online` (`hpnxuevtsqcwmkrzmmxb`) menambah index pagination untuk `rooms`, `profiles`, `cms_stickers`, `cms_shop_items`, dan `orders`.
- **Implementasi Utama:** `.github/workflows/deploy-vercel.yml` (tag-only `v*`), `lucide-react`, `isPaymentEnabled()` + `ShopModal` `payment-unavailable-modal` (di luar `backdrop-blur-sm` parent), `KineticGameTitle` + `flap-roll`, navbar menu dropdown + CTA marketing strategist, meja desktop **diamond `30°`** (`GameTable.tsx` & `DominoTable.tsx` dengan layer felt mobile terpisah), infinite scroll `listPublicRoomsPaginated` (`offset`, `limit=10`, `total`, `hasMore`), TTL cache + `invalidateCmsCache()` + `Cache-Control: s-maxage=30` di `/api/config`, pagination admin (`src/lib/admin/pagination.ts`), serta redesign `/admin` sidebar dashboard + `AdminCrudDrawers.tsx` (zero emotikon).
- **Verifikasi:** `npm run test` (**64/64 passed**, 14 file), `typecheck`, `lint`, `next build` (**0 warning**), Playwright Desktop `1280×800` & Mobile `360×800` (**0 console error, 0 overflow**, `rotate: 30deg` terverifikasi visual di Big Two & Domino Gaple, infinite scroll `10→12`, popup `"Maaf Pembayaran Belum Tersedia"` jernih, seluruh 5 endpoint admin `401`).

---

## 2027-01-01 — Phase 5B: Spectate Ruang Publik, Live Chat, Stiker Berbayar Viewer & Config Admin

### 1. Permintaan & Persetujuan User
1. Fitur **Spectate** untuk ruang publik (viewer hanya lihat kartu di meja, nol bocoran kartu pemain) + toggle di `/admin`.
2. Fitur **Live Chat** di ruang publik (viewer bisa komentar & stiker) + toggle di `/admin`.
3. Viewer bisa kirim **stiker yang dimiliki/dibayar**.
4. **Wajib login Google** untuk Spectate & Live Chat (`poin 2 harus login semua`).
5. Panduan setup custom domain **`feltcreq.com`** di Vercel (konfirmasi ejaan domain `feltcreq.com` vs `feltcrew.com` sebelum perubahan konfigurasi domain).

### 2. Implementasi & Verifikasi
- **Migrasi Supabase Produksi (`20270101170000_phase5b_spectate_and_live_chat.sql`):** berhasil diterapkan menambah `spectate_enabled` & `live_chat_enabled` pada `public.site_settings`.
- **Server & Realtime:** `sanitizeRoomForSpectator` (ketat menyembunyikan kartu tangan selama ronde berjalan bahkan pada `APP_MODE=dev`), `listPublicRoomsPaginated` (`includeSpectatable`), `GET /api/rooms/[code]?spectate=1` (wajib login), `subscribeLocalChat` & `broadcastRoomChat` (`room_chat` stateless Broadcast + SSE), serta `POST /api/rooms/[code]/chat` (wajib login, validasi `1–160` char, cooldown `1500ms`, verifikasi kepemilikan stiker berbayar via `user_inventory` / VIP).
- **UI:** `src/components/LiveChatPanel.tsx`, mode read-only penonton di `GameTable.tsx` & `DominoTable.tsx`, tombol **`Tonton`** & badge **`Sedang Main`** di Beranda & invite page, auto-resume `pending.type === 'spectate'`, serta sakelar **Mode Menonton** & **Live Chat** di `/admin`.
- **Verifikasi:** `npm run test` (**67/67 passed**, 15 file termasuk `phase5b.test.ts`), `typecheck`, `lint`, `next build` (**0 error, 0 warning**), `graphify update .` (`896 nodes, 2596 edges, 45 communities`), Playwright Desktop `1280×800` & Mobile `360×800` (`antiCheatNoRevealedHand: true`, `paidStickerUnauthStatus: 401`, `emptyTextStatus: 400`, pesan + stiker gratis tampil real-time, **0 console error, 0 overflow**, screenshot bersih).
- **Status:** Committed lokal di branch `development` (belum push/tag).

---

## 2027-01-01 — Konfirmasi Domain `feltcrew.com` & Push Branch `development`

- User mengonfirmasi domain produksi adalah **`feltcrew.com`** dan menyetujui push branch **`development`** ke GitHub.
- Memperbarui fallback `metadataBase` di `src/app/layout.tsx` dan `NEXT_PUBLIC_SITE_URL` di `.env.example` menjadi `https://feltcrew.com`.
- Push **hanya** ke `origin/development` (tidak menyentuh `master` dan tidak membuat tag `v*` dulu).

---

## 2027-01-01 — Phase 5C (Toggle Rekomendasi Kartu & Batu, Default: Mati) & Rilis Tag `v1.0.0`

- **Migrasi Supabase Produksi (`20270101171500_phase5c_card_recommendation_toggle.sql`):** berhasil diterapkan menambah `card_recommendation_enabled boolean not null default false` pada `public.site_settings`.
- **Implementasi:** `src/lib/cms/types.ts`, `src/lib/cms/server.ts`, `src/app/api/admin/settings/route.ts`, `src/app/room/[code]/page.tsx`, `src/components/GameTable.tsx` (guard auto-lift, tombol `Saran`, & badge `pass-hint`), `src/components/DominoTable.tsx` (guard `recommended`), `src/app/page.tsx` (sembunyikan chip `"Saran Kartu"` saat mati), dan `src/app/admin/page.tsx` (toggle di Ringkasan & CMS).
- **Verifikasi:** `npm run test` (**68/68 passed**, 15 file), `typecheck`, `lint`, `next build` (**0 error, 0 warning**), `graphify update .` (`903 nodes, 2615 edges, 51 communities`), Playwright (`defaultRecommendationEnabled: false`, `recDominoRingCount: 0`, `consoleErrors: []`).
- **Rilis:** User menyetujui push + Git tag **`v1.0.0`** dari `development` untuk memicu deploy produksi Vercel via GitHub Actions tag-only workflow.

---

## 2027-01-01 — Phase 5D: Meja Bulat Simetris (`jam 3, 5, 7, 9`) & Badge `1st`–`4th`

- **Permintaan User:** Mengganti meja desktop & mobile landscape menjadi **lingkaran/bundar** dengan 4 kursi simetris searah jarum jam (`jam 3, 5, 7, 9`), avatar (termasuk avatar sendiri) menempel tepat di border meja, list kartu lawan mengarah menjauhi border, HUD Combo Callout (`FLUSH!`, `FULL HOUSE!`, dll.) & Turn Timer bebas di sisi atas tanpa menutup avatar, dan badge **`1st` / `2nd` / `3rd` / `4th`** langsung di avatar saat kartu habis. Mobile portrait tetap utuh.
- **Implementasi:** `TableRimSeat` & circular table `data-testid="round-table-surface"` di `src/components/GameTable.tsx` dan `src/components/DominoTable.tsx`.
- **Verifikasi Playwright (bundle terisolasi `.next-verify`, agar tidak bentrok dengan `next dev` port `3000`):**
  - Desktop `1280×800`: meja `356×356` exact circle, `gap3: 10px`, `gap9: 10px`, `midYDiff39: 0px`, `topDiff57: 0px`, `scrollWidth: 1280`, `footerBottom: 788`, `consoleErrors: []`.
  - Mobile Landscape `844×390`: `round-table-surface` aktif & `mobile-opponent-strip` tersembunyi, `scrollWidth: 844`, `consoleErrors: []`.
  - Mobile Portrait `360×800`: `mobile-opponent-strip` aktif & `round-table-surface` tersembunyi, `scrollWidth: 360`, `consoleErrors: []`.
- **Status:** Committed lokal di branch `development` (menunggu konfirmasi user sebelum push/tag rilis baru).

---

## 2027-01-01 — Phase 5E: Action Callout Pemenang (`1st`–`3rd`) & Emote Tetap Aktif Setelah Menang

- **Permintaan User:** Menampilkan action callout saat ada pemain finis (`1st Winner!`, `2nd Place!`, `3rd Place!`), serta tetap mengaktifkan pengiriman stiker/emote untuk pemain yang sudah habis kartunya. Instruksi Git eksplisit: **jangan di-push dulu** (menunggu review user).
- **Implementasi:**
  - `src/lib/audio/sfx.ts`: menambah `playFinishRankSfx(rank)` (chime emas/perak/perunggu halus, mengikuti status mute).
  - `src/components/GameTable.tsx`: menambah `finishCalloutMeta` & state `winnerCallout` dengan `announcedFinishRef` (muncul sekali per pemenang peringkat 1–3 per ronde, dilewati pada reload/reconnect, direset saat lobby/starting/ganti ronde, durasi `2600ms`, prioritas utama di `top-stage-banner`).
  - `src/components/GameTable.tsx`: mengekstrak `renderEmoteControl('left' | 'right')` dan memasangnya di `spectate-bar` (`iFinished`) tepat di samping tombol `Keluar`. Ditambah fix mobile 2 baris (`static sm:relative` pada wrapper kanan + `relative` pada `spectate-bar`) agar `emote-picker` tidak terpotong di sisi kiri pada layar `360px`.
  - Backend `/api/rooms/[code]/emote` tidak perlu diubah karena sudah mengizinkan semua pemain di ruangan termasuk yang sudah finis.
- **Verifikasi:**
  - `npm run test` (**68/68 passed**, 15 file), `typecheck`, `lint` (**0 error, 0 warning**), `graphify update .` (`912 nodes, 2635 edges, 55 communities`).
  - Playwright (bundle terisolasi `.next-verify`, dibersihkan setelah selesai) lolos di 3 viewport dengan `consoleErrors: 0`, `pageErrors: 0`, `overflowX: false`, `overlap: 0` terhadap `round-table-surface`, `emote-toggle` aktif di `spectate-bar`, `emote-picker` di dalam layar, `POST /api/rooms/[code]/emote` `200`, `emote-bubble-*` tampil, callout `1ST WINNER!` & `2ND PLACE!` muncul, badge `1st` tampil di border meja, dan `Pass` tidak memicu ulang callout:
    - Desktop `1280×800` (`6ET4SU`): `Citra — 1ST WINNER!`, `Bagas — 2ND PLACE!`, `calloutBottom: 94`, `tableTop: 224`, `overlap: 0`.
    - Mobile Portrait `360×800` (`AM2M24`): `Dedi — 1ST WINNER!`, `Bagas — 2ND PLACE!`, `overflowX: false`.
    - Mobile Landscape `844×390` (`UAN8V4`): `Bagas — 1ST WINNER!`, `Budi — 2ND PLACE!`, `calloutBottom: 69`, `tableTop: 100`, `overlap: 0`.
- **Status:** Committed lokal di branch `development` (belum push/tag, menunggu review user).

---

## 2027-01-01 — Phase 5F: Penyederhanaan Hasil Ronde, Badge `1st`–`LOSER`, & Tombol `"Bagikan Hasil"`

- **Permintaan User:** Ubah tombol share menjadi **`Bagikan Hasil`**, ganti headline hasil dari `"Selamat, Kamu Juara 1!"` menjadi **`WINNER 1st` / `2nd` / `3rd` / `Loser`**, seragamkan badge peringkat dengan yang di meja (`1st`, `2nd`, `3rd`, **`LOSER`**), serta jalankan Playwright dengan browser terlihat (`headless: false`) untuk pengujian kali ini.
- **Implementasi:**
  - `src/lib/social/catalog.ts`: menambah helper tunggal `RANK_BADGE_LABELS`, `RANK_BADGE_CLASSES`, dan `getRankBadge(rank)`.
  - `src/components/RoundResultModal.tsx`: headline `WINNER 1st` / `2nd` / `3rd` / `Loser`, label statistik `Menang`, ikon Lucide `Bot` & `Share2`, badge `1st`–`LOSER` (`data-testid="result-rank-badge-*"`), tombol share `"Bagikan Hasil"`, catatan rematch `(1st)`.
  - `src/components/GameTable.tsx`: hapus `RANK_LABELS`/`ORDINAL_LABELS` duplikat, pakai `getRankBadge` di `TableRimSeat`, `OpponentSeat`, dan `spectate-bar` (`Kamu Finis` + badge).
  - `src/components/DominoTable.tsx` & `src/lib/social/shareCard.ts`: pakai `getRankBadge` / `RANK_BADGE_LABELS` yang sama.
- **Verifikasi:**
  - `npm run test` (**68/68 passed**, 15 file), `typecheck`, `lint` (**0 error, 0 warning**), `graphify update .` (`913 nodes, 2649 edges, 60 communities`).
  - Playwright visible browser (`headless: false, slowMo: 100`, bundle terisolasi `.next-verify`, dibersihkan setelah selesai):
    - Desktop `1280×800` (`BKPCVB`): headline **`WINNER 1st`**, badges `["1st","2nd","3rd","LOSER"]`, share button **`Bagikan Hasil`**, `overflowX: false`, `consoleErrors: 0`.
    - Mobile `360×800` (`YC22M7`): headline **`Loser`**, badges `["1st","2nd","3rd","LOSER"]`, share button **`Bagikan Hasil`**, `overflowX: false`, `consoleErrors: 0`.
- **Status:** Committed lokal di branch `development` (belum push/tag, menunggu review user).

---

## 2027-01-01 — Rilis `v1.1.0` (`development` → `master` + Tag `v1.1.0`)

- **Permintaan User:** `"gas commit semua ke dev, merge ke main, tagging"`. Catatan: branch utama repo ini adalah `master` (tidak ada branch `main`).
- **Commit tambahan di `development`:** `src/lib/games/capsa-banting/engine.ts` (`Juara 1:` → `Winner:` pada `lastActionText` saat ronde selesai; `68/68` unit test, `typecheck`, `lint` 0 error).
- **Release Scope (`v1.0.0` → `v1.1.0`):** Meja bulat simetris (`jam 3, 5, 7, 9`), action callout pemenang (`1ST WINNER!` / `2ND PLACE!` / `3RD PLACE!`) + emote tetap aktif setelah menang, dan penyederhanaan modal hasil (`WINNER 1st` / `2nd` / `3rd` / `Loser`, badge `1st`–`LOSER`, tombol `"Bagikan Hasil"`).

---

## 2027-01-01 — Phase 6: Meja Oval Lebar 3D Tilt, Aset Tema Dinamis (Desktop/Mobile + Auto-WebP), & Tema Personal-Only

- **Persetujuan User:**
  1. Meja desktop & mobile landscape diubah ke **oval lebar + 3D tilt ke belakang/atas (`rotateX(20deg)`)**, **tanpa** digeser ke atas (tetap centered).
  2. Semua slot aset tema dibuatkan folder upload terstruktur + slot **terpisah untuk Meja Desktop & Meja Mobile** + auto-konversi WebP saat upload.
  3. Migrasi DB `cms_shop_items.theme_assets`, penghapusan Host-Halo (tema **personal-only** per user), & panduan prompt AI untuk aset tema default disetujui.
- **Migrasi Supabase Produksi:** `supabase/migrations/20270101190000_phase6_theme_assets.sql` berhasil diterapkan via `supabase db push --remote --yes` (menambah `theme_assets jsonb`, melonggarkan `price_idr >= 0`, menyisipkan `theme-classic-green`, memperbarui deskripsi `club-pass-30d`).
- **Implementasi:**
  - Helpers & katalog: `src/lib/shop/catalog.ts` (`THEME_ASSET_SLOTS`, `THEME_COLOR_SLOTS`, `sanitizeThemeAssets`, dynamic `sanitizeTableTheme` & `canEquipTheme`), `src/lib/media/toWebp.ts`, `src/lib/theme/applyTheme.ts`.
  - Backend: `src/lib/cms/server.ts`, `src/app/api/admin/upload/route.ts` (whitelist folder + 2 MB untuk `themes/*`), `src/app/api/admin/shop-items/route.ts` (proteksi hapus `theme-classic-green`), `src/app/api/shop/route.ts`.
  - UI: `src/app/globals.css`, `src/app/room/[code]/page.tsx` (personal-only), `src/app/page.tsx`, `src/components/ShopModal.tsx` (thumbnail preview + hapus `HOST-HALO EFFECT`), `src/components/GameTable.tsx` & `src/components/DominoTable.tsx` (oval lebar `620×296`, `table-3d-body` `rotateX(20deg)`, `casino-table-desktop`/`casino-table-mobile`, `theme-action-banner`, `theme-avatar-frame`).
  - Admin: `src/components/admin/AdminCrudDrawers.tsx` & `src/app/admin/page.tsx` (live preview toggle Desktop/Mobile, 7 upload slots WebP, 7 color picker fallback).
  - Docs: `docs/THEME_ASSET_PROMPTS.md` & `docs/contracts/api-and-realtime.md`.
- **Verifikasi:**
  - `npm run test` (**71/71 passed**, 16 file termasuk `phase6.test.ts`), `typecheck`, `lint` (**0 error**, 0 warning di kode app), `graphify update .` (`944 nodes, 2716 edges, 63 communities`).
  - Playwright headless (`.next-verify`, sudah dibersihkan):
    - `bigtwo-desktop-1280x800` (`KPPXQB`): `620×296` (`aspect: 2.09`), `matrix3d` `rotateX(20deg)`, `seat5FooterOverlap: 0`, `seat7FooterOverlap: 0`, `tableTopOverlap: 0`, `overflowX: false`, `consoleErrors: 0`.
    - `domino-desktop-1280x800` (`4SUSYA`): `620×296` (`aspect: 2.09`), `matrix3d`, `overlap: 0`, `overflowX: false`, `consoleErrors: 0`.
    - `bigtwo-landscape-844x390` (`2NEJ4H`): `290×140` (`aspect: 2.07`), `matrix3d`, `seat5FooterOverlap: 0`, `seat7FooterOverlap: 0`, `overflowX: false`, `consoleErrors: 0`.
    - `bigtwo-mobile-360x800` (`D3F8HC`): `overflowX: false`, `consoleErrors: 0`.
- **Status:** Committed lokal di branch `development` (belum push/tag, menunggu review user).




---

## 2027-01-02 — Phase 6B: LiveChat, Arah Deal/Shuffle, Margin Kursi, Urut Kombo Kanan, Cursor, Tailwind v4 Lint, Panduan Aset Admin & Strict Plan Rule

- **Permintaan & Persetujuan User:**
  1. Naikkan posisi ikon LiveChat di mobile agar tidak menutup tombol `Urut`.
  2. Kotak LiveChat mobile ringkas di sisi kanan (tanpa menutup lawan atas), desktop di pojok kanan bawah (bebas overlap kursi `jam 5` & kartu tangan).
  3. Perbaiki arah animasi deal/shuffle: mobile `6/11/12/1`, desktop & landscape `3/5/7/9`.
  4. Lebarkan + geser sedikit ke atas meja desktop (`+16px × +12px`, `md:-translate-y-2.5 lg:-translate-y-3`) dengan margin seragam untuk 4 kursi (`3/5/7/9`).
  5. Global `cursor-pointer` untuk semua tombol/elemen interaktif.
  6. Bersihkan warning ESLint & kanonisasi 492 kelas Tailwind v4 di 21 file.
  7. Tambah panduan upload aset & tombol `Salin Prompt` AI di drawer Admin (Tema & Stiker).
  8. Balik urutan **Urut: Kombo** sehingga kombo terkuat selalu di sebelah **kanan** (Singles → Pair → Tris → 5-card combos).
  9. Perketat aturan poin 7 di `AGENTS.md` (**Strict Plan -> Confirm -> Implement**, tanpa auto-coding).
- **Verifikasi:**
  - `npm run test` (**71/71 passed**, 16 file), `typecheck`, `lint` (**0 error, 0 warning**), `graphify update .`.
  - Playwright (`.next-verify`, dibersihkan setelah selesai):
    - Desktop `1280×800`: `cursor: pointer`, `Urut: Kombo` (`Pair 7 • Flush ♥` di kanan), seluruh 4 kursi di luar elips meja (`normDist: 1.006 / 1.176`), `footerOverlap: 0`, kotak LiveChat `232×220` di `x=1036, y=524` (`0px` overlap terhadap `seat-5` & `hand-tray`), `consoleErrors: 0`.
    - Mobile Portrait `360×800`: `toggleBottom: 588 < sortTop: 613`, `chatBox: 248×250` di `x=102, y=296` (`oppBottom: 112`), `overflowX: false`, `consoleErrors: 0`.
    - Mobile Landscape `844×390`: `overflowX: false`, `consoleErrors: 0` *(catatan minor: di layar landscape pendek `844×390`, pil `Live Chat` masih bersinggungan dengan tombol `Urut: Nilai`; belum diubah karena di luar scope ACC)*.
- **Status:** Committed lokal di branch `development` (belum push/tag, menunggu review user).


---

## 2027-01-02 — Persetujuan & Rencana Eksekusi Phase 7A + Phase 7B

- **Keputusan User (`/plan`):**
  - Menyetujui **1 platform terpadu (`FeltCrew`, `COUNTRY=ID`)** — Meja Privat bypass saldo minimum (dicatat sebagai pending di `TASK.md`), Meja Publik mendukung `entryStake`.
  - **Formula Rating: Opsi A (Skill/WR-driven)** (`1st: +25, 2nd: +10, 3rd: -5, 4th: -15`, Bomb `+5`, floor `0`, vs-Bot `0` + tampilkan `WR %` di Leaderboard).
  - **Instruksi Eksekusi:** `"rating gw pilih opsi A, kedua lngsung aja semuanya"` — menyetujui **Phase 7A + Phase 7B sekaligus** termasuk kedua migrasi DB (`is_banned`, `banned_reason`, `banned_at` + partial index, dan `ad_refills`) dan seluruh perubahan kontrak API.
  - **Git Scope:** Commit lokal di branch `development` (tidak push/merge/tag tanpa instruksi eksplisit).

### Laporan Penyelesaian Phase 7A + Phase 7B
- **Migrasi Supabase Produksi (`hpnxuevtsqcwmkrzmmxb`):** berhasil diterapkan via `supabase db push --remote --yes`:
  - `20270102000000_phase7a_user_ban_and_coin_adjust.sql` (`is_banned`, `banned_reason`, `banned_at` + partial index `idx_profiles_banned`)
  - `20270102010000_phase7b_ad_refill.sql` (`ad_refills jsonb`)
- **Verifikasi:**
  - `npm run test` (**80/80 passed**, 17 file termasuk `phase7.test.ts` & `feltcoins.test.ts` Opsi A)
  - `npm run typecheck` (exit 0)
  - `npm run lint` (exit 0, 0 warning)
  - `graphify update .` (`993 nodes, 2940 edges, 57 communities`)
  - `next build` terisolasi `.next-verify` (exit 0, dibersihkan setelah selesai)
  - Playwright headless (`1280×800` & `360×800`): `shopVisible: false`, `mobileShopVisible: false`, `hasRpLabel: false`, `mobileOverflow: false`, `stakeBadgeVisible: true`, `configPaymentAvailable: false`, `configCountry: "ID"`, `adRefillUnauthStatus: 401`, `adminUsersUnauthStatus: 401`, `r1Done: true`, `r2Done: true`, `sessionTabVisible: true`, `downloadFilename: "feltcrew-ronde-2-32VL7D.png"`. Zero runtime/page errors.
- **Catatan Pending:** Validasi minimum FeltCoins untuk Meja Privat dicatat di `TASK.md` sebagai pending (saat ini di-bypass). Login Google lokal tinggal mengisi `SUPABASE_SERVICE_ROLE_KEY` pada `.env.local` (error `503` kini tampil jelas di UI).
- **Status Git:** Committed lokal di branch `development` (belum push/merge/tag).


---

## 2027-01-02 — Phase 7C: Auto-Sinkron Data Lokal Saat Login & Pemerataan Jarak 4 Kursi Desktop

- **Persetujuan User:** `"ada satu lagi untuk kursi 2 dan 3 pada mode desktop tolong untuk di move closer to arah jam 6, dan gw mau ke 4 kursi punya jarak yang sama. dann gas code"`
- **Perubahan:**
  1. Menghapus tombol manual `"Pindahkan X Data Lokal"` di Beranda & `"Pindahkan ke Akun"` di `ProfileModal`; diganti auto-sinkron senyap di `useAuth` saat login + reset statistik lokal setelah sukses + guard `assertNotBanned` di `POST /api/stats/migrate`.
  2. Menggeser kursi 2 (`clock-seat-5`) & kursi 3 (`clock-seat-7`) mendekat ke arah jam 6 pada `GameTable.tsx` & `DominoTable.tsx` dengan jarak antar-kursi & jarak ke border meja seragam.
- **Verifikasi Phase 7C:**
  - `npm run test` (**80/80 passed**), `tsc --noEmit` (exit 0), `eslint` (exit 0, 0 warning), `graphify update .`.
  - Playwright (`1280×800` & `844×390`): `hasManualMigrateBtn: false`, `errors: []`, `overflowX: false`, `overlapFooterPx: 0`, `overlapHandPx: 0`.
  - **Big Two & Domino Gaple Desktop (`1280×800`):** `gapFromRailPx` exact **`17px / 17px / 17px / 17px`** pada keempat kursi; `chordDist`: `9↔7: 269px`, `7↔5: 254px`, `5↔3: 269px`.
  - **Big Two Landscape (`844×390`):** `gapFromRailPx` `17px / 11px / 11px / 15px` (nol overlap border meja); `chordDist`: `9↔7: 127px`, `7↔5: 116px`, `5↔3: 134px`.
- **Status Git:** Committed lokal di branch `development` (belum push/merge/tag).


---

## 2027-01-02 — Persetujuan Phase 8 (Design System, Startup UX Copy, i18n & Structured API Errors, & Layout Fixes)

- **Keputusan User:**
  1. Buat `docs/DESIGN_SYSTEM.md` & wajibkan di `AGENTS.md` (+ tambahkan standar `UX Writing & Copy Standards (Startup Grade)`).
  2. Live Chat di **sebelah KIRI** untuk **Desktop DAN Mobile**; judul disederhanakan menjadi **`"Live Chat"`**.
  3. **Opsi 2** dipilih: bangun kamus i18n terpusat (`src/lib/i18n/messages.ts`) & kontrak error API terstruktur `{ code, message, fieldErrors?, traceId }` (+ alias `error: message` agar 100% kompatibel mundur).
  4. Banner panjang *"Mode Latihan (vs Bot) — Tercatat di Riwayat, tidak dihitung ke Winrate PvP"* diganti **ikon robot** ringkas dengan hover tooltip `"Tercatat di Riwayat, tidak dihitung ke Winrate PvP"`.
  5. Perbaiki seluruh 3 defect desktop (jarak visual kursi 2 & 3 termasuk skirt 3D 12px, overlap Live Chat vs tombol `Urut`, dan alignment rata kanan untuk Player 3 & 4).
- **Verifikasi Phase 8:**
  - `npm run test` (**84/84 passed**, 18 file termasuk `src/lib/errors/__tests__/catalog.test.ts`).
  - `npm run typecheck` (exit 0), `npm run lint` (exit 0, 0 warning), `graphify update .` (`1027 nodes, 3010 edges, 57 communities`).
  - `next build` terisolasi `.next-verify` (exit 0, dibersihkan setelah selesai).
  - **Playwright (`1280×800` & `360×800`, Public Big Two room + Live Chat OPEN + Round 1 finished):**
    - Structured API error (`POST /api/rooms` `{ nickname: 'a' }`): `400` `{ code: "VALIDATION_ERROR", message: "Nama panggilan minimal 2 karakter.", error: "...", traceId: "fc-88e316ff" }`.
    - Desktop `1280×800`: `visualGapFromSkirtPx` exact **`17px / 17px / 17px / 17px`** pada keempat kursi (termasuk skirt 3D `12px`); `textAlign`: kursi `3` & `5` = `left`, kursi `7` & `9` = `right`; `chatTitle: "Live Chat"`; Live Chat bottom-left (`left: 12..244`), status + `Urut` bottom-right (`left: 1060..1262`), `chatPanelVsSort: 0`, `chatPanelVsSeat7: 0`, `chatToggleVsSort: 0`, `overflowX: false`.
    - Mobile `360×800`: Live Chat left (`left: 10`), `chatPanelVsSort: 0`, `chatToggleVsSort: 0`, `chatPanelVsOppStrip: 0`, `overflowX: false`.
    - `RoundResultModal`: `practice-bot-badge` (ikon Robot) `visible: true`, `title`/`aria-label`/`tooltipText`: `"Tercatat di Riwayat, tidak dihitung ke Winrate PvP"`.
- **Status Git:** Committed lokal di branch `development` (belum push/merge/tag).


---

## 2027-01-02 — Phase 9: Grafik Garis Statistik Sesi (Ronde 2+) Berwarna Avatar + Animasi

- **Persetujuan User:** `"oke gas"` untuk mengimplementasikan grafik garis animasi (`SessionRankChart`) untuk Ronde 2+ (Ronde 1 tetap tabel) lengkap dengan warna mengikuti avatar, legenda avatar + nama, dan render grafik pada gambar PNG `Bagikan Hasil`.
- **Verifikasi Phase 9:**
  - `npm run test` (**85/85 passed**, 18 file termasuk unit test `assignPlayerChartColors` di `catalog.test.ts`).
  - `npm run typecheck` (exit 0), `npm run lint` (exit 0, 0 warning), `graphify update .` (`1038 nodes, 3046 edges, 73 communities`).
  - `next build` terisolasi `.next-verify` (exit 0, dibersihkan setelah selesai).
  - **Playwright (`1280×800` & `360×800`):**
    - Ronde 1: `r1TableVisible: true`, `r1ChartVisible: false` (tabel ringkas).
    - Ronde 2: `r2Done: true`, `lineCount: 4`, `uniqueColorCount: 4`, `strokes: ["#2dd4bf","#f87171","#cbd5e1","#f59e0b"]`, `allHaveAnimClass: true`, `legendCount: 4`, `overflowX: false`, `mobileOverflow: false`, `errors: []`.
    - Share Card PNG `feltcrew-ronde-2-9SE2MM.png` terunduh bersih dengan Canvas Line Graph berwarna avatar.
- **Status Git:** Committed lokal di branch `development` (belum push/merge/tag).

---

## 2027-01-02 — Phase 10: Perbaikan Bubble Emote Desktop/Mobile, Tab `Terbuka`/`Terkunci` & Pin Favorit

- **Permintaan & Persetujuan User:**
  - User melaporkan di mode desktop tombol emot bisa diklik tapi bubble tidak muncul, lalu meminta pemisahan tab untuk stiker terkunci (`Terkunci`) dan terbuka (`Terbuka`), serta stiker favorit dipin paling atas. User menyetujui proposal dengan `"gas"`.
- **Perbaikan & Implementasi:**
  - `src/hooks/useRoom.ts`: `sendEmote` tidak lagi menelan error diam-diam — membaca fallback token dari `loadRoomSession` dan menampilkan pesan ramah pengguna via `resolveUiError`.
  - `src/lib/cms/server.ts`: fallback defensif ke `EMOTE_LIST` jika query `cms_stickers` aktif mengembalikan `[]`.
  - `src/app/api/rooms/[code]/emote/route.ts`: menyamakan aturan entitlement stiker premium untuk tamu (`!player.userId` → `403`).
  - `src/lib/storage/localStats.ts`: menambah `getFavoriteEmoteIds()` & `toggleFavoriteEmoteId()` (`poker_online_fav_emotes_v1` + event sinkronisasi `feltcrew:fav-emotes-changed`).
  - `src/lib/social/catalog.ts` & `__tests__/catalog.test.ts`: menambah `isStickerUnlockedForProfile` & `partitionAndSortStickers` + unit test.
  - `src/lib/i18n/messages.ts`: menambah kamus copy `MESSAGES.emotePicker`.
  - `src/components/EmotePicker.tsx`: komponen picker reusable dengan tab `Terbuka (N)` / `Terkunci (M)`, grid scrollable, bintang favorit (lazy init agar nol flicker setelah reload), serta dipakai bersama di `GameTable.tsx`, `DominoTable.tsx`, dan `LiveChatPanel.tsx`.
  - `src/components/GameTable.tsx` & `src/components/DominoTable.tsx`: bubble emot Desktop dipindah tepat di atas pill avatar (`placement="above"`), footer `myEmote` dibatasi Mobile Portrait agar nol duplikat di Desktop, Domino Mobile kini menampilkan `myEmote`, dan `z-index` footer naik ke `z-50` saat picker terbuka.
- **Verifikasi Phase 10:**
  - `npm run test` (**87/87 passed**, 18 file).
  - `npm run typecheck` (exit 0), `npm run lint` (exit 0, 0 warning), `graphify update .` (`1048 nodes, 3099 edges, 59 communities`).
  - `next build` terisolasi `.next-verify` (exit 0, dibersihkan setelah selesai).
  - **Playwright (`1280×800` & `360×800`):**
    - Big Two Desktop: `Terbuka (6) | Terkunci (4)`, klik tab `Terkunci` → stiker premium tampil & terkunci, favorit `santai` naik ke slot #1 & persist setelah reload, `POST /api/rooms/[code]/emote` `200 OK`, `emote-bubble-0` tunggal (`visibleCount: 1`) & utuh di `{ x: 1002, y: 254.5, width: 108, height: 26 }`.
    - Big Two Mobile: picker `width: 280` di dalam `360px`, `footerZ: 50 > chatZ: 40`, bubble `{ x: 133, y: 574.5, width: 93, height: 26.5 }`.
    - Domino Gaple Desktop & Mobile: bubble terlihat dan utuh di dalam viewport (`desktop`: `x: 1005.8, y: 255`; `mobile`: `x: 157.6, y: 620.6`).
- **Status Git:** Committed lokal di branch `development` (belum push/merge/tag).

---

## 2027-01-02 — Phase 10B: Favorit Stiker di Supabase DB + Rilis `v1.2.0`

- **Permintaan Eksplisit User:** Simpan stiker favorit di database Supabase, push ke Git, merge ke `master`, lalu tagging agar terdeploy ke Vercel.
- **Migrasi DB Supabase Produksi (`hpnxuevtsqcwmkrzmmxb`):**
  - `supabase/migrations/20270102100513_phase10b_favorite_emotes.sql` diterapkan via `supabase db push --remote --yes`: menambah `favorite_emotes text[] NOT NULL DEFAULT '{}'::text[]` + constraint `profiles_favorite_emotes_max_50` (`cardinality <= 50`) pada `public.profiles` (tetap RLS ketat `service_role` only). `supabase migration list --remote` menunjukkan 13/13 migrasi sinkron.
- **Implementasi:**
  - `src/lib/social/catalog.ts` & `__tests__/catalog.test.ts`: `MAX_FAVORITE_EMOTES = 50` & `sanitizeFavoriteEmotes`.
  - `src/lib/account/server.ts` & `src/app/api/profile/route.ts`: ekspos `favoriteEmotes` pada `GET /api/profile` dan terima validasi array + simpan ke `public.profiles.favorite_emotes` pada `PATCH /api/profile`.
  - `src/lib/storage/localStats.ts`, `src/hooks/useAuth.ts`, `src/components/EmotePicker.tsx`, `GameTable.tsx`, `DominoTable.tsx`, `LiveChatPanel.tsx`, `src/app/room/[code]/page.tsx`: `toggleFavoriteEmote` optimistik dengan cermin `localStorage` & auto-sync satu kali favorit tamu saat login.
  - `docs/contracts/api-and-realtime.md`: dokumentasi Bagian 16.
- **Verifikasi:**
  - `npm run test` (**88/88 passed**, 18 file), `typecheck` (0 error), `lint` (0 warning), `graphify update .` (`1054 nodes, 3127 edges, 67 communities`).
  - `next build` terisolasi (exit 0) + `PATCH /api/profile` tanpa JWT `401` + smoke test Playwright Big Two & Domino Desktop/Mobile lolos semua (`0` console/page error).
- **Rilis Git:** Commit di `development`, push `origin/development`, merge ke `master`, push `origin/master`, tag `v1.2.0` untuk trigger deploy Vercel.
