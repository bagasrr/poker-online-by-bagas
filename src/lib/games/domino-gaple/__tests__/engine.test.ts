import { describe, expect, it } from 'vitest';
import type { RoomState } from '@/lib/games/capsa-banting/types';
import {
  applyDominoPass,
  applyDominoPlay,
  chooseDominoBotMove,
  createDominoSet,
  startDominoRound,
} from '../engine';

function makeDominoRoom(): RoomState {
  const now = 1_700_000_000_000;
  return {
    roomCode: 'GAPLE1',
    gameType: 'domino-gaple',
    status: 'lobby',
    version: 1,
    turnTimerSeconds: 20,
    roundNumber: 0,
    players: [0, 1, 2, 3].map((seatIndex) => ({
      id: `p${seatIndex}`,
      token: `t${seatIndex}`,
      nickname: `Pemain ${seatIndex + 1}`,
      seatIndex,
      isHost: seatIndex === 0,
      isConnected: true,
      hand: [],
    })),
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
    createdAt: now,
    updatedAt: now,
  };
}

describe('Domino Gaple engine', () => {
  it('creates 28 unique domino tiles and deals 7 each with [6|6] holder starting Round 1', () => {
    expect(createDominoSet()).toHaveLength(28);
    const started = startDominoRound(makeDominoRoom(), 1000);
    expect(started.ok).toBe(true);
    if (!started.ok) return;

    const room = started.room;
    expect(room.status).toBe('starting');
    expect(room.mustIncludeThreeDiamond).toBe(true);
    for (const p of room.players) {
      expect(p.dominoHand).toHaveLength(7);
    }
    const starter = room.players.find((p) => p.seatIndex === room.currentTurnSeat)!;
    expect(starter.dominoHand?.some((t) => t.left === 6 && t.right === 6)).toBe(true);
  });

  it('enforces [6|6] opening, orients tiles on left/right ends, and blocks illegal pass', () => {
    const room = makeDominoRoom();
    room.status = 'playing';
    room.roundNumber = 1;
    room.currentTurnSeat = 0;
    room.mustIncludeThreeDiamond = true;
    room.domino = { chain: [], leftEnd: null, rightEnd: null, consecutivePasses: 0 };
    room.players[0]!.dominoHand = [
      { left: 6, right: 6 },
      { left: 1, right: 2 },
    ];
    room.players[1]!.dominoHand = [
      { left: 4, right: 6 },
      { left: 0, right: 1 },
    ];
    room.players[2]!.dominoHand = [{ left: 0, right: 0 }];
    room.players[3]!.dominoHand = [{ left: 2, right: 3 }];

    // Non-[6|6] rejected on Round 1 opening
    const badOpen = applyDominoPlay(room, 0, { left: 1, right: 2 }, 'left', 2000);
    expect(badOpen.ok).toBe(false);

    // Valid [6|6] opening
    const r1 = applyDominoPlay(room, 0, { left: 6, right: 6 }, 'left', 2000);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    expect(r1.room.domino?.leftEnd).toBe(6);
    expect(r1.room.domino?.rightEnd).toBe(6);
    expect(r1.room.currentTurnSeat).toBe(1);

    // Seat 1 has [4|6], so passing must be rejected
    const illegalPass = applyDominoPass(r1.room, 1, 2100);
    expect(illegalPass.ok).toBe(false);

    // Seat 1 plays [4|6] on right -> oriented [6|4], rightEnd becomes 4
    const r2 = applyDominoPlay(r1.room, 1, { left: 4, right: 6 }, 'right', 2100);
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    expect(r2.room.domino?.leftEnd).toBe(6);
    expect(r2.room.domino?.rightEnd).toBe(4);
    expect(r2.room.domino?.chain[1]).toMatchObject({ left: 6, right: 4 });
  });

  it('ends immediately on empty hand and resolves Gaple deadlock by lowest pip sum', () => {
    // 1) Empty hand instant win
    const room = makeDominoRoom();
    room.status = 'playing';
    room.roundNumber = 1;
    room.currentTurnSeat = 0;
    room.domino = {
      chain: [{ left: 3, right: 5, tile: { left: 3, right: 5 }, playedBySeat: 3, playedByNickname: 'P4' }],
      leftEnd: 3,
      rightEnd: 5,
      consecutivePasses: 0,
    };
    room.players[0]!.dominoHand = [{ left: 5, right: 6 }];
    room.players[1]!.dominoHand = [{ left: 0, right: 1 }];
    room.players[2]!.dominoHand = [{ left: 6, right: 6 }];
    room.players[3]!.dominoHand = [{ left: 2, right: 2 }];

    const won = applyDominoPlay(room, 0, { left: 5, right: 6 }, 'right', 3000);
    expect(won.ok).toBe(true);
    if (!won.ok) return;
    expect(won.room.status).toBe('finished');
    expect(won.room.winnerId).toBe('p0');
    expect(won.room.finishOrder).toEqual(['p0', 'p1', 'p3', 'p2']);

    // 2) Gaple deadlock (4 consecutive passes) -> lowest total pips wins
    const dead = makeDominoRoom();
    dead.status = 'playing';
    dead.roundNumber = 1;
    dead.currentTurnSeat = 0;
    dead.domino = {
      chain: [{ left: 6, right: 6, tile: { left: 6, right: 6 }, playedBySeat: 3, playedByNickname: 'P4' }],
      leftEnd: 6,
      rightEnd: 6,
      consecutivePasses: 3,
    };
    dead.players[0]!.dominoHand = [{ left: 4, right: 5 }]; // 9
    dead.players[1]!.dominoHand = [{ left: 0, right: 1 }]; // 1 -> lowest!
    dead.players[2]!.dominoHand = [{ left: 2, right: 3 }]; // 5
    dead.players[3]!.dominoHand = [{ left: 5, right: 5 }]; // 10

    const resolved = applyDominoPass(dead, 0, 4000);
    expect(resolved.ok).toBe(true);
    if (!resolved.ok) return;
    expect(resolved.room.status).toBe('finished');
    expect(resolved.room.domino?.blockedWin).toBe(true);
    expect(resolved.room.winnerId).toBe('p1');
  });

  it('bot always picks a legal move when available', () => {
    const started = startDominoRound(makeDominoRoom(), 1000);
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    const room = { ...started.room, status: 'playing' as const };
    const move = chooseDominoBotMove(room);
    expect(move.type).toBe('play');
    if (move.type === 'play') {
      expect(move.tile).toEqual({ left: 6, right: 6 });
    }
  });
});
