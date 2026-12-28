import { randomInt } from 'node:crypto';
import { ALL_RANKS, ALL_SUITS, type Card, sortCardsByRank } from './types';

export function createShuffledDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of ALL_SUITS) {
    for (const rank of ALL_RANKS) {
      deck.push({ rank, suit });
    }
  }
  // CSPRNG Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const tmp = deck[i]!;
    deck[i] = deck[j]!;
    deck[j] = tmp;
  }
  return deck;
}

export function dealFourHands(deck: readonly Card[] = createShuffledDeck()): [Card[], Card[], Card[], Card[]] {
  if (deck.length !== 52) {
    throw new Error('Jumlah kartu dalam dek harus 52.');
  }
  const hands: [Card[], Card[], Card[], Card[]] = [[], [], [], []];
  for (let i = 0; i < 52; i += 1) {
    hands[i % 4]!.push(deck[i]!);
  }
  return [
    sortCardsByRank(hands[0]),
    sortCardsByRank(hands[1]),
    sortCardsByRank(hands[2]),
    sortCardsByRank(hands[3]),
  ];
}
