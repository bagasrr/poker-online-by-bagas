'use client';

import { useMemo, useState } from 'react';
import { canBeat, evaluateCombo } from '@/lib/games/capsa-banting/combos';
import {
  type Card,
  type IntroPhase,
  MAX_PLAYERS,
  type SanitizedPlayer,
  type SanitizedRoomState,
  THREE_DIAMOND,
  type TurnTimerOption,
  cardId,
  sameCard,
  sortCardsByRank,
  sortCardsBySuit,
} from '@/lib/games/capsa-banting/types';
import { PlayingCard } from './PlayingCard';
import { RoundResultModal } from './RoundResultModal';

interface GameTableProps {
  state: SanitizedRoomState;
  remainingSeconds: number | null;
  introPhase: IntroPhase;
  countdownSeconds: number | null;
  busy: boolean;
  onUpdateTimer: (seconds: TurnTimerOption) => Promise<void>;
  onKick: (playerId: string) => Promise<void>;
  onFillBots: () => Promise<void>;
  onStart: () => Promise<void>;
  onPlay: (cards: Card[]) => Promise<boolean>;
  onPass: () => Promise<boolean>;
  onLeave: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const TIMER_OPTIONS: { value: TurnTimerOption; label: string; shortLabel: string }[] = [
  { value: 20, label: '20d', shortLabel: '20d' },
  { value: 30, label: '30d', shortLabel: '30d' },
  { value: null, label: 'Tanpa Batas', shortLabel: 'Bebas' },
];

function OpponentCardBacks({
  count,
  position,
}: {
  count: number;
  position: 'left' | 'top' | 'right';
}) {
  if (count <= 0) {
    return <span className="text-[10px] text-white/40">—</span>;
  }
  const isTop = position === 'top';
  return (
    <div
      data-testid={`card-backs-${position}`}
      aria-label={`Sisa ${count} kartu`}
      className="flex items-center pt-0.5"
    >
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`shrink-0 rounded-[3px] card-back ${
            isTop
              ? 'w-[15px] h-[22px] sm:w-[20px] sm:h-[30px]'
              : 'w-[13px] h-[20px] sm:w-[17px] sm:h-[26px]'
          } ${
            i > 0
              ? isTop
                ? '-ml-[9px] sm:-ml-[11px]'
                : '-ml-[9px] sm:-ml-[11px]'
              : ''
          }`}
        />
      ))}
    </div>
  );
}

