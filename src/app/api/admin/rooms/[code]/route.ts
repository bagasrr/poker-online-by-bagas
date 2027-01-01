import { requireAdmin } from '@/lib/account/server';
import { deleteRoom, jsonNoStore } from '@/lib/rooms/store';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: Request,
  context: { params: Promise<{ code: string }> },
): Promise<Response> {
  try {
    const guard = await requireAdmin(request);
    if (!guard.ok) return jsonNoStore({ error: guard.error }, guard.status);
    const { code } = await context.params;
    await deleteRoom(code);
    return jsonNoStore({ ok: true, message: `Ruangan ${code.toUpperCase()} telah ditutup.` });
  } catch (err) {
    console.error('[DELETE /api/admin/rooms/[code]]', err);
    return jsonNoStore({ error: 'Gagal menutup ruangan.' }, 500);
  }
}
