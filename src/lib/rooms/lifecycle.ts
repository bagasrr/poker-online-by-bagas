import {
  MAX_PLAYERS,
  type PlayerSeatState,
  type RoomState,
} from '@/lib/games/capsa-banting/types';

export const AFK_INACTIVE_MS = 90_000; // 90 seconds without heartbeat/activity
export const DISCONNECT_GRACE_MS = 18_000; // 18 seconds after tab close (allows F5 refresh)
export const PLAYING_ABANDONED_MS = 180_000; // 3 minutes if ALL human players abandon a live game
export const AFK_TURN_FALLBACK_MS = 8_000; // Auto-skip timer when a player is AFK in an untimed room

export function isPlayerAfk(player: PlayerSeatState, now: number): boolean {
  if (player.isBot) return false;
  const lastSeen = player.lastSeenAt ?? player.joinedAt ?? now;
  if (now - lastSeen >= AFK_INACTIVE_MS) {
    return true;
  }
  if (!player.isConnected) {
    if (typeof player.disconnectedAt === 'number') {
      return now - player.disconnectedAt >= DISCONNECT_GRACE_MS;
    }
    return true;
  }
  return false;
}

export function isPlayerAbandonedPlaying(player: PlayerSeatState, now: number): boolean {
  if (player.isBot) return false;
  const lastSeen = player.lastSeenAt ?? player.joinedAt ?? now;
  if (now - lastSeen >= PLAYING_ABANDONED_MS) {
    return true;
  }
  if (!player.isConnected) {
    if (typeof player.disconnectedAt === 'number') {
      return now - player.disconnectedAt >= DISCONNECT_GRACE_MS;
    }
    return true;
  }
  return false;
}

/**
 * Pick the next Host in join order (earliest-joined active human player).
 * Falls back to earliest-joined remaining human if none are currently connected.
 */
export function pickNextHostId(players: readonly PlayerSeatState[], now: number): string | null {
  const humans = players
    .filter((p) => !p.isBot)
    .sort((a, b) => {
      const ja = a.joinedAt ?? 0;
      const jb = b.joinedAt ?? 0;
      if (ja !== jb) return ja - jb;
      return a.seatIndex - b.seatIndex;
    });

  if (humans.length === 0) return null;
  const activeHuman = humans.find((p) => !isPlayerAfk(p, now));
  return (activeHuman ?? humans[0])!.id;
}

function assignHost(players: PlayerSeatState[], hostId: string | null): PlayerSeatState[] {
  return players.map((p) => ({
    ...p,
    isHost: hostId !== null && p.id === hostId,
  }));
}

export type ReconcileResult =
  | { action: 'delete' }
  | { action: 'keep'; room: RoomState; changed: boolean };

/**
 * Reconciles AFK / closed-tab players and host transfer according to room status.
 * Pure function — callers persist or delete the room accordingly.
 */
