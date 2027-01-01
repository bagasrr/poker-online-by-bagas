'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LoadingModalOverlay } from '@/components/ActionFeedbackOverlay';
import { AuthModal } from '@/components/AuthModal';
import { LeaderboardModal } from '@/components/LeaderboardModal';
import { ModeToggle } from '@/components/ModeToggle';
import { AvatarPicker, PlayerAvatar } from '@/components/PlayerAvatar';
import { ProfileModal } from '@/components/ProfileModal';
import { ShopModal } from '@/components/ShopModal';
import { useAuth } from '@/hooks/useAuth';
import {
  clearPendingRoomAction,
  peekPendingRoomAction,
  savePendingRoomAction,
} from '@/lib/auth/pendingAction';
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from '@/lib/cms/types';
import { computeDailyClaim, getRankTier } from '@/lib/economy/feltcoins';
import type { ShopItem } from '@/lib/shop/catalog';
import type {
  GameType,
  PublicRoomSummary,
  TurnTimerOption,
} from '@/lib/games/capsa-banting/types';
import { type AvatarId, DEFAULT_AVATAR_ID } from '@/lib/social/catalog';
import {
  type GameStats,
  getGameStats,
  getSavedAvatar,
  getSavedNickname,
  resetGameStats,
  saveAvatar,
  saveNickname,
  saveRoomSession,
} from '@/lib/storage/localStats';

const TIMER_OPTIONS: { value: TurnTimerOption; label: string }[] = [
  { value: 20, label: '20 detik' },
  { value: 30, label: '30 detik' },
  { value: null, label: 'Tanpa Batas' },
];

const PLAYABLE_GAMES: { id: GameType; label: string; sub: string }[] = [
  { id: 'capsa-banting', label: 'Big Two', sub: '13 kartu • Bomb' },
  { id: 'domino-gaple', label: 'Domino Gaple', sub: '7 batu • Balak 6' },
];

