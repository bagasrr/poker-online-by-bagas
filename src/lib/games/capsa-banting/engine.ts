import { settleTablePot } from "@/lib/economy/pot";
import { defaultAvatarForSeat, sanitizeAvatarId } from "@/lib/social/catalog";
import { canBeat, evaluateCombo } from "./combos";
import { dealFourHands } from "./deck";
import {
  type AppMode,
  COUNTDOWN_MS,
  type Card,
  DEAL_MS,
  type LastPlay,
  MAX_PLAYERS,
  type PlayerSeatState,
  type RoomRoundHistoryEntry,
  type RoomState,
  SHUFFLE_MS,
  type SanitizedLastPlay,
  type SanitizedRoomState,
  THREE_DIAMOND,
  type TurnTimerOption,
  cardId,
  formatCard,
  getIntroPhase,
  sameCard,
  sortCardsByRank,
} from "./types";

const MAX_ROOM_ROUND_HISTORY = 20;

export function appendRoundHistory(
  prev: readonly RoomRoundHistoryEntry[] | undefined,
  entry: RoomRoundHistoryEntry,
): RoomRoundHistoryEntry[] {
  const filtered = (prev ?? []).filter((r) => r.roundNumber !== entry.roundNumber);
  return [...filtered, entry].slice(-MAX_ROOM_ROUND_HISTORY);
}

export function buildRoundHistoryEntry(
  roundNumber: number,
  players: readonly PlayerSeatState[],
  finishOrder: readonly string[],
  completedAt: number,
  isDomino = false,
): RoomRoundHistoryEntry {
  const standings = players
    .map((p) => {
      const idx = finishOrder.indexOf(p.id);
      return {
        playerId: p.id,
        nickname: p.nickname,
        rank: idx >= 0 ? idx + 1 : players.length,
        remainingCards: isDomino ? (p.dominoHand?.length ?? 0) : p.hand.length,
      };
    })
    .sort((a, b) => a.rank - b.rank);
  return { roundNumber, completedAt, standings };
}

function getActivePotTotal(room: RoomState): number {
  if (!room.activePot || room.activePot.roundNumber !== room.roundNumber) return 0;
  return room.activePot.contributions.reduce((sum, c) => sum + Math.max(0, c.contributed), 0);
}

export type { IntroPhase } from "./types";
export { getIntroPhase } from "./types";

export type EngineResult = { ok: true; room: RoomState } | { ok: false; error: string };

function nextTurnExpiresAt(turnTimerSeconds: TurnTimerOption, now: number): number | null {
  return turnTimerSeconds === null ? null : now + turnTimerSeconds * 1000;
}

function samePlayerRoster(currentPlayers: readonly PlayerSeatState[], previousIds: readonly string[]): boolean {
  if (currentPlayers.length !== MAX_PLAYERS || previousIds.length !== MAX_PLAYERS) return false;
  const currentSet = new Set(currentPlayers.map((p) => p.id));
  return previousIds.every((id) => currentSet.has(id));
}

function findNextSeatWithCards(players: readonly PlayerSeatState[], fromSeat: number, skipPassed?: ReadonlySet<number>): number | null {
  for (let step = 1; step <= MAX_PLAYERS; step += 1) {
    const candidate = (fromSeat + step) % MAX_PLAYERS;
    const p = players.find((x) => x.seatIndex === candidate);
    if (!p || p.hand.length === 0) continue;
    if (skipPassed && skipPassed.has(candidate)) continue;
    return candidate;
  }
  return null;
}

function toSanitizedLastPlay(play: LastPlay): SanitizedLastPlay {
  return {
    playerId: play.playerId,
    playerNickname: play.playerNickname,
    seatIndex: play.seatIndex,
    comboType: play.comboType,
    comboLabel: play.comboLabel,
    cards: play.cards,
    wasBomb: play.wasBomb,
  };
}

