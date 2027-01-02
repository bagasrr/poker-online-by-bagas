import { describe, expect, it } from 'vitest';
import { canBeat, evaluateCombo, partitionCardsByCombo, sortCardsByCombo } from '../combos';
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

  it('follows Global Big Two Bomb rules: Four of a Kind cuts Single 2, Straight Flush cuts Single 2 and Pair 2', () => {
    const single2S = evaluateCombo([makeCard(15, 'S')])!;
    const pair2 = evaluateCombo([makeCard(15, 'D'), makeCard(15, 'S')])!;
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
    expect(canBeat(quad5, pair2)).toBe(false);
    expect(canBeat(sf, single2S)).toBe(true);
    expect(canBeat(sf, pair2)).toBe(true);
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

  it('accumulates tablePile during a trick and clears it on Free Turn after passes', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;
    const s0 = room.currentTurnSeat!;
    const s1 = (s0 + 1) % 4;

    const p1 = applyPlay(room, s0, [THREE_DIAMOND], afterDeal);
    if (!p1.ok) throw new Error('failed play');
    expect(p1.room.tablePile).toHaveLength(1);

    // Next player plays a higher card (if available) to verify pile keeps 3♦ too
    const p1Hand = p1.room.players.find((p) => p.seatIndex === s1)!.hand;
    const beater = p1Hand.find((c) => c.rank > 3 || c.suit !== 'D')!;
    const p2 = applyPlay(p1.room, s1, [beater], afterDeal + 50);
    if (!p2.ok) throw new Error('failed beat');
    expect(p2.room.tablePile).toHaveLength(2);
    expect(p2.room.tablePile[0]!.cards).toEqual([THREE_DIAMOND]);
    expect(p2.room.tablePile[1]!.cards).toEqual([beater]);

    // 3 consecutive passes clear the tablePile and grant Free Turn to s1
    const a1 = applyPass(p2.room, (s1 + 1) % 4, afterDeal + 100);
    if (!a1.ok) throw new Error('pass1');
    const a2 = applyPass(a1.room, (s1 + 2) % 4, afterDeal + 200);
    if (!a2.ok) throw new Error('pass2');
    const a3 = applyPass(a2.room, (s1 + 3) % 4, afterDeal + 300);
    if (!a3.ok) throw new Error('pass3');

    expect(a3.room.currentTurnSeat).toBe(s1);
    expect(a3.room.isFreeTurn).toBe(true);
    expect(a3.room.lastPlay).toBeNull();
    expect(a3.room.tablePile).toEqual([]);
  });

  it('skips a player who already passed once for the rest of the trick until Free Turn', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;
    const scripted: RoomState = {
      ...room,
      currentTurnSeat: 0,
      mustIncludeThreeDiamond: true,
      isFreeTurn: true,
      players: [
        { ...room.players[0]!, hand: [THREE_DIAMOND, makeCard(9, 'S')] },
        { ...room.players[1]!, hand: [makeCard(10, 'C'), makeCard(11, 'D')] },
        { ...room.players[2]!, hand: [makeCard(4, 'C'), makeCard(12, 'H')] },
        { ...room.players[3]!, hand: [makeCard(5, 'H'), makeCard(13, 'S')] },
      ],
    };

    // Seat 0 opens 3♦ -> Seat 1 PASSES -> Seat 2 plays 4♣ -> Seat 3 plays 5♥
    const p0 = applyPlay(scripted, 0, [THREE_DIAMOND], afterDeal);
    if (!p0.ok) throw new Error('p0');
    const p1Pass = applyPass(p0.room, 1, afterDeal + 100);
    if (!p1Pass.ok) throw new Error('p1Pass');
    const p2 = applyPlay(p1Pass.room, 2, [makeCard(4, 'C')], afterDeal + 200);
    if (!p2.ok) throw new Error('p2');
    // Seat 1 MUST still be locked out in passedSeats!
    expect(p2.room.passedSeats).toEqual([1]);

    const p3 = applyPlay(p2.room, 3, [makeCard(5, 'H')], afterDeal + 300);
    if (!p3.ok) throw new Error('p3');
    // Turn MUST skip Seat 1 and go straight to Seat 0!
    expect(p3.room.currentTurnSeat).toBe(0);
    expect(p3.room.passedSeats).toEqual([1]);

    // Seat 0 passes -> MUST skip Seat 1 and go straight to Seat 2!
    const p0Pass = applyPass(p3.room, 0, afterDeal + 400);
    if (!p0Pass.ok) throw new Error('p0Pass');
    expect(p0Pass.room.currentTurnSeat).toBe(2);

    // Seat 2 passes -> all other players have passed -> Seat 3 gets Free Turn & passedSeats resets!
    const p2Pass = applyPass(p0Pass.room, 2, afterDeal + 500);
    if (!p2Pass.ok) throw new Error('p2Pass');
    expect(p2Pass.room.currentTurnSeat).toBe(3);
    expect(p2Pass.room.isFreeTurn).toBe(true);
    expect(p2Pass.room.passedSeats).toEqual([]);
    expect(p2Pass.room.tablePile).toEqual([]);
  });

  it('grants immediate Free Turn when everyone else already passed and active player plays again', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;
    const scripted: RoomState = {
      ...room,
      currentTurnSeat: 0,
      mustIncludeThreeDiamond: false,
      isFreeTurn: false,
      passedSeats: [1, 2],
      players: [
        { ...room.players[0]!, hand: [makeCard(8, 'S'), makeCard(9, 'D')] },
        { ...room.players[1]!, hand: [makeCard(10, 'C')] },
        { ...room.players[2]!, hand: [makeCard(11, 'D')] },
        { ...room.players[3]!, hand: [makeCard(7, 'H')] },
      ],
      lastPlay: {
        playerId: 'p3',
        playerNickname: 'Pemain 4',
        seatIndex: 3,
        comboType: 'single',
        comboLabel: 'Single 7♥',
        cards: [makeCard(7, 'H')],
        wasBomb: false,
        combo: evaluateCombo([makeCard(7, 'H')])!,
      },
      tablePile: [
        {
          playerId: 'p3',
          playerNickname: 'Pemain 4',
          seatIndex: 3,
          comboType: 'single',
          comboLabel: 'Single 7♥',
          cards: [makeCard(7, 'H')],
          wasBomb: false,
          combo: evaluateCombo([makeCard(7, 'H')])!,
        },
      ],
    };

    // Seat 0 beats 7♥ with 8♠ -> Seat 1 & 2 already passed, turn goes to Seat 3
    const p0 = applyPlay(scripted, 0, [makeCard(8, 'S')], afterDeal);
    if (!p0.ok) throw new Error('p0');
    expect(p0.room.currentTurnSeat).toBe(3);

    // Seat 3 passes -> Seat 0 gets Free Turn immediately
    const p3Pass = applyPass(p0.room, 3, afterDeal + 100);
    if (!p3Pass.ok) throw new Error('p3Pass');
    expect(p3Pass.room.currentTurnSeat).toBe(0);
    expect(p3Pass.room.isFreeTurn).toBe(true);
    expect(p3Pass.room.passedSeats).toEqual([]);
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

  it('continues playing after 1st winner until 1 player remains (Juara 1–4) and passes Free Turn down', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;
    // p2 plays 3♦ to finish 1st; p3, p0, p1 still have cards!
    const scripted: RoomState = {
      ...room,
      currentTurnSeat: 2,
      mustIncludeThreeDiamond: true,
      isFreeTurn: true,
      players: [
        { ...room.players[0]!, hand: [makeCard(4, 'D'), makeCard(8, 'S')] },
        { ...room.players[1]!, hand: [makeCard(5, 'C')] },
        { ...room.players[2]!, hand: [THREE_DIAMOND] },
        { ...room.players[3]!, hand: [makeCard(6, 'H')] },
      ],
    };

    const p2Done = applyPlay(scripted, 2, [THREE_DIAMOND], afterDeal);
    if (!p2Done.ok) throw new Error('p2 win');
    expect(p2Done.room.status).toBe('playing');
    expect(p2Done.room.finishOrder).toEqual(['p2']);
    expect(p2Done.room.currentTurnSeat).toBe(3);

    // Remaining 3 players all pass on p2's 3♦ -> Free Turn passes clockwise to p3 (skips finished p2!)
    const pass3 = applyPass(p2Done.room, 3, afterDeal + 100);
    if (!pass3.ok) throw new Error('pass3');
    const pass0 = applyPass(pass3.room, 0, afterDeal + 200);
    if (!pass0.ok) throw new Error('pass0');
    const pass1 = applyPass(pass0.room, 1, afterDeal + 300);
    if (!pass1.ok) throw new Error('pass1');

    expect(pass1.room.isFreeTurn).toBe(true);
    expect(pass1.room.tablePile).toEqual([]);
    expect(pass1.room.currentTurnSeat).toBe(3);

    // p3 finishes 2nd -> round still playing with p0 and p1
    const p3Done = applyPlay(pass1.room, 3, [makeCard(6, 'H')], afterDeal + 400);
    if (!p3Done.ok) throw new Error('p3 win');
    expect(p3Done.room.status).toBe('playing');
    expect(p3Done.room.finishOrder).toEqual(['p2', 'p3']);
    expect(p3Done.room.currentTurnSeat).toBe(0);

    // p0 beats 6♥ with 8♠, p1 passes -> p0 gets Free Turn -> p0 plays 4♦ and finishes 3rd -> p1 is automatically 4th & round ends!
    const p0a = applyPlay(p3Done.room, 0, [makeCard(8, 'S')], afterDeal + 500);
    if (!p0a.ok) throw new Error('p0a');
    const p1Pass = applyPass(p0a.room, 1, afterDeal + 600);
    if (!p1Pass.ok) throw new Error('p1Pass');
    const p0b = applyPlay(p1Pass.room, 0, [makeCard(4, 'D')], afterDeal + 700);
    if (!p0b.ok) throw new Error('p0b');

    expect(p0b.room.status).toBe('finished');
    expect(p0b.room.finishOrder).toEqual(['p2', 'p3', 'p0', 'p1']);
    expect(p0b.room.winnerId).toBe('p2');

    // Rematch same 4 players -> Juara 1 (p2) starts free without 3♦ requirement
    const rematchStart = startRound(p0b.room, { now: afterDeal + 1000 });
    if (!rematchStart.ok) throw new Error('rematch');
    expect(rematchStart.room.status).toBe('starting');
    expect(rematchStart.room.lastRoundUsedPreviousWinner).toBe(true);
    expect(rematchStart.room.mustIncludeThreeDiamond).toBe(false);
    expect(rematchStart.room.players[rematchStart.room.currentTurnSeat!]!.id).toBe('p2');

    // Roster changed -> resets to 3♦ holder
    const changedRoster: RoomState = {
      ...p0b.room,
      players: p0b.room.players.map((p) => (p.id === 'p3' ? { ...p, id: 'p9', nickname: 'Baru' } : p)),
    };
    const resetRound = startRound(changedRoster, { now: afterDeal + 2000 });
    if (!resetRound.ok) throw new Error('reset');
    expect(resetRound.room.lastRoundUsedPreviousWinner).toBe(false);
    expect(resetRound.room.mustIncludeThreeDiamond).toBe(true);
    expect(resetRound.room.players[resetRound.room.currentTurnSeat!]!.hand.some((c) => c.rank === 3 && c.suit === 'D')).toBe(true);
  });

  it('never leaks opponent hands in test/prod mode, reveals them only in dev mode or after finish', () => {
    const room = startAndFinishIntro(makeLobbyRoom(), 2000);
    const liveNow = 2000 + COUNTDOWN_MS + SHUFFLE_MS;

    for (const mode of ['test', 'prod'] as const) {
      const view = sanitizeRoomForPlayer(room, 'p0', liveNow, mode)!;
      expect(view.appMode).toBe(mode);
      expect(view.myHand).toHaveLength(13);
      for (const p of view.players) {
        expect(p.cardCount).toBe(13);
        expect(p.revealedHand).toBeUndefined();
      }
    }

    const devView = sanitizeRoomForPlayer(room, 'p0', liveNow, 'dev')!;
    expect(devView.appMode).toBe('dev');
    for (const p of devView.players) {
      expect(p.revealedHand).toHaveLength(13);
    }

    const finished: RoomState = { ...room, status: 'finished', winnerId: 'p0', winnerSeat: 0 };
    const viewAfter = sanitizeRoomForPlayer(finished, 'p0', liveNow + 5000, 'prod')!;
    for (const p of viewAfter.players) {
      expect(p.revealedHand).toHaveLength(13);
    }
  });

  it('grants Free Turn (global standard) when a Bomb cuts Single 2 and nobody defuses', () => {
    const started = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;

    const custom: RoomState = {
      ...started,
      currentTurnSeat: 0,
      mustIncludeThreeDiamond: false,
      isFreeTurn: true,
      passedSeats: [],
      lastPlay: null,
      tablePile: [],
      players: [
        { ...started.players[0]!, hand: [makeCard(15, 'S'), makeCard(4, 'D'), makeCard(6, 'C')] },
        {
          ...started.players[1]!,
          hand: [
            makeCard(7, 'D'),
            makeCard(7, 'C'),
            makeCard(7, 'H'),
            makeCard(7, 'S'),
            makeCard(3, 'C'),
            makeCard(9, 'D'),
          ],
        },
        { ...started.players[2]!, hand: [makeCard(5, 'D'), makeCard(8, 'H'), makeCard(10, 'S')] },
        { ...started.players[3]!, hand: [makeCard(6, 'H'), makeCard(11, 'C'), makeCard(12, 'D')] },
      ],
    };

    // Seat 0 plays Single 2♠
    const s0 = applyPlay(custom, 0, [makeCard(15, 'S')], afterDeal);
    if (!s0.ok) throw new Error(s0.error);

    // Seat 1 cuts Single 2♠ with Four of a Kind 7 (Bomb!)
    const s1 = applyPlay(
      s0.room,
      1,
      [makeCard(7, 'D'), makeCard(7, 'C'), makeCard(7, 'H'), makeCard(7, 'S'), makeCard(3, 'C')],
      afterDeal + 100,
    );
    if (!s1.ok) throw new Error(s1.error);
    expect(s1.room.lastPlay?.wasBomb).toBe(true);
    expect(s1.room.status).toBe('playing');

    // Seat 2, Seat 3, and Seat 0 all Pass -> Free Turn to Seat 1 (game continues!)
    const p2 = applyPass(s1.room, 2, afterDeal + 200);
    if (!p2.ok) throw new Error(p2.error);
    const p3 = applyPass(p2.room, 3, afterDeal + 300);
    if (!p3.ok) throw new Error(p3.error);
    const p0 = applyPass(p3.room, 0, afterDeal + 400);
    if (!p0.ok) throw new Error(p0.error);

    expect(p0.room.status).toBe('playing');
    expect(p0.room.isFreeTurn).toBe(true);
    expect(p0.room.currentTurnSeat).toBe(1);
    expect(p0.room.tablePile).toEqual([]);
  });

  it('allows Straight Flush to bomb Pair 2 and grants Free Turn if undefused', () => {
    const started = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;

    const custom: RoomState = {
      ...started,
      currentTurnSeat: 0,
      mustIncludeThreeDiamond: false,
      isFreeTurn: true,
      passedSeats: [],
      lastPlay: null,
      tablePile: [],
      players: [
        { ...started.players[0]!, hand: [makeCard(15, 'D'), makeCard(15, 'H'), makeCard(4, 'D')] },
        {
          ...started.players[1]!,
          hand: [
            makeCard(4, 'S'),
            makeCard(5, 'S'),
            makeCard(6, 'S'),
            makeCard(7, 'S'),
            makeCard(8, 'S'),
            makeCard(10, 'D'),
          ],
        },
        { ...started.players[2]!, hand: [makeCard(5, 'H'), makeCard(8, 'H')] },
        { ...started.players[3]!, hand: [makeCard(11, 'C'), makeCard(12, 'D')] },
      ],
    };

    const s0 = applyPlay(custom, 0, [makeCard(15, 'D'), makeCard(15, 'H')], afterDeal);
    if (!s0.ok) throw new Error(s0.error);

    // Seat 1 bombs Pair 2 with Straight Flush!
    const s1 = applyPlay(
      s0.room,
      1,
      [makeCard(4, 'S'), makeCard(5, 'S'), makeCard(6, 'S'), makeCard(7, 'S'), makeCard(8, 'S')],
      afterDeal + 100,
    );
    if (!s1.ok) throw new Error(s1.error);
    expect(s1.room.lastPlay?.wasBomb).toBe(true);

    const p2 = applyPass(s1.room, 2, afterDeal + 200);
    if (!p2.ok) throw new Error(p2.error);
    const p3 = applyPass(p2.room, 3, afterDeal + 300);
    if (!p3.ok) throw new Error(p3.error);
    const p0 = applyPass(p3.room, 0, afterDeal + 400);
    if (!p0.ok) throw new Error(p0.error);

    expect(p0.room.status).toBe('playing');
    expect(p0.room.isFreeTurn).toBe(true);
    expect(p0.room.currentTurnSeat).toBe(1);
  });

  it('does NOT end the round early when Four of a Kind beats a 5-card Flush (not cutting Single 2)', () => {
    const started = startAndFinishIntro(makeLobbyRoom(), 2000);
    const afterDeal = 2000 + COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS + 100;

    const custom: RoomState = {
      ...started,
      currentTurnSeat: 0,
      mustIncludeThreeDiamond: false,
      isFreeTurn: true,
      passedSeats: [],
      lastPlay: null,
      tablePile: [],
      players: [
        {
          ...started.players[0]!,
          hand: [
            makeCard(3, 'D'),
            makeCard(5, 'D'),
            makeCard(8, 'D'),
            makeCard(10, 'D'),
            makeCard(13, 'D'),
            makeCard(4, 'C'),
          ],
        },
        {
          ...started.players[1]!,
          hand: [
            makeCard(9, 'D'),
            makeCard(9, 'C'),
            makeCard(9, 'H'),
            makeCard(9, 'S'),
            makeCard(3, 'C'),
            makeCard(6, 'H'),
          ],
        },
        { ...started.players[2]!, hand: [makeCard(5, 'H'), makeCard(8, 'H')] },
        { ...started.players[3]!, hand: [makeCard(11, 'C'), makeCard(12, 'D')] },
      ],
    };

    const s0 = applyPlay(
      custom,
      0,
      [makeCard(3, 'D'), makeCard(5, 'D'), makeCard(8, 'D'), makeCard(10, 'D'), makeCard(13, 'D')],
      afterDeal,
    );
    if (!s0.ok) throw new Error(s0.error);

    const s1 = applyPlay(
      s0.room,
      1,
      [makeCard(9, 'D'), makeCard(9, 'C'), makeCard(9, 'H'), makeCard(9, 'S'), makeCard(3, 'C')],
      afterDeal + 100,
    );
    if (!s1.ok) throw new Error(s1.error);
    expect(s1.room.lastPlay?.wasBomb).toBe(false);

    const p2 = applyPass(s1.room, 2, afterDeal + 200);
    if (!p2.ok) throw new Error(p2.error);
    const p3 = applyPass(p2.room, 3, afterDeal + 300);
    if (!p3.ok) throw new Error(p3.error);
    const p0 = applyPass(p3.room, 0, afterDeal + 400);
    if (!p0.ok) throw new Error(p0.error);

    // Normal Free Turn — game keeps playing!
    expect(p0.room.status).toBe('playing');
    expect(p0.room.isFreeTurn).toBe(true);
    expect(p0.room.currentTurnSeat).toBe(1);
  });
});

