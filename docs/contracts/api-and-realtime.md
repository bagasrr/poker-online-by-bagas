# Kontrak API, Realtime & LocalStorage — `poker-online` (MVP Capsa Banting)

- **Versi:** 1.0
- **Arsitektur:** Next.js App Router (Vercel) + Supabase Postgres & Realtime Broadcast (dengan fallback memori + SSE saat env Supabase belum diisi di lokal)

---

## 1. Keamanan & Privasi Anti-Cheat

1. **Header Autentikasi Pemain:** `x-player-token: <token>` (disimpan di `localStorage` per kode ruangan).
2. **State Sanitization:** Semua endpoint yang mengembalikan state ruangan **wajib** memfilter payload menggunakan `sanitizeRoomForPlayer(room, playerId, now, appMode)`. Selama `status === 'starting'` dan tahap *countdown* / *shuffle* belum selesai, `myHand` dikosongkan (`[]`) dan `cardCount` lawan bernilai `0`. Kartu milik pemain lain (`revealedHand`) **tidak pernah** dikirim selama `status === 'playing'` pada mode `test` dan `prod` — hanya dikirim ketika `status === 'finished'` atau saat `APP_MODE=dev` untuk debugging.
3. **Database RLS:** Tabel `public.rooms` mengaktifkan Row Level Security (RLS) tanpa policy untuk `anon`/`authenticated`. Hanya Route Handlers server-side menggunakan `SUPABASE_SERVICE_ROLE_KEY` yang boleh membaca/menulis tabel ini.
4. **Realtime Payload Minimal:** Broadcast `room_updated` hanya membawa `{ version: number }` — tidak pernah membawa kartu atau token rahasia.

---

## 2. Daftar Endpoint REST (Next.js Route Handlers)

Semua respons menggunakan `Cache-Control: no-store`. Pesan error selalu berformat `{ error: string }` dalam Bahasa Indonesia natural yang ramah pengguna.

| Method & Path | Deskripsi | Body / Header | Respons Sukses |
| :--- | :--- | :--- | :--- |
| `POST /api/rooms` | Buat ruangan baru (Host duduk di kursi 0) | `{ nickname: string, gameType?: 'capsa-banting', turnTimerSeconds?: 20 \| 30 \| null }` | `201`: `{ roomCode, playerId, playerToken, state: SanitizedRoomState }` |
| `GET /api/rooms/[code]` | Ambil state tersanitasi atau preview publik untuk invite link | Header opsional `x-player-token` | `200`: `{ joined: true, state: SanitizedRoomState }` atau `{ joined: false, roomCode, gameType, playerCount, maxPlayers: 4, status }` (`404` jika tidak ditemukan) |
| `POST /api/rooms/[code]/join` | Gabung ke ruangan atau reconnect memakai token lama | `{ nickname: string, playerToken?: string }` | `200`: `{ roomCode, playerId, playerToken, state: SanitizedRoomState }` |
| `PATCH /api/rooms/[code]/settings` | Host mengubah pengaturan *Turn Timer* di lobby | Header `x-player-token`, body `{ turnTimerSeconds: 20 \| 30 \| null }` | `200`: `{ state: SanitizedRoomState }` |
| `POST /api/rooms/[code]/kick` | Host mengeluarkan pemain di lobby | Header `x-player-token`, body `{ targetPlayerId: string }` | `200`: `{ state: SanitizedRoomState }` |
| `GET /api/mode` | Cek mode aplikasi aktif (`dev` / `test` / `prod`) dan apakah toggle boleh ditampilkan | — | `200`: `{ mode: AppMode, canToggle: boolean }` |
| `POST /api/mode` | Ubah mode runtime antara `dev` dan `test` (**hanya aktif bila env dasar `APP_MODE=dev` atau `test`**, `403` saat `prod`/kosong) | `{ mode: 'dev' \| 'test' }` | `200`: `{ mode: 'dev' \| 'test', canToggle: true }` |
| `POST /api/rooms/[code]/bots` | Host mengisi seluruh kursi kosong dengan Bot saat lobby (**hanya diizinkan saat `APP_MODE=dev`**, `403` pada `test`/`prod`) | Header `x-player-token` | `200`: `{ state: SanitizedRoomState }` |
| `POST /api/rooms/[code]/start` | Host memulai ronde pertama atau **Main Lagi** (wajib **4 pemain**) | Header `x-player-token` | `200`: `{ state: SanitizedRoomState }` |
| `POST /api/rooms/[code]/action` | Aksi permainan / keluar ruangan / siap rematch / transisi otomatis countdown, timeout & giliran Bot | Header `x-player-token`, body `{ type: 'play', cards: Card[] } \| { type: 'pass' } \| { type: 'timeout' } \| { type: 'bot-step' } \| { type: 'rematch-ready' } \| { type: 'leave' }` | `200`: `{ state: SanitizedRoomState }` (atau `{ left: true }`) |
| `GET /api/rooms/[code]/events` | Stream SSE fallback untuk dev/test lokal (dipakai otomatis bila Supabase env tidak di-set) | — | `text/event-stream` (`event: room_updated`) |

