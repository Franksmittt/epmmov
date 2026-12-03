import { MINIMAL_DURATION } from '../engine/minimalTimeline';

interface MinimalSoundEvent {
  id: string;
  time: number;
  kind:
    | 'pop'
    | 'pluck'
    | 'kick'
    | 'clap'
    | 'hat'
    | 'whoosh'
    | 'scale'
    | 'grain'
    | 'chord'
    | 'swell';
  freq?: number;
  gain?: number;
  dur?: number;
}

function buildMinimalEvents(): MinimalSoundEvent[] {
  const events: MinimalSoundEvent[] = [];
  let idx = 0;
  const push = (
    time: number,
    kind: MinimalSoundEvent['kind'],
    freq?: number,
    gain?: number,
    dur?: number
  ) => {
    if (time < 0 || time >= MINIMAL_DURATION - 0.05) return;
    events.push({ id: `min-${idx++}`, time, kind, freq, gain, dur });
  };

  // Upbeat 116 BPM minimalist indie-pluck grid matching the video's exact RMS envelope
  const bpm = 116;
  const beat = 60 / bpm; // ~0.5172s
  const eighth = beat * 0.5;
  // Bright major-9th pentatonic progression (C major / A minor / F major / G major)
  const chordRoots = [261.63, 220.0, 174.61, 196.0];
  const melodyScale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  const totalEighths = Math.floor(48.2 / eighth);
  for (let step = 0; step < totalEighths; step++) {
    const t = step * eighth;
    const bar = Math.floor(step / 8);
    const sub = step % 8;
    const root = chordRoots[bar % chordRoots.length];

    // Section energy envelopes matched to ffprobe RMS analysis
    const isIntro = t < 7.15;
    const isOrbitalBreakdown = t >= 35.15 && t < 39.65;
    const isFullGroove = (t >= 15.65 && t < 31.35) || (t >= 39.75 && t < 47.4);
    const isMidGroove = t >= 7.15 && t < 15.65;
    const tailEnv = t > 46.8 ? Math.max(0.08, 1 - (t - 46.8) / 2.2) : 1;

    // Gentle plucked acoustic motif throughout
    if (sub === 0 || sub === 3 || sub === 6) {
      const note = melodyScale[(bar * 2 + sub) % melodyScale.length];
      const baseG = isIntro ? 0.075 : isOrbitalBreakdown ? 0.085 : 0.11;
      push(t, 'pluck', note, baseG * tailEnv, 0.22);
    }

    // Warm bass pulse on bar downbeat
    if (!isIntro && sub === 0) {
      push(t, 'chord', root * 0.5, (isFullGroove ? 0.14 : 0.095) * tailEnv, beat * 1.8);
    }

    // Percussion enters at 7.15s right with Act 03 text reveal
    if ((isMidGroove || isFullGroove) && !isOrbitalBreakdown) {
      if (sub === 0 || (isFullGroove && sub === 5)) {
        push(t, 'kick', 58, (isFullGroove ? 0.24 : 0.16) * tailEnv, 0.16);
      }
      if (sub === 2 || sub === 6) {
        push(t, 'clap', 1400, (isFullGroove ? 0.11 : 0.08) * tailEnv, 0.09);
      }
      if (sub % 2 === 1) {
        push(t, 'hat', 7400, (isFullGroove ? 0.045 : 0.03) * tailEnv, 0.04);
      }
    }
  }

  // Choreographed visual-sync foley & tonal cues
  // Act 01: Dot bounce & pops
  push(0.55, 'pop', 540, 0.12, 0.08);
  push(0.95, 'pop', 660, 0.11, 0.09);
  push(1.65, 'pop', 720, 0.11, 0.09);
  push(2.5, 'pop', 880, 0.15, 0.12);

  // Act 02: Core bloom & magnetic bubble explosion
  push(3.18, 'swell', 320, 0.15, 0.35);
  push(5.12, 'whoosh', 920, 0.16, 0.45);

  // Act 03: Barbell split & 180° propeller wipe
  push(6.0, 'pop', 620, 0.12, 0.08);
  push(8.16, 'whoosh', 1150, 0.17, 0.55);
  push(9.46, 'pop', 980, 0.13, 0.1);

  // Act 04: Globe orbit & twin sine waves
  push(10.6, 'chord', 392, 0.12, 0.9);
  push(13.85, 'whoosh', 680, 0.13, 0.85);

  // Act 05: Sunburst mitosis ripple
  push(15.92, 'pop', 523.25, 0.16, 0.12);
  push(16.38, 'chord', 659.25, 0.12, 0.7);
  push(16.95, 'chord', 783.99, 0.11, 0.7);
  push(19.25, 'whoosh', 580, 0.12, 0.55);

  // Act 06: 9-dot ascending exponential growth scale!
  for (let i = 0; i < 9; i++) {
    const f = 392 * Math.pow(1.11, i);
    push(21.02 + i * 0.095, 'scale', f, 0.11, 0.14);
  }

  // Act 07: Falling rigid-body balls rain & trapdoor avalanche
  for (let i = 0; i < 14; i++) {
    push(22.78 + i * 0.085, 'grain', 420 + (i % 5) * 90, 0.065, 0.05);
  }
  push(25.32, 'whoosh', 420, 0.18, 0.95);

  // Act 08: Expanding circular forcefield shockwave
  push(28.62, 'swell', 220, 0.18, 1.1);

  // Act 09: Hyperspace warp riser
  push(31.45, 'swell', 480, 0.2, 2.6);

  // Act 10: Planetary orbital pings & full-bleed core swell
  push(35.4, 'pop', 523.25, 0.14, 0.14);
  push(36.05, 'pluck', 783.99, 0.12, 0.35);
  push(36.32, 'pluck', 880.0, 0.12, 0.35);
  push(36.52, 'pluck', 1046.5, 0.12, 0.35);
  push(36.75, 'pluck', 1174.66, 0.12, 0.35);
  push(39.15, 'swell', 260, 0.2, 0.52);

  // Act 11: Hourglass micro-grain shimmer ticks
  for (let i = 0; i < 12; i++) {
    push(40.0 + i * 0.28, 'grain', 2600 + (i % 3) * 400, 0.032, 0.035);
  }

  // Act 12: Warm CTA chord resolution
  push(44.0, 'chord', 261.63, 0.12, 2.4);
  push(44.08, 'chord', 329.63, 0.1, 2.4);
  push(44.16, 'chord', 392.0, 0.1, 2.4);

  return events.sort((a, b) => a.time - b.time);
}

