import { describe, expect, it } from 'vitest';
import { canBeat, evaluateCombo } from '../combos';
import { createShuffledDeck, dealFourHands } from '../deck';
import { applyPass, applyPlay, applyTimeout, sanitizeRoomForPlayer, startRound } from '../engine';
import {
  COUNTDOWN_MS,
  type Card,
  DEAL_MS,
  type PlayerSeatState,
  type RoomState,
  SHUFFLE_MS,
  THREE_DIAMOND,
  cardId,
} from '../types';

function makeCard(rank: Card['rank'], suit: Card['suit']): Card {
  return { rank, suit };
}

function makeLobbyRoom(playerIds: string[] = ['p0', 'p1', 'p2', 'p3']): RoomState {
  const players: PlayerSeatState[] = playerIds.map((id, i) => ({
    id,
    token: `tok-${id}`,
    nickname: `Pemain ${i + 1}`,
    seatIndex: i,
    isHost: i === 0,
    isConnected: true,
    hand: [],
  }));
  return {
    roomCode: 'TEST23',
    gameType: 'capsa-banting',
    status: 'lobby',
    version: 1,
    turnTimerSeconds: 20,
    roundNumber: 0,
    players,
    currentTurnSeat: null,
    turnExpiresAt: null,
    countdownEndsAt: null,
    mustIncludeThreeDiamond: false,
    isFreeTurn: false,
    passedSeats: [],
    lastPlay: null,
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

describe('Capsa Banting deck', () => {
  it('creates 52 unique cards and deals 13 to each of 4 players', () => {
    const deck = createShuffledDeck();
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map(cardId)).size).toBe(52);

    const hands = dealFourHands(deck);
    expect(hands.map((h) => h.length)).toEqual([13, 13, 13, 13]);
    expect(new Set(hands.flat().map(cardId)).size).toBe(52);
  });
});

