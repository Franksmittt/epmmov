import {
  METAL_CARDS_BAR,
  METAL_CARDS_BEAT,
  METAL_CARDS_BLACK_START,
  METAL_CARDS_CORE_DURATION,
  METAL_CARDS_CREW_START,
  METAL_CARDS_DURATION,
  METAL_CARDS_FINAL_SLAM_TIME,
  METAL_CARDS_FOUNDERS_START,
  METAL_CARDS_INTRO_DURATION,
  METAL_CARDS_OUTRO_START,
  METAL_CARDS_SHOWCASE_DURATION,
} from '../engine/metalCardsTimeline';

function scheduleMetallicSwoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  duration: number,
  peakFreq: number,
  gainPeak: number,
) {
  const bufLen = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.65;
  }

  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(2.8, startTime);
  filter.frequency.setValueAtTime(peakFreq * 0.32, startTime);
  filter.frequency.exponentialRampToValueAtTime(peakFreq, startTime + duration * 0.42);
  filter.frequency.exponentialRampToValueAtTime(peakFreq * 0.25, startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + duration * 0.32);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  src.start(startTime);
  src.stop(startTime + duration + 0.02);
}

function scheduleRiser(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  duration: number,
  gainPeak: number,
) {
  const bufLen = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.6;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(3.6, startTime);
  filter.frequency.setValueAtTime(220, startTime);
  filter.frequency.exponentialRampToValueAtTime(3200, startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + duration * 0.92);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  src.start(startTime);
  src.stop(startTime + duration + 0.02);
}

function schedulePunchKick(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  gainPeak = 0.36,
  subTail = 0.24,
) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(165, startTime);
  osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.075);
  osc.frequency.exponentialRampToValueAtTime(32, startTime + subTail);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + subTail);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + subTail + 0.02);
}

function scheduleTightHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  gainPeak = 0.055,
  dur = 0.045,
) {
  const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 2.2);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const hpf = ctx.createBiquadFilter();
  hpf.type = 'highpass';
  hpf.frequency.setValueAtTime(6800, startTime);

  const g = ctx.createGain();
  g.gain.setValueAtTime(gainPeak, startTime);
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

  src.connect(hpf);
  hpf.connect(g);
  g.connect(dest);
  src.start(startTime);
  src.stop(startTime + dur + 0.01);
}

function scheduleSnareClap(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  gainPeak = 0.14,
) {
  const dur = 0.14;
  const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.8);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const bpf = ctx.createBiquadFilter();
  bpf.type = 'bandpass';
  bpf.frequency.setValueAtTime(1950, startTime);
  bpf.Q.setValueAtTime(1.1, startTime);

  const g = ctx.createGain();
  g.gain.setValueAtTime(gainPeak, startTime);
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

  src.connect(bpf);
  bpf.connect(g);
  g.connect(dest);
  src.start(startTime);
  src.stop(startTime + dur + 0.02);
}

function scheduleSubImpact(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  freqStart: number,
  freqEnd: number,
  duration: number,
  gainPeak: number,
) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freqStart, startTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(26, freqEnd), startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

