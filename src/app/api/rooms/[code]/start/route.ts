import { isUserBannedById, shouldCountForWinrate } from '@/lib/account/server';
import { getAppMode } from '@/lib/config/appMode';
import type { ActivePotState, PotContribution } from '@/lib/economy/pot';
import { sanitizeRoomForPlayer, startRound } from '@/lib/games/capsa-banting/engine';
import { startDominoRound } from '@/lib/games/domino-gaple/engine';
import { pruneAfkForNextRound } from '@/lib/rooms/lifecycle';
import { getRoom, jsonNoStore, mutateRoom } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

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

    const now = Date.now();
    const snapshot = await getRoom(code, now);
    if (!snapshot) {
      return jsonNoStore({ error: 'Ruangan tidak ditemukan.' }, 404);
    }
    const hostSeat = snapshot.players.find((p) => p.token === token);
    if (!hostSeat) {
      return jsonNoStore({ error: 'Kamu tidak berada di ruangan ini.' }, 401);
    }
    if (!hostSeat.isHost) {
      return jsonNoStore({ error: 'Hanya pembuat ruangan yang dapat memulai permainan.' }, 403);
    }
    if (hostSeat.userId) {
      const ban = await isUserBannedById(hostSeat.userId);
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

    // Escrow Public PvP entryStake before starting round (supports All-In when coins < entryStake)
    let pendingPot: ActivePotState | null = null;
    const supabase = getSupabaseServerClient();
    const stake = snapshot.isPublic ? (snapshot.entryStake ?? 0) : 0;
    const humanIds = snapshot.players
      .map((p) => p.userId)
      .filter((id): id is string => Boolean(id));
    if (
      supabase &&
      stake > 0 &&
      snapshot.players.length === 4 &&
      shouldCountForWinrate(snapshot.players) &&
      humanIds.length === 4
    ) {
      const { data: profRows } = await supabase
        .from('profiles')
        .select('user_id, display_name, coins, is_banned, banned_reason')
        .in('user_id', humanIds);
      const profById = new Map<
        string,
        { coins: number; displayName: string; isBanned: boolean; bannedReason: string | null }
      >();
      for (const row of profRows ?? []) {
        profById.set(String(row.user_id), {
          coins: Math.max(0, Number(row.coins ?? 0)),
          displayName: String(row.display_name ?? 'Pemain'),
          isBanned: Boolean(row.is_banned),
          bannedReason: typeof row.banned_reason === 'string' ? row.banned_reason : null,
        });
      }

      const contributions: PotContribution[] = [];
      for (const p of snapshot.players) {
        const info = p.userId ? profById.get(p.userId) : undefined;
        if (info?.isBanned) {
          return jsonNoStore(
            { error: `${p.nickname} sedang dibatasi oleh Admin sehingga ronde tidak bisa dimulai.` },
            403,
          );
        }
        const bal = info?.coins ?? 0;
        if (bal <= 0) {
          return jsonNoStore(
            {
              error: `Saldo FeltCoins ${p.nickname} sudah habis (0 koin). Minta ia mengisi +100 koin gratis lewat iklan dulu.`,
              code: 'INSUFFICIENT_COINS',
            },
            402,
          );
        }
        const contributed = Math.min(stake, bal);
        contributions.push({
          playerId: p.id,
          nickname: p.nickname,
          contributed,
          isAllIn: contributed < stake,
        });
      }

      const nowIso = new Date(now).toISOString();
      await Promise.all(
        snapshot.players.map(async (p) => {
          const info = p.userId ? profById.get(p.userId) : undefined;
          const contrib = contributions.find((c) => c.playerId === p.id);
          if (!p.userId || !info || !contrib) return;
          await supabase
            .from('profiles')
            .update({
              coins: Math.max(0, info.coins - contrib.contributed),
              updated_at: nowIso,
            })
            .eq('user_id', p.userId);
        }),
      );

      pendingPot = {
        roundNumber: snapshot.roundNumber + 1,
        entryStake: stake,
        contributions,
      };
    }

    let myId = '';
    const result = await mutateRoom(code, (room) => {
      const me = room.players.find((p) => p.token === token);
      if (!me) {
        return { ok: false, status: 401, error: 'Kamu tidak berada di ruangan ini.' };
      }
      if (!me.isHost) {
        return { ok: false, status: 403, error: 'Hanya pembuat ruangan yang dapat memulai permainan.' };
      }
      if (room.status === 'starting' || room.status === 'playing') {
        return { ok: false, status: 409, error: 'Permainan sedang berlangsung.' };
      }

      myId = me.id;
      const touched = {
        ...room,
        players: room.players.map((p) =>
          p.id === me.id
            ? { ...p, isConnected: true, lastSeenAt: now, disconnectedAt: undefined }
            : p,
        ),
      };

      const pruned = pruneAfkForNextRound(touched, now);
      if (!pruned.room) {
        return { ok: true, room: null };
      }
      if (pruned.returnedToLobby) {
        return { ok: true, room: pruned.room };
      }

      const started =
        pruned.room.gameType === 'domino-gaple'
          ? startDominoRound(pruned.room, now)
          : startRound(pruned.room, { now });
      if (!started.ok) {
        return { ok: false, status: 400, error: started.error };
      }
      return {
        ok: true,
        room: {
          ...started.room,
          activePot:
            pendingPot && pendingPot.roundNumber === started.room.roundNumber ? pendingPot : null,
        },
      };
    });

    if (!result.ok || !result.room) {
      return jsonNoStore(
        { error: result.ok ? 'Ruangan tidak ditemukan.' : result.error },
        result.ok ? 404 : result.status,
      );
    }

    return jsonNoStore({ state: sanitizeRoomForPlayer(result.room, myId, Date.now(), getAppMode()) });
  } catch (err) {
    console.error('[POST /api/rooms/[code]/start]', err);
    return jsonNoStore({ error: 'Gagal memulai permainan. Silakan coba lagi.' }, 500);
  }
}
