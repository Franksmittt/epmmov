/**
 * Procedural Architectural Percussion & Warm Acoustic Sound Engine
 * Synced to Project 20: Krugersdorp Painting — Roof Painting (15.00s · 120 BPM).
 * Features a tactile paint-roller brush sweep, crisp caliper clicks, sub-bass immersion
 * drop, ascending/descending 4-tile accordion marimba taps, and a warm outro chord bloom.
 */

import { KDP_DURATION } from '../engine/kdpTimeline';

interface KdpHit {
  key: string;
  time: number;
  kind: 'rollerSweep' | 'click' | 'bloom' | 'subDrop' | 'snap' | 'chord';
  freq?: number;
  dur?: number;
  gain?: number;
}

const SCORE: KdpHit[] = [
  // Act 01: Paint-roller sweep across charcoal into archival linen
  { key: 'roller-1', time: 0.16, kind: 'rollerSweep', dur: 1.05, gain: 0.16 },
  { key: 'intro-chime', time: 1.02, kind: 'bloom', freq: 293.66, dur: 0.9, gain: 0.18 },
  { key: 'caliper-lock', time: 2.38, kind: 'click', freq: 620, gain: 0.22 },

  // Act 02: PAC ■ NYC square expansion
  { key: 'exp-swell', time: 2.84, kind: 'bloom', freq: 146.83, dur: 1.15, gain: 0.24 },
  { key: 'exp-settle', time: 3.82, kind: 'click', freq: 740, gain: 0.24 },

  // Act 03: Full-bleed dive & 6.15s airless spray macro hard cut
  { key: 'dive-sub', time: 4.82, kind: 'subDrop', freq: 55, dur: 0.72, gain: 0.42 },
  { key: 'macro-cut', time: 6.15, kind: 'snap', freq: 1120, gain: 0.28 },
  { key: 'spray-air', time: 6.22, kind: 'rollerSweep', dur: 0.85, gain: 0.11 },

  // Act 04: Pull-back & 4-tile asymmetric accordion open (ascending) + cascade close (descending)
  { key: 'pullback', time: 7.52, kind: 'click', freq: 520, gain: 0.2 },
  { key: 'tile-open-1', time: 8.16, kind: 'click', freq: 440, gain: 0.22 },
  { key: 'tile-open-2', time: 8.28, kind: 'click', freq: 554.37, gain: 0.24 },
  { key: 'tile-open-3', time: 8.44, kind: 'click', freq: 659.25, gain: 0.24 },
  { key: 'tile-open-4', time: 8.6, kind: 'click', freq: 880, gain: 0.26 },
  { key: 'gallery-pad', time: 8.62, kind: 'bloom', freq: 220, dur: 1.5, gain: 0.18 },

  { key: 'tile-close-4', time: 10.22, kind: 'click', freq: 783.99, gain: 0.2 },
  { key: 'tile-close-3', time: 10.35, kind: 'click', freq: 659.25, gain: 0.2 },
  { key: 'tile-close-2', time: 10.5, kind: 'click', freq: 554.37, gain: 0.22 },
  { key: 'sq-reunite', time: 11.18, kind: 'snap', freq: 840, gain: 0.24 },

  // Act 05: Charcoal curtain expansion & Official KDP Logo warm acoustic chord
  { key: 'outro-drop', time: 11.58, kind: 'subDrop', freq: 58, dur: 0.85, gain: 0.36 },
  { key: 'outro-chord', time: 12.1, kind: 'chord', freq: 220, dur: 2.4, gain: 0.22 },
  { key: 'outro-rule', time: 12.42, kind: 'click', freq: 987.77, gain: 0.14 },
];

function triggerKdpHit(
  ctx: BaseAudioContext,
  dest: AudioNode,
  hit: KdpHit,
  when: number
) {
  if (hit.kind === 'rollerSweep') {
    const dur = hit.dur ?? 0.9;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const p = i / len;
      const env = Math.sin(p * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, when);
    bp.frequency.exponentialRampToValueAtTime(1650, when + dur * 0.55);
    bp.frequency.exponentialRampToValueAtTime(720, when + dur);
    bp.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(hit.gain ?? 0.15, when + dur * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp).connect(gain).connect(dest);
    src.start(when);
    return;
  }

  if (hit.kind === 'click' || hit.kind === 'snap') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = hit.kind === 'snap' ? 'triangle' : 'sine';
    const f = hit.freq ?? 660;
    osc.frequency.setValueAtTime(f * 1.12, when);
    osc.frequency.exponentialRampToValueAtTime(f * 0.65, when + 0.065);
    const peak = hit.gain ?? 0.22;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
    osc.connect(gain).connect(dest);
    osc.start(when);
    osc.stop(when + 0.11);
    return;
  }

  if (hit.kind === 'subDrop') {
    const dur = hit.dur ?? 0.7;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const f = hit.freq ?? 55;
    osc.frequency.setValueAtTime(f * 2.4, when);
    osc.frequency.exponentialRampToValueAtTime(f, when + 0.14);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(hit.gain ?? 0.38, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    return;
  }

  if (hit.kind === 'bloom') {
    const dur = hit.dur ?? 1.1;
    const f = hit.freq ?? 220;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(f, when);
    osc2.frequency.setValueAtTime(f * 1.5, when);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(hit.gain ?? 0.18, when + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(gain).connect(dest);
    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + dur + 0.04);
    osc2.stop(when + dur + 0.04);
    return;
  }

  if (hit.kind === 'chord') {
    const dur = hit.dur ?? 2.3;
    const root = hit.freq ?? 220;
    // Warm architectural A-add9 acoustic chord (A3, E4, B4, C#5)
    const ratios = [1, 1.498, 2.245, 2.52];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, when);
    lp.frequency.exponentialRampToValueAtTime(480, when + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(hit.gain ?? 0.22, when + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    lp.connect(gain).connect(dest);

    for (const r of ratios) {
      const osc = ctx.createOscillator();
      osc.type = r === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(root * r, when);
      osc.connect(lp);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }
  }
}

export class KdpSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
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
      this.masterGain.gain.value = this.muted ? 0 : 0.78;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, this.ctx.currentTime, 0.02);
    }
  }

  resetEvents() {
    this.fired.clear();
    this.lastT = -1;
  }

  update(timeSec: number, isPlaying: boolean) {
    if (this.muted || !isPlaying) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    const t = ((timeSec % KDP_DURATION) + KDP_DURATION) % KDP_DURATION;
    if (this.lastT > t + 0.4) {
      this.fired.clear();
    }
    this.lastT = t;

    for (const hit of SCORE) {
      if (hit.time <= t && t - hit.time < 0.14 && !this.fired.has(hit.key)) {
        this.fired.add(hit.key);
        triggerKdpHit(this.ctx, this.masterGain, hit, this.ctx.currentTime);
      }
    }
  }
}

export async function renderKdpOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const totalDur = KDP_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.8;
  master.connect(offline.destination);

  for (let l = 0; l < loops; l++) {
    const base = l * KDP_DURATION;
    for (const hit of SCORE) {
      const when = base + hit.time;
      if (when < totalDur - 0.02) {
        triggerKdpHit(offline, master, hit, when);
      }
    }
  }

  return offline.startRendering();
}
