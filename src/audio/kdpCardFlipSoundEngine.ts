import {
  KDP_CARDFLIP_CARD_COUNT,
  KDP_CARDFLIP_DURATION,
  KDP_CARDFLIP_SLIDE_DUR,
} from '../engine/kdpCardFlipTimeline';

/**
 * Smooth Editorial Lo-Fi House & Tactile Card-Flip Audio Engine
 * synchronized to the 5-card 12.50s (2.50s/card) Krugersdorp Painting 3D Postcard Carousel.
 */

const CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0], // G6
  [293.66, 349.23, 440.0, 523.25], // Dm7
];

const BASS_NOTES = [65.41, 55.0, 43.65, 49.0, 73.42];

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.6): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleRhodesChord(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freqs: number[],
  when: number,
  dur = 1.6,
  vol = 0.085
) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1450, when);
  lp.frequency.exponentialRampToValueAtTime(520, when + dur);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.03);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);

  lp.connect(amp).connect(dest);

  for (const f of freqs) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, when);
    osc.connect(lp);
    osc.start(when);
    osc.stop(when + dur + 0.04);
  }
}

function scheduleWarmKick(ctx: BaseAudioContext, dest: AudioNode, when: number, vol = 0.28) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(118, when);
  osc.frequency.exponentialRampToValueAtTime(44, when + 0.09);
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.22);
  osc.connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + 0.24);
}

function scheduleWarmBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  hz: number,
  when: number,
  dur = 0.55,
  vol = 0.2
) {
  const osc = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(hz, when);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(340, when);
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);
  osc.connect(lp).connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.04);
}

function scheduleBrushHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.045
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(6400, when);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.06);
  src.connect(hp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.07);
}

function scheduleCardFlipWhoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.14
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(380, when);
  bp.frequency.exponentialRampToValueAtTime(1650, when + 0.22);
  bp.frequency.exponentialRampToValueAtTime(420, when + 0.48);
  bp.Q.setValueAtTime(1.8, when);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.2);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.5);

  src.connect(bp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.54);
}

function triggerStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  stepIdx: number,
  when: number
) {
  // 8 steps per 2.50s card = 0.3125s per step (~96 BPM)
  const cardIdx = Math.floor(stepIdx / 8) % KDP_CARDFLIP_CARD_COUNT;
  const s = ((stepIdx % 8) + 8) % 8;
  const chord = CHORDS[cardIdx];
  const bass = BASS_NOTES[cardIdx];

  if (s === 0) {
    scheduleRhodesChord(ctx, dest, chord, when, 1.9, 0.09);
    scheduleWarmKick(ctx, dest, when, 0.27);
    scheduleWarmBass(ctx, dest, bass, when, 0.72, 0.21);
  }
  if (s === 2 || s === 6) {
    scheduleBrushHat(ctx, dest, noiseBuf, when, 0.055);
  }
  if (s === 3) {
    scheduleWarmKick(ctx, dest, when, 0.19);
    scheduleWarmBass(ctx, dest, bass * 1.5, when, 0.42, 0.14);
  }
  if (s === 4) {
    scheduleBrushHat(ctx, dest, noiseBuf, when, 0.07);
  }
  if (s === 5) {
    // Tactile soft card-flip swoosh right as the card begins leaning into the 3D flip
    scheduleCardFlipWhoosh(ctx, dest, noiseBuf, when + 0.06, 0.13);
  }
}

export class KdpCardFlipSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastStepIdx = -1;

  public unlock() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.65);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) {
      this.unlock();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public stop() {
    this.lastStepIdx = -1;
  }

  public sync(timeSec: number, playing: boolean) {
    if (!playing || this.muted) return;
    if (!this.ctx || !this.masterGain || !this.noiseBuf) {
      this.unlock();
      if (!this.ctx || !this.masterGain || !this.noiseBuf) return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const t = ((timeSec % KDP_CARDFLIP_DURATION) + KDP_CARDFLIP_DURATION) % KDP_CARDFLIP_DURATION;
    const stepDur = KDP_CARDFLIP_SLIDE_DUR / 8; // 0.3125s
    const stepIdx = Math.floor(t / stepDur);

    if (stepIdx !== this.lastStepIdx) {
      this.lastStepIdx = stepIdx;
      triggerStep(this.ctx, this.masterGain, this.noiseBuf, stepIdx, this.ctx.currentTime + 0.008);
    }
  }
}

export async function renderKdpCardFlipOfflineAudioBuffer(
  durationSec = KDP_CARDFLIP_DURATION,
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = durationSec * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.65);
  const stepDur = KDP_CARDFLIP_SLIDE_DUR / 8;
  const totalSteps = Math.floor(totalSec / stepDur);

  for (let s = 0; s < totalSteps; s++) {
    triggerStep(offline, master, noiseBuf, s, s * stepDur);
  }

  return offline.startRendering();
}
