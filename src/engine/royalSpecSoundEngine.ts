import { ROYAL_SPEC_DURATION } from './royalSpecTimeline';

// ============================================================================
// STUDY 48: ROYAL BLACK ROYAL MILE — 10s AUTOMOTIVE ENGINEERING AUDIO ENGINE
// Deep studio bass pulse, slick camera pan swooshes, hydraulic 4-groove aqua
// sweeps, 5-frequency acoustic damping chime, HUD reticle ticks & outro boom.
// ============================================================================

interface CueEvent {
  id: string;
  time: number;
  kind: 'boom' | 'whoosh' | 'aqua' | 'tick' | 'pitch' | 'lockup';
  pitch?: number;
}

const ROYAL_SPEC_CUES: CueEvent[] = [
  { id: 'c-open', time: 0.04, kind: 'boom', pitch: 58 },
  { id: 'c-slide1', time: 0.94, kind: 'whoosh', pitch: 420 },
  { id: 'c-hud1', time: 1.16, kind: 'tick', pitch: 1320 },
  { id: 'c-cut2', time: 2.00, kind: 'whoosh', pitch: 640 },
  { id: 'c-hud2', time: 2.22, kind: 'tick', pitch: 1480 },
  { id: 'c-aqua1', time: 2.42, kind: 'aqua', pitch: 520 },
  { id: 'c-aqua2', time: 2.58, kind: 'aqua', pitch: 610 },
  { id: 'c-aqua3', time: 2.72, kind: 'aqua', pitch: 720 },
  { id: 'c-pan3', time: 3.96, kind: 'whoosh', pitch: 380 },
  { id: 'c-pitch', time: 4.35, kind: 'pitch', pitch: 320 },
  { id: 'c-pull4', time: 5.76, kind: 'whoosh', pitch: 460 },
  { id: 'c-tick1', time: 6.04, kind: 'tick', pitch: 1200 },
  { id: 'c-tick2', time: 6.18, kind: 'tick', pitch: 1340 },
  { id: 'c-tick3', time: 6.32, kind: 'tick', pitch: 1480 },
  { id: 'c-tick4', time: 6.46, kind: 'tick', pitch: 1620 },
  { id: 'c-tick5', time: 6.60, kind: 'tick', pitch: 1760 },
  { id: 'c-outro', time: 7.98, kind: 'lockup', pitch: 52 },
];

function createNoiseBuf(ctx: BaseAudioContext, dur = 0.6): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function triggerCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: CueEvent,
  when: number,
  noiseBuf: AudioBuffer
) {
  if (cue.kind === 'boom' || cue.kind === 'lockup') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = cue.pitch ?? 55;
    osc.frequency.setValueAtTime(base * 2.2, when);
    osc.frequency.exponentialRampToValueAtTime(base, when + 0.14);
    osc.frequency.exponentialRampToValueAtTime(base * 0.65, when + 0.85);
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(cue.kind === 'lockup' ? 0.34 : 0.24, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.95);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 1.0);

    if (cue.kind === 'lockup') {
      // Crisp industrial metallic harmonic sheen on brand lockup
      const hi = ctx.createOscillator();
      const hg = ctx.createGain();
      hi.type = 'triangle';
      hi.frequency.setValueAtTime(440, when + 0.18);
      hi.frequency.exponentialRampToValueAtTime(442, when + 1.2);
      hg.gain.setValueAtTime(0.0001, when + 0.18);
      hg.gain.linearRampToValueAtTime(0.06, when + 0.24);
      hg.gain.exponentialRampToValueAtTime(0.0005, when + 1.35);
      hi.connect(hg).connect(dest);
      hi.start(when + 0.18);
      hi.stop(when + 1.4);
    }
    return;
  }

  if (cue.kind === 'whoosh') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    const f = cue.pitch ?? 440;
    flt.Q.value = 2.4;
    flt.frequency.setValueAtTime(f * 0.45, when);
    flt.frequency.exponentialRampToValueAtTime(f * 2.2, when + 0.14);
    flt.frequency.exponentialRampToValueAtTime(f * 0.6, when + 0.34);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(0.14, when + 0.11);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.36);
    src.connect(flt).connect(g).connect(dest);
    src.start(when);
    src.stop(when + 0.38);
    return;
  }

  if (cue.kind === 'aqua') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.value = 5.5;
    const f = cue.pitch ?? 600;
    flt.frequency.setValueAtTime(f * 2.1, when);
    flt.frequency.exponentialRampToValueAtTime(f * 0.65, when + 0.42);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(0.09, when + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0006, when + 0.46);
    src.connect(flt).connect(g).connect(dest);
    src.start(when);
    src.stop(when + 0.48);
    return;
  }

  if (cue.kind === 'pitch') {
    // 5-frequency damped sine sweep symbolizing road noise cancellation
    [220, 330, 440, 587, 660].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when + idx * 0.04);
      g.gain.setValueAtTime(0.0001, when + idx * 0.04);
      g.gain.linearRampToValueAtTime(0.032, when + idx * 0.04 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0004, when + 0.85);
      osc.connect(g).connect(dest);
      osc.start(when + idx * 0.04);
      osc.stop(when + 0.9);
    });
    return;
  }

  // Crisp precision HUD reticle tick
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  const f = cue.pitch ?? 1400;
  osc.frequency.setValueAtTime(f, when);
  osc.frequency.exponentialRampToValueAtTime(f * 1.35, when + 0.025);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(0.07, when + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0004, when + 0.055);
  osc.connect(g).connect(dest);
  osc.start(when);
  osc.stop(when + 0.06);
}

