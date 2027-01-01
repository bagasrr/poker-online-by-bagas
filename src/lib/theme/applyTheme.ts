import {
  DEFAULT_THEME_ID,
  type ShopItem,
  type ThemeAssets,
  type ThemeColorTokens,
  sanitizeTableTheme,
} from '@/lib/shop/catalog';

const IMAGE_VAR_MAP: {
  key: keyof Omit<ThemeAssets, 'colors'>;
  cssVar: string;
  dataAttr: string;
}[] = [
  { key: 'roomBgImageUrl', cssVar: '--theme-room-bg-img', dataAttr: 'data-has-room-bg' },
  {
    key: 'tableSurfaceDesktopImageUrl',
    cssVar: '--theme-table-desktop-img',
    dataAttr: 'data-has-table-desktop-img',
  },
  {
    key: 'tableSurfaceMobileImageUrl',
    cssVar: '--theme-table-mobile-img',
    dataAttr: 'data-has-table-mobile-img',
  },
  { key: 'cardBackImageUrl', cssVar: '--theme-card-back-img', dataAttr: 'data-has-card-back-img' },
  { key: 'actionBannerImageUrl', cssVar: '--theme-banner-img', dataAttr: 'data-has-banner-img' },
  {
    key: 'avatarFrameImageUrl',
    cssVar: '--theme-avatar-frame-img',
    dataAttr: 'data-has-avatar-frame-img',
  },
];

const COLOR_VAR_MAP: { key: keyof ThemeColorTokens; cssVar: string }[] = [
  { key: 'bgOuter', cssVar: '--bg-outer' },
  { key: 'feltCenter', cssVar: '--table-felt-center' },
  { key: 'feltEdge', cssVar: '--table-felt-edge' },
  { key: 'railBorder', cssVar: '--table-rail-border' },
  { key: 'accent', cssVar: '--accent-gold' },
  { key: 'cardBg', cssVar: '--card-bg' },
  { key: 'cardBorder', cssVar: '--card-border' },
];

export function applyActiveTheme(
  themeId: string | null | undefined,
  shopItems?: readonly ShopItem[],
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const activeId = sanitizeTableTheme(themeId ?? DEFAULT_THEME_ID);
  root.dataset.theme = activeId;

  const matched = shopItems?.find(
    (item) => item.type === 'theme' && item.themeId === activeId,
  );
  const assets = matched?.themeAssets;

  for (const { key, cssVar, dataAttr } of IMAGE_VAR_MAP) {
    const rawUrl = assets?.[key];
    if (typeof rawUrl === 'string' && rawUrl.trim()) {
      const safe = rawUrl.trim().replace(/"/g, '%22').replace(/\)/g, '%29');
      root.style.setProperty(cssVar, `url("${safe}")`);
      root.setAttribute(dataAttr, '1');
    } else {
      root.style.removeProperty(cssVar);
      root.removeAttribute(dataAttr);
    }
  }

  for (const { key, cssVar } of COLOR_VAR_MAP) {
    const hex = assets?.colors?.[key];
    if (typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex)) {
      root.style.setProperty(cssVar, hex);
    } else {
      root.style.removeProperty(cssVar);
    }
  }
}
