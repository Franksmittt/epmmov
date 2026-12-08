import { ATC_SIGNS_DURATION } from '../engine/atcSignsTimeline';

/**
 * Procedural 120 BPM Swiss editorial percussion & clean studio whip sound engine
 * tailored to Project 32 ("Alberton Tyre Clinic: 6 Signs You Need To Visit Us", 15.00s loop).
 */

interface ScheduledCue {
  id: string;
  time: number;
  kind: 'kick' | 'tick' | 'zoomIn' | 'zoomOut' | 'whip' | 'resolve';
}

function buildAtcCues(): ScheduledCue[] {
  const cues: ScheduledCue[] = [];

  // Crisp 120 BPM studio groove (every 0.50s = 30 beats across 15.00s)
  for (let i = 0; i < 30; i++) {
    const t = i * 0.5;
    cues.push({ id: `beat-${i}`, time: t, kind: i % 2 === 0 ? 'kick' : 'tick' });
  }

  // Hero choreography hits synced to 6-card converge, whip swaps & fan-out return
  cues.push({ id: 'zoom-in', time: 0.42, kind: 'zoomIn' });
  cues.push({ id: 'whip-1', time: 2.08, kind: 'whip' });
  cues.push({ id: 'whip-2', time: 3.7, kind: 'whip' });
  cues.push({ id: 'whip-3', time: 5.32, kind: 'whip' });
  cues.push({ id: 'whip-4', time: 6.94, kind: 'whip' });
  cues.push({ id: 'whip-5', time: 8.56, kind: 'whip' });
  cues.push({ id: 'whip-6', time: 10.18, kind: 'whip' });
  cues.push({ id: 'clinic-resolve', time: 11.8, kind: 'resolve' });
  cues.push({ id: 'zoom-out', time: 13.68, kind: 'zoomOut' });

  return cues;
}

const ATC_CUES = buildAtcCues();

function triggerAtcCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  kind: ScheduledCue['kind']
): void {
  if (kind === 'kick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, when);
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.085);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.18, when + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.14);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + 0.16);
    return;
  }

  if (kind === 'tick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1920, when);
    osc.frequency.exponentialRampToValueAtTime(640, when + 0.025);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.055, when + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.035);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + 0.045);
    return;
  }

  if (kind === 'whip' || kind === 'zoomIn' || kind === 'zoomOut') {
    const dur = kind === 'whip' ? 0.24 : 0.42;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.65;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(kind === 'whip' ? 2.4 : 1.7, when);
    if (kind === 'zoomIn' || kind === 'whip') {
      filter.frequency.setValueAtTime(340, when);
      filter.frequency.exponentialRampToValueAtTime(2400, when + dur * 0.72);
      filter.frequency.exponentialRampToValueAtTime(620, when + dur);
    } else {
      filter.frequency.setValueAtTime(2100, when);
      filter.frequency.exponentialRampToValueAtTime(360, when + dur);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(kind === 'whip' ? 0.14 : 0.12, when + dur * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    return;
  }

  if (kind === 'resolve') {
    const freqs = [220, 329.63, 440, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, when);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(0.045, when + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.95);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + 1.0);
    });
  }
}

export class AtcSignsSoundEngine {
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

    const t = ((timeSeconds % ATC_SIGNS_DURATION) + ATC_SIGNS_DURATION) % ATC_SIGNS_DURATION;
    if (this.lastT >= 0 && t < this.lastT - 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    for (const cue of ATC_CUES) {
      if (t >= cue.time && t - cue.time < 0.12 && !this.fired.has(cue.id)) {
        this.fired.add(cue.id);
        triggerAtcCue(ctx, this.masterGain, ctx.currentTime + 0.005, cue.kind);
      }
    }
  }
}

export async function renderAtcSignsOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDur = ATC_SIGNS_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.76;
  master.connect(offline.destination);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const base = loopIdx * ATC_SIGNS_DURATION;
    for (const cue of ATC_CUES) {
      triggerAtcCue(offline, master, base + cue.time, cue.kind);
    }
  }

  return offline.startRendering();
}
