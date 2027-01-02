import type {
  ActivePotState,
  EntryStakeOption,
  PotSettlementSummary,
} from '@/lib/economy/pot';
import type { BombFxId, TableThemeId } from '@/lib/shop/catalog';
import type { AvatarId } from '@/lib/social/catalog';

export type { ActivePotState, EntryStakeOption, PotSettlementSummary };

export interface RoundStandingSnapshot {
  playerId: string;
  nickname: string;
  rank: number;
  remainingCards: number;
}

export interface RoomRoundHistoryEntry {
  roundNumber: number;
  completedAt: number;
  standings: RoundStandingSnapshot[];
}

export type GameType = 'capsa-banting' | 'domino-gaple';

export interface DominoTile {
  left: number; // 0..6
  right: number; // 0..6
}

export interface DominoChainTile {
  left: number; // Oriented left pip as laid on chain
  right: number; // Oriented right pip as laid on chain
  tile: DominoTile;
  playedBySeat: number;
  playedByNickname: string;
}

export interface DominoRoundState {
  chain: DominoChainTile[];
  leftEnd: number | null;
  rightEnd: number | null;
  consecutivePasses: number;
  blockedWin?: boolean;
}

export type Suit = 'D' | 'C' | 'H' | 'S';
export type Rank = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export interface Card {
  rank: Rank;
  suit: Suit;
}

export type ComboType =
  | 'single'
  | 'pair'
  | 'tris'
  | 'straight'
  | 'flush'
  | 'full-house'
  | 'four-of-a-kind'
  | 'straight-flush';

export type AppMode = 'dev' | 'test' | 'prod';
export type TurnTimerOption = 20 | 30 | null;
export type RoomStatus = 'lobby' | 'starting' | 'playing' | 'finished';
export type IntroPhase = 'countdown' | 'shuffle' | 'deal' | 'done';

export const COUNTDOWN_MS = 3000;
export const SHUFFLE_MS = 1800;
export const DEAL_MS = 2200;
export const INTRO_TOTAL_MS = COUNTDOWN_MS + SHUFFLE_MS + DEAL_MS;

export function getIntroPhase(countdownEndsAt: number | null, now: number): IntroPhase {
  if (countdownEndsAt === null) return 'done';
  if (now < countdownEndsAt) return 'countdown';
  if (now < countdownEndsAt + SHUFFLE_MS) return 'shuffle';
  if (now < countdownEndsAt + SHUFFLE_MS + DEAL_MS) return 'deal';
  return 'done';
}

export interface EvaluatedCombo {
  type: ComboType;
  label: string;
  cardCount: 1 | 2 | 3 | 5;
  fiveCardCategory: number; // 0 for 1/2/3-card hands; 1..5 for 5-card hands
  strength: number[];
  isBomb: boolean;
  cards: Card[];
}

export interface LastPlay {
  playerId: string;
  playerNickname: string;
  seatIndex: number;
  comboType: ComboType;
  comboLabel: string;
  cards: Card[];
  wasBomb: boolean;
  combo: EvaluatedCombo;
}

export interface PlayerSeatState {
  id: string;
  token: string;
  userId?: string;
  nickname: string;
  avatar?: AvatarId;
  avatarUrl?: string | null;
  isVip?: boolean;
  equippedBombFx?: BombFxId;
  seatIndex: number;
  isHost: boolean;
  isBot?: boolean;
  isConnected: boolean;
  joinedAt?: number;
  lastSeenAt?: number;
  disconnectedAt?: number;
  hand: Card[];
  dominoHand?: DominoTile[];
}

export interface RoomState {
  roomCode: string;
  gameType: GameType;
  isPublic?: boolean;
  roomTheme?: TableThemeId;
  hostIsVip?: boolean;
  status: RoomStatus;
  version: number;
  turnTimerSeconds: TurnTimerOption;
  roundNumber: number;
  players: PlayerSeatState[];
  currentTurnSeat: number | null;
  turnExpiresAt: number | null;
  countdownEndsAt: number | null;
  mustIncludeThreeDiamond: boolean;
  isFreeTurn: boolean;
  passedSeats: number[];
  lastPlay: LastPlay | null;
  tablePile: LastPlay[];
  domino?: DominoRoundState;
  finishOrder: string[];
  rematchReadyIds: string[];
  winnerId: string | null;
  winnerSeat: number | null;
  previousRoundPlayerIds: string[];
  previousWinnerId: string | null;
  lastRoundUsedPreviousWinner: boolean;
  lastActionText: string | null;
  entryStake?: EntryStakeOption;
  activePot?: ActivePotState | null;
  lastPotSettlement?: PotSettlementSummary | null;
  roundHistory?: RoomRoundHistoryEntry[];
  createdAt: number;
  updatedAt: number;
}

export interface SanitizedPlayer {
  id: string;
  nickname: string;
  avatar: AvatarId;
  avatarUrl?: string | null;
  isVip?: boolean;
  equippedBombFx?: BombFxId;
  seatIndex: number;
  isHost: boolean;
  isBot?: boolean;
  isConnected: boolean;
  cardCount: number;
  hasPassed: boolean;
  finishRank?: number;
  readyForRematch?: boolean;
  revealedHand?: Card[];
  revealedDominoHand?: DominoTile[];
}

