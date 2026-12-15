import {
  KDP_MMG_CIRCLES_DURATION,
  KDP_MMG_DARK_DURATION,
  KDP_MMG_LIGHT_DURATION,
  KdpMmgMode,
} from '../engine/kdpMmgTimeline';

/**
 * Procedural 3-Mode Editorial Beat Engine for Krugersdorp Painting 3-in-1 Multi-Screen Slideshow:
 * - 'dark'    (21.0s): 110 BPM sleek dark future-trap / editorial bass groove + bento swooshes
 * - 'circles' (20.0s): 102 BPM smooth hip-hop / afro-editorial orbital pluck & sub groove
 * - 'light'   (19.5s): 118 BPM crisp upbeat nu-disco / pop-funk slap-bass & Rhodes groove
 */

function getModeSpec(mode: KdpMmgMode) {
  if (mode === 'circles') {
    return {
      bpm: 102,
      duration: KDP_MMG_CIRCLES_DURATION,
      cuts: [4.0, 8.0, 12.0, 16.0],
      chords: [
        [220.0, 261.63, 329.63, 392.0], // Am7
        [196.0, 246.94, 293.66, 369.99], // Gmaj7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [164.81, 196.0, 246.94, 293.66], // Em7
      ],
      bassNotes: [55.0, 49.0, 43.65, 41.2],
      pluckPattern: [0, 3, 2, 1, 3, 2, 0, 2],
    };
  }
  if (mode === 'light') {
    return {
      bpm: 118,
      duration: KDP_MMG_LIGHT_DURATION,
      cuts: [3.9, 7.8, 11.7, 15.6],
      chords: [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [329.63, 392.0, 493.88, 587.33], // Em7
        [246.94, 293.66, 392.0, 440.0], // G9
      ],
      bassNotes: [65.41, 73.42, 82.41, 98.0],
      pluckPattern: [0, 2, 3, 1, 2, 3, 1, 0],
    };
  }
  return {
    bpm: 110,
    duration: KDP_MMG_DARK_DURATION,
    cuts: [4.4, 8.8, 12.8, 17.0],
    chords: [
      [185.0, 220.0, 277.18, 329.63], // F#m7
      [146.83, 185.0, 220.0, 277.18], // Dmaj7
      [164.81, 207.65, 246.94, 329.63], // E6
      [138.59, 164.81, 207.65, 246.94], // C#m7
    ],
    bassNotes: [46.25, 36.71, 41.2, 34.65],
    pluckPattern: [0, 2, 1, 3, 2, 0, 3, 1],
  };
}

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.6): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleKick(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  gain = 0.34,
  punchFreq = 135
) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(punchFreq, when);
  osc.frequency.exponentialRampToValueAtTime(42, when + 0.11);
  amp.gain.setValueAtTime(gain, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.24);
  osc.connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + 0.26);
}

function scheduleSnareClap(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  gain = 0.16,
  bright = true
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(bright ? 2200 : 1500, when);
  bp.Q.setValueAtTime(1.2, when);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.14);
  src.connect(bp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.16);

  const body = ctx.createOscillator();
  const bAmp = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(bright ? 210 : 170, when);
  body.frequency.exponentialRampToValueAtTime(105, when + 0.06);
  bAmp.gain.setValueAtTime(gain * 0.55, when);
  bAmp.gain.exponentialRampToValueAtTime(0.0008, when + 0.08);
  body.connect(bAmp).connect(dest);
  body.start(when);
  body.stop(when + 0.1);
}

function scheduleHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  gain = 0.045,
  open = false
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7400, when);
  const amp = ctx.createGain();
  const dur = open ? 0.13 : 0.042;
  amp.gain.setValueAtTime(gain, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);
  src.connect(hp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + dur + 0.02);
}

