import { POWER_OF_LIGHT_DURATION } from '../engine/powerOfLightTimeline';

interface LightCue {
  id: string;
  time: number;
  kind: 'pad' | 'kick' | 'clap' | 'hat' | 'pluck' | 'whoosh' | 'shimmer';
  notes?: number[];
  freq?: number;
  dur?: number;
  gain?: number;
}

function buildPowerOfLightCues(): LightCue[] {
  const cues: LightCue[] = [];
  const beat = 60 / 156; // ~0.3846s exact measured transient grid (156 BPM / 78 BPM half-time)

  // Atmospheric dark cinematic synth chords spanning the 20.00s piece (D minor / F major / Bb / C)
  const pads: Array<{ t: number; notes: number[]; dur: number; gain: number }> = [
    { t: 0.05, notes: [146.83, 220.0, 261.63, 329.63], dur: 4.8, gain: 0.055 }, // Dm9 intro
    { t: 4.9, notes: [116.54, 174.61, 220.0, 261.63, 349.23], dur: 2.0, gain: 0.08 }, // Bbmaj9
    { t: 6.9, notes: [130.81, 196.0, 246.94, 293.66, 392.0], dur: 2.6, gain: 0.08 }, // Cmaj9
    { t: 9.8, notes: [146.83, 220.0, 261.63, 329.63, 440.0], dur: 2.25, gain: 0.085 }, // Dm9
    { t: 12.15, notes: [174.61, 220.0, 261.63, 329.63, 523.25], dur: 2.2, gain: 0.075 }, // Fmaj7 orb
    { t: 14.33, notes: [116.54, 174.61, 261.63, 349.23, 440.0], dur: 3.15, gain: 0.095 }, // Horizon bloom
    { t: 17.55, notes: [146.83, 220.0, 293.66, 329.63], dur: 2.35, gain: 0.065 }, // Finale resolve
  ];
  pads.forEach((p, idx) => {
    cues.push({
      id: `pol-pad-${idx}`,
      time: p.t,
      kind: 'pad',
      notes: p.notes,
      dur: p.dur,
      gain: p.gain,
    });
  });

  // Rhythmic electronic pulse starting gently in Act 1 and hitting full drive in Acts 2–6
  const totalBeats = Math.floor(POWER_OF_LIGHT_DURATION / beat);
  for (let i = 0; i < totalBeats; i++) {
    const t = 0.56 + i * beat;
    if (t >= 19.6) break;

    const barStep = i % 4;
    if (t < 4.85) {
      // Delicate intro staccato synth arpeggio plucks
      const introNotes = [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 293.66];
      cues.push({
        id: `pol-plk-${i}`,
        time: t,
        kind: 'pluck',
        freq: introNotes[i % introNotes.length],
        dur: 0.22,
        gain: t > 1.8 ? 0.055 : 0.032,
      });
      if (t >= 1.3 && barStep === 0) {
        cues.push({ id: `pol-ik-${i}`, time: t, kind: 'kick', freq: 56, gain: 0.12 });
      }
    } else if (t < 19.3) {
      // Driving 156 BPM electronic beat (kick on 0, clap on 2, crisp hats)
      if (barStep === 0 || (barStep === 3 && i % 8 === 7)) {
        cues.push({
          id: `pol-k-${i}`,
          time: t,
          kind: 'kick',
          freq: 52,
          gain: t >= 15.8 && t <= 17.4 ? 0.26 : 0.21,
        });
      }
      if (barStep === 2) {
        cues.push({ id: `pol-cl-${i}`, time: t, kind: 'clap', gain: 0.14 });
      }
      cues.push({
        id: `pol-h-${i}`,
        time: t,
        kind: 'hat',
        gain: barStep % 2 === 0 ? 0.045 : 0.028,
      });
      if (barStep === 0 || barStep === 2) {
        const bassScale = [146.83, 174.61, 130.81, 116.54];
        cues.push({
          id: `pol-bp-${i}`,
          time: t,
          kind: 'pluck',
          freq: bassScale[Math.floor(i / 8) % bassScale.length] * 2,
          dur: 0.24,
          gain: 0.055,
        });
      }
    }
  }

  // Light-eruption whooshes & crystalline shimmer accents locked to exact scene transitions
  const whooshes: Array<{ t: number; f: number; dur: number; gain: number }> = [
    { t: 4.88, f: 520, dur: 0.42, gain: 0.11 }, // Slit whip across
    { t: 6.86, f: 420, dur: 0.38, gain: 0.095 }, // Flip to "of light"
    { t: 9.56, f: 560, dur: 0.36, gain: 0.1 }, // Spin to "revealing details"
    { t: 12.1, f: 680, dur: 0.55, gain: 0.085 }, // Orb bloom
    { t: 14.18, f: 780, dur: 0.48, gain: 0.11 }, // Portal scale-through
    { t: 15.75, f: 640, dur: 0.52, gain: 0.12 }, // Horizon bloom burst
    { t: 17.45, f: 480, dur: 0.4, gain: 0.095 }, // Laser collapse
    { t: 18.08, f: 540, dur: 0.38, gain: 0.085 }, // Finale open
  ];
  whooshes.forEach((w, idx) => {
    cues.push({
      id: `pol-w-${idx}`,
      time: w.t,
      kind: 'whoosh',
      freq: w.f,
      dur: w.dur,
      gain: w.gain,
    });
  });

  const shimmers = [2.07, 4.92, 12.35, 15.85, 18.12];
  shimmers.forEach((st, idx) => {
    cues.push({
      id: `pol-sh-${idx}`,
      time: st,
      kind: 'shimmer',
      freq: 1174.66 + idx * 140,
      dur: 0.65,
      gain: 0.04,
    });
  });

  return cues.sort((a, b) => a.time - b.time);
}

