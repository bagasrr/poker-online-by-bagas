'use client';

export function InlineSpinner({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block rounded-full border-2 border-current border-t-transparent animate-spin ${className}`}
    />
  );
}

export function LoadingModalOverlay({
  open,
  title = 'Memproses...',
  subtitle = 'Mohon tunggu sebentar.',
}: {
  open: boolean;
  title?: string;
  subtitle?: string;
}) {
  if (!open) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="loading-modal-overlay"
      className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="panel-card rounded-2xl px-7 py-6 max-w-xs w-full text-center space-y-3 shadow-2xl border border-[var(--accent-gold)]/45 anim-modal-pop">
        <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[3px] border-white/10 border-t-[var(--accent-gold)] border-r-emerald-400 animate-spin"
          />
          <span
            aria-hidden="true"
            className="text-xl text-[var(--accent-gold)] font-black animate-pulse"
          >
            ♠
          </span>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-extrabold text-[var(--text-primary)]">{title}</p>
          <p className="text-xs text-[var(--text-muted)]">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

export function RewardBurstModal({
  open,
  title,
  subtitle,
  coinsAmount,
  onClose,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  coinsAmount?: number | null;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="reward-burst-modal"
      className="fixed inset-0 z-[85] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="panel-card rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl border-2 border-[var(--accent-gold)]/70 anim-modal-pop">
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-400/35 via-yellow-500/25 to-emerald-600/20 border-2 border-[var(--accent-gold)] flex items-center justify-center text-4xl shadow-lg anim-coin-burst">
          <span aria-hidden="true">{coinsAmount ? '🪙' : '🎉'}</span>
        </div>
        <div className="space-y-1.5">
          {typeof coinsAmount === 'number' && coinsAmount > 0 && (
            <p className="inline-block px-3 py-1 rounded-full text-sm font-black bg-[var(--accent-gold)] text-[#0c2118] shadow">
              +{coinsAmount.toLocaleString('id-ID')} FeltCoins
            </p>
          )}
          <h3 className="text-lg font-extrabold text-[var(--text-primary)]">{title}</h3>
          {subtitle && <p className="text-xs text-[var(--text-muted)] leading-relaxed">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl font-extrabold text-sm bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] transition shadow"
        >
          Mantap!
        </button>
      </div>
    </div>
  );
}
