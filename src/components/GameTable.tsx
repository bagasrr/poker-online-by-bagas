'use client';

import {
  Award,
  Crown,
  Eye,
  Mic,
  MicOff,
  Smile,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { UseVoiceChatReturn } from '@/hooks/useVoiceChat';
import type { CloudGameStats } from '@/lib/account/server';
import {
  isSoundMuted,
  playCardSlapSfx,
  playComboSfx,
  playEmoteSfx,
  playFinishRankSfx,
  playLowCardAlertSfx,
  playYourTurnSfx,
  setSoundMuted,
} from '@/lib/audio/sfx';
import { recommendMove } from '@/lib/games/capsa-banting/bot';
import { canBeat, evaluateCombo, partitionCardsByCombo } from '@/lib/games/capsa-banting/combos';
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
import type { CmsSticker } from '@/lib/cms/types';
import { MESSAGES } from '@/lib/i18n/messages';
import type { ShopItem, TableThemeId } from '@/lib/shop/catalog';
import {
  EMOTE_LIST,
  type RoomEmoteEvent,
  getEmoteMeta,
  getRankBadge,
} from '@/lib/social/catalog';
import { ModeToggle } from './ModeToggle';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayingCard } from './PlayingCard';
import { RoundResultModal } from './RoundResultModal';

interface GameTableProps {
  state: SanitizedRoomState;
  remainingSeconds: number | null;
  introPhase: IntroPhase;
  countdownSeconds: number | null;
  activeEmotes: Record<number, RoomEmoteEvent>;
  stickers?: CmsSticker[];
  recommendationEnabled?: boolean;
  voice: UseVoiceChatReturn;
  cloudStats?: CloudGameStats | null;
  activeThemeId?: TableThemeId;
  shopItems?: ShopItem[];
  busy: boolean;
  onUpdateTimer: (seconds: TurnTimerOption) => Promise<void>;
  onUpdateVisibility: (isPublic: boolean) => Promise<void>;
  onKick: (playerId: string) => Promise<void>;
  onFillBots: () => Promise<void>;
  onStart: () => Promise<void>;
  onRematchReady: () => Promise<void>;
  onPlay: (cards: Card[]) => Promise<boolean>;
  onPass: () => Promise<boolean>;
  onSendEmote: (emoteId: string) => Promise<boolean>;
  onLeave: () => Promise<void>;
  onNotify: (msg: string) => void;
  onModeChanged?: () => void;
}

const TIMER_OPTIONS: { value: TurnTimerOption; label: string; shortLabel: string }[] = [
  { value: 20, label: '20d', shortLabel: '20d' },
  { value: 30, label: '30d', shortLabel: '30d' },
  { value: null, label: 'Tanpa Batas', shortLabel: 'Bebas' },
];

function stickerStyleForCombo(comboType: ComboType, wasBomb: boolean): string {
  if (wasBomb || comboType === 'four-of-a-kind' || comboType === 'straight-flush') {
    return 'bg-linear-to-r from-red-600 via-rose-500 to-amber-500 text-white border-amber-200';
  }
  switch (comboType) {
    case 'full-house':
      return 'bg-linear-to-r from-amber-500 via-orange-500 to-yellow-400 text-[#1b0e02] border-yellow-100';
    case 'flush':
      return 'bg-linear-to-r from-purple-600 via-fuchsia-500 to-pink-500 text-white border-fuchsia-200';
    case 'straight':
      return 'bg-linear-to-r from-sky-500 via-cyan-400 to-teal-400 text-[#05202b] border-cyan-100';
    case 'tris':
      return 'bg-linear-to-r from-cyan-500 via-teal-400 to-emerald-400 text-[#05211c] border-emerald-100';
    default:
      return 'bg-linear-to-r from-emerald-500 via-emerald-400 to-amber-400 text-[#072116] border-amber-100';
  }
}

function stickerTextForCombo(comboType: ComboType, comboLabel: string, wasBomb: boolean): string {
  if (wasBomb || comboType === 'four-of-a-kind' || comboType === 'straight-flush') {
    if (comboLabel.includes('Royal Flush')) return 'ROYAL FLUSH!';
    return 'BOMB!';
  }
  return `${comboLabel.replace(/^Bomb\s*•\s*/i, '').toUpperCase()}!`;
}

function finishCalloutMeta(
  rank: number,
  nickname: string,
): { text: string; style: string; isFirst: boolean } {
  if (rank === 1) {
    return {
      text: `${nickname} — 1ST WINNER!`,
      style:
        'bg-linear-to-r from-amber-400 via-yellow-300 to-amber-500 text-[#1b0e02] border-yellow-100 shadow-[0_0_24px_rgba(245,196,67,0.55)]',
      isFirst: true,
    };
  }
  if (rank === 2) {
    return {
      text: `${nickname} — 2ND PLACE!`,
      style:
        'bg-linear-to-r from-slate-200 via-white to-slate-300 text-slate-900 border-white shadow-[0_0_20px_rgba(226,232,240,0.45)]',
      isFirst: false,
    };
  }
  return {
    text: `${nickname} — 3RD PLACE!`,
    style:
      'bg-linear-to-r from-amber-600 via-orange-500 to-amber-700 text-amber-50 border-amber-200 shadow-[0_0_18px_rgba(217,119,6,0.45)]',
    isFirst: false,
  };
}

/** Deterministic organic scatter offset so older table plays never jitter on re-render. */
function scatterForPlay(playIndex: number, seedStr: string): { x: number; y: number; rot: number } {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
  }
  const abs = Math.abs(hash + playIndex * 17);
  const x = (abs % 45) - 22;
  const y = ((abs >> 4) % 29) - 14;
  const rot = ((abs >> 7) % 29) - 14;
  return { x, y, rot };
}

