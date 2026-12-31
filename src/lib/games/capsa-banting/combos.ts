import {
  type Card,
  type EvaluatedCombo,
  type Rank,
  SUIT_ORDER,
  cardId,
  formatCard,
  formatRank,
  sortCardsByRank,
  suitSymbol,
} from './types';

function compareStrength(a: readonly number[], b: readonly number[]): number {
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function getRankCounts(cards: readonly Card[]): Map<Rank, Card[]> {
  const map = new Map<Rank, Card[]>();
  for (const card of cards) {
    const existing = map.get(card.rank);
    if (existing) existing.push(card);
    else map.set(card.rank, [card]);
  }
  return map;
}

interface StraightInfo {
  highRank: Rank;
  secondaryRank: number;
  highCard: Card;
  labelRange: string;
  isRoyal: boolean;
}

function detectStraight(sorted: readonly Card[]): StraightInfo | null {
  const ranks = sorted.map((c) => c.rank);
  const key = ranks.join(',');

  // Big Two wrap straights: 2-3-4-5-6 and A-2-3-4-5 (J-Q-K-A-2 is explicitly rejected)
  if (key === '3,4,5,6,15') {
    const twoCard = sorted[4]!;
    return {
      highRank: 15,
      secondaryRank: 6,
      highCard: twoCard,
      labelRange: '2–6',
      isRoyal: false,
    };
  }

  if (key === '3,4,5,14,15') {
    const twoCard = sorted[4]!;
    return {
      highRank: 15,
      secondaryRank: 14,
      highCard: twoCard,
      labelRange: 'A–5',
      isRoyal: false,
    };
  }

  // Standard consecutive straight (3-4-5-6-7 up to 10-J-Q-K-A; must not include 2)
  if (ranks[4] === 15) return null;

  for (let i = 1; i < ranks.length; i += 1) {
    if (ranks[i]! - ranks[i - 1]! !== 1) return null;
  }

  const lowRank = ranks[0]!;
  const highCard = sorted[4]!;
  return {
    highRank: highCard.rank,
    secondaryRank: 0,
    highCard,
    labelRange: `${formatRank(lowRank)}–${formatRank(highCard.rank)}`,
    isRoyal: key === '10,11,12,13,14',
  };
}

export function evaluateCombo(rawCards: readonly Card[]): EvaluatedCombo | null {
  const count = rawCards.length;
  if (count !== 1 && count !== 2 && count !== 3 && count !== 5) return null;

  // Reject duplicate cards
  const seen = new Set<string>();
  for (const card of rawCards) {
    const id = cardId(card);
    if (seen.has(id)) return null;
    seen.add(id);
  }

  const cards = sortCardsByRank(rawCards);

  if (count === 1) {
    const c = cards[0]!;
    return {
      type: 'single',
      label: `Single ${formatCard(c)}`,
      cardCount: 1,
      fiveCardCategory: 0,
      strength: [c.rank, SUIT_ORDER[c.suit]],
      isBomb: false,
      cards,
    };
  }

  if (count === 2) {
    const a = cards[0]!;
    const b = cards[1]!;
    if (a.rank !== b.rank) return null;
    const maxSuit = Math.max(SUIT_ORDER[a.suit], SUIT_ORDER[b.suit]);
    return {
      type: 'pair',
      label: `Pair ${formatRank(a.rank)}`,
      cardCount: 2,
      fiveCardCategory: 0,
      strength: [a.rank, maxSuit],
      isBomb: false,
      cards,
    };
  }

  if (count === 3) {
    const a = cards[0]!;
    if (cards[1]!.rank !== a.rank || cards[2]!.rank !== a.rank) return null;
    return {
      type: 'tris',
      label: `Tris ${formatRank(a.rank)}`,
      cardCount: 3,
      fiveCardCategory: 0,
      strength: [a.rank],
      isBomb: false,
      cards,
    };
  }

  // 5-card poker combinations
  const firstSuit = cards[0]!.suit;
  const isFlush = cards.every((c) => c.suit === firstSuit);
  const straight = detectStraight(cards);

  if (straight && isFlush) {
    const baseLabel = straight.isRoyal ? 'Royal Flush' : `Straight Flush ${straight.labelRange}`;
    return {
      type: 'straight-flush',
      label: `Bomb • ${baseLabel} ${suitSymbol(firstSuit)}`,
      cardCount: 5,
      fiveCardCategory: 5,
      strength: [SUIT_ORDER[firstSuit], straight.highRank, straight.secondaryRank],
      isBomb: true,
      cards,
    };
  }

  const groups = [...getRankCounts(cards).entries()].sort((a, b) => b[1].length - a[1].length);

  if (groups.length === 2 && groups[0]![1].length === 4) {
    const quadRank = groups[0]![0];
    return {
      type: 'four-of-a-kind',
      label: `Bomb • Four of a Kind ${formatRank(quadRank)}`,
      cardCount: 5,
      fiveCardCategory: 4,
      strength: [quadRank],
      isBomb: true,
      cards,
    };
  }

  if (groups.length === 2 && groups[0]![1].length === 3 && groups[1]![1].length === 2) {
    const trisRank = groups[0]![0];
    return {
      type: 'full-house',
      label: `Full House ${formatRank(trisRank)}`,
      cardCount: 5,
      fiveCardCategory: 3,
      strength: [trisRank],
      isBomb: false,
      cards,
    };
  }

  if (isFlush) {
    const ranksDesc = [...cards].reverse().map((c) => c.rank);
    return {
      type: 'flush',
      label: `Flush ${suitSymbol(firstSuit)}`,
      cardCount: 5,
      fiveCardCategory: 2,
      strength: [SUIT_ORDER[firstSuit], ...ranksDesc],
      isBomb: false,
      cards,
    };
  }

  if (straight) {
    return {
      type: 'straight',
      label: `Straight ${straight.labelRange}`,
      cardCount: 5,
      fiveCardCategory: 1,
      strength: [straight.highRank, straight.secondaryRank, SUIT_ORDER[straight.highCard.suit]],
      isBomb: false,
      cards,
    };
  }

  return null;
}

export function canBeat(next: EvaluatedCombo, target: EvaluatedCombo | null): boolean {
  if (!target) return true;

  // Global Big Two Bomb rules:
  // - Four of a Kind (+1) cuts Single 2
  // - Straight Flush (incl. Royal Flush) cuts Single 2 and Pair 2
  if (target.type === 'single' && target.cards[0]!.rank === 15 && next.isBomb) {
    return true;
  }
  if (target.type === 'pair' && target.cards[0]!.rank === 15 && next.type === 'straight-flush') {
    return true;
  }

  if (next.cardCount !== target.cardCount) return false;

  if (next.cardCount === 5) {
    if (next.fiveCardCategory !== target.fiveCardCategory) {
      return next.fiveCardCategory > target.fiveCardCategory;
    }
    return compareStrength(next.strength, target.strength) > 0;
  }

  if (next.type !== target.type) return false;
  return compareStrength(next.strength, target.strength) > 0;
}