function scheduleChordPad(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freqs: number[],
  when: number,
  dur: number,
  mode: KdpMmgMode,
  gain = 0.055
) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(mode === 'light' ? 2800 : mode === 'circles' ? 1900 : 1600, when);
  lp.frequency.exponentialRampToValueAtTime(mode === 'light' ? 950 : 620, when + dur);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0008, when);
  amp.gain.linearRampToValueAtTime(gain, when + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);
  lp.connect(amp).connect(dest);

  for (const f of freqs) {
    const osc = ctx.createOscillator();
    osc.type = mode === 'dark' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(f, when);
    osc.connect(lp);
    osc.start(when);
    osc.stop(when + dur + 0.03);
  }
}

function scheduleBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  dur: number,
  mode: KdpMmgMode,
  gain = 0.22
) {
  const osc = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = mode === 'light' ? 'sawtooth' : 'triangle';
  osc.frequency.setValueAtTime(freq, when);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(mode === 'light' ? 780 : 320, when);
  lp.frequency.exponentialRampToValueAtTime(140, when + dur);
  amp.gain.setValueAtTime(gain, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);
  osc.connect(lp).connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.03);
}

function schedulePluck(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  when: number,
  gain = 0.075
) {
  const osc = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq * 2, when);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(3400, when);
  lp.frequency.exponentialRampToValueAtTime(480, when + 0.16);
  amp.gain.setValueAtTime(gain, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.18);
  osc.connect(lp).connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + 0.2);
}

function scheduleSwoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  gain = 0.085
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(2.6, when);
  bp.frequency.setValueAtTime(420, when);
  bp.frequency.exponentialRampToValueAtTime(3200, when + 0.18);
  bp.frequency.exponentialRampToValueAtTime(520, when + 0.32);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0008, when);
  amp.gain.linearRampToValueAtTime(gain, when + 0.15);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.34);
  src.connect(bp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.36);
}

function triggerStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  mode: KdpMmgMode,
  stepIdx: number,
  when: number,
  stepDur: number
) {
  const spec = getModeSpec(mode);
  const bar = Math.floor(stepIdx / 16) % spec.chords.length;
  const s = stepIdx % 16;
  const chord = spec.chords[bar];
  const bass = spec.bassNotes[bar];

  if (mode === 'dark') {
    // Sleek 110 BPM dark bento trap-house
    if (s === 0 || s === 6 || s === 10) scheduleKick(ctx, dest, when, 0.36, 145);
    if (s === 4 || s === 12) scheduleSnareClap(ctx, dest, noiseBuf, when, 0.17, false);
    if (s % 2 === 0 || s === 15) scheduleHat(ctx, dest, noiseBuf, when, s === 15 ? 0.06 : 0.04, s === 14);
    if (s === 0 || s === 8) scheduleChordPad(ctx, dest, chord, when, stepDur * 7.5, mode, 0.055);
    if (s === 0 || s === 6 || s === 10) scheduleBass(ctx, dest, bass, when, stepDur * 3.2, mode, 0.24);
    if (s % 2 === 0) {
      const note = chord[spec.pluckPattern[(s / 2) % 8]];
      schedulePluck(ctx, dest, note, when, 0.058);
    }
  } else if (mode === 'circles') {
    // 102 BPM smooth orbital editorial groove
    if (s === 0 || s === 7 || s === 10) scheduleKick(ctx, dest, when, 0.32, 122);
    if (s === 4 || s === 12) scheduleSnareClap(ctx, dest, noiseBuf, when, 0.14, true);
    if (s % 2 === 1) scheduleHat(ctx, dest, noiseBuf, when, 0.042, s === 11);
    if (s === 0 || s === 10) scheduleChordPad(ctx, dest, chord, when, stepDur * 6.0, mode, 0.06);
    if (s === 0 || s === 7 || s === 10) scheduleBass(ctx, dest, bass, when, stepDur * 3.8, mode, 0.22);
    if (s === 0 || s === 3 || s === 6 || s === 10 || s === 14) {
      const note = chord[spec.pluckPattern[s % 8]];
      schedulePluck(ctx, dest, note, when, 0.072);
    }
  } else {
    // 118 BPM crisp nu-disco / pop-funk light-mode groove
    if (s % 4 === 0) scheduleKick(ctx, dest, when, 0.32, 138);
    if (s === 4 || s === 12) scheduleSnareClap(ctx, dest, noiseBuf, when, 0.16, true);
    if (s % 2 === 0) scheduleHat(ctx, dest, noiseBuf, when, s % 4 === 2 ? 0.06 : 0.032, s === 14);
    if (s === 0 || s === 6 || s === 12) scheduleChordPad(ctx, dest, chord, when, stepDur * 3.4, mode, 0.062);
    if (s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14) {
      const oct = s === 3 || s === 11 ? 2 : 1;
      scheduleBass(ctx, dest, bass * oct, when, stepDur * 1.9, mode, 0.2);
    }
    if (s % 2 === 0) {
      const note = chord[spec.pluckPattern[(s / 2) % 8]];
      schedulePluck(ctx, dest, note, when, 0.055);
    }
  }
}

