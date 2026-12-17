import { ALBERTON_POWERPLUS_DURATION } from '../engine/albertonPowerPlusTimeline';

// ============================================================================
// ALBERTON BATTERY MART · POWER PLUS 652 MOTION UI AUDIO ENGINE (21.50s)
// Modern dark-UI deep electronic pulse (116 BPM) + tactile Apple/AE motion foley
// Clean, commercial-safe, zero explicit lyrics — works identically in live
// 60fps preview AND offline MP4 export!
// ============================================================================

const BPM = 116;
const STEP_SEC = 60 / BPM / 4; // 16th-note grid

interface FxCue {
  time: number;
  kind:
    | 'padIntro'
    | 'portalSwell'
    | 'cardDrop'
    | 'ringPing'
    | 'barSlide'
    | 'sheenChime'
    | 'panWhoosh'
    | 'irisOpen'
    | 'glassPop'
    | 'callSlide'
    | 'irisClose'
    | 'resolveChord';
  pitch?: number;
  gain?: number;
}

const FX_CUES: FxCue[] = [
  { time: 0.05, kind: 'padIntro', pitch: 146.83, gain: 0.16 },
  { time: 1.85, kind: 'portalSwell', pitch: 260, gain: 0.18 },
  { time: 2.28, kind: 'cardDrop', pitch: 98, gain: 0.24 },
  { time: 5.82, kind: 'ringPing', pitch: 587.33, gain: 0.15 },
  { time: 7.55, kind: 'barSlide', pitch: 380, gain: 0.17 },
  { time: 8.42, kind: 'sheenChime', pitch: 880, gain: 0.11 },
  { time: 9.95, kind: 'panWhoosh', pitch: 340, gain: 0.13 },
  { time: 10.28, kind: 'ringPing', pitch: 659.25, gain: 0.15 },
  { time: 11.68, kind: 'panWhoosh', pitch: 410, gain: 0.13 },
  { time: 11.92, kind: 'ringPing', pitch: 783.99, gain: 0.16 },
  { time: 13.18, kind: 'panWhoosh', pitch: 300, gain: 0.12 },
  { time: 14.7, kind: 'irisOpen', pitch: 440, gain: 0.21 },
  { time: 16.32, kind: 'glassPop', pitch: 620, gain: 0.18 },
  { time: 17.55, kind: 'callSlide', pitch: 480, gain: 0.18 },
  { time: 18.85, kind: 'irisClose', pitch: 520, gain: 0.2 },
  { time: 19.25, kind: 'resolveChord', pitch: 293.66, gain: 0.21 },
];

function makeNoise(ctx: BaseAudioContext, dur: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let s = 918273;
  for (let i = 0; i < len; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    data[i] = ((s >>> 16) / 32768 - 1) * 0.85;
  }
  return buf;
}

