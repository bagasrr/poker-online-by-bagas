import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { RoomChatEvent } from '@/lib/games/capsa-banting/types';
import type { RoomEmoteEvent } from '@/lib/social/catalog';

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
type EmoteListener = (event: RoomEmoteEvent) => void;
type EmoteBus = Map<string, Set<EmoteListener>>;
type ChatListener = (event: RoomChatEvent) => void;
type ChatBus = Map<string, Set<ChatListener>>;

const globalBusStore = globalThis as typeof globalThis & {
  __pokerRoomBus?: RoomBus;
  __pokerEmoteBus?: EmoteBus;
  __pokerChatBus?: ChatBus;
};

export function getLocalRoomBus(): RoomBus {
  if (!globalBusStore.__pokerRoomBus) {
    globalBusStore.__pokerRoomBus = new Map<string, Set<Listener>>();
  }
  return globalBusStore.__pokerRoomBus;
}

function getLocalEmoteBus(): EmoteBus {
  if (!globalBusStore.__pokerEmoteBus) {
    globalBusStore.__pokerEmoteBus = new Map<string, Set<EmoteListener>>();
  }
  return globalBusStore.__pokerEmoteBus;
}

function getLocalChatBus(): ChatBus {
  if (!globalBusStore.__pokerChatBus) {
    globalBusStore.__pokerChatBus = new Map<string, Set<ChatListener>>();
  }
  return globalBusStore.__pokerChatBus;
}

export function subscribeLocalChat(roomCode: string, listener: ChatListener): () => void {
  const bus = getLocalChatBus();
  let set = bus.get(roomCode);
  if (!set) {
    set = new Set<ChatListener>();
    bus.set(roomCode, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
    if (set && set.size === 0) bus.delete(roomCode);
  };
}

export async function broadcastRoomChat(roomCode: string, event: RoomChatEvent): Promise<void> {
  const listeners = getLocalChatBus().get(roomCode);
  if (listeners) {
    for (const listener of listeners) {
      listener(event);
    }
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return;

  const channel = supabase.channel(`room:${roomCode}`);
  try {
    await channel.httpSend('room_chat', event);
  } catch (err) {
    console.error('[realtime] failed to broadcast room_chat', err);
  } finally {
    await supabase.removeChannel(channel);
  }
}

export function subscribeLocalEmotes(roomCode: string, listener: EmoteListener): () => void {
  const bus = getLocalEmoteBus();
  let set = bus.get(roomCode);
  if (!set) {
    set = new Set<EmoteListener>();
    bus.set(roomCode, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
    if (set && set.size === 0) bus.delete(roomCode);
  };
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

export async function broadcastRoomEmote(roomCode: string, event: RoomEmoteEvent): Promise<void> {
  const listeners = getLocalEmoteBus().get(roomCode);
  if (listeners) {
    for (const listener of listeners) {
      listener(event);
    }
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return;

  const channel = supabase.channel(`room:${roomCode}`);
  try {
    await channel.httpSend('room_emote', event);
  } catch (err) {
    console.error('[realtime] failed to broadcast room_emote', err);
  } finally {
    await supabase.removeChannel(channel);
  }
}