const MINIMAL_EVENTS = buildMinimalEvents();

function scheduleMinimalEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  ev: MinimalSoundEvent,
  startAt: number
): void {
  const g = ev.gain ?? 0.1;
  const dur = ev.dur ?? 0.15;
  const freq = ev.freq ?? 440;

  if (ev.kind === 'pop' || ev.kind === 'pluck' || ev.kind === 'scale') {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = ev.kind === 'pluck' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, startAt);
    if (ev.kind === 'pop') {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, startAt + dur * 0.45);
    }
    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(g, startAt + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(amp);
    amp.connect(dest);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
    return;
  }

  if (ev.kind === 'kick') {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, startAt);
    osc.frequency.exponentialRampToValueAtTime(44, startAt + dur);
    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(g, startAt + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(amp);
    amp.connect(dest);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
    return;
  }

  if (ev.kind === 'clap' || ev.kind === 'hat' || ev.kind === 'whoosh' || ev.kind === 'grain') {
    const len = Math.max(128, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = ev.kind === 'hat' || ev.kind === 'grain' ? 'highpass' : 'bandpass';
    filter.frequency.setValueAtTime(freq, startAt);
    if (ev.kind === 'whoosh') {
      filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 0.35), startAt + dur);
    }
    filter.Q.value = ev.kind === 'whoosh' ? 1.4 : 2.2;

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, startAt);
    const attack = ev.kind === 'whoosh' ? dur * 0.35 : 0.004;
    amp.gain.linearRampToValueAtTime(g, startAt + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    src.start(startAt);
    src.stop(startAt + dur + 0.02);
    return;
  }

  if (ev.kind === 'chord' || ev.kind === 'swell') {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    osc.type = ev.kind === 'swell' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, startAt);
    if (ev.kind === 'swell') {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.65, startAt + dur);
    }
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(ev.kind === 'swell' ? 360 : 1200, startAt);
    if (ev.kind === 'swell') {
      filter.frequency.exponentialRampToValueAtTime(2200, startAt + dur * 0.85);
    }
    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(g, startAt + Math.min(0.18, dur * 0.3));
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    osc.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.03);
  }
}

export class MinimalSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = 0;

  private ensureContext(): void {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents(): void {
    this.fired.clear();
    this.lastT = 0;
  }

  public update(t: number, isPlaying: boolean): void {
    if (!isPlaying || this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    if (t < this.lastT - 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    const now = this.ctx.currentTime;
    for (let i = 0; i < MINIMAL_EVENTS.length; i++) {
      const ev = MINIMAL_EVENTS[i];
      if (!this.fired.has(ev.id) && ev.time <= t && ev.time >= t - 0.12) {
        this.fired.add(ev.id);
        scheduleMinimalEvent(this.ctx, this.masterGain, ev, now);
      }
    }
  }
}

export async function renderMinimalOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDuration = MINIMAL_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDuration * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.74;
  master.connect(offline.destination);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const offset = loopIdx * MINIMAL_DURATION;
    for (let i = 0; i < MINIMAL_EVENTS.length; i++) {
      const ev = MINIMAL_EVENTS[i];
      scheduleMinimalEvent(offline, master, ev, offset + ev.time);
    }
  }

  return offline.startRendering();
}
