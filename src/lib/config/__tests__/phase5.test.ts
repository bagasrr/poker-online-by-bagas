import { describe, expect, it } from 'vitest';
import { buildPaginationMeta, parsePagination } from '@/lib/admin/pagination';
import { getSiteSettings, invalidateCmsCache } from '@/lib/cms/server';
import { isPaymentEnabled } from '@/lib/config/authFlags';
import { createRoom, deleteRoom, listPublicRoomsPaginated } from '@/lib/rooms/store';
import type { RoomState } from '@/lib/games/capsa-banting/types';

function makePublicRoom(code: string, createdAt: number): RoomState {
  return {
    roomCode: code,
    gameType: 'capsa-banting',
    isPublic: true,
    roomTheme: 'classic-green',
    hostIsVip: false,
    status: 'lobby',
    version: 1,
    turnTimerSeconds: 20,
    roundNumber: 0,
    players: [
      {
        id: `p-${code}`,
        token: `tok-${code}`,
        nickname: `Host ${code}`,
        avatar: 'cat-orange',
        seatIndex: 0,
        isHost: true,
        isConnected: true,
        joinedAt: createdAt,
        lastSeenAt: createdAt,
        hand: [],
      },
    ],
    currentTurnSeat: null,
    turnExpiresAt: null,
    countdownEndsAt: null,
    mustIncludeThreeDiamond: false,
    isFreeTurn: false,
    passedSeats: [],
    lastPlay: null,
    tablePile: [],
    finishOrder: [],
    rematchReadyIds: [],
    winnerId: null,
    winnerSeat: null,
    previousRoundPlayerIds: [],
    previousWinnerId: null,
    lastRoundUsedPreviousWinner: false,
    lastActionText: null,
    createdAt,
    updatedAt: createdAt,
  };
}

describe('isPaymentEnabled', () => {
  it('defaults to false when unset or falsey', () => {
    expect(isPaymentEnabled(undefined)).toBe(false);
    expect(isPaymentEnabled('')).toBe(false);
    expect(isPaymentEnabled('false')).toBe(false);
    expect(isPaymentEnabled('0')).toBe(false);
  });

  it('returns true only when explicitly enabled', () => {
    expect(isPaymentEnabled('true')).toBe(true);
    expect(isPaymentEnabled('TRUE')).toBe(true);
    expect(isPaymentEnabled('1')).toBe(true);
  });
});

describe('admin pagination helpers', () => {
  it('parses and clamps page/pageSize and computes meta', () => {
    const params = parsePagination(new URLSearchParams('page=2&pageSize=10'));
    expect(params).toEqual({ page: 2, pageSize: 10, from: 10, to: 19 });

    const clamped = parsePagination(new URLSearchParams('page=-3&pageSize=999'));
    expect(clamped).toEqual({ page: 1, pageSize: 50, from: 0, to: 49 });

    expect(buildPaginationMeta(2, 10, 23)).toEqual({
      page: 2,
      pageSize: 10,
      total: 23,
      totalPages: 3,
    });
    expect(buildPaginationMeta(1, 10, 0)).toEqual({
      page: 1,
      pageSize: 10,
      total: 0,
      totalPages: 1,
    });
  });
});

describe('listPublicRoomsPaginated', () => {
  it('paginates public waiting rooms with offset, limit, total, and hasMore', async () => {
    const now = Date.now();
    const codes = Array.from({ length: 12 }, (_, i) => `PG${String(i).padStart(2, '0')}AA`);
    for (let i = 0; i < codes.length; i += 1) {
      await createRoom(makePublicRoom(codes[i]!, now - i * 1000));
    }

    try {
      const page1 = await listPublicRoomsPaginated({ offset: 0, limit: 10, now });
      expect(page1.rooms).toHaveLength(10);
      expect(page1.total).toBeGreaterThanOrEqual(12);
      expect(page1.hasMore).toBe(true);

      const page2 = await listPublicRoomsPaginated({ offset: 10, limit: 10, now });
      expect(page2.rooms.length).toBeGreaterThanOrEqual(2);
      expect(page2.hasMore).toBe(false);
    } finally {
      for (const code of codes) {
        await deleteRoom(code);
      }
    }
  });
});

describe('cms cache invalidation', () => {
  it('invalidates cleanly and falls back to default settings without Supabase', async () => {
    invalidateCmsCache();
    const settings = await getSiteSettings();
    expect(settings.enabledGames['capsa-banting']).toBe(true);
    expect(settings.enabledGames['domino-gaple']).toBe(true);
  });
});