function scheduleBedPulse(ctx: BaseAudioContext, dest: AudioNode, duration: number, startOffset = 0) {
  // Subtle modern dark automotive bass pulse (120 BPM = 0.50s quarter notes)
  const step = 0.5;
  for (let t = 0; t < duration - 0.1; t += step) {
    const when = startOffset + t;
    const isDown = Math.round(t / step) % 4 === 0;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDown ? 62 : 55, when);
    osc.frequency.exponentialRampToValueAtTime(38, when + 0.16);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(isDown ? 0.12 : 0.055, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0005, when + 0.24);
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 0.26);
  }
}

export class RoyalSpecSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = -1;

  private ensureCtx() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuf(this.ctx, 0.7);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  resetEvents() {
    this.fired.clear();
    this.lastT = -1;
  }

  tick(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.masterGain || !this.noiseBuf) return;

    const t = ((timeSec % ROYAL_SPEC_DURATION) + ROYAL_SPEC_DURATION) % ROYAL_SPEC_DURATION;
    if (this.lastT > t + 0.25) {
      this.fired.clear();
    }

    const now = ctx.currentTime;
    for (const cue of ROYAL_SPEC_CUES) {
      if (!this.fired.has(cue.id) && t >= cue.time && t - cue.time < 0.16) {
        this.fired.add(cue.id);
        triggerCue(ctx, this.masterGain, cue, now + 0.005, this.noiseBuf);
      }
    }

    // Rhythmic 120 BPM dark pulse beat
    const beatIdx = Math.floor(t / 0.5);
    const beatKey = `beat-${beatIdx}`;
    if (!this.fired.has(beatKey) && t - beatIdx * 0.5 < 0.09) {
      this.fired.add(beatKey);
      const isDown = beatIdx % 4 === 0;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isDown ? 62 : 55, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(isDown ? 0.12 : 0.055, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.24);
      osc.connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    this.lastT = t;
  }
}

export async function renderRoyalSpecOfflineAudioBuffer(
  sampleRate = 48000
): Promise<AudioBuffer> {
  const offline = new OfflineAudioContext(
    2,
    Math.ceil(ROYAL_SPEC_DURATION * sampleRate),
    sampleRate
  );
  const master = offline.createGain();
  master.gain.value = 0.85;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuf(offline, 0.7);
  scheduleBedPulse(offline, master, ROYAL_SPEC_DURATION, 0);
  for (const cue of ROYAL_SPEC_CUES) {
    triggerCue(offline, master, cue, cue.time, noiseBuf);
  }
  return offline.startRendering();
}
