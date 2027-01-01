'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseBrowserClient, isSupabaseClientConfigured } from '@/lib/supabase/client';
import {
  computeMeshActions,
  isInitiator,
  parseIceServers,
  type PeerConnectionSnapshot,
} from '@/lib/voice/mesh';

const MAX_EARLY_ICE_PER_PEER = 50;
const MESH_WATCHDOG_MS = 3000;
const HELLO_REPLY_COOLDOWN_MS = 2500;

type VoiceSignalPayload =
  | { from: string; to: '*'; kind: 'hello' | 'bye' }
  | { from: string; to: string; kind: 'nudge' }
  | { from: string; to: string; kind: 'offer'; sdp: RTCSessionDescriptionInit }
  | { from: string; to: string; kind: 'answer'; sdp: RTCSessionDescriptionInit }
  | { from: string; to: string; kind: 'ice'; candidate: RTCIceCandidateInit };

interface PeerEntry {
  pc: RTCPeerConnection;
  audioEl: HTMLAudioElement | null;
  pendingIce: RTCIceCandidateInit[];
  analyser: AnalyserNode | null;
  sourceNode: MediaStreamAudioSourceNode | null;
  createdAt: number;
}

export interface UseVoiceChatReturn {
  supported: boolean;
  joined: boolean;
  joining: boolean;
  micMuted: boolean;
  voicePeerIds: string[];
  connectedPeerIds: string[];
  speakingPeers: Record<string, boolean>;
  mutedPeers: Record<string, boolean>;
  error: string | null;
  joinVoice: () => Promise<void>;
  leaveVoice: () => void;
  toggleMicMute: () => void;
  togglePeerMute: (playerId: string) => void;
}

