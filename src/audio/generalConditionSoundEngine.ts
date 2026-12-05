import { GENERAL_CONDITION_DURATION } from '../engine/generalConditionTimeline';

interface GcCue {
  id: string;
  time: number;
  kind: 'chord' | 'sub' | 'kick' | 'snare' | 'hat' | 'whoosh';
  notes?: number[];
  freq?: number;
  dur?: number;
  gain?: number;
}

function buildGeneralConditionCues(): GcCue[] {
  const cues: GcCue[] = [];
  const beat = 60 / 84; // ~0.7143s (Trio-measured 84 BPM / 168 half-time ambient trap)

  // Lush dark-ambient minor 9th synth chords across 10.00s
  const chordProg: Array<{ t: number; notes: number[]; dur: number }> = [
    { t: 0.05, notes: [174.61, 207.65, 261.63, 311.13, 392.0], dur: 2.35 }, // Fm9
    { t: 2.2, notes: [155.56, 196.0, 233.08, 293.66, 349.23], dur: 2.1 }, // Ebmaj9
    { t: 4.13, notes: [138.59, 174.61, 207.65, 261.63, 311.13], dur: 2.55 }, // Dbmaj9
    { t: 6.61, notes: [130.81, 155.56, 196.0, 233.08, 293.66], dur: 2.1 }, // Cm9
    { t: 8.57, notes: [174.61, 207.65, 261.63, 311.13], dur: 1.4 }, // Fm7 resolve
  ];
  chordProg.forEach((c, idx) => {
    cues.push({
      id: `gc-ch-${idx}`,
      time: c.t,
      kind: 'chord',
      notes: c.notes,
      dur: c.dur,
      gain: 0.075,
    });
  });

  // Major 808 sub drops synced directly to Trio-measured audio impacts
  const subDrops: Array<{ t: number; f: number; dur: number }> = [
    { t: 2.2, f: 43.65, dur: 1.05 },
    { t: 3.3, f: 49.0, dur: 0.8 },
    { t: 4.13, f: 41.2, dur: 1.15 },
    { t: 5.55, f: 43.65, dur: 0.9 },
    { t: 6.61, f: 38.89, dur: 1.1 },
    { t: 7.75, f: 43.65, dur: 0.8 },
    { t: 8.57, f: 41.2, dur: 1.25 },
  ];
  subDrops.forEach((s, idx) => {
    cues.push({
      id: `gc-sub-${idx}`,
      time: s.t,
      kind: 'sub',
      freq: s.f,
      dur: s.dur,
      gain: 0.2,
    });
    cues.push({
      id: `gc-k-${idx}`,
      time: s.t,
      kind: 'kick',
      freq: 52,
      gain: 0.24,
    });
  });

  // Crisp half-time snares & triplet hi-hat rolls (0.178s triplet spacing)
  for (let i = 0; i < Math.floor(GENERAL_CONDITION_DURATION / (beat * 0.25)); i++) {
    const t = i * beat * 0.25;
    if (t < 2.15) {
      // Sparse ambient intro ticks
      if (i % 4 === 0) {
        cues.push({ id: `gc-hi-${i}`, time: t, kind: 'hat', gain: 0.025 });
      }
      continue;
    }
    const step = i % 16;
    if (step === 4 || step === 12) {
      cues.push({ id: `gc-sn-${i}`, time: t, kind: 'snare', gain: 0.13 });
    }
    if (step % 2 === 0) {
      cues.push({
        id: `gc-h-${i}`,
        time: t,
        kind: 'hat',
        gain: step % 4 === 0 ? 0.05 : 0.03,
      });
    }
    // Signature triplet hi-hat bursts before whip launches
    if (step === 10 || step === 14) {
      cues.push({ id: `gc-ht1-${i}`, time: t + 0.06, kind: 'hat', gain: 0.035 });
      cues.push({ id: `gc-ht2-${i}`, time: t + 0.12, kind: 'hat', gain: 0.028 });
    }
  }

  // Tactile air whooshes synced to Z-plane surges & horizontal whip peaks
  const whooshes = [0.28, 1.52, 2.48, 3.92, 6.45, 8.15];
  whooshes.forEach((wt, idx) => {
    cues.push({
      id: `gc-w-${idx}`,
      time: wt,
      kind: 'whoosh',
      freq: 420 + (idx % 3) * 140,
      dur: 0.26,
      gain: 0.075,
    });
  });

  return cues.sort((a, b) => a.time - b.time);
}

