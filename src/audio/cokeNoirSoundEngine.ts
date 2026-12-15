import { COKE_NOIR_DURATION } from '../engine/cokeNoirTimeline';

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 1.5): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let seed = 9021042;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    d[i] = ((seed >>> 16) / 32768) - 1;
  }
  return buf;
}

function scheduleCokeNoirScore(
  ctx: BaseAudioContext,
  master: GainNode,
  noiseBuf: AudioBuffer,
  baseTime: number,
  offsetSec: number
): void {
  const at = (t: number) => baseTime + (t - offsetSec);

  // Helper: schedule a short pitched synth note
  const tone = (
    t: number,
    dur: number,
    f0: number,
    f1: number,
    type: OscillatorType,
    vol: number,
    lpFreq = 3600
  ) => {
    if (t + dur < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + dur);
    if (end <= start + 0.005) return;

    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, start);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), end);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(lpFreq, start);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, Math.min(end, start + Math.min(0.025, dur * 0.2)));
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(flt).connect(g).connect(master);
    osc.start(start);
    osc.stop(end + 0.02);
  };

  // Helper: filtered noise burst (vault groan, zipper, chains, snare, slap)
  const noiseHit = (
    t: number,
    dur: number,
    f0: number,
    f1: number,
    q: number,
    vol: number,
    filterType: BiquadFilterType = 'bandpass'
  ) => {
    if (t + dur < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + dur);
    if (end <= start + 0.005) return;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.Q.setValueAtTime(q, start);
    flt.frequency.setValueAtTime(f0, start);
    if (f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), end);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, Math.min(end, start + 0.015));
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    src.connect(flt).connect(g).connect(master);
    src.start(start);
    src.stop(end + 0.02);
  };

  // --- ACT 1 (0.00–1.12s): Noir room ambience + quiet stealth pizzicato ---
  tone(0.05, 1.0, 73.42, 69.3, 'triangle', 0.14, 240);
  tone(0.65, 0.35, 110, 78, 'sine', 0.15, 420); // door swing creak

  // --- ACT 2 (1.12–3.25s): Heavy mechanical vault doors groan + echo clank ---
  noiseHit(1.13, 0.85, 220, 95, 2.2, 0.28, 'bandpass');
  tone(1.15, 0.9, 98, 48, 'sawtooth', 0.22, 320);
  // Echoing vault lock clank at 1.48s
  tone(1.48, 0.42, 680, 410, 'square', 0.12, 1800);
  noiseHit(1.48, 0.25, 1400, 620, 4.0, 0.22);
  // Hushed stealth footsteps at 2.15s & 2.65s
  tone(2.15, 0.14, 145, 58, 'sine', 0.16, 300);
  tone(2.68, 0.14, 138, 52, 'sine', 0.14, 280);

  // --- ACT 3 (3.25–5.08s): Angelic Sunburst Choir Pad (Dm9 -> Fmaj7 heavenly swell) ---
  const choirNotes = [293.66, 349.23, 440.0, 523.25, 659.25];
  for (const freq of choirNotes) {
    if (5.06 < offsetSec) break;
    const start = Math.max(ctx.currentTime, at(3.26));
    const end = at(5.06);
    if (end <= start + 0.02) continue;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(820, start);
    formant.frequency.linearRampToValueAtTime(1180, end);
    formant.Q.setValueAtTime(2.6, start);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(0.068, Math.min(end, start + 0.42));
    g.gain.setValueAtTime(0.068, Math.max(start + 0.43, end - 0.18));
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(formant).connect(g).connect(master);
    osc.start(start);
    osc.stop(end + 0.03);
  }
  // Sparkling fizz chimes on the can
  tone(3.75, 0.22, 1760, 1760, 'sine', 0.06, 4000);
  tone(4.28, 0.22, 2349, 2349, 'sine', 0.05, 4500);

  // --- ACT 4–6 (5.12–10.65s): 124 BPM Funky Spy-Heist Bass & Breakbeat Groove! ---
  // Heavy suitcase thud at 5.20s
  tone(5.2, 0.24, 155, 38, 'sine', 0.36, 260);
  noiseHit(5.2, 0.14, 340, 110, 1.4, 0.22, 'lowpass');

  const beat = 60 / 124; // 0.48387s per quarter note
  const spyBass = [
    110.0, 110.0, 130.81, 146.83, // A2, A2, C3, D3
    155.56, 146.83, 130.81, 98.0, // Eb3, D3, C3, G2
    110.0, 110.0, 164.81, 146.83, // A2, A2, E3, D3
  ];
  for (let i = 0; i < 22; i++) {
    const bt = 5.24 + i * (beat * 0.5);
    if (bt > 10.45) break;
    const note = spyBass[i % spyBass.length];
    // Punchy funk electric bass pluck on eighth notes
    if (i % 2 === 0 || i % 4 === 3) {
      tone(bt, 0.19, note, note * 0.99, 'sawtooth', 0.17, 680);
    }
    // Kick on 1 & 3, snappy brushed snare on 2 & 4
    if (i % 4 === 0) {
      tone(bt, 0.14, 128, 42, 'sine', 0.26, 220);
    } else if (i % 4 === 2) {
      noiseHit(bt, 0.12, 1650, 950, 1.5, 0.18, 'bandpass');
      tone(bt, 0.07, 210, 135, 'triangle', 0.12, 600);
    } else {
      // Crisp swung hi-hat tick
      noiseHit(bt, 0.045, 7200, 6200, 2.2, 0.06, 'highpass');
    }
  }

  // Zipper ZZZZIP at 5.78–6.15s
  for (let z = 0; z < 7; z++) {
    noiseHit(5.78 + z * 0.045, 0.04, 1800 + z * 280, 2400 + z * 280, 4.5, 0.14);
  }
  // Giant red hand camera slap at 6.38s
  noiseHit(6.38, 0.22, 950, 180, 1.2, 0.34, 'bandpass');
  tone(6.38, 0.18, 220, 58, 'sine', 0.3, 400);

  // Heavy iron chain whip & metallic clinks (6.80–7.90s)
  for (const ct of [6.82, 7.14, 7.32, 7.52, 7.76]) {
    noiseHit(ct, 0.15, 2900, 1250, 3.8, 0.22, 'bandpass');
    tone(ct, 0.11, 1340, 880, 'square', 0.09, 2600);
  }

  // MASSIVE BOTTLE-CAP PADLOCK CLANK-CLICK at 8.18s & 8.48s (peak transient!)
  tone(8.18, 0.28, 490, 180, 'square', 0.22, 1500);
  noiseHit(8.18, 0.24, 2400, 750, 2.8, 0.36, 'bandpass');
  tone(8.48, 0.34, 145, 42, 'sine', 0.38, 320);
  noiseHit(8.48, 0.26, 3200, 950, 3.2, 0.38, 'bandpass');

  // Proud brass horn stab on chained can reveal (8.70s)
  tone(8.7, 0.45, 220, 220, 'sawtooth', 0.14, 1250);
  tone(8.7, 0.45, 277.18, 277.18, 'sawtooth', 0.12, 1250);
  tone(8.7, 0.45, 329.63, 329.63, 'sawtooth', 0.12, 1250);

  // Comic plot-twist realization descending slide ("uh-oh!" at 10.48–10.95s)
  tone(10.48, 0.44, 520, 155, 'sawtooth', 0.19, 1100);
  noiseHit(10.52, 0.18, 2100, 480, 2.5, 0.15);
  // Crisp total silence from 11.00s -> 12.75s on "Best Coke Ever?" endcard!
}

