import { WAGTAIL_DURATION } from '../engine/wagtailTimeline';

/**
 * Procedural Web Audio synthesizer for the 49.08s WAGTAIL Multiscreen Opener:
 * - 112 BPM future-bass / editorial chill-hop groove (warm lush synth chords,
 *   punchy kick, crisp rim/snare snap, silky 16th hats, deep sub bass)
 * - Frame-accurate SFX cues synced to every polarity wipe, concentric echo,
 *   3×2 & 3×3 grid pull-back, center-slit split, and final brand reveal.
 */

interface WagtailCue {
  time: number;
  kind: 'whoosh' | 'slam' | 'click' | 'slit' | 'chord' | 'whip';
  pitch?: number;
  gain?: number;
}

const WAGTAIL_SFX_CUES: WagtailCue[] = [
  { time: 0.05, kind: 'chord', pitch: 220, gain: 0.22 },
  { time: 0.66, kind: 'whoosh', pitch: 900, gain: 0.22 }, // White polarity wipe
  { time: 2.08, kind: 'slam', pitch: 120, gain: 0.28 }, // Cut to 2022 obsidian
  { time: 3.22, kind: 'whoosh', pitch: 1100, gain: 0.18 }, // AWESOME marquee entry
  { time: 5.22, kind: 'slam', pitch: 145, gain: 0.34 }, // MOOD. beat drop
  { time: 6.38, kind: 'click', pitch: 1400, gain: 0.14 }, // Tunnel step 1
  { time: 6.58, kind: 'click', pitch: 1650, gain: 0.14 }, // Tunnel step 2
  { time: 6.78, kind: 'click', pitch: 1900, gain: 0.14 }, // Tunnel step 3
  { time: 7.56, kind: 'whoosh', pitch: 820, gain: 0.22 }, // Bridge rise
  { time: 8.38, kind: 'whoosh', pitch: 640, gain: 0.24 }, // 3x2 grid pull-back
  { time: 9.82, kind: 'slam', pitch: 135, gain: 0.30 }, // Red MULTISCREEN band
  { time: 11.24, kind: 'whoosh', pitch: 1250, gain: 0.22 }, // White polarity drop
  { time: 12.34, kind: 'slam', pitch: 110, gain: 0.26 }, // #INSPIRATION split
  { time: 15.18, kind: 'slam', pitch: 128, gain: 0.30 }, // CREATE letterbox
  { time: 16.38, kind: 'slam', pitch: 155, gain: 0.34 }, // Black NEW box cut
  { time: 17.18, kind: 'slam', pitch: 172, gain: 0.38 }, // Colossal Red NEW smash
  { time: 17.80, kind: 'slit', pitch: 1450, gain: 0.28 }, // Center-slit TYPOGRAPHY
  { time: 19.65, kind: 'whoosh', pitch: 980, gain: 0.20 }, // 4-col gallery slide
  { time: 21.05, kind: 'whoosh', pitch: 760, gain: 0.22 }, // 3-col DYNA/MIC vertical
  { time: 22.58, kind: 'slam', pitch: 140, gain: 0.32 }, // Red DYNAMIC plaque
  { time: 24.18, kind: 'whoosh', pitch: 1050, gain: 0.22 }, // SHOWREEL sweep
  { time: 26.35, kind: 'whoosh', pitch: 860, gain: 0.20 }, // #HASHTAG filmstrip
  { time: 28.92, kind: 'whoosh', pitch: 720, gain: 0.24 }, // Skyscraper zoom
  { time: 30.42, kind: 'chord', pitch: 261.63, gain: 0.22 }, // MODERN knockout
  { time: 30.92, kind: 'slam', pitch: 148, gain: 0.32 }, // Cobalt fashion reveal
  { time: 32.35, kind: 'whoosh', pitch: 620, gain: 0.24 }, // 3x3 masonry zoom-out
  { time: 33.82, kind: 'whoosh', pitch: 1180, gain: 0.24 }, // Dive into balcony DESIGN
  { time: 35.58, kind: 'whoosh', pitch: 1320, gain: 0.22 }, // White PREMIUM stack
  { time: 38.18, kind: 'click', pitch: 1550, gain: 0.16 }, // BEST scroll lock
  { time: 39.38, kind: 'slam', pitch: 150, gain: 0.34 }, // Red MUSIC BY slam
  { time: 40.42, kind: 'whoosh', pitch: 1200, gain: 0.22 }, // MIKE | photo | GREEN
  { time: 41.78, kind: 'slam', pitch: 122, gain: 0.28 }, // Dark polarity drop
  { time: 42.88, kind: 'whip', pitch: 1400, gain: 0.24 }, // Waterfront whip
  { time: 43.42, kind: 'whip', pitch: 1620, gain: 0.24 }, // Canyon whip
  { time: 43.84, kind: 'whip', pitch: 1820, gain: 0.24 }, // Mountain road whip
  { time: 44.22, kind: 'slam', pitch: 142, gain: 0.30 }, // Red FOLLOW US bar
  { time: 45.12, kind: 'slit', pitch: 1100, gain: 0.30 }, // Center-slit outro reveal
  { time: 45.45, kind: 'chord', pitch: 196, gain: 0.26 }, // Final warm brand chord
];

