import { describe, expect, it } from 'vitest';
import {
  canEquipTheme,
  sanitizeTableTheme,
  sanitizeThemeAssets,
  SHOP_CATALOG,
} from '@/lib/shop/catalog';

describe('Phase 6 dynamic theme assets & personal-only theme rules', () => {
  it('sanitizes theme asset URLs and rejects unsafe schemes', () => {
    const cleaned = sanitizeThemeAssets({
      roomBgImageUrl: 'https://cdn.example.com/themes/room-bg/bg.webp',
      tableSurfaceDesktopImageUrl: '/local/table.webp',
      tableSurfaceMobileImageUrl: 'javascript:alert(1)',
      cardBackImageUrl: 'data:image/png;base64,abc',
      previewImageUrl: 'http://insecure.example.com/preview.webp',
      actionBannerImageUrl: 'https://cdn.example.com/themes/banner/win.webp',
      avatarFrameImageUrl: '//protocol-relative.example.com/frame.png',
      colors: {
        bgOuter: '#0A1B14',
        accent: 'not-a-hex',
        feltCenter: '#14533a',
        cardBg: '#fffdf7',
      },
    });

    expect(cleaned.roomBgImageUrl).toBe('https://cdn.example.com/themes/room-bg/bg.webp');
    expect(cleaned.tableSurfaceDesktopImageUrl).toBe('/local/table.webp');
    expect(cleaned.tableSurfaceMobileImageUrl).toBeUndefined();
    expect(cleaned.cardBackImageUrl).toBeUndefined();
    expect(cleaned.previewImageUrl).toBeUndefined();
    expect(cleaned.actionBannerImageUrl).toBe('https://cdn.example.com/themes/banner/win.webp');
    expect(cleaned.avatarFrameImageUrl).toBeUndefined();
    expect(cleaned.colors).toEqual({
      bgOuter: '#0a1b14',
      feltCenter: '#14533a',
      cardBg: '#fffdf7',
    });
  });

  it('allows dynamic theme slugs while falling back on invalid values', () => {
    expect(sanitizeTableTheme('royal-gold')).toBe('royal-gold');
    expect(sanitizeTableTheme('Sakura-Night-2027')).toBe('sakura-night-2027');
    expect(sanitizeTableTheme('bad slug!')).toBe('classic-green');
    expect(sanitizeTableTheme('')).toBe('classic-green');
    expect(sanitizeTableTheme(null)).toBe('classic-green');
  });

  it('evaluates dynamic CMS themes for free, owned, VIP, and unknown themes', () => {
    const customCatalog = [
      ...SHOP_CATALOG,
      {
        id: 'theme-sakura',
        type: 'theme' as const,
        name: 'Meja Sakura',
        tagline: 'Nuansa musim semi',
        description: 'Tema custom CMS',
        priceCoins: 500,
        priceIdr: 12000,
        badge: 'BARU',
        previewGradient: 'from-pink-900 to-black',
        themeId: 'sakura',
      },
      {
        id: 'theme-free-event',
        type: 'theme' as const,
        name: 'Meja Event Gratis',
        tagline: 'Gratis semua pemain',
        description: 'Tema gratis dari CMS',
        priceCoins: 0,
        priceIdr: 0,
        badge: 'GRATIS',
        previewGradient: 'from-emerald-900 to-black',
        themeId: 'event-free',
      },
    ];

    expect(canEquipTheme('classic-green', [], false, customCatalog)).toBe(true);
    expect(canEquipTheme('event-free', [], false, customCatalog)).toBe(true);
    expect(canEquipTheme('sakura', [], false, customCatalog)).toBe(false);
    expect(canEquipTheme('sakura', ['theme-sakura'], false, customCatalog)).toBe(true);
    expect(canEquipTheme('sakura', [], true, customCatalog)).toBe(true);
    expect(canEquipTheme('non-existent', ['theme-sakura'], true, customCatalog)).toBe(false);
  });
});
