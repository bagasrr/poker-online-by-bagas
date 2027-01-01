export const DEFAULT_STUN_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];

export interface PeerConnectionSnapshot {
  connectionState: string;
  createdAt: number;
}

export interface MeshActions {
  initiateOfferTo: string[];
  nudgeInitiators: string[];
}

/**
 * Parses optional JSON array from NEXT_PUBLIC_VOICE_ICE_SERVERS (e.g. TURN relay config
 * for strict mobile CGNAT networks) and falls back safely to default public STUN servers.
 */
export function parseIceServers(rawEnv?: string): RTCIceServer[] {
  const trimmed = rawEnv?.trim() ?? '';
  if (!trimmed) return DEFAULT_STUN_SERVERS;
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_STUN_SERVERS;
    const valid = parsed.filter((entry): entry is RTCIceServer => {
      if (!entry || typeof entry !== 'object') return false;
      const urls = (entry as { urls?: unknown }).urls;
      return (
        typeof urls === 'string' ||
        (Array.isArray(urls) && urls.every((u) => typeof u === 'string'))
      );
    });
    return valid.length > 0 ? [...DEFAULT_STUN_SERVERS, ...valid] : DEFAULT_STUN_SERVERS;
  } catch {
    return DEFAULT_STUN_SERVERS;
  }
}

/**
 * Deterministic WebRTC offerer per pair so a 4-player room always forms a full 6-link mesh
 * without duplicate offers: the lexicographically smaller playerId initiates.
 */
export function isInitiator(myId: string, remoteId: string): boolean {
  return myId < remoteId;
}

/**
 * Computes which mesh links need an offer/retry or a nudge to the remote initiator.
 * Never touches already-connected peers.
 */
export function computeMeshActions(params: {
  myId: string;
  knownPeerIds: Iterable<string>;
  peerStates: Record<string, PeerConnectionSnapshot>;
  now: number;
  retryAfterMs?: number;
  responderNudgeDelayMs?: number;
}): MeshActions {
  const retryAfterMs = params.retryAfterMs ?? 5000;
  const responderNudgeDelayMs = params.responderNudgeDelayMs ?? 2000;
  const initiateOfferTo: string[] = [];
  const nudgeInitiators: string[] = [];

  for (const remoteId of params.knownPeerIds) {
    if (!remoteId || remoteId === params.myId) continue;
    const snap = params.peerStates[remoteId];
    if (snap?.connectionState === 'connected') continue;

    if (isInitiator(params.myId, remoteId)) {
      if (
        !snap ||
        snap.connectionState === 'failed' ||
        snap.connectionState === 'closed' ||
        params.now - snap.createdAt >= retryAfterMs
      ) {
        initiateOfferTo.push(remoteId);
      }
    } else if (
      !snap
        ? params.now >= responderNudgeDelayMs
        : snap.connectionState === 'failed' ||
          snap.connectionState === 'closed' ||
          params.now - snap.createdAt >= retryAfterMs
    ) {
      nudgeInitiators.push(remoteId);
    }
  }

  return { initiateOfferTo, nudgeInitiators };
}
