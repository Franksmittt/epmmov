import { ALINE_DESTINY_DURATION } from '../engine/alineDestinyTimeline';

// Tactile studio soundscape & transition SFX for Study 38: Team A-Line DESTINY (BKMF)
// 14.50s (Intro + 3 Main Scenes — clean hold at 14.50s ready for the user's own outro)
//   0.06s: Obsidian spec intro sub-swell + crisp digital spec ticks
//   2.50s: Architectural vertical shutter inversion wipe (Black → Gallery White)
//   2.86s: Ink illustration weighted studio landing thud
//   3.60s: Diagonal diamond-cut laser beam sweep (Ink Drawing → Real BKMF Photo)
//   6.72s: Swiss Brutalist wall lock impact
//   7.88s: Blueprint X-ray radial scan pulse across split 5-spokes
//  10.56s: Hub-locked ink flash + aperture iris street reveal drop
//  12.05s: Subtle diamond-cut rim glint shimmer

interface TimedCue {
  id: string;
  time: number;
  trigger: (ctx: BaseAudioContext, dest: AudioNode, at: number) => void;
}

function triggerSubHit(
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
  osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur * 0.85);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

function triggerTick(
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
  osc.frequency.exponentialRampToValueAtTime(freq * 0.45, t + 0.035);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.06);
}

function triggerSweep(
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
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(q, t);
  filter.frequency.setValueAtTime(fStart, t);
  filter.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainVal, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + dur + 0.05);
}

function triggerMetallicShimmer(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  dur: number,
  baseFreq: number,
  gainVal: number
): void {
  const partials = [1, 1.5, 2.02, 2.98];
  partials.forEach((mult, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(baseFreq * mult * 0.92, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * mult * 1.12, t + dur);

    const amp = gainVal / (idx + 1.15);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + dur * 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  });
}

const STUDIO_CUES: TimedCue[] = [
  {
    id: 'intro-swell',
    time: 0.06,
    trigger: (ctx, dest, t) => {
      triggerSubHit(ctx, dest, t, 86, 36, 0.75, 0.24);
      triggerSweep(ctx, dest, t + 0.04, 1.35, 220, 1250, 2.6, 0.065);
    },
  },
  { id: 'intro-tick-1', time: 0.42, trigger: (ctx, dest, t) => triggerTick(ctx, dest, t, 1950, 0.055) },
  { id: 'intro-tick-2', time: 0.76, trigger: (ctx, dest, t) => triggerTick(ctx, dest, t, 2280, 0.06) },
  { id: 'intro-tick-3', time: 1.12, trigger: (ctx, dest, t) => triggerTick(ctx, dest, t, 2550, 0.055) },
  { id: 'intro-scan', time: 1.35, trigger: (ctx, dest, t) => triggerMetallicShimmer(ctx, dest, t, 0.95, 580, 0.032) },
  {
    id: 'shutter-wipe',
    time: 2.48,
    trigger: (ctx, dest, t) => triggerSweep(ctx, dest, t, 0.46, 320, 3400, 1.8, 0.14),
  },
  {
    id: 'scene1-land',
    time: 2.86,
    trigger: (ctx, dest, t) => {
      triggerSubHit(ctx, dest, t, 132, 42, 0.48, 0.34);
      triggerTick(ctx, dest, t + 0.01, 1650, 0.08);
    },
  },
  {
    id: 'laser-morph',
    time: 3.58,
    trigger: (ctx, dest, t) => {
      triggerSweep(ctx, dest, t, 1.55, 640, 4200, 4.2, 0.11);
      triggerMetallicShimmer(ctx, dest, t + 0.04, 1.52, 460, 0.055);
    },
  },
  {
    id: 'laser-lock',
    time: 5.16,
    trigger: (ctx, dest, t) => {
      triggerTick(ctx, dest, t, 2850, 0.09);
      triggerSubHit(ctx, dest, t + 0.01, 96, 44, 0.32, 0.18);
    },
  },
  {
    id: 'swiss-pre',
    time: 6.48,
    trigger: (ctx, dest, t) => triggerSweep(ctx, dest, t, 0.34, 420, 2600, 1.9, 0.11),
  },
  {
    id: 'swiss-lock',
    time: 6.75,
    trigger: (ctx, dest, t) => {
      triggerSubHit(ctx, dest, t, 118, 38, 0.44, 0.3);
      triggerTick(ctx, dest, t + 0.08, 2100, 0.06);
    },
  },
  {
    id: 'xray-pulse',
    time: 7.88,
    trigger: (ctx, dest, t) => {
      triggerSweep(ctx, dest, t, 1.35, 900, 3600, 5.2, 0.085);
      triggerMetallicShimmer(ctx, dest, t + 0.04, 1.3, 620, 0.045);
    },
  },
  {
    id: 'match-pre',
    time: 10.22,
    trigger: (ctx, dest, t) => triggerSweep(ctx, dest, t, 0.42, 280, 2800, 2.2, 0.13),
  },
  {
    id: 'street-iris',
    time: 10.62,
    trigger: (ctx, dest, t) => {
      triggerTick(ctx, dest, t, 3100, 0.095);
      triggerSubHit(ctx, dest, t + 0.03, 146, 34, 0.72, 0.42);
      triggerSweep(ctx, dest, t + 0.05, 0.55, 1800, 380, 1.4, 0.09);
    },
  },
  {
    id: 'street-glint',
    time: 12.05,
    trigger: (ctx, dest, t) => triggerMetallicShimmer(ctx, dest, t, 1.15, 740, 0.036),
  },
];

export class AlineDestinySoundEngine {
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
      ((timeSec % ALINE_DESTINY_DURATION) + ALINE_DESTINY_DURATION) % ALINE_DESTINY_DURATION;
    if (this.lastT >= 0 && t < this.lastT - 0.5) {
      this.fired.clear();
    }
    const prevT = this.lastT < 0 ? Math.max(0, t - 0.05) : this.lastT;
    this.lastT = t;

    for (const cue of STUDIO_CUES) {
      if (!this.fired.has(cue.id) && cue.time >= prevT - 0.02 && cue.time <= t + 0.02) {
        this.fired.add(cue.id);
        cue.trigger(ctx, this.masterGain, ctx.currentTime);
      }
    }
  }
}

export async function renderAlineDestinyOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = ALINE_DESTINY_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.setValueAtTime(0.85, 0);
  master.connect(offline.destination);

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const offset = loop * ALINE_DESTINY_DURATION;
    for (const cue of STUDIO_CUES) {
      cue.trigger(offline, master, offset + cue.time);
    }
  }
  return offline.startRendering();
}
