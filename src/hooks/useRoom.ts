'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { inferErrorCode, resolveUiError } from '@/lib/errors/catalog';
import {
  type Card,
  type DominoTile,
  type GameType,
  type IntroPhase,
  SHUFFLE_MS,
  type RoomChatEvent,
  type SanitizedRoomState,
  type TurnTimerOption,
  getIntroPhase,
} from '@/lib/games/capsa-banting/types';
import { MESSAGES } from '@/lib/i18n/messages';
import type { DominoSide } from '@/lib/games/domino-gaple/rules';
import {
  type AvatarId,
  type RoomEmoteEvent,
} from '@/lib/social/catalog';
import {
  clearRoomSession,
  getSavedAvatar,
  loadRoomSession,
  recordRoundResult,
  saveAvatar,
  saveNickname,
  saveRoomSession,
} from '@/lib/storage/localStats';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

async function getOptionalAuthHeader(): Promise<Record<string, string>> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return {};
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export interface RoomPreview {
  roomCode: string;
  gameType: GameType;
  playerCount: number;
  maxPlayers: number;
  status: 'lobby' | 'starting' | 'playing' | 'finished';
  isPublic?: boolean;
  canSpectate?: boolean;
}

interface UseRoomReturn {
  loading: boolean;
  busy: boolean;
  error: string | null;
  notice: string | null;
  state: SanitizedRoomState | null;
  preview: RoomPreview | null;
  authRequiredForSpectate: boolean;
  remainingSeconds: number | null;
  introPhase: IntroPhase;
  countdownSeconds: number | null;
  activeEmotes: Record<number, RoomEmoteEvent>;
  chatMessages: RoomChatEvent[];
  clearError: () => void;
  showNotice: (msg: string) => void;
  refresh: () => Promise<void>;
  joinRoom: (nickname: string, avatar?: AvatarId) => Promise<boolean>;
  updateTimer: (seconds: TurnTimerOption) => Promise<void>;
  updateVisibility: (isPublic: boolean) => Promise<void>;
  kickPlayer: (targetPlayerId: string) => Promise<void>;
  fillBots: () => Promise<void>;
  startGame: () => Promise<void>;
  markRematchReady: () => Promise<void>;
  playCards: (cards: Card[]) => Promise<boolean>;
  playDominoTile: (tile: DominoTile, side: DominoSide) => Promise<boolean>;
  passTurn: () => Promise<boolean>;
  sendEmote: (emoteId: string) => Promise<boolean>;
  sendChatText: (text: string, fallbackNickname?: string) => Promise<boolean>;
  sendChatSticker: (stickerId: string, fallbackNickname?: string) => Promise<boolean>;
  leaveRoom: () => Promise<void>;
}

