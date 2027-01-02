import { assertNotBanned, getAuthenticatedUser, getOrCreateProfile } from '@/lib/account/server';
import { getAppMode } from '@/lib/config/appMode';
import { isServerLoginRequired } from '@/lib/config/authFlags';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
import { MAX_PLAYERS } from '@/lib/games/capsa-banting/types';
import { sanitizeAvatarId } from '@/lib/social/catalog';
import {
  createPlayerIdentity,
  jsonNoStore,
  mutateRoom,
  validateNickname,
} from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  try {
    const { code } = await context.params;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const existingToken = typeof body.playerToken === 'string' ? body.playerToken.trim() : '';
    const authUser = await getAuthenticatedUser(request);
    if (isServerLoginRequired() && !authUser && !existingToken) {
      return jsonNoStore(
        { error: 'Silakan masuk dengan akun Google terlebih dahulu untuk bergabung ke ruangan.' },
        401,
      );
    }
    const profile = authUser ? await getOrCreateProfile(authUser).catch(() => null) : null;
    const banCheck = assertNotBanned(profile);
    if (!banCheck.ok) {
      return jsonNoStore({ error: banCheck.error, code: 'ACCOUNT_BANNED' }, banCheck.status);
    }

    let resolvedId = '';
    let resolvedToken = '';
    const now = Date.now();

    const result = await mutateRoom(code, (room) => {
      // Reconnect existing player seamlessly
      if (existingToken) {
        const existing = room.players.find((p) => p.token === existingToken);
        if (existing) {
          resolvedId = existing.id;
          resolvedToken = existing.token;
          if (existing.isConnected) {
            return { ok: true, room, changed: false };
          }
          return {
            ok: true,
            room: {
              ...room,
              version: room.version + 1,
              players: room.players.map((p) =>
                p.id === existing.id
                  ? { ...p, isConnected: true, lastSeenAt: now, disconnectedAt: undefined }
                  : p,
              ),
              lastActionText: `${existing.nickname} kembali terhubung ke meja.`,
              updatedAt: now,
            },
          };
        }
      }

      const nickCheck = validateNickname(body.nickname);
      if (!nickCheck.ok) {
        return { ok: false, status: 400, error: nickCheck.error };
      }

      if (room.status !== 'lobby') {
        return {
          ok: false,
          status: 409,
          error: 'Permainan sedang berlangsung. Tunggu ronde selesai atau buat ruangan baru.',
        };
      }

      if (room.players.length >= MAX_PLAYERS) {
        return {
          ok: false,
          status: 409,
          error: 'Ruangan sudah penuh (4/4 pemain).',
        };
      }

      const requiredCoins = room.isPublic ? (room.entryStake ?? 0) : 0;
      if (requiredCoins > 0 && profile && profile.coins < requiredCoins) {
        return {
          ok: false,
          status: 402,
          error: `Saldo FeltCoins belum cukup untuk bergabung (min. ${requiredCoins.toLocaleString('id-ID')} koin, saldomu ${profile.coins.toLocaleString('id-ID')}). Isi koin gratis lewat iklan singkat!`,
        };
      }

      const usedSeats = new Set(room.players.map((p) => p.seatIndex));
      let seatIndex = 0;
      while (usedSeats.has(seatIndex) && seatIndex < MAX_PLAYERS) seatIndex += 1;

      const identity = createPlayerIdentity();
      const avatar =
        body.avatar !== undefined
          ? sanitizeAvatarId(body.avatar)
          : profile?.avatarPreset ?? sanitizeAvatarId(body.avatar);
      const avatarUrl = profile?.avatarUrl ?? null;
      resolvedId = identity.id;
      resolvedToken = identity.token;

      const players = [
        ...room.players,
        {
          id: identity.id,
          token: identity.token,
          ...(authUser ? { userId: authUser.id } : {}),
          nickname: nickCheck.nickname,
          avatar,
          ...(avatarUrl ? { avatarUrl } : {}),
          ...(profile?.isVip ? { isVip: true } : {}),
          ...(profile?.equippedBombFx ? { equippedBombFx: profile.equippedBombFx } : {}),
          seatIndex,
          isHost: false,
          isConnected: true,
          joinedAt: now,
          lastSeenAt: now,
          hand: [],
        },
      ].sort((a, b) => a.seatIndex - b.seatIndex);

      return {
        ok: true,
        room: {
          ...room,
          version: room.version + 1,
          players,
          lastActionText: `${nickCheck.nickname} bergabung ke ruangan (${players.length}/${MAX_PLAYERS}).`,
          updatedAt: now,
        },
      };
    });

    if (!result.ok || !result.room) {
      return jsonNoStore(
        { error: result.ok ? 'Ruangan tidak ditemukan.' : result.error },
        result.ok ? 404 : result.status,
      );
    }

    return jsonNoStore({
      roomCode: result.room.roomCode,
      playerId: resolvedId,
      playerToken: resolvedToken,
      state: sanitizeRoomForPlayer(result.room, resolvedId, Date.now(), getAppMode()),
    });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/join]', err);
    return jsonNoStore({ error: 'Gagal bergabung ke ruangan. Silakan coba lagi.' }, 500);
  }
}
