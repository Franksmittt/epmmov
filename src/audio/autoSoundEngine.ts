import { AUTO_DURATION } from '../engine/autoTimeline';

type AutoSoundEvent = {
  t: number;
  kind: 'kick' | 'snare' | 'hat' | 'pluck' | 'bass' | 'whoosh' | 'pop' | 'chord';
  freq?: number;
  gain?: number;
  dur?: number;
};

/**
 * Builds a sleek 122 BPM Nordic minimalist electronic soundtrack synced to
 * every cut, inline card pop, spectrum morph, and finale lock in AutoStore (37.333s).
 */
function buildAutoScore(): AutoSoundEvent[] {
  const ev: AutoSoundEvent[] = [];
  const beat = 60 / 122; // ~0.4918s

  // Opening crisp electronic plucks & conveyor ticks (0.0 – 4.95s)
  ev.push({ t: 0.04, kind: 'pluck', freq: 587.33, gain: 0.45 });
  ev.push({ t: 0.22, kind: 'pluck', freq: 659.25, gain: 0.4 });
  ev.push({ t: 0.88, kind: 'whoosh', gain: 0.52, dur: 0.35 });
  ev.push({ t: 1.35, kind: 'pop', freq: 520, gain: 0.42 });
  ev.push({ t: 1.75, kind: 'pop', freq: 620, gain: 0.42 });
  ev.push({ t: 2.18, kind: 'kick', gain: 0.78 });
  ev.push({ t: 2.55, kind: 'whoosh', gain: 0.62, dur: 0.4 });
  ev.push({ t: 2.95, kind: 'chord', freq: 146.83, gain: 0.55, dur: 1.8 });

  // Main driving crisp electronic beat (4.95s -> 32.10s)
  const bassNotes = [73.42, 73.42, 87.31, 65.41]; // D2 -> D2 -> F2 -> C2
  let step = 0;
  for (let t = 4.95; t < 32.1; t += beat * 0.5) {
    const eighth = step % 8;
    const bar = Math.floor(step / 8);

    // Subtle crisp pocket during inline card split (14.35–17.55s)
    const minimal = t >= 14.35 && t < 17.55;

    if (!minimal) {
      if (eighth === 0 || eighth === 3 || eighth === 6) {
        ev.push({ t, kind: 'kick', gain: eighth === 0 ? 0.76 : 0.46 });
      }
      if (eighth === 2 || eighth === 6) {
        ev.push({ t, kind: 'snare', gain: 0.44 });
      }
      if (eighth % 2 === 1) {
        ev.push({ t, kind: 'hat', gain: 0.24 });
      }
      if (eighth === 0) {
        ev.push({
          t,
          kind: 'bass',
          freq: bassNotes[bar % bassNotes.length],
          gain: 0.55,
          dur: beat * 1.6,
        });
      }
    } else if (eighth % 2 === 0) {
      ev.push({ t, kind: 'hat', gain: 0.16 });
    }

    if (eighth === 0 && bar % 2 === 0 && !minimal) {
      ev.push({
        t,
        kind: 'chord',
        freq: bassNotes[bar % bassNotes.length] * 2,
        gain: 0.36,
        dur: beat * 3.4,
      });
    }
    step++;
  }

  // Exact choreographed SFX hits locked to AutoStore's signature motion moments!
  // Warehouse cuts
  ev.push({ t: 4.95, kind: 'kick', gain: 0.9 });
  ev.push({ t: 6.08, kind: 'whoosh', gain: 0.48, dur: 0.32 });
  ev.push({ t: 7.18, kind: 'whoosh', gain: 0.48, dur: 0.32 });
  // Telemetry wall pull-back & engineer punch-in
  ev.push({ t: 8.12, kind: 'whoosh', gain: 0.56, dur: 0.45 });
  ev.push({ t: 10.68, kind: 'whoosh', gain: 0.6, dur: 0.42 });
  // 3 Inline Type-Split card pops (15.80s, 16.05s, 16.20s!)
  ev.push({ t: 15.8, kind: 'pop', freq: 440, gain: 0.65 });
  ev.push({ t: 16.05, kind: 'pop', freq: 554.37, gain: 0.65 });
  ev.push({ t: 16.2, kind: 'pop', freq: 659.25, gain: 0.65 });
  // 10-bar Crimson Spectrum Accordion bloom (19.06s -> 20.18s)
  ev.push({ t: 19.06, kind: 'pop', freq: 523.25, gain: 0.6 });
  ev.push({ t: 19.25, kind: 'whoosh', gain: 0.72, dur: 0.85 });
  ev.push({ t: 21.05, kind: 'kick', gain: 0.88 });
  // Billboard & Bigger & Bolder
  ev.push({ t: 23.62, kind: 'whoosh', gain: 0.5, dur: 0.32 });
  ev.push({ t: 25.0, kind: 'kick', gain: 0.92 });
  // Coral card pull-back into 5×5 maroon masonry
  ev.push({ t: 27.0, kind: 'chord', freq: 174.61, gain: 0.6, dur: 2.2 });
  ev.push({ t: 27.8, kind: 'whoosh', gain: 0.65, dur: 0.8 });
  // 6-Dot AutoStore robot-step chime (32.12s) & Crimson Finale word locks (33.90s–34.22s)
  for (let i = 0; i < 6; i++) {
    ev.push({ t: 32.14 + i * 0.065, kind: 'pluck', freq: 440 * Math.pow(1.122, i), gain: 0.32 });
  }
  ev.push({ t: 33.9, kind: 'kick', gain: 0.85 });
  ev.push({ t: 33.92, kind: 'chord', freq: 146.83, gain: 0.62, dur: 2.8 });
  ev.push({ t: 34.0, kind: 'pluck', freq: 587.33, gain: 0.42 });
  ev.push({ t: 34.1, kind: 'pluck', freq: 659.25, gain: 0.42 });
  ev.push({ t: 34.2, kind: 'pluck', freq: 880.0, gain: 0.5 });

  ev.sort((a, b) => a.t - b.t);
  return ev;
}

