'use client';

import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Info,
  Monitor,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PaginationMeta } from '@/lib/admin/pagination';
import type { CmsShopItemRecord } from '@/lib/cms/server';
import type { CmsSticker } from '@/lib/cms/types';
import {
  formatIdr,
  type ShopItemType,
  THEME_ASSET_SLOTS,
  THEME_COLOR_SLOTS,
  type ThemeAssets,
  type ThemeColorTokens,
  type ThemeImageAssetKey,
} from '@/lib/shop/catalog';

const GRADIENT_PRESETS = [
  { label: 'Emerald Klasik', value: 'from-emerald-900 via-emerald-950 to-black' },
  { label: 'Royal Gold', value: 'from-rose-950 via-red-900 to-amber-900' },
  { label: 'Neon Cyber', value: 'from-indigo-950 via-purple-900 to-cyan-900' },
  { label: 'Kayu Warkop', value: 'from-amber-950 via-stone-800 to-yellow-950' },
  { label: 'Club Pass Emas', value: 'from-amber-500/35 via-yellow-600/20 to-emerald-950' },
  { label: 'Petir Biru', value: 'from-sky-500/40 via-indigo-900/40 to-black' },
];

const TONE_PRESETS = [
  { label: 'Amber', value: 'bg-amber-400 text-[#1b0e02] border-amber-200' },
  { label: 'Emerald', value: 'bg-emerald-500 text-[#052014] border-emerald-200' },
  { label: 'Merah', value: 'bg-rose-600 text-white border-rose-200' },
  { label: 'Biru', value: 'bg-sky-500 text-white border-sky-200' },
  { label: 'Ungu', value: 'bg-indigo-500 text-white border-indigo-200' },
  { label: 'Emas VIP', value: 'bg-yellow-400 text-[#1c1302] border-yellow-100' },
];

export const SHOP_TYPE_LABELS: Record<ShopItemType, string> = {
  theme: 'Tema Meja',
  bomb_fx: 'Efek Bomb',
  sticker_pack: 'Paket Stiker',
  club_pass: 'Club Pass VIP',
};

