"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthModal } from "@/components/AuthModal";
import { ModeToggle } from "@/components/ModeToggle";
import { AvatarPicker, PlayerAvatar } from "@/components/PlayerAvatar";
import { ProfileModal } from "@/components/ProfileModal";
import { useAuth } from "@/hooks/useAuth";
import type { PublicRoomSummary, TurnTimerOption } from "@/lib/games/capsa-banting/types";
import { type AvatarId, DEFAULT_AVATAR_ID } from "@/lib/social/catalog";
import { type GameStats, getGameStats, getSavedAvatar, getSavedNickname, resetGameStats, saveAvatar, saveNickname, saveRoomSession } from "@/lib/storage/localStats";

const TIMER_OPTIONS: { value: TurnTimerOption; label: string }[] = [
  { value: 20, label: "20 detik" },
  { value: 30, label: "30 detik" },
  { value: null, label: "Tanpa Batas" },
];

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuth();

  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [migrateNotice, setMigrateNotice] = useState<string | null>(null);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState<AvatarId>(DEFAULT_AVATAR_ID);
  const [roomCode, setRoomCode] = useState("");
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
    updatedAt: "",
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPublicRooms = useCallback(async () => {
    try {
      const res = await fetch("/api/rooms", { cache: "no-store" });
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
    setStats(getGameStats("capsa-banting"));
    const codeFromUrl = searchParams.get("room");
    if (codeFromUrl) {
      setRoomCode(
        codeFromUrl
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "")
          .slice(0, 6),
      );
    }
  }, [searchParams]);

  // Sync saved display name & avatar preset when user is logged into their optional account
  useEffect(() => {
    if (auth.profile) {
      setNickname(auth.profile.displayName);
      setAvatar(auth.profile.avatarPreset);
    }
  }, [auth.profile]);

  useEffect(() => {
    void fetchPublicRooms();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchPublicRooms();
      }
    }, 10_000);
    return () => clearInterval(timer);
  }, [fetchPublicRooms]);

  const handleNicknameChange = (val: string) => {
    const trimmed = val.slice(0, 18);
    setNickname(trimmed);
    setError(null);
  };

  const handleAvatarChange = (next: AvatarId) => {
    setAvatar(next);
    saveAvatar(next);
  };

  const handleCreateRoom = async () => {
    const clean = nickname.trim();
    if (clean.length < 2) {
      setError("Masukkan nama panggilan minimal 2 karakter terlebih dahulu.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (auth.accessToken) headers.Authorization = `Bearer ${auth.accessToken}`;
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers,
        body: JSON.stringify({
          nickname: clean,
          avatar,
          gameType: "capsa-banting",
          turnTimerSeconds: turnTimer,
          isPublic,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        roomCode?: string;
        playerId?: string;
        playerToken?: string;
      };
      if (!res.ok || !data.roomCode || !data.playerId || !data.playerToken) {
        setError(data.error ?? "Gagal membuat ruangan. Silakan coba lagi.");
        return;
      }

      saveNickname(clean);
      saveAvatar(avatar);
      saveRoomSession(data.roomCode, {
        playerId: data.playerId,
        playerToken: data.playerToken,
      });
      router.push(`/room/${data.roomCode}`);
    } catch {
      setError("Koneksi bermasalah. Coba ulangi sebentar lagi.");
    } finally {
      setBusy(false);
    }
  };

  const joinByCode = async (targetCode: string) => {
    const cleanNick = nickname.trim();
    const cleanCode = targetCode.trim().toUpperCase();
    if (cleanNick.length < 2) {
      setError("Masukkan nama panggilan minimal 2 karakter terlebih dahulu.");
      document.getElementById("nickname-input")?.focus();
      return;
    }
    if (cleanCode.length !== 6) {
      setError("Masukkan kode ruangan 6 karakter dari temanmu.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (auth.accessToken) headers.Authorization = `Bearer ${auth.accessToken}`;
      const res = await fetch(`/api/rooms/${cleanCode}/join`, {
        method: "POST",
        headers,
        body: JSON.stringify({ nickname: cleanNick, avatar }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        playerId?: string;
        playerToken?: string;
      };
      if (!res.ok || !data.playerId || !data.playerToken) {
        setError(data.error ?? "Tidak bisa bergabung ke ruangan ini.");
        void fetchPublicRooms();
        return;
      }

      saveNickname(cleanNick);
      saveAvatar(avatar);
      saveRoomSession(cleanCode, {
        playerId: data.playerId,
        playerToken: data.playerToken,
      });
      router.push(`/room/${cleanCode}`);
    } catch {
      setError("Koneksi bermasalah. Coba ulangi sebentar lagi.");
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    await joinByCode(roomCode);
  };

  const handleResetStats = () => {
    const fresh = resetGameStats("capsa-banting");
    setStats(fresh);
    setConfirmReset(false);
  };

  const activeStats = auth.profile && auth.cloudStats ? auth.cloudStats : stats;
  const canMigrateLocal = Boolean(auth.profile && !auth.profile.migratedLocalStats && stats.gamesPlayed > 0);

  return (
    <main className="min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 py-8 sm:py-10">
      <div className="w-full max-w-4xl space-y-6">
        {/* Hero */}
        <header className="text-center space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <p className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/30">
              {auth.profile ? "Akun Terhubung • Cloud Winrate" : "Main Bareng Teman • Tanpa Login"}
            </p>
            {auth.profile ? (
              <button
                type="button"
                data-testid="open-profile-btn"
                onClick={() => setProfileOpen(true)}
                className="inline-flex items-center gap-1.5 pl-1 pr-3 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition"
              >
                <PlayerAvatar avatar={auth.profile.avatarPreset} avatarUrl={auth.profile.avatarUrl} alt={auth.profile.displayName} size="xs" className="ring-emerald-300" />
                <span>{auth.profile.displayName}</span>
              </button>
            ) : auth.flags.anyEnabled ? (
              <button
                type="button"
                data-testid="open-auth-btn"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 transition"
              >
                Masuk (Opsional)
              </button>
            ) : null}
            <Link
              href="/about"
              data-testid="about-link"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-black/35 hover:bg-black/50 text-[var(--text-primary)] border border-white/20 hover:border-[var(--accent-gold)]/50 transition"
            >
              Tentang &amp; Saran
            </Link>
            <ModeToggle />
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Meja <span className="text-[var(--accent-gold)]">Big Two</span> Online
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl mx-auto">Buat ruangan privat, bagikan kode 6 karakter, dan langsung main Big Two bareng teman dari HP maupun laptop.</p>
        </header>

        {/* Nickname & Local Stats */}
        <section className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-3 panel-card rounded-2xl p-5 space-y-3">
            <label htmlFor="nickname-input" className="block text-sm font-semibold">
              Nama Panggilan Kamu
            </label>
            <input
              id="nickname-input"
              type="text"
              maxLength={18}
              value={nickname}
              onChange={(e) => handleNicknameChange(e.target.value)}
              placeholder="Contoh: JOK OWIE"
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-base placeholder:text-white/35"
            />
            <AvatarPicker value={avatar} onChange={handleAvatarChange} />
            <p className="text-xs text-[var(--text-muted)]">Nama &amp; avatar disimpan otomatis di perangkat ini.</p>
          </div>

          <div className="md:col-span-2 panel-card rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">
                {auth.profile ? "Statistik Akun Big Two" : "Statistik Big Two"}
              </p>
              {auth.profile ? (
                <button
                  type="button"
                  onClick={() => setProfileOpen(true)}
                  className="text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 transition"
                >
                  Edit Profil
                </button>
              ) : !confirmReset ? (
                <button type="button" onClick={() => setConfirmReset(true)} disabled={stats.gamesPlayed === 0} className="text-[11px] font-medium text-[var(--text-muted)] hover:text-red-300 disabled:opacity-40 transition">
                  Reset
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={handleResetStats} className="text-[11px] font-bold text-red-300 hover:text-red-200">
                    Yakin Reset
                  </button>
                  <button type="button" onClick={() => setConfirmReset(false)} className="text-[11px] text-[var(--text-muted)]">
                    Batal
                  </button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-black/25 p-2.5">
                <p className="text-lg font-extrabold">{activeStats.gamesPlayed}</p>
                <p className="text-[10px] text-[var(--text-muted)]">Main</p>
              </div>
              <div className="rounded-xl bg-black/25 p-2.5">
                <p className="text-lg font-extrabold text-emerald-400">{activeStats.gamesWon}</p>
                <p className="text-[10px] text-[var(--text-muted)]">Menang</p>
              </div>
              <div className="rounded-xl bg-black/25 p-2.5">
                <p className="text-lg font-extrabold text-[var(--accent-gold)]">{activeStats.winRate.toFixed(0)}%</p>
                <p className="text-[10px] text-[var(--text-muted)]">Winrate</p>
              </div>
            </div>
            {canMigrateLocal ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-950/60 border border-emerald-400/35 px-2.5 py-1.5">
                <span className="text-[11px] text-emerald-100">
                  Pindahkan {stats.gamesPlayed} main lokal ke akun?
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await auth.migrateLocalStats();
                    setMigrateNotice(res.ok ? res.message : res.error);
                  }}
                  className="px-2 py-0.5 rounded bg-emerald-500 text-[#072116] text-[10px] font-extrabold shrink-0"
                >
                  Pindahkan
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-[var(--text-muted)]">
                Rekor menang beruntun: <strong className="text-[var(--text-primary)]">{activeStats.bestStreak}</strong> •{" "}
                {auth.profile ? "Tersimpan di akun cloud." : "Tersimpan di browser ini."}
              </p>
            )}
            {migrateNotice && (
              <p className="text-[11px] text-emerald-300 font-semibold">{migrateNotice}</p>
            )}
          </div>
        </section>

        {error && (
          <div role="alert" className="rounded-xl bg-red-950/75 border border-red-400/40 px-4 py-3 text-sm text-red-100">
            {error}
          </div>
        )}

        {/* Create / Join Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="panel-card rounded-2xl p-5 sm:p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Buat Ruangan Baru</h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">Wajib 4 pemain • 13 kartu per orang • Aturan Bomb aktif.</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Pilih Permainan</p>
                <div className="grid grid-cols-1 gap-2">
                  <div className="rounded-xl border border-[var(--accent-gold)] bg-[var(--accent-gold-soft)] px-3.5 py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm text-[var(--accent-gold)]">Big Two</p>
                      <p className="text-[11px] text-[var(--text-muted)]">4 pemain • 13 kartu</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--accent-gold)] text-[#0c2118]">Aktif</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 opacity-60">
                      <p className="text-xs font-semibold">Capsa Susun</p>
                      <p className="text-[10px] text-[var(--text-muted)]">Segera Hadir</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 opacity-60">
                      <p className="text-xs font-semibold">Texas Hold&apos;em</p>
                      <p className="text-[10px] text-[var(--text-muted)]">Segera Hadir</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Batas Waktu Giliran</p>
                <div className="flex gap-2">
                  {TIMER_OPTIONS.map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => setTurnTimer(opt.value)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition ${
                        turnTimer === opt.value ? "bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]" : "bg-white/5 border-white/15 hover:bg-white/10"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">Akses Ruangan</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="vis-private"
                    onClick={() => setIsPublic(false)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition text-left ${!isPublic ? "bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]" : "bg-white/5 border-white/15 hover:bg-white/10"}`}
                  >
                    <p className="font-bold">Privat</p>
                    <p className={`text-[10px] ${!isPublic ? "text-[#0c2118]/80" : "text-[var(--text-muted)]"}`}>Hanya lewat kode/link</p>
                  </button>
                  <button
                    type="button"
                    data-testid="vis-public"
                    onClick={() => setIsPublic(true)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition text-left ${isPublic ? "bg-emerald-500 text-[#072116] border-emerald-400" : "bg-white/5 border-white/15 hover:bg-white/10"}`}
                  >
                    <p className="font-bold">Publik</p>
                    <p className={`text-[10px] ${isPublic ? "text-[#072116]/80" : "text-[var(--text-muted)]"}`}>Tampil di daftar ruangan</p>
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCreateRoom()}
              className="w-full py-3.5 rounded-xl font-extrabold text-sm sm:text-base bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-50 transition shadow-lg"
            >
              {busy ? "Menyiapkan Ruangan..." : "Buat Ruangan"}
            </button>
          </div>

          <form onSubmit={(e) => void handleJoinRoom(e)} className="panel-card rounded-2xl p-5 sm:p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Gabung Ruangan</h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">Masukkan kode 6 karakter yang dibagikan temanmu.</p>
              </div>
              <div className="space-y-2">
                <label htmlFor="room-code-input" className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Kode Ruangan
                </label>
                <input
                  id="room-code-input"
                  type="text"
                  maxLength={6}
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(
                      e.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9]/g, "")
                        .slice(0, 6),
                    );
                    setError(null);
                  }}
                  placeholder="K7M9P2"
                  className="w-full px-4 py-3.5 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-center text-2xl font-extrabold tracking-[0.25em] placeholder:text-white/25"
                />
              </div>
              <div className="rounded-xl bg-black/20 border border-white/10 p-3 text-xs text-[var(--text-muted)] space-y-1">
                <p className="font-semibold text-[var(--text-primary)]">Aturan Singkat Big Two:</p>
                <p>• Urutan nilai: 3 terlemah sampai 2 terkuat. Kembang: ♦ &lt; ♣ &lt; ♥ &lt; ♠.</p>
                <p>• Ronde pertama dibuka pemegang 3♦. Aturan Bomb Global: Four of a Kind potong Single 2, dan Straight Flush potong Single 2 maupun Pair 2.</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy || roomCode.length !== 6}
              className="w-full py-3.5 rounded-xl font-extrabold text-sm sm:text-base bg-emerald-500 text-[#072116] hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed transition shadow-lg"
            >
              Gabung Sekarang
            </button>
          </form>
        </section>

        {/* Active Public Rooms List */}
        <section data-testid="public-rooms-section" className="panel-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                <span>Ruangan Publik Aktif</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">{publicRooms.length}</span>
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Langsung gabung meja terbuka untuk main bareng pemain lain tanpa perlu kode.</p>
            </div>
            <button type="button" onClick={() => void fetchPublicRooms()} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition shrink-0">
              Segarkan
            </button>
          </div>

          {loadingRooms ? (
            <p className="text-xs text-[var(--text-muted)] py-4 text-center">Memuat ruangan publik aktif...</p>
          ) : publicRooms.length === 0 ? (
            <div className="rounded-xl bg-black/20 border border-dashed border-white/15 px-4 py-6 text-center space-y-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Belum ada ruangan publik terbuka saat ini</p>
              <p className="text-xs text-[var(--text-muted)]">
                Pilih akses <strong className="text-emerald-300">Publik</strong> saat membuat ruangan agar pemain lain bisa ikut bergabung.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {publicRooms.map((rm) => (
                <div key={rm.roomCode} data-testid={`public-room-${rm.roomCode}`} className="rounded-xl bg-black/30 border border-white/15 px-3.5 py-3 flex items-center justify-between gap-3 hover:border-[var(--accent-gold)]/50 transition">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlayerAvatar avatar={rm.hostAvatar} avatarUrl={rm.hostAvatarUrl} alt={rm.hostNickname} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">Meja {rm.hostNickname}</p>
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <span className="font-mono font-bold text-[var(--accent-gold)]">{rm.roomCode}</span>
                        <span>•</span>
                        <span>{rm.turnTimerSeconds === null ? "Bebas" : `${rm.turnTimerSeconds}d`}</span>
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
          <span>Dibuat oleh Bagas Ramadhan (bagasrr)</span>
          <span>•</span>
          <Link href="/about" className="text-[var(--accent-gold)] hover:underline font-semibold">
            Tentang, Kontak &amp; Kotak Saran
          </Link>
        </footer>
      </div>

      {authOpen && (
        <AuthModal
          flags={auth.flags}
          onClose={() => setAuthOpen(false)}
          onSendEmailOtp={auth.sendEmailOtp}
          onVerifyEmailOtp={auth.verifyEmailOtp}
          onGoogleSignIn={auth.signInWithGoogle}
        />
      )}

      {profileOpen && auth.profile && (
        <ProfileModal
          profile={auth.profile}
          cloudStats={auth.cloudStats}
          onClose={() => setProfileOpen(false)}
          onUpdateProfile={auth.updateProfile}
          onUploadAvatar={auth.uploadAvatar}
          onMigrateLocalStats={auth.migrateLocalStats}
          onSignOut={auth.signOut}
        />
      )}
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<main className="min-h-[100dvh]" />}>
      <HomeContent />
    </Suspense>
  );
}
