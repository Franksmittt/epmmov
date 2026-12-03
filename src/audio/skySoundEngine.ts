import { SKY_DURATION } from '../engine/skyTimeline';

type SkySoundEvent = {
  t: number;
  kind: 'kick' | 'rim' | 'hat' | 'chord' | 'pluck' | 'whoosh' | 'pop' | 'drop';
  freq?: number;
  gain?: number;
  dur?: number;
};

/**
 * Builds a sleek 116 BPM contemporary brand-anthem soundtrack synced to all
 * 12 acts of Skyscanner — "Our Brand. In Motion." (61.033s).
 */
function buildSkyScore(): SkySoundEvent[] {
  const ev: SkySoundEvent[] = [];
  const beat = 60 / 116; // ~0.51724s per quarter note

  // Warm chord progression roots (Fmaj7 -> Dm9 -> Bbmaj7 -> C9)
  const chordRoots = [174.61, 146.83, 233.08, 261.63];

  // Act 01 opening sub-swell & slam drop
  ev.push({ t: 0.25, kind: 'whoosh', gain: 0.45, dur: 0.85 });
  ev.push({ t: 1.12, kind: 'drop', freq: 110, gain: 0.95 });
  ev.push({ t: 1.14, kind: 'chord', freq: chordRoots[0], gain: 0.55, dur: 1.9 });
  ev.push({ t: 3.05, kind: 'whoosh', gain: 0.52, dur: 0.48 });

  // Main driving chill-electronic pulse from Act 02 (4.0s) through Act 12 (58.65s)
  let stepIdx = 0;
  for (let t = 4.0; t < 58.65; t += beat * 0.5) {
    const eighth = stepIdx % 8;
    const bar = Math.floor(stepIdx / 8);

    // Subtle breathing breakdown during Z-space Location Pins (32.15–35.15s) & Co-Brand Grid (43.45–45.05s)
    const isSparse = (t >= 32.15 && t < 35.1) || (t >= 43.45 && t < 45.0) || (t >= 47.0 && t < 47.9);

    if (!isSparse) {
      if (eighth === 0 || eighth === 3 || eighth === 6) {
        ev.push({ t, kind: 'kick', gain: eighth === 0 ? 0.72 : 0.45 });
      }
      if (eighth === 2 || eighth === 6) {
        ev.push({ t, kind: 'rim', gain: 0.42 });
      }
      if (eighth % 2 === 1) {
        ev.push({ t, kind: 'hat', gain: 0.22 });
      }
    }

    // Lush Rhodes chord on bar downbeats
    if (eighth === 0 && bar % 2 === 0) {
      ev.push({
        t,
        kind: 'chord',
        freq: chordRoots[(bar / 2) % chordRoots.length],
        gain: isSparse ? 0.32 : 0.46,
        dur: beat * 3.8,
      });
    }

    stepIdx++;
  }

  // Exact choreographed SFX hits locked to visual landmarks
  const whooshTimes = [
    5.15, 6.22, 7.58, 8.55, 9.58, 11.28, 13.75, 15.45, 17.2, 18.05, 18.85,
    21.38, 22.05, 24.05, 25.18, 26.95, 30.8, 36.85, 39.75, 41.2, 45.15, 49.05, 50.35, 51.5, 54.8,
  ];
  for (const wt of whooshTimes) {
    ev.push({ t: wt, kind: 'whoosh', gain: 0.48, dur: 0.38 });
  }

  // Staggered Rhythm Pill plucks in Act 04 (13.75–15.45s)
  for (let i = 0; i < 6; i++) {
    ev.push({ t: 13.82 + i * 0.24, kind: 'pluck', freq: 523.25 * Math.pow(1.122, i % 3), gain: 0.36 });
  }

  // Bouncing Speech Bubble pops in Act 07 (29.95–30.5s)
  for (let i = 0; i < 4; i++) {
    ev.push({ t: 29.98 + i * 0.11, kind: 'pop', freq: 440 + i * 110, gain: 0.55 });
  }

  // Z-space Location Pin chime (32.2s)
  ev.push({ t: 32.2, kind: 'pluck', freq: 659.25, gain: 0.55 });
  ev.push({ t: 33.4, kind: 'pluck', freq: 783.99, gain: 0.45 });

  // Final Sky Blue Brand Resolve Drop (58.65s)
  ev.push({ t: 58.65, kind: 'drop', freq: 98, gain: 0.9 });
  ev.push({ t: 58.67, kind: 'chord', freq: 174.61, gain: 0.62, dur: 2.2 });

  ev.sort((a, b) => a.t - b.t);
  return ev;
}

