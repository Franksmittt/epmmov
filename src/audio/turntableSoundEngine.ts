import { TURNTABLE_DURATION } from '../engine/turntableTimeline';

// Exact chime burst timestamps measured in Pass 3 Audio Forensics:
// Burst 1: 1.51s .. 2.03s (peak 1.74s)
// Burst 2: 3.65s .. 4.17s (peak 3.89s)
// Burst 3: 5.48s .. 5.99s (peak 5.71s)
// 7.00s .. 12.067s: pure digital silence
const CHIME_ONSETS = [1.51, 3.65, 5.48];
const HARMONIC_FREQS = [2100, 4200, 5300, 6600];
const HARMONIC_GAINS = [0.22, 0.28, 0.23, 0.08];

function scheduleMetallicChime(ctx: BaseAudioContext, dest: AudioNode, startTime: number): void {
  const dur = 0.52;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, startTime);
  master.gain.exponentialRampToValueAtTime(0.24, startTime + 0.19);
  master.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
  master.connect(dest);

  HARMONIC_FREQS.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    // Gentle upward shimmer matching the measured spectral centroid rise (3165 Hz -> 6890 Hz)
    osc.frequency.setValueAtTime(freq * 0.985, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.015, startTime + dur);
    g.gain.setValueAtTime(HARMONIC_GAINS[idx], startTime);
    osc.connect(g);
    g.connect(master);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.03);
  });

  // Subtle airy shimmer tail
  const bufLen = Math.floor(ctx.sampleRate * dur);
  const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.15;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(3400, startTime);
  bp.frequency.exponentialRampToValueAtTime(6400, startTime + dur);
  bp.Q.value = 5.5;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.18, startTime);
  src.connect(bp);
  bp.connect(ng);
  ng.connect(master);
  src.start(startTime);
  src.stop(startTime + dur + 0.02);
}

export class TurntableSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = true;
  private fired = new Set<number>();
  private lastT = -1;

  public setMuted(m: boolean): void {
    this.muted = m;
    if (!m) {
      this.ensureCtx();
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
    }
  }

  public resetEvents(): void {
    this.fired.clear();
    this.lastT = -1;
  }

  private ensureCtx(): void {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  public update(timeSec: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) return;
    this.ensureCtx();
    if (!this.ctx || this.ctx.state !== 'running') return;

    const t = ((timeSec % TURNTABLE_DURATION) + TURNTABLE_DURATION) % TURNTABLE_DURATION;
    if (this.lastT >= 0 && t < this.lastT - 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    CHIME_ONSETS.forEach((onset, i) => {
      if (!this.fired.has(i) && t >= onset && t < onset + 0.15) {
        this.fired.add(i);
        scheduleMetallicChime(this.ctx!, this.ctx!.destination, this.ctx!.currentTime + 0.005);
      }
    });
  }
}

export async function renderTurntableOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const totalDur = TURNTABLE_DURATION * loops;
  const length = Math.ceil(totalDur * sampleRate);
  const offline = new OfflineAudioContext(2, length, sampleRate);

  for (let l = 0; l < loops; l++) {
    const base = l * TURNTABLE_DURATION;
    CHIME_ONSETS.forEach((onset) => {
      scheduleMetallicChime(offline, offline.destination, base + onset);
    });
  }

  return offline.startRendering();
}
