export const MESSAGES = {
  errors: {
    UNAUTHORIZED:
      'Sesi kamu belum aktif atau sudah berakhir. Masuk kembali dengan Google untuk melanjutkan.',
    FORBIDDEN:
      'Kamu belum memiliki akses untuk tindakan ini. Kembali ke beranda atau hubungi pengelola.',
    ACCOUNT_BANNED:
      'Akun kamu sedang dibatasi sementara oleh pengelola FeltCrew. Hubungi kami lewat halaman Tentang bila butuh bantuan.',
    NOT_FOUND:
      'Data yang kamu cari tidak ditemukan atau sudah berakhir. Periksa kembali lalu coba lagi.',
    VALIDATION_ERROR:
      'Data yang kamu masukkan belum sesuai. Periksa kembali isian formulir lalu coba lagi.',
    CONFLICT:
      'Terjadi perubahan bersamaan di server. Muat ulang sebentar lalu ulangi langkahmu.',
    RATE_LIMITED:
      'Terlalu banyak permintaan dalam waktu singkat. Tunggu beberapa detik lalu coba lagi.',
    INSUFFICIENT_COINS:
      'Saldo FeltCoins belum mencukupi untuk meja ini. Tonton iklan singkat untuk isi +100 koin gratis.',
    PAYMENT_DISABLED:
      'Pembayaran belum tersedia saat ini. Kamu tetap bisa memakai item yang sudah ada di tab Koleksi.',
    SERVICE_UNAVAILABLE:
      'Layanan sedang sibuk atau dalam pemeliharaan sementara. Tunggu sebentar lalu coba lagi.',
    INTERNAL_ERROR:
      'Permintaan belum dapat diproses karena gangguan sementara. Coba ulangi beberapa saat lagi.',
    NETWORK_ERROR:
      'Koneksi internet terputus sementara. Periksa jaringanmu lalu coba lagi.',
  },
  liveChat: {
    title: 'Live Chat',
    subtitleSpectator: 'Penonton • komentar & stiker',
    subtitlePlayer: 'Terhubung dengan penonton',
    emptyState: 'Belum ada komentar. Sapa pemain atau kirim stiker pertamamu.',
    placeholder: 'Tulis komentar...',
    openAria: 'Buka Live Chat',
    closeAria: 'Tutup Live Chat',
    sendAria: 'Kirim pesan',
    stickerAria: 'Pilih stiker',
    rolePlayer: 'Pemain',
    roleViewer: 'Penonton',
  },
  roundResult: {
    botPracticeTooltip: 'Tercatat di Riwayat, tidak dihitung ke Winrate PvP',
    shareButton: 'Bagikan Hasil',
    leaveButton: 'Udahan',
    rematchButton: 'Ikut Lagi',
    waitingHost: 'Siap! Menunggu Host mulai...',
    sessionTab: 'Statistik Sesi',
    roundTab: 'Hasil Ronde Ini',
  },
  table: {
    waitingTurn: 'Menunggu Giliran',
    yourTurn: 'Giliranmu',
    dealing: 'Membagikan kartu...',
    sortPrefix: 'Urut:',
    sortRank: 'Nilai',
    sortSuit: 'Kembang',
    sortCombo: 'Kombo',
    hintButton: 'Saran',
    cancelSelect: 'Batal',
    kickButton: 'Keluarkan',
  },
  emotePicker: {
    ariaLabel: 'Pilih stiker reaksi',
    unlockedTab: 'Terbuka',
    lockedTab: 'Terkunci',
    emptyUnlocked: 'Belum ada stiker yang tersedia saat ini.',
    emptyLocked: 'Semua stiker sudah kamu miliki!',
    favoriteAddAria: 'Sematkan ke favorit',
    favoriteRemoveAria: 'Hapus dari favorit',
    lockedBadge: 'Toko',
    lockedNotice: 'Stiker ini masih terkunci. Buka lewat Toko atau keanggotaan VIP.',
  },
} as const;

export type ErrorMessageKey = keyof typeof MESSAGES.errors;

export function formatMessage(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`,
  );
}
