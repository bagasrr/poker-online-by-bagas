'use client';

import { useState } from 'react';
import type { AuthFeatureFlags } from '@/lib/config/authFlags';

interface AuthModalProps {
  flags: AuthFeatureFlags;
  onClose: () => void;
  onSendEmailOtp: (email: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  onVerifyEmailOtp: (
    email: string,
    code: string,
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  onGoogleSignIn: () => Promise<{ ok: true } | { ok: false; error: string }>;
}

export function AuthModal({
  flags,
  onClose,
  onSendEmailOtp,
  onVerifyEmailOtp,
  onGoogleSignIn,
}: AuthModalProps) {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleGoogle = async () => {
    setBusy(true);
    setError(null);
    const res = await onGoogleSignIn();
    if (!res.ok) {
      setError(res.error);
      setBusy(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    const res = await onSendEmailOtp(email);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setStep('otp');
    setInfo(`Kode OTP 6 digit telah dikirim ke ${email.trim()}. Cek kotak masuk atau folder spam.`);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await onVerifyEmailOtp(email, otp);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md panel-card rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent-gold)]">
              Akun Opsional
            </p>
            <h2 id="auth-modal-title" className="text-xl font-extrabold mt-0.5">
              Masuk untuk Simpan Winrate
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Simpan statistik winrate di akunmu lintas perangkat &amp; pasang foto profil custom.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-sm font-bold shrink-0"
          >
            ✕
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-950/75 border border-red-400/40 px-3.5 py-2.5 text-xs sm:text-sm text-red-100"
          >
            {error}
          </div>
        )}

        {info && (
          <div
            role="status"
            className="rounded-xl bg-emerald-950/75 border border-emerald-400/40 px-3.5 py-2.5 text-xs text-emerald-100"
          >
            {info}
          </div>
        )}

        {flags.googleEnabled && (
          <button
            type="button"
            data-testid="auth-google-btn"
            disabled={busy}
            onClick={() => void handleGoogle()}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-white text-[#171a1f] hover:bg-white/90 disabled:opacity-50 transition flex items-center justify-center gap-2.5 shadow"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.2 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"
              />
              <path
                fill="#EA4335"
                d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c1-2.9 3.6-5 6.8-5z"
              />
            </svg>
            <span>Lanjutkan dengan Google</span>
          </button>
        )}

        {flags.googleEnabled && flags.emailOtpEnabled && (
          <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-white/15" />
            <span>atau lewat kode OTP email</span>
            <span className="h-px flex-1 bg-white/15" />
          </div>
        )}

        {flags.emailOtpEnabled && step === 'email' && (
          <form onSubmit={(e) => void handleSendOtp(e)} className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-semibold text-[var(--text-muted)]">
                Alamat Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="nama@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-sm placeholder:text-white/35"
              />
            </div>
            <button
              type="submit"
              data-testid="auth-send-otp-btn"
              disabled={busy || !email.includes('@')}
              className="w-full py-2.5 rounded-xl font-extrabold text-sm bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-45 transition"
            >
              {busy ? 'Mengirim Kode...' : 'Kirim Kode OTP'}
            </button>
          </form>
        )}

        {flags.emailOtpEnabled && step === 'otp' && (
          <form onSubmit={(e) => void handleVerifyOtp(e)} className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="auth-otp" className="block text-xs font-semibold text-[var(--text-muted)]">
                Kode OTP (6 Digit)
              </label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                maxLength={8}
                required
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 8));
                  setError(null);
                }}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-center text-xl font-extrabold tracking-[0.3em] placeholder:text-white/25"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStep('email');
                  setOtp('');
                  setInfo(null);
                  setError(null);
                }}
                className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition"
              >
                Ganti Email
              </button>
              <button
                type="submit"
                data-testid="auth-verify-otp-btn"
                disabled={busy || otp.length < 6}
                className="flex-1 py-2.5 rounded-xl font-extrabold text-sm bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-45 transition"
              >
                {busy ? 'Memverifikasi...' : 'Verifikasi & Masuk'}
              </button>
            </div>
          </form>
        )}

        <p className="text-[11px] text-center text-[var(--text-muted)]">
          Tanpa login pun kamu tetap bisa langsung membuat &amp; bergabung ke ruangan sebagai tamu.
        </p>
      </div>
    </div>
  );
}
