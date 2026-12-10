import { SA_BRIEFING_DURATION } from '../engine/saBriefingTimeline';

// Synced procedural cinema-cut swooshes, footsteps, 4.48s impact slam, 5.25s padlock snap & 6.60s cliff drop
function playNoiseSwipe(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  dur: number,
  startFreq: number,
  endFreq: number,
  gainPeak: number
): void {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(startFreq, when);
  filter.frequency.exponentialRampToValueAtTime(endFreq, when + dur);
  filter.Q.setValueAtTime(1.6, when);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(gainPeak, when + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(when);
}

function playThud(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  startHz: number,
  endHz: number,
  dur: number,
  gainPeak: number
): void {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(startHz, when);
  osc.frequency.exponentialRampToValueAtTime(endHz, when + dur);

  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(gainPeak, when + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  osc.connect(g);
  g.connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

interface CueEvent {
  id: string;
  time: number;
  fire: (ctx: BaseAudioContext, dest: AudioNode, when: number) => void;
}

const BRIEFING_CUES: CueEvent[] = [
  // Shot 1: Tight tracking walk opener
  { id: 'w1', time: 0.12, fire: (c, d, w) => playThud(c, d, w, 155, 55, 0.055, 0.15) },
  { id: 'w2', time: 0.56, fire: (c, d, w) => playThud(c, d, w, 140, 52, 0.055, 0.14) },
  // Shot 2: Whip cut to macro podium
  { id: 'cut1', time: 1.05, fire: (c, d, w) => playNoiseSwipe(c, d, w, 0.24, 900, 2400, 0.16) },
  // Shot 3: Vertical crane-UP swoosh into AGOA sky
  { id: 'crane1', time: 2.22, fire: (c, d, w) => playNoiseSwipe(c, d, w, 0.42, 420, 1950, 0.15) },
  // Shot 4: Hard action cut + rapid sprint steps -> 4.48s impact flash slam!
  { id: 'cut2', time: 3.35, fire: (c, d, w) => playNoiseSwipe(c, d, w, 0.22, 2200, 700, 0.16) },
  { id: 'run1', time: 3.68, fire: (c, d, w) => playThud(c, d, w, 190, 78, 0.045, 0.13) },
  { id: 'run2', time: 3.96, fire: (c, d, w) => playThud(c, d, w, 205, 82, 0.045, 0.14) },
  { id: 'run3', time: 4.24, fire: (c, d, w) => playThud(c, d, w, 220, 88, 0.045, 0.15) },
  {
    id: 'impact',
    time: 4.48,
    fire: (c, d, w) => {
      playThud(c, d, w, 150, 32, 0.22, 0.42);
      playNoiseSwipe(c, d, w, 0.14, 1400, 480, 0.26);
    },
  },
  // Shot 5: Monumental Padlock slam + metallic snap
  { id: 'lockSlam', time: 5.26, fire: (c, d, w) => playThud(c, d, w, 118, 36, 0.16, 0.30) },
  { id: 'lockClick', time: 5.44, fire: (c, d, w) => playThud(c, d, w, 1180, 460, 0.055, 0.20) },
  // Shot 6: Mayor macro -> R9.5B cliff drop + rising crane pullback
  {
    id: 'boulderDrop',
    time: 6.76,
    fire: (c, d, w) => {
      playThud(c, d, w, 92, 24, 0.32, 0.44);
      playNoiseSwipe(c, d, w + 0.02, 0.22, 680, 260, 0.18);
    },
  },
  { id: 'crane2', time: 7.05, fire: (c, d, w) => playNoiseSwipe(c, d, w, 0.55, 340, 1150, 0.12) },
  // Shot 7: Whip-cut to Worm's-Eye Metro Centre + marching steps
  { id: 'cut3', time: 8.35, fire: (c, d, w) => playNoiseSwipe(c, d, w, 0.26, 2100, 620, 0.18) },
  { id: 'm1', time: 8.85, fire: (c, d, w) => playThud(c, d, w, 165, 62, 0.05, 0.12) },
  { id: 'm2', time: 9.35, fire: (c, d, w) => playThud(c, d, w, 150, 58, 0.05, 0.12) },
];

export class SaBriefingSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = -1;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0.0001 : 0.85;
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
      ((timeSec % SA_BRIEFING_DURATION) + SA_BRIEFING_DURATION) %
      SA_BRIEFING_DURATION;
    if (this.lastT > t + 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    for (const cue of BRIEFING_CUES) {
      if (!this.fired.has(cue.id) && t >= cue.time && t <= cue.time + 0.14) {
        this.fired.add(cue.id);
        cue.fire(ctx, this.masterGain, ctx.currentTime);
      }
    }
  }
}

export async function renderSaBriefingOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = SA_BRIEFING_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);

  for (let loop = 0; loop < loops; loop++) {
    const base = loop * SA_BRIEFING_DURATION;
    for (const cue of BRIEFING_CUES) {
      const when = base + cue.time;
      if (when < totalSec - 0.05) {
        cue.fire(offline, master, when);
      }
    }
  }

  return offline.startRendering();
}
