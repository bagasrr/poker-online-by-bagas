import { describe, expect, it } from 'vitest';
import {
  assignPlayerChartColors,
  DEFAULT_AVATAR_ID,
  defaultAvatarForSeat,
  isStickerUnlockedForProfile,
  isValidEmoteId,
  MAX_FAVORITE_EMOTES,
  partitionAndSortStickers,
  sanitizeAvatarId,
  sanitizeFavoriteEmotes,
} from '../catalog';

describe('social avatar & emote catalog', () => {
  it('sanitizes valid avatar IDs and falls back to default on unknown values', () => {
    expect(sanitizeAvatarId('cat-cool')).toBe('cat-cool');
    expect(sanitizeAvatarId('panda')).toBe('panda');
    expect(sanitizeAvatarId('unknown-avatar')).toBe(DEFAULT_AVATAR_ID);
    expect(sanitizeAvatarId(null)).toBe(DEFAULT_AVATAR_ID);
  });

  it('validates known taunt emote IDs strictly', () => {
    expect(isValidEmoteId('ngakak')).toBe(true);
    expect(isValidEmoteId('bomb')).toBe(true);
    expect(isValidEmoteId('invalid')).toBe(false);
    expect(isValidEmoteId(123)).toBe(false);
  });

  it('assigns distinct default avatars across seats', () => {
    const seats = [0, 1, 2, 3].map((i) => defaultAvatarForSeat(i));
    expect(new Set(seats).size).toBe(4);
  });

  it('assigns avatar-matched line chart colors and deduplicates matching avatars', () => {
    const colors = assignPlayerChartColors([
      { id: 'p1', avatar: 'cat-orange' },
      { id: 'p2', avatar: 'panda' },
      { id: 'p3', avatar: 'cat-orange' },
      { id: 'p4', avatar: 'robot' },
    ]);
    expect(colors.p1).toBe('#f59e0b');
    expect(colors.p2).toBe('#2dd4bf');
    expect(colors.p4).toBe('#38bdf8');
    expect(new Set(Object.values(colors)).size).toBe(4);
  });

  it('evaluates sticker entitlement for guests, owners, and VIPs', () => {
    expect(isStickerUnlockedForProfile({ id: 'ngakak', isPremium: false }, null)).toBe(true);
    expect(isStickerUnlockedForProfile({ id: 'sultan', isPremium: true }, null)).toBe(false);
    expect(
      isStickerUnlockedForProfile(
        { id: 'sultan', isPremium: true },
        { isVip: false, inventory: ['sticker:sultan'] },
      ),
    ).toBe(true);
    expect(
      isStickerUnlockedForProfile(
        { id: 'panik', isPremium: true },
        { isVip: false, inventory: ['stickers-tengil-pro'] },
      ),
    ).toBe(true);
    expect(
      isStickerUnlockedForProfile(
        { id: 'kopi', isPremium: true },
        { isVip: true, inventory: [] },
      ),
    ).toBe(true);
  });

  it('partitions unlocked/locked stickers and pins favorites at top in exact order', () => {
    const list = [
      { id: 'ngakak', isPremium: false },
      { id: 'bomb', isPremium: false },
      { id: 'santai', isPremium: false },
      { id: 'sultan', isPremium: true },
      { id: 'panik', isPremium: true },
    ];
    const result = partitionAndSortStickers(list, null, ['santai', 'sultan', 'ngakak']);
    expect(result.unlocked.map((s) => s.id)).toEqual(['santai', 'ngakak', 'bomb']);
    expect(result.locked.map((s) => s.id)).toEqual(['sultan', 'panik']);
  });

  it('sanitizes favorite emote lists (dedup, invalid filter, max cap)', () => {
    expect(sanitizeFavoriteEmotes('bad')).toEqual([]);
    expect(
      sanitizeFavoriteEmotes([' santai ', 'ngakak', 'santai', 123, '', 'bad id!', 'ok_1-2']),
    ).toEqual(['santai', 'ngakak', 'ok_1-2']);
    const many = Array.from({ length: 65 }, (_, i) => `emote_${i}`);
    const capped = sanitizeFavoriteEmotes(many);
    expect(capped).toHaveLength(MAX_FAVORITE_EMOTES);
    expect(capped[0]).toBe('emote_0');
    expect(capped[MAX_FAVORITE_EMOTES - 1]).toBe(`emote_${MAX_FAVORITE_EMOTES - 1}`);
  });
});