const SKY_SCORE = buildSkyScore();

function makeNoiseBuffer(ctx: BaseAudioContext, seconds = 0.9): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 918273;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function triggerSkyEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  ev: SkySoundEvent
): void {
  const gs = ev.gain ?? 0.6;

  if (ev.kind === 'kick' || ev.kind === 'drop') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const fStart = ev.kind === 'drop' ? 128 : 112;
    const fEnd = ev.kind === 'drop' ? 36 : 44;
    const dur = ev.kind === 'drop' ? 0.68 : 0.19;
    osc.frequency.setValueAtTime(fStart, when);
    osc.frequency.exponentialRampToValueAtTime(fEnd, when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.32 * gs, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    return;
  }

  if (ev.kind === 'rim' || ev.kind === 'hat') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = ev.kind === 'rim' ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(ev.kind === 'rim' ? 1850 : 6800, when);
    filter.Q.setValueAtTime(ev.kind === 'rim' ? 3.2 : 1.0, when);
    const g = ctx.createGain();
    const dur = ev.kind === 'rim' ? 0.055 : 0.032;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime((ev.kind === 'rim' ? 0.18 : 0.09) * gs, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    return;
  }

  if (ev.kind === 'whoosh') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const dur = ev.dur ?? 0.38;
    bp.frequency.setValueAtTime(220, when);
    bp.frequency.exponentialRampToValueAtTime(1900, when + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(340, when + dur);
    bp.Q.setValueAtTime(1.6, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.14 * gs, when + dur * 0.32);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.04);
    return;
  }

  if (ev.kind === 'pluck' || ev.kind === 'pop') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = ev.kind === 'pop' ? 'sine' : 'triangle';
    const f0 = ev.freq ?? 520;
    osc.frequency.setValueAtTime(f0, when);
    if (ev.kind === 'pop') {
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.48, when + 0.08);
    }
    const dur = ev.kind === 'pop' ? 0.14 : 0.36;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.16 * gs, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    return;
  }

  if (ev.kind === 'chord') {
    const root = ev.freq ?? 174.61;
    const dur = ev.dur ?? 1.8;
    const ratios = [1, 1.25, 1.5, 1.875]; // Warm major-7th electric piano voicing
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, when);
    lp.frequency.exponentialRampToValueAtTime(520, when + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.065 * gs, when + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    lp.connect(g);
    g.connect(dest);

    for (const r of ratios) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(root * r, when);
      osc.connect(lp);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }
  }
}

export class SkySoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastT = -1;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
  }

  public resetEvents(): void {
    this.lastT = -1;
  }

  private ensureContext(): void {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.noiseBuf = makeNoiseBuffer(this.ctx, 0.9);
      }
    }
  }

  public update(currentTime: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) {
      this.lastT = currentTime;
      return;
    }
    this.ensureContext();
    if (!this.ctx || !this.noiseBuf) return;

    const prev = this.lastT;
    this.lastT = currentTime;
    if (prev < 0 || Math.abs(currentTime - prev) > 0.35) return;

    const now = this.ctx.currentTime;
    for (const ev of SKY_SCORE) {
      if (ev.t > prev && ev.t <= currentTime) {
        triggerSkyEvent(this.ctx, this.ctx.destination, this.noiseBuf, now + 0.005, ev);
      }
    }
  }
}

export async function renderSkyOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = SKY_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const noiseBuf = makeNoiseBuffer(offline, 0.9);

  const master = offline.createGain();
  master.gain.setValueAtTime(0.82, 0);
  master.connect(offline.destination);

  for (let loop = 0; loop < loops; loop++) {
    const offset = loop * SKY_DURATION;
    for (const ev of SKY_SCORE) {
      const when = offset + ev.t;
      if (when < totalSec) {
        triggerSkyEvent(offline, master, noiseBuf, when, ev);
      }
    }
  }

  return offline.startRendering();
}