export function useVoiceChat(
  roomCode: string,
  myPlayerId: string | null,
  mySeatIndex: number | null,
): UseVoiceChatReturn {
  const [supported, setSupported] = useState(false);
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [voicePeerIds, setVoicePeerIds] = useState<string[]>([]);
  const [connectedPeerIds, setConnectedPeerIds] = useState<string[]>([]);
  const [speakingPeers, setSpeakingPeers] = useState<Record<string, boolean>>({});
  const [mutedPeers, setMutedPeers] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Map<string, PeerEntry>>(new Map());
  const knownPeersRef = useRef<Set<string>>(new Set());
  const earlyIceRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const lastHelloReplyRef = useRef<number>(0);
  const audioContainerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const localAnalyserRef = useRef<{ analyser: AnalyserNode; source: MediaStreamAudioSourceNode } | null>(null);
  const vadTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const watchdogTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const helloRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mutedPeersRef = useRef<Record<string, boolean>>({});
  const micMutedRef = useRef(false);
  const myPlayerIdRef = useRef<string | null>(myPlayerId);
  const iceServersRef = useRef<RTCIceServer[]>(
    parseIceServers(process.env.NEXT_PUBLIC_VOICE_ICE_SERVERS),
  );

  useEffect(() => {
    myPlayerIdRef.current = myPlayerId;
  }, [myPlayerId]);

  useEffect(() => {
    const ok =
      typeof window !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof RTCPeerConnection !== 'undefined' &&
      isSupabaseClientConfigured();
    setSupported(ok);
  }, []);

  const syncConnectedList = useCallback(() => {
    const connected: string[] = [];
    for (const [peerId, entry] of peersRef.current.entries()) {
      if (entry.pc.connectionState === 'connected') {
        connected.push(peerId);
      }
    }
    setConnectedPeerIds(connected);
  }, []);

  const syncVoicePeerList = useCallback(() => {
    setVoicePeerIds([...knownPeersRef.current]);
  }, []);

  const ensureAudioContainer = useCallback((): HTMLDivElement | null => {
    if (typeof document === 'undefined') return null;
    if (!audioContainerRef.current || !document.body.contains(audioContainerRef.current)) {
      const div = document.createElement('div');
      div.dataset.voiceAudioRoot = 'true';
      div.style.display = 'none';
      document.body.appendChild(div);
      audioContainerRef.current = div;
    }
    return audioContainerRef.current;
  }, []);

  const ensureAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const closePeer = useCallback(
    (peerId: string) => {
      const entry = peersRef.current.get(peerId);
      if (!entry) return;
      try {
        entry.sourceNode?.disconnect();
        entry.analyser?.disconnect();
        entry.pc.onicecandidate = null;
        entry.pc.ontrack = null;
        entry.pc.onconnectionstatechange = null;
        entry.pc.oniceconnectionstatechange = null;
        entry.pc.close();
        if (entry.audioEl) {
          entry.audioEl.pause();
          entry.audioEl.srcObject = null;
          entry.audioEl.remove();
        }
      } catch {
        // Ignore cleanup errors
      }
      peersRef.current.delete(peerId);
      syncConnectedList();
      setSpeakingPeers((prev) => {
        if (!prev[peerId]) return prev;
        const next = { ...prev };
        delete next[peerId];
        return next;
      });
    },
    [syncConnectedList],
  );

  const sendSignal = useCallback(async (payload: VoiceSignalPayload) => {
    const ch = channelRef.current;
    if (!ch) return;
    try {
      await ch.send({
        type: 'broadcast',
        event: 'voice_signal',
        payload,
      });
    } catch {
      // Watchdog will retry on transient broadcast failure
    }
  }, []);

  const drainPendingIce = useCallback(async (peerId: string, entry: PeerEntry) => {
    const early = earlyIceRef.current.get(peerId);
    if (early && early.length > 0) {
      earlyIceRef.current.delete(peerId);
      entry.pendingIce.push(...early);
    }
    if (!entry.pc.remoteDescription || entry.pendingIce.length === 0) return;
    const queued = entry.pendingIce;
    entry.pendingIce = [];
    for (const cand of queued) {
      await entry.pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
    }
  }, []);

  const createPeerConnection = useCallback(
    (peerId: string): PeerEntry => {
      const existing = peersRef.current.get(peerId);
      if (existing) return existing;

      const pc = new RTCPeerConnection({ iceServers: iceServersRef.current });
      const entry: PeerEntry = {
        pc,
        audioEl: null,
        pendingIce: [],
        analyser: null,
        sourceNode: null,
        createdAt: Date.now(),
      };
      peersRef.current.set(peerId, entry);

      const localStream = localStreamRef.current;
      if (localStream) {
        for (const track of localStream.getTracks()) {
          pc.addTrack(track, localStream);
        }
      }

      pc.onicecandidate = (ev) => {
        const selfId = myPlayerIdRef.current;
        if (ev.candidate && selfId) {
          void sendSignal({
            from: selfId,
            to: peerId,
            kind: 'ice',
            candidate: ev.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (ev) => {
        const remoteStream = ev.streams[0];
        if (!remoteStream) return;
        if (!entry.audioEl) {
          const audio = document.createElement('audio');
          audio.autoplay = true;
          audio.setAttribute('playsinline', 'true');
          audio.muted = Boolean(mutedPeersRef.current[peerId]);
          const container = ensureAudioContainer();
          if (container) container.appendChild(audio);
          entry.audioEl = audio;
        }
        entry.audioEl.srcObject = remoteStream;
        void entry.audioEl.play().catch(() => {
          // Will retry on next user pointerdown interaction
        });

        const ctx = ensureAudioCtx();
        if (ctx && !entry.analyser) {
          try {
            const source = ctx.createMediaStreamSource(remoteStream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);
            entry.sourceNode = source;
            entry.analyser = analyser;
          } catch {
            // VAD optional on restricted browsers
          }
        }
      };

      pc.onconnectionstatechange = () => {
        syncConnectedList();
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          closePeer(peerId);
        }
      };

      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === 'failed') {
          closePeer(peerId);
        } else if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
          syncConnectedList();
        }
      };

      return entry;
    },
    [closePeer, ensureAudioContainer, ensureAudioCtx, sendSignal, syncConnectedList],
  );

  const initiateOffer = useCallback(
    async (remoteId: string, forceRestart = false) => {
      const selfId = myPlayerIdRef.current;
      if (!selfId || remoteId === selfId || !isInitiator(selfId, remoteId)) return;

      const existing = peersRef.current.get(remoteId);
      if (existing && existing.pc.connectionState === 'connected' && !forceRestart) {
        return;
      }
      if (forceRestart && existing) {
        closePeer(remoteId);
        earlyIceRef.current.delete(remoteId);
      }

      const entry = createPeerConnection(remoteId);
      entry.createdAt = Date.now();
      try {
        const offer = await entry.pc.createOffer({ iceRestart: forceRestart });
        if (peersRef.current.get(remoteId) !== entry) return;
        await entry.pc.setLocalDescription(offer);
        await sendSignal({ from: selfId, to: remoteId, kind: 'offer', sdp: offer });
      } catch {
        closePeer(remoteId);
      }
    },
    [closePeer, createPeerConnection, sendSignal],
  );

  const leaveVoice = useCallback(() => {
    const selfId = myPlayerIdRef.current;
    if (channelRef.current && selfId) {
      void sendSignal({ from: selfId, to: '*', kind: 'bye' });
    }
    if (helloRetryTimerRef.current) {
      clearTimeout(helloRetryTimerRef.current);
      helloRetryTimerRef.current = null;
    }
    if (watchdogTimerRef.current) {
      clearInterval(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
    if (vadTimerRef.current) {
      clearInterval(vadTimerRef.current);
      vadTimerRef.current = null;
    }
    for (const peerId of [...peersRef.current.keys()]) {
      closePeer(peerId);
    }
    knownPeersRef.current.clear();
    earlyIceRef.current.clear();
    if (audioContainerRef.current) {
      audioContainerRef.current.remove();
      audioContainerRef.current = null;
    }
    if (localAnalyserRef.current) {
      try {
        localAnalyserRef.current.source.disconnect();
        localAnalyserRef.current.analyser.disconnect();
      } catch {
        // Ignore
      }
      localAnalyserRef.current = null;
    }
    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        track.stop();
      }
      localStreamRef.current = null;
    }
    if (channelRef.current) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase.removeChannel(channelRef.current);
      }
      channelRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    micMutedRef.current = false;
    setMicMuted(false);
    setJoined(false);
    setJoining(false);
    setVoicePeerIds([]);
    setConnectedPeerIds([]);
    setSpeakingPeers({});
  }, [closePeer, sendSignal]);

  // Unlock paused/autoplay-blocked remote <audio> elements on next user tap/click
  useEffect(() => {
    if (!joined) return;
    const retryAudioPlayback = () => {
      if (audioCtxRef.current?.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => {});
      }
      for (const entry of peersRef.current.values()) {
        if (entry.audioEl && entry.audioEl.srcObject && entry.audioEl.paused) {
          void entry.audioEl.play().catch(() => {});
        }
      }
    };
    window.addEventListener('pointerdown', retryAudioPlayback);
    return () => {
      window.removeEventListener('pointerdown', retryAudioPlayback);
    };
  }, [joined]);

  const joinVoice = useCallback(async () => {
    if (joined || joining || !myPlayerId || mySeatIndex === null) return;
    if (!supported) {
      setError('Voice chat memerlukan koneksi server produksi dan browser dengan dukungan mikrofon.');
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('Voice chat aktif saat terhubung ke server.');
      return;
    }

    setJoining(true);
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      localStreamRef.current = stream;
      ensureAudioContainer();

      const ctx = ensureAudioCtx();
      if (ctx) {
        try {
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          localAnalyserRef.current = { analyser, source };
        } catch {
          // Optional local VAD
        }
      }

      knownPeersRef.current = new Set([myPlayerId]);
      syncVoicePeerList();

      const channel = supabase.channel(`voice:${roomCode.toUpperCase()}`, {
        config: {
          presence: { key: myPlayerId },
          broadcast: { self: false },
        },
      });
      channelRef.current = channel;

      const syncPeersFromPresence = () => {
        const presenceState = channel.presenceState<{ playerId?: string }>();
        const presentIds = new Set<string>([myPlayerId]);
        for (const [key, metas] of Object.entries(presenceState)) {
          const pid = metas[0]?.playerId ?? key;
          if (pid) presentIds.add(pid);
        }

        // Remove peers that disappeared from Presence (disconnect / tab closed)
        for (const knownId of [...knownPeersRef.current]) {
          if (knownId !== myPlayerId && !presentIds.has(knownId)) {
            knownPeersRef.current.delete(knownId);
            earlyIceRef.current.delete(knownId);
            closePeer(knownId);
          }
        }
        for (const pid of presentIds) {
          knownPeersRef.current.add(pid);
        }
        syncVoicePeerList();

        // Deterministic initiator starts offers for every missing peer link
        for (const remoteId of knownPeersRef.current) {
          if (remoteId === myPlayerId) continue;
          if (isInitiator(myPlayerId, remoteId) && !peersRef.current.has(remoteId)) {
            void initiateOffer(remoteId, false);
          }
        }
      };

      channel
        .on('presence', { event: 'sync' }, syncPeersFromPresence)
        .on('broadcast', { event: 'voice_signal' }, ({ payload }) => {
          const msg = payload as VoiceSignalPayload | undefined;
          if (!msg || msg.from === myPlayerId) return;
          if (msg.to !== '*' && msg.to !== myPlayerId) return;

          if (msg.kind === 'bye') {
            knownPeersRef.current.delete(msg.from);
            earlyIceRef.current.delete(msg.from);
            closePeer(msg.from);
            syncVoicePeerList();
            return;
          }

          // Any valid signal proves remote peer is subscribed and alive in voice
          if (!knownPeersRef.current.has(msg.from)) {
            knownPeersRef.current.add(msg.from);
            syncVoicePeerList();
          }

          if (msg.kind === 'hello') {
            const existing = peersRef.current.get(msg.from);
            if (isInitiator(myPlayerId, msg.from)) {
              if (!existing || existing.pc.connectionState !== 'connected') {
                void initiateOffer(msg.from, Boolean(existing));
              }
            } else {
              // Reply with hello (throttled) so late joiner discovers existing non-host peers
              const now = Date.now();
              if (now - lastHelloReplyRef.current >= HELLO_REPLY_COOLDOWN_MS) {
                lastHelloReplyRef.current = now;
                void sendSignal({ from: myPlayerId, to: '*', kind: 'hello' });
              }
            }
            return;
          }

          if (msg.kind === 'nudge') {
            const existing = peersRef.current.get(msg.from);
            if (
              isInitiator(myPlayerId, msg.from) &&
              (!existing || existing.pc.connectionState !== 'connected')
            ) {
              void initiateOffer(msg.from, true);
            }
            return;
          }

          if (msg.kind === 'offer') {
            const entry = createPeerConnection(msg.from);
            const polite = !isInitiator(myPlayerId, msg.from);
            const hasGlare = entry.pc.signalingState !== 'stable';
            if (hasGlare && !polite) {
              // Impolite initiator keeps its own offer
              return;
            }

            void (async () => {
              try {
                if (hasGlare && polite) {
                  await entry.pc.setLocalDescription({ type: 'rollback' });
                }
                await entry.pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
                await drainPendingIce(msg.from, entry);
                const answer = await entry.pc.createAnswer();
                await entry.pc.setLocalDescription(answer);
                await sendSignal({ from: myPlayerId, to: msg.from, kind: 'answer', sdp: answer });
              } catch {
                closePeer(msg.from);
              }
            })();
            return;
          }

          if (msg.kind === 'answer') {
            const entry = peersRef.current.get(msg.from);
            if (!entry || entry.pc.signalingState !== 'have-local-offer') return;
            void entry.pc
              .setRemoteDescription(new RTCSessionDescription(msg.sdp))
              .then(() => drainPendingIce(msg.from, entry))
              .catch(() => {});
            return;
          }

          if (msg.kind === 'ice') {
            const entry = peersRef.current.get(msg.from);
            if (!entry) {
              // Buffer early ICE candidates until offer/PeerEntry arrives
              const bucket = earlyIceRef.current.get(msg.from) ?? [];
              if (bucket.length < MAX_EARLY_ICE_PER_PEER) {
                bucket.push(msg.candidate);
                earlyIceRef.current.set(msg.from, bucket);
              }
              return;
            }
            if (entry.pc.remoteDescription) {
              void entry.pc.addIceCandidate(new RTCIceCandidate(msg.candidate)).catch(() => {});
            } else {
              entry.pendingIce.push(msg.candidate);
            }
          }
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            void channel.track({ playerId: myPlayerId, seatIndex: mySeatIndex });
            void sendSignal({ from: myPlayerId, to: '*', kind: 'hello' });
            // Second announce covers slow subscriber propagation across non-host peers
            helloRetryTimerRef.current = setTimeout(() => {
              void sendSignal({ from: myPlayerId, to: '*', kind: 'hello' });
            }, 1200);
            setJoined(true);
            setJoining(false);
          }
        });

      // 3-second mesh watchdog: automatically retries dropped/stalled non-host peer links
      watchdogTimerRef.current = setInterval(() => {
        const peerStates: Record<string, PeerConnectionSnapshot> = {};
        for (const [peerId, entry] of peersRef.current.entries()) {
          peerStates[peerId] = {
            connectionState: entry.pc.connectionState,
            createdAt: entry.createdAt,
          };
        }
        const actions = computeMeshActions({
          myId: myPlayerId,
          knownPeerIds: knownPeersRef.current,
          peerStates,
          now: Date.now(),
        });
        for (const remoteId of actions.initiateOfferTo) {
          void initiateOffer(remoteId, Boolean(peersRef.current.has(remoteId)));
        }
        for (const remoteId of actions.nudgeInitiators) {
          void sendSignal({ from: myPlayerId, to: remoteId, kind: 'nudge' });
        }
      }, MESH_WATCHDOG_MS);

      // Lightweight 160ms VAD loop for green speaking rings on avatars
      const buf = new Uint8Array(128);
      const isLoud = (analyser: AnalyserNode | null): boolean => {
        if (!analyser) return false;
        analyser.getByteTimeDomainData(buf);
        let maxDev = 0;
        for (let i = 0; i < buf.length; i += 1) {
          const dev = Math.abs((buf[i] ?? 128) - 128);
          if (dev > maxDev) maxDev = dev;
        }
        return maxDev > 10;
      };

      vadTimerRef.current = setInterval(() => {
        const next: Record<string, boolean> = {};
        if (!micMutedRef.current && isLoud(localAnalyserRef.current?.analyser ?? null)) {
          next[myPlayerId] = true;
        }
        for (const [peerId, entry] of peersRef.current.entries()) {
          if (!mutedPeersRef.current[peerId] && isLoud(entry.analyser)) {
            next[peerId] = true;
          }
        }
        setSpeakingPeers(next);
      }, 160);
    } catch {
      leaveVoice();
      setError('Izin mikrofon ditolak atau mikrofon tidak tersedia.');
    }
  }, [
    closePeer,
    createPeerConnection,
    drainPendingIce,
    ensureAudioContainer,
    ensureAudioCtx,
    initiateOffer,
    joined,
    joining,
    leaveVoice,
    myPlayerId,
    mySeatIndex,
    roomCode,
    sendSignal,
    supported,
    syncVoicePeerList,
  ]);

  const toggleMicMute = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextMuted = !micMutedRef.current;
    micMutedRef.current = nextMuted;
    for (const track of stream.getAudioTracks()) {
      track.enabled = !nextMuted;
    }
    setMicMuted(nextMuted);
  }, []);

  const togglePeerMute = useCallback((peerId: string) => {
    const nextMuted = !mutedPeersRef.current[peerId];
    mutedPeersRef.current = { ...mutedPeersRef.current, [peerId]: nextMuted };
    setMutedPeers(mutedPeersRef.current);
    const entry = peersRef.current.get(peerId);
    if (entry?.audioEl) {
      entry.audioEl.muted = nextMuted;
    }
  }, []);

  useEffect(() => {
    return () => {
      leaveVoice();
    };
  }, [leaveVoice]);

  return {
    supported,
    joined,
    joining,
    micMuted,
    voicePeerIds,
    connectedPeerIds,
    speakingPeers,
    mutedPeers,
    error,
    joinVoice,
    leaveVoice,
    toggleMicMute,
    togglePeerMute,
  };
}