const BPM = 112;
const BEAT = 60 / BPM; // ~0.5357s
const STEP16 = BEAT / 4;

// 4-bar chill future-bass progression (Am9 -> Fmaj7 -> Cmaj9 -> G6)
const PROG_ROOTS = [55.0, 43.65, 65.41, 49.0]; // A1, F1, C2, G1
const PROG_CHORDS: number[][] = [
  [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [196.0, 246.94, 293.66, 329.63], // G6
];

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 1.0): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 1337;
  for (let i = 0; i < len; i++) {
    seed = (seed * 16807) % 2147483647;
    data[i] = (seed / 1073741823.5) - 1;
  }
  return buf;
}

function scheduleKick(ctx: BaseAudioContext, dest: AudioNode, at: number, gainAmt: number) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(142, at);
  osc.frequency.exponentialRampToValueAtTime(42, at + 0.085);
  osc.frequency.exponentialRampToValueAtTime(30, at + 0.22);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainAmt, at + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.26);
  osc.connect(g).connect(dest);
  osc.start(at);
  osc.stop(at + 0.28);
}

function scheduleSnare(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  at: number,
  gainAmt: number
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2150, at);
  bp.Q.setValueAtTime(1.1, at);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainAmt, at + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
  src.connect(bp).connect(g).connect(dest);
  src.start(at);
  src.stop(at + 0.18);

  const body = ctx.createOscillator();
  const bg = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(210, at);
  body.frequency.exponentialRampToValueAtTime(115, at + 0.06);
  bg.gain.setValueAtTime(gainAmt * 0.45, at);
  bg.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);
  body.connect(bg).connect(dest);
  body.start(at);
  body.stop(at + 0.09);
}

function scheduleHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  at: number,
  gainAmt: number,
  open = false
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7600, at);
  const g = ctx.createGain();
  const dur = open ? 0.14 : 0.045;
  g.gain.setValueAtTime(gainAmt, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(hp).connect(g).connect(dest);
  src.start(at);
  src.stop(at + dur + 0.02);
}

function scheduleChordStab(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freqs: number[],
  at: number,
  dur: number,
  gainAmt: number
) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(420, at);
  lp.frequency.exponentialRampToValueAtTime(2400, at + 0.09);
  lp.frequency.exponentialRampToValueAtTime(780, at + dur);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainAmt / Math.sqrt(freqs.length), at + 0.035);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  lp.connect(g).connect(dest);

  for (const f of freqs) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, at);
    osc.connect(lp);
    osc.start(at);
    osc.stop(at + dur + 0.04);
  }
}

function scheduleSubBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  at: number,
  dur: number,
  gainAmt: number
) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainAmt, at + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(dest);
  osc.start(at);
  osc.stop(at + dur + 0.03);
}

function scheduleSfxCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  cue: WagtailCue,
  at: number
) {
  const gainAmt = cue.gain ?? 0.24;
  if (cue.kind === 'whoosh' || cue.kind === 'whip' || cue.kind === 'slit') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(cue.kind === 'slit' ? 2.4 : 1.3, at);
    const startF = cue.kind === 'whip' ? 2600 : 320;
    const endF = cue.kind === 'whip' ? 540 : (cue.pitch ?? 1200);
    const dur = cue.kind === 'whip' ? 0.16 : cue.kind === 'slit' ? 0.36 : 0.28;
    bp.frequency.setValueAtTime(startF, at);
    bp.frequency.exponentialRampToValueAtTime(endF, at + dur * 0.7);
    bp.frequency.exponentialRampToValueAtTime(240, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gainAmt, at + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(bp).connect(g).connect(dest);
    src.start(at);
    src.stop(at + dur + 0.03);
  } else if (cue.kind === 'slam') {
    scheduleKick(ctx, dest, at, gainAmt);
    const click = ctx.createOscillator();
    const cg = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime((cue.pitch ?? 140) * 6, at);
    click.frequency.exponentialRampToValueAtTime(90, at + 0.07);
    cg.gain.setValueAtTime(gainAmt * 0.35, at);
    cg.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);
    click.connect(cg).connect(dest);
    click.start(at);
    click.stop(at + 0.09);
  } else if (cue.kind === 'click') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(cue.pitch ?? 1500, at);
    osc.frequency.exponentialRampToValueAtTime(420, at + 0.032);
    g.gain.setValueAtTime(gainAmt, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.038);
    osc.connect(g).connect(dest);
    osc.start(at);
    osc.stop(at + 0.045);
  } else if (cue.kind === 'chord') {
    const base = cue.pitch ?? 220;
    scheduleChordStab(
      ctx,
      dest,
      [base, base * 1.25, base * 1.5, base * 1.875],
      at,
      1.35,
      gainAmt
    );
  }
}

