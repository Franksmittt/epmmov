import { DODGE_DURATION } from '../engine/dodgeTimeline';

/**
 * Optional minimalist archival sound design for Project 09 ("1968 Dodge Charger Poster").
 * Pass 3 audio analysis confirmed the source Pinterest loop has a silent AAC track (-120 dB),
 * so this optional synth layer provides a tasteful, understated vintage 16mm projector bed,
 * warm analog muscle-car sub-swell on the 0.96s / 4.46s whip transitions, and soft mechanical
 * letterpress clicks on the spec reveal—strictly muted by default until the user toggles Sound On.
 */
interface TimedEvent {
  id: string;
  time: number;
  kind: 'whipUp' | 'whipDown' | 'miniPop' | 'specTick' | 'miniExit';
}

const DODGE_SOUND_EVENTS: TimedEvent[] = [
  { id: 'whip-up', time: 0.92, kind: 'whipUp' },
  { id: 'mini-pop', time: 2.26, kind: 'miniPop' },
  { id: 'spec-1', time: 2.38, kind: 'specTick' },
  { id: 'spec-2', time: 2.54, kind: 'specTick' },
  { id: 'spec-3', time: 2.64, kind: 'specTick' },
  { id: 'spec-4', time: 2.78, kind: 'specTick' },
  { id: 'whip-down', time: 4.42, kind: 'whipDown' },
  { id: 'mini-exit', time: 5.42, kind: 'miniExit' },
];

function scheduleDodgeEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  kind: TimedEvent['kind'],
  at: number
): void {
  if (kind === 'whipUp' || kind === 'whipDown') {
    // Warm analog low-pass sub-swell + soft linen paper whoosh
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = kind === 'whipUp' ? 48 : 84;
    const endFreq = kind === 'whipUp' ? 86 : 46;
    osc.frequency.setValueAtTime(startFreq, at);
    osc.frequency.exponentialRampToValueAtTime(endFreq, at + 0.24);

    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.14, at + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.34);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(at);
    osc.stop(at + 0.36);

    // Filtered noise breath
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(kind === 'whipUp' ? 420 : 680, at);
    filter.frequency.exponentialRampToValueAtTime(kind === 'whipUp' ? 980 : 320, at + 0.26);
    filter.Q.value = 1.4;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, at);
    nGain.gain.linearRampToValueAtTime(0.055, at + 0.07);
    nGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(dest);
    noise.start(at);
    noise.stop(at + 0.29);
  } else if (kind === 'miniPop' || kind === 'miniExit') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(kind === 'miniPop' ? 140 : 280, at);
    osc.frequency.exponentialRampToValueAtTime(kind === 'miniPop' ? 310 : 120, at + 0.14);

    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(0.075, at + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(at);
    osc.stop(at + 0.18);
  } else if (kind === 'specTick') {
    // Crisp mechanical shutter / letterpress micro-click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, at);
    osc.frequency.exponentialRampToValueAtTime(360, at + 0.028);

    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(0.045, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.035);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(at);
    osc.stop(at + 0.04);
  }
}

export class DodgeSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private firedIds = new Set<string>();
  private lastTime = 0;

  private ensureContext(): void {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.85;
    this.masterGain.connect(this.ctx.destination);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents(): void {
    this.firedIds.clear();
    this.lastTime = 0;
  }

  public update(timeSec: number, playing: boolean): void {
    if (!playing || this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const t = ((timeSec % DODGE_DURATION) + DODGE_DURATION) % DODGE_DURATION;
    if (t < this.lastTime - 0.5) {
      this.firedIds.clear();
    }
    this.lastTime = t;

    const now = this.ctx.currentTime;
    for (const ev of DODGE_SOUND_EVENTS) {
      if (!this.firedIds.has(ev.id) && t >= ev.time && t - ev.time < 0.12) {
        this.firedIds.add(ev.id);
        scheduleDodgeEvent(this.ctx, this.masterGain, ev.kind, now);
      }
    }
  }
}

/** Offline AudioBuffer renderer for WebCodecs MP4/WebM export */
export async function renderDodgeOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDur = Math.max(1, loops) * DODGE_DURATION;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.82;
  master.connect(offline.destination);

  for (let lp = 0; lp < loops; lp++) {
    const base = lp * DODGE_DURATION;
    for (const ev of DODGE_SOUND_EVENTS) {
      scheduleDodgeEvent(offline, master, ev.kind, base + ev.time);
    }
  }

  return offline.startRendering();
}
