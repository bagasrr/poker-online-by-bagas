import { describe, expect, it } from 'vitest';
import {
  computeMeshActions,
  DEFAULT_STUN_SERVERS,
  isInitiator,
  parseIceServers,
} from '../mesh';

describe('WebRTC full-mesh helper', () => {
  it('assigns exactly one initiator for every pair in a 4-player room (6 links)', () => {
    const ids = ['a', 'b', 'c', 'd'];
    let links = 0;
    for (let i = 0; i < ids.length; i += 1) {
      for (let j = i + 1; j < ids.length; j += 1) {
        const x = ids[i]!;
        const y = ids[j]!;
        expect(isInitiator(x, y)).not.toBe(isInitiator(y, x));
        links += 1;
      }
    }
    expect(links).toBe(6);
  });

  it('retries stalled peers after 5000ms, nudges remote initiators, and skips connected peers', () => {
    const actions = computeMeshActions({
      myId: 'b',
      knownPeerIds: ['a', 'b', 'c', 'd'],
      peerStates: {
        // 'a' is initiator (a < b) and stalled > 5s -> nudge 'a'
        a: { connectionState: 'connecting', createdAt: 1000 },
        // 'b' is initiator (b < c) and connected -> skip!
        c: { connectionState: 'connected', createdAt: 1000 },
        // 'b' is initiator (b < d) and stalled > 5s -> re-offer 'd'
        d: { connectionState: 'connecting', createdAt: 1000 },
      },
      now: 7000,
    });

    expect(actions.initiateOfferTo).toEqual(['d']);
    expect(actions.nudgeInitiators).toEqual(['a']);

    // When 'b' -> 'd' is still fresh (< 5s), do not interrupt negotiation
    const fresh = computeMeshActions({
      myId: 'b',
      knownPeerIds: ['a', 'b', 'c', 'd'],
      peerStates: {
        a: { connectionState: 'connecting', createdAt: 5000 },
        c: { connectionState: 'connected', createdAt: 1000 },
        d: { connectionState: 'connecting', createdAt: 5000 },
      },
      now: 7000,
    });
    expect(fresh.initiateOfferTo).toEqual([]);
    expect(fresh.nudgeInitiators).toEqual([]);
  });

  it('parses optional TURN JSON env and falls back cleanly on empty or malformed values', () => {
    expect(parseIceServers(undefined)).toEqual(DEFAULT_STUN_SERVERS);
    expect(parseIceServers('')).toEqual(DEFAULT_STUN_SERVERS);
    expect(parseIceServers('{not-json')).toEqual(DEFAULT_STUN_SERVERS);

    const withTurn = parseIceServers(
      JSON.stringify([
        { urls: 'turn:turn.feltcrew.com:3478', username: 'u', credential: 'p' },
      ]),
    );
    expect(withTurn.length).toBe(DEFAULT_STUN_SERVERS.length + 1);
    expect(withTurn[withTurn.length - 1]).toMatchObject({
      urls: 'turn:turn.feltcrew.com:3478',
    });
  });
});
