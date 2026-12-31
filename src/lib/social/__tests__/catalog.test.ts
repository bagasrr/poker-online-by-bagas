import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AVATAR_ID,
  defaultAvatarForSeat,
  isValidEmoteId,
  sanitizeAvatarId,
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
});
