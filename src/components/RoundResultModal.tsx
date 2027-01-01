'use client';

import { Bot, Share2 } from 'lucide-react';
import { useState } from 'react';
import type { CloudGameStats } from '@/lib/account/server';
import { MAX_PLAYERS, type SanitizedRoomState } from '@/lib/games/capsa-banting/types';
import { getRankBadge } from '@/lib/social/catalog';
import { shareOrDownloadResultCard } from '@/lib/social/shareCard';
import { getGameStats } from '@/lib/storage/localStats';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayingCard } from './PlayingCard';

interface RoundResultModalProps {
  state: SanitizedRoomState;
  cloudStats?: CloudGameStats | null;
  busy: boolean;
  onRematch: () => Promise<void>;
  onReady: () => Promise<void>;
  onLeave: () => Promise<void>;
}

export function RoundResultModal({
  state,
  cloudStats,
  busy,
  onRematch,
  onReady,
  onLeave,
}: RoundResultModalProps) {
  const [sharing, setSharing] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const me = state.players.find((p) => p.id === state.myPlayerId);
  const isHost = Boolean(me?.isHost);
  const iAmReady = Boolean(me?.readyForRematch);
  const myRank = state.myFinishRank;
  const hasBots = state.players.some((p) => Boolean(p.isBot));
  const stats = cloudStats ?? getGameStats(state.gameType);
  const isDomino = state.gameType === 'domino-gaple';

  const ordered = [...state.players].sort((a, b) => {
    const ra = a.finishRank ?? MAX_PLAYERS + 1;
    const rb = b.finishRank ?? MAX_PLAYERS + 1;
    if (ra !== rb) return ra - rb;
    return a.cardCount - b.cardCount;
  });

  const headline =
    myRank === 1
      ? 'WINNER 1st'
      : myRank === 2
        ? '2nd'
        : myRank === 3
          ? '3rd'
          : myRank !== null && myRank >= 4
            ? 'Loser'
            : `${state.winnerNickname ?? 'Pemain'} — WINNER 1st`;

  const headlineColorClass =
    myRank === 1 || myRank === null
      ? 'text-[var(--accent-gold)]'
      : myRank === 2
        ? 'text-slate-100'
        : myRank === 3
          ? 'text-amber-300'
          : 'text-rose-300';

  const handleShareCard = async () => {
    setSharing(true);
    setShareNote(null);
    try {
      const outcome = await shareOrDownloadResultCard({
        gameName: isDomino ? 'Domino Gaple' : 'Big Two',
        roomCode: state.roomCode,
        roundNumber: state.roundNumber,
        headline,
        subline: state.lastActionText ?? 'Serunya main bareng geng!',
        rows: ordered.map((p, idx) => ({
          rank: p.finishRank ?? idx + 1,
          nickname: p.nickname,
          remainingCards: p.cardCount,
          isMe: p.id === state.myPlayerId,
        })),
      });
      setShareNote(
        outcome === 'shared'
          ? 'Kartu hasil ronde berhasil dibagikan!'
          : 'Kartu hasil ronde berhasil diunduh — siap unggah ke WA / IG Story!',
      );
    } catch {
      setShareNote('Gagal membuat kartu gambar hasil ronde.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-result-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    >
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 anim-modal-pop">
        <header className="text-center space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-gold)] font-semibold">
            Ronde {state.roundNumber} Selesai
          </p>
          <h2 id="round-result-title" className={`text-2xl sm:text-3xl font-extrabold ${headlineColorClass}`}>
            {headline}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            {state.lastActionText}
          </p>
          {hasBots && (
            <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-slate-500/25 text-slate-100 border border-slate-300/30">
              <Bot className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Mode Latihan (vs Bot) — Tercatat di Riwayat, tidak dihitung ke Winrate PvP</span>
            </p>
          )}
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
            Peringkat & Sisa Kartu
          </h3>
          {ordered.map((player, idx) => {
            const rankNum = player.finishRank ?? idx + 1;
            const isChampion = rankNum === 1;
            const revealed = player.revealedHand ?? [];
            const badge = getRankBadge(rankNum);
            return (
              <div
                key={player.id}
                className={`rounded-xl p-3 border space-y-2 ${
                  isChampion
                    ? 'bg-amber-500/15 border-[var(--accent-gold)]/55'
                    : 'bg-black/25 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      data-testid={`result-rank-badge-${rankNum}`}
                      className={`text-[11px] font-black px-2 py-0.5 rounded-full border shrink-0 ${badge.badgeClass}`}
                    >
                      {badge.label}
                    </span>
                    <PlayerAvatar
                      avatar={player.avatar}
                      avatarUrl={player.avatarUrl}
                      alt={player.nickname}
                      size="xs"
                    />
                    <p className="font-semibold text-sm truncate">
                      {player.nickname}
                      {player.id === state.myPlayerId ? ' (Kamu)' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {player.readyForRematch && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600/80 text-white">
                        Siap
                      </span>
                    )}
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {player.cardCount === 0 ? 'Habis' : `${player.cardCount} kartu`}
                    </span>
                  </div>
                </div>
                {revealed.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {revealed.map((card) => (
                      <PlayingCard key={`${card.rank}${card.suit}`} card={card} size="xs" />
                    ))}
                  </div>
                )}
                {isDomino && (player.revealedDominoHand?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {player.revealedDominoHand!.map((tile, tIdx) => (
                      <span
                        key={`${tile.left}-${tile.right}-${tIdx}`}
                        className="px-2 py-0.5 rounded bg-[#fffdf7] text-[#171a1f] border border-[#d6cfc0] text-[11px] font-extrabold font-mono"
                      >
                        [{tile.left}|{tile.right}]
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {shareNote && (
          <p className="text-xs text-center font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-400/35 rounded-xl px-3 py-2">
            {shareNote}
          </p>
        )}

        <div className="flex justify-center">
          <button
            type="button"
            data-testid="share-result-card-btn"
            disabled={sharing}
            onClick={() => void handleShareCard()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{sharing ? 'Menyiapkan...' : 'Bagikan Hasil'}</span>
          </button>
        </div>

        <p className="text-[11px] text-center text-[var(--text-muted)]">
          Jika 4 pemain sama di ronde berikutnya,{' '}
          <strong className="text-[var(--text-primary)]">{state.winnerNickname}</strong> (1st) jalan duluan bebas.
        </p>

        <footer className="flex flex-col-reverse sm:flex-row gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void onLeave()}
            className="sm:w-auto w-full px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition"
          >
            Udahan
          </button>
          {isHost ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRematch()}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-50 transition"
            >
              Ikut Lagi (Ronde {state.roundNumber + 1})
            </button>
          ) : (
            <button
              type="button"
              disabled={busy || iAmReady}
              onClick={() => void onReady()}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-65 transition"
            >
              {iAmReady ? 'Siap! Menunggu Host mulai...' : 'Ikut Lagi'}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
