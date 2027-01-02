export interface RankTier {
  id: 'pemula' | 'jagoan' | 'bandar' | 'high-roller' | 'raja-meja';
  name: string;
  badge: string;
  minPoints: number;
  nextMinPoints: number | null;
  colorClass: string;
}

export const RANK_TIERS: RankTier[] = [
  {
    id: 'pemula',
    name: 'Pemula',
    badge: '🃏',
    minPoints: 0,
    nextMinPoints: 100,
    colorClass: 'text-slate-200 bg-white/10 border-white/20',
  },
  {
    id: 'jagoan',
    name: 'Jagoan',
    badge: '♠️',
    minPoints: 100,
    nextMinPoints: 300,
    colorClass: 'text-emerald-200 bg-emerald-500/20 border-emerald-400/40',
  },
  {
    id: 'bandar',
    name: 'Bandar',
    badge: '💎',
    minPoints: 300,
    nextMinPoints: 700,
    colorClass: 'text-sky-200 bg-sky-500/20 border-sky-400/40',
  },
  {
    id: 'high-roller',
    name: 'High Roller',
    badge: '🔥',
    minPoints: 700,
    nextMinPoints: 1500,
    colorClass: 'text-amber-200 bg-amber-500/20 border-amber-400/45',
  },
  {
    id: 'raja-meja',
    name: 'Raja Meja',
    badge: '👑',
    minPoints: 1500,
    nextMinPoints: null,
    colorClass: 'text-[#0c2118] bg-(--accent-gold) border-amber-200',
  },
];

export const DAILY_STREAK_REWARDS = [100, 150, 200, 300, 450, 650, 1000] as const;

export interface DailyQuestDef {
  id: 'play_1' | 'play_3' | 'win_1';
  title: string;
  target: number;
  rewardCoins: number;
}

export const DAILY_QUEST_DEFS: DailyQuestDef[] = [
  { id: 'play_1', title: 'Main 1 ronde hari ini', target: 1, rewardCoins: 80 },
  { id: 'play_3', title: 'Main 3 ronde hari ini', target: 3, rewardCoins: 150 },
  { id: 'win_1', title: 'Raih Juara 1 hari ini', target: 1, rewardCoins: 200 },
];

export interface DailyQuestsState {
  dayKey: string;
  played: number;
  won: number;
  claimedIds: string[];
}

/**
 * Returns YYYY-MM-DD in Asia/Jakarta (WIB, UTC+7) so daily resets align with Indonesia midnight.
 */
export function getJakartaDayKey(now = Date.now()): string {
  const shifted = new Date(now + 7 * 60 * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRankTier(rankPoints: number): RankTier & { progressPct: number } {
  const pts = Math.max(0, Math.floor(rankPoints));
  let current = RANK_TIERS[0]!;
  for (const tier of RANK_TIERS) {
    if (pts >= tier.minPoints) current = tier;
  }
  if (current.nextMinPoints === null) {
    return { ...current, progressPct: 100 };
  }
  const span = Math.max(1, current.nextMinPoints - current.minPoints);
  const progressPct = Math.min(100, Math.round(((pts - current.minPoints) / span) * 100));
  return { ...current, progressPct };
}

export function computeRoundReward(
  finishRank: number,
  options?: { usedBomb?: boolean; isVip?: boolean },
): { coinsDelta: number; rankPointsDelta: number } {
  let coins = 15;
  let rp = -15;
  if (finishRank === 1) {
    coins = 120;
    rp = 25;
  } else if (finishRank === 2) {
    coins = 60;
    rp = 10;
  } else if (finishRank === 3) {
    coins = 30;
    rp = -5;
  }
  if (options?.usedBomb) {
    coins += 40;
    rp += 5;
  }
  if (options?.isVip) {
    coins = Math.round(coins * 1.25);
  }
  return { coinsDelta: coins, rankPointsDelta: rp };
}

export const AD_REFILL_REWARD_COINS = 100;
export const AD_REFILL_MAX_PER_DAY = 5;
export const AD_REFILL_COOLDOWN_MS = 15_000;

export interface AdRefillState {
  dayKey: string;
  count: number;
  lastClaimAt: string | null;
}

export function normalizeAdRefills(raw: unknown, todayKey: string): AdRefillState {
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (obj.dayKey === todayKey) {
      return {
        dayKey: todayKey,
        count: Math.max(0, Math.floor(Number(obj.count ?? 0))),
        lastClaimAt: typeof obj.lastClaimAt === 'string' ? obj.lastClaimAt : null,
      };
    }
  }
  return { dayKey: todayKey, count: 0, lastClaimAt: null };
}

export function evaluateAdRefill(
  raw: unknown,
  now = Date.now(),
):
  | { ok: true; next: AdRefillState; rewardCoins: number; remainingToday: number }
  | { ok: false; error: string; remainingToday: number } {
  const todayKey = getJakartaDayKey(now);
  const cur = normalizeAdRefills(raw, todayKey);
  if (cur.count >= AD_REFILL_MAX_PER_DAY) {
    return {
      ok: false,
      error: `Batas klaim iklan gratis hari ini sudah habis (${AD_REFILL_MAX_PER_DAY}/${AD_REFILL_MAX_PER_DAY}). Coba lagi besok ya!`,
      remainingToday: 0,
    };
  }
  if (cur.lastClaimAt) {
    const elapsed = now - Date.parse(cur.lastClaimAt);
    if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < AD_REFILL_COOLDOWN_MS) {
      const waitSec = Math.ceil((AD_REFILL_COOLDOWN_MS - elapsed) / 1000);
      return {
        ok: false,
        error: `Tunggu ${waitSec} detik sebelum menonton iklan berikutnya.`,
        remainingToday: AD_REFILL_MAX_PER_DAY - cur.count,
      };
    }
  }
  const next: AdRefillState = {
    dayKey: todayKey,
    count: cur.count + 1,
    lastClaimAt: new Date(now).toISOString(),
  };
  return {
    ok: true,
    next,
    rewardCoins: AD_REFILL_REWARD_COINS,
    remainingToday: AD_REFILL_MAX_PER_DAY - next.count,
  };
}

