import { randomInt } from 'node:crypto';
import { settleTablePot } from '@/lib/economy/pot';
import {
  type EngineResult,
  appendRoundHistory,
  buildRoundHistoryEntry,
} from '@/lib/games/capsa-banting/engine';
import {
  COUNTDOWN_MS,
  DEAL_MS,
  type DominoChainTile,
  type DominoTile,
  MAX_PLAYERS,
  type PlayerSeatState,
  type RoomState,
  SHUFFLE_MS,
  type TurnTimerOption,
} from '@/lib/games/capsa-banting/types';
import {
  type DominoSide,
  getLegalDominoSides,
  handPipSum,
  hasAnyLegalDominoMove,
  isValidDominoTile,
  recommendDominoMove,
  sameDominoTile,
  sortDominoHand,
} from './rules';

export {
  type DominoSide,
  getLegalDominoSides,
  handPipSum,
  hasAnyLegalDominoMove,
  isValidDominoTile,
  recommendDominoMove,
  sameDominoTile,
  sortDominoHand,
};

export function createDominoSet(): DominoTile[] {
  const tiles: DominoTile[] = [];
  for (let left = 0; left <= 6; left += 1) {
    for (let right = left; right <= 6; right += 1) {
      tiles.push({ left, right });
    }
  }
  return tiles;
}