---

## 3. Tipe Data Utama

### `Card`, `Suit`, `Rank`
```ts
export type Suit = 'D' | 'C' | 'H' | 'S'; // ♦ (0) < ♣ (1) < ♥ (2) < ♠ (3)
export type Rank = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15; // 11=J, 12=Q, 13=K, 14=A, 15=2
export interface Card { rank: Rank; suit: Suit; }
```

### `SanitizedRoomState`
```ts
export interface SanitizedPlayer {
  id: string;
  nickname: string;
  seatIndex: number; // 0..3
  isHost: boolean;
  isBot?: boolean;
  isConnected: boolean;
  cardCount: number;
  hasPassed: boolean;
  finishRank?: number; // 1..4 setelah kartu pemain habis / ronde selesai
  readyForRematch?: boolean;
  revealedHand?: Card[]; // HANYA terisi saat status === 'finished' atau APP_MODE === 'dev'
}

export interface SanitizedRoomState {
  roomCode: string;
  gameType: 'capsa-banting';
  appMode: 'dev' | 'test' | 'prod';
  canToggleMode?: boolean;
  status: 'lobby' | 'starting' | 'playing' | 'finished';
  version: number;
  turnTimerSeconds: 20 | 30 | null;
  roundNumber: number;
  myPlayerId: string;
  mySeatIndex: number;
  myHand: Card[];
  myFinishRank: number | null;
  players: SanitizedPlayer[];
  currentTurnSeat: number | null;
  turnExpiresAt: number | null; // epoch ms (dimulai setelah animasi bagi kartu selesai)
  countdownEndsAt: number | null; // epoch ms (acuan countdown 3d → shuffle 1,8d → deal 2,2d)
  serverNow?: number; // epoch ms server untuk sinkronisasi waktu antar perangkat
  mustIncludeThreeDiamond: boolean;
  isFreeTurn: boolean;
  tablePile: SanitizedLastPlay[]; // riwayat kartu putaran aktif (reset saat Free Turn)
  finishOrder: string[]; // urutan playerId Juara 1..4
  isFreeTurn: boolean;
  lastPlay: {
    playerId: string;
    playerNickname: string;
    seatIndex: number;
    comboType: ComboType;
    comboLabel: string;
    cards: Card[];
    wasBomb: boolean;
  } | null;
  winnerId: string | null;
  winnerNickname: string | null;
  winnerSeat: number | null;
  lastRoundUsedPreviousWinner: boolean;
  lastActionText: string | null;
}
```

---

## 4. Event Realtime Broadcast

- **Channel:** `room:<ROOM_CODE>` (huruf kapital, 6 karakter)
- **Event:** `room_updated`
- **Payload:** `{ version: number }`
- **Alur Client:** Saat menerima `version` lebih baru dari state saat ini, client memanggil `GET /api/rooms/[code]` dengan `x-player-token`.

---

## 5. Skema `localStorage`

### Statistik & Preferensi (`poker_online_stats_v1`)
```json
{
  "version": 1,
  "nickname": "Bagas",
  "theme": "classic-green",
  "byGame": {
    "capsa-banting": {
      "gamesPlayed": 0,
      "gamesWon": 0,
      "winRate": 0,
      "currentStreak": 0,
      "bestStreak": 0,
      "updatedAt": "2026-12-28T00:00:00.000Z"
    }
  },
  "recordedRounds": ["K7M9P2:1"]
}
```
*Catatan:* `recordedRounds` menyimpan maksimal 50 penanda `${roomCode}:${roundNumber}` terakhir agar reload halaman di layar hasil ronde tidak pernah menghitung statistik dua kali.

