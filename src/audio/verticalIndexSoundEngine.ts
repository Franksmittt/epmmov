import { VERTICAL_INDEX_DURATION } from '../engine/verticalIndexTimeline';

interface ViCue {
  id: string;
  time: number;
  kind: 'kick' | 'snare' | 'hat' | 'whip' | 'sub';
  freq?: number;
  gain?: number;
}

function buildVerticalIndexCues(): ViCue[] {
  const cues: ViCue[] = [];
  const beat = 60 / 140; // ~0.4286s (matches Trio-measured 140 BPM groove)

  // Subtle dark minimal trap pulse + 808 sub across 18.00s
  for (let i = 0; i < Math.floor(VERTICAL_INDEX_DURATION / (beat * 0.5)); i++) {
    const t = i * beat * 0.5;
    const step = i % 16;
    if (step === 0 || step === 6 || step === 10) {
      cues.push({ id: `vi-k-${i}`, time: t, kind: 'kick', freq: 52, gain: 0.26 });
    }
    if (step === 4 || step === 12) {
      cues.push({ id: `vi-s-${i}`, time: t, kind: 'snare', gain: 0.14 });
    }
    if (step % 2 === 0 || step === 15) {
      cues.push({ id: `vi-h-${i}`, time: t, kind: 'hat', gain: step % 4 === 0 ? 0.055 : 0.032 });
    }
    if (step === 0) {
      const notes = [43.65, 49.0, 55.0, 41.2];
      cues.push({
        id: `vi-sub-${i}`,
        time: t,
        kind: 'sub',
        freq: notes[Math.floor(i / 16) % notes.length],
        gain: 0.15,
      });
    }
  }

  // Soft tactile accordion air-whip locked to every 1.80s surge (0.42s, 2.22s, ..., 16.62s)
  for (let s = 0; s < 10; s++) {
    cues.push({
      id: `vi-whip-${s}`,
      time: s * 1.8 + 0.42,
      kind: 'whip',
      freq: 520 + (s % 5) * 65,
      gain: 0.08,
    });
  }

  return cues.sort((a, b) => a.time - b.time);
}

const VI_CUES = buildVerticalIndexCues();

function triggerCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: ViCue,
  when: number
): void {
  if (cue.kind === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, when);
    osc.frequency.exponentialRampToValueAtTime(38, when + 0.12);
    g.gain.setValueAtTime(cue.gain ?? 0.25, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.22);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 0.24);
  } else if (cue.kind === 'snare') {
    const len = Math.floor(ctx.sampleRate * 0.11);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1950, when);
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(cue.gain ?? 0.14, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.11);
    src.connect(bp).connect(g).connect(dest);
    src.start(when);
  } else if (cue.kind === 'hat') {
    const len = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.2));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(7200, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(cue.gain ?? 0.04, when);
    g.gain.exponentialRampToValueAtTime(0.0006, when + 0.045);
    src.connect(hp).connect(g).connect(dest);
    src.start(when);
  } else if (cue.kind === 'sub') {
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(cue.freq ?? 43.65, when);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(160, when);
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(cue.gain ?? 0.14, when + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 1.5);
    osc.connect(lp).connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 1.55);
  } else if (cue.kind === 'whip') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime((cue.freq ?? 540) * 0.72, when);
    osc.frequency.exponentialRampToValueAtTime((cue.freq ?? 540) * 1.45, when + 0.09);
    g.gain.setValueAtTime(0.0008, when);
    g.gain.linearRampToValueAtTime(cue.gain ?? 0.075, when + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0006, when + 0.14);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 0.16);
  }
}

export class VerticalIndexSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private lastT = -1;
  private fired = new Set<string>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.82;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.82, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents(): void {
    this.fired.clear();
    this.lastT = -1;
  }

  public update(t: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) {
      this.lastT = t;
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const modT = ((t % VERTICAL_INDEX_DURATION) + VERTICAL_INDEX_DURATION) % VERTICAL_INDEX_DURATION;
    if (this.lastT < 0 || modT < this.lastT - 0.5) {
      this.fired.clear();
    }

    const now = ctx.currentTime;
    for (const cue of VI_CUES) {
      if (!this.fired.has(cue.id) && cue.time <= modT && cue.time >= modT - 0.12) {
        this.fired.add(cue.id);
        triggerCue(ctx, this.masterGain, cue, now);
      }
    }
    this.lastT = modT;
  }
}

export async function renderVerticalIndexOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = VERTICAL_INDEX_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.82;
  master.connect(offline.destination);

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const offset = loop * VERTICAL_INDEX_DURATION;
    for (const cue of VI_CUES) {
      triggerCue(offline, master, cue, offset + cue.time);
    }
  }

  return offline.startRendering();
}