const POL_CUES = buildPowerOfLightCues();

function triggerLightCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: LightCue,
  when: number
): void {
  if (cue.kind === 'pad' && cue.notes) {
    const dur = cue.dur ?? 2.2;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, when);
    lp.frequency.exponentialRampToValueAtTime(1950, when + dur * 0.35);
    lp.frequency.exponentialRampToValueAtTime(520, when + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, when);
    g.gain.linearRampToValueAtTime(cue.gain ?? 0.075, when + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    lp.connect(g).connect(dest);

    for (const f of cue.notes) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, when);
      osc.connect(lp);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }
  } else if (cue.kind === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, when);
    osc.frequency.exponentialRampToValueAtTime(38, when + 0.13);
    g.gain.setValueAtTime(cue.gain ?? 0.21, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.23);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 0.25);
  } else if (cue.kind === 'clap') {
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1850, when);
    bp.Q.value = 1.1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(cue.gain ?? 0.14, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.14);
    src.connect(bp).connect(g).connect(dest);
    src.start(when);
  } else if (cue.kind === 'hat') {
    const len = Math.floor(ctx.sampleRate * 0.038);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(8400, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(cue.gain ?? 0.04, when);
    g.gain.exponentialRampToValueAtTime(0.0006, when + 0.038);
    src.connect(hp).connect(g).connect(dest);
    src.start(when);
  } else if (cue.kind === 'pluck') {
    const dur = cue.dur ?? 0.22;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(cue.freq ?? 330, when);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, when);
    lp.frequency.exponentialRampToValueAtTime(420, when + dur);
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(cue.gain ?? 0.055, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    osc.connect(lp).connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.03);
  } else if (cue.kind === 'whoosh') {
    const dur = cue.dur ?? 0.38;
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
    const baseF = cue.freq ?? 520;
    bp.frequency.setValueAtTime(baseF * 0.55, when);
    bp.frequency.exponentialRampToValueAtTime(baseF * 2.4, when + dur * 0.55);
    bp.frequency.exponentialRampToValueAtTime(baseF * 0.85, when + dur);
    bp.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(cue.gain ?? 0.1, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    src.connect(bp).connect(g).connect(dest);
    src.start(when);
  } else if (cue.kind === 'shimmer') {
    const dur = cue.dur ?? 0.6;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(cue.freq ?? 1174.66, when);
    osc.frequency.exponentialRampToValueAtTime((cue.freq ?? 1174.66) * 1.008, when + dur);
    g.gain.setValueAtTime(0.0008, when);
    g.gain.linearRampToValueAtTime(cue.gain ?? 0.04, when + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0006, when + dur);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.04);
  }
}

export class PowerOfLightSoundEngine {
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
      ((t % POWER_OF_LIGHT_DURATION) + POWER_OF_LIGHT_DURATION) % POWER_OF_LIGHT_DURATION;
    if (this.lastT < 0 || modT < this.lastT - 0.5) {
      this.fired.clear();
    }

    const now = ctx.currentTime;
    for (const cue of POL_CUES) {
      if (!this.fired.has(cue.id) && cue.time <= modT && cue.time >= modT - 0.12) {
        this.fired.add(cue.id);
        triggerLightCue(ctx, this.masterGain, cue, now);
      }
    }
    this.lastT = modT;
  }
}

export async function renderPowerOfLightOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = POWER_OF_LIGHT_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.82;
  master.connect(offline.destination);

  for (let loop = 0; loop < Math.max(1, loops); loop++) {
    const offset = loop * POWER_OF_LIGHT_DURATION;
    for (const cue of POL_CUES) {
      triggerLightCue(offline, master, cue, offset + cue.time);
    }
  }

  return offline.startRendering();
}
