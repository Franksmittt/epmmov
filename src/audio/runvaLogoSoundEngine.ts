import { RUNVA_LOGO_DURATION } from '../engine/runvaLogoTimeline';

function makeNoiseBuffer(ctx: BaseAudioContext, seconds = 1.6): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 0x52554e56; // "RUNV"
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function playClickAt(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  t: number,
  gainPeak = 0.28,
  freq = 2600,
  dur = 0.045
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(freq, t);
  bp.Q.setValueAtTime(2.6, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainPeak, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp);
  bp.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + dur + 0.02);
}

function playSubBoomAt(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  startHz = 128,
  endHz = 36,
  gainPeak = 0.44,
  dur = 0.42
): void {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startHz, t);
  osc.frequency.exponentialRampToValueAtTime(endHz, t + dur * 0.72);

  const osc2 = ctx.createOscillator();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(startHz * 0.5, t);
  osc2.frequency.exponentialRampToValueAtTime(endHz * 0.85, t + dur * 0.7);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(260, t);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainPeak, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  osc.connect(lp);
  osc2.connect(lp);
  lp.connect(g);
  g.connect(dest);
  osc.start(t);
  osc2.start(t);
  osc.stop(t + dur + 0.03);
  osc2.stop(t + dur + 0.03);
}

function playWhooshAt(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  t: number,
  dur: number,
  fromHz: number,
  toHz: number,
  gainPeak = 0.24
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(2.0, t);
  bp.frequency.setValueAtTime(fromHz, t);
  bp.frequency.exponentialRampToValueAtTime(toHz, t + dur * 0.82);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainPeak, t + dur * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  src.connect(bp);
  bp.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + dur + 0.03);
}

function playGlitchSliceAt(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  dur = 0.08,
  freq = 1450,
  gainPeak = 0.22
): void {
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.setValueAtTime(freq * 1.48, t + dur * 0.35);
  osc.frequency.setValueAtTime(freq * 0.72, t + dur * 0.7);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(freq * 1.15, t);
  bp.Q.setValueAtTime(3.2, t);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainPeak, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  osc.connect(bp);
  bp.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function playLockChordAt(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  dur = 1.1,
  gainPeak = 0.11
): void {
  const freqs = [220, 329.63, 440, 659.25];
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f, t);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1900, t);
    lp.frequency.exponentialRampToValueAtTime(380, t + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainPeak / (1 + idx * 0.45), t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(lp);
    lp.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  });
}

interface CueEvent {
  id: string;
  time: number;
  fire: (ctx: BaseAudioContext, dest: AudioNode, noise: AudioBuffer, t: number) => void;
}