type MobileTab = 'create' | 'join' | 'public';

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuth();

  const [authOpen, setAuthOpen] = useState(false);
  const [authReason, setAuthReason] = useState<'create' | 'join' | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('create');
  const [migrateNotice, setMigrateNotice] = useState<string | null>(null);

  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>(DEFAULT_AVATAR_ID);
  const [gameType, setGameType] = useState<GameType>('capsa-banting');
  const [roomCode, setRoomCode] = useState('');
  const [turnTimer, setTurnTimer] = useState<TurnTimerOption>(20);
  const [isPublic, setIsPublic] = useState(false);
  const [publicRooms, setPublicRooms] = useState<PublicRoomSummary[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [stats, setStats] = useState<GameStats>({
    gamesPlayed: 0,
    gamesWon: 0,
    winRate: 0,
    currentStreak: 0,
    bestStreak: 0,
    updatedAt: '',
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [busyText, setBusyText] = useState('Menyiapkan Ruangan...');
  const [error, setError] = useState<string | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [cmsCatalog, setCmsCatalog] = useState<ShopItem[]>([]);
  const resumedRef = useRef(false);

  useEffect(() => {
    fetch('/api/config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { settings?: SiteSettings; shopItems?: ShopItem[] } | null) => {
        if (data?.settings) {
          setSiteSettings(data.settings);
          setGameType((cur) => {
            if (data.settings!.enabledGames[cur]) return cur;
            const firstEnabled = PLAYABLE_GAMES.find((g) => data.settings!.enabledGames[g.id]);
            return firstEnabled ? firstEnabled.id : cur;
          });
        }
        if (Array.isArray(data?.shopItems)) setCmsCatalog(data.shopItems);
      })
      .catch(() => {});
  }, []);

  const fetchPublicRooms = useCallback(async () => {
    try {
      const res = await fetch('/api/rooms', { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as { rooms?: PublicRoomSummary[] };
      if (res.ok && Array.isArray(data.rooms)) {
        setPublicRooms(data.rooms);
      }
    } catch {
      // Ignore transient refresh failure
    } finally {
      setLoadingRooms(false);
    }
  }, []);

  useEffect(() => {
    setNickname(getSavedNickname());
    setAvatar(getSavedAvatar());
    setStats(getGameStats('capsa-banting'));
    const codeFromUrl = searchParams.get('room');
    if (codeFromUrl) {
      setRoomCode(codeFromUrl.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
      setMobileTab('join');
    }
  }, [searchParams]);

  useEffect(() => {
    if (auth.profile) {
      setNickname((prev) => (prev.trim().length >= 2 ? prev : auth.profile!.displayName));
      setAvatar(auth.profile.avatarPreset);
    }
  }, [auth.profile]);

  useEffect(() => {
    void fetchPublicRooms();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchPublicRooms();
      }
    }, 10_000);
    return () => clearInterval(timer);
  }, [fetchPublicRooms]);

  const executeCreateRoom = useCallback(
    async (params: {
      cleanNick: string;
      chosenAvatar: AvatarId;
      chosenGame: GameType;
      chosenTimer: TurnTimerOption;
      chosenPublic: boolean;
      token: string | null;
    }) => {
      setBusy(true);
      setBusyText('Menyiapkan Ruangan...');
      setError(null);
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (params.token) headers.Authorization = `Bearer ${params.token}`;
        const res = await fetch('/api/rooms', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            nickname: params.cleanNick,
            avatar: params.chosenAvatar,
            gameType: params.chosenGame,
            turnTimerSeconds: params.chosenTimer,
            isPublic: params.chosenPublic,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          roomCode?: string;
          playerId?: string;
          playerToken?: string;
        };
        if (res.status === 401) {
          savePendingRoomAction({
            type: 'create',
            nickname: params.cleanNick,
            avatar: params.chosenAvatar,
            gameType: params.chosenGame,
            turnTimerSeconds: params.chosenTimer,
            isPublic: params.chosenPublic,
          });
          setAuthReason('create');
          setAuthOpen(true);
          return;
        }
        if (!res.ok || !data.roomCode || !data.playerId || !data.playerToken) {
          setError(data.error ?? 'Gagal membuat ruangan. Silakan coba lagi.');
          return;
        }

        saveNickname(params.cleanNick);
        saveAvatar(params.chosenAvatar);
        saveRoomSession(data.roomCode, {
          playerId: data.playerId,
          playerToken: data.playerToken,
        });
        router.push(`/room/${data.roomCode}`);
      } catch {
        setError('Koneksi bermasalah. Coba ulangi sebentar lagi.');
      } finally {
        setBusy(false);
      }
    },
    [router],
  );

  const executeJoinRoom = useCallback(
    async (params: {
      cleanNick: string;
      cleanCode: string;
      chosenAvatar: AvatarId;
      token: string | null;
    }) => {
      setBusy(true);
      setBusyText('Menghubungkan ke Meja...');
      setError(null);
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (params.token) headers.Authorization = `Bearer ${params.token}`;
        const res = await fetch(`/api/rooms/${params.cleanCode}/join`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            nickname: params.cleanNick,
            avatar: params.chosenAvatar,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          playerId?: string;
          playerToken?: string;
        };
        if (res.status === 401) {
          savePendingRoomAction({
            type: 'join',
            code: params.cleanCode,
            nickname: params.cleanNick,
            avatar: params.chosenAvatar,
          });
          setAuthReason('join');
          setAuthOpen(true);
          return;
        }
        if (!res.ok || !data.playerId || !data.playerToken) {
          setError(data.error ?? 'Tidak bisa bergabung ke ruangan ini.');
          void fetchPublicRooms();
          return;
        }

        saveNickname(params.cleanNick);
        saveAvatar(params.chosenAvatar);
        saveRoomSession(params.cleanCode, {
          playerId: data.playerId,
          playerToken: data.playerToken,
        });
        router.push(`/room/${params.cleanCode}`);
      } catch {
        setError('Koneksi bermasalah. Coba ulangi sebentar lagi.');
      } finally {
        setBusy(false);
      }
    },
    [fetchPublicRooms, router],
  );

  // Auto-resume Create or Join Room immediately after Google OAuth redirect
  useEffect(() => {
    if (resumedRef.current || auth.loading || !auth.profile || !auth.accessToken) return;
    const pending = peekPendingRoomAction();
    if (!pending) return;
    resumedRef.current = true;
    clearPendingRoomAction();

    void (async () => {
      if (pending.nickname && pending.nickname !== auth.profile?.displayName) {
        await auth.updateProfile({
          displayName: pending.nickname,
          avatarPreset: pending.avatar,
        });
      }
      if (pending.type === 'create') {
        await executeCreateRoom({
          cleanNick: pending.nickname,
          chosenAvatar: pending.avatar,
          chosenGame: pending.gameType,
          chosenTimer: pending.turnTimerSeconds,
          chosenPublic: pending.isPublic,
          token: auth.accessToken,
        });
      } else {
        await executeJoinRoom({
          cleanNick: pending.nickname,
          cleanCode: pending.code,
          chosenAvatar: pending.avatar,
          token: auth.accessToken,
        });
      }
    })();
  }, [auth, executeCreateRoom, executeJoinRoom]);

  const handleNicknameChange = (val: string) => {
    setNickname(val.slice(0, 18));
    setError(null);
  };

  const handleAvatarChange = (next: AvatarId) => {
    setAvatar(next);
    saveAvatar(next);
    setAvatarOpen(false);
  };

  const handleCreateRoom = async () => {
    const clean = nickname.trim();
    if (clean.length < 2) {
      setError('Masukkan nama panggilan minimal 2 karakter terlebih dahulu.');
      document.getElementById('nickname-input')?.focus();
      return;
    }
    saveNickname(clean);
    saveAvatar(avatar);

    if (auth.flags.requireLoginForPlay && !auth.profile) {
      savePendingRoomAction({
        type: 'create',
        nickname: clean,
        avatar,
        gameType,
        turnTimerSeconds: turnTimer,
        isPublic,
      });
      setAuthReason('create');
      setAuthOpen(true);
      return;
    }

    await executeCreateRoom({
      cleanNick: clean,
      chosenAvatar: avatar,
      chosenGame: gameType,
      chosenTimer: turnTimer,
      chosenPublic: isPublic,
      token: auth.accessToken,
    });
  };

  const joinByCode = async (targetCode: string) => {
    const cleanNick = nickname.trim();
    const cleanCode = targetCode.trim().toUpperCase();
    if (cleanNick.length < 2) {
      setError('Masukkan nama panggilan minimal 2 karakter terlebih dahulu.');
      document.getElementById('nickname-input')?.focus();
      return;
    }
    if (cleanCode.length !== 6) {
      setError('Masukkan kode ruangan 6 karakter dari temanmu.');
      return;
    }
    saveNickname(cleanNick);
    saveAvatar(avatar);

    if (auth.flags.requireLoginForPlay && !auth.profile) {
      savePendingRoomAction({
        type: 'join',
        code: cleanCode,
        nickname: cleanNick,
        avatar,
      });
      setAuthReason('join');
      setAuthOpen(true);
      return;
    }

    await executeJoinRoom({
      cleanNick,
      cleanCode,
      chosenAvatar: avatar,
      token: auth.accessToken,
    });
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    await joinByCode(roomCode);
  };

  const handleResetStats = () => {
    const fresh = resetGameStats('capsa-banting');
    setStats(fresh);
    setConfirmReset(false);
  };

  const activeStats = auth.profile && auth.cloudStats ? auth.cloudStats : stats;
  const showStatsBar = Boolean(auth.profile || activeStats.gamesPlayed > 0);
  const canMigrateLocal = Boolean(
    auth.profile && !auth.profile.migratedLocalStats && stats.gamesPlayed > 0,
  );
  const myTier = auth.profile ? getRankTier(auth.profile.rankPoints) : null;
  const canClaimDaily = auth.profile
    ? computeDailyClaim(auth.profile.streakDays, auth.profile.lastDailyClaimAt).canClaim
    : false;

  const jumpToPublicRooms = () => {
    setMobileTab('public');
    document.getElementById('public-rooms')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col">
      {/* Clean Top Navbar */}
      <nav className="w-full max-w-4xl mx-auto px-4 pt-3.5 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/feltcrew-logo.webp"
            alt="FeltCrew"
            width={480}
            height={320}
            decoding="async"
            fetchPriority="high"
            className="h-10 sm:h-12 w-auto object-contain shrink-0 select-none"
          />
          <ModeToggle compact />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="open-leaderboard-btn"
            onClick={() => setLeaderboardOpen(true)}
            className="relative px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold bg-black/30 hover:bg-black/45 text-[var(--text-primary)] border border-white/15 hover:border-[var(--accent-gold)]/50 transition"
          >
            <span>🏆</span>
            <span className="hidden sm:inline ml-1">Rank</span>
            {canClaimDaily && (
              <span
                className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#071913]"
                aria-label="Bonus harian siap diklaim"
              />
            )}
          </button>
          <button
            type="button"
            data-testid="open-shop-btn"
            onClick={() => setShopOpen(true)}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-[var(--accent-gold)] border border-[var(--accent-gold)]/40 transition"
          >
            <span>🛍️</span>
            <span className="hidden sm:inline ml-1">Toko</span>
          </button>
          <Link
            href="/about"
            data-testid="about-link"
            className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-black/30 hover:bg-black/45 text-[var(--text-primary)] border border-white/15 hover:border-[var(--accent-gold)]/45 transition"
          >
            Tentang
          </Link>
          {auth.profile?.role === 'admin' && (
            <Link
              href="/admin"
              data-testid="admin-nav-link"
              className="px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-extrabold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/45 transition"
            >
              <span>⚙️</span>
              <span className="hidden sm:inline ml-1">Admin</span>
            </Link>
          )}
          {auth.profile ? (
            <button
              type="button"
              data-testid="open-profile-btn"
              onClick={() => setProfileOpen(true)}
              className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition"
            >
              <PlayerAvatar
                avatar={auth.profile.avatarPreset}
                avatarUrl={auth.profile.avatarUrl}
                alt={auth.profile.displayName}
                size="xs"
                className="ring-emerald-300"
              />
              <span className="max-w-[74px] truncate">{auth.profile.displayName}</span>
              <span className="hidden sm:inline text-[11px] font-extrabold text-[var(--accent-gold)]">
                🪙{auth.profile.coins.toLocaleString('id-ID')}
              </span>
            </button>
          ) : auth.flags.anyEnabled ? (
            <button
              type="button"
              data-testid="open-auth-btn"
              onClick={() => {
                setAuthReason(null);
                setAuthOpen(true);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition"
            >
              Masuk
            </button>
          ) : null}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-2 pb-6 space-y-4">
        {siteSettings.maintenanceMode && (
          <div
            role="alert"
            className="rounded-xl bg-rose-950/85 border border-rose-400/50 px-4 py-2.5 text-center text-xs sm:text-sm font-bold text-rose-100"
          >
            🛠️ FeltCrew sedang dalam pemeliharaan sementara. Beberapa permainan mungkin tertahan sebentar.
          </div>
        )}
        {siteSettings.announcementEnabled && siteSettings.announcementText && (
          <div
            role="status"
            data-testid="cms-announcement-banner"
            className="rounded-xl bg-amber-500/18 border border-[var(--accent-gold)]/55 px-4 py-2 text-center text-xs sm:text-sm font-bold text-amber-100"
          >
            📢 {siteSettings.announcementText}
          </div>
        )}

        {/* Tight Hero + Value Highlights */}
        <header className="text-center space-y-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {siteSettings.heroTitle === DEFAULT_SITE_SETTINGS.heroTitle ? (
              <>
                Main <span className="text-[var(--accent-gold)]">Big Two &amp; Gaple</span> Bareng Geng
              </>
            ) : (
              siteSettings.heroTitle
            )}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xl mx-auto">
            {siteSettings.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:text-xs font-semibold text-[var(--text-primary)]/90 pt-0.5">
            <span>🎙️ Voice Chat di Meja</span>
            <span className="text-white/25" aria-hidden="true">•</span>
            <span>😹 Stiker Tengil</span>
            <span className="text-white/25" aria-hidden="true">•</span>
            <span>💡 Saran Kartu</span>
            <span className="text-white/25" aria-hidden="true">•</span>
            <span>🤖 +Bot Siap</span>
          </div>

          {publicRooms.length > 0 && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={jumpToPublicRooms}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                <span>{publicRooms.length} Meja Publik Terbuka →</span>
              </button>
            </div>
          )}
        </header>

        {/* Compact 1-Row Identity Bar (Avatar + Nickname + Expandable Picker) */}
        <section className="panel-card rounded-2xl p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setAvatarOpen((o) => !o)}
              title="Ganti avatar"
              aria-label="Ganti avatar"
              className="relative group shrink-0"
            >
              <PlayerAvatar
                avatar={avatar}
                avatarUrl={auth.profile?.avatarUrl}
                alt={nickname || 'Avatar kamu'}
                size="md"
                className="ring-[var(--accent-gold)] group-hover:scale-105 transition"
              />
            </button>

            <div className="flex-1 min-w-0">
              <label htmlFor="nickname-input" className="sr-only">
                Nama Panggilan Kamu
              </label>
              <input
                id="nickname-input"
                type="text"
                maxLength={18}
                value={nickname}
                onChange={(e) => handleNicknameChange(e.target.value)}
                placeholder="Ketik nama panggilanmu (mis. Bagas)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-sm sm:text-base placeholder:text-white/35"
              />
            </div>

            <button
              type="button"
              data-testid="toggle-avatar-picker"
              onClick={() => setAvatarOpen((o) => !o)}
              aria-expanded={avatarOpen}
              className="px-3 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition shrink-0"
            >
              {avatarOpen ? 'Tutup' : 'Avatar'}
            </button>
          </div>

          {avatarOpen && (
            <div className="pt-2 border-t border-white/10">
              <AvatarPicker value={avatar} onChange={handleAvatarChange} />
            </div>
          )}
        </section>

        {/* Smart Stats Strip: ONLY shown for returning players or logged-in accounts */}
        {showStatsBar && (
          <section
            data-testid="stats-bar"
            className="panel-card rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="flex items-center flex-wrap gap-x-3.5 gap-y-1 text-xs">
              {myTier && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${myTier.colorClass}`}>
                  {myTier.badge} {myTier.name}
                </span>
              )}
              {auth.profile && (
                <span className="font-extrabold text-[var(--accent-gold)]">
                  🪙 {auth.profile.coins.toLocaleString('id-ID')}
                </span>
              )}
              <span>
                <strong className="text-[var(--text-primary)]">{activeStats.gamesPlayed}</strong> Main
              </span>
              <span>
                <strong className="text-emerald-400">{activeStats.gamesWon}</strong> Menang
              </span>
              <span>
                <strong className="text-[var(--accent-gold)]">{activeStats.winRate.toFixed(0)}%</strong>{' '}
                WR
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {canClaimDaily && (
                <button
                  type="button"
                  onClick={() => setLeaderboardOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--accent-gold)] text-[#0c2118] text-[11px] font-extrabold hover:bg-[var(--accent-gold-hover)] transition"
                >
                  🎁 Klaim Harian
                </button>
              )}
              {canMigrateLocal ? (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await auth.migrateLocalStats();
                    setMigrateNotice(res.ok ? res.message : res.error);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500 text-[#072116] text-[11px] font-extrabold hover:bg-emerald-400 transition"
                >
                  Pindahkan {stats.gamesPlayed} Data Lokal
                </button>
              ) : auth.profile ? (
                <button
                  type="button"
                  onClick={() => setProfileOpen(true)}
                  className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition"
                >
                  Riwayat &amp; Profil
                </button>
              ) : !confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-[11px] font-medium text-[var(--text-muted)] hover:text-red-300 transition"
                >
                  Reset
                </button>
              ) : (
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={handleResetStats}
                    className="font-bold text-red-300 hover:text-red-200"
                  >
                    Yakin Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[var(--text-muted)]"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
            {migrateNotice && (
              <p className="text-xs text-emerald-300 font-semibold sm:w-full">{migrateNotice}</p>
            )}
          </section>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-950/75 border border-red-400/40 px-4 py-2.5 text-xs sm:text-sm text-red-100"
          >
            {error}
          </div>
        )}

        {/* Mobile Quick-Play Tabs */}
        <div
          role="tablist"
          aria-label="Pilih cara main"
          className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/35 border border-white/15 md:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'create'}
            data-testid="tab-create"
            onClick={() => setMobileTab('create')}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mobileTab === 'create'
                ? 'bg-[var(--accent-gold)] text-[#0c2118]'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            Buat Meja
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'join'}
            data-testid="tab-join"
            onClick={() => setMobileTab('join')}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mobileTab === 'join'
                ? 'bg-emerald-500 text-[#072116]'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            Gabung Kode
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'public'}
            data-testid="tab-public"
            onClick={() => setMobileTab('public')}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mobileTab === 'public'
                ? 'bg-white/20 text-white'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            Publik ({publicRooms.length})
          </button>
        </div>

        {/* Create & Join Action Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Create Room */}
          <div
            className={`panel-card rounded-2xl p-4 sm:p-5 space-y-3.5 flex-col justify-between ${
              mobileTab === 'create' ? 'flex' : 'hidden md:flex'
            }`}
          >
            <div className="space-y-3">
              <div>
                <h2 className="text-lg font-bold">Buat Ruangan Baru</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  4 kursi per meja (bisa tambah Bot kalau kurang orang)
                </p>
              </div>

              {/* Game Picker: Big Two & Domino Gaple */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Pilih Permainan
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {PLAYABLE_GAMES.map((g) => {
                    const enabled = siteSettings.enabledGames[g.id];
                    const active = gameType === g.id && enabled;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        data-testid={`game-${g.id}`}
                        disabled={!enabled && auth.profile?.role !== 'admin'}
                        onClick={() => setGameType(g.id)}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition text-left ${
                          active
                            ? 'bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]'
                            : !enabled
                              ? 'bg-black/30 border-white/10 text-white/40 cursor-not-allowed'
                              : 'bg-white/5 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        <p className="font-extrabold">{g.label}</p>
                        <p
                          className={`text-[10px] ${
                            active ? 'text-[#0c2118]/80' : !enabled ? 'text-rose-300/80' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {enabled ? g.sub : 'Nonaktif sementara'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Batas Waktu Giliran
                </p>
                <div className="flex gap-1.5">
                  {TIMER_OPTIONS.map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => setTurnTimer(opt.value)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        turnTimer === opt.value
                          ? 'bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]'
                          : 'bg-white/5 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Akses Ruangan
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="vis-private"
                    onClick={() => setIsPublic(false)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition text-left ${
                      !isPublic
                        ? 'bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]'
                        : 'bg-white/5 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <p className="font-bold">Privat</p>
                    <p
                      className={`text-[10px] ${
                        !isPublic ? 'text-[#0c2118]/80' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      Lewat kode/link
                    </p>
                  </button>
                  <button
                    type="button"
                    data-testid="vis-public"
                    onClick={() => setIsPublic(true)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition text-left ${
                      isPublic
                        ? 'bg-emerald-500 text-[#072116] border-emerald-400'
                        : 'bg-white/5 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <p className="font-bold">Publik</p>
                    <p
                      className={`text-[10px] ${
                        isPublic ? 'text-[#072116]/80' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      Daftar meja terbuka
                    </p>
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              data-testid="create-room-btn"
              disabled={busy}
              onClick={() => void handleCreateRoom()}
              className="w-full py-3 rounded-xl font-extrabold text-sm sm:text-base bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-50 transition shadow-lg"
            >
              {busy ? 'Menyiapkan Ruangan...' : 'Buat Ruangan'}
            </button>
          </div>

          {/* Join by Code */}
          <form
            onSubmit={(e) => void handleJoinRoom(e)}
            className={`panel-card rounded-2xl p-4 sm:p-5 space-y-4 flex-col justify-between ${
              mobileTab === 'join' ? 'flex' : 'hidden md:flex'
            }`}
          >
            <div className="space-y-3.5">
              <div>
                <h2 className="text-lg font-bold">Gabung Lewat Kode</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Masukkan kode 6 karakter dari temanmu untuk langsung duduk di meja.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="room-code-input"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Kode Ruangan
                </label>
                <input
                  id="room-code-input"
                  type="text"
                  maxLength={6}
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
                    setError(null);
                  }}
                  placeholder="K7M9P2"
                  className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-center text-2xl font-extrabold tracking-[0.25em] placeholder:text-white/25"
                />
              </div>

              <details className="rounded-xl bg-black/25 border border-white/10 px-3 py-2 text-xs text-[var(--text-muted)]">
                <summary className="cursor-pointer font-semibold text-[var(--text-primary)] select-none">
                  Cara Main Singkat (Big Two &amp; Domino Gaple)
                </summary>
                <div className="mt-2 space-y-1 leading-relaxed">
                  <p>• <strong>Big Two:</strong> 3 terlemah sampai 2 terkuat (♦&lt;♣&lt;♥&lt;♠). Four of a Kind potong Single 2; Straight Flush potong Single/Pair 2.</p>
                  <p>• <strong>Domino Gaple:</strong> 4 pemain × 7 batu. Ronde 1 dibuka Balak [6|6]. Habiskan batu duluan atau miliki sisa titik terkecil saat meja buntu!</p>
                </div>
              </details>
            </div>

            <button
              type="submit"
              disabled={busy || roomCode.length !== 6}
              className="w-full py-3 rounded-xl font-extrabold text-sm sm:text-base bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed transition shadow-lg"
            >
              Gabung Sekarang
            </button>
          </form>
        </section>

        {/* Active Public Rooms List */}
        <section
          id="public-rooms"
          data-testid="public-rooms-section"
          className={`panel-card rounded-2xl p-4 sm:p-5 space-y-3.5 ${
            mobileTab === 'public' ? 'block' : 'hidden md:block'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                <span>Ruangan Publik Aktif</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                  {publicRooms.length}
                </span>
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Langsung gabung meja terbuka tanpa perlu kode undangan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void fetchPublicRooms()}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition shrink-0"
            >
              Segarkan
            </button>
          </div>

          {loadingRooms ? (
            <p className="text-xs text-[var(--text-muted)] py-3 text-center">
              Memuat ruangan publik aktif...
            </p>
          ) : publicRooms.length === 0 ? (
            <div className="rounded-xl bg-black/20 border border-dashed border-white/15 px-4 py-5 text-center space-y-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Belum ada ruangan publik terbuka saat ini
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Pilih akses <strong className="text-emerald-300">Publik</strong> saat membuat ruangan
                agar pemain lain bisa ikut bergabung.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {publicRooms.map((rm) => (
                <div
                  key={rm.roomCode}
                  data-testid={`public-room-${rm.roomCode}`}
                  className="rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-[var(--accent-gold)]/50 transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlayerAvatar
                      avatar={rm.hostAvatar}
                      avatarUrl={rm.hostAvatarUrl}
                      alt={rm.hostNickname}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate flex items-center gap-1.5">
                        <span className="truncate">Meja {rm.hostNickname}</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-white/10 text-[var(--accent-gold)] shrink-0">
                          {rm.gameType === 'domino-gaple' ? 'Gaple' : 'Big Two'}
                        </span>
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <span className="font-mono font-bold text-[var(--accent-gold)]">
                          {rm.roomCode}
                        </span>
                        <span>•</span>
                        <span>{rm.turnTimerSeconds === null ? 'Bebas' : `${rm.turnTimerSeconds}d`}</span>
                        <span>•</span>
                        <span className="text-emerald-300 font-semibold">
                          {rm.playerCount}/{rm.maxPlayers} pemain
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void joinByCode(rm.roomCode)}
                    className="px-3.5 py-2 rounded-lg text-xs font-extrabold bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-45 transition shrink-0"
                  >
                    Gabung
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="text-center text-xs text-[var(--text-muted)] pt-1 pb-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <span>© {new Date().getFullYear()} FeltCrew • oleh Bagas Ramadhan (bagasrr)</span>
          <span>•</span>
          <Link href="/about" className="text-[var(--accent-gold)] hover:underline font-semibold">
            Tentang, Kontak &amp; Kotak Saran
          </Link>
        </footer>
      </main>

      {authOpen && (
        <AuthModal
          flags={auth.flags}
          reason={authReason}
          onClose={() => {
            setAuthOpen(false);
            setAuthReason(null);
          }}
          onSendEmailOtp={auth.sendEmailOtp}
          onVerifyEmailOtp={auth.verifyEmailOtp}
          onGoogleSignIn={() => auth.signInWithGoogle('/')}
          onGoogleIdToken={auth.signInWithGoogleIdToken}
        />
      )}

      {profileOpen && auth.profile && (
        <ProfileModal
          profile={auth.profile}
          cloudStats={auth.cloudStats}
          accessToken={auth.accessToken}
          onClose={() => setProfileOpen(false)}
          onUpdateProfile={auth.updateProfile}
          onUploadAvatar={auth.uploadAvatar}
          onMigrateLocalStats={auth.migrateLocalStats}
          onSignOut={auth.signOut}
        />
      )}

      {leaderboardOpen && (
        <LeaderboardModal
          profile={auth.profile}
          onClaimDaily={auth.claimDaily}
          onClaimQuest={auth.claimQuest}
          onRequireAuth={() => {
            setLeaderboardOpen(false);
            setAuthReason(null);
            setAuthOpen(true);
          }}
          onClose={() => setLeaderboardOpen(false)}
        />
      )}

      {shopOpen && (
        <ShopModal
          profile={auth.profile}
          accessToken={auth.accessToken}
          catalog={cmsCatalog}
          onProfileUpdated={auth.refreshProfile}
          onRequireAuth={() => {
            setShopOpen(false);
            setAuthReason(null);
            setAuthOpen(true);
          }}
          onClose={() => setShopOpen(false)}
        />
      )}

      <LoadingModalOverlay
        open={busy}
        title={busyText}
        subtitle="Menghubungkan ke server meja FeltCrew..."
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<main className="min-h-[100dvh]" />}>
      <HomeContent />
    </Suspense>
  );
}
