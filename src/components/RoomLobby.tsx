'use client';

import type { SanitizedRoomState, TurnTimerOption } from '@/lib/games/capsa-banting/types';
import { MAX_PLAYERS } from '@/lib/games/capsa-banting/types';

interface RoomLobbyProps {
  state: SanitizedRoomState;
  busy: boolean;
  onUpdateTimer: (seconds: TurnTimerOption) => Promise<void>;
  onKick: (playerId: string) => Promise<void>;
  onStart: () => Promise<void>;
  onLeave: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const TIMER_OPTIONS: { value: TurnTimerOption; label: string }[] = [
  { value: 20, label: '20 detik' },
  { value: 30, label: '30 detik' },
  { value: null, label: 'Tanpa Batas' },
];

export function RoomLobby({
  state,
  busy,
  onUpdateTimer,
  onKick,
  onStart,
  onLeave,
  onNotify,
}: RoomLobbyProps) {
  const me = state.players.find((p) => p.id === state.myPlayerId);
  const isHost = Boolean(me?.isHost);
  const count = state.players.length;
  const canStart = isHost && count === MAX_PLAYERS && !busy;

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`${label} berhasil disalin.`);
    } catch {
      onNotify('Tidak bisa menyalin otomatis. Salin manual dari layar.');
    }
  };

  const inviteUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/?room=${state.roomCode}` : '';

  const slots = [0, 1, 2, 3].map((idx) => state.players.find((p) => p.seatIndex === idx) ?? null);

  return (
    <main className="min-h-[100dvh] w-full flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl panel-card rounded-2xl p-5 sm:p-7 shadow-2xl space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent-gold)] font-semibold">
              Lobby Capsa Banting
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-widest mt-1" data-testid="room-code">
              {state.roomCode}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Bagikan kode atau link ini ke 3 temanmu ({count}/{MAX_PLAYERS} pemain siap).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void copyText(state.roomCode, 'Kode ruangan')}
              className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/40 hover:bg-[var(--accent-gold)]/25 transition"
            >
              Salin Kode
            </button>
            <button
              type="button"
              onClick={() => void copyText(inviteUrl, 'Link undangan')}
              className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] transition"
            >
              Salin Link
            </button>
          </div>
        </header>

        <section aria-label="Daftar kursi pemain">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {slots.map((player, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-3.5 border flex items-center justify-between gap-3 ${
                  player
                    ? 'bg-emerald-950/60 border-[var(--accent-gold)]/35'
                    : 'bg-black/20 border-dashed border-white/20'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                      player
                        ? 'bg-[var(--accent-gold)] text-[#0c2118]'
                        : 'bg-white/10 text-white/40'
                    }`}
                  >
                    {player ? player.nickname.slice(0, 2).toUpperCase() : idx + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm sm:text-base truncate">
                      {player ? player.nickname : 'Menunggu pemain...'}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {player
                        ? [
                            `Kursi ${idx + 1}`,
                            player.isHost ? 'Pembuat Ruangan' : null,
                            player.id === state.myPlayerId ? 'Kamu' : null,
                          ]
                            .filter(Boolean)
                            .join(' • ')
                        : `Kursi ${idx + 1} kosong`}
                    </p>
                  </div>
                </div>

                {player && isHost && player.id !== state.myPlayerId && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onKick(player.id)}
                    className="px-2.5 py-1 rounded-md text-xs font-medium text-red-200 bg-red-900/40 border border-red-400/30 hover:bg-red-800/60 transition shrink-0"
                  >
                    Keluarkan
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-black/20 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Batas Waktu Giliran</p>
            <p className="text-xs text-[var(--text-muted)]">
              {isHost
                ? 'Jika waktu habis, giliran otomatis Pass atau jalan kartu terkecil.'
                : 'Diatur oleh pembuat ruangan.'}
            </p>
          </div>
          <div className="flex gap-2">
            {TIMER_OPTIONS.map((opt) => {
              const active = state.turnTimerSeconds === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  disabled={!isHost || busy}
                  onClick={() => void onUpdateTimer(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition ${
                    active
                      ? 'bg-[var(--accent-gold)] text-[#0c2118] border-[var(--accent-gold)]'
                      : 'bg-white/5 text-[var(--text-primary)] border-white/15 hover:bg-white/10 disabled:opacity-60'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <footer className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => void onLeave()}
            className="sm:w-auto w-full px-5 py-3 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition"
          >
            Keluar Ruangan
          </button>
          {isHost ? (
            <button
              type="button"
              disabled={!canStart}
              onClick={() => void onStart()}
              className="flex-1 px-5 py-3 rounded-xl text-sm sm:text-base font-bold bg-[var(--accent-gold)] text-[#0c2118] hover:bg-[var(--accent-gold-hover)] disabled:opacity-45 disabled:cursor-not-allowed transition shadow-lg"
            >
              {count < MAX_PLAYERS
                ? `Menunggu Pemain (${count}/${MAX_PLAYERS})`
                : 'Mulai Permainan'}
            </button>
          ) : (
            <div className="flex-1 px-5 py-3 rounded-xl text-sm font-semibold bg-emerald-950/50 border border-white/10 text-center text-[var(--text-muted)]">
              {count < MAX_PLAYERS
                ? `Menunggu ${MAX_PLAYERS - count} teman lagi untuk bergabung...`
                : 'Menunggu pembuat ruangan memulai permainan...'}
            </div>
          )}
        </footer>
      </div>
    </main>
  );
}
