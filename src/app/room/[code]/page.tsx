'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GameTable } from '@/components/GameTable';
import { RoomLobby } from '@/components/RoomLobby';
import { useRoom } from '@/hooks/useRoom';
import { getSavedNickname } from '@/lib/storage/localStats';

export default function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const room = useRoom(code);
  const [nickname, setNickname] = useState('');

  useEffect(() => {
    setNickname(getSavedNickname());
  }, []);

  const handleLeave = async () => {
    await room.leaveRoom();
    router.push('/');
  };

  if (room.loading) {
    return (
      <main className="min-h-[100dvh] flex items-center justify-center p-4">
        <div className="panel-card rounded-2xl px-6 py-5 text-center space-y-2">
          <p className="text-sm font-semibold text-[var(--accent-gold)]">Memuat ruangan...</p>
          <p className="text-xs text-[var(--text-muted)]">Menyiapkan meja Capsa Banting untukmu.</p>
        </div>
      </main>
    );
  }

  // Not joined yet (e.g., opened invite link directly)
  if (!room.state) {
    return (
      <main className="min-h-[100dvh] flex items-center justify-center p-4">
        <div className="w-full max-w-md panel-card rounded-2xl p-6 space-y-5 shadow-2xl">
          <div className="text-center space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-gold)] font-semibold">
              Undangan Meja Capsa Banting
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
                void room.joinRoom(nickname);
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
          className={`fixed top-3 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-xl border max-w-[92vw] text-center ${
            room.error
              ? 'bg-red-950/95 border-red-400/50 text-red-100'
              : 'bg-emerald-950/95 border-[var(--accent-gold)]/50 text-[var(--accent-gold)]'
          }`}
          onClick={() => room.clearError()}
        >
          {room.error ?? room.notice}
        </div>
      )}

      {room.state.status === 'lobby' ? (
        <RoomLobby
          state={room.state}
          busy={room.busy}
          onUpdateTimer={room.updateTimer}
          onKick={room.kickPlayer}
          onStart={room.startGame}
          onLeave={handleLeave}
          onNotify={room.showNotice}
        />
      ) : (
        <GameTable
          state={room.state}
          remainingSeconds={room.remainingSeconds}
          busy={room.busy}
          onPlay={room.playCards}
          onPass={room.passTurn}
          onRematch={room.startGame}
          onLeave={handleLeave}
        />
      )}
    </>
  );
}
