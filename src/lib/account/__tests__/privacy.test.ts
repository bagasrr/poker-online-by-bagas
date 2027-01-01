import { describe, expect, it } from 'vitest';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
import type { RoomState } from '@/lib/games/capsa-banting/types';
import { shouldCountForWinrate } from '../server';

describe('Table email privacy & bot-match winrate exclusion', () => {
  it('never leaks userId, email, or auth tokens inside SanitizedRoomState', () => {
    const room: RoomState = {
      roomCode: 'PRIV01',
      gameType: 'capsa-banting',
      status: 'playing',
      version: 1,
      turnTimerSeconds: 20,
      roundNumber: 1,
      players: [0, 1, 2, 3].map((seatIndex) => ({
        id: `p${seatIndex}`,
        token: `secret-token-${seatIndex}`,
        userId: `user-uuid-${seatIndex}`,
        nickname: `Player${seatIndex}`,
        seatIndex,
        isHost: seatIndex === 0,
        isConnected: true,
        hand: [],
      })),
      currentTurnSeat: 0,
      turnExpiresAt: null,
      countdownEndsAt: null,
      mustIncludeThreeDiamond: true,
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
      createdAt: 1000,
      updatedAt: 1000,
    };

    const sanitized = sanitizeRoomForPlayer(room, 'p0', 2000, 'prod');
    expect(sanitized).not.toBeNull();
    const json = JSON.stringify(sanitized);
    expect(json).not.toContain('secret-token-');
    expect(json).not.toContain('user-uuid-');
    expect(json).not.toContain('email');
    expect(json).toContain('Player1');
  });

  it('excludes matches containing any Bot from PvP winrate calculation', () => {
    expect(shouldCountForWinrate([{}, {}, {}, {}])).toBe(true);
    expect(shouldCountForWinrate([{ isBot: false }, { isBot: false }, { isBot: false }, { isBot: false }])).toBe(true);
    expect(shouldCountForWinrate([{ isBot: false }, { isBot: true }, {}, {}])).toBe(false);
    expect(shouldCountForWinrate([{ isBot: true }, { isBot: true }, { isBot: true }, { isBot: true }])).toBe(false);
  });
});
