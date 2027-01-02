'use client';

import {
  Bot,
  Coins,
  Eye,
  Gift,
  Info,
  Lightbulb,
  Megaphone,
  Menu,
  Mic,
  Play,
  RefreshCw,
  Settings,
  ShoppingBag,
  Smile,
  Trophy,
  Tv,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LoadingModalOverlay } from '@/components/ActionFeedbackOverlay';
import { AuthModal } from '@/components/AuthModal';
import { KineticGameTitle } from '@/components/KineticGameTitle';
import { LeaderboardModal } from '@/components/LeaderboardModal';
import { ModeToggle } from '@/components/ModeToggle';
import { AvatarPicker, PlayerAvatar } from '@/components/PlayerAvatar';
import { ProfileModal } from '@/components/ProfileModal';
import { RewardedAdModal } from '@/components/RewardedAdModal';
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
import { ENTRY_STAKE_OPTIONS, type EntryStakeOption } from '@/lib/economy/pot';
import type { ShopItem } from '@/lib/shop/catalog';
import { applyActiveTheme } from '@/lib/theme/applyTheme';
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
  const [adRefillOpen, setAdRefillOpen] = useState(false);
  const [quickStartOpen, setQuickStartOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('create');
  const [migrateNotice, setMigrateNotice] = useState<string | null>(null);

  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>(DEFAULT_AVATAR_ID);
  const [gameType, setGameType] = useState<GameType>('capsa-banting');
  const [roomCode, setRoomCode] = useState('');
  const [turnTimer, setTurnTimer] = useState<TurnTimerOption>(20);
  const [isPublic, setIsPublic] = useState(false);
  const [entryStake, setEntryStake] = useState<EntryStakeOption>(0);
  const [insufficientCoins, setInsufficientCoins] = useState(false);
  const [publicRooms, setPublicRooms] = useState<PublicRoomSummary[]>([]);
  const [publicTotal, setPublicTotal] = useState(0);
  const [publicHasMore, setPublicHasMore] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMoreRooms, setLoadingMoreRooms] = useState(false);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [paymentEnabled, setPaymentEnabled] = useState(false);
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
  const publicSentinelRef = useRef<HTMLDivElement | null>(null);
  const navMenuRef = useRef<HTMLDivElement | null>(null);
  const publicRoomsCountRef = useRef(10);

  useEffect(() => {
    publicRoomsCountRef.current = Math.max(10, publicRooms.length);
  }, [publicRooms.length]);

  useEffect(() => {
    if (!navMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (navMenuRef.current && !navMenuRef.current.contains(e.target as Node)) {
        setNavMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNavMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [navMenuOpen]);

  useEffect(() => {
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            settings?: SiteSettings;
            shopItems?: ShopItem[];
            paymentEnabled?: boolean;
          } | null,
        ) => {
          if (data?.settings) {
            setSiteSettings(data.settings);
            setGameType((cur) => {
              if (data.settings!.enabledGames[cur]) return cur;
              const firstEnabled = PLAYABLE_GAMES.find((g) => data.settings!.enabledGames[g.id]);
              return firstEnabled ? firstEnabled.id : cur;
            });
          }
          if (Array.isArray(data?.shopItems)) setCmsCatalog(data.shopItems);
          if (typeof data?.paymentEnabled === 'boolean') setPaymentEnabled(data.paymentEnabled);
        },
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    applyActiveTheme(auth.profile?.equippedTheme ?? 'classic-green', cmsCatalog);
  }, [auth.profile?.equippedTheme, cmsCatalog]);

  const fetchPublicRooms = useCallback(async (opts?: { append?: boolean; refreshCount?: number }) => {
    const append = opts?.append === true;
    const limit = append ? 10 : Math.min(50, Math.max(10, opts?.refreshCount ?? 10));
    const offset = append ? publicRoomsCountRef.current : 0;

    if (append) setLoadingMoreRooms(true);
    try {
      const res = await fetch(`/api/rooms?offset=${offset}&limit=${limit}`, { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as {
        rooms?: PublicRoomSummary[];
        total?: number;
        hasMore?: boolean;
      };
      if (res.ok && Array.isArray(data.rooms)) {
        const incoming = data.rooms;
        setPublicRooms((prev) => {
          if (!append) return incoming;
          const seen = new Set(prev.map((r) => r.roomCode));
          const merged = [...prev];
          for (const rm of incoming) {
            if (!seen.has(rm.roomCode)) {
              seen.add(rm.roomCode);
              merged.push(rm);
            }
          }
          return merged;
        });
        setPublicTotal(typeof data.total === 'number' ? data.total : incoming.length);
        setPublicHasMore(Boolean(data.hasMore));
      }
    } catch {
      // Ignore transient refresh failure
    } finally {
      if (append) setLoadingMoreRooms(false);
      else setLoadingRooms(false);
    }
  }, []);

  useEffect(() => {
    const sentinel = publicSentinelRef.current;
    if (!sentinel || !publicHasMore || loadingMoreRooms || loadingRooms) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void fetchPublicRooms({ append: true });
        }
      },
      { rootMargin: '140px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchPublicRooms, loadingMoreRooms, loadingRooms, publicHasMore, publicRooms.length]);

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
        void fetchPublicRooms({ refreshCount: publicRoomsCountRef.current });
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
      chosenStake?: EntryStakeOption;
      token: string | null;
    }) => {
      setBusy(true);
      setBusyText('Menyiapkan Ruangan...');
      setError(null);
      setInsufficientCoins(false);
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
            entryStake: params.chosenPublic ? (params.chosenStake ?? 0) : 0,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          code?: string;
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
            entryStake: params.chosenPublic ? (params.chosenStake ?? 0) : 0,
          });
          setAuthReason('create');
          setAuthOpen(true);
          return;
        }
        if (res.status === 402 || data.code === 'INSUFFICIENT_COINS') {
          setInsufficientCoins(true);
          setError(data.error ?? 'Saldo FeltCoins belum cukup untuk meja ini.');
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
      setInsufficientCoins(false);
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
          code?: string;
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
        if (res.status === 402 || data.code === 'INSUFFICIENT_COINS') {
          setInsufficientCoins(true);
          setError(data.error ?? 'Saldo FeltCoins belum cukup untuk bergabung.');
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
      if (pending.type === 'spectate') {
        router.push(`/room/${pending.code}?spectate=1`);
        return;
      }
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
          chosenStake: pending.entryStake,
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
  }, [auth, executeCreateRoom, executeJoinRoom, router]);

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
        entryStake: isPublic ? entryStake : 0,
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
      chosenStake: isPublic ? entryStake : 0,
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

  const handleSpectateRoom = (targetCode: string) => {
    const cleanCode = targetCode.trim().toUpperCase();
    if (auth.flags.requireLoginForPlay && !auth.profile) {
      savePendingRoomAction({ type: 'spectate', code: cleanCode });
      setAuthReason('join');
      setAuthOpen(true);
      return;
    }
    router.push(`/room/${cleanCode}?spectate=1`);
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

  const handleHeroPrimaryCta = () => {
    setError(null);
    setQuickStartOpen(true);
  };

  return (
    <div className="min-h-dvh w-full flex flex-col">
      {/* Clean Frosted Top Navbar */}
      <nav className="sticky top-0 z-30 w-full bg-[#061611]/80 backdrop-blur-md border-b border-white/10">
        <div className="w-full max-w-4xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 min-w-0 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/feltcrew-logo.webp"
              alt="FeltCrew"
              width={480}
              height={320}
              decoding="async"
              fetchPriority="high"
              className="h-9 sm:h-11 w-auto object-contain shrink-0 select-none"
            />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              data-testid="open-leaderboard-btn"
              onClick={() => setLeaderboardOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-(--text-primary) border border-white/10 hover:border-(--accent-gold)/45 transition"
              aria-label="Peringkat dan Bonus Harian"
            >
              <Trophy className="w-4 h-4 text-(--accent-gold)" aria-hidden="true" />
              <span className="hidden sm:inline">Peringkat</span>
              {canClaimDaily && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#071913]"
                  aria-label="Bonus harian siap diklaim"
                />
              )}
            </button>

            {paymentEnabled && (
              <button
                type="button"
                data-testid="open-shop-btn"
                onClick={() => setShopOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-(--text-primary) border border-white/10 hover:border-(--accent-gold)/45 transition"
                aria-label="Toko Kosmetik"
              >
                <ShoppingBag className="w-4 h-4 text-(--accent-gold)" aria-hidden="true" />
                <span className="hidden sm:inline">Toko</span>
              </button>
            )}

            {auth.profile ? (
              <button
                type="button"
                data-testid="open-profile-btn"
                onClick={() => setProfileOpen(true)}
                className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-100 border border-emerald-400/35 transition"
              >
                <PlayerAvatar
                  avatar={auth.profile.avatarPreset}
                  avatarUrl={auth.profile.avatarUrl}
                  alt={auth.profile.displayName}
                  size="xs"
                  className="ring-emerald-300"
                />
                <span className="max-w-[70px] truncate">{auth.profile.displayName}</span>
                <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-extrabold text-(--accent-gold)">
                  <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{auth.profile.coins.toLocaleString('id-ID')}</span>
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
                className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition"
              >
                Masuk
              </button>
            ) : null}

            <div className="relative" ref={navMenuRef}>
              <button
                type="button"
                data-testid="nav-menu-btn"
                aria-expanded={navMenuOpen}
                aria-haspopup="menu"
                aria-label="Menu lainnya"
                onClick={() => setNavMenuOpen((o) => !o)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-(--text-primary) border border-white/10 transition"
              >
                {navMenuOpen ? (
                  <X className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Menu className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {navMenuOpen && (
                <div
                  role="menu"
                  data-testid="nav-menu-dropdown"
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#091f17] border border-white/15 shadow-2xl p-2 space-y-1 z-40"
                >
                  <Link
                    href="/about"
                    role="menuitem"
                    data-testid="about-link"
                    onClick={() => setNavMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-(--text-primary) hover:bg-white/10 transition"
                  >
                    <Info className="w-4 h-4 text-(--accent-gold)" aria-hidden="true" />
                    <span>Tentang &amp; Kotak Saran</span>
                  </Link>
                  {auth.profile?.role === 'admin' && (
                    <Link
                      href="/admin"
                      role="menuitem"
                      data-testid="admin-nav-link"
                      onClick={() => setNavMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-sky-200 hover:bg-sky-500/15 transition"
                    >
                      <Settings className="w-4 h-4 text-sky-300" aria-hidden="true" />
                      <span>Portal Admin</span>
                    </Link>
                  )}
                  <div className="pt-1.5 mt-1 border-t border-white/10 px-2 pb-1 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-(--text-muted)">Mode</span>
                    <ModeToggle compact />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-3 pb-6 space-y-4">
        {siteSettings.maintenanceMode && (
          <div
            role="alert"
            className="rounded-xl bg-rose-950/85 border border-rose-400/50 px-4 py-2.5 flex items-center justify-center gap-2 text-center text-xs sm:text-sm font-bold text-rose-100"
          >
            <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>FeltCrew sedang dalam pemeliharaan sementara. Beberapa permainan mungkin tertahan sebentar.</span>
          </div>
        )}
        {siteSettings.announcementEnabled && siteSettings.announcementText && (
          <div
            role="status"
            data-testid="cms-announcement-banner"
            className="rounded-xl bg-amber-500/15 border border-(--accent-gold)/50 px-4 py-2 flex items-center justify-center gap-2 text-center text-xs sm:text-sm font-semibold text-amber-100"
          >
            <Megaphone className="w-4 h-4 shrink-0 text-(--accent-gold)" aria-hidden="true" />
            <span>{siteSettings.announcementText}</span>
          </div>
        )}

        {/* Marketing Strategist Hero + Kinetic Split-Flap Title + Clear Primary CTA */}
        <header className="text-center space-y-3 pt-1">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-(--accent-gold)/90">
            Meja Kartu Online Bersama Teman
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight flex justify-center">
            {siteSettings.heroTitle === DEFAULT_SITE_SETTINGS.heroTitle ? (
              <KineticGameTitle />
            ) : (
              siteSettings.heroTitle
            )}
          </h1>
          <p className="text-xs sm:text-sm text-(--text-muted) max-w-xl mx-auto leading-relaxed">
            {siteSettings.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1 max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              data-testid="hero-primary-cta"
              onClick={handleHeroPrimaryCta}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) transition shadow-[0_8px_24px_rgba(212,175,55,0.28)]"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Main Sekarang — Gratis</span>
            </button>
            <button
              type="button"
              data-testid="hero-secondary-cta"
              onClick={jumpToPublicRooms}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-white/5 hover:bg-white/10 text-(--text-primary) border border-white/20 hover:border-emerald-400/50 transition"
            >
              <Users className="w-4 h-4 text-emerald-300" aria-hidden="true" />
              <span>Gabung Meja Publik</span>
              {publicTotal > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/25 text-emerald-200 border border-emerald-400/40">
                  {publicTotal}
                </span>
              )}
            </button>
          </div>

          <p className="text-[11px] text-(--text-muted)/90">
            Main bareng 4 teman • Voice chat di meja • Gratis tanpa install
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs font-medium text-(--text-primary)/85 pt-0.5">
            <span className="inline-flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              <span>Voice Chat di Meja</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Smile className="w-3.5 h-3.5 text-(--accent-gold)" aria-hidden="true" />
              <span>Stiker Ekspresif</span>
            </span>
            {siteSettings.cardRecommendationEnabled && (
              <span className="inline-flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>Saran Kartu</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              <span>+Bot Siap</span>
            </span>
          </div>
        </header>

        {/* Compact 1-Row Identity Bar (Avatar + Nickname + Expandable Picker) */}
        <section id="play-panel" className="panel-card rounded-2xl p-3.5 sm:p-4 space-y-3 scroll-mt-20">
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
                className="ring-(--accent-gold) group-hover:scale-105 transition"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 focus:border-(--accent-gold) focus:outline-none text-sm sm:text-base placeholder:text-white/35"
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
                <span className="inline-flex items-center gap-1 font-extrabold text-(--accent-gold)">
                  <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{auth.profile.coins.toLocaleString('id-ID')}</span>
                </span>
              )}
              <span>
                <strong className="text-(--text-primary)">{activeStats.gamesPlayed}</strong> Main
              </span>
              <span>
                <strong className="text-emerald-400">{activeStats.gamesWon}</strong> Menang
              </span>
              <span>
                <strong className="text-(--accent-gold)">{activeStats.winRate.toFixed(0)}%</strong>{' '}
                WR
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {auth.profile && auth.profile.coins < 100 && (
                <button
                  type="button"
                  data-testid="low-coins-ad-btn"
                  onClick={() => setAdRefillOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 text-[11px] font-extrabold hover:bg-emerald-500/30 transition"
                >
                  <Tv className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Isi Koin (+100)</span>
                </button>
              )}
              {canClaimDaily && (
                <button
                  type="button"
                  onClick={() => setLeaderboardOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-(--accent-gold) text-[#0c2118] text-[11px] font-extrabold hover:bg-(--accent-gold-hover) transition"
                >
                  <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Klaim Harian</span>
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
                  className="text-[11px] font-medium text-(--text-muted) hover:text-red-300 transition"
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
                    className="text-(--text-muted)"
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

        {(error || auth.authError) && (
          <div
            role="alert"
            className="rounded-xl bg-red-950/75 border border-red-400/40 px-4 py-2.5 text-xs sm:text-sm text-red-100 flex flex-wrap items-center justify-between gap-2"
          >
            <span>{error ?? auth.authError}</span>
            {insufficientCoins && auth.profile && (
              <button
                type="button"
                onClick={() => setAdRefillOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) shrink-0"
              >
                <Tv className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tonton Iklan (+100 Koin)</span>
              </button>
            )}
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
                ? 'bg-(--accent-gold) text-[#0c2118]'
                : 'text-(--text-muted) hover:text-white'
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
                : 'text-(--text-muted) hover:text-white'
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
                : 'text-(--text-muted) hover:text-white'
            }`}
          >
            Publik ({publicTotal})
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
                <p className="text-xs text-(--text-muted)">
                  4 kursi per meja (bisa tambah Bot kalau kurang orang)
                </p>
              </div>

              {/* Game Picker: Big Two & Domino Gaple */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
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
                            ? 'bg-(--accent-gold) text-[#0c2118] border-(--accent-gold)'
                            : !enabled
                              ? 'bg-black/30 border-white/10 text-white/40 cursor-not-allowed'
                              : 'bg-white/5 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        <p className="font-extrabold">{g.label}</p>
                        <p
                          className={`text-[10px] ${
                            active ? 'text-[#0c2118]/80' : !enabled ? 'text-rose-300/80' : 'text-(--text-muted)'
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
                <p className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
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
                          ? 'bg-(--accent-gold) text-[#0c2118] border-(--accent-gold)'
                          : 'bg-white/5 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
                  Akses Ruangan
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="vis-private"
                    onClick={() => setIsPublic(false)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition text-left ${
                      !isPublic
                        ? 'bg-(--accent-gold) text-[#0c2118] border-(--accent-gold)'
                        : 'bg-white/5 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <p className="font-bold">Privat</p>
                    <p
                      className={`text-[10px] ${
                        !isPublic ? 'text-[#0c2118]/80' : 'text-(--text-muted)'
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
                        isPublic ? 'text-[#072116]/80' : 'text-(--text-muted)'
                      }`}
                    >
                      Daftar meja terbuka
                    </p>
                  </button>
                </div>
              </div>

              {isPublic && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
                    Pool Koin Meja Publik (Opsional)
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ENTRY_STAKE_OPTIONS.map((stake) => (
                      <button
                        key={stake}
                        type="button"
                        data-testid={`stake-${stake}`}
                        onClick={() => setEntryStake(stake)}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border transition ${
                          entryStake === stake
                            ? 'bg-emerald-500 text-[#072116] border-emerald-400'
                            : 'bg-white/5 border-white/15 hover:bg-white/10 text-(--text-primary)'
                        }`}
                      >
                        {stake === 0 ? 'Gratis' : stake.toLocaleString('id-ID')}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-(--text-muted)">
                    Khusus Meja Publik PvP (koin hiburan FeltCoins). Meja Privat tetap bebas tanpa batas minimum.
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              data-testid="create-room-btn"
              disabled={busy}
              onClick={() => void handleCreateRoom()}
              className="w-full py-3 rounded-xl font-extrabold text-sm sm:text-base bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-50 transition shadow-lg"
            >
              {busy ? 'Menyiapkan Ruangan...' : 'Buat Meja & Ajak Teman'}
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
                <p className="text-xs text-(--text-muted)">
                  Masukkan kode 6 karakter dari temanmu untuk langsung duduk di meja.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="room-code-input"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)"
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
                  className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/20 focus:border-(--accent-gold) focus:outline-none text-center text-2xl font-extrabold tracking-[0.25em] placeholder:text-white/25"
                />
              </div>

              <details className="rounded-xl bg-black/25 border border-white/10 px-3 py-2 text-xs text-(--text-muted)">
                <summary className="cursor-pointer font-semibold text-(--text-primary) select-none">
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
                <span
                  data-testid="public-rooms-total"
                  className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/35"
                >
                  {publicTotal}
                </span>
              </h2>
              <p className="text-xs text-(--text-muted)">
                Langsung gabung meja terbuka tanpa perlu kode undangan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void fetchPublicRooms({ refreshCount: publicRoomsCountRef.current })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Segarkan</span>
            </button>
          </div>

          {loadingRooms ? (
            <p className="text-xs text-(--text-muted) py-3 text-center">
              Memuat ruangan publik aktif...
            </p>
          ) : publicRooms.length === 0 ? (
            <div className="rounded-xl bg-black/20 border border-dashed border-white/15 px-4 py-5 text-center space-y-1">
              <p className="text-sm font-semibold text-(--text-primary)">
                Belum ada ruangan publik terbuka saat ini
              </p>
              <p className="text-xs text-(--text-muted)">
                Pilih akses <strong className="text-emerald-300">Publik</strong> saat membuat ruangan
                agar pemain lain bisa ikut bergabung.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {publicRooms.map((rm) => (
                  <div
                    key={rm.roomCode}
                    data-testid={`public-room-${rm.roomCode}`}
                    className="rounded-xl bg-black/30 border border-white/15 px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-(--accent-gold)/50 transition"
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
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-white/10 text-(--accent-gold) shrink-0">
                            {rm.gameType === 'domino-gaple' ? 'Gaple' : 'Big Two'}
                          </span>
                          {(rm.status !== 'lobby' || rm.playerCount >= rm.maxPlayers) && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-sky-500/20 text-sky-200 border border-sky-400/35 shrink-0">
                              Sedang Main
                            </span>
                          )}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-(--text-muted) flex-wrap">
                          <span className="font-mono font-bold text-(--accent-gold)">
                            {rm.roomCode}
                          </span>
                          <span>•</span>
                          <span>{rm.turnTimerSeconds === null ? 'Bebas' : `${rm.turnTimerSeconds}d`}</span>
                          <span>•</span>
                          <span className="text-emerald-300 font-semibold">
                            {rm.playerCount}/{rm.maxPlayers} pemain
                          </span>
                          {(rm.entryStake ?? 0) > 0 && (
                            <>
                              <span>•</span>
                              <span
                                data-testid={`public-room-stake-${rm.roomCode}`}
                                className="inline-flex items-center gap-0.5 text-amber-300 font-bold"
                              >
                                <Coins className="w-3 h-3" aria-hidden="true" />
                                <span>Min. {(rm.entryStake ?? 0).toLocaleString('id-ID')}</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {siteSettings.spectateEnabled && rm.canSpectate && (
                        <button
                          type="button"
                          data-testid={`spectate-room-${rm.roomCode}`}
                          disabled={busy}
                          onClick={() => handleSpectateRoom(rm.roomCode)}
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-bold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 disabled:opacity-45 transition"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Tonton</span>
                        </button>
                      )}
                      {rm.status === 'lobby' && rm.playerCount < rm.maxPlayers && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void joinByCode(rm.roomCode)}
                          className="px-3.5 py-2 rounded-lg text-xs font-extrabold bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-45 transition"
                        >
                          Gabung
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div
                ref={publicSentinelRef}
                data-testid="public-rooms-sentinel"
                className="flex flex-col items-center justify-center gap-2 pt-1"
              >
                {publicHasMore ? (
                  <button
                    type="button"
                    data-testid="load-more-rooms-btn"
                    disabled={loadingMoreRooms}
                    onClick={() => void fetchPublicRooms({ append: true })}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 border border-white/15 text-(--text-primary) disabled:opacity-50 transition"
                  >
                    {loadingMoreRooms ? 'Memuat ruangan berikutnya...' : 'Muat Lebih Banyak'}
                  </button>
                ) : (
                  <p className="text-[11px] text-(--text-muted)">
                    Semua ruangan publik telah ditampilkan ({publicRooms.length}/{publicTotal}).
                  </p>
                )}
              </div>
            </div>
          )}
        </section>

        <footer className="text-center text-xs text-(--text-muted) pt-1 pb-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <span>© {new Date().getFullYear()} FeltCrew • oleh Bagas Ramadhan (bagasrr)</span>
          <span>•</span>
          <Link href="/about" className="text-(--accent-gold) hover:underline font-semibold">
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
          catalog={cmsCatalog}
          onProfileUpdated={auth.refreshProfile}
          onOpenAdRefill={() => {
            setProfileOpen(false);
            setAdRefillOpen(true);
          }}
          onClose={() => setProfileOpen(false)}
          onUpdateProfile={auth.updateProfile}
          onUploadAvatar={auth.uploadAvatar}
          onMigrateLocalStats={auth.migrateLocalStats}
          onSignOut={auth.signOut}
        />
      )}

      {adRefillOpen && auth.profile && (
        <RewardedAdModal
          adRefills={auth.profile.adRefills}
          onClaimAdRefill={auth.claimAdRefill}
          onClose={() => setAdRefillOpen(false)}
        />
      )}

      {quickStartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="quick-start-modal"
          aria-labelledby="quick-start-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 anim-modal-pop">
            <header className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-(--accent-gold)">
                  Mulai Cepat
                </p>
                <h2 id="quick-start-title" className="text-xl font-extrabold mt-0.5">
                  Siap Main Bareng Teman?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setQuickStartOpen(false)}
                aria-label="Tutup"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <PlayerAvatar
                  avatar={avatar}
                  avatarUrl={auth.profile?.avatarUrl}
                  alt={nickname || 'Avatar'}
                  size="md"
                  className="ring-(--accent-gold)"
                />
                <input
                  type="text"
                  maxLength={18}
                  value={nickname}
                  onChange={(e) => handleNicknameChange(e.target.value)}
                  placeholder="Nama panggilanmu (mis. Bagas)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 focus:border-(--accent-gold) focus:outline-none text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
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
                        disabled={!enabled && auth.profile?.role !== 'admin'}
                        onClick={() => setGameType(g.id)}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition text-left ${
                          active
                            ? 'bg-(--accent-gold) text-[#0c2118] border-(--accent-gold)'
                            : 'bg-white/5 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        <p className="font-extrabold">{g.label}</p>
                        <p className={`text-[10px] ${active ? 'text-[#0c2118]/80' : 'text-(--text-muted)'}`}>
                          {enabled ? g.sub : 'Nonaktif'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setQuickStartOpen(false);
                  void handleCreateRoom();
                }}
                className="w-full py-3 rounded-xl font-extrabold text-sm bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-50 transition"
              >
                Buat Meja Baru &amp; Ajak Teman
              </button>

              <div className="flex items-center gap-2 text-[11px] text-(--text-muted)">
                <span className="h-px flex-1 bg-white/15" />
                <span>atau gabung meja</span>
                <span className="h-px flex-1 bg-white/15" />
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={roomCode}
                  onChange={(e) =>
                    setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                  }
                  placeholder="KODE"
                  className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/20 focus:border-(--accent-gold) focus:outline-none text-center font-mono font-extrabold tracking-widest uppercase text-sm"
                />
                <button
                  type="button"
                  disabled={busy || roomCode.length !== 6}
                  onClick={() => {
                    setQuickStartOpen(false);
                    void joinByCode(roomCode);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-45 transition"
                >
                  Gabung
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setQuickStartOpen(false);
                  jumpToPublicRooms();
                }}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/15 transition"
              >
                Lihat Daftar Meja Publik ({publicTotal})
              </button>
            </div>
          </div>
        </div>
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
          paymentEnabled={paymentEnabled}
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
    <Suspense fallback={<main className="min-h-dvh" />}>
      <HomeContent />
    </Suspense>
  );
}
