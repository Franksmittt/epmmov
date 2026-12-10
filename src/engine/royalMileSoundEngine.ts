import { ROYAL_MILE_DURATION } from './royalMileTimeline';

// ── Study 47 · Royal Black Royal Mile — 118 BPM Warm Editorial Lo-Fi & Mechanical SFX Engine ──
// Inspired by the relaxed boom-bap Rhodes groove of the Bombay Shirt Co. study,
// precision-locked to the 15.00s Royal Mile timeline (bar wipes, typewriter bursts, slot-rolls).

const BEAT_SEC = 60 / 118; // ~0.5085s per beat

interface SoundCue {
  t: number;
  kind: 'chord' | 'kick' | 'snare' | 'hat' | 'click' | 'wipe' | 'roll' | 'resolve';
  chordIdx?: number;
  intensity?: number;
}

const CHORDS: number[][] = [
  [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
  [196.0, 233.08, 293.66, 349.23],          // Gm7
  [116.54, 174.61, 220.0, 293.66],          // Bbmaj7
  [110.0, 164.81, 196.0, 246.94],           // A7sus4
];

function buildRoyalMileCues(): SoundCue[] {
  const cues: SoundCue[] = [];

  // 118 BPM warm lo-fi groove (0.0s .. 13.6s)
  const totalBeats = Math.floor(13.6 / BEAT_SEC);
  for (let b = 0; b < totalBeats; b++) {
    const t = b * BEAT_SEC;
    const barPos = b % 4;
    const barIdx = Math.floor(b / 4);

    // Warm Rhodes chord on beat 0 of every bar (and gentle syncopated push on beat 2.5)
    if (barPos === 0) {
      cues.push({ t, kind: 'chord', chordIdx: barIdx % CHORDS.length, intensity: 0.9 });
    } else if (barPos === 2) {
      cues.push({ t: t + BEAT_SEC * 0.5, kind: 'chord', chordIdx: barIdx % CHORDS.length, intensity: 0.45 });
    }

    // Soft punchy boom-bap kick on 0 and 2.5
    if (barPos === 0) cues.push({ t, kind: 'kick', intensity: 0.85 });
    if (barPos === 2) cues.push({ t: t + BEAT_SEC * 0.5, kind: 'kick', intensity: 0.65 });

    // Dusty rim snare on 1 and 3
    if (barPos === 1 || barPos === 3) cues.push({ t, kind: 'snare', intensity: 0.55 });

    // Soft closed hat on eighth notes
    cues.push({ t, kind: 'hat', intensity: 0.32 });
    cues.push({ t: t + BEAT_SEC * 0.5, kind: 'hat', intensity: 0.18 });
  }

  // Subtle tactile typewriter ticks (Act 1 + Act 5)
  for (const t of [0.20, 0.32, 0.46, 0.60, 1.24, 1.54, 1.72, 1.92, 12.50, 12.66, 12.82, 12.98]) {
    cues.push({ t, kind: 'click', intensity: 0.5 });
  }

  // Silky air-swoosh on full-bleed vertical bar wipes
  for (const t of [2.60, 4.18, 5.66, 9.60, 13.40]) {
    cues.push({ t, kind: 'wipe', intensity: 0.8 });
  }

  // Crisp mechanical slot-roll ticks (Act 3 stairstep cascade + Act 4 locked-prefix rolls)
  for (const t of [7.72, 7.98, 8.24, 8.50, 10.46, 11.34]) {
    cues.push({ t, kind: 'roll', intensity: 0.65 });
  }

  // Warm resolving brand chord on Royal Black · Royal Mile outro
  cues.push({ t: 13.72, kind: 'resolve', chordIdx: 0, intensity: 1.0 });

  return cues.sort((a, b) => a.t - b.t);
}

const ROYAL_MILE_CUES = buildRoyalMileCues();

function triggerCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: SoundCue,
  when: number
): void {
  const amp = cue.intensity ?? 0.7;

  if (cue.kind === 'chord' || cue.kind === 'resolve') {
    const freqs = CHORDS[cue.chordIdx ?? 0];
    const dur = cue.kind === 'resolve' ? 1.35 : 0.95;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cue.kind === 'resolve' ? 1400 : 1150, when);
    filter.frequency.exponentialRampToValueAtTime(420, when + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.045 * amp, when + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    filter.connect(g);
    g.connect(dest);

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, when);
      osc.connect(filter);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }
    return;
  }

  if (cue.kind === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, when);
    osc.frequency.exponentialRampToValueAtTime(44, when + 0.11);
    g.gain.setValueAtTime(0.24 * amp, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.24);
    return;
  }

  if (cue.kind === 'snare' || cue.kind === 'hat' || cue.kind === 'wipe') {
    const dur = cue.kind === 'wipe' ? 0.26 : cue.kind === 'snare' ? 0.11 : 0.04;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filt = ctx.createBiquadFilter();
    if (cue.kind === 'wipe') {
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(520, when);
      filt.frequency.exponentialRampToValueAtTime(1950, when + dur * 0.65);
      filt.Q.value = 1.8;
    } else if (cue.kind === 'snare') {
      filt.type = 'bandpass';
      filt.frequency.value = 1850;
      filt.Q.value = 0.9;
    } else {
      filt.type = 'highpass';
      filt.frequency.value = 6800;
    }

    const g = ctx.createGain();
    if (cue.kind === 'wipe') {
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.065 * amp, when + dur * 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    } else {
      g.gain.setValueAtTime((cue.kind === 'snare' ? 0.095 : 0.032) * amp, when);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    }

    src.connect(filt);
    filt.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    return;
  }

  if (cue.kind === 'click' || cue.kind === 'roll') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(cue.kind === 'roll' ? 560 : 1280, when);
    osc.frequency.exponentialRampToValueAtTime(cue.kind === 'roll' ? 240 : 480, when + 0.028);
    g.gain.setValueAtTime((cue.kind === 'roll' ? 0.055 : 0.035) * amp, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.032);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.04);
  }
}

export class RoyalMileSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private lastT = -1;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public resetEvents(): void {
    this.lastT = -1;
  }

  public tick(timeSec: number, isPlaying: boolean): void {
    if (!isPlaying || this.muted) {
      this.lastT = timeSec;
      return;
    }
    this.unlock();
    if (!this.ctx || !this.master) return;

    const t =
      ((timeSec % ROYAL_MILE_DURATION) + ROYAL_MILE_DURATION) % ROYAL_MILE_DURATION;
    if (this.lastT < 0 || t < this.lastT - 0.5) {
      this.lastT = Math.max(0, t - 0.04);
    }
    const prev = this.lastT;
    this.lastT = t;

    const now = this.ctx.currentTime;
    for (const cue of ROYAL_MILE_CUES) {
      if (cue.t > prev && cue.t <= t) {
        triggerCue(this.ctx, this.master, cue, now);
      }
    }
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.master = null;
    }
  }
}

export async function renderRoyalMileOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const totalSec = ROYAL_MILE_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(
    2,
    Math.max(1, Math.round(totalSec * sampleRate)),
    sampleRate
  );
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const offset = loop * ROYAL_MILE_DURATION;
    for (const cue of ROYAL_MILE_CUES) {
      triggerCue(offline, master, cue, offset + cue.t);
    }
  }
  return offline.startRendering();
}
