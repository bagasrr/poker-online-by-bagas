import { describe, expect, it } from 'vitest';
import type { PlayerSeatState, RoomState } from '@/lib/games/capsa-banting/types';
import {
  AFK_INACTIVE_MS,
  DISCONNECT_GRACE_MS,
  PLAYING_ABANDONED_MS,
  pruneAfkForNextRound,
  reconcileRoomLifecycle,
} from '../lifecycle';

function makePlayer(overrides: Partial<PlayerSeatState> & { id: string; seatIndex: number }): PlayerSeatState {
  return {
    token: `tok-${overrides.id}`,
    nickname: overrides.nickname ?? overrides.id,
    isHost: false,
    isConnected: true,
    joinedAt: 1000 + overrides.seatIndex * 100,
    lastSeenAt: 10_000,
    hand: [],
    ...overrides,
  };
}

function makeRoom(overrides: Partial<RoomState> = {}): RoomState {
  return {
    roomCode: 'ABCDEF',
    gameType: 'capsa-banting',
    isPublic: true,
    status: 'lobby',
    version: 1,
    turnTimerSeconds: 20,
    roundNumber: 0,
    players: [makePlayer({ id: 'p1', seatIndex: 0, isHost: true, joinedAt: 1000, lastSeenAt: 10_000 })],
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
    createdAt: 1000,
    updatedAt: 10_000,
    ...overrides,
  };
}

describe('room lifecycle, AFK handling & host transfer', () => {
  it('deletes a lobby room when the sole host is inactive for 90s or closed tab past grace period', () => {
    const idleRoom = makeRoom();
    expect(reconcileRoomLifecycle(idleRoom, 10_000 + AFK_INACTIVE_MS).action).toBe('delete');

    const closedTabRoom = makeRoom({
      players: [
        makePlayer({
          id: 'p1',
          seatIndex: 0,
          isHost: true,
          isConnected: false,
          disconnectedAt: 20_000,
        }),
      ],
    });
    // Still within 18s grace (e.g. F5 refresh) -> kept!
    expect(reconcileRoomLifecycle(closedTabRoom, 25_000).action).toBe('keep');
    // Past 18s grace -> deleted!
    expect(reconcileRoomLifecycle(closedTabRoom, 20_000 + DISCONNECT_GRACE_MS).action).toBe('delete');
  });

  it('transfers Host to the earliest-joined active player when Host goes AFK in lobby', () => {
    const room = makeRoom({
      players: [
        makePlayer({ id: 'host', seatIndex: 0, isHost: true, joinedAt: 1000, lastSeenAt: 10_000 }),
        makePlayer({ id: 'late', seatIndex: 1, joinedAt: 3000, lastSeenAt: 105_000 }),
        makePlayer({ id: 'second', seatIndex: 2, joinedAt: 2000, lastSeenAt: 105_000 }),
      ],
    });

    const res = reconcileRoomLifecycle(room, 110_000);
    expect(res.action).toBe('keep');
    if (res.action === 'keep') {
      expect(res.changed).toBe(true);
      expect(res.room.players.map((p) => p.id)).toEqual(['late', 'second']);
      const newHost = res.room.players.find((p) => p.isHost);
      // Must pick 'second' (joinedAt=2000) over 'late' (joinedAt=3000)
      expect(newHost?.id).toBe('second');
    }
  });

  it('keeps an in-progress game running when 1 player goes AFK, marks them disconnected, and transfers Host if Host is AFK', () => {
    const room = makeRoom({
      status: 'playing',
      turnTimerSeconds: null, // Untimed room
      currentTurnSeat: 0,
      turnExpiresAt: null,
      players: [
        makePlayer({ id: 'host', seatIndex: 0, isHost: true, joinedAt: 1000, lastSeenAt: 10_000 }),
        makePlayer({ id: 'p2', seatIndex: 1, joinedAt: 2000, lastSeenAt: 105_000 }),
        makePlayer({ id: 'p3', seatIndex: 2, joinedAt: 3000, lastSeenAt: 105_000 }),
        makePlayer({ id: 'p4', seatIndex: 3, joinedAt: 4000, lastSeenAt: 105_000 }),
      ],
    });

    const res = reconcileRoomLifecycle(room, 110_000);
    expect(res.action).toBe('keep');
    if (res.action === 'keep') {
      expect(res.changed).toBe(true);
      expect(res.room.players.length).toBe(4);
      expect(res.room.players[0]?.isConnected).toBe(false);
      expect(res.room.players.find((p) => p.isHost)?.id).toBe('p2');
      // Sets fallback turn timer so untimed room doesn't stall on AFK player
      expect(res.room.turnExpiresAt).toBeGreaterThan(110_000);
    }
  });

  it('deletes a playing room once ALL human players abandon it past 3 minutes', () => {
    const room = makeRoom({
      status: 'playing',
      players: [
        makePlayer({ id: 'p1', seatIndex: 0, isHost: true, lastSeenAt: 10_000 }),
        makePlayer({ id: 'p2', seatIndex: 1, lastSeenAt: 12_000 }),
      ],
    });
    expect(reconcileRoomLifecycle(room, 12_000 + PLAYING_ABANDONED_MS).action).toBe('delete');
  });

  it('automatically removes AFK players on next round and returns room to lobby if < 4 players remain', () => {
    const finishedRoom = makeRoom({
      status: 'finished',
      roundNumber: 1,
      players: [
        makePlayer({ id: 'p1', seatIndex: 0, isHost: true, joinedAt: 1000, lastSeenAt: 110_000 }),
        makePlayer({ id: 'p2', seatIndex: 1, joinedAt: 2000, lastSeenAt: 110_000 }),
        makePlayer({ id: 'p3', seatIndex: 2, joinedAt: 3000, lastSeenAt: 110_000 }),
        makePlayer({ id: 'afk', seatIndex: 3, joinedAt: 4000, isConnected: false, disconnectedAt: 50_000 }),
      ],
    });

    const pruned = pruneAfkForNextRound(finishedRoom, 115_000);
    expect(pruned.removedNames).toEqual(['afk']);
    expect(pruned.returnedToLobby).toBe(true);
    expect(pruned.room?.status).toBe('lobby');
    expect(pruned.room?.players.map((p) => p.id)).toEqual(['p1', 'p2', 'p3']);
  });
});
