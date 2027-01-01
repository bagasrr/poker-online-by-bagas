'use client';

import {
  Check,
  Coins,
  CreditCard,
  Crown,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { UserProfile } from '@/lib/account/server';
import {
  canEquipBombFx,
  canEquipTheme,
  formatIdr,
  FREE_THEMES,
  SHOP_CATALOG,
  type ShopItem,
  type TableThemeId,
} from '@/lib/shop/catalog';
import { LoadingModalOverlay, RewardBurstModal } from './ActionFeedbackOverlay';

interface ShopModalProps {
  profile: UserProfile | null;
  accessToken: string | null;
  catalog?: ShopItem[];
  paymentEnabled?: boolean;
  onProfileUpdated: () => Promise<void>;
  onRequireAuth: () => void;
  onClose: () => void;
}

export function ShopModal({
  profile,
  accessToken,
  catalog: initialCatalog,
  paymentEnabled: initialPaymentEnabled = false,
  onProfileUpdated,
  onRequireAuth,
  onClose,
}: ShopModalProps) {
  const [items, setItems] = useState<ShopItem[]>(
    initialCatalog && initialCatalog.length > 0 ? initialCatalog : SHOP_CATALOG,
  );
  const [paymentEnabled, setPaymentEnabled] = useState<boolean>(initialPaymentEnabled);
  const [paymentUnavailableOpen, setPaymentUnavailableOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [sandboxItem, setSandboxItem] = useState<ShopItem | null>(null);
  const [rewardBurst, setRewardBurst] = useState<{ title: string; subtitle: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPaymentEnabled(initialPaymentEnabled);
  }, [initialPaymentEnabled]);

  useEffect(() => {
    let active = true;
    fetch('/api/shop', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { catalog?: ShopItem[]; paymentEnabled?: boolean } | null) => {
        if (!active || !data) return;
        if (Array.isArray(data.catalog) && data.catalog.length > 0) {
          setItems(data.catalog);
        }
        if (typeof data.paymentEnabled === 'boolean') {
          setPaymentEnabled(data.paymentEnabled);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const inventory = profile?.inventory ?? [];
  const isVip = Boolean(profile?.isVip);
  const clubPassItem = items.find((i) => i.type === 'club_pass');
  const defaultThemeItem = items.find(
    (i) => i.id === 'theme-classic-green' || (i.type === 'theme' && i.themeId === 'classic-green'),
  );
  const cosmeticItems = items.filter(
    (i) => i.type !== 'club_pass' && i.id !== 'theme-classic-green',
  );

  const handleBuyWithCoins = async (item: ShopItem) => {
    if (!profile || !accessToken) {
      onRequireAuth();
      return;
    }
    setBusyId(item.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/shop', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ action: 'buy-coins', itemId: item.id }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal membeli item.');
        return;
      }
      await onProfileUpdated();
      setNotice(data.message ?? `${item.name} berhasil dibeli!`);
      setRewardBurst({
        title: `${item.name} Terbuka!`,
        subtitle: data.message ?? 'Item sudah masuk ke koleksimu dan siap dipakai di meja.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleEquip = async (patch: { themeId?: TableThemeId; bombFxId?: string }) => {
    if (!profile || !accessToken) {
      onRequireAuth();
      return;
    }
    setBusyId(patch.themeId ?? patch.bombFxId ?? 'equip');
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
        setError(data.error ?? 'Gagal memasang item.');
        return;
      }
      await onProfileUpdated();
      setNotice(data.message ?? 'Tema berhasil dipasang!');
    } finally {
      setBusyId(null);
    }
  };

  const handleQrisCheckout = async (item: ShopItem, confirmSandbox = false) => {
    if (!paymentEnabled) {
      setPaymentUnavailableOpen(true);
      return;
    }
    if (!profile || !accessToken) {
      onRequireAuth();
      return;
    }
    setBusyId(`qris-${item.id}`);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          itemId: item.id,
          simulateSandboxConfirm: confirmSandbox,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        mode?: 'sandbox' | 'midtrans';
        status?: string;
        code?: string;
        redirectUrl?: string;
        message?: string;
        error?: string;
      };
      if (res.status === 503 || data.code === 'PAYMENT_DISABLED') {
        setPaymentUnavailableOpen(true);
        return;
      }
      if (!res.ok) {
        setError(data.error ?? 'Gagal membuka pembayaran QRIS.');
        return;
      }
      if (data.mode === 'midtrans' && data.redirectUrl) {
        window.open(data.redirectUrl, '_blank', 'noopener,noreferrer');
        setNotice('Halaman QRIS Midtrans terbuka di tab baru. Setelah bayar, muat ulang profilmu.');
        return;
      }
      if (data.status === 'sandbox_paid') {
        setSandboxItem(null);
        await onProfileUpdated();
        setNotice(data.message ?? `${item.name} berhasil diaktifkan!`);
        setRewardBurst({
          title: `${item.name} Aktif!`,
          subtitle: data.message ?? 'Terima kasih! Item VIP siap dipakai di seluruh meja.',
        });
        return;
      }
      setSandboxItem(item);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-modal-title"
        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      >
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 anim-modal-pop">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-gold)] flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Toko Kosmetik &amp; VIP</span>
            </p>
            <h2 id="shop-modal-title" className="text-xl font-extrabold mt-0.5">
              Buat Mejamu Makin Berkelas
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 flex flex-wrap items-center gap-1">
              <span>Saldo kamu:</span>
              <strong className="text-[var(--accent-gold)] inline-flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{(profile?.coins ?? 0).toLocaleString('id-ID')} FeltCoins</span>
              </strong>
              <span>• 100% hiburan kosmetik, tanpa judi uang asli.</span>
            </p>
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

        {error && (
          <div role="alert" className="rounded-xl bg-red-950/75 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-100">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="rounded-xl bg-emerald-950/75 border border-emerald-400/40 px-3.5 py-2.5 text-xs text-emerald-100 font-semibold">
            {notice}
          </div>
        )}

        {/* Sandbox Confirmation Drawer */}
        {sandboxItem && (
          <div className="rounded-xl bg-amber-950/80 border border-[var(--accent-gold)]/60 p-4 space-y-2.5">
            <p className="text-xs font-extrabold text-[var(--accent-gold)] uppercase tracking-wider">
              Simulasi Pembayaran QRIS (Mode Sandbox Midtrans)
            </p>
            <p className="text-xs text-amber-100 leading-relaxed">
              Produk: <strong>{sandboxItem.name}</strong> ({formatIdr(sandboxItem.priceIdr)}).
              Akun merchant Midtrans live belum terhubung, jadi kamu bisa menekan tombol di bawah untuk
              menguji alur aktivasi otomatis item &amp; Club Pass.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => void handleQrisCheckout(sandboxItem, true)}
                className="px-4 py-2 rounded-xl text-xs font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-50"
              >
                Simulasi Bayar QRIS Sukses
              </button>
              <button
                type="button"
                onClick={() => setSandboxItem(null)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Club Pass Hero Banner */}
        {clubPassItem && (
          <section className="rounded-2xl bg-gradient-to-br from-amber-500/25 via-yellow-600/15 to-black/60 border border-[var(--accent-gold)]/60 p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[var(--accent-gold)] text-[#0c2118]">
                  <Crown className="w-3 h-3" aria-hidden="true" />
                  <span>{clubPassItem.badge} • VIP PASS</span>
                </span>
                <h3 className="text-lg font-extrabold">{clubPassItem.name}</h3>
                <p className="text-xs text-amber-100/90 leading-relaxed max-w-md">
                  {clubPassItem.description}
                </p>
              </div>
              <div className="shrink-0 flex flex-col items-start sm:items-end gap-1.5">
                <p className="text-xl font-black text-[var(--accent-gold)]">
                  {formatIdr(clubPassItem.priceIdr)}
                  <span className="text-xs font-normal text-[var(--text-muted)]">/30 hari</span>
                </p>
                <button
                  type="button"
                  data-testid="shop-qris-club-pass-btn"
                  disabled={busyId !== null}
                  onClick={() => void handleQrisCheckout(clubPassItem)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-50 transition shadow-lg"
                >
                  {isVip ? (
                    <>
                      <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Perpanjang via QRIS</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Aktifkan via QRIS / e-Wallet</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Free Classic Theme Switcher */}
        <section className="flex items-center justify-between gap-3 rounded-xl bg-black/25 border border-white/10 px-3.5 py-2.5">
          <div className="flex items-center gap-3 min-w-0">
            {defaultThemeItem?.themeAssets?.previewImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={defaultThemeItem.themeAssets.previewImageUrl}
                alt={defaultThemeItem.name}
                className="w-16 h-9 rounded-lg object-cover border border-white/15 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">{defaultThemeItem?.name ?? FREE_THEMES[0]!.name}</p>
              <p className="text-[11px] text-[var(--text-muted)]">Tema bawaan gratis selamanya</p>
            </div>
          </div>
          <button
            type="button"
            disabled={!profile || profile.equippedTheme === 'classic-green' || busyId !== null}
            onClick={() => void handleEquip({ themeId: 'classic-green' })}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 disabled:opacity-50 transition"
          >
            {profile?.equippedTheme === 'classic-green' ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Terpasang</span>
              </>
            ) : (
              'Pasang'
            )}
          </button>
        </section>

        {/* Cosmetics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {cosmeticItems.map((item) => {
            const owned =
              inventory.includes(item.id) ||
              (item.themeId ? canEquipTheme(item.themeId, inventory, isVip, items) : false) ||
              (item.bombFxId ? canEquipBombFx(item.bombFxId, inventory, isVip) : false);
            const isEquipped =
              (item.themeId && profile?.equippedTheme === item.themeId) ||
              (item.bombFxId && profile?.equippedBombFx === item.bombFxId);
            const previewImg = item.themeAssets?.previewImageUrl;

            return (
              <div
                key={item.id}
                className={`rounded-2xl bg-gradient-to-br ${item.previewGradient} border border-white/15 overflow-hidden flex flex-col justify-between`}
              >
                {previewImg && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewImg}
                    alt={item.name}
                    className="w-full h-28 object-cover border-b border-white/10"
                  />
                )}
                <div className="p-4 flex flex-col justify-between gap-3 flex-1">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/45 border border-white/20">
                      {item.badge}
                    </span>
                    {owned && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-300">
                        {isVip && !inventory.includes(item.id) ? (
                          <>
                            <Sparkles className="w-3 h-3" aria-hidden="true" />
                            <span>VIP Terbuka</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3 h-3" aria-hidden="true" />
                            <span>Dimiliki</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-extrabold">{item.name}</h4>
                  <p className="text-[11px] text-white/80 leading-relaxed">{item.description}</p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {owned ? (
                    item.themeId || item.bombFxId ? (
                      <button
                        type="button"
                        disabled={Boolean(isEquipped) || busyId !== null}
                        onClick={() =>
                          void handleEquip(
                            item.themeId
                              ? { themeId: item.themeId }
                              : { bombFxId: item.bombFxId },
                          )
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-extrabold bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-55 transition"
                      >
                        {isEquipped ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Sedang Terpasang</span>
                          </>
                        ) : (
                          'Pasang Sekarang'
                        )}
                      </button>
                    ) : (
                      <span className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold bg-black/35 text-emerald-200 border border-emerald-400/30">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Aktif di Meja</span>
                      </span>
                    )
                  ) : (
                    <>
                      {item.priceCoins !== null && (
                        <button
                          type="button"
                          disabled={busyId !== null}
                          onClick={() => void handleBuyWithCoins(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-50 transition"
                        >
                          <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{item.priceCoins.toLocaleString('id-ID')}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid={`shop-qris-${item.id}`}
                        disabled={busyId !== null}
                        onClick={() => void handleQrisCheckout(item)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-black/45 hover:bg-black/65 border border-white/25 disabled:opacity-50 transition"
                      >
                        <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>QRIS {formatIdr(item.priceIdr)}</span>
                      </button>
                    </>
                  )}
                </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>
      </div>
      <LoadingModalOverlay
        open={busyId !== null}
        title="Memproses Toko..."
        subtitle="Sedang memperbarui koleksi & tampilan mejamu."
      />
      <RewardBurstModal
        open={Boolean(rewardBurst)}
        title={rewardBurst?.title ?? ''}
        subtitle={rewardBurst?.subtitle}
        onClose={() => setRewardBurst(null)}
      />
      {paymentUnavailableOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-unavailable-title"
          data-testid="payment-unavailable-modal"
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm panel-card rounded-2xl p-6 text-center space-y-4 shadow-2xl anim-modal-pop">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-500/15 border border-[var(--accent-gold)]/45 flex items-center justify-center text-[var(--accent-gold)]">
              <CreditCard className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 id="payment-unavailable-title" className="text-lg font-extrabold text-[var(--text-primary)]">
                Maaf Pembayaran Belum Tersedia
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                Layanan pembayaran QRIS sedang dinonaktifkan sementara. Kamu tetap bisa membuka item
                pilihanmu menggunakan saldo FeltCoins dari bonus harian dan misi bermain.
              </p>
            </div>
            <button
              type="button"
              data-testid="payment-unavailable-close-btn"
              onClick={() => setPaymentUnavailableOpen(false)}
              className="w-full py-2.5 rounded-xl text-sm font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] transition"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