export function shuffleDominoSet(tiles: readonly DominoTile[]): DominoTile[] {
  const copy = tiles.map((t) => ({ ...t }));
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

function nextTurnExpiresAt(turnTimerSeconds: TurnTimerOption, now: number): number | null {
  return turnTimerSeconds === null ? null : now + turnTimerSeconds * 1000;
}

function hasSameRoster(prevIds: readonly string[], players: readonly PlayerSeatState[]): boolean {
  if (prevIds.length !== MAX_PLAYERS || players.length !== MAX_PLAYERS) return false;
  const set = new Set(prevIds);
  return players.every((p) => set.has(p.id));
}

function buildFinalDominoRanking(players: readonly PlayerSeatState[], winnerId?: string): string[] {
  return [...players]
    .sort((a, b) => {
      if (winnerId && a.id === winnerId) return -1;
      if (winnerId && b.id === winnerId) return 1;
      const ha = a.dominoHand ?? [];
      const hb = b.dominoHand ?? [];
      if (ha.length === 0 && hb.length > 0) return -1;
      if (hb.length === 0 && ha.length > 0) return 1;
      const pipDiff = handPipSum(ha) - handPipSum(hb);
      if (pipDiff !== 0) return pipDiff;
      if (ha.length !== hb.length) return ha.length - hb.length;
      return a.seatIndex - b.seatIndex;
    })
    .map((p) => p.id);
}

export function startDominoRound(room: RoomState, now: number): EngineResult {
  if (room.players.length !== MAX_PLAYERS) {
    return {
      ok: false,
      error: `Domino Gaple membutuhkan tepat ${MAX_PLAYERS} pemain untuk memulai.`,
    };
  }
  if (room.status !== 'lobby' && room.status !== 'finished') {
    return { ok: false, error: 'Permainan sedang berlangsung.' };
  }

  const ordered = [...room.players].sort((a, b) => a.seatIndex - b.seatIndex);
  const deck = shuffleDominoSet(createDominoSet());

  const dealtPlayers: PlayerSeatState[] = ordered.map((player, idx) => ({
    ...player,
    hand: [],
    dominoHand: sortDominoHand(deck.slice(idx * 7, idx * 7 + 7)),
  }));

  const sameRoster =
    room.roundNumber > 0 &&
    room.previousWinnerId !== null &&
    hasSameRoster(room.previousRoundPlayerIds, dealtPlayers);

  let starter: PlayerSeatState | undefined;
  let mustPlaySixSix = false;

  if (sameRoster && room.previousWinnerId) {
    starter = dealtPlayers.find((p) => p.id === room.previousWinnerId);
  }
  if (!starter) {
    starter =
      dealtPlayers.find((p) =>
        (p.dominoHand ?? []).some((t) => t.left === 6 && t.right === 6),
      ) ?? dealtPlayers[0]!;
    mustPlaySixSix = true;
  }

  const countdownEndsAt = now + COUNTDOWN_MS;
  const nextRound = room.roundNumber + 1;
  const startReason = mustPlaySixSix
    ? `${starter.nickname} memegang Balak 6 ([6|6]) dan jalan duluan.`
    : `${starter.nickname} (Juara ronde sebelumnya) jalan duluan bebas.`;

  return {
    ok: true,
    room: {
      ...room,
      status: 'starting',
      version: room.version + 1,
      roundNumber: nextRound,
      players: dealtPlayers,
      currentTurnSeat: starter.seatIndex,
      turnExpiresAt: null,
      countdownEndsAt,
      mustIncludeThreeDiamond: mustPlaySixSix, // Reused cleanly as "must play opening tile [6|6]"
      isFreeTurn: !mustPlaySixSix,
      passedSeats: [],
      lastPlay: null,
      tablePile: [],
      domino: {
        chain: [],
        leftEnd: null,
        rightEnd: null,
        consecutivePasses: 0,
        blockedWin: false,
      },
      finishOrder: [],
      rematchReadyIds: [],
      winnerId: null,
      winnerSeat: null,
      lastRoundUsedPreviousWinner: !mustPlaySixSix,
      lastActionText: `Ronde ${nextRound} Domino Gaple dimulai! ${startReason}`,
      lastPotSettlement: null,
      roundHistory: room.roundHistory ?? [],
      updatedAt: now,
    },
  };
}

export function applyDominoPlay(
  room: RoomState,
  seatIndex: number,
  tile: DominoTile,
  preferredSide: DominoSide,
  now: number,
): EngineResult {
  if (room.status !== 'playing') {
    return { ok: false, error: 'Permainan belum aktif.' };
  }
  if (room.currentTurnSeat !== seatIndex) {
    return { ok: false, error: 'Belum giliran kamu untuk jalan.' };
  }
  const player = room.players.find((p) => p.seatIndex === seatIndex);
  if (!player) {
    return { ok: false, error: 'Pemain tidak ditemukan.' };
  }
  const hand = player.dominoHand ?? [];
  const tileIdx = hand.findIndex((t) => sameDominoTile(t, tile));
  if (tileIdx < 0) {
    return { ok: false, error: 'Kartu domino tersebut tidak ada di tanganmu.' };
  }

  const actualTile = hand[tileIdx]!;
  const state = room.domino ?? {
    chain: [],
    leftEnd: null,
    rightEnd: null,
    consecutivePasses: 0,
  };
  const mustSixSix = state.chain.length === 0 && room.mustIncludeThreeDiamond;
  const legalSides = getLegalDominoSides(actualTile, state.leftEnd, state.rightEnd, mustSixSix);
  if (legalSides.length === 0) {
    return {
      ok: false,
      error: mustSixSix
        ? 'Langkah pembuka ronde pertama wajib menurunkan Balak 6 ([6|6]).'
        : `Kartu [${actualTile.left}|${actualTile.right}] tidak cocok dengan ujung meja (${state.leftEnd} atau ${state.rightEnd}).`,
    };
  }

  const side: DominoSide = legalSides.includes(preferredSide) ? preferredSide : legalSides[0]!;
  let nextChain: DominoChainTile[];
  let nextLeft = state.leftEnd;
  let nextRight = state.rightEnd;

  if (state.chain.length === 0 || state.leftEnd === null || state.rightEnd === null) {
    nextChain = [
      {
        left: actualTile.left,
        right: actualTile.right,
        tile: actualTile,
        playedBySeat: seatIndex,
        playedByNickname: player.nickname,
      },
    ];
    nextLeft = actualTile.left;
    nextRight = actualTile.right;
  } else if (side === 'left') {
    const oriented: DominoChainTile =
      actualTile.right === state.leftEnd
        ? {
            left: actualTile.left,
            right: actualTile.right,
            tile: actualTile,
            playedBySeat: seatIndex,
            playedByNickname: player.nickname,
          }
        : {
            left: actualTile.right,
            right: actualTile.left,
            tile: actualTile,
            playedBySeat: seatIndex,
            playedByNickname: player.nickname,
          };
    nextChain = [oriented, ...state.chain];
    nextLeft = oriented.left;
  } else {
    const oriented: DominoChainTile =
      actualTile.left === state.rightEnd
        ? {
            left: actualTile.left,
            right: actualTile.right,
            tile: actualTile,
            playedBySeat: seatIndex,
            playedByNickname: player.nickname,
          }
        : {
            left: actualTile.right,
            right: actualTile.left,
            tile: actualTile,
            playedBySeat: seatIndex,
            playedByNickname: player.nickname,
          };
    nextChain = [...state.chain, oriented];
    nextRight = oriented.right;
  }

  const remainingHand = hand.filter((_, idx) => idx !== tileIdx);
  const nextPlayers = room.players.map((p) =>
    p.id === player.id ? { ...p, dominoHand: remainingHand } : p,
  );

  // Instant win when player empties their hand
  if (remainingHand.length === 0) {
    const finishOrder = buildFinalDominoRanking(nextPlayers, player.id);
    const roundHistory = appendRoundHistory(
      room.roundHistory,
      buildRoundHistoryEntry(room.roundNumber, nextPlayers, finishOrder, now, true),
    );
    const lastPotSettlement =
      room.activePot && room.activePot.roundNumber === room.roundNumber
        ? settleTablePot(room.activePot.contributions, finishOrder, {
            entryStake: room.activePot.entryStake,
          })
        : null;
    return {
      ok: true,
      room: {
        ...room,
        status: 'finished',
        version: room.version + 1,
        players: nextPlayers,
        currentTurnSeat: null,
        turnExpiresAt: null,
        mustIncludeThreeDiamond: false,
        isFreeTurn: false,
        passedSeats: [],
        domino: {
          chain: nextChain,
          leftEnd: nextLeft,
          rightEnd: nextRight,
          consecutivePasses: 0,
          blockedWin: false,
        },
        finishOrder,
        rematchReadyIds: [],
        winnerId: player.id,
        winnerSeat: player.seatIndex,
        previousWinnerId: player.id,
        previousRoundPlayerIds: nextPlayers.map((p) => p.id),
        lastActionText: `${player.nickname} menghabiskan kartu [${actualTile.left}|${actualTile.right}] dan Juara 1!`,
        activePot: null,
        lastPotSettlement,
        roundHistory,
        updatedAt: now,
      },
    };
  }

  const nextSeat = (seatIndex + 1) % MAX_PLAYERS;
  return {
    ok: true,
    room: {
      ...room,
      version: room.version + 1,
      players: nextPlayers,
      currentTurnSeat: nextSeat,
      turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, now),
      mustIncludeThreeDiamond: false,
      isFreeTurn: false,
      passedSeats: [],
      domino: {
        chain: nextChain,
        leftEnd: nextLeft,
        rightEnd: nextRight,
        consecutivePasses: 0,
        blockedWin: false,
      },
      lastActionText: `${player.nickname} menaruh [${actualTile.left}|${actualTile.right}] di sisi ${side === 'left' ? 'kiri' : 'kanan'}.`,
      updatedAt: now,
    },
  };
}

