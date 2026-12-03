import {
  OFFROAD_BEATS,
  OFFROAD_DURATION,
  OFFROAD_ENDCARD_START,
} from '../engine/offroadTimeline';

type OffroadSoundEvent = {
  t: number;
  kind: 'chime' | 'key' | 'pill' | 'swell' | 'click' | 'stomp' | 'clap' | 'whoosh' | 'drop';
  pitch?: number;
  gain?: number;
};

function buildOffroadScore(): OffroadSoundEvent[] {
  const ev: OffroadSoundEvent[] = [];

  // Act 1: 6-Lug Hub & Compass Ignition
  ev.push({ t: 0.08, kind: 'chime', pitch: 880, gain: 0.45 });
  ev.push({ t: 0.62, kind: 'whoosh', gain: 0.65 });
  ev.push({ t: 0.64, kind: 'chime', pitch: 1174.66, gain: 0.5 });

  // Act 2: "Meet Boesman." mechanical keystrokes (1.62s -> 2.24s)
  for (let i = 0; i < 12; i++) {
    ev.push({ t: 1.62 + i * 0.052, kind: 'key', pitch: 1500 + (i % 4) * 180, gain: 0.35 });
  }

  // Act 3: LC79 Pill ignition lock
  ev.push({ t: 2.55, kind: 'pill', gain: 0.85 });
  ev.push({ t: 3.15, kind: 'whoosh', gain: 0.35 });

  // Act 4: Macro sweep swell + "Absolute Offroad" typing + Send button click
  ev.push({ t: 4.18, kind: 'swell', gain: 0.72 });
  for (let i = 0; i < 15; i++) {
    ev.push({ t: 4.96 + i * 0.062, kind: 'key', pitch: 1680 + (i % 5) * 140, gain: 0.32 });
  }
  ev.push({ t: 7.28, kind: 'click', gain: 0.96 });

  // Act 5: 6× Boesman × Extreme LDX-GEN2 Editorial Card -> Split Open -> Pure Photo
  for (let i = 0; i < OFFROAD_BEATS.length; i++) {
    const beat = OFFROAD_BEATS[i];
    const s = beat.start;
    const splitStart = Math.min(1.04, beat.duration * 0.41);
    ev.push({ t: s, kind: 'whoosh', gain: i === 0 ? 0.58 : 0.44 });            // Shutter close / opener burst
    ev.push({ t: s + 0.22, kind: 'clap', gain: i === 1 ? 0.78 : 0.62 });       // Bold typography locks on card
    ev.push({ t: s + splitStart, kind: 'whoosh', gain: 0.68 });                // Card splits open through letters
    ev.push({ t: s + splitStart + 0.05, kind: 'stomp', gain: i === 0 || i === 1 ? 1.0 : 0.92 }); // Photo reveal impact
  }

  // Act 6: Stair-step curtain + "Professionally Built at Absolute Offroad" Endcard Drop
  ev.push({ t: OFFROAD_ENDCARD_START, kind: 'whoosh', gain: 0.65 });
  ev.push({ t: OFFROAD_ENDCARD_START + 0.16, kind: 'drop', gain: 1.0 });
  ev.push({ t: OFFROAD_ENDCARD_START + 0.22, kind: 'swell', gain: 0.74 });

  ev.sort((a, b) => a.t - b.t);
  return ev;
}

const OFFROAD_SCORE = buildOffroadScore();

function makeNoiseBuffer(ctx: BaseAudioContext, seconds = 0.7): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 445566;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function triggerEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  ev: OffroadSoundEvent
) {
  const gScale = ev.gain ?? 0.75;

  if (ev.kind === 'chime') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(ev.pitch ?? 880, when);
    osc.frequency.exponentialRampToValueAtTime((ev.pitch ?? 880) * 1.02, when + 0.45);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.18 * gScale, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.55);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.58);
    return;
  }

  if (ev.kind === 'key' || ev.kind === 'click') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(ev.kind === 'click' ? 2400 : ev.pitch ?? 1700, when);
    bp.Q.setValueAtTime(ev.kind === 'click' ? 2.5 : 4.2, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime((ev.kind === 'click' ? 0.36 : 0.16) * gScale, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + (ev.kind === 'click' ? 0.065 : 0.028));
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + 0.08);
    return;
  }

  if (ev.kind === 'pill' || ev.kind === 'stomp' || ev.kind === 'drop') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const f0 = ev.kind === 'drop' ? 145 : ev.kind === 'pill' ? 180 : 126;
    const f1 = ev.kind === 'drop' ? 34 : 42;
    const dur = ev.kind === 'drop' ? 0.44 : 0.22;
    osc.frequency.setValueAtTime(f0, when);
    osc.frequency.exponentialRampToValueAtTime(f1, when + dur * 0.75);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.48 * gScale, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.05);
    return;
  }

  if (ev.kind === 'clap') {
    const offsets = [0, 0.011, 0.022];
    for (let i = 0; i < offsets.length; i++) {
      const t0 = when + offsets[i];
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400 + i * 240, t0);
      bp.Q.setValueAtTime(1.6, t0);
      const g = ctx.createGain();
      const tail = i === 2 ? 0.14 : 0.03;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime((i === 2 ? 0.28 : 0.2) * gScale, t0 + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + tail);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(t0);
      src.stop(t0 + tail + 0.02);
    }
    return;
  }

  if (ev.kind === 'whoosh') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(280, when);
    bp.frequency.exponentialRampToValueAtTime(2400, when + 0.14);
    bp.frequency.exponentialRampToValueAtTime(420, when + 0.34);
    bp.Q.setValueAtTime(1.1, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.24 * gScale, when + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.36);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + 0.38);
    return;
  }

  if (ev.kind === 'swell') {
    const freqs = [73.42, 110.0, 146.83, 220.0];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, when);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(240, when);
      lp.frequency.exponentialRampToValueAtTime(1200, when + 0.6);
      lp.frequency.exponentialRampToValueAtTime(320, when + 1.45);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.065 * gScale, when + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 1.5);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(when);
      osc.stop(when + 1.55);
    }
  }
}

export class OffroadSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastT = -1;

  private ensureContext() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.74;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = makeNoiseBuffer(this.ctx, 0.7);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.ensureContext();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.74, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents() {
    this.lastT = -1;
  }

  public update(currentTime: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) {
      this.lastT = currentTime;
      return;
    }
    this.ensureContext();
    if (!this.ctx || !this.masterGain || !this.noiseBuf) return;

    const prev = this.lastT;
    this.lastT = currentTime;
    if (prev < 0 || currentTime < prev) return;
    if (currentTime - prev > 0.25) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < OFFROAD_SCORE.length; i++) {
      const ev = OFFROAD_SCORE[i];
      if (ev.t > prev && ev.t <= currentTime) {
        triggerEvent(this.ctx, this.masterGain, this.noiseBuf, now + 0.005, ev);
      }
    }
  }
}

export async function renderOffroadOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = OFFROAD_DURATION * loops;
  const totalSamples = Math.ceil(totalSec * sampleRate);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.76;
  master.connect(offline.destination);

  const noiseBuf = makeNoiseBuffer(offline, 0.7);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const offset = loopIdx * OFFROAD_DURATION;
    for (let i = 0; i < OFFROAD_SCORE.length; i++) {
      const ev = OFFROAD_SCORE[i];
      const when = offset + ev.t;
      if (when < totalSec - 0.05) {
        triggerEvent(offline, master, noiseBuf, when, ev);
      }
    }
  }

  return offline.startRendering();
}
