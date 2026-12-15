import { THEATRE_DROSTE_DURATION } from '../engine/theatreDrosteTimeline';

function scheduleTheatreDrosteScore(
  ctx: BaseAudioContext,
  master: GainNode,
  baseTime: number,
  offsetSec: number
): void {
  const at = (t: number) => baseTime + (t - offsetSec);

  const harpNote = (t: number, freq: number, dur: number, vol: number) => {
    if (t + dur < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + dur);
    if (end <= start + 0.01) return;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc2.frequency.setValueAtTime(freq * 2, start);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(2200, start);
    flt.frequency.exponentialRampToValueAtTime(620, end);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, Math.min(end, start + 0.018));
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(flt);
    osc2.connect(flt);
    flt.connect(g).connect(master);

    osc.start(start);
    osc2.start(start);
    osc.stop(end + 0.02);
    osc2.stop(end + 0.02);
  };

  const velvetPad = (t: number, dur: number, freqs: number[], vol: number) => {
    if (t + dur < offsetSec) return;
    const start = Math.max(ctx.currentTime, at(t));
    const end = at(t + dur);
    if (end <= start + 0.02) return;

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, start);

      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(480, start);
      flt.frequency.linearRampToValueAtTime(760, start + (end - start) * 0.5);
      flt.frequency.linearRampToValueAtTime(420, end);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol, Math.min(end, start + 0.65));
      g.gain.setValueAtTime(vol, Math.max(start + 0.66, end - 0.65));
      g.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(flt).connect(g).connect(master);
      osc.start(start);
      osc.stop(end + 0.03);
    }
  };

  // Warm Parisian Ravel/Debussy-inspired Emaj9 -> C#m9 Art-Deco opera chamber bed
  velvetPad(0.0, 3.8, [164.81, 207.65, 246.94, 311.13], 0.032);
  velvetPad(3.8, 4.6, [138.59, 164.81, 207.65, 293.66], 0.028);
  velvetPad(8.4, 3.26, [164.81, 207.65, 246.94, 369.99], 0.036);

  // Act 1 (0.00–3.20s): Descending Parisian harp shimmer as camera emerges from lens
  const act1Harp = [659.25, 622.25, 493.88, 415.3, 369.99, 329.63];
  act1Harp.forEach((f, i) => harpNote(0.15 + i * 0.42, f, 1.35, 0.055));

  // Act 2 (4.50s / 6.55s / 7.80s): Delicate pizzicato cues on glass lower, blink & raise
  harpNote(4.55, 493.88, 0.85, 0.05);
  harpNote(5.25, 622.25, 1.1, 0.055);
  harpNote(6.58, 739.99, 0.75, 0.042); // Poised slow blink chime
  harpNote(7.85, 554.37, 0.9, 0.048);

  // Act 3–4 (8.80–11.55s): Ascending harp arpeggio sweeping into the infinite Droste seam!
  const swellHarp = [329.63, 415.3, 493.88, 622.25, 739.99, 830.61, 987.77];
  swellHarp.forEach((f, i) => harpNote(8.85 + i * 0.36, f, 1.25, 0.058));
}

export class TheatreDrosteSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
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
      this.master.gain.value = this.isMuted ? 0 : 0.65;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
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

    const cycle = Math.floor(time / THEATRE_DROSTE_DURATION);
    const localT =
      ((time % THEATRE_DROSTE_DURATION) + THEATRE_DROSTE_DURATION) %
      THEATRE_DROSTE_DURATION;

    if (cycle !== this.lastCycle) {
      this.lastCycle = cycle;
      scheduleTheatreDrosteScore(this.ctx, this.master, this.ctx.currentTime, localT);
    }
  }
}

export async function renderTheatreDrosteOfflineAudioBuffer(
  sampleRate = 44100
): Promise<AudioBuffer> {
  const frames = Math.ceil(THEATRE_DROSTE_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, frames, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.65;
  master.connect(offline.destination);
  scheduleTheatreDrosteScore(offline, master, 0, 0);
  return offline.startRendering();
}