export class WagtailSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastTime = -1;
  private lastStep = -1;
  private firedCues = new Set<number>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 1.2);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.ensureContext();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.025);
    }
  }

  public reset(time = 0) {
    this.lastTime = time;
    this.lastStep = Math.floor(time / STEP16);
    this.firedCues.clear();
  }

  public resetEvents() {
    this.reset(0);
  }

  public update(time: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) {
      this.lastTime = time;
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuf) return;

    if (time < this.lastTime - 0.25 || Math.abs(time - this.lastTime) > 0.6) {
      this.reset(time);
      return;
    }

    const now = ctx.currentTime + 0.008;

    // 1. Trigger precision SFX cues
    for (let i = 0; i < WAGTAIL_SFX_CUES.length; i++) {
      const cue = WAGTAIL_SFX_CUES[i];
      if (!this.firedCues.has(i) && cue.time >= this.lastTime && cue.time <= time + 0.03) {
        this.firedCues.add(i);
        scheduleSfxCue(ctx, this.masterGain, this.noiseBuf, cue, now);
      }
    }

    // 2. Trigger 112 BPM future-bass groove between 2.12s and 45.60s
    const curStep = Math.floor(time / STEP16);
    if (curStep > this.lastStep) {
      for (let step = this.lastStep + 1; step <= curStep; step++) {
        const stTime = step * STEP16;
        if (stTime < 2.12 || stTime > 45.6) continue;
        const bar = Math.floor(step / 16) % 4;
        const pos = step % 16;
        const fullEnergy = stTime >= 5.2;

        // Kick pattern (syncopated future-bass)
        if (pos === 0 || (fullEnergy && (pos === 6 || pos === 10))) {
          scheduleKick(ctx, this.masterGain, now, fullEnergy ? 0.32 : 0.18);
        }
        // Snare / rim on beat 2 & 4
        if (fullEnergy && (pos === 4 || pos === 12)) {
          scheduleSnare(ctx, this.masterGain, this.noiseBuf, now, 0.20);
        }
        // Silky hi-hats
        if (fullEnergy && pos % 2 === 0) {
          scheduleHat(ctx, this.masterGain, this.noiseBuf, now, pos === 14 ? 0.09 : 0.055, pos === 14);
        }
        // Lush chord swells & sub bass on bar downbeat and syncopated 7th step
        if (pos === 0 || (fullEnergy && pos === 6)) {
          const dur = pos === 0 ? BEAT * 1.45 : BEAT * 0.9;
          scheduleChordStab(
            ctx,
            this.masterGain,
            PROG_CHORDS[bar],
            now,
            dur,
            fullEnergy ? 0.16 : 0.10
          );
          if (pos === 0) {
            scheduleSubBass(ctx, this.masterGain, PROG_ROOTS[bar], now, BEAT * 2.2, fullEnergy ? 0.24 : 0.14);
          }
        }
      }
      this.lastStep = curStep;
    }

    this.lastTime = time;
  }
}

export async function renderWagtailOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const totalDur = WAGTAIL_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.74;
  master.connect(offline.destination);
  const noiseBuf = createNoiseBuffer(offline, 1.2);

  for (let l = 0; l < loops; l++) {
    const offset = l * WAGTAIL_DURATION;

    for (const cue of WAGTAIL_SFX_CUES) {
      if (cue.time < WAGTAIL_DURATION - 0.05) {
        scheduleSfxCue(offline, master, noiseBuf, cue, offset + cue.time);
      }
    }

    const totalSteps = Math.floor(WAGTAIL_DURATION / STEP16);
    for (let step = 0; step < totalSteps; step++) {
      const stTime = step * STEP16;
      if (stTime < 2.12 || stTime > 45.6) continue;
      const at = offset + stTime;
      const bar = Math.floor(step / 16) % 4;
      const pos = step % 16;
      const fullEnergy = stTime >= 5.2;

      if (pos === 0 || (fullEnergy && (pos === 6 || pos === 10))) {
        scheduleKick(offline, master, at, fullEnergy ? 0.32 : 0.18);
      }
      if (fullEnergy && (pos === 4 || pos === 12)) {
        scheduleSnare(offline, master, noiseBuf, at, 0.20);
      }
      if (fullEnergy && pos % 2 === 0) {
        scheduleHat(offline, master, noiseBuf, at, pos === 14 ? 0.09 : 0.055, pos === 14);
      }
      if (pos === 0 || (fullEnergy && pos === 6)) {
        const dur = pos === 0 ? BEAT * 1.45 : BEAT * 0.9;
        scheduleChordStab(offline, master, PROG_CHORDS[bar], at, dur, fullEnergy ? 0.16 : 0.10);
        if (pos === 0) {
          scheduleSubBass(offline, master, PROG_ROOTS[bar], at, BEAT * 2.2, fullEnergy ? 0.24 : 0.14);
        }
      }
    }
  }

  return offline.startRendering();
}
