import { describe, expect, it } from 'vitest';
import {
  applyRoundToStatsRow,
  computeWinRate,
  sanitizeLocalMigrationPayload,
} from '../server';

describe('server-side cloud winrate & migration helpers', () => {
  it('records wins, losses, streaks, and deduplicates repeat round keys', () => {
    const r1 = applyRoundToStatsRow(
      { gamesPlayed: 0, gamesWon: 0, currentStreak: 0, bestStreak: 0, recordedRounds: [] },
      'ROOM01:1',
      true,
    );
    expect(r1.changed).toBe(true);
    expect(r1.gamesPlayed).toBe(1);
    expect(r1.gamesWon).toBe(1);
    expect(r1.currentStreak).toBe(1);
    expect(r1.bestStreak).toBe(1);

    // Duplicate round key must be ignored
    const dup = applyRoundToStatsRow(r1, 'ROOM01:1', true);
    expect(dup.changed).toBe(false);
    expect(dup.gamesPlayed).toBe(1);

    // Loss resets currentStreak but keeps bestStreak
    const r2 = applyRoundToStatsRow(r1, 'ROOM01:2', false);
    expect(r2.gamesPlayed).toBe(2);
    expect(r2.gamesWon).toBe(1);
    expect(r2.currentStreak).toBe(0);
    expect(r2.bestStreak).toBe(1);
    expect(computeWinRate(r2.gamesPlayed, r2.gamesWon)).toBe(50);
  });

  it('validates and clamps guest migration payload safely', () => {
    expect(sanitizeLocalMigrationPayload({ gamesPlayed: 0, gamesWon: 0 })).toBeNull();
    expect(sanitizeLocalMigrationPayload({ gamesPlayed: 5, gamesWon: 9 })).toBeNull();
    expect(
      sanitizeLocalMigrationPayload({
        gamesPlayed: 10,
        gamesWon: 4,
        currentStreak: 99,
        bestStreak: 99,
      }),
    ).toEqual({
      gamesPlayed: 10,
      gamesWon: 4,
      currentStreak: 4,
      bestStreak: 4,
    });
  });
});