// Crisp modern dark-UI 116 BPM groove running across Acts 2–4 (2.30s → 18.80s)
function playBeatStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  stepIdx: number,
  atTime: number
) {
  const sec = stepIdx * STEP_SEC;
  if (sec < 2.3 || sec >= 18.75) return;

  const pos = stepIdx % 16;
  const bar = Math.floor(stepIdx / 16) % 4;
  // Subtle dynamic lift on Act 3 telemetry & Act 4 map
  const energy = sec < 5.2 ? 0.72 : sec < 14.3 ? 0.94 : 1.0;

  // Deep tight trap/electronic kick on 0, 6, 10 (modern smooth hip-hop/tech bounce)
  if (pos === 0 || pos === 6 || pos === 10) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, atTime);
    osc.frequency.exponentialRampToValueAtTime(42, atTime + 0.11);
    const amp = (pos === 0 ? 0.26 : 0.2) * energy;
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(amp, atTime + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.18);
    osc.connect(g);
    g.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + 0.19);
  }

  // Crisp dry rim/clap snap on beats 2 & 4 (pos 4, 12)
  if (pos === 4 || pos === 12) {
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx, 0.075);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(0.11 * energy, atTime + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.068);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(atTime);
    src.stop(atTime + 0.08);
  }

  // Silky closed hi-hat 8ths + subtle 16th ghost ticks
  if (pos % 2 === 0 || (pos === 15 && bar % 2 === 1)) {
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx, 0.028);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    const g = ctx.createGain();
    const hatAmp = (pos % 4 === 2 ? 0.042 : 0.025) * energy;
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(hatAmp, atTime + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.024);
    src.connect(hp);
    hp.connect(g);
    g.connect(dest);
    src.start(atTime);
    src.stop(atTime + 0.03);
  }

  // Warm dark sub-bass root pulse (D minor: D2 -> Bb1 -> C2 -> A1)
  if (pos === 0 || pos === 10) {
    const roots = [73.42, 58.27, 65.41, 55.0];
    const freq = roots[bar];
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, atTime);
    lp.type = 'lowpass';
    lp.frequency.value = 210;
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(0.14 * energy, atTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.32);
    osc.connect(lp);
    lp.connect(g);
    g.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + 0.34);
  }

  // Minimalist atmospheric plucked chord accent on bar beat 1 & offbeat 3
  if (pos === 0 || pos === 8) {
    const chords = [
      [293.66, 349.23, 440.0], // Dm
      [233.08, 293.66, 349.23], // Bb
      [261.63, 329.63, 392.0], // C
      [220.0, 261.63, 329.63], // Am
    ];
    const notes = chords[bar];
    notes.forEach((f) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, atTime);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, atTime);
      lp.frequency.exponentialRampToValueAtTime(420, atTime + 0.24);
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(0.032 * energy, atTime + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.26);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(atTime);
      osc.stop(atTime + 0.28);
    });
  }
}

function playFxCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: FxCue,
  atTime: number
) {
  const gain = cue.gain ?? 0.16;

  if (cue.kind === 'padIntro') {
    const freqs = [146.83, 220.0, 293.66, 349.23];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, atTime);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(320, atTime);
      lp.frequency.exponentialRampToValueAtTime(1250, atTime + 1.5);
      lp.frequency.exponentialRampToValueAtTime(360, atTime + 2.2);
      g.gain.setValueAtTime(0.0001, atTime);
      g.gain.linearRampToValueAtTime(gain * (i === 0 ? 0.45 : 0.18), atTime + 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, atTime + 2.25);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(atTime);
      osc.stop(atTime + 2.3);
    });
    return;
  }

  if (cue.kind === 'cardDrop') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, atTime);
    osc.frequency.exponentialRampToValueAtTime(44, atTime + 0.35);
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain, atTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.42);
    osc.connect(g);
    g.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + 0.44);
    return;
  }

  if (cue.kind === 'ringPing' || cue.kind === 'sheenChime' || cue.kind === 'glassPop') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = cue.pitch ?? 640;
    osc.frequency.setValueAtTime(base, atTime);
    if (cue.kind === 'glassPop') {
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, atTime + 0.07);
    } else if (cue.kind === 'ringPing') {
      osc.frequency.exponentialRampToValueAtTime(base * 1.06, atTime + 0.18);
    }
    const dur = cue.kind === 'glassPop' ? 0.15 : 0.28;
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain, atTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + dur + 0.02);
    return;
  }

  if (cue.kind === 'callSlide') {
    // Ascending silky glide across the glass capsule + bright call-connected chime!
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, atTime);
    osc.frequency.exponentialRampToValueAtTime(740, atTime + 0.85);
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain * 0.55, atTime + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.92);
    osc.connect(g);
    g.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + 0.95);

    // Double crisp green-connect harmonic chime at end of slide (+0.78s)
    [587.33, 880.0].forEach((f, idx) => {
      const t0 = atTime + 0.72 + idx * 0.08;
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(f, t0);
      g2.gain.setValueAtTime(0.0001, t0);
      g2.gain.linearRampToValueAtTime(gain * 0.72, t0 + 0.01);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
      o2.connect(g2);
      g2.connect(dest);
      o2.start(t0);
      o2.stop(t0 + 0.36);
    });
    return;
  }

  if (
    cue.kind === 'portalSwell' ||
    cue.kind === 'barSlide' ||
    cue.kind === 'panWhoosh' ||
    cue.kind === 'irisOpen' ||
    cue.kind === 'irisClose'
  ) {
    const dur =
      cue.kind === 'irisOpen' || cue.kind === 'irisClose'
        ? 0.46
        : cue.kind === 'portalSwell'
        ? 0.42
        : 0.32;
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx, dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const base = cue.pitch ?? 380;
    if (cue.kind === 'irisClose') {
      bp.frequency.setValueAtTime(base * 2.1, atTime);
      bp.frequency.exponentialRampToValueAtTime(base * 0.55, atTime + dur * 0.92);
    } else {
      bp.frequency.setValueAtTime(base * 0.55, atTime);
      bp.frequency.exponentialRampToValueAtTime(base * 1.9, atTime + dur * 0.5);
      bp.frequency.exponentialRampToValueAtTime(base * 0.7, atTime + dur * 0.95);
    }
    bp.Q.value = 1.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain * 0.55, atTime + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(atTime);
    src.stop(atTime + dur + 0.02);
    return;
  }

  if (cue.kind === 'resolveChord') {
    // Clean, luminous D-major-9 brand resolve chord on bright studio finale
    const notes = [146.83, 293.66, 369.99, 440.0, 587.33];
    notes.forEach((f, idx) => {
      const t0 = atTime + idx * 0.04;
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t0);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, t0);
      lp.frequency.exponentialRampToValueAtTime(480, t0 + 2.0);
      const peak = gain * (idx === 0 ? 0.42 : 0.16);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.1);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 2.15);
    });
  }
}

