import { canBeat, evaluateCombo } from './combos';
import { dealFourHands } from './deck';
import {
  COUNTDOWN_MS,
  type Card,
  DEAL_MS,
  MAX_PLAYERS,
  type PlayerSeatState,
  type RoomState,
  SHUFFLE_MS,
  type SanitizedRoomState,
  THREE_DIAMOND,
  type TurnTimerOption,
  cardId,
  formatCard,
  getIntroPhase,
  sameCard,
  sortCardsByRank,
} from './types';

export type { IntroPhase } from './types';
export { getIntroPhase } from './types';

export type EngineResult =
  | { ok: true; room: RoomState }
  | { ok: false; error: string };

function nextTurnExpiresAt(turnTimerSeconds: TurnTimerOption, now: number): number | null {
  return turnTimerSeconds === null ? null : now + turnTimerSeconds * 1000;
}

function samePlayerRoster(currentPlayers: readonly PlayerSeatState[], previousIds: readonly string[]): boolean {
  if (currentPlayers.length !== MAX_PLAYERS || previousIds.length !== MAX_PLAYERS) return false;
  const currentSet = new Set(currentPlayers.map((p) => p.id));
  return previousIds.every((id) => currentSet.has(id));
}

export function startRound(
  room: RoomState,
  options: { now: number; deck?: readonly Card[] },
): EngineResult {
  if (room.players.length !== MAX_PLAYERS) {
    return {
      ok: false,
      error: `Permainan baru bisa dimulai setelah tepat ${MAX_PLAYERS} pemain bergabung (${room.players.length}/${MAX_PLAYERS}).`,
    };
  }

  const orderedPlayers = [...room.players]
    .sort((a, b) => a.seatIndex - b.seatIndex)
    .map((p, idx) => ({ ...p, seatIndex: idx }));

  const hands = dealFourHands(options.deck);
  const updatedPlayers: PlayerSeatState[] = orderedPlayers.map((player, idx) => ({
    ...player,
    hand: hands[idx]!,
  }));

  const canUsePreviousWinner =
    room.previousWinnerId !== null &&
    samePlayerRoster(updatedPlayers, room.previousRoundPlayerIds) &&
    updatedPlayers.some((p) => p.id === room.previousWinnerId);

  let startingSeat: number;
  let mustIncludeThreeDiamond: boolean;
  let lastActionText: string;

  if (canUsePreviousWinner) {
    const winner = updatedPlayers.find((p) => p.id === room.previousWinnerId)!;
    startingSeat = winner.seatIndex;
    mustIncludeThreeDiamond = false;
    lastActionText = `Ronde ${room.roundNumber + 1} dimulai! ${winner.nickname} menang ronde sebelumnya dan jalan duluan bebas.`;
  } else {
    const holderIndex = updatedPlayers.findIndex((p) => p.hand.some((c) => sameCard(c, THREE_DIAMOND)));
    startingSeat = holderIndex >= 0 ? holderIndex : 0;
    mustIncludeThreeDiamond = true;
    const starter = updatedPlayers[startingSeat]!;
    lastActionText = `Ronde ${room.roundNumber + 1} dimulai! ${starter.nickname} memegang 3♦ dan jalan duluan.`;
  }

  const countdownEndsAt = options.now + COUNTDOWN_MS;
  const dealEndsAt = countdownEndsAt + SHUFFLE_MS + DEAL_MS;

  return {
    ok: true,
    room: {
      ...room,
      status: 'starting',
      version: room.version + 1,
      roundNumber: room.roundNumber + 1,
      players: updatedPlayers,
      currentTurnSeat: startingSeat,
      turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, dealEndsAt),
      countdownEndsAt,
      mustIncludeThreeDiamond,
      isFreeTurn: true,
      passedSeats: [],
      lastPlay: null,
      winnerId: null,
      winnerSeat: null,
      lastRoundUsedPreviousWinner: canUsePreviousWinner,
      lastActionText,
      updatedAt: options.now,
    },
  };
}

