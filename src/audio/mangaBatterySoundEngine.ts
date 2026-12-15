import { MANGA_BATTERY_DURATION } from '../engine/mangaBatteryTimeline';

const RAPID_CUT_TIMES = [2.47, 3.3, 4.03, 5.3, 7.17, 9.73, 12.53, 12.88, 13.14, 13.4, 13.66, 13.92];

function scheduleMangaPhonkTrack(
  ctx: BaseAudioContext,
  master: GainNode,
  startOffsetSec: number,
  whenStart: number
): void {
  const bpm = 132;
  const beat = 60 / bpm;

  const noiseLen = Math.floor(ctx.sampleRate * 1.0);
  const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const nData = noiseBuf.getChannelData(0);
  let seed = 447193;
  for (let i = 0; i < noiseLen; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    nData[i] = ((seed >>> 16) / 32768) - 1;
  }

  const at = (evT: number, fn: (t: number) => void) => {
    if (evT < startOffsetSec - 0.03 || evT >= MANGA_BATTERY_DURATION) return;
    fn(whenStart + Math.max(0, evT - startOffsetSec));
  };

  // 1. 132 BPM Drift Phonk 808 Kicks, Snare Cracks & Cowbell Melody (0.0s - 14.4s)
  const cowbellMelody = [587.33, 0, 587.33, 698.46, 587.33, 523.25, 440.0, 523.25];
  for (let i = 0; i * beat < 14.4; i++) {
    const bt = i * beat;

    // Punchy drift-phonk kick
    at(bt, (t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(132, t);
      osc.frequency.exponentialRampToValueAtTime(36, t + 0.16);
      gain.gain.setValueAtTime(i % 2 === 0 ? 0.42 : 0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 0.26);
    });

    // Crisp phonk clap/snare on beats 2 & 4
    if (i % 2 === 1) {
      at(bt, (t) => {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1950, t);
        bp.Q.setValueAtTime(1.2, t);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        src.connect(bp);
        bp.connect(gain);
        gain.connect(master);
        src.start(t);
        src.stop(t + 0.14);
      });
    }

    // Iconic metallic 808 Phonk Cowbell riff
    const cbFreq = cowbellMelody[i % cowbellMelody.length];
    if (cbFreq > 0) {
      at(bt, (t) => {
        [1, 1.48].forEach((ratio) => {
          const osc = ctx.createOscillator();
          const bp = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(cbFreq * ratio, t);
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(cbFreq * 1.4, t);
          bp.Q.setValueAtTime(3.2, t);
          gain.gain.setValueAtTime(0.055, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
          osc.connect(bp);
          bp.connect(gain);
          gain.connect(master);
          osc.start(t);
          osc.stop(t + 0.16);
        });
      });
    }

    // Fast 16th-note trap hi-hats
    for (let s = 0; s < 2; s++) {
      at(bt + s * beat * 0.5 + beat * 0.25, (t) => {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(8400, t);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(master);
        src.start(t);
        src.stop(t + 0.04);
      });
    }
  }

  // 2. Speed-ramp whip whooshes & high-voltage sparks on every rapid cut
  RAPID_CUT_TIMES.forEach((ct, idx) => {
    at(ct, (t) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx >= 6 ? 3200 : 1200, t);
      bp.frequency.exponentialRampToValueAtTime(idx >= 6 ? 900 : 3600, t + 0.11);
      bp.Q.setValueAtTime(2.0, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(idx >= 6 ? 0.22 : 0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(master);
      src.start(t);
      src.stop(t + 0.13);
    });
  });

  // 3. Act 6 (14.50s): Clean High-Torque Ignition Drop + Automotive Power Chord!
  at(14.5, (t) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3600, t);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(master);
    src.start(t);
    src.stop(t + 0.26);

    [36.71, 73.42, 110.0, 146.83].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(idx === 0 ? 180 : 1300, t);
      flt.frequency.exponentialRampToValueAtTime(idx === 0 ? 85 : 320, t + 3.1);
      gain.gain.setValueAtTime(idx === 0 ? 0.36 : 0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 3.25);
      osc.connect(flt);
      flt.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 3.3);
    });
  });
}

export class MangaBatterySoundEngine {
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
    const looped =
      ((timeSec % MANGA_BATTERY_DURATION) + MANGA_BATTERY_DURATION) % MANGA_BATTERY_DURATION;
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
      scheduleMangaPhonkTrack(this.ctx, this.master, looped, this.ctx.currentTime + 0.01);
      this.isPlaying = true;
    }
    this.lastAnchor = looped;
  }
}

export async function renderMangaBatteryOfflineAudioBuffer(
  sampleRate = 44100
): Promise<AudioBuffer> {
  const length = Math.ceil(MANGA_BATTERY_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, length, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);
  scheduleMangaPhonkTrack(offline, master, 0, 0);
  return offline.startRendering();
}
