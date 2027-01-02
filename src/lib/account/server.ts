import {
  type AdRefillState,
  advanceDailyQuests,
  computeRoundReward,
  type DailyQuestsState,
  getJakartaDayKey,
  normalizeAdRefills,
  normalizeDailyQuests,
} from '@/lib/economy/feltcoins';
import type { GameType, RoomState } from '@/lib/games/capsa-banting/types';
import {
  type BombFxId,
  DEFAULT_BOMB_FX_ID,
  DEFAULT_THEME_ID,
  isClubPassActive,
  sanitizeBombFx,
  sanitizeTableTheme,
  type TableThemeId,
} from '@/lib/shop/catalog';
import {
  type AvatarId,
  DEFAULT_AVATAR_ID,
  sanitizeAvatarId,
  sanitizeFavoriteEmotes,
} from '@/lib/social/catalog';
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
  role: 'user' | 'admin';
  isLifetimeVip: boolean;
  coins: number;
  rankPoints: number;
  streakDays: number;
  lastDailyClaimAt: string | null;
  dailyQuests: DailyQuestsState;
  equippedTheme: TableThemeId;
  equippedBombFx: BombFxId;
  clubPassUntil: string | null;
  isVip: boolean;
  isBanned: boolean;
  bannedReason: string | null;
  bannedAt: string | null;
  adRefills: AdRefillState;
  favoriteEmotes: string[];
  inventory: string[];
}

export interface CloudGameStats {
  gamesPlayed: number;
  gamesWon: number;
  winRate: number;
  currentStreak: number;
  bestStreak: number;
  updatedAt: string;
}

export interface MatchHistoryPlayerSummary {
  nickname: string;
  finishRank: number;
  isBot?: boolean;
  cardCount: number;
}

export interface MatchHistoryEntry {
  id: number;
  roomCode: string;
  roundId: string;
  gameType: GameType;
  finishRank: number;
  hasBots: boolean;
  playersSummary: MatchHistoryPlayerSummary[];
  coinsDelta: number;
  rankPointsDelta: number;
  playedAt: string;
}

export interface LeaderboardEntry {
  position: number;
  displayName: string;
  avatarPreset: AvatarId;
  avatarUrl: string | null;
  rankPoints: number;
  coins: number;
  winRate: number;
  gamesPlayed: number;
  isVip: boolean;
}

const MAX_RECORDED_ROUNDS = 50;
const PROFILE_SELECT =
  'user_id, display_name, avatar_preset, avatar_url, migrated_local_stats, role, is_lifetime_vip, coins, rank_points, streak_days, last_daily_claim_at, daily_quests, equipped_theme, equipped_bomb_fx, club_pass_until, is_banned, banned_reason, banned_at, ad_refills, favorite_emotes';

/**
 * Pure guard that blocks banned users across player/social/shop APIs.
 */
export function assertNotBanned(
  profile: Pick<UserProfile, 'isBanned' | 'bannedReason'> | null | undefined,
): { ok: true } | { ok: false; status: 403; error: string } {
  if (!profile?.isBanned) return { ok: true };
  const reason = profile.bannedReason?.trim();
  return {
    ok: false,
    status: 403,
    error: reason
      ? `Akun kamu sedang dibatasi oleh Admin FeltCrew. Alasan: ${reason}`
      : 'Akun kamu sedang dibatasi sementara oleh Admin FeltCrew. Hubungi pengelola melalui halaman Tentang jika butuh bantuan.',
  };
}

/**
 * Lightweight ban check for seated actions that only carry a room player's userId.
 */
export async function isUserBannedById(userId: string | undefined): Promise<{
  banned: boolean;
  reason: string | null;
}> {
  if (!userId) return { banned: false, reason: null };
  const supabase = getSupabaseServerClient();
  if (!supabase) return { banned: false, reason: null };
  const { data } = await supabase
    .from('profiles')
    .select('is_banned, banned_reason')
    .eq('user_id', userId)
    .maybeSingle();
  return {
    banned: Boolean(data?.is_banned),
    reason: typeof data?.banned_reason === 'string' ? data.banned_reason : null,
  };
}

