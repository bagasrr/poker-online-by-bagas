import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedServerClient: SupabaseClient | null = null;

export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function getSupabaseServerClient(): SupabaseClient | null {
  if (!isSupabaseServerConfigured()) return null;
  if (!cachedServerClient) {
    cachedServerClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );
  }
  return cachedServerClient;
}

type Listener = (version: number) => void;
type RoomBus = Map<string, Set<Listener>>;

const globalBusStore = globalThis as typeof globalThis & { __pokerRoomBus?: RoomBus };

export function getLocalRoomBus(): RoomBus {
  if (!globalBusStore.__pokerRoomBus) {
    globalBusStore.__pokerRoomBus = new Map<string, Set<Listener>>();
  }
  return globalBusStore.__pokerRoomBus;
}

export function subscribeLocalRoom(roomCode: string, listener: Listener): () => void {
  const bus = getLocalRoomBus();
  let set = bus.get(roomCode);
  if (!set) {
    set = new Set<Listener>();
    bus.set(roomCode, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
    if (set && set.size === 0) bus.delete(roomCode);
  };
}

export async function broadcastRoomUpdate(roomCode: string, version: number): Promise<void> {
  // Always notify local SSE subscribers (used when Supabase env vars are unset in dev/test).
  const listeners = getLocalRoomBus().get(roomCode);
  if (listeners) {
    for (const listener of listeners) {
      listener(version);
    }
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return;

  // Stateless HTTP broadcast: carries only { version }, NEVER hand cards or player tokens.
  const channel = supabase.channel(`room:${roomCode}`);
  try {
    await channel.httpSend('room_updated', { version });
  } catch (err) {
    console.error('[realtime] failed to broadcast room_updated', err);
  } finally {
    await supabase.removeChannel(channel);
  }
}
