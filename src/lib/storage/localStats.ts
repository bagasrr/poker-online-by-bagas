import type { GameType } from '@/lib/games/capsa-banting/types';
import {
  type AvatarId,
  DEFAULT_AVATAR_ID,
  sanitizeAvatarId,
  sanitizeFavoriteEmotes,
} from '@/lib/social/catalog';

export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
  currentStreak: number;
  bestStreak: number;
  updatedAt: string;
}

export interface LocalStatsV1 {
  version: 1;
  nickname: string;
  avatar: AvatarId;
  theme: 'classic-green';
  byGame: Partial<Record<GameType, GameStats>>;
  recordedRounds: string[];
}

export interface RoomSession {
  playerId: string;
  playerToken: string;
}

const STATS_KEY = 'poker_online_stats_v1';
const MAX_RECORDED_ROUNDS = 50;

function emptyGameStats(): GameStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    winRate: 0,
    currentStreak: 0,
    bestStreak: 0,
    updatedAt: new Date().toISOString(),
  };
}

function defaultStore(): LocalStatsV1 {
  return {
    version: 1,
    nickname: '',
    avatar: DEFAULT_AVATAR_ID,
    theme: 'classic-green',
    byGame: {
      'capsa-banting': emptyGameStats(),
    },
    recordedRounds: [],
  };
}

export function loadLocalStats(): LocalStatsV1 {
  if (typeof window === 'undefined') return defaultStore();
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return defaultStore();
    const parsed = JSON.parse(raw) as Partial<LocalStatsV1>;
    if (parsed.version !== 1) return defaultStore();
    return {
      version: 1,
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
      avatar: sanitizeAvatarId(parsed.avatar),
      theme: 'classic-green',
      byGame: {
        'capsa-banting': {
          ...emptyGameStats(),
          ...(parsed.byGame?.['capsa-banting'] ?? {}),
        },
      },
      recordedRounds: Array.isArray(parsed.recordedRounds)
        ? parsed.recordedRounds.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return defaultStore();
  }
}

function saveLocalStats(next: LocalStatsV1): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedNickname(): string {
  return loadLocalStats().nickname;
}

export function saveNickname(nickname: string): void {
  const current = loadLocalStats();
  saveLocalStats({ ...current, nickname: nickname.trim().slice(0, 18) });
}

export function getSavedAvatar(): AvatarId {
  return loadLocalStats().avatar;
}

export function saveAvatar(avatar: AvatarId): void {
  const current = loadLocalStats();
  saveLocalStats({ ...current, avatar: sanitizeAvatarId(avatar) });
}

export function getGameStats(gameType: GameType = 'capsa-banting'): GameStats {
  return loadLocalStats().byGame[gameType] ?? emptyGameStats();
}

export function recordRoundResult(
  gameType: GameType,
  roundKey: string,
  didWin: boolean,
): { stats: GameStats; recorded: boolean } {
  const current = loadLocalStats();
  if (current.recordedRounds.includes(roundKey)) {
    return {
      stats: current.byGame[gameType] ?? emptyGameStats(),
      recorded: false,
    };
  }

  const prev = current.byGame[gameType] ?? emptyGameStats();
  const gamesPlayed = prev.gamesPlayed + 1;
  const gamesWon = prev.gamesWon + (didWin ? 1 : 0);
  const currentStreak = didWin ? prev.currentStreak + 1 : 0;
  const bestStreak = Math.max(prev.bestStreak, currentStreak);
  const winRate = Math.round((gamesWon / gamesPlayed) * 10000) / 100;

  const updated: GameStats = {
    gamesPlayed,
    gamesWon,
    winRate,
    currentStreak,
    bestStreak,
    updatedAt: new Date().toISOString(),
  };

  const recordedRounds = [...current.recordedRounds, roundKey].slice(-MAX_RECORDED_ROUNDS);

  saveLocalStats({
    ...current,
    byGame: {
      ...current.byGame,
      [gameType]: updated,
    },
    recordedRounds,
  });

  return { stats: updated, recorded: true };
}

export function resetGameStats(gameType: GameType = 'capsa-banting'): GameStats {
  const current = loadLocalStats();
  const fresh = emptyGameStats();
  saveLocalStats({
    ...current,
    byGame: {
      ...current.byGame,
      [gameType]: fresh,
    },
    recordedRounds: [],
  });
  return fresh;
}

function sessionKey(roomCode: string): string {
  return `poker_online_session_${roomCode.trim().toUpperCase()}`;
}

export function saveRoomSession(roomCode: string, session: RoomSession): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(sessionKey(roomCode), JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadRoomSession(roomCode: string): RoomSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(sessionKey(roomCode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RoomSession>;
    if (typeof parsed.playerId === 'string' && typeof parsed.playerToken === 'string') {
      return { playerId: parsed.playerId, playerToken: parsed.playerToken };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearRoomSession(roomCode: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(sessionKey(roomCode));
  } catch {
    // Ignore
  }
}

// Guest fallback + instant local mirror for favorite emote order (synced to public.profiles.favorite_emotes when signed in).
const FAVORITE_EMOTES_KEY = 'poker_online_fav_emotes_v1';
export const FAVORITE_EMOTES_EVENT = 'feltcrew:fav-emotes-changed';

export function getFavoriteEmoteIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_EMOTES_KEY);
    if (!raw) return [];
    return sanitizeFavoriteEmotes(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveFavoriteEmoteIds(ids: readonly string[]): string[] {
  const clean = sanitizeFavoriteEmotes(ids);
  if (typeof window === 'undefined') return clean;
  try {
    window.localStorage.setItem(FAVORITE_EMOTES_KEY, JSON.stringify(clean));
    window.dispatchEvent(new Event(FAVORITE_EMOTES_EVENT));
  } catch {
    // Ignore storage quota errors
  }
  return clean;
}

export function toggleFavoriteEmoteId(emoteId: string): string[] {
  const clean = emoteId.trim();
  if (!clean || typeof window === 'undefined') return getFavoriteEmoteIds();
  const current = getFavoriteEmoteIds();
  const next = current.includes(clean)
    ? current.filter((id) => id !== clean)
    : [clean, ...current];
  return saveFavoriteEmoteIds(next);
}
