'use client';

import { BarChart3, Bot, Coins, Share2, Trophy } from 'lucide-react';
import { useState } from 'react';
import type { CloudGameStats } from '@/lib/account/server';
import { MAX_PLAYERS, type SanitizedRoomState } from '@/lib/games/capsa-banting/types';
import type { ShopItem, TableThemeId } from '@/lib/shop/catalog';
import { MESSAGES } from '@/lib/i18n/messages';
import { getRankBadge } from '@/lib/social/catalog';
import { shareOrDownloadResultCard } from '@/lib/social/shareCard';
import { getGameStats } from '@/lib/storage/localStats';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayingCard } from './PlayingCard';
import { SessionRankChart } from './SessionRankChart';

interface RoundResultModalProps {
  state: SanitizedRoomState;
  cloudStats?: CloudGameStats | null;
  activeThemeId?: TableThemeId;
  shopItems?: ShopItem[];
  busy: boolean;
  onRematch: () => Promise<void>;
  onReady: () => Promise<void>;
  onLeave: () => Promise<void>;
}

export function RoundResultModal({
  state,
  cloudStats,
  activeThemeId = 'classic-green',
  shopItems = [],
  busy,
  onRematch,
  onReady,
  onLeave,
}: RoundResultModalProps) {
  const [tab, setTab] = useState<'round' | 'session'>('round');
  const [sharing, setSharing] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const me = state.players.find((p) => p.id === state.myPlayerId);
  const isHost = Boolean(me?.isHost);
  const iAmReady = Boolean(me?.readyForRematch);
  const myRank = state.myFinishRank;
  const hasBots = state.players.some((p) => Boolean(p.isBot));
  const stats = cloudStats ?? getGameStats(state.gameType);
  const isDomino = state.gameType === 'domino-gaple';
  const roundHistory = state.roundHistory ?? [];
  const hasHistory = roundHistory.length > 0;
  const potSettlement = state.lastPotSettlement ?? null;

  const matchedThemeItem = shopItems.find(
    (item) => item.type === 'theme' && item.themeId === activeThemeId,
  );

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
      ? 'text-(--accent-gold)'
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
          avatar: p.avatar,
        })),
        themeId: activeThemeId,
        themeAssets: matchedThemeItem?.themeAssets,
        roundHistory,
        potSettlement,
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
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 anim-modal-pop">
        <header className="text-center space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-(--accent-gold) font-semibold">
            Ronde {state.roundNumber} Selesai
          </p>
          <div className="flex items-center justify-center gap-2">
            <h2 id="round-result-title" className={`text-2xl sm:text-3xl font-extrabold ${headlineColorClass}`}>
              {headline}
            </h2>
            {hasBots && (
              <span
                role="img"
                tabIndex={0}
                data-testid="practice-bot-badge"
                title={MESSAGES.roundResult.botPracticeTooltip}
                aria-label={MESSAGES.roundResult.botPracticeTooltip}
                className="group relative inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-500/25 hover:bg-slate-500/40 text-slate-100 border border-slate-300/35 cursor-help focus:outline-none focus:ring-2 focus:ring-(--accent-gold)/60"
              >
                <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span
                  role="tooltip"
                  className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity absolute top-full left-1/2 -translate-x-1/2 mt-1.5 z-50 w-56 rounded-lg bg-[#05140e] border border-white/20 px-2.5 py-1.5 text-[10px] font-medium text-(--text-primary) shadow-2xl"
                >
                  {MESSAGES.roundResult.botPracticeTooltip}
                </span>
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-(--text-muted)">
            {state.lastActionText}
          </p>
        </header>

        <section className="grid grid-cols-3 gap-2 text-center rounded-xl bg-black/25 border border-white/10 p-3">
          <div>
            <p className="text-lg font-extrabold text-(--accent-gold)">{stats.gamesPlayed}</p>
            <p className="text-[11px] text-(--text-muted)">Total Main</p>
          </div>
          <div>
            <p className="text-lg font-extrabold text-emerald-400">{stats.gamesWon}</p>
            <p className="text-[11px] text-(--text-muted)">Menang</p>
          </div>
          <div>
            <p className="text-lg font-extrabold">{stats.winRate.toFixed(1)}%</p>
            <p className="text-[11px] text-(--text-muted)">Winrate</p>
          </div>
        </section>

        {hasHistory && (
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/35 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setTab('round')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition ${
                tab === 'round'
                  ? 'bg-(--accent-gold) text-[#0c2118]'
                  : 'text-(--text-muted) hover:text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{MESSAGES.roundResult.roundTab}</span>
            </button>
            <button
              type="button"
              data-testid="session-stats-tab"
              onClick={() => setTab('session')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition ${
                tab === 'session'
                  ? 'bg-(--accent-gold) text-[#0c2118]'
                  : 'text-(--text-muted) hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {MESSAGES.roundResult.sessionTab} (R{roundHistory[0]!.roundNumber}–R{roundHistory[roundHistory.length - 1]!.roundNumber})
              </span>
            </button>
          </div>
        )}

        {tab === 'session' && hasHistory ? (
          <section data-testid="session-stats-panel" className="space-y-3">
            {roundHistory.length >= 2 ? (
              <SessionRankChart
                key={`chart-${roundHistory.length}`}
                players={ordered}
                myPlayerId={state.myPlayerId}
                roundHistory={roundHistory}
              />
            ) : (
              <div
                data-testid="session-stats-table"
                className="overflow-x-auto rounded-xl border border-white/10 bg-black/25"
              >
                <table className="w-full text-left border-collapse min-w-[340px]">
                  <thead>
                    <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-(--text-muted)">
                      <th className="py-2 px-3">Pemain</th>
                      {roundHistory.map((h) => (
                        <th key={h.roundNumber} className="py-2 px-1.5 text-center">
                          R{h.roundNumber}
                        </th>
                      ))}
                      <th className="py-2 px-3 text-right text-(--accent-gold)">1st</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    {ordered.map((player) => {
                      const wins = roundHistory.reduce((acc, h) => {
                        const st = h.standings.find((s) => s.playerId === player.id);
                        return acc + (st?.rank === 1 ? 1 : 0);
                      }, 0);
                      return (
                        <tr key={player.id}>
                          <td className="py-2.5 px-3 font-semibold text-white whitespace-nowrap">
                            {player.nickname}
                            {player.id === state.myPlayerId ? ' (Kamu)' : ''}
                          </td>
                          {roundHistory.map((h) => {
                            const st = h.standings.find((s) => s.playerId === player.id);
                            const r = st?.rank ?? 0;
                            const label = r === 1 ? '1st' : r === 2 ? '2nd' : r === 3 ? '3rd' : r >= 4 ? 'L' : '-';
                            const cls =
                              r === 1
                                ? 'bg-amber-500/25 text-(--accent-gold)'
                                : r === 2
                                  ? 'bg-white/10 text-slate-100'
                                  : r === 3
                                    ? 'bg-amber-900/30 text-amber-200'
                                    : r >= 4
                                      ? 'bg-rose-500/20 text-rose-300'
                                      : 'text-(--text-muted)';
                            return (
                              <td key={h.roundNumber} className="py-2 px-1 text-center">
                                <span className={`inline-block min-w-[26px] px-1 py-0.5 rounded text-[10px] font-extrabold ${cls}`}>
                                  {label}
                                </span>
                              </td>
                            );
                          })}
                          <td className="py-2.5 px-3 text-right font-extrabold text-(--accent-gold)">
                            {wins}×
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-[11px] text-center text-(--text-muted)">
              Menampilkan hingga 20 ronde terakhir pada sesi meja ini. Ikut disertakan saat klik{' '}
              <strong className="text-(--text-primary)">{MESSAGES.roundResult.shareButton}</strong>.
            </p>
          </section>
        ) : (
          <section className="space-y-2.5">
            {potSettlement && (
              <div className="rounded-xl bg-amber-500/10 border border-(--accent-gold)/40 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2 font-bold text-(--accent-gold)">
                  <span className="inline-flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pool Koin Meja: {potSettlement.totalPot.toLocaleString('id-ID')}</span>
                  </span>
                  <span className="text-[10px] text-(--text-muted)">
                    Biaya sistem {potSettlement.totalSink.toLocaleString('id-ID')}
                  </span>
                </div>
                {potSettlement.layers.length > 1 && (
                  <p className="text-[11px] text-amber-100/85">
                    {potSettlement.layers.map((l) => `${l.label}: ${l.total}`).join(' • ')}
                  </p>
                )}
              </div>
            )}

            <h3 className="text-xs uppercase tracking-wider text-(--text-muted) font-semibold">
              Peringkat &amp; Sisa Kartu
            </h3>
            {ordered.map((player, idx) => {
              const rankNum = player.finishRank ?? idx + 1;
              const isChampion = rankNum === 1;
              const revealed = player.revealedHand ?? [];
              const badge = getRankBadge(rankNum);
              const potRow = potSettlement?.payouts.find((r) => r.playerId === player.id);
              return (
                <div
                  key={player.id}
                  className={`rounded-xl p-3 border space-y-2 ${
                    isChampion
                      ? 'bg-amber-500/15 border-(--accent-gold)/55'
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
                      {potRow && (
                        <span
                          className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                            potRow.netDelta >= 0
                              ? 'bg-emerald-500/20 text-emerald-200'
                              : 'bg-rose-500/20 text-rose-200'
                          }`}
                        >
                          {potRow.netDelta >= 0 ? `+${potRow.netDelta}` : potRow.netDelta}
                        </span>
                      )}
                      {player.readyForRematch && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600/80 text-white">
                          Siap
                        </span>
                      )}
                      <span className="text-[11px] text-(--text-muted)">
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
        )}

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
            <span>{sharing ? 'Menyiapkan...' : MESSAGES.roundResult.shareButton}</span>
          </button>
        </div>

        <p className="text-[11px] text-center text-(--text-muted)">
          Jika 4 pemain sama di ronde berikutnya,{' '}
          <strong className="text-(--text-primary)">{state.winnerNickname}</strong> (1st) jalan duluan bebas.
        </p>

        <footer className="flex flex-col-reverse sm:flex-row gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void onLeave()}
            className="sm:w-auto w-full px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition"
          >
            {MESSAGES.roundResult.leaveButton}
          </button>
          {isHost ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRematch()}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-50 transition"
            >
              {MESSAGES.roundResult.rematchButton} (Ronde {state.roundNumber + 1})
            </button>
          ) : (
            <button
              type="button"
              disabled={busy || iAmReady}
              onClick={() => void onReady()}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-65 transition"
            >
              {iAmReady ? MESSAGES.roundResult.waitingHost : MESSAGES.roundResult.rematchButton}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
