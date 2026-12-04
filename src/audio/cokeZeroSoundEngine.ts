import { COKE_ZERO_DURATION } from '../engine/cokeZeroTimeline';

interface SoundEvent {
  id: string;
  time: number;
  kind:
    | 'stomp'
    | 'tab-pop'
    | 'fizz-hiss'
    | 'kick'
    | 'hat'
    | 'ice-clink'
    | 'whoosh'
    | 'slam'
    | 'outro-chord';
  pitch?: number;
  gain?: number;
}

function buildCokeZeroEvents(): SoundEvent[] {
  const events: SoundEvent[] = [];

  // Act 1: 3 stomp hits + realistic aluminum pull-tab crack & CO2 fizz hiss
  events.push({ id: 'stomp-0', time: 0.02, kind: 'stomp', pitch: 82 });
  events.push({ id: 'stomp-1', time: 0.46, kind: 'stomp', pitch: 96 });
  events.push({ id: 'stomp-2', time: 0.92, kind: 'stomp', pitch: 112 });
  events.push({ id: 'tab-pop', time: 1.38, kind: 'tab-pop' });
  events.push({ id: 'fizz-hiss', time: 1.4, kind: 'fizz-hiss', gain: 0.24 });

  // 128 BPM midnight house-pop pulse (0.46875s per beat) from 1.88s to 12.66s
  const beat = 60 / 128;
  let bIdx = 0;
  for (let t = 1.88; t < 12.6; t += beat) {
    events.push({ id: `kick-${bIdx}`, time: t, kind: 'kick', gain: bIdx % 4 === 0 ? 0.26 : 0.19 });
    if (t + beat * 0.5 < 12.6) {
      events.push({ id: `hat-${bIdx}`, time: t + beat * 0.5, kind: 'hat', gain: 0.065 });
    }
    bIdx++;
  }

  // Hero transitions & sparkling ice-clink foley
  events.push({ id: 'ice-1', time: 2.35, kind: 'ice-clink', pitch: 2680 });
  events.push({ id: 'ice-2', time: 3.25, kind: 'ice-clink', pitch: 3180 });
  events.push({ id: 'whoosh-band', time: 4.22, kind: 'whoosh', gain: 0.2 });
  events.push({ id: 'fizz-band', time: 4.5, kind: 'fizz-hiss', gain: 0.15 });
  events.push({ id: 'ice-3', time: 5.4, kind: 'ice-clink', pitch: 2920 });
  events.push({ id: 'whoosh-trip', time: 6.56, kind: 'whoosh', gain: 0.18 });
  events.push({ id: 'slam-hero', time: 8.91, kind: 'slam', gain: 0.34 });
  events.push({ id: 'ice-hero', time: 9.25, kind: 'ice-clink', pitch: 3540 });
  events.push({ id: 'whoosh-blades', time: 10.78, kind: 'whoosh', gain: 0.26 });

  // Act 7: Lush resolving evening major-7th chord + subtle shimmer
  events.push({ id: 'outro-chord', time: 12.68, kind: 'outro-chord', gain: 0.24 });
  events.push({ id: 'ice-outro', time: 13.15, kind: 'ice-clink', pitch: 3920 });

  return events;
}

const COKE_EVENTS = buildCokeZeroEvents();

function createNoiseBuffer(ctx: BaseAudioContext, durSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleCokeEvent(ctx: BaseAudioContext, dest: AudioNode, ev: SoundEvent, atTime: number) {
  const t = Math.max(0, atTime);
  const gScale = ev.gain ?? 0.22;

  if (ev.kind === 'stomp' || ev.kind === 'kick' || ev.kind === 'slam') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = ev.kind === 'slam' ? 170 : ev.pitch ?? 125;
    const endFreq = ev.kind === 'slam' ? 36 : 42;
    const dur = ev.kind === 'slam' ? 0.36 : 0.18;

    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur * 0.65);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gScale, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    return;
  }

  if (ev.kind === 'tab-pop') {
    // Crisp metallic aluminum crack (dual short resonant impulses)
    [0, 0.032].forEach((offset, i) => {
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.045);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(i === 0 ? 3400 : 5200, t + offset);
      bp.Q.value = 5.5;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t + offset);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.35 : 0.26, t + offset + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.04);

      noise.connect(bp);
      bp.connect(gain);
      gain.connect(dest);
      noise.start(t + offset);
      noise.stop(t + offset + 0.045);
    });
    return;
  }

  if (ev.kind === 'fizz-hiss') {
    // Sparkling high-frequency CO2 effervescence spray
    const dur = 0.65;
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, dur);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5200, t);
    hp.frequency.exponentialRampToValueAtTime(2800, t + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gScale, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    noise.start(t);
    noise.stop(t + dur + 0.02);
    return;
  }

  if (ev.kind === 'ice-clink') {
    // Translucent crystal ice-in-glass overtone pair
    const base = ev.pitch ?? 2850;
    [1, 1.48].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * mult, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.075 : 0.04, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.18);
    });
    return;
  }

  if (ev.kind === 'hat') {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.04);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gScale, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
    noise.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    noise.start(t);
    noise.stop(t + 0.042);
    return;
  }

  if (ev.kind === 'whoosh') {
    const dur = 0.34;
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.0;
    bp.frequency.setValueAtTime(520, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gScale, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(dest);
    noise.start(t);
    noise.stop(t + dur + 0.02);
    return;
  }

  if (ev.kind === 'outro-chord') {
    // Silky evening Fmaj9 chord (F2, C3, E3, G3, A3)
    const notes = [87.31, 130.81, 164.81, 196.0, 220.0];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, t);
      filter.frequency.exponentialRampToValueAtTime(420, t + 2.0);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(gScale / (idx * 0.4 + 1.6), t + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 2.15);
    });
  }
}

export class CokeZeroSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastTime = -1;

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.ensureContext();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents() {
    this.fired.clear();
    this.lastTime = -1;
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public update(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) {
      this.lastTime = timeSec;
      return;
    }
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    if (timeSec < this.lastTime - 0.25) {
      this.fired.clear();
    }

    const now = this.ctx.currentTime;
    for (const ev of COKE_EVENTS) {
      if (!this.fired.has(ev.id) && ev.time <= timeSec && ev.time >= Math.max(0, timeSec - 0.14)) {
        this.fired.add(ev.id);
        scheduleCokeEvent(this.ctx, this.masterGain, ev, now);
      }
    }
    this.lastTime = timeSec;
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export async function renderCokeZeroOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const safeLoops = Math.max(1, loops);
  const totalDuration = COKE_ZERO_DURATION * safeLoops;
  const frameCount = Math.max(1, Math.ceil(totalDuration * sampleRate));

  const offline = new OfflineAudioContext(2, frameCount, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.88;
  master.connect(offline.destination);

  for (let l = 0; l < safeLoops; l++) {
    const offset = l * COKE_ZERO_DURATION;
    for (const ev of COKE_EVENTS) {
      scheduleCokeEvent(offline, master, ev, offset + ev.time);
    }
  }

  return offline.startRendering();
}
