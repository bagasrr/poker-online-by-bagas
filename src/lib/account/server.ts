import type { GameType, RoomState } from '@/lib/games/capsa-banting/types';
import { type AvatarId, DEFAULT_AVATAR_ID, sanitizeAvatarId } from '@/lib/social/catalog';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  defaultDisplayName: string;
}

export interface UserProfile {
  userId: string;
  email: string | null;
  displayName: string;
  avatarPreset: AvatarId;
  avatarUrl: string | null;
  migratedLocalStats: boolean;
}

export interface CloudGameStats {
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
  currentStreak: number;
  bestStreak: number;
  updatedAt: string;
}

const MAX_RECORDED_ROUNDS = 50;

export function computeWinRate(gamesPlayed: number, gamesWon: number): number {
  if (gamesPlayed <= 0) return 0;
  return Math.round((gamesWon / gamesPlayed) * 10000) / 100;
}

export function emptyCloudStats(): CloudGameStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    winRate: 0,
    currentStreak: 0,
    bestStreak: 0,
    updatedAt: new Date().toISOString(),
  };
}

function deriveDisplayName(email: string | null, fullName: unknown): string {
  const candidate =
    typeof fullName === 'string' && fullName.trim().length >= 2
      ? fullName.trim()
      : email
        ? email.split('@')[0] ?? 'Pemain'
        : 'Pemain';
  const clean = candidate.replace(/\s+/g, ' ').trim().slice(0, 18);
  return clean.length >= 2 ? clean : 'Pemain';
}

export async function getAuthenticatedUser(request: Request): Promise<AuthenticatedUser | null> {
  const authHeader = request.headers.get('authorization')?.trim() ?? '';
  if (!authHeader.toLowerCase().startsWith('bearer ')) return null;
  const jwt = authHeader.slice(7).trim();
  if (!jwt) return null;

  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser(jwt);
  if (error || !data.user) return null;

  const meta = data.user.user_metadata as Record<string, unknown> | undefined;
  return {
    id: data.user.id,
    email: data.user.email ?? null,
    defaultDisplayName: deriveDisplayName(data.user.email ?? null, meta?.full_name ?? meta?.name),
  };
}

export async function getOrCreateProfile(user: AuthenticatedUser): Promise<UserProfile | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data: existing, error: readErr } = await supabase
    .from('profiles')
    .select('user_id, display_name, avatar_preset, avatar_url, migrated_local_stats')
    .eq('user_id', user.id)
    .maybeSingle();

  if (readErr) {
    throw new Error(`Gagal memuat profil: ${readErr.message}`);
  }

  if (existing) {
    return {
      userId: existing.user_id as string,
      email: user.email,
      displayName: String(existing.display_name ?? user.defaultDisplayName),
      avatarPreset: sanitizeAvatarId(existing.avatar_preset),
      avatarUrl: typeof existing.avatar_url === 'string' ? existing.avatar_url : null,
      migratedLocalStats: Boolean(existing.migrated_local_stats),
    };
  }

  const { data: inserted, error: insertErr } = await supabase
    .from('profiles')
    .insert({
      user_id: user.id,
      display_name: user.defaultDisplayName,
      avatar_preset: DEFAULT_AVATAR_ID,
      avatar_url: null,
      migrated_local_stats: false,
    })
    .select('user_id, display_name, avatar_preset, avatar_url, migrated_local_stats')
    .single();

  if (insertErr) {
    throw new Error(`Gagal membuat profil: ${insertErr.message}`);
  }

  return {
    userId: inserted.user_id as string,
    email: user.email,
    displayName: String(inserted.display_name),
    avatarPreset: sanitizeAvatarId(inserted.avatar_preset),
    avatarUrl: typeof inserted.avatar_url === 'string' ? inserted.avatar_url : null,
    migratedLocalStats: Boolean(inserted.migrated_local_stats),
  };
}

