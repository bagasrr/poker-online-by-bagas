'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Card, SanitizedRoomState, TurnTimerOption } from '@/lib/games/capsa-banting/types';
import {
  clearRoomSession,
  loadRoomSession,
  recordRoundResult,
  saveNickname,
  saveRoomSession,
} from '@/lib/storage/localStats';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export interface RoomPreview {
  roomCode: string;
  gameType: 'capsa-banting';
  playerCount: number;
  maxPlayers: number;
  status: 'lobby' | 'playing' | 'finished';
}

interface UseRoomReturn {
  loading: boolean;
  busy: boolean;
  error: string | null;
  notice: string | null;
  state: SanitizedRoomState | null;
  preview: RoomPreview | null;
  remainingSeconds: number | null;
  clearError: () => void;
  showNotice: (msg: string) => void;
  joinRoom: (nickname: string) => Promise<boolean>;
  updateTimer: (seconds: TurnTimerOption) => Promise<void>;
  kickPlayer: (targetPlayerId: string) => Promise<void>;
  startGame: () => Promise<void>;
  playCards: (cards: Card[]) => Promise<boolean>;
  passTurn: () => Promise<boolean>;
  leaveRoom: () => Promise<void>;
}

export function useRoom(rawCode: string): UseRoomReturn {
  const roomCode = rawCode.trim().toUpperCase();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [state, setState] = useState<SanitizedRoomState | null>(null);
  const [preview, setPreview] = useState<RoomPreview | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  const tokenRef = useRef<string | null>(null);
  const versionRef = useRef<number>(0);
  const timeoutTriggeredForRef = useRef<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 2600);
  }, []);

  const applyNewState = useCallback((next: SanitizedRoomState) => {
    versionRef.current = Math.max(versionRef.current, next.version);
    setState(next);
    setPreview(null);

    if (next.status === 'finished' && next.roundNumber > 0) {
      const roundKey = `${next.roomCode}:${next.roundNumber}`;
      recordRoundResult(next.gameType, roundKey, next.winnerId === next.myPlayerId);
    }
  }, []);

  const fetchSnapshot = useCallback(async () => {
    const saved = loadRoomSession(roomCode);
    const requestToken = saved?.playerToken ?? null;
    const requestVersion = versionRef.current;
    tokenRef.current = requestToken;

    const headers: Record<string, string> = {};
    if (requestToken) headers['x-player-token'] = requestToken;

    let res: Response;
    try {
      res = await fetch(`/api/rooms/${roomCode}`, {
        headers,
        cache: 'no-store',
      });
    } catch {
      // Transient network hiccup (e.g. mobile switch); will resync on next event or reconnect.
      return;
    }
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;

    // Ignore stale responses if a newer mutation (e.g. joinRoom or play) finished while this GET was in flight.
    if (requestToken !== tokenRef.current || versionRef.current > requestVersion) {
      return;
    }

    if (!res.ok) {
      setState(null);
      setPreview(null);
      setError(typeof data.error === 'string' ? data.error : 'Ruangan tidak ditemukan.');
      return;
    }

    if (data.joined === true && data.state) {
      applyNewState(data.state as SanitizedRoomState);
      setError(null);
    } else {
      if (requestToken && requestToken === tokenRef.current) {
        // Stored token was genuinely sent and is no longer in room (e.g. kicked)
        clearRoomSession(roomCode);
        tokenRef.current = null;
      }
      setState(null);
      setPreview({
        roomCode: String(data.roomCode ?? roomCode),
        gameType: 'capsa-banting',
        playerCount: Number(data.playerCount ?? 0),
        maxPlayers: Number(data.maxPlayers ?? 4),
        status: (data.status as RoomPreview['status']) ?? 'lobby',
      });
    }
  }, [applyNewState, roomCode]);

  // Initial load + realtime subscription (Supabase Broadcast in prod, SSE fallback in local dev)
  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoading(true);
      await fetchSnapshot();
      if (active) setLoading(false);
    };
    void init();

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const channel = supabase
        .channel(`room:${roomCode}`)
        .on('broadcast', { event: 'room_updated' }, (payload) => {
          const incomingVersion = Number((payload?.payload as { version?: number } | undefined)?.version ?? 0);
          if (incomingVersion === 0 || incomingVersion > versionRef.current) {
            void fetchSnapshot();
          }
        })
        .subscribe();

      return () => {
        active = false;
        void supabase.removeChannel(channel);
      };
    }

    const source = new EventSource(`/api/rooms/${roomCode}/events`);
    source.addEventListener('open', () => {
      void fetchSnapshot();
    });
    source.addEventListener('room_updated', (event) => {
      try {
        const parsed = JSON.parse((event as MessageEvent).data) as { version?: number };
        if (!parsed.version || parsed.version > versionRef.current) {
          void fetchSnapshot();
        }
      } catch {
        void fetchSnapshot();
      }
    });

    return () => {
      active = false;
      source.close();
    };
  }, [fetchSnapshot, roomCode]);

  // Countdown timer + automatic server-side timeout trigger
  useEffect(() => {
    if (!state || state.status !== 'playing' || state.turnExpiresAt === null) {
      setRemainingSeconds(null);
      timeoutTriggeredForRef.current = null;
      return;
    }

    const expiresAt = state.turnExpiresAt;
    const turnKey = `${state.roomCode}:${state.roundNumber}:${state.version}`;

    const tick = () => {
      const diffMs = expiresAt - Date.now();
      const secs = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSeconds(secs);

      if (diffMs <= -400 && timeoutTriggeredForRef.current !== turnKey && tokenRef.current) {
        timeoutTriggeredForRef.current = turnKey;
        void fetch(`/api/rooms/${roomCode}/action`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-player-token': tokenRef.current,
          },
          body: JSON.stringify({ type: 'timeout' }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { state?: SanitizedRoomState } | null) => {
            if (data?.state) applyNewState(data.state);
          })
          .catch(() => {
            // Will resync on next event
          });
      }
    };

    tick();
    const interval = setInterval(tick, 400);
    return () => clearInterval(interval);
  }, [applyNewState, roomCode, state]);

  const joinRoom = useCallback(
    async (nickname: string): Promise<boolean> => {
      setBusy(true);
      setError(null);
      try {
        const existing = loadRoomSession(roomCode);
        const res = await fetch(`/api/rooms/${roomCode}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nickname,
            playerToken: existing?.playerToken,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          playerId?: string;
          playerToken?: string;
          state?: SanitizedRoomState;
        };
        if (!res.ok || !data.state || !data.playerId || !data.playerToken) {
          setError(data.error ?? 'Gagal bergabung ke ruangan.');
          return false;
        }

        saveNickname(nickname);
        saveRoomSession(roomCode, {
          playerId: data.playerId,
          playerToken: data.playerToken,
        });
        tokenRef.current = data.playerToken;
        applyNewState(data.state);
        return true;
      } catch {
        setError('Koneksi bermasalah. Coba ulangi sebentar lagi.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [applyNewState, roomCode],
  );

  const callAuthed = useCallback(
    async (path: string, method: 'POST' | 'PATCH', body?: unknown): Promise<boolean> => {
      if (!tokenRef.current) {
        setError('Sesi pemain tidak ditemukan. Masuk ulang ke ruangan.');
        return false;
      }
      setBusy(true);
      setError(null);
      try {
        const res = await fetch(path, {
          method,
          headers: {
            'Content-Type': 'application/json',
            'x-player-token': tokenRef.current,
          },
          body: body ? JSON.stringify(body) : undefined,
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          state?: SanitizedRoomState;
        };
        if (!res.ok) {
          setError(data.error ?? 'Langkah tidak dapat diproses.');
          return false;
        }
        if (data.state) applyNewState(data.state);
        return true;
      } catch {
        setError('Koneksi terganggu. Coba lagi sebentar.');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [applyNewState],
  );

  const updateTimer = useCallback(
    async (seconds: TurnTimerOption) => {
      await callAuthed(`/api/rooms/${roomCode}/settings`, 'PATCH', {
        turnTimerSeconds: seconds,
      });
    },
    [callAuthed, roomCode],
  );

  const kickPlayer = useCallback(
    async (targetPlayerId: string) => {
      await callAuthed(`/api/rooms/${roomCode}/kick`, 'POST', { targetPlayerId });
    },
    [callAuthed, roomCode],
  );

  const startGame = useCallback(async () => {
    await callAuthed(`/api/rooms/${roomCode}/start`, 'POST');
  }, [callAuthed, roomCode]);

  const playCards = useCallback(
    async (cards: Card[]) => callAuthed(`/api/rooms/${roomCode}/action`, 'POST', { type: 'play', cards }),
    [callAuthed, roomCode],
  );

  const passTurn = useCallback(
    async () => callAuthed(`/api/rooms/${roomCode}/action`, 'POST', { type: 'pass' }),
    [callAuthed, roomCode],
  );

  const leaveRoom = useCallback(async () => {
    if (tokenRef.current) {
      await fetch(`/api/rooms/${roomCode}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-player-token': tokenRef.current,
        },
        body: JSON.stringify({ type: 'leave' }),
      }).catch(() => {});
    }
    clearRoomSession(roomCode);
    tokenRef.current = null;
  }, [roomCode]);

  return {
    loading,
    busy,
    error,
    notice,
    state,
    preview,
    remainingSeconds,
    clearError: () => setError(null),
    showNotice,
    joinRoom,
    updateTimer,
    kickPlayer,
    startGame,
    playCards,
    passTurn,
    leaveRoom,
  };
}
