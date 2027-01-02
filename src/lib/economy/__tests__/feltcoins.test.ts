import { describe, expect, it } from 'vitest';
import {
  advanceDailyQuests,
  claimDailyQuest,
  computeDailyClaim,
  computeRoundReward,
  getRankTier,
} from '../feltcoins';

describe('FeltCoins economy, rank tiers, daily streak & quests', () => {
  it('maps rank points to the right social casino tiers', () => {
    expect(getRankTier(0).id).toBe('pemula');
    expect(getRankTier(120).id).toBe('jagoan');
    expect(getRankTier(350).id).toBe('bandar');
    expect(getRankTier(850).id).toBe('high-roller');
    expect(getRankTier(1600).id).toBe('raja-meja');
    expect(getRankTier(1600).progressPct).toBe(100);
  });

  it('computes Opsi A skill/WR-driven round rewards including Bomb bonus and Club Pass +25% VIP multiplier', () => {
    expect(computeRoundReward(1)).toEqual({ coinsDelta: 120, rankPointsDelta: 25 });
    expect(computeRoundReward(2)).toEqual({ coinsDelta: 60, rankPointsDelta: 10 });
    expect(computeRoundReward(3)).toEqual({ coinsDelta: 30, rankPointsDelta: -5 });
    expect(computeRoundReward(1, { usedBomb: true })).toEqual({
      coinsDelta: 160,
      rankPointsDelta: 30,
    });
    expect(computeRoundReward(1, { isVip: true })).toEqual({
      coinsDelta: 150,
      rankPointsDelta: 25,
    });
    expect(computeRoundReward(4)).toEqual({ coinsDelta: 15, rankPointsDelta: -15 });
  });

  it('handles 7-day WIB daily streak claims, same-day guard, and missed-day reset', () => {
    const day1 = Date.parse('2027-01-01T10:00:00+07:00');
    const first = computeDailyClaim(0, null, day1);
    expect(first).toMatchObject({ canClaim: true, nextStreak: 1, rewardCoins: 100 });

    // Same WIB day cannot claim again
    const sameDay = computeDailyClaim(1, new Date(day1).toISOString(), day1 + 3 * 3600_000);
    expect(sameDay.canClaim).toBe(false);
    expect(sameDay.alreadyClaimedToday).toBe(true);

    // Next WIB day continues streak
    const day2 = Date.parse('2027-01-02T01:00:00+07:00');
    const second = computeDailyClaim(1, new Date(day1).toISOString(), day2);
    expect(second).toMatchObject({ canClaim: true, nextStreak: 2, rewardCoins: 150 });

    // Skipping a day resets to Day 1
    const day4 = Date.parse('2027-01-04T09:00:00+07:00');
    const reset = computeDailyClaim(5, new Date(day1).toISOString(), day4);
    expect(reset).toMatchObject({ canClaim: true, nextStreak: 1, rewardCoins: 100 });
  });

  it('advances daily quests and prevents double-claiming', () => {
    const now = Date.parse('2027-01-01T12:00:00+07:00');
    const after1 = advanceDailyQuests({}, true, now);
    expect(after1.played).toBe(1);
    expect(after1.won).toBe(1);

    const claimPlay1 = claimDailyQuest(after1, 'play_1', now);
    expect(claimPlay1.ok).toBe(true);
    if (claimPlay1.ok) {
      expect(claimPlay1.rewardCoins).toBe(80);
      const duplicate = claimDailyQuest(claimPlay1.next, 'play_1', now);
      expect(duplicate.ok).toBe(false);
    }

    // play_3 not yet completed
    const premature = claimDailyQuest(after1, 'play_3', now);
    expect(premature.ok).toBe(false);
  });
});
