'use client';

import type { SanitizedRoomState } from '@/lib/games/capsa-banting/types';
import { getGameStats } from '@/lib/storage/localStats';
import { PlayingCard } from './PlayingCard';

interface RoundResultModalProps {
  state: SanitizedRoomState;
  busy: boolean;
  onRematch: () => Promise<void>;
  onLeave: () => Promise<void>;
}

export function RoundResultModal({ state, busy, onRematch, onLeave }: RoundResultModalProps) {
  const me = state.players.find((p) => p.id === state.myPlayerId);
  const isHost = Boolean(me?.isHost);
  const iWon = state.winnerId === state.myPlayerId;
  const stats = getGameStats('capsa-banting');

  const ordered = [...state.players].sort((a, b) => a.cardCount - b.cardCount);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-result-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    >
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5">
        <header className="text-center space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-gold)] font-semibold">
            Ronde {state.roundNumber} Selesai
          </p>
          <h2 id="round-result-title" className="text-2xl sm:text-3xl font-extrabold">
            {iWon ? 'Selamat, Kamu Menang!' : `${state.winnerNickname ?? 'Pemain'} Menang!`}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            {state.lastActionText}
          </p>
        </header>

        <section className="grid grid-cols-3 gap-2 text-center rounded-xl bg-black/25 border border-white/10 p-3">
          <div>
            <p className="text-lg font-extrabold text-[var(--accent-gold)]">{stats.gamesPlayed}</p>
            <p className="text-[11px] text-[var(--text-muted)]">Total Main</p>
          </div>
          <div>
            <p className="text-lg font-extrabold text-emerald-400">{stats.gamesWon}</p>
            <p className="text-[11px] text-[var(--text-muted)]">Menang</p>
          </div>
          <div>
            <p className="text-lg font-extrabold">{stats.winRate.toFixed(1)}%</p>
            <p className="text-[11px] text-[var(--text-muted)]">Winrate</p>
          </div>
        </section>

        <section className="space-y-2.5">
          <h3 className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold">
            Sisa Kartu Pemain
          </h3>
          {ordered.map((player) => {
            const isWinner = player.id === state.winnerId;
            const revealed = player.revealedHand ?? [];
            return (
              <div
                key={player.id}
                className={`rounded-xl p-3 border space-y-2 ${
                  isWinner
                    ? 'bg-amber-500/15 border-[var(--accent-gold)]/55'
                    : 'bg-black/25 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm">
                    {player.nickname}
                    {player.id === state.myPlayerId ? ' (Kamu)' : ''}
                  </p>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      isWinner
                        ? 'bg-[var(--accent-gold)] text-[#0c2118]'
                        : 'bg-white/10 text-[var(--text-muted)]'
                    }`}
                  >
                    {isWinner ? 'Juara (0 kartu)' : `${player.cardCount} kartu`}
                  </span>
                </div>
                {revealed.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {revealed.map((card) => (
                      <PlayingCard key={`${card.rank}${card.suit}`} card={card} size="xs" />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        <p className="text-[11px] text-center text-[var(--text-muted)]">
          Pada ronde berikutnya dengan 4 pemain yang sama, <strong className="text-[var(--text-primary)]">{state.winnerNickname}</strong> jalan duluan bebas.
        </p>

        <footer className="flex flex-col-reverse sm:flex-row gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void onLeave()}
            className="sm:w-auto w-full px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition"
          >
            Kembali ke Beranda
          </button>
          {isHost ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRematch()}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-50 transition"
            >
              Main Lagi (Ronde {state.roundNumber + 1})
            </button>
          ) : (
            <div className="flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-950/50 border border-white/10 text-center text-[var(--text-muted)]">
              Menunggu pembuat ruangan memulai ronde berikutnya...
            </div>
          )}
        </footer>
      </div>
    </div>
  );
}
