import { ZIPPO_FIRE_DURATION } from '../engine/zippoFireTimeline';

function createNoise(ctx: BaseAudioContext, durSec = 0.6): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleZippoFireScore(
  ctx: BaseAudioContext,
  master: GainNode,
  baseTime: number,
  offsetSec: number
): void {
  const at = (t: number) => baseTime + (t - offsetSec);
  const noiseBuf = createNoise(ctx, 1.4);

  // Authentic metallic Zippo brass lid "CLINK / PING"
  const zippoClink = (t: number, pitch = 3150, vol = 0.22) => {
    if (t + 0.14 < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + 0.13);
    if (end <= start + 0.008) return;

    for (const mult of [1, 1.48, 2.13]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch * mult, start);
      osc.frequency.exponentialRampToValueAtTime(pitch * mult * 0.94, end);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol / mult, start + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(g).connect(master);
      osc.start(start);
      osc.stop(end + 0.02);
    }
  };

  // Flint wheel spark scrape + flame whoosh
  const flameWhoosh = (t: number, dur = 0.35, peakFreq = 950, vol = 0.24) => {
    if (t + dur < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + dur);
    if (end <= start + 0.015) return;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.setValueAtTime(1.6, start);
    flt.frequency.setValueAtTime(peakFreq * 0.45, start);
    flt.frequency.exponentialRampToValueAtTime(peakFreq, start + (end - start) * 0.35);
    flt.frequency.exponentialRampToValueAtTime(220, end);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + Math.min(0.04, (end - start) * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    src.connect(flt).connect(g).connect(master);
    src.start(start);
    src.stop(end + 0.03);
  };

  // Deep moody dark-trap / cinematic sub-bass pulse ("play with fire" groove)
  const subPulse = (t: number, freq: number, dur: number, vol = 0.26) => {
    if (t + dur < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + dur);
    if (end <= start + 0.02) return;

    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(160, start);
    flt.frequency.linearRampToValueAtTime(320, start + (end - start) * 0.4);
    flt.frequency.exponentialRampToValueAtTime(95, end);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, Math.min(end, start + 0.08));
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(flt).connect(g).connect(master);
    osc.start(start);
    osc.stop(end + 0.03);
  };

  // 1. Metallic lid flip open + flint ignition (Act 1)
  zippoClink(0.42, 3350, 0.2);
  flameWhoosh(1.06, 0.45, 1450, 0.28);
  subPulse(1.1, 55.0, 1.5, 0.24);

  // 2. Finger-roll flame swooshes & moody sub-bass groove (Acts 2-4)
  const swooshes = [1.85, 2.55, 3.35, 4.05, 5.15, 6.2, 7.15, 8.15, 8.65];
  for (const st of swooshes) {
    flameWhoosh(st, 0.34, 880 + (st % 1) * 520, 0.17);
  }
  // Snap close clack & crisp re-flick open (Act 3)
  zippoClink(4.46, 2150, 0.22);
  zippoClink(4.8, 3450, 0.24);
  flameWhoosh(4.82, 0.42, 1380, 0.25);

  // Moody bass progression (A1 -> F1 -> G1 -> E1 -> A1 eruption)
  subPulse(2.6, 43.65, 1.6, 0.24);
  subPulse(4.8, 49.0, 1.6, 0.25);
  subPulse(6.6, 41.2, 1.9, 0.26);
  subPulse(8.6, 55.0, 1.25, 0.28);

  // 3. Finale Palm Fireball Swell & Massive Whiteout Inferno Eruption (9.65s -> 10.57s)
  flameWhoosh(9.6, 0.96, 2200, 0.42);
  subPulse(9.85, 36.71, 0.72, 0.38);
}

export class ZippoFireSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private isMuted = false;
  private lastCycle = -1;

  public unlock(): void {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.isMuted ? 0 : 0.65;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.65, this.ctx.currentTime, 0.03);
    }
  }

  public stop(): void {
    this.lastCycle = -1;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
      setTimeout(() => {
        if (this.master && this.ctx && !this.isMuted) {
          this.master.gain.setTargetAtTime(0.65, this.ctx.currentTime, 0.03);
        }
      }, 60);
    }
  }

  public sync(time: number, isPlaying: boolean): void {
    if (!isPlaying || this.isMuted) return;
    this.unlock();
    if (!this.ctx || !this.master) return;

    const cycle = Math.floor(time / ZIPPO_FIRE_DURATION);
    const localT =
      ((time % ZIPPO_FIRE_DURATION) + ZIPPO_FIRE_DURATION) %
      ZIPPO_FIRE_DURATION;

    if (cycle !== this.lastCycle) {
      this.lastCycle = cycle;
      scheduleZippoFireScore(this.ctx, this.master, this.ctx.currentTime, localT);
    }
  }
}

export async function renderZippoFireOfflineAudioBuffer(
  sampleRate = 44100
): Promise<AudioBuffer> {
  const frames = Math.ceil(ZIPPO_FIRE_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, frames, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.65;
  master.connect(offline.destination);
  scheduleZippoFireScore(offline, master, 0, 0);
  return offline.startRendering();
}
