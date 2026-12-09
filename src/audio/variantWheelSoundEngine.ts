import { VARIANT_WHEEL_DURATION } from '../engine/variantWheelTimeline';

// Fallback procedural 125-BPM dark tech-house score for the 6.70s Studio Canyon Intro
// (The real 0.00–6.70s soundtrack from the reference video is wired as primary default)

const BEAT_SEC = 60 / 125; // 0.48s

function scheduleKick(ctx: BaseAudioContext, dest: AudioNode, at: number, gainPeak = 0.38) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(148, at);
  osc.frequency.exponentialRampToValueAtTime(44, at + 0.065);
  osc.frequency.exponentialRampToValueAtTime(34, at + 0.24);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainPeak, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);

  osc.connect(g).connect(dest);
  osc.start(at);
  osc.stop(at + 0.27);
}

function scheduleTechBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  hz: number,
  dur: number,
  gainPeak = 0.16,
) {
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(hz, at);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(580, at);
  lpf.frequency.exponentialRampToValueAtTime(135, at + dur);
  lpf.Q.setValueAtTime(3.2, at);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainPeak, at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(lpf).connect(g).connect(dest);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

function scheduleCrispHat(ctx: BaseAudioContext, dest: AudioNode, at: number, gainPeak = 0.055) {
  const dur = 0.05;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.3);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const hpf = ctx.createBiquadFilter();
  hpf.type = 'highpass';
  hpf.frequency.setValueAtTime(7400, at);

  const g = ctx.createGain();
  g.gain.setValueAtTime(gainPeak, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  src.connect(hpf).connect(g).connect(dest);
  src.start(at);
  src.stop(at + dur + 0.01);
}

function scheduleVariantWheelScore(ctx: BaseAudioContext, dest: AudioNode, baseOffset = 0) {
  const at = (t: number) => baseOffset + t;

  // Sub-bass riser pad during 0.00–2.20s pre-drop build
  const pad = ctx.createOscillator();
  pad.type = 'triangle';
  pad.frequency.setValueAtTime(55, at(0));
  const padG = ctx.createGain();
  padG.gain.setValueAtTime(0.0001, at(0));
  padG.gain.linearRampToValueAtTime(0.15, at(1.85));
  padG.gain.exponentialRampToValueAtTime(0.0001, at(2.24));
  pad.connect(padG).connect(dest);
  pad.start(at(0));
  pad.stop(at(2.3));

  // Driving 125-BPM tech-house drop from 2.20s through 6.70s
  const bassNotes = [55.0, 55.0, 65.41, 55.0, 55.0, 61.74, 55.0, 49.0];
  let stepIdx = 0;
  for (let t = 2.2; t < VARIANT_WHEEL_DURATION - 0.08; t += BEAT_SEC * 0.5) {
    const isBeat = stepIdx % 2 === 0;
    if (isBeat) {
      scheduleKick(ctx, dest, at(t), 0.36);
    } else {
      scheduleCrispHat(ctx, dest, at(t), 0.06);
      const note = bassNotes[Math.floor(stepIdx / 2) % bassNotes.length];
      scheduleTechBass(ctx, dest, at(t), note, 0.21, 0.16);
    }
    stepIdx++;
  }
}

export class VariantWheelSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastCycle = -1;
  private triggered = new Set<string>();

  public ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetCycle() {
    this.triggered.clear();
  }

  public stopAll() {
    this.triggered.clear();
  }

  public tick(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    const cycle = Math.floor(timeSec / VARIANT_WHEEL_DURATION);
    const localT =
      ((timeSec % VARIANT_WHEEL_DURATION) + VARIANT_WHEEL_DURATION) % VARIANT_WHEEL_DURATION;
    if (cycle !== this.lastCycle) {
      this.lastCycle = cycle;
      this.triggered.clear();
    }

    const now = this.ctx.currentTime;
    const ctx = this.ctx;
    const dest = this.masterGain;
    const fire = (id: string, targetT: number, fn: () => void) => {
      if (localT >= targetT && localT < targetT + 0.12 && !this.triggered.has(id)) {
        this.triggered.add(id);
        fn();
      }
    };

    if (localT >= 2.2 && localT < VARIANT_WHEEL_DURATION - 0.08) {
      const halfStep = BEAT_SEC * 0.5;
      const idx = Math.floor((localT - 2.2) / halfStep);
      const stepT = 2.2 + idx * halfStep;
      const bassNotes = [55.0, 55.0, 65.41, 55.0, 55.0, 61.74, 55.0, 49.0];
      fire(`step-${idx}`, stepT, () => {
        if (idx % 2 === 0) {
          scheduleKick(ctx, dest, now, 0.36);
        } else {
          scheduleCrispHat(ctx, dest, now, 0.06);
          scheduleTechBass(
            ctx,
            dest,
            now,
            bassNotes[Math.floor(idx / 2) % bassNotes.length],
            0.21,
            0.16,
          );
        }
      });
    }
  }
}

export async function renderVariantWheelOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000,
): Promise<AudioBuffer> {
  const safeLoops = Math.max(1, Math.round(loops));
  const frameCount = Math.ceil(VARIANT_WHEEL_DURATION * safeLoops * sampleRate);
  const offline = new OfflineAudioContext(2, frameCount, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.88;
  master.connect(offline.destination);
  for (let i = 0; i < safeLoops; i++) {
    scheduleVariantWheelScore(offline, master, i * VARIANT_WHEEL_DURATION);
  }
  return offline.startRendering();
}
