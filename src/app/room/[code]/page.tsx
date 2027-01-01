'use client';

import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthModal } from '@/components/AuthModal';
import { DominoTable } from '@/components/DominoTable';
import { GameTable } from '@/components/GameTable';
import { AvatarPicker } from '@/components/PlayerAvatar';
import { RoundResultModal } from '@/components/RoundResultModal';
import { useAuth } from '@/hooks/useAuth';
import { useRoom } from '@/hooks/useRoom';
import { useVoiceChat } from '@/hooks/useVoiceChat';
import {
  clearPendingRoomAction,
  peekPendingRoomAction,
  savePendingRoomAction,
} from '@/lib/auth/pendingAction';
import type { CmsSticker } from '@/lib/cms/types';
import { type AvatarId, DEFAULT_AVATAR_ID } from '@/lib/social/catalog';
import { getSavedAvatar, getSavedNickname, saveAvatar, saveNickname } from '@/lib/storage/localStats';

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
  const [authGateOpen, setAuthGateOpen] = useState(false);
  const [stickers, setStickers] = useState<CmsSticker[]>([]);
  const resumedRef = useRef(false);

  useEffect(() => {
    fetch('/api/config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stickers?: CmsSticker[] } | null) => {
        if (Array.isArray(data?.stickers)) setStickers(data.stickers);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setNickname(getSavedNickname());
    setAvatar(getSavedAvatar());
  }, []);

  useEffect(() => {
    if (auth.profile) {
      setNickname((prev) => (prev.trim().length >= 2 ? prev : auth.profile!.displayName));
      setAvatar(auth.profile.avatarPreset);
    }
  }, [auth.profile]);

  // Host-Halo Effect: apply room's active theme (including VIP Host theme) to the whole table
  const roomTheme = room.state?.roomTheme;
  const userTheme = auth.profile?.equippedTheme ?? 'classic-green';
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (roomTheme) {
      document.documentElement.dataset.theme = roomTheme;
    }
    return () => {
      document.documentElement.dataset.theme = userTheme;
    };
  }, [roomTheme, userTheme]);

  // Auto-resume invite join immediately after Google OAuth redirect back to /room/[code]
  useEffect(() => {
    if (resumedRef.current || room.loading || room.state || !auth.profile || !auth.accessToken) {
      return;
    }
    const pending = peekPendingRoomAction();
    if (!pending || pending.type !== 'join' || pending.code !== code.toUpperCase()) return;
    resumedRef.current = true;
    clearPendingRoomAction();
    void (async () => {
      if (pending.nickname && pending.nickname !== auth.profile?.displayName) {
        await auth.updateProfile({ displayName: pending.nickname, avatarPreset: pending.avatar });
      }
      saveNickname(pending.nickname);
      saveAvatar(pending.avatar);
      await room.joinRoom(pending.nickname, pending.avatar);
    })();
  }, [auth, code, room]);

  // Refresh cloud account stats, FeltCoins & match history whenever a round finishes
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

  const handleInviteJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNick = nickname.trim();
    if (cleanNick.length < 2) return;
    saveNickname(cleanNick);
    saveAvatar(avatar);

    if (auth.flags.requireLoginForPlay && !auth.profile) {
      savePendingRoomAction({
        type: 'join',
        code: code.toUpperCase(),
        nickname: cleanNick,
        avatar,
      });
      setAuthGateOpen(true);
      return;
    }
    await room.joinRoom(cleanNick, avatar);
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
    const gameLabel =
      room.preview?.gameType === 'domino-gaple' ? 'Domino Gaple' : 'Big Two';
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
              Undangan Meja FeltCrew • {gameLabel}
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
            <form onSubmit={(e) => void handleInviteJoinSubmit(e)} className="space-y-3">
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
                {room.busy
                  ? 'Bergabung...'
                  : auth.flags.requireLoginForPlay && !auth.profile
                    ? 'Masuk Google & Gabung'
                    : 'Gabung ke Ruangan'}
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

        {authGateOpen && (
          <AuthModal
            flags={auth.flags}
            reason="join"
            onClose={() => setAuthGateOpen(false)}
            onSendEmailOtp={auth.sendEmailOtp}
            onVerifyEmailOtp={auth.verifyEmailOtp}
            onGoogleSignIn={() => auth.signInWithGoogle(`/room/${code.toUpperCase()}`)}
            onGoogleIdToken={auth.signInWithGoogleIdToken}
          />
        )}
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

      {room.state.gameType === 'domino-gaple' ? (
        <>
          <DominoTable
            state={room.state}
            remainingSeconds={room.remainingSeconds}
            introPhase={room.introPhase}
            countdownSeconds={room.countdownSeconds}
            busy={room.busy}
            activeEmotes={room.activeEmotes}
            stickers={stickers}
            voice={voice}
            onPlayTile={room.playDominoTile}
            onPass={room.passTurn}
            onSendEmote={room.sendEmote}
            onUpdateTimer={room.updateTimer}
            onUpdateVisibility={room.updateVisibility}
            onKick={room.kickPlayer}
            onFillBots={room.fillBots}
            onStart={room.startGame}
            onLeave={handleLeave}
            onCopyNotice={room.showNotice}
          />
          {room.state.status === 'finished' && (
            <RoundResultModal
              state={room.state}
              cloudStats={auth.profile ? auth.cloudStats : null}
              busy={room.busy}
              onRematch={room.startGame}
              onReady={room.markRematchReady}
              onLeave={handleLeave}
            />
          )}
        </>
      ) : (
        <GameTable
          state={room.state}
          remainingSeconds={room.remainingSeconds}
          introPhase={room.introPhase}
          countdownSeconds={room.countdownSeconds}
          activeEmotes={room.activeEmotes}
          stickers={stickers}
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
      )}
    </>
  );
}
