import { KDP_TRENDY_DURATION } from '../engine/kdpTrendyTimeline';

// Studies 66–69: Krugersdorp Painting Trendy Mosaic Intro Audio
// Energetic 126 BPM Future-Bass / Modern Pop-House groove matching the VideoHive reference:
// punchy kick, crisp clap/snap, syncopated vocal-like synth plucks, warm sub-bass, and whip-pan sweeps!

function createNoiseBuf(ctx: BaseAudioContext, sec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * sec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 6669126;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function triggerKick(ctx: BaseAudioContext, dest: AudioNode, when: number, vol = 0.44): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(155, when);
  osc.frequency.exponentialRampToValueAtTime(44, when + 0.1);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
  osc.connect(gain).connect(dest);
  osc.start(when);
  osc.stop(when + 0.2);
}

function triggerClap(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noise: AudioBuffer,
  when: number,
  vol = 0.24
): void {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1950, when);
  bp.Q.setValueAtTime(1.2, when);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.12);
  src.connect(bp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.14);
}

function triggerHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noise: AudioBuffer,
  when: number,
  vol = 0.075
): void {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(8400, when);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
  src.connect(hp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.05);
}

// Formant-filtered bright pluck mimicking the upbeat vocal-chop synth riff in the reference!
function triggerVocalPluck(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  freq: number,
  dur = 0.22,
  vol = 0.11
): void {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, when);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sawtooth';
  osc2.frequency.setValueAtTime(freq * 2, when);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1350, when);
  bp.frequency.exponentialRampToValueAtTime(720, when + dur);
  bp.Q.setValueAtTime(2.4, when);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  osc.connect(bp);
  osc2.connect(bp);
  bp.connect(gain).connect(dest);
  osc.start(when);
  osc2.start(when);
  osc.stop(when + dur + 0.02);
  osc2.stop(when + dur + 0.02);
}

function triggerChordPad(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  freqs: number[],
  dur = 0.42,
  vol = 0.06
): void {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(3400, when);
  lp.frequency.exponentialRampToValueAtTime(760, when + dur);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.016);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  lp.connect(gain).connect(dest);
  freqs.forEach((f) => {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, when);
    osc.connect(lp);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  });
}

function triggerWhipWhoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noise: AudioBuffer,
  when: number,
  vol = 0.16
): void {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(480, when);
  bp.frequency.exponentialRampToValueAtTime(3200, when + 0.14);
  bp.Q.setValueAtTime(1.1, when);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.2);
  src.connect(bp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.22);
}

// Upbeat G-minor / Bb-major pop-house progression matching the glossy Trendy Intro mood!
const CHORDS: number[][] = [
  [196.0, 233.08, 293.66, 349.23], // Gm7
  [155.56, 233.08, 293.66, 392.0], // Ebmaj7
  [233.08, 293.66, 349.23, 440.0], // Bbmaj7
  [174.61, 220.0, 261.63, 349.23], // F6
];

const RIFF_NOTES = [587.33, 698.46, 587.33, 523.25, 466.16, 523.25, 587.33, 466.16];
const STEP_DUR = 60 / 126 / 2; // 126 BPM 8th-note (~0.2381s)
const CUT_WHOOSHES = [2.8, 6.4, 10.6, 14.4, 15.6];

