import { randomUUID } from 'node:crypto';
import { assertNotBanned, getAuthenticatedUser, getOrCreateProfile } from '@/lib/account/server';
import { getCmsStickers, getSiteSettings } from '@/lib/cms/server';
import { isServerLoginRequired } from '@/lib/config/authFlags';
import type { RoomChatEvent } from '@/lib/games/capsa-banting/types';
import { getRoom, jsonNoStore } from '@/lib/rooms/store';
import { broadcastRoomChat } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// ponytail: in-memory per-instance 1.5s cooldown; upgrade to Redis rate-limit if abuse spans serverless instances.
const lastChatBySender = new Map<string, number>();
const CHAT_COOLDOWN_MS = 1500;

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  try {
    const { code } = await context.params;
    const room = await getRoom(code);
    if (!room) {
      return jsonNoStore({ error: 'Ruangan tidak ditemukan.' }, 404);
    }
    if (!room.isPublic) {
      return jsonNoStore({ error: 'Live Chat hanya tersedia di ruangan publik.' }, 403);
    }

    const settings = await getSiteSettings();
    if (!settings.liveChatEnabled) {
      return jsonNoStore({ error: 'Live Chat sedang dinonaktifkan sementara oleh Admin.' }, 403);
    }

    const authUser = await getAuthenticatedUser(request);
    if (isServerLoginRequired() && !authUser) {
      return jsonNoStore(
        { error: 'Silakan masuk dengan akun Google terlebih dahulu untuk mengirim pesan di Live Chat.' },
        401,
      );
    }

    const playerToken = request.headers.get('x-player-token')?.trim() ?? '';
    const seatedPlayer = playerToken
      ? room.players.find((p) => p.token === playerToken)
      : undefined;

    const profile = authUser ? await getOrCreateProfile(authUser).catch(() => null) : null;
    const banCheck = assertNotBanned(profile);
    if (!banCheck.ok) {
      return jsonNoStore({ error: banCheck.error }, banCheck.status);
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const rawNick =
      typeof body.nickname === 'string' ? body.nickname.trim().slice(0, 18) : '';

    // Never expose user email in Live Chat; use seated nickname, profile displayName, or local dev fallback.
    const senderName =
      seatedPlayer?.nickname ??
      profile?.displayName ??
      (rawNick.length >= 2 ? rawNick : 'Penonton');
    const senderRole: 'viewer' | 'player' = seatedPlayer ? 'player' : 'viewer';
    const senderIsVip = Boolean(seatedPlayer?.isVip || profile?.isVip);

    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
    const cooldownKey = `${room.roomCode}:${authUser?.id ?? seatedPlayer?.id ?? ip}`;
    const now = Date.now();
    const prevSent = lastChatBySender.get(cooldownKey) ?? 0;
    if (now - prevSent < CHAT_COOLDOWN_MS) {
      return jsonNoStore({ error: 'Tunggu sebentar sebelum mengirim pesan lagi.' }, 429);
    }

    const msgType = body.type === 'sticker' ? 'sticker' : 'text';
    let event: RoomChatEvent;

    if (msgType === 'sticker') {
      const stickerId = typeof body.stickerId === 'string' ? body.stickerId.trim() : '';
      if (!stickerId) {
        return jsonNoStore({ error: 'Pilih stiker yang ingin dikirim.' }, 400);
      }

      const stickers = await getCmsStickers(false);
      const sticker = stickers.find((s) => s.id === stickerId);
      if (!sticker) {
        return jsonNoStore({ error: 'Stiker tidak tersedia atau sedang dinonaktifkan.' }, 400);
      }

      if (sticker.isPremium) {
        if (!authUser || !profile) {
          return jsonNoStore(
            { error: 'Silakan masuk dengan akun Google untuk menggunakan stiker berbayar.' },
            401,
          );
        }
        const allowed =
          profile.isVip ||
          profile.inventory.includes('stickers-tengil-pro') ||
          profile.inventory.includes(`sticker:${sticker.id}`);
        if (!allowed) {
          return jsonNoStore(
            { error: 'Stiker ini belum kamu miliki. Buka terlebih dahulu di Toko.' },
            403,
          );
        }
      }

      event = {
        id: randomUUID(),
        senderName,
        senderRole,
        ...(senderIsVip ? { senderIsVip: true } : {}),
        type: 'sticker',
        stickerId: sticker.id,
        stickerLabel: sticker.label,
        stickerEmoji: sticker.emoji,
        stickerImageUrl: sticker.imageUrl,
        stickerTone: sticker.tone,
        sentAt: now,
      };
    } else {
      const text = typeof body.text === 'string' ? body.text.trim().slice(0, 160) : '';
      if (!text) {
        return jsonNoStore({ error: 'Pesan tidak boleh kosong.' }, 400);
      }
      event = {
        id: randomUUID(),
        senderName,
        senderRole,
        ...(senderIsVip ? { senderIsVip: true } : {}),
        type: 'text',
        text,
        sentAt: now,
      };
    }

    lastChatBySender.set(cooldownKey, now);
    await broadcastRoomChat(room.roomCode, event);
    return jsonNoStore({ ok: true, event });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/chat]', err);
    return jsonNoStore({ error: 'Gagal mengirim pesan Live Chat.' }, 500);
  }
}