describe('Capsa Banting combos & Bomb rules', () => {
  it('orders ranks 3..2 and suits ♦ < ♣ < ♥ < ♠', () => {
    const c3D = evaluateCombo([makeCard(3, 'D')])!;
    const c3C = evaluateCombo([makeCard(3, 'C')])!;
    const cAH = evaluateCombo([makeCard(14, 'H')])!;
    const c2D = evaluateCombo([makeCard(15, 'D')])!;
    const c2S = evaluateCombo([makeCard(15, 'S')])!;

    expect(canBeat(c3C, c3D)).toBe(true);
    expect(canBeat(c3D, c3C)).toBe(false);
    expect(canBeat(c2D, cAH)).toBe(true);
    expect(canBeat(c2S, c2D)).toBe(true);
  });

  it('compares Pair by rank then highest suit, and Tris by rank', () => {
    const pKH_KC = evaluateCombo([makeCard(13, 'H'), makeCard(13, 'C')])!;
    const pKS_KD = evaluateCombo([makeCard(13, 'S'), makeCard(13, 'D')])!;
    expect(canBeat(pKS_KD, pKH_KC)).toBe(true);
    expect(canBeat(pKH_KC, pKS_KD)).toBe(false);

    const tris7 = evaluateCombo([makeCard(7, 'D'), makeCard(7, 'C'), makeCard(7, 'H')])!;
    const tris9 = evaluateCombo([makeCard(9, 'D'), makeCard(9, 'C'), makeCard(9, 'S')])!;
    expect(canBeat(tris9, tris7)).toBe(true);
    expect(canBeat(tris7, pKS_KD)).toBe(false);
  });

  it('handles 5-card straights (including wrap 2-3-4-5-6 & A-2-3-4-5, rejecting J-Q-K-A-2)', () => {
    const reg = evaluateCombo([
      makeCard(3, 'D'),
      makeCard(4, 'C'),
      makeCard(5, 'H'),
      makeCard(6, 'S'),
      makeCard(7, 'D'),
    ])!;
    const wrap26 = evaluateCombo([
      makeCard(15, 'D'),
      makeCard(3, 'C'),
      makeCard(4, 'H'),
      makeCard(5, 'S'),
      makeCard(6, 'D'),
    ])!;
    const wrapA5 = evaluateCombo([
      makeCard(14, 'D'),
      makeCard(15, 'C'),
      makeCard(3, 'H'),
      makeCard(4, 'S'),
      makeCard(5, 'D'),
    ])!;
    const invalidJQKA2 = evaluateCombo([
      makeCard(11, 'D'),
      makeCard(12, 'C'),
      makeCard(13, 'H'),
      makeCard(14, 'S'),
      makeCard(15, 'D'),
    ]);

    expect(reg.type).toBe('straight');
    expect(wrap26.type).toBe('straight');
    expect(wrapA5.type).toBe('straight');
    expect(invalidJQKA2).toBeNull();
    expect(canBeat(wrap26, reg)).toBe(true);
    expect(canBeat(wrapA5, wrap26)).toBe(true);
  });

  it('ranks Flush (suit first), Full House, Four of a Kind, Straight Flush', () => {
    const flushSpadeLow = evaluateCombo([
      makeCard(3, 'S'),
      makeCard(5, 'S'),
      makeCard(7, 'S'),
      makeCard(9, 'S'),
      makeCard(11, 'S'),
    ])!;
    const flushDiamondHigh = evaluateCombo([
      makeCard(4, 'D'),
      makeCard(8, 'D'),
      makeCard(10, 'D'),
      makeCard(13, 'D'),
      makeCard(14, 'D'),
    ])!;
    const fullHouse = evaluateCombo([
      makeCard(6, 'D'),
      makeCard(6, 'C'),
      makeCard(6, 'H'),
      makeCard(14, 'D'),
      makeCard(14, 'S'),
    ])!;
    const quad = evaluateCombo([
      makeCard(8, 'D'),
      makeCard(8, 'C'),
      makeCard(8, 'H'),
      makeCard(8, 'S'),
      makeCard(4, 'D'),
    ])!;
    const straightFlush = evaluateCombo([
      makeCard(10, 'H'),
      makeCard(11, 'H'),
      makeCard(12, 'H'),
      makeCard(13, 'H'),
      makeCard(14, 'H'),
    ])!;

    expect(canBeat(flushSpadeLow, flushDiamondHigh)).toBe(true);
    expect(canBeat(fullHouse, flushSpadeLow)).toBe(true);
    expect(canBeat(quad, fullHouse)).toBe(true);
    expect(canBeat(straightFlush, quad)).toBe(true);
    expect(straightFlush.label).toContain('Royal Flush');
  });

  it('allows Bomb (Four of a Kind & Straight Flush) to beat a single 2', () => {
    const single2S = evaluateCombo([makeCard(15, 'S')])!;
    const fullHouse = evaluateCombo([
      makeCard(14, 'D'),
      makeCard(14, 'C'),
      makeCard(14, 'H'),
      makeCard(13, 'D'),
      makeCard(13, 'S'),
    ])!;
    const quad5 = evaluateCombo([
      makeCard(5, 'D'),
      makeCard(5, 'C'),
      makeCard(5, 'H'),
      makeCard(5, 'S'),
      makeCard(9, 'D'),
    ])!;
    const sf = evaluateCombo([
      makeCard(4, 'C'),
      makeCard(5, 'C'),
      makeCard(6, 'C'),
      makeCard(7, 'C'),
      makeCard(8, 'C'),
    ])!;

    expect(canBeat(fullHouse, single2S)).toBe(false);
    expect(canBeat(quad5, single2S)).toBe(true);
    expect(canBeat(sf, single2S)).toBe(true);
    expect(canBeat(sf, quad5)).toBe(true);
  });
});

function startAndFinishIntro(lobby: RoomState, startNow = 2000): RoomState {
  const started = startRound(lobby, { now: startNow });
  if (!started.ok) throw new Error('failed start');
  const promoted = applyTimeout(started.room, startNow + COUNTDOWN_MS + SHUFFLE_MS);
  if (!promoted.ok) throw new Error('failed promote');
  return promoted.room;
}