export function applyDominoPass(room: RoomState, seatIndex: number, now: number): EngineResult {
  if (room.status !== 'playing') {
    return { ok: false, error: 'Permainan belum aktif.' };
  }
  if (room.currentTurnSeat !== seatIndex) {
    return { ok: false, error: 'Belum giliran kamu.' };
  }
  const player = room.players.find((p) => p.seatIndex === seatIndex);
  if (!player) {
    return { ok: false, error: 'Pemain tidak ditemukan.' };
  }
  const state = room.domino ?? {
    chain: [],
    leftEnd: null,
    rightEnd: null,
    consecutivePasses: 0,
  };
  const hand = player.dominoHand ?? [];
  const mustSixSix = state.chain.length === 0 && room.mustIncludeThreeDiamond;
  if (hasAnyLegalDominoMove(hand, state.leftEnd, state.rightEnd, mustSixSix)) {
    return {
      ok: false,
      error: 'Kamu masih punya kartu yang cocok! Turunkan kartu terlebih dahulu.',
    };
  }

  const nextPasses = state.consecutivePasses + 1;
  const passedSeats = Array.from(new Set([...room.passedSeats, seatIndex]));

  // Gaple / Deadlock: all 4 players cannot play -> lowest pip total wins!
  if (nextPasses >= MAX_PLAYERS) {
    const finishOrder = buildFinalDominoRanking(room.players);
    const winnerId = finishOrder[0]!;
    const winner = room.players.find((p) => p.id === winnerId)!;
    const winnerPips = handPipSum(winner.dominoHand ?? []);
    const roundHistory = appendRoundHistory(
      room.roundHistory,
      buildRoundHistoryEntry(room.roundNumber, room.players, finishOrder, now, true),
    );
    const lastPotSettlement =
      room.activePot && room.activePot.roundNumber === room.roundNumber
        ? settleTablePot(room.activePot.contributions, finishOrder, {
            entryStake: room.activePot.entryStake,
          })
        : null;
    return {
      ok: true,
      room: {
        ...room,
        status: 'finished',
        version: room.version + 1,
        currentTurnSeat: null,
        turnExpiresAt: null,
        passedSeats,
        domino: {
          ...state,
          consecutivePasses: nextPasses,
          blockedWin: true,
        },
        finishOrder,
        rematchReadyIds: [],
        winnerId: winner.id,
        winnerSeat: winner.seatIndex,
        previousWinnerId: winner.id,
        previousRoundPlayerIds: room.players.map((p) => p.id),
        lastActionText: `Meja buntu (Gaple)! ${winner.nickname} Juara 1 dengan sisa titik terkecil (${winnerPips}).`,
        activePot: null,
        lastPotSettlement,
        roundHistory,
        updatedAt: now,
      },
    };
  }

  const nextSeat = (seatIndex + 1) % MAX_PLAYERS;
  return {
    ok: true,
    room: {
      ...room,
      version: room.version + 1,
      currentTurnSeat: nextSeat,
      turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, now),
      passedSeats,
      domino: {
        ...state,
        consecutivePasses: nextPasses,
      },
      lastActionText: `${player.nickname} tidak punya angka cocok (Lewat).`,
      updatedAt: now,
    },
  };
}