export function startRound(room: RoomState, options: { now: number; deck?: readonly Card[] }): EngineResult {
  if (room.players.length !== MAX_PLAYERS) {
    return {
      ok: false,
      error: `Permainan baru bisa dimulai setelah tepat ${MAX_PLAYERS} pemain bergabung (${room.players.length}/${MAX_PLAYERS}).`,
    };
  }

  const orderedPlayers = [...room.players].sort((a, b) => a.seatIndex - b.seatIndex).map((p, idx) => ({ ...p, seatIndex: idx }));

  const hands = dealFourHands(options.deck);
  const updatedPlayers: PlayerSeatState[] = orderedPlayers.map((player, idx) => ({
    ...player,
    hand: hands[idx]!,
  }));

  const canUsePreviousWinner = room.previousWinnerId !== null && samePlayerRoster(updatedPlayers, room.previousRoundPlayerIds) && updatedPlayers.some((p) => p.id === room.previousWinnerId);

  let startingSeat: number;
  let mustIncludeThreeDiamond: boolean;
  let lastActionText: string;

  if (canUsePreviousWinner) {
    const winner = updatedPlayers.find((p) => p.id === room.previousWinnerId)!;
    startingSeat = winner.seatIndex;
    mustIncludeThreeDiamond = false;
    lastActionText = `Ronde ${room.roundNumber + 1} dimulai! ${winner.nickname} juara sebelumnya dan jalan duluan bebas.`;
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
      status: "starting",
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
      tablePile: [],
      finishOrder: [],
      rematchReadyIds: [],
      winnerId: null,
      winnerSeat: null,
      lastRoundUsedPreviousWinner: canUsePreviousWinner,
      lastActionText,
      lastPotSettlement: null,
      roundHistory: room.roundHistory ?? [],
      updatedAt: options.now,
    },
  };
}

