import type { DominoTile } from '@/lib/games/capsa-banting/types';

export type DominoSide = 'left' | 'right';

export function sameDominoTile(a: DominoTile, b: DominoTile): boolean {
  return (
    (a.left === b.left && a.right === b.right) ||
    (a.left === b.right && a.right === b.left)
  );
}

export function isValidDominoTile(raw: unknown): raw is DominoTile {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  const l = obj.left;
  const r = obj.right;
  return (
    typeof l === 'number' &&
    typeof r === 'number' &&
    Number.isInteger(l) &&
    Number.isInteger(r) &&
    l >= 0 &&
    l <= 6 &&
    r >= 0 &&
    r <= 6
  );
}

export function tilePipSum(tile: DominoTile): number {
  return tile.left + tile.right;
}

export function handPipSum(hand: readonly DominoTile[]): number {
  return hand.reduce((sum, t) => sum + t.left + t.right, 0);
}

export function sortDominoHand(hand: readonly DominoTile[]): DominoTile[] {
  return [...hand].sort((a, b) => {
    const diff = tilePipSum(b) - tilePipSum(a);
    if (diff !== 0) return diff;
    return Math.max(b.left, b.right) - Math.max(a.left, a.right);
  });
}

export function getLegalDominoSides(
  tile: DominoTile,
  leftEnd: number | null,
  rightEnd: number | null,
  mustPlaySixSix: boolean,
): DominoSide[] {
  if (leftEnd === null || rightEnd === null) {
    if (mustPlaySixSix && !(tile.left === 6 && tile.right === 6)) {
      return [];
    }
    return ['left'];
  }
  const sides: DominoSide[] = [];
  if (tile.left === leftEnd || tile.right === leftEnd) sides.push('left');
  if (tile.left === rightEnd || tile.right === rightEnd) sides.push('right');
  return sides;
}

export function hasAnyLegalDominoMove(
  hand: readonly DominoTile[],
  leftEnd: number | null,
  rightEnd: number | null,
  mustPlaySixSix: boolean,
): boolean {
  return hand.some((t) => getLegalDominoSides(t, leftEnd, rightEnd, mustPlaySixSix).length > 0);
}

export function recommendDominoMove(
  hand: readonly DominoTile[],
  leftEnd: number | null,
  rightEnd: number | null,
  mustPlaySixSix: boolean,
): { tile: DominoTile; side: DominoSide } | null {
  const candidates: { tile: DominoTile; side: DominoSide; score: number }[] = [];
  for (const tile of hand) {
    const sides = getLegalDominoSides(tile, leftEnd, rightEnd, mustPlaySixSix);
    for (const side of sides) {
      const isDouble = tile.left === tile.right ? 4 : 0;
      const score = tilePipSum(tile) * 2 + isDouble;
      candidates.push({ tile, side, score });
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);
  return { tile: candidates[0]!.tile, side: candidates[0]!.side };
}
