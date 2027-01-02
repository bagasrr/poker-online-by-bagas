'use client';

import { Coins, Crown, History, Palette, Tv, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CloudGameStats, MatchHistoryEntry, UserProfile } from '@/lib/account/server';
import { getRankTier } from '@/lib/economy/feltcoins';
import {
  type BombFxId,
  canEquipBombFx,
  canEquipTheme,
  type ShopItem,
  SHOP_CATALOG,
} from '@/lib/shop/catalog';
import type { AvatarId } from '@/lib/social/catalog';
import { getGameStats } from '@/lib/storage/localStats';
import { applyActiveTheme } from '@/lib/theme/applyTheme';
import { AvatarPicker, PlayerAvatar } from './PlayerAvatar';
import { InlineSpinner, LoadingModalOverlay } from './ActionFeedbackOverlay';

interface ProfileModalProps {
  profile: UserProfile;
  cloudStats: CloudGameStats | null;
  accessToken: string | null;
  catalog?: ShopItem[];
  onProfileUpdated?: () => Promise<void>;
  onOpenAdRefill?: () => void;
  onClose: () => void;
  onUpdateProfile: (patch: {
    displayName?: string;
    avatarPreset?: AvatarId;
    avatarUrl?: null;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  onUploadAvatar: (file: File) => Promise<{ ok: true } | { ok: false; error: string }>;
  onMigrateLocalStats: () => Promise<{ ok: true; message: string } | { ok: false; error: string }>;
  onSignOut: () => Promise<void>;
}

const RANK_LABELS = ['Juara 1', 'Juara 2', 'Juara 3', 'Terakhir'];

export function ProfileModal({
  profile,
  cloudStats,
  accessToken,
  catalog = SHOP_CATALOG,
  onProfileUpdated,
  onOpenAdRefill,
  onClose,
  onUpdateProfile,
  onUploadAvatar,
  onMigrateLocalStats,
  onSignOut,
}: ProfileModalProps) {
  const [tab, setTab] = useState<'profile' | 'collection' | 'history'>('profile');
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [avatarPreset, setAvatarPreset] = useState<AvatarId>(profile.avatarPreset);
  const [history, setHistory] = useState<MatchHistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const localStats = getGameStats('capsa-banting');
  const canMigrate = !profile.migratedLocalStats && localStats.gamesPlayed > 0;
  const tier = getRankTier(profile.rankPoints);

  useEffect(() => {
    if (tab !== 'history' || !accessToken) return;
    let active = true;
    setLoadingHistory(true);
    const load = async () => {
      try {
        const res = await fetch('/api/history', {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = (await res.json()) as { entries?: MatchHistoryEntry[] };
        if (active && Array.isArray(data.entries)) {
          setHistory(data.entries);
        }
      } finally {
        if (active) setLoadingHistory(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [tab, accessToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    const res = await onUpdateProfile({ displayName, avatarPreset });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNotice('Profil akun berhasil diperbarui!');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const res = await onUploadAvatar(file);
    setBusy(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNotice('Foto profil custom berhasil diunggah!');
  };

  const handleRemoveCustomPhoto = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    const res = await onUpdateProfile({ avatarUrl: null });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNotice('Kembali menggunakan avatar preset.');
  };

  const handleMigrate = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    const res = await onMigrateLocalStats();
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNotice(res.message);
  };

  const handleEquip = async (patch: { themeId?: string; bombFxId?: BombFxId }) => {
    if (!accessToken) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/shop', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ action: 'equip', ...patch }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal memasang item pilihanmu.');
        return;
      }
      if (patch.themeId) applyActiveTheme(patch.themeId, catalog);
      setNotice(data.message ?? 'Tampilan berhasil dipasang!');
      if (onProfileUpdated) await onProfileUpdated();
    } finally {
      setBusy(false);
    }
  };

  const equippableThemes = catalog.filter(
    (item) =>
      item.type === 'theme' &&
      item.themeId &&
      canEquipTheme(item.themeId, profile.inventory, profile.isVip, catalog),
  );
  const equippableBombFx: { id: BombFxId; name: string }[] = (
    [
      { id: 'default' as BombFxId, name: 'Efek Bomb Standar' },
      { id: 'golden-blast' as BombFxId, name: 'Efek Bomb Ledakan Emas' },
      { id: 'lightning-strike' as BombFxId, name: 'Efek Bomb Petir Biru' },
    ]
  ).filter((fx) => canEquipBombFx(fx.id, profile.inventory, profile.isVip));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 anim-modal-pop">
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <PlayerAvatar
              avatar={avatarPreset}
              avatarUrl={profile.avatarUrl}
              alt={profile.displayName}
              size="lg"
              className="ring-(--accent-gold)"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${tier.colorClass}`}>
                  {tier.badge} {tier.name}
                </span>
                {profile.isVip && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-(--accent-gold) text-[#0c2118]">
                    <Crown className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>{profile.isLifetimeVip ? 'VIP SELAMANYA' : 'CLUB PASS VIP'}</span>
                  </span>
                )}
              </div>
              <h2 id="profile-modal-title" className="text-lg font-extrabold truncate mt-0.5">
                {profile.displayName}
              </h2>
              <p className="text-xs text-(--accent-gold) font-bold flex items-center gap-1.5 flex-wrap">
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{profile.coins.toLocaleString('id-ID')} FeltCoins • {profile.rankPoints} Rating</span>
                {onOpenAdRefill && (
                  <button
                    type="button"
                    data-testid="profile-ad-refill-btn"
                    onClick={onOpenAdRefill}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/35"
                  >
                    <Tv className="w-3 h-3" aria-hidden="true" />
                    <span>+100 Gratis</span>
                  </button>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/35 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`inline-flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-extrabold transition ${
              tab === 'profile'
                ? 'bg-(--accent-gold) text-[#0c2118]'
                : 'text-(--text-muted) hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Profil</span>
          </button>
          <button
            type="button"
            data-testid="profile-collection-tab"
            onClick={() => setTab('collection')}
            className={`inline-flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-extrabold transition ${
              tab === 'collection'
                ? 'bg-(--accent-gold) text-[#0c2118]'
                : 'text-(--text-muted) hover:text-white'
            }`}
          >
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Koleksi</span>
          </button>
          <button
            type="button"
            data-testid="profile-history-tab"
            onClick={() => setTab('history')}
            className={`inline-flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-extrabold transition ${
              tab === 'history'
                ? 'bg-(--accent-gold) text-[#0c2118]'
                : 'text-(--text-muted) hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Riwayat</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-950/75 border border-red-400/40 px-3.5 py-2.5 text-xs sm:text-sm text-red-100"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="rounded-xl bg-emerald-950/75 border border-emerald-400/40 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-100 font-semibold"
          >
            {notice}
          </div>
        )}

        {tab === 'collection' ? (
          <section className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-(--accent-gold)">
                Tema Meja Dimiliki
              </p>
              <div className="space-y-2">
                {equippableThemes.map((item) => {
                  const active = profile.equippedTheme === item.themeId;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl p-3 border flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-amber-500/15 border-(--accent-gold)/55'
                          : 'bg-black/25 border-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold truncate">{item.name}</p>
                        <p className="text-[11px] text-(--text-muted) truncate">{item.tagline}</p>
                      </div>
                      <button
                        type="button"
                        disabled={busy || active}
                        onClick={() => void handleEquip({ themeId: item.themeId })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold shrink-0 transition ${
                          active
                            ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                            : 'bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover)'
                        }`}
                      >
                        {active ? 'Dipakai' : 'Pasang'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
                Efek Bomb Dimiliki
              </p>
              <div className="space-y-2">
                {equippableBombFx.map((fx) => {
                  const active = profile.equippedBombFx === fx.id;
                  return (
                    <div
                      key={fx.id}
                      className={`rounded-xl p-3 border flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-amber-500/15 border-(--accent-gold)/55'
                          : 'bg-black/25 border-white/10'
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-bold truncate">{fx.name}</p>
                      <button
                        type="button"
                        disabled={busy || active}
                        onClick={() => void handleEquip({ bombFxId: fx.id })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold shrink-0 transition ${
                          active
                            ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                            : 'bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover)'
                        }`}
                      >
                        {active ? 'Dipakai' : 'Pasang'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        ) : tab === 'history' ? (
          <section className="space-y-2.5">
            {loadingHistory ? (
              <div className="flex flex-col items-center justify-center gap-2 py-8 text-(--accent-gold)">
                <InlineSpinner className="w-6 h-6" />
                <p className="text-xs text-(--text-muted)">Memuat riwayat pertandinganmu...</p>
              </div>
            ) : history.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 bg-black/20 p-6 text-center space-y-1">
                <p className="text-sm font-semibold">Belum ada riwayat pertandingan</p>
                <p className="text-xs text-(--text-muted)">
                  Setiap ronde Big Two atau Domino Gaple yang selesai akan otomatis terekap di sini.
                </p>
              </div>
            ) : (
              history.map((item) => {
                const isChamp = item.finishRank === 1;
                const gameLabel = item.gameType === 'domino-gaple' ? 'Domino Gaple' : 'Big Two';
                const dateLabel = new Date(item.playedAt).toLocaleString('id-ID', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl p-3 border space-y-1.5 ${
                      isChamp
                        ? 'bg-amber-500/12 border-(--accent-gold)/45'
                        : 'bg-black/25 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            isChamp
                              ? 'bg-(--accent-gold) text-[#0c2118]'
                              : 'bg-white/10 text-(--text-muted)'
                          }`}
                        >
                          {RANK_LABELS[item.finishRank - 1] ?? `Juara ${item.finishRank}`}
                        </span>
                        <span className="text-xs font-bold text-white">{gameLabel}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${
                            item.hasBots
                              ? 'bg-slate-500/20 text-slate-200 border-slate-400/30'
                              : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35'
                          }`}
                        >
                          {item.hasBots ? '🤖 vs Bot' : '⚔️ PvP'}
                        </span>
                        <span className="text-[10px] font-mono text-(--text-muted)">
                          #{item.roomCode}
                        </span>
                      </div>
                      <span className="text-[10px] text-(--text-muted)">{dateLabel}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-(--text-muted) truncate">
                        Meja: {item.playersSummary.map((p) => p.nickname).join(', ')}
                      </span>
                      <span
                        className={`font-bold shrink-0 ${
                          item.coinsDelta < 0 ? 'text-rose-300' : 'text-emerald-300'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          <span>{item.coinsDelta >= 0 ? `+${item.coinsDelta}` : item.coinsDelta}</span>
                          <Coins className="w-3 h-3" aria-hidden="true" />
                          <span>
                            {item.hasBots
                              ? '• Latihan'
                              : `• ${item.rankPointsDelta >= 0 ? `+${item.rankPointsDelta}` : item.rankPointsDelta} Rating`}
                          </span>
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        ) : (
          <>
            {/* Cloud Winrate Summary */}
            <section className="rounded-xl bg-black/25 border border-white/10 p-3.5 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-(--accent-gold)">
                Statistik Akun (Cloud)
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-black/30 p-2">
                  <p className="text-lg font-extrabold">{cloudStats?.gamesPlayed ?? 0}</p>
                  <p className="text-[10px] text-(--text-muted)">Main</p>
                </div>
                <div className="rounded-lg bg-black/30 p-2">
                  <p className="text-lg font-extrabold text-emerald-400">
                    {cloudStats?.gamesWon ?? 0}
                  </p>
                  <p className="text-[10px] text-(--text-muted)">Juara 1</p>
                </div>
                <div className="rounded-lg bg-black/30 p-2">
                  <p className="text-lg font-extrabold text-(--accent-gold)">
                    {(cloudStats?.winRate ?? 0).toFixed(0)}%
                  </p>
                  <p className="text-[10px] text-(--text-muted)">Winrate</p>
                </div>
              </div>

              {canMigrate && (
                <div className="mt-2 pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-[11px] text-(--text-muted)">
                    Ada <strong className="text-(--text-primary)">{localStats.gamesPlayed}</strong>{' '}
                    main tersimpan di perangkat ini.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleMigrate()}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-50 transition shrink-0"
                  >
                    Pindahkan ke Akun
                  </button>
                </div>
              )}
            </section>

            {/* Custom Avatar Upload */}
            <section className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
                Foto Profil Custom
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleFileChange(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 disabled:opacity-50 transition"
                >
                  Unggah Foto (Maks. 2 MB)
                </button>
                {profile.avatarUrl && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRemoveCustomPhoto()}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-amber-200 hover:text-amber-100 bg-black/30 border border-white/15 transition"
                  >
                    Pakai Avatar Preset
                  </button>
                )}
              </div>
            </section>

            {/* Name & Preset Form */}
            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-display-name"
                  className="block text-xs font-semibold text-(--text-muted)"
                >
                  Nama Tampilan
                </label>
                <input
                  id="profile-display-name"
                  type="text"
                  maxLength={18}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value.slice(0, 18))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 focus:border-(--accent-gold) focus:outline-none text-sm"
                />
              </div>

              <AvatarPicker value={avatarPreset} onChange={setAvatarPreset} />

              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await onSignOut();
                    onClose();
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-red-200 bg-red-950/60 hover:bg-red-950/90 border border-red-400/35 transition"
                >
                  Keluar Akun
                </button>
                <button
                  type="submit"
                  disabled={busy || displayName.trim().length < 2}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-45 transition"
                >
                  {busy ? 'Menyimpan...' : 'Simpan Profil'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
      <LoadingModalOverlay
        open={busy}
        title="Menyimpan Profil..."
        subtitle="Sedang memperbarui data akunmu."
      />
    </div>
  );
}
