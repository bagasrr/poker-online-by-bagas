'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GameTable } from '@/components/GameTable';
import { AvatarPicker } from '@/components/PlayerAvatar';
import { useAuth } from '@/hooks/useAuth';
import { useRoom } from '@/hooks/useRoom';
import { useVoiceChat } from '@/hooks/useVoiceChat';
import { type AvatarId, DEFAULT_AVATAR_ID } from '@/lib/social/catalog';
import { getSavedAvatar, getSavedNickname, saveAvatar } from '@/lib/storage/localStats';

export default function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const auth = useAuth();
  const room = useRoom(code);
  const voice = useVoiceChat(
    code,
    room.state?.myPlayerId ?? null,
    room.state?.mySeatIndex ?? null,
  );
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>(DEFAULT_AVATAR_ID);

  useEffect(() => {
    setNickname(getSavedNickname());
    setAvatar(getSavedAvatar());
  }, []);

  useEffect(() => {
    if (auth.profile) {
      setNickname(auth.profile.displayName);
      setAvatar(auth.profile.avatarPreset);
    }
  }, [auth.profile]);

  // Refresh cloud account stats whenever a round finishes
  const roomStatus = room.state?.status;
  const roundNumber = room.state?.roundNumber ?? 0;
  useEffect(() => {
    if (roomStatus === 'finished' && auth.profile) {
      const t = setTimeout(() => void auth.refreshProfile(), 650);
      return () => clearTimeout(t);
    }
  }, [auth, roomStatus, roundNumber]);

  const handleLeave = async () => {
    voice.leaveVoice();
    await room.leaveRoom();
    router.push('/');
  };

  if (room.loading) {
    return (
      <main className="min-h-[100dvh] flex items-center justify-center p-4">
        <div className="panel-card rounded-2xl px-6 py-5 text-center space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/feltcrew-logo.webp"
            alt="FeltCrew"
            width={480}
            height={320}
            decoding="async"
            className="h-14 w-auto mx-auto object-contain select-none"
          />
          <p className="text-sm font-semibold text-[var(--accent-gold)]">Memuat ruangan...</p>
          <p className="text-xs text-[var(--text-muted)]">Menyiapkan meja FeltCrew untukmu.</p>
        </div>
      </main>
    );
  }

  // Not joined yet (e.g., opened invite link directly)
  if (!room.state) {
    return (
      <main className="min-h-[100dvh] flex items-center justify-center p-4">
        <div className="w-full max-w-md panel-card rounded-2xl p-6 space-y-5 shadow-2xl">
          <div className="text-center space-y-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/feltcrew-logo.webp"
              alt="FeltCrew"
              width={480}
              height={320}
              decoding="async"
              className="h-16 w-auto mx-auto object-contain select-none"
            />
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-gold)] font-semibold">
              Undangan Meja FeltCrew • Big Two
            </p>
            <h1 className="text-3xl font-extrabold tracking-widest">
              {code.toUpperCase()}
            </h1>
            {room.preview && (
              <p className="text-sm text-[var(--text-muted)]">
                Saat ini terisi {room.preview.playerCount}/{room.preview.maxPlayers} pemain.
              </p>
            )}
          </div>

          {room.error && (
            <div role="alert" className="rounded-xl bg-red-950/75 border border-red-400/40 px-4 py-2.5 text-sm text-red-100">
              {room.error}
            </div>
          )}

          {room.preview && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveAvatar(avatar);
                void room.joinRoom(nickname, avatar);
              }}
              className="space-y-3"
            >
              <label htmlFor="invite-nickname" className="block text-sm font-semibold">
                Nama Panggilan Kamu
              </label>
              <input
                id="invite-nickname"
                type="text"
                maxLength={18}
                value={nickname}
                onChange={(e) => setNickname(e.target.value.slice(0, 18))}
                placeholder="Contoh: Raka"
                className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/20 focus:border-[var(--accent-gold)] focus:outline-none text-base"
              />
              <AvatarPicker
                value={avatar}
                onChange={(next) => {
                  setAvatar(next);
                  saveAvatar(next);
                }}
              />
              <button
                type="submit"
                disabled={room.busy || nickname.trim().length < 2}
                className="w-full py-3 rounded-xl font-extrabold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-45 transition"
              >
                {room.busy ? 'Bergabung...' : 'Gabung ke Ruangan'}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => router.push('/')}
            className="w-full py-2.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition"
          >
            Kembali ke Beranda
          </button>
        </div>
      </main>
    );
  }

  return (
    <>
      {(room.error || room.notice) && (
        <div
          role="status"
          className={`fixed top-12 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-xl border max-w-[92vw] text-center ${
            room.error
              ? 'bg-red-950/95 border-red-400/50 text-red-100'
              : 'bg-emerald-950/95 border-[var(--accent-gold)]/50 text-[var(--accent-gold)]'
          }`}
          onClick={() => room.clearError()}
        >
          {room.error ?? room.notice}
        </div>
      )}

      <GameTable
        state={room.state}
        remainingSeconds={room.remainingSeconds}
        introPhase={room.introPhase}
        countdownSeconds={room.countdownSeconds}
        activeEmotes={room.activeEmotes}
        voice={voice}
        cloudStats={auth.profile ? auth.cloudStats : null}
        busy={room.busy}
        onUpdateTimer={room.updateTimer}
        onUpdateVisibility={room.updateVisibility}
        onKick={room.kickPlayer}
        onFillBots={room.fillBots}
        onStart={room.startGame}
        onRematchReady={room.markRematchReady}
        onPlay={room.playCards}
        onPass={room.passTurn}
        onSendEmote={room.sendEmote}
        onLeave={handleLeave}
        onNotify={room.showNotice}
        onModeChanged={() => void room.refresh()}
      />
    </>
  );
}