export class KdpMmgSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private mode: KdpMmgMode = 'dark';
  private lastStepIdx = -1;
  private lastCutIdx = -1;

  public unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.6);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMode(mode: KdpMmgMode) {
    if (this.mode !== mode) {
      this.mode = mode;
      this.lastStepIdx = -1;
      this.lastCutIdx = -1;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) {
      this.unlock();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public stop() {
    this.lastStepIdx = -1;
    this.lastCutIdx = -1;
  }

  public sync(timeSec: number, playing: boolean, mode?: KdpMmgMode) {
    if (mode && mode !== this.mode) {
      this.setMode(mode);
    }
    if (!playing || this.muted) return;
    if (!this.ctx || !this.masterGain || !this.noiseBuf) {
      this.unlock();
      if (!this.ctx || !this.masterGain || !this.noiseBuf) return;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const spec = getModeSpec(this.mode);
    const t = ((timeSec % spec.duration) + spec.duration) % spec.duration;
    const stepDur = 60 / spec.bpm / 4;
    const stepIdx = Math.floor(t / stepDur);

    if (stepIdx !== this.lastStepIdx) {
      this.lastStepIdx = stepIdx;
      const now = this.ctx.currentTime + 0.008;
      // Leave clean breathing room on the final 0.7s hold
      if (t < spec.duration - 0.7) {
        triggerStep(this.ctx, this.masterGain, this.noiseBuf, this.mode, stepIdx, now, stepDur);
      }
    }

    let cutIdx = -1;
    for (let i = 0; i < spec.cuts.length; i++) {
      if (t >= spec.cuts[i] - 0.14 && t < spec.cuts[i] + 0.2) {
        cutIdx = i;
        break;
      }
    }
    if (cutIdx !== -1 && cutIdx !== this.lastCutIdx) {
      this.lastCutIdx = cutIdx;
      scheduleSwoosh(this.ctx, this.masterGain, this.noiseBuf, this.ctx.currentTime + 0.005, 0.09);
    } else if (cutIdx === -1) {
      this.lastCutIdx = -1;
    }
  }
}

export async function renderKdpMmgOfflineAudioBuffer(
  mode: KdpMmgMode,
  durationSec: number,
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = durationSec * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.6);
  const spec = getModeSpec(mode);
  const stepDur = 60 / spec.bpm / 4;

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const base = loop * durationSec;
    const totalSteps = Math.floor((durationSec - 0.7) / stepDur);
    for (let s = 0; s < totalSteps; s++) {
      triggerStep(offline, master, noiseBuf, mode, s, base + s * stepDur, stepDur);
    }
    for (const cut of spec.cuts) {
      if (cut < durationSec - 0.4) {
        scheduleSwoosh(offline, master, noiseBuf, Math.max(0, base + cut - 0.16), 0.09);
      }
    }
    // Resolved tail chord at end of each clip
    const lastChord = spec.chords[0];
    scheduleChordPad(offline, master, lastChord, Math.max(0, base + durationSec - 1.15), 1.05, mode, 0.07);
  }

  return offline.startRendering();
}
