import { AOR_LOGO_DURATION } from '../engine/aorLogoTimeline';

/**
 * Procedural minimalist modern synth logo sting synced to
 * Project 34 ("Absolute Offroad (AOR): Kinetic Monogram Reveal", 5.067s loop).
 * Note: Users can also toggle "Original Audio" to hear the exact reference track synced 1:1.
 */

interface ScheduledCue {
  id: string;
  time: number;
  kind: 'tick' | 'swish' | 'bloom' | 'collapse';
}

const AOR_CUES: ScheduledCue[] = [
  { id: 'stroke-in', time: 0.06, kind: 'tick' },
  { id: 'chevron-snap', time: 0.36, kind: 'tick' },
  { id: 'slash-shear', time: 0.54, kind: 'swish' },
  { id: 'seed-lock', time: 0.94, kind: 'tick' },
  { id: 'unfold-bloom', time: 1.08, kind: 'bloom' },
  { id: 'collapse-pull', time: 4.22, kind: 'collapse' },
  { id: 'trim-out', time: 4.68, kind: 'tick' },
];

function triggerAorCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  kind: ScheduledCue['kind']
): void {
  if (kind === 'tick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1680, when);
    osc.frequency.exponentialRampToValueAtTime(520, when + 0.032);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.075, when + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.048);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + 0.06);
    return;
  }

  if (kind === 'swish' || kind === 'collapse') {
    const dur = kind === 'collapse' ? 0.44 : 0.28;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(2.6, when);
    if (kind === 'swish') {
      bp.frequency.setValueAtTime(420, when);
      bp.frequency.exponentialRampToValueAtTime(2200, when + dur);
    } else {
      bp.frequency.setValueAtTime(1950, when);
      bp.frequency.exponentialRampToValueAtTime(340, when + dur);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.1, when + dur * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    return;
  }

  if (kind === 'bloom') {
    // Crisp modern architectural major-9 chord bloom (D3, A3, E4, F#4, C#5)
    const freqs = [146.83, 220.0, 329.63, 369.99, 554.37];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, when);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(600, when);
      lp.frequency.exponentialRampToValueAtTime(2800, when + 0.45);
      lp.frequency.exponentialRampToValueAtTime(750, when + 2.8);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.048, when + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 2.95);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + 3.05);
    });
  }
}

export class AorLogoSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted = true;
  private lastT = -1;
  private fired = new Set<string>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.isMuted) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!muted) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.72, ctx.currentTime, 0.02);
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    }
  }

  resetEvents(): void {
    this.fired.clear();
    this.lastT = -1;
  }

  update(timeSeconds: number, playing: boolean): void {
    if (!playing || this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ((timeSeconds % AOR_LOGO_DURATION) + AOR_LOGO_DURATION) % AOR_LOGO_DURATION;
    if (this.lastT >= 0 && t < this.lastT - 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    for (const cue of AOR_CUES) {
      if (t >= cue.time && t - cue.time < 0.1 && !this.fired.has(cue.id)) {
        this.fired.add(cue.id);
        triggerAorCue(ctx, this.masterGain, ctx.currentTime + 0.004, cue.kind);
      }
    }
  }
}

export async function renderAorLogoOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDur = AOR_LOGO_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.76;
  master.connect(offline.destination);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const base = loopIdx * AOR_LOGO_DURATION;
    for (const cue of AOR_CUES) {
      triggerAorCue(offline, master, base + cue.time, cue.kind);
    }
  }

  return offline.startRendering();
}
