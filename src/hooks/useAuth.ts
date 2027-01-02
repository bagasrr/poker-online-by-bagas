'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CloudGameStats, UserProfile } from '@/lib/account/server';
import { type AuthFeatureFlags, getAuthFeatureFlags } from '@/lib/config/authFlags';
import { resolveUiError } from '@/lib/errors/catalog';
import { type AvatarId, MAX_FAVORITE_EMOTES } from '@/lib/social/catalog';
import {
  getFavoriteEmoteIds,
  getGameStats,
  resetGameStats,
  saveFavoriteEmoteIds,
} from '@/lib/storage/localStats';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export interface UseAuthReturn {
  flags: AuthFeatureFlags;
  loading: boolean;
  accessToken: string | null;
  profile: UserProfile | null;
  cloudStats: CloudGameStats | null;
  authError: string | null;
  clearAuthError: () => void;
  refreshProfile: () => Promise<void>;
  sendEmailOtp: (email: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  verifyEmailOtp: (email: string, code: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  signInWithGoogle: (redirectPath?: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  signInWithGoogleIdToken: (
    idToken: string,
    rawNonce: string,
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  updateProfile: (patch: {
    displayName?: string;
    avatarPreset?: AvatarId;
    avatarUrl?: null;
    favoriteEmotes?: string[];
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  toggleFavoriteEmote: (emoteId: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  uploadAvatar: (file: File) => Promise<{ ok: true } | { ok: false; error: string }>;
  claimDaily: () => Promise<{ ok: true; message: string } | { ok: false; error: string }>;
  claimQuest: (questId: string) => Promise<{ ok: true; message: string } | { ok: false; error: string }>;
  claimAdRefill: () => Promise<
    { ok: true; message: string; remainingToday: number } | { ok: false; error: string }
  >;
  signOut: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const flags = useMemo(() => getAuthFeatureFlags(), []);
  const [loading, setLoading] = useState(flags.anyEnabled);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [cloudStats, setCloudStats] = useState<CloudGameStats | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const autoSyncAttemptedRef = useRef(false);
  const favSyncAttemptedRef = useRef(false);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const loadAccount = useCallback(
    async (token: string | null): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!token) {
        setProfile(null);
        setCloudStats(null);
        setAuthError(null);
        return { ok: true };
      }
      try {
        const res = await fetch('/api/profile', {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        const data = (await res.json().catch(() => ({}))) as {
          profile?: UserProfile;
          stats?: CloudGameStats;
          error?: string;
        };
        if (!res.ok) {
          const msg = resolveUiError(
            data,
            res.status === 503 ? 'SERVICE_UNAVAILABLE' : res.status === 403 ? 'FORBIDDEN' : 'INTERNAL_ERROR',
          );
          if (res.status === 401 || res.status === 403) {
            setProfile(null);
            setCloudStats(null);
          }
          setAuthError(msg);
          return { ok: false, error: msg };
        }
        setAuthError(null);
        if (data.profile) {
          setProfile(data.profile);
          if (typeof document !== 'undefined') {
            document.documentElement.dataset.theme = data.profile.equippedTheme;
          }
          if (data.profile.favoriteEmotes.length > 0) {
            saveFavoriteEmoteIds(data.profile.favoriteEmotes);
          } else if (!favSyncAttemptedRef.current) {
            const localFavs = getFavoriteEmoteIds();
            if (localFavs.length > 0) {
              favSyncAttemptedRef.current = true;
              void fetch('/api/profile', {
                method: 'PATCH',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ favoriteEmotes: localFavs }),
              })
                .then(async (favRes) => {
                  if (!favRes.ok) return;
                  const favData = (await favRes.json().catch(() => ({}))) as {
                    profile?: UserProfile;
                  };
                  if (favData.profile) {
                    setProfile(favData.profile);
                    saveFavoriteEmoteIds(favData.profile.favoriteEmotes);
                  }
                })
                .catch(() => {
                  favSyncAttemptedRef.current = false;
                });
            }
          }
        }
        if (data.stats) setCloudStats(data.stats);

        // Silently auto-sync any guest localStorage stats once after login, then clear local copy
        if (data.profile && !data.profile.migratedLocalStats && !autoSyncAttemptedRef.current) {
          const local = getGameStats('capsa-banting');
          if (local.gamesPlayed > 0) {
            autoSyncAttemptedRef.current = true;
            void fetch('/api/stats/migrate', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                gamesPlayed: local.gamesPlayed,
                gamesWon: local.gamesWon,
                currentStreak: local.currentStreak,
                bestStreak: local.bestStreak,
              }),
            })
              .then(async (migRes) => {
                if (!migRes.ok) return;
                const migData = (await migRes.json().catch(() => ({}))) as {
                  profile?: UserProfile;
                  stats?: CloudGameStats;
                };
                if (migData.profile) setProfile(migData.profile);
                if (migData.stats) setCloudStats(migData.stats);
                resetGameStats('capsa-banting');
              })
              .catch(() => {
                autoSyncAttemptedRef.current = false;
              });
          }
        }
        return { ok: true };
      } catch {
        const msg = 'Koneksi ke server profil terputus. Coba ulangi sebentar lagi.';
        setAuthError(msg);
        return { ok: false, error: msg };
      }
    },
    [],
  );

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token ?? null;
        if (!mounted) return;
        setAccessToken(token);
        await loadAccount(token);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void init();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const token = session?.access_token ?? null;
      setAccessToken(token);
      void loadAccount(token);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadAccount]);

  const refreshProfile = useCallback(async () => {
    await loadAccount(accessToken);
  }, [accessToken, loadAccount]);

  const sendEmailOtp = useCallback(
    async (rawEmail: string): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!flags.emailOtpEnabled) {
        return { ok: false, error: 'Login dengan kode OTP email sedang dinonaktifkan.' };
      }
      const email = rawEmail.trim().toLowerCase();
      if (!email || !email.includes('@')) {
        return { ok: false, error: 'Masukkan alamat email yang valid.' };
      }
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: 'Layanan akun belum tersedia.' };
      }
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      if (error) {
        return {
          ok: false,
          error: 'Gagal mengirim kode OTP ke email. Coba beberapa saat lagi atau masuk lewat Google.',
        };
      }
      return { ok: true };
    },
    [flags.emailOtpEnabled],
  );

  const verifyEmailOtp = useCallback(
    async (
      rawEmail: string,
      rawCode: string,
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      const email = rawEmail.trim().toLowerCase();
      const token = rawCode.trim();
      if (token.length < 6) {
        return { ok: false, error: 'Masukkan kode OTP 6 digit dari emailmu.' };
      }
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: 'Layanan akun belum tersedia.' };
      }
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email',
      });
      if (error || !data.session) {
        return { ok: false, error: 'Kode OTP tidak valid atau sudah kedaluwarsa.' };
      }
      setAccessToken(data.session.access_token);
      const loaded = await loadAccount(data.session.access_token);
      if (!loaded.ok) return loaded;
      return { ok: true };
    },
    [loadAccount],
  );

  const signInWithGoogle = useCallback(
    async (redirectPath?: string): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!flags.googleEnabled) {
        return { ok: false, error: 'Login dengan Google sedang dinonaktifkan.' };
      }
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: 'Layanan akun belum tersedia.' };
      }
      const safePath =
        redirectPath && redirectPath.startsWith('/') ? redirectPath : '/';
      const redirectTo =
        typeof window !== 'undefined' ? `${window.location.origin}${safePath}` : undefined;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      });
      if (error) {
        return { ok: false, error: 'Tidak bisa membuka login Google saat ini.' };
      }
      return { ok: true };
    },
    [flags.googleEnabled],
  );

  const signInWithGoogleIdToken = useCallback(
    async (
      idToken: string,
      rawNonce: string,
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!flags.googleEnabled) {
        return { ok: false, error: 'Login dengan Google sedang dinonaktifkan.' };
      }
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: 'Layanan akun belum tersedia.' };
      }
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
        nonce: rawNonce,
      });
      if (error || !data.session) {
        return {
          ok: false,
          error: 'Gagal masuk dengan Google. Coba ulangi sebentar lagi.',
        };
      }
      setAccessToken(data.session.access_token);
      const loaded = await loadAccount(data.session.access_token);
      if (!loaded.ok) return loaded;
      return { ok: true };
    },
    [flags.googleEnabled, loadAccount],
  );

  const updateProfile = useCallback(
    async (patch: {
      displayName?: string;
      avatarPreset?: AvatarId;
      avatarUrl?: null;
      favoriteEmotes?: string[];
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!accessToken) {
        return { ok: false, error: 'Silakan masuk ke akun terlebih dahulu.' };
      }
      try {
        const res = await fetch('/api/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(patch),
        });
        const data = (await res.json().catch(() => ({}))) as {
          profile?: UserProfile;
          error?: string;
        };
        if (!res.ok || !data.profile) {
          return { ok: false, error: data.error ?? 'Gagal menyimpan perubahan profil.' };
        }
        setProfile(data.profile);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Koneksi bermasalah. Coba lagi sebentar.' };
      }
    },
    [accessToken],
  );

  const toggleFavoriteEmote = useCallback(
    async (emoteId: string): Promise<{ ok: true } | { ok: false; error: string }> => {
      const clean = emoteId.trim();
      if (!clean) return { ok: false, error: 'Stiker tidak dikenal.' };
      if (!accessToken || !profile) {
        return { ok: false, error: 'Silakan masuk ke akun terlebih dahulu.' };
      }
      const prev = profile.favoriteEmotes;
      const next = prev.includes(clean)
        ? prev.filter((id) => id !== clean)
        : [clean, ...prev].slice(0, MAX_FAVORITE_EMOTES);
      // Optimistic update so star pinning feels instant while persisting to Supabase DB
      setProfile((cur) => (cur ? { ...cur, favoriteEmotes: next } : cur));
      saveFavoriteEmoteIds(next);
      try {
        const res = await fetch('/api/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ favoriteEmotes: next }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          profile?: UserProfile;
          error?: string;
        };
        if (!res.ok || !data.profile) {
          setProfile((cur) => (cur ? { ...cur, favoriteEmotes: prev } : cur));
          saveFavoriteEmoteIds(prev);
          return { ok: false, error: resolveUiError(data, 'INTERNAL_ERROR') };
        }
        setProfile(data.profile);
        saveFavoriteEmoteIds(data.profile.favoriteEmotes);
        return { ok: true };
      } catch {
        setProfile((cur) => (cur ? { ...cur, favoriteEmotes: prev } : cur));
        saveFavoriteEmoteIds(prev);
        return { ok: false, error: 'Koneksi bermasalah saat menyimpan favorit.' };
      }
    },
    [accessToken, profile],
  );

  const uploadAvatar = useCallback(
    async (file: File): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!accessToken) {
        return { ok: false, error: 'Silakan masuk ke akun terlebih dahulu.' };
      }
      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/profile/avatar', {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
          body: formData,
        });
        const data = (await res.json().catch(() => ({}))) as {
          profile?: UserProfile;
          error?: string;
        };
        if (!res.ok || !data.profile) {
          return { ok: false, error: data.error ?? 'Gagal mengunggah foto profil.' };
        }
        setProfile(data.profile);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Koneksi bermasalah saat mengunggah foto.' };
      }
    },
    [accessToken],
  );

  const claimDaily = useCallback(async (): Promise<
    { ok: true; message: string } | { ok: false; error: string }
  > => {
    if (!accessToken) {
      return { ok: false, error: 'Masuk dengan Google dulu untuk klaim bonus harian.' };
    }
    try {
      const res = await fetch('/api/daily-claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ type: 'daily' }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        profile?: UserProfile;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        return { ok: false, error: data.error ?? 'Gagal mengklaim bonus harian.' };
      }
      if (data.profile) setProfile(data.profile);
      return { ok: true, message: data.message ?? 'Bonus harian berhasil diklaim!' };
    } catch {
      return { ok: false, error: 'Koneksi bermasalah. Coba sebentar lagi.' };
    }
  }, [accessToken]);

  const claimQuest = useCallback(
    async (questId: string): Promise<{ ok: true; message: string } | { ok: false; error: string }> => {
      if (!accessToken) {
        return { ok: false, error: 'Masuk dengan Google dulu untuk klaim hadiah misi.' };
      }
      try {
        const res = await fetch('/api/daily-claim', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ type: 'quest', questId }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          profile?: UserProfile;
          message?: string;
          error?: string;
        };
        if (!res.ok) {
          return { ok: false, error: data.error ?? 'Gagal mengklaim hadiah misi.' };
        }
        if (data.profile) setProfile(data.profile);
        return { ok: true, message: data.message ?? 'Hadiah misi harian berhasil diklaim!' };
      } catch {
        return { ok: false, error: 'Koneksi bermasalah. Coba sebentar lagi.' };
      }
    },
    [accessToken],
  );

  const claimAdRefill = useCallback(async (): Promise<
    { ok: true; message: string; remainingToday: number } | { ok: false; error: string }
  > => {
    if (!accessToken) {
      return { ok: false, error: 'Masuk dengan Google dulu untuk mengisi koin gratis.' };
    }
    try {
      const res = await fetch('/api/rewards/ad-refill', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = (await res.json().catch(() => ({}))) as {
        profile?: UserProfile;
        message?: string;
        remainingToday?: number;
        error?: string;
      };
      if (!res.ok) {
        return { ok: false, error: data.error ?? 'Gagal mengklaim hadiah iklan gratis.' };
      }
      if (data.profile) setProfile(data.profile);
      return {
        ok: true,
        message: data.message ?? 'Selamat! +100 FeltCoins berhasil masuk ke saldomu.',
        remainingToday: typeof data.remainingToday === 'number' ? data.remainingToday : 0,
      };
    } catch {
      return { ok: false, error: 'Koneksi bermasalah. Coba sebentar lagi.' };
    }
  }, [accessToken]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setAccessToken(null);
    setProfile(null);
    setCloudStats(null);
    setAuthError(null);
    autoSyncAttemptedRef.current = false;
    favSyncAttemptedRef.current = false;
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = 'classic-green';
    }
  }, []);

  return {
    flags,
    loading,
    accessToken,
    profile,
    cloudStats,
    authError,
    clearAuthError,
    refreshProfile,
    sendEmailOtp,
    verifyEmailOtp,
    signInWithGoogle,
    signInWithGoogleIdToken,
    updateProfile,
    toggleFavoriteEmote,
    uploadAvatar,
    claimDaily,
    claimQuest,
    claimAdRefill,
    signOut,
  };
}
