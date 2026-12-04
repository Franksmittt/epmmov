import { SOFTWAREWOW_DURATION } from '../engine/softwareWowTimeline';

interface SwCue {
  id: string;
  time: number;
  kind: 'kick' | 'snare' | 'hat' | 'pad' | 'drop' | 'sparkle' | 'tick' | 'outro';
  freq?: number;
  gain?: number;
}

function buildSoftwareWowCues(): SwCue[] {
  const cues: SwCue[] = [];
  const beat = 60 / 107.14; // 0.560s exact Trio-measured tempo
  const ext = 2.24; // +4 exact beats for generous Act 02 full-screen card wall & transition

  // Intro atmospheric pad + gentle pulse (0.00 - 10.84s)
  cues.push({ id: 'pad-0', time: 0.04, kind: 'pad', freq: 220, gain: 0.14 });
  cues.push({ id: 'pad-1', time: 2.6, kind: 'pad', freq: 196, gain: 0.16 });
  cues.push({ id: 'pad-2', time: 5.0, kind: 'pad', freq: 174.6, gain: 0.16 });
  cues.push({ id: 'pad-3', time: 7.45, kind: 'pad', freq: 164.81, gain: 0.14 });

  let idx = 0;
  for (let t = 0.38; t < 8.6 + ext; t += beat) {
    cues.push({ id: `intro-k-${idx}`, time: t, kind: 'kick', gain: 0.11 });
    if (idx % 2 === 1) {
      cues.push({ id: `intro-h-${idx}`, time: t + beat * 0.5, kind: 'hat', gain: 0.04 });
    }
    idx++;
  }

  // Subtle inward extinction wave ticks (7.45 - 8.36s)
  [7.45, 7.63, 7.82, 8.0, 8.18, 8.36].forEach((t, i) => {
    cues.push({ id: `ext-${i}`, time: t, kind: 'tick', freq: 720 + i * 95, gain: 0.075 });
  });

  // Steady rotating card deck deals (9.75 - 11.59s)
  [9.75, 10.21, 10.67, 11.13, 11.59].forEach((t, i) => {
    cues.push({ id: `fan-${i}`, time: t, kind: 'tick', freq: 900 + i * 160, gain: 0.13 });
  });

  // Main beat drop at 12.07s / 12.22s + locked 107.14 BPM groove to 26.64s
  cues.push({ id: 'drop-983', time: 9.83 + ext, kind: 'drop', gain: 0.32 });
  let b = 0;
  for (let t = 9.98 + ext; t < 24.4 + ext; t += beat) {
    cues.push({ id: `main-k-${b}`, time: t, kind: 'kick', gain: b % 4 === 0 ? 0.28 : 0.22 });
    if (b % 2 === 1) {
      cues.push({ id: `main-s-${b}`, time: t, kind: 'snare', gain: 0.14 });
    }
    cues.push({ id: `main-h-${b}`, time: t + beat * 0.5, kind: 'hat', gain: 0.065 });
    b++;
  }

  // Signature visual accents (shifted cleanly by +2.24s)
  cues.push({ id: 'sparkle-15', time: 15.07 + ext, kind: 'sparkle', freq: 1568, gain: 0.15 });
  cues.push({ id: 'eye-162', time: 16.2 + ext, kind: 'tick', freq: 1800, gain: 0.15 });
  cues.push({ id: 'eye-178', time: 17.84 + ext, kind: 'sparkle', freq: 1318, gain: 0.12 });
  cues.push({ id: 'detail-195', time: 19.5 + ext, kind: 'tick', freq: 1100, gain: 0.12 });
  cues.push({ id: 'outro-243', time: 24.3 + ext, kind: 'outro', gain: 0.22 });

  return cues;
}

const SW_CUES = buildSoftwareWowCues();

function makeNoise(ctx: BaseAudioContext, dur: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function triggerSwCue(ctx: BaseAudioContext, dest: AudioNode, cue: SwCue, at: number) {
  const t = Math.max(0, at);
  const g = cue.gain ?? 0.2;

  if (cue.kind === 'kick' || cue.kind === 'drop') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const f0 = cue.kind === 'drop' ? 165 : 122;
    const dur = cue.kind === 'drop' ? 0.34 : 0.19;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + dur * 0.6);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(g, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    return;
  }

  if (cue.kind === 'snare' || cue.kind === 'hat') {
    const dur = cue.kind === 'snare' ? 0.14 : 0.045;
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx, dur);
    const flt = ctx.createBiquadFilter();
    flt.type = cue.kind === 'snare' ? 'bandpass' : 'highpass';
    flt.frequency.value = cue.kind === 'snare' ? 1900 : 6200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(g, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(dest);
    src.start(t);
    src.stop(t + dur + 0.01);
    return;
  }

  if (cue.kind === 'tick' || cue.kind === 'sparkle') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = cue.kind === 'sparkle' ? 'sine' : 'triangle';
    const f = cue.freq ?? 1200;
    const dur = cue.kind === 'sparkle' ? 0.42 : 0.08;
    osc.frequency.setValueAtTime(f, t);
    if (cue.kind === 'sparkle') {
      osc.frequency.exponentialRampToValueAtTime(f * 1.5, t + dur);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(g, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    return;
  }

  if (cue.kind === 'pad' || cue.kind === 'outro') {
    const base = cue.freq ?? 146.83;
    const chord =
      cue.kind === 'outro'
        ? [110, 164.81, 220, 277.18, 329.63]
        : [base, base * 1.25, base * 1.5];
    const dur = cue.kind === 'outro' ? 2.1 : 2.3;
    chord.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100, t);
      lp.frequency.exponentialRampToValueAtTime(360, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(g / (idx * 0.45 + 1.5), t + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    });
  }
}

export class SoftwareWowSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastTime = -1;

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.ensure();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents() {
    this.fired.clear();
    this.lastTime = -1;
  }

  private ensure() {
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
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
    this.ensure();
    if (!this.ctx || !this.master) return;
    if (timeSec < this.lastTime - 0.25) this.fired.clear();

    const now = this.ctx.currentTime;
    for (const cue of SW_CUES) {
      if (!this.fired.has(cue.id) && cue.time <= timeSec && cue.time >= Math.max(0, timeSec - 0.14)) {
        this.fired.add(cue.id);
        triggerSwCue(this.ctx, this.master, cue, now);
      }
    }
    this.lastTime = timeSec;
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.master = null;
    }
  }
}

export async function renderSoftwareWowOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const safeLoops = Math.max(1, loops);
  const total = SOFTWAREWOW_DURATION * safeLoops;
  const offline = new OfflineAudioContext(2, Math.max(1, Math.ceil(total * sampleRate)), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.88;
  master.connect(offline.destination);

  for (let l = 0; l < safeLoops; l++) {
    const offset = l * SOFTWAREWOW_DURATION;
    for (const cue of SW_CUES) {
      triggerSwCue(offline, master, cue, offset + cue.time);
    }
  }
  return offline.startRendering();
}
