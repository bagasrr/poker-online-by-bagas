import { randomUUID } from 'node:crypto';
import { getUserInventory, isUserBannedById } from '@/lib/account/server';
import { getCmsStickers } from '@/lib/cms/server';
import { getRoom, jsonNoStore } from '@/lib/rooms/store';
import type { RoomEmoteEvent } from '@/lib/social/catalog';
import { broadcastRoomEmote } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// ponytail: in-memory per-instance cooldown (1.4s) is plenty for casual 4-player emote spam;
// upgrade to Upstash/Redis rate-limit only if abuse appears across serverless instances.
const lastEmoteByPlayer = new Map<string, number>();
const EMOTE_COOLDOWN_MS = 1400;

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  try {
    const { code } = await context.params;
    const token = request.headers.get('x-player-token')?.trim() ?? '';
    if (!token) {
      return jsonNoStore({ error: 'Sesi pemain tidak ditemukan. Masuk ulang ke ruangan.' }, 401);
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const emoteId = typeof body.emoteId === 'string' ? body.emoteId.trim() : '';
    if (!emoteId) {
      return jsonNoStore({ error: 'Stiker reaksi tidak dikenal.' }, 400);
    }

    const stickers = await getCmsStickers(false);
    const sticker = stickers.find((s) => s.id === emoteId);
    if (!sticker) {
      return jsonNoStore({ error: 'Stiker reaksi ini tidak tersedia atau sedang dinonaktifkan.' }, 400);
    }

    const room = await getRoom(code);
    if (!room) {
      return jsonNoStore({ error: 'Ruangan tidak ditemukan.' }, 404);
    }

    const player = room.players.find((p) => p.token === token);
    if (!player) {
      return jsonNoStore({ error: 'Kamu tidak berada di ruangan ini.' }, 401);
    }
    if (player.userId) {
      const ban = await isUserBannedById(player.userId);
      if (ban.banned) {
        return jsonNoStore(
          {
            error: ban.reason
              ? `Akun kamu sedang dibatasi oleh Admin. Alasan: ${ban.reason}`
              : 'Akun kamu sedang dibatasi sementara oleh Admin FeltCrew.',
          },
          403,
        );
      }
    }

    // Check entitlement for premium stickers (VIP / Pack owner / individual sticker owner)
    if (sticker.isPremium) {
      if (!player.userId) {
        return jsonNoStore(
          { error: 'Stiker ini khusus VIP atau pemilik Pack Stiker di Toko.' },
          403,
        );
      }
      if (!player.isVip) {
        const inv = await getUserInventory(player.userId);
        const allowed = inv.includes('stickers-tengil-pro') || inv.includes(`sticker:${sticker.id}`);
        if (!allowed) {
          return jsonNoStore(
            { error: 'Stiker ini khusus VIP atau pemilik Pack Stiker di Toko.' },
            403,
          );
        }
      }
    }

    const now = Date.now();
    const prevSent = lastEmoteByPlayer.get(player.id) ?? 0;
    if (now - prevSent < EMOTE_COOLDOWN_MS) {
      return jsonNoStore({ error: 'Tunggu sebentar sebelum kirim stiker lagi.' }, 429);
    }
    lastEmoteByPlayer.set(player.id, now);

    const event: RoomEmoteEvent = {
      id: randomUUID(),
      seatIndex: player.seatIndex,
      nickname: player.nickname,
      emoteId: sticker.id,
      label: sticker.label,
      emoji: sticker.emoji,
      imageUrl: sticker.imageUrl,
      tone: sticker.tone,
      sentAt: now,
    };

    await broadcastRoomEmote(room.roomCode, event);
    return jsonNoStore({ ok: true, event });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/emote]', err);
    return jsonNoStore({ error: 'Gagal mengirim stiker reaksi.' }, 500);
  }
}
