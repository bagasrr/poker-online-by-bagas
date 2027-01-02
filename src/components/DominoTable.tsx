'use client';

import {
  Crown,
  Eye,
  Globe,
  Link2,
  Lock,
  Mic,
  MicOff,
  Smile,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { UseVoiceChatReturn } from '@/hooks/useVoiceChat';
import type { UserProfile } from '@/lib/account/server';
import {
  type DominoTile,
  type IntroPhase,
  MAX_PLAYERS,
  type SanitizedPlayer,
  type SanitizedRoomState,
  type TurnTimerOption,
} from '@/lib/games/capsa-banting/types';
import {
  type DominoSide,
  getLegalDominoSides,
  hasAnyLegalDominoMove,
  recommendDominoMove,
  sameDominoTile,
} from '@/lib/games/domino-gaple/rules';
import type { CmsSticker } from '@/lib/cms/types';
import { MESSAGES } from '@/lib/i18n/messages';
import {
  getEmoteMeta,
  getRankBadge,
  type RoomEmoteEvent,
} from '@/lib/social/catalog';
import { EmotePicker } from './EmotePicker';
import { ModeToggle } from './ModeToggle';
import { PlayerAvatar } from './PlayerAvatar';

interface DominoTableProps {
  state: SanitizedRoomState;
  remainingSeconds: number | null;
  introPhase: IntroPhase;
  countdownSeconds: number | null;
  busy: boolean;
  activeEmotes: Record<number, RoomEmoteEvent>;
  stickers?: CmsSticker[];
  profile?: UserProfile | null;
  recommendationEnabled?: boolean;
  voice: UseVoiceChatReturn;
  onPlayTile: (tile: DominoTile, side: DominoSide) => Promise<boolean>;
  onPass: () => Promise<boolean>;
  onSendEmote: (emoteId: string) => Promise<boolean>;
  onToggleFavoriteEmote?: (emoteId: string) => void | Promise<void>;
  onUpdateTimer: (seconds: TurnTimerOption) => Promise<void>;
  onUpdateVisibility: (isPublic: boolean) => Promise<void>;
  onKick: (playerId: string) => Promise<void>;
  onFillBots: () => Promise<void>;
  onStart: () => Promise<void>;
  onLeave: () => Promise<void>;
  onCopyNotice: (msg: string) => void;
}

const PIP_POSITIONS: Record<number, number[]> = {
  0: [],
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function PipFace({ value, compact = false }: { value: number; compact?: boolean }) {
  const dots = PIP_POSITIONS[value] ?? [];
  const color = value === 6 || value === 5 ? 'bg-rose-600' : 'bg-[#171a1f]';
  return (
    <div
      className={`grid grid-cols-3 grid-rows-3 place-items-center ${
        compact ? 'w-6 h-6 p-0.5' : 'w-9 h-9 sm:w-10 sm:h-10 p-1'
      }`}
    >
      {Array.from({ length: 9 }).map((_, idx) => (
        <span
          key={idx}
          className={`rounded-full ${compact ? 'w-1 h-1' : 'w-1.5 h-1.5'} ${
            dots.includes(idx) ? color : 'opacity-0'
          }`}
        />
      ))}
    </div>
  );
}

function DominoTileView({
  left,
  right,
  horizontal = false,
  compact = false,
  selected = false,
  recommended = false,
  playable = true,
  onClick,
}: {
  left: number;
  right: number;
  horizontal?: boolean;
  compact?: boolean;
  selected?: boolean;
  recommended?: boolean;
  playable?: boolean;
  onClick?: () => void;
}) {
  const base = `inline-flex items-center justify-center rounded-lg bg-[#fffdf7] border-2 shadow-md select-none transition-all ${
    horizontal ? 'flex-row' : 'flex-col'
  } ${
    selected
      ? '-translate-y-2.5 border-(--accent-gold) ring-2 ring-(--accent-gold)/70 shadow-xl'
      : recommended
        ? '-translate-y-1.5 border-emerald-400 ring-2 ring-emerald-400/60'
        : 'border-[#d6cfc0]'
  } ${!playable && onClick ? 'opacity-45 cursor-not-allowed' : onClick ? 'cursor-pointer hover:-translate-y-1' : ''}`;

  const content = (
    <>
      <PipFace value={left} compact={compact} />
      <span
        className={`bg-[#bdb4a1] ${
          horizontal ? 'w-[1.5px] h-5 mx-0.5' : 'h-[1.5px] w-7 my-0.5'
        }`}
      />
      <PipFace value={right} compact={compact} />
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Kartu domino ${left}-${right}`}
        className={base}
      >
        {content}
      </button>
    );
  }
  return <div className={base}>{content}</div>;
}

export function DominoTable({
  state,
  remainingSeconds,
  introPhase,
  countdownSeconds,
  busy,
  activeEmotes,
  stickers,
  profile = null,
  recommendationEnabled = false,
  voice,
  onPlayTile,
  onPass,
  onSendEmote,
  onToggleFavoriteEmote,
  onUpdateTimer,
  onUpdateVisibility,
  onKick,
  onFillBots,
  onStart,
  onLeave,
  onCopyNotice,
}: DominoTableProps) {
  const [selectedTile, setSelectedTile] = useState<DominoTile | null>(null);
  const [emoteOpen, setEmoteOpen] = useState(false);

  const me = state.players.find((p) => p.id === state.myPlayerId);
  const isHost = Boolean(me?.isHost);
  const isLobby = state.status === 'lobby';
  const isPlaying = state.status === 'playing' && introPhase === 'done';
  const isMyTurn = isPlaying && state.currentTurnSeat === state.mySeatIndex;
  const domino = state.domino ?? {
    chain: [],
    leftEnd: null,
    rightEnd: null,
    consecutivePasses: 0,
  };
  const myHand = useMemo(() => state.myDominoHand ?? [], [state.myDominoHand]);
  const mustSixSix = domino.chain.length === 0 && state.mustIncludeThreeDiamond;

  const canPlayAny = useMemo(
    () =>
      isMyTurn &&
      hasAnyLegalDominoMove(myHand, domino.leftEnd, domino.rightEnd, mustSixSix),
    [domino.leftEnd, domino.rightEnd, isMyTurn, mustSixSix, myHand],
  );

  const recommended = useMemo(
    () =>
      recommendationEnabled && isMyTurn
        ? recommendDominoMove(myHand, domino.leftEnd, domino.rightEnd, mustSixSix)
        : null,
    [domino.leftEnd, domino.rightEnd, isMyTurn, mustSixSix, myHand, recommendationEnabled],
  );

  // Reset selection when turn or board changes
  useEffect(() => {
    setSelectedTile(null);
  }, [state.version, state.roundNumber]);

  const isSpectator = Boolean(state.isSpectator);
  const viewerBaseSeat = isSpectator ? 0 : state.mySeatIndex;
  const bottomPlayer = isSpectator
    ? state.players.find((p) => p.seatIndex === 0)
    : state.players.find((p) => p.id === state.myPlayerId);

  const opponents: SanitizedPlayer[] = useMemo(() => {
    const others = isSpectator
      ? state.players.filter((p) => p.seatIndex !== 0)
      : state.players.filter((p) => p.id !== state.myPlayerId);
    return others.sort((a, b) => {
      const da = (a.seatIndex - viewerBaseSeat + MAX_PLAYERS) % MAX_PLAYERS;
      const db = (b.seatIndex - viewerBaseSeat + MAX_PLAYERS) % MAX_PLAYERS;
      return da - db;
    });
  }, [isSpectator, state.myPlayerId, state.players, viewerBaseSeat]);

  const selectedLegalSides: DominoSide[] = selectedTile
    ? getLegalDominoSides(selectedTile, domino.leftEnd, domino.rightEnd, mustSixSix)
    : [];

  const handleTileClick = async (tile: DominoTile) => {
    if (!isMyTurn || busy) return;
    const sides = getLegalDominoSides(tile, domino.leftEnd, domino.rightEnd, mustSixSix);
    if (sides.length === 0) return;

    // Single legal side or empty board: 1-tap play if already selected, or select first
    if (selectedTile && sameDominoTile(selectedTile, tile) && sides.length === 1) {
      const ok = await onPlayTile(tile, sides[0]!);
      if (ok) setSelectedTile(null);
      return;
    }
    setSelectedTile(tile);
  };

  const handleConfirmPlay = async (side: DominoSide) => {
    if (!selectedTile || !isMyTurn || busy) return;
    const ok = await onPlayTile(selectedTile, side);
    if (ok) setSelectedTile(null);
  };

  const copyInviteLink = async () => {
    const url = `${window.location.origin}/room/${state.roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      onCopyNotice('Link undangan meja berhasil disalin!');
    } catch {
      onCopyNotice(`Kode meja: ${state.roomCode}`);
    }
  };

  const activePlayer =
    state.currentTurnSeat !== null
      ? state.players.find((p) => p.seatIndex === state.currentTurnSeat)
      : null;

  return (
    <div className="h-dvh w-full flex flex-col overflow-hidden select-none">
      {/* Compact Top Utility Header */}
      <header className="px-2.5 sm:px-4 py-1.5 flex items-center justify-between gap-2 bg-black/35 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-lg bg-black/50 border border-(--accent-gold)/40 text-xs font-extrabold tracking-widest text-(--accent-gold)">
            {state.roomCode}
          </span>
          <span className="text-[11px] font-bold text-white/90 truncate">
            Domino Gaple {state.roundNumber > 0 ? `• R${state.roundNumber}` : ''}
          </span>
          {state.hostIsVip && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-black bg-(--accent-gold) text-[#0c2118] shrink-0">
              <Crown className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
              <span>VIP</span>
            </span>
          )}
          {isSpectator ? (
            <span
              data-testid="spectator-badge"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] font-bold text-sky-200 shrink-0"
            >
              <Eye className="w-3 h-3" aria-hidden="true" />
              <span>Menonton</span>
            </span>
          ) : (
            <ModeToggle compact />
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isSpectator && voice.supported && (
            <button
              type="button"
              onClick={() => (voice.joined ? voice.toggleMicMute() : void voice.joinVoice())}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                voice.joined
                  ? voice.micMuted
                    ? 'bg-red-950/70 text-red-200 border-red-400/40'
                    : 'bg-emerald-600/35 text-emerald-100 border-emerald-400/50'
                  : 'bg-black/35 text-(--text-muted) border-white/15 hover:text-white'
              }`}
            >
              {voice.joined ? (
                voice.micMuted ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mic</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Live</span>
                  </>
                )
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Voice</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => void onLeave()}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-950/65 hover:bg-red-900/80 text-red-100 border border-red-400/35 transition"
          >
            Keluar
          </button>
        </div>
      </header>

      {/* Mobile Opponents Row (Portrait only; Desktop & Landscape use round table clock seats) */}
      <div
        data-testid="mobile-opponent-strip"
        className="px-2.5 pt-2 pb-1 grid grid-cols-3 gap-1.5 max-w-3xl mx-auto w-full shrink-0 md:hidden [@media(max-height:460px)]:hidden"
      >
        {opponents.map((opp) => {
          const isTurn = isPlaying && state.currentTurnSeat === opp.seatIndex;
          const emote = activeEmotes[opp.seatIndex];
          const emoteMeta = emote ? getEmoteMeta(emote.emoteId) : null;
          return (
            <div
              key={opp.id}
              className={`relative rounded-xl px-2 py-1.5 border flex items-center gap-2 bg-black/35 ${
                isTurn
                  ? 'border-(--accent-gold) ring-1 ring-(--accent-gold)/70 bg-amber-500/15'
                  : 'border-white/10'
              }`}
            >
              {emoteMeta && (
                <div
                  className={`absolute -top-3 right-1 z-20 px-2 py-0.5 rounded-full text-[10px] font-extrabold border shadow-lg flex items-center gap-1 ${
                    emote?.tone ?? emoteMeta.tone
                  }`}
                >
                  {emote?.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={emote.imageUrl} alt={emote.label ?? emoteMeta.text} className="w-5 h-5 object-contain" />
                  ) : (
                    <span>{emote?.emoji ?? emoteMeta.emoji}</span>
                  )}
                  <span>{emote?.label ?? emoteMeta.text}</span>
                </div>
              )}
              {!emoteMeta && emote && (
                <div
                  className={`absolute -top-3 right-1 z-20 px-2 py-0.5 rounded-full text-[10px] font-extrabold border shadow-lg flex items-center gap-1 ${
                    emote.tone ?? 'bg-amber-400 text-[#1b0e02] border-amber-200'
                  }`}
                >
                  {emote.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={emote.imageUrl} alt={emote.label ?? emote.emoteId} className="w-5 h-5 object-contain" />
                  ) : (
                    <span>{emote.emoji ?? '✨'}</span>
                  )}
                  <span>{emote.label ?? emote.emoteId}</span>
                </div>
              )}
              <PlayerAvatar
                avatar={opp.avatar}
                avatarUrl={opp.avatarUrl}
                alt={opp.nickname}
                size="xs"
                className={voice.speakingPeers[opp.id] ? 'ring-emerald-400 ring-2' : ''}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold truncate flex items-center gap-1">
                  <span className="truncate">{opp.nickname}</span>
                  {opp.isVip && (
                    <Crown className="w-3 h-3 text-(--accent-gold) fill-current shrink-0" aria-hidden="true" />
                  )}
                </p>
                <p className="text-[10px] text-(--text-muted)">
                  {isLobby
                    ? opp.isHost
                      ? 'Host'
                      : opp.isBot
                        ? 'Bot Siap'
                        : 'Siap'
                    : `${opp.cardCount} batu`}
                </p>
              </div>
              {isLobby && isHost && opp.id !== state.myPlayerId && (
                <button
                  type="button"
                  onClick={() => void onKick(opp.id)}
                  aria-label={`Keluarkan ${opp.nickname}`}
                  className="p-1 rounded bg-red-950/70 text-red-200 hover:bg-red-900"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Felt Arena: Wide Oval 3D-Tilted Table (3, 5, 7, 9 o'clock symmetric) on Desktop & Landscape; Vertical Oval on Mobile Portrait */}
      <main className="relative flex-1 min-h-0 px-2.5 sm:px-6 py-1.5 flex items-center justify-center max-w-5xl mx-auto w-full">
        {/* Wide Oval 3D-Tilted Table Surface (Design System §2.1: uniform visual clearance incl. 12px 3D rail skirt) */}
        <div
          data-testid="round-table-surface"
          className="hidden md:flex [@media(max-height:460px)]:flex relative w-[476px] h-[242px] lg:w-[636px] lg:h-[308px] md:-translate-y-4 lg:-translate-y-5 [@media(max-height:460px)]:translate-y-0 [@media(max-height:460px)]:w-[290px] [@media(max-height:460px)]:h-[140px] items-center justify-center shrink-0"
        >
          <div
            aria-hidden="true"
            data-testid="table-3d-body"
            style={{
              transform: 'perspective(1100px) rotateX(20deg)',
              transformOrigin: 'center center',
            }}
            className="absolute inset-0 rounded-full casino-table-surface casino-table-desktop border-[7px] [@media(max-height:460px)]:border-[4px] border-(--table-rail-border)/90 shadow-[0_12px_0_var(--table-rail),0_26px_56px_rgba(0,0,0,0.65)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3.5 [@media(max-height:460px)]:inset-1.5 rounded-full border border-(--accent-gold)/20"
            />
          </div>

          {/* 4 Symmetric Clock Seats Clockwise: 3 -> 5 -> 7 -> 9 o'clock (+12px skirt compensation on seats 5 & 7 for true visual parity) */}
          {[
            { seatIdx: 0, clockLabel: '3', side: 'right' as const, pos: 'left-[calc(100%+33px)] top-1/2 -translate-y-1/2 [@media(max-height:460px)]:left-[calc(100%+18px)] [@media(max-height:460px)]:top-[26%]' },
            { seatIdx: 1, clockLabel: '5', side: 'right' as const, pos: 'left-[70%] top-[calc(96%+26px)] [@media(max-height:460px)]:left-[70%] [@media(max-height:460px)]:top-[calc(94%+14px)]' },
            { seatIdx: 2, clockLabel: '7', side: 'left' as const, pos: 'right-[70%] top-[calc(96%+26px)] [@media(max-height:460px)]:right-[70%] [@media(max-height:460px)]:top-[calc(94%+14px)]' },
            { seatIdx: 3, clockLabel: '9', side: 'left' as const, pos: 'right-[calc(100%+33px)] top-1/2 -translate-y-1/2 [@media(max-height:460px)]:right-[calc(100%+18px)] [@media(max-height:460px)]:top-[26%]' },
          ].map(({ seatIdx, clockLabel, side, pos }) => {
            const p = state.players.find((pl) => pl.seatIndex === seatIdx);
            const isLeft = side === 'left';
            const isSeatMe = Boolean(p && !isSpectator && p.id === state.myPlayerId);
            const isTurn = Boolean(p && isPlaying && state.currentTurnSeat === p.seatIndex);
            const emote = p ? activeEmotes[p.seatIndex] : undefined;
            const emoteMeta = emote ? getEmoteMeta(emote.emoteId) : null;
            const rankBadge = p && !isLobby && p.finishRank ? getRankBadge(p.finishRank) : null;
            const ordinal = rankBadge?.label ?? null;
            const ordinalClass = rankBadge?.badgeClass ?? '';

            if (!p) {
              return (
                <div
                  key={clockLabel}
                  data-testid={`clock-seat-${clockLabel}`}
                  className={`absolute ${pos} z-20 flex items-center gap-2 ${isLeft ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-full border-2 border-dashed border-white/25 bg-black/25 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-white/45">{seatIdx + 1}</span>
                  </div>
                  <span className="text-[10px] font-semibold text-white/45">Kosong</span>
                </div>
              );
            }

            return (
              <div
                key={clockLabel}
                data-testid={`clock-seat-${clockLabel}`}
                className={`absolute ${pos} z-20 flex items-center gap-2 ${isLeft ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`relative flex items-center gap-2 [@media(max-height:460px)]:gap-1.5 px-2.5 py-1.5 [@media(max-height:460px)]:px-1.5 [@media(max-height:460px)]:py-1 rounded-2xl border backdrop-blur-xs ${
                    isLeft ? 'flex-row-reverse' : 'flex-row'
                  } ${
                    isTurn
                      ? 'border-(--accent-gold) ring-1 ring-(--accent-gold)/70 bg-amber-500/20'
                      : isSeatMe
                        ? 'border-(--accent-gold)/65 bg-emerald-950/75'
                        : 'border-white/15 bg-black/55'
                  }`}
                >
                  {emote && (
                    <div
                      key={emote.id}
                      data-testid={`emote-bubble-${p.seatIndex}`}
                      className="pointer-events-none absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap"
                    >
                      <div
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border shadow-xl flex items-center gap-1.5 anim-emote-pop ${
                          emote.tone ?? emoteMeta?.tone ?? 'bg-amber-400 text-[#1b0e02] border-amber-200'
                        }`}
                      >
                        {emote.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={emote.imageUrl} alt={emote.label ?? emote.emoteId} className="w-5 h-5 object-contain" />
                        ) : (
                          <span>{emote.emoji ?? emoteMeta?.emoji ?? '✨'}</span>
                        )}
                        <span>{emote.label ?? emoteMeta?.text ?? emote.emoteId}</span>
                      </div>
                    </div>
                  )}
                  <div className="relative shrink-0">
                    <PlayerAvatar
                      avatar={p.avatar}
                      avatarUrl={p.avatarUrl}
                      alt={p.nickname}
                      size="sm"
                      className={`[@media(max-height:460px)]:!w-7 [@media(max-height:460px)]:!h-7 ${
                        voice.speakingPeers[p.id]
                          ? 'ring-emerald-400 ring-2'
                          : isSeatMe
                            ? 'ring-(--accent-gold)'
                            : ''
                      }`}
                    />
                    {ordinal && (
                      <span className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none border shadow ${ordinalClass}`}>
                        {ordinal}
                      </span>
                    )}
                  </div>
                  <div
                    className={`flex flex-col min-w-0 max-w-[96px] [@media(max-height:460px)]:max-w-[74px] ${
                      isLeft ? 'items-end text-right' : 'items-start text-left'
                    }`}
                  >
                    <p
                      className={`text-xs [@media(max-height:460px)]:text-[11px] font-bold truncate flex items-center gap-1 ${
                        isLeft ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <span className="truncate">{p.nickname}</span>
                      {p.isVip && (
                        <Crown className="w-3 h-3 text-(--accent-gold) fill-current shrink-0" aria-hidden="true" />
                      )}
                    </p>
                    <p className={`text-[10px] text-(--text-muted) flex items-center gap-1 ${isLeft ? 'justify-end' : 'justify-start'}`}>
                      {isSeatMe && (
                        <span className="px-1 rounded bg-(--accent-gold)/20 text-(--accent-gold) text-[8px] font-bold">Kamu</span>
                      )}
                      <span>
                        {isLobby
                          ? p.isHost ? 'Host' : p.isBot ? 'Bot Siap' : 'Siap'
                          : ordinal ?? `${p.cardCount} batu`}
                      </span>
                    </p>
                  </div>
                  {isLobby && isHost && !isSeatMe && (
                    <button
                      type="button"
                      onClick={() => void onKick(p.id)}
                      aria-label={`Keluarkan ${p.nickname}`}
                      className="p-1 rounded bg-red-950/70 text-red-200 hover:bg-red-900"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative md:absolute [@media(max-height:460px)]:absolute z-10 w-full h-full max-h-[420px] md:w-[412px] md:h-[208px] lg:w-[546px] lg:h-[260px] md:-translate-y-2.5 lg:-translate-y-3 [@media(max-height:460px)]:translate-y-0 [@media(max-height:460px)]:w-[248px] [@media(max-height:460px)]:h-[124px] rounded-[2rem] md:rounded-full border-4 md:border-0 [@media(max-height:460px)]:border-0 border-(--table-rail-border)/70 p-3 sm:p-5 flex flex-col items-center justify-between overflow-hidden md:overflow-visible [@media(max-height:460px)]:overflow-visible">
          <div
            aria-hidden="true"
            className="md:hidden [@media(max-height:460px)]:hidden pointer-events-none absolute inset-0 casino-table-surface casino-table-mobile rounded-[2rem] -z-10"
          />
          {/* Turn Spotlight Banner */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {isPlaying && (
              <div
                className={`px-3 py-1 rounded-full text-xs font-extrabold border shadow ${
                  isMyTurn
                    ? 'bg-(--accent-gold) text-[#0c2118] border-amber-200'
                    : 'bg-black/55 text-white border-white/15'
                }`}
              >
                {isMyTurn
                  ? mustSixSix
                    ? 'Giliranmu! Turunkan Balak [6|6]'
                    : 'Giliranmu Jalan!'
                  : `Giliran ${activePlayer?.nickname ?? 'Pemain'}...`}
                {remainingSeconds !== null && (
                  <span className="ml-2 font-mono">{remainingSeconds}d</span>
                )}
              </div>
            )}
            {isPlaying && domino.leftEnd !== null && domino.rightEnd !== null && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/50 border border-white/15 text-emerald-200">
                Ujung Kiri: <strong>{domino.leftEnd}</strong> • Ujung Kanan:{' '}
                <strong>{domino.rightEnd}</strong>
              </span>
            )}
          </div>

          {/* Center Content: Lobby / Intro / Domino Chain */}
          {isLobby ? (
            <div className="w-full max-w-md text-center space-y-3 my-auto">
              <p className="text-xs uppercase tracking-[0.2em] text-(--accent-gold) font-bold">
                Meja Domino Gaple • {state.players.length}/{MAX_PLAYERS} Pemain
              </p>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => void copyInviteLink()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-black/45 hover:bg-black/65 border border-white/20"
                >
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Salin Link Undangan</span>
                </button>
                {isHost && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onUpdateVisibility(!state.isPublic)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-black/45 hover:bg-black/65 border border-white/20"
                  >
                    {state.isPublic ? (
                      <>
                        <Globe className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                        <span>Publik</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                        <span>Privat</span>
                      </>
                    )}
                  </button>
                )}
                {isHost && state.players.length < MAX_PLAYERS && (
                  <button
                    type="button"
                    data-testid="add-bot-btn"
                    disabled={busy}
                    onClick={() => void onFillBots()}
                    className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-100 border border-emerald-400/45"
                  >
                    + Tambah Bot
                  </button>
                )}
              </div>

              {isHost && (
                <div className="flex items-center justify-center gap-1.5">
                  {([20, 30, null] as TurnTimerOption[]).map((opt) => (
                    <button
                      key={String(opt)}
                      type="button"
                      disabled={busy}
                      onClick={() => void onUpdateTimer(opt)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        state.turnTimerSeconds === opt
                          ? 'bg-(--accent-gold) text-[#0c2118] border-(--accent-gold)'
                          : 'bg-black/35 text-(--text-muted) border-white/15'
                      }`}
                    >
                      {opt === null ? 'Tanpa Batas' : `${opt}d`}
                    </button>
                  ))}
                </div>
              )}

              {isHost ? (
                <button
                  type="button"
                  data-testid="start-game-btn"
                  disabled={busy || state.players.length < MAX_PLAYERS}
                  onClick={() => void onStart()}
                  className="w-full py-3 rounded-xl font-extrabold text-sm bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-45 shadow-lg transition"
                >
                  {state.players.length < MAX_PLAYERS
                    ? `Menunggu ${MAX_PLAYERS - state.players.length} Pemain Lagi...`
                    : 'Mulai Domino Gaple!'}
                </button>
              ) : (
                <p className="text-xs text-(--text-muted)">
                  Menunggu Host memulai permainan...
                </p>
              )}
            </div>
          ) : introPhase === 'countdown' || introPhase === 'shuffle' ? (
            <div className="my-auto text-center space-y-2">
              <p className="text-4xl sm:text-5xl font-black text-(--accent-gold)">
                {introPhase === 'countdown' ? countdownSeconds ?? 3 : '🁣 🁤 🁥'}
              </p>
              <p className="text-xs sm:text-sm font-bold text-white">
                {introPhase === 'countdown'
                  ? 'Bersiap! Mengocok 28 batu domino...'
                  : 'Membagikan 7 batu ke setiap pemain...'}
              </p>
            </div>
          ) : (
            <div className="w-full my-auto flex flex-col items-center gap-2">
              {domino.chain.length === 0 ? (
                <p className="text-xs sm:text-sm text-(--text-muted) text-center">
                  Meja kosong — pemegang Balak [6|6] membuka permainan!
                </p>
              ) : (
                <div
                  data-testid="domino-chain"
                  className="w-full overflow-x-auto py-2 px-1 flex items-center justify-start sm:justify-center gap-1"
                >
                  {domino.chain.map((entry, idx) => (
                    <DominoTileView
                      key={`${entry.left}-${entry.right}-${idx}`}
                      left={entry.left}
                      right={entry.right}
                      horizontal={entry.left !== entry.right}
                      compact
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Table Action Feed */}
          <p className="text-[11px] text-center text-(--text-muted) truncate max-w-full">
            {state.lastActionText ?? 'Selamat bermain Domino Gaple di FeltCrew!'}
          </p>
        </div>
      </main>

      {/* Bottom Hand Tray & Controls */}
      <footer
        className={`relative px-2.5 sm:px-4 pt-1.5 pb-3 bg-black/45 border-t border-white/10 space-y-2 shrink-0 ${
          emoteOpen ? 'z-50' : 'z-20'
        }`}
      >
        {!isSpectator && activeEmotes[state.mySeatIndex] && (() => {
          const myEmote = activeEmotes[state.mySeatIndex]!;
          const myEmoteMeta = getEmoteMeta(myEmote.emoteId);
          return (
            <div className="md:hidden [@media(max-height:460px)]:hidden pointer-events-none absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap">
              <div
                key={myEmote.id}
                data-testid={`emote-bubble-${myEmote.seatIndex}`}
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border shadow-xl flex items-center gap-1.5 anim-emote-pop ${
                  myEmote.tone ?? myEmoteMeta?.tone ?? 'bg-amber-400 text-[#1b0e02] border-amber-200'
                }`}
              >
                {myEmote.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={myEmote.imageUrl} alt={myEmote.label ?? myEmote.emoteId} className="w-5 h-5 object-contain" />
                ) : (
                  <span>{myEmote.emoji ?? myEmoteMeta?.emoji ?? '✨'}</span>
                )}
                <span>{myEmote.label ?? myEmoteMeta?.text ?? myEmote.emoteId}</span>
              </div>
            </div>
          );
        })()}
        {isSpectator ? (
          <div
            data-testid="spectator-footer"
            className="w-full max-w-lg mx-auto py-2 px-3 rounded-xl bg-sky-950/55 border border-sky-400/35 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              {bottomPlayer && (
                <PlayerAvatar
                  avatar={bottomPlayer.avatar}
                  avatarUrl={bottomPlayer.avatarUrl}
                  alt={bottomPlayer.nickname}
                  size="xs"
                  className="ring-sky-400/70"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-sky-100 truncate">
                  {bottomPlayer ? `${bottomPlayer.nickname} (${bottomPlayer.cardCount} batu)` : 'Mode Menonton'}
                </p>
                <p className="text-[10px] text-sky-200/75 truncate">
                  Menonton meja publik • Batu tangan pemain disembunyikan
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void onLeave()}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 shrink-0"
            >
              Keluar
            </button>
          </div>
        ) : (
        <>
        {isPlaying && (
          <div className="flex items-center justify-center md:justify-end gap-2 flex-wrap px-1">
            {selectedTile && selectedLegalSides.length > 0 ? (
              <>
                {domino.chain.length === 0 ? (
                  <button
                    type="button"
                    data-testid="domino-play-btn"
                    disabled={busy}
                    onClick={() => void handleConfirmPlay('left')}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) shadow"
                  >
                    Turunkan [{selectedTile.left}|{selectedTile.right}]
                  </button>
                ) : (
                  <>
                    {selectedLegalSides.includes('left') && (
                      <button
                        type="button"
                        data-testid="domino-play-left-btn"
                        disabled={busy}
                        onClick={() => void handleConfirmPlay('left')}
                        className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) shadow"
                      >
                        ← Taruh Kiri ({domino.leftEnd})
                      </button>
                    )}
                    {selectedLegalSides.includes('right') && (
                      <button
                        type="button"
                        data-testid="domino-play-right-btn"
                        disabled={busy}
                        onClick={() => void handleConfirmPlay('right')}
                        className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-500 text-[#072116] hover:bg-emerald-400 shadow"
                      >
                        Taruh Kanan ({domino.rightEnd}) →
                      </button>
                    )}
                  </>
                )}
              </>
            ) : (
              isMyTurn &&
              !canPlayAny && (
                <button
                  type="button"
                  data-testid="domino-pass-btn"
                  disabled={busy}
                  onClick={() => void onPass()}
                  className="px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-rose-600 text-white hover:bg-rose-500 shadow"
                >
                  Tidak Ada Cocok — Lewat (Pass)
                </button>
              )
            )}

            {/* Quick Emote Popover Trigger */}
            <div className="relative">
              <button
                type="button"
                data-testid="emote-toggle"
                onClick={() => setEmoteOpen((v) => !v)}
                aria-label="Kirim stiker reaksi"
                aria-expanded={emoteOpen}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/15"
              >
                <Smile className="w-3.5 h-3.5 text-(--accent-gold)" aria-hidden="true" />
                <span>Stiker</span>
              </button>
              {emoteOpen && (
                <EmotePicker
                  stickers={stickers ?? []}
                  profile={profile}
                  onSelect={(em, unlocked) => {
                    if (!unlocked) {
                      onCopyNotice(MESSAGES.emotePicker.lockedNotice);
                      return;
                    }
                    setEmoteOpen(false);
                    void onSendEmote(em.id);
                  }}
                  onToggleFavorite={onToggleFavoriteEmote}
                  className="absolute bottom-11 right-0 z-50 w-[276px] sm:w-[308px] rounded-2xl panel-card p-2.5 shadow-2xl"
                />
              )}
            </div>
          </div>
        )}

        {/* My 7 Domino Tiles */}
        {!isLobby && (
          <div className="flex items-end justify-center gap-1.5 sm:gap-2 overflow-x-auto pt-3 pb-1 px-1">
            {myHand.map((tile, idx) => {
              const playable =
                isMyTurn &&
                getLegalDominoSides(tile, domino.leftEnd, domino.rightEnd, mustSixSix).length > 0;
              const isSelected = Boolean(selectedTile && sameDominoTile(selectedTile, tile));
              const isRec = Boolean(
                !selectedTile && recommended && sameDominoTile(recommended.tile, tile),
              );
              return (
                <DominoTileView
                  key={`${tile.left}-${tile.right}-${idx}`}
                  left={tile.left}
                  right={tile.right}
                  selected={isSelected}
                  recommended={isRec}
                  playable={playable}
                  onClick={() => void handleTileClick(tile)}
                />
              );
            })}
          </div>
        )}
        </>
        )}
      </footer>
    </div>
  );
}