export function computeDailyClaim(
  streakDays: number,
  lastClaimIso: string | null,
  now = Date.now(),
): {
  canClaim: boolean;
  alreadyClaimedToday: boolean;
  nextStreak: number;
  rewardCoins: number;
} {
  const todayKey = getJakartaDayKey(now);
  const yesterdayKey = getJakartaDayKey(now - 24 * 60 * 60 * 1000);
  const lastKey = lastClaimIso ? getJakartaDayKey(Date.parse(lastClaimIso)) : null;

  if (lastKey === todayKey) {
    const idx = Math.max(0, ((Math.max(1, streakDays) - 1) % DAILY_STREAK_REWARDS.length));
    return {
      canClaim: false,
      alreadyClaimedToday: true,
      nextStreak: Math.max(1, streakDays),
      rewardCoins: DAILY_STREAK_REWARDS[idx]!,
    };
  }

  const continued = lastKey === yesterdayKey ? Math.max(0, streakDays) + 1 : 1;
  const idx = (continued - 1) % DAILY_STREAK_REWARDS.length;
  return {
    canClaim: true,
    alreadyClaimedToday: false,
    nextStreak: continued,
    rewardCoins: DAILY_STREAK_REWARDS[idx]!,
  };
}

export function normalizeDailyQuests(raw: unknown, todayKey: string): DailyQuestsState {
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (obj.dayKey === todayKey) {
      return {
        dayKey: todayKey,
        played: Math.max(0, Math.floor(Number(obj.played ?? 0))),
        won: Math.max(0, Math.floor(Number(obj.won ?? 0))),
        claimedIds: Array.isArray(obj.claimedIds)
          ? obj.claimedIds.filter((x): x is string => typeof x === 'string')
          : [],
      };
    }
  }
  return { dayKey: todayKey, played: 0, won: 0, claimedIds: [] };
}

export function advanceDailyQuests(
  raw: unknown,
  didWin: boolean,
  now = Date.now(),
): DailyQuestsState {
  const todayKey = getJakartaDayKey(now);
  const cur = normalizeDailyQuests(raw, todayKey);
  return {
    ...cur,
    played: cur.played + 1,
    won: cur.won + (didWin ? 1 : 0),
  };
}

export function getQuestProgress(state: DailyQuestsState, quest: DailyQuestDef): {
  current: number;
  completed: boolean;
  claimed: boolean;
} {
  const current = quest.id === 'win_1' ? state.won : state.played;
  return {
    current: Math.min(quest.target, current),
    completed: current >= quest.target,
    claimed: state.claimedIds.includes(quest.id),
  };
}

export function claimDailyQuest(
  raw: unknown,
  questId: string,
  now = Date.now(),
):
  | { ok: true; next: DailyQuestsState; rewardCoins: number; quest: DailyQuestDef }
  | { ok: false; error: string } {
  const quest = DAILY_QUEST_DEFS.find((q) => q.id === questId);
  if (!quest) {
    return { ok: false, error: 'Misi harian tidak ditemukan.' };
  }
  const todayKey = getJakartaDayKey(now);
  const cur = normalizeDailyQuests(raw, todayKey);
  const prog = getQuestProgress(cur, quest);
  if (prog.claimed) {
    return { ok: false, error: 'Hadiah misi ini sudah kamu klaim hari ini.' };
  }
  if (!prog.completed) {
    return { ok: false, error: 'Selesaikan target misi ini dulu sebelum klaim hadiah.' };
  }
  return {
    ok: true,
    quest,
    rewardCoins: quest.rewardCoins,
    next: {
      ...cur,
      claimedIds: [...cur.claimedIds, quest.id],
    },
  };
}
