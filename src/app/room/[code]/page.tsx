'use client';

import { Eye } from 'lucide-react';
import { Suspense, use, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthModal } from '@/components/AuthModal';
import { DominoTable } from '@/components/DominoTable';
import { GameTable } from '@/components/GameTable';
import { LiveChatPanel } from '@/components/LiveChatPanel';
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
import type { CmsSticker, SiteSettings } from '@/lib/cms/types';
import type { ShopItem } from '@/lib/shop/catalog';
import { type AvatarId, DEFAULT_AVATAR_ID } from '@/lib/social/catalog';
import { getSavedAvatar, getSavedNickname, saveAvatar, saveNickname } from '@/lib/storage/localStats';
import { applyActiveTheme } from '@/lib/theme/applyTheme';

function RoomPageContent({ code }: { code: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantSpectate = searchParams.get('spectate') === '1';

  const auth = useAuth();
  const room = useRoom(code, { spectate: wantSpectate });
  const voice = useVoiceChat(
    code,
    room.state && !room.state.isSpectator ? room.state.myPlayerId : null,
    room.state && !room.state.isSpectator ? room.state.mySeatIndex : null,
  );
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>(DEFAULT_AVATAR_ID);
  const [authGateOpen, setAuthGateOpen] = useState(false);
  const [stickers, setStickers] = useState<CmsSticker[]>([]);
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [liveChatEnabled, setLiveChatEnabled] = useState(true);
  const [recommendationEnabled, setRecommendationEnabled] = useState(false);
  const resumedRef = useRef(false);

  useEffect(() => {
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stickers?: CmsSticker[]; shopItems?: ShopItem[]; settings?: SiteSettings } | null) => {
        if (Array.isArray(data?.stickers)) setStickers(data.stickers);
        if (Array.isArray(data?.shopItems)) setShopItems(data.shopItems);
        if (typeof data?.settings?.liveChatEnabled === 'boolean') {
          setLiveChatEnabled(data.settings.liveChatEnabled);
        }
        if (typeof data?.settings?.cardRecommendationEnabled === 'boolean') {
          setRecommendationEnabled(data.settings.cardRecommendationEnabled);
        }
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

  // Auto-open login modal when trying to spectate while logged out
  useEffect(() => {
    if (room.authRequiredForSpectate && !auth.profile) {
      savePendingRoomAction({ type: 'spectate', code: code.toUpperCase() });
      setAuthGateOpen(true);
    }
  }, [auth.profile, code, room.authRequiredForSpectate]);

  // Re-fetch spectator view automatically after login completes
  useEffect(() => {
    if (wantSpectate && auth.profile && room.authRequiredForSpectate) {
      void room.refresh();
    }
  }, [auth.profile, room, wantSpectate]);

  // Personal-Only Theme: every player sees their OWN equipped theme & uploaded assets (never forced by Host)
  const userTheme = auth.profile?.equippedTheme ?? 'classic-green';
  useEffect(() => {
    applyActiveTheme(userTheme, shopItems);
  }, [shopItems, userTheme]);

  // Auto-resume invite join/spectate immediately after Google OAuth redirect back to /room/[code]
  useEffect(() => {
    if (resumedRef.current || room.loading || room.state || !auth.profile || !auth.accessToken) {
      return;
    }
    const pending = peekPendingRoomAction();
    if (!pending || pending.type === 'create' || pending.code !== code.toUpperCase()) return;
    if (pending.type === 'spectate') {
      resumedRef.current = true;
      clearPendingRoomAction();
      router.replace(`/room/${code.toUpperCase()}?spectate=1`);
      return;
    }
    if (pending.type !== 'join') return;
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
  }, [auth, code, room, router]);

  // Refresh cloud account stats, FeltCoins & match history whenever a round finishes (players only)
  const roomStatus = room.state?.status;
  const isSpectator = Boolean(room.state?.isSpectator);
  const roundNumber = room.state?.roundNumber ?? 0;
  useEffect(() => {
    if (roomStatus === 'finished' && !isSpectator && auth.profile) {
      const t = setTimeout(() => void auth.refreshProfile(), 650);
      return () => clearTimeout(t);
    }
  }, [auth, isSpectator, roomStatus, roundNumber]);

  const handleLeave = async () => {
    if (!isSpectator) {
      voice.leaveVoice();
      await room.leaveRoom();
    }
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

  const handleSpectateClick = () => {
    const upper = code.toUpperCase();
    if (auth.flags.requireLoginForPlay && !auth.profile) {
      savePendingRoomAction({ type: 'spectate', code: upper });
      setAuthGateOpen(true);
      return;
    }
    router.push(`/room/${upper}?spectate=1`);
  };

  if (room.loading) {
    return (
      <main className="min-h-dvh flex items-center justify-center p-6">
        <p className="text-sm text-(--text-muted)">Memuat meja permainan...</p>
      </main>
    );
  }

  if (!room.state) {
    const gameLabel = room.preview?.gameType === 'domino-gaple' ? 'Domino Gaple' : 'Big Two';
    return (
      <main className="min-h-dvh flex items-center justify-center p-4">
        <div className="panel-card rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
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
            <p className="text-xs uppercase tracking-[0.2em] text-(--accent-gold) font-semibold">
              Undangan Meja FeltCrew • {gameLabel}
            </p>
            <h1 className="text-3xl font-extrabold tracking-widest">
              {code.toUpperCase()}
            </h1>
            {room.preview && (
              <p className="text-sm text-(--text-muted)">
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
                className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/20 focus:border-(--accent-gold) focus:outline-none text-base"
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
                className="w-full py-3 rounded-xl font-extrabold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) disabled:opacity-45 transition"
              >
                {room.busy
                  ? 'Bergabung...'
                  : auth.flags.requireLoginForPlay && !auth.profile
                    ? 'Masuk Google & Gabung'
                    : 'Gabung ke Ruangan'}
              </button>

              {room.preview.canSpectate && (
                <button
                  type="button"
                  data-testid="invite-spectate-btn"
                  onClick={handleSpectateClick}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 transition"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>Tonton Meja</span>
                </button>
              )}
            </form>
          )}

          {room.authRequiredForSpectate && auth.flags.anyEnabled && (
            <button
              type="button"
              onClick={() => setAuthGateOpen(true)}
              className="w-full py-2.5 rounded-xl text-sm font-bold bg-(--accent-gold) text-[#0c2118] hover:bg-(--accent-gold-hover) transition"
            >
              Masuk Google untuk Menonton
            </button>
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
            onGoogleSignIn={() =>
              auth.signInWithGoogle(
                `/room/${code.toUpperCase()}${wantSpectate ? '?spectate=1' : ''}`,
              )
            }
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
              : 'bg-emerald-950/95 border-(--accent-gold)/50 text-(--accent-gold)'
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
            profile={auth.profile}
            recommendationEnabled={recommendationEnabled}
            voice={voice}
            onPlayTile={room.playDominoTile}
            onPass={room.passTurn}
            onSendEmote={room.sendEmote}
            onToggleFavoriteEmote={(id) => void auth.toggleFavoriteEmote(id)}
            onUpdateTimer={room.updateTimer}
            onUpdateVisibility={room.updateVisibility}
            onKick={room.kickPlayer}
            onFillBots={room.fillBots}
            onStart={room.startGame}
            onLeave={handleLeave}
            onCopyNotice={room.showNotice}
          />
          {room.state.status === 'finished' && !isSpectator && (
            <RoundResultModal
              state={room.state}
              cloudStats={auth.profile ? auth.cloudStats : null}
              activeThemeId={userTheme}
              shopItems={shopItems}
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
          profile={auth.profile}
          recommendationEnabled={recommendationEnabled}
          voice={voice}
          cloudStats={auth.profile ? auth.cloudStats : null}
          activeThemeId={userTheme}
          shopItems={shopItems}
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
          onToggleFavoriteEmote={(id) => void auth.toggleFavoriteEmote(id)}
          onLeave={handleLeave}
          onNotify={room.showNotice}
          onModeChanged={() => void room.refresh()}
        />
      )}

      {room.state.isPublic && liveChatEnabled && (
        <LiveChatPanel
          messages={room.chatMessages}
          stickers={stickers}
          profile={auth.profile}
          isSpectator={isSpectator}
          onSendText={(text) => room.sendChatText(text, nickname || 'Penonton')}
          onSendSticker={(stickerId) => room.sendChatSticker(stickerId, nickname || 'Penonton')}
          onToggleFavoriteEmote={(id) => void auth.toggleFavoriteEmote(id)}
        />
      )}
    </>
  );
}

export default function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh flex items-center justify-center p-6">
          <p className="text-sm text-(--text-muted)">Memuat meja permainan...</p>
        </main>
      }
    >
      <RoomPageContent code={code} />
    </Suspense>
  );
}