function OpponentSeat({
  player,
  seatNumber,
  isLobby,
  isHostViewer,
  isActive,
  remainingSeconds,
  position,
  busy,
  hideCount,
  onKick,
}: {
  player: SanitizedPlayer | undefined;
  seatNumber: number;
  isLobby: boolean;
  isHostViewer: boolean;
  isActive: boolean;
  remainingSeconds: number | null;
  position: 'left' | 'top' | 'right';
  busy: boolean;
  hideCount: boolean;
  onKick: (playerId: string) => Promise<void>;
}) {
  if (!player) {
    return (
      <div
        data-testid={`seat-empty-${position}`}
        className="rounded-xl px-2.5 py-2 border border-dashed border-white/25 bg-black/20 text-center max-w-[116px] sm:max-w-[152px]"
      >
        <p className="text-[11px] sm:text-xs font-semibold text-white/55">Kursi {seatNumber}</p>
        <p className="text-[10px] text-white/35">Kosong</p>
      </div>
    );
  }

  return (
    <div
      data-testid={`opponent-${position}`}
      className={`rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 border transition max-w-[112px] sm:max-w-[164px] shrink-0 ${
        isActive
          ? 'bg-amber-500/20 border-[var(--accent-gold)] shadow-[0_0_16px_rgba(212,175,55,0.45)]'
          : 'bg-black/35 border-white/15'
      }`}
    >
      <div className="flex items-center gap-1 min-w-0">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: player.isConnected ? '#2ea96b' : '#dc4c4c' }}
        />
        <p className="text-[11px] sm:text-sm font-bold truncate">{player.nickname}</p>
        {isActive && remainingSeconds !== null && !isLobby && (
          <span className="ml-auto text-[10px] sm:text-xs font-bold text-[var(--accent-gold)] shrink-0">
            {remainingSeconds}d
          </span>
        )}
      </div>

      <div className="flex flex-col items-start gap-0.5 mt-0.5 text-[10px] sm:text-xs text-[var(--text-muted)]">
        {isLobby ? (
          <span className="text-emerald-300 font-semibold">
            {player.isHost ? 'Host' : player.isBot ? 'Bot siap' : 'Siap'}
          </span>
        ) : hideCount ? (
          <span className="text-[10px] text-white/40">—</span>
        ) : (
          <OpponentCardBacks count={player.cardCount} position={position} />
        )}

        <div className="flex items-center gap-2 w-full">
          {!isLobby && player.hasPassed ? (
            <span className="text-[10px] text-amber-300 font-semibold">Pass</span>
          ) : !player.isConnected ? (
            <span className="text-[10px] text-red-300 font-semibold">Putus</span>
          ) : null}
          {isLobby && isHostViewer && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onKick(player.id)}
              className="text-[10px] font-semibold text-red-200 hover:text-red-100 underline disabled:opacity-50"
            >
              Keluarkan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function GameTable({
  state,
  remainingSeconds,
  introPhase,
  countdownSeconds,
  busy,
  onUpdateTimer,
  onKick,
  onFillBots,
  onStart,
  onPlay,
  onPass,
  onLeave,
  onNotify,
}: GameTableProps) {
  const [sortMode, setSortMode] = useState<'rank' | 'suit'>('rank');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const me = state.players.find((p) => p.id === state.myPlayerId);
  const isHost = Boolean(me?.isHost);
  const isLobby = state.status === 'lobby';
  const isIntro = state.status === 'starting' || introPhase !== 'done';
  const playerCount = state.players.length;
  const canStart = isHost && playerCount === MAX_PLAYERS && !busy;

  const myHand = useMemo(
    () => (sortMode === 'rank' ? sortCardsByRank(state.myHand) : sortCardsBySuit(state.myHand)),
    [sortMode, state.myHand],
  );

  // Drop selected IDs that are no longer in hand after a play
  const validSelectedIds = useMemo(() => {
    const owned = new Set(state.myHand.map(cardId));
    return selectedIds.filter((id) => owned.has(id));
  }, [selectedIds, state.myHand]);

  const selectedCards = useMemo(() => {
    const chosen = new Set(validSelectedIds);
    return myHand.filter((c) => chosen.has(cardId(c)));
  }, [myHand, validSelectedIds]);

  const isMyTurn =
    state.status === 'playing' && !isIntro && state.currentTurnSeat === state.mySeatIndex;
  const targetCombo = useMemo(
    () => (!state.isFreeTurn && state.lastPlay ? evaluateCombo(state.lastPlay.cards) : null),
    [state.isFreeTurn, state.lastPlay],
  );

  const preview = useMemo(() => {
    if (selectedCards.length === 0) return null;
    const combo = evaluateCombo(selectedCards);
    if (!combo) {
      return { ok: false, label: 'Kombinasi tidak valid', isBomb: false };
    }
    if (state.mustIncludeThreeDiamond && !combo.cards.some((c) => sameCard(c, THREE_DIAMOND))) {
      return { ok: false, label: `${combo.label} • wajib 3♦`, isBomb: false };
    }
    if (targetCombo && !canBeat(combo, targetCombo)) {
      return { ok: false, label: `${combo.label} • belum mengalahkan meja`, isBomb: false };
    }
    return { ok: true, label: combo.label, isBomb: combo.isBomb };
  }, [selectedCards, state.mustIncludeThreeDiamond, targetCombo]);

  const canPass = isMyTurn && !state.isFreeTurn && !state.mustIncludeThreeDiamond && !busy;
  const canPlay = isMyTurn && Boolean(preview?.ok) && !busy;

  const toggleCard = (card: Card) => {
    if (isIntro) return;
    const id = cardId(card);
    setSelectedIds((prev) => {
      const owned = new Set(state.myHand.map(cardId));
      const clean = prev.filter((x) => owned.has(x));
      if (clean.includes(id)) return clean.filter((x) => x !== id);
      if (clean.length >= 5) return clean;
      return [...clean, id];
    });
  };

  const handlePlay = async () => {
    if (!canPlay) return;
    const ok = await onPlay(selectedCards);
    if (ok) setSelectedIds([]);
  };

  const handlePass = async () => {
    if (!canPass) return;
    const ok = await onPass();
    if (ok) setSelectedIds([]);
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} berhasil disalin.`);
    } catch {
      onNotify('Tidak bisa menyalin otomatis. Salin manual dari layar.');
    }
  };

  const inviteUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/?room=${state.roomCode}` : '';

  const seatIndexFor = (offset: number) => (state.mySeatIndex + offset) % MAX_PLAYERS;
  const seatPlayer = (offset: number) =>
    state.players.find((p) => p.seatIndex === seatIndexFor(offset));

  const leftPlayer = seatPlayer(1);
  const topPlayer = seatPlayer(2);
  const rightPlayer = seatPlayer(3);

  const hideOpponentCounts = state.status === 'starting' || introPhase === 'countdown' || introPhase === 'shuffle';

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex flex-col justify-between px-2 py-2 sm:px-4 sm:py-3">
      {/* Compact Top Bar */}
      <header className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            data-testid="room-code"
            className="px-2 py-0.5 rounded-md bg-black/35 border border-[var(--accent-gold)]/35 text-[11px] sm:text-xs font-extrabold tracking-wider text-[var(--accent-gold)]"
          >
            {state.roomCode}
          </span>
          <span className="text-[11px] sm:text-xs text-[var(--text-muted)] truncate">
            {isLobby ? `${playerCount}/${MAX_PLAYERS} pemain` : `Ronde ${state.roundNumber}`}
          </span>
        </div>

        <OpponentSeat
          player={topPlayer}
          seatNumber={seatIndexFor(2) + 1}
          isLobby={isLobby}
          isHostViewer={isHost}
          isActive={!isLobby && !isIntro && state.currentTurnSeat === topPlayer?.seatIndex}
          remainingSeconds={remainingSeconds}
          position="top"
          busy={busy}
          hideCount={hideOpponentCounts}
          onKick={onKick}
        />

        <button
          type="button"
          onClick={() => void onLeave()}
          className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold bg-black/30 hover:bg-black/45 border border-white/15 transition shrink-0"
        >
          Keluar
        </button>
      </header>

      {/* Felt Table Center Area */}
      <main className="flex-1 min-h-0 flex items-center justify-between gap-1.5 sm:gap-3 my-1.5">
        <OpponentSeat
          player={leftPlayer}
          seatNumber={seatIndexFor(1) + 1}
          isLobby={isLobby}
          isHostViewer={isHost}
          isActive={!isLobby && !isIntro && state.currentTurnSeat === leftPlayer?.seatIndex}
          remainingSeconds={remainingSeconds}
          position="left"
          busy={busy}
          hideCount={hideOpponentCounts}
          onKick={onKick}
        />

        <section
          aria-label="Area tengah meja"
          className="flex-1 min-w-0 h-full max-h-[270px] sm:max-h-[320px] casino-table-surface rounded-[28px] sm:rounded-[48px] flex flex-col items-center justify-center gap-1 px-2.5 py-2 text-center relative overflow-hidden"
        >
          {/* 1) WAITING / LOBBY LANGSUNG DI MEJA HIJAU */}
          {isLobby && (
            <div className="flex flex-col items-center justify-center gap-2 sm:gap-3 max-w-sm w-full px-1">
              <div className="space-y-0.5 [@media(max-height:460px)]:hidden">
                <p className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[var(--accent-gold)] font-semibold">
                  Meja Capsa Banting
                </p>
                <p className="text-lg sm:text-2xl font-extrabold tracking-[0.22em]">
                  {state.roomCode}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void copyText(state.roomCode, 'Kode ruangan')}
                  className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/40 hover:bg-[var(--accent-gold)]/25 transition"
                >
                  Salin Kode
                </button>
                <button
                  type="button"
                  onClick={() => void copyText(inviteUrl, 'Link undangan')}
                  className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold bg-white/10 text-[var(--text-primary)] border border-white/20 hover:bg-white/15 transition"
                >
                  Salin Link
                </button>
              </div>

              <div className="flex items-center gap-1 [@media(max-height:460px)]:hidden">
                {TIMER_OPTIONS.map((opt) => {
                  const active = state.turnTimerSeconds === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      disabled={!isHost || busy}
                      onClick={() => void onUpdateTimer(opt.value)}
                      className={`px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-semibold border transition ${
                        active
                          ? 'bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]'
                          : 'bg-black/25 text-[var(--text-muted)] border-white/15 hover:bg-white/10 disabled:opacity-65'
                      }`}
                    >
                      <span className="sm:hidden">{opt.shortLabel}</span>
                      <span className="hidden sm:inline">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {isHost ? (
                <div className="flex flex-col items-center gap-1.5 w-full max-w-[230px]">
                  {playerCount < MAX_PLAYERS && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onFillBots()}
                      className="w-full px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-emerald-600/80 hover:bg-emerald-500 text-white border border-emerald-300/35 disabled:opacity-45 transition"
                    >
                      + Isi Bot ({MAX_PLAYERS - playerCount} kursi)
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!canStart}
                    onClick={() => void onStart()}
                    className="w-full px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-45 disabled:cursor-not-allowed transition shadow-lg"
                  >
                    {playerCount < MAX_PLAYERS
                      ? `Menunggu Pemain (${playerCount}/${MAX_PLAYERS})`
                      : 'Mulai Permainan'}
                  </button>
                </div>
              ) : (
                <p className="text-[11px] sm:text-xs font-semibold text-[var(--text-muted)] px-3 py-1.5 rounded-lg bg-black/25 border border-white/10">
                  {playerCount < MAX_PLAYERS
                    ? `Menunggu ${MAX_PLAYERS - playerCount} teman lagi...`
                    : 'Menunggu Host memulai...'}
                </p>
              )}
            </div>
          )}

          {/* 2) COUNTDOWN 3 -> 2 -> 1 */}
          {!isLobby && introPhase === 'countdown' && (
            <div data-testid="countdown-overlay" className="flex flex-col items-center justify-center gap-1">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-black/40 border-2 border-[var(--accent-gold)] flex items-center justify-center shadow-[0_0_28px_rgba(212,175,55,0.45)]">
                <span
                  key={countdownSeconds ?? 0}
                  className="text-4xl sm:text-5xl font-extrabold text-[var(--accent-gold)] anim-countdown-pop"
                >
                  {countdownSeconds ?? 1}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] mt-1">
                Permainan dimulai dalam...
              </p>
            </div>
          )}

          {/* 3) ANIMASI KOCOK KARTU (SHUFFLE) */}
          {!isLobby && introPhase === 'shuffle' && (
            <div data-testid="shuffle-overlay" className="flex flex-col items-center justify-center gap-3">
              <div className="relative w-24 h-20 sm:w-28 sm:h-24 flex items-center justify-center">
                <div className="absolute w-12 h-[68px] sm:w-14 sm:h-[82px] rounded-lg card-back anim-shuffle-left" />
                <div className="absolute w-12 h-[68px] sm:w-14 sm:h-[82px] rounded-lg card-back anim-shuffle-mid" />
                <div className="absolute w-12 h-[68px] sm:w-14 sm:h-[82px] rounded-lg card-back anim-shuffle-right" />
              </div>
              <p className="text-xs sm:text-sm font-bold text-[var(--accent-gold)] tracking-wide">
                Mengocok kartu...
              </p>
            </div>
          )}

          {/* 4) ANIMASI BAGI KARTU (DEAL) */}
          {!isLobby && introPhase === 'deal' && (
            <div data-testid="deal-overlay" className="flex flex-col items-center justify-center gap-2">
              <div className="relative w-14 h-[76px] sm:w-16 sm:h-[90px] flex items-center justify-center">
                <div className="absolute w-11 h-[62px] sm:w-12 sm:h-[70px] rounded-md card-back" />
                <div className="absolute w-11 h-[62px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-top" />
                <div
                  className="absolute w-11 h-[62px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-left"
                  style={{ animationDelay: '100ms' }}
                />
                <div
                  className="absolute w-11 h-[62px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-right"
                  style={{ animationDelay: '200ms' }}
                />
              </div>
              <p className="text-xs sm:text-sm font-bold text-[var(--accent-gold)]">
                Membagikan 13 kartu...
              </p>
            </div>
          )}

          {/* 5) ACTIVE PLAY CENTER */}
          {!isLobby && introPhase === 'done' && (
            <>
              {state.lastPlay ? (
                (() => {
                  const offset = (state.lastPlay.seatIndex - state.mySeatIndex + MAX_PLAYERS) % MAX_PLAYERS;
                  const dirAnim =
                    offset === 0
                      ? 'anim-play-from-bottom'
                      : offset === 1
                        ? 'anim-play-from-left'
                        : offset === 2
                          ? 'anim-play-from-top'
                          : 'anim-play-from-right';
                  const playKey = `${state.roundNumber}-${state.lastPlay.seatIndex}-${state.lastPlay.cards.map(cardId).join(',')}`;
                  return (
                    <div
                      key={playKey}
                      data-testid="table-last-play"
                      className={`flex flex-col items-center gap-1.5 sm:gap-2 ${dirAnim}`}
                    >
                      {state.lastPlay.wasBomb && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-extrabold uppercase tracking-wider bg-red-600 text-white shadow anim-bomb-impact">
                          BOMB!
                        </span>
                      )}
                      <div
                        className={`flex items-center justify-center ${
                          state.lastPlay.wasBomb ? 'anim-bomb-impact' : ''
                        }`}
                      >
                        {state.lastPlay.cards.map((card, i) => (
                          <PlayingCard
                            key={cardId(card)}
                            card={card}
                            size="table"
                            className={i > 0 ? '-ml-4 sm:-ml-5' : ''}
                          />
                        ))}
                      </div>
                      <p className="text-[11px] sm:text-xs font-bold text-[var(--accent-gold)]">
                        {state.lastPlay.comboLabel}
                      </p>
                      <p className="text-[10px] sm:text-xs text-[var(--text-muted)]">
                        oleh {state.lastPlay.playerNickname}
                      </p>
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-1 px-2">
                  <p className="text-xs sm:text-sm font-bold text-[var(--accent-gold)]">
                    {state.mustIncludeThreeDiamond ? 'Pembuka Wajib 3♦' : 'Bebas Jalan'}
                  </p>
                  <p className="text-[10px] sm:text-xs text-[var(--text-muted)] max-w-[200px]">
                    {isMyTurn
                      ? state.mustIncludeThreeDiamond
                        ? 'Pilih kombinasi kartu yang mengandung 3♦.'
                        : 'Keluarkan kombinasi kartu apa saja.'
                      : 'Menunggu pemain jalan duluan.'}
                  </p>
                </div>
              )}

              {state.lastActionText && (
                <p className="mt-1 sm:mt-2 px-2.5 py-0.5 rounded-full bg-black/35 text-[10px] sm:text-[11px] text-[var(--text-muted)] max-w-[92%] truncate [@media(max-height:460px)]:hidden">
                  {state.lastActionText}
                </p>
              )}
            </>
          )}
        </section>

        <OpponentSeat
          player={rightPlayer}
          seatNumber={seatIndexFor(3) + 1}
          isLobby={isLobby}
          isHostViewer={isHost}
          isActive={!isLobby && !isIntro && state.currentTurnSeat === rightPlayer?.seatIndex}
          remainingSeconds={remainingSeconds}
          position="right"
          busy={busy}
          hideCount={hideOpponentCounts}
          onKick={onKick}
        />
      </main>

      {/* Bottom Player Area */}
      <footer className="shrink-0 flex flex-col gap-1.5 sm:gap-2 pb-1">
        {isLobby || introPhase === 'countdown' || introPhase === 'shuffle' ? (
          <div className="w-full max-w-md mx-auto py-3 px-4 rounded-2xl bg-black/30 border border-[var(--accent-gold)]/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[var(--accent-gold)] text-[#0c2118] flex items-center justify-center font-extrabold text-xs shrink-0">
                {(me?.nickname ?? 'KU').slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{me?.nickname ?? 'Kamu'}</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Kursi {state.mySeatIndex + 1}{isHost ? ' • Host' : ''}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[var(--accent-gold)] shrink-0">
              {isLobby
                ? 'Menunggu mulai'
                : introPhase === 'countdown'
                  ? 'Bersiap...'
                  : 'Mengocok...'}
            </span>
          </div>
        ) : (
          <>
            {/* Turn status + sort + live combo preview */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 px-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    isMyTurn
                      ? 'bg-[var(--accent-gold)] text-[#0c2118]'
                      : 'bg-black/35 text-[var(--text-muted)]'
                  }`}
                >
                  {introPhase === 'deal'
                    ? 'Membagikan kartu...'
                    : isMyTurn
                      ? `Giliranmu${remainingSeconds !== null ? ` • ${remainingSeconds}d` : ''}`
                      : 'Menunggu Giliran'}
                </span>
                {preview && !isIntro && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold truncate max-w-[170px] sm:max-w-none ${
                      preview.ok
                        ? preview.isBomb
                          ? 'bg-red-600/90 text-white'
                          : 'bg-emerald-600/80 text-white'
                        : 'bg-amber-900/80 text-amber-200 border border-amber-400/35'
                    }`}
                  >
                    {preview.label}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSortMode((m) => (m === 'rank' ? 'suit' : 'rank'))}
                  className="px-2 py-1 rounded-md text-[10px] sm:text-xs font-semibold bg-black/35 hover:bg-black/50 border border-white/15 transition"
                >
                  Urut: {sortMode === 'rank' ? 'Nilai' : 'Kembang'}
                </button>
                {validSelectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="px-2 py-1 rounded-md text-[10px] sm:text-xs font-semibold bg-black/35 hover:bg-black/50 border border-white/15 transition"
                  >
                    Batal
                  </button>
                )}
              </div>
            </div>

            {/* 13-Card Hand Tray: 48px + 12*24px = 336px -> fits inside 360px phone with zero overflow */}
            <div
              data-testid="hand-tray"
              className="w-full pt-4 pb-1 flex items-end justify-center"
            >
              {myHand.map((card, i) => {
                const id = cardId(card);
                return (
                  <div
                    key={id}
                    className={`${i > 0 ? '-ml-[24px] sm:-ml-[26px] md:-ml-[20px]' : ''} ${
                      introPhase === 'deal' ? 'anim-card-deal-in' : ''
                    }`}
                    style={introPhase === 'deal' ? { animationDelay: `${i * 55}ms` } : undefined}
                  >
                    <PlayingCard
                      card={card}
                      size="hand"
                      selected={validSelectedIds.includes(id)}
                      onClick={() => toggleCard(card)}
                    />
                  </div>
                );
              })}
            </div>

            {/* Bottom Ergonomic Action Bar */}
            <div className="flex items-center justify-center gap-2.5 max-w-md w-full mx-auto">
              <button
                type="button"
                disabled={!canPass}
                onClick={() => void handlePass()}
                className="w-[104px] sm:w-[132px] py-2.5 rounded-xl text-sm font-bold bg-white/10 hover:bg-white/20 border border-white/20 disabled:opacity-35 disabled:cursor-not-allowed transition"
              >
                Pass
              </button>
              <button
                type="button"
                disabled={!canPlay}
                onClick={() => void handlePlay()}
                className="flex-1 py-2.5 rounded-xl text-sm font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-35 disabled:cursor-not-allowed transition shadow-lg"
              >
                Keluarkan Kartu{selectedCards.length > 0 ? ` (${selectedCards.length})` : ''}
              </button>
            </div>
          </>
        )}
      </footer>

      {state.status === 'finished' && (
        <RoundResultModal
          state={state}
          busy={busy}
          onRematch={onStart}
          onLeave={onLeave}
        />
      )}
    </div>
  );
}