/**
 * Pure helper: only 100% human PvP matches count toward winrate & leaderboard RP.
 * Bot matches remain recorded in public.match_history with has_bots = true.
 */
export function shouldCountForWinrate(players: readonly { isBot?: boolean }[]): boolean {
  return !players.some((p) => Boolean(p.isBot));
}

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

function mapProfileRow(
  row: Record<string, unknown>,
  email: string | null,
  fallbackName: string,
  inventory: string[],
): UserProfile {
  const clubPassUntil = typeof row.club_pass_until === 'string' ? row.club_pass_until : null;
  const role: 'user' | 'admin' = row.role === 'admin' ? 'admin' : 'user';
  const isLifetimeVip = Boolean(row.is_lifetime_vip);
  const todayKey = getJakartaDayKey();
  return {
    userId: String(row.user_id),
    email,
    displayName: String(row.display_name ?? fallbackName),
    avatarPreset: sanitizeAvatarId(row.avatar_preset),
    avatarUrl: typeof row.avatar_url === 'string' ? row.avatar_url : null,
    migratedLocalStats: Boolean(row.migrated_local_stats),
    role,
    isLifetimeVip,
    coins: Math.max(0, Number(row.coins ?? 500)),
    rankPoints: Math.max(0, Number(row.rank_points ?? 0)),
    streakDays: Math.max(0, Number(row.streak_days ?? 0)),
    lastDailyClaimAt: typeof row.last_daily_claim_at === 'string' ? row.last_daily_claim_at : null,
    dailyQuests: normalizeDailyQuests(row.daily_quests, todayKey),
    equippedTheme: sanitizeTableTheme(row.equipped_theme ?? DEFAULT_THEME_ID),
    equippedBombFx: sanitizeBombFx(row.equipped_bomb_fx ?? DEFAULT_BOMB_FX_ID),
    clubPassUntil,
    isVip: isLifetimeVip || isClubPassActive(clubPassUntil),
    isBanned: Boolean(row.is_banned),
    bannedReason: typeof row.banned_reason === 'string' ? row.banned_reason : null,
    bannedAt: typeof row.banned_at === 'string' ? row.banned_at : null,
    adRefills: normalizeAdRefills(row.ad_refills, todayKey),
    favoriteEmotes: sanitizeFavoriteEmotes(row.favorite_emotes),
    inventory,
  };
}

/**
 * Strictly verifies caller is an authenticated admin using public.profiles.role
 * (NEVER trusts user-editable auth.jwt() user_metadata).
 */
export async function requireAdmin(
  request: Request,
): Promise<
  | { ok: true; user: AuthenticatedUser; profile: UserProfile }
  | { ok: false; status: 401 | 403 | 503; error: string }
> {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return { ok: false, status: 401, error: 'Silakan masuk dengan akun admin terlebih dahulu.' };
  }
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { ok: false, status: 503, error: 'Layanan database belum aktif.' };
  }
  const profile = await getOrCreateProfile(user);
  if (!profile || profile.role !== 'admin') {
    return { ok: false, status: 403, error: 'Akses khusus Admin FeltCrew.' };
  }
  return { ok: true, user, profile };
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

export async function getUserInventory(userId: string): Promise<string[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('user_inventory')
    .select('item_id')
    .eq('user_id', userId);
  return (data ?? [])
    .map((r) => (typeof r.item_id === 'string' ? r.item_id : null))
    .filter((id): id is string => Boolean(id));
}

export async function getOrCreateProfile(user: AuthenticatedUser): Promise<UserProfile | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data: existing, error: readErr } = await supabase
    .from('profiles')
    .select(PROFILE_SELECT)
    .eq('user_id', user.id)
    .maybeSingle();

  if (readErr) {
    throw new Error(`Gagal memuat profil: ${readErr.message}`);
  }

  if (existing) {
    const inventory = await getUserInventory(user.id);
    return mapProfileRow(existing as Record<string, unknown>, user.email, user.defaultDisplayName, inventory);
  }

  const { data: inserted, error: insertErr } = await supabase
    .from('profiles')
    .insert({
      user_id: user.id,
      display_name: user.defaultDisplayName,
      avatar_preset: DEFAULT_AVATAR_ID,
      avatar_url: null,
      migrated_local_stats: false,
      coins: 500,
      rank_points: 0,
      streak_days: 0,
      equipped_theme: DEFAULT_THEME_ID,
      equipped_bomb_fx: DEFAULT_BOMB_FX_ID,
    })
    .select(PROFILE_SELECT)
    .single();

  if (insertErr) {
    throw new Error(`Gagal membuat profil: ${insertErr.message}`);
  }

  return mapProfileRow(inserted as Record<string, unknown>, user.email, user.defaultDisplayName, []);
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

