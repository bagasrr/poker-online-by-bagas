import type { ComboType } from '@/lib/games/capsa-banting/types';

const MUTE_KEY = 'poker_online_muted_v1';

let audioCtx: AudioContext | null = null;

export function isSoundMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    if (muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore storage quota errors
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.12,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + startOffset;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

function speakCallout(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 1.08;
    utter.pitch = 1.05;
    utter.volume = 0.85;
    window.speechSynthesis.speak(utter);
  } catch {
    // Speech synthesis unavailable or blocked before gesture
  }
}

export function playCardSlapSfx(): void {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Short crisp filtered noise burst mimicking slapping a card on felt
  const sampleCount = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(950, ctx.currentTime);
  filter.Q.setValueAtTime(0.9, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export function playYourTurnSfx(): void {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (ctx) {
    playTone(ctx, 587.33, 0, 0.14, 'triangle', 0.11); // D5
    playTone(ctx, 880, 0.1, 0.22, 'triangle', 0.12); // A5
  }
  speakCallout('Your turn');
}

function toSpokenLabel(comboType: ComboType, comboLabel: string, wasBomb: boolean): string {
  if (wasBomb || comboType === 'four-of-a-kind' || comboType === 'straight-flush') {
    if (comboLabel.includes('Royal Flush')) return 'Royal Flush! Bomb!';
    return 'Bomb!';
  }
  // Strip suit symbols so speech synthesis reads cleanly (e.g. "Pair 4", "Flush", "Full House")
  return comboLabel.replace(/^[•\s]+/, '').replace(/[♦♣♥♠•]/g, '').trim();
}

export function playComboSfx(comboType: ComboType, comboLabel: string, wasBomb: boolean): void {
  if (isSoundMuted()) return;
  playCardSlapSfx();
  if (comboType === 'single') return;

  const ctx = getAudioContext();
  if (ctx) {
    if (wasBomb || comboType === 'four-of-a-kind' || comboType === 'straight-flush') {
      // Dramatic low boom + bright brass-like stab
      playTone(ctx, 110, 0, 0.35, 'sawtooth', 0.16);
      playTone(ctx, 65.41, 0.03, 0.4, 'sine', 0.22);
      playTone(ctx, 523.25, 0.08, 0.26, 'triangle', 0.12);
      playTone(ctx, 659.25, 0.14, 0.3, 'triangle', 0.12);
      playTone(ctx, 783.99, 0.2, 0.36, 'triangle', 0.13);
    } else if (comboType === 'full-house' || comboType === 'flush' || comboType === 'straight') {
      playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.11); // C5
      playTone(ctx, 659.25, 0.08, 0.16, 'triangle', 0.12); // E5
      playTone(ctx, 783.99, 0.16, 0.22, 'triangle', 0.13); // G5
      playTone(ctx, 1046.5, 0.24, 0.3, 'triangle', 0.12); // C6
    } else {
      // Pair / Tris crisp rising chime
      playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.1);
      playTone(ctx, 659.25, 0.07, 0.18, 'triangle', 0.11);
    }
  }

  speakCallout(toSpokenLabel(comboType, comboLabel, wasBomb));
}

export function playEmoteSfx(): void {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 660, 0, 0.08, 'sine', 0.09);
  playTone(ctx, 990, 0.06, 0.12, 'triangle', 0.1);
}

export function playLowCardAlertSfx(): void {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 880, 0, 0.1, 'square', 0.06);
  playTone(ctx, 880, 0.14, 0.12, 'square', 0.06);
}

export function playFinishRankSfx(rank: number): void {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (rank === 1) {
    playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.1);
    playTone(ctx, 659.25, 0.08, 0.15, 'triangle', 0.11);
    playTone(ctx, 783.99, 0.16, 0.18, 'triangle', 0.12);
    playTone(ctx, 1046.5, 0.24, 0.28, 'triangle', 0.13);
    playTone(ctx, 1318.51, 0.32, 0.36, 'triangle', 0.11);
  } else if (rank === 2) {
    playTone(ctx, 587.33, 0, 0.14, 'triangle', 0.1);
    playTone(ctx, 739.99, 0.09, 0.16, 'triangle', 0.11);
    playTone(ctx, 880, 0.18, 0.26, 'triangle', 0.12);
  } else {
    playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.09);
    playTone(ctx, 783.99, 0.1, 0.24, 'triangle', 0.11);
  }
}
