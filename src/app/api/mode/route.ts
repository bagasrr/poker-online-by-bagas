import { canToggleAppMode, getAppMode, setRuntimeAppMode } from '@/lib/config/appMode';
import { jsonNoStore } from '@/lib/rooms/store';
import { getLocalRoomBus } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  return jsonNoStore({
    mode: getAppMode(),
    canToggle: canToggleAppMode(),
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!canToggleAppMode()) {
    return jsonNoStore(
      { error: 'Pengaturan mode hanya tersedia di lingkungan pengembangan.' },
      403,
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const target = body.mode;
  if (target !== 'dev' && target !== 'test') {
    return jsonNoStore({ error: 'Pilihan mode tidak valid.' }, 400);
  }

  setRuntimeAppMode(target);

  // Notify all connected local SSE tabs to refetch sanitized room state immediately
  const bus = getLocalRoomBus();
  for (const listeners of bus.values()) {
    for (const listener of listeners) {
      listener(0);
    }
  }

  return jsonNoStore({ mode: getAppMode(), canToggle: true });
}
