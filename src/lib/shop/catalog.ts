export type BuiltInThemeId = 'classic-green' | 'royal-gold' | 'neon-cyber' | 'warkop-wood';
export type TableThemeId = BuiltInThemeId | (string & {});
export type BombFxId = 'default' | 'golden-blast' | 'lightning-strike';
export type ShopItemType = 'theme' | 'sticker_pack' | 'bomb_fx' | 'club_pass';

export interface ThemeColorTokens {
  bgOuter?: string;
  feltCenter?: string;
  feltEdge?: string;
  railBorder?: string;
  accent?: string;
  cardBg?: string;
  cardBorder?: string;
}

export interface ThemeAssets {
  roomBgImageUrl?: string | null;
  tableSurfaceDesktopImageUrl?: string | null;
  tableSurfaceMobileImageUrl?: string | null;
  cardBackImageUrl?: string | null;
  previewImageUrl?: string | null;
  actionBannerImageUrl?: string | null;
  avatarFrameImageUrl?: string | null;
  colors?: ThemeColorTokens;
}

export type ThemeImageAssetKey = keyof Omit<ThemeAssets, 'colors'>;

export const THEME_ASSET_SLOTS: readonly {
  key: ThemeImageAssetKey;
  label: string;
  folder: string;
  hint: string;
  maxDimension: number;
}[] = [
  {
    key: 'roomBgImageUrl',
    label: 'Background Ruangan',
    folder: 'themes/room-bg',
    hint: '1920×1080 (16:9)',
    maxDimension: 1920,
  },
  {
    key: 'tableSurfaceDesktopImageUrl',
    label: 'Tekstur Meja Desktop',
    folder: 'themes/table-desktop',
    hint: '1600×800 (2:1 oval)',
    maxDimension: 1600,
  },
  {
    key: 'tableSurfaceMobileImageUrl',
    label: 'Tekstur Meja Mobile',
    folder: 'themes/table-mobile',
    hint: '900×1200 (3:4 vertikal)',
    maxDimension: 1200,
  },
  {
    key: 'cardBackImageUrl',
    label: 'Belakang Kartu (Card Back)',
    folder: 'themes/card-back',
    hint: '480×680 (5:7)',
    maxDimension: 720,
  },
  {
    key: 'previewImageUrl',
    label: 'Thumbnail Preview Toko',
    folder: 'themes/preview',
    hint: '800×450 (16:9)',
    maxDimension: 1000,
  },
  {
    key: 'actionBannerImageUrl',
    label: 'Frame Banner Action / Winner',
    folder: 'themes/banner',
    hint: '900×200 PNG transparan',
    maxDimension: 1200,
  },
  {
    key: 'avatarFrameImageUrl',
    label: 'Frame / Border Avatar',
    folder: 'themes/avatar-frame',
    hint: '256×256 PNG transparan',
    maxDimension: 512,
  },
];

export const THEME_COLOR_SLOTS: readonly {
  key: keyof ThemeColorTokens;
  label: string;
  placeholder: string;
}[] = [
  { key: 'bgOuter', label: 'Latar Luar', placeholder: '#071913' },
  { key: 'feltCenter', label: 'Meja Tengah', placeholder: '#14533a' },
  { key: 'feltEdge', label: 'Meja Tepi', placeholder: '#0c3525' },
  { key: 'railBorder', label: 'Rail Meja', placeholder: '#6b4c33' },
  { key: 'accent', label: 'Warna Aksen', placeholder: '#d4af37' },
  { key: 'cardBg', label: 'Kertas Kartu', placeholder: '#fffdf7' },
  { key: 'cardBorder', label: 'Border Kartu', placeholder: '#d6cfc0' },
];

export interface ShopItem {
  id: string;
  type: ShopItemType;
  name: string;
  tagline: string;
  description: string;
  priceCoins: number | null; // null = QRIS/IDR only (e.g. Club Pass)
  priceIdr: number; // IDR price for Midtrans QRIS / e-Wallet (0 for free default theme)
  badge: string;
  previewGradient: string;
  themeId?: TableThemeId;
  bombFxId?: BombFxId;
  clubPassDays?: number;
  themeAssets?: ThemeAssets;
}

export const DEFAULT_THEME_ID: TableThemeId = 'classic-green';
export const DEFAULT_BOMB_FX_ID: BombFxId = 'default';

export const SHOP_CATALOG: ShopItem[] = [
  {
    id: 'club-pass-30d',
    type: 'club_pass',
    name: 'FeltCrew Club Pass (30 Hari)',
    tagline: 'Semua tema VIP terbuka + bonus +25% FeltCoins tiap ronde!',
    description:
      'Buka seluruh tema meja VIP untuk tampilan pribadimu, badge Mahkota VIP emas, akses semua stiker premium, dan bonus +25% FeltCoins di setiap ronde.',
    priceCoins: null,
    priceIdr: 25000,
    badge: '👑 PALING HEMAT',
    previewGradient: 'from-amber-500/35 via-yellow-600/20 to-emerald-950',
    clubPassDays: 30,
  },
  {
    id: 'theme-classic-green',
    type: 'theme',
    name: 'Classic Casino Hijau (Default)',
    tagline: 'Tema bawaan gratis FeltCrew',
    description: 'Meja kasino hijau klasik bawaan FeltCrew — dapat dikustomisasi asetnya lewat Admin.',
    priceCoins: 0,
    priceIdr: 0,
    badge: 'DEFAULT',
    previewGradient: 'from-emerald-900 via-emerald-950 to-black',
    themeId: 'classic-green',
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

function sanitizeSafeAssetUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 512) return null;
  if (trimmed.startsWith('https://') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed;
  }
  return null;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function sanitizeThemeAssets(raw: unknown): ThemeAssets {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: ThemeAssets = {};

  for (const slot of THEME_ASSET_SLOTS) {
    const clean = sanitizeSafeAssetUrl(obj[slot.key]);
    if (clean) out[slot.key] = clean;
  }

  if (obj.colors && typeof obj.colors === 'object') {
    const rawColors = obj.colors as Record<string, unknown>;
    const cleanColors: ThemeColorTokens = {};
    for (const cSlot of THEME_COLOR_SLOTS) {
      const val = rawColors[cSlot.key];
      if (typeof val === 'string' && HEX_COLOR_RE.test(val.trim())) {
        cleanColors[cSlot.key] = val.trim().toLowerCase();
      }
    }
    if (Object.keys(cleanColors).length > 0) {
      out.colors = cleanColors;
    }
  }

  return out;
}

const THEME_SLUG_RE = /^[a-z0-9][a-z0-9-]{1,47}$/;

export function sanitizeTableTheme(raw: unknown): TableThemeId {
  if (typeof raw === 'string') {
    const clean = raw.trim().toLowerCase();
    if (THEME_SLUG_RE.test(clean)) return clean;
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
  catalog: readonly ShopItem[] = SHOP_CATALOG,
): boolean {
  if (themeId === 'classic-green') return true;
  const item = catalog.find((i) => i.type === 'theme' && i.themeId === themeId);
  if (!item) return false;
  if (item.priceCoins === 0 && item.priceIdr === 0) return true;
  if (isVip) return true;
  return ownedItemIds.includes(item.id);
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
