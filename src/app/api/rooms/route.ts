import { assertNotBanned, getAuthenticatedUser, getOrCreateProfile } from '@/lib/account/server';
import { getSiteSettings } from '@/lib/cms/server';
import { getAppMode } from '@/lib/config/appMode';
import { isServerLoginRequired } from '@/lib/config/authFlags';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
import type { RoomState } from '@/lib/games/capsa-banting/types';
import { DEFAULT_THEME_ID } from '@/lib/shop/catalog';
import { sanitizeAvatarId } from '@/lib/social/catalog';
import {
  createPlayerIdentity,
  createRoom,
  generateRoomCode,
  jsonNoStore,
  listPublicRoomsPaginated,
  validateEntryStake,
  validateGameType,
  validateNickname,
  validateTurnTimer,
} from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const offsetRaw = Number(searchParams.get('offset') ?? '0');
    const limitRaw = Number(searchParams.get('limit') ?? '10');
    const offset = Number.isFinite(offsetRaw) ? Math.max(0, Math.floor(offsetRaw)) : 0;
    const limit = Number.isFinite(limitRaw) ? Math.min(50, Math.max(1, Math.floor(limitRaw))) : 10;

    const settings = await getSiteSettings();
    const result = await listPublicRoomsPaginated({
      offset,
      limit,
      includeSpectatable: settings.spectateEnabled,
    });
    return jsonNoStore({ ...result, spectateEnabled: settings.spectateEnabled });
  } catch (err) {
    console.error('[GET /api/rooms]', err);
    return jsonNoStore({ error: 'Gagal memuat daftar ruangan aktif.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const authUser = await getAuthenticatedUser(request);
    if (isServerLoginRequired() && !authUser) {
      return jsonNoStore(
        { error: 'Silakan masuk dengan akun Google terlebih dahulu untuk membuat ruangan.' },
        401,
      );
    }

    const nickCheck = validateNickname(body.nickname);
    if (!nickCheck.ok) {
      return jsonNoStore({ error: nickCheck.error }, 400);
    }

    const gameType = validateGameType(body.gameType);
    const turnTimerSeconds = validateTurnTimer(body.turnTimerSeconds);
    const isPublic = body.isPublic === true;
    const entryStake = isPublic ? validateEntryStake(body.entryStake) : 0;
    const profile = authUser ? await getOrCreateProfile(authUser).catch(() => null) : null;

    const banCheck = assertNotBanned(profile);
    if (!banCheck.ok) {
      return jsonNoStore({ error: banCheck.error, code: 'ACCOUNT_BANNED' }, banCheck.status);
    }

    if (isPublic && entryStake > 0 && profile && profile.coins < entryStake) {
      return jsonNoStore(
        {
          error: `Saldo FeltCoins belum cukup untuk pool meja ${entryStake.toLocaleString('id-ID')} koin (saldo kamu: ${profile.coins.toLocaleString('id-ID')}). Tonton iklan singkat untuk isi +100 koin gratis!`,
          code: 'INSUFFICIENT_COINS',
          requiredCoins: entryStake,
          currentCoins: profile.coins,
        },
        402,
      );
    }

    const settings = await getSiteSettings();
    if (settings.maintenanceMode && profile?.role !== 'admin') {
      return jsonNoStore(
        { error: 'Server sedang dalam pemeliharaan sementara. Coba lagi sebentar ya.' },
        503,
      );
    }
    if (!settings.enabledGames[gameType] && profile?.role !== 'admin') {
      return jsonNoStore(
        { error: 'Mode permainan ini sedang dinonaktifkan sementara oleh Admin.' },
        403,
      );
    }
    const avatar =
      body.avatar !== undefined
        ? sanitizeAvatarId(body.avatar)
        : profile?.avatarPreset ?? sanitizeAvatarId(body.avatar);
    const avatarUrl = profile?.avatarUrl ?? null;
    const roomTheme = profile?.equippedTheme ?? DEFAULT_THEME_ID;
    const hostIsVip = Boolean(profile?.isVip);
    const identity = createPlayerIdentity();
    const now = Date.now();

    let created: RoomState | null = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const roomCode = generateRoomCode();
      const draft: RoomState = {
        roomCode,
        gameType,
        isPublic,
        entryStake,
        roomTheme,
        hostIsVip,
        status: 'lobby',
        version: 1,
        turnTimerSeconds,
        roundNumber: 0,
        players: [
          {
            id: identity.id,
            token: identity.token,
            ...(authUser ? { userId: authUser.id } : {}),
            nickname: nickCheck.nickname,
            avatar,
            ...(avatarUrl ? { avatarUrl } : {}),
            ...(hostIsVip ? { isVip: true } : {}),
            ...(profile?.equippedBombFx ? { equippedBombFx: profile.equippedBombFx } : {}),
            seatIndex: 0,
            isHost: true,
            isConnected: true,
            joinedAt: now,
            lastSeenAt: now,
            hand: [],
          },
        ],
        currentTurnSeat: null,
        turnExpiresAt: null,
        countdownEndsAt: null,
        mustIncludeThreeDiamond: false,
        isFreeTurn: false,
        passedSeats: [],
        lastPlay: null,
        tablePile: [],
        finishOrder: [],
        rematchReadyIds: [],
        winnerId: null,
        winnerSeat: null,
        previousRoundPlayerIds: [],
        previousWinnerId: null,
        lastRoundUsedPreviousWinner: false,
        lastActionText: `${nickCheck.nickname} membuat ruangan. Menunggu 3 pemain lainnya.`,
        createdAt: now,
        updatedAt: now,
      };
      try {
        created = await createRoom(draft);
        break;
      } catch (err) {
        if (err instanceof Error && err.message === 'CONFLICT') continue;
        throw err;
      }
    }

    if (!created) {
      return jsonNoStore({ error: 'Gagal membuat kode ruangan baru. Silakan coba lagi.' }, 500);
    }

    const state = sanitizeRoomForPlayer(created, identity.id, Date.now(), getAppMode());
    return jsonNoStore(
      {
        roomCode: created.roomCode,
        playerId: identity.id,
        playerToken: identity.token,
        state,
      },
      201,
    );
  } catch (err) {
    console.error('[POST /api/rooms]', err);
    return jsonNoStore({ error: 'Tidak bisa membuat ruangan saat ini. Silakan coba lagi.' }, 500);
  }
}