### Token Sesi Reconnect (`poker_online_session_<ROOM_CODE>`)
```json
{
  "playerId": "...",
  "playerToken": "..."
}
```

---

## 6. Pembaruan Fase 2A (Gelombang 1 — Big Two, Avatar & Stiker Reaksi)

- **Wording UI:** Game mode `gameType: 'capsa-banting'` ditampilkan ke pengguna sebagai **`Big Two`** (kode internal tetap `'capsa-banting'` untuk menjaga kompatibilitas data `localStorage` dan tabel `public.rooms`).
- **Avatar Pemain:**
  - `POST /api/rooms` dan `POST /api/rooms/[code]/join` menerima field opsional `avatar?: AvatarId` (`cat-orange | cat-tuxedo | cat-cool | shiba | panda | fox | owl | robot`; default `cat-orange`).
  - Setiap pemain di `SanitizedRoomState.players` memuat `avatar: AvatarId` dan opsional `avatarUrl?: string | null` (siap untuk custom avatar saat login di Gelombang 3).
  - `LocalStatsV1` (`poker_online_stats_v1`) ikut menyimpan `avatar: AvatarId`.
- **Stiker Reaksi Real-Time (`POST /api/rooms/[code]/emote`):**
  - Header: `x-player-token`
  - Body: `{ "emoteId": "ngakak" | "bomb" | "lama" | "gacor" | "ampun" | "santai" }`
  - Cooldown anti-spam `1400ms` per pemain (`429` jika terlalu cepat).
  - Stateless (tanpa penulisan ke Postgres): mendorong event Broadcast `room_emote` dengan payload `{ id, seatIndex, nickname, emoteId, sentAt }` via Supabase Realtime Broadcast (`httpSend`) dan SSE lokal (`/api/rooms/[code]/events`).

---

## 7. Pembaruan Fase 2A-Fix (Daftar Ruangan Publik & Auto-Inactive AFK)

- **Daftar Ruangan Publik Aktif (`GET /api/rooms`):**
  - Mengembalikan `{ rooms: PublicRoomSummary[] }` berisi **hanya** ruangan aktif (`isPublic === true`, `status === 'lobby'`, `playerCount < 4`) yang telah dibersihkan dari ruangan AFK/ditinggalkan.
  - Tidak pernah memuat `hand`, `token`, atau `state` internal.
- **Visibilitas Ruangan (`isPublic: boolean`, default `false` / Privat):**
  - `POST /api/rooms` menerima `isPublic?: boolean` (default `false` = Privat; opsional diubah ke `true` = Publik).
  - `PATCH /api/rooms/[code]/settings` mendukung pembaruan `turnTimerSeconds` dan/atau `isPublic` selama di lobby.
  - `SanitizedRoomState` memuat `isPublic: boolean`.
- **Heartbeat, Tutup Tab & Penanganan AFK (`POST /api/rooms/[code]/action`):**
  - `{ type: 'ping' }`: memperbarui `lastSeenAt` pemain setiap 25 detik secara senyap (tanpa menaikkan `version` / broadcast kecuali pemain sebelumnya terputus).
  - `{ type: 'disconnect' }`: dikirim via `keepalive` pada event `pagehide` (tutup tab) dengan masa tenggang 18 detik (aman untuk F5 refresh).
  - **Aturan AFK (90 detik):**
    - Di lobby: pemain AFK dikeluarkan otomatis; jika tidak ada pemain manusia aktif tersisa, ruangan langsung dihapus; jika Host AFK, hak Host pindah ke pemain aktif yang masuk paling awal setelahnya (`joinedAt`).
    - Saat bermain: permainan tetap berjalan (auto-skip saat waktu habis, plus fallback 8 detik bila mode "Tanpa Batas"); saat ronde berikutnya dimulai (`POST /api/rooms/[code]/start`), pemain AFK otomatis dikeluarkan dan ruangan kembali ke lobby jika `< 4` pemain.
- **Tambah 1 Bot Acak di Semua Mode (`POST /api/rooms/[code]/bots`):**
  - Tersedia untuk Host di lobby pada semua mode (`prod`, `test`, `dev`).
  - Setiap klik menambahkan tepat **1 Bot acak** (nama & avatar unik yang belum dipakai di ruangan) ke kursi kosong pertama hingga 4/4 pemain.
  - Pada mode `prod` dan `test`, kartu tangan Bot tetap 100% tertutup (hanya tampil bagian belakang kartu) hingga ronde selesai.