export function PaginationBar({
  meta,
  disabled,
  onPageChange,
}: {
  meta: PaginationMeta;
  disabled?: boolean;
  onPageChange: (nextPage: number) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs text-(--text-muted)">
      <span>
        Halaman <strong className="text-white">{meta.page}</strong> dari{' '}
        <strong className="text-white">{meta.totalPages}</strong> ({meta.total} data)
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={disabled || meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white disabled:opacity-40 transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sebelumnya</span>
        </button>
        <button
          type="button"
          disabled={disabled || meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white disabled:opacity-40 transition"
        >
          <span>Berikutnya</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface ShopItemDrawerProps {
  open: boolean;
  mode: 'create' | 'edit';
  initial: CmsShopItemRecord | null;
  busy: boolean;
  onClose: () => void;
  onUploadAsset: (file: File, folder: string, maxDimension?: number) => Promise<string | null>;
  onSave: (payload: Record<string, unknown>, mode: 'create' | 'edit') => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}

export function ShopItemDrawer({
  open,
  mode,
  initial,
  busy,
  onClose,
  onUploadAsset,
  onSave,
  onDelete,
}: ShopItemDrawerProps) {
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<ShopItemType>('theme');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [badge, setBadge] = useState('BARU');
  const [priceCoins, setPriceCoins] = useState('700');
  const [priceIdr, setPriceIdr] = useState('15000');
  const [previewGradient, setPreviewGradient] = useState(GRADIENT_PRESETS[0]!.value);
  const [themeId, setThemeId] = useState('');
  const [bombFxId, setBombFxId] = useState('');
  const [clubPassDays, setClubPassDays] = useState('30');
  const [sortOrder, setSortOrder] = useState('100');
  const [isActive, setIsActive] = useState(true);
  const [themeAssets, setThemeAssets] = useState<ThemeAssets>({});
  const [uploadingSlot, setUploadingSlot] = useState<ThemeImageAssetKey | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [guideOpen, setGuideOpen] = useState(false);
  const [copiedPromptSlot, setCopiedPromptSlot] = useState<ThemeImageAssetKey | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleCopyPrompt = async (slotKey: ThemeImageAssetKey, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedPromptSlot(slotKey);
      setTimeout(() => {
        setCopiedPromptSlot((cur) => (cur === slotKey ? null : cur));
      }, 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  useEffect(() => {
    if (!open) return;
    setConfirmDelete(false);
    setUploadingSlot(null);
    setPreviewMode('desktop');
    if (mode === 'edit' && initial) {
      setId(initial.id);
      setName(initial.name);
      setType(initial.type);
      setTagline(initial.tagline);
      setDescription(initial.description);
      setBadge(initial.badge);
      setPriceCoins(initial.priceCoins === null ? '' : String(initial.priceCoins));
      setPriceIdr(String(initial.priceIdr));
      setPreviewGradient(initial.previewGradient);
      setThemeId(initial.themeId ?? '');
      setBombFxId(initial.bombFxId ?? '');
      setClubPassDays(initial.clubPassDays ? String(initial.clubPassDays) : '30');
      setSortOrder(String(initial.sortOrder));
      setIsActive(initial.isActive);
      setThemeAssets(initial.themeAssets ? { ...initial.themeAssets, colors: { ...(initial.themeAssets.colors ?? {}) } } : {});
    } else {
      setId('');
      setName('');
      setType('theme');
      setTagline('');
      setDescription('');
      setBadge('BARU');
      setPriceCoins('700');
      setPriceIdr('15000');
      setPreviewGradient(GRADIENT_PRESETS[0]!.value);
      setThemeId('');
      setBombFxId('');
      setClubPassDays('30');
      setSortOrder('100');
      setIsActive(true);
      setThemeAssets({});
    }
  }, [initial, mode, open]);

  if (!open) return null;

  const handleUploadThemeSlot = async (
    slotKey: ThemeImageAssetKey,
    folder: string,
    maxDimension: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot(slotKey);
    try {
      const url = await onUploadAsset(file, folder, maxDimension);
      if (url) {
        setThemeAssets((prev) => ({ ...prev, [slotKey]: url }));
      }
    } finally {
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  const handleColorChange = (colorKey: keyof ThemeColorTokens, hex: string) => {
    setThemeAssets((prev) => ({
      ...prev,
      colors: {
        ...(prev.colors ?? {}),
        [colorKey]: hex,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSave(
      {
        ...(mode === 'edit' || id.trim() ? { id: id.trim() } : {}),
        name: name.trim(),
        type,
        tagline: tagline.trim(),
        description: description.trim(),
        badge: badge.trim(),
        priceCoins: priceCoins.trim() === '' ? null : Number(priceCoins),
        priceIdr: type === 'theme' ? Math.max(0, Number(priceIdr) || 0) : Number(priceIdr) || 1000,
        previewGradient: previewGradient.trim(),
        themeId: type === 'theme' ? themeId.trim() || null : null,
        bombFxId: type === 'bomb_fx' ? bombFxId.trim() || null : null,
        clubPassDays: type === 'club_pass' ? Number(clubPassDays) || 30 : null,
        ...(type === 'theme' ? { themeAssets } : {}),
        sortOrder: Number(sortOrder) || 100,
        isActive,
      },
      mode,
    );
    if (ok) onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-drawer-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
    >
      <div className="w-full max-w-xl h-full bg-[#091b14] border-l border-white/15 flex flex-col shadow-2xl">
        <header className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--accent-gold)">
              Katalog Tema &amp; Produk
            </p>
            <h2 id="shop-drawer-title" className="text-base font-bold text-white">
              {mode === 'create' ? 'Tambah Produk Baru' : 'Detail & Ubah Produk'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Live Preview Card */}
          <div className={`rounded-2xl bg-linear-to-br ${previewGradient} border border-white/20 p-4 space-y-1.5`}>
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/50 border border-white/20 uppercase">
                {badge || SHOP_TYPE_LABELS[type]}
              </span>
              <span className={`text-[10px] font-bold ${isActive ? 'text-emerald-300' : 'text-rose-300'}`}>
                {isActive ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
            <p className="text-sm font-bold text-white">{name || 'Nama Produk'}</p>
            <p className="text-xs text-white/80 line-clamp-2">{description || 'Deskripsi singkat produk tampil di etalase toko.'}</p>
            <p className="text-xs font-semibold text-(--accent-gold) pt-1">
              {priceCoins.trim() ? `${Number(priceCoins).toLocaleString('id-ID')} FeltCoins • ` : ''}
              {formatIdr(Number(priceIdr) || 0)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Kode Produk (Slug)</span>
              <input
                type="text"
                disabled={mode === 'edit'}
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="otomatis-dari-nama"
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs disabled:opacity-60"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Kategori</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ShopItemType)}
                className="w-full px-3 py-2 rounded-lg bg-[#0d241b] border border-white/15 text-xs"
              >
                <option value="theme">Tema Meja</option>
                <option value="bomb_fx">Efek Bomb</option>
                <option value="sticker_pack">Paket Stiker</option>
                <option value="club_pass">Club Pass VIP</option>
              </select>
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-[11px] font-semibold text-(--text-muted)">Nama Produk *</span>
            <input
              type="text"
              required
              minLength={3}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Meja Royal Gold"
              className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Label Badge</span>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="TEMA VIP"
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Urutan Tampil</span>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
              />
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-[11px] font-semibold text-(--text-muted)">Tagline Singkat</span>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Ringkasan satu baris"
              className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-[11px] font-semibold text-(--text-muted)">Deskripsi Lengkap</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs resize-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Harga FeltCoins (kosong = khusus QRIS)</span>
              <input
                type="number"
                min={0}
                value={priceCoins}
                onChange={(e) => setPriceCoins(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">
                Harga Rupiah (IDR){type === 'theme' ? ' (0 = gratis)' : ' *'}
              </span>
              <input
                type="number"
                min={type === 'theme' ? 0 : 1000}
                required
                value={priceIdr}
                onChange={(e) => setPriceIdr(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
              />
            </label>
          </div>

          {type === 'theme' && (
            <>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-(--text-muted)">Kode Tema (Slug, mis. classic-green / royal-gold / neon-cyber)</span>
                <input
                  type="text"
                  value={themeId}
                  onChange={(e) => setThemeId(e.target.value)}
                  placeholder="royal-gold"
                  className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
                />
              </label>

              {/* Aset Visual & Palet Tema */}
              <div className="rounded-2xl bg-black/30 border border-white/15 p-4 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Aset Visual &amp; Palet Tema
                    </h3>
                    <p className="text-[11px] text-(--text-muted)">
                      Gambar otomatis dikonversi ke WebP &amp; di-resize sebelum diunggah. Kosongkan slot untuk fallback CSS.
                    </p>
                  </div>
                  <div className="flex items-center rounded-lg bg-black/40 border border-white/10 p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('desktop')}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold transition ${
                        previewMode === 'desktop'
                          ? 'bg-(--accent-gold) text-[#0c2118]'
                          : 'text-(--text-muted) hover:text-white'
                      }`}
                    >
                      <Monitor className="w-3 h-3" aria-hidden="true" />
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('mobile')}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold transition ${
                        previewMode === 'mobile'
                          ? 'bg-(--accent-gold) text-[#0c2118]'
                          : 'text-(--text-muted) hover:text-white'
                      }`}
                    >
                      <Smartphone className="w-3 h-3" aria-hidden="true" />
                      <span>Mobile</span>
                    </button>
                  </div>
                </div>

                {/* Live Desktop / Mobile Mini Preview */}
                <div
                  data-testid="theme-live-preview"
                  className="relative rounded-xl border border-white/15 overflow-hidden p-4 flex flex-col items-center justify-center gap-2 min-h-[170px]"
                  style={{
                    backgroundColor: themeAssets.colors?.bgOuter ?? '#071913',
                    backgroundImage: themeAssets.roomBgImageUrl
                      ? `linear-gradient(180deg, rgba(4,12,9,0.5), rgba(4,12,9,0.62)), url("${themeAssets.roomBgImageUrl}")`
                      : `radial-gradient(circle at 50% 35%, ${themeAssets.colors?.feltCenter ?? '#14533a'}, ${themeAssets.colors?.feltEdge ?? '#0c3525'}, ${themeAssets.colors?.bgOuter ?? '#071913'})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {/* Mini Action Banner */}
                  <div
                    className="px-3 py-0.5 rounded-full text-[9px] font-black tracking-wider border"
                    style={{
                      backgroundColor: themeAssets.actionBannerImageUrl
                        ? 'rgba(0,0,0,0.4)'
                        : themeAssets.colors?.accent ?? '#d4af37',
                      backgroundImage: themeAssets.actionBannerImageUrl
                        ? `url("${themeAssets.actionBannerImageUrl}")`
                        : undefined,
                      backgroundSize: '100% 100%',
                      color: themeAssets.actionBannerImageUrl ? '#ffffff' : '#0c2118',
                      borderColor: 'rgba(255,255,255,0.45)',
                    }}
                  >
                    1ST WINNER!
                  </div>

                  {/* Mini Table */}
                  {previewMode === 'desktop' ? (
                    <div
                      className="w-64 h-28 rounded-full border-4 flex items-center justify-center gap-2 shadow-xl"
                      style={{
                        transform: 'perspective(500px) rotateX(20deg)',
                        borderColor: themeAssets.colors?.railBorder ?? '#6b4c33',
                        backgroundColor: themeAssets.colors?.feltCenter ?? '#14533a',
                        backgroundImage: themeAssets.tableSurfaceDesktopImageUrl
                          ? `url("${themeAssets.tableSurfaceDesktopImageUrl}")`
                          : `radial-gradient(ellipse, ${themeAssets.colors?.feltCenter ?? '#14533a'}, ${themeAssets.colors?.feltEdge ?? '#0c3525'})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    >
                      <div
                        className="w-7 h-10 rounded border shadow"
                        style={{
                          backgroundImage: themeAssets.cardBackImageUrl
                            ? `url("${themeAssets.cardBackImageUrl}")`
                            : 'linear-gradient(145deg, #8b1c24, #5e1117)',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          borderColor: '#fffdf7',
                        }}
                      />
                      <div
                        className="w-7 h-10 rounded border shadow flex items-center justify-center text-[10px] font-black text-red-600"
                        style={{
                          backgroundColor: themeAssets.colors?.cardBg ?? '#fffdf7',
                          borderColor: themeAssets.colors?.cardBorder ?? '#d6cfc0',
                        }}
                      >
                        A♥
                      </div>
                    </div>
                  ) : (
                    <div
                      className="w-28 h-36 rounded-2xl border-4 flex items-center justify-center gap-1.5 shadow-xl"
                      style={{
                        borderColor: themeAssets.colors?.railBorder ?? '#6b4c33',
                        backgroundColor: themeAssets.colors?.feltCenter ?? '#14533a',
                        backgroundImage: themeAssets.tableSurfaceMobileImageUrl
                          ? `url("${themeAssets.tableSurfaceMobileImageUrl}")`
                          : `radial-gradient(ellipse, ${themeAssets.colors?.feltCenter ?? '#14533a'}, ${themeAssets.colors?.feltEdge ?? '#0c3525'})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    >
                      <div
                        className="w-7 h-10 rounded border shadow"
                        style={{
                          backgroundImage: themeAssets.cardBackImageUrl
                            ? `url("${themeAssets.cardBackImageUrl}")`
                            : 'linear-gradient(145deg, #8b1c24, #5e1117)',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          borderColor: '#fffdf7',
                        }}
                      />
                      <div
                        className="w-7 h-10 rounded border shadow flex items-center justify-center text-[10px] font-black text-red-600"
                        style={{
                          backgroundColor: themeAssets.colors?.cardBg ?? '#fffdf7',
                          borderColor: themeAssets.colors?.cardBorder ?? '#d6cfc0',
                        }}
                      >
                        A♥
                      </div>
                    </div>
                  )}

                  {/* Mini Avatar Frame */}
                  <div className="relative w-8 h-8 rounded-full bg-amber-500/80 border border-white/40 flex items-center justify-center text-[9px] font-black text-[#0c2118]">
                    FC
                    {themeAssets.avatarFrameImageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={themeAssets.avatarFrameImageUrl}
                        alt="Frame avatar"
                        className="pointer-events-none absolute -inset-1.5 w-11 h-11 object-contain"
                      />
                    )}
                  </div>
                </div>

                {/* Collapsible Asset Upload Guide */}
                <div className="rounded-xl bg-emerald-950/35 border border-emerald-400/25 overflow-hidden">
                  <button
                    type="button"
                    data-testid="theme-asset-guide-toggle"
                    onClick={() => setGuideOpen((o) => !o)}
                    className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/25 transition"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Panduan Upload Aset &amp; Prompt AI</span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${guideOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {guideOpen && (
                    <div
                      data-testid="theme-asset-guide-body"
                      className="px-3 pb-3 pt-1 border-t border-emerald-400/15 space-y-1.5 text-[11px] text-emerald-100/85 leading-relaxed"
                    >
                      <p>• Format diterima: <strong>PNG, WebP, JPG, atau GIF</strong> (maks. <strong>2 MB</strong> per file). Gambar non-WebP/GIF otomatis dikonversi &amp; di-resize ke <strong>WebP</strong> saat diunggah.</p>
                      <p>• Untuk <strong>Banner Action</strong> &amp; <strong>Frame Avatar</strong>, wajib gunakan <strong>PNG/WebP latar transparan</strong> dengan bagian tengah kosong.</p>
                      <p>• Hindari teks/huruf/harga di dalam gambar agar tetap tajam di layar HP maupun desktop.</p>
                      <p>• Klik tombol <strong>Salin Prompt</strong> di masing-masing slot di bawah untuk langsung pakai di AI Image Generator.</p>
                    </div>
                  )}
                </div>

                {/* 7 Upload Slots */}
                <div className="space-y-2">
                  {THEME_ASSET_SLOTS.map((slot) => {
                    const currentUrl = themeAssets[slot.key] ?? null;
                    const isUploading = uploadingSlot === slot.key;
                    const isCopied = copiedPromptSlot === slot.key;
                    return (
                      <div
                        key={slot.key}
                        className="rounded-xl bg-black/35 border border-white/10 p-2.5 space-y-2"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-11 rounded-lg bg-black/50 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                            {currentUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={currentUrl} alt={slot.label} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-[9px] text-white/35">Kosong</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">{slot.label}</p>
                            <p className="text-[10px] text-(--text-muted) truncate">
                              {slot.folder} • {slot.hint} • {slot.format}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-100 border border-emerald-400/35 cursor-pointer transition">
                              <Upload className="w-3 h-3" aria-hidden="true" />
                              <span>{isUploading ? 'WebP...' : currentUrl ? 'Ganti' : 'Unggah'}</span>
                              <input
                                type="file"
                                accept="image/png,image/webp,image/jpeg,image/gif"
                                disabled={isUploading || busy}
                                onChange={(e) =>
                                  void handleUploadThemeSlot(slot.key, slot.folder, slot.maxDimension, e)
                                }
                                className="sr-only"
                              />
                            </label>
                            {currentUrl && (
                              <button
                                type="button"
                                aria-label={`Hapus ${slot.label}`}
                                onClick={() =>
                                  setThemeAssets((prev) => ({ ...prev, [slot.key]: null }))
                                }
                                className="p-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900/80 text-rose-200 border border-rose-500/35"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="flex items-start justify-between gap-2 pt-1 border-t border-white/5">
                          <p className="text-[10px] text-(--text-muted) leading-snug">{slot.tips}</p>
                          <button
                            type="button"
                            data-testid={`copy-prompt-${slot.key}`}
                            onClick={() => void handleCopyPrompt(slot.key, slot.aiPrompt)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold bg-white/5 hover:bg-white/15 border border-white/15 text-white shrink-0 transition"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                                <span className="text-emerald-300">Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>Salin Prompt</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Color Palette Fallbacks */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-white">Palet Warna Fallback</span>
                    <button
                      type="button"
                      onClick={() => setThemeAssets((prev) => ({ ...prev, colors: {} }))}
                      className="text-[10px] font-semibold text-(--text-muted) hover:text-white underline"
                    >
                      Reset Warna
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {THEME_COLOR_SLOTS.map((cSlot) => {
                      const val = themeAssets.colors?.[cSlot.key] ?? '';
                      return (
                        <label
                          key={cSlot.key}
                          className="flex items-center gap-2 rounded-lg bg-black/35 border border-white/10 px-2 py-1.5"
                        >
                          <input
                            type="color"
                            value={/^#[0-9a-fA-F]{6}$/.test(val) ? val : cSlot.placeholder}
                            onChange={(e) => handleColorChange(cSlot.key, e.target.value)}
                            className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-white truncate">{cSlot.label}</p>
                            <p className="text-[9px] font-mono text-(--text-muted)">
                              {val || 'bawaan'}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
          {type === 'bomb_fx' && (
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Kode Efek Bomb</span>
              <input
                type="text"
                value={bombFxId}
                onChange={(e) => setBombFxId(e.target.value)}
                placeholder="golden-blast"
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
              />
            </label>
          )}
          {type === 'club_pass' && (
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Durasi Aktif (Hari)</span>
              <input
                type="number"
                min={1}
                value={clubPassDays}
                onChange={(e) => setClubPassDays(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
              />
            </label>
          )}

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-(--text-muted) block">Latar Kartu Pratinjau</span>
            <div className="flex flex-wrap gap-1.5">
              {GRADIENT_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setPreviewGradient(preset.value)}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition ${
                    previewGradient === preset.value
                      ? 'border-(--accent-gold) bg-white/15 text-white'
                      : 'border-white/10 bg-black/30 text-(--text-muted)'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={previewGradient}
              onChange={(e) => setPreviewGradient(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs font-mono"
            />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-white">Tampilkan di Etalase Toko</p>
              <p className="text-[11px] text-(--text-muted)">Nonaktifkan untuk menyembunyikan produk dari pengguna.</p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-emerald-500"
            />
          </label>

          <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-50 transition"
            >
              {mode === 'create' ? 'Simpan Produk Baru' : 'Simpan Perubahan'}
            </button>

            {mode === 'edit' && initial && initial.id !== 'theme-classic-green' && (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      const ok = await onDelete(initial.id);
                      if (ok) onClose();
                    }}
                    className="flex-1 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white"
                  >
                    Konfirmasi Hapus Permanen
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl text-xs font-semibold bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-500/35"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hapus Produk</span>
                </button>
              )
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

interface StickerDrawerProps {
  open: boolean;
  mode: 'create' | 'edit';
  initial: CmsSticker | null;
  busy: boolean;
  onClose: () => void;
  onUploadImage: (file: File) => Promise<string | null>;
  onSave: (payload: Record<string, unknown>, mode: 'create' | 'edit') => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}

export function StickerDrawer({
  open,
  mode,
  initial,
  busy,
  onClose,
  onUploadImage,
  onSave,
  onDelete,
}: StickerDrawerProps) {
  const [id, setId] = useState('');
  const [label, setLabel] = useState('');
  const [emoji, setEmoji] = useState('✨');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [tone, setTone] = useState(TONE_PRESETS[0]!.value);
  const [isPremium, setIsPremium] = useState(false);
  const [priceCoins, setPriceCoins] = useState('300');
  const [priceIdr, setPriceIdr] = useState('5000');
  const [sortOrder, setSortOrder] = useState('110');
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setConfirmDelete(false);
    if (mode === 'edit' && initial) {
      setId(initial.id);
      setLabel(initial.label);
      setEmoji(initial.emoji);
      setImageUrl(initial.imageUrl);
      setTone(initial.tone);
      setIsPremium(initial.isPremium);
      setPriceCoins(String(initial.priceCoins));
      setPriceIdr(String(initial.priceIdr));
      setSortOrder(String(initial.sortOrder));
      setIsActive(initial.isActive);
    } else {
      setId('');
      setLabel('');
      setEmoji('✨');
      setImageUrl(null);
      setTone(TONE_PRESETS[0]!.value);
      setIsPremium(false);
      setPriceCoins('300');
      setPriceIdr('5000');
      setSortOrder('110');
      setIsActive(true);
    }
  }, [initial, mode, open]);

  if (!open) return null;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      if (url) setImageUrl(url);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSave(
      {
        ...(mode === 'edit' || id.trim() ? { id: id.trim() } : {}),
        label: label.trim(),
        emoji: emoji.trim() || '✨',
        imageUrl,
        tone: tone.trim(),
        isPremium,
        priceCoins: Number(priceCoins) || 0,
        priceIdr: Number(priceIdr) || 0,
        sortOrder: Number(sortOrder) || 110,
        isActive,
      },
      mode,
    );
    if (ok) onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sticker-drawer-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
    >
      <div className="w-full max-w-lg h-full bg-[#091b14] border-l border-white/15 flex flex-col shadow-2xl">
        <header className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--accent-gold)">
              Koleksi Stiker Meja
            </p>
            <h2 id="sticker-drawer-title" className="text-base font-bold text-white">
              {mode === 'create' ? 'Tambah Stiker Baru' : 'Detail & Ubah Stiker'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Live Bubble Preview */}
          <div className="rounded-2xl bg-black/35 border border-white/15 p-5 flex flex-col items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shadow-lg ${tone}`}>
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt={label || 'Pratinjau stiker'} className="w-7 h-7 object-contain" />
              ) : (
                <span>{emoji}</span>
              )}
              <span>{label || 'Nama Stiker'}</span>
            </span>
            <p className="text-[11px] text-(--text-muted)">
              {isPremium ? `Stiker Berbayar (${priceCoins} FeltCoins / ${formatIdr(Number(priceIdr) || 0)})` : 'Stiker Gratis'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Kode Stiker (Slug)</span>
              <input
                type="text"
                disabled={mode === 'edit'}
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="otomatis-dari-nama"
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs disabled:opacity-60"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Urutan Tampil</span>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 block sm:col-span-2">
              <span className="text-[11px] font-semibold text-(--text-muted)">Label Stiker *</span>
              <input
                type="text"
                required
                minLength={2}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Contoh: Mantap Jiwa"
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[11px] font-semibold text-(--text-muted)">Simbol Cadangan</span>
              <input
                type="text"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs text-center"
              />
            </label>
          </div>

          <div className="space-y-2 rounded-xl bg-black/30 border border-white/10 p-3.5">
            <span className="text-[11px] font-semibold text-(--text-muted) block">
              Gambar Stiker (PNG / WebP / GIF / JPEG, maks. 1 MB)
            </span>
            <p className="text-[10px] text-emerald-200/85 bg-emerald-950/35 border border-emerald-400/20 rounded-lg px-2.5 py-1.5 leading-snug">
              Panduan: gunakan <strong>512×512 PNG/WebP latar transparan</strong> atau <strong>GIF animasi</strong>, sisakan margin tipis di tepi agar rapi di balon reaksi.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{uploading ? 'Mengunggah...' : 'Unggah Gambar'}</span>
                <input type="file" accept="image/png,image/webp,image/gif,image/jpeg" onChange={(e) => void handleFile(e)} className="hidden" />
              </label>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold bg-rose-950/60 text-rose-200 border border-rose-500/35"
                >
                  Hapus Gambar
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-(--text-muted) block">Warna Gelembung</span>
            <div className="flex flex-wrap gap-1.5">
              {TONE_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setTone(preset.value)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border ${
                    tone === preset.value
                      ? 'border-(--accent-gold) bg-white/15 text-white'
                      : 'border-white/10 bg-black/30 text-(--text-muted)'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-white">Stiker Premium (Berbayar)</p>
              <p className="text-[11px] text-(--text-muted)">Pemain harus membeli dengan FeltCoins atau QRIS.</p>
            </div>
            <input
              type="checkbox"
              checked={isPremium}
              onChange={(e) => setIsPremium(e.target.checked)}
              className="w-4 h-4 accent-amber-400"
            />
          </label>

          {isPremium && (
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-(--text-muted)">Harga FeltCoins</span>
                <input
                  type="number"
                  min={0}
                  value={priceCoins}
                  onChange={(e) => setPriceCoins(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-(--text-muted)">Harga Rupiah (IDR)</span>
                <input
                  type="number"
                  min={0}
                  value={priceIdr}
                  onChange={(e) => setPriceIdr(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black/35 border border-white/15 text-xs"
                />
              </label>
            </div>
          )}

          <label className="flex items-center justify-between gap-3 rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-white">Status Aktif</p>
              <p className="text-[11px] text-(--text-muted)">Tampilkan stiker ini di pemilih reaksi meja.</p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-emerald-500"
            />
          </label>

          <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
            <button
              type="submit"
              disabled={busy || uploading}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-50 transition"
            >
              {mode === 'create' ? 'Simpan Stiker Baru' : 'Simpan Perubahan'}
            </button>

            {mode === 'edit' && initial && initial.id !== 'theme-classic-green' && (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      const ok = await onDelete(initial.id);
                      if (ok) onClose();
                    }}
                    className="flex-1 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white"
                  >
                    Konfirmasi Hapus Permanen
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl text-xs font-semibold bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-500/35"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hapus Stiker</span>
                </button>
              )
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
