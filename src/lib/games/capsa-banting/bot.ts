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

export function chooseBotMove(room: RoomState, seatIndex: number): BotMove {
  const player = room.players.find((p) => p.seatIndex === seatIndex);
  if (!player || player.hand.length === 0) return { type: 'pass' };

  const required = room.mustIncludeThreeDiamond ? THREE_DIAMOND : null;
  const target = room.isFreeTurn ? null : room.lastPlay?.combo ?? null;

  // Free turn or opening 3♦: prefer smallest single (or pair/tris if holding 3♦ doesn't matter; single is always safe & brisk)
  if (!target) {
    if (required) {
      return { type: 'play', cards: [required] };
    }
    const lowest = sortCardsByRank(player.hand)[0]!;
    return { type: 'play', cards: [lowest] };
  }

  const sameCountCandidates = listCandidateCombos(player.hand, target.cardCount, required).filter((c) =>
    canBeat(c, target),
  );
  const chosen = pickWeakest(sameCountCandidates);
  if (chosen) {
    return { type: 'play', cards: chosen.cards };
  }

  // If facing a single 2, bot may drop a Bomb (Four of a Kind / Straight Flush)
  if (target.type === 'single' && target.cards[0]!.rank === 15) {
    const bombs = listCandidateCombos(player.hand, 5, null).filter((c) => c.isBomb && canBeat(c, target));
    const weakestBomb = pickWeakest(bombs);
    if (weakestBomb) {
      return { type: 'play', cards: weakestBomb.cards };
    }
  }

  return { type: 'pass' };
}
