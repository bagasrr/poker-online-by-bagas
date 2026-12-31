import { canBeat, evaluateCombo } from './combos';
import {
  type Card,
  type EvaluatedCombo,
  type Rank,
  type RoomState,
  THREE_DIAMOND,
  sameCard,
  sortCardsByRank,
} from './types';

export type BotMove =
  | { type: 'play'; cards: Card[] }
  | { type: 'pass' };

function groupByRank(cards: readonly Card[]): Map<Rank, Card[]> {
  const map = new Map<Rank, Card[]>();
  for (const card of cards) {
    const list = map.get(card.rank);
    if (list) list.push(card);
    else map.set(card.rank, [card]);
  }
  return map;
}

function listCandidateCombos(
  hand: readonly Card[],
  desiredCount: 1 | 2 | 3 | 5 | 'any',
  requiredCard: Card | null,
): EvaluatedCombo[] {
  const sorted = sortCardsByRank(hand);
  const candidates: EvaluatedCombo[] = [];
  const groups = groupByRank(sorted);

  const pushIfValid = (cards: readonly Card[]) => {
    if (requiredCard && !cards.some((c) => sameCard(c, requiredCard))) return;
    const combo = evaluateCombo(cards);
    if (combo) candidates.push(combo);
  };

  if (desiredCount === 1 || desiredCount === 'any') {
    for (const card of sorted) pushIfValid([card]);
  }

  if (desiredCount === 2 || desiredCount === 'any') {
    for (const cards of groups.values()) {
      if (cards.length >= 2) {
        // Check all pairs so requiredCard (3♦) is included if present
        for (let i = 0; i < cards.length; i += 1) {
          for (let j = i + 1; j < cards.length; j += 1) {
            pushIfValid([cards[i]!, cards[j]!]);
          }
        }
      }
    }
  }

  if (desiredCount === 3 || desiredCount === 'any') {
    for (const cards of groups.values()) {
      if (cards.length >= 3) {
        for (let i = 0; i < cards.length; i += 1) {
          for (let j = i + 1; j < cards.length; j += 1) {
            for (let k = j + 1; k < cards.length; k += 1) {
              pushIfValid([cards[i]!, cards[j]!, cards[k]!]);
            }
          }
        }
      }
    }
  }

  if (desiredCount === 5 || desiredCount === 'any') {
    // Only enumerate 5-card combos when matching a 5-card play or bombing a single 2
    // (ponytail: keep bot combo search tiny — simple O(C(n,5)) capped at n<=13 is at most 1,287 combos, < 1ms).
    if (sorted.length >= 5) {
      const n = sorted.length;
      for (let a = 0; a < n - 4; a += 1) {
        for (let b = a + 1; b < n - 3; b += 1) {
          for (let c = b + 1; c < n - 2; c += 1) {
            for (let d = c + 1; d < n - 1; d += 1) {
              for (let e = d + 1; e < n; e += 1) {
                const five = [sorted[a]!, sorted[b]!, sorted[c]!, sorted[d]!, sorted[e]!];
                if (requiredCard && !five.some((x) => sameCard(x, requiredCard))) continue;
                const combo = evaluateCombo(five);
                if (combo) candidates.push(combo);
              }
            }
          }
        }
      }
    }
  }

  return candidates;
}

function pickWeakest(combos: readonly EvaluatedCombo[]): EvaluatedCombo | null {
  let best: EvaluatedCombo | null = null;
  for (const combo of combos) {
    if (!best) {
      best = combo;
      continue;
    }
    if (combo.cardCount !== best.cardCount) continue;
    if (canBeat(best, combo)) {
      best = combo;
    }
  }
  return best;
}

/**
 * Pure move recommender shared by Bot AI (server) and Player Card Hints (client).
 * Always returns a 100% legal move (or pass) according to Big Two Global rules.
 */
export function recommendMove(
  hand: readonly Card[],
  target: EvaluatedCombo | null,
  mustIncludeThreeDiamond: boolean,
): BotMove {
  if (hand.length === 0) return { type: 'pass' };

  const required = mustIncludeThreeDiamond ? THREE_DIAMOND : null;
  const rankCounts = groupByRank(hand);

  // Free turn or opening 3♦: shed larger combos first (5-card -> Tris -> Pair -> Single)
  if (!target) {
    // 1. Try weakest non-bomb 5-card combo (save Bombs to counter 2s when possible)
    const fiveCard = listCandidateCombos(hand, 5, required);
    const nonBombFive = pickWeakest(fiveCard.filter((c) => !c.isBomb));
    if (nonBombFive) {
      return { type: 'play', cards: nonBombFive.cards };
    }

    // 2. Try weakest Tris (avoid wasting Tris of 2s unless no other move)
    const trisList = listCandidateCombos(hand, 3, required);
    const nonTwoTris = pickWeakest(trisList.filter((c) => c.cards[0]!.rank < 15));
    if (nonTwoTris) {
      return { type: 'play', cards: nonTwoTris.cards };
    }

    // 3. Try weakest Pair (prefer not breaking a Tris/Quad, avoid wasting Pair 2s if smaller single exists)
    const pairList = listCandidateCombos(hand, 2, required);
    const cleanPair = pickWeakest(
      pairList.filter(
        (c) => (rankCounts.get(c.cards[0]!.rank)?.length ?? 0) === 2 && c.cards[0]!.rank < 15,
      ),
    );
    if (cleanPair) {
      return { type: 'play', cards: cleanPair.cards };
    }

    // 4. Fallback to opening 3♦ or lowest lone single (then lowest card overall)
    if (required) {
      return { type: 'play', cards: [required] };
    }
    const sorted = sortCardsByRank(hand);
    const loneSingle = sorted.find((c) => (rankCounts.get(c.rank)?.length ?? 0) === 1);
    return { type: 'play', cards: [loneSingle ?? sorted[0]!] };
  }

  const sameCountCandidates = listCandidateCombos(hand, target.cardCount, required).filter((c) =>
    canBeat(c, target),
  );

  // When answering a Single, prefer not breaking a Pair/Tris/Quad if a beating lone single exists
  if (target.cardCount === 1) {
    const loneBeaters = sameCountCandidates.filter(
      (c) => (rankCounts.get(c.cards[0]!.rank)?.length ?? 0) === 1,
    );
    const pickedLone = pickWeakest(loneBeaters);
    if (pickedLone) {
      return { type: 'play', cards: pickedLone.cards };
    }
  }

  const chosen = pickWeakest(sameCountCandidates);
  if (chosen) {
    return { type: 'play', cards: chosen.cards };
  }

  // Global Big Two Bomb check: Single 2 (Four of a Kind / Straight Flush) or Pair 2 (Straight Flush)
  if ((target.type === 'single' || target.type === 'pair') && target.cards[0]!.rank === 15) {
    const bombs = listCandidateCombos(hand, 5, null).filter((c) => c.isBomb && canBeat(c, target));
    const weakestBomb = pickWeakest(bombs);
    if (weakestBomb) {
      return { type: 'play', cards: weakestBomb.cards };
    }
  }

  return { type: 'pass' };
}

export function chooseBotMove(room: RoomState, seatIndex: number): BotMove {
  const player = room.players.find((p) => p.seatIndex === seatIndex);
  if (!player || player.hand.length === 0) return { type: 'pass' };

  const target = room.isFreeTurn ? null : room.lastPlay?.combo ?? null;
  return recommendMove(player.hand, target, room.mustIncludeThreeDiamond);
}
