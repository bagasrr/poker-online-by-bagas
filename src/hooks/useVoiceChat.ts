'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseBrowserClient, isSupabaseClientConfigured } from '@/lib/supabase/client';

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

type VoiceSignalPayload =
  | { from: string; to: string; kind: 'offer'; sdp: RTCSessionDescriptionInit }
  | { from: string; to: string; kind: 'answer'; sdp: RTCSessionDescriptionInit }
  | { from: string; to: string; kind: 'ice'; candidate: RTCIceCandidateInit };

interface PeerEntry {
  pc: RTCPeerConnection;
  audioEl: HTMLAudioElement | null;
  pendingIce: RTCIceCandidateInit[];
  analyser: AnalyserNode | null;
  sourceNode: MediaStreamAudioSourceNode | null;
}

export interface UseVoiceChatReturn {
  supported: boolean;
  joined: boolean;
  joining: boolean;
  micMuted: boolean;
  voicePeerIds: string[];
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
  const [speakingPeers, setSpeakingPeers] = useState<Record<string, boolean>>({});
  const [mutedPeers, setMutedPeers] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Map<string, PeerEntry>>(new Map());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const localAnalyserRef = useRef<{ analyser: AnalyserNode; source: MediaStreamAudioSourceNode } | null>(null);
  const vadTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mutedPeersRef = useRef<Record<string, boolean>>({});
  const micMutedRef = useRef(false);

  useEffect(() => {
    const ok =
      typeof window !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof RTCPeerConnection !== 'undefined' &&
      isSupabaseClientConfigured();
    setSupported(ok);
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

  const closePeer = useCallback((peerId: string) => {
    const entry = peersRef.current.get(peerId);
    if (!entry) return;
    try {
      entry.sourceNode?.disconnect();
      entry.analyser?.disconnect();
      entry.pc.close();
      if (entry.audioEl) {
        entry.audioEl.pause();
        entry.audioEl.srcObject = null;
      }
    } catch {
      // Ignore cleanup errors
    }
    peersRef.current.delete(peerId);
    setSpeakingPeers((prev) => {
      if (!prev[peerId]) return prev;
      const next = { ...prev };
      delete next[peerId];
      return next;
    });
  }, []);

  const sendSignal = useCallback(async (payload: VoiceSignalPayload) => {
    const ch = channelRef.current;
    if (!ch) return;
    await ch.send({
      type: 'broadcast',
      event: 'voice_signal',
      payload,
    });
  }, []);

  const createPeerConnection = useCallback(
    (peerId: string): PeerEntry => {
      const existing = peersRef.current.get(peerId);
      if (existing) return existing;

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      const entry: PeerEntry = {
        pc,
        audioEl: null,
        pendingIce: [],
        analyser: null,
        sourceNode: null,
      };
      peersRef.current.set(peerId, entry);

      const localStream = localStreamRef.current;
      if (localStream) {
        for (const track of localStream.getTracks()) {
          pc.addTrack(track, localStream);
        }
      }

      pc.onicecandidate = (ev) => {
        if (ev.candidate && myPlayerId) {
          void sendSignal({
            from: myPlayerId,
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
          entry.audioEl = audio;
        }
        entry.audioEl.srcObject = remoteStream;
        void entry.audioEl.play().catch(() => {});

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
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          closePeer(peerId);
        }
      };

      return entry;
    },
    [closePeer, ensureAudioCtx, myPlayerId, sendSignal],
  );

  const leaveVoice = useCallback(() => {
    if (vadTimerRef.current) {
      clearInterval(vadTimerRef.current);
      vadTimerRef.current = null;
    }
    for (const peerId of [...peersRef.current.keys()]) {
      closePeer(peerId);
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
    setSpeakingPeers({});
  }, [closePeer]);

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

      const channel = supabase.channel(`voice:${roomCode.toUpperCase()}`, {
        config: {
          presence: { key: myPlayerId },
          broadcast: { self: false },
        },
      });
      channelRef.current = channel;

      const syncPeersFromPresence = () => {
        const presenceState = channel.presenceState<{ playerId?: string }>();
        const presentIds = new Set<string>();
        for (const [key, metas] of Object.entries(presenceState)) {
          const pid = metas[0]?.playerId ?? key;
          if (pid) presentIds.add(pid);
        }
        presentIds.add(myPlayerId);
        setVoicePeerIds([...presentIds]);

        // Close peers that left voice
        for (const existingPeerId of [...peersRef.current.keys()]) {
          if (!presentIds.has(existingPeerId)) {
            closePeer(existingPeerId);
          }
        }

        // Deterministic initiator (smaller ID initiates offer) prevents WebRTC glare
        for (const remoteId of presentIds) {
          if (remoteId === myPlayerId) continue;
          if (myPlayerId < remoteId && !peersRef.current.has(remoteId)) {
            const entry = createPeerConnection(remoteId);
            void entry.pc
              .createOffer()
              .then(async (offer) => {
                await entry.pc.setLocalDescription(offer);
                await sendSignal({ from: myPlayerId, to: remoteId, kind: 'offer', sdp: offer });
              })
              .catch(() => {
                closePeer(remoteId);
              });
          }
        }
      };

      channel
        .on('presence', { event: 'sync' }, syncPeersFromPresence)
        .on('broadcast', { event: 'voice_signal' }, ({ payload }) => {
          const msg = payload as VoiceSignalPayload | undefined;
          if (!msg || msg.to !== myPlayerId || msg.from === myPlayerId) return;

          if (msg.kind === 'offer') {
            const entry = createPeerConnection(msg.from);
            void entry.pc
              .setRemoteDescription(new RTCSessionDescription(msg.sdp))
              .then(async () => {
                for (const cand of entry.pendingIce) {
                  await entry.pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
                }
                entry.pendingIce = [];
                const answer = await entry.pc.createAnswer();
                await entry.pc.setLocalDescription(answer);
                await sendSignal({ from: myPlayerId, to: msg.from, kind: 'answer', sdp: answer });
              })
              .catch(() => {});
          } else if (msg.kind === 'answer') {
            const entry = peersRef.current.get(msg.from);
            if (!entry) return;
            void entry.pc
              .setRemoteDescription(new RTCSessionDescription(msg.sdp))
              .then(async () => {
                for (const cand of entry.pendingIce) {
                  await entry.pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
                }
                entry.pendingIce = [];
              })
              .catch(() => {});
          } else if (msg.kind === 'ice') {
            const entry = peersRef.current.get(msg.from);
            if (!entry) return;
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
            setJoined(true);
            setJoining(false);
          }
        });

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
    ensureAudioCtx,
    joined,
    joining,
    leaveVoice,
    myPlayerId,
    mySeatIndex,
    roomCode,
    sendSignal,
    supported,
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
    speakingPeers,
    mutedPeers,
    error,
    joinVoice,
    leaveVoice,
    toggleMicMute,
    togglePeerMute,
  };
}