function scheduleBassPulse(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  hz: number,
  duration: number,
  gainPeak: number,
) {
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(hz, startTime);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(520, startTime);
  lpf.frequency.exponentialRampToValueAtTime(140, startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(lpf);
  lpf.connect(gain);
  gain.connect(dest);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function scheduleLuxuryChord(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  duration: number,
  notesHz: number[],
  gainPeak: number,
) {
  const padBus = ctx.createGain();
  padBus.gain.setValueAtTime(0.0001, startTime);
  padBus.gain.linearRampToValueAtTime(gainPeak, startTime + Math.min(0.45, duration * 0.25));
  padBus.gain.setValueAtTime(gainPeak * 0.85, startTime + duration * 0.72);
  padBus.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(420, startTime);
  lpf.frequency.exponentialRampToValueAtTime(1650, startTime + duration * 0.45);
  lpf.frequency.exponentialRampToValueAtTime(480, startTime + duration);

  lpf.connect(padBus);
  padBus.connect(dest);

  notesHz.forEach((hz, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(hz, startTime);
    osc.detune.setValueAtTime((idx - 1) * 4.5, startTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(idx === 0 ? 0.38 : 0.22, startTime);
    osc.connect(g);
    g.connect(lpf);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  });
}

function scheduleBeatSection(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startSec: number,
  endSec: number,
  baseHz: number,
  baseOffset = 0,
) {
  const step = METAL_CARDS_BEAT * 0.5; // 106 BPM eighth-notes (0.283s)
  let beatIdx = 0;
  for (let t = startSec; t < endSec - 0.08; t += step) {
    const atT = baseOffset + t;
    const mod = beatIdx % 8;
    if (mod === 0 || mod === 3 || mod === 4) {
      schedulePunchKick(ctx, dest, atT, mod === 0 ? 0.32 : 0.24, 0.22);
      scheduleBassPulse(ctx, dest, atT, mod === 3 ? baseHz * 1.122 : baseHz, 0.22, 0.14);
    }
    if (mod === 2 || mod === 6) {
      scheduleSnareClap(ctx, dest, atT, 0.12);
    }
    scheduleTightHat(ctx, dest, atT, mod % 2 === 0 ? 0.048 : 0.032, 0.04);
    beatIdx++;
  }
}

function scheduleMetalCardsScore(ctx: BaseAudioContext, dest: AudioNode, baseOffset = 0) {
  const at = (t: number) => baseOffset + t;
  const B = METAL_CARDS_BEAT; // 0.566s
  const C = METAL_CARDS_INTRO_DURATION; // 2.264s
  const S = METAL_CARDS_SHOWCASE_DURATION / METAL_CARDS_CORE_DURATION;
  const S1 = METAL_CARDS_CREW_START; // 11.321s
  const S2 = METAL_CARDS_FOUNDERS_START; // 15.849s
  const S3 = METAL_CARDS_BLACK_START; // 20.377s
  const O = METAL_CARDS_OUTRO_START; // 24.906s
  const F = METAL_CARDS_FINAL_SLAM_TIME; // 29.434s

  // ACT 0: PRE-DROP BUILD (0.000s – 2.264s · Bar 8)
  schedulePunchKick(ctx, dest, at(0.01), 0.38, 0.34);
  scheduleBassPulse(ctx, dest, at(0.01), 55.0, 0.48, 0.18);
  schedulePunchKick(ctx, dest, at(B), 0.38, 0.34);
  scheduleSnareClap(ctx, dest, at(B), 0.15);
  scheduleMetallicSwoosh(ctx, dest, at(B), 0.36, 2200, 0.1);
  schedulePunchKick(ctx, dest, at(B * 2), 0.42, 0.5);
  scheduleSubImpact(ctx, dest, at(B * 2), 115, 38, 0.65, 0.32);
  scheduleLuxuryChord(ctx, dest, at(B * 2), METAL_CARDS_BAR * 0.5, [55.0, 110.0, 164.81, 220.0], 0.2);
  scheduleRiser(ctx, dest, at(B * 2.85), B * 1.1, 0.11);

  // ACT I–IV: 3D CARDS SHOWCASE (Bars 9–12)
  scheduleSubImpact(ctx, dest, at(C + 0.01), 118, 41, 0.65, 0.34);
  scheduleLuxuryChord(ctx, dest, at(C + 0.02), 2.15, [65.41, 130.81, 196.0, 246.94], 0.22);
  scheduleBeatSection(ctx, dest, C + B, C + 2.35 * S, 65.41, baseOffset);

  scheduleMetallicSwoosh(ctx, dest, at(C + 2.35 * S), 0.42, 1350, 0.12);
  schedulePunchKick(ctx, dest, at(C + 2.42 * S), 0.34, 0.32);
  scheduleMetallicSwoosh(ctx, dest, at(C + 3.45 * S), 0.36, 2250, 0.12);
  schedulePunchKick(ctx, dest, at(C + 3.5 * S), 0.4, 0.34);

  scheduleLuxuryChord(ctx, dest, at(C + 3.55 * S), 3.1, [73.42, 146.83, 220.0, 293.66], 0.18);
  scheduleBeatSection(ctx, dest, C + 3.55 * S, C + 6.95 * S, 73.42, baseOffset);
  [3.62, 4.18, 4.72, 5.26, 5.82, 6.38].forEach((pt, idx) => {
    scheduleMetallicSwoosh(ctx, dest, at(C + pt * S), 0.38, 1800 + (idx % 3) * 280, 0.1);
  });

  scheduleSubImpact(ctx, dest, at(C + 7.07 * S), 112, 41, 0.85, 0.3);
  scheduleLuxuryChord(ctx, dest, at(C + 7.07 * S), 2.4, [65.41, 130.81, 196.0, 246.94, 329.63], 0.24);
  scheduleRiser(ctx, dest, at(S1 - 0.56), 0.56, 0.11);

  // ACT V–VII: 3 SOLO CARD SPOTLIGHTS (2 BARS EACH)
  scheduleMetallicSwoosh(ctx, dest, at(S1 + 0.01), 0.44, 2100, 0.13);
  scheduleSubImpact(ctx, dest, at(S1 + 0.04), 124, 44, 0.55, 0.34);
  scheduleLuxuryChord(ctx, dest, at(S1 + 0.03), 4.2, [65.41, 130.81, 196.0, 261.63], 0.19);
  scheduleBeatSection(ctx, dest, S1 + 0.04, S2 - 0.25, 65.41, baseOffset);

  scheduleMetallicSwoosh(ctx, dest, at(S2 + 0.01), 0.44, 2450, 0.14);
  scheduleSubImpact(ctx, dest, at(S2 + 0.04), 130, 41, 0.62, 0.36);
  scheduleLuxuryChord(ctx, dest, at(S2 + 0.03), 4.2, [73.42, 146.83, 220.0, 293.66], 0.2);
  scheduleBeatSection(ctx, dest, S2 + 0.04, S3 - 0.25, 73.42, baseOffset);

  scheduleMetallicSwoosh(ctx, dest, at(S3 + 0.01), 0.44, 2650, 0.14);
  scheduleSubImpact(ctx, dest, at(S3 + 0.04), 136, 40, 0.62, 0.36);
  scheduleLuxuryChord(ctx, dest, at(S3 + 0.03), 4.2, [82.41, 164.81, 246.94, 329.63], 0.2);
  scheduleBeatSection(ctx, dest, S3 + 0.04, O - 0.35, 82.41, baseOffset);
  scheduleRiser(ctx, dest, at(O - 0.55), 0.55, 0.11);

  // ACT VIII: OUTRO + BAR 21 FINAL SLAM
  schedulePunchKick(ctx, dest, at(O + 0.01), 0.42, 0.55);
  scheduleSubImpact(ctx, dest, at(O + 0.02), 114, 36, 1.35, 0.36);
  scheduleLuxuryChord(ctx, dest, at(O + 0.03), 4.4, [65.41, 130.81, 196.0, 246.94, 392.0], 0.24);
  scheduleBeatSection(ctx, dest, O + B, F - 0.25, 65.41, baseOffset);
  schedulePunchKick(ctx, dest, at(F), 0.48, 0.65);
  scheduleSubImpact(ctx, dest, at(F + 0.01), 120, 34, 1.25, 0.4);
}

export class MetalCardsSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastCycle = -1;
  private triggeredCues = new Set<string>();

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
    this.triggeredCues.clear();
  }

  public stopAll() {
    this.triggeredCues.clear();
  }

  public tick(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    const cycle = Math.floor(timeSec / METAL_CARDS_DURATION);
    const localT =
      ((timeSec % METAL_CARDS_DURATION) + METAL_CARDS_DURATION) % METAL_CARDS_DURATION;
    if (cycle !== this.lastCycle) {
      this.lastCycle = cycle;
      this.triggeredCues.clear();
    }

    const now = this.ctx.currentTime;
    const fire = (id: string, targetT: number, fn: () => void) => {
      if (localT >= targetT && localT < targetT + 0.14 && !this.triggeredCues.has(id)) {
        this.triggeredCues.add(id);
        fn();
      }
    };

    const dest = this.masterGain;
    const ctx = this.ctx;
    const B = METAL_CARDS_BEAT;
    const C = METAL_CARDS_INTRO_DURATION;
    const S = METAL_CARDS_SHOWCASE_DURATION / METAL_CARDS_CORE_DURATION;
    const S1 = METAL_CARDS_CREW_START;
    const S2 = METAL_CARDS_FOUNDERS_START;
    const S3 = METAL_CARDS_BLACK_START;
    const O = METAL_CARDS_OUTRO_START;
    const F = METAL_CARDS_FINAL_SLAM_TIME;

    // Intro slams (Bar 8)
    fire('intro-1', 0.01, () => {
      schedulePunchKick(ctx, dest, now, 0.38, 0.34);
      scheduleBassPulse(ctx, dest, now, 55.0, 0.48, 0.18);
    });
    fire('intro-2', B, () => {
      schedulePunchKick(ctx, dest, now, 0.38, 0.34);
      scheduleSnareClap(ctx, dest, now, 0.15);
      scheduleMetallicSwoosh(ctx, dest, now, 0.36, 2200, 0.1);
    });
    fire('intro-3', B * 2, () => {
      schedulePunchKick(ctx, dest, now, 0.42, 0.5);
      scheduleSubImpact(ctx, dest, now, 115, 38, 0.65, 0.32);
      scheduleLuxuryChord(ctx, dest, now + 0.02, 1.1, [55.0, 110.0, 164.81, 220.0], 0.2);
    });
    fire('intro-riser', B * 2.85, () => scheduleRiser(ctx, dest, now, B * 1.1, 0.11));

    // Core 3D showcase cues (Bars 9–12)
    fire('core-start', C + 0.01, () => {
      scheduleSubImpact(ctx, dest, now, 118, 41, 0.65, 0.34);
      scheduleLuxuryChord(ctx, dest, now + 0.02, 2.1, [65.41, 130.81, 196.0, 246.94], 0.22);
    });
    fire('core-tilt', C + 2.35 * S, () => {
      scheduleMetallicSwoosh(ctx, dest, now, 0.42, 1350, 0.12);
      schedulePunchKick(ctx, dest, now + 0.04, 0.34, 0.32);
    });
    fire('core-lock', C + 3.45 * S, () => {
      scheduleMetallicSwoosh(ctx, dest, now, 0.36, 2250, 0.12);
      schedulePunchKick(ctx, dest, now + 0.02, 0.4, 0.34);
    });
    fire('core-carousel', C + 3.55 * S, () => {
      scheduleLuxuryChord(ctx, dest, now, 3.1, [73.42, 146.83, 220.0, 293.66], 0.18);
    });
    fire('core-hero', C + 7.07 * S, () => {
      scheduleSubImpact(ctx, dest, now + 0.02, 112, 41, 0.85, 0.3);
      scheduleLuxuryChord(ctx, dest, now, 2.4, [65.41, 130.81, 196.0, 246.94, 329.63], 0.24);
    });
    fire('core-riser', S1 - 0.56, () => scheduleRiser(ctx, dest, now, 0.56, 0.11));

    // Solo Spotlights (2 bars each)
    fire('solo-crew', S1 + 0.01, () => {
      scheduleMetallicSwoosh(ctx, dest, now, 0.44, 2100, 0.13);
      scheduleSubImpact(ctx, dest, now + 0.04, 124, 44, 0.55, 0.34);
      scheduleLuxuryChord(ctx, dest, now + 0.03, 4.2, [65.41, 130.81, 196.0, 261.63], 0.19);
    });
    fire('solo-founders', S2 + 0.01, () => {
      scheduleMetallicSwoosh(ctx, dest, now, 0.44, 2450, 0.14);
      scheduleSubImpact(ctx, dest, now + 0.04, 130, 41, 0.6, 0.36);
      scheduleLuxuryChord(ctx, dest, now + 0.03, 4.2, [73.42, 146.83, 220.0, 293.66], 0.2);
    });
    fire('solo-black', S3 + 0.01, () => {
      scheduleMetallicSwoosh(ctx, dest, now, 0.44, 2650, 0.14);
      scheduleSubImpact(ctx, dest, now + 0.04, 136, 40, 0.6, 0.36);
      scheduleLuxuryChord(ctx, dest, now + 0.03, 4.2, [82.41, 164.81, 246.94, 329.63], 0.2);
    });
    fire('solo-riser', O - 0.55, () => scheduleRiser(ctx, dest, now, 0.55, 0.11));

    // Outro + Bar 21 Final Slam
    fire('outro-hit', O + 0.01, () => {
      schedulePunchKick(ctx, dest, now, 0.42, 0.52);
      scheduleSubImpact(ctx, dest, now + 0.02, 114, 36, 1.3, 0.36);
      scheduleLuxuryChord(ctx, dest, now + 0.03, 4.4, [65.41, 130.81, 196.0, 246.94, 392.0], 0.24);
    });
    fire('outro-final-slam', F, () => {
      schedulePunchKick(ctx, dest, now, 0.48, 0.65);
      scheduleSubImpact(ctx, dest, now + 0.01, 120, 34, 1.25, 0.4);
    });

    // Live 106-BPM groove pulses
    const step = B * 0.5;
    const inGroove =
      (localT >= C + B && localT < C + 2.35 * S) ||
      (localT >= C + 3.55 * S && localT < C + 6.95 * S) ||
      (localT >= S1 + 0.04 && localT < O - 0.35) ||
      (localT >= O + B && localT < F - 0.25);
    if (inGroove) {
      const stepIdx = Math.floor(localT / step);
      const stepTime = stepIdx * step;
      const baseHz =
        localT >= O ? 65.41 : localT >= S3 ? 82.41 : localT >= S2 ? 73.42 : localT >= S1 ? 65.41 : 73.42;
      fire(`groove-${stepIdx}`, stepTime, () => {
        const mod = stepIdx % 8;
        if (mod === 0 || mod === 3 || mod === 4) {
          schedulePunchKick(ctx, dest, now, mod === 0 ? 0.3 : 0.22, 0.2);
          scheduleBassPulse(ctx, dest, now, mod === 3 ? baseHz * 1.122 : baseHz, 0.2, 0.13);
        }
        if (mod === 2 || mod === 6) {
          scheduleSnareClap(ctx, dest, now, 0.11);
        }
        scheduleTightHat(ctx, dest, now, mod % 2 === 0 ? 0.045 : 0.03, 0.04);
      });
    }
  }
}

export async function renderMetalCardsOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000,
): Promise<AudioBuffer> {
  const safeLoops = Math.max(1, Math.round(loops));
  const frameCount = Math.ceil(METAL_CARDS_DURATION * safeLoops * sampleRate);
  const offline = new OfflineAudioContext(2, frameCount, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.88;
  master.connect(offline.destination);
  for (let i = 0; i < safeLoops; i++) {
    scheduleMetalCardsScore(offline, master, i * METAL_CARDS_DURATION);
  }
  return offline.startRendering();
}
