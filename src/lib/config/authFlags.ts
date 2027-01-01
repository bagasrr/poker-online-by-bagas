export interface AuthFeatureFlags {
  emailOtpEnabled: boolean;
  googleEnabled: boolean;
  anyEnabled: boolean;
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
 * Reads optional login method feature flags from NEXT_PUBLIC_ env vars.
 * Defaults to enabled when Supabase browser env vars are present, so the owner
 * can toggle Email OTP off anytime via Vercel env if free OTP quota is reached.
 */
export function getAuthFeatureFlags(
  env: Record<string, string | undefined> = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED: process.env.NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED,
    NEXT_PUBLIC_AUTH_GOOGLE_ENABLED: process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED,
  },
): AuthFeatureFlags {
  const supabaseReady = Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL?.trim() && env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  );
  if (!supabaseReady) {
    return { emailOtpEnabled: false, googleEnabled: false, anyEnabled: false };
  }

  const emailOtpEnabled = parseFlag(env.NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED, true);
  const googleEnabled = parseFlag(env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED, true);
  return {
    emailOtpEnabled,
    googleEnabled,
    anyEnabled: emailOtpEnabled || googleEnabled,
  };
}
