import { TV_FOREST_DURATION } from '../engine/tvForestTimeline';

function scheduleTvForestTrack(
  ctx: BaseAudioContext,
  master: GainNode,
  startOffsetSec: number,
  whenStart: number
): void {
  const noiseLen = Math.floor(ctx.sampleRate * 2.0);
  const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const nData = noiseBuf.getChannelData(0);
  let seed = 881237;
  for (let i = 0; i < noiseLen; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    nData[i] = ((seed >>> 16) / 32768) - 1;
  }

  const at = (evT: number, fn: (t: number) => void) => {
    if (evT < startOffsetSec - 0.04 || evT >= TV_FOREST_DURATION) return;
    fn(whenStart + Math.max(0, evT - startOffsetSec));
  };

  // 1. Eerie Surreal Twilight Forest Sub-Bass Drone (0.0s - 9.2s)
  if (startOffsetSec < 9.2) {
    const startT = Math.max(0, startOffsetSec);
    const dur = 9.25 - startT;
    [55, 82.41, 110.3].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, whenStart);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(idx === 0 ? 180 : 320, whenStart);
      const baseVol = idx === 0 ? 0.24 : 0.045;
      g.gain.setValueAtTime(baseVol, whenStart);
      if (startT < 6.8) {
        g.gain.linearRampToValueAtTime(baseVol * 1.25, whenStart + (6.8 - startT));
      }
      g.gain.linearRampToValueAtTime(0.001, whenStart + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(whenStart);
      osc.stop(whenStart + dur + 0.04);
    });
  }

  // 2. Overlapping Vintage CRT Broadcast Static & Muffled Shouting Ad Chatter (0.0s - 6.8s)
  for (let t = 0.08; t < 6.8; t += 0.28) {
    const intensity = 0.4 + (t / 6.8) * 0.6;
    at(t, (when) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(750 + ((t * 973) % 1800), when);
      bp.Q.setValueAtTime(2.6, when);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.065 * intensity, when + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.24);
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start(when);
      src.stop(when + 0.26);
    });
  }

  // 2B. Soft Damp Forest Footsteps on Moss & Wet Twigs (Synced to ~1.62 steps/sec walking gait, halting at 6.8s!)
  const footstepTimes = [0.31, 0.93, 1.55, 2.17, 2.79, 3.41, 4.03, 4.65, 5.27, 5.89, 6.58];
  footstepTimes.forEach((ft, idx) => {
    const fadeOut = ft > 6.0 ? 0.55 : 1.0;
    at(ft, (when) => {
      // Soft earth heel thud
      const thud = ctx.createOscillator();
      const tg = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(idx % 2 === 0 ? 78 : 71, when);
      thud.frequency.exponentialRampToValueAtTime(34, when + 0.085);
      tg.gain.setValueAtTime(0.095 * fadeOut, when);
      tg.gain.exponentialRampToValueAtTime(0.001, when + 0.11);
      thud.connect(tg);
      tg.connect(master);
      thud.start(when);
      thud.stop(when + 0.12);

      // Subtle damp leaf / twig rustle
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450 + (idx % 3) * 240, when);
      bp.Q.setValueAtTime(1.4, when);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.001, when);
      cg.gain.linearRampToValueAtTime(0.042 * fadeOut, when + 0.025);
      cg.gain.exponentialRampToValueAtTime(0.001, when + 0.14);
      src.connect(bp);
      bp.connect(cg);
      cg.connect(master);
      src.start(when);
      src.stop(when + 0.16);
    });
  });

  // 3. Cascading TV Power-Off Relay Clicks (6.85s - 8.75s)
  for (let i = 0; i < 12; i++) {
    const ct = 6.85 + i * 0.155;
    at(ct, (when) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400 - i * 45, when);
      osc.frequency.exponentialRampToValueAtTime(120, when + 0.035);
      g.gain.setValueAtTime(0.11, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.045);
      osc.connect(g);
      g.connect(master);
      osc.start(when);
      osc.stop(when + 0.05);
    });
  }

  // 4. Iconic Vintage CRT Power-Down Pitch Chirp Collapse (9.20s)
  at(9.2, (when) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(6400, when);
    osc.frequency.exponentialRampToValueAtTime(190, when + 0.28);
    g.gain.setValueAtTime(0.16, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.34);
    osc.connect(g);
    g.connect(master);
    osc.start(when);
    osc.stop(when + 0.36);
  });

  // 5. High-Voltage 600 CCA Ignition Arc & Authoritative Power Chord Reveal (9.85s - 13.85s)
  at(9.85, (when) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1600, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.35);
    src.connect(hp);
    hp.connect(g);
    g.connect(master);
    src.start(when);
    src.stop(when + 0.38);
  });

  at(10.3, (when) => {
    // Sub impact + clean authoritative automotive D-minor/power chord
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, when);
    sub.frequency.exponentialRampToValueAtTime(36, when + 0.32);
    sg.gain.setValueAtTime(0.48, when);
    sg.gain.exponentialRampToValueAtTime(0.001, when + 0.55);
    sub.connect(sg);
    sg.connect(master);
    sub.start(when);
    sub.stop(when + 0.58);

    [146.83, 220.0, 293.66, 440.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, when);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, when);
      lp.frequency.exponentialRampToValueAtTime(380, when + 3.2);
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.068, when + 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, when + 3.4);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(when);
      osc.stop(when + 3.45);
    });
  });
}

export class TvForestSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = true;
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
    const looped = ((timeSec % TV_FOREST_DURATION) + TV_FOREST_DURATION) % TV_FOREST_DURATION;
    if (!this.isPlaying || Math.abs(looped - this.lastAnchor) > 0.65 || looped < this.lastAnchor - 0.1) {
      this.stop();
      if (typeof window === 'undefined') return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
      scheduleTvForestTrack(this.ctx, this.master, looped, this.ctx.currentTime + 0.01);
      this.isPlaying = true;
    }
    this.lastAnchor = looped;
  }
}

export async function renderTvForestOfflineAudioBuffer(sampleRate = 44100): Promise<AudioBuffer> {
  const length = Math.ceil(TV_FOREST_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, length, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);
  scheduleTvForestTrack(offline, master, 0, 0);
  return offline.startRendering();
}
