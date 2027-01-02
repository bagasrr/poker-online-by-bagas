import {
  type Card,
  type ComboType,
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

export interface ComboGroup {
  type: ComboType;
  label: string;
  cards: Card[];
}

function orderCardsInsideFiveCombo(combo: EvaluatedCombo): Card[] {
  if (combo.type === 'four-of-a-kind' || combo.type === 'full-house') {
    const counts = getRankCounts(combo.cards);
    const orderedGroups = [...counts.values()].sort((a, b) => {
      if (b.length !== a.length) return b.length - a.length;
      return a[0]!.rank - b[0]!.rank;
    });
    return orderedGroups.flatMap((g) => sortCardsByRank(g));
  }
  return sortCardsByRank(combo.cards);
}

function compareFiveComboCandidate(a: EvaluatedCombo, b: EvaluatedCombo): number {
  if (a.fiveCardCategory !== b.fiveCardCategory) {
    return b.fiveCardCategory - a.fiveCardCategory;
  }
  const primaryDiff = (b.strength[0] ?? 0) - (a.strength[0] ?? 0);
  if (primaryDiff !== 0) return primaryDiff;

  // For Four of a Kind / Full House sharing the same quad/triple, keep the weakest kicker inside
  // so strong singles (A, 2) stay free in hand.
  if (a.type === 'four-of-a-kind' || a.type === 'full-house') {
    const kickerScore = (c: EvaluatedCombo) => {
      const counts = getRankCounts(c.cards);
      const kickerGroup = [...counts.values()].sort((x, y) => x.length - y.length)[0] ?? [];
      const kicker = sortCardsByRank(kickerGroup)[0];
      return kicker ? kicker.rank * 10 + SUIT_ORDER[kicker.suit] : 0;
    };
    const kDiff = kickerScore(a) - kickerScore(b);
    if (kDiff !== 0) return kDiff;
  }

  return compareStrength(b.strength, a.strength);
}

function findBestFiveCardCombo(remaining: readonly Card[]): EvaluatedCombo | null {
  const n = remaining.length;
  if (n < 5) return null;

  // ponytail: C(13,5) = 1,287 max iterations (< 1ms per sort click), no extra index needed.
  let best: EvaluatedCombo | null = null;
  for (let a = 0; a < n - 4; a += 1) {
    for (let b = a + 1; b < n - 3; b += 1) {
      for (let c = b + 1; c < n - 2; c += 1) {
        for (let d = c + 1; d < n - 1; d += 1) {
          for (let e = d + 1; e < n; e += 1) {
            const combo = evaluateCombo([
              remaining[a]!,
              remaining[b]!,
              remaining[c]!,
              remaining[d]!,
              remaining[e]!,
            ]);
            if (!combo) continue;
            if (!best || compareFiveComboCandidate(combo, best) < 0) {
              best = combo;
            }
          }
        }
      }
    }
  }
  return best;
}

/**
 * Partitions a player's hand into disjoint visual groups ordered weakest-to-strongest (LEFT → RIGHT):
 * Singles (ascending rank), Pair, Tris, then 5-card combos (Straight < Flush < Full House < Four of a Kind < Straight Flush),
 * so the strongest combo always sits on the far RIGHT.
 */
export function partitionCardsByCombo(cards: readonly Card[]): {
  groups: ComboGroup[];
  ordered: Card[];
} {
  let remaining = sortCardsByRank(cards);
  const fiveCardGroups: ComboGroup[] = [];

  while (remaining.length >= 5) {
    const bestFive = findBestFiveCardCombo(remaining);
    if (!bestFive) break;
    const usedIds = new Set(bestFive.cards.map(cardId));
    fiveCardGroups.push({
      type: bestFive.type,
      label: bestFive.label,
      cards: orderCardsInsideFiveCombo(bestFive),
    });
    remaining = remaining.filter((c) => !usedIds.has(cardId(c)));
  }

  const byRank = getRankCounts(remaining);
  const rankEntries = [...byRank.entries()].sort((a, b) => a[0] - b[0]);

  const trisGroups: ComboGroup[] = [];
  const pairGroups: ComboGroup[] = [];
  const singles: Card[] = [];

  for (const [rank, list] of rankEntries) {
    const sortedList = sortCardsByRank(list);
    if (sortedList.length === 3) {
      trisGroups.push({
        type: 'tris',
        label: `Tris ${formatRank(rank)}`,
        cards: sortedList,
      });
    } else if (sortedList.length === 2) {
      pairGroups.push({
        type: 'pair',
        label: `Pair ${formatRank(rank)}`,
        cards: sortedList,
      });
    } else {
      singles.push(...sortedList);
    }
  }

  const singleGroups: ComboGroup[] = sortCardsByRank(singles).map((card) => ({
    type: 'single',
    label: `Single ${formatCard(card)}`,
    cards: [card],
  }));

  const groups: ComboGroup[] = [
    ...singleGroups,
    ...pairGroups,
    ...trisGroups,
    ...fiveCardGroups.reverse(),
  ];

  return {
    groups,
    ordered: groups.flatMap((g) => g.cards),
  };
}

export function sortCardsByCombo(cards: readonly Card[]): Card[] {
  return partitionCardsByCombo(cards).ordered;
}