describe('Capsa Banting engine state machine', () => {
  it('starts in countdown/shuffle phase, hides hands, and blocks early plays until deal finishes', () => {
    const lobby = makeLobbyRoom();
    const started = startRound(lobby, { now: 2000 });
    expect(started.ok).toBe(true);
    if (!started.ok) return;

    const r = started.room;
    expect(r.status).toBe('starting');
    expect(r.countdownEndsAt).toBe(2000 + COUNTDOWN_MS);

    // Hands hidden during countdown and shuffle
    const viewCountdown = sanitizeRoomForPlayer(r, 'p0', 2500)!;
    expect(viewCountdown.myHand).toEqual([]);
    expect(viewCountdown.players.every((p) => p.cardCount === 0)).toBe(true);

    const viewShuffle = sanitizeRoomForPlayer(r, 'p0', 2000 + COUNTDOWN_MS + 500)!;
    expect(viewShuffle.myHand).toEqual([]);

    // Early play/pass rejected during starting
    expect(applyPlay(r, r.currentTurnSeat!, [THREE_DIAMOND], 2500).ok).toBe(false);
    expect(applyPass(r, r.currentTurnSeat!, 2500).ok).toBe(false);

    // Timeout before shuffle finishes is a no-op
    const stillStarting = applyTimeout(r, 2000 + COUNTDOWN_MS + SHUFFLE_MS - 1);
    expect(stillStarting.ok && stillStarting.room.status).toBe('starting');

    // Timeout once shuffle finishes promotes to playing and reveals own hand for deal animation
    const dealingNow = 2000 + COUNTDOWN_MS + SHUFFLE_MS;
    const promoted = applyTimeout(r, dealingNow);
    expect(promoted.ok).toBe(true);
    if (!promoted.ok) return;
    expect(promoted.room.status).toBe('playing');
    expect(promoted.room.turnExpiresAt).toBe(dealingNow + DEAL_MS + 20000);

    // Still rejects play while cards are dealing
    expect(applyPlay(promoted.room, promoted.room.currentTurnSeat!, [THREE_DIAMOND], dealingNow + 100).ok).toBe(false);

    // Sanitized view now reveals only own 13 cards
    const viewDealing = sanitizeRoomForPlayer(promoted.room, 'p0', dealingNow)!;
    expect(viewDealing.myHand).toHaveLength(13);
    expect(viewDealing.players.every((p) => p.cardCount === 13 && p.revealedHand === undefined)).toBe(true);
  });

  it('requires exact 4 players and opens Round 1 with 3♦ holder', () => {
    const threePlayers = makeLobbyRoom(['p0', 'p1', 'p2']);
    expect(startRound(threePlayers, { now: 2000 }).ok).toBe(false);

    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;
    const starter = room.players[room.currentTurnSeat!]!;
    expect(room.mustIncludeThreeDiamond).toBe(true);
    expect(starter.hand.some((c) => c.rank === 3 && c.suit === 'D')).toBe(true);

    // Reject pass on opening move
    expect(applyPass(room, starter.seatIndex, afterDeal).ok).toBe(false);

    // Reject move without 3♦
    const nonThreeD = starter.hand.find((c) => !(c.rank === 3 && c.suit === 'D'))!;
    expect(applyPlay(room, starter.seatIndex, [nonThreeD], afterDeal).ok).toBe(false);

    // Accept move containing 3♦
    const played = applyPlay(room, starter.seatIndex, [THREE_DIAMOND], afterDeal);
    expect(played.ok).toBe(true);
  });

  it('triggers Free Turn after 3 consecutive passes', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;
    const s0 = room.currentTurnSeat!;
    const p1 = applyPlay(room, s0, [THREE_DIAMOND], afterDeal);
    if (!p1.ok) throw new Error('failed play');

    const a1 = applyPass(p1.room, (s0 + 1) % 4, afterDeal + 100);
    if (!a1.ok) throw new Error('pass1');
    const a2 = applyPass(a1.room, (s0 + 2) % 4, afterDeal + 200);
    if (!a2.ok) throw new Error('pass2');
    const a3 = applyPass(a2.room, (s0 + 3) % 4, afterDeal + 300);
    if (!a3.ok) throw new Error('pass3');

    expect(a3.room.currentTurnSeat).toBe(s0);
    expect(a3.room.isFreeTurn).toBe(true);
    expect(a3.room.lastPlay).toBeNull();
  });

  it('handles timeout auto-play on opening move and auto-pass on normal turn', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const s0 = room.currentTurnSeat!;
    const turnDeadline = room.turnExpiresAt!;

    // Not yet expired -> no-op
    const early = applyTimeout(room, turnDeadline - 1000);
    expect(early.ok && early.room.version).toBe(room.version);

    // Expired on opening move -> auto-plays 3♦
    const t1 = applyTimeout(room, turnDeadline + 100);
    if (!t1.ok) throw new Error('t1');
    expect(t1.room.lastPlay?.cards).toEqual([THREE_DIAMOND]);
    expect(t1.room.currentTurnSeat).toBe((s0 + 1) % 4);

    // Expired on normal turn -> auto-passes
    const t2 = applyTimeout(t1.room, t1.room.turnExpiresAt! + 100);
    if (!t2.ok) throw new Error('t2');
    expect(t2.room.passedSeats).toContain((s0 + 1) % 4);
  });

  it('lets previous winner start free on rematch with same roster, resets to 3♦ if changed', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;
    // Force seat 2 to have a single 3♦ as last card
    const scripted: RoomState = {
      ...room,
      currentTurnSeat: 2,
      mustIncludeThreeDiamond: true,
      isFreeTurn: true,
      players: room.players.map((p) =>
        p.seatIndex === 2
          ? { ...p, hand: [THREE_DIAMOND] }
          : { ...p, hand: [makeCard(14, 'S')] },
      ),
    };

    const won = applyPlay(scripted, 2, [THREE_DIAMOND], afterDeal);
    if (!won.ok) throw new Error('win');
    expect(won.room.status).toBe('finished');
    expect(won.room.winnerId).toBe('p2');

    // Rematch same 4 players -> p2 starts free without 3♦ requirement (also goes through countdown)
    const rematchStart = startRound(won.room, { now: afterDeal + 1000 });
    if (!rematchStart.ok) throw new Error('rematch');
    expect(rematchStart.room.status).toBe('starting');
    expect(rematchStart.room.lastRoundUsedPreviousWinner).toBe(true);
    expect(rematchStart.room.mustIncludeThreeDiamond).toBe(false);
    expect(rematchStart.room.players[rematchStart.room.currentTurnSeat!]!.id).toBe('p2');

    // Roster changed -> resets to 3♦ holder
    const changedRoster: RoomState = {
      ...won.room,
      players: won.room.players.map((p) => (p.id === 'p3' ? { ...p, id: 'p9', nickname: 'Baru' } : p)),
    };
    const resetRound = startRound(changedRoster, { now: afterDeal + 2000 });
    if (!resetRound.ok) throw new Error('reset');
    expect(resetRound.room.lastRoundUsedPreviousWinner).toBe(false);
    expect(resetRound.room.mustIncludeThreeDiamond).toBe(true);
    expect(resetRound.room.players[resetRound.room.currentTurnSeat!]!.hand.some((c) => c.rank === 3 && c.suit === 'D')).toBe(true);
  });

  it('never leaks opponent hands before round finishes (anti-cheat)', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);

    const viewP0 = sanitizeRoomForPlayer(room, 'p0', 2000 + COUNTDOWN_MS + SHUFFLE_MS)!;
    expect(viewP0.myHand).toHaveLength(13);
    for (const p of viewP0.players) {
      expect(p.cardCount).toBe(13);
      expect(p.revealedHand).toBeUndefined();
    }

    const finished: RoomState = { ...room, status: 'finished', winnerId: 'p0', winnerSeat: 0 };
    const viewAfter = sanitizeRoomForPlayer(finished, 'p0', 2000 + COUNTDOWN_MS + SHUFFLE_MS + 5000)!;
    for (const p of viewAfter.players) {
      expect(p.revealedHand).toHaveLength(13);
    }
  });
});