export function applyPlay(
  room: RoomState,
  seatIndex: number,
  cards: readonly Card[],
  now: number,
): EngineResult {
  if (room.status === 'starting') {
    return { ok: false, error: 'Kartu sedang dikocok. Tunggu sebentar sebelum bermain.' };
  }
  if (room.status !== 'playing') {
    return { ok: false, error: 'Permainan sedang tidak berlangsung.' };
  }
  if (getIntroPhase(room.countdownEndsAt, now) !== 'done') {
    return { ok: false, error: 'Kartu sedang dibagikan. Tunggu sebentar.' };
  }
  if (room.currentTurnSeat !== seatIndex) {
    return { ok: false, error: 'Belum giliranmu untuk mengeluarkan kartu.' };
  }

  const player = room.players.find((p) => p.seatIndex === seatIndex);
  if (!player) {
    return { ok: false, error: 'Data kursimu tidak ditemukan di ruangan ini.' };
  }

  const combo = evaluateCombo(cards);
  if (!combo) {
    return {
      ok: false,
      error: 'Kombinasi kartu tidak valid. Pilih 1 (Single), 2 (Pair), 3 (Tris), atau 5 kartu poker yang sah.',
    };
  }

  // Verify player actually owns every submitted card
  const ownedIds = new Set(player.hand.map(cardId));
  for (const card of combo.cards) {
    if (!ownedIds.has(cardId(card))) {
      return { ok: false, error: `Kartu ${formatCard(card)} tidak ada di tanganmu.` };
    }
  }

  if (room.mustIncludeThreeDiamond && !combo.cards.some((c) => sameCard(c, THREE_DIAMOND))) {
    return {
      ok: false,
      error: 'Di langkah pembuka ini, kombinasi kartu wajib menyertakan 3♦.',
    };
  }

  const targetCombo = room.isFreeTurn ? null : room.lastPlay?.combo ?? null;
  if (!canBeat(combo, targetCombo)) {
    return {
      ok: false,
      error: 'Kombinasi kartu belum mengalahkan kartu di meja.',
    };
  }

  const wasBomb =
    targetCombo !== null &&
    targetCombo.type === 'single' &&
    targetCombo.cards[0]!.rank === 15 &&
    combo.isBomb;

  const playedIds = new Set(combo.cards.map(cardId));
  const remainingHand = player.hand.filter((c) => !playedIds.has(cardId(c)));
  const updatedPlayers = room.players.map((p) =>
    p.seatIndex === seatIndex ? { ...p, hand: remainingHand } : p,
  );

  const lastPlay = {
    playerId: player.id,
    playerNickname: player.nickname,
    seatIndex,
    comboType: combo.type,
    comboLabel: combo.label,
    cards: combo.cards,
    wasBomb,
    combo,
  };

  if (remainingHand.length === 0) {
    return {
      ok: true,
      room: {
        ...room,
        status: 'finished',
        version: room.version + 1,
        players: updatedPlayers,
        currentTurnSeat: null,
        turnExpiresAt: null,
        mustIncludeThreeDiamond: false,
        isFreeTurn: false,
        passedSeats: [],
        lastPlay,
        winnerId: player.id,
        winnerSeat: seatIndex,
        previousWinnerId: player.id,
        previousRoundPlayerIds: updatedPlayers.map((p) => p.id),
        lastActionText: `${player.nickname} menghabiskan kartu dengan ${combo.label} dan memenangkan ronde!`,
        updatedAt: now,
      },
    };
  }

  const nextSeat = (seatIndex + 1) % MAX_PLAYERS;
  const actionPrefix = wasBomb ? `BOMB! ${player.nickname} memotong dengan` : `${player.nickname} mengeluarkan`;

  return {
    ok: true,
    room: {
      ...room,
      version: room.version + 1,
      players: updatedPlayers,
      currentTurnSeat: nextSeat,
      turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, now),
      mustIncludeThreeDiamond: false,
      isFreeTurn: false,
      passedSeats: [],
      lastPlay,
      lastActionText: `${actionPrefix} ${combo.label}.`,
      updatedAt: now,
    },
  };
}

export function applyPass(room: RoomState, seatIndex: number, now: number): EngineResult {
  if (room.status === 'starting') {
    return { ok: false, error: 'Kartu sedang dikocok. Tunggu sebentar sebelum bermain.' };
  }
  if (room.status !== 'playing') {
    return { ok: false, error: 'Permainan sedang tidak berlangsung.' };
  }
  if (getIntroPhase(room.countdownEndsAt, now) !== 'done') {
    return { ok: false, error: 'Kartu sedang dibagikan. Tunggu sebentar.' };
  }
  if (room.currentTurnSeat !== seatIndex) {
    return { ok: false, error: 'Belum giliranmu untuk Pass.' };
  }
  if (room.mustIncludeThreeDiamond) {
    return { ok: false, error: 'Tidak bisa Pass pada langkah pembuka 3♦.' };
  }
  if (room.isFreeTurn || !room.lastPlay) {
    return { ok: false, error: 'Kamu sedang bebas jalan dan tidak bisa Pass. Keluarkan kartu terlebih dahulu.' };
  }

  const player = room.players.find((p) => p.seatIndex === seatIndex);
  if (!player) {
    return { ok: false, error: 'Data kursimu tidak ditemukan di ruangan ini.' };
  }

  const passedSet = new Set(room.passedSeats);
  passedSet.add(seatIndex);

  const ownerSeat = room.lastPlay.seatIndex;
  let nextSeat = (seatIndex + 1) % MAX_PLAYERS;

  for (let steps = 0; steps < MAX_PLAYERS; steps += 1) {
    if (nextSeat === ownerSeat) {
      const owner = room.players.find((p) => p.seatIndex === ownerSeat);
      return {
        ok: true,
        room: {
          ...room,
          version: room.version + 1,
          currentTurnSeat: ownerSeat,
          turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, now),
          isFreeTurn: true,
          passedSeats: [],
          lastPlay: null,
          lastActionText: `Semua pemain lain Pass! ${owner?.nickname ?? 'Pemain'} bebas jalan lagi.`,
          updatedAt: now,
        },
      };
    }
    if (!passedSet.has(nextSeat)) break;
    nextSeat = (nextSeat + 1) % MAX_PLAYERS;
  }

  return {
    ok: true,
    room: {
      ...room,
      version: room.version + 1,
      currentTurnSeat: nextSeat,
      turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, now),
      passedSeats: [...passedSet],
      lastActionText: `${player.nickname} memilih Pass.`,
      updatedAt: now,
    },
  };
}

