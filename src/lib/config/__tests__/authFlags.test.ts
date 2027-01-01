import { describe, expect, it } from 'vitest';
import { getAuthFeatureFlags } from '../authFlags';

const SUPABASE_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-key',
};

describe('auth feature flags', () => {
  it('disables all auth methods when Supabase client env is unset', () => {
    expect(getAuthFeatureFlags({})).toEqual({
      emailOtpEnabled: false,
      googleEnabled: false,
      googleClientId: null,
      anyEnabled: false,
      requireLoginForPlay: false,
    });
  });

  it('defaults both Email OTP, Google, and login gate to enabled when Supabase is configured', () => {
    expect(getAuthFeatureFlags(SUPABASE_ENV)).toEqual({
      emailOtpEnabled: true,
      googleEnabled: true,
      googleClientId: null,
      anyEnabled: true,
      requireLoginForPlay: true,
    });
  });

  it('reads NEXT_PUBLIC_GOOGLE_CLIENT_ID when Google is enabled', () => {
    expect(
      getAuthFeatureFlags({
        ...SUPABASE_ENV,
        NEXT_PUBLIC_GOOGLE_CLIENT_ID: '12345.apps.googleusercontent.com',
      }),
    ).toEqual({
      emailOtpEnabled: true,
      googleEnabled: true,
      googleClientId: '12345.apps.googleusercontent.com',
      anyEnabled: true,
      requireLoginForPlay: true,
    });
  });

  it('supports disabling Email OTP via env flag while keeping Google OAuth & play gate enabled', () => {
    expect(
      getAuthFeatureFlags({
        ...SUPABASE_ENV,
        NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED: 'false',
        NEXT_PUBLIC_AUTH_GOOGLE_ENABLED: 'true',
      }),
    ).toEqual({
      emailOtpEnabled: false,
      googleEnabled: true,
      googleClientId: null,
      anyEnabled: true,
      requireLoginForPlay: true,
    });
  });

  it('supports disabling both auth methods cleanly', () => {
    expect(
      getAuthFeatureFlags({
        ...SUPABASE_ENV,
        NEXT_PUBLIC_AUTH_EMAIL_OTP_ENABLED: '0',
        NEXT_PUBLIC_AUTH_GOOGLE_ENABLED: 'off',
        NEXT_PUBLIC_GOOGLE_CLIENT_ID: 'ignored-when-off',
      }),
    ).toEqual({
      emailOtpEnabled: false,
      googleEnabled: false,
      googleClientId: null,
      anyEnabled: false,
      requireLoginForPlay: false,
    });
  });
});
