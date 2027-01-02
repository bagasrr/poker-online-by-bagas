export const AVATAR_IDS = [
  'cat-orange',
  'cat-tuxedo',
  'cat-cool',
  'shiba',
  'panda',
  'fox',
  'owl',
  'robot',
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

export interface AvatarMeta {
  id: AvatarId;
  label: string;
  bg: string;
  ring: string;
  lineColor: string;
}

export const AVATAR_LIST: readonly AvatarMeta[] = [
  { id: 'cat-orange', label: 'Kucing Oren', bg: '#f59e0b', ring: '#fde68a', lineColor: '#f59e0b' },
  { id: 'cat-tuxedo', label: 'Kucing Tuxedo', bg: '#334155', ring: '#cbd5e1', lineColor: '#cbd5e1' },
  { id: 'cat-cool', label: 'Kucing Kece', bg: '#7c3aed', ring: '#ddd6fe', lineColor: '#a78bfa' },
  { id: 'shiba', label: 'Shiba', bg: '#ea580c', ring: '#fed7aa', lineColor: '#fb923c' },
  { id: 'panda', label: 'Panda', bg: '#0f766e', ring: '#99f6e4', lineColor: '#2dd4bf' },
  { id: 'fox', label: 'Rubah', bg: '#dc2626', ring: '#fecaca', lineColor: '#f87171' },
  { id: 'owl', label: 'Burung Hantu', bg: '#4f46e5', ring: '#c7d2fe', lineColor: '#818cf8' },
  { id: 'robot', label: 'Robot', bg: '#0284c7', ring: '#bae6fd', lineColor: '#38bdf8' },
];

const FALLBACK_CHART_COLORS = [
  '#34d399',
  '#f472b6',
  '#facc15',
  '#60a5fa',
  '#fb7185',
  '#a3e635',
] as const;

const AVATAR_LINE_COLOR_MAP = new Map<AvatarId, string>(
  AVATAR_LIST.map((a) => [a.id, a.lineColor]),
);

/**
 * Assigns each player a high-contrast line chart color derived from their avatar.
 * Guarantees distinct colors when two or more players share the same avatar preset.
 */
export function assignPlayerChartColors(
  players: readonly { id: string; avatar?: AvatarId }[],
): Record<string, string> {
  const used = new Set<string>();
  const out: Record<string, string> = {};
  for (const player of players) {
    const safeId = sanitizeAvatarId(player.avatar);
    const preferred = AVATAR_LINE_COLOR_MAP.get(safeId) ?? '#f59e0b';
    if (!used.has(preferred)) {
      used.add(preferred);
      out[player.id] = preferred;
      continue;
    }
    const alt =
      FALLBACK_CHART_COLORS.find((c) => !used.has(c)) ?? preferred;
    used.add(alt);
    out[player.id] = alt;
  }
  return out;
}

export const DEFAULT_AVATAR_ID: AvatarId = 'cat-orange';

const AVATAR_SET = new Set<string>(AVATAR_IDS);

export function sanitizeAvatarId(raw: unknown): AvatarId {
  if (typeof raw === 'string' && AVATAR_SET.has(raw)) {
    return raw as AvatarId;
  }
  return DEFAULT_AVATAR_ID;
}

export function defaultAvatarForSeat(seatIndex: number): AvatarId {
  const pool: AvatarId[] = ['cat-tuxedo', 'shiba', 'panda', 'cat-cool'];
  return pool[Math.abs(seatIndex) % pool.length] ?? DEFAULT_AVATAR_ID;
}

export const EMOTE_IDS = [
  'ngakak',
  'bomb',
  'lama',
  'gacor',
  'ampun',
  'santai',
  'sultan',
  'kenabomb',
  'kopi',
  'panik',
] as const;

export type EmoteId = (typeof EMOTE_IDS)[number];

export interface EmoteMeta {
  id: EmoteId;
  emoji: string;
  text: string;
  tone: string;
  premiumPackId?: string;
}

export const EMOTE_LIST: readonly EmoteMeta[] = [
  { id: 'ngakak', emoji: '😹', text: 'Hahaha!', tone: 'bg-amber-400 text-[#1b0e02] border-amber-200' },
  { id: 'bomb', emoji: '😈', text: 'Awas Bomb!', tone: 'bg-rose-600 text-white border-rose-200' },
  { id: 'lama', emoji: '⏰', text: 'Cepetan woy!', tone: 'bg-orange-500 text-white border-orange-200' },
  { id: 'gacor', emoji: '🔥', text: 'Gacor!', tone: 'bg-emerald-500 text-[#052014] border-emerald-200' },
  { id: 'ampun', emoji: '😭', text: 'Ampun Bos', tone: 'bg-sky-500 text-white border-sky-200' },
  { id: 'santai', emoji: '🥶', text: 'Santai aja', tone: 'bg-indigo-500 text-white border-indigo-200' },
  {
    id: 'sultan',
    emoji: '👑',
    text: 'Sultan Masuk!',
    tone: 'bg-yellow-400 text-[#1c1302] border-yellow-100',
    premiumPackId: 'stickers-tengil-pro',
  },
  {
    id: 'kenabomb',
    emoji: '💥',
    text: 'Kena Bomb!',
    tone: 'bg-red-600 text-white border-amber-300',
    premiumPackId: 'stickers-tengil-pro',
  },
  {
    id: 'kopi',
    emoji: '☕',
    text: 'Ngopi dulu',
    tone: 'bg-amber-800 text-amber-100 border-amber-400',
    premiumPackId: 'stickers-tengil-pro',
  },
  {
    id: 'panik',
    emoji: '🥵',
    text: 'Panik gak tuh?',
    tone: 'bg-fuchsia-600 text-white border-fuchsia-200',
    premiumPackId: 'stickers-tengil-pro',
  },
];

const EMOTE_MAP = new Map<string, EmoteMeta>(EMOTE_LIST.map((e) => [e.id, e]));

export function isValidEmoteId(raw: unknown): raw is EmoteId {
  return typeof raw === 'string' && EMOTE_MAP.has(raw);
}

export function getEmoteMeta(id: string): EmoteMeta | null {
  return EMOTE_MAP.get(id) ?? null;
}

export const MAX_FAVORITE_EMOTES = 50;
const FAVORITE_EMOTE_ID_RE = /^[a-z0-9_-]{1,48}$/i;

export function sanitizeFavoriteEmotes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!FAVORITE_EMOTE_ID_RE.test(clean) || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= MAX_FAVORITE_EMOTES) break;
  }
  return out;
}

