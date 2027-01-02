import {
  DEFAULT_SITE_SETTINGS,
  type CmsSticker,
  type SiteSettings,
} from '@/lib/cms/types';
import type { GameType } from '@/lib/games/capsa-banting/types';
import {
  type BombFxId,
  SHOP_CATALOG,
  type ShopItem,
  type ShopItemType,
  type TableThemeId,
  sanitizeThemeAssets,
} from '@/lib/shop/catalog';
import { EMOTE_LIST } from '@/lib/social/catalog';
import { getSupabaseServerClient } from '@/lib/supabase/server';

function mapSettingsRow(row: Record<string, unknown>): SiteSettings {
  const rawEnabled =
    row.enabled_games && typeof row.enabled_games === 'object'
      ? (row.enabled_games as Record<string, unknown>)
      : {};
  const enabledGames: Record<GameType, boolean> = {
    'capsa-banting': rawEnabled['capsa-banting'] !== false,
    'domino-gaple': rawEnabled['domino-gaple'] !== false,
  };
  return {
    heroTitle:
      typeof row.hero_title === 'string' && row.hero_title.trim()
        ? row.hero_title.trim()
        : DEFAULT_SITE_SETTINGS.heroTitle,
    heroSubtitle:
      typeof row.hero_subtitle === 'string' && row.hero_subtitle.trim()
        ? row.hero_subtitle.trim()
        : DEFAULT_SITE_SETTINGS.heroSubtitle,
    announcementText:
      typeof row.announcement_text === 'string' ? row.announcement_text.trim() : '',
    announcementEnabled: Boolean(row.announcement_enabled),
    maintenanceMode: Boolean(row.maintenance_mode),
    spectateEnabled: row.spectate_enabled !== false,
    liveChatEnabled: row.live_chat_enabled !== false,
    cardRecommendationEnabled: Boolean(row.card_recommendation_enabled),
    enabledGames,
    updatedAt:
      typeof row.updated_at === 'string' ? row.updated_at : DEFAULT_SITE_SETTINGS.updatedAt,
  };
}

function mapStickerRow(row: Record<string, unknown>): CmsSticker {
  return {
    id: String(row.id),
    label: String(row.label ?? ''),
    emoji: String(row.emoji ?? '✨'),
    imageUrl: typeof row.image_url === 'string' && row.image_url.trim() ? row.image_url : null,
    tone:
      typeof row.tone === 'string' && row.tone.trim()
        ? row.tone
        : 'bg-amber-400 text-[#1b0e02] border-amber-200',
    isPremium: Boolean(row.is_premium),
    priceCoins: Math.max(0, Number(row.price_coins ?? 0)),
    priceIdr: Math.max(0, Number(row.price_idr ?? 0)),
    isActive: row.is_active !== false,
    sortOrder: Number(row.sort_order ?? 100),
  };
}

function mapShopItemRow(row: Record<string, unknown>): ShopItem & { isActive: boolean; sortOrder: number } {
  const type = (
    row.type === 'theme' ||
    row.type === 'sticker_pack' ||
    row.type === 'bomb_fx' ||
    row.type === 'club_pass'
      ? row.type
      : 'theme'
  ) as ShopItemType;
  return {
    id: String(row.id),
    type,
    name: String(row.name ?? ''),
    tagline: String(row.tagline ?? ''),
    description: String(row.description ?? ''),
    priceCoins: row.price_coins === null || row.price_coins === undefined ? null : Math.max(0, Number(row.price_coins)),
    priceIdr: Math.max(0, Number(row.price_idr ?? 0)),
    badge: String(row.badge ?? ''),
    previewGradient:
      typeof row.preview_gradient === 'string' && row.preview_gradient.trim()
        ? row.preview_gradient
        : 'from-emerald-900 via-emerald-950 to-black',
    ...(typeof row.theme_id === 'string' && row.theme_id ? { themeId: row.theme_id as TableThemeId } : {}),
    ...(typeof row.bomb_fx_id === 'string' && row.bomb_fx_id ? { bombFxId: row.bomb_fx_id as BombFxId } : {}),
    ...(typeof row.club_pass_days === 'number' ? { clubPassDays: row.club_pass_days } : {}),
    themeAssets: sanitizeThemeAssets(row.theme_assets),
    isActive: row.is_active !== false,
    sortOrder: Number(row.sort_order ?? 100),
  };
}

function fallbackStickers(): CmsSticker[] {
  return EMOTE_LIST.map((item, idx) => ({
    id: item.id,
    label: item.text,
    emoji: item.emoji,
    imageUrl: null,
    tone: item.tone,
    isPremium: Boolean(item.premiumPackId),
    priceCoins: item.premiumPackId ? 500 : 0,
    priceIdr: item.premiumPackId ? 9000 : 0,
    isActive: true,
    sortOrder: (idx + 1) * 10,
  }));
}