---

## 8. Pembaruan Halaman `/about` & Kotak Saran (`POST /api/feedback`)

- **Tabel Postgres `public.feedback`:**
  - Kolom: `id bigint generated always as identity primary key`, `name text`, `category text check (category in ('saran','bug','fitur','lainnya'))`, `message text check (char_length(message) between 5 and 1000)`, `contact text`, `created_at timestamptz`.
  - **RLS aktif penuh** dengan `revoke all` untuk `anon`/`authenticated`, dan `grant insert, select` khusus `service_role` (+ usage pada sequence `feedback_id_seq`).
- **Endpoint `POST /api/feedback`:**
  - Body: `{ "name"?: string, "category": "saran" | "bug" | "fitur" | "lainnya", "message": string, "contact"?: string }`
  - Validasi panjang pesan `5–1000` karakter, cooldown anti-spam `15 detik` per IP (`429`), menyimpan ke `public.feedback` (atau memori lokal saat env Supabase kosong), dan mengembalikan `201 { ok: true, message }`.

---

## 9. Pembaruan Fase 2B & 2C (Gelombang 2: Voice Chat & Gelombang 3: Akun Opsional + Cloud Winrate)

- **Voice Chat di Meja (`voice:${roomCode}` Supabase Realtime Channel):**
  - WebRTC Mesh Audio-Only (maks. 3 koneksi peer untuk 4 kursi) memakai Google STUN + Presence (`{ playerId, seatIndex }`) + Broadcast `voice_signal` (`offer` / `answer` / `ice`).
  - Deteksi bicara (*VAD*) berjalan lokal per audio stream lewat `AnalyserNode` (tanpa beban sinyal jaringan) untuk menyalakan ring hijau pada avatar, dilengkapi mute mic dan mute per-pemain.
- **Feature Flag Login Opsional (Env):**
  - `NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED` (`true` / `false`, default `true` saat Supabase aktif) — dapat dimatikan sewaktu-waktu jika kuota OTP gratis terbatas.
  - `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED` (`true` / `false`, default `true` saat Supabase aktif).
- **Tabel Postgres & Storage (`20270101032456_create_profiles_and_stats.sql`):**
  - `public.profiles` (`user_id`, `display_name`, `avatar_preset`, `avatar_url`, `migrated_local_stats`) & `public.player_stats` (`user_id`, `game_type`, `games_played`, `games_won`, `current_streak`, `best_streak`, `recorded_rounds`) — keduanya **RLS aktif penuh**, `revoke all` untuk `anon`/`authenticated`, hanya diakses server-side via `service_role` setelah memverifikasi `Authorization: Bearer <jwt>` dengan `supabase.auth.getUser(jwt)`.
  - Bucket Storage `avatars` (publik read-only, maks. 2 MB, JPG/PNG/WebP; upload khusus server-side via `POST /api/profile/avatar`).
- **Endpoint Akun & Cloud Winrate:**
  - `GET /api/profile` & `PATCH /api/profile` (baca/ubah nama tampilan, avatar preset, atau hapus foto custom).
  - `POST /api/profile/avatar` (`multipart/form-data`, unggah foto profil custom ke bucket `avatars`).
  - `POST /api/stats/migrate` (migrasi satu kali statistik `localStorage` ke `public.player_stats`).
  - Pencatatan winrate akun berjalan **otomatis server-side** di `mutateRoom` saat ruangan bertransisi ke `status === 'finished'` (deduplikasi `roomCode:roundNumber`).

---

## 10. Pembaruan Fase 5 (Pagination, Infinite Scroll, Cache CMS & `PAYMENT_ENABLE`)

- **`GET /api/rooms?offset=0&limit=10`:**
  - Mendukung pagination *offset/limit* (`offset >= 0`, `limit` default `10`, maks `50`).
  - Respons: `{ rooms: PublicRoomSummary[], total: number, offset: number, limit: number, hasMore: boolean }`.