export function applyTimeout(room: RoomState, now: number): EngineResult {
  if (room.status === 'starting') {
    const shuffleEndsAt =
      room.countdownEndsAt === null ? now : room.countdownEndsAt + SHUFFLE_MS;
    if (now < shuffleEndsAt) {
      return { ok: true, room };
    }
    const dealEndsAt = shuffleEndsAt + DEAL_MS;
    return {
      ok: true,
      room: {
        ...room,
        status: 'playing',
        version: room.version + 1,
        turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, Math.max(dealEndsAt, now)),
        updatedAt: now,
      },
    };
  }
  if (room.status !== 'playing' || room.turnExpiresAt === null || room.currentTurnSeat === null) {
    return { ok: true, room };
  }
  if (now < room.turnExpiresAt) {
    return { ok: true, room };
  }

  const seatIndex = room.currentTurnSeat;
  const activePlayer = room.players.find((p) => p.seatIndex === seatIndex);
  if (!activePlayer || activePlayer.hand.length === 0) {
    return { ok: true, room };
  }

  if (room.mustIncludeThreeDiamond) {
    const threeD = activePlayer.hand.find((c) => sameCard(c, THREE_DIAMOND)) ?? activePlayer.hand[0]!;
    return applyPlay(room, seatIndex, [threeD], now);
  }

  if (room.isFreeTurn || !room.lastPlay) {
    const lowestCard = sortCardsByRank(activePlayer.hand)[0]!;
    return applyPlay(room, seatIndex, [lowestCard], now);
  }

  return applyPass(room, seatIndex, now);
}

export function sanitizeRoomForPlayer(
  room: RoomState,
  playerId: string,
  now = Date.now(),
): SanitizedRoomState | null {
  const me = room.players.find((p) => p.id === playerId);
  if (!me) return null;

  const passedSet = new Set(room.passedSeats);
  const revealAll = room.status === 'finished';
  const hideHandsForIntro =
    room.status === 'starting' &&
    room.countdownEndsAt !== null &&
    now < room.countdownEndsAt + SHUFFLE_MS;
  const winner = room.winnerId ? room.players.find((p) => p.id === room.winnerId) : undefined;

  return {
    roomCode: room.roomCode,
    gameType: room.gameType,
    status: room.status,
    version: room.version,
    turnTimerSeconds: room.turnTimerSeconds,
    roundNumber: room.roundNumber,
    myPlayerId: me.id,
    mySeatIndex: me.seatIndex,
    myHand: hideHandsForIntro ? [] : sortCardsByRank(me.hand),
    players: [...room.players]
      .sort((a, b) => a.seatIndex - b.seatIndex)
      .map((p) => ({
        id: p.id,
        nickname: p.nickname,
        seatIndex: p.seatIndex,
        isHost: p.isHost,
        ...(p.isBot ? { isBot: true } : {}),
        isConnected: p.isConnected,
        cardCount: hideHandsForIntro ? 0 : p.hand.length,
        hasPassed: passedSet.has(p.seatIndex),
        ...(revealAll ? { revealedHand: sortCardsByRank(p.hand) } : {}),
      })),
    currentTurnSeat: room.currentTurnSeat,
    turnExpiresAt: room.turnExpiresAt,
    countdownEndsAt: room.countdownEndsAt,
    serverNow: now,
    mustIncludeThreeDiamond: room.mustIncludeThreeDiamond,
    isFreeTurn: room.isFreeTurn,
    lastPlay: room.lastPlay
      ? {
          playerId: room.lastPlay.playerId,
          playerNickname: room.lastPlay.playerNickname,
          seatIndex: room.lastPlay.seatIndex,
          comboType: room.lastPlay.comboType,
          comboLabel: room.lastPlay.comboLabel,
          cards: room.lastPlay.cards,
          wasBomb: room.lastPlay.wasBomb,
        }
      : null,
    winnerId: room.winnerId,
    winnerNickname: winner?.nickname ?? null,
    winnerSeat: room.winnerSeat,
    lastRoundUsedPreviousWinner: room.lastRoundUsedPreviousWinner,
    lastActionText: room.lastActionText,
  };
}
