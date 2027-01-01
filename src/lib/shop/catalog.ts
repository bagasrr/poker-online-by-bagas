export type TableThemeId = 'classic-green' | 'royal-gold' | 'neon-cyber' | 'warkop-wood';
export type BombFxId = 'default' | 'golden-blast' | 'lightning-strike';
export type ShopItemType = 'theme' | 'sticker_pack' | 'bomb_fx' | 'club_pass';

export interface ShopItem {
  id: string;
  type: ShopItemType;
  name: string;
  tagline: string;
  description: string;
  priceCoins: number | null; // null = QRIS/IDR only (e.g. Club Pass)
  priceIdr: number; // IDR price for Midtrans QRIS / e-Wallet
  badge: string;
  previewGradient: string;
  themeId?: TableThemeId;
  bombFxId?: BombFxId;
  clubPassDays?: number;
}

export const DEFAULT_THEME_ID: TableThemeId = 'classic-green';
export const DEFAULT_BOMB_FX_ID: BombFxId = 'default';

export const SHOP_CATALOG: ShopItem[] = [
  {
    id: 'club-pass-30d',
    type: 'club_pass',
    name: 'FeltCrew Club Pass (30 Hari)',
    tagline: 'Host-Halo: 1 orang VIP, 1 meja ikut mewah!',
    description:
      'Semua tema meja VIP langsung terbuka, badge Mahkota VIP emas, bonus +25% FeltCoins tiap ronde, dan saat kamu jadi Host seluruh 4 pemain di mejamu ikut merasakan tema meja VIP.',
    priceCoins: null,
    priceIdr: 25000,
    badge: '👑 PALING HEMAT',
    previewGradient: 'from-amber-500/35 via-yellow-600/20 to-emerald-950',
    clubPassDays: 30,
  },
  {
    id: 'theme-royal-gold',
    type: 'theme',
    name: 'Meja Royal Gold Casino',
    tagline: 'Nuansa ruang VIP Makau & Vegas',
    description: 'Latar beludru merah marun & aksen emas mewah dengan permukaan meja royal.',
    priceCoins: 800,
    priceIdr: 15000,
    badge: '✨ TEMA VIP',
    previewGradient: 'from-rose-950 via-red-900 to-amber-900',
    themeId: 'royal-gold',
  },
  {
    id: 'theme-neon-cyber',
    type: 'theme',
    name: 'Meja Neon Cyberpunk',
    tagline: 'Lampu neon ungu-cyan modern',
    description: 'Meja gelap futuristik dengan tepi bercahaya cyan dan tombol aksen neon.',
    priceCoins: 900,
    priceIdr: 15000,
    badge: '⚡ TEMA VIP',
    previewGradient: 'from-indigo-950 via-purple-900 to-cyan-900',
    themeId: 'neon-cyber',
  },
  {
    id: 'theme-warkop-wood',
    type: 'theme',
    name: 'Meja Warkop Kayu Klasik',
    tagline: 'Vibe nongkrong hangat bareng geng',
    description: 'Permukaan kayu jati hangat ala meja tongkrongan kopi malam hari.',
    priceCoins: 600,
    priceIdr: 10000,
    badge: '☕ FAVORIT',
    previewGradient: 'from-amber-950 via-stone-800 to-yellow-950',
    themeId: 'warkop-wood',
  },
  {
    id: 'fx-golden-blast',
    type: 'bomb_fx',
    name: 'Efek Bomb Ledakan Emas',
    tagline: 'Bikin lawan kaget pas banting Bomb',
    description: 'Kilatan cincin emas & aura menyala di layar meja saat kamu menjatuhkan Bomb.',
    priceCoins: 700,
    priceIdr: 12000,
    badge: '💥 EFEK BOMB',
    previewGradient: 'from-yellow-600/40 via-amber-800/35 to-black',
    bombFxId: 'golden-blast',
  },
  {
    id: 'fx-lightning-strike',
    type: 'bomb_fx',
    name: 'Efek Bomb Petir Biru',
    tagline: 'Aura petir menyambar kartu 2 lawan',
    description: 'Kilatan petir elektrik cyan saat kartu Bomb kamu menghancurkan kartu tertinggi.',
    priceCoins: 750,
    priceIdr: 12000,
    badge: '⚡ EFEK BOMB',
    previewGradient: 'from-sky-500/40 via-indigo-900/40 to-black',
    bombFxId: 'lightning-strike',
  },
  {
    id: 'stickers-tengil-pro',
    type: 'sticker_pack',
    name: 'Pack Stiker Sultan & Tengil',
    tagline: '4 stiker reaksi eksklusif tambahan',
    description: 'Buka stiker ekstra "Kena Bomb!", "Sultan", "Kopi Dulu", dan "Ampun Bang" di meja.',
    priceCoins: 500,
    priceIdr: 9000,
    badge: '😹 STIKER',
    previewGradient: 'from-emerald-800/50 via-teal-900/40 to-black',
  },
];

export const FREE_THEMES: { id: TableThemeId; name: string }[] = [
  { id: 'classic-green', name: 'Classic Casino Hijau' },
];

export function getShopItem(itemId: string): ShopItem | undefined {
  return SHOP_CATALOG.find((item) => item.id === itemId);
}

export function sanitizeTableTheme(raw: unknown): TableThemeId {
  if (
    raw === 'classic-green' ||
    raw === 'royal-gold' ||
    raw === 'neon-cyber' ||
    raw === 'warkop-wood'
  ) {
    return raw;
  }
  return DEFAULT_THEME_ID;
}

export function sanitizeBombFx(raw: unknown): BombFxId {
  if (raw === 'default' || raw === 'golden-blast' || raw === 'lightning-strike') {
    return raw;
  }
  return DEFAULT_BOMB_FX_ID;
}

export function isClubPassActive(clubPassUntil: string | null | undefined, now = Date.now()): boolean {
  if (!clubPassUntil) return false;
  const ts = Date.parse(clubPassUntil);
  return Number.isFinite(ts) && ts > now;
}

export function canEquipTheme(
  themeId: TableThemeId,
  ownedItemIds: string[],
  isVip: boolean,
): boolean {
  if (themeId === 'classic-green' || isVip) return true;
  const item = SHOP_CATALOG.find((i) => i.themeId === themeId);
  return Boolean(item && ownedItemIds.includes(item.id));
}

export function canEquipBombFx(
  fxId: BombFxId,
  ownedItemIds: string[],
  isVip: boolean,
): boolean {
  if (fxId === 'default' || isVip) return true;
  const item = SHOP_CATALOG.find((i) => i.bombFxId === fxId);
  return Boolean(item && ownedItemIds.includes(item.id));
}

export function formatIdr(amount: number): string {
  return `Rp${amount.toLocaleString('id-ID')}`;
}
