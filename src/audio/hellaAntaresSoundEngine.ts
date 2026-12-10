import { HELLA_ANTARES_DURATION } from '../engine/hellaAntaresTimeline';

// Procedural cinema sound design for Study 40: HELLA ANTARES 9" (14.00s)
// Timed directly to visual beats:
//   0.04s: Deep dark sub-bed & subtle 5700K harmonic
//   0.85s: Full-screen supernova explosion shockwave + crystalline scatter
//   2.75s: Rising gravitational collapse pull
//   3.68s: 1:1 optical flare impact revealing covered Antares 9"
//   5.25s: Smooth pneumatic hard-cover unclip whoosh
//   6.20s / 6.45s / 6.75s: Staggered 52-LED & twin projector relay ignitions
//   7.85s / 9.35s: Studio 3/4 & side-profile camera whip transitions
//  10.95s: Twin-pair split sub impact
//  11.75s: Dual 800m+ high-output 215W beam surge

interface TimedCue {
  id: string;
  time: number;
  trigger: (ctx: BaseAudioContext, dest: AudioNode, at: number) => void;
}

function triggerSubImpact(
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
  osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur * 0.88);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.04);
}

function triggerPad(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  freqs: number[],
  dur: number,
  gainVal: number
): void {
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = i % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.linearRampToValueAtTime(f * (i % 2 === 0 ? 1.003 : 0.997), t + dur);
    const amp = gainVal / Math.sqrt(freqs.length);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + dur * 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  });
}

function triggerFilteredSweep(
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
  const len = Math.max(1, Math.floor(sr * (dur + 0.08)));
  const buf = ctx.createBuffer(1, len, sr);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filt = ctx.createBiquadFilter();
  filt.type = 'bandpass';
  filt.Q.setValueAtTime(q, t);
  filt.frequency.setValueAtTime(fStart, t);
  filt.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + Math.min(0.04, dur * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  src.connect(filt);
  filt.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + dur + 0.04);
}

function triggerRelayClick(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  freq: number,
  gainVal: number
): void {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.45, t + 0.055);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.09);
}

const ANTARES_CUES: TimedCue[] = [
  {
    id: 'intro-terrain-bed',
    time: 0.03,
    trigger: (ctx, dest, t) => {
      triggerPad(ctx, dest, t, [65.41, 130.81, 196.0], 3.7, 0.12);
      triggerFilteredSweep(ctx, dest, t + 0.05, 1.15, 180, 680, 3.2, 0.06);
    },
  },
  {
    id: 'vortex-ring-sweep',
    time: 1.28,
    trigger: (ctx, dest, t) => {
      triggerFilteredSweep(ctx, dest, t, 1.12, 320, 1950, 2.8, 0.13);
      triggerPad(ctx, dest, t + 0.08, [196.0, 293.66, 440.0], 1.65, 0.085);
    },
  },
  {
    id: 'crystallize-swell',
    time: 2.52,
    trigger: (ctx, dest, t) => {
      triggerFilteredSweep(ctx, dest, t, 1.12, 260, 2650, 3.0, 0.14);
      triggerSubImpact(ctx, dest, t + 0.18, 92, 46, 0.95, 0.18);
    },
  },
  {
    id: 'optical-materialize',
    time: 3.66,
    trigger: (ctx, dest, t) => {
      triggerSubImpact(ctx, dest, t, 132, 34, 0.9, 0.36);
      triggerRelayClick(ctx, dest, t, 1180, 0.12);
      triggerPad(ctx, dest, t + 0.04, [110, 220, 329.63, 440], 2.2, 0.11);
    },
  },
  {
    id: 'cover-lift',
    time: 5.25,
    trigger: (ctx, dest, t) => {
      triggerFilteredSweep(ctx, dest, t, 0.55, 320, 1850, 2.2, 0.11);
      triggerRelayClick(ctx, dest, t + 0.02, 1320, 0.14);
    },
  },
  {
    id: 'led-stage-1',
    time: 6.2,
    trigger: (ctx, dest, t) => {
      triggerRelayClick(ctx, dest, t, 980, 0.16);
      triggerSubImpact(ctx, dest, t, 96, 48, 0.35, 0.18);
    },
  },
  {
    id: 'led-stage-2',
    time: 6.48,
    trigger: (ctx, dest, t) => {
      triggerRelayClick(ctx, dest, t, 1240, 0.16);
    },
  },
  {
    id: 'projector-punch',
    time: 6.75,
    trigger: (ctx, dest, t) => {
      triggerSubImpact(ctx, dest, t, 132, 36, 0.7, 0.34);
      triggerFilteredSweep(ctx, dest, t, 0.45, 1900, 520, 1.5, 0.12);
    },
  },
  {
    id: 'angle-whip-1',
    time: 7.85,
    trigger: (ctx, dest, t) => {
      triggerFilteredSweep(ctx, dest, t, 0.36, 260, 1600, 2.0, 0.12);
      triggerSubImpact(ctx, dest, t, 108, 42, 0.48, 0.24);
    },
  },
  {
    id: 'angle-whip-2',
    time: 9.35,
    trigger: (ctx, dest, t) => {
      triggerFilteredSweep(ctx, dest, t, 0.36, 1650, 280, 2.0, 0.12);
      triggerSubImpact(ctx, dest, t, 114, 40, 0.52, 0.26);
    },
  },
  {
    id: 'twin-split',
    time: 10.95,
    trigger: (ctx, dest, t) => {
      triggerSubImpact(ctx, dest, t, 120, 32, 0.72, 0.36);
      triggerFilteredSweep(ctx, dest, t, 0.48, 380, 1950, 1.8, 0.11);
    },
  },
  {
    id: 'beam-blast',
    time: 11.75,
    trigger: (ctx, dest, t) => {
      triggerSubImpact(ctx, dest, t, 144, 30, 1.35, 0.42);
      triggerFilteredSweep(ctx, dest, t, 1.15, 2400, 380, 1.1, 0.16);
      triggerPad(ctx, dest, t, [110, 164.81, 220, 440], 2.1, 0.14);
    },
  },
];

export class HellaAntaresSoundEngine {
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
      ((timeSec % HELLA_ANTARES_DURATION) + HELLA_ANTARES_DURATION) %
      HELLA_ANTARES_DURATION;
    if (this.lastT >= 0 && t < this.lastT - 0.5) {
      this.fired.clear();
    }
    const prevT = this.lastT < 0 ? Math.max(0, t - 0.05) : this.lastT;
    this.lastT = t;

    for (const cue of ANTARES_CUES) {
      if (!this.fired.has(cue.id) && cue.time >= prevT - 0.02 && cue.time <= t + 0.02) {
        this.fired.add(cue.id);
        cue.trigger(ctx, this.masterGain, ctx.currentTime);
      }
    }
  }
}

export async function renderHellaAntaresOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = HELLA_ANTARES_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.setValueAtTime(0.85, 0);
  master.connect(offline.destination);

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const offset = loop * HELLA_ANTARES_DURATION;
    for (const cue of ANTARES_CUES) {
      cue.trigger(offline, master, offset + cue.time);
    }
  }
  return offline.startRendering();
}
