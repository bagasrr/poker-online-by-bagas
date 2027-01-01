'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { FeedbackCategory } from '@/lib/feedback/validate';
import { getSavedNickname } from '@/lib/storage/localStats';

const CATEGORIES: { value: FeedbackCategory; label: string }[] = [
  { value: 'saran', label: 'Saran Umum' },
  { value: 'fitur', label: 'Ide Fitur / Game' },
  { value: 'bug', label: 'Lapor Bug' },
  { value: 'lainnya', label: 'Lainnya' },
];

const SOCIAL_LINKS = [
  {
    name: 'LinkedIn',
    handle: 'bagasrr17',
    url: 'https://linkedin.com/in/bagasrr17',
    desc: 'linkedin.com/in/bagasrr17',
    badge: 'in',
    accent: 'bg-sky-500/20 text-sky-300 border-sky-400/35',
  },
  {
    name: 'GitHub',
    handle: 'bagasrr',
    url: 'https://github.com/bagasrr',
    desc: 'github.com/bagasrr',
    badge: 'GH',
    accent: 'bg-white/15 text-white border-white/25',
  },
  {
    name: 'Instagram',
    handle: '@barra.adhan',
    url: 'https://instagram.com/barra.adhan',
    desc: 'instagram.com/barra.adhan',
    badge: 'IG',
    accent: 'bg-pink-500/20 text-pink-300 border-pink-400/35',
  },
];

const OTHER_PROJECTS = [
  {
    name: 'KanjiPaham',
    url: 'https://kanjipaham.vercel.app',
    tag: 'Belajar Bahasa Jepang',
    desc: 'Platform belajar Kanji & Kana Jepang yang mobile-first, interaktif, lengkap dengan kuis dan urutan goresan.',
  },
  {
    name: 'Portfolio bagasrr',
    url: 'https://www.bagasrr.my.id',
    tag: 'Website Pribadi',
    desc: 'Profil lengkap, perjalanan karier, dan kumpulan proyek pengembangan web lainnya dari Bagas Ramadhan.',
  },
];

const EMAIL_ADDRESS = 'business.bagasrr@gmail.com';