- **`PAYMENT_ENABLE` (default `false`):**
  - `GET /api/config` & `GET /api/shop` menyertakan field boolean `paymentEnabled`.
  - `POST /api/payments/checkout` menolak transaksi dengan HTTP `503` `{ error: "Maaf Pembayaran Belum Tersedia", code: "PAYMENT_DISABLED" }` saat `PAYMENT_ENABLE !== 'true'`.
- **Cache Konfigurasi CMS (`GET /api/config`):**
  - Header `Cache-Control: public, max-age=10, s-maxage=30, stale-while-revalidate=60` dipadukan dengan TTL cache server `30s` (`invalidateCmsCache()` dipanggil otomatis pada setiap mutasi admin settings/stickers/shop-items).
- **Pagination Endpoint Admin (`GET /api/admin/*`, wajib JWT Admin):**
  - `/api/admin/overview`: `roomPage`, `roomPageSize`, `feedbackPage`, `feedbackPageSize` → mengembalikan `roomsPagination`, `feedbacksPagination`, dan `paymentEnabled`.
  - `/api/admin/users`: `page`, `pageSize`, `q` → mengembalikan `{ users, pagination }`.
  - `/api/admin/stickers`: `page`, `pageSize`, `q`, `status` (`all | active | inactive`) → mengembalikan `{ stickers, pagination }`.
  - `/api/admin/shop-items`: `page`, `pageSize`, `q`, `type` (`all | theme | sticker_pack | bomb_fx | club_pass`) → mengembalikan `{ items, pagination }`.

---

## 11. Pembaruan Fase 5B (Spectate Ruang Publik, Live Chat & Stiker Viewer)

- **Kolom `public.site_settings` Baru:**
  - `spectate_enabled boolean not null default true`
  - `live_chat_enabled boolean not null default true`
  - Keduanya dikembalikan di `GET /api/config` (`settings.spectateEnabled`, `settings.liveChatEnabled`) dan diubah melalui `PATCH /api/admin/settings`.
- **Mode Menonton (`GET /api/rooms/[code]?spectate=1`):**
  - Hanya diizinkan untuk ruangan `isPublic === true` saat `spectateEnabled === true` (`403` bila privat/nonaktif).
  - Wajib login Google saat `isServerLoginRequired()` aktif (`401` bila belum login).
  - Mengembalikan `{ joined: false, spectating: true, state: SanitizedRoomState }` melalui `sanitizeRoomForSpectator` (`isSpectator: true`, `appMode: 'prod'`, `myHand: []`, **nol `revealedHand`** selama ronde berjalan).
- **Live Chat & Stiker Viewer (`POST /api/rooms/[code]/chat`):**
  - Hanya diizinkan di ruangan `isPublic === true` saat `liveChatEnabled === true`.
  - Wajib login Google saat `isServerLoginRequired()` aktif (`401`).
  - Body: `{ type: 'text', text: string }` (`1..160` char) atau `{ type: 'sticker', stickerId: string }`.
  - Stiker premium (`isPremium === true`) wajib diverifikasi kepemilikannya di server (`isVip`, `stickers-tengil-pro`, atau `sticker:<id>` di `public.user_inventory`, `403` bila belum dimiliki).
  - Cooldown anti-spam `1500ms` (`429`); broadcast stateless melalui event `room_chat` pada channel `room:<ROOM_CODE>` (+ SSE fallback lokal).
- **Daftar Ruang Publik (`GET /api/rooms`):**
  - `GET /api/rooms`: saat `spectateEnabled === true`, menyertakan ruang publik berstatus `playing` / penuh dengan flag `canSpectate: true`.

---

## 12. Pembaruan Fase 5C (Toggle Rekomendasi Kartu & Batu)

- **Kolom `public.site_settings` Baru:**
  - `card_recommendation_enabled boolean not null default false`
  - Dikembalikan pada `GET /api/config` (`settings.cardRecommendationEnabled`, default **`false`**) dan diubah melalui `PATCH /api/admin/settings` (memanggil `invalidateCmsCache()`).
- **Perilaku UI:**
  - Saat `false` (default): **Big Two** tidak mengangkat/menyorot kartu otomatis dan menyembunyikan tombol `Saran` maupun hint `Pass`; **Domino Gaple** tidak menyorot batu otomatis; chip `"Saran Kartu"` di Beranda disembunyikan.
  - Saat `true`: seluruh bantuan rekomendasi aktif di kedua mode permainan.

---

