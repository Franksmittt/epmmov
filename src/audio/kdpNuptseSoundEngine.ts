/**
 * Procedural Dark Atmospheric Trap / Architectural Sub-Bass Sound Engine
 * Synced to Project 21: Krugersdorp Painting — Roof Grid (15.00s · 120 BPM).
 * Frame-locked event score matching the reference audio envelope: ambient swell +
 * 4 grid-pop snaps (0–1.87s), deep 808 sub-bass & hi-hat pocket (1.87–10.88s),
 * 5-wave checkerboard extinction clicks, and a warm reverberant bass boom into the KDP outro.
 */
import { KDP_NUPTSE_DURATION } from '../engine/kdpNuptseTimeline';

type NuptseHitKind = 'kick808' | 'snap' | 'hat' | 'pad';

interface NuptseScoreHit {
  key: string;
  time: number;
  kind: NuptseHitKind;
  freq?: number;
  freqs?: number[];
  dur?: number;
  gain?: number;
  open?: boolean;
}

function buildScore(): NuptseScoreHit[] {
  const hits: NuptseScoreHit[] = [
    // Ambient dark architectural chord swells (D minor tension)
    { key: 'pad-0', time: 0.04, kind: 'pad', freqs: [146.83, 220.0, 261.63], dur: 1.85, gain: 0.06 },
    { key: 'pad-1', time: 1.87, kind: 'pad', freqs: [146.83, 174.61, 220.0, 293.66], dur: 4.2, gain: 0.075 },
    { key: 'pad-2', time: 6.11, kind: 'pad', freqs: [130.81, 174.61, 220.0, 261.63], dur: 3.5, gain: 0.07 },
    { key: 'pad-3', time: 9.61, kind: 'pad', freqs: [116.54, 174.61, 220.0, 293.66], dur: 2.1, gain: 0.075 },
    { key: 'pad-4', time: 12.0, kind: 'pad', freqs: [146.83, 220.0, 293.66, 329.63], dur: 2.75, gain: 0.08 },

    // Act 01: 4 crisp grid-pop snaps
    { key: 'pop-1', time: 0.13, kind: 'snap', freq: 1300, gain: 0.22 },
    { key: 'pop-2', time: 0.5, kind: 'snap', freq: 1550, gain: 0.22 },
    { key: 'pop-3', time: 0.87, kind: 'snap', freq: 1850, gain: 0.22 },
    { key: 'pop-4', time: 1.37, kind: 'snap', freq: 2200, gain: 0.24 },

    // Deep 808 sub-bass drops locked to visual cuts & Swiss cards
    { key: 'k-01', time: 1.87, kind: 'kick808', freq: 49.0, dur: 0.75, gain: 0.45 },
    { key: 'k-02', time: 2.77, kind: 'kick808', freq: 55.0, dur: 0.48, gain: 0.42 },
    { key: 'k-03', time: 3.17, kind: 'kick808', freq: 55.0, dur: 0.35, gain: 0.36 },
    { key: 'k-04', time: 3.67, kind: 'kick808', freq: 49.0, dur: 0.3, gain: 0.38 },
    { key: 'k-05', time: 3.94, kind: 'kick808', freq: 46.25, dur: 0.72, gain: 0.45 },
    { key: 'k-06', time: 4.87, kind: 'kick808', freq: 55.0, dur: 0.45, gain: 0.4 },
    { key: 'k-07', time: 5.11, kind: 'kick808', freq: 55.0, dur: 0.48, gain: 0.42 },
    { key: 'k-08', time: 6.11, kind: 'kick808', freq: 49.0, dur: 0.5, gain: 0.44 },
    { key: 'k-09', time: 6.64, kind: 'kick808', freq: 55.0, dur: 0.42, gain: 0.38 },
    { key: 'k-10', time: 7.11, kind: 'kick808', freq: 55.0, dur: 0.42, gain: 0.4 },
    { key: 'k-11', time: 7.51, kind: 'kick808', freq: 49.0, dur: 0.46, gain: 0.44 },
    { key: 'k-12', time: 7.94, kind: 'kick808', freq: 55.0, dur: 0.42, gain: 0.4 },
    { key: 'k-13', time: 8.51, kind: 'kick808', freq: 55.0, dur: 0.32, gain: 0.38 },
    { key: 'k-14', time: 9.01, kind: 'kick808', freq: 49.0, dur: 0.36, gain: 0.42 },
    { key: 'k-15', time: 9.61, kind: 'kick808', freq: 43.65, dur: 0.9, gain: 0.48 },
    { key: 'k-16', time: 10.88, kind: 'kick808', freq: 55.0, dur: 0.4, gain: 0.4 },
    { key: 'k-17', time: 12.02, kind: 'kick808', freq: 49.0, dur: 1.35, gain: 0.44 },
  ];

  // Snare / Rim cracks
  const snares = [
    2.32, 3.17, 3.67, 4.4, 5.11, 5.61, 6.11, 6.64, 7.51, 7.94, 8.51, 8.78, 9.01, 9.31, 10.25,
  ];
  snares.forEach((time, idx) => {
    hits.push({ key: `sn-${idx}`, time, kind: 'snap', freq: 1900, gain: 0.24 });
  });

  // Rolling hi-hat pocket (2.00s – 10.75s)
  let hIdx = 0;
  for (let time = 2.0; time <= 10.75; time += 0.25) {
    const accent = Math.round(time * 4) % 4 === 2;
    hits.push({
      key: `hh-${hIdx++}`,
      time: Number(time.toFixed(3)),
      kind: 'hat',
      open: accent,
      gain: accent ? 0.085 : 0.05,
    });
  }

  // 5-wave descending 4×4 checkerboard extinction clicks
  const cascade: Array<[number, number]> = [
    [11.04, 2100],
    [11.18, 1750],
    [11.31, 1450],
    [11.43, 1180],
    [11.54, 920],
  ];
  cascade.forEach(([time, freq], idx) => {
    hits.push({ key: `cas-${idx}`, time, kind: 'snap', freq, gain: 0.2 });
  });

  return hits.sort((a, b) => a.time - b.time);
}

