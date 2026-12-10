import { ORBITAL_COLLAPSE_DURATION } from '../engine/orbitalCollapseTimeline';

// Ethereal ambient gravitational synth soundscape for Study 39: Orbital Collapse Loop (8.67s)
// Synchronized cleanly to the exact physical milestones:
//   0.00s: Deep meditative cosmic sub-pad
//   1.54s: Subtle velvet impact chime as final straggler merges into critical mass
//   2.68s: Deep supernova shockwave burst + glittering starfield harmonics
//   4.45s: Swirling Doppler binary merger whoosh
//   5.80s: Soft crystalline accretion pings as final moons plunge in

interface TimedCue {
  id: string;
  time: number;
  trigger: (ctx: BaseAudioContext, dest: AudioNode, at: number) => void;
}

function triggerSubDrop(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  fStart: number,
  fEnd: number,
  dur: number,
  gainVal: number
): void {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(fStart, t);
  osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur * 0.9);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.04);
}

function triggerEtherealChord(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  freqs: number[],
  dur: number,
  gainVal: number
): void {
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.linearRampToValueAtTime(f * (idx % 2 === 0 ? 1.004 : 0.996), t + dur);

    const amp = gainVal / Math.sqrt(freqs.length);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  });
}

function triggerNoiseBurst(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  dur: number,
  fStart: number,
  fEnd: number,
  q: number,
  gainVal: number
): void {
  const sr = ctx.sampleRate;
  const len = Math.max(1, Math.floor(sr * (dur + 0.1)));
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filt = ctx.createBiquadFilter();
  filt.type = 'bandpass';
  filt.Q.setValueAtTime(q, t);
  filt.frequency.setValueAtTime(fStart, t);
  filt.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  src.connect(filt);
  filt.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + dur + 0.05);
}

const ORBITAL_CUES: TimedCue[] = [
  {
    id: 'pad-open',
    time: 0.04,
    trigger: (ctx, dest, t) => triggerEtherealChord(ctx, dest, t, [110, 164.81, 220, 329.63], 2.65, 0.12),
  },
  {
    id: 'straggler-merge',
    time: 1.54,
    trigger: (ctx, dest, t) => {
      triggerSubDrop(ctx, dest, t, 96, 44, 0.55, 0.24);
      triggerEtherealChord(ctx, dest, t, [329.63, 440, 659.25], 1.05, 0.07);
    },
  },
  {
    id: 'supernova-boom',
    time: 2.68,
    trigger: (ctx, dest, t) => {
      triggerSubDrop(ctx, dest, t, 140, 30, 1.15, 0.42);
      triggerNoiseBurst(ctx, dest, t, 0.95, 2400, 260, 1.3, 0.16);
      triggerEtherealChord(ctx, dest, t + 0.08, [220, 329.63, 493.88, 659.25], 2.1, 0.11);
    },
  },
  {
    id: 'binary-slingshot',
    time: 4.35,
    trigger: (ctx, dest, t) => {
      triggerNoiseBurst(ctx, dest, t, 0.65, 320, 1450, 2.8, 0.085);
      triggerSubDrop(ctx, dest, t + 0.28, 112, 38, 0.6, 0.26);
    },
  },
  {
    id: 'moon-sweep',
    time: 5.55,
    trigger: (ctx, dest, t) => {
      triggerEtherealChord(ctx, dest, t, [146.83, 220, 293.66, 440], 2.95, 0.1);
    },
  },
  {
    id: 'late-chime',
    time: 6.75,
    trigger: (ctx, dest, t) => triggerSubDrop(ctx, dest, t, 88, 42, 0.42, 0.14),
  },
];

export class OrbitalCollapseSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = -1;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.02);
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
    }
  }

  public resetCycle(): void {
    this.fired.clear();
    this.lastT = -1;
  }

  public tick(timeSec: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t =
      ((timeSec % ORBITAL_COLLAPSE_DURATION) + ORBITAL_COLLAPSE_DURATION) %
      ORBITAL_COLLAPSE_DURATION;
    if (this.lastT >= 0 && t < this.lastT - 0.5) {
      this.fired.clear();
    }
    const prevT = this.lastT < 0 ? Math.max(0, t - 0.05) : this.lastT;
    this.lastT = t;

    for (const cue of ORBITAL_CUES) {
      if (!this.fired.has(cue.id) && cue.time >= prevT - 0.02 && cue.time <= t + 0.02) {
        this.fired.add(cue.id);
        cue.trigger(ctx, this.masterGain, ctx.currentTime);
      }
    }
  }
}

export async function renderOrbitalCollapseOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = ORBITAL_COLLAPSE_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.setValueAtTime(0.85, 0);
  master.connect(offline.destination);

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const offset = loop * ORBITAL_COLLAPSE_DURATION;
    for (const cue of ORBITAL_CUES) {
      cue.trigger(offline, master, offset + cue.time);
    }
  }
  return offline.startRendering();
}