function EmoteBubble({
  emote,
  placement,
}: {
  emote: RoomEmoteEvent | undefined;
  placement: 'below' | 'above' | 'right' | 'left';
}) {
  if (!emote) return null;
  const fallbackMeta = getEmoteMeta(emote.emoteId);
  const label = emote.label ?? fallbackMeta?.text ?? emote.emoteId;
  const emoji = emote.emoji ?? fallbackMeta?.emoji ?? '✨';
  const tone = emote.tone ?? fallbackMeta?.tone ?? 'bg-amber-400 text-[#1b0e02] border-amber-200';
  const imageUrl = emote.imageUrl ?? null;

  const posClass =
    placement === 'below'
      ? 'top-full mt-1 left-1/2 -translate-x-1/2'
      : placement === 'above'
        ? 'bottom-full mb-1.5 left-1/2 -translate-x-1/2'
        : placement === 'right'
          ? 'left-full ml-1.5 top-1/2 -translate-y-1/2'
          : 'right-full mr-1.5 top-1/2 -translate-y-1/2';

  return (
    <div
      key={emote.id}
      data-testid={`emote-bubble-${emote.seatIndex}`}
      className={`pointer-events-none absolute z-40 whitespace-nowrap ${posClass}`}
    >
      <div
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border shadow-xl text-[11px] sm:text-xs font-extrabold anim-emote-pop ${tone}`}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={label} className="w-7 h-7 object-contain rounded" />
        ) : (
          <span aria-hidden="true" className="text-sm sm:text-base leading-none">
            {emoji}
          </span>
        )}
        <span>{label}</span>
      </div>
    </div>
  );
}

function OpponentCards({
  player,
  compact,
  isDevMode,
  align = 'left',
}: {
  player: SanitizedPlayer;
  compact?: boolean;
  isDevMode: boolean;
  align?: 'left' | 'right';
}) {
  if (player.cardCount <= 0) return null;

  if (isDevMode && player.revealedHand && player.revealedHand.length > 0) {
    return (
      <div
        data-testid={`dev-hand-${player.seatIndex}`}
        aria-label={`Kartu ${player.nickname} (${player.cardCount})`}
        className={`flex flex-wrap gap-0.5 pt-0.5 ${
          align === 'right' ? 'justify-end' : 'justify-start'
        } ${compact ? 'max-w-[106px]' : 'max-w-[172px]'}`}
      >
        {player.revealedHand.map((card) => (
          <PlayingCard
            key={cardId(card)}
            card={card}
            size="xs"
            className={
              compact
                ? '!w-[17px] !h-[24px] !text-[6.5px]'
                : '!w-[23px] !h-[33px] !text-[8px]'
            }
          />
        ))}
      </div>
    );
  }

  return (
    <div
      data-testid={`card-backs-${player.seatIndex}`}
      aria-label={`Sisa ${player.cardCount} kartu`}
      className={`flex items-center pt-0.5 ${
        align === 'right' ? 'justify-end' : 'justify-start'
      }`}
    >
      {Array.from({ length: player.cardCount }).map((_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`shrink-0 rounded-[3px] card-back ${
            compact
              ? 'w-[10px] h-[16px]'
              : 'w-[15px] h-[22px]'
          } ${i > 0 ? (compact ? '-ml-[6.5px]' : '-ml-[9.5px]') : ''}`}
        />
      ))}
    </div>
  );
}

function TableRimSeat({
  player,
  seatNumber,
  clockLabel,
  side,
  isMe,
  isLobby,
  isHostViewer,
  isActive,
  isController,
  isDevMode,
  remainingSeconds,
  emote,
  inVoice,
  isSpeaking,
  isPeerMuted,
  onTogglePeerMute,
  busy,
  hideCount,
  onKick,
}: {
  player: SanitizedPlayer | undefined;
  seatNumber: number;
  clockLabel: '3' | '5' | '7' | '9';
  side: 'left' | 'right';
  isMe: boolean;
  isLobby: boolean;
  isHostViewer: boolean;
  isActive: boolean;
  isController: boolean;
  isDevMode: boolean;
  remainingSeconds: number | null;
  emote: RoomEmoteEvent | undefined;
  inVoice: boolean;
  isSpeaking: boolean;
  isPeerMuted: boolean;
  onTogglePeerMute: (playerId: string) => void;
  busy: boolean;
  hideCount: boolean;
  onKick: (playerId: string) => Promise<void>;
}) {
  const isLeft = side === 'left';

  if (!player) {
    return (
      <div
        data-testid={`clock-seat-${clockLabel}`}
        className={`flex items-center gap-2 ${isLeft ? 'flex-row-reverse' : 'flex-row'}`}
      >
        <div className="w-11 h-11 lg:w-12 lg:h-12 [@media(max-height:460px)]:w-8 [@media(max-height:460px)]:h-8 rounded-full border-2 border-dashed border-white/25 bg-black/25 flex items-center justify-center shrink-0">
          <span className="text-[10px] font-bold text-white/45">{seatNumber}</span>
        </div>
        <div className={`flex flex-col ${isLeft ? 'items-end text-right' : 'items-start text-left'}`}>
          <p className="text-[11px] font-semibold text-white/50">Kursi {seatNumber}</p>
          <p className="text-[10px] text-white/35">Kosong</p>
        </div>
      </div>
    );
  }

  const rankBadge = !isLobby && player.finishRank ? getRankBadge(player.finishRank) : null;
  const ordinalLabel = rankBadge?.label ?? null;
  const ordinalClass = rankBadge?.badgeClass ?? '';
  const isLowCards =
    !isLobby && !hideCount && !ordinalLabel && player.cardCount > 0 && player.cardCount <= 2;

  return (
    <div
      data-testid={`clock-seat-${clockLabel}`}
      className={`relative flex items-center gap-2 [@media(max-height:460px)]:gap-1.5 ${
        isLeft ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      <EmoteBubble emote={emote} placement={isLeft ? 'left' : 'right'} />

      {/* Avatar Pill Hugging the Table Border */}
      <div
        className={`relative flex items-center gap-2 [@media(max-height:460px)]:gap-1.5 px-2 py-1.5 [@media(max-height:460px)]:px-1.5 [@media(max-height:460px)]:py-1 rounded-2xl border transition shrink-0 ${
          isLeft ? 'flex-row-reverse' : 'flex-row'
        } ${
          isActive
            ? 'bg-amber-500/25 border-(--accent-gold) shadow-[0_0_18px_rgba(212,175,55,0.5)]'
            : isMe
              ? 'bg-emerald-950/75 border-(--accent-gold)/65'
              : isLowCards
                ? 'bg-red-950/65 border-red-400/65'
                : 'bg-black/55 border-white/15 backdrop-blur-xs'
        }`}
      >
        <div className="relative shrink-0">
          <PlayerAvatar
            avatar={player.avatar}
            avatarUrl={player.avatarUrl}
            alt={player.nickname}
            size="sm"
            className={`[@media(max-height:460px)]:!w-7 [@media(max-height:460px)]:!h-7 ${
              isSpeaking
                ? 'ring-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.95)]'
                : isActive || isMe
                  ? 'ring-(--accent-gold)'
                  : 'ring-white/25'
            }`}
          />
          {isMe && (
            <span
              aria-hidden="true"
              className="theme-avatar-frame pointer-events-none absolute -inset-1.5 z-10"
            />
          )}
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[#071913]"
            style={{ backgroundColor: player.isConnected ? '#2ea96b' : '#dc4c4c' }}
          />
          {isController && (
            <span
              title="Pemegang kendali meja"
              aria-label="Pemegang kendali meja"
              className="absolute -top-2 -left-1.5 text-(--accent-gold) drop-shadow"
            >
              <Crown className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            </span>
          )}
          {ordinalLabel && (
            <span
              data-testid={`rank-badge-${player.seatIndex}`}
              className={`absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none border shadow-lg ${ordinalClass}`}
            >
              {ordinalLabel}
            </span>
          )}
        </div>

        <div
          className={`flex flex-col min-w-0 max-w-[92px] lg:max-w-[110px] [@media(max-height:460px)]:max-w-[74px] ${
            isLeft ? 'items-end text-right' : 'items-start text-left'
          }`}
        >
          <div className={`flex items-center gap-1 min-w-0 ${isLeft ? 'justify-end' : 'justify-start'}`}>
            <p className="text-[11px] lg:text-xs font-bold truncate text-white">
              {player.nickname}
            </p>
            {inVoice && !isMe && (
              <button
                type="button"
                onClick={() => onTogglePeerMute(player.id)}
                title={isPeerMuted ? `Bunyikan ${player.nickname}` : `Bisukan ${player.nickname}`}
                className={`p-0.5 rounded border shrink-0 transition ${
                  isPeerMuted
                    ? 'bg-red-950/80 border-red-400/50 text-red-200'
                    : isSpeaking
                      ? 'bg-emerald-500/30 border-emerald-300 text-emerald-200'
                      : 'bg-black/35 border-white/15 text-white/75'
                }`}
              >
                {isPeerMuted ? (
                  <MicOff className="w-2.5 h-2.5" aria-hidden="true" />
                ) : (
                  <Mic className="w-2.5 h-2.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          <div className={`flex items-center gap-1 mt-0.5 flex-wrap ${isLeft ? 'justify-end' : 'justify-start'}`}>
            {isMe && (
              <span className="px-1 py-0 rounded bg-(--accent-gold)/20 text-(--accent-gold) text-[8px] font-extrabold uppercase border border-(--accent-gold)/35">
                Kamu
              </span>
            )}
            {isLobby ? (
              <span className="text-[10px] text-emerald-300 font-semibold truncate">
                {player.isHost ? 'Host' : player.isBot ? 'Bot siap' : 'Siap'}
              </span>
            ) : ordinalLabel ? (
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-black border ${ordinalClass}`}>
                {ordinalLabel}
              </span>
            ) : !player.isConnected ? (
              <span className="text-[10px] text-red-300 font-semibold">Keluar</span>
            ) : player.hasPassed ? (
              <span className="text-[10px] text-amber-300 font-semibold">Pass</span>
            ) : isLowCards ? (
              <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-extrabold anim-timer-urgent">
                {player.cardCount === 1 ? '1 KARTU!' : '2 KARTU'}
              </span>
            ) : (
              <span className="text-[10px] text-(--text-muted)">
                {hideCount ? '—' : `${player.cardCount} kartu`}
              </span>
            )}
            {isActive && remainingSeconds !== null && !isLobby && (
              <span className="text-[10px] font-extrabold text-(--accent-gold)">
                {remainingSeconds}d
              </span>
            )}
          </div>

          {isLobby && isHostViewer && !isMe && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onKick(player.id)}
              className={`mt-0.5 text-[9px] font-semibold text-red-200 hover:text-red-100 underline disabled:opacity-50 ${
                isLeft ? 'self-end' : 'self-start'
              }`}
            >
              {MESSAGES.table.kickButton}
            </button>
          )}
        </div>
      </div>

      {/* Opponent Cards List Extending AWAY from Table Border (never shown for self or finished player) */}
      {!isMe && !isLobby && !ordinalLabel && !hideCount && (
        <div className="shrink-0 [@media(max-height:460px)]:hidden">
          <OpponentCards
            player={player}
            compact
            isDevMode={isDevMode}
            align={isLeft ? 'right' : 'left'}
          />
        </div>
      )}
    </div>
  );
}

function OpponentSeat({
  player,
  seatNumber,
  slotKey,
  compact,
  bubblePlacement,
  isLobby,
  isHostViewer,
  isActive,
  isController,
  isDevMode,
  remainingSeconds,
  emote,
  inVoice,
  isSpeaking,
  isPeerMuted,
  onTogglePeerMute,
  busy,
  hideCount,
  onKick,
}: {
  player: SanitizedPlayer | undefined;
  seatNumber: number;
  slotKey: string;
  compact?: boolean;
  bubblePlacement: 'below' | 'right' | 'left';
  isLobby: boolean;
  isHostViewer: boolean;
  isActive: boolean;
  isController: boolean;
  isDevMode: boolean;
  remainingSeconds: number | null;
  emote: RoomEmoteEvent | undefined;
  inVoice: boolean;
  isSpeaking: boolean;
  isPeerMuted: boolean;
  onTogglePeerMute: (playerId: string) => void;
  busy: boolean;
  hideCount: boolean;
  onKick: (playerId: string) => Promise<void>;
}) {
  if (!player) {
    return (
      <div
        data-testid={`seat-empty-${slotKey}`}
        className={`rounded-2xl border border-dashed border-white/25 bg-black/20 flex items-center justify-center text-center shrink-0 ${
          compact ? 'px-2 py-2 min-h-[56px] w-full' : 'px-3 py-2.5 w-[156px] sm:w-[178px]'
        }`}
      >
        <div>
          <p className="text-[11px] font-semibold text-white/55">Kursi {seatNumber}</p>
          <p className="text-[10px] text-white/35">Kosong</p>
        </div>
      </div>
    );
  }

  const rankBadge =
    !isLobby && player.finishRank
      ? getRankBadge(player.finishRank)
      : null;

  const isLowCards =
    !isLobby && !hideCount && !rankBadge && player.cardCount > 0 && player.cardCount <= 2;

  return (
    <div
      data-testid={`opponent-${slotKey}`}
      className={`relative rounded-2xl border transition shrink-0 ${
        compact
          ? 'px-2 py-1.5 w-full min-w-0'
          : isDevMode && !isLobby
            ? 'px-2.5 py-2 w-[188px] lg:w-[206px] [@media(max-height:460px)]:py-1 [@media(max-height:460px)]:w-[146px]'
            : 'px-2.5 py-2 w-[158px] lg:w-[178px] [@media(max-height:460px)]:py-1 [@media(max-height:460px)]:w-[146px]'
      } ${
        isActive
          ? 'bg-amber-500/20 border-(--accent-gold) shadow-[0_0_16px_rgba(212,175,55,0.45)]'
          : isLowCards
            ? 'bg-red-950/55 border-red-400/60'
            : 'bg-black/40 border-white/15'
      }`}
    >
      <EmoteBubble emote={emote} placement={bubblePlacement} />

      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <div className="relative shrink-0">
          <PlayerAvatar
            avatar={player.avatar}
            avatarUrl={player.avatarUrl}
            alt={player.nickname}
            size={compact ? 'xs' : 'sm'}
            className={
              isSpeaking
                ? 'ring-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.95)]'
                : isActive
                  ? 'ring-(--accent-gold)'
                  : 'ring-white/25'
            }
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[#071913]"
            style={{ backgroundColor: player.isConnected ? '#2ea96b' : '#dc4c4c' }}
          />
          {isController && (
            <span
              title="Pemegang kendali meja"
              aria-label="Pemegang kendali meja"
              className="absolute -top-2 -left-1.5 text-(--accent-gold) drop-shadow"
            >
              <Crown className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 min-w-0">
            <p className="text-[11px] sm:text-xs font-bold truncate">{player.nickname}</p>
            {inVoice && (
              <button
                type="button"
                onClick={() => onTogglePeerMute(player.id)}
                title={isPeerMuted ? `Bunyikan suara ${player.nickname}` : `Bisukan suara ${player.nickname}`}
                aria-label={isPeerMuted ? `Bunyikan suara ${player.nickname}` : `Bisukan suara ${player.nickname}`}
                className={`p-0.5 rounded border shrink-0 transition ${
                  isPeerMuted
                    ? 'bg-red-950/80 border-red-400/50 text-red-200'
                    : isSpeaking
                      ? 'bg-emerald-500/30 border-emerald-300 text-emerald-200'
                      : 'bg-black/35 border-white/15 text-white/75 hover:bg-white/15'
                }`}
              >
                {isPeerMuted ? (
                  <MicOff className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Mic className="w-3 h-3" aria-hidden="true" />
                )}
              </button>
            )}
            {isActive && remainingSeconds !== null && !isLobby && (
              <span className="ml-auto text-[10px] font-extrabold text-(--accent-gold) shrink-0">
                {remainingSeconds}d
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 mt-0.5 min-w-0">
            {isLobby ? (
              <span className="text-[10px] text-emerald-300 font-semibold truncate">
                {player.isHost ? 'Host' : player.isBot ? 'Bot siap' : 'Siap'}
              </span>
            ) : rankBadge ? (
              <span className={`px-1.5 py-0.5 rounded-full border text-[9px] font-black leading-none ${rankBadge.badgeClass}`}>
                {rankBadge.label}
              </span>
            ) : !player.isConnected ? (
              <span className="text-[10px] text-red-300 font-semibold">Keluar</span>
            ) : player.hasPassed ? (
              <span className="text-[10px] text-amber-300 font-semibold">Pass</span>
            ) : isLowCards ? (
              <span
                data-testid={`low-card-badge-${player.seatIndex}`}
                className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[9px] font-extrabold tracking-wide anim-timer-urgent"
              >
                {player.cardCount === 1 ? '1 KARTU!' : '2 KARTU'}
              </span>
            ) : (
              <span className="text-[10px] text-(--text-muted)">
                {hideCount ? '—' : `${player.cardCount} kartu`}
              </span>
            )}
          </div>
        </div>
      </div>

      {!isLobby && !rankBadge && !hideCount && (
        <div className="mt-1 [@media(max-height:460px)]:hidden">
          <OpponentCards player={player} compact={compact} isDevMode={isDevMode} />
        </div>
      )}

      {isLobby && isHostViewer && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void onKick(player.id)}
          className="mt-1 text-[10px] font-semibold text-red-200 hover:text-red-100 underline disabled:opacity-50"
        >
          Keluarkan
        </button>
      )}
    </div>
  );
}

export function GameTable({
  state,
  remainingSeconds,
  introPhase,
  countdownSeconds,
  activeEmotes,
  stickers,
  recommendationEnabled = false,
  voice,
  cloudStats,
  activeThemeId = 'classic-green',
  shopItems = [],
  busy,
  onUpdateTimer,
  onUpdateVisibility,
  onKick,
  onFillBots,
  onStart,
  onRematchReady,
  onPlay,
  onPass,
  onSendEmote,
  onLeave,
  onNotify,
  onModeChanged,
}: GameTableProps) {
  const [sortMode, setSortMode] = useState<'rank' | 'suit' | 'combo'>('rank');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isRecommendationActive, setIsRecommendationActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [emoteMenuOpen, setEmoteMenuOpen] = useState(false);
  const [emoteCooldown, setEmoteCooldown] = useState(false);
  const [sticker, setSticker] = useState<{
    key: string;
    text: string;
    style: string;
  } | null>(null);
  const [winnerCallout, setWinnerCallout] = useState<{
    key: string;
    rank: number;
    text: string;
    style: string;
    isFirst: boolean;
  } | null>(null);

  const prevIsMyTurnRef = useRef(false);
  const lastPlayedKeyRef = useRef<string | null>(null);
  const lastRecommendedTurnRef = useRef<string | null>(null);
  const lastEmoteIdsRef = useRef<Set<string>>(new Set());
  const alertedLowSeatsRef = useRef<Set<string>>(new Set());
  const announcedFinishRef = useRef<{ round: number; ids: Set<string> } | null>(null);
  const stickerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const winnerCalloutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMuted(isSoundMuted());
  }, []);

  useEffect(() => {
    if (voice.error) {
      onNotify(voice.error);
    }
  }, [onNotify, voice.error]);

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

  const comboPartition = useMemo(
    () => (sortMode === 'combo' ? partitionCardsByCombo(state.myHand) : null),
    [sortMode, state.myHand],
  );

  const myHand = useMemo(() => {
    if (sortMode === 'combo' && comboPartition) return comboPartition.ordered;
    return sortMode === 'rank' ? sortCardsByRank(state.myHand) : sortCardsBySuit(state.myHand);
  }, [comboPartition, sortMode, state.myHand]);

  const comboGroupStartIds = useMemo(() => {
    const starts = new Set<string>();
    if (!comboPartition) return starts;
    comboPartition.groups.forEach((group, idx) => {
      if (idx > 0 && group.cards[0]) {
        starts.add(cardId(group.cards[0]));
      }
    });
    return starts;
  }, [comboPartition]);

  const multiComboLabels = useMemo(
    () =>
      comboPartition
        ? comboPartition.groups.filter((g) => g.cards.length > 1).map((g) => g.label)
        : [],
    [comboPartition],
  );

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

  // Trigger combo sticker + sound effect ONLY ONCE when a new play lands on the table
  useEffect(() => {
    if (state.status !== 'playing' || isIntro || !state.lastPlay) {
      if (state.status === 'lobby' || state.status === 'starting') {
        lastPlayedKeyRef.current = null;
        alertedLowSeatsRef.current.clear();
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
    stickerTimerRef.current = setTimeout(() => setSticker(null), 1800);
  }, [isIntro, state.lastPlay, state.roundNumber, state.status, state.tablePile.length]);

  // Play short alert beep once per round when an opponent drops to exactly 1 card
  useEffect(() => {
    if (state.status !== 'playing' || isIntro) return;
    for (const p of state.players) {
      if (p.id === state.myPlayerId) continue;
      if (p.cardCount === 1 && !p.finishRank) {
        const alertKey = `${state.roundNumber}:${p.id}`;
        if (!alertedLowSeatsRef.current.has(alertKey)) {
          alertedLowSeatsRef.current.add(alertKey);
          playLowCardAlertSfx();
        }
      }
    }
  }, [isIntro, state.myPlayerId, state.players, state.roundNumber, state.status]);

  // Announce 1st/2nd/3rd finishers once per round (never replay already-finished players on reload)
  useEffect(() => {
    if (state.status === 'lobby' || state.status === 'starting' || introPhase !== 'done') {
      announcedFinishRef.current = { round: state.roundNumber, ids: new Set() };
      if (state.status === 'lobby' || state.status === 'starting') {
        if (winnerCalloutTimerRef.current) clearTimeout(winnerCalloutTimerRef.current);
        setWinnerCallout(null);
      }
      return;
    }

    if (announcedFinishRef.current === null) {
      announcedFinishRef.current = { round: state.roundNumber, ids: new Set(state.finishOrder) };
      return;
    }

    if (announcedFinishRef.current.round !== state.roundNumber) {
      announcedFinishRef.current = { round: state.roundNumber, ids: new Set() };
    }

    let latest: { playerId: string; rank: number } | null = null;
    const limit = Math.min(state.finishOrder.length, 3);
    for (let i = 0; i < limit; i += 1) {
      const playerId = state.finishOrder[i];
      if (!playerId || announcedFinishRef.current.ids.has(playerId)) continue;
      announcedFinishRef.current.ids.add(playerId);
      latest = { playerId, rank: i + 1 };
    }

    if (!latest) return;
    const player = state.players.find((p) => p.id === latest.playerId);
    if (!player) return;

    const meta = finishCalloutMeta(latest.rank, player.nickname);
    playFinishRankSfx(latest.rank);
    setWinnerCallout({
      key: `${state.roundNumber}-${latest.rank}-${player.id}`,
      rank: latest.rank,
      ...meta,
    });
    if (winnerCalloutTimerRef.current) clearTimeout(winnerCalloutTimerRef.current);
    winnerCalloutTimerRef.current = setTimeout(() => setWinnerCallout(null), 2600);
  }, [introPhase, state.finishOrder, state.players, state.roundNumber, state.status]);

  // Play playful pop sound when a new taunt emote arrives
  useEffect(() => {
    for (const ev of Object.values(activeEmotes)) {
      if (!lastEmoteIdsRef.current.has(ev.id)) {
        lastEmoteIdsRef.current.add(ev.id);
        playEmoteSfx();
      }
    }
  }, [activeEmotes]);

  useEffect(() => {
    return () => {
      if (stickerTimerRef.current) clearTimeout(stickerTimerRef.current);
      if (winnerCalloutTimerRef.current) clearTimeout(winnerCalloutTimerRef.current);
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  const targetCombo = useMemo(
    () => (!state.isFreeTurn && state.lastPlay ? evaluateCombo(state.lastPlay.cards) : null),
    [state.isFreeTurn, state.lastPlay],
  );

  const recommendedIds = useMemo(() => {
    if (!recommendationEnabled || !isMyTurn || state.myHand.length === 0) return [];
    const move = recommendMove(state.myHand, targetCombo, state.mustIncludeThreeDiamond);
    return move.type === 'play' ? move.cards.map(cardId) : [];
  }, [isMyTurn, recommendationEnabled, state.mustIncludeThreeDiamond, state.myHand, targetCombo]);

  // Auto-lift recommended cards ONCE each time player's turn starts (only when enabled by Admin)
  const turnRecommendKey =
    recommendationEnabled && isMyTurn
      ? `${state.roundNumber}-${state.tablePile.length}-${state.currentTurnSeat}-${state.isFreeTurn ? 'F' : 'R'}`
      : null;

  useEffect(() => {
    if (!turnRecommendKey) {
      lastRecommendedTurnRef.current = null;
      setIsRecommendationActive((active) => {
        if (active) setSelectedIds([]);
        return false;
      });
      return;
    }
    if (lastRecommendedTurnRef.current === turnRecommendKey) return;
    lastRecommendedTurnRef.current = turnRecommendKey;

    if (recommendedIds.length > 0) {
      setSelectedIds(recommendedIds);
      setIsRecommendationActive(true);
    } else {
      setSelectedIds([]);
      setIsRecommendationActive(false);
    }
  }, [recommendedIds, turnRecommendKey]);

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
    // If auto-recommendation is active and player clicks ANY card, immediately drop the recommendation:
    // clicking another card selects ONLY that card; clicking a recommended card clears selection.
    if (isRecommendationActive) {
      setIsRecommendationActive(false);
      setSelectedIds((prev) => (prev.includes(id) ? [] : [id]));
      return;
    }
    setSelectedIds((prev) => {
      const owned = new Set(state.myHand.map(cardId));
      const clean = prev.filter((x) => owned.has(x));
      if (clean.includes(id)) return clean.filter((x) => x !== id);
      if (clean.length >= 5) return clean;
      return [...clean, id];
    });
  };

  const applyRecommendation = () => {
    if (!recommendationEnabled || recommendedIds.length === 0) return;
    setSelectedIds(recommendedIds);
    setIsRecommendationActive(true);
  };

  const handlePlay = async () => {
    if (!canPlay) return;
    const ok = await onPlay(selectedCards);
    if (ok) {
      setSelectedIds([]);
      setIsRecommendationActive(false);
    }
  };

  const handlePass = async () => {
    if (!canPass) return;
    const ok = await onPass();
    if (ok) {
      setSelectedIds([]);
      setIsRecommendationActive(false);
    }
  };

  const handleSendEmote = async (emoteId: string) => {
    if (emoteCooldown) return;
    setEmoteMenuOpen(false);
    setEmoteCooldown(true);
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    cooldownTimerRef.current = setTimeout(() => setEmoteCooldown(false), 1500);
    await onSendEmote(emoteId);
  };

  const renderEmoteControl = (align: 'left' | 'right') => (
    <div className={align === 'left' ? 'relative shrink-0' : 'static sm:relative shrink-0'}>
      {emoteMenuOpen && (
        <div
          data-testid="emote-picker"
          role="menu"
          aria-label="Pilih stiker reaksi"
          className={`absolute bottom-full ${align === 'left' ? 'left-0' : 'right-0'} mb-2 z-50 panel-card rounded-2xl p-2 shadow-2xl grid grid-cols-3 gap-1.5 w-[272px] sm:w-[300px]`}
        >
          {(stickers && stickers.length > 0
            ? stickers
            : EMOTE_LIST.map((e) => ({
                id: e.id,
                label: e.text,
                emoji: e.emoji,
                imageUrl: null,
                tone: e.tone,
                isPremium: Boolean(e.premiumPackId),
                priceCoins: 0,
                priceIdr: 0,
                isActive: true,
                sortOrder: 0,
              }))
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              data-testid={`emote-send-${item.id}`}
              onClick={() => void handleSendEmote(item.id)}
              className="flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-xl bg-black/35 hover:bg-white/15 border border-white/10 transition"
            >
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt={item.label} className="w-7 h-7 object-contain" />
              ) : (
                <span aria-hidden="true" className="text-lg leading-none">
                  {item.emoji}
                </span>
              )}
              <span className="text-[10px] font-bold text-(--text-primary) leading-tight truncate max-w-full">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        data-testid="emote-toggle"
        disabled={emoteCooldown}
        onClick={() => setEmoteMenuOpen((open) => !open)}
        aria-label="Kirim stiker reaksi"
        aria-expanded={emoteMenuOpen}
        title="Kirim stiker reaksi"
        className="w-11 h-11 [@media(max-height:460px)]:w-9 [@media(max-height:460px)]:h-9 rounded-xl flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/20 text-(--accent-gold) disabled:opacity-40 transition shrink-0"
      >
        <Smile className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} berhasil disalin!`);
    } catch {
      onNotify(`Salin manual: ${text}`);
    }
  };

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?room=${state.roomCode}`
      : `/?room=${state.roomCode}`;

  const isSpectator = Boolean(state.isSpectator);
  const viewerBaseSeat = isSpectator ? 0 : state.mySeatIndex;
  const seatIndexFor = (offset: number) => (viewerBaseSeat + offset) % MAX_PLAYERS;
  const seatAt = (offset: number) =>
    state.players.find((p) => p.seatIndex === seatIndexFor(offset));
  const bottomPlayer = isSpectator ? seatAt(0) : me;

  // Clockwise opponents from viewer's seat (Bottom = offset 0):
  // offset 1 = lower-left / strip-1, offset 2 = upper-left / strip-2, offset 3 = right / strip-3
  const opp1 = seatAt(1);
  const opp2 = seatAt(2);
  const opp3 = seatAt(3);

  const hideOpponentCounts =
    !isLobby && (introPhase === 'countdown' || introPhase === 'shuffle');

  const controllerSeat =
    !isLobby && !isIntro && !state.isFreeTurn && state.lastPlay
      ? state.lastPlay.seatIndex
      : null;

  const dealWaves = [0, 1, 2, 3];

  const myEmote = activeEmotes[state.mySeatIndex];

  return (
    <div className="relative h-dvh w-full overflow-hidden flex flex-col justify-between px-2 py-2 sm:px-4 sm:py-3">
      {/* FULL-TABLE DEAL ANIMATION OVERLAY */}
      {!isLobby && introPhase === 'deal' && (
        <div
          data-testid="deal-fly-layer"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
        >
          {dealWaves.map((w) => (
            <div key={w} className="contents">
              {/* Mobile Portrait: 6, 11, 12, 1 o'clock */}
              <div
                className="md:hidden [@media(max-height:460px)]:hidden absolute w-10 h-[58px] rounded-md card-back anim-deal-fly-m-6"
                style={{ animationDelay: `${w * 320}ms` }}
              />
              <div
                className="md:hidden [@media(max-height:460px)]:hidden absolute w-10 h-[58px] rounded-md card-back anim-deal-fly-m-11"
                style={{ animationDelay: `${w * 320 + 80}ms` }}
              />
              <div
                className="md:hidden [@media(max-height:460px)]:hidden absolute w-10 h-[58px] rounded-md card-back anim-deal-fly-m-12"
                style={{ animationDelay: `${w * 320 + 160}ms` }}
              />
              <div
                className="md:hidden [@media(max-height:460px)]:hidden absolute w-10 h-[58px] rounded-md card-back anim-deal-fly-m-1"
                style={{ animationDelay: `${w * 320 + 240}ms` }}
              />

              {/* Desktop & Mobile Landscape: 3, 5, 7, 9 o'clock */}
              <div
                className="hidden md:block [@media(max-height:460px)]:block absolute w-10 h-[58px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-d-3"
                style={{ animationDelay: `${w * 320}ms` }}
              />
              <div
                className="hidden md:block [@media(max-height:460px)]:block absolute w-10 h-[58px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-d-5"
                style={{ animationDelay: `${w * 320 + 80}ms` }}
              />
              <div
                className="hidden md:block [@media(max-height:460px)]:block absolute w-10 h-[58px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-d-7"
                style={{ animationDelay: `${w * 320 + 160}ms` }}
              />
              <div
                className="hidden md:block [@media(max-height:460px)]:block absolute w-10 h-[58px] sm:w-12 sm:h-[70px] rounded-md card-back anim-deal-fly-d-9"
                style={{ animationDelay: `${w * 320 + 240}ms` }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Utility Header Row */}
      <header className="flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            data-testid="room-code"
            className="px-2 py-0.5 rounded-md bg-black/35 border border-(--accent-gold)/35 text-[11px] sm:text-xs font-extrabold tracking-wider text-(--accent-gold)"
          >
            {state.roomCode}
          </span>
          <span className="text-[11px] sm:text-xs text-(--text-muted) truncate">
            {isLobby ? `${playerCount}/${MAX_PLAYERS}` : `R${state.roundNumber}`}
          </span>
          {state.isPublic && (
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-300 shrink-0">
              Publik
            </span>
          )}
          {isSpectator && (
            <span
              data-testid="spectator-badge"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] font-bold text-sky-200 shrink-0"
            >
              <Eye className="w-3 h-3" aria-hidden="true" />
              <span>Menonton</span>
            </span>
          )}
          {!isSpectator && (
            <ModeToggle
              compact
              currentMode={state.appMode}
              onSwitched={(next) => {
                onNotify(
                  next === 'dev'
                    ? 'Mode Dev aktif: kartu lawan/Bot terlihat.'
                    : 'Mode Test aktif: kartu lawan/Bot tertutup seperti produksi.',
                );
                onModeChanged?.();
              }}
            />
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isSpectator && (voice.joined ? (
            <>
              <button
                type="button"
                data-testid="voice-mic-toggle"
                onClick={voice.toggleMicMute}
                aria-label={voice.micMuted ? 'Nyalakan mikrofon' : 'Bisukan mikrofon'}
                title={voice.micMuted ? 'Nyalakan mikrofon' : 'Bisukan mikrofon'}
                className={`px-2 h-7 rounded-lg flex items-center gap-1 text-[11px] font-bold border transition ${
                  voice.micMuted
                    ? 'bg-red-950/80 border-red-400/50 text-red-200'
                    : voice.speakingPeers[state.myPlayerId]
                      ? 'bg-emerald-500/35 border-emerald-300 text-emerald-100'
                      : 'bg-emerald-600/30 border-emerald-400/45 text-emerald-200'
                }`}
              >
                {voice.micMuted ? (
                  <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{voice.micMuted ? 'Mute' : 'Mic On'}</span>
              </button>
              <button
                type="button"
                data-testid="voice-leave-btn"
                onClick={voice.leaveVoice}
                title="Keluar Voice Chat"
                aria-label="Keluar Voice Chat"
                className="inline-flex items-center gap-1 px-2 h-7 rounded-lg text-[11px] font-semibold bg-red-950/70 hover:bg-red-900/80 text-red-200 border border-red-400/40 transition"
              >
                <X className="w-3 h-3 sm:hidden" aria-hidden="true" />
                <span className="sm:hidden">Mic</span>
                <span className="hidden sm:inline">Tutup Voice</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              data-testid="voice-join-btn"
              disabled={voice.joining}
              onClick={() => void voice.joinVoice()}
              title="Gabung Voice Chat meja"
              className="px-2 h-7 rounded-lg flex items-center gap-1 text-[11px] font-semibold bg-black/30 hover:bg-emerald-600/30 border border-white/15 hover:border-emerald-400/45 transition disabled:opacity-50"
            >
              <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{voice.joining ? 'Menyambung...' : 'Voice'}</span>
            </button>
          ))}
          <button
            type="button"
            data-testid="sound-toggle"
            onClick={toggleMute}
            aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            aria-pressed={!muted}
            title={muted ? 'Nyalakan suara' : 'Matikan suara'}
            className="w-7 h-7 sm:w-8 sm:h-7 rounded-lg flex items-center justify-center bg-black/30 hover:bg-black/45 border border-white/15 transition"
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 text-red-300" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-emerald-200" aria-hidden="true" />
            )}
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

      {/* MOBILE PORTRAIT: Compact 3-Column Opponent Avatar Strip (frees full oval width + center stage!) */}
      <div
        data-testid="mobile-opponent-strip"
        className="grid grid-cols-3 gap-1.5 mt-1.5 shrink-0 z-20 md:hidden [@media(max-height:460px)]:hidden"
      >
        {[
          { player: opp1, offset: 1, slotKey: 'mobile-1' },
          { player: opp2, offset: 2, slotKey: 'mobile-2' },
          { player: opp3, offset: 3, slotKey: 'mobile-3' },
        ].map(({ player, offset, slotKey }) => (
          <OpponentSeat
            key={slotKey}
            player={player}
            seatNumber={seatIndexFor(offset) + 1}
            slotKey={slotKey}
            compact
            bubblePlacement="below"
            isLobby={isLobby}
            isHostViewer={isHost}
            isActive={!isLobby && !isIntro && state.currentTurnSeat === player?.seatIndex}
            isController={controllerSeat !== null && controllerSeat === player?.seatIndex}
            isDevMode={isDevMode}
            remainingSeconds={remainingSeconds}
            emote={player ? activeEmotes[player.seatIndex] : undefined}
            inVoice={Boolean(player && voice.voicePeerIds.includes(player.id))}
            isSpeaking={Boolean(player && voice.speakingPeers[player.id])}
            isPeerMuted={Boolean(player && voice.mutedPeers[player.id])}
            onTogglePeerMute={voice.togglePeerMute}
            busy={busy}
            hideCount={hideOpponentCounts}
            onKick={onKick}
          />
        ))}
      </div>

      {/* DEDICATED TOP CENTER STAGE: Always unobstructed for Winner / Combo Banner (FLUSH / FULL HOUSE / BOMB) + Turn Spotlight & Countdown */}
      {!isLobby && introPhase === 'done' && (state.status === 'playing' || winnerCallout !== null) && (
        <div
          data-testid="top-stage-banner"
          className="relative flex flex-col items-center justify-center gap-1 shrink-0 z-30 mt-1.5 [@media(max-height:460px)]:mt-0.5 min-h-[40px] sm:min-h-[48px] [@media(max-height:460px)]:min-h-[30px]"
        >
          {winnerCallout ? (
            <div
              key={winnerCallout.key}
              data-testid="winner-callout"
              data-rank={winnerCallout.rank}
              aria-live="polite"
              className="flex items-center justify-center max-w-[92vw]"
            >
              <span
                className={`theme-action-banner inline-flex items-center gap-1.5 sm:gap-2 px-4 py-1.5 sm:px-6 sm:py-2 [@media(max-height:460px)]:px-3.5 [@media(max-height:460px)]:py-0.5 [@media(max-height:460px)]:text-xs rounded-full border-2 text-sm sm:text-xl font-black tracking-wide max-w-[92vw] anim-sticker-pop ${winnerCallout.style}`}
              >
                {winnerCallout.isFirst ? (
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5 [@media(max-height:460px)]:w-3.5 [@media(max-height:460px)]:h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Award className="w-4 h-4 sm:w-5 sm:h-5 [@media(max-height:460px)]:w-3.5 [@media(max-height:460px)]:h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{winnerCallout.text}</span>
              </span>
            </div>
          ) : sticker ? (
            <div
              key={sticker.key}
              data-testid="combo-sticker"
              aria-live="polite"
              className="flex items-center justify-center"
            >
              <span
                className={`theme-action-banner px-5 py-1.5 sm:px-7 sm:py-2 [@media(max-height:460px)]:px-4 [@media(max-height:460px)]:py-0.5 [@media(max-height:460px)]:text-base rounded-2xl border-2 text-lg sm:text-3xl font-black tracking-wider shadow-2xl anim-sticker-pop ${sticker.style}`}
              >
                {sticker.text}
              </span>
            </div>
          ) : activePlayer ? (
            <div
              data-testid="turn-spotlight"
              className={`flex items-center gap-2 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full border shrink-0 max-w-[94vw] ${
                isMyTurn
                  ? 'bg-(--accent-gold)/95 text-[#0c2118] border-yellow-100 anim-turn-pulse'
                  : 'bg-black/50 text-(--text-primary) border-white/20'
              }`}
            >
              <PlayerAvatar
                avatar={activePlayer.avatar}
                avatarUrl={activePlayer.avatarUrl}
                alt={activePlayer.nickname}
                size="xs"
                className={isMyTurn ? 'ring-[#0c2118]' : 'ring-white/30'}
              />
              <span className="text-[11px] sm:text-sm font-extrabold uppercase tracking-wide truncate max-w-[190px] sm:max-w-[260px]">
                {isMyTurn ? 'GILIRANMU!' : `Giliran ${activePlayer.nickname}`}
              </span>
              {remainingSeconds !== null && (
                <span
                  data-testid="center-countdown"
                  className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-extrabold border shrink-0 ${
                    remainingSeconds <= 5
                      ? 'bg-red-600 text-white border-red-200 anim-timer-urgent'
                      : isMyTurn
                        ? 'bg-[#0c2118] text-(--accent-gold) border-[#0c2118]'
                        : 'bg-black/60 text-(--accent-gold) border-(--accent-gold)/50'
                  }`}
                >
                  {remainingSeconds}
                </span>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* FELT TABLE ARENA: Circular Table (3, 5, 7, 9 o'clock symmetric U-shape) on Desktop & Landscape; Classic Oval on Mobile Portrait */}
      <main className="relative flex-1 min-h-0 w-full max-w-[1180px] mx-auto flex items-center justify-center my-1.5 [@media(max-height:460px)]:my-0.5 z-10">
        {/* Desktop & Mobile-Landscape Wide Oval Table with 3D Upward Perspective Tilt (Design System §2.1: uniform visual clearance incl. 12px 3D rail skirt) */}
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
            {
              seatIdx: 0,
              clockLabel: '3' as const,
              side: 'right' as const,
              pos: 'left-[calc(100%+33px)] top-1/2 -translate-y-1/2 [@media(max-height:460px)]:left-[calc(100%+18px)] [@media(max-height:460px)]:top-[26%]',
            },
            {
              seatIdx: 1,
              clockLabel: '5' as const,
              side: 'right' as const,
              pos: 'left-[70%] top-[calc(96%+26px)] [@media(max-height:460px)]:left-[70%] [@media(max-height:460px)]:top-[calc(94%+14px)]',
            },
            {
              seatIdx: 2,
              clockLabel: '7' as const,
              side: 'left' as const,
              pos: 'right-[70%] top-[calc(96%+26px)] [@media(max-height:460px)]:right-[70%] [@media(max-height:460px)]:top-[calc(94%+14px)]',
            },
            {
              seatIdx: 3,
              clockLabel: '9' as const,
              side: 'left' as const,
              pos: 'right-[calc(100%+33px)] top-1/2 -translate-y-1/2 [@media(max-height:460px)]:right-[calc(100%+18px)] [@media(max-height:460px)]:top-[26%]',
            },
          ].map(({ seatIdx, clockLabel, side, pos }) => {
            const p = state.players.find((pl) => pl.seatIndex === seatIdx);
            const isSeatMe = Boolean(p && !isSpectator && p.id === state.myPlayerId);
            return (
              <div key={clockLabel} className={`absolute ${pos} z-20`}>
                <TableRimSeat
                  player={p}
                  seatNumber={seatIdx + 1}
                  clockLabel={clockLabel}
                  side={side}
                  isMe={isSeatMe}
                  isLobby={isLobby}
                  isHostViewer={isHost}
                  isActive={Boolean(p && !isLobby && !isIntro && state.currentTurnSeat === p.seatIndex)}
                  isController={Boolean(p && controllerSeat !== null && controllerSeat === p.seatIndex)}
                  isDevMode={isDevMode}
                  remainingSeconds={remainingSeconds}
                  emote={p ? activeEmotes[p.seatIndex] : undefined}
                  inVoice={Boolean(p && voice.voicePeerIds.includes(p.id))}
                  isSpeaking={Boolean(p && voice.speakingPeers[p.id])}
                  isPeerMuted={Boolean(p && voice.mutedPeers[p.id])}
                  onTogglePeerMute={voice.togglePeerMute}
                  busy={busy}
                  hideCount={hideOpponentCounts}
                  onKick={onKick}
                />
              </div>
            );
          })}
        </div>

        {/* Center Upright Table Content (Absolute inside oval on Desktop/Landscape; full oval on Mobile Portrait) */}
        <section
          aria-label="Area tengah meja"
          className="relative md:absolute md:inset-auto w-full h-full max-h-[340px] md:w-[412px] md:h-[208px] lg:w-[546px] lg:h-[260px] md:-translate-y-2.5 lg:-translate-y-3 [@media(max-height:460px)]:translate-y-0 [@media(max-height:460px)]:absolute [@media(max-height:460px)]:w-[248px] [@media(max-height:460px)]:h-[124px] rounded-[32px] md:rounded-full [@media(max-height:460px)]:rounded-full flex flex-col items-center justify-center gap-1.5 px-3 py-2 text-center z-10 overflow-hidden md:overflow-visible [@media(max-height:460px)]:overflow-visible"
        >
          <div
            aria-hidden="true"
            className="md:hidden [@media(max-height:460px)]:hidden pointer-events-none absolute inset-0 casino-table-surface casino-table-mobile rounded-[32px] -z-10"
          />
          {/* 1) WAITING / LOBBY LANGSUNG DI MEJA HIJAU */}
          {isLobby && (
            <div className="flex flex-col items-center justify-center gap-2 sm:gap-3 max-w-sm w-full px-1">
              <div className="space-y-0.5 [@media(max-height:460px)]:hidden">
                <p className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-(--accent-gold) font-semibold">
                  Meja Big Two
                </p>
                <p className="text-lg sm:text-2xl font-extrabold tracking-[0.22em]">
                  {state.roomCode}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void copyText(state.roomCode, 'Kode ruangan')}
                  className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold bg-(--accent-gold-soft) text-(--accent-gold) border border-(--accent-gold)/40 hover:bg-(--accent-gold)/25 transition"
                >
                  Salin Kode
                </button>
                <button
                  type="button"
                  onClick={() => void copyText(inviteUrl, 'Link undangan')}
                  className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold bg-white/10 text-(--text-primary) border border-white/20 hover:bg-white/15 transition"
                >
                  Salin Link
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 [@media(max-height:460px)]:hidden">
                <div className="flex items-center gap-1">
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
                            ? 'bg-(--accent-gold) text-[#0c2118] border-(--accent-gold)'
                            : 'bg-black/25 text-(--text-muted) border-white/15 hover:bg-white/10 disabled:opacity-65'
                        }`}
                      >
                        <span className="sm:hidden">{opt.shortLabel}</span>
                        <span className="hidden sm:inline">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center rounded-md border border-white/15 overflow-hidden bg-black/25">
                  <button
                    type="button"
                    disabled={!isHost || busy}
                    onClick={() => void onUpdateVisibility(false)}
                    className={`px-2 py-0.5 text-[10px] sm:text-xs font-semibold transition ${
                      !state.isPublic
                        ? 'bg-white/20 text-(--text-primary)'
                        : 'text-(--text-muted) hover:bg-white/10 disabled:opacity-65'
                    }`}
                  >
                    Privat
                  </button>
                  <button
                    type="button"
                    disabled={!isHost || busy}
                    onClick={() => void onUpdateVisibility(true)}
                    className={`px-2 py-0.5 text-[10px] sm:text-xs font-semibold transition ${
                      state.isPublic
                        ? 'bg-emerald-500 text-[#072116]'
                        : 'text-(--text-muted) hover:bg-white/10 disabled:opacity-65'
                    }`}
                  >
                    Publik
                  </button>
                </div>
              </div>

              {isHost ? (
                <div className="flex flex-col items-center gap-1.5 w-full max-w-[230px]">
                  {playerCount < MAX_PLAYERS && (
                    <button
                      type="button"
                      data-testid="add-bot-btn"
                      disabled={busy}
                      onClick={() => void onFillBots()}
                      className="w-full px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold bg-emerald-600/80 hover:bg-emerald-500 text-white border border-emerald-300/35 disabled:opacity-45 transition"
                    >
                      + Tambah Bot
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!canStart}
                    onClick={() => void onStart()}
                    className="w-full px-4 py-2 sm:py-2.5 [@media(max-height:460px)]:px-2 [@media(max-height:460px)]:py-1.5 [@media(max-height:460px)]:text-[10px] [@media(max-height:460px)]:leading-tight [@media(max-height:460px)]:max-w-[132px] rounded-xl text-xs sm:text-sm font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-45 disabled:cursor-not-allowed transition shadow-lg"
                  >
                    {playerCount < MAX_PLAYERS
                      ? `Menunggu Pemain (${playerCount}/${MAX_PLAYERS})`
                      : 'Mulai Permainan'}
                  </button>
                </div>
              ) : (
                <p className="text-[11px] sm:text-xs font-semibold text-(--text-muted) px-3 py-1.5 rounded-lg bg-black/25 border border-white/10">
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
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-black/40 border-2 border-(--accent-gold) flex items-center justify-center shadow-[0_0_28px_rgba(212,175,55,0.45)]">
                <span
                  key={countdownSeconds ?? 0}
                  className="text-4xl sm:text-5xl font-extrabold text-(--accent-gold) anim-countdown-pop"
                >
                  {countdownSeconds ?? 1}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-(--text-primary) mt-1">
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
              <p className="text-xs sm:text-sm font-bold text-(--accent-gold) tracking-wide">
                Mengocok kartu...
              </p>
            </div>
          )}

          {/* 4) CENTER DECK DURING DEAL */}
          {!isLobby && introPhase === 'deal' && (
            <div data-testid="deal-overlay" className="flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-[68px] sm:w-14 sm:h-[82px] rounded-lg card-back" />
              <p className="text-xs sm:text-sm font-bold text-(--accent-gold)">
                Membagikan 13 kartu...
              </p>
            </div>
          )}

          {/* 5) ACTIVE PLAY CENTER: PERSISTENT SCATTERED PILE (clean, never obscured by combo banner!) */}
          {!isLobby && introPhase === 'done' && (
            <>
              {state.tablePile.length > 0 ? (
                <div className="flex flex-col items-center justify-center gap-1.5 w-full">
                  <div
                    data-testid="table-pile"
                    className="relative flex items-center justify-center min-h-[104px] sm:min-h-[132px] [@media(max-height:460px)]:min-h-[68px] w-full"
                  >
                    {state.tablePile.map((play, idx) => {
                      const isLatest = idx === state.tablePile.length - 1;
                      const playKey = `${state.roundNumber}-${idx}-${play.seatIndex}-${play.cards.map(cardId).join(',')}`;
                      const offset = (play.seatIndex - state.mySeatIndex + MAX_PLAYERS) % MAX_PLAYERS;
                      const dirAnim = isLatest
                        ? offset === 0
                          ? 'anim-play-from-bottom'
                          : offset === 1 || offset === 2
                            ? 'anim-play-from-left'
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
                    <div className="z-30 flex flex-col items-center gap-0.5 mt-0.5 [@media(max-height:460px)]:flex-row [@media(max-height:460px)]:gap-2 [@media(max-height:460px)]:mt-0">
                      <div className="flex items-center gap-1.5">
                        {state.lastPlay.wasBomb && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-red-600 text-white shadow">
                            BOMB!
                          </span>
                        )}
                        <p className="text-xs sm:text-sm font-extrabold text-(--accent-gold)">
                          {state.lastPlay.comboLabel}
                        </p>
                      </div>
                      <p className="text-[10px] sm:text-xs text-(--text-muted)">
                        oleh {state.lastPlay.playerNickname}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-1 px-2">
                  <p className="text-sm sm:text-base font-bold text-(--accent-gold)">
                    {state.mustIncludeThreeDiamond ? 'Pembuka Wajib 3♦' : 'Bebas Jalan'}
                  </p>
                  <p className="text-[11px] sm:text-xs text-(--text-muted) max-w-[230px]">
                    {isMyTurn
                      ? state.mustIncludeThreeDiamond
                        ? 'Pilih kombinasi kartu yang mengandung 3♦.'
                        : 'Keluarkan kombinasi kartu apa saja.'
                      : 'Menunggu pemain jalan duluan.'}
                  </p>
                </div>
              )}

              {state.lastActionText && (
                <p className="z-30 mt-0.5 px-2.5 py-0.5 rounded-full bg-black/35 text-[10px] sm:text-[11px] text-(--text-muted) max-w-[92%] truncate [@media(max-height:460px)]:hidden">
                  {state.lastActionText}
                </p>
              )}
            </>
          )}
        </section>
      </main>

      {/* Bottom Player Area */}
      <footer className="relative shrink-0 flex flex-col gap-1.5 sm:gap-2 pb-1 z-20">
        {myEmote && <EmoteBubble emote={myEmote} placement="above" />}

        {isSpectator ? (
          <div
            data-testid="spectator-footer"
            className="w-full max-w-lg mx-auto py-2.5 px-4 rounded-2xl bg-sky-950/55 border border-sky-400/35 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {bottomPlayer && (
                <PlayerAvatar
                  avatar={bottomPlayer.avatar}
                  avatarUrl={bottomPlayer.avatarUrl}
                  alt={bottomPlayer.nickname}
                  size="sm"
                  className="ring-sky-400/70"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-sky-100 truncate">
                  {bottomPlayer ? `${bottomPlayer.nickname} (${bottomPlayer.cardCount} kartu)` : 'Mode Menonton'}
                </p>
                <p className="text-[11px] text-sky-200/75 truncate">
                  Menonton meja publik • Kartu tangan pemain disembunyikan
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void onLeave()}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 shrink-0"
            >
              Keluar
            </button>
          </div>
        ) : isLobby || introPhase === 'countdown' || introPhase === 'shuffle' ? (
          <div className="md:hidden [@media(max-height:460px)]:hidden w-full max-w-md mx-auto py-2.5 px-4 rounded-2xl bg-black/35 border border-(--accent-gold)/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <PlayerAvatar
                avatar={me?.avatar}
                avatarUrl={me?.avatarUrl}
                alt={me?.nickname ?? 'Kamu'}
                size="md"
                className="ring-(--accent-gold)"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{me?.nickname ?? 'Kamu'}</p>
                <p className="text-[11px] text-(--text-muted)">
                  Kursi {state.mySeatIndex + 1}
                  {isHost ? ' • Host' : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-semibold text-(--accent-gold)">
                {isLobby
                  ? 'Menunggu mulai'
                  : introPhase === 'countdown'
                    ? 'Bersiap...'
                    : 'Mengocok...'}
              </span>
            </div>
          </div>
        ) : iFinished ? (
          (() => {
            const myBadge = getRankBadge(state.myFinishRank ?? 1);
            return (
              <div
                data-testid="spectate-bar"
                className="relative w-full max-w-md mx-auto py-2.5 px-4 rounded-2xl bg-amber-500/15 border border-(--accent-gold)/50 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlayerAvatar
                    avatar={me?.avatar}
                    avatarUrl={me?.avatarUrl}
                    alt={me?.nickname ?? 'Kamu'}
                    size="sm"
                    className="ring-(--accent-gold)"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-extrabold text-(--accent-gold)">
                        Kamu Finis
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-black leading-none border ${myBadge.badgeClass}`}>
                        {myBadge.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-(--text-muted)">
                      Menunggu pemain lain menghabiskan kartunya...
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {renderEmoteControl('right')}
                  <button
                    type="button"
                    onClick={() => void onLeave()}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 transition shrink-0"
                  >
                    Keluar
                  </button>
                </div>
              </div>
            );
          })()
        ) : (
          <>
            {/* Turn status + my avatar + sort + live combo preview (RIGHT on Desktop — Design System §2.2) */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-1.5 md:gap-2.5 px-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="relative shrink-0 md:hidden [@media(max-height:460px)]:hidden">
                  <PlayerAvatar
                    avatar={me?.avatar}
                    avatarUrl={me?.avatarUrl}
                    alt={me?.nickname ?? 'Kamu'}
                    size="xs"
                    className={
                      voice.speakingPeers[state.myPlayerId]
                        ? 'ring-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.95)]'
                        : isMyTurn
                          ? 'ring-(--accent-gold)'
                          : 'ring-white/25'
                    }
                  />
                  <span
                    aria-hidden="true"
                    className="theme-avatar-frame pointer-events-none absolute -inset-1 z-10"
                  />
                  {controllerSeat === state.mySeatIndex && (
                    <span
                      title="Kamu pegang kendali meja"
                      aria-label="Kamu pegang kendali meja"
                      className="absolute -top-2 -left-1 text-(--accent-gold)"
                    >
                      <Crown className="w-3 h-3 fill-current" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <span
                  data-testid="turn-status-pill"
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    isMyTurn
                      ? 'bg-(--accent-gold) text-[#0c2118]'
                      : 'bg-black/35 text-(--text-muted)'
                  }`}
                >
                  {introPhase === 'deal'
                    ? MESSAGES.table.dealing
                    : isMyTurn
                      ? `${MESSAGES.table.yourTurn}${remainingSeconds !== null ? ` • ${remainingSeconds}d` : ''}`
                      : MESSAGES.table.waitingTurn}
                </span>
                {preview && !isIntro ? (
                  <span
                    data-testid="combo-preview"
                    className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold truncate max-w-[165px] sm:max-w-none ${
                      preview.ok
                        ? preview.isBomb
                          ? 'bg-red-600/90 text-white'
                          : isRecommendationActive
                            ? 'bg-emerald-500/90 text-[#052014] border border-emerald-200/70'
                            : 'bg-emerald-600/80 text-white'
                        : 'bg-amber-900/80 text-amber-200 border border-amber-400/35'
                    }`}
                  >
                    {isRecommendationActive ? `Saran: ${preview.label}` : preview.label}
                  </span>
                ) : recommendationEnabled && isMyTurn && !isIntro && recommendedIds.length === 0 ? (
                  <span
                    data-testid="pass-hint"
                    className="px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold bg-black/45 text-amber-200 border border-amber-400/30 truncate max-w-[165px] sm:max-w-none"
                  >
                    Tidak ada kartu lebih kuat • Pass
                  </span>
                ) : sortMode === 'combo' && multiComboLabels.length > 0 ? (
                  <span
                    data-testid="combo-sort-summary"
                    className="px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold bg-black/45 text-(--accent-gold) border border-(--accent-gold)/35 truncate max-w-[180px] sm:max-w-[360px]"
                    title={multiComboLabels.join(' • ')}
                  >
                    {multiComboLabels.join(' • ')}
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-1">
                {recommendationEnabled && isMyTurn && !isIntro && recommendedIds.length > 0 && !isRecommendationActive && (
                  <button
                    type="button"
                    data-testid="hint-btn"
                    onClick={applyRecommendation}
                    className="px-2 py-1 rounded-md text-[10px] sm:text-xs font-bold bg-emerald-600/80 hover:bg-emerald-500 text-white border border-emerald-300/40 transition"
                  >
                    {MESSAGES.table.hintButton}
                  </button>
                )}
                <button
                  type="button"
                  data-testid="sort-mode-btn"
                  onClick={() =>
                    setSortMode((m) => (m === 'rank' ? 'suit' : m === 'suit' ? 'combo' : 'rank'))
                  }
                  className="px-2 py-1 rounded-md text-[10px] sm:text-xs font-semibold bg-black/35 hover:bg-black/50 border border-white/15 transition"
                >
                  {MESSAGES.table.sortPrefix}{' '}
                  {sortMode === 'rank'
                    ? MESSAGES.table.sortRank
                    : sortMode === 'suit'
                      ? MESSAGES.table.sortSuit
                      : MESSAGES.table.sortCombo}
                </button>
                {validSelectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIds([]);
                      setIsRecommendationActive(false);
                    }}
                    className="px-2 py-1 rounded-md text-[10px] sm:text-xs font-semibold bg-black/35 hover:bg-black/50 border border-white/15 transition"
                  >
                    {MESSAGES.table.cancelSelect}
                  </button>
                )}
              </div>
            </div>

            {/* 13-Card Hand Tray: 48px + 12*24px = 336px -> fits inside 360px phone with zero overflow */}
            <div
              data-testid="hand-tray"
              className="w-full pt-4 pb-1 [@media(max-height:460px)]:pt-1 [@media(max-height:460px)]:pb-0 flex items-end justify-center"
            >
              {myHand.map((card, i) => {
                const id = cardId(card);
                const isChosen = validSelectedIds.includes(id);
                const isGroupStart = sortMode === 'combo' && comboGroupStartIds.has(id);
                return (
                  <div
                    key={id}
                    className={`${
                      i > 0
                        ? isGroupStart
                          ? '-ml-[24px] sm:-ml-[24px] md:-ml-[16px]'
                          : '-ml-[24px] sm:-ml-[26px] md:-ml-[28px]'
                        : ''
                    } ${introPhase === 'deal' ? 'anim-card-deal-in' : ''}`}
                    style={introPhase === 'deal' ? { animationDelay: `${i * 110}ms` } : undefined}
                  >
                    <PlayingCard
                      card={card}
                      size="hand"
                      selected={isChosen && !isRecommendationActive}
                      recommended={isChosen && isRecommendationActive}
                      onClick={() => toggleCard(card)}
                    />
                  </div>
                );
              })}
            </div>

            {/* Bottom Ergonomic Action Bar + Taunt Sticker Picker */}
            <div className="relative flex items-center justify-center gap-2 max-w-md w-full mx-auto">
              {renderEmoteControl('left')}

              <button
                type="button"
                disabled={!canPass}
                onClick={() => void handlePass()}
                className="w-[90px] sm:w-[120px] py-2.5 [@media(max-height:460px)]:py-1.5 rounded-xl text-sm font-bold bg-white/10 hover:bg-white/20 border border-white/20 disabled:opacity-35 disabled:cursor-not-allowed transition"
              >
                Pass
              </button>
              <button
                type="button"
                disabled={!canPlay}
                onClick={() => void handlePlay()}
                className="flex-1 py-2.5 [@media(max-height:460px)]:py-1.5 rounded-xl text-sm font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-35 disabled:cursor-not-allowed transition shadow-lg"
              >
                Keluarkan Kartu{selectedCards.length > 0 ? ` (${selectedCards.length})` : ''}
              </button>
            </div>
          </>
        )}
      </footer>

      {state.status === 'finished' && !isSpectator && (
        <RoundResultModal
          state={state}
          cloudStats={cloudStats}
          activeThemeId={activeThemeId}
          shopItems={shopItems}
          busy={busy}
          onRematch={onStart}
          onReady={onRematchReady}
          onLeave={onLeave}
        />
      )}
    </div>
  );
}
