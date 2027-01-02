export const ENTRY_STAKE_OPTIONS = [0, 100, 500, 2000] as const;
export type EntryStakeOption = (typeof ENTRY_STAKE_OPTIONS)[number];

export interface PotContribution {
  playerId: string;
  nickname: string;
  contributed: number;
  isAllIn?: boolean;
}

export interface PotLayer {
  index: number;
  label: string;
  total: number;
  sink: number;
  net: number;
  eligiblePlayerIds: string[];
  winnerIds: string[];
}

export interface PotPayoutRow {
  playerId: string;
  nickname: string;
  contributed: number;
  payout: number;
  netDelta: number;
  isAllIn: boolean;
}

export interface PotSettlementSummary {
  entryStake: number;
  totalPot: number;
  totalSink: number;
  layers: PotLayer[];
  payouts: PotPayoutRow[];
}

export interface ActivePotState {
  roundNumber: number;
  entryStake: EntryStakeOption;
  contributions: PotContribution[];
}

export function validateEntryStake(raw: unknown): EntryStakeOption {
  const num = Number(raw);
  if (num === 100 || num === 500 || num === 2000) return num;
  return 0;
}

/**
 * Pure layered All-In side-pot settlement engine.
 * - Splits contributions ascending so an All-In player can only win up to their cap from each opponent.
 * - Uncontested side-pot layer (1 eligible player) refunds 100% with 0% coin sink.
 * - Contested layer (>= 2 eligible players) takes 5% sink (when layer >= 20), then pays 75% to best
 *   eligible rank and remaining 25% to second-best eligible rank (zero rounding leak).
 */
export function settleTablePot(
  contributions: readonly PotContribution[],
  finishOrder: readonly string[],
  options?: { sinkRate?: number; entryStake?: number },
): PotSettlementSummary {
  const sinkRate = options?.sinkRate ?? 0.05;
  const clean = contributions
    .map((c) => ({
      playerId: c.playerId,
      nickname: c.nickname,
      contributed: Math.max(0, Math.floor(c.contributed)),
      isAllIn: Boolean(c.isAllIn),
    }))
    .filter((c) => c.contributed > 0);

  const entryStake =
    options?.entryStake ??
    (clean.length > 0 ? Math.max(...clean.map((c) => c.contributed)) : 0);

  const payoutByPlayer = new Map<string, number>();
  for (const c of clean) payoutByPlayer.set(c.playerId, 0);

  const rankIndex = new Map<string, number>();
  finishOrder.forEach((id, idx) => rankIndex.set(id, idx));

  const levels = [...new Set(clean.map((c) => c.contributed))].sort((a, b) => a - b);
  const layers: PotLayer[] = [];
  let prevLevel = 0;
  let totalPot = 0;
  let totalSink = 0;

  levels.forEach((level, idx) => {
    const slice = level - prevLevel;
    prevLevel = level;
    if (slice <= 0) return;

    const eligible = clean.filter((c) => c.contributed >= level);
    const layerTotal = slice * eligible.length;
    totalPot += layerTotal;

    const orderedEligible = [...eligible].sort((a, b) => {
      const ra = rankIndex.get(a.playerId) ?? Number.MAX_SAFE_INTEGER;
      const rb = rankIndex.get(b.playerId) ?? Number.MAX_SAFE_INTEGER;
      return ra - rb;
    });

    if (orderedEligible.length === 1) {
      const sole = orderedEligible[0]!;
      payoutByPlayer.set(sole.playerId, (payoutByPlayer.get(sole.playerId) ?? 0) + layerTotal);
      layers.push({
        index: idx,
        label: idx === 0 ? 'Pot Utama' : `Pengembalian Side Pot ${idx}`,
        total: layerTotal,
        sink: 0,
        net: layerTotal,
        eligiblePlayerIds: [sole.playerId],
        winnerIds: [sole.playerId],
      });
      return;
    }

    const sink = layerTotal >= 20 ? Math.floor(layerTotal * sinkRate) : 0;
    const net = layerTotal - sink;
    totalSink += sink;

    const first = orderedEligible[0]!;
    const second = orderedEligible[1]!;
    const firstShare = Math.round(net * 0.75);
    const secondShare = net - firstShare;

    payoutByPlayer.set(first.playerId, (payoutByPlayer.get(first.playerId) ?? 0) + firstShare);
    payoutByPlayer.set(second.playerId, (payoutByPlayer.get(second.playerId) ?? 0) + secondShare);

    layers.push({
      index: idx,
      label: idx === 0 ? 'Pot Utama' : `Side Pot ${idx}`,
      total: layerTotal,
      sink,
      net,
      eligiblePlayerIds: eligible.map((c) => c.playerId),
      winnerIds: [first.playerId, second.playerId],
    });
  });

  const payouts: PotPayoutRow[] = clean.map((c) => {
    const payout = payoutByPlayer.get(c.playerId) ?? 0;
    return {
      playerId: c.playerId,
      nickname: c.nickname,
      contributed: c.contributed,
      payout,
      netDelta: payout - c.contributed,
      isAllIn: c.isAllIn,
    };
  });

  return { entryStake, totalPot, totalSink, layers, payouts };
}