export class CokeNoirSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private isMuted = false;
  private lastCycle = -1;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.isMuted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 1.5);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public stop(): void {
    this.lastCycle = -1;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
      setTimeout(() => {
        if (this.master && this.ctx && !this.isMuted) {
          this.master.gain.setTargetAtTime(0.72, this.ctx.currentTime, 0.03);
        }
      }, 60);
    }
  }

  public sync(time: number, isPlaying: boolean): void {
    if (!isPlaying || this.isMuted) return;
    this.unlock();
    if (!this.ctx || !this.master || !this.noiseBuf) return;

    const cycle = Math.floor(time / COKE_NOIR_DURATION);
    const localT = ((time % COKE_NOIR_DURATION) + COKE_NOIR_DURATION) % COKE_NOIR_DURATION;

    if (cycle !== this.lastCycle) {
      this.lastCycle = cycle;
      scheduleCokeNoirScore(this.ctx, this.master, this.noiseBuf, this.ctx.currentTime, localT);
    }
  }
}

export async function renderCokeNoirOfflineAudioBuffer(
  sampleRate = 44100
): Promise<AudioBuffer> {
  const frames = Math.ceil(COKE_NOIR_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, frames, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.74;
  master.connect(offline.destination);
  const noiseBuf = createNoiseBuffer(offline, 1.5);
  scheduleCokeNoirScore(offline, master, noiseBuf, 0, 0);
  return offline.startRendering();
}
