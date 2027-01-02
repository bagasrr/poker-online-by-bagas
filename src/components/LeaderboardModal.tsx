'use client';

import { Coins, Gift, Trophy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LeaderboardEntry, UserProfile } from '@/lib/account/server';
import {
  computeDailyClaim,
  DAILY_QUEST_DEFS,
  DAILY_STREAK_REWARDS,
  getQuestProgress,
  getRankTier,
} from '@/lib/economy/feltcoins';
import { PlayerAvatar } from './PlayerAvatar';
import { InlineSpinner, LoadingModalOverlay, RewardBurstModal } from './ActionFeedbackOverlay';

interface LeaderboardModalProps {
  profile: UserProfile | null;
  onClaimDaily: () => Promise<{ ok: true; message: string } | { ok: false; error: string }>;
  onClaimQuest: (questId: string) => Promise<{ ok: true; message: string } | { ok: false; error: string }>;
  onRequireAuth: () => void;
  onClose: () => void;
}

export function LeaderboardModal({
  profile,
  onClaimDaily,
  onClaimQuest,
  onRequireAuth,
  onClose,
}: LeaderboardModalProps) {
  const [tab, setTab] = useState<'rank' | 'daily'>('rank');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rewardBurst, setRewardBurst] = useState<{
    title: string;
    subtitle: string;
    coinsAmount: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/leaderboard', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { entries?: LeaderboardEntry[] };
        if (active && Array.isArray(data.entries)) {
          setEntries(data.entries);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const myTier = getRankTier(profile?.rankPoints ?? 0);
  const dailyInfo = profile
    ? computeDailyClaim(profile.streakDays, profile.lastDailyClaimAt)
    : null;

  const handleDailyClaim = async () => {
    if (!profile) {
      onRequireAuth();
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    const res = await onClaimDaily();
    setBusy(false);
    if (!res.ok) setError(res.error);
    else {
      setNotice(res.message);
      setRewardBurst({
        title: `Bonus Harian Hari ke-${dailyInfo?.nextStreak ?? 1}!`,
        subtitle: res.message,
        coinsAmount: dailyInfo?.rewardCoins ?? 100,
      });
    }
  };

  const handleQuestClaim = async (questId: string) => {
    if (!profile) {
      onRequireAuth();
      return;
    }
    const q = DAILY_QUEST_DEFS.find((d) => d.id === questId);
    setBusy(true);
    setError(null);
    setNotice(null);
    const res = await onClaimQuest(questId);
    setBusy(false);
    if (!res.ok) setError(res.error);
    else {
      setNotice(res.message);
      setRewardBurst({
        title: 'Misi Harian Selesai!',
        subtitle: res.message,
        coinsAmount: q?.rewardCoins ?? 80,
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-xl max-h-[90dvh] overflow-y-auto panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 anim-modal-pop">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-(--accent-gold)">
              Musim FeltCrew
            </p>
            <h2 id="leaderboard-modal-title" className="text-xl font-extrabold mt-0.5">
              Papan Peringkat &amp; Bonus Harian
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-black/35 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTab('rank')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition ${
              tab === 'rank'
                ? 'bg-(--accent-gold) text-[#0c2118]'
                : 'text-(--text-muted) hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Top 20 Raja Meja</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('daily')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition ${
              tab === 'daily'
                ? 'bg-(--accent-gold) text-[#0c2118]'
                : 'text-(--text-muted) hover:text-white'
            }`}
          >
            <Gift className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bonus &amp; Misi Harian</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-red-950/75 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-100">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="rounded-xl bg-emerald-950/75 border border-emerald-400/40 px-3.5 py-2.5 text-xs text-emerald-100 font-semibold">
            {notice}
          </div>
        )}

        {tab === 'rank' ? (
          <div className="space-y-3">
            {profile && (
              <div className="rounded-xl bg-black/30 border border-(--accent-gold)/35 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${myTier.colorClass}`}>
                      {myTier.badge} {myTier.name}
                    </span>
                    <span
                      title="Rating skill dari hasil pertandingan PvP (naik saat 1st/2nd, turun saat 3rd/Loser)"
                      className="text-xs font-bold text-white"
                    >
                      {profile.rankPoints} Rating
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-(--accent-gold)">
                    <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{profile.coins.toLocaleString('id-ID')} FeltCoins</span>
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-(--accent-gold) transition-all"
                    style={{ width: `${myTier.progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-(--text-muted)">
                  {myTier.nextMinPoints
                    ? `Naikkan ${Math.max(0, myTier.nextMinPoints - profile.rankPoints)} Rating lagi dari pertandingan PvP untuk naik peringkat.`
                    : 'Kamu sudah mencapai puncak tertinggi: Raja Meja!'}
                </p>
              </div>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center gap-2 py-8 text-(--accent-gold)">
                <InlineSpinner className="w-6 h-6" />
                <p className="text-xs text-(--text-muted)">Memuat papan peringkat...</p>
              </div>
            ) : entries.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 bg-black/20 p-6 text-center space-y-1">
                <p className="text-sm font-semibold">Belum ada pemain di Papan Peringkat</p>
                <p className="text-xs text-(--text-muted)">
                  Masuk dengan Google dan selesaikan ronde pertamamu untuk merebut posisi #1!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {entries.map((item) => {
                  const tier = getRankTier(item.rankPoints);
                  const medal =
                    item.position === 1
                      ? '🥇'
                      : item.position === 2
                        ? '🥈'
                        : item.position === 3
                          ? '🥉'
                          : `#${item.position}`;
                  return (
                    <div
                      key={`${item.position}-${item.displayName}`}
                      className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 border ${
                        item.position <= 3
                          ? 'bg-amber-500/10 border-(--accent-gold)/40'
                          : 'bg-black/25 border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 text-center text-sm font-extrabold shrink-0">
                          {medal}
                        </span>
                        <PlayerAvatar
                          avatar={item.avatarPreset}
                          avatarUrl={item.avatarUrl}
                          alt={item.displayName}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold truncate flex items-center gap-1">
                            <span className="truncate">{item.displayName}</span>
                            {item.isVip && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-(--accent-gold) text-[#0c2118]">
                                VIP
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-(--text-muted) flex items-center gap-1 flex-wrap">
                            <span>{tier.badge} {tier.name} •</span>
                            <span className="text-emerald-300 font-semibold">
                              {(item.winRate ?? 0).toFixed(0)}% WR
                            </span>
                            <span>•</span>
                            <Coins className="w-3 h-3 text-(--accent-gold)" aria-hidden="true" />
                            <span>{item.coins.toLocaleString('id-ID')}</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-xs sm:text-sm font-extrabold text-(--accent-gold) shrink-0">
                        {item.rankPoints} Rating
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Daily Login Streak */}
            <section className="rounded-xl bg-black/30 border border-white/15 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold">Login Streak 7 Hari</h3>
                  <p className="text-[11px] text-(--text-muted)">
                    Koin hiburan gratis tiap hari untuk beli tema meja &amp; stiker!
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy || Boolean(dailyInfo && !dailyInfo.canClaim)}
                  onClick={() => void handleDailyClaim()}
                  className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-45 transition shrink-0"
                >
                  {!profile
                    ? 'Masuk & Klaim'
                    : dailyInfo?.canClaim
                      ? `Klaim +${dailyInfo.rewardCoins}`
                      : 'Sudah Klaim'}
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {DAILY_STREAK_REWARDS.map((reward, idx) => {
                  const dayNum = idx + 1;
                  const currentDay = profile
                    ? ((Math.max(0, profile.streakDays) - 1) % 7) + 1
                    : 0;
                  const claimed = Boolean(profile && profile.streakDays > 0 && dayNum <= currentDay && dailyInfo?.alreadyClaimedToday);
                  const isNext = Boolean(dailyInfo?.canClaim && ((dailyInfo.nextStreak - 1) % 7) + 1 === dayNum);
                  return (
                    <div
                      key={dayNum}
                      className={`rounded-lg p-1.5 border text-[10px] ${
                        isNext
                          ? 'bg-amber-500/25 border-(--accent-gold) text-amber-100 font-extrabold'
                          : claimed
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                            : 'bg-black/30 border-white/10 text-(--text-muted)'
                      }`}
                    >
                      <p>H{dayNum}</p>
                      <p className="font-bold">+{reward}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Daily Quests */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--text-muted)">
                Misi Harian (Reset 00:00 WIB)
              </h3>
              {DAILY_QUEST_DEFS.map((quest) => {
                const prog = profile
                  ? getQuestProgress(profile.dailyQuests, quest)
                  : { current: 0, completed: false, claimed: false };
                return (
                  <div
                    key={quest.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-black/25 border border-white/10 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold">{quest.title}</p>
                      <p className="text-[11px] text-(--text-muted)">
                        Progres: {prog.current}/{quest.target} • Hadiah{' '}
                        <span className="text-(--accent-gold) font-semibold">
                          +{quest.rewardCoins} FeltCoins
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy || prog.claimed || (Boolean(profile) && !prog.completed)}
                      onClick={() => void handleQuestClaim(quest.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition shrink-0 ${
                        prog.claimed
                          ? 'bg-white/10 text-(--text-muted)'
                          : prog.completed
                            ? 'bg-emerald-500 text-[#072116] hover:bg-emerald-400'
                            : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {prog.claimed ? 'Selesai ✓' : prog.completed ? 'Klaim' : `${prog.current}/${quest.target}`}
                    </button>
                  </div>
                );
              })}
            </section>
          </div>
        )}
      </div>
      <LoadingModalOverlay
        open={busy}
        title="Mengklaim Hadiah FeltCoins..."
        subtitle="Sedang menambahkan koin ke akunmu."
      />
      <RewardBurstModal
        open={Boolean(rewardBurst)}
        title={rewardBurst?.title ?? ''}
        subtitle={rewardBurst?.subtitle}
        coinsAmount={rewardBurst?.coinsAmount}
        onClose={() => setRewardBurst(null)}
      />
    </div>
  );
}