export interface SanitizedLastPlay {
  playerId: string;
  playerNickname: string;
  seatIndex: number;
  comboType: ComboType;
  comboLabel: string;
  cards: Card[];
  wasBomb: boolean;
}

export interface SanitizedRoomState {
  roomCode: string;
  gameType: GameType;
  isPublic: boolean;
  isSpectator?: boolean;
  roomTheme: TableThemeId;
  hostIsVip: boolean;
  appMode: AppMode;
  canToggleMode?: boolean;
  status: RoomStatus;
  version: number;
  turnTimerSeconds: TurnTimerOption;
  roundNumber: number;
  myPlayerId: string;
  mySeatIndex: number;
  myHand: Card[];
  myDominoHand?: DominoTile[];
  domino?: DominoRoundState;
  myFinishRank: number | null;
  players: SanitizedPlayer[];
  currentTurnSeat: number | null;
  turnExpiresAt: number | null;
  countdownEndsAt: number | null;
  serverNow?: number;
  mustIncludeThreeDiamond: boolean;
  isFreeTurn: boolean;
  lastPlay: SanitizedLastPlay | null;
  tablePile: SanitizedLastPlay[];
  finishOrder: string[];
  winnerId: string | null;
  winnerNickname: string | null;
  winnerSeat: number | null;
  lastRoundUsedPreviousWinner: boolean;
  lastActionText: string | null;
  entryStake?: EntryStakeOption;
  activePotTotal?: number;
  lastPotSettlement?: PotSettlementSummary | null;
  roundHistory?: RoomRoundHistoryEntry[];
}

export interface PublicRoomSummary {
  roomCode: string;
  gameType: GameType;
  hostNickname: string;
  hostAvatar: AvatarId;
  hostAvatarUrl?: string | null;
  playerCount: number;
  maxPlayers: number;
  turnTimerSeconds: TurnTimerOption;
  status: RoomStatus;
  entryStake?: EntryStakeOption;
  canSpectate?: boolean;
  createdAt: number;
}

export interface RoomChatEvent {
  id: string;
  senderName: string;
  senderRole: 'viewer' | 'player';
  senderIsVip?: boolean;
  type: 'text' | 'sticker';
  text?: string;
  stickerId?: string;
  stickerLabel?: string;
  stickerEmoji?: string;
  stickerImageUrl?: string | null;
  stickerTone?: string;
  sentAt: number;
}

export const SUIT_ORDER: Record<Suit, number> = {
  D: 0, // Wajik ♦
  C: 1, // Keriting ♣
  H: 2, // Hati ♥
  S: 3, // Sekop ♠
};

export const SUIT_SYMBOL: Record<Suit, string> = {
  D: '♦',
  C: '♣',
  H: '♥',
  S: '♠',
};

export const SUIT_NAME_ID: Record<Suit, string> = {
  D: 'Wajik',
  C: 'Keriting',
  H: 'Hati',
  S: 'Sekop',
};

export const ALL_SUITS: readonly Suit[] = ['D', 'C', 'H', 'S'];
export const ALL_RANKS: readonly Rank[] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
export const THREE_DIAMOND: Card = { rank: 3, suit: 'D' };
export const MAX_PLAYERS = 4;

export function isValidSuit(value: unknown): value is Suit {
  return value === 'D' || value === 'C' || value === 'H' || value === 'S';
}

export function isValidRank(value: unknown): value is Rank {
  return typeof value === 'number' && Number.isInteger(value) && value >= 3 && value <= 15;
}

export function isValidCard(value: unknown): value is Card {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return isValidRank(candidate.rank) && isValidSuit(candidate.suit);
}

export function cardId(card: Card): string {
  return `${card.rank}${card.suit}`;
}

export function sameCard(a: Card, b: Card): boolean {
  return a.rank === b.rank && a.suit === b.suit;
}

export function formatRank(rank: Rank): string {
  switch (rank) {
    case 11:
      return 'J';
    case 12:
      return 'Q';
    case 13:
      return 'K';
    case 14:
      return 'A';
    case 15:
      return '2';
    default:
      return String(rank);
  }
}

export function suitSymbol(suit: Suit): string {
  return SUIT_SYMBOL[suit];
}

export function formatCard(card: Card): string {
  return `${formatRank(card.rank)}${SUIT_SYMBOL[card.suit]}`;
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'D' || suit === 'H';
}

export function compareCards(a: Card, b: Card): number {
  if (a.rank !== b.rank) return a.rank - b.rank;
  return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
}

export function sortCardsByRank(cards: readonly Card[]): Card[] {
  return [...cards].sort(compareCards);
}

export function sortCardsBySuit(cards: readonly Card[]): Card[] {
  return [...cards].sort((a, b) => {
    const suitDiff = SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
    if (suitDiff !== 0) return suitDiff;
    return a.rank - b.rank;
  });
}
