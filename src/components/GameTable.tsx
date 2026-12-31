'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  isSoundMuted,
  playCardSlapSfx,
  playComboSfx,
  playYourTurnSfx,
  setSoundMuted,
} from '@/lib/audio/sfx';
import { canBeat, evaluateCombo } from '@/lib/games/capsa-banting/combos';
import {
  type Card,
  type ComboType,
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
import { ModeToggle } from './ModeToggle';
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
  onRematchReady: () => Promise<void>;
  onPlay: (cards: Card[]) => Promise<boolean>;
  onPass: () => Promise<boolean>;
  onLeave: () => Promise<void>;
  onNotify: (msg: string) => void;
  onModeChanged?: () => void;
}

const TIMER_OPTIONS: { value: TurnTimerOption; label: string; shortLabel: string }[] = [
  { value: 20, label: '20d', shortLabel: '20d' },
  { value: 30, label: '30d', shortLabel: '30d' },
  { value: null, label: 'Tanpa Batas', shortLabel: 'Bebas' },
];

const RANK_LABELS = ['Juara 1', 'Juara 2', 'Juara 3', 'Terakhir'];

function stickerStyleForCombo(comboType: ComboType, wasBomb: boolean): string {
  if (wasBomb || comboType === 'four-of-a-kind' || comboType === 'straight-flush') {
    return 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 text-white border-amber-200';
  }
  switch (comboType) {
    case 'full-house':
      return 'bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-400 text-[#1b0e02] border-yellow-100';
    case 'flush':
      return 'bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 text-white border-fuchsia-200';
    case 'straight':
      return 'bg-gradient-to-r from-sky-500 via-cyan-400 to-teal-400 text-[#05202b] border-cyan-100';
    case 'tris':
      return 'bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 text-[#05211c] border-emerald-100';
    default:
      return 'bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400 text-[#072116] border-amber-100';
  }
}

function stickerTextForCombo(comboType: ComboType, comboLabel: string, wasBomb: boolean): string {
  if (wasBomb || comboType === 'four-of-a-kind' || comboType === 'straight-flush') {
    if (comboLabel.includes('Royal Flush')) return 'ROYAL FLUSH!';
    return 'BOMB!';
  }
  return `${comboLabel.replace(/^Bomb\s*•\s*/i, '').toUpperCase()}!`;
}

/** Deterministic organic scatter offset so older table plays never jitter on re-render. */
function scatterForPlay(playIndex: number, seedStr: string): { x: number; y: number; rot: number } {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
  }
  const abs = Math.abs(hash + playIndex * 17);
  const x = ((abs % 45) - 22); // -22px .. +22px
  const y = (((abs >> 4) % 29) - 14); // -14px .. +14px
  const rot = (((abs >> 7) % 29) - 14); // -14deg .. +14deg
  return { x, y, rot };
}