export async function getUserStats(
  userId: string,
  gameType: GameType = 'capsa-banting',
): Promise<CloudGameStats> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return emptyCloudStats();

  const { data, error } = await supabase
    .from('player_stats')
    .select('games_played, games_won, current_streak, best_streak, updated_at')
    .eq('user_id', userId)
    .eq('game_type', gameType)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat statistik akun: ${error.message}`);
  }
  if (!data) return emptyCloudStats();

  const gamesPlayed = Number(data.games_played ?? 0);
  const gamesWon = Number(data.games_won ?? 0);
  return {
    gamesPlayed,
    gamesWon,
    winRate: computeWinRate(gamesPlayed, gamesWon),
    currentStreak: Number(data.current_streak ?? 0),
    bestStreak: Number(data.best_streak ?? 0),
    updatedAt: String(data.updated_at ?? new Date().toISOString()),
  };
}

/**
 * Pure stats transition helper for unit-testable server-side winrate updates.
 */
export function applyRoundToStatsRow(
  prev: {
    gamesPlayed: number;
    gamesWon: number;
    currentStreak: number;
    bestStreak: number;
    recordedRounds: string[];
  },
  roundKey: string,
  didWin: boolean,
): {
  changed: boolean;
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
  recordedRounds: string[];
} {
  if (prev.recordedRounds.includes(roundKey)) {
    return {
      changed: false,
      gamesPlayed: prev.gamesPlayed,
      gamesWon: prev.gamesWon,
      currentStreak: prev.currentStreak,
      bestStreak: prev.bestStreak,
      recordedRounds: prev.recordedRounds,
    };
  }
  const gamesPlayed = prev.gamesPlayed + 1;
  const gamesWon = prev.gamesWon + (didWin ? 1 : 0);
  const currentStreak = didWin ? prev.currentStreak + 1 : 0;
  const bestStreak = Math.max(prev.bestStreak, currentStreak);
  const recordedRounds = [...prev.recordedRounds, roundKey].slice(-MAX_RECORDED_ROUNDS);
  return {
    changed: true,
    gamesPlayed,
    gamesWon,
    currentStreak,
    bestStreak,
    recordedRounds,
  };
}

/**
 * Authoritatively records round outcomes in public.player_stats for all logged-in seats.
 * Called strictly on the server when a room transitions to status === 'finished'.
 */
export async function recordServerRoundStats(room: RoomState): Promise<void> {
  if (room.status !== 'finished' || room.roundNumber <= 0) return;
  const supabase = getSupabaseServerClient();
  if (!supabase) return;

  const authedPlayers = room.players.filter((p) => !p.isBot && Boolean(p.userId));
  if (authedPlayers.length === 0) return;

  const roundKey = `${room.roomCode}:${room.roundNumber}`;

  for (const player of authedPlayers) {
    const userId = player.userId!;
    const didWin = room.winnerId === player.id;

    const { data: existing } = await supabase
      .from('player_stats')
      .select('games_played, games_won, current_streak, best_streak, recorded_rounds')
      .eq('user_id', userId)
      .eq('game_type', room.gameType)
      .maybeSingle();

    const prev = {
      gamesPlayed: Number(existing?.games_played ?? 0),
      gamesWon: Number(existing?.games_won ?? 0),
      currentStreak: Number(existing?.current_streak ?? 0),
      bestStreak: Number(existing?.best_streak ?? 0),
      recordedRounds: Array.isArray(existing?.recorded_rounds)
        ? (existing.recorded_rounds as string[])
        : [],
    };

    const next = applyRoundToStatsRow(prev, roundKey, didWin);
    if (!next.changed) continue;

    await supabase.from('player_stats').upsert(
      {
        user_id: userId,
        game_type: room.gameType,
        games_played: next.gamesPlayed,
        games_won: next.gamesWon,
        current_streak: next.currentStreak,
        best_streak: next.bestStreak,
        recorded_rounds: next.recordedRounds,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,game_type' },
    );
  }
}

export function sanitizeLocalMigrationPayload(raw: Record<string, unknown>): {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
} | null {
  const gamesPlayed = Math.floor(Number(raw.gamesPlayed ?? 0));
  const gamesWon = Math.floor(Number(raw.gamesWon ?? 0));
  const currentStreak = Math.floor(Number(raw.currentStreak ?? 0));
  const bestStreak = Math.floor(Number(raw.bestStreak ?? 0));

  if (
    !Number.isFinite(gamesPlayed) ||
    !Number.isFinite(gamesWon) ||
    gamesPlayed <= 0 ||
    gamesPlayed > 50_000 ||
    gamesWon < 0 ||
    gamesWon > gamesPlayed
  ) {
    return null;
  }

  return {
    gamesPlayed,
    gamesWon,
    currentStreak: Math.max(0, Math.min(currentStreak, gamesWon)),
    bestStreak: Math.max(0, Math.min(bestStreak, gamesWon)),
  };
}