const AUTO_SCORE = buildAutoScore();

function makeNoiseBuffer(ctx: BaseAudioContext, seconds = 0.9): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 773311;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function triggerAutoEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  ev: AutoSoundEvent
): void {
  const gs = ev.gain ?? 0.6;

  if (ev.kind === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(124, when);
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.18);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.32 * gs, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.21);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.23);
    return;
  }

  if (ev.kind === 'bass') {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(ev.freq ?? 73.42, when);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, when);
    lp.frequency.exponentialRampToValueAtTime(130, when + (ev.dur ?? 0.7));
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.14 * gs, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + (ev.dur ?? 0.7));
    osc.connect(lp);
    lp.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + (ev.dur ?? 0.7) + 0.04);
    return;
  }

  if (ev.kind === 'snare' || ev.kind === 'hat') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = ev.kind === 'snare' ? 'bandpass' : 'highpass';
    flt.frequency.setValueAtTime(ev.kind === 'snare' ? 2100 : 7400, when);
    flt.Q.setValueAtTime(ev.kind === 'snare' ? 2.4 : 1.0, when);
    const g = ctx.createGain();
    const dur = ev.kind === 'snare' ? 0.065 : 0.028;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime((ev.kind === 'snare' ? 0.18 : 0.08) * gs, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(flt);
    flt.connect(g);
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
    const dur = ev.dur ?? 0.36;
    bp.frequency.setValueAtTime(260, when);
    bp.frequency.exponentialRampToValueAtTime(2200, when + dur * 0.48);
    bp.frequency.exponentialRampToValueAtTime(360, when + dur);
    bp.Q.setValueAtTime(1.8, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.14 * gs, when + dur * 0.3);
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
    const f0 = ev.freq ?? 540;
    osc.frequency.setValueAtTime(f0, when);
    if (ev.kind === 'pop') {
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.42, when + 0.07);
    }
    const dur = ev.kind === 'pop' ? 0.12 : 0.28;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.16 * gs, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    return;
  }

  if (ev.kind === 'chord') {
    const root = ev.freq ?? 146.83;
    const dur = ev.dur ?? 1.6;
    const ratios = [1, 1.2, 1.5, 1.8]; // Modern minor-9th Nordic synth voicing
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1250, when);
    lp.frequency.exponentialRampToValueAtTime(480, when + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.06 * gs, when + 0.05);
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

export class AutoSoundEngine {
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
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    for (const ev of AUTO_SCORE) {
      if (ev.t > prev && ev.t <= currentTime) {
        triggerAutoEvent(this.ctx, this.ctx.destination, this.noiseBuf, now + 0.005, ev);
      }
    }
  }
}

export async function renderAutoOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = AUTO_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const noiseBuf = makeNoiseBuffer(offline, 0.9);

  const master = offline.createGain();
  master.gain.setValueAtTime(0.84, 0);
  master.connect(offline.destination);

  for (let loop = 0; loop < loops; loop++) {
    const offset = loop * AUTO_DURATION;
    for (const ev of AUTO_SCORE) {
      const when = offset + ev.t;
      if (when < totalSec) {
        triggerAutoEvent(offline, master, noiseBuf, when, ev);
      }
    }
  }

  return offline.startRendering();
}
