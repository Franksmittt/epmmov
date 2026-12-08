import { ANY_CASE_DURATION } from '../engine/anyCaseTimeline';

interface ScheduledAnyCaseCue {
  id: string;
  time: number;
  kind:
    | 'portal-chime'
    | 'cool-pad'
    | 'flip-whoosh'
    | 'warm-pad'
    | 'isolate-glide'
    | 'charge-shimmer'
    | 'arrow-snap'
    | 'sub-riser';
}

const ANY_CASE_CUES: ScheduledAnyCaseCue[] = [
  { id: 'c0', time: 0.0, kind: 'portal-chime' },
  { id: 'c1', time: 0.55, kind: 'cool-pad' },
  { id: 'c2', time: 1.42, kind: 'flip-whoosh' },
  { id: 'c3', time: 2.02, kind: 'warm-pad' },
  { id: 'c4', time: 2.82, kind: 'isolate-glide' },
  { id: 'c5', time: 3.62, kind: 'charge-shimmer' },
  { id: 'c6', time: 4.167, kind: 'arrow-snap' },
  { id: 'c7', time: 4.38, kind: 'sub-riser' },
];

function createNoiseBuffer(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.max(1, Math.floor(sr * seconds));
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  let seed = 31337;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function triggerCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  kind: ScheduledAnyCaseCue['kind'],
  when: number,
  noiseBuf: AudioBuffer
) {
  const t = Math.max(ctx.currentTime, when);

  if (kind === 'portal-chime') {
    // Deep warm sub-bass bloom (72Hz -> 55Hz) + 3.8kHz & 8.3kHz crystalline shimmer
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(84, t);
    sub.frequency.exponentialRampToValueAtTime(52, t + 0.55);
    subGain.gain.setValueAtTime(0.0001, t);
    subGain.gain.linearRampToValueAtTime(0.32, t + 0.04);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
    sub.connect(subGain).connect(dest);
    sub.start(t);
    sub.stop(t + 0.68);

    const chimeFreqs = [1895, 3790, 5685];
    chimeFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.02);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t + 0.42);
      g.gain.setValueAtTime(0.0001, t + idx * 0.02);
      g.gain.linearRampToValueAtTime(0.055 / (idx + 1), t + idx * 0.02 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      osc.connect(g).connect(dest);
      osc.start(t + idx * 0.02);
      osc.stop(t + 0.5);
    });

    // Crisp airy portal whoosh
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3600, t);
    bp.frequency.exponentialRampToValueAtTime(620, t + 0.48);
    bp.Q.value = 1.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.11, t + 0.05);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
    src.connect(bp).connect(ng).connect(dest);
    src.start(t);
    src.stop(t + 0.55);
  } else if (kind === 'cool-pad') {
    // Airy dark harmonic pad (~474 Hz A#4 + 947 Hz octave + warm 118 Hz foundation)
    [118.5, 237, 474, 711].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(950, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.1 : 0.032 / (idx * 0.7), t + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);
      osc.connect(lp).connect(g).connect(dest);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  } else if (kind === 'flip-whoosh') {
    // Resonant 3D carousel yaw whoosh (237-301 Hz peak) + smooth sub sweep
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(145, t);
    sub.frequency.exponentialRampToValueAtTime(240, t + 0.18);
    sub.frequency.exponentialRampToValueAtTime(88, t + 0.56);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.linearRampToValueAtTime(0.24, t + 0.16);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
    sub.connect(sg).connect(dest);
    sub.start(t);
    sub.stop(t + 0.65);

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(180, t);
    bp.frequency.exponentialRampToValueAtTime(860, t + 0.22);
    bp.frequency.exponentialRampToValueAtTime(240, t + 0.56);
    bp.Q.value = 2.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.linearRampToValueAtTime(0.18, t + 0.18);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    src.connect(bp).connect(ng).connect(dest);
    src.start(t);
    src.stop(t + 0.62);
  } else if (kind === 'warm-pad') {
    // Warm harmonic pad (~199 Hz, 581 Hz, 797 Hz)
    [149, 298, 581, 797].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.1 : 0.028, t + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.82);
      osc.connect(lp).connect(g).connect(dest);
      osc.start(t);
      osc.stop(t + 0.85);
    });
  } else if (kind === 'isolate-glide') {
    // Deep velvet sub-glide (~409-452 Hz + warm 95 Hz) as ... tile glides to center
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(115, t);
    sub.frequency.exponentialRampToValueAtTime(74, t + 0.65);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.linearRampToValueAtTime(0.2, t + 0.14);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
    sub.connect(sg).connect(dest);
    sub.start(t);
    sub.stop(t + 0.75);

    const tone = ctx.createOscillator();
    const tg = ctx.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(452, t);
    tone.frequency.exponentialRampToValueAtTime(301, t + 0.58);
    tg.gain.setValueAtTime(0.0001, t);
    tg.gain.linearRampToValueAtTime(0.045, t + 0.16);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
    tone.connect(tg).connect(dest);
    tone.start(t);
    tone.stop(t + 0.65);
  } else if (kind === 'charge-shimmer') {
    // Rising glassy charge as aura shifts blue -> indigo -> electric violet
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(301, t);
    osc1.frequency.exponentialRampToValueAtTime(602, t + 0.54);
    osc2.frequency.setValueAtTime(903, t);
    osc2.frequency.exponentialRampToValueAtTime(1806, t + 0.54);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.065, t + 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);
    osc1.connect(g).connect(dest);
    osc2.connect(g).connect(dest);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.6);
    osc2.stop(t + 0.6);
  } else if (kind === 'arrow-snap') {
    // Crisp glassy snap + crystalline shimmer right on f250 (... -> ↑)
    const click = ctx.createOscillator();
    const cg = ctx.createGain();
    click.type = 'sine';
    click.frequency.setValueAtTime(2400, t);
    click.frequency.exponentialRampToValueAtTime(720, t + 0.08);
    cg.gain.setValueAtTime(0.0001, t);
    cg.gain.linearRampToValueAtTime(0.11, t + 0.006);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    click.connect(cg).connect(dest);
    click.start(t);
    click.stop(t + 0.16);

    const bell = ctx.createOscillator();
    const bg = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(1420, t);
    bell.frequency.exponentialRampToValueAtTime(1440, t + 0.36);
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.linearRampToValueAtTime(0.05, t + 0.012);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    bell.connect(bg).connect(dest);
    bell.start(t);
    bell.stop(t + 0.4);
  } else if (kind === 'sub-riser') {
    // Deep 151Hz sub-riser building directly into the 4.82s portal release
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(68, t);
    sub.frequency.exponentialRampToValueAtTime(151, t + 0.38);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.linearRampToValueAtTime(0.28, t + 0.32);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
    sub.connect(sg).connect(dest);
    sub.start(t);
    sub.stop(t + 0.46);
  }
}

