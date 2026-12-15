import { KDP_LOGO_SABLE_DURATION } from '../engine/kdpLogoSableTimeline';

// ============================================================================
// KRUGERSDORP PAINTING · KINETIC POLARITY LOGO REVEAL SOUND ENGINE (6.50s)
// Minimalist architectural brand-identity sound design synced to 6.50s:
// - 0.35s: Soft reverse-iris suction into velvet dark void
// - 0.88s / 1.24s / 1.62s: Tactile K, D-curve, and wet paint-roller glide cues
// - 2.16s: Clean pop-bloom polarity wave & warm D-major-9 chord ringing into the 3.75s CTA hold
// ============================================================================

interface TriggerDef {
  id: string;
  time: number;
  kind: 'iris-in' | 'tick-k' | 'tick-d' | 'roller-glide' | 'bloom-chime' | 'intro-hit' | 'intro-wipe';
}

const TRIGGERS: TriggerDef[] = [
  { id: 'iris', time: 0.35, kind: 'iris-in' },
  { id: 'k', time: 0.88, kind: 'tick-k' },
  { id: 'd', time: 1.24, kind: 'tick-d' },
  { id: 'roller', time: 1.62, kind: 'roller-glide' },
  { id: 'bloom', time: 2.16, kind: 'bloom-chime' },
];

const INTRO_TRIGGERS: TriggerDef[] = [
  { id: 'intro-1', time: 0.08, kind: 'intro-hit' },
  { id: 'intro-2', time: 0.56, kind: 'intro-hit' },
  { id: 'intro-3', time: 1.08, kind: 'intro-hit' },
  { id: 'intro-wipe', time: 1.84, kind: 'intro-wipe' },
];

function createNoiseBuffer(ctx: BaseAudioContext, durSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let s = 48271;
  for (let i = 0; i < len; i++) {
    s = (s * 16807) % 2147483647;
    data[i] = s / 1073741824 - 1;
  }
  return buf;
}

function scheduleSoundEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  kind: TriggerDef['kind'],
  at: number
): void {
  if (kind === 'iris-in') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, at);
    osc.frequency.exponentialRampToValueAtTime(56, at + 0.38);
    g.gain.setValueAtTime(0.001, at);
    g.gain.linearRampToValueAtTime(0.22, at + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.42);
    osc.connect(g).connect(dest);
    osc.start(at);
    osc.stop(at + 0.44);

    const n = ctx.createBufferSource();
    n.buffer = createNoiseBuffer(ctx, 0.38);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(1750, at);
    bp.frequency.exponentialRampToValueAtTime(220, at + 0.36);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, at);
    ng.gain.linearRampToValueAtTime(0.09, at + 0.07);
    ng.gain.exponentialRampToValueAtTime(0.001, at + 0.37);
    n.connect(bp).connect(ng).connect(dest);
    n.start(at);
    return;
  }

  if (kind === 'tick-k' || kind === 'tick-d') {
    const pitch = kind === 'tick-k' ? 500 : 630;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, at);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.32, at + 0.09);
    g.gain.setValueAtTime(0.001, at);
    g.gain.linearRampToValueAtTime(0.11, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.17);
    osc.connect(g).connect(dest);
    osc.start(at);
    osc.stop(at + 0.19);
    return;
  }

  if (kind === 'roller-glide') {
    const n = ctx.createBufferSource();
    n.buffer = createNoiseBuffer(ctx, 0.32);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(600, at);
    bp.frequency.exponentialRampToValueAtTime(2150, at + 0.28);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, at);
    ng.gain.linearRampToValueAtTime(0.09, at + 0.08);
    ng.gain.exponentialRampToValueAtTime(0.001, at + 0.31);
    n.connect(bp).connect(ng).connect(dest);
    n.start(at);
    return;
  }

  if (kind === 'intro-hit') {
    // Crisp minimalist Swiss typographic sub-thump + woodblock click
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, at);
    sub.frequency.exponentialRampToValueAtTime(48, at + 0.14);
    sg.gain.setValueAtTime(0.001, at);
    sg.gain.linearRampToValueAtTime(0.24, at + 0.008);
    sg.gain.exponentialRampToValueAtTime(0.001, at + 0.17);
    sub.connect(sg).connect(dest);
    sub.start(at);
    sub.stop(at + 0.19);

    const click = ctx.createOscillator();
    const cg = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(780, at);
    click.frequency.exponentialRampToValueAtTime(340, at + 0.045);
    cg.gain.setValueAtTime(0.001, at);
    cg.gain.linearRampToValueAtTime(0.085, at + 0.004);
    cg.gain.exponentialRampToValueAtTime(0.001, at + 0.06);
    click.connect(cg).connect(dest);
    click.start(at);
    click.stop(at + 0.07);
    return;
  }

  if (kind === 'intro-wipe') {
    // Clean architectural air-curtain sweep unveiling Scene 1
    const n = ctx.createBufferSource();
    n.buffer = createNoiseBuffer(ctx, 0.36);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(360, at);
    bp.frequency.exponentialRampToValueAtTime(2400, at + 0.32);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, at);
    ng.gain.linearRampToValueAtTime(0.11, at + 0.12);
    ng.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
    n.connect(bp).connect(ng).connect(dest);
    n.start(at);
    return;
  }

  // 'bloom-chime': Clean pop + warm lush architectural D-major-9 sustain ringing into the 3.75s hold
  const pop = ctx.createOscillator();
  const pg = ctx.createGain();
  pop.type = 'sine';
  pop.frequency.setValueAtTime(155, at);
  pop.frequency.exponentialRampToValueAtTime(510, at + 0.06);
  pg.gain.setValueAtTime(0.001, at);
  pg.gain.linearRampToValueAtTime(0.24, at + 0.012);
  pg.gain.exponentialRampToValueAtTime(0.001, at + 0.18);
  pop.connect(pg).connect(dest);
  pop.start(at);
  pop.stop(at + 0.2);

  const freqs = [146.83, 293.66, 440.0, 554.37, 659.25];
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = idx <= 1 ? 'sine' : 'triangle';
    const startAt = at + 0.02 + idx * 0.022;
    osc.frequency.setValueAtTime(f, startAt);
    g.gain.setValueAtTime(0.0008, startAt);
    g.gain.linearRampToValueAtTime(idx <= 1 ? 0.11 : 0.052, startAt + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0008, startAt + 2.4);
    osc.connect(g).connect(dest);
    osc.start(startAt);
    osc.stop(startAt + 2.45);
  });
}

export class KdpLogoSableSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = -1;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensureCtx();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents(): void {
    this.fired.clear();
    this.lastT = -1;
  }

  private ensureCtx(): void {
    if (this.ctx || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.8;
    this.masterGain.connect(this.ctx.destination);
  }

  public update(timeSec: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) return;
    this.ensureCtx();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const t =
      ((timeSec % KDP_LOGO_SABLE_DURATION) + KDP_LOGO_SABLE_DURATION) % KDP_LOGO_SABLE_DURATION;

    if (this.lastT >= 0 && t < this.lastT - 0.25) {
      this.fired.clear();
    }
    this.lastT = t;

    const now = this.ctx.currentTime;
    for (const trig of TRIGGERS) {
      if (!this.fired.has(trig.id) && t >= trig.time && t - trig.time < 0.14) {
        this.fired.add(trig.id);
        scheduleSoundEvent(this.ctx, this.masterGain, trig.kind, now);
      }
    }
  }

  public updateIntro(introTimeSec: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) return;
    this.ensureCtx();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.lastT >= 0 && introTimeSec < this.lastT - 0.25) {
      this.fired.clear();
    }
    this.lastT = introTimeSec;

    const now = this.ctx.currentTime;
    for (const trig of INTRO_TRIGGERS) {
      if (!this.fired.has(trig.id) && introTimeSec >= trig.time && introTimeSec - trig.time < 0.14) {
        this.fired.add(trig.id);
        scheduleSoundEvent(this.ctx, this.masterGain, trig.kind, now);
      }
    }
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export async function renderKdpLogoSableOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = KDP_LOGO_SABLE_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.82;
  master.connect(offline.destination);

  for (let l = 0; l < Math.max(1, loops); l++) {
    const offset = l * KDP_LOGO_SABLE_DURATION;
    for (const trig of TRIGGERS) {
      scheduleSoundEvent(offline, master, trig.kind, offset + trig.time);
    }
  }
  return offline.startRendering();
}

