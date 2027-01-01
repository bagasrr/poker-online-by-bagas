import { describe, expect, it } from 'vitest';
import { getSiteSettings, invalidateCmsCache } from '@/lib/cms/server';
import { DEFAULT_SITE_SETTINGS } from '@/lib/cms/types';
import { sanitizeRoomForSpectator } from '@/lib/games/capsa-banting/engine';
import type { RoomState } from '@/lib/games/capsa-banting/types';
import { createRoom, deleteRoom, listPublicRoomsPaginated } from '@/lib/rooms/store';

function makePlayingPublicRoom(code: string, status: RoomState['status']): RoomState {
  const now = Date.now();
  return {
    roomCode: code,
    gameType: 'capsa-banting',
    isPublic: true,
    roomTheme: 'classic-green',
    hostIsVip: false,
    status,
    version: 3,
    turnTimerSeconds: 20,
    roundNumber: 1,
    players: [0, 1, 2, 3].map((seat) => ({
      id: `p-${code}-${seat}`,
      token: `tok-${code}-${seat}`,
      nickname: `Pemain ${seat + 1}`,
      avatar: 'cat-orange',
      seatIndex: seat,
      isHost: seat === 0,
      isConnected: true,
      joinedAt: now - (4 - seat) * 1000,
      lastSeenAt: now,
      hand: [
        { rank: 3, suit: 'D' },
        { rank: 15, suit: 'S' },
      ],
    })),
    currentTurnSeat: 0,
    turnExpiresAt: now + 20_000,
    countdownEndsAt: now - 10_000,
    mustIncludeThreeDiamond: true,
    isFreeTurn: false,
    passedSeats: [],
    lastPlay: {
      playerId: `p-${code}-0`,
      playerNickname: 'Pemain 1',
      seatIndex: 0,
      comboType: 'single',
      comboLabel: 'Single 3♦',
      combo: {
        type: 'single',
        label: 'Single 3♦',
        cardCount: 1,
        fiveCardCategory: 0,
        cards: [{ rank: 3, suit: 'D' }],
        strength: [1, 3, 0],
        isBomb: false,
      },
      cards: [{ rank: 3, suit: 'D' }],
      wasBomb: false,
    },
    tablePile: [
      {
        playerId: `p-${code}-0`,
        playerNickname: 'Pemain 1',
        seatIndex: 0,
        comboType: 'single',
        comboLabel: 'Single 3♦',
        combo: {
          type: 'single',
          label: 'Single 3♦',
          cardCount: 1,
          fiveCardCategory: 0,
          cards: [{ rank: 3, suit: 'D' }],
          strength: [1, 3, 0],
          isBomb: false,
        },
        cards: [{ rank: 3, suit: 'D' }],
        wasBomb: false,
      },
    ],
    finishOrder: status === 'finished' ? [`p-${code}-0`, `p-${code}-1`, `p-${code}-2`, `p-${code}-3`] : [],
    rematchReadyIds: [],
    winnerId: status === 'finished' ? `p-${code}-0` : null,
    winnerSeat: status === 'finished' ? 0 : null,
    previousRoundPlayerIds: [],
    previousWinnerId: null,
    lastRoundUsedPreviousWinner: false,
    lastActionText: 'Pemain 1 turun Single 3♦.',
    createdAt: now - 5000,
    updatedAt: now,
  };
}

describe('sanitizeRoomForSpectator', () => {
  it('NEVER leaks any private hands during playing status', () => {
    const room = makePlayingPublicRoom('SPEC01', 'playing');
    const state = sanitizeRoomForSpectator(room);

    expect(state.isSpectator).toBe(true);
    expect(state.appMode).toBe('prod');
    expect(state.myHand).toEqual([]);
    expect(state.tablePile).toHaveLength(1);
    expect(state.lastPlay?.comboLabel).toBe('Single 3♦');
    for (const p of state.players) {
      expect(p.cardCount).toBe(2);
      expect(p.revealedHand).toBeUndefined();
    }
  });

  it('reveals hands only after round finished', () => {
    const room = makePlayingPublicRoom('SPEC02', 'finished');
    const state = sanitizeRoomForSpectator(room);

    expect(state.isSpectator).toBe(true);
    for (const p of state.players) {
      expect(p.revealedHand).toHaveLength(2);
    }
  });
});

describe('card recommendation default setting', () => {
  it('defaults to false in DEFAULT_SITE_SETTINGS and getSiteSettings fallback', async () => {
    expect(DEFAULT_SITE_SETTINGS.cardRecommendationEnabled).toBe(false);
    invalidateCmsCache();
    const settings = await getSiteSettings();
    expect(settings.cardRecommendationEnabled).toBe(false);
  });
});

describe('listPublicRoomsPaginated spectatable filter', () => {
  it('includes playing public rooms only when includeSpectatable is true', async () => {
    const code = 'SPEC03';
    await createRoom(makePlayingPublicRoom(code, 'playing'));
    try {
      const lobbyOnly = await listPublicRoomsPaginated({
        offset: 0,
        limit: 50,
        includeSpectatable: false,
      });
      expect(lobbyOnly.rooms.some((r) => r.roomCode === code)).toBe(false);

      const withSpectate = await listPublicRoomsPaginated({
        offset: 0,
        limit: 50,
        includeSpectatable: true,
      });
      const found = withSpectate.rooms.find((r) => r.roomCode === code);
      expect(found).toBeDefined();
      expect(found?.canSpectate).toBe(true);
      expect(found?.status).toBe('playing');
    } finally {
      await deleteRoom(code);
    }
  });
});
