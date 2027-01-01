import { isValidRoomCode, normalizeRoomCode } from '@/lib/rooms/store';
import {
  subscribeLocalChat,
  subscribeLocalEmotes,
  subscribeLocalRoom,
} from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  const { code: rawCode } = await context.params;
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCode(code)) {
    return new Response('Invalid room code', { status: 400 });
  }

  const encoder = new TextEncoder();
  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(': connected\n\n'));

      const unsubscribe = subscribeLocalRoom(code, (version) => {
        try {
          controller.enqueue(
            encoder.encode(`event: room_updated\ndata: ${JSON.stringify({ version })}\n\n`),
          );
        } catch {
          // Stream closed
        }
      });

      const unsubscribeEmotes = subscribeLocalEmotes(code, (emote) => {
        try {
          controller.enqueue(
            encoder.encode(`event: room_emote\ndata: ${JSON.stringify(emote)}\n\n`),
          );
        } catch {
          // Stream closed
        }
      });

      const unsubscribeChat = subscribeLocalChat(code, (chat) => {
        try {
          controller.enqueue(
            encoder.encode(`event: room_chat\ndata: ${JSON.stringify(chat)}\n\n`),
          );
        } catch {
          // Stream closed
        }
      });

      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': ping\n\n'));
        } catch {
          clearInterval(keepAlive);
        }
      }, 25000);

      cleanup = () => {
        clearInterval(keepAlive);
        unsubscribe();
        unsubscribeEmotes();
        unsubscribeChat();
        try {
          controller.close();
        } catch {
          // Already closed
        }
      };

      request.signal.addEventListener('abort', () => {
        cleanup?.();
      });
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
