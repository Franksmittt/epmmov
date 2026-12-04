/**
 * Procedural 128 BPM Festival Electro-House Synth Engine
 * Fallback / "Synth Audio" companion to the authentic extracted soundtrack
 * for Project 18: Illuzion × Zephyrtone ("RESISTANCE" Live Promo Reel).
 */

import { RESISTANCE_BEAT_SEC, RESISTANCE_DURATION } from '../engine/resistanceTimeline';

interface ScheduledHit {
  key: string;
  time: number;
  kind: 'introImpact' | 'riser' | 'kick' | 'bass' | 'lead' | 'clap' | 'chopSlam' | 'tail';
  freq?: number;
  dur?: number;
}

function buildScore(): ScheduledHit[] {
  const hits: ScheduledHit[] = [];

  // Act I Intro pulses (0.0s – 2.8s)
  for (let i = 0; i < 6; i++) {
    hits.push({
      key: `intro-${i}`,
      time: i * RESISTANCE_BEAT_SEC,
      kind: 'introImpact',
      freq: i === 5 ? 65 : 52,
    });
  }

  // Act II Riser (3.4s – 7.8s)
  hits.push({ key: 'riser-main', time: 3.4, kind: 'riser', dur: 4.4 });

  // Act III–V 128 BPM Drop (7.88s – 21.30s)
  const dropStart = 7.88;
  const leadNotes = [
    293.66, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66,
    293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63,
  ];
  const bassNotes = [73.42, 73.42, 87.31, 87.31, 98.0, 98.0, 65.41, 65.41];

  let beatIdx = 0;
  for (let t = dropStart; t < 21.35; t += RESISTANCE_BEAT_SEC) {
    // Syncopated silence gaps at 17.75–17.98s and 18.75–18.98s
    const inGap = (t >= 17.72 && t < 17.95) || (t >= 18.72 && t < 18.95);
    if (!inGap) {
      hits.push({ key: `kick-${beatIdx}`, time: t, kind: 'kick' });
      hits.push({
        key: `bass-${beatIdx}`,
        time: t + RESISTANCE_BEAT_SEC * 0.5,
        kind: 'bass',
        freq: bassNotes[beatIdx % bassNotes.length],
      });
      if (beatIdx % 2 === 1) {
        hits.push({ key: `clap-${beatIdx}`, time: t, kind: 'clap' });
      }
      hits.push({
        key: `lead-${beatIdx}`,
        time: t,
        kind: 'lead',
        freq: leadNotes[beatIdx % leadNotes.length],
        dur: RESISTANCE_BEAT_SEC * 0.72,
      });
    }
    beatIdx++;
  }

  // Re-entry chop slams after the two silence drops
  hits.push({ key: 'slam-1', time: 17.98, kind: 'chopSlam' });
  hits.push({ key: 'slam-2', time: 18.98, kind: 'chopSlam' });

  // Outro atmospheric tail
  hits.push({ key: 'outro-tail', time: 21.35, kind: 'tail', dur: 0.95 });

  return hits;
}

const SCORE = buildScore();

function triggerHit(ctx: BaseAudioContext, dest: AudioNode, hit: ScheduledHit, when: number) {
  if (hit.kind === 'kick' || hit.kind === 'introImpact' || hit.kind === 'chopSlam') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = hit.kind === 'chopSlam' ? 175 : hit.kind === 'introImpact' ? 120 : 155;
    const endFreq = hit.freq ?? 42;
    osc.frequency.setValueAtTime(startFreq, when);
    osc.frequency.exponentialRampToValueAtTime(endFreq, when + 0.11);
    const peak = hit.kind === 'introImpact' ? 0.34 : hit.kind === 'chopSlam' ? 0.55 : 0.46;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.24);
    osc.connect(gain).connect(dest);
    osc.start(when);
    osc.stop(when + 0.26);
    return;
  }

  if (hit.kind === 'bass') {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(hit.freq ?? 73.42, when);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, when);
    filter.frequency.exponentialRampToValueAtTime(160, when + 0.18);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.22, when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.21);
    osc.connect(filter).connect(gain).connect(dest);
    osc.start(when);
    osc.stop(when + 0.22);
    return;
  }

  if (hit.kind === 'lead') {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const f = hit.freq ?? 392;
    osc.type = 'sawtooth';
    osc2.type = 'square';
    osc.frequency.setValueAtTime(f, when);
    osc2.frequency.setValueAtTime(f * 1.005, when);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, when);
    filter.Q.value = 1.6;
    const d = hit.dur ?? 0.3;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.11, when + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + d);
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(dest);
    osc.start(when);
    osc2.start(when);
    osc.stop(when + d + 0.02);
    osc2.stop(when + d + 0.02);
    return;
  }

  if (hit.kind === 'clap') {
    const len = Math.floor(ctx.sampleRate * 0.11);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.032));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1600;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, when);
    src.connect(bp).connect(gain).connect(dest);
    src.start(when);
    return;
  }

  if (hit.kind === 'riser') {
    const dur = hit.dur ?? 4.2;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, when);
    osc.frequency.exponentialRampToValueAtTime(880, when + dur);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(280, when);
    filter.frequency.exponentialRampToValueAtTime(2400, when + dur);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.14, when + dur - 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(filter).connect(gain).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    return;
  }

  if (hit.kind === 'tail') {
    const dur = hit.dur ?? 0.9;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(293.66, when);
    gain.gain.setValueAtTime(0.14, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.02);
  }
}

export class ResistanceSoundEngine {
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
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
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
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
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

    const t = ((timeSec % RESISTANCE_DURATION) + RESISTANCE_DURATION) % RESISTANCE_DURATION;
    if (this.lastT > t + 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    for (const hit of SCORE) {
      if (hit.time <= t && t - hit.time < 0.14 && !this.fired.has(hit.key)) {
        this.fired.add(hit.key);
        triggerHit(this.ctx, this.masterGain, hit, this.ctx.currentTime);
      }
    }
  }
}

export async function renderResistanceOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const totalDur = RESISTANCE_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.75;
  master.connect(offline.destination);

  for (let l = 0; l < loops; l++) {
    const base = l * RESISTANCE_DURATION;
    for (const hit of SCORE) {
      const when = base + hit.time;
      if (when < totalDur - 0.02) {
        triggerHit(offline, master, hit, when);
      }
    }
  }

  return offline.startRendering();
}