const GC_CUES = buildGeneralConditionCues();

function triggerGcCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: GcCue,
  when: number
): void {
  if (cue.kind === 'chord' && cue.notes) {
    const dur = cue.dur ?? 2.0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(920, when);
    lp.frequency.exponentialRampToValueAtTime(1650, when + dur * 0.35);
    lp.frequency.exponentialRampToValueAtTime(640, when + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, when);
    g.gain.linearRampToValueAtTime(cue.gain ?? 0.075, when + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    lp.connect(g).connect(dest);

    for (const f of cue.notes) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, when);
      osc.connect(lp);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }
  } else if (cue.kind === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, when);
    osc.frequency.exponentialRampToValueAtTime(36, when + 0.14);
    g.gain.setValueAtTime(cue.gain ?? 0.24, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.24);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 0.26);
  } else if (cue.kind === 'sub') {
    const dur = cue.dur ?? 0.9;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(cue.freq ?? 43.65, when);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(140, when);
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(cue.gain ?? 0.2, when + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    osc.connect(lp).connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.04);
  } else if (cue.kind === 'snare') {
    const len = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2100, when);
    bp.Q.value = 1.3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(cue.gain ?? 0.13, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.12);
    src.connect(bp).connect(g).connect(dest);
    src.start(when);
  } else if (cue.kind === 'hat') {
    const len = Math.floor(ctx.sampleRate * 0.04);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(7800, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(cue.gain ?? 0.04, when);
    g.gain.exponentialRampToValueAtTime(0.0006, when + 0.04);
    src.connect(hp).connect(g).connect(dest);
    src.start(when);
  } else if (cue.kind === 'whoosh') {
    const dur = cue.dur ?? 0.24;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime((cue.freq ?? 440) * 0.65, when);
    bp.frequency.exponentialRampToValueAtTime((cue.freq ?? 440) * 1.9, when + dur * 0.6);
    bp.Q.value = 2.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(cue.gain ?? 0.07, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    src.connect(bp).connect(g).connect(dest);
    src.start(when);
  }
}

export class GeneralConditionSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private lastT = -1;
  private fired = new Set<string>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.82;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.82, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents(): void {
    this.fired.clear();
    this.lastT = -1;
  }

  public update(t: number, isPlaying: boolean): void {
    if (this.muted || !isPlaying) {
      this.lastT = t;
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const modT =
      ((t % GENERAL_CONDITION_DURATION) + GENERAL_CONDITION_DURATION) %
      GENERAL_CONDITION_DURATION;
    if (this.lastT < 0 || modT < this.lastT - 0.5) {
      this.fired.clear();
    }

    const now = ctx.currentTime;
    for (const cue of GC_CUES) {
      if (!this.fired.has(cue.id) && cue.time <= modT && cue.time >= modT - 0.12) {
        this.fired.add(cue.id);
        triggerGcCue(ctx, this.masterGain, cue, now);
      }
    }
    this.lastT = modT;
  }
}

export async function renderGeneralConditionOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = GENERAL_CONDITION_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.82;
  master.connect(offline.destination);

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const offset = loop * GENERAL_CONDITION_DURATION;
    for (const cue of GC_CUES) {
      triggerGcCue(offline, master, cue, offset + cue.time);
    }
  }

  return offline.startRendering();
}
