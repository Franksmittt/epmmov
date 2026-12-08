import { RICO_SHOWCASE_DURATION } from '../engine/ricoShowcaseTimeline';

interface RicoCue {
  id: string;
  time: number;
  kind: 'tick' | 'zoom-in' | 'whip' | 'pop' | 'slam' | 'zoom-out' | 'pan-glide' | 'bass-hit';
}

// Clean Swiss editorial 120 BPM (0.50s beat) percussive UI + tactile design showcase score
const RICO_CUES: RicoCue[] = [
  { id: 'r0', time: 0.0, kind: 'bass-hit' },
  { id: 'r1', time: 0.2, kind: 'zoom-in' },
  { id: 'r2', time: 0.5, kind: 'tick' },
  { id: 'r3', time: 0.96, kind: 'bass-hit' },
  { id: 'r4', time: 1.56, kind: 'whip' },
  { id: 'r5', time: 1.95, kind: 'pop' },
  { id: 'r6', time: 2.5, kind: 'tick' },
  { id: 'r7', time: 3.0, kind: 'tick' },
  { id: 'r8', time: 3.58, kind: 'whip' },
  { id: 'r9', time: 3.95, kind: 'bass-hit' },
  { id: 'r10', time: 4.45, kind: 'tick' },
  { id: 'r11', time: 4.82, kind: 'whip' },
  { id: 'r12', time: 5.05, kind: 'slam' },
  { id: 'r13', time: 5.5, kind: 'tick' },
  { id: 'r14', time: 6.0, kind: 'tick' },
  { id: 'r15', time: 6.68, kind: 'zoom-out' },
  { id: 'r16', time: 7.25, kind: 'tick' },
  { id: 'r17', time: 7.78, kind: 'pan-glide' },
  { id: 'r18', time: 8.5, kind: 'bass-hit' },
  { id: 'r19', time: 9.25, kind: 'tick' },
];

function createNoise(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.max(1, Math.floor(sr * seconds));
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  let seed = 88081;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function playCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  kind: RicoCue['kind'],
  when: number,
  noise: AudioBuffer
) {
  const t = Math.max(ctx.currentTime, when);

  if (kind === 'tick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650, t);
    osc.frequency.exponentialRampToValueAtTime(480, t + 0.032);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.075, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    osc.connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + 0.05);
  } else if (kind === 'bass-hit') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.24);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + 0.3);
  } else if (kind === 'slam') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.32);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.34, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    osc.connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + 0.38);

    const src = ctx.createBufferSource();
    src.buffer = noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(1200, t);
    hp.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.linearRampToValueAtTime(0.12, t + 0.005);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    src.connect(hp).connect(ng).connect(dest);
    src.start(t);
    src.stop(t + 0.14);
  } else if (kind === 'pop') {
    // Crisp iMessage / WhatsApp glassy bubble pop
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(1180, t + 0.055);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + 0.12);
  } else if (kind === 'whip' || kind === 'zoom-in' || kind === 'zoom-out' || kind === 'pan-glide') {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const dur = kind === 'pan-glide' ? 0.65 : kind === 'whip' ? 0.32 : 0.48;
    const fStart = kind === 'zoom-out' ? 1400 : 280;
    const fPeak = kind === 'zoom-in' ? 1800 : 1100;
    const fEnd = kind === 'zoom-out' ? 240 : 380;
    bp.frequency.setValueAtTime(fStart, t);
    bp.frequency.exponentialRampToValueAtTime(fPeak, t + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
    bp.Q.value = 2.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.linearRampToValueAtTime(0.14, t + dur * 0.42);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(ng).connect(dest);
    src.start(t);
    src.stop(t + dur + 0.04);
  }
}

export class RicoShowcaseSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = -1;

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoise(this.ctx, 1.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents() {
    this.fired.clear();
    this.lastT = -1;
  }

  public update(t: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain || !this.noiseBuf) return;

    const loopT = ((t % RICO_SHOWCASE_DURATION) + RICO_SHOWCASE_DURATION) % RICO_SHOWCASE_DURATION;
    if (this.lastT >= 0 && loopT < this.lastT - 0.3) {
      this.fired.clear();
    }
    this.lastT = loopT;

    for (const cue of RICO_CUES) {
      if (!this.fired.has(cue.id) && loopT >= cue.time && loopT <= cue.time + 0.14) {
        this.fired.add(cue.id);
        playCue(this.ctx, this.masterGain, cue.kind, this.ctx.currentTime, this.noiseBuf);
      }
    }
  }
}

export async function renderRicoShowcaseOfflineAudioBuffer(
  loops: number = 1,
  sampleRate: number = 44100
): Promise<AudioBuffer> {
  const totalDuration = RICO_SHOWCASE_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(sampleRate * totalDuration), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);
  const noiseBuf = createNoise(offline, 1.0);

  for (let loopIdx = 0; loopIdx < Math.max(1, loops); loopIdx++) {
    const baseOffset = loopIdx * RICO_SHOWCASE_DURATION;
    for (const cue of RICO_CUES) {
      const when = baseOffset + cue.time;
      if (when < totalDuration) {
        playCue(offline, master, cue.kind, when, noiseBuf);
      }
    }
  }

  return offline.startRendering();
}