export type StickerProfileAccess = {
  isVip?: boolean;
  inventory?: readonly string[];
} | null | undefined;

export function isStickerUnlockedForProfile(
  sticker: { id: string; isPremium: boolean },
  profile?: StickerProfileAccess,
): boolean {
  if (!sticker.isPremium) return true;
  if (!profile) return false;
  return Boolean(
    profile.isVip ||
      profile.inventory?.includes('stickers-tengil-pro') ||
      profile.inventory?.includes(`sticker:${sticker.id}`),
  );
}

export function partitionAndSortStickers<T extends { id: string; isPremium: boolean }>(
  stickers: readonly T[],
  profile: StickerProfileAccess,
  favoriteIds: readonly string[],
): { unlocked: T[]; locked: T[] } {
  const unlockedRaw: T[] = [];
  const locked: T[] = [];
  for (const sticker of stickers) {
    if (isStickerUnlockedForProfile(sticker, profile)) {
      unlockedRaw.push(sticker);
    } else {
      locked.push(sticker);
    }
  }
  if (favoriteIds.length === 0) {
    return { unlocked: unlockedRaw, locked };
  }
  const favOrder = new Map<string, number>();
  favoriteIds.forEach((id, idx) => {
    if (!favOrder.has(id)) favOrder.set(id, idx);
  });
  const favorites: T[] = [];
  const others: T[] = [];
  for (const sticker of unlockedRaw) {
    if (favOrder.has(sticker.id)) {
      favorites.push(sticker);
    } else {
      others.push(sticker);
    }
  }
  favorites.sort((a, b) => (favOrder.get(a.id) ?? 0) - (favOrder.get(b.id) ?? 0));
  return { unlocked: [...favorites, ...others], locked };
}

export interface RoomEmoteEvent {
  id: string;
  seatIndex: number;
  nickname: string;
  emoteId: string;
  label?: string;
  emoji?: string;
  imageUrl?: string | null;
  tone?: string;
  sentAt: number;
}

export const RANK_BADGE_LABELS = ['1st', '2nd', '3rd', 'LOSER'] as const;
export const RANK_BADGE_CLASSES = [
  'bg-(--accent-gold) text-[#0c2118] border-amber-100',
  'bg-slate-200 text-slate-900 border-white',
  'bg-amber-700 text-amber-50 border-amber-400',
  'bg-rose-700 text-rose-50 border-rose-400',
] as const;

export function getRankBadge(rank: number): { label: string; badgeClass: string } {
  const idx = Math.max(0, Math.min(RANK_BADGE_LABELS.length - 1, rank - 1));
  return {
    label: RANK_BADGE_LABELS[idx] ?? 'LOSER',
    badgeClass: RANK_BADGE_CLASSES[idx] ?? RANK_BADGE_CLASSES[3],
  };
}
