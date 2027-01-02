export interface AuthFeatureFlags {
  emailOtpEnabled: boolean;
  googleEnabled: boolean;
  googleClientId: string | null;
  anyEnabled: boolean;
  requireLoginForPlay: boolean;
}

function parseFlag(raw: string | undefined, defaultValue: boolean): boolean {
  if (raw === undefined || raw.trim() === '') return defaultValue;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'false' || normalized === '0' || normalized === 'off' || normalized === 'no') {
    return false;
  }
  if (normalized === 'true' || normalized === '1' || normalized === 'on' || normalized === 'yes') {
    return true;
  }
  return defaultValue;
}

/**
 * Reads login feature flags from NEXT_PUBLIC_ env vars.
 * When Supabase Auth is configured (production), Google Login is required before creating/joining rooms
 * so every match is recorded in Match History, Winrate, FeltCoins, and Leaderboard.
 */
export function getAuthFeatureFlags(
  env: Record<string, string | undefined> = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED: process.env.NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED,
    NEXT_PUBLIC_AUTH_GOOGLE_ENABLED: process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED,
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    NEXT_PUBLIC_REQUIRE_LOGIN: process.env.NEXT_PUBLIC_REQUIRE_LOGIN,
  },
): AuthFeatureFlags {
  const supabaseReady = Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL?.trim() && env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  );
  if (!supabaseReady) {
    return {
      emailOtpEnabled: false,
      googleEnabled: false,
      googleClientId: null,
      anyEnabled: false,
      requireLoginForPlay: false,
    };
  }

  const emailOtpEnabled = parseFlag(env.NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED, true);
  const googleEnabled = parseFlag(env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED, true);
  const googleClientId =
    googleEnabled && env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim()
      ? env.NEXT_PUBLIC_GOOGLE_CLIENT_ID.trim()
      : null;
  const anyEnabled = emailOtpEnabled || googleEnabled;
  const requireLoginForPlay = anyEnabled && parseFlag(env.NEXT_PUBLIC_REQUIRE_LOGIN, true);
  return {
    emailOtpEnabled,
    googleEnabled,
    googleClientId,
    anyEnabled,
    requireLoginForPlay,
  };
}

/**
 * Server-side guard matching client login gate: requires a verified Supabase JWT on
 * POST /api/rooms and POST /api/rooms/[code]/join whenever Supabase is configured in production.
 */
export function isServerLoginRequired(): boolean {
  const supabaseReady = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
  if (!supabaseReady) return false;
  return parseFlag(process.env.NEXT_PUBLIC_REQUIRE_LOGIN, true);
}

/**
 * Payment feature gate controlled by PAYMENT_AVAILABLE (fallback PAYMENT_ENABLE, default: false).
 * When false, the Shop button is hidden and new purchases return 503 while owned items remain equippable.
 */
export function isPaymentAvailable(env?: {
  PAYMENT_AVAILABLE?: string;
  PAYMENT_ENABLE?: string;
}): boolean {
  const available = env ? env.PAYMENT_AVAILABLE : process.env.PAYMENT_AVAILABLE;
  const legacy = env ? env.PAYMENT_ENABLE : process.env.PAYMENT_ENABLE;
  if (available !== undefined && available.trim() !== '') {
    return parseFlag(available, false);
  }
  return parseFlag(legacy, false);
}

/**
 * Backwards-compatible alias for isPaymentAvailable().
 */
export function isPaymentEnabled(envValue?: string): boolean {
  if (envValue !== undefined) return parseFlag(envValue, false);
  return isPaymentAvailable();
}

/**
 * Regional deployment code controlled by COUNTRY env var (default: 'ID').
 * Used to keep Indonesian deployments strictly free of real-money/crypto betting copy.
 */
export function getDeploymentCountry(envValue: string | undefined = process.env.COUNTRY): string {
  const clean = (envValue ?? 'ID').trim().toUpperCase();
  return /^[A-Z]{2}$/.test(clean) ? clean : 'ID';
}
