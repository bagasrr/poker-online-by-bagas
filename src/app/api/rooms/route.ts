import { getAppMode } from '@/lib/config/appMode';
import { sanitizeRoomForPlayer } from '@/lib/games/capsa-banting/engine';
import type { RoomState } from '@/lib/games/capsa-banting/types';
import { sanitizeAvatarId } from '@/lib/social/catalog';
import {
  createPlayerIdentity,
  createRoom,
  generateRoomCode,
  jsonNoStore,
  listPublicRooms,
  validateGameType,
  validateNickname,
  validateTurnTimer,
} from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  try {
    const rooms = await listPublicRooms();
    return jsonNoStore({ rooms });
  } catch (err) {
    console.error('[GET /api/rooms]', err);
    return jsonNoStore({ error: 'Gagal memuat daftar ruangan aktif.' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const nickCheck = validateNickname(body.nickname);
    if (!nickCheck.ok) {
      return jsonNoStore({ error: nickCheck.error }, 400);
    }

    const gameType = validateGameType(body.gameType);
    const turnTimerSeconds = validateTurnTimer(body.turnTimerSeconds);
    const isPublic = body.isPublic === true;
    const avatar = sanitizeAvatarId(body.avatar);
    const identity = createPlayerIdentity();
    const now = Date.now();

    let created: RoomState | null = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const roomCode = generateRoomCode();
      const draft: RoomState = {
        roomCode,
        gameType,
        isPublic,
        status: 'lobby',
        version: 1,
        turnTimerSeconds,
        roundNumber: 0,
        players: [
          {
            id: identity.id,
            token: identity.token,
            nickname: nickCheck.nickname,
            avatar,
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
