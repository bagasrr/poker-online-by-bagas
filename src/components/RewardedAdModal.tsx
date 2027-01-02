'use client';

import { Coins, Sparkles, Tv, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AD_REFILL_MAX_PER_DAY, AD_REFILL_REWARD_COINS, type AdRefillState, getJakartaDayKey } from '@/lib/economy/feltcoins';

interface RewardedAdModalProps {
  adRefills: AdRefillState | null;
  onClaimAdRefill: () => Promise<
    { ok: true; message: string; remainingToday: number } | { ok: false; error: string }
  >;
  onClose: () => void;
}

const AD_DURATION_SECONDS = 5;

/**
 * ponytail: 5-second simulated countdown placeholder ready to connect to Google AdSense /
 * H5 Games Ads SDK (adBreak) once the publisher account is approved.
 */
export function RewardedAdModal({
  adRefills,
  onClaimAdRefill,
  onClose,
}: RewardedAdModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(AD_DURATION_SECONDS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const todayKey = getJakartaDayKey();
  const usedToday = adRefills && adRefills.dayKey === todayKey ? adRefills.count : 0;
  const remainingQuota = Math.max(0, AD_REFILL_MAX_PER_DAY - usedToday);

  useEffect(() => {
    if (remainingQuota <= 0 || success) return;
    if (secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [remainingQuota, secondsLeft, success]);

  const progressPct = Math.min(
    100,
    Math.round(((AD_DURATION_SECONDS - secondsLeft) / AD_DURATION_SECONDS) * 100),
  );

  const handleClaim = async () => {
    setBusy(true);
    setError(null);
    const res = await onClaimAdRefill();
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSuccess(res.message);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="rewarded-ad-modal"
      aria-labelledby="rewarded-ad-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 anim-modal-pop">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-(--accent-gold)">
              Isi Koin Gratis
            </p>
            <h2 id="rewarded-ad-title" className="text-xl font-extrabold mt-0.5 flex items-center gap-2">
              <Coins className="w-5 h-5 text-(--accent-gold)" aria-hidden="true" />
              <span>+{AD_REFILL_REWARD_COINS} FeltCoins</span>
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

        <div className="rounded-xl bg-black/45 border border-white/15 p-6 text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
            {success ? (
              <Sparkles className="w-7 h-7" aria-hidden="true" />
            ) : (
              <Tv className="w-7 h-7" aria-hidden="true" />
            )}
          </div>
          {success ? (
            <div className="space-y-1">
              <p className="text-base font-extrabold text-emerald-300">Klaim Berhasil!</p>
              <p className="text-xs text-(--text-muted)">{success}</p>
            </div>
          ) : remainingQuota <= 0 ? (
            <div className="space-y-1">
              <p className="text-sm font-bold text-amber-200">Kuota Harian Habis</p>
              <p className="text-xs text-(--text-muted)">
                Kamu sudah mengklaim {AD_REFILL_MAX_PER_DAY}/{AD_REFILL_MAX_PER_DAY} hadiah iklan
                hari ini. Kembali lagi besok ya!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-bold text-white">
                {secondsLeft > 0
                  ? `Iklan sponsor sedang tayang (${secondsLeft}d)...`
                  : 'Iklan selesai! Klik tombol di bawah untuk klaim koin.'}
              </p>
              <p className="text-[11px] text-(--text-muted)">
                Slot iklan sementara sebelum integrasi Google Ads aktif — hadiah koin tetap langsung masuk!
              </p>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden mt-2">
                <div
                  className="h-full bg-(--accent-gold) transition-all duration-700"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <p className="text-[11px] text-center text-(--text-muted)">
          Sisa kuota hari ini:{' '}
          <strong className="text-(--accent-gold)">
            {success ? Math.max(0, remainingQuota - 1) : remainingQuota}/{AD_REFILL_MAX_PER_DAY}
          </strong>
        </p>

        {error && (
          <div role="alert" className="rounded-xl bg-red-950/75 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-100">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition"
          >
            {success ? 'Selesai' : 'Tutup'}
          </button>
          {!success && remainingQuota > 0 && (
            <button
              type="button"
              data-testid="claim-ad-refill-btn"
              disabled={busy || secondsLeft > 0}
              onClick={() => void handleClaim()}
              className="flex-1 py-2.5 rounded-xl text-sm font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-45 transition"
            >
              {busy
                ? 'Menambahkan Koin...'
                : secondsLeft > 0
                  ? `Tunggu ${secondsLeft} detik`
                  : `Klaim +${AD_REFILL_REWARD_COINS} FeltCoins`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
