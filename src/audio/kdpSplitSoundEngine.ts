import { KDP_SPLIT_DURATION } from '../engine/kdpSplitTimeline';

// Studies 62 & 63: Krugersdorp Painting Split-Screen Minimal Slideshow Audio
// Upbeat 122 BPM Modern Future-Bass / Electronic Pop groove matching the Envato reference energy:
// punchy kick, crisp finger-snap snare, airy filtered supersaw chord stabs, glossy sub-bass,
// and silky transition air-swooshes synced to every bento slide!

function createNoiseBuffer(ctx: BaseAudioContext, durationSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 6263122;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buffer;
}

function triggerKick(ctx: BaseAudioContext, dest: AudioNode, when: number, vol = 0.42): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(145, when);
  osc.frequency.exponentialRampToValueAtTime(42, when + 0.11);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.19);
  osc.connect(gain).connect(dest);
  osc.start(when);
  osc.stop(when + 0.21);
}

function triggerSnapClap(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.22
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2150, when);
  bp.Q.setValueAtTime(1.4, when);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);
  src.connect(bp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.12);
}

function triggerHiHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.075
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7800, when);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
  src.connect(hp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.05);
}

function triggerFutureChordStab(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  freqs: number[],
  dur = 0.34,
  vol = 0.075
): void {
  const filt = ctx.createBiquadFilter();
  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(4200, when);
  filt.frequency.exponentialRampToValueAtTime(680, when + dur);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  filt.connect(gain).connect(dest);

  freqs.forEach((f) => {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, when);
    osc.connect(filt);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  });
}

function triggerAirWhoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.14
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(650, when);
  bp.frequency.exponentialRampToValueAtTime(2800, when + 0.18);
  bp.Q.setValueAtTime(1.1, when);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
  src.connect(bp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.24);
}

// Bright Future-Pop chord progression in F-major / D-minor (matches the sunlit fashion-editorial groove!)
const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 349.23], // G6
  [146.83, 220.0, 261.63, 329.63], // Dm9
  [130.81, 196.0, 246.94, 293.66], // Cmaj9
];

const STEP_DUR = 60 / 122 / 2; // 122 BPM eighth-note grid (~0.2459s)

function scheduleKdpSplitGroove(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  baseWhen: number,
  durationSec: number
): void {
  const totalSteps = Math.floor(durationSec / STEP_DUR);
  for (let step = 0; step < totalSteps; step++) {
    const t = step * STEP_DUR;
    if (t >= durationSec - 0.35) break;
    const when = baseWhen + t;
    const barStep = step % 8;
    const chord = CHORDS[Math.floor(step / 8) % CHORDS.length];

    if (barStep === 0 || barStep === 3 || barStep === 6) {
      triggerKick(ctx, dest, when, barStep === 0 ? 0.42 : 0.32);
    }
    if (barStep === 2 || barStep === 6) {
      triggerSnapClap(ctx, dest, noiseBuf, when, 0.2);
    }
    if (barStep % 2 === 1) {
      triggerHiHat(ctx, dest, noiseBuf, when, 0.068);
    }
    if (barStep === 0 || barStep === 3 || barStep === 5) {
      triggerFutureChordStab(
        ctx,
        dest,
        when,
        chord,
        barStep === 0 ? 0.42 : 0.26,
        barStep === 0 ? 0.078 : 0.055
      );
    }
  }

  // Silky transition air-swooshes synced to bento pans
  [2.7, 5.6, 8.3, 11.8].forEach((at) => {
    if (at < durationSec) {
      triggerAirWhoosh(ctx, dest, noiseBuf, baseWhen + at, 0.14);
    }
  });
}

export class KdpSplitSoundEngine {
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
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.5);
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

    const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;
    if (this.lastT < 0 || t < this.lastT - 0.15 || t > this.lastT + 0.45) {
      this.firedCuts.clear();
      this.stepCursor = Math.floor(t / STEP_DUR) - 1;
    }

    const now = this.ctx.currentTime;
    const step = Math.floor(t / STEP_DUR);
    if (step !== this.stepCursor && t < KDP_SPLIT_DURATION - 0.35) {
      this.stepCursor = step;
      const barStep = step % 8;
      const chord = CHORDS[Math.floor(step / 8) % CHORDS.length];

      if (barStep === 0 || barStep === 3 || barStep === 6) {
        triggerKick(this.ctx, this.masterGain, now, barStep === 0 ? 0.42 : 0.32);
      }
      if (barStep === 2 || barStep === 6) {
        triggerSnapClap(this.ctx, this.masterGain, this.noiseBuf, now, 0.2);
      }
      if (barStep % 2 === 1) {
        triggerHiHat(this.ctx, this.masterGain, this.noiseBuf, now, 0.068);
      }
      if (barStep === 0 || barStep === 3 || barStep === 5) {
        triggerFutureChordStab(
          this.ctx,
          this.masterGain,
          now,
          chord,
          barStep === 0 ? 0.42 : 0.26,
          barStep === 0 ? 0.078 : 0.055
        );
      }
    }

    [2.7, 5.6, 8.3, 11.8].forEach((at) => {
      const id = `cut-${at}`;
      if (t >= at && t < at + 0.16 && !this.firedCuts.has(id)) {
        this.firedCuts.add(id);
        triggerAirWhoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.14);
      }
    });

    this.lastT = t;
  }

  public stop(): void {
    this.lastT = -1;
    this.firedCuts.clear();
  }
}

export async function renderKdpSplitOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDur = KDP_SPLIT_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.9;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.5);
  for (let loop = 0; loop < loops; loop++) {
    scheduleKdpSplitGroove(offline, master, noiseBuf, loop * KDP_SPLIT_DURATION, KDP_SPLIT_DURATION);
  }
  return offline.startRendering();
}
