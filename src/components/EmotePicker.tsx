'use client';

import { Lock, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { UserProfile } from '@/lib/account/server';
import type { CmsSticker } from '@/lib/cms/types';
import { MESSAGES } from '@/lib/i18n/messages';
import { EMOTE_LIST, partitionAndSortStickers } from '@/lib/social/catalog';
import {
  FAVORITE_EMOTES_EVENT,
  getFavoriteEmoteIds,
  toggleFavoriteEmoteId,
} from '@/lib/storage/localStats';

interface EmotePickerProps {
  stickers: readonly CmsSticker[];
  profile?: UserProfile | null;
  disabled?: boolean;
  onSelect: (sticker: CmsSticker, unlocked: boolean) => void;
  onToggleFavorite?: (emoteId: string) => void | Promise<void>;
  testIdPrefix?: string;
  className?: string;
}

export function EmotePicker({
  stickers,
  profile = null,
  disabled = false,
  onSelect,
  onToggleFavorite,
  testIdPrefix = 'emote',
  className = '',
}: EmotePickerProps) {
  const [activeTab, setActiveTab] = useState<'unlocked' | 'locked'>('unlocked');
  // Picker only mounts on client click, so lazy init avoids a 1-frame unsorted flash after reload.
  const [localFavoriteIds, setLocalFavoriteIds] = useState<string[]>(() => getFavoriteEmoteIds());

  useEffect(() => {
    const sync = () => setLocalFavoriteIds(getFavoriteEmoteIds());
    sync();
    window.addEventListener(FAVORITE_EMOTES_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(FAVORITE_EMOTES_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const favoriteIds = profile ? profile.favoriteEmotes : localFavoriteIds;

  const normalizedStickers = useMemo<CmsSticker[]>(
    () =>
      stickers.length > 0
        ? [...stickers]
        : EMOTE_LIST.map((e, idx) => ({
            id: e.id,
            label: e.text,
            emoji: e.emoji,
            imageUrl: null,
            tone: e.tone,
            isPremium: Boolean(e.premiumPackId),
            priceCoins: e.premiumPackId ? 500 : 0,
            priceIdr: e.premiumPackId ? 9000 : 0,
            isActive: true,
            sortOrder: idx * 10,
          })),
    [stickers],
  );

  const { unlocked, locked } = useMemo(
    () => partitionAndSortStickers(normalizedStickers, profile, favoriteIds),
    [favoriteIds, normalizedStickers, profile],
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const handleToggleFavorite = (emoteId: string) => {
    if (profile && onToggleFavorite) {
      void onToggleFavorite(emoteId);
      return;
    }
    setLocalFavoriteIds(toggleFavoriteEmoteId(emoteId));
  };

  return (
    <div
      data-testid={`${testIdPrefix}-picker`}
      role="menu"
      aria-label={MESSAGES.emotePicker.ariaLabel}
      className={className}
    >
      {/* Unlocked vs Locked Tabs */}
      <div className="grid grid-cols-2 gap-1 mb-2">
        <button
          type="button"
          data-testid={`${testIdPrefix}-tab-unlocked`}
          aria-pressed={activeTab === 'unlocked'}
          onClick={() => setActiveTab('unlocked')}
          className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
            activeTab === 'unlocked'
              ? 'bg-(--accent-gold) text-[#0c2118] border-amber-200'
              : 'bg-black/30 text-(--text-muted) border-white/10 hover:bg-white/10'
          }`}
        >
          {MESSAGES.emotePicker.unlockedTab} ({unlocked.length})
        </button>
        <button
          type="button"
          data-testid={`${testIdPrefix}-tab-locked`}
          aria-pressed={activeTab === 'locked'}
          onClick={() => setActiveTab('locked')}
          className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
            activeTab === 'locked'
              ? 'bg-(--accent-gold) text-[#0c2118] border-amber-200'
              : 'bg-black/30 text-(--text-muted) border-white/10 hover:bg-white/10'
          }`}
        >
          <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>
            {MESSAGES.emotePicker.lockedTab} ({locked.length})
          </span>
        </button>
      </div>

      {/* Scrollable Sticker Grid */}
      {activeTab === 'unlocked' ? (
        unlocked.length === 0 ? (
          <p className="py-5 px-2 text-center text-[11px] text-(--text-muted)">
            {MESSAGES.emotePicker.emptyUnlocked}
          </p>
        ) : (
          <div className="max-h-[216px] overflow-y-auto pr-0.5 grid grid-cols-3 gap-1.5">
            {unlocked.map((item) => {
              const isFav = favoriteSet.has(item.id);
              return (
                <div key={item.id} className="relative">
                  <button
                    type="button"
                    role="menuitem"
                    disabled={disabled}
                    data-testid={`${testIdPrefix}-send-${item.id}`}
                    onClick={() => onSelect(item, true)}
                    className={`w-full h-full flex flex-col items-center justify-center gap-0.5 px-1.5 pt-3.5 pb-1.5 rounded-xl bg-black/35 hover:bg-white/15 border disabled:opacity-45 transition ${
                      isFav ? 'border-(--accent-gold)/55' : 'border-white/10'
                    }`}
                  >
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt={item.label} className="w-7 h-7 object-contain" />
                    ) : (
                      <span aria-hidden="true" className="text-lg leading-none">
                        {item.emoji}
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-(--text-primary) leading-tight truncate max-w-full">
                      {item.label}
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid={`${testIdPrefix}-fav-${item.id}`}
                    aria-pressed={isFav}
                    aria-label={
                      isFav
                        ? MESSAGES.emotePicker.favoriteRemoveAria
                        : MESSAGES.emotePicker.favoriteAddAria
                    }
                    title={
                      isFav
                        ? MESSAGES.emotePicker.favoriteRemoveAria
                        : MESSAGES.emotePicker.favoriteAddAria
                    }
                    onClick={() => handleToggleFavorite(item.id)}
                    className="absolute top-0.5 right-0.5 z-10 w-5 h-5 rounded-md flex items-center justify-center hover:bg-white/15 transition"
                  >
                    <Star
                      className={
                        isFav
                          ? 'w-3 h-3 text-(--accent-gold) fill-current'
                          : 'w-3 h-3 text-white/40 hover:text-white/80'
                      }
                      aria-hidden="true"
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : locked.length === 0 ? (
        <p className="py-5 px-2 text-center text-[11px] text-(--text-muted)">
          {MESSAGES.emotePicker.emptyLocked}
        </p>
      ) : (
        <div className="max-h-[216px] overflow-y-auto pr-0.5 grid grid-cols-3 gap-1.5">
          {locked.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={disabled}
              data-testid={`${testIdPrefix}-send-${item.id}`}
              onClick={() => onSelect(item, false)}
              title={MESSAGES.emotePicker.lockedNotice}
              className="relative flex flex-col items-center justify-center gap-0.5 px-1.5 pt-3 pb-1.5 rounded-xl bg-black/25 hover:bg-white/10 border border-white/10 opacity-75 hover:opacity-100 disabled:opacity-45 transition"
            >
              <Lock
                className="w-3 h-3 text-(--accent-gold) absolute top-1 right-1"
                aria-hidden="true"
              />
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt={item.label} className="w-7 h-7 object-contain" />
              ) : (
                <span aria-hidden="true" className="text-lg leading-none">
                  {item.emoji}
                </span>
              )}
              <span className="text-[10px] font-bold text-(--text-primary) leading-tight truncate max-w-full">
                {item.label}
              </span>
              <span className="text-[9px] font-bold text-(--accent-gold)">
                {item.priceCoins > 0 ? `${item.priceCoins} Koin` : MESSAGES.emotePicker.lockedBadge}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
