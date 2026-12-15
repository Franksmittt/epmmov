import { KDP_TNF_DURATION, KdpTnfMode } from '../engine/kdpTnfTimeline';

/**
 * Step-Driven & Offline-Exportable Beat-Locked Audio Engine for the two 15.00s
 * Krugersdorp Painting Vertical Editorial Spots (Studies 76–79):
 *   - 'thermo': 132 BPM dark kinetic trap-bounce with opener aerodynamic riser,
 *               heavy 808 glides, double-time strobe hats, and 4-tile snap rim-ticks.
 *   - 'nuptse': 118 BPM moody atmospheric cobalt drill/trap with deep sub-drops,
 *               crisp metallic pillar rim-snaps, and warm dark minor-9th chord swells.
 */

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.8): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleKick808(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  rootHz: number,
  vol = 0.42
) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(148, when);
  osc.frequency.exponentialRampToValueAtTime(rootHz, when + 0.055);
  osc.frequency.exponentialRampToValueAtTime(Math.max(28, rootHz * 0.86), when + 0.32);

  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.36);

  osc.connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + 0.38);
}

function scheduleSnare(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.22
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2150, when);
  bp.Q.setValueAtTime(1.15, when);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.13);
  src.connect(bp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.15);

  const body = ctx.createOscillator();
  const bAmp = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(215, when);
  body.frequency.exponentialRampToValueAtTime(105, when + 0.055);
  bAmp.gain.setValueAtTime(vol * 0.55, when);
  bAmp.gain.exponentialRampToValueAtTime(0.0008, when + 0.075);
  body.connect(bAmp).connect(dest);
  body.start(when);
  body.stop(when + 0.09);
}

function scheduleHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.08
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7600, when);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.042);
  src.connect(hp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + 0.052);
}

function scheduleRimClick(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  freq = 1150,
  vol = 0.17
) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, when);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.45, when + 0.032);
  amp.gain.setValueAtTime(vol, when);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + 0.04);
  osc.connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + 0.05);
}

function scheduleSubDrop(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  startHz = 68,
  endHz = 34,
  dur = 0.85,
  vol = 0.46
) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startHz, when);
  osc.frequency.exponentialRampToValueAtTime(endHz, when + dur);
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);
  osc.connect(amp).connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.04);
}

function scheduleDarkChord(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freqs: number[],
  when: number,
  dur = 1.4,
  vol = 0.085
) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(840, when);
  lp.frequency.exponentialRampToValueAtTime(320, when + dur);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + 0.07);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);
  lp.connect(amp).connect(dest);

  for (const f of freqs) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, when);
    osc.connect(lp);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }
}

function scheduleWhoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  dur = 0.35,
  vol = 0.16
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(320, when);
  bp.frequency.exponentialRampToValueAtTime(2400, when + dur);
  bp.Q.setValueAtTime(1.6, when);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(vol, when + dur * 0.8);
  amp.gain.exponentialRampToValueAtTime(0.0008, when + dur);
  src.connect(bp).connect(amp).connect(dest);
  src.start(when);
  src.stop(when + dur + 0.04);
}

function getSpec(mode: KdpTnfMode) {
  if (mode === 'thermo') {
    return {
      bpm: 132,
      dropTimes: [1.67, 4.67, 10.71, 12.75],
      cutTimes: [0.47, 0.80, 1.13, 2.94, 3.44, 3.84, 4.27, 5.94, 6.51, 7.31, 7.71, 8.48, 8.84, 9.21, 9.61, 9.98, 10.34, 12.04, 12.18, 12.31, 12.45],
      bassRoots: [41.2, 41.2, 49.0, 36.7, 43.65],
      padChord: [164.81, 246.94, 311.13, 392.0],
      grooveStart: 1.67,
      grooveEnd: 12.04,
      strobeStart: 8.48,
      strobeEnd: 10.71,
    };
  }
  return {
    bpm: 118,
    dropTimes: [1.87, 3.94, 9.61, 11.85],
    cutTimes: [0.87, 1.37, 2.77, 3.17, 3.67, 4.87, 5.11, 5.31, 6.11, 6.64, 7.11, 7.51, 7.94, 8.51, 8.78, 9.01, 9.31, 10.88, 11.08],
    bassRoots: [36.71, 36.71, 43.65, 32.7],
    padChord: [146.83, 220.0, 261.63, 329.63],
    grooveStart: 1.87,
    grooveEnd: 10.88,
    strobeStart: 8.51,
    strobeEnd: 9.61,
  };
}

function triggerGrooveStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  mode: KdpTnfMode,
  stepIdx: number,
  tSec: number,
  when: number
) {
  const spec = getSpec(mode);
  if (tSec < spec.grooveStart || tSec >= spec.grooveEnd) return;

  const s = ((stepIdx % 16) + 16) % 16;
  const inStrobe = tSec >= spec.strobeStart && tSec < spec.strobeEnd;
  const root = spec.bassRoots[Math.floor(stepIdx / 8) % spec.bassRoots.length];

  if (mode === 'thermo') {
    if (s === 0 || s === 6 || s === 10 || (inStrobe && s === 14)) {
      scheduleKick808(ctx, dest, when, root, inStrobe ? 0.46 : 0.4);
    }
    if (s === 4 || s === 12) {
      scheduleSnare(ctx, dest, noiseBuf, when, 0.22);
    }
    if (s % 2 === 0 || inStrobe) {
      scheduleHat(ctx, dest, noiseBuf, when, s % 4 === 2 ? 0.09 : 0.055);
    }
  } else {
    if (s === 0 || s === 7 || s === 10) {
      scheduleKick808(ctx, dest, when, root, 0.42);
    }
    if (s === 4 || s === 12) {
      scheduleSnare(ctx, dest, noiseBuf, when, 0.2);
    }
    if (s % 2 === 0 || (inStrobe && s % 2 === 1)) {
      scheduleHat(ctx, dest, noiseBuf, when, s % 4 === 0 ? 0.08 : 0.048);
    }
    if (s === 0 && Math.floor(stepIdx / 16) % 2 === 0) {
      scheduleDarkChord(ctx, dest, spec.padChord, when, 1.5, 0.075);
    }
  }
}

export class KdpTnfSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private mode: KdpTnfMode = 'thermo';
  private lastStepIdx = -1;
  private lastCutIdx = -1;
  private lastDropIdx = -1;

  public unlock() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.82;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.8);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMode(mode: KdpTnfMode) {
    if (this.mode !== mode) {
      this.mode = mode;
      this.lastStepIdx = -1;
      this.lastCutIdx = -1;
      this.lastDropIdx = -1;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) {
      this.unlock();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.82, this.ctx.currentTime, 0.02);
    }
  }

  public stop() {
    this.lastStepIdx = -1;
    this.lastCutIdx = -1;
    this.lastDropIdx = -1;
  }

  public sync(timeSec: number, playing: boolean, mode?: KdpTnfMode) {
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

    const spec = getSpec(this.mode);
    const t = ((timeSec % KDP_TNF_DURATION) + KDP_TNF_DURATION) % KDP_TNF_DURATION;
    const stepDur = 60 / spec.bpm / 4;
    const stepIdx = Math.floor(t / stepDur);

    if (stepIdx !== this.lastStepIdx) {
      this.lastStepIdx = stepIdx;
      const now = this.ctx.currentTime + 0.008;
      if (stepIdx === 0) {
        scheduleWhoosh(this.ctx, this.masterGain, this.noiseBuf, now, 0.7, 0.16);
      }
      triggerGrooveStep(this.ctx, this.masterGain, this.noiseBuf, this.mode, stepIdx, t, now);
    }

    // Trigger blackout sub-drops & final outro chord
    let dropIdx = -1;
    for (let i = 0; i < spec.dropTimes.length; i++) {
      if (t >= spec.dropTimes[i] && t < spec.dropTimes[i] + 0.16) {
        dropIdx = i;
        break;
      }
    }
    if (dropIdx !== -1 && dropIdx !== this.lastDropIdx) {
      this.lastDropIdx = dropIdx;
      const now = this.ctx.currentTime + 0.005;
      scheduleSubDrop(this.ctx, this.masterGain, now, 66, 33, dropIdx === 3 ? 1.8 : 0.85, 0.45);
      if (dropIdx === 3) {
        scheduleDarkChord(this.ctx, this.masterGain, spec.padChord, now, 2.0, 0.09);
      }
    } else if (dropIdx === -1) {
      this.lastDropIdx = -1;
    }

    // Trigger crisp rim clicks on exact visual beat cuts
    let cutIdx = -1;
    for (let i = 0; i < spec.cutTimes.length; i++) {
      if (t >= spec.cutTimes[i] && t < spec.cutTimes[i] + 0.08) {
        cutIdx = i;
        break;
      }
    }
    if (cutIdx !== -1 && cutIdx !== this.lastCutIdx) {
      this.lastCutIdx = cutIdx;
      scheduleRimClick(
        this.ctx,
        this.masterGain,
        this.ctx.currentTime + 0.004,
        920 + (cutIdx % 5) * 220,
        0.16
      );
    } else if (cutIdx === -1) {
      this.lastCutIdx = -1;
    }
  }
}

export async function renderKdpTnfOfflineAudioBuffer(
  mode: KdpTnfMode,
  durationSec = KDP_TNF_DURATION,
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = durationSec * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.82;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.8);
  const spec = getSpec(mode);
  const stepDur = 60 / spec.bpm / 4;

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const base = loop * durationSec;
    scheduleWhoosh(offline, master, noiseBuf, base + 0.04, 0.72, 0.16);

    const totalSteps = Math.floor(durationSec / stepDur);
    for (let s = 0; s < totalSteps; s++) {
      const tSec = s * stepDur;
      triggerGrooveStep(offline, master, noiseBuf, mode, s, tSec, base + tSec);
    }

    for (let i = 0; i < spec.dropTimes.length; i++) {
      const dt = spec.dropTimes[i];
      if (dt < durationSec - 0.1) {
        scheduleSubDrop(offline, master, base + dt, 66, 33, i === 3 ? 1.8 : 0.85, 0.45);
        if (i === 3) {
          scheduleDarkChord(offline, master, spec.padChord, base + dt, 2.0, 0.09);
        }
      }
    }

    for (let i = 0; i < spec.cutTimes.length; i++) {
      const ct = spec.cutTimes[i];
      if (ct < durationSec - 0.05) {
        scheduleRimClick(offline, master, base + ct, 920 + (i % 5) * 220, 0.15);
      }
    }
  }

  return offline.startRendering();
}
