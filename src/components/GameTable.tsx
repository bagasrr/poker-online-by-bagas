'use client';

import { useMemo, useState } from 'react';
import { canBeat, evaluateCombo } from '@/lib/games/capsa-banting/combos';
import {
  type Card,
  type SanitizedPlayer,
  type SanitizedRoomState,
  THREE_DIAMOND,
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
  busy: boolean;
  onPlay: (cards: Card[]) => Promise<boolean>;
  onPass: () => Promise<boolean>;
  onRematch: () => Promise<void>;
  onLeave: () => Promise<void>;
}

function OpponentBadge({
  player,
  isActive,
  remainingSeconds,
  position,
}: {
  player: SanitizedPlayer | undefined;
  isActive: boolean;
  remainingSeconds: number | null;
  position: 'left' | 'top' | 'right';
}) {
  if (!player) return null;
  return (
    <div
      data-testid={`opponent-${position}`}
      className={`rounded-xl px-2.5 py-1.5 sm:px-3 sm:py-2 border transition max-w-[128px] sm:max-w-[164px] ${
        isActive
          ? 'bg-amber-500/20 border-[var(--accent-gold)] shadow-[0_0_16px_rgba(212,175,55,0.45)]'
          : 'bg-black/35 border-white/15'
      }`}
    >
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: player.isConnected ? '#2ea96b' : '#dc4c4c' }} />
        <p className="text-xs sm:text-sm font-bold truncate">{player.nickname}</p>
      </div>
      <div className="flex items-center justify-between gap-2 mt-0.5 text-[10px] sm:text-xs text-[var(--text-muted)]">
        <span className="font-semibold text-[var(--text-primary)]">{player.cardCount} kartu</span>
        {isActive && remainingSeconds !== null ? (
          <span className="font-bold text-[var(--accent-gold)]">{remainingSeconds}d</span>
        ) : player.hasPassed ? (
          <span className="text-amber-300 font-semibold">Pass</span>
        ) : !player.isConnected ? (
          <span className="text-red-300 font-semibold">Putus</span>
        ) : null}
      </div>
    </div>
  );
}

export function GameTable({
  state,
  remainingSeconds,
  busy,
  onPlay,
  onPass,
  onRematch,
  onLeave,
}: GameTableProps) {
  const [sortMode, setSortMode] = useState<'rank' | 'suit'>('rank');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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

  const isMyTurn = state.status === 'playing' && state.currentTurnSeat === state.mySeatIndex;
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

  const seatPlayer = (offset: number) =>
    state.players.find((p) => p.seatIndex === (state.mySeatIndex + offset) % 4);

  const leftPlayer = seatPlayer(1);
  const topPlayer = seatPlayer(2);
  const rightPlayer = seatPlayer(3);

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex flex-col justify-between px-2 py-2 sm:px-4 sm:py-3">
      {/* Compact Top Bar */}
      <header className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-md bg-black/35 border border-[var(--accent-gold)]/35 text-[11px] sm:text-xs font-extrabold tracking-wider text-[var(--accent-gold)]">
            {state.roomCode}
          </span>
          <span className="text-[11px] sm:text-xs text-[var(--text-muted)] truncate">
            Ronde {state.roundNumber}
          </span>
        </div>

        <OpponentBadge
          player={topPlayer}
          isActive={state.currentTurnSeat === topPlayer?.seatIndex}
          remainingSeconds={remainingSeconds}
          position="top"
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
        <OpponentBadge
          player={leftPlayer}
          isActive={state.currentTurnSeat === leftPlayer?.seatIndex}
          remainingSeconds={remainingSeconds}
          position="left"
        />

        <section
          aria-label="Area kartu di meja"
          className="flex-1 min-w-0 h-full max-h-[260px] sm:max-h-[300px] casino-table-surface rounded-[28px] sm:rounded-[48px] flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 text-center relative overflow-hidden"
        >
          {state.lastPlay ? (
            <div className="flex flex-col items-center gap-1.5 sm:gap-2">
              {state.lastPlay.wasBomb && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-extrabold uppercase tracking-wider bg-red-600 text-white shadow">
                  BOMB!
                </span>
              )}
              <div className="flex items-center justify-center">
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
          ) : (
            <div className="space-y-1 px-2">
              <p className="text-xs sm:text-sm font-bold text-[var(--accent-gold)]">
                {state.mustIncludeThreeDiamond
                  ? 'Pembuka Wajib 3♦'
                  : 'Bebas Jalan'}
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
        </section>

        <OpponentBadge
          player={rightPlayer}
          isActive={state.currentTurnSeat === rightPlayer?.seatIndex}
          remainingSeconds={remainingSeconds}
          position="right"
        />
      </main>

      {/* Bottom Player Area: Utility Bar + 13-Card Hand + Action Buttons */}
      <footer className="shrink-0 flex flex-col gap-1.5 sm:gap-2 pb-1">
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
              {isMyTurn
                ? `Giliranmu${remainingSeconds !== null ? ` • ${remainingSeconds}d` : ''}`
                : 'Menunggu Giliran'}
            </span>
            {preview && (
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
              <PlayingCard
                key={id}
                card={card}
                size="hand"
                selected={validSelectedIds.includes(id)}
                onClick={() => toggleCard(card)}
                className={i > 0 ? '-ml-[24px] sm:-ml-[26px] md:-ml-[20px]' : ''}
              />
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
      </footer>

      {state.status === 'finished' && (
        <RoundResultModal
          state={state}
          busy={busy}
          onRematch={onRematch}
          onLeave={onLeave}
        />
      )}
    </div>
  );
}