export function applyPlay(room: RoomState, seatIndex: number, cards: readonly Card[], now: number): EngineResult {
  if (room.status === "starting") {
    return { ok: false, error: "Kartu sedang dikocok. Tunggu sebentar sebelum bermain." };
  }
  if (room.status !== "playing") {
    return { ok: false, error: "Permainan sedang tidak berlangsung." };
  }
  if (getIntroPhase(room.countdownEndsAt, now) !== "done") {
    return { ok: false, error: "Kartu sedang dibagikan. Tunggu sebentar." };
  }
  if (room.currentTurnSeat !== seatIndex) {
    return { ok: false, error: "Belum giliranmu untuk mengeluarkan kartu." };
  }

  const player = room.players.find((p) => p.seatIndex === seatIndex);
  if (!player) {
    return { ok: false, error: "Data kursimu tidak ditemukan di ruangan ini." };
  }
  if (player.hand.length === 0) {
    return { ok: false, error: "Kartumu sudah habis. Tunggu pemain lain menyelesaikan ronde." };
  }

  const combo = evaluateCombo(cards);
  if (!combo) {
    return {
      ok: false,
      error: "Kombinasi kartu tidak valid. Pilih 1 (Single), 2 (Pair), 3 (Tris), atau 5 kartu poker yang sah.",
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
      error: "Di langkah pembuka ini, kombinasi kartu wajib menyertakan 3♦.",
    };
  }

  const targetCombo = room.isFreeTurn ? null : (room.lastPlay?.combo ?? null);
  if (!canBeat(combo, targetCombo)) {
    return {
      ok: false,
      error: "Kombinasi kartu belum mengalahkan kartu di meja.",
    };
  }

  const cutTwo = targetCombo !== null && ((targetCombo.type === "single" && targetCombo.cards[0]!.rank === 15 && combo.isBomb) || (targetCombo.type === "pair" && targetCombo.cards[0]!.rank === 15 && combo.type === "straight-flush"));
  const defusedBomb = !room.isFreeTurn && Boolean(room.lastPlay?.wasBomb) && combo.isBomb;
  const wasBomb = cutTwo || defusedBomb;

  const playedIds = new Set(combo.cards.map(cardId));
  const remainingHand = player.hand.filter((c) => !playedIds.has(cardId(c)));
  const updatedPlayers = room.players.map((p) => (p.seatIndex === seatIndex ? { ...p, hand: remainingHand } : p));

  const lastPlay: LastPlay = {
    playerId: player.id,
    playerNickname: player.nickname,
    seatIndex,
    comboType: combo.type,
    comboLabel: combo.label,
    cards: combo.cards,
    wasBomb,
    combo,
  };

  // Current trick pile accumulates cards until Free Turn clears the table
  const tablePile = room.isFreeTurn ? [lastPlay] : [...room.tablePile, lastPlay];

  let finishOrder = [...room.finishOrder];
  const justFinished = remainingHand.length === 0;
  if (justFinished && !finishOrder.includes(player.id)) {
    finishOrder.push(player.id);
  }

  const stillPlaying = updatedPlayers.filter((p) => p.hand.length > 0);
  if (stillPlaying.length <= 1) {
    if (stillPlaying.length === 1 && !finishOrder.includes(stillPlaying[0]!.id)) {
      finishOrder = [...finishOrder, stillPlaying[0]!.id];
    }
    const championId = finishOrder[0] ?? player.id;
    const champion = updatedPlayers.find((p) => p.id === championId) ?? player;
    const roundHistory = appendRoundHistory(
      room.roundHistory,
      buildRoundHistoryEntry(room.roundNumber, updatedPlayers, finishOrder, now, false),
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
        status: "finished",
        version: room.version + 1,
        players: updatedPlayers,
        currentTurnSeat: null,
        turnExpiresAt: null,
        mustIncludeThreeDiamond: false,
        isFreeTurn: false,
        passedSeats: [],
        lastPlay,
        tablePile,
        finishOrder,
        rematchReadyIds: [],
        winnerId: champion.id,
        winnerSeat: champion.seatIndex,
        previousWinnerId: champion.id,
        previousRoundPlayerIds: updatedPlayers.map((p) => p.id),
        lastActionText: `Ronde selesai! Winner: ${champion.nickname}.`,
        activePot: null,
        lastPotSettlement,
        roundHistory,
        updatedAt: now,
      },
    };
  }

  // Keep passedSeats locked for the entire trick, EXCEPT when a Bomb cuts Single 2 (or defuses a Bomb):
  // reset passedSeats so every active player at the table gets a fair chance to defuse with a stronger Bomb.
  const passedSet = wasBomb ? new Set<number>() : new Set(room.passedSeats);
  const nextActiveCandidate = findNextSeatWithCards(updatedPlayers, seatIndex, passedSet);
  const rankLabel = justFinished ? ` dan finis Juara ${finishOrder.indexOf(player.id) + 1}!` : ".";
  const actionPrefix = defusedBomb ? `BOMB DEFUSE! ${player.nickname} membalas dengan` : wasBomb ? `BOMB! ${player.nickname} memotong 2 dengan` : `${player.nickname} mengeluarkan`;

  // If every other active player has already passed during this trick, grant immediate Free Turn!
  if (nextActiveCandidate === null) {
    const freeLeadSeat = justFinished ? (findNextSeatWithCards(updatedPlayers, seatIndex) ?? seatIndex) : seatIndex;
    const leader = updatedPlayers.find((p) => p.seatIndex === freeLeadSeat);
    return {
      ok: true,
      room: {
        ...room,
        version: room.version + 1,
        players: updatedPlayers,
        currentTurnSeat: freeLeadSeat,
        turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, now),
        mustIncludeThreeDiamond: false,
        isFreeTurn: true,
        passedSeats: [],
        lastPlay: null,
        tablePile: [],
        finishOrder,
        winnerId: finishOrder[0] ?? null,
        winnerSeat: finishOrder[0] ? (updatedPlayers.find((p) => p.id === finishOrder[0])?.seatIndex ?? null) : null,
        lastActionText: `${actionPrefix} ${combo.label}${rankLabel} Semua lain sudah Pass, ${leader?.nickname ?? "pemain"} bebas jalan!`,
        updatedAt: now,
      },
    };
  }

  return {
    ok: true,
    room: {
      ...room,
      version: room.version + 1,
      players: updatedPlayers,
      currentTurnSeat: nextActiveCandidate,
      turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, now),
      mustIncludeThreeDiamond: false,
      isFreeTurn: false,
      passedSeats: [...passedSet],
      lastPlay,
      tablePile,
      finishOrder,
      winnerId: finishOrder[0] ?? null,
      winnerSeat: finishOrder[0] ? (updatedPlayers.find((p) => p.id === finishOrder[0])?.seatIndex ?? null) : null,
      lastActionText: `${actionPrefix} ${combo.label}${rankLabel}`,
      updatedAt: now,
    },
  };
}