/**
 * Stitches a main video's rendered offline audio buffer with the Circle-Iris → KDP Logo Reveal
 * Outro sound design (iris suction sweep, K/D/Roller ticks, and warm D-major-9 bloom chord)
 * so exported 4:5 videos have seamless, frame-accurate audio across the full outro.
 */
export async function stitchBodyWithKdpOutroAudioBuffer(
  bodyBuffer: AudioBuffer,
  handoffSec: number,
  outroTotalDurSec: number,
  irisDurSec: number,
  loops = 1,
  sampleRate = 48000,
  introDurSec = 0
): Promise<AudioBuffer> {
  const singleDur = introDurSec + handoffSec + outroTotalDurSec;
  const safeLoops = Math.max(1, loops);
  const totalSec = singleDur * safeLoops;
  const totalFrames = Math.max(1, Math.ceil(totalSec * sampleRate));

  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.9;
  master.connect(offline.destination);

  // Align the 0.82s Beat 3 stroke cues exactly to introDurSec + handoffSec + irisDurSec
  const outroTriggerShift = irisDurSec - 0.82;

  for (let l = 0; l < safeLoops; l++) {
    const baseAt = l * singleDur;
    const bodyStartAt = baseAt + introDurSec;
    const outroStartAt = bodyStartAt + handoffSec;

    // 0. Schedule crisp kinetic typography intro foley across 0.00s → introDurSec
    if (introDurSec > 0) {
      const introMaster = offline.createGain();
      introMaster.gain.value = 0.85;
      introMaster.connect(master);
      for (const trig of INTRO_TRIGGERS) {
        if (trig.time < introDurSec) {
          scheduleSoundEvent(offline, introMaster, trig.kind, baseAt + trig.time);
        }
      }
    }

    // 1. Play body soundtrack from introDurSec up to outroStartAt with a clean fade-out through the circle iris
    const src = offline.createBufferSource();
    src.buffer = bodyBuffer;
    const bodyGain = offline.createGain();
    const fadeStart = Math.max(bodyStartAt, outroStartAt - 0.08);
    const fadeEnd = outroStartAt + Math.min(0.45, irisDurSec);
    bodyGain.gain.setValueAtTime(1, bodyStartAt);
    bodyGain.gain.setValueAtTime(1, fadeStart);
    bodyGain.gain.linearRampToValueAtTime(0.0001, fadeEnd);
    src.connect(bodyGain).connect(master);
    src.start(bodyStartAt, 0, Math.min(bodyBuffer.duration, handoffSec + irisDurSec + 0.05));

    // 2. Schedule Circle-Iris suction + K/D/Roller stroke foley + D-major-9 bloom chord
    scheduleKdpOutroFoley(offline, master, outroStartAt, irisDurSec, baseAt + singleDur);
  }

  return offline.startRendering();
}

/**
 * Schedules the Circle-Iris suction sweep, K/D/Roller stroke ticks, and warm D-major-9
 * bloom chord onto an OfflineAudioContext at the exact outroStartAt timestamp.
 */
export function scheduleKdpOutroFoley(
  ctx: BaseAudioContext,
  dest: AudioNode,
  outroStartAt: number,
  irisDurSec: number,
  loopEndAt: number,
  level = 0.85
): void {
  const outroTriggerShift = irisDurSec - 0.82;
  const outroMaster = ctx.createGain();
  outroMaster.gain.value = level;
  outroMaster.connect(dest);

  scheduleSoundEvent(ctx, outroMaster, 'iris-in', outroStartAt);
  for (const trig of TRIGGERS) {
    if (trig.kind === 'iris-in') continue;
    const fireAt = outroStartAt + outroTriggerShift + trig.time;
    if (fireAt >= outroStartAt - 0.05 && fireAt < loopEndAt) {
      scheduleSoundEvent(ctx, outroMaster, trig.kind, fireAt);
    }
  }
}