export function reconcileRoomLifecycle(room: RoomState, now: number): ReconcileResult {
  const humans = room.players.filter((p) => !p.isBot);
  if (humans.length === 0) {
    return { action: 'delete' };
  }

  // 1) LOBBY: remove AFK humans immediately; delete room if zero humans remain; pass host in join order
  if (room.status === 'lobby') {
    const afkPlayers = humans.filter((p) => isPlayerAfk(p, now));
    const activeHumans = humans.filter((p) => !isPlayerAfk(p, now));
    if (activeHumans.length === 0) {
      return { action: 'delete' };
    }

    const currentHost = room.players.find((p) => p.isHost);
    const hostStillActive = Boolean(currentHost && !currentHost.isBot && !isPlayerAfk(currentHost, now));

    if (afkPlayers.length === 0 && hostStillActive) {
      return { action: 'keep', room, changed: false };
    }

    const afkIds = new Set(afkPlayers.map((p) => p.id));
    const remaining = room.players.filter((p) => !afkIds.has(p.id));
    const nextHostId = hostStillActive ? currentHost!.id : pickNextHostId(remaining, now);
    const updatedPlayers = assignHost(remaining, nextHostId);
    const nextHost = updatedPlayers.find((p) => p.id === nextHostId);

    const removedNames = afkPlayers.map((p) => p.nickname).join(', ');
    let lastActionText = room.lastActionText;
    if (!hostStillActive && nextHost && currentHost) {
      lastActionText = `${currentHost.nickname} tidak aktif. Hak Host dipindahkan ke ${nextHost.nickname}.`;
    } else if (removedNames) {
      lastActionText = `${removedNames} keluar otomatis karena tidak aktif.`;
    }

    return {
      action: 'keep',
      changed: true,
      room: {
        ...room,
        version: room.version + 1,
        players: updatedPlayers,
        lastActionText,
        updatedAt: now,
      },
    };
  }

  // 2) PLAYING / STARTING: keep seats during active round, mark AFK disconnected, transfer host if AFK,
  //    and delete room only when EVERY human player has abandoned it.
  if (room.status === 'starting' || room.status === 'playing') {
    if (humans.every((p) => isPlayerAbandonedPlaying(p, now))) {
      return { action: 'delete' };
    }

    let changed = false;
    let nextPlayers = room.players.map((p) => {
      if (!p.isBot && p.isConnected && isPlayerAfk(p, now)) {
        changed = true;
        return { ...p, isConnected: false };
      }
      return p;
    });

    const currentHost = nextPlayers.find((p) => p.isHost);
    let lastActionText = room.lastActionText;
    if (!currentHost || currentHost.isBot || isPlayerAfk(currentHost, now)) {
      const nextHostId = pickNextHostId(nextPlayers, now);
      if (nextHostId && nextHostId !== currentHost?.id) {
        nextPlayers = assignHost(nextPlayers, nextHostId);
        const nextHost = nextPlayers.find((p) => p.id === nextHostId);
        if (nextHost) {
          lastActionText = `${currentHost?.nickname ?? 'Host'} tidak aktif. Hak Host dipindahkan ke ${nextHost.nickname}.`;
          changed = true;
        }
      }
    }

    // Prevent untimed rooms from stalling forever if the active turn player went AFK
    let turnExpiresAt = room.turnExpiresAt;
    if (
      room.status === 'playing' &&
      room.currentTurnSeat !== null &&
      room.turnExpiresAt === null
    ) {
      const activeSeat = nextPlayers.find((p) => p.seatIndex === room.currentTurnSeat);
      if (activeSeat && !activeSeat.isBot && !activeSeat.isConnected) {
        turnExpiresAt = now + AFK_TURN_FALLBACK_MS;
        changed = true;
      }
    }

    if (!changed) {
      return { action: 'keep', room, changed: false };
    }

    return {
      action: 'keep',
      changed: true,
      room: {
        ...room,
        version: room.version + 1,
        players: nextPlayers,
        turnExpiresAt,
        lastActionText,
        updatedAt: now,
      },
    };
  }

  // 3) FINISHED: delete if all humans are AFK; transfer host to earliest active human if host is AFK
  if (humans.every((p) => isPlayerAfk(p, now))) {
    return { action: 'delete' };
  }

  const currentHost = room.players.find((p) => p.isHost);
  if (!currentHost || currentHost.isBot || isPlayerAfk(currentHost, now)) {
    const nextHostId = pickNextHostId(room.players, now);
    if (nextHostId && nextHostId !== currentHost?.id) {
      const nextPlayers = assignHost(room.players, nextHostId);
      const nextHost = nextPlayers.find((p) => p.id === nextHostId);
      return {
        action: 'keep',
        changed: true,
        room: {
          ...room,
          version: room.version + 1,
          players: nextPlayers,
          lastActionText: `${currentHost?.nickname ?? 'Host'} tidak aktif. Hak Host dipindahkan ke ${nextHost?.nickname ?? 'pemain lain'}.`,
          updatedAt: now,
        },
      };
    }
  }

  return { action: 'keep', room, changed: false };
}

/**
 * Called when transitioning from a finished round into the next round:
 * automatically removes AFK/disconnected players so they don't linger into round N+1.
 * If fewer than MAX_PLAYERS remain, transitions back to 'lobby' so new players can join.
 */
export function pruneAfkForNextRound(
  room: RoomState,
  now: number,
): { room: RoomState | null; removedNames: string[]; returnedToLobby: boolean } {
  const afkPlayers = room.players.filter((p) => !p.isBot && (!p.isConnected || isPlayerAfk(p, now)));
  if (afkPlayers.length === 0) {
    return { room, removedNames: [], returnedToLobby: false };
  }

  const afkIds = new Set(afkPlayers.map((p) => p.id));
  const remaining = room.players.filter((p) => !afkIds.has(p.id));
  const remainingHumans = remaining.filter((p) => !p.isBot);
  if (remainingHumans.length === 0) {
    return { room: null, removedNames: afkPlayers.map((p) => p.nickname), returnedToLobby: false };
  }

  const currentHost = remaining.find((p) => p.isHost);
  const nextHostId = currentHost && !currentHost.isBot ? currentHost.id : pickNextHostId(remaining, now);
  const cleanedPlayers = assignHost(
    remaining.map((p) => ({ ...p, hand: [] })),
    nextHostId,
  );
  const removedNames = afkPlayers.map((p) => p.nickname);

  if (cleanedPlayers.length < MAX_PLAYERS) {
    return {
      removedNames,
      returnedToLobby: true,
      room: {
        ...room,
        status: 'lobby',
        version: room.version + 1,
        players: cleanedPlayers,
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
        lastActionText: `${removedNames.join(', ')} dikeluarkan otomatis karena tidak aktif. Menunggu pemain baru (${cleanedPlayers.length}/${MAX_PLAYERS}).`,
        updatedAt: now,
      },
    };
  }

  return {
    removedNames,
    returnedToLobby: false,
    room: {
      ...room,
      players: cleanedPlayers,
      updatedAt: now,
    },
  };
}
