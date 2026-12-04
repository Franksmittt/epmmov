/**
 * Procedural Kinetic Shutter, Aperture Click & Warm Bass Pulse Sound Engine
 * Synced to Project 22: Krugersdorp Painting — Dual-Arrow Split (11.00s · 120 BPM).
 * Frame-locked event score crafted for the silent editorial reference: mechanical dial
 * ticks on the asterisk morph, pneumatic shutter whooshes on every 0px vertical pinch,
 * woodblock clicks on diagonal arrow polarity flips, and a warm chord outro resolve.
 */
import { KDP_ARROWS_DURATION } from '../engine/kdpArrowsTimeline';

type ArrowsHitKind = 'tick' | 'whoosh' | 'kick' | 'chord';

interface ArrowsScoreHit {
  key: string;
  time: number;
  kind: ArrowsHitKind;
  freq?: number;
  endFreq?: number;
  freqs?: number[];
  dur?: number;
  gain?: number;
}

const SCORE: ArrowsScoreHit[] = [
  // Asterisk split & Hero square bloom
  { key: 'ast-split', time: 0.53, kind: 'tick', freq: 1180, gain: 0.22 },
  { key: 'open-1-k', time: 0.83, kind: 'kick', freq: 58, gain: 0.36 },
  { key: 'open-1-w', time: 0.83, kind: 'whoosh', dur: 0.32, freq: 500, endFreq: 1900, gain: 0.15 },
  { key: 'pulse-1', time: 1.45, kind: 'tick', freq: 880, gain: 0.08 },

  // Pinch 1 & Polarity Flip -> Before/After Split
  { key: 'p1-w', time: 2.15, kind: 'whoosh', dur: 0.28, freq: 1700, endFreq: 480, gain: 0.15 },
  { key: 'f1-t', time: 2.43, kind: 'tick', freq: 1480, gain: 0.26 },
  { key: 'f1-k', time: 2.43, kind: 'kick', freq: 62, gain: 0.35 },
  { key: 'pulse-2', time: 3.15, kind: 'tick', freq: 880, gain: 0.08 },

  // Pinch 2 & Polarity Flip -> Hydro/Spray Split
  { key: 'p2-w', time: 3.75, kind: 'whoosh', dur: 0.28, freq: 1750, endFreq: 480, gain: 0.15 },
  { key: 'f2-t', time: 4.03, kind: 'tick', freq: 1680, gain: 0.26 },
  { key: 'f2-k', time: 4.03, kind: 'kick', freq: 65, gain: 0.35 },
  { key: 'pulse-3', time: 4.75, kind: 'tick', freq: 880, gain: 0.08 },

  // Pinch 3 + Width Narrowing -> Portrait Pillar Split
  { key: 'p3-w', time: 5.33, kind: 'whoosh', dur: 0.32, freq: 1950, endFreq: 560, gain: 0.17 },
  { key: 'f3-t', time: 5.63, kind: 'tick', freq: 1920, gain: 0.26 },
  { key: 'f3-k', time: 5.63, kind: 'kick', freq: 55, gain: 0.38 },
  { key: 'pulse-4', time: 6.35, kind: 'tick', freq: 880, gain: 0.08 },

  // 2D Implosion -> Asterisk Re-Fusion
  { key: 'imp-w', time: 6.95, kind: 'whoosh', dur: 0.42, freq: 1600, endFreq: 380, gain: 0.14 },
  { key: 'fuse-t', time: 7.62, kind: 'tick', freq: 1320, gain: 0.24 },

  // Official KDP Arrow-Bracket Outro & Loop Close
  { key: 'out-k', time: 8.08, kind: 'kick', freq: 52, gain: 0.34 },
  { key: 'out-w', time: 8.08, kind: 'whoosh', dur: 0.36, freq: 480, endFreq: 1650, gain: 0.14 },
  {
    key: 'out-ch',
    time: 8.12,
    kind: 'chord',
    freqs: [196.0, 246.94, 293.66, 392.0],
    dur: 2.35,
    gain: 0.09,
  },
  { key: 'loop-w', time: 10.3, kind: 'whoosh', dur: 0.38, freq: 1450, endFreq: 420, gain: 0.12 },
  { key: 'loop-t', time: 10.72, kind: 'tick', freq: 1180, gain: 0.2 },
];

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.6): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(1, len, sr);
  const ch = buf.getChannelData(0);
  let seed = 9187;
  for (let i = 0; i < len; i++) {
    seed = (seed * 16807) % 2147483647;
    ch[i] = ((seed - 1) / 2147483646) * 2 - 1;
  }
  return buf;
}