function OpponentCards({
  player,
  position,
  isDevMode,
}: {
  player: SanitizedPlayer;
  position: 'left' | 'top' | 'right';
  isDevMode: boolean;
}) {
  if (player.cardCount <= 0) {
    return null;
  }
  const isTop = position === 'top';

  // Dev mode ONLY: server explicitly provides revealedHand for debugging
  if (isDevMode && player.revealedHand && player.revealedHand.length > 0) {
    return (
      <div
        data-testid={`dev-hand-${position}`}
        aria-label={`Kartu ${player.nickname} (${player.cardCount})`}
        className={`flex flex-wrap gap-0.5 pt-0.5 ${
          isTop
            ? 'max-w-[196px] sm:max-w-[260px] justify-center [@media(max-height:460px)]:max-w-none [@media(max-height:460px)]:flex-nowrap'
            : 'max-w-[82px] sm:max-w-[172px]'
        }`}
      >
        {player.revealedHand.map((card) => (
          <PlayingCard
            key={cardId(card)}
            card={card}
            size="xs"
            className="!w-[19px] !h-[27px] !text-[7px] sm:!w-[26px] sm:!h-[38px] sm:!text-[9px]"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      data-testid={`card-backs-${position}`}
      aria-label={`Sisa ${player.cardCount} kartu`}
      className="flex items-center pt-0.5"
    >
      {Array.from({ length: player.cardCount }).map((_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`shrink-0 rounded-[3px] card-back ${
            isTop
              ? 'w-[15px] h-[22px] sm:w-[20px] sm:h-[30px]'
              : 'w-[13px] h-[20px] sm:w-[17px] sm:h-[26px]'
          } ${i > 0 ? '-ml-[9px] sm:-ml-[11px]' : ''}`}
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
  isDevMode,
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
  isDevMode: boolean;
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
        className="rounded-xl px-2.5 py-2 border border-dashed border-white/25 bg-black/20 text-center max-w-[116px] sm:max-w-[152px] shrink-0"
      >
        <p className="text-[11px] sm:text-xs font-semibold text-white/55">Kursi {seatNumber}</p>
        <p className="text-[10px] text-white/35">Kosong</p>
      </div>
    );
  }

  const rankBadge =
    !isLobby && player.finishRank
      ? RANK_LABELS[player.finishRank - 1] ?? `Juara ${player.finishRank}`
      : null;

  return (
    <div
      data-testid={`opponent-${position}`}
      className={`rounded-xl px-1.5 py-1 sm:px-3 sm:py-2 border transition shrink-0 ${
        position === 'top'
          ? isDevMode && !isLobby
            ? 'max-w-[220px] sm:max-w-[290px] [@media(max-height:460px)]:max-w-none'
            : 'max-w-[180px] sm:max-w-[220px]'
          : isDevMode && !isLobby
            ? 'max-w-[96px] sm:max-w-[196px]'
            : 'max-w-[112px] sm:max-w-[164px]'
      } ${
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
        ) : rankBadge ? (
          <span className="px-1.5 py-0.5 rounded bg-[var(--accent-gold)] text-[#0c2118] text-[10px] font-extrabold">
            {rankBadge}
          </span>
        ) : hideCount ? (
          <span className="text-[10px] text-white/40">—</span>
        ) : (
          <OpponentCards player={player} position={position} isDevMode={isDevMode} />
        )}

        <div className="flex items-center gap-2 w-full">
          {!isLobby && !rankBadge && player.hasPassed ? (
            <span className="text-[10px] text-amber-300 font-semibold">Pass</span>
          ) : !player.isConnected ? (
            <span className="text-[10px] text-red-300 font-semibold">Keluar</span>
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
  onRematchReady,
  onPlay,
  onPass,
  onLeave,
  onNotify,
  onModeChanged,
}: GameTableProps) {
  const [sortMode, setSortMode] = useState<'rank' | 'suit'>('rank');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [muted, setMuted] = useState(false);
  const [sticker, setSticker] = useState<{
    key: string;
    text: string;
    style: string;
  } | null>(null);

  const prevIsMyTurnRef = useRef(false);
  const lastPlayedKeyRef = useRef<string | null>(null);
  const stickerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMuted(isSoundMuted());
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    onNotify(next ? 'Suara dimatikan.' : 'Suara diaktifkan.');
  };

  const me = state.players.find((p) => p.id === state.myPlayerId);
  const isHost = Boolean(me?.isHost);
  const isDevMode = state.appMode === 'dev';
  const isLobby = state.status === 'lobby';
  const isIntro = state.status === 'starting' || introPhase !== 'done';
  const playerCount = state.players.length;
  const canStart = isHost && playerCount === MAX_PLAYERS && !busy;
  const iFinished = state.status === 'playing' && state.myFinishRank !== null;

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
    state.status === 'playing' && !isIntro && !iFinished && state.currentTurnSeat === state.mySeatIndex;
  const activePlayer =
    state.status === 'playing' && !isIntro && state.currentTurnSeat !== null
      ? state.players.find((p) => p.seatIndex === state.currentTurnSeat)
      : undefined;

  // Play sound effect when turn transitions to the local player
  useEffect(() => {
    if (isMyTurn && !prevIsMyTurnRef.current) {
      playYourTurnSfx();
    }
    prevIsMyTurnRef.current = isMyTurn;
  }, [isMyTurn]);

  // Trigger combo sticker + sound effect whenever a new play lands on the table
  useEffect(() => {
    if (state.status !== 'playing' || isIntro || !state.lastPlay) {
      if (state.status === 'lobby' || state.status === 'starting') {
        lastPlayedKeyRef.current = null;
        setSticker(null);
      } else if (!state.lastPlay) {
        lastPlayedKeyRef.current = null;
      }
      return;
    }
    const play = state.lastPlay;
    const key = `${state.roundNumber}-${state.tablePile.length}-${play.seatIndex}-${play.cards.map(cardId).join(',')}`;
    if (lastPlayedKeyRef.current === key) return;
    lastPlayedKeyRef.current = key;

    if (play.comboType === 'single' && !play.wasBomb) {
      playCardSlapSfx();
      return;
    }

    playComboSfx(play.comboType, play.comboLabel, play.wasBomb);
    setSticker({
      key,
      text: stickerTextForCombo(play.comboType, play.comboLabel, play.wasBomb),
      style: stickerStyleForCombo(play.comboType, play.wasBomb),
    });
    if (stickerTimerRef.current) clearTimeout(stickerTimerRef.current);
    stickerTimerRef.current = setTimeout(() => setSticker(null), 1650);
  }, [isIntro, state.lastPlay, state.roundNumber, state.status, state.tablePile.length]);

  useEffect(() => {
    return () => {
      if (stickerTimerRef.current) clearTimeout(stickerTimerRef.current);
    };
  }, []);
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
    if (isIntro || iFinished) return;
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

  // Full-table flying deal waves (rendered outside oval overflow-hidden so cards actually fly to all 4 seats!)
  const dealWaves = [0, 1, 2, 3];

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden flex flex-col justify-between px-2 py-2 sm:px-4 sm:py-3">
      {/* FULL-TABLE DEAL ANIMATION OVERLAY (not clipped by center oval!) */}
      {!isLobby && introPhase === 'deal' && (
        <div
          data-testid="deal-fly-layer"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
        >
          {dealWaves.map((w) => (
            <div key={w} className="contents">
              <div
                className="absolute w-10 h-[58px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-top"
                style={{ animationDelay: `${w * 320}ms` }}
              />
              <div
                className="absolute w-10 h-[58px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-left"
                style={{ animationDelay: `${w * 320 + 80}ms` }}
              />
              <div
                className="absolute w-10 h-[58px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-right"
                style={{ animationDelay: `${w * 320 + 160}ms` }}
              />
              <div
                className="absolute w-10 h-[58px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-bottom"
                style={{ animationDelay: `${w * 320 + 240}ms` }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Utility Header Row (always cleanly separated from top opponent seat) */}
      <header className="flex items-center justify-between gap-2 shrink-0 z-10">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            data-testid="room-code"
            className="px-2 py-0.5 rounded-md bg-black/35 border border-[var(--accent-gold)]/35 text-[11px] sm:text-xs font-extrabold tracking-wider text-[var(--accent-gold)]"
          >
            {state.roomCode}
          </span>
          <span className="text-[11px] sm:text-xs text-[var(--text-muted)] truncate">
            {isLobby ? `${playerCount}/${MAX_PLAYERS}` : `R${state.roundNumber}`}
          </span>
          <ModeToggle
            compact
            currentMode={state.appMode}
            onSwitched={(next) => {
              onNotify(
                next === 'dev'
                  ? 'Mode Dev aktif: Bot & intip kartu tersedia.'
                  : 'Mode Test aktif: aturan PvP penuh seperti produksi.',
              );
              onModeChanged?.();
            }}
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="sound-toggle"
            onClick={toggleMute}
            aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            aria-pressed={!muted}
            title={muted ? 'Nyalakan suara' : 'Matikan suara'}
            className="w-7 h-7 sm:w-8 sm:h-7 rounded-lg flex items-center justify-center text-xs sm:text-sm bg-black/30 hover:bg-black/45 border border-white/15 transition"
          >
            <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
          </button>
          <button
            type="button"
            onClick={() => void onLeave()}
            className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold bg-black/30 hover:bg-black/45 border border-white/15 transition"
          >
            Keluar
          </button>
        </div>
      </header>

      {/* Top Opponent Row (own centered row so DEV cards never crowd the header) */}
      <div className="flex flex-col items-center justify-center gap-1 shrink-0 z-10 mt-1 [@media(max-height:460px)]:mt-0.5 [@media(max-height:460px)]:gap-0.5">
        <OpponentSeat
          player={topPlayer}
          seatNumber={seatIndexFor(2) + 1}
          isLobby={isLobby}
          isHostViewer={isHost}
          isActive={!isLobby && !isIntro && state.currentTurnSeat === topPlayer?.seatIndex}
          isDevMode={isDevMode}
          remainingSeconds={remainingSeconds}
          position="top"
          busy={busy}
          hideCount={hideOpponentCounts}
          onKick={onKick}
        />

        {/* Prominent Turn Spotlight & Center Countdown (outside narrow oval so never clipped!) */}
        {!isLobby && introPhase === 'done' && state.status === 'playing' && activePlayer && (
          <div
            data-testid="turn-spotlight"
            className={`flex items-center gap-2 px-3 py-1 rounded-full border shrink-0 max-w-[94vw] ${
              isMyTurn
                ? 'bg-[var(--accent-gold)]/95 text-[#0c2118] border-yellow-100 anim-turn-pulse'
                : 'bg-black/50 text-[var(--text-primary)] border-white/20'
            }`}
          >
            <span className="text-[11px] sm:text-sm font-extrabold uppercase tracking-wide truncate max-w-[210px] sm:max-w-[260px]">
              {isMyTurn ? 'GILIRANMU!' : `Giliran ${activePlayer.nickname}`}
            </span>
            {remainingSeconds !== null && (
              <span
                data-testid="center-countdown"
                className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-extrabold border shrink-0 ${
                  remainingSeconds <= 5
                    ? 'bg-red-600 text-white border-red-200 anim-timer-urgent'
                    : isMyTurn
                      ? 'bg-[#0c2118] text-[var(--accent-gold)] border-[#0c2118]'
                      : 'bg-black/60 text-[var(--accent-gold)] border-[var(--accent-gold)]/50'
                }`}
              >
                {remainingSeconds}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Felt Table Center Area */}
      <main className="flex-1 min-h-0 flex items-center justify-between gap-1.5 sm:gap-3 my-1 z-10">
        <OpponentSeat
          player={leftPlayer}
          seatNumber={seatIndexFor(1) + 1}
          isLobby={isLobby}
          isHostViewer={isHost}
          isActive={!isLobby && !isIntro && state.currentTurnSeat === leftPlayer?.seatIndex}
          isDevMode={isDevMode}
          remainingSeconds={remainingSeconds}
          position="left"
          busy={busy}
          hideCount={hideOpponentCounts}
          onKick={onKick}
        />

        <section
          aria-label="Area tengah meja"
          className="flex-1 min-w-0 h-full max-h-[280px] sm:max-h-[340px] casino-table-surface rounded-[28px] sm:rounded-[48px] flex flex-col items-center justify-center gap-1 px-2.5 py-2 text-center relative overflow-hidden"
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
                  {isDevMode && playerCount < MAX_PLAYERS && (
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

          {/* 4) CENTER DECK DURING DEAL */}
          {!isLobby && introPhase === 'deal' && (
            <div data-testid="deal-overlay" className="flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-[68px] sm:w-14 sm:h-[82px] rounded-lg card-back" />
              <p className="text-xs sm:text-sm font-bold text-[var(--accent-gold)]">
                Membagikan 13 kartu...
              </p>
            </div>
          )}

          {/* 5) ACTIVE PLAY CENTER: PERSISTENT PILE + COMBO STICKER */}
          {!isLobby && introPhase === 'done' && (
            <>
              {/* Casino Combo Sticker Pop-Up */}
              {sticker && (
                <div
                  key={sticker.key}
                  data-testid="combo-sticker"
                  aria-live="polite"
                  className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-40 flex items-center justify-center"
                >
                  <span
                    className={`px-4 py-1.5 sm:px-6 sm:py-2 rounded-2xl border-2 text-base sm:text-2xl font-black tracking-wider shadow-2xl anim-sticker-pop ${sticker.style}`}
                  >
                    {sticker.text}
                  </span>
                </div>
              )}

              {state.tablePile.length > 0 ? (
                <div className="flex flex-col items-center justify-center gap-1.5 w-full">
                  <div
                    data-testid="table-pile"
                    className="relative flex items-center justify-center min-h-[96px] sm:min-h-[120px] w-full"
                  >
                    {state.tablePile.map((play, idx) => {
                      const isLatest = idx === state.tablePile.length - 1;
                      const playKey = `${state.roundNumber}-${idx}-${play.seatIndex}-${play.cards.map(cardId).join(',')}`;
                      const offset = (play.seatIndex - state.mySeatIndex + MAX_PLAYERS) % MAX_PLAYERS;
                      const dirAnim = isLatest
                        ? offset === 0
                          ? 'anim-play-from-bottom'
                          : offset === 1
                            ? 'anim-play-from-left'
                            : offset === 2
                              ? 'anim-play-from-top'
                              : 'anim-play-from-right'
                        : '';
                      const sc = scatterForPlay(idx, playKey);

                      return (
                        <div
                          key={playKey}
                          data-testid={isLatest ? 'table-last-play' : 'table-older-play'}
                          className={`absolute flex items-center justify-center ${
                            isLatest ? `z-20 ${dirAnim}` : 'opacity-75 brightness-90'
                          }`}
                          style={
                            isLatest
                              ? { zIndex: 20 }
                              : {
                                  zIndex: idx + 1,
                                  transform: `translate(${sc.x}px, ${sc.y}px) rotate(${sc.rot}deg)`,
                                }
                          }
                        >
                          <div
                            className={`flex items-center justify-center rounded-lg ${
                              isLatest && play.wasBomb ? 'anim-bomb-impact' : ''
                            }`}
                          >
                            {play.cards.map((card, ci) => (
                              <PlayingCard
                                key={cardId(card)}
                                card={card}
                                size="table"
                                className={`${ci > 0 ? '-ml-4 sm:-ml-5' : ''} ${
                                  isLatest ? 'border-2 anim-latest-glow' : ''
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {state.lastPlay && (
                    <div className="z-30 flex flex-col items-center gap-0.5 mt-0.5">
                      <div className="flex items-center gap-1.5">
                        {state.lastPlay.wasBomb && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-red-600 text-white shadow">
                            BOMB!
                          </span>
                        )}
                        <p className="text-[11px] sm:text-xs font-extrabold text-[var(--accent-gold)]">
                          {state.lastPlay.comboLabel}
                        </p>
                      </div>
                      <p className="text-[10px] sm:text-xs text-[var(--text-muted)]">
                        oleh {state.lastPlay.playerNickname}
                      </p>
                    </div>
                  )}
                </div>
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
                <p className="z-30 mt-0.5 px-2.5 py-0.5 rounded-full bg-black/35 text-[10px] sm:text-[11px] text-[var(--text-muted)] max-w-[92%] truncate [@media(max-height:460px)]:hidden">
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
          isDevMode={isDevMode}
          remainingSeconds={remainingSeconds}
          position="right"
          busy={busy}
          hideCount={hideOpponentCounts}
          onKick={onKick}
        />
      </main>

      {/* Bottom Player Area */}
      <footer className="shrink-0 flex flex-col gap-1.5 sm:gap-2 pb-1 z-10">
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
        ) : iFinished ? (
          <div
            data-testid="spectate-bar"
            className="w-full max-w-md mx-auto py-3 px-4 rounded-2xl bg-amber-500/15 border border-[var(--accent-gold)]/50 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[var(--accent-gold)]">
                Kamu {RANK_LABELS[(state.myFinishRank ?? 1) - 1] ?? `Juara ${state.myFinishRank}`}!
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Menunggu pemain lain menghabiskan kartunya...
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onLeave()}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 transition shrink-0"
            >
              Keluar
            </button>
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
                    style={introPhase === 'deal' ? { animationDelay: `${i * 110}ms` } : undefined}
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
          onReady={onRematchReady}
          onLeave={onLeave}
        />
      )}
    </div>
  );
}
