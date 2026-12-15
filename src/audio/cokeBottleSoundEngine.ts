import { COKE_BOTTLE_DURATION } from '../engine/cokeBottleTimeline';

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 2.0): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 505019;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function scheduleCokeBottleCues(
  ctx: BaseAudioContext,
  master: GainNode,
  noiseBuf: AudioBuffer,
  baseTime: number,
  fromSec: number,
  toSec: number
): void {
  const triggerAt = (eventSec: number, fn: (when: number) => void) => {
    if (eventSec >= fromSec && eventSec < toSec) {
      fn(baseTime + (eventSec - fromSec));
    }
  };

  // 0.08s: Smooth glass bottle counter-glide whoosh
  triggerAt(0.08, (when) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, when);
    bp.frequency.exponentialRampToValueAtTime(420, when + 0.65);
    bp.Q.value = 3.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.09, when + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.7);
    src.connect(bp).connect(g).connect(master);
    src.start(when);
    src.stop(when + 0.72);
  });

  // 1.25s: Crisp metallic crown-cap POP!
  triggerAt(1.25, (when) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, when);
    osc.frequency.exponentialRampToValueAtTime(140, when + 0.075);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.42, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.095);
    osc.connect(g).connect(master);
    osc.start(when);
    osc.stop(when + 0.11);

    // Metallic cap ring overtone
    const ping = ctx.createOscillator();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(2850, when);
    ping.frequency.exponentialRampToValueAtTime(2100, when + 0.12);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.12, when);
    pg.gain.exponentialRampToValueAtTime(0.0001, when + 0.13);
    ping.connect(pg).connect(master);
    ping.start(when);
    ping.stop(when + 0.14);
  });

  // 1.30s: Fizzy carbonated geyser eruption burst
  triggerAt(1.30, (when) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, when);
    hp.frequency.exponentialRampToValueAtTime(4800, when + 0.25);
    hp.frequency.exponentialRampToValueAtTime(1600, when + 0.56);
    hp.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.24, when + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.58);
    src.connect(hp).connect(g).connect(master);
    src.start(when);
    src.stop(when + 0.6);
  });

  // 1.84s: Dual-layer liquid pour cascade swell
  triggerAt(1.84, (when) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1200, when);
    lp.frequency.exponentialRampToValueAtTime(340, when + 0.42);
    lp.Q.value = 2.0;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.28, when + 0.07);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.48);
    src.connect(lp).connect(g).connect(master);
    src.start(when);
    src.stop(when + 0.5);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(125, when);
    sub.frequency.exponentialRampToValueAtTime(52, when + 0.28);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.22, when);
    sg.gain.exponentialRampToValueAtTime(0.0001, when + 0.32);
    sub.connect(sg).connect(master);
    sub.start(when);
    sub.stop(when + 0.34);
  });

  // 2.30s: Bright-red Wave 3 splash + fizzy effervescence sparkle
  triggerAt(2.30, (when) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, when);
    bp.frequency.exponentialRampToValueAtTime(3200, when + 0.45);
    bp.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.18, when + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.65);
    src.connect(bp).connect(g).connect(master);
    src.start(when);
    src.stop(when + 0.68);
  });

  // 2.95s: Dynamic Ribbon sweeping satin whoosh
  triggerAt(2.95, (when) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, when);
    bp.frequency.exponentialRampToValueAtTime(2400, when + 0.38);
    bp.frequency.exponentialRampToValueAtTime(800, when + 0.62);
    bp.Q.value = 2.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.2, when + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.65);
    src.connect(bp).connect(g).connect(master);
    src.start(when);
    src.stop(when + 0.68);
  });

  // 3.45s: Warm crisp brand-lockup crystalline triad chime (F major 9)
  triggerAt(3.45, (when) => {
    const freqs = [349.23, 440.0, 523.25, 659.25, 783.99];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, when + idx * 0.028);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when + idx * 0.028);
      g.gain.linearRampToValueAtTime(0.055, when + idx * 0.028 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, when + idx * 0.028 + 1.25);
      osc.connect(g).connect(master);
      osc.start(when + idx * 0.028);
      osc.stop(when + idx * 0.028 + 1.3);
    });
  });
}

export class CokeBottleSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastT = -1;

  private ensureInit(): void {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.85;
    this.master.connect(this.ctx.destination);
    this.noiseBuf = createNoiseBuffer(this.ctx, 2.0);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensureInit();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public syncToTime(rawTimeSec: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) {
      this.lastT = -1;
      return;
    }
    this.ensureInit();
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const t = ((rawTimeSec % COKE_BOTTLE_DURATION) + COKE_BOTTLE_DURATION) % COKE_BOTTLE_DURATION;
    if (this.lastT < 0 || t < this.lastT - 0.5 || t - this.lastT > 0.35) {
      this.lastT = t;
      return;
    }

    const now = this.ctx.currentTime + 0.005;
    if (t < this.lastT) {
      scheduleCokeBottleCues(this.ctx, this.master, this.noiseBuf, now, this.lastT, COKE_BOTTLE_DURATION);
      scheduleCokeBottleCues(this.ctx, this.master, this.noiseBuf, now, 0, t);
    } else {
      scheduleCokeBottleCues(this.ctx, this.master, this.noiseBuf, now, this.lastT, t);
    }
    this.lastT = t;
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.master = null;
      this.noiseBuf = null;
    }
  }
}

export async function renderCokeBottleOfflineAudioBuffer(
  sampleRate = 48000
): Promise<AudioBuffer> {
  const length = Math.ceil(COKE_BOTTLE_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, length, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);
  const noiseBuf = createNoiseBuffer(offline, 2.0);
  scheduleCokeBottleCues(offline, master, noiseBuf, 0, 0, COKE_BOTTLE_DURATION);
  return offline.startRendering();
}