export function chooseDominoBotMove(
  room: RoomState,
): { type: 'play'; tile: DominoTile; side: DominoSide } | { type: 'pass' } {
  if (room.currentTurnSeat === null) return { type: 'pass' };
  const player = room.players.find((p) => p.seatIndex === room.currentTurnSeat);
  if (!player) return { type: 'pass' };
  const state = room.domino ?? { chain: [], leftEnd: null, rightEnd: null, consecutivePasses: 0 };
  const mustSixSix = state.chain.length === 0 && room.mustIncludeThreeDiamond;
  const move = recommendDominoMove(
    player.dominoHand ?? [],
    state.leftEnd,
    state.rightEnd,
    mustSixSix,
  );
  if (!move) return { type: 'pass' };
  return { type: 'play', tile: move.tile, side: move.side };
}

export function applyDominoTimeout(room: RoomState, now: number): EngineResult {
  if (room.status === 'starting') {
    const shuffleEndsAt =
      room.countdownEndsAt === null ? now : room.countdownEndsAt + SHUFFLE_MS;
    if (now < shuffleEndsAt) return { ok: true, room };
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
  if (now < room.turnExpiresAt) return { ok: true, room };

  const botMove = chooseDominoBotMove(room);
  if (botMove.type === 'play') {
    return applyDominoPlay(room, room.currentTurnSeat, botMove.tile, botMove.side, now);
  }
  return applyDominoPass(room, room.currentTurnSeat, now);
}
