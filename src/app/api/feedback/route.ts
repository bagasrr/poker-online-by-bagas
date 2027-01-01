import { validateFeedbackInput, type ValidatedFeedback } from '@/lib/feedback/validate';
import { jsonNoStore } from '@/lib/rooms/store';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// ponytail: lightweight per-instance IP cooldown (15s) to prevent accidental double submits/spam;
// upgrade to Upstash/Redis rate-limit only if abuse appears in production.
const lastSubmitByClient = new Map<string, number>();
const COOLDOWN_MS = 15_000;

interface LocalFeedbackRecord extends ValidatedFeedback {
  id: number;
  createdAt: string;
}

const g = globalThis as typeof globalThis & { __pokerFeedback?: LocalFeedbackRecord[] };

function getClientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  return forwarded || realIp || 'local';
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const check = validateFeedbackInput(body);
    if (!check.ok) {
      return jsonNoStore({ error: check.error }, 400);
    }

    const clientKey = getClientKey(request);
    const now = Date.now();
    const prev = lastSubmitByClient.get(clientKey) ?? 0;
    if (now - prev < COOLDOWN_MS) {
      return jsonNoStore(
        { error: 'Pesan baru saja terkirim. Tunggu beberapa detik sebelum mengirim lagi.' },
        429,
      );
    }

    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from('feedback').insert({
        name: check.data.name,
        category: check.data.category,
        message: check.data.message,
        contact: check.data.contact,
      });
      if (error) {
        console.error('[POST /api/feedback] supabase insert error:', error);
        return jsonNoStore(
          { error: 'Gagal menyimpan saran saat ini. Silakan coba beberapa saat lagi.' },
          500,
        );
      }
    } else {
      if (!g.__pokerFeedback) g.__pokerFeedback = [];
      g.__pokerFeedback.push({
        id: g.__pokerFeedback.length + 1,
        ...check.data,
        createdAt: new Date(now).toISOString(),
      });
    }

    lastSubmitByClient.set(clientKey, now);
    return jsonNoStore(
      { ok: true, message: 'Terima kasih! Saran dan masukanmu sudah diterima.' },
      201,
    );
  } catch (err) {
    console.error('[POST /api/feedback]', err);
    return jsonNoStore(
      { error: 'Terjadi kendala saat mengirim saran. Silakan coba lagi.' },
      500,
    );
  }
}
