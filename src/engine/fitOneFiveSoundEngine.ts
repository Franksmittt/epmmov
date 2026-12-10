import { FIT15_DURATION } from './fitOneFiveTimeline';

// ============================================================================
// STUDY 49: FIT ONE FIVE NASHVILLE — 16.00s HIGH-ENERGY TRAP / FITNESS AUDIO
// Procedural 125 BPM trap/EDM score with punchy 808 kicks, crisp claps,
// 12.5Hz strobe snare buildup (4.72–5.39s), heavy 5.52s bass drop, ink stutter
// hits (10.12–10.78s), and authoritative 14.00s logo sub-impact.
// ============================================================================

interface BeatCue {
  id: string;
  time: number;
  kind: 'kick' | 'clap' | 'snareRoll' | 'glitch' | 'drop' | 'stutter' | 'outro';
  freq?: number;
}

function buildCueList(): BeatCue[] {
  const cues: BeatCue[] = [];
  let idx = 0;
  const add = (time: number, kind: BeatCue['kind'], freq?: number) => {
    cues.push({ id: `f15-${idx++}`, time, kind, freq });
  };

  // Glitch zaps synced to horizontal slice bursts
  add(0.04, 'glitch', 920);
  add(0.86, 'glitch', 1100);
  add(2.18, 'glitch', 980);
  add(3.48, 'glitch', 880);
  add(12.74, 'glitch', 1240);

  // Intro groove (0.00–4.60s, ~125 BPM = 0.48s quarter notes)
  for (let t = 0.0; t < 4.65; t += 0.48) {
    const step = Math.round(t / 0.48);
    if (step % 2 === 0) add(t, 'kick', 58);
    else add(t, 'clap', 1800);
  }

  // Exact 12.5Hz strobe buildup snare roll (4.72–5.36s, every 80ms)
  for (let i = 0; i < 8; i++) {
    add(4.72 + i * 0.08, 'snareRoll', 260 + i * 65);
  }

  // MASSIVE DROP AT 5.52s!
  add(5.52, 'drop', 52);

  // Post-drop driving trap bounce (5.52–13.90s)
  for (let t = 5.52; t < 13.85; t += 0.48) {
    const step = Math.round((t - 5.52) / 0.48);
    if (t >= 10.10 && t <= 10.78) continue; // ink splatter stutter zone
    if (step % 2 === 0) add(t, 'kick', 50);
    else add(t, 'clap', 2100);
  }

  // Ink splatter stutter hits (10.12–10.78s)
  add(10.12, 'stutter', 420);
  add(10.36, 'stutter', 680);
  add(10.52, 'stutter', 540);
  add(10.64, 'kick', 52);

  // Final FIT1FIVE Logo Impact (14.00s)
  add(14.00, 'outro', 48);

  return cues;
}

const FIT15_CUES = buildCueList();

function makeNoise(ctx: BaseAudioContext, dur = 0.35): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  return buf;
}

function playCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: BeatCue,
  when: number,
  noise: AudioBuffer
) {
  if (cue.kind === 'kick' || cue.kind === 'drop' || cue.kind === 'outro') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = cue.freq ?? 52;
    const dur = cue.kind === 'kick' ? 0.34 : 0.95;
    osc.frequency.setValueAtTime(base * 2.8, when);
    osc.frequency.exponentialRampToValueAtTime(base, when + 0.055);
    osc.frequency.exponentialRampToValueAtTime(base * 0.62, when + dur);

    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(cue.kind === 'kick' ? 0.36 : 0.50, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);

    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.04);

    if (cue.kind === 'drop' || cue.kind === 'outro') {
      // Aggressive distorted trap brass stab on drop & logo
      const saw = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const sg = ctx.createGain();
      saw.type = 'sawtooth';
      saw.frequency.setValueAtTime(cue.kind === 'drop' ? 110 : 82.4, when);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(1600, when);
      flt.frequency.exponentialRampToValueAtTime(240, when + 0.65);
      sg.gain.setValueAtTime(0.001, when);
      sg.gain.linearRampToValueAtTime(0.16, when + 0.015);
      sg.gain.exponentialRampToValueAtTime(0.0006, when + 0.72);
      saw.connect(flt).connect(sg).connect(dest);
      saw.start(when);
      saw.stop(when + 0.76);
    }
    return;
  }

  if (cue.kind === 'clap' || cue.kind === 'snareRoll') {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = cue.freq ?? 1900;
    flt.Q.value = cue.kind === 'snareRoll' ? 3.2 : 1.6;
    const g = ctx.createGain();
    const dur = cue.kind === 'snareRoll' ? 0.075 : 0.14;
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(cue.kind === 'snareRoll' ? 0.18 : 0.22, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    src.connect(flt).connect(g).connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    return;
  }

  // Glitch / ink splatter zap
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const flt = ctx.createBiquadFilter();
  flt.type = 'bandpass';
  const f = cue.freq ?? 960;
  flt.Q.value = 5.0;
  flt.frequency.setValueAtTime(f * 1.7, when);
  flt.frequency.exponentialRampToValueAtTime(f * 0.45, when + 0.12);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.001, when);
  g.gain.linearRampToValueAtTime(0.14, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0008, when + 0.14);
  src.connect(flt).connect(g).connect(dest);
  src.start(when);
  src.stop(when + 0.16);
}

export class FitOneFiveSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = -1;

  private ensureCtx() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = makeNoise(this.ctx, 0.35);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  resetEvents() {
    this.fired.clear();
    this.lastT = -1;
  }

  tick(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain || !this.noiseBuf) return;

    const t = ((timeSec % FIT15_DURATION) + FIT15_DURATION) % FIT15_DURATION;
    if (this.lastT > t + 0.25) {
      this.fired.clear();
    }

    const now = ctx.currentTime;
    for (const cue of FIT15_CUES) {
      if (!this.fired.has(cue.id) && t >= cue.time && t - cue.time < 0.14) {
        this.fired.add(cue.id);
        playCue(ctx, this.masterGain, cue, now + 0.004, this.noiseBuf);
      }
    }
    this.lastT = t;
  }
}

export async function renderFitOneFiveOfflineAudioBuffer(
  sampleRate = 48000
): Promise<AudioBuffer> {
  const offline = new OfflineAudioContext(2, Math.ceil(FIT15_DURATION * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);
  const noise = makeNoise(offline, 0.35);
  for (const cue of FIT15_CUES) {
    playCue(offline, master, cue, cue.time, noise);
  }
  return offline.startRendering();
}
