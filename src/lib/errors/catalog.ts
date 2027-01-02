import { MESSAGES } from '@/lib/i18n/messages';

export type ErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'ACCOUNT_BANNED'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INSUFFICIENT_COINS'
  | 'PAYMENT_DISABLED'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR';

export interface StructuredApiError {
  code: ErrorCode;
  message: string;
  /** Backwards-compatible alias for existing clients reading `data.error` */
  error: string;
  fieldErrors?: Record<string, string>;
  traceId: string;
}

const VALID_CODES = new Set<ErrorCode>([
  'UNAUTHORIZED',
  'FORBIDDEN',
  'ACCOUNT_BANNED',
  'NOT_FOUND',
  'VALIDATION_ERROR',
  'CONFLICT',
  'RATE_LIMITED',
  'INSUFFICIENT_COINS',
  'PAYMENT_DISABLED',
  'SERVICE_UNAVAILABLE',
  'INTERNAL_ERROR',
]);

const UNSAFE_MSG_RE =
  /(postgres|postgrest|supabase|pgrst\d+|syntax error|stack|at \w+ \(|uuid|json|service_role|something went wrong|internal server error)/i;

function makeTraceId(): string {
  try {
    if (typeof globalThis.crypto?.randomUUID === 'function') {
      return `fc-${globalThis.crypto.randomUUID().slice(0, 8)}`;
    }
  } catch {
    // Fallback below
  }
  return `fc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function inferErrorCode(status: number, explicitCode?: unknown): ErrorCode {
  if (typeof explicitCode === 'string' && VALID_CODES.has(explicitCode as ErrorCode)) {
    return explicitCode as ErrorCode;
  }
  if (status === 400 || status === 422) return 'VALIDATION_ERROR';
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 402) return 'INSUFFICIENT_COINS';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 503 || status === 502) return 'SERVICE_UNAVAILABLE';
  return 'INTERNAL_ERROR';
}

function sanitizeSafeMessage(raw: unknown, code: ErrorCode): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.length >= 4 && trimmed.length <= 260 && !UNSAFE_MSG_RE.test(trimmed)) {
      return trimmed;
    }
  }
  return MESSAGES.errors[code];
}

export function createStructuredError(
  status: number,
  input?: {
    code?: unknown;
    message?: unknown;
    error?: unknown;
    fieldErrors?: Record<string, string>;
    traceId?: string;
  },
): StructuredApiError {
  const code = inferErrorCode(status, input?.code);
  const message = sanitizeSafeMessage(input?.message ?? input?.error, code);
  const traceId =
    typeof input?.traceId === 'string' && input.traceId.trim()
      ? input.traceId.trim()
      : makeTraceId();

  const out: StructuredApiError = {
    code,
    message,
    error: message,
    traceId,
  };
  if (input?.fieldErrors && Object.keys(input.fieldErrors).length > 0) {
    out.fieldErrors = input.fieldErrors;
  }
  return out;
}

/**
 * Single client-side registry mapping API error payloads / codes -> safe, human-readable UI copy.
 * Never leaks raw backend traces, SQL errors, or generic "Something went wrong".
 */
export function resolveUiError(payload: unknown, fallbackCode: ErrorCode = 'INTERNAL_ERROR'): string {
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const code =
      typeof obj.code === 'string' && VALID_CODES.has(obj.code as ErrorCode)
        ? (obj.code as ErrorCode)
        : fallbackCode;
    return sanitizeSafeMessage(obj.message ?? obj.error, code);
  }
  return MESSAGES.errors[fallbackCode];
}
