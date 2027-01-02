import { describe, expect, it } from 'vitest';
import { createStructuredError, inferErrorCode, resolveUiError } from '@/lib/errors/catalog';
import { MESSAGES } from '@/lib/i18n/messages';
import { jsonNoStore } from '@/lib/rooms/store';

describe('Structured API errors & i18n message registry', () => {
  it('infers canonical error codes from HTTP status and preserves explicit codes', () => {
    expect(inferErrorCode(400)).toBe('VALIDATION_ERROR');
    expect(inferErrorCode(401)).toBe('UNAUTHORIZED');
    expect(inferErrorCode(402)).toBe('INSUFFICIENT_COINS');
    expect(inferErrorCode(403)).toBe('FORBIDDEN');
    expect(inferErrorCode(403, 'ACCOUNT_BANNED')).toBe('ACCOUNT_BANNED');
    expect(inferErrorCode(404)).toBe('NOT_FOUND');
    expect(inferErrorCode(409)).toBe('CONFLICT');
    expect(inferErrorCode(429)).toBe('RATE_LIMITED');
    expect(inferErrorCode(503, 'PAYMENT_DISABLED')).toBe('PAYMENT_DISABLED');
    expect(inferErrorCode(500)).toBe('INTERNAL_ERROR');
  });

  it('creates structured error payloads with traceId and backward-compatible error alias', () => {
    const err = createStructuredError(400, {
      error: 'Nama panggilan minimal 2 karakter.',
      fieldErrors: { nickname: 'Minimal 2 karakter.' },
    });
    expect(err.code).toBe('VALIDATION_ERROR');
    expect(err.message).toBe('Nama panggilan minimal 2 karakter.');
    expect(err.error).toBe(err.message);
    expect(err.fieldErrors).toEqual({ nickname: 'Minimal 2 karakter.' });
    expect(err.traceId).toMatch(/^fc-/);
  });

  it('sanitizes unsafe backend strings and never leaks stack traces or SQL jargon', () => {
    expect(
      resolveUiError({
        code: 'INTERNAL_ERROR',
        message: 'syntax error at or near Postgres relation rooms',
      }),
    ).toBe(MESSAGES.errors.INTERNAL_ERROR);
    expect(
      resolveUiError({
        code: 'INTERNAL_ERROR',
        message: 'Something went wrong',
      }),
    ).toBe(MESSAGES.errors.INTERNAL_ERROR);
    expect(resolveUiError(null, 'UNAUTHORIZED')).toBe(MESSAGES.errors.UNAUTHORIZED);
  });

  it('enriches error responses automatically inside jsonNoStore', async () => {
    const res = jsonNoStore({ error: 'Sesi pemain tidak ditemukan.' }, 401);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.code).toBe('UNAUTHORIZED');
    expect(body.message).toBe('Sesi pemain tidak ditemukan.');
    expect(body.error).toBe('Sesi pemain tidak ditemukan.');
    expect(typeof body.traceId).toBe('string');

    const okRes = jsonNoStore({ ok: true }, 200);
    expect(await okRes.json()).toEqual({ ok: true });
  });
});