function triggerHit(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  hit: ArrowsScoreHit,
  when: number
): void {
  if (hit.kind === 'tick') {
    const f = hit.freq ?? 1280;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, when);
    osc.frequency.exponentialRampToValueAtTime(f * 0.48, when + 0.045);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(hit.gain ?? 0.22, when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.055);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 0.07);
    return;
  }

  if (hit.kind === 'whoosh') {
    const dur = hit.dur ?? 0.32;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(hit.freq ?? 1600, when);
    bp.frequency.exponentialRampToValueAtTime(hit.endFreq ?? 440, when + dur);
    bp.Q.setValueAtTime(1.8, when);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(hit.gain ?? 0.15, when + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp).connect(g).connect(dest);
    src.start(when);
    src.stop(when + dur + 0.03);
    return;
  }

  if (hit.kind === 'kick') {
    const pitch = hit.freq ?? 60;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, when);
    osc.frequency.exponentialRampToValueAtTime(pitch, when + 0.06);
    osc.frequency.exponentialRampToValueAtTime(38, when + 0.32);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(hit.gain ?? 0.34, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.34);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 0.38);
    return;
  }

  if (hit.kind === 'chord') {
    const dur = hit.dur ?? 2.3;
    const freqs = hit.freqs ?? [196.0, 246.94, 293.66, 392.0];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, when);
    lp.frequency.exponentialRampToValueAtTime(520, when + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(hit.gain ?? 0.09, when + 0.14);
    g.gain.setValueAtTime((hit.gain ?? 0.09) * 0.85, when + dur * 0.62);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    lp.connect(g).connect(dest);

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, when);
      osc.connect(lp);
      osc.start(when);
      osc.stop(when + dur + 0.04);
    }
  }
}

export class KdpArrowsSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = -1;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.82;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.6);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.ensureContext();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.82, this.ctx.currentTime, 0.02);
    }
  }

  resetEvents() {
    this.fired.clear();
    this.lastT = -1;
  }

  update(timeSec: number, isPlaying: boolean) {
    if (this.muted || !isPlaying) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain || !this.noiseBuf) return;

    const t = ((timeSec % KDP_ARROWS_DURATION) + KDP_ARROWS_DURATION) % KDP_ARROWS_DURATION;
    if (this.lastT > t + 0.4) {
      this.fired.clear();
    }
    this.lastT = t;

    for (const hit of SCORE) {
      if (hit.time <= t && t - hit.time < 0.14 && !this.fired.has(hit.key)) {
        this.fired.add(hit.key);
        triggerHit(this.ctx, this.masterGain, this.noiseBuf, hit, this.ctx.currentTime);
      }
    }
  }
}

export async function renderKdpArrowsOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const totalDur = KDP_ARROWS_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.84;
  master.connect(offline.destination);
  const noiseBuf = createNoiseBuffer(offline, 0.6);

  for (let l = 0; l < loops; l++) {
    const base = l * KDP_ARROWS_DURATION;
    for (const hit of SCORE) {
      const when = base + hit.time;
      if (when < totalDur - 0.02) {
        triggerHit(offline, master, noiseBuf, hit, when);
      }
    }
  }
  return offline.startRendering();
}
