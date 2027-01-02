'use client';

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Crown,
  Eye,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LoadingModalOverlay } from '@/components/ActionFeedbackOverlay';
import {
  PaginationBar,
  SHOP_TYPE_LABELS,
  ShopItemDrawer,
  StickerDrawer,
} from '@/components/admin/AdminCrudDrawers';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { useAuth } from '@/hooks/useAuth';
import type { PaginationMeta } from '@/lib/admin/pagination';
import type { CmsShopItemRecord } from '@/lib/cms/server';
import { DEFAULT_SITE_SETTINGS, type CmsSticker, type SiteSettings } from '@/lib/cms/types';
import { convertImageToWebp } from '@/lib/media/toWebp';
import { formatIdr, type ShopItemType } from '@/lib/shop/catalog';

type AdminSection =
  | 'overview'
  | 'cms'
  | 'shop'
  | 'stickers'
  | 'users'
  | 'rooms'
  | 'feedback';

interface AdminOverviewRoom {
  roomCode: string;
  gameType: string;
  hostNickname: string;
  playerCount: number;
  status: string;
  isPublic: boolean;
  updatedAt: string;
}

interface AdminFeedback {
  id: number;
  name: string;
  contact: string | null;
  category: string;
  message: string;
  createdAt: string;
}

interface AdminUserRow {
  userId: string;
  email: string | null;
  displayName: string;
  role: 'user' | 'admin';
  isLifetimeVip: boolean;
  isVip: boolean;
  clubPassUntil: string | null;
  coins: number;
  rankPoints: number;
  isBanned: boolean;
  bannedReason: string | null;
  bannedAt: string | null;
  createdAt: string;
}

const DEFAULT_META: PaginationMeta = { page: 1, pageSize: 10, total: 0, totalPages: 1 };
const CLIENT_CACHE_TTL_MS = 30_000;

const NAV_ITEMS: {
  id: AdminSection;
  label: string;
  description: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Ringkasan', description: 'Metrik utama dan kendali operasional permainan', icon: LayoutDashboard },
  { id: 'cms', label: 'Pengaturan Website', description: 'Kelola judul hero, pengumuman, dan status mode permainan', icon: SlidersHorizontal },
  { id: 'shop', label: 'Tema & Katalog Toko', description: 'Kelola tema meja, efek bomb, paket stiker, dan Club Pass', icon: Store },
  { id: 'stickers', label: 'Koleksi Stiker', description: 'Kelola dan unggah aset stiker reaksi di meja permainan', icon: Smile },
  { id: 'users', label: 'Pengguna & VIP', description: 'Daftar akun terdaftar, status VIP, dan peran administrator', icon: Users },
  { id: 'rooms', label: 'Ruangan Aktif', description: 'Pantau dan tutup ruangan permainan yang sedang berjalan', icon: LayoutGrid },
  { id: 'feedback', label: 'Kotak Saran', description: 'Tinjau laporan kendala dan masukan dari pemain', icon: MessageSquare },
];

