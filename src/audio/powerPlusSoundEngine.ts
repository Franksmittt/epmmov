import { POWER_PLUS_DURATION, POWER_PLUS_FPS } from '../engine/powerPlusTimeline';

// Key high-voltage strobe hit timestamps (exact ref frame timings)
const STROBE_HITS = [
  0.0,
  20 / POWER_PLUS_FPS,
  26 / POWER_PLUS_FPS,
  50 / POWER_PLUS_FPS,
  52 / POWER_PLUS_FPS,
  55 / POWER_PLUS_FPS,
  76 / POWER_PLUS_FPS,
  80 / POWER_PLUS_FPS,
  90 / POWER_PLUS_FPS,
  96 / POWER_PLUS_FPS,
  100 / POWER_PLUS_FPS,
  105 / POWER_PLUS_FPS,
  131 / POWER_PLUS_FPS,
  160 / POWER_PLUS_FPS,
  180 / POWER_PLUS_FPS,
  211 / POWER_PLUS_FPS,
  213 / POWER_PLUS_FPS,
  215 / POWER_PLUS_FPS,
  236 / POWER_PLUS_FPS,
  266 / POWER_PLUS_FPS,
  292 / POWER_PLUS_FPS,
  294 / POWER_PLUS_FPS,
  302 / POWER_PLUS_FPS,
];

function schedulePowerPlusSoundtrack(
  ctx: BaseAudioContext,
  master: GainNode,
  startOffsetSec: number,
  whenStart: number
): void {
  const bpm = 117.5;
  const beat = 60 / bpm;

  // Noise buffer for electrical arcs, xerox static & snare snaps
  const noiseLen = Math.floor(ctx.sampleRate * 1.2);
  const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const nData = noiseBuf.getChannelData(0);
  let seed = 918273;
  for (let i = 0; i < noiseLen; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    nData[i] = ((seed >>> 16) / 32768) - 1;
  }

  const scheduleAt = (eventTime: number, fn: (t: number) => void) => {
    if (eventTime < startOffsetSec - 0.03 || eventTime >= POWER_PLUS_DURATION) return;
    const t = whenStart + Math.max(0, eventTime - startOffsetSec);
    fn(t);
  };

  // 1. Pounding dark phonk/industrial 808 kicks & half-time claps (0.0s - 13.0s)
  for (let i = 0; i * beat < 13.0; i++) {
    const bt = i * beat;
    // Heavy sub-bass kick on every beat with darker emphasis on downbeats
    scheduleAt(bt, (t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i % 4 === 0 ? 118 : 96, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.19);
      gain.gain.setValueAtTime(i % 4 === 0 ? 0.42 : 0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.28);
    });

    // Crisp dark trap snare/clap on beats 2 & 4
    if (i % 2 === 1) {
      scheduleAt(bt, (t) => {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(1650, t);
        hp.Q.setValueAtTime(1.4, t);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(master);
        src.start(t);
        src.stop(t + 0.16);
      });
    }

    // 8th-note metallic hi-hat ticks
    scheduleAt(bt + beat * 0.5, (t) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(7200, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(master);
      src.start(t);
      src.stop(t + 0.05);
    });
  }

  // 2. Brooding minor-key industrial synth bassline (F1 -> G#1 -> G1 -> E1)
  const bassNotes = [43.65, 43.65, 51.91, 49.0, 43.65, 43.65, 58.27, 51.91];
  for (let b = 0; b * beat * 2 < 12.9; b++) {
    const bt = b * beat * 2;
    const freq = bassNotes[b % bassNotes.length];
    scheduleAt(bt, (t) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(260, t);
      flt.frequency.exponentialRampToValueAtTime(110, t + beat * 1.85);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + beat * 1.9);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + beat * 1.92);
    });
  }

  // 3. Sharp high-voltage electrical arc snaps synced to every 1-frame invert strobe!
  STROBE_HITS.forEach((ht, idx) => {
    scheduleAt(ht, (t) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2800 + (idx % 4) * 650, t);
      bp.Q.setValueAtTime(2.6, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(master);
      src.start(t);
      src.stop(t + 0.075);
    });
  });

  // 4. Act 6 (13.25s): High-Torque Starter Ignition Crackle + Deep Automotive Power Chord!
  scheduleAt(13.25, (t) => {
    // Ignition spark transient
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(3400, t);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    src.connect(hp);
    hp.connect(nGain);
    nGain.connect(master);
    src.start(t);
    src.stop(t + 0.24);

    // Clean warm sub-drop + fifth power chord holding under the real Power Plus 652 reveal
    [43.65, 87.31, 130.81, 174.61].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(idx === 0 ? 180 : 1200, t);
      flt.frequency.exponentialRampToValueAtTime(idx === 0 ? 90 : 360, t + 2.7);
      gain.gain.setValueAtTime(idx === 0 ? 0.34 : 0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 2.85);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 2.9);
    });
  });
}

export class PowerPlusSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;
  private isPlaying = false;
  private lastAnchor = -1;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    this.lastAnchor = -1;
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
      this.master = null;
    }
  }

  public sync(timeSec: number, playing: boolean): void {
    if (!playing) {
      if (this.isPlaying) this.stop();
      return;
    }
    const looped = ((timeSec % POWER_PLUS_DURATION) + POWER_PLUS_DURATION) % POWER_PLUS_DURATION;
    if (!this.isPlaying || Math.abs(looped - this.lastAnchor) > 0.65 || looped < this.lastAnchor - 0.1) {
      this.stop();
      if (typeof window === 'undefined') return;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
      schedulePowerPlusSoundtrack(this.ctx, this.master, looped, this.ctx.currentTime + 0.01);
      this.isPlaying = true;
    }
    this.lastAnchor = looped;
  }
}

export async function renderPowerPlusOfflineAudioBuffer(
  sampleRate = 44100
): Promise<AudioBuffer> {
  const length = Math.ceil(POWER_PLUS_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, length, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);
  schedulePowerPlusSoundtrack(offline, master, 0, 0);
  return offline.startRendering();
}
