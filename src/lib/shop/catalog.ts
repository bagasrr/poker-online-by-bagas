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
  shareCardBgImageUrl?: string | null;
  colors?: ThemeColorTokens;
}

export type ThemeImageAssetKey = keyof Omit<ThemeAssets, 'colors'>;

export const THEME_ASSET_SLOTS: readonly {
  key: ThemeImageAssetKey;
  label: string;
  folder: string;
  hint: string;
  format: string;
  tips: string;
  aiPrompt: string;
  maxDimension: number;
}[] = [
  {
    key: 'roomBgImageUrl',
    label: 'Background Ruangan',
    folder: 'themes/room-bg',
    hint: '1920×1080 (16:9)',
    format: 'WebP / JPG / PNG',
    tips: 'Gelapkan area tepi (vignette) & hindari detail ramai di tengah agar kartu dan HUD tetap terbaca.',
    aiPrompt:
      'Luxury private classic casino lounge background, slightly elevated wide angle, deep emerald ambient lighting, dark mahogany wood paneling softly blurred in background, subtle warm golden bokeh, calm uncluttered center area for UI overlay, dark vignette edges, no people, no cards, no text, no watermark, 16:9 widescreen',
    maxDimension: 1920,
  },
  {
    key: 'tableSurfaceDesktopImageUrl',
    label: 'Tekstur Meja Desktop',
    folder: 'themes/table-desktop',
    hint: '1600×800 (2:1 oval)',
    format: 'WebP / PNG',
    tips: 'Gunakan tekstur felt/kayu rata dari atas tanpa rail kayu atau kartu (rail otomatis digambar CSS).',
    aiPrompt:
      'Top-down seamless texture of a premium casino table felt surface, wide horizontal 2:1 composition, subtle woven wool grain, soft overhead spotlight glow at center fading smoothly to darker edges, faint minimalist inner trim line, flat 2D game asset, no cards, no chips, no text, no wood rail, 2:1 aspect ratio',
    maxDimension: 1600,
  },
  {
    key: 'tableSurfaceMobileImageUrl',
    label: 'Tekstur Meja Mobile',
    folder: 'themes/table-mobile',
    hint: '900×1200 (3:4 vertikal)',
    format: 'WebP / PNG',
    tips: 'Orientasi vertikal portrait khusus layar HP berdiri; pastikan area tengah tenang dan tidak silau.',
    aiPrompt:
      'Top-down texture of a premium casino card game table felt surface, vertical portrait 3:4 orientation for mobile screen, subtle woven wool fabric grain, gentle center spotlight fading to darker vignette edges, delicate inner border accent, flat 2D UI game background, no cards, no chips, no text, 3:4 aspect ratio',
    maxDimension: 1200,
  },
  {
    key: 'cardBackImageUrl',
    label: 'Belakang Kartu (Card Back)',
    folder: 'themes/card-back',
    hint: '480×680 (5:7)',
    format: 'WebP / PNG',
    tips: 'Desain simetris vertikal dengan kontras jelas supaya tumpukan kartu lawan tetap terlihat rapi.',
    aiPrompt:
      'Ornate classic casino playing card back design, rich symmetrical filigree geometric pattern, thin crisp ivory outer border, subtle central emblem, high contrast, flat orthographic top-down illustration, crisp vector-like edges, no text, no numbers, no shadows, 5:7 vertical ratio',
    maxDimension: 720,
  },
  {
    key: 'previewImageUrl',
    label: 'Thumbnail Preview Toko',
    folder: 'themes/preview',
    hint: '800×450 (16:9)',
    format: 'WebP / JPG / PNG',
    tips: 'Tampil di etalase Toko. Sisakan ruang lega dan jangan tempel teks harga/nama di dalam gambar.',
    aiPrompt:
      'Stylish game shop showcase banner featuring a sleek wide casino card table with metallic rim under warm dramatic lighting, fanned pair of ornate playing cards near corner, moody velvet lounge backdrop, clean mobile-game UI art style, no text, no logos, no watermarks, 16:9',
    maxDimension: 1000,
  },
  {
    key: 'actionBannerImageUrl',
    label: 'Frame Banner Action / Winner',
    folder: 'themes/banner',
    hint: '900×200 PNG transparan',
    format: 'PNG / WebP transparan',
    tips: 'Wajib latar transparan & ruang tengah polos gelap agar tulisan "1ST WINNER!" / "FLUSH!" terbaca tajam.',
    aiPrompt:
      'Wide horizontal sleek casino victory banner ribbon frame, dark rich bevel metallic border with subtle gleaming edge highlight, minimalist art-deco corner accents, completely empty dark interior for overlay text, isolated on solid transparent background, crisp 2D game UI asset, no text, no letters, no watermark',
    maxDimension: 1200,
  },
  {
    key: 'avatarFrameImageUrl',
    label: 'Frame / Border Avatar',
    folder: 'themes/avatar-frame',
    hint: '256×256 PNG transparan',
    format: 'PNG / WebP transparan',
    tips: 'Wajib bentuk cincin dengan bagian tengah bolong transparan (1:1) agar foto avatar pemain tidak tertutup.',
    aiPrompt:
      'Circular luxury casino avatar frame ring ornament, metallic beveled circle with delicate jewel accents at top and bottom, completely hollow empty transparent center for portrait, isolated on transparent background, crisp flat 2D game UI icon asset, symmetrical, no text, no face, 1:1 square',
    maxDimension: 512,
  },
  {
    key: 'shareCardBgImageUrl',
    label: 'Background Kartu Share (IG/WA)',
    folder: 'themes/share-card',
    hint: '1080×1350 (4:5 vertikal)',
    format: 'WebP / JPG / PNG',
    tips: 'Latar vertikal untuk kartu hasil ronde yang dibagikan ke WA/IG Story. Hindari teks & biarkan area tengah tenang.',
    aiPrompt:
      'Luxury vertical mobile card game victory poster background, dark velvet felt gradient fading to vignette borders, subtle metallic corner filigree framing, calm uncluttered dark center area for leaderboard and stats overlay text, soft top spotlight, no people, no cards, no text, no numbers, no watermark, 4:5 vertical portrait',
    maxDimension: 1350,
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