export function useRoom(
  rawCode: string,
  options?: { spectate?: boolean },
): UseRoomReturn {
  const roomCode = rawCode.trim().toUpperCase();
  const wantSpectate = options?.spectate === true;
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [state, setState] = useState<SanitizedRoomState | null>(null);
  const [preview, setPreview] = useState<RoomPreview | null>(null);
  const [authRequiredForSpectate, setAuthRequiredForSpectate] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [introPhase, setIntroPhase] = useState<IntroPhase>('done');
  const [countdownSeconds, setCountdownSeconds] = useState<number | null>(null);
  const [activeEmotes, setActiveEmotes] = useState<Record<number, RoomEmoteEvent>>({});
  const [chatMessages, setChatMessages] = useState<RoomChatEvent[]>([]);

  const tokenRef = useRef<string | null>(null);
  const versionRef = useRef<number>(0);
  const clockOffsetRef = useRef<number>(0);
  const timeoutTriggeredForRef = useRef<string | null>(null);
  const botTriggeredForRef = useRef<string | null>(null);
  const intentionalLeaveRef = useRef<boolean>(false);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const emoteTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const pushEmote = useCallback((raw: unknown) => {
    if (!raw || typeof raw !== 'object') return;
    const candidate = raw as Partial<RoomEmoteEvent>;
    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.seatIndex !== 'number' ||
      typeof candidate.emoteId !== 'string' ||
      !candidate.emoteId.trim()
    ) {
      return;
    }
    const event: RoomEmoteEvent = {
      id: candidate.id,
      seatIndex: candidate.seatIndex,
      nickname: typeof candidate.nickname === 'string' ? candidate.nickname : 'Pemain',
      emoteId: candidate.emoteId,
      ...(typeof candidate.label === 'string' ? { label: candidate.label } : {}),
      ...(typeof candidate.emoji === 'string' ? { emoji: candidate.emoji } : {}),
      ...(typeof candidate.imageUrl === 'string' || candidate.imageUrl === null
        ? { imageUrl: candidate.imageUrl }
        : {}),
      ...(typeof candidate.tone === 'string' ? { tone: candidate.tone } : {}),
      sentAt: typeof candidate.sentAt === 'number' ? candidate.sentAt : Date.now(),
    };
    setActiveEmotes((prev) => ({ ...prev, [event.seatIndex]: event }));
    const existing = emoteTimersRef.current.get(event.seatIndex);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => {
      setActiveEmotes((prev) => {
        if (prev[event.seatIndex]?.id !== event.id) return prev;
        const next = { ...prev };
        delete next[event.seatIndex];
        return next;
      });
      emoteTimersRef.current.delete(event.seatIndex);
    }, 2600);
    emoteTimersRef.current.set(event.seatIndex, timer);
  }, []);

  const pushChat = useCallback((raw: unknown) => {
    if (!raw || typeof raw !== 'object') return;
    const candidate = raw as Partial<RoomChatEvent>;
    if (
      typeof candidate.id !== 'string' ||
      typeof candidate.senderName !== 'string' ||
      (candidate.type !== 'text' && candidate.type !== 'sticker')
    ) {
      return;
    }
    const evt: RoomChatEvent = {
      id: candidate.id,
      senderName: candidate.senderName,
      senderRole: candidate.senderRole === 'player' ? 'player' : 'viewer',
      ...(candidate.senderIsVip ? { senderIsVip: true } : {}),
      type: candidate.type,
      ...(typeof candidate.text === 'string' ? { text: candidate.text } : {}),
      ...(typeof candidate.stickerId === 'string' ? { stickerId: candidate.stickerId } : {}),
      ...(typeof candidate.stickerLabel === 'string' ? { stickerLabel: candidate.stickerLabel } : {}),
      ...(typeof candidate.stickerEmoji === 'string' ? { stickerEmoji: candidate.stickerEmoji } : {}),
      ...(candidate.stickerImageUrl === null || typeof candidate.stickerImageUrl === 'string'
        ? { stickerImageUrl: candidate.stickerImageUrl }
        : {}),
      ...(typeof candidate.stickerTone === 'string' ? { stickerTone: candidate.stickerTone } : {}),
      sentAt: typeof candidate.sentAt === 'number' ? candidate.sentAt : Date.now(),
    };
    setChatMessages((prev) => {
      if (prev.some((m) => m.id === evt.id)) return prev;
      return [...prev.slice(-59), evt];
    });
  }, []);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 2600);
  }, []);

  const applyNewState = useCallback((next: SanitizedRoomState) => {
    if (typeof next.serverNow === 'number') {
      clockOffsetRef.current = next.serverNow - Date.now();
    }
    versionRef.current = Math.max(versionRef.current, next.version);
    setState(next);
    setPreview(null);

    if (next.roundNumber > 0 && !next.isSpectator) {
      // Guest Mode: record stats locally ONLY for 100% PvP matches (never inflate winrate with Bot games)
      const hasBots = next.players.some((p) => Boolean(p.isBot));
      if (!hasBots) {
        const roundKey = `${next.roomCode}:${next.roundNumber}`;
        const recordIfGuest = async (didWin: boolean) => {
          const authHeader = await getOptionalAuthHeader();
          if (!authHeader.Authorization) {
            recordRoundResult(next.gameType, roundKey, didWin);
          }
        };
        if (next.status === 'finished') {
          void recordIfGuest(next.winnerId === next.myPlayerId);
        } else if (next.myFinishRank === 1 && next.status === 'playing') {
          void recordIfGuest(true);
        }
      }
    }
  }, []);

  const fetchSnapshot = useCallback(async () => {
    const saved = loadRoomSession(roomCode);
    const requestToken = saved?.playerToken ?? null;
    const requestVersion = versionRef.current;
    tokenRef.current = requestToken;

    const authHeader = await getOptionalAuthHeader();
    const headers: Record<string, string> = { ...authHeader };
    if (requestToken) headers['x-player-token'] = requestToken;

    const query = !requestToken && wantSpectate ? '?spectate=1' : '';
    let res: Response;
    try {
      res = await fetch(`/api/rooms/${roomCode}${query}`, {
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

    if (res.status === 401 && wantSpectate && !requestToken) {
      setState(null);
      setPreview(null);
      setAuthRequiredForSpectate(true);
      setError(typeof data.error === 'string' ? data.error : null);
      return;
    }

    if (!res.ok) {
      setState(null);
      setPreview(null);
      setAuthRequiredForSpectate(false);
      setError(typeof data.error === 'string' ? data.error : 'Ruangan tidak ditemukan.');
      return;
    }

    setAuthRequiredForSpectate(false);
    if ((data.joined === true || data.spectating === true) && data.state) {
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
        gameType: data.gameType === 'domino-gaple' ? 'domino-gaple' : 'capsa-banting',
        playerCount: Number(data.playerCount ?? 0),
        maxPlayers: Number(data.maxPlayers ?? 4),
        status: (data.status as RoomPreview['status']) ?? 'lobby',
        isPublic: Boolean(data.isPublic),
        canSpectate: Boolean(data.canSpectate),
      });
    }
  }, [applyNewState, roomCode, wantSpectate]);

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
        .on('broadcast', { event: 'room_emote' }, (payload) => {
          pushEmote(payload?.payload);
        })
        .on('broadcast', { event: 'room_chat' }, (payload) => {
          pushChat(payload?.payload);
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
    source.addEventListener('room_emote', (event) => {
      try {
        pushEmote(JSON.parse((event as MessageEvent).data));
      } catch {
        // Ignore malformed emote payload
      }
    });
    source.addEventListener('room_chat', (event) => {
      try {
        pushChat(JSON.parse((event as MessageEvent).data));
      } catch {
        // Ignore malformed chat payload
      }
    });

    return () => {
      active = false;
      source.close();
    };
  }, [fetchSnapshot, pushChat, pushEmote, roomCode]);

  useEffect(() => {
    const timers = emoteTimersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  // Periodic heartbeat (every 25s while tab visible) + keepalive disconnect beacon on tab close
  const isJoined = Boolean(state && !state.isSpectator);
  useEffect(() => {
    if (!isJoined) return;

    const sendPing = () => {
      if (!tokenRef.current || document.visibilityState !== 'visible') return;
      void fetch(`/api/rooms/${roomCode}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-player-token': tokenRef.current,
        },
        body: JSON.stringify({ type: 'ping' }),
      })
        .then((res) => {
          if (res.status === 404 || res.status === 401) {
            void fetchSnapshot();
          }
        })
        .catch(() => {
          // Transient offline hiccup
        });
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        sendPing();
        void fetchSnapshot();
      }
    };

    const handlePageHide = () => {
      if (!tokenRef.current || intentionalLeaveRef.current) return;
      void fetch(`/api/rooms/${roomCode}/action`, {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          'x-player-token': tokenRef.current,
        },
        body: JSON.stringify({ type: 'disconnect' }),
      }).catch(() => {});
    };

    const interval = setInterval(sendPing, 25_000);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [fetchSnapshot, isJoined, roomCode]);

  // Intro phase timeline (countdown -> shuffle -> deal) + active turn countdown & timeout trigger
  useEffect(() => {
    if (!state || (state.status !== 'starting' && state.status !== 'playing')) {
      setRemainingSeconds(null);
      setIntroPhase('done');
      setCountdownSeconds(null);
      timeoutTriggeredForRef.current = null;
      return;
    }

    const triggerTimeoutOnce = (key: string) => {
      if (state.isSpectator || timeoutTriggeredForRef.current === key || !tokenRef.current) return;
      timeoutTriggeredForRef.current = key;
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
    };

    const tick = () => {
      const approxServerNow = Date.now() + clockOffsetRef.current;
      const phase = getIntroPhase(state.countdownEndsAt, approxServerNow);
      setIntroPhase(phase);

      if (phase === 'countdown' && state.countdownEndsAt !== null) {
        const diffMs = state.countdownEndsAt - approxServerNow;
        setCountdownSeconds(Math.max(1, Math.ceil(diffMs / 1000)));
      } else {
        setCountdownSeconds(null);
      }

      // Promote room from 'starting' -> 'playing' right when shuffle completes so deal animation gets full timeline
      if (state.status === 'starting' && state.countdownEndsAt !== null) {
        const shuffleEndsAt = state.countdownEndsAt + SHUFFLE_MS;
        if (approxServerNow >= shuffleEndsAt) {
          triggerTimeoutOnce(`${state.roomCode}:promote:${state.roundNumber}:${state.version}`);
        }
        setRemainingSeconds(null);
        return;
      }

      if (phase !== 'done' || state.turnExpiresAt === null) {
        setRemainingSeconds(null);
        return;
      }

      const diffMs = state.turnExpiresAt - approxServerNow;
      setRemainingSeconds(Math.max(0, Math.ceil(diffMs / 1000)));

      if (diffMs <= -400) {
        triggerTimeoutOnce(`${state.roomCode}:${state.roundNumber}:${state.version}`);
      }
    };

    tick();
    const interval = setInterval(tick, 180);
    return () => clearInterval(interval);
  }, [applyNewState, roomCode, state]);

  // Trigger server-authoritative Bot turn after a natural ~900ms pause
  useEffect(() => {
    if (!state || state.status !== 'playing' || introPhase !== 'done' || state.currentTurnSeat === null) {
      botTriggeredForRef.current = null;
      return;
    }
    const active = state.players.find((p) => p.seatIndex === state.currentTurnSeat);
    if (!active?.isBot || !tokenRef.current) return;

    const botKey = `${state.roomCode}:${state.roundNumber}:${state.version}`;
    if (botTriggeredForRef.current === botKey) return;

    const timer = setTimeout(() => {
      if (!tokenRef.current || botTriggeredForRef.current === botKey) return;
      botTriggeredForRef.current = botKey;
      void fetch(`/api/rooms/${roomCode}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-player-token': tokenRef.current,
        },
        body: JSON.stringify({ type: 'bot-step' }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { state?: SanitizedRoomState } | null) => {
          if (data?.state) applyNewState(data.state);
        })
        .catch(() => {
          // Will resync on next event
        });
    }, 900);

    return () => clearTimeout(timer);
  }, [applyNewState, introPhase, roomCode, state]);

  const joinRoom = useCallback(
    async (nickname: string, avatar?: AvatarId): Promise<boolean> => {
      setBusy(true);
      setError(null);
      try {
        const existing = loadRoomSession(roomCode);
        const chosenAvatar = avatar ?? getSavedAvatar();
        const authHeaders = await getOptionalAuthHeader();
        const res = await fetch(`/api/rooms/${roomCode}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify({
            nickname,
            avatar: chosenAvatar,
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
        saveAvatar(chosenAvatar);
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

  const updateVisibility = useCallback(
    async (isPublic: boolean) => {
      await callAuthed(`/api/rooms/${roomCode}/settings`, 'PATCH', {
        isPublic,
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

  const fillBots = useCallback(async () => {
    await callAuthed(`/api/rooms/${roomCode}/bots`, 'POST');
  }, [callAuthed, roomCode]);

  const startGame = useCallback(async () => {
    await callAuthed(`/api/rooms/${roomCode}/start`, 'POST');
  }, [callAuthed, roomCode]);

  const markRematchReady = useCallback(async () => {
    await callAuthed(`/api/rooms/${roomCode}/action`, 'POST', { type: 'rematch-ready' });
  }, [callAuthed, roomCode]);

  const playCards = useCallback(
    async (cards: Card[]) => callAuthed(`/api/rooms/${roomCode}/action`, 'POST', { type: 'play', cards }),
    [callAuthed, roomCode],
  );

  const playDominoTile = useCallback(
    async (tile: DominoTile, side: DominoSide) =>
      callAuthed(`/api/rooms/${roomCode}/action`, 'POST', {
        type: 'play-domino',
        tile,
        side,
      }),
    [callAuthed, roomCode],
  );

  const passTurn = useCallback(
    async () => callAuthed(`/api/rooms/${roomCode}/action`, 'POST', { type: 'pass' }),
    [callAuthed, roomCode],
  );

  const sendEmote = useCallback(
    async (emoteId: string): Promise<boolean> => {
      const token = tokenRef.current ?? loadRoomSession(roomCode)?.playerToken ?? null;
      if (!token) {
        setError(MESSAGES.errors.UNAUTHORIZED);
        return false;
      }
      tokenRef.current = token;
      try {
        const res = await fetch(`/api/rooms/${roomCode}/emote`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-player-token': token,
          },
          body: JSON.stringify({ emoteId }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          event?: RoomEmoteEvent;
          code?: string;
          message?: string;
          error?: string;
        };
        if (!res.ok) {
          setError(resolveUiError(data, inferErrorCode(res.status)));
          return false;
        }
        // Optimistic immediate display for sender (deduped cleanly by event.id if broadcast also arrives)
        if (data.event) pushEmote(data.event);
        return true;
      } catch {
        setError(MESSAGES.errors.NETWORK_ERROR);
        return false;
      }
    },
    [pushEmote, roomCode],
  );

  const sendChatPayload = useCallback(
    async (payload: Record<string, unknown>): Promise<boolean> => {
      try {
        const authHeader = await getOptionalAuthHeader();
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          ...authHeader,
        };
        if (tokenRef.current) headers['x-player-token'] = tokenRef.current;

        const res = await fetch(`/api/rooms/${roomCode}/chat`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          event?: RoomChatEvent;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? 'Gagal mengirim pesan Live Chat.');
          return false;
        }
        if (data.event) pushChat(data.event);
        return true;
      } catch {
        setError('Koneksi terganggu saat mengirim pesan.');
        return false;
      }
    },
    [pushChat, roomCode],
  );

  const sendChatText = useCallback(
    async (text: string, fallbackNickname?: string) =>
      sendChatPayload({
        type: 'text',
        text,
        ...(fallbackNickname ? { nickname: fallbackNickname } : {}),
      }),
    [sendChatPayload],
  );

  const sendChatSticker = useCallback(
    async (stickerId: string, fallbackNickname?: string) =>
      sendChatPayload({
        type: 'sticker',
        stickerId,
        ...(fallbackNickname ? { nickname: fallbackNickname } : {}),
      }),
    [sendChatPayload],
  );

  const leaveRoom = useCallback(async () => {
    intentionalLeaveRef.current = true;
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
    authRequiredForSpectate,
    remainingSeconds,
    introPhase,
    countdownSeconds,
    activeEmotes,
    chatMessages,
    clearError: () => setError(null),
    showNotice,
    refresh: fetchSnapshot,
    joinRoom,
    updateTimer,
    updateVisibility,
    kickPlayer,
    fillBots,
    startGame,
    markRematchReady,
    playCards,
    playDominoTile,
    passTurn,
    sendEmote,
    sendChatText,
    sendChatSticker,
    leaveRoom,
  };
}