export type CmsShopItemRecord = ShopItem & { isActive: boolean; sortOrder: number };

// ponytail: per-instance 30s TTL cache + CDN s-maxage on /api/config; upgrade to Redis if strict cross-region instant invalidation is needed.
const CMS_CACHE_TTL_MS = 30_000;
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}
let settingsCache: CacheEntry<SiteSettings> | null = null;
let activeStickersCache: CacheEntry<CmsSticker[]> | null = null;
let activeShopItemsCache: CacheEntry<CmsShopItemRecord[]> | null = null;

export function invalidateCmsCache(): void {
  settingsCache = null;
  activeStickersCache = null;
  activeShopItemsCache = null;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const now = Date.now();
  if (settingsCache && settingsCache.expiresAt > now) {
    return settingsCache.value;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return DEFAULT_SITE_SETTINGS;

  const { data, error } = await supabase
    .from('site_settings')
    .select(
      'hero_title, hero_subtitle, announcement_text, announcement_enabled, maintenance_mode, spectate_enabled, live_chat_enabled, card_recommendation_enabled, enabled_games, updated_at',
    )
    .eq('id', 'default')
    .maybeSingle();

  if (error || !data) return DEFAULT_SITE_SETTINGS;
  const mapped = mapSettingsRow(data as Record<string, unknown>);
  settingsCache = { value: mapped, expiresAt: now + CMS_CACHE_TTL_MS };
  return mapped;
}

export async function getCmsStickers(includeInactive = false): Promise<CmsSticker[]> {
  const now = Date.now();
  if (!includeInactive && activeStickersCache && activeStickersCache.expiresAt > now) {
    return activeStickersCache.value;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return fallbackStickers();

  let query = supabase
    .from('cms_stickers')
    .select(
      'id, label, emoji, image_url, tone, is_premium, price_coins, price_idr, is_active, sort_order',
    )
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error || !data || (!includeInactive && data.length === 0)) return fallbackStickers();
  const mapped = data.map((row) => mapStickerRow(row as Record<string, unknown>));
  if (!includeInactive) {
    activeStickersCache = { value: mapped, expiresAt: now + CMS_CACHE_TTL_MS };
  }
  return mapped;
}

export async function getCmsShopItems(includeInactive = false): Promise<CmsShopItemRecord[]> {
  const now = Date.now();
  if (!includeInactive && activeShopItemsCache && activeShopItemsCache.expiresAt > now) {
    return activeShopItemsCache.value;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return SHOP_CATALOG.map((item, idx) => ({
      ...item,
      isActive: true,
      sortOrder: (idx + 1) * 10,
    }));
  }

  let query = supabase
    .from('cms_shop_items')
    .select(
      'id, type, name, tagline, description, price_coins, price_idr, badge, preview_gradient, theme_id, bomb_fx_id, club_pass_days, theme_assets, is_active, sort_order',
    )
    .order('sort_order', { ascending: true });

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error || !data) {
    return SHOP_CATALOG.map((item, idx) => ({
      ...item,
      isActive: true,
      sortOrder: (idx + 1) * 10,
    }));
  }
  const mapped = data.map((row) => mapShopItemRow(row as Record<string, unknown>));
  if (!includeInactive) {
    activeShopItemsCache = { value: mapped, expiresAt: now + CMS_CACHE_TTL_MS };
  }
  return mapped;
}

/**
 * Resolves a purchasable item from either cms_shop_items or an individual premium sticker (`sticker:<id>`).
 */
export async function resolvePurchasableItem(itemId: string): Promise<ShopItem | null> {
  if (itemId.startsWith('sticker:')) {
    const stickerId = itemId.slice('sticker:'.length).trim();
    const stickers = await getCmsStickers(false);
    const st = stickers.find((s) => s.id === stickerId && s.isPremium);
    if (!st) return null;
    return {
      id: `sticker:${st.id}`,
      type: 'sticker_pack',
      name: `Stiker ${st.label}`,
      tagline: 'Stiker eksklusif di meja permainan',
      description: `Buka stiker reaksi "${st.label}" untuk dipakai di Big Two & Domino Gaple.`,
      priceCoins: st.priceCoins > 0 ? st.priceCoins : null,
      priceIdr: st.priceIdr > 0 ? st.priceIdr : 5000,
      badge: '😹 STIKER',
      previewGradient: 'from-emerald-800/50 via-teal-900/40 to-black',
    };
  }

  const items = await getCmsShopItems(false);
  const found = items.find((i) => i.id === itemId);
  if (found) return found;
  return SHOP_CATALOG.find((i) => i.id === itemId) ?? null;
}