const RUNVA_LOGO_CUES: CueEvent[] = [
  // 0.00s: Flash click + initial shrink air
  { id: 'c00', time: 0.01, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.30, 2900, 0.055) },
  { id: 'c01', time: 0.04, fire: (c, d, n, t) => playWhooshAt(c, d, n, t, 0.42, 1600, 320, 0.16) },
  // 0.56s: Sub-boom as tile locks into diagonal bar & stretches up-right
  { id: 'c02', time: 0.56, fire: (c, d, _n, t) => playSubBoomAt(c, d, t, 138, 38, 0.46, 0.44) },
  { id: 'c03', time: 0.68, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.18, 1200, 0.04) },
  // 1.16s: Fast downward diagonal speed-line whoosh
  { id: 'c04', time: 1.16, fire: (c, d, n, t) => playWhooshAt(c, d, n, t, 0.24, 340, 2400, 0.32) },
  // 1.40s & 1.53s: Polarity-invert strobe slam + R monogram piece flicker
  {
    id: 'c05',
    time: 1.4,
    fire: (c, d, n, t) => {
      playSubBoomAt(c, d, t, 150, 34, 0.5, 0.46);
      playClickAt(c, d, n, t, 0.34, 2100, 0.06);
    },
  },
  { id: 'c06', time: 1.47, fire: (c, d, _n, t) => playGlitchSliceAt(c, d, t, 0.06, 1180, 0.18) },
  {
    id: 'c07',
    time: 1.53,
    fire: (c, d, n, t) => {
      playClickAt(c, d, n, t, 0.34, 2400, 0.06);
      playGlitchSliceAt(c, d, t + 0.015, 0.08, 1620, 0.22);
    },
  },
  { id: 'c08', time: 1.63, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.2, 1850, 0.04) },
  { id: 'c09', time: 1.72, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.18, 2250, 0.035) },
  // 2.15s: Snappy scale-down into dramatic silence pocket (2.45–2.90s)
  {
    id: 'c10',
    time: 2.14,
    fire: (c, d, n, t) => {
      playClickAt(c, d, n, t, 0.24, 1500, 0.05);
      playWhooshAt(c, d, n, t, 0.2, 1800, 420, 0.2);
      playSubBoomAt(c, d, t, 95, 42, 0.24, 0.2);
    },
  },
  // 2.92s: Satellite projectile acceleration streak from left
  { id: 'c11', time: 2.92, fire: (c, d, n, t) => playWhooshAt(c, d, n, t, 0.22, 300, 3200, 0.34) },
  // 3.13s: LOUDEST IMPACT — Slice-glitch assembly of R·u·n·v·a
  {
    id: 'c12',
    time: 3.13,
    fire: (c, d, n, t) => {
      playSubBoomAt(c, d, t, 165, 32, 0.56, 0.55);
      playClickAt(c, d, n, t, 0.38, 2700, 0.065);
    },
  },
  { id: 'c13', time: 3.2, fire: (c, d, _n, t) => playGlitchSliceAt(c, d, t, 0.075, 1340, 0.24) },
  { id: 'c14', time: 3.32, fire: (c, d, _n, t) => playGlitchSliceAt(c, d, t, 0.07, 1780, 0.22) },
  { id: 'c15', time: 3.43, fire: (c, d, _n, t) => playGlitchSliceAt(c, d, t, 0.085, 960, 0.26) },
  // 3.57s–3.70s: 2-frame polarity-invert LOCK + metallic shimmer tail
  {
    id: 'c16',
    time: 3.57,
    fire: (c, d, n, t) => {
      playSubBoomAt(c, d, t, 132, 36, 0.48, 0.65);
      playClickAt(c, d, n, t, 0.32, 2200, 0.055);
      playLockChordAt(c, d, t + 0.03, 1.15, 0.11);
    },
  },
  { id: 'c17', time: 3.7, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.2, 3100, 0.045) },
  // 5.50s & 5.95s: High-freq digital micro-sparks before exit
  { id: 'c18', time: 5.5, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.11, 6100, 0.025) },
  { id: 'c19', time: 5.95, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.13, 6600, 0.03) },
  // 6.10s–6.90s: Reverse slice collapse, R zoom, & final twin invert strobes
  { id: 'c20', time: 6.1, fire: (c, d, _n, t) => playGlitchSliceAt(c, d, t, 0.08, 2100, 0.2) },
  { id: 'c21', time: 6.27, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.26, 2600, 0.045) },
  { id: 'c22', time: 6.32, fire: (c, d, _n, t) => playGlitchSliceAt(c, d, t, 0.075, 1520, 0.22) },
  { id: 'c23', time: 6.39, fire: (c, d, _n, t) => playSubBoomAt(c, d, t, 120, 40, 0.34, 0.3) },
  { id: 'c24', time: 6.48, fire: (c, d, n, t) => playWhooshAt(c, d, n, t, 0.42, 420, 2900, 0.26) },
  { id: 'c25', time: 6.77, fire: (c, d, n, t) => playClickAt(c, d, n, t, 0.32, 2800, 0.055) },
  {
    id: 'c26',
    time: 6.9,
    fire: (c, d, n, t) => {
      playClickAt(c, d, n, t, 0.34, 3400, 0.05);
      playSubBoomAt(c, d, t, 110, 34, 0.32, 0.25);
    },
  },
];

export class RunvaLogoSoundEngine {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastT = -1;
  private firedEvents = new Set<string>();

  public init(): void {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.bus = this.ctx.createGain();
      this.bus.gain.value = 1.0;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.62;
      this.bus.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.noiseBuf = makeNoiseBuffer(this.ctx, 1.6);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (!mute) this.init();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(mute ? 0 : 0.62, this.ctx.currentTime, 0.025);
    }
  }

  public resetEvents(): void {
    this.firedEvents.clear();
    this.lastT = -1;
  }

  public update(t: number, isPlaying: boolean): void {
    if (!isPlaying || this.muted || !this.ctx || !this.bus || !this.noiseBuf) {
      this.lastT = t;
      return;
    }

    const modT = ((t % RUNVA_LOGO_DURATION) + RUNVA_LOGO_DURATION) % RUNVA_LOGO_DURATION;
    if (this.lastT > modT + 0.5 || this.lastT < 0) {
      this.firedEvents.clear();
    }

    const now = this.ctx.currentTime + 0.005;
    for (const cue of RUNVA_LOGO_CUES) {
      if (this.firedEvents.has(cue.id)) continue;
      if (modT >= cue.time && modT < cue.time + 0.16) {
        this.firedEvents.add(cue.id);
        cue.fire(this.ctx, this.bus, this.noiseBuf, now);
      }
    }

    this.lastT = modT;
  }
}

export async function renderRunvaLogoOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = RUNVA_LOGO_DURATION * Math.max(1, loops);
  const frameCount = Math.ceil(totalSec * sampleRate);
  const offline = new OfflineAudioContext(2, frameCount, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.68;
  master.connect(offline.destination);
  const noiseBuf = makeNoiseBuffer(offline, 1.6);

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const base = loop * RUNVA_LOGO_DURATION;
    for (const cue of RUNVA_LOGO_CUES) {
      cue.fire(offline, master, noiseBuf, base + cue.time);
    }
  }

  return offline.startRendering();
}
