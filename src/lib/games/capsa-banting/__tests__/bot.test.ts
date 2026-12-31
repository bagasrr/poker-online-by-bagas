import { describe, expect, it } from 'vitest';
import { chooseBotMove } from '../bot';
import { canBeat, evaluateCombo } from '../combos';
import { applyTimeout, startRound } from '../engine';
import { COUNTDOWN_MS, type Card, type PlayerSeatState, type RoomState, SHUFFLE_MS, THREE_DIAMOND } from '../types';

function c(rank: Card['rank'], suit: Card['suit']): Card {
  return { rank, suit };
}

function makeRoomWithHands(hands: [Card[], Card[], Card[], Card[]]): RoomState {
  const players: PlayerSeatState[] = hands.map((hand, i) => ({
    id: `p${i}`,
    token: `tok-${i}`,
    nickname: i === 0 ? 'Kamu' : `Bot ${i}`,
    seatIndex: i,
    isHost: i === 0,
    isBot: i > 0,
    isConnected: true,
    hand,
  }));
  return {
    roomCode: 'BOTTST',
    gameType: 'capsa-banting',
    status: 'playing',
    version: 5,
    turnTimerSeconds: 20,
    roundNumber: 1,
    players,
    currentTurnSeat: 1,
    turnExpiresAt: 999999,
    countdownEndsAt: 1000,
    mustIncludeThreeDiamond: false,
    isFreeTurn: true,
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
}

describe('Capsa Banting bot AI', () => {
  it('opens with 3♦ when required', () => {
    const room = makeRoomWithHands([
      [c(4, 'D')],
      [THREE_DIAMOND, c(5, 'H')],
      [c(6, 'C')],
      [c(7, 'S')],
    ]);
    room.mustIncludeThreeDiamond = true;
    const move = chooseBotMove(room, 1);
    expect(move).toEqual({ type: 'play', cards: [THREE_DIAMOND] });
  });

  it('plays the lowest beating single or passes when unable to beat', () => {
    const targetCombo = evaluateCombo([c(8, 'H')])!;
    const room = makeRoomWithHands([
      [c(4, 'D')],
      [c(7, 'S'), c(8, 'S'), c(15, 'S')],
      [c(6, 'C')],
      [c(7, 'D')],
    ]);
    room.isFreeTurn = false;
    room.lastPlay = {
      playerId: 'p0',
      playerNickname: 'Kamu',
      seatIndex: 0,
      comboType: targetCombo.type,
      comboLabel: targetCombo.label,
      cards: targetCombo.cards,
      wasBomb: false,
      combo: targetCombo,
    };

    const move = chooseBotMove(room, 1);
    expect(move).toEqual({ type: 'play', cards: [c(8, 'S')] });

    // Seat 2 has no card > 8♥ -> must pass
    const passMove = chooseBotMove(room, 2);
    expect(passMove).toEqual({ type: 'pass' });
  });

  it('can Bomb a single 2 with Four of a Kind', () => {
    const single2 = evaluateCombo([c(15, 'S')])!;
    const room = makeRoomWithHands([
      [c(4, 'D')],
      [c(5, 'D'), c(5, 'C'), c(5, 'H'), c(5, 'S'), c(9, 'D')],
      [c(6, 'C')],
      [c(7, 'D')],
    ]);
    room.isFreeTurn = false;
    room.lastPlay = {
      playerId: 'p0',
      playerNickname: 'Kamu',
      seatIndex: 0,
      comboType: single2.type,
      comboLabel: single2.label,
      cards: single2.cards,
      wasBomb: false,
      combo: single2,
    };

    const move = chooseBotMove(room, 1);
    expect(move.type).toBe('play');
    if (move.type === 'play') {
      const played = evaluateCombo(move.cards)!;
      expect(played.isBomb).toBe(true);
      expect(canBeat(played, single2)).toBe(true);
    }
  });

  it('always emits a legal move on a randomly dealt starting round', () => {
    const lobby = makeRoomWithHands([[], [], [], []]);
    lobby.status = 'lobby';
    const started = startRound(lobby, { now: 1000 });
    if (!started.ok) throw new Error('start failed');
    const promoted = applyTimeout(started.room, 1000 + COUNTDOWN_MS + SHUFFLE_MS);
    if (!promoted.ok) throw new Error('promote failed');
    const seat = promoted.room.currentTurnSeat!;
    const move = chooseBotMove(promoted.room, seat);
    expect(move.type).toBe('play');
  });
});