export async function getUserMatchHistory(userId: string, limit = 30): Promise<MatchHistoryEntry[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('match_history')
    .select(
      'id, room_code, round_id, game_type, finish_rank, has_bots, players_summary, coins_delta, rank_points_delta, played_at',
    )
    .eq('user_id', userId)
    .order('played_at', { ascending: false })
    .limit(Math.min(50, Math.max(1, limit)));

  if (error) {
    throw new Error(`Gagal memuat riwayat pertandingan: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: Number(row.id),
    roomCode: String(row.room_code),
    roundId: String(row.round_id),
    gameType: (row.game_type === 'domino-gaple' ? 'domino-gaple' : 'capsa-banting') as GameType,
    finishRank: Number(row.finish_rank),
    hasBots: Boolean(row.has_bots),
    playersSummary: Array.isArray(row.players_summary)
      ? (row.players_summary as MatchHistoryPlayerSummary[])
      : [],
    coinsDelta: Number(row.coins_delta ?? 0),
    rankPointsDelta: Number(row.rank_points_delta ?? 0),
    playedAt: String(row.played_at),
  }));
}

export async function getLeaderboard(limit = 20): Promise<LeaderboardEntry[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('profiles')
    .select('user_id, display_name, avatar_preset, avatar_url, rank_points, coins, club_pass_until, is_lifetime_vip')
    .eq('is_banned', false)
    .order('rank_points', { ascending: false })
    .order('coins', { ascending: false })
    .limit(Math.min(50, Math.max(1, limit)));

  if (error) {
    throw new Error(`Gagal memuat papan peringkat: ${error.message}`);
  }

  const rows = data ?? [];
  const userIds = rows.map((r) => String(r.user_id));
  const statsByUser = new Map<string, { played: number; won: number }>();

  if (userIds.length > 0) {
    const { data: statsRows } = await supabase
      .from('player_stats')
      .select('user_id, games_played, games_won')
      .in('user_id', userIds);
    for (const s of statsRows ?? []) {
      const uid = String(s.user_id);
      const prev = statsByUser.get(uid) ?? { played: 0, won: 0 };
      statsByUser.set(uid, {
        played: prev.played + Math.max(0, Number(s.games_played ?? 0)),
        won: prev.won + Math.max(0, Number(s.games_won ?? 0)),
      });
    }
  }

  return rows.map((row, idx) => {
    const uid = String(row.user_id);
    const agg = statsByUser.get(uid) ?? { played: 0, won: 0 };
    return {
      position: idx + 1,
      displayName: String(row.display_name ?? 'Pemain'),
      avatarPreset: sanitizeAvatarId(row.avatar_preset),
      avatarUrl: typeof row.avatar_url === 'string' ? row.avatar_url : null,
      rankPoints: Math.max(0, Number(row.rank_points ?? 0)),
      coins: Math.max(0, Number(row.coins ?? 0)),
      winRate: computeWinRate(agg.played, agg.won),
      gamesPlayed: agg.played,
      isVip:
        Boolean(row.is_lifetime_vip) ||
        isClubPassActive(typeof row.club_pass_until === 'string' ? row.club_pass_until : null),
    };
  });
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
 * Authoritatively records round outcomes in public.player_stats, public.match_history,
 * and updates FeltCoins + rank_points + daily_quests on public.profiles for all logged-in seats.
 */
export async function recordServerRoundStats(room: RoomState): Promise<void> {
  if (room.status !== 'finished' || room.roundNumber <= 0) return;
  const supabase = getSupabaseServerClient();
  if (!supabase) return;

  const authedPlayers = room.players.filter((p) => !p.isBot && Boolean(p.userId));
  if (authedPlayers.length === 0) return;

  const roundKey = `${room.roomCode}:${room.roundNumber}`;
  const nowIso = new Date().toISOString();
  const countForWinrate = shouldCountForWinrate(room.players);
  const hasBots = !countForWinrate;

  const playersSummary: MatchHistoryPlayerSummary[] = room.players
    .map((p) => {
      const idx = room.finishOrder.indexOf(p.id);
      const cardCount = p.dominoHand ? p.dominoHand.length : p.hand.length;
      return {
        nickname: p.nickname,
        finishRank: idx >= 0 ? idx + 1 : room.players.length,
        ...(p.isBot ? { isBot: true } : {}),
        cardCount,
      };
    })
    .sort((a, b) => a.finishRank - b.finishRank);

  const bombPlayerIds = new Set(
    room.tablePile.filter((entry) => entry.wasBomb).map((entry) => entry.playerId),
  );

  for (const player of authedPlayers) {
    const userId = player.userId!;
    const didWin = room.winnerId === player.id;
    const rankIdx = room.finishOrder.indexOf(player.id);
    const finishRank = rankIdx >= 0 ? rankIdx + 1 : room.players.length;

    // Fetch current profile for FeltCoins, rank points, VIP bonus & daily quests
    const { data: prof } = await supabase
      .from('profiles')
      .select('coins, rank_points, daily_quests, club_pass_until, is_lifetime_vip')
      .eq('user_id', userId)
      .maybeSingle();

    const isVip =
      Boolean(prof?.is_lifetime_vip) ||
      isClubPassActive(typeof prof?.club_pass_until === 'string' ? prof.club_pass_until : null);
    const baseReward = computeRoundReward(finishRank, {
      usedBomb: bombPlayerIds.has(player.id),
      isVip,
    });

    const potRow =
      countForWinrate && room.lastPotSettlement && (room.entryStake ?? 0) > 0
        ? room.lastPotSettlement.payouts.find((r) => r.playerId === player.id) ?? null
        : null;

    // Bot matches: keep full match record with has_bots=true, award small practice coins, DO NOT touch winrate or Rating.
    // Public stake PvP matches: contribution was escrowed at round start, so credit payout and record netDelta.
    const coinsCredit = potRow
      ? potRow.payout
      : hasBots
        ? Math.max(10, Math.round(baseReward.coinsDelta * 0.25))
        : baseReward.coinsDelta;
    const coinsDelta = potRow ? potRow.netDelta : coinsCredit;
    const rankPointsDelta = hasBots ? 0 : baseReward.rankPointsDelta;

    if (countForWinrate) {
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
          updated_at: nowIso,
        },
        { onConflict: 'user_id,game_type' },
      );

      if (prof) {
        const nextCoins = Math.max(0, Number(prof.coins ?? 500) + coinsCredit);
        const nextRp = Math.max(0, Number(prof.rank_points ?? 0) + rankPointsDelta);
        const nextQuests = advanceDailyQuests(prof.daily_quests, didWin);
        await supabase
          .from('profiles')
          .update({
            coins: nextCoins,
            rank_points: nextRp,
            daily_quests: nextQuests,
            updated_at: nowIso,
          })
          .eq('user_id', userId);
      }
    } else if (prof) {
      // Bot match idempotency: only award practice coins if this round wasn't already saved in match_history
      const { data: existingHist } = await supabase
        .from('match_history')
        .select('id')
        .eq('user_id', userId)
        .eq('round_id', roundKey)
        .maybeSingle();
      if (existingHist) continue;

      await supabase
        .from('profiles')
        .update({
          coins: Math.max(0, Number(prof.coins ?? 500)) + coinsCredit,
          updated_at: nowIso,
        })
        .eq('user_id', userId);
    }

    await supabase.from('match_history').upsert(
      {
        user_id: userId,
        room_code: room.roomCode,
        round_id: roundKey,
        game_type: room.gameType,
        finish_rank: Math.min(4, Math.max(1, finishRank)),
        has_bots: hasBots,
        players_summary: playersSummary,
        coins_delta: coinsDelta,
        rank_points_delta: rankPointsDelta,
        played_at: nowIso,
      },
      { onConflict: 'user_id,round_id', ignoreDuplicates: true },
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
