# Product Requirements Document (PRD) — Poker Online (Platform Kartu Multiplayer)

- **Versi:** 1.1 (Disetujui — Stack Full Ekosistem Vercel: Next.js + Supabase)
- **Tanggal:** 2026-12-28
- **Target Platform:** Web Browser — Semua Perangkat (Mobile `360px–430px` portrait & landscape, Tablet, Desktop)
- **Bahasa UI:** Bahasa Indonesia (dengan istilah kartu standar: *Single, Pair, Tris, Straight, Flush, Full House, Four of a Kind, Straight Flush, Bomb, Pass*)
- **Tema Default:** Classic Casino Dark Green (berbasis CSS *theme tokens* untuk dukungan multi-tema di masa depan)
- **Game Mode Fase 1 (MVP):** **Capsa Banting (Big Two)** — Wajib 4 pemain, 13 kartu per pemain
- **Visi Jangka Panjang:** Platform kartu multiplayer **multi-game** (Capsa Banting, Capsa Susun, Texas Hold'em, dll.) dengan akun opsional & sinkronisasi winrate cloud.

---

## 1. Latar Belakang & Tujuan Produk

### 1.1 Masalah
Bermain kartu bersama teman saat sedang berjauhan sering terkendala oleh:
- Aplikasi game kartu yang harus di-install, wajib membuat akun, berat, atau penuh iklan.
- Tidak adanya cara instan untuk membuka meja privat dan mengundang teman cukup lewat **kode ruangan (room code)** atau link undangan.
- Tampilan 13 kartu di layar HP yang sering sempit, terpotong, atau sulit dipilih saat memilih kombinasi 5 kartu.

### 1.2 Tujuan Produk
Membangun aplikasi web permainan kartu real-time yang:
1. **Instan & Tanpa Ribet:** Bisa dimainkan langsung tanpa login (cukup Nickname + Kode Ruangan 6 karakter / invite link).
2. **Nyaman di Semua Perangkat:** Dirancang *mobile-first* agar 13 kartu mudah dibaca, diurutkan, dan dipilih baik di HP (`360px–430px`), tablet, maupun laptop.
3. **Adil & Stabil:** Seluruh pengocokan kartu, validasi kombinasi, dan giliran berjalan di server (*server-authoritative*) dengan dukungan *reconnect* otomatis jika sinyal putus.
4. **Catat Performa Pemain:** Menyimpan statistik & **winrate** di `localStorage` untuk Guest (MVP) dan siap tersinkron ke akun saat fitur Login hadir (Fase 2).
5. **Siap Multi-Game & Multi-Tema:** Arsitektur ruangan/lobby terpisah dari engine aturan game (`gameType`) serta warna/gaya UI menggunakan *theme tokens*.

---

## 2. Target Pengguna

| Persona | Kebutuhan Utama |
| :--- | :--- |
| **Host (Pembuat Ruangan)** | Membuat meja privat dalam < 5 detik, mengatur *Turn Timer*, menyalin kode/link ke grup WhatsApp/Discord, mengelola lobby (kick AFK), dan memulai permainan saat 4 pemain terkumpul. |
| **Pemain Tamu (Guest — MVP)** | Bergabung lewat link atau kode 6 karakter tanpa daftar akun, bermain lancar dari HP atau laptop, dan melihat winrate pribadinya tersimpan di browser (`localStorage`). |
| **Pemain Terdaftar (Fase 2)** | Login opsional untuk menyimpan statistik winrate ke akun cloud, memigrasi data lokal dari `localStorage`, dan bermain di berbagai perangkat tanpa kehilangan riwayat. |

---

## 3. Ruang Lingkup & Pembagian Fase

### 3.1 Fase 1 — MVP (Capsa Banting / Big Two)
- **Entry & Lobby:** Guest Mode (Nickname disimpan di `localStorage`), Create Room (kode 6 karakter unik), Join Room via kode atau URL `/?room=KODE`, tombol Salin Kode & Salin Link, daftar 4 kursi meja, tombol Siap (*Ready*) / Mulai Permainan, Host *Kick* pemain di lobby, pengaturan **Turn Timer** (`20 detik`, `30 detik`, `Tanpa Batas`).
- **Gameplay Capsa Banting Penuh:** Wajib **4 pemain**, 52 kartu dibagi rata 13 kartu/pemain, seluruh kombinasi valid (Single, Pair, Tris, 5-kartu poker), aturan **Bomb**, aturan pemenang ronde sebelumnya jalan duluan saat pemain sama, siklus Pass & Free Turn, papan hasil ronde & tombol **Main Lagi**.
- **Reconnect & Auto-Action:** Sesi tersimpan via token di `localStorage` agar refresh/putus jaringan kembali ke kursi yang sama; auto-action jika *Turn Timer* habis.
- **Statistik & Winrate Lokal:** Tersimpan per `gameType` di `localStorage` (`gamesPlayed`, `gamesWon`, `winRate`, `currentStreak`, `bestStreak`) + fitur reset statistik lokal dengan konfirmasi.
- **UI Responsif Semua Perangkat & Theme Tokens:** Tema **Classic Casino Dark Green** berbasis CSS variables, 13-card hand tray interaktif, tombol urutkan (**Nilai** / **Kembang**), indikator nama kombinasi otomatis saat kartu dipilih.

### 3.2 Fase 2 — Akun Opsional, Cloud Winrate, Multi-Tema & Multi-Game
- **Login / Register Opsional** (misal Supabase Auth — Email / Google OAuth).
- **Cloud Winrate & Migrasi:** Statistik user login dicatat server-side ke database; opsi satu kali migrasi/gabung statistik `localStorage` saat pertama kali login.
- **Theme Switcher:** Menambah pilihan tema meja (misal Modern Dark, Classic Wood, Midnight Blue) memanfaatkan *theme tokens* yang sudah disiapkan di MVP.
- **Multi-Game Expansion:** Menambahkan mode **Capsa Susun (Chinese Poker)** dan **Texas Hold'em Poker** di pemilih game saat Create Room.
- **Fitur Sosial Tambahan:** Sound effects (dengan mute toggle), emoji reaksi cepat, live chat, dan Bot AI opsional.

---

## 4. Spesifikasi Aturan Permainan — Capsa Banting (Big Two)

Seluruh aturan berikut dijalankan secara **deterministik dan otoritatif di server**.

### 4.1 Jumlah Pemain & Pembagian Kartu
- **Jumlah Pemain:** Wajib **pas 4 orang** untuk memulai permainan.
- **Dek Kartu:** 52 kartu remi standar (tanpa Joker), dikocok menggunakan CSPRNG (`crypto.randomInt` / Fisher-Yates).
- **Pembagian:** Setiap pemain menerima tepat **13 kartu** secara privat.

### 4.2 Urutan Nilai & Kembang (Standar Indonesia)
- **Urutan Nilai (Terendah → Tertinggi):**
  `3 < 4 < 5 < 6 < 7 < 8 < 9 < 10 < J < Q < K < A < 2`
- **Urutan Kembang / Suit (Terendah → Tertinggi):**
  `♦ (Wajik) < ♣ (Keriting) < ♥ (Hati) < ♠ (Sekop)`
- Kartu terlemah adalah **3♦**, dan kartu terkuat adalah **2♠**.

### 4.3 Penentuan Pemain Jalan Pertama
- **Ronde 1 (atau jika komposisi 4 pemain di ruangan berubah dari ronde sebelumnya):**
  - Pemain yang memegang **3♦ (3 Wajik)** wajib jalan duluan.
  - Kombinasi pembuka yang dikeluarkan **wajib menyertakan 3♦** (boleh Single `3♦`, Pair `3♦+3x`, Tris, atau 5-kartu yang mengandung `3♦`).
- **Ronde Berikutnya (Rematch dengan 4 pemain yang sama):**
  - **Pemenang ronde sebelumnya** langsung mendapat giliran pertama (*Free Turn*) dan **bebas** mengeluarkan kombinasi valid apa saja (tidak wajib menyertakan `3♦`).

### 4.4 Kombinasi Valid & Aturan Perbandingan
Kombinasi baru harus memiliki **jumlah kartu yang sama** dengan kombinasi terakhir di meja (kecuali saat *Free Turn* atau menggunakan **Bomb**):

| Jumlah Kartu | Nama Kombinasi | Definisi | Cara Mengalahkan |
| :---: | :--- | :--- | :--- |
| **1** | **Single** | 1 kartu tunggal | Nilai lebih tinggi; jika nilai sama, kembang lebih tinggi. |
| **2** | **Pair** | 2 kartu bernilai sama | Nilai Pair lebih tinggi; jika nilai sama, kembang tertinggi di Pair lebih besar (misal `K♠ K♦` mengalahkan `K♥ K♣`). |
| **3** | **Tris** *(Three of a Kind)* | 3 kartu bernilai sama | Nilai Tris lebih tinggi. |
| **5** | **Straight** | 5 kartu berurutan (kembang bebas) | Diurutkan dari nilai kartu tertinggi (dan jika seri, kembang kartu tertinggi). Urutan Straight valid: `3-4-5-6-7` hingga `10-J-Q-K-A`, serta `A-2-3-4-5` (tertinggi `2`) dan `2-3-4-5-6` (tertinggi `2` dengan urutan di bawah `A-2-3-4-5` / sesuai urutan standar Big Two). |
| **5** | **Flush** | 5 kartu dengan kembang sama | Kalahkan semua Straight. Sesama Flush dibandingkan berdasarkan **kembang tertinggi terlebih dahulu** (`♠ > ♥ > ♣ > ♦`), jika kembang sama dibandingkan dari kartu nilai tertinggi. |
| **5** | **Full House** | Tris + Pair (3 sama + 2 sama) | Kalahkan Straight & Flush. Sesama Full House dibandingkan berdasarkan **nilai Tris-nya**. |
| **5** | **Four of a Kind + 1 Kicker** | 4 kartu bernilai sama + 1 kartu bebas | Kalahkan Straight, Flush, Full House. Sesama Four of a Kind dibandingkan berdasarkan **nilai 4 kartu kembarnya**. |
| **5** | **Straight Flush** *(termasuk Royal Flush)* | 5 kartu berurutan dengan kembang sama | Kombinasi 5-kartu terkuat. Sesama Straight Flush dibandingkan berdasarkan kembang tertinggi lalu nilai tertinggi. |

### 4.5 Aturan Bomb (Aktif — Instant Win Ronde Jika Tidak Terbalas)
- **Four of a Kind (+1 Kicker)** dan **Straight Flush** berstatus **Bomb**.
- Keduanya boleh dikeluarkan untuk **memotong (mengalahkan) kartu `2` tunggal** (*Single `2♦`, `2♣`, `2♥`, atau `2♠`*) yang sedang ada di meja.
- Begitu Bomb memotong Single `2`, `passedSeats` di-reset sehingga **semua pemain aktif lain di meja** berhak membalas (*Bomb Defuse*) dengan Bomb yang lebih kuat (misal Four of a Kind lebih tinggi atau Straight Flush).
- Jika **semua pemain lain memilih Pass** tanpa ada balasan Bomb yang lebih kuat, **ronde langsung berakhir seketika** dan **pelempar Bomb terakhir langsung menjadi Juara 1 (Pemenang Ronde)** serta berhak jalan duluan di ronde berikutnya jika komposisi 4 pemain tetap sama.
- Jika Four of a Kind / Straight Flush dimainkan secara normal sebagai kombinasi 5-kartu biasa (bukan memotong Single `2`), putaran tetap mengikuti aturan *Free Turn* biasa.

### 4.6 Siklus Giliran, Pass, Free Turn & Timer
- Giliran berputar searah jarum jam (Seat 0 → 1 → 2 → 3 → 0).
- Pemain pada gilirannya memilih:
  1. **Keluarkan Kartu** (valid & mengalahkan kartu terakhir di meja), atau
  2. **Pass** (tidak boleh Pass saat sedang *Free Turn* atau giliran wajib `3♦`).
- Jika **3 pemain lain berturut-turut memilih Pass** sehingga giliran kembali ke pemain terakhir yang mengeluarkan kartu, meja dibersihkan dan pemain tersebut mendapat **Free Turn** (bebas mengeluarkan kombinasi valid apa saja).
- **Turn Timer Habis:**
  - Jika sedang giliran biasa (ada kartu di meja): server otomatis melakukan **Pass**.
  - Jika sedang *Free Turn* atau giliran wajib `3♦`: server otomatis mengeluarkan **1 kartu terkecil yang valid** (atau `3♦` pada giliran pembuka) agar permainan tetap berjalan.

### 4.7 Akhir Ronde & Pemenang
- Ronde langsung selesai begitu salah satu pemain mencapai **0 kartu**.
- Pemain tersebut dinyatakan sebagai **Pemenang Ronde**.
- Server membuka sisa kartu milik 3 pemain lainnya di layar hasil ronde agar semua pemain bisa melihat sisa kartu masing-masing.
- Host menekan tombol **Main Lagi** untuk memulai ronde berikutnya di ruangan yang sama (pengecekan pemain sama/berubah otomatis menentukan pemenang jalan duluan atau `3♦`).

---

## 5. Alur Pengguna Utama (User Flows)

### 5.1 Halaman Utama (Home)
1. Pemain melihat logo/judul aplikasi, kartu ringkasan **Statistik & Winrate Lokal** (khusus Capsa Banting), input **Nickname**, dan 2 aksi utama:
   - **Buat Ruangan** (pilih game: *Capsa Banting* [aktif] + badge *Segera Hadir* untuk game lain, pilih Turn Timer).
   - **Gabung Ruangan** (input kode 6 karakter).
2. Jika membuka link undangan (`/?room=K7M9P2`), kode ruangan langsung terisi otomatis; jika Nickname sudah tersimpan di `localStorage`, pemain bisa langsung klik **Gabung Sekarang**.

### 5.2 Meja Hijau saat Menunggu (Waiting Table — 4 Pemain)
1. Begitu masuk ruangan, semua pemain langsung duduk di **meja hijau** (tidak ada halaman lobby terpisah di luar meja).
2. 4 slot kursi meja mengelilingi felt hijau (Kiri, Atas, Kanan, Bawah/Kamu), lengkap dengan status Host, koneksi, dan tombol **Keluarkan** bagi Host.
3. Area tengah meja menampilkan **Kode Ruangan**, tombol **Salin Kode** & **Salin Link Undangan**, pengaturan **Turn Timer** (`20 detik`, `30 detik`, `Tanpa Batas`), tombol **"+ Isi Bot"** (Host saat kursi `< 4`, memudahkan pengujian 1 tab atau main saat kurang orang), serta tombol **Mulai Permainan** (aktif begitu **4 pemain** bergabung).

### 5.3 Alur Mulai, Countdown, Kocok & Bagi Kartu
1. Saat Host menekan **Mulai Permainan** atau **Main Lagi**:
   - **Countdown (`3 → 2 → 1`, 3 detik)** tampil di tengah meja hijau (tersinkron dari timestamp server).
   - **Animasi Kocok / Riffle Shuffle (1,8 detik):** tumpukan punggung kartu membelah kiri-kanan, menyilang, lalu menyatu di tengah meja. Selama tahap countdown & shuffle, kartu tangan belum dikirim ke browser (tetap anti-cheat).
   - **Animasi Bagi Kartu (1,2 detik):** 13 kartu meluncur berurutan masuk ke tangan pemain + punggung kartu menyebar singkat ke 3 kursi lawan.
2. Setelah kartu selesai dibagi, timer giliran pertama mulai berjalan.

### 5.3 Meja Permainan (In-Game)
1. **Atas / Kiri / Kanan Meja:** 3 lawan ditampilkan ringkas (Nickname, Avatar inisial, jumlah sisa kartu, indikator status *Giliran* / *Pass* / *Terputus*).
2. **Tengah Meja:** Area buang kartu yang menampilkan kombinasi terakhir di meja beserta label kombinasinya (misal *"Full House — K"*), nama pemain yang mengeluarkan, dan status *Free Turn* jika meja baru bersih.
3. **Bawah Meja (Area Pemain Sendiri):**
   - **13-Card Hand Tray:** Kartu tersusun rapi, mudah dipilih dengan 1 ketukan (*tap*). Kartu terpilih naik ke atas dengan highlight jelas.
   - **Toolbar Ringkas:** Tombol **Urutkan: Nilai / Kembang**, tombol **Batal Pilih**, dan **Badge Preview Kombinasi** (otomatis mendeteksi kartu terpilih, misal *"Straight 5–9"* atau *"Belum bisa mengalahkan kartu di meja"*).
   - **Action Bar:** Tombol **Pass** dan **Keluarkan Kartu** (aktif hanya saat giliran sendiri dan kombinasi valid).
4. **Banner Hasil Ronde (Modal/Overlay):** Menampilkan nama pemenang, sisa kartu ketiga lawan, pembaruan statistik lokal (+1 Menang / Main), dan tombol **Main Lagi** (untuk Host) atau **Kembali ke Lobby**.

### 5.4 Reconnect & Pergantian Pemain
- Saat masuk ruangan, server mengembalikan `playerToken` yang disimpan di `localStorage` (per kode ruangan).
- Jika pemain refresh halaman atau koneksi terputus sementara, client otomatis mengirim `reconnect` dengan `playerToken` tersebut dan mengambil alih kursinya kembali tanpa kehilangan kartu.
- Jika pemain terputus lebih dari batas *grace period* (misal 60 detik di tengah permainan), statusnya ditandai *Terputus* dan gilirannya dijalankan otomatis saat timer habis hingga ronde selesai.

---

## 6. Spesifikasi Winrate & Penyimpanan Data

### 6.1 Batas Penyimpanan Guest vs Account
| Mode | Sumber Kebenaran | Lokasi Simpan |
| :--- | :--- | :--- |
| **Guest (MVP — Tanpa Login)** | Client mencatat hasil dari event `round_ended` server | `localStorage` (`poker_online_stats_v1`) |
| **Akun Login (Fase 2)** | Server mencatat langsung saat `round_ended` | Database Akun (PostgreSQL / Supabase) + migrasi satu kali dari `localStorage` |

### 6.2 Skema `localStorage` (`poker_online_stats_v1`)
```json
{
  "version": 1,
  "nickname": "Bagas",
  "theme": "classic-green",
  "byGame": {
    "capsa-banting": {
      "gamesPlayed": 18,
      "gamesWon": 7,
      "winRate": 38.89,
      "currentStreak": 2,
      "bestStreak": 4,
      "updatedAt": "2026-12-28T14:15:00.000Z"
    }
  }
}
```
- **Perhitungan:** `gamesPlayed` bertambah `+1` setiap ronde selesai di mana pemain ikut bermain; `gamesWon` bertambah `+1` jika pemain tersebut adalah pemenang ronde; `winRate = Math.round((gamesWon / gamesPlayed) * 10000) / 100`.

---

## 7. Spesifikasi UI/UX Semua Perangkat & Tema

1. **Mobile-First (`360px–430px` Portrait & Landscape):**
   - Tidak ada *horizontal scroll* pada halaman.
   - Tinggi layar dimanfaatkan penuh (`100dvh`) agar meja, kartu tengah, 13 kartu di tangan, dan tombol aksi terlihat sekaligus tanpa perlu scroll vertikal.
   - 13 kartu di layar sempit ditampilkan dalam kipas/baris rapat (atau 2 baris adaptif jika layar sangat sempit) dengan *hit target* tap yang nyaman.
2. **Tablet & Desktop (`768px` – `1440px+`):**
   - Meja oval/persegi panjang lapang bergaya kasino klasik, 13 kartu tampil dalam 1 baris lebar yang tajam dan responsif terhadap hover/click.
3. **Arsitektur Theme Tokens:**
   - Seluruh warna meja, border, aksen emas/highlight, dan permukaan kartu didefinisikan lewat CSS custom properties (`--table-bg`, `--table-felt`, `--accent-primary`, `--card-bg`, dll.) di bawah `[data-theme="classic-green"]`.
   - Mengganti tema di Fase 2 cukup menambah blok `[data-theme="..."]` baru tanpa mengubah komponen React.
4. **Bahasa Ramah Pengguna:**
   - Seluruh teks, notifikasi, dan pesan error menggunakan Bahasa Indonesia natural (contoh: *"Ruangan sudah penuh (4/4 pemain)."*, *"Kombinasi kartu harus mengandung 3♦ di langkah pertama."*).

---

## 8. Kebutuhan Keamanan, Anti-Cheat & Non-Fungsional

1. **Privasi Kartu (Anti-Cheat):** Payload WebSocket ke setiap pemain disanitasi per socket — hanya berisi `myHand` (kartu sendiri) dan `cardCount` (jumlah sisa kartu lawan). Kartu lawan baru dibuka saat event `round_ended`.
2. **Validasi Server-Authoritative:** Server menolak aksi jika bukan giliran pemain, kartu tidak dimiliki pemain, kombinasi tidak valid, atau tidak mengalahkan kartu terakhir di meja.
3. **Performa:** Latency aksi < 150ms pada koneksi normal; ukuran bundle frontend ringan untuk jaringan seluler 4G.
4. **Pembersihan Memori:** Ruangan yang tidak memiliki pemain terhubung selama 15 menit otomatis dihapus dari memori server.

---

## 9. Arsitektur Teknis & Struktur Proyek (Vercel + Supabase)

Seluruh aplikasi berjalan **100% di ekosistem Vercel** sebagai satu proyek **Next.js (App Router)** tanpa server WebSocket terpisah:
- **Frontend & Serverless API:** Next.js (App Router, TypeScript strict, Tailwind CSS) — di-deploy langsung ke **Vercel**.
- **Database State Room (Produksi):** **Supabase Postgres** (`public.rooms`, RLS aktif tanpa policy publik — hanya diakses server-side via `SUPABASE_SERVICE_ROLE_KEY`).
- **Sinkronisasi Real-Time (Produksi):** **Supabase Realtime Broadcast** (`channel.httpSend('room_updated', { version })` dari Route Handlers); browser keempat pemain menerima sinyal via WebSocket lalu memanggil `GET /api/rooms/[code]` untuk mengambil snapshot tersanitasi.
- **Mode Pengembangan Lokal / Test:** Jika variabel lingkungan Supabase belum diisi, server otomatis memakai penyimpanan memori lokal (`globalThis` Map) dan stream SSE (`/api/rooms/[code]/events`) sehingga aplikasi dapat dijalankan dan diuji penuh tanpa kredensial cloud.

```text
poker-online/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Halaman Utama (Nickname, Winrate Lokal, Buat/Gabung Room)
│   │   ├── room/[code]/page.tsx      # Shell Ruangan (Auto-reconnect, Lobby, Meja)
│   │   └── api/rooms/                # Next.js Route Handlers (server-authoritative & anti-cheat)
│   ├── components/                   # GameTable (termasuk Waiting Table & animasi), PlayingCard, RoundResultModal
│   ├── hooks/                        # useRoom (Realtime Broadcast / SSE + turn countdown)
│   └── lib/
│       ├── games/capsa-banting/      # Pure rules engine (types, combos, deck, engine, tests)
│       ├── rooms/store.ts            # Penyimpanan room (Supabase Postgres + fallback lokal)
│       ├── supabase/                 # Helper Supabase server & browser client
│       └── storage/localStats.ts     # localStorage winrate, nickname, theme, session token
├── supabase/migrations/              # Skema Postgres public.rooms + RLS
└── docs/
    ├── PRD.md                        # Dokumen ini
    └── contracts/                    # Kontrak REST API, Realtime Broadcast & localStorage
```

---

## 10. Kriteria Keberhasilan MVP (Acceptance Criteria)

- [ ] Pemain dapat membuat ruangan Capsa Banting dan membagikan kode 6 karakter / link undangan tanpa login.
- [ ] Permainan hanya dapat dimulai saat tepat **4 pemain** bergabung di ruangan.
- [ ] Seluruh aturan Capsa Banting lulus 100% unit test otomatis: urutan `3–2`, suit `♦<♣<♥<♠`, pembuka `3♦` di ronde 1 / pemain berubah, pemenang jalan duluan bebas saat rematch dengan 4 pemain sama, Single/Pair/Tris/5-kartu, **Bomb** memotong `2` tunggal, Pass & Free Turn, dan penentuan pemenang saat 0 kartu.
- [ ] Verifikasi anti-cheat memastikan kartu lawan tidak pernah terkirim di payload socket sebelum ronde selesai.
- [ ] Verifikasi real-browser **Playwright** memastikan tampilan rapi dan dapat dioperasikan di mobile (`360px` & `390px`) maupun desktop (`1280px+`) tanpa kartu terpotong atau overflow.
- [ ] Winrate tersimpan di `localStorage`, bertahan setelah refresh, dan terupdate akurat setelah tiap ronde.
- [ ] Reconnect otomatis mengembalikan pemain yang refresh browser ke kursinya dengan kartu utuh.
