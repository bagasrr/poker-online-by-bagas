'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { LoadingModalOverlay } from '@/components/ActionFeedbackOverlay';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { useAuth } from '@/hooks/useAuth';
import type { CmsShopItemRecord } from '@/lib/cms/server';
import { DEFAULT_SITE_SETTINGS, type CmsSticker, type SiteSettings } from '@/lib/cms/types';
import { formatIdr } from '@/lib/shop/catalog';

type AdminTab = 'overview' | 'cms' | 'stickers' | 'shop' | 'users';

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
  createdAt: string;
}

export default function AdminPortalPage() {
  const auth = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState('Memuat data Admin...');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Overview & CMS Settings
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [metrics, setMetrics] = useState({ totalUsers: 0, vipUsers: 0, activeRooms: 0, totalFeedback: 0 });
  const [rooms, setRooms] = useState<AdminOverviewRoom[]>([]);
  const [feedbacks, setFeedbacks] = useState<AdminFeedback[]>([]);

  // Stickers
  const [stickers, setStickers] = useState<CmsSticker[]>([]);
  const [newStickerLabel, setNewStickerLabel] = useState('');
  const [newStickerEmoji, setNewStickerEmoji] = useState('🔥');
  const [newStickerImageUrl, setNewStickerImageUrl] = useState<string | null>(null);
  const [newStickerPremium, setNewStickerPremium] = useState(false);
  const [newStickerCoins, setNewStickerCoins] = useState(300);
  const [newStickerIdr, setNewStickerIdr] = useState(5000);

  // Shop Items
  const [shopItems, setShopItems] = useState<CmsShopItemRecord[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemType, setNewItemType] = useState<'theme' | 'sticker_pack' | 'bomb_fx' | 'club_pass'>('theme');
  const [newItemBadge, setNewItemBadge] = useState('✨ BARU');
  const [newItemCoins, setNewItemCoins] = useState('700');
  const [newItemIdr, setNewItemIdr] = useState('15000');
  const [newItemDesc, setNewItemDesc] = useState('');

  // Users
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [userQuery, setUserQuery] = useState('');

  const authHeader = useCallback(
    (): Record<string, string> =>
      auth.accessToken ? { Authorization: `Bearer ${auth.accessToken}` } : {},
    [auth.accessToken],
  );

  const loadOverview = useCallback(async () => {
    if (!auth.accessToken) return;
    setBusy(true);
    setBusyLabel('Memuat ringkasan sistem...');
    setError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: authHeader(),
        cache: 'no-store',
      });
      const data = (await res.json().catch(() => ({}))) as {
        settings?: SiteSettings;
        metrics?: typeof metrics;
        rooms?: AdminOverviewRoom[];
        feedbacks?: AdminFeedback[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Gagal memuat ringkasan admin.');
        return;
      }
      if (data.settings) setSettings(data.settings);
      if (data.metrics) setMetrics(data.metrics);
      if (data.rooms) setRooms(data.rooms);
      if (data.feedbacks) setFeedbacks(data.feedbacks);
    } finally {
      setBusy(false);
    }
  }, [auth.accessToken, authHeader]);

  const loadStickers = useCallback(async () => {
    if (!auth.accessToken) return;
    setBusy(true);
    setBusyLabel('Memuat katalog stiker...');
    try {
      const res = await fetch('/api/admin/stickers', { headers: authHeader(), cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as { stickers?: CmsSticker[] };
      if (res.ok && data.stickers) setStickers(data.stickers);
    } finally {
      setBusy(false);
    }
  }, [auth.accessToken, authHeader]);

  const loadShopItems = useCallback(async () => {
    if (!auth.accessToken) return;
    setBusy(true);
    setBusyLabel('Memuat template & item toko...');
    try {
      const res = await fetch('/api/admin/shop-items', { headers: authHeader(), cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as { items?: CmsShopItemRecord[] };
      if (res.ok && data.items) setShopItems(data.items);
    } finally {
      setBusy(false);
    }
  }, [auth.accessToken, authHeader]);

  const loadUsers = useCallback(
    async (query = '') => {
      if (!auth.accessToken) return;
      setBusy(true);
      setBusyLabel('Memuat daftar pengguna...');
      try {
        const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
        const res = await fetch(`/api/admin/users${qs}`, { headers: authHeader(), cache: 'no-store' });
        const data = (await res.json().catch(() => ({}))) as { users?: AdminUserRow[] };
        if (res.ok && data.users) setUsers(data.users);
      } finally {
        setBusy(false);
      }
    },
    [auth.accessToken, authHeader],
  );

  useEffect(() => {
    if (auth.profile?.role !== 'admin') return;
    if (tab === 'overview' || tab === 'cms') void loadOverview();
    else if (tab === 'stickers') void loadStickers();
    else if (tab === 'shop') void loadShopItems();
    else if (tab === 'users') void loadUsers(userQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, auth.profile?.role]);

  const saveSettingsPatch = async (patch: Partial<SiteSettings>, label = 'Menyimpan pengaturan...') => {
    setBusy(true);
    setBusyLabel(label);
    setError(null);
    setNotice(null);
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
      setNotice(data.message ?? 'Pengaturan berhasil disimpan!');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadStickerImage = async (file: File) => {
    setBusy(true);
    setBusyLabel('Mengunggah gambar stiker...');
    setError(null);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: authHeader(),
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? 'Gagal mengunggah gambar stiker.');
        return;
      }
      setNewStickerImageUrl(data.url);
      setNotice(data.message ?? 'Gambar berhasil diunggah! Klik Tambah Stiker untuk menyimpan.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateSticker = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setBusyLabel('Menambahkan stiker baru...');
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/stickers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({
          label: newStickerLabel,
          emoji: newStickerEmoji,
          imageUrl: newStickerImageUrl,
          isPremium: newStickerPremium,
          priceCoins: newStickerPremium ? newStickerCoins : 0,
          priceIdr: newStickerPremium ? newStickerIdr : 0,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        stickers?: CmsSticker[];
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Gagal menambahkan stiker.');
        return;
      }
      if (data.stickers) setStickers(data.stickers);
      setNewStickerLabel('');
      setNewStickerImageUrl(null);
      setNotice(data.message ?? 'Stiker berhasil ditambahkan!');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSticker = async (st: CmsSticker, patch: Partial<CmsSticker>) => {
    setBusy(true);
    setBusyLabel('Memperbarui stiker...');
    setError(null);
    try {
      const res = await fetch('/api/admin/stickers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ id: st.id, ...patch }),
      });
      const data = (await res.json().catch(() => ({}))) as { stickers?: CmsSticker[]; error?: string };
      if (!res.ok) setError(data.error ?? 'Gagal memperbarui stiker.');
      else if (data.stickers) setStickers(data.stickers);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSticker = async (id: string) => {
    setBusy(true);
    setBusyLabel('Menghapus stiker...');
    try {
      const res = await fetch(`/api/admin/stickers?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeader(),
      });
      const data = (await res.json().catch(() => ({}))) as { stickers?: CmsSticker[]; message?: string };
      if (res.ok && data.stickers) {
        setStickers(data.stickers);
        setNotice(data.message ?? 'Stiker dihapus.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCreateShopItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setBusyLabel('Menambahkan item toko...');
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/shop-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({
          name: newItemName,
          type: newItemType,
          badge: newItemBadge,
          description: newItemDesc,
          priceCoins: newItemCoins.trim() === '' ? null : Number(newItemCoins),
          priceIdr: Number(newItemIdr) || 15000,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        items?: CmsShopItemRecord[];
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Gagal menambahkan item.');
        return;
      }
      if (data.items) setShopItems(data.items);
      setNewItemName('');
      setNewItemDesc('');
      setNotice(data.message ?? 'Item toko berhasil ditambahkan!');
    } finally {
      setBusy(false);
    }
  };

  const handlePatchShopItem = async (id: string, patch: Record<string, unknown>) => {
    setBusy(true);
    setBusyLabel('Memperbarui item toko...');
    setError(null);
    try {
      const res = await fetch('/api/admin/shop-items', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        items?: CmsShopItemRecord[];
        message?: string;
        error?: string;
      };
      if (!res.ok) setError(data.error ?? 'Gagal memperbarui item.');
      else {
        if (data.items) setShopItems(data.items);
        setNotice(data.message ?? 'Item diperbarui!');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCloseRoom = async (roomCode: string) => {
    setBusy(true);
    setBusyLabel(`Menutup meja ${roomCode}...`);
    try {
      const res = await fetch(`/api/admin/rooms/${roomCode}`, {
        method: 'DELETE',
        headers: authHeader(),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (res.ok) {
        setRooms((prev) => prev.filter((r) => r.roomCode !== roomCode));
        setNotice(data.message ?? `Ruangan ${roomCode} ditutup.`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateUser = async (userId: string, patch: Record<string, unknown>) => {
    setBusy(true);
    setBusyLabel('Memperbarui status pengguna...');
    setError(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ userId, ...patch }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) setError(data.error ?? 'Gagal memperbarui pengguna.');
      else {
        setNotice(data.message ?? 'Pengguna diperbarui!');
        await loadUsers(userQuery);
      }
    } finally {
      setBusy(false);
    }
  };

  if (auth.loading) {
    return (
      <main className="min-h-[100dvh] flex items-center justify-center p-4">
        <LoadingModalOverlay open title="Memeriksa Akses Admin..." subtitle="Mohon tunggu sebentar." />
      </main>
    );
  }

  if (!auth.profile || auth.profile.role !== 'admin') {
    return (
      <main className="min-h-[100dvh] flex items-center justify-center p-4">
        <div
          data-testid="admin-access-denied"
          className="panel-card rounded-2xl p-6 max-w-md w-full text-center space-y-4 shadow-2xl anim-modal-pop"
        >
          <p className="text-4xl" aria-hidden="true">🔒</p>
          <h1 className="text-xl font-extrabold">Halaman Khusus Admin FeltCrew</h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            {auth.profile
              ? 'Akun yang sedang aktif tidak memiliki akses Administrator.'
              : 'Silakan masuk menggunakan akun Google Admin untuk mengelola CMS, stiker, template berbayar, dan sakelar permainan.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center items-center">
            {!auth.profile &&
              auth.flags.googleEnabled &&
              (auth.flags.googleClientId ? (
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
                  className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-white text-[#171a1f] hover:bg-white/90 transition"
                >
                  Masuk dengan Google
                </button>
              ))}
            <Link
              href="/"
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] transition"
            >
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Ringkasan & Game' },
    { id: 'cms', label: 'CMS Website' },
    { id: 'stickers', label: 'Stiker' },
    { id: 'shop', label: 'Toko & Template' },
    { id: 'users', label: 'Pengguna & VIP' },
  ];

  return (
    <div className="min-h-[100dvh] w-full flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-4 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-black/35 hover:bg-black/50 border border-white/15"
          >
            ← Beranda
          </Link>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
              <span>⚙️ Portal Admin FeltCrew</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[var(--accent-gold)] text-[#0c2118]">
                👑 VIP SELAMANYA
              </span>
            </h1>
            <p className="text-[11px] text-[var(--text-muted)]">{auth.profile.displayName} • Panel Pengelolaan Penuh</p>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pb-10 space-y-4">
        {/* Tabs */}
        <nav className="flex gap-1.5 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setError(null);
                setNotice(null);
                setTab(t.id);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap border transition ${
                tab === t.id
                  ? 'bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]'
                  : 'bg-black/30 text-[var(--text-muted)] border-white/10 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {error && (
          <div role="alert" className="rounded-xl bg-red-950/80 border border-red-400/40 px-4 py-2.5 text-xs text-red-100">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="rounded-xl bg-emerald-950/80 border border-emerald-400/40 px-4 py-2.5 text-xs text-emerald-100 font-semibold">
            {notice}
          </div>
        )}

        {/* TAB 1: OVERVIEW & GAME TOGGLES */}
        {tab === 'overview' && (
          <div className="space-y-4">
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Pengguna', val: metrics.totalUsers, color: 'text-white' },
                { label: 'VIP Aktif', val: metrics.vipUsers, color: 'text-[var(--accent-gold)]' },
                { label: 'Ruangan Aktif', val: metrics.activeRooms, color: 'text-emerald-400' },
                { label: 'Kotak Saran', val: metrics.totalFeedback, color: 'text-sky-300' },
              ].map((kpi) => (
                <div key={kpi.label} className="panel-card rounded-2xl p-4 text-center">
                  <p className={`text-2xl sm:text-3xl font-black ${kpi.color}`}>{kpi.val}</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{kpi.label}</p>
                </div>
              ))}
            </section>

            {/* Game Active/Inactive Toggles */}
            <section className="panel-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div>
                <h2 className="text-base font-extrabold">Sakelar Permainan Aktif / Nonaktif</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Matikan sementara mode permainan saat maintenance atau perbaikan bug. Admin tetap bisa menguji game tersebut.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['capsa-banting', 'domino-gaple'] as const).map((gt) => {
                  const enabled = settings.enabledGames[gt];
                  const label = gt === 'capsa-banting' ? 'Big Two (13 Kartu)' : 'Domino Gaple (7 Batu)';
                  return (
                    <div
                      key={gt}
                      className="rounded-xl bg-black/30 border border-white/15 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-extrabold">{label}</p>
                        <p className={`text-[11px] font-bold ${enabled ? 'text-emerald-300' : 'text-rose-300'}`}>
                          {enabled ? '● Aktif untuk semua pemain' : '● Dinonaktifkan sementara'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void saveSettingsPatch(
                            { enabledGames: { ...settings.enabledGames, [gt]: !enabled } },
                            enabled ? `Menonaktifkan ${label}...` : `Mengaktifkan ${label}...`,
                          )
                        }
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition shrink-0 ${
                          enabled
                            ? 'bg-rose-600/85 hover:bg-rose-500 text-white'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-[#072116]'
                        }`}
                      >
                        {enabled ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Active Rooms */}
            <section className="panel-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold">Ruangan Aktif ({rooms.length})</h2>
                <button
                  type="button"
                  onClick={() => void loadOverview()}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20"
                >
                  Segarkan
                </button>
              </div>
              {rooms.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-3 text-center">Belum ada ruangan aktif saat ini.</p>
              ) : (
                <div className="space-y-2">
                  {rooms.map((rm) => (
                    <div
                      key={rm.roomCode}
                      className="rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold">
                          <span className="font-mono text-[var(--accent-gold)]">{rm.roomCode}</span> •{' '}
                          {rm.gameType === 'domino-gaple' ? 'Domino Gaple' : 'Big Two'} • Host {rm.hostNickname}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {rm.playerCount}/4 pemain • {rm.status} • {rm.isPublic ? 'Publik' : 'Privat'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCloseRoom(rm.roomCode)}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-400/35 shrink-0"
                      >
                        Tutup Meja
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Feedback Inbox */}
            <section className="panel-card rounded-2xl p-4 sm:p-5 space-y-3">
              <h2 className="text-base font-extrabold">Kotak Saran Terbaru ({feedbacks.length})</h2>
              {feedbacks.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-3 text-center">Belum ada saran masuk.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {feedbacks.map((fb) => (
                    <div key={fb.id} className="rounded-xl bg-black/25 border border-white/10 p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold">
                          {fb.name}{' '}
                          <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] uppercase">
                            {fb.category}
                          </span>
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {new Date(fb.createdAt).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                      <p className="text-xs text-white/90 leading-relaxed">{fb.message}</p>
                      {fb.contact && (
                        <p className="text-[10px] text-[var(--text-muted)]">Kontak: {fb.contact}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: WEBSITE CMS */}
        {tab === 'cms' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void saveSettingsPatch(settings, 'Menyimpan perubahan CMS...');
            }}
            className="panel-card rounded-2xl p-5 space-y-4"
          >
            <h2 className="text-base font-extrabold">Pengaturan Teks &amp; Pengumuman Beranda</h2>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">Judul Hero Beranda</label>
              <input
                type="text"
                maxLength={80}
                value={settings.heroTitle}
                onChange={(e) => setSettings((s) => ({ ...s, heroTitle: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 text-sm focus:border-[var(--accent-gold)] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">Subjudul Hero</label>
              <textarea
                rows={2}
                maxLength={220}
                value={settings.heroSubtitle}
                onChange={(e) => setSettings((s) => ({ ...s, heroSubtitle: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 text-sm focus:border-[var(--accent-gold)] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">Banner Pengumuman Global</label>
              <input
                type="text"
                maxLength={220}
                value={settings.announcementText}
                onChange={(e) => setSettings((s) => ({ ...s, announcementText: e.target.value }))}
                placeholder="Contoh: Turnamen Akhir Pekan Sabtu 20:00 WIB!"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 text-sm focus:border-[var(--accent-gold)] focus:outline-none"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={settings.announcementEnabled}
                  onChange={(e) => setSettings((s) => ({ ...s, announcementEnabled: e.target.checked }))}
                  className="accent-[var(--accent-gold)] w-4 h-4"
                />
                <span>Tampilkan Banner Pengumuman di Beranda</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-amber-200">
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings((s) => ({ ...s, maintenanceMode: e.target.checked }))}
                  className="accent-rose-500 w-4 h-4"
                />
                <span>Mode Maintenance (Tahan Pembuatan Room Baru)</span>
              </label>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)]"
            >
              Simpan Pengaturan CMS
            </button>
          </form>
        )}

        {/* TAB 3: STICKERS UPLOAD & MANAGEMENT */}
        {tab === 'stickers' && (
          <div className="space-y-4">
            <form onSubmit={(e) => void handleCreateSticker(e)} className="panel-card rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-extrabold">Upload Stiker Baru</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nama stiker (mis. GG Bang!)"
                  value={newStickerLabel}
                  onChange={(e) => setNewStickerLabel(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-black/30 border border-white/20 text-sm"
                />
                <input
                  type="text"
                  placeholder="Emoji cadangan (mis. 🔥)"
                  value={newStickerEmoji}
                  onChange={(e) => setNewStickerEmoji(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-black/30 border border-white/20 text-sm"
                />
                <label className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold flex items-center justify-center cursor-pointer">
                  <span>{newStickerImageUrl ? 'Ganti Gambar ✓' : '📤 Upload PNG/WebP/GIF'}</span>
                  <input
                    type="file"
                    accept="image/png,image/webp,image/gif,image/jpeg"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadStickerImage(f);
                    }}
                  />
                </label>
              </div>
              {newStickerImageUrl && (
                <div className="flex items-center gap-3 text-xs text-emerald-300">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={newStickerImageUrl} alt="Preview" className="w-12 h-12 object-contain rounded-lg bg-black/40 p-1" />
                  <span>Preview gambar stiker siap disimpan!</span>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newStickerPremium}
                    onChange={(e) => setNewStickerPremium(e.target.checked)}
                    className="accent-[var(--accent-gold)] w-4 h-4"
                  />
                  <span>Stiker Berbayar / VIP</span>
                </label>
                {newStickerPremium && (
                  <>
                    <input
                      type="number"
                      min={0}
                      value={newStickerCoins}
                      onChange={(e) => setNewStickerCoins(Number(e.target.value))}
                      placeholder="Harga Koin"
                      className="w-28 px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/20"
                    />
                    <input
                      type="number"
                      min={0}
                      value={newStickerIdr}
                      onChange={(e) => setNewStickerIdr(Number(e.target.value))}
                      placeholder="Harga Rp"
                      className="w-28 px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/20"
                    />
                  </>
                )}
                <button
                  type="submit"
                  className="ml-auto px-4 py-2 rounded-xl font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)]"
                >
                  + Tambah Stiker
                </button>
              </div>
            </form>

            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {stickers.map((st) => (
                <div key={st.id} className="panel-card rounded-xl p-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {st.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={st.imageUrl} alt={st.label} className="w-10 h-10 object-contain rounded-lg bg-black/30 p-0.5 shrink-0" />
                    ) : (
                      <span className="text-2xl shrink-0">{st.emoji}</span>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold truncate">{st.label}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">
                        {st.isPremium ? `VIP • 🪙${st.priceCoins}` : 'Gratis'} • {st.isActive ? 'Aktif' : 'Nonaktif'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleToggleSticker(st, { isActive: !st.isActive })}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                        st.isActive ? 'bg-emerald-500/25 text-emerald-200' : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {st.isActive ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSticker(st.id)}
                      className="px-2 py-1 rounded-lg text-[10px] font-bold bg-red-950/75 text-red-200"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* TAB 4: SHOP & PAID TEMPLATES */}
        {tab === 'shop' && (
          <div className="space-y-4">
            <form onSubmit={(e) => void handleCreateShopItem(e)} className="panel-card rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-extrabold">Tambah Template / Item Toko Baru</h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Nama Produk"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/20 text-xs sm:col-span-2"
                />
                <select
                  value={newItemType}
                  onChange={(e) => setNewItemType(e.target.value as typeof newItemType)}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/20 text-xs"
                >
                  <option value="theme">Tema Meja</option>
                  <option value="bomb_fx">Efek Bomb</option>
                  <option value="sticker_pack">Pack Stiker</option>
                  <option value="club_pass">Club Pass</option>
                </select>
                <input
                  type="text"
                  placeholder="Badge"
                  value={newItemBadge}
                  onChange={(e) => setNewItemBadge(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/20 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="number"
                  placeholder="Harga Koin (kosong=QRIS saja)"
                  value={newItemCoins}
                  onChange={(e) => setNewItemCoins(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/20 text-xs"
                />
                <input
                  type="number"
                  min={1000}
                  required
                  placeholder="Harga QRIS (Rp)"
                  value={newItemIdr}
                  onChange={(e) => setNewItemIdr(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/20 text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-extrabold bg-[var(--accent-gold)] text-[#0c2118]"
                >
                  + Tambah Produk
                </button>
              </div>
              <input
                type="text"
                placeholder="Deskripsi singkat produk"
                value={newItemDesc}
                onChange={(e) => setNewItemDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/20 text-xs"
              />
            </form>

            <section className="space-y-2.5">
              {shopItems.map((item) => (
                <div
                  key={item.id}
                  className="panel-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold flex items-center gap-2 flex-wrap">
                      <span>{item.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/10">{item.badge}</span>
                      {!item.isActive && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-950 text-rose-200">
                          Nonaktif
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.priceCoins !== null ? `🪙 ${item.priceCoins} FeltCoins • ` : 'QRIS Saja • '}
                      {formatIdr(item.priceIdr)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handlePatchShopItem(item.id, { isActive: !item.isActive })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold ${
                        item.isActive
                          ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/35'
                          : 'bg-white/10 text-white/70'
                      }`}
                    >
                      {item.isActive ? 'Aktif' : 'Aktifkan'}
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* TAB 5: USERS & LIFETIME VIP */}
        {tab === 'users' && (
          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void loadUsers(userQuery);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Cari nama atau email pengguna..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-[var(--accent-gold)] text-[#0c2118]"
              >
                Cari
              </button>
            </form>

            <section className="space-y-2.5">
              {users.map((u) => (
                <div
                  key={u.userId}
                  className="panel-card rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold flex items-center gap-1.5 flex-wrap">
                      <span>{u.displayName}</span>
                      {u.role === 'admin' && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-sky-500/25 text-sky-200">
                          ADMIN
                        </span>
                      )}
                      {u.isLifetimeVip && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-[var(--accent-gold)] text-[#0c2118]">
                          👑 VIP SELAMANYA
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {u.email ?? '—'} • 🪙 {u.coins.toLocaleString('id-ID')} • {u.rankPoints} RP
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => void handleUpdateUser(u.userId, { isLifetimeVip: !u.isLifetimeVip })}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/35 hover:bg-amber-500/30"
                    >
                      {u.isLifetimeVip ? 'Cabut VIP' : 'Beri VIP Selamanya'}
                    </button>
                    <button
                      type="button"
                      disabled={u.userId === auth.profile?.userId}
                      onClick={() =>
                        void handleUpdateUser(u.userId, {
                          role: u.role === 'admin' ? 'user' : 'admin',
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-sky-500/20 text-sky-200 border border-sky-400/35 hover:bg-sky-500/30 disabled:opacity-35"
                    >
                      {u.role === 'admin' ? 'Cabut Admin' : 'Jadikan Admin'}
                    </button>
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}
      </main>

      <LoadingModalOverlay open={busy} title={busyLabel} subtitle="Menyinkronkan dengan server FeltCrew." />
    </div>
  );
}