export class AlbertonPowerPlusSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private lastTime = -1;
  private lastStepIdx = -1;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents(): void {
    this.lastTime = -1;
    this.lastStepIdx = -1;
  }

  public stop(): void {
    this.resetEvents();
  }

  public update(timeSec: number, playing: boolean): void {
    if (!playing || this.muted || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') return;

    const t =
      ((timeSec % ALBERTON_POWERPLUS_DURATION) + ALBERTON_POWERPLUS_DURATION) %
      ALBERTON_POWERPLUS_DURATION;

    if (this.lastTime < 0 || t < this.lastTime - 0.5) {
      this.lastTime = Math.max(0, t - 0.02);
      this.lastStepIdx = Math.floor(t / STEP_SEC) - 1;
    }

    const now = this.ctx.currentTime;
    const stepIdx = Math.floor(t / STEP_SEC);
    if (stepIdx > this.lastStepIdx) {
      for (let s = this.lastStepIdx + 1; s <= Math.min(stepIdx, this.lastStepIdx + 2); s++) {
        playBeatStep(this.ctx, this.masterGain, s, now);
      }
      this.lastStepIdx = stepIdx;
    }

    for (const cue of FX_CUES) {
      if (cue.time > this.lastTime && cue.time <= t) {
        playFxCue(this.ctx, this.masterGain, cue, now);
      }
    }

    this.lastTime = t;
  }
}

export async function renderAlbertonPowerPlusOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const safeLoops = Math.max(1, loops);
  const totalDur = ALBERTON_POWERPLUS_DURATION * safeLoops;
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  const offline = new OfflineCtx(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.78;
  master.connect(offline.destination);

  for (let l = 0; l < safeLoops; l++) {
    const offset = l * ALBERTON_POWERPLUS_DURATION;
    const totalSteps = Math.floor(ALBERTON_POWERPLUS_DURATION / STEP_SEC);
    for (let s = 0; s < totalSteps; s++) {
      playBeatStep(offline, master, s, offset + s * STEP_SEC);
    }
    for (const cue of FX_CUES) {
      if (cue.time < ALBERTON_POWERPLUS_DURATION) {
        playFxCue(offline, master, cue, offset + cue.time);
      }
    }
  }

  return offline.startRendering();
}
