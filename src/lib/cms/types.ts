import type { GameType } from '@/lib/games/capsa-banting/types';
import type { ShopItem } from '@/lib/shop/catalog';

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  announcementText: string;
  announcementEnabled: boolean;
  maintenanceMode: boolean;
  spectateEnabled: boolean;
  liveChatEnabled: boolean;
  cardRecommendationEnabled: boolean;
  enabledGames: Record<GameType, boolean>;
  updatedAt: string;
}

export interface CmsSticker {
  id: string;
  label: string;
  emoji: string;
  imageUrl: string | null;
  tone: string;
  isPremium: boolean;
  priceCoins: number;
  priceIdr: number;
  isActive: boolean;
  sortOrder: number;
}

export interface PublicCmsConfig {
  settings: SiteSettings;
  stickers: CmsSticker[];
  shopItems: ShopItem[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitle: 'Main Big Two & Gaple Bareng Geng',
  heroSubtitle:
    'Ruang kartu online privat & publik langsung di browser — tanpa install, riwayat match terekap otomatis.',
  announcementText: '',
  announcementEnabled: false,
  maintenanceMode: false,
  spectateEnabled: true,
  liveChatEnabled: true,
  cardRecommendationEnabled: false,
  enabledGames: {
    'capsa-banting': true,
    'domino-gaple': true,
  },
  updatedAt: new Date(0).toISOString(),
};