export class AnyCaseSoundEngine {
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
      this.noiseBuf = createNoiseBuffer(this.ctx, 1.0);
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

    const loopT = ((t % ANY_CASE_DURATION) + ANY_CASE_DURATION) % ANY_CASE_DURATION;
    if (this.lastT >= 0 && loopT < this.lastT - 0.25) {
      this.fired.clear();
    }
    this.lastT = loopT;

    for (const cue of ANY_CASE_CUES) {
      if (!this.fired.has(cue.id) && loopT >= cue.time && loopT <= cue.time + 0.14) {
        this.fired.add(cue.id);
        triggerCue(this.ctx, this.masterGain, cue.kind, this.ctx.currentTime, this.noiseBuf);
      }
    }
  }
}

export async function renderAnyCaseOfflineAudioBuffer(
  loops: number = 1,
  sampleRate: number = 44100
): Promise<AudioBuffer> {
  const totalDuration = ANY_CASE_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(sampleRate * totalDuration), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.88;
  master.connect(offline.destination);
  const noiseBuf = createNoiseBuffer(offline, 1.0);

  for (let loopIdx = 0; loopIdx < Math.max(1, loops); loopIdx++) {
    const baseOffset = loopIdx * ANY_CASE_DURATION;
    for (const cue of ANY_CASE_CUES) {
      const when = baseOffset + cue.time;
      if (when < totalDuration) {
        triggerCue(offline, master, cue.kind, when, noiseBuf);
      }
    }
  }

  return offline.startRendering();
}