export function applyPass(room: RoomState, seatIndex: number, now: number): EngineResult {
  if (room.status === "starting") {
    return { ok: false, error: "Kartu sedang dikocok. Tunggu sebentar sebelum bermain." };
  }
  if (room.status !== "playing") {
    return { ok: false, error: "Permainan sedang tidak berlangsung." };
  }
  if (getIntroPhase(room.countdownEndsAt, now) !== "done") {
    return { ok: false, error: "Kartu sedang dibagikan. Tunggu sebentar." };
  }
  if (room.currentTurnSeat !== seatIndex) {
    return { ok: false, error: "Belum giliranmu untuk Pass." };
  }
  if (room.mustIncludeThreeDiamond) {
    return { ok: false, error: "Tidak bisa Pass pada langkah pembuka 3♦." };
  }
  if (room.isFreeTurn || !room.lastPlay) {
    return { ok: false, error: "Kamu sedang bebas jalan dan tidak bisa Pass. Keluarkan kartu terlebih dahulu." };
  }

  const player = room.players.find((p) => p.seatIndex === seatIndex);
  if (!player) {
    return { ok: false, error: "Data kursimu tidak ditemukan di ruangan ini." };
  }

  const passedSet = new Set(room.passedSeats);
  passedSet.add(seatIndex);

  const ownerSeat = room.lastPlay.seatIndex;
  const owner = room.players.find((p) => p.seatIndex === ownerSeat);
  const ownerStillPlaying = Boolean(owner && owner.hand.length > 0);

  // Check if any OTHER active player (with cards, not owner, not passed) can still respond
  const nextResponder = room.players.some((p) => p.hand.length > 0 && p.seatIndex !== ownerSeat && !passedSet.has(p.seatIndex));

  if (!nextResponder) {
    // Global Big Two: trick ends -> Free Turn! (Even after a Bomb, table clears and Bomb thrower leads.)
    // If owner already finished their hand, pass Free Turn clockwise to the next active player.
    const freeLeadSeat = ownerStillPlaying ? ownerSeat : (findNextSeatWithCards(room.players, ownerSeat) ?? seatIndex);
    const leader = room.players.find((p) => p.seatIndex === freeLeadSeat);
    return {
      ok: true,
      room: {
        ...room,
        version: room.version + 1,
        currentTurnSeat: freeLeadSeat,
        turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, now),
        isFreeTurn: true,
        passedSeats: [],
        lastPlay: null,
        tablePile: [],
        lastActionText: `Semua pemain lain Pass! ${leader?.nickname ?? "Pemain"} bebas jalan lagi.`,
        updatedAt: now,
      },
    };
  }

  const nextSeat = findNextSeatWithCards(room.players, seatIndex, passedSet) ?? ownerSeat;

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
  if (room.status === "starting") {
    const shuffleEndsAt = room.countdownEndsAt === null ? now : room.countdownEndsAt + SHUFFLE_MS;
    if (now < shuffleEndsAt) {
      return { ok: true, room };
    }
    const dealEndsAt = shuffleEndsAt + DEAL_MS;
    return {
      ok: true,
      room: {
        ...room,
        status: "playing",
        version: room.version + 1,
        turnExpiresAt: nextTurnExpiresAt(room.turnTimerSeconds, Math.max(dealEndsAt, now)),
        updatedAt: now,
      },
    };
  }
  if (room.status !== "playing" || room.turnExpiresAt === null || room.currentTurnSeat === null) {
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

export function sanitizeRoomForPlayer(room: RoomState, playerId: string, now = Date.now(), appMode: AppMode = "prod"): SanitizedRoomState | null {
  const me = room.players.find((p) => p.id === playerId);
  if (!me) return null;

  const passedSet = new Set(room.passedSeats);
  const readySet = new Set(room.rematchReadyIds);
  const hideHandsForIntro = room.status === "starting" && room.countdownEndsAt !== null && now < room.countdownEndsAt + SHUFFLE_MS;
  const revealHands = !hideHandsForIntro && (room.status === "finished" || appMode === "dev");
  const winner = room.winnerId ? room.players.find((p) => p.id === room.winnerId) : undefined;
  const myFinishIdx = room.finishOrder.indexOf(me.id);
  const isDomino = room.gameType === "domino-gaple";

  return {
    roomCode: room.roomCode,
    gameType: room.gameType,
    isPublic: Boolean(room.isPublic),
    roomTheme: room.roomTheme ?? "classic-green",
    hostIsVip: Boolean(room.hostIsVip),
    appMode,
    status: room.status,
    version: room.version,
    turnTimerSeconds: room.turnTimerSeconds,
    roundNumber: room.roundNumber,
    myPlayerId: me.id,
    mySeatIndex: me.seatIndex,
    myHand: hideHandsForIntro || isDomino ? [] : sortCardsByRank(me.hand),
    ...(isDomino
      ? {
          myDominoHand: hideHandsForIntro ? [] : [...(me.dominoHand ?? [])],
          domino: room.domino ?? {
            chain: [],
            leftEnd: null,
            rightEnd: null,
            consecutivePasses: 0,
          },
        }
      : {}),
    myFinishRank: myFinishIdx >= 0 ? myFinishIdx + 1 : null,
    players: [...room.players]
      .sort((a, b) => a.seatIndex - b.seatIndex)
      .map((p) => {
        const rankIdx = room.finishOrder.indexOf(p.id);
        const handLen = isDomino ? (p.dominoHand?.length ?? 0) : p.hand.length;
        return {
          id: p.id,
          nickname: p.nickname,
          avatar: p.avatar ? sanitizeAvatarId(p.avatar) : defaultAvatarForSeat(p.seatIndex),
          ...(p.avatarUrl ? { avatarUrl: p.avatarUrl } : {}),
          ...(p.isVip ? { isVip: true } : {}),
          ...(p.equippedBombFx && p.equippedBombFx !== "default" ? { equippedBombFx: p.equippedBombFx } : {}),
          seatIndex: p.seatIndex,
          isHost: p.isHost,
          ...(p.isBot ? { isBot: true } : {}),
          isConnected: p.isConnected,
          cardCount: hideHandsForIntro ? 0 : handLen,
          hasPassed: passedSet.has(p.seatIndex),
          ...(rankIdx >= 0 ? { finishRank: rankIdx + 1 } : {}),
          ...(readySet.has(p.id) ? { readyForRematch: true } : {}),
          ...(revealHands && !isDomino ? { revealedHand: sortCardsByRank(p.hand) } : {}),
          ...(revealHands && isDomino ? { revealedDominoHand: [...(p.dominoHand ?? [])] } : {}),
        };
      }),
    currentTurnSeat: room.currentTurnSeat,
    turnExpiresAt: room.turnExpiresAt,
    countdownEndsAt: room.countdownEndsAt,
    serverNow: now,
    mustIncludeThreeDiamond: room.mustIncludeThreeDiamond,
    isFreeTurn: room.isFreeTurn,
    lastPlay: room.lastPlay ? toSanitizedLastPlay(room.lastPlay) : null,
    tablePile: room.tablePile.map(toSanitizedLastPlay),
    finishOrder: room.finishOrder,
    winnerId: room.winnerId,
    winnerNickname: winner?.nickname ?? null,
    winnerSeat: room.winnerSeat,
    lastRoundUsedPreviousWinner: room.lastRoundUsedPreviousWinner,
    lastActionText: room.lastActionText,
    entryStake: room.entryStake ?? 0,
    activePotTotal: getActivePotTotal(room),
    lastPotSettlement: room.lastPotSettlement ?? null,
    roundHistory: room.roundHistory ?? [],
  };
}

/**
 * Strictly sanitized read-only room snapshot for public room spectators.
 * NEVER leaks any player's private hand during gameplay (even when APP_MODE=dev).
 * Cards are only revealed after round end (`status === 'finished'`).
 */
export function sanitizeRoomForSpectator(room: RoomState, now = Date.now()): SanitizedRoomState {
  const passedSet = new Set(room.passedSeats);
  const readySet = new Set(room.rematchReadyIds);
  const hideHandsForIntro = room.status === "starting" && room.countdownEndsAt !== null && now < room.countdownEndsAt + SHUFFLE_MS;
  const revealHands = !hideHandsForIntro && room.status === "finished";
  const winner = room.winnerId ? room.players.find((p) => p.id === room.winnerId) : undefined;
  const isDomino = room.gameType === "domino-gaple";

  return {
    roomCode: room.roomCode,
    gameType: room.gameType,
    isPublic: Boolean(room.isPublic),
    isSpectator: true,
    roomTheme: room.roomTheme ?? "classic-green",
    hostIsVip: Boolean(room.hostIsVip),
    appMode: "prod",
    canToggleMode: false,
    status: room.status,
    version: room.version,
    turnTimerSeconds: room.turnTimerSeconds,
    roundNumber: room.roundNumber,
    myPlayerId: "",
    mySeatIndex: -1,
    myHand: [],
    ...(isDomino
      ? {
          myDominoHand: [],
          domino: room.domino ?? {
            chain: [],
            leftEnd: null,
            rightEnd: null,
            consecutivePasses: 0,
          },
        }
      : {}),
    myFinishRank: null,
    players: [...room.players]
      .sort((a, b) => a.seatIndex - b.seatIndex)
      .map((p) => {
        const rankIdx = room.finishOrder.indexOf(p.id);
        const handLen = isDomino ? (p.dominoHand?.length ?? 0) : p.hand.length;
        return {
          id: p.id,
          nickname: p.nickname,
          avatar: p.avatar ? sanitizeAvatarId(p.avatar) : defaultAvatarForSeat(p.seatIndex),
          ...(p.avatarUrl ? { avatarUrl: p.avatarUrl } : {}),
          ...(p.isVip ? { isVip: true } : {}),
          ...(p.equippedBombFx && p.equippedBombFx !== "default" ? { equippedBombFx: p.equippedBombFx } : {}),
          seatIndex: p.seatIndex,
          isHost: p.isHost,
          ...(p.isBot ? { isBot: true } : {}),
          isConnected: p.isConnected,
          cardCount: hideHandsForIntro ? 0 : handLen,
          hasPassed: passedSet.has(p.seatIndex),
          ...(rankIdx >= 0 ? { finishRank: rankIdx + 1 } : {}),
          ...(readySet.has(p.id) ? { readyForRematch: true } : {}),
          ...(revealHands && !isDomino ? { revealedHand: sortCardsByRank(p.hand) } : {}),
          ...(revealHands && isDomino ? { revealedDominoHand: [...(p.dominoHand ?? [])] } : {}),
        };
      }),
    currentTurnSeat: room.currentTurnSeat,
    turnExpiresAt: room.turnExpiresAt,
    countdownEndsAt: room.countdownEndsAt,
    serverNow: now,
    mustIncludeThreeDiamond: room.mustIncludeThreeDiamond,
    isFreeTurn: room.isFreeTurn,
    lastPlay: room.lastPlay ? toSanitizedLastPlay(room.lastPlay) : null,
    tablePile: room.tablePile.map(toSanitizedLastPlay),
    finishOrder: room.finishOrder,
    winnerId: room.winnerId,
    winnerNickname: winner?.nickname ?? null,
    winnerSeat: room.winnerSeat,
    lastRoundUsedPreviousWinner: room.lastRoundUsedPreviousWinner,
    lastActionText: room.lastActionText,
    entryStake: room.entryStake ?? 0,
    activePotTotal: getActivePotTotal(room),
    lastPotSettlement: room.lastPotSettlement ?? null,
    roundHistory: room.roundHistory ?? [],
  };
}