## 13. Pembaruan Fase 6 (Aset Tema Dinamis Desktop/Mobile, Auto-WebP Upload & Tema Personal-Only)

- **Kolom `public.cms_shop_items` Baru:**
  - `theme_assets jsonb not null default '{}'::jsonb` — berisi slot gambar opsional (`roomBgImageUrl`, `tableSurfaceDesktopImageUrl`, `tableSurfaceMobileImageUrl`, `cardBackImageUrl`, `previewImageUrl`, `actionBannerImageUrl`, `avatarFrameImageUrl`) dan palet warna fallback (`colors`: `bgOuter`, `feltCenter`, `feltEdge`, `railBorder`, `accent`, `cardBg`, `cardBorder`).
  - Constraint `price_idr` dilonggarkan menjadi `>= 0` untuk mendukung tema bawaan gratis (`theme-classic-green`, tidak dapat dihapus via `DELETE /api/admin/shop-items`).
- **Upload Aset (`POST /api/admin/upload`, wajib JWT Admin):**
  - Menerima `multipart/form-data`: `file` dan `folder` (opsional, default `'stickers'`).
  - Daftar folder valid: `'stickers'` (max `1 MB`), `'themes/room-bg'`, `'themes/table-desktop'`, `'themes/table-mobile'`, `'themes/card-back'`, `'themes/preview'`, `'themes/banner'`, `'themes/avatar-frame'` (masing-masing max `2 MB`, disimpan di bucket `cms-assets`).
  - Browser mengonversi gambar non-GIF/non-WebP ke **WebP** secara otomatis (`convertImageToWebp`) sebelum unggah.
- **Katalog & Equip (`GET /api/config`, `GET /api/shop`, `POST /api/shop`):**
  - `themeAssets` dikembalikan pada item `type: 'theme'`.
  - `POST /api/shop` (`action: 'equip'`) memvalidasi `themeId` dinamis terhadap katalog aktif CMS (`canEquipTheme(..., catalog)`).
- **Perilaku Tema Personal-Only (Host-Halo dihapus):**
  - Di Beranda maupun halaman ruangan (`/room/[code]`), tema dan seluruh aset visualnya selalu dirender dari `auth.profile.equippedTheme` milik masing-masing pengguna (guest → `classic-green`). Pemain lain di ruangan yang sama melihat tema miliknya sendiri.

---

## 14. Pembaruan Fase 7A & 7B (Rating Opsi A, Ban/Koin Admin, `PAYMENT_AVAILABLE`/`COUNTRY`, Statistik Sesi, Share Card Tema, Stake Pool & Rewarded Ads)

- **Migrasi DB Supabase:**
  - `20270102000000_phase7a_user_ban_and_coin_adjust.sql`: tambah `is_banned boolean not null default false`, `banned_reason text`, `banned_at timestamptz` pada `public.profiles` + partial index `idx_profiles_banned`.
  - `20270102010000_phase7b_ad_refill.sql`: tambah `ad_refills jsonb not null default '{}'::jsonb` pada `public.profiles`.
- **Rating (Opsi A — Skill/WR-Driven):**
  - `rank_points` ditampilkan sebagai **`Rating`** di seluruh UI (`1st: +25, 2nd: +10, 3rd: -5, 4th: -15`, Bomb `+5`, minimum `0`, pertandingan vs Bot `0`).
  - `GET /api/leaderboard` mengecualikan pengguna `is_banned = true` dan menyertakan `winRate` serta `gamesPlayed`.
- **Env Gates (`GET /api/config`):**
  - Mengembalikan `paymentAvailable` (dibaca dari `PAYMENT_AVAILABLE`, fallback `PAYMENT_ENABLE`, default `false`) dan `country` (dibaca dari `COUNTRY`, default `'ID'`).
  - Saat `paymentAvailable === false`: tombol Toko di Navbar disembunyikan, `buy-coins` / `checkout` mengembalikan `503`, namun `POST /api/shop` (`action: 'equip'`) tetap aktif (tersedia melalui tab **Koleksi** di `ProfileModal`).