export default function AboutPage() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [category, setCategory] = useState<FeedbackCategory>('saran');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setName(getSavedNickname());
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMsg = message.trim();
    if (cleanMsg.length < 5) {
      setError('Tulis pesan atau saran minimal 5 karakter ya.');
      return;
    }

    setBusy(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          category,
          message: cleanMsg,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? 'Gagal mengirim saran. Silakan coba lagi.');
        return;
      }

      setSuccess(data.message ?? 'Terima kasih! Saran dan masukanmu sudah diterima.');
      setMessage('');
    } catch {
      setError('Koneksi bermasalah. Silakan coba lagi sebentar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-[100dvh] w-full flex flex-col items-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-3xl space-y-6">
        {/* Top Back Navigation */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-black/35 hover:bg-black/50 border border-white/15 transition"
          >
            <span aria-hidden="true">←</span>
            <span>Kembali ke Beranda</span>
          </Link>
          <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--accent-gold)] font-bold">
            Info &amp; Kontak
          </span>
        </div>

        {/* Hero / About App */}
        <section className="panel-card rounded-2xl p-5 sm:p-7 text-center space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/feltcrew-logo.webp"
            alt="FeltCrew"
            width={480}
            height={320}
            decoding="async"
            className="h-24 sm:h-28 w-auto mx-auto object-contain select-none"
          />
          <p className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-[0.18em] bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/30">
            Tentang FeltCrew
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Main Kartu Bareng Geng, <span className="text-[var(--accent-gold)]">Kapan Saja</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto leading-relaxed">
            Berawal dari susahnya kumpul main kartu bareng teman saat sedang berjauhan,{' '}
            <strong className="text-[var(--text-primary)]">FeltCrew</strong> dibuat sebagai
            ruang main instan berbasis web — cukup buat ruangan, bagikan kode 6 karakter, nyalakan
            voice chat di meja, dan langsung main dari HP maupun laptop tanpa ribet install aplikasi.
          </p>
        </section>

        {/* Developer Profile */}
        <section className="panel-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--accent-gold)] to-amber-600 text-[#0c2118] flex items-center justify-center font-black text-2xl shrink-0 shadow-lg">
              B
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold">Bagas Ramadhan</h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-white/10 text-[var(--accent-gold)] border border-[var(--accent-gold)]/35">
                  @bagasrr
                </span>
              </div>
              <p className="text-xs font-semibold text-emerald-300">
                Full-Stack Developer • Creator &amp; Lead Developer
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                Aplikasi ini dikembangkan secara independen dengan sepenuh hati agar teman-teman dan
                siapa saja bisa tetap seru-seruan main kartu secara online dengan tampilan yang ringan,
                adil, dan nyaman di semua perangkat. Proyek ini masih terus berkembang — kritik, ide
                fitur, maupun laporan bug sangat diterima!
              </p>
            </div>
          </div>

          {/* Other Projects */}
          <div className="pt-2 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Proyek Lainnya
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OTHER_PROJECTS.map((proj) => (
                <a
                  key={proj.name}
                  href={proj.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-black/25 hover:bg-black/40 border border-white/15 hover:border-[var(--accent-gold)]/50 p-3.5 space-y-1 transition block"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sm text-[var(--text-primary)]">{proj.name}</p>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                      {proj.tag}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{proj.desc}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Contact & Social Media */}
        <section className="panel-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold">Saluran Kontak &amp; Media Sosial</h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
              Ingin berdiskusi, kolaborasi, atau sekadar menyapa? Hubungi lewat saluran berikut:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-black/25 hover:bg-black/40 border border-white/15 hover:border-[var(--accent-gold)]/45 p-3.5 flex items-center gap-3 transition"
              >
                <span
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center font-extrabold text-xs shrink-0 ${item.accent}`}
                >
                  {item.badge}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">
                    {item.name}{' '}
                    <span className="font-normal text-[var(--text-muted)]">• {item.handle}</span>
                  </p>
                  <p className="text-xs text-[var(--text-muted)] truncate">{item.desc}</p>
                </div>
              </a>
            ))}

            {/* Email Card with Mailto + Copy */}
            <div className="rounded-xl bg-black/25 border border-white/15 p-3.5 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl border bg-amber-500/20 text-amber-300 border-amber-400/35 flex items-center justify-center font-extrabold text-sm shrink-0">
                  @
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold">Email</p>
                  <p className="text-xs text-[var(--text-muted)] truncate">{EMAIL_ADDRESS}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] transition"
                >
                  Kirim
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/10 hover:bg-white/20 border border-white/15 transition"
                >
                  {copiedEmail ? 'Tersalin!' : 'Salin'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Feedback / Suggestion Box */}
        <section
          data-testid="feedback-section"
          className="panel-card rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div>
            <h2 className="text-lg sm:text-xl font-bold">Kotak Saran &amp; Laporan Bug</h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
              Punya ide fitur baru, usul game kartu lain, atau nemu bug saat main? Tulis langsung di sini!
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-950/75 border border-red-400/40 px-4 py-3 text-sm text-red-100"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              data-testid="feedback-success"
              className="rounded-xl bg-emerald-950/80 border border-emerald-400/45 px-4 py-3 text-sm text-emerald-100 font-semibold"
            >
              {success}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Kategori
              </p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    data-testid={`feedback-cat-${opt.value}`}
                    onClick={() => setCategory(opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      category === opt.value
                        ? 'bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]'
                        : 'bg-white/5 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="feedback-name" className="block text-xs font-semibold text-[var(--text-muted)]">
                  Nama (Opsional)
                </label>
                <input
                  id="feedback-name"
                  type="text"
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Anonim"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-sm placeholder:text-white/35"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="feedback-contact" className="block text-xs font-semibold text-[var(--text-muted)]">
                  Kontak Balasan (Opsional)
                </label>
                <input
                  id="feedback-contact"
                  type="text"
                  maxLength={120}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email atau @instagram (jika ingin dibalas)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-sm placeholder:text-white/35"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="feedback-message" className="block text-xs font-semibold text-[var(--text-muted)]">
                  Pesan / Saran <span className="text-[var(--accent-gold)]">*</span>
                </label>
                <span className="text-[11px] text-[var(--text-muted)]">{message.length}/1000</span>
              </div>
              <textarea
                id="feedback-message"
                rows={4}
                maxLength={1000}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setError(null);
                }}
                placeholder="Ceritakan saran, ide fitur, atau kendala yang kamu temui saat bermain..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-sm placeholder:text-white/35 resize-y"
              />
            </div>

            <button
              type="submit"
              data-testid="feedback-submit"
              disabled={busy || message.trim().length < 5}
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-extrabold text-sm bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-45 disabled:cursor-not-allowed transition shadow-lg"
            >
              {busy ? 'Mengirim...' : 'Kirim Saran'}
            </button>
          </form>
        </section>

        <footer className="text-center text-xs text-[var(--text-muted)] pb-4">
          © {new Date().getFullYear()} FeltCrew • Dibuat oleh Bagas Ramadhan (bagasrr)
        </footer>
      </div>
    </main>
  );
}
