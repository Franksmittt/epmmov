import {
  KDP_STACK_CARD_COUNT,
  KDP_STACK_CARD_DUR,
  KDP_STACK_DURATION,
} from '../engine/kdpStackTimeline';

/**
 * Minimal Editorial Lo-Fi Pulse & Tactile Card-Stack Rolodex Sound Engine
 * synced cleanly to the 8-card, 12.00s (1.50s/card) vertical card-stack carousel.
 */

const CHORDS: number[][] = [
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [196.0, 246.94, 293.66, 392.0], // G6
];

const BASS_NOTES = [55.0, 43.65, 65.41, 49.0];

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.4): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleWarmPad(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freqs: number[],
  when: number,
  dur = 2.6,
  vol = 0.075
) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1150, when);
  lp.frequency.exponentialRampToValueAtTime(420, when + dur);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.06);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);

  lp.connect(amp).connect(dest);

  for (const f of freqs) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, when);
    osc.connect(lp);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }
}

function scheduleSoftKick(ctx: BaseAudioContext, dest: AudioNode, when: number, vol = 0.25) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(108, when);
  osc.frequency.exponentialRampToValueAtTime(42, when + 0.09);
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.21);
  osc.connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + 0.23);
}

function scheduleSubBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  hz: number,
  when: number,
  dur = 0.7,
  vol = 0.19
) {
  const osc = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(hz, when);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(280, when);
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.025);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);
  osc.connect(lp).connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.04);
}

function scheduleCardFlick(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.11
) {
  // Subtle matte-paper upward slide + soft low-mid tick
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(620, when);
  bp.frequency.exponentialRampToValueAtTime(1950, when + 0.14);
  bp.Q.setValueAtTime(2.2, when);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.06);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.22);

  src.connect(bp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.25);

  const click = ctx.createOscillator();
  const cAmp = ctx.createGain();
  click.type = 'triangle';
  click.frequency.setValueAtTime(310, when + 0.08);
  click.frequency.exponentialRampToValueAtTime(120, when + 0.13);
  cAmp.gain.setValueAtTime(0.06, when + 0.08);
  cAmp.gain.exponentialRampToValueAtTime(0.0008, when + 0.14);
  click.connect(cAmp).connect(dest);
  click.start(when + 0.08);
  click.stop(when + 0.15);
}

function scheduleBrushTick(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.038
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7000, when);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.05);
  src.connect(hp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.06);
}

function triggerStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  stepIdx: number,
  when: number
) {
  // 4 steps per 1.50s card = 0.375s per step (80 BPM laid-back editorial feel)
  const cardIdx = Math.floor(stepIdx / 4) % KDP_STACK_CARD_COUNT;
  const s = ((stepIdx % 4) + 4) % 4;
  const chordIdx = Math.floor(cardIdx / 2) % CHORDS.length;

  if (s === 0) {
    scheduleSoftKick(ctx, dest, when, 0.24);
    scheduleSubBass(ctx, dest, BASS_NOTES[chordIdx], when, 0.72, 0.18);
    if (cardIdx % 2 === 0) {
      scheduleWarmPad(ctx, dest, CHORDS[chordIdx], when, 2.8, 0.075);
    }
  }
  if (s === 1) {
    // Tactile card-stack flick right as the card begins rolling upward
    scheduleCardFlick(ctx, dest, noiseBuf, when + 0.05, 0.11);
  }
  if (s === 2) {
    scheduleBrushTick(ctx, dest, noiseBuf, when, 0.048);
  }
  if (s === 3) {
    scheduleBrushTick(ctx, dest, noiseBuf, when, 0.032);
  }
}

export class KdpStackSoundEngine {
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
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.45);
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

    const t = ((timeSec % KDP_STACK_DURATION) + KDP_STACK_DURATION) % KDP_STACK_DURATION;
    const stepDur = KDP_STACK_CARD_DUR / 4; // 0.375s
    const stepIdx = Math.floor(t / stepDur);

    if (stepIdx !== this.lastStepIdx) {
      this.lastStepIdx = stepIdx;
      triggerStep(this.ctx, this.masterGain, this.noiseBuf, stepIdx, this.ctx.currentTime + 0.008);
    }
  }
}

export async function renderKdpStackOfflineAudioBuffer(
  durationSec = KDP_STACK_DURATION,
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = durationSec * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.45);
  const stepDur = KDP_STACK_CARD_DUR / 4;
  const totalSteps = Math.floor(totalSec / stepDur);

  for (let s = 0; s < totalSteps; s++) {
    triggerStep(offline, master, noiseBuf, s, s * stepDur);
  }

  return offline.startRendering();
}