function scheduleTrendyGroove(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noise: AudioBuffer,
  baseWhen: number,
  durationSec: number
): void {
  const totalSteps = Math.floor(durationSec / STEP_DUR);
  for (let step = 0; step < totalSteps; step++) {
    const t = step * STEP_DUR;
    if (t >= durationSec - 1.8) break; // Clean ring-out over final logo lock!
    const when = baseWhen + t;
    const barStep = step % 8;
    const chord = CHORDS[Math.floor(step / 8) % CHORDS.length];

    if (barStep === 0 || barStep === 2 || barStep === 4 || barStep === 6) {
      triggerKick(ctx, dest, when, barStep === 0 ? 0.44 : 0.36);
    }
    if (barStep === 2 || barStep === 6) {
      triggerClap(ctx, dest, noise, when, 0.22);
    }
    if (barStep % 2 === 1) {
      triggerHat(ctx, dest, noise, when, 0.072);
    }
    if (barStep === 0 || barStep === 3) {
      triggerChordPad(ctx, dest, when, chord, barStep === 0 ? 0.42 : 0.28, 0.058);
    }
    if (barStep === 0 || barStep === 2 || barStep === 3 || barStep === 5 || barStep === 7) {
      const note = RIFF_NOTES[step % RIFF_NOTES.length];
      triggerVocalPluck(ctx, dest, when, note, 0.21, 0.1);
    }
  }

  // Final resolved chord tail during logo hold
  if (durationSec > 16.0) {
    triggerChordPad(ctx, dest, baseWhen + 15.9, CHORDS[2], 1.7, 0.075);
  }

  CUT_WHOOSHES.forEach((at) => {
    if (at < durationSec) {
      triggerWhipWhoosh(ctx, dest, noise, baseWhen + at, 0.15);
    }
  });
}

export class KdpTrendySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private lastT = -1;
  private stepCursor = -1;
  private firedCuts = new Set<string>();
  private muted = true;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.88, this.ctx.currentTime, 0.02);
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.88;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuf(this.ctx, 0.5);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public sync(timeSec: number, isPlaying: boolean): void {
    if (!isPlaying || this.muted) {
      this.lastT = -1;
      return;
    }
    this.unlock();
    if (!this.ctx || !this.masterGain || !this.noiseBuf) return;

    const t = ((timeSec % KDP_TRENDY_DURATION) + KDP_TRENDY_DURATION) % KDP_TRENDY_DURATION;
    if (this.lastT < 0 || t < this.lastT - 0.15 || t > this.lastT + 0.45) {
      this.firedCuts.clear();
      this.stepCursor = Math.floor(t / STEP_DUR) - 1;
    }

    const now = this.ctx.currentTime;
    const step = Math.floor(t / STEP_DUR);
    if (step !== this.stepCursor && t < KDP_TRENDY_DURATION - 1.8) {
      this.stepCursor = step;
      const barStep = step % 8;
      const chord = CHORDS[Math.floor(step / 8) % CHORDS.length];

      if (barStep === 0 || barStep === 2 || barStep === 4 || barStep === 6) {
        triggerKick(this.ctx, this.masterGain, now, barStep === 0 ? 0.44 : 0.36);
      }
      if (barStep === 2 || barStep === 6) {
        triggerClap(this.ctx, this.masterGain, this.noiseBuf, now, 0.22);
      }
      if (barStep % 2 === 1) {
        triggerHat(this.ctx, this.masterGain, this.noiseBuf, now, 0.072);
      }
      if (barStep === 0 || barStep === 3) {
        triggerChordPad(this.ctx, this.masterGain, now, chord, barStep === 0 ? 0.42 : 0.28, 0.058);
      }
      if (barStep === 0 || barStep === 2 || barStep === 3 || barStep === 5 || barStep === 7) {
        const note = RIFF_NOTES[step % RIFF_NOTES.length];
        triggerVocalPluck(this.ctx, this.masterGain, now, note, 0.21, 0.1);
      }
    }

    if (t >= 15.9 && t < 16.1 && !this.firedCuts.has('outro-chord')) {
      this.firedCuts.add('outro-chord');
      triggerChordPad(this.ctx, this.masterGain, now, CHORDS[2], 1.7, 0.075);
    }

    CUT_WHOOSHES.forEach((at) => {
      const id = `cut-${at}`;
      if (t >= at && t < at + 0.15 && !this.firedCuts.has(id)) {
        this.firedCuts.add(id);
        triggerWhipWhoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.15);
      }
    });

    this.lastT = t;
  }

  public stop(): void {
    this.lastT = -1;
    this.firedCuts.clear();
  }
}

export async function renderKdpTrendyOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDur = KDP_TRENDY_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.9;
  master.connect(offline.destination);

  const noise = createNoiseBuf(offline, 0.5);
  for (let loop = 0; loop < loops; loop++) {
    scheduleTrendyGroove(offline, master, noise, loop * KDP_TRENDY_DURATION, KDP_TRENDY_DURATION);
  }
  return offline.startRendering();
}