- **Admin Users (`GET/PATCH /api/admin/users`):**
  - Mendukung `coinsDelta` (`-100000..100000`, saldo dikunci `>= 0`), `isBanned: boolean`, dan `bannedReason?: string` (admin tidak bisa membatasi akunnya sendiri).
  - Guard `403` untuk akun `is_banned = true` aktif di `/api/profile`, `/api/rooms`, `/api/rooms/[code]/{join,start,action,chat,emote}`, `/api/shop`, `/api/payments/checkout`, `/api/daily-claim`, dan `/api/rewards/ad-refill`.
- **Slot Aset Tema #8 (`shareCardBgImageUrl`):**
  - Folder `themes/share-card` (`1080×1350`, max `2 MB`, auto-WebP) pada `POST /api/admin/upload` & `cms_shop_items.theme_assets`.
- **Statistik Sesi (`roundHistory`) & Pool Koin Meja Publik (`entryStake`):**
  - `RoomState` / `SanitizedRoomState` memuat `roundHistory` (maks 20 ronde terakhir), `entryStake` (`0 | 100 | 500 | 2000`, dipaksa `0` untuk Meja Privat), `activePotTotal`, dan `lastPotSettlement` (layered All-In side-pots, `5%` coin sink pada layer diperebutkan, `0%` sink pada uncontested refund, split `75% / 25%`).
  - `POST /api/rooms` & `/join` mengembalikan `402` (`INSUFFICIENT_COINS`) bila saldo kurang dari `entryStake` pada Meja Publik.
- **Rewarded Ads Refill (`POST /api/rewards/ad-refill`):**
  - Mengkredit `+100 FeltCoins` (maks `5×/hari` WIB, cooldown `15 detik`). Modal `RewardedAdModal` memakai countdown 5 detik sementara hingga Google Ads / H5 Games Ads SDK terhubung.

---

## 15. Pembaruan Fase 8 (Design System, Kamus i18n & Kontrak Error API Terstruktur)

- **Design System (`docs/DESIGN_SYSTEM.md`):** aturan wajib anti-tumpang tindih, jarak kursi di luar rail meja (termasuk skirt 3D `12px`), zona tetap (`Live Chat` di **kiri** Desktop & Mobile; status + `Urut` di **kanan** Desktop), dan alignment directional kursi.
- **Kamus i18n (`src/lib/i18n/messages.ts`):** sumber tunggal teks UI Bahasa Indonesia & pesan error standar.
- **Format Error API Terstruktur (`src/lib/errors/catalog.ts` & `jsonNoStore`):**
  - Semua respons error (`status >= 400`) pada seluruh endpoint REST kini mengembalikan:
    ```json
    {
      "code": "VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | ACCOUNT_BANNED | NOT_FOUND | CONFLICT | RATE_LIMITED | INSUFFICIENT_COINS | PAYMENT_DISABLED | SERVICE_UNAVAILABLE | INTERNAL_ERROR",
      "message": "Pesan ramah Bahasa Indonesia (apa yang terjadi + langkah selanjutnya)",
      "error": "Alias kompatibilitas mundur sama dengan message",
      "fieldErrors": { "field": "Pesan opsional" },
      "traceId": "fc-xxxxxxxx"
    }
    ```
  - Client memetakan error melalui `resolveUiError(payload, fallbackCode)` dan memblokir bocoran stack trace / jargon DB.

---

## 16. Pembaruan Fase 10B (Favorit Stiker di Supabase DB)

- **Migrasi DB Supabase (`20270102100513_phase10b_favorite_emotes.sql`):**
  - Menambah kolom `favorite_emotes text[] not null default '{}'::text[]` pada `public.profiles` dengan constraint `profiles_favorite_emotes_max_50` (`cardinality(favorite_emotes) <= 50`), tetap terlindungi RLS ketat (`service_role` only).
- **Endpoint `GET /api/profile` & `PATCH /api/profile`:**
  - Respons `profile` kini menyertakan `favoriteEmotes: string[]`.
  - `PATCH /api/profile` menerima opsional `favoriteEmotes?: string[]`, memvalidasi tipe array (`400` bila tidak valid), men-sanitasi (`sanitizeFavoriteEmotes`: `[a-z0-9_-]{1,48}`, dedup menjaga urutan, maks `50`), menyimpan ke `public.profiles.favorite_emotes`, dan mengembalikan `profile` terbaru.
  - Client (`useAuth.ts`) melakukan update optimistik dengan cermin `localStorage` + auto-sync satu kali jika pengguna sempat menyematkan favorit saat menjadi tamu sebelum login.