const SCORE = buildScore();

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.5): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(1, len, sr);
  const ch = buf.getChannelData(0);
  let seed = 4321;
  for (let i = 0; i < len; i++) {
    seed = (seed * 16807) % 2147483647;
    ch[i] = ((seed - 1) / 2147483646) * 2 - 1;
  }
  return buf;
}

function triggerHit(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  hit: NuptseScoreHit,
  when: number
): void {
  if (hit.kind === 'kick808') {
    const pitch = hit.freq ?? 52;
    const dur = hit.dur ?? 0.5;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, when);
    osc.frequency.exponentialRampToValueAtTime(pitch, when + 0.055);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, pitch * 0.85), when + dur);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(hit.gain ?? 0.42, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.03);
    return;
  }

  if (hit.kind === 'snap') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(hit.freq ?? 1650, when);
    bp.Q.setValueAtTime(2.6, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(hit.gain ?? 0.22, when + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.075);
    src.connect(bp).connect(g).connect(dest);
    src.start(when);
    src.stop(when + 0.09);
    return;
  }

  if (hit.kind === 'hat') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(7200, when);
    const dur = hit.open ? 0.14 : 0.038;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(hit.gain ?? 0.06, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(hp).connect(g).connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    return;
  }

  if (hit.kind === 'pad') {
    const dur = hit.dur ?? 2.2;
    const freqs = hit.freqs ?? [146.83, 220.0];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(740, when);
    lp.frequency.exponentialRampToValueAtTime(1450, when + dur * 0.4);
    lp.frequency.exponentialRampToValueAtTime(420, when + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(hit.gain ?? 0.075, when + Math.min(0.45, dur * 0.25));
    g.gain.setValueAtTime((hit.gain ?? 0.075) * 0.85, when + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    lp.connect(g).connect(dest);

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, when);
      osc.connect(lp);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }
  }
}

export class KdpNuptseSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = -1;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.8;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.5);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.ensureContext();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.02);
    }
  }

  resetEvents() {
    this.fired.clear();
    this.lastT = -1;
  }

  update(timeSec: number, isPlaying: boolean) {
    if (this.muted || !isPlaying) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain || !this.noiseBuf) return;

    const t = ((timeSec % KDP_NUPTSE_DURATION) + KDP_NUPTSE_DURATION) % KDP_NUPTSE_DURATION;
    if (this.lastT > t + 0.4) {
      this.fired.clear();
    }
    this.lastT = t;

    for (const hit of SCORE) {
      if (hit.time <= t && t - hit.time < 0.14 && !this.fired.has(hit.key)) {
        this.fired.add(hit.key);
        triggerHit(this.ctx, this.masterGain, this.noiseBuf, hit, this.ctx.currentTime);
      }
    }
  }
}

export async function renderKdpNuptseOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const totalDur = KDP_NUPTSE_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.82;
  master.connect(offline.destination);
  const noiseBuf = createNoiseBuffer(offline, 0.5);

  for (let l = 0; l < loops; l++) {
    const base = l * KDP_NUPTSE_DURATION;
    for (const hit of SCORE) {
      const when = base + hit.time;
      if (when < totalDur - 0.02) {
        triggerHit(offline, master, noiseBuf, hit, when);
      }
    }
  }
  return offline.startRendering();
}
