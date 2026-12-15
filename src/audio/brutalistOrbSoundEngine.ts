import { BRUTALIST_ORB_DURATION } from '../engine/brutalistOrbTimeline';

function createNoiseBuffer(ctx: BaseAudioContext, durSec = 0.25): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleBrutalistOrbScore(
  ctx: BaseAudioContext,
  master: GainNode,
  baseTime: number,
  offsetSec: number
): void {
  const at = (t: number) => baseTime + (t - offsetSec);
  const noiseBuf = createNoiseBuffer(ctx, 0.3);

  const kick = (t: number, vol = 0.42) => {
    if (t + 0.25 < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + 0.24);
    if (end <= start + 0.01) return;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, start);
    osc.frequency.exponentialRampToValueAtTime(42, Math.min(end, start + 0.09));

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(g).connect(master);
    osc.start(start);
    osc.stop(end + 0.02);
  };

  const snare = (t: number, vol = 0.18) => {
    if (t + 0.18 < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + 0.17);
    if (end <= start + 0.01) return;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(1850, start);
    flt.Q.setValueAtTime(1.1, start);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    src.connect(flt).connect(g).connect(master);
    src.start(start);
    src.stop(end + 0.02);
  };

  const relayClick = (t: number, freq = 1450, vol = 0.12) => {
    if (t + 0.06 < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + 0.055);
    if (end <= start + 0.005) return;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.35, end);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(g).connect(master);
    osc.start(start);
    osc.stop(end + 0.01);
  };

  const bassNote = (t: number, freq: number, dur: number, vol = 0.19, cutoff = 520) => {
    if (t + dur < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + dur);
    if (end <= start + 0.01) return;

    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, start);
    flt.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff * 0.4), end);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, Math.min(end, start + 0.015));
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(flt).connect(g).connect(master);
    osc.start(start);
    osc.stop(end + 0.02);
  };

  const coldPad = (t: number, dur: number, freqs: number[], vol = 0.036) => {
    if (t + dur < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + dur);
    if (end <= start + 0.05) return;

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, start);

      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(340, start);
      flt.frequency.linearRampToValueAtTime(720, start + (end - start) * 0.55);
      flt.frequency.linearRampToValueAtTime(280, end);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol, Math.min(end, start + 0.55));
      g.gain.setValueAtTime(vol, Math.max(start + 0.6, end - 0.5));
      g.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(flt).connect(g).connect(master);
      osc.start(start);
      osc.stop(end + 0.04);
    }
  };

  // Cold post-Soviet F# minor nocturnal synth pads across the 16.9s arc
  coldPad(0.0, 5.7, [92.5, 138.59, 185.0, 220.0], 0.032);
  coldPad(5.7, 8.95, [73.42, 110.0, 146.83, 185.0], 0.038);
  coldPad(15.58, 1.32, [92.5, 138.59, 185.0, 277.18], 0.044);

  // 125 BPM groove (beat = 0.48s) — pauses dramatically during 14.62s..15.58s blackout!
  const beat = 0.48;
  const bassRoot = [46.25, 46.25, 36.71, 41.2]; // F#1, F#1, D1, E1
  for (let i = 0; i < 36; i++) {
    const bt = 0.18 + i * beat;
    if (bt >= BRUTALIST_ORB_DURATION - 0.1) break;
    // Pre-finale blackout hush (14.62s .. 15.58s)
    if (bt >= 14.62 && bt < 15.58) continue;

    const energy = bt >= 5.7 ? 1.0 : 0.72;
    kick(bt, 0.38 * energy);
    if (i % 2 === 1) {
      snare(bt, 0.16 * energy);
    }
    const root = bassRoot[Math.floor(i / 4) % bassRoot.length];
    bassNote(bt, root, beat * 0.85, 0.18 * energy, bt >= 5.7 ? 680 : 380);
    // Driving 8th-note offbeat dark-wave synth pulse after 5.70s
    if (bt >= 5.7 && bt + beat * 0.5 < 14.62) {
      bassNote(bt + beat * 0.5, root * 2, beat * 0.4, 0.11, 840);
    }
  }

  // Exact 5.70s ORB -> 4 STREETLAMPS electrical absorption surge!
  relayClick(5.7, 2200, 0.24);
  kick(5.7, 0.52);

  // Crisp electrical relay switch ticks synced to red apartment window bursts
  const windowHits = [
    6.67, 7.33, 7.57, 7.67, 7.9, 8.13, 8.27, 8.47, 8.7, 8.83,
    9.57, 10.17, 10.73, 11.57,
    12.43, 12.8, 13.33, 13.87, 14.37, 14.47,
  ];
  for (const wt of windowHits) {
    relayClick(wt, 1550 + (wt % 1) * 450, 0.085);
  }

  // Exact Shot 6 Traffic Light Monogram relay cadence ([1,0,0] -> [1,1,0] -> [1,1,1] -> [1,0,1])
  relayClick(15.6, 1720, 0.22);
  relayClick(16.167, 1980, 0.22);
  relayClick(16.533, 2260, 0.24);
  relayClick(16.7, 1620, 0.19);
}

export class BrutalistOrbSoundEngine {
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

    const cycle = Math.floor(time / BRUTALIST_ORB_DURATION);
    const localT =
      ((time % BRUTALIST_ORB_DURATION) + BRUTALIST_ORB_DURATION) %
      BRUTALIST_ORB_DURATION;

    if (cycle !== this.lastCycle) {
      this.lastCycle = cycle;
      scheduleBrutalistOrbScore(this.ctx, this.master, this.ctx.currentTime, localT);
    }
  }
}

export async function renderBrutalistOrbOfflineAudioBuffer(
  sampleRate = 44100
): Promise<AudioBuffer> {
  const frames = Math.ceil(BRUTALIST_ORB_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, frames, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.65;
  master.connect(offline.destination);
  scheduleBrutalistOrbScore(offline, master, 0, 0);
  return offline.startRendering();
}
