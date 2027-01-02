import { describe, expect, it } from 'vitest';
import { assertNotBanned } from '@/lib/account/server';
import { getDeploymentCountry, isPaymentAvailable } from '@/lib/config/authFlags';
import {
  AD_REFILL_COOLDOWN_MS,
  AD_REFILL_MAX_PER_DAY,
  AD_REFILL_REWARD_COINS,
  computeRoundReward,
  evaluateAdRefill,
} from '@/lib/economy/feltcoins';
import { settleTablePot, validateEntryStake } from '@/lib/economy/pot';
import { appendRoundHistory } from '@/lib/games/capsa-banting/engine';
import { sanitizeThemeAssets } from '@/lib/shop/catalog';

describe('Phase 7A & 7B: Rating Opsi A, env gates, ban guard, side-pot, ad refill, history & share theme', () => {
  it('supports PAYMENT_AVAILABLE with PAYMENT_ENABLE fallback and COUNTRY default ID', () => {
    expect(isPaymentAvailable({ PAYMENT_AVAILABLE: 'true', PAYMENT_ENABLE: 'false' })).toBe(true);
    expect(isPaymentAvailable({ PAYMENT_AVAILABLE: 'false', PAYMENT_ENABLE: 'true' })).toBe(false);
    expect(isPaymentAvailable({ PAYMENT_AVAILABLE: '', PAYMENT_ENABLE: 'true' })).toBe(true);
    expect(isPaymentAvailable({})).toBe(false);

    expect(getDeploymentCountry(undefined)).toBe('ID');
    expect(getDeploymentCountry('us')).toBe('US');
    expect(getDeploymentCountry('invalid')).toBe('ID');
  });

  it('uses Opsi A skill Rating deltas for ranks 1..4 and Bomb bonus', () => {
    expect(computeRoundReward(1).rankPointsDelta).toBe(25);
    expect(computeRoundReward(2).rankPointsDelta).toBe(10);
    expect(computeRoundReward(3).rankPointsDelta).toBe(-5);
    expect(computeRoundReward(4).rankPointsDelta).toBe(-15);
    expect(computeRoundReward(3, { usedBomb: true }).rankPointsDelta).toBe(0);
  });

  it('blocks banned profiles with a friendly reason message', () => {
    expect(assertNotBanned(null)).toEqual({ ok: true });
    expect(assertNotBanned({ isBanned: false, bannedReason: null })).toEqual({ ok: true });
    const res = assertNotBanned({ isBanned: true, bannedReason: 'Terindikasi kecurangan' });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.status).toBe(403);
      expect(res.error).toContain('Terindikasi kecurangan');
    }
  });

  it('validates entryStake options strictly', () => {
    expect(validateEntryStake(0)).toBe(0);
    expect(validateEntryStake(100)).toBe(100);
    expect(validateEntryStake(500)).toBe(500);
    expect(validateEntryStake(2000)).toBe(2000);
    expect(validateEntryStake(999)).toBe(0);
    expect(validateEntryStake('bad')).toBe(0);
  });

  it('settles normal 4-way pot with 5% sink and 75/25 split (zero rounding leak)', () => {
    const res = settleTablePot(
      [
        { playerId: 'p1', nickname: 'A', contributed: 500 },
        { playerId: 'p2', nickname: 'B', contributed: 500 },
        { playerId: 'p3', nickname: 'C', contributed: 500 },
        { playerId: 'p4', nickname: 'D', contributed: 500 },
      ],
      ['p2', 'p4', 'p1', 'p3'],
    );
    expect(res.totalPot).toBe(2000);
    expect(res.totalSink).toBe(100);
    const totalPayout = res.payouts.reduce((s, p) => s + p.payout, 0);
    expect(totalPayout + res.totalSink).toBe(res.totalPot);
    expect(res.payouts.find((p) => p.playerId === 'p2')?.payout).toBe(1425);
    expect(res.payouts.find((p) => p.playerId === 'p4')?.payout).toBe(475);
    expect(res.payouts.find((p) => p.playerId === 'p1')?.netDelta).toBe(-500);
  });

  it('settles layered All-In side-pots accurately when short-stack wins 1st', () => {
    const res = settleTablePot(
      [
        { playerId: 'p1', nickname: 'Short', contributed: 150, isAllIn: true },
        { playerId: 'p2', nickname: 'FullA', contributed: 500 },
        { playerId: 'p3', nickname: 'FullB', contributed: 500 },
        { playerId: 'p4', nickname: 'FullC', contributed: 500 },
      ],
      ['p1', 'p2', 'p3', 'p4'],
    );
    expect(res.totalPot).toBe(1650);
    expect(res.layers).toHaveLength(2);
    // Main pot: 150*4 = 600, sink 30, net 570 -> p1 75% (428), p2 25% (142)
    expect(res.layers[0]?.total).toBe(600);
    // Side pot 1: 350*3 = 1050, sink 52, net 998 -> p2 75% (749), p3 25% (249)
    expect(res.layers[1]?.total).toBe(1050);
    const totalPayout = res.payouts.reduce((s, p) => s + p.payout, 0);
    expect(totalPayout + res.totalSink).toBe(res.totalPot);
    expect(res.payouts.find((p) => p.playerId === 'p1')?.payout).toBe(428);
    expect(res.payouts.find((p) => p.playerId === 'p2')?.payout).toBe(142 + 749);
    expect(res.payouts.find((p) => p.playerId === 'p3')?.payout).toBe(249);
    expect(res.payouts.find((p) => p.playerId === 'p4')?.payout).toBe(0);
  });

  it('refunds uncontested excess side-pot with 0% sink', () => {
    const res = settleTablePot(
      [
        { playerId: 'p1', nickname: 'Short', contributed: 100, isAllIn: true },
        { playerId: 'p2', nickname: 'Big', contributed: 500 },
      ],
      ['p1', 'p2'],
    );
    // Main pot: 200 (sink 10, net 190 -> p1 143, p2 47)
    // Uncontested excess: 400 refunded to p2 (sink 0)
    expect(res.totalSink).toBe(10);
    expect(res.payouts.find((p) => p.playerId === 'p2')?.payout).toBe(447);
    expect(res.payouts.find((p) => p.playerId === 'p1')?.payout).toBe(143);
  });

  it('enforces rewarded ad refill daily cap (5/day WIB) and 15s cooldown', () => {
    let state: unknown = {};
    const t0 = Date.parse('2027-01-02T10:00:00+07:00');
    const first = evaluateAdRefill(state, t0);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.rewardCoins).toBe(AD_REFILL_REWARD_COINS);
    expect(first.remainingToday).toBe(AD_REFILL_MAX_PER_DAY - 1);

    // Cooldown blocked
    const tooSoon = evaluateAdRefill(first.next, t0 + 3000);
    expect(tooSoon.ok).toBe(false);

    // Claim remaining 4 times spacing past cooldown
    state = first.next;
    for (let i = 1; i < AD_REFILL_MAX_PER_DAY; i += 1) {
      const next = evaluateAdRefill(state, t0 + i * (AD_REFILL_COOLDOWN_MS + 1000));
      expect(next.ok).toBe(true);
      if (next.ok) state = next.next;
    }

    // 6th claim blocked
    const sixth = evaluateAdRefill(state, t0 + 10 * (AD_REFILL_COOLDOWN_MS + 1000));
    expect(sixth.ok).toBe(false);

    // Next WIB day resets quota
    const nextDay = evaluateAdRefill(state, Date.parse('2027-01-03T00:05:00+07:00'));
    expect(nextDay.ok).toBe(true);
  });

  it('deduplicates and caps room roundHistory to 20 entries and accepts shareCardBgImageUrl slot #8', () => {
    let history = appendRoundHistory([], {
      roundNumber: 1,
      completedAt: 1,
      standings: [{ playerId: 'a', nickname: 'A', rank: 1, remainingCards: 0 }],
    });
    for (let r = 1; r <= 22; r += 1) {
      history = appendRoundHistory(history, {
        roundNumber: r,
        completedAt: r,
        standings: [{ playerId: 'a', nickname: 'A', rank: 1, remainingCards: 0 }],
      });
    }
    expect(history).toHaveLength(20);
    expect(history[0]?.roundNumber).toBe(3);
    expect(history[19]?.roundNumber).toBe(22);

    const assets = sanitizeThemeAssets({
      shareCardBgImageUrl: 'https://cdn.example.com/themes/share-card/poster.webp',
    });
    expect(assets.shareCardBgImageUrl).toBe(
      'https://cdn.example.com/themes/share-card/poster.webp',
    );
  });
});
