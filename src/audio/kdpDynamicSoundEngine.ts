import { KDP_DYNAMIC_DURATION } from '../engine/kdpDynamicTimeline';

/**
 * Percussive Stomp, Woodblock & Tight Sub-Kick Groove Engine (122 BPM)
 * tailored to the 22.00s Krugersdorp Painting Dynamic Kinetic Opener.
 */

const STEP_DUR = 60 / 122 / 4; // 16th-note step (~0.12295s)

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.25): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleKick(ctx: BaseAudioContext, dest: AudioNode, when: number, vol = 0.34) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(138, when);
  osc.frequency.exponentialRampToValueAtTime(44, when + 0.085);
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.19);
  osc.connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + 0.21);
}

function scheduleWoodblock(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  pitch = 780,
  vol = 0.14
) {
  const osc = ctx.createOscillator();
  const bp = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(pitch, when);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, when + 0.045);
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(pitch * 1.15, when);
  bp.Q.setValueAtTime(4.5, when);
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.065);
  osc.connect(bp).connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + 0.075);
}

function scheduleClapSnap(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.15
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1650, when);
  bp.Q.setValueAtTime(1.5, when);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.11);
  src.connect(bp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.13);
}

function scheduleHiHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.048
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7600, when);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.04);
  src.connect(hp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.05);
}

function triggerGrooveStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  stepIdx: number,
  when: number
) {
  const s = ((stepIdx % 16) + 16) % 16;
  const bar = Math.floor(stepIdx / 16);

  // Clean 4-on-the-floor & syncopated percussive stomp feel
  if (s === 0 || s === 6 || s === 10) {
    scheduleKick(ctx, dest, when, s === 0 ? 0.34 : 0.24);
  }
  if (s === 4 || s === 12) {
    scheduleClapSnap(ctx, dest, noiseBuf, when, 0.16);
  }
  // Bongo / woodblock syncopation mirroring reference video percussion
  if (s === 2) {
    scheduleWoodblock(ctx, dest, when, bar % 2 === 0 ? 840 : 720, 0.13);
  } else if (s === 7) {
    scheduleWoodblock(ctx, dest, when, 620, 0.11);
  } else if (s === 11) {
    scheduleWoodblock(ctx, dest, when, 920, 0.12);
  } else if (s === 14) {
    scheduleWoodblock(ctx, dest, when, 690, 0.1);
  }
  if (s % 2 === 0) {
    scheduleHiHat(ctx, dest, noiseBuf, when, s % 4 === 2 ? 0.062 : 0.036);
  }
}

export class KdpDynamicSoundEngine {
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
      this.masterGain.gain.value = this.muted ? 0 : 0.82;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.25);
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
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.82, this.ctx.currentTime, 0.02);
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

    const t = ((timeSec % KDP_DYNAMIC_DURATION) + KDP_DYNAMIC_DURATION) % KDP_DYNAMIC_DURATION;
    const stepIdx = Math.floor(t / STEP_DUR);

    if (stepIdx !== this.lastStepIdx) {
      this.lastStepIdx = stepIdx;
      triggerGrooveStep(
        this.ctx,
        this.masterGain,
        this.noiseBuf,
        stepIdx,
        this.ctx.currentTime + 0.008
      );
    }
  }
}

export async function renderKdpDynamicOfflineAudioBuffer(
  durationSec = KDP_DYNAMIC_DURATION,
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = durationSec * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.82;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.25);
  const totalSteps = Math.floor(totalSec / STEP_DUR);

  for (let s = 0; s < totalSteps; s++) {
    triggerGrooveStep(offline, master, noiseBuf, s, s * STEP_DUR);
  }

  return offline.startRendering();
}