describe('sortCardsByCombo & partitionCardsByCombo', () => {
  it('places weakest Singles on the left and strongest 5-card combos on the far right (using lowest kicker)', () => {
    const hand: Card[] = [
      makeCard(15, 'S'), // 2♠ (should stay free as high single, NOT kicker!)
      makeCard(9, 'D'),
      makeCard(9, 'C'),
      makeCard(9, 'H'),
      makeCard(9, 'S'), // Four of a Kind 9
      makeCard(3, 'D'), // weakest kicker for Four of a Kind 9
      makeCard(7, 'D'),
      makeCard(7, 'C'),
      makeCard(7, 'H'), // Tris 7 + Pair J -> Full House 7
      makeCard(11, 'D'),
      makeCard(11, 'S'),
      makeCard(13, 'H'), // Single K
      makeCard(14, 'C'), // Single A
    ];

    const { groups, ordered } = partitionCardsByCombo(hand);
    expect(ordered).toHaveLength(13);
    expect(new Set(ordered.map(cardId)).size).toBe(13);
    expect(sortCardsByCombo(hand).map(cardId)).toEqual(ordered.map(cardId));

    // Remaining Singles ascending on the left: K, A, 2♠
    expect(groups.slice(0, 3).map((g) => g.type)).toEqual(['single', 'single', 'single']);
    expect(ordered.slice(0, 3).map(cardId)).toEqual(['13H', '14C', '15S']);

    // Second-to-last: Full House 7 (Tris 7 + Pair J)
    expect(groups[3]?.type).toBe('full-house');
    expect(groups[3]?.cards.map(cardId)).toEqual(['7D', '7C', '7H', '11D', '11S']);

    // Far right (strongest): Four of a Kind 9 with weakest kicker 3♦
    expect(groups[4]?.type).toBe('four-of-a-kind');
    expect(groups[4]?.cards.map(cardId)).toEqual(['9D', '9C', '9H', '9S', '3D']);
  });

  it('orders Singles on the left and Pair/Tris on the right when no 5-card combo exists', () => {
    const trisHand: Card[] = [
      makeCard(15, 'S'),
      makeCard(7, 'H'),
      makeCard(7, 'D'),
      makeCard(7, 'C'),
      makeCard(4, 'D'),
    ];
    const trisRes = partitionCardsByCombo(trisHand);
    expect(trisRes.groups.map((g) => g.type)).toEqual(['single', 'single', 'tris']);
    expect(trisRes.ordered.map(cardId)).toEqual(['4D', '15S', '7D', '7C', '7H']);

    const pairHand: Card[] = [
      makeCard(15, 'S'),
      makeCard(11, 'S'),
      makeCard(11, 'D'),
      makeCard(4, 'D'),
    ];
    const pairRes = partitionCardsByCombo(pairHand);
    expect(pairRes.groups.map((g) => g.type)).toEqual(['single', 'single', 'pair']);
    expect(pairRes.ordered.map(cardId)).toEqual(['4D', '15S', '11D', '11S']);
  });

  it('falls back cleanly to rank order when no multi-card combos exist and handles empty hand', () => {
    expect(partitionCardsByCombo([])).toEqual({ groups: [], ordered: [] });
    const singles: Card[] = [makeCard(15, 'S'), makeCard(3, 'D'), makeCard(8, 'H')];
    const { groups, ordered } = partitionCardsByCombo(singles);
    expect(groups.every((g) => g.type === 'single')).toBe(true);
    expect(ordered.map(cardId)).toEqual(['3D', '8H', '15S']);
  });
});