export default function AdminPortalPage() {
  const auth = useAuth();
  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState('Memuat data administrator...');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paymentEnabled, setPaymentEnabled] = useState(false);

  // Client-side short TTL cache (invalidated on any mutation or manual refresh)
  const cacheRef = useRef<Map<string, { data: unknown; expiresAt: number }>>(new Map());

  // Overview / CMS / Rooms / Feedback
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [metrics, setMetrics] = useState({ totalUsers: 0, vipUsers: 0, activeRooms: 0, totalFeedback: 0 });
  const [rooms, setRooms] = useState<AdminOverviewRoom[]>([]);
  const [roomsMeta, setRoomsMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [feedbacks, setFeedbacks] = useState<AdminFeedback[]>([]);
  const [feedbacksMeta, setFeedbacksMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [selectedFeedback, setSelectedFeedback] = useState<AdminFeedback | null>(null);
  const [confirmCloseRoom, setConfirmCloseRoom] = useState<string | null>(null);

  // Shop Items
  const [shopItems, setShopItems] = useState<CmsShopItemRecord[]>([]);
  const [shopMeta, setShopMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [shopQuery, setShopQuery] = useState('');
  const [shopTypeFilter, setShopTypeFilter] = useState<'all' | ShopItemType>('all');
  const [shopDrawerOpen, setShopDrawerOpen] = useState(false);
  const [shopDrawerMode, setShopDrawerMode] = useState<'create' | 'edit'>('create');
  const [activeShopItem, setActiveShopItem] = useState<CmsShopItemRecord | null>(null);

  // Stickers
  const [stickers, setStickers] = useState<CmsSticker[]>([]);
  const [stickersMeta, setStickersMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [stickerQuery, setStickerQuery] = useState('');
  const [stickerStatusFilter, setStickerStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [stickerDrawerOpen, setStickerDrawerOpen] = useState(false);
  const [stickerDrawerMode, setStickerDrawerMode] = useState<'create' | 'edit'>('create');
  const [activeSticker, setActiveSticker] = useState<CmsSticker | null>(null);

  // Users
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [usersMeta, setUsersMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [userQuery, setUserQuery] = useState('');
  const [coinModalUser, setCoinModalUser] = useState<AdminUserRow | null>(null);
  const [coinDeltaInput, setCoinDeltaInput] = useState('500');
  const [banModalUser, setBanModalUser] = useState<AdminUserRow | null>(null);
  const [banReasonInput, setBanReasonInput] = useState('');

  const authHeader = useCallback(
    (): Record<string, string> =>
      auth.accessToken ? { Authorization: `Bearer ${auth.accessToken}` } : {},
    [auth.accessToken],
  );

  const readCache = <T,>(key: string): T | null => {
    const entry = cacheRef.current.get(key);
    if (!entry || entry.expiresAt < Date.now()) return null;
    return entry.data as T;
  };

  const writeCache = (key: string, data: unknown) => {
    cacheRef.current.set(key, { data, expiresAt: Date.now() + CLIENT_CACHE_TTL_MS });
  };

  const loadOverview = useCallback(
    async (opts?: { roomPage?: number; feedbackPage?: number; force?: boolean }) => {
      if (!auth.accessToken) return;
      const roomPage = opts?.roomPage ?? roomsMeta.page;
      const feedbackPage = opts?.feedbackPage ?? feedbacksMeta.page;
      const url = `/api/admin/overview?roomPage=${roomPage}&roomPageSize=10&feedbackPage=${feedbackPage}&feedbackPageSize=10`;
      if (!opts?.force) {
        const cached = readCache<{
          settings: SiteSettings;
          paymentEnabled: boolean;
          metrics: typeof metrics;
          rooms: AdminOverviewRoom[];
          roomsPagination: PaginationMeta;
          feedbacks: AdminFeedback[];
          feedbacksPagination: PaginationMeta;
        }>(url);
        if (cached) {
          setSettings(cached.settings);
          setPaymentEnabled(cached.paymentEnabled);
          setMetrics(cached.metrics);
          setRooms(cached.rooms);
          setRoomsMeta(cached.roomsPagination);
          setFeedbacks(cached.feedbacks);
          setFeedbacksMeta(cached.feedbacksPagination);
          return;
        }
      }

      setBusy(true);
      setBusyLabel('Memuat ringkasan sistem...');
      setError(null);
      try {
        const res = await fetch(url, { headers: authHeader(), cache: 'no-store' });
        const data = (await res.json().catch(() => ({}))) as {
          settings?: SiteSettings;
          paymentEnabled?: boolean;
          metrics?: typeof metrics;
          rooms?: AdminOverviewRoom[];
          roomsPagination?: PaginationMeta;
          feedbacks?: AdminFeedback[];
          feedbacksPagination?: PaginationMeta;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? 'Gagal memuat ringkasan administrator.');
          return;
        }
        if (data.settings) setSettings(data.settings);
        if (typeof data.paymentEnabled === 'boolean') setPaymentEnabled(data.paymentEnabled);
        if (data.metrics) setMetrics(data.metrics);
        if (data.rooms) setRooms(data.rooms);
        if (data.roomsPagination) setRoomsMeta(data.roomsPagination);
        if (data.feedbacks) setFeedbacks(data.feedbacks);
        if (data.feedbacksPagination) setFeedbacksMeta(data.feedbacksPagination);
        writeCache(url, data);
      } finally {
        setBusy(false);
      }
    },
    [auth.accessToken, authHeader, feedbacksMeta.page, roomsMeta.page],
  );

  const loadShopItems = useCallback(
    async (opts?: { page?: number; q?: string; type?: 'all' | ShopItemType; force?: boolean }) => {
      if (!auth.accessToken) return;
      const page = opts?.page ?? shopMeta.page;
      const q = opts?.q ?? shopQuery;
      const type = opts?.type ?? shopTypeFilter;
      const params = new URLSearchParams({
        page: String(page),
        pageSize: '10',
        type,
      });
      if (q.trim()) params.set('q', q.trim());
      const url = `/api/admin/shop-items?${params.toString()}`;

      if (!opts?.force) {
        const cached = readCache<{ items: CmsShopItemRecord[]; pagination: PaginationMeta }>(url);
        if (cached) {
          setShopItems(cached.items);
          setShopMeta(cached.pagination);
          return;
        }
      }

      setBusy(true);
      setBusyLabel('Memuat katalog produk...');
      setError(null);
      try {
        const res = await fetch(url, { headers: authHeader(), cache: 'no-store' });
        const data = (await res.json().catch(() => ({}))) as {
          items?: CmsShopItemRecord[];
          pagination?: PaginationMeta;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? 'Gagal memuat katalog toko.');
          return;
        }
        setShopItems(data.items ?? []);
        setShopMeta(data.pagination ?? DEFAULT_META);
        writeCache(url, data);
      } finally {
        setBusy(false);
      }
    },
    [auth.accessToken, authHeader, shopMeta.page, shopQuery, shopTypeFilter],
  );

  const loadStickers = useCallback(
    async (opts?: { page?: number; q?: string; status?: 'all' | 'active' | 'inactive'; force?: boolean }) => {
      if (!auth.accessToken) return;
      const page = opts?.page ?? stickersMeta.page;
      const q = opts?.q ?? stickerQuery;
      const status = opts?.status ?? stickerStatusFilter;
      const params = new URLSearchParams({
        page: String(page),
        pageSize: '10',
        status,
      });
      if (q.trim()) params.set('q', q.trim());
      const url = `/api/admin/stickers?${params.toString()}`;

      if (!opts?.force) {
        const cached = readCache<{ stickers: CmsSticker[]; pagination: PaginationMeta }>(url);
        if (cached) {
          setStickers(cached.stickers);
          setStickersMeta(cached.pagination);
          return;
        }
      }

      setBusy(true);
      setBusyLabel('Memuat koleksi stiker...');
      setError(null);
      try {
        const res = await fetch(url, { headers: authHeader(), cache: 'no-store' });
        const data = (await res.json().catch(() => ({}))) as {
          stickers?: CmsSticker[];
          pagination?: PaginationMeta;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? 'Gagal memuat koleksi stiker.');
          return;
        }
        setStickers(data.stickers ?? []);
        setStickersMeta(data.pagination ?? DEFAULT_META);
        writeCache(url, data);
      } finally {
        setBusy(false);
      }
    },
    [auth.accessToken, authHeader, stickerQuery, stickerStatusFilter, stickersMeta.page],
  );

  const loadUsers = useCallback(
    async (opts?: { page?: number; q?: string; force?: boolean }) => {
      if (!auth.accessToken) return;
      const page = opts?.page ?? usersMeta.page;
      const q = opts?.q ?? userQuery;
      const params = new URLSearchParams({ page: String(page), pageSize: '10' });
      if (q.trim()) params.set('q', q.trim());
      const url = `/api/admin/users?${params.toString()}`;

      if (!opts?.force) {
        const cached = readCache<{ users: AdminUserRow[]; pagination: PaginationMeta }>(url);
        if (cached) {
          setUsers(cached.users);
          setUsersMeta(cached.pagination);
          return;
        }
      }

      setBusy(true);
      setBusyLabel('Memuat daftar pengguna...');
      setError(null);
      try {
        const res = await fetch(url, { headers: authHeader(), cache: 'no-store' });
        const data = (await res.json().catch(() => ({}))) as {
          users?: AdminUserRow[];
          pagination?: PaginationMeta;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? 'Gagal memuat daftar pengguna.');
          return;
        }
        setUsers(data.users ?? []);
        setUsersMeta(data.pagination ?? DEFAULT_META);
        writeCache(url, data);
      } finally {
        setBusy(false);
      }
    },
    [auth.accessToken, authHeader, userQuery, usersMeta.page],
  );

  const refreshCurrentSection = useCallback(
    async (clearAll = true) => {
      if (clearAll) cacheRef.current.clear();
      if (section === 'overview' || section === 'cms' || section === 'rooms' || section === 'feedback') {
        await loadOverview({ force: true });
      } else if (section === 'shop') {
        await loadShopItems({ force: true });
      } else if (section === 'stickers') {
        await loadStickers({ force: true });
      } else if (section === 'users') {
        await loadUsers({ force: true });
      }
    },
    [loadOverview, loadShopItems, loadStickers, loadUsers, section],
  );

  useEffect(() => {
    if (auth.loading || !auth.profile || auth.profile.role !== 'admin') return;
    if (section === 'overview' || section === 'cms' || section === 'rooms' || section === 'feedback') {
      void loadOverview();
    } else if (section === 'shop') {
      void loadShopItems();
    } else if (section === 'stickers') {
      void loadStickers();
    } else if (section === 'users') {
      void loadUsers();
    }
  }, [auth.loading, auth.profile, loadOverview, loadShopItems, loadStickers, loadUsers, section]);

  const handleSaveSettings = async (patch: Partial<SiteSettings>) => {
    setBusy(true);
    setBusyLabel('Menyimpan pengaturan website...');
    setNotice(null);
    setError(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(patch),
      });
      const data = (await res.json().catch(() => ({}))) as {
        settings?: SiteSettings;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Gagal menyimpan pengaturan.');
        return;
      }
      if (data.settings) setSettings(data.settings);
      cacheRef.current.clear();
      setNotice(data.message ?? 'Pengaturan website berhasil disimpan.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveShopItem = async (
    payload: Record<string, unknown>,
    mode: 'create' | 'edit',
  ): Promise<boolean> => {
    setBusy(true);
    setBusyLabel(mode === 'create' ? 'Menambahkan produk baru...' : 'Menyimpan perubahan produk...');
    setNotice(null);
    setError(null);
    try {
      const res = await fetch('/api/admin/shop-items', {
        method: mode === 'create' ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal menyimpan produk.');
        return false;
      }
      cacheRef.current.clear();
      setNotice(data.message ?? 'Produk berhasil disimpan.');
      await loadShopItems({ force: true });
      return true;
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteShopItem = async (id: string): Promise<boolean> => {
    setBusy(true);
    setBusyLabel('Menghapus produk...');
    setNotice(null);
    setError(null);
    try {
      const res = await fetch(`/api/admin/shop-items?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeader(),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal menghapus produk.');
        return false;
      }
      cacheRef.current.clear();
      setNotice(data.message ?? 'Produk berhasil dihapus.');
      await loadShopItems({ page: 1, force: true });
      return true;
    } finally {
      setBusy(false);
    }
  };

  const handleUploadAsset = async (
    file: File,
    folder = 'stickers',
    maxDimension = 1920,
  ): Promise<string | null> => {
    setBusyLabel('Mengonversi WebP & mengunggah gambar...');
    setError(null);
    const optimized = await convertImageToWebp(file, maxDimension);
    const form = new FormData();
    form.append('file', optimized);
    form.append('folder', folder);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: authHeader(),
      body: form,
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      setError(data.error ?? 'Gagal mengunggah gambar.');
      return null;
    }
    return data.url;
  };

  const handleUploadStickerImage = async (file: File): Promise<string | null> =>
    handleUploadAsset(file, 'stickers', 512);

  const handleSaveSticker = async (
    payload: Record<string, unknown>,
    mode: 'create' | 'edit',
  ): Promise<boolean> => {
    setBusy(true);
    setBusyLabel(mode === 'create' ? 'Menambahkan stiker baru...' : 'Menyimpan perubahan stiker...');
    setNotice(null);
    setError(null);
    try {
      const res = await fetch('/api/admin/stickers', {
        method: mode === 'create' ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal menyimpan stiker.');
        return false;
      }
      cacheRef.current.clear();
      setNotice(data.message ?? 'Stiker berhasil disimpan.');
      await loadStickers({ force: true });
      return true;
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSticker = async (id: string): Promise<boolean> => {
    setBusy(true);
    setBusyLabel('Menghapus stiker...');
    setNotice(null);
    setError(null);
    try {
      const res = await fetch(`/api/admin/stickers?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeader(),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal menghapus stiker.');
        return false;
      }
      cacheRef.current.clear();
      setNotice(data.message ?? 'Stiker berhasil dihapus.');
      await loadStickers({ page: 1, force: true });
      return true;
    } finally {
      setBusy(false);
    }
  };

  const handleCloseRoom = async (roomCode: string) => {
    setBusy(true);
    setBusyLabel(`Menutup ruangan ${roomCode}...`);
    setNotice(null);
    setError(null);
    try {
      const res = await fetch(`/api/admin/rooms/${encodeURIComponent(roomCode)}`, {
        method: 'DELETE',
        headers: authHeader(),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal menutup ruangan.');
        return;
      }
      setConfirmCloseRoom(null);
      cacheRef.current.clear();
      setNotice(data.message ?? `Ruangan ${roomCode} berhasil ditutup.`);
      await loadOverview({ force: true });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateUser = async (payload: {
    userId: string;
    role?: 'user' | 'admin';
    isLifetimeVip?: boolean;
    grantVipDays?: number;
    coinsDelta?: number;
    isBanned?: boolean;
    bannedReason?: string;
  }): Promise<boolean> => {
    setBusy(true);
    setBusyLabel('Memperbarui data pengguna...');
    setNotice(null);
    setError(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal memperbarui pengguna.');
        return false;
      }
      cacheRef.current.clear();
      setNotice(data.message ?? 'Data pengguna berhasil diperbarui.');
      await loadUsers({ force: true });
      return true;
    } finally {
      setBusy(false);
    }
  };

  if (auth.loading) {
    return (
      <main className="min-h-dvh flex items-center justify-center p-6">
        <p className="text-sm text-(--text-muted)">Memeriksa sesi administrator...</p>
      </main>
    );
  }

  if (!auth.profile) {
    return (
      <main className="min-h-dvh flex items-center justify-center p-4">
        <div className="panel-card rounded-2xl max-w-md w-full p-6 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-(--accent-gold)/15 border border-(--accent-gold)/40 flex items-center justify-center text-(--accent-gold)">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold">Portal Administrator FeltCrew</h1>
          <p className="text-xs sm:text-sm text-(--text-muted) leading-relaxed">
            Silakan masuk menggunakan akun Google administrator untuk mengelola pengaturan website,
            katalog produk, koleksi stiker, dan pemantauan ruangan aktif.
          </p>
          {auth.flags.googleEnabled ? (
            auth.flags.googleClientId ? (
              <GoogleSignInButton
                clientId={auth.flags.googleClientId}
                onIdToken={async (idToken, rawNonce) => {
                  const res = await auth.signInWithGoogleIdToken(idToken, rawNonce);
                  if (!res.ok) setError(res.error);
                }}
                onFallbackClick={() => void auth.signInWithGoogle('/admin')}
              />
            ) : (
              <button
                type="button"
                onClick={() => void auth.signInWithGoogle('/admin')}
                className="w-full py-2.5 rounded-xl text-sm font-bold bg-white text-[#111827] hover:bg-gray-100 transition"
              >
                Masuk dengan Akun Google
              </button>
            )
          ) : (
            <p className="text-xs text-amber-200">Layanan login Google belum aktif pada lingkungan ini.</p>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--accent-gold) hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </main>
    );
  }

  if (auth.profile.role !== 'admin') {
    return (
      <main className="min-h-dvh flex items-center justify-center p-4">
        <div className="panel-card rounded-2xl max-w-md w-full p-6 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-center text-rose-300">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold">Akses Ditolak</h1>
          <p className="text-xs sm:text-sm text-(--text-muted)">
            Akun <strong>{auth.profile.displayName}</strong> tidak memiliki hak akses administrator.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </main>
    );
  }

  const activeNav = NAV_ITEMS.find((item) => item.id === section) ?? NAV_ITEMS[0]!;

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#06150f] border-r border-white/10">
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/feltcrew-icon.webp"
            alt="FeltCrew"
            width={36}
            height={36}
            className="w-9 h-9 rounded-lg object-contain shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">FeltCrew Admin</p>
            <p className="text-[11px] text-(--text-muted) truncate">Panel Manajemen</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Tutup navigasi"
          className="lg:hidden p-1.5 rounded-lg bg-white/5 hover:bg-white/10"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Navigasi Administrator">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`admin-nav-${item.id}`}
              onClick={() => {
                setSection(item.id);
                setMobileNavOpen(false);
                setNotice(null);
                setError(null);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition text-left ${
                active
                  ? 'bg-(--accent-gold) text-[#0c2118]'
                  : 'text-(--text-muted) hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2.5">
        <div className="px-3 py-2 rounded-xl bg-black/30 border border-white/10">
          <p className="text-xs font-semibold text-white truncate">{auth.profile.displayName}</p>
          <p className="text-[11px] text-(--accent-gold) inline-flex items-center gap-1">
            <Crown className="w-3 h-3 fill-current" aria-hidden="true" />
            <span>Administrator</span>
          </p>
        </div>
        <Link
          href="/"
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-(--text-primary) border border-white/10 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh w-full flex bg-[#071611]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-dvh">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-black/60"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-[#071611]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu sidebar"
              className="lg:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 shrink-0"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-white truncate">{activeNav.label}</h1>
              <p className="text-[11px] sm:text-xs text-(--text-muted) truncate hidden sm:block">
                {activeNav.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                paymentEnabled
                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                  : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
              }`}
            >
              <span>Pembayaran QRIS: {paymentEnabled ? 'Aktif' : 'Nonaktif'}</span>
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={() => void refreshCurrentSection(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 disabled:opacity-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Segarkan</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-5 max-w-6xl w-full mx-auto">
          {error && (
            <div role="alert" className="rounded-xl bg-rose-950/75 border border-rose-500/40 px-4 py-3 text-xs text-rose-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div role="status" className="rounded-xl bg-emerald-950/75 border border-emerald-400/40 px-4 py-3 text-xs text-emerald-100 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}

          {/* RINGKASAN */}
          {section === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: 'Total Pengguna', value: metrics.totalUsers, icon: Users },
                  { label: 'Anggota VIP Aktif', value: metrics.vipUsers, icon: Crown },
                  { label: 'Ruangan Aktif', value: metrics.activeRooms, icon: LayoutGrid },
                  { label: 'Total Masukan', value: metrics.totalFeedback, icon: MessageSquare },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="panel-card rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between text-(--text-muted)">
                        <span className="text-[11px] font-semibold">{stat.label}</span>
                        <Icon className="w-4 h-4 text-(--accent-gold)" aria-hidden="true" />
                      </div>
                      <p className="text-2xl font-bold text-white">{stat.value.toLocaleString('id-ID')}</p>
                    </div>
                  );
                })}
              </div>

              <section className="panel-card rounded-2xl p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-white">Kendali Operasional Permainan</h2>
                  <p className="text-xs text-(--text-muted)">
                    Aktifkan atau nonaktifkan mode permainan dan pemeliharaan website secara langsung.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {([
                    { key: 'capsa-banting' as const, label: 'Mode Big Two', desc: '13 kartu, aturan Bomb global' },
                    { key: 'domino-gaple' as const, label: 'Mode Domino Gaple', desc: '4 pemain, 7 batu domino' },
                  ]).map((gm) => {
                    const active = settings.enabledGames[gm.key];
                    return (
                      <div key={gm.key} className="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-white">{gm.label}</p>
                          <p className="text-[11px] text-(--text-muted)">{gm.desc}</p>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void handleSaveSettings({
                              enabledGames: { ...settings.enabledGames, [gm.key]: !active },
                            })
                          }
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                            active
                              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                              : 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                          }`}
                        >
                          {active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </div>
                    );
                  })}

                  <div className="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-white">Mode Pemeliharaan</p>
                      <p className="text-[11px] text-(--text-muted)">Menahan pembuatan meja baru sementara</p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void handleSaveSettings({ maintenanceMode: !settings.maintenanceMode })
                      }
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                        settings.maintenanceMode
                          ? 'bg-rose-600 text-white'
                          : 'bg-white/10 text-(--text-muted) border border-white/15'
                      }`}
                    >
                      {settings.maintenanceMode ? 'Aktif' : 'Mati'}
                    </button>
                  </div>

                  <div className="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-white">Mode Menonton (Spectate)</p>
                      <p className="text-[11px] text-(--text-muted)">Izinkan pengguna login menonton ruang publik</p>
                    </div>
                    <button
                      type="button"
                      data-testid="admin-toggle-spectate"
                      disabled={busy}
                      onClick={() =>
                        void handleSaveSettings({ spectateEnabled: !settings.spectateEnabled })
                      }
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                        settings.spectateEnabled
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                          : 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                      }`}
                    >
                      {settings.spectateEnabled ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>

                  <div className="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-white">Live Chat Ruang Publik</p>
                      <p className="text-[11px] text-(--text-muted)">Komentar &amp; stiker real-time untuk penonton</p>
                    </div>
                    <button
                      type="button"
                      data-testid="admin-toggle-livechat"
                      disabled={busy}
                      onClick={() =>
                        void handleSaveSettings({ liveChatEnabled: !settings.liveChatEnabled })
                      }
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                        settings.liveChatEnabled
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                          : 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                      }`}
                    >
                      {settings.liveChatEnabled ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>

                  <div className="rounded-xl bg-black/30 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-white">Rekomendasi Kartu &amp; Batu</p>
                      <p className="text-[11px] text-(--text-muted)">Sorot otomatis &amp; tombol Saran di Big Two dan Gaple</p>
                    </div>
                    <button
                      type="button"
                      data-testid="admin-toggle-recommendation"
                      disabled={busy}
                      onClick={() =>
                        void handleSaveSettings({
                          cardRecommendationEnabled: !settings.cardRecommendationEnabled,
                        })
                      }
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                        settings.cardRecommendationEnabled
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                          : 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                      }`}
                    >
                      {settings.cardRecommendationEnabled ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* PENGATURAN WEBSITE (CMS) */}
          {section === 'cms' && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSaveSettings(settings);
                }}
                className="lg:col-span-3 panel-card rounded-2xl p-5 space-y-4"
              >
                <h2 className="text-sm font-bold text-white">Form Konten Beranda</h2>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-(--text-muted)">Judul Hero Utama</span>
                  <input
                    type="text"
                    value={settings.heroTitle}
                    onChange={(e) => setSettings((s) => ({ ...s, heroTitle: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-xs sm:text-sm"
                  />
                  <span className="text-[10px] text-(--text-muted)">
                    Biarkan sesuai teks bawaan jika ingin tetap menampilkan animasi judul berputar otomatis.
                  </span>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[11px] font-semibold text-(--text-muted)">Subjudul Hero</span>
                  <textarea
                    rows={3}
                    value={settings.heroSubtitle}
                    onChange={(e) => setSettings((s) => ({ ...s, heroSubtitle: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-xs sm:text-sm resize-none"
                  />
                </label>

                <div className="space-y-2 rounded-xl bg-black/25 border border-white/10 p-3.5">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-xs font-semibold text-white">Aktifkan Banner Pengumuman</span>
                    <input
                      type="checkbox"
                      checked={settings.announcementEnabled}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, announcementEnabled: e.target.checked }))
                      }
                      className="w-4 h-4 accent-emerald-500"
                    />
                  </label>
                  <input
                    type="text"
                    value={settings.announcementText}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, announcementText: e.target.value }))
                    }
                    placeholder="Contoh: Turnamen komunitas dimulai Sabtu pukul 20.00 WIB."
                    className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="flex items-center justify-between gap-2 rounded-xl bg-black/25 border border-white/10 px-3.5 py-2.5 cursor-pointer">
                    <span className="text-xs font-semibold text-white">Mode Menonton Publik</span>
                    <input
                      type="checkbox"
                      checked={settings.spectateEnabled}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, spectateEnabled: e.target.checked }))
                      }
                      className="w-4 h-4 accent-emerald-500"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded-xl bg-black/25 border border-white/10 px-3.5 py-2.5 cursor-pointer">
                    <span className="text-xs font-semibold text-white">Live Chat Publik</span>
                    <input
                      type="checkbox"
                      checked={settings.liveChatEnabled}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, liveChatEnabled: e.target.checked }))
                      }
                      className="w-4 h-4 accent-emerald-500"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded-xl bg-black/25 border border-white/10 px-3.5 py-2.5 cursor-pointer">
                    <span className="text-xs font-semibold text-white">Rekomendasi Kartu</span>
                    <input
                      type="checkbox"
                      checked={settings.cardRecommendationEnabled}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          cardRecommendationEnabled: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-emerald-500"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-50"
                  >
                    Simpan Pengaturan
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((s) => ({
                        ...s,
                        heroTitle: DEFAULT_SITE_SETTINGS.heroTitle,
                        heroSubtitle: DEFAULT_SITE_SETTINGS.heroSubtitle,
                      }))
                    }
                    className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/15"
                  >
                    Kembalikan Bawaan
                  </button>
                </div>
              </form>

              <aside className="lg:col-span-2 panel-card rounded-2xl p-5 space-y-3 h-fit">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--accent-gold)">
                  Pratinjau Langsung
                </p>
                {settings.announcementEnabled && settings.announcementText && (
                  <div className="rounded-lg bg-amber-500/15 border border-(--accent-gold)/45 px-3 py-2 text-[11px] text-amber-100">
                    {settings.announcementText}
                  </div>
                )}
                <div className="rounded-xl bg-black/35 border border-white/10 p-4 space-y-1.5 text-center">
                  <p className="text-sm font-bold text-white">{settings.heroTitle}</p>
                  <p className="text-xs text-(--text-muted) leading-relaxed">{settings.heroSubtitle}</p>
                </div>
                <p className="text-[11px] text-(--text-muted)">
                  Perubahan tersimpan langsung ke database dan cache server diperbarui otomatis.
                </p>
              </aside>
            </div>
          )}

          {/* TEMA & KATALOG TOKO */}
          {section === 'shop' && (
            <section className="panel-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <Search className="w-3.5 h-3.5 text-(--text-muted) absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="text"
                      value={shopQuery}
                      onChange={(e) => setShopQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void loadShopItems({ page: 1, q: shopQuery, force: true });
                      }}
                      placeholder="Cari nama atau kode produk..."
                      className="w-full pl-8 pr-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
                    />
                  </div>
                  <select
                    value={shopTypeFilter}
                    onChange={(e) => {
                      const next = e.target.value as 'all' | ShopItemType;
                      setShopTypeFilter(next);
                      void loadShopItems({ page: 1, type: next, force: true });
                    }}
                    className="px-3 py-2 rounded-lg bg-[#0d241b] border border-white/15 text-xs"
                  >
                    <option value="all">Semua Kategori</option>
                    <option value="theme">Tema Meja</option>
                    <option value="bomb_fx">Efek Bomb</option>
                    <option value="sticker_pack">Paket Stiker</option>
                    <option value="club_pass">Club Pass VIP</option>
                  </select>
                </div>

                <button
                  type="button"
                  data-testid="admin-add-shop-btn"
                  onClick={() => {
                    setActiveShopItem(null);
                    setShopDrawerMode('create');
                    setShopDrawerOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Tambah Produk</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-(--text-muted)">
                      <th className="py-2.5 px-2">Produk</th>
                      <th className="py-2.5 px-2">Kategori</th>
                      <th className="py-2.5 px-2">Harga Koin</th>
                      <th className="py-2.5 px-2">Harga QRIS</th>
                      <th className="py-2.5 px-2">Status</th>
                      <th className="py-2.5 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    {shopItems.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-(--text-muted)">
                          Tidak ada produk yang cocok dengan filter saat ini.
                        </td>
                      </tr>
                    ) : (
                      shopItems.map((item) => (
                        <tr key={item.id} className="hover:bg-white/[0.03]">
                          <td className="py-3 px-2">
                            <div className="flex items-center gap-2.5">
                              <span className={`w-8 h-8 rounded-lg bg-linear-to-br ${item.previewGradient} border border-white/20 shrink-0`} />
                              <div className="min-w-0">
                                <p className="font-semibold text-white truncate">{item.name}</p>
                                <p className="text-[11px] text-(--text-muted) font-mono truncate">{item.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-2 text-(--text-muted)">{SHOP_TYPE_LABELS[item.type]}</td>
                          <td className="py-3 px-2 font-semibold text-(--accent-gold)">
                            {item.priceCoins !== null ? `${item.priceCoins.toLocaleString('id-ID')} Koin` : 'Khusus QRIS'}
                          </td>
                          <td className="py-3 px-2 text-white">{formatIdr(item.priceIdr)}</td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${item.isActive ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30' : 'bg-rose-500/15 text-rose-200 border-rose-400/30'}`}>
                              {item.isActive ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveShopItem(item);
                                setShopDrawerMode('edit');
                                setShopDrawerOpen(true);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/5 hover:bg-white/15 border border-white/15"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                              <span>Detail &amp; Ubah</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                meta={shopMeta}
                disabled={busy}
                onPageChange={(nextPage) => void loadShopItems({ page: nextPage })}
              />
            </section>
          )}

          {/* KOLEKSI STIKER */}
          {section === 'stickers' && (
            <section className="panel-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <Search className="w-3.5 h-3.5 text-(--text-muted) absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="text"
                      value={stickerQuery}
                      onChange={(e) => setStickerQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void loadStickers({ page: 1, q: stickerQuery, force: true });
                      }}
                      placeholder="Cari label atau kode stiker..."
                      className="w-full pl-8 pr-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
                    />
                  </div>
                  <select
                    value={stickerStatusFilter}
                    onChange={(e) => {
                      const next = e.target.value as 'all' | 'active' | 'inactive';
                      setStickerStatusFilter(next);
                      void loadStickers({ page: 1, status: next, force: true });
                    }}
                    className="px-3 py-2 rounded-lg bg-[#0d241b] border border-white/15 text-xs"
                  >
                    <option value="all">Semua Status</option>
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                  </select>
                </div>

                <button
                  type="button"
                  data-testid="admin-add-sticker-btn"
                  onClick={() => {
                    setActiveSticker(null);
                    setStickerDrawerMode('create');
                    setStickerDrawerOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Tambah Stiker</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-(--text-muted)">
                      <th className="py-2.5 px-2">Stiker</th>
                      <th className="py-2.5 px-2">Tipe</th>
                      <th className="py-2.5 px-2">Harga</th>
                      <th className="py-2.5 px-2">Urutan</th>
                      <th className="py-2.5 px-2">Status</th>
                      <th className="py-2.5 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    {stickers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-(--text-muted)">
                          Tidak ada stiker yang cocok dengan filter saat ini.
                        </td>
                      </tr>
                    ) : (
                      stickers.map((st) => (
                        <tr key={st.id} className="hover:bg-white/[0.03]">
                          <td className="py-3 px-2">
                            <div className="flex items-center gap-2.5">
                              {st.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={st.imageUrl} alt={st.label} className="w-8 h-8 object-contain rounded bg-black/30 p-0.5 border border-white/15 shrink-0" />
                              ) : (
                                <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-base border shrink-0 ${st.tone}`}>
                                  {st.emoji}
                                </span>
                              )}
                              <div className="min-w-0">
                                <p className="font-semibold text-white truncate">{st.label}</p>
                                <p className="text-[11px] text-(--text-muted) font-mono truncate">{st.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-2 text-(--text-muted)">{st.isPremium ? 'Berbayar' : 'Gratis'}</td>
                          <td className="py-3 px-2 text-white">
                            {st.isPremium ? `${st.priceCoins.toLocaleString('id-ID')} Koin / ${formatIdr(st.priceIdr)}` : '-'}
                          </td>
                          <td className="py-3 px-2 text-(--text-muted)">{st.sortOrder}</td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${st.isActive ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30' : 'bg-rose-500/15 text-rose-200 border-rose-400/30'}`}>
                              {st.isActive ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSticker(st);
                                setStickerDrawerMode('edit');
                                setStickerDrawerOpen(true);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/5 hover:bg-white/15 border border-white/15"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                              <span>Detail &amp; Ubah</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                meta={stickersMeta}
                disabled={busy}
                onPageChange={(nextPage) => void loadStickers({ page: nextPage })}
              />
            </section>
          )}

          {/* PENGGUNA & VIP */}
          {section === 'users' && (
            <section className="panel-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-3.5 h-3.5 text-(--text-muted) absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void loadUsers({ page: 1, q: userQuery, force: true });
                    }}
                    placeholder="Cari nama atau email pengguna..."
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void loadUsers({ page: 1, q: userQuery, force: true })}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15"
                >
                  Cari
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-(--text-muted)">
                      <th className="py-2.5 px-2">Pengguna</th>
                      <th className="py-2.5 px-2">Peran</th>
                      <th className="py-2.5 px-2">Status VIP</th>
                      <th className="py-2.5 px-2">Saldo &amp; Rating</th>
                      <th className="py-2.5 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-(--text-muted)">
                          Tidak ada pengguna ditemukan.
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => (
                        <tr key={u.userId} className="hover:bg-white/[0.03]">
                          <td className="py-3 px-2">
                            <p className="font-semibold text-white flex items-center gap-1.5 flex-wrap">
                              <span>{u.displayName}</span>
                              {u.isBanned && (
                                <span
                                  title={u.bannedReason ?? 'Dibatasi oleh Admin'}
                                  className="px-1.5 py-0.5 rounded text-[9px] font-black bg-rose-500/25 text-rose-200 border border-rose-400/45"
                                >
                                  DIBAN
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-(--text-muted)">{u.email ?? '-'}</p>
                            {u.isBanned && u.bannedReason && (
                              <p className="text-[10px] text-rose-300/90 mt-0.5">
                                Alasan: {u.bannedReason}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${u.role === 'admin' ? 'bg-sky-500/15 text-sky-200 border-sky-400/35' : 'bg-white/5 text-(--text-muted) border-white/15'}`}>
                              {u.role === 'admin' ? 'Administrator' : 'Pemain'}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            {u.isLifetimeVip ? (
                              <span className="text-(--accent-gold) font-semibold">VIP Permanen</span>
                            ) : u.isVip ? (
                              <span className="text-emerald-300 font-semibold">VIP Aktif</span>
                            ) : (
                              <span className="text-(--text-muted)">Reguler</span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-(--text-muted)">
                            {u.coins.toLocaleString('id-ID')} Koin • {u.rankPoints} Rating
                          </td>
                          <td className="py-3 px-2 text-right">
                            <div className="inline-flex items-center flex-wrap justify-end gap-1.5">
                              <button
                                type="button"
                                data-testid={`admin-coins-btn-${u.userId}`}
                                disabled={busy}
                                onClick={() => {
                                  setCoinModalUser(u);
                                  setCoinDeltaInput('500');
                                }}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/35"
                              >
                                ± Koin
                              </button>
                              <button
                                type="button"
                                data-testid={`admin-ban-btn-${u.userId}`}
                                disabled={busy}
                                onClick={() => {
                                  if (u.isBanned) {
                                    void handleUpdateUser({ userId: u.userId, isBanned: false });
                                  } else {
                                    setBanModalUser(u);
                                    setBanReasonInput('');
                                  }
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                                  u.isBanned
                                    ? 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border-sky-400/35'
                                    : 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border-rose-400/35'
                                }`}
                              >
                                {u.isBanned ? 'Cabut Ban' : 'Ban'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handleUpdateUser({
                                    userId: u.userId,
                                    isLifetimeVip: !u.isLifetimeVip,
                                  })
                                }
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-(--accent-gold) border border-(--accent-gold)/35"
                              >
                                {u.isLifetimeVip ? 'Cabut VIP' : 'Beri VIP Permanen'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void handleUpdateUser({
                                    userId: u.userId,
                                    role: u.role === 'admin' ? 'user' : 'admin',
                                  })
                                }
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/5 hover:bg-white/15 border border-white/15"
                              >
                                {u.role === 'admin' ? 'Jadikan Pemain' : 'Jadikan Admin'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                meta={usersMeta}
                disabled={busy}
                onPageChange={(nextPage) => void loadUsers({ page: nextPage })}
              />
            </section>
          )}

          {/* RUANGAN AKTIF */}
          {section === 'rooms' && (
            <section className="panel-card rounded-2xl p-5 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[620px]">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-(--text-muted)">
                      <th className="py-2.5 px-2">Kode Meja</th>
                      <th className="py-2.5 px-2">Permainan</th>
                      <th className="py-2.5 px-2">Host</th>
                      <th className="py-2.5 px-2">Pemain</th>
                      <th className="py-2.5 px-2">Akses</th>
                      <th className="py-2.5 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    {rooms.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-(--text-muted)">
                          Tidak ada ruangan aktif saat ini.
                        </td>
                      </tr>
                    ) : (
                      rooms.map((rm) => (
                        <tr key={rm.roomCode} className="hover:bg-white/[0.03]">
                          <td className="py-3 px-2 font-mono font-bold text-(--accent-gold)">{rm.roomCode}</td>
                          <td className="py-3 px-2 text-white">{rm.gameType === 'domino-gaple' ? 'Domino Gaple' : 'Big Two'}</td>
                          <td className="py-3 px-2 text-white">{rm.hostNickname}</td>
                          <td className="py-3 px-2 text-(--text-muted)">{rm.playerCount}/4</td>
                          <td className="py-3 px-2 text-(--text-muted)">{rm.isPublic ? 'Publik' : 'Privat'}</td>
                          <td className="py-3 px-2 text-right">
                            {confirmCloseRoom === rm.roomCode ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleCloseRoom(rm.roomCode)}
                                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-600 text-white"
                                >
                                  Konfirmasi Tutup
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmCloseRoom(null)}
                                  className="px-2 py-1 rounded-lg text-[11px] bg-white/10"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmCloseRoom(rm.roomCode)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-500/35"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                <span>Tutup Meja</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                meta={roomsMeta}
                disabled={busy}
                onPageChange={(nextPage) => void loadOverview({ roomPage: nextPage })}
              />
            </section>
          )}

          {/* KOTAK SARAN */}
          {section === 'feedback' && (
            <section className="panel-card rounded-2xl p-5 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[620px]">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-(--text-muted)">
                      <th className="py-2.5 px-2">Pengirim</th>
                      <th className="py-2.5 px-2">Kategori</th>
                      <th className="py-2.5 px-2">Ringkasan Pesan</th>
                      <th className="py-2.5 px-2 text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    {feedbacks.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-(--text-muted)">
                          Belum ada saran atau laporan masuk.
                        </td>
                      </tr>
                    ) : (
                      feedbacks.map((fb) => (
                        <tr key={fb.id} className="hover:bg-white/[0.03]">
                          <td className="py-3 px-2">
                            <p className="font-semibold text-white">{fb.name}</p>
                            <p className="text-[11px] text-(--text-muted)">{fb.contact ?? '-'}</p>
                          </td>
                          <td className="py-3 px-2 uppercase text-[10px] font-bold text-(--accent-gold)">
                            {fb.category}
                          </td>
                          <td className="py-3 px-2 text-(--text-muted) max-w-md truncate">{fb.message}</td>
                          <td className="py-3 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedFeedback(fb)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/5 hover:bg-white/15 border border-white/15"
                            >
                              <Eye className="w-3 h-3" aria-hidden="true" />
                              <span>Lihat</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                meta={feedbacksMeta}
                disabled={busy}
                onPageChange={(nextPage) => void loadOverview({ feedbackPage: nextPage })}
              />
            </section>
          )}
        </main>
      </div>

      <ShopItemDrawer
        open={shopDrawerOpen}
        mode={shopDrawerMode}
        initial={activeShopItem}
        busy={busy}
        onClose={() => setShopDrawerOpen(false)}
        onUploadAsset={handleUploadAsset}
        onSave={handleSaveShopItem}
        onDelete={handleDeleteShopItem}
      />

      <StickerDrawer
        open={stickerDrawerOpen}
        mode={stickerDrawerMode}
        initial={activeSticker}
        busy={busy}
        onClose={() => setStickerDrawerOpen(false)}
        onUploadImage={handleUploadStickerImage}
        onSave={handleSaveSticker}
        onDelete={handleDeleteSticker}
      />

      {coinModalUser && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="panel-card rounded-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
                  Penyesuaian FeltCoins
                </p>
                <h3 className="text-base font-bold text-white">{coinModalUser.displayName}</h3>
                <p className="text-xs text-(--text-muted)">
                  Saldo saat ini: {coinModalUser.coins.toLocaleString('id-ID')} FeltCoins
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCoinModalUser(null)}
                aria-label="Tutup modal koin"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[500, 1000, 5000, -500].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCoinDeltaInput(String(preset))}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15"
                >
                  {preset > 0 ? `+${preset.toLocaleString('id-ID')}` : preset.toLocaleString('id-ID')}
                </button>
              ))}
            </div>
            <input
              type="number"
              value={coinDeltaInput}
              onChange={(e) => setCoinDeltaInput(e.target.value)}
              placeholder="Contoh: 1000 atau -500"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCoinModalUser(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const delta = Math.trunc(Number(coinDeltaInput));
                  const ok = await handleUpdateUser({
                    userId: coinModalUser.userId,
                    coinsDelta: delta,
                  });
                  if (ok) setCoinModalUser(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-50"
              >
                Simpan Perubahan Koin
              </button>
            </div>
          </div>
        </div>
      )}

      {banModalUser && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="panel-card rounded-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-rose-300">
                  Pembatasan Akun
                </p>
                <h3 className="text-base font-bold text-white">Ban {banModalUser.displayName}</h3>
                <p className="text-xs text-(--text-muted)">
                  Pengguna yang diban tidak dapat membuat/bergabung meja, bermain, chat, maupun muncul di Peringkat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBanModalUser(null)}
                aria-label="Tutup modal ban"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <textarea
              rows={3}
              maxLength={180}
              value={banReasonInput}
              onChange={(e) => setBanReasonInput(e.target.value)}
              placeholder="Alasan pembatasan (opsional, maks. 180 karakter)..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm resize-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBanModalUser(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const ok = await handleUpdateUser({
                    userId: banModalUser.userId,
                    isBanned: true,
                    bannedReason: banReasonInput.trim(),
                  });
                  if (ok) setBanModalUser(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-50"
              >
                Konfirmasi Ban Akun
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedFeedback && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="panel-card rounded-2xl max-w-md w-full p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-bold text-(--accent-gold)">
                  {selectedFeedback.category}
                </p>
                <h3 className="text-base font-bold text-white">{selectedFeedback.name}</h3>
                {selectedFeedback.contact && (
                  <p className="text-xs text-(--text-muted)">{selectedFeedback.contact}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                aria-label="Tutup detail"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-(--text-primary) leading-relaxed whitespace-pre-wrap rounded-xl bg-black/30 border border-white/10 p-3.5">
              {selectedFeedback.message}
            </p>
          </div>
        </div>
      )}

      <LoadingModalOverlay
        open={busy}
        title={busyLabel}
        subtitle="Sedang menyinkronkan data panel administrator."
      />
    </div>
  );
}
