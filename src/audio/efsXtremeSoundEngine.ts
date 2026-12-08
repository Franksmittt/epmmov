import { EFS_XTREME_DURATION } from '../engine/efsXtremeTimeline';

/**
 * Procedural gritty blues-rock stomp & dark-studio metallic whoosh engine
 * synced to Project 33 ("EFS X-Treme: Obsidian Studio Shock Reveal", 11.233s).
 * Note: Users can also select "Original Track" to play the synced audio from the reference video.
 */

interface ScheduledCue {
  id: string;
  time: number;
  kind: 'stomp' | 'snare' | 'riffLow' | 'riffMid' | 'riffHigh' | 'whoosh' | 'cutHit' | 'outroChord';
}

function buildEfsCues(): ScheduledCue[] {
  const cues: ScheduledCue[] = [];

  // Heavy blues-rock stomp groove (~106 BPM = 0.566s per beat across 11.233s)
  const beatStep = 0.566;
  const riffPattern: ScheduledCue['kind'][] = ['riffLow', 'riffLow', 'riffMid', 'riffHigh'];
  for (let i = 0; i < 16; i++) {
    const t = 0.15 + i * beatStep;
    if (t > 9.1) break;
    cues.push({ id: `stomp-${i}`, time: t, kind: i % 2 === 0 ? 'stomp' : 'snare' });
    cues.push({ id: `riff-${i}`, time: t, kind: riffPattern[i % riffPattern.length] });
  }

  // Exact choreography hits synced to cuts & transitions
  cues.push({ id: 'flyin-whoosh', time: 2.04, kind: 'whoosh' });
  cues.push({ id: 'cut-act3', time: 4.633, kind: 'cutHit' });
  cues.push({ id: 'cut-act4', time: 6.3, kind: 'cutHit' });
  cues.push({ id: 'outro-resolve', time: 8.533, kind: 'outroChord' });

  return cues;
}

const EFS_CUES = buildEfsCues();

function triggerEfsCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  kind: ScheduledCue['kind']
): void {
  if (kind === 'stomp' || kind === 'cutHit') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const peak = kind === 'cutHit' ? 0.28 : 0.2;
    osc.frequency.setValueAtTime(kind === 'cutHit' ? 130 : 108, when);
    osc.frequency.exponentialRampToValueAtTime(36, when + 0.14);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + 0.24);
    return;
  }

  if (kind === 'snare') {
    const dur = 0.14;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, when);
    bp.Q.setValueAtTime(1.1, when);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.11, when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    return;
  }

  if (kind === 'riffLow' || kind === 'riffMid' || kind === 'riffHigh') {
    const baseFreq = kind === 'riffLow' ? 82.41 : kind === 'riffMid' ? 98.0 : 110.0; // E2, G2, A2
    const osc = ctx.createOscillator();
    const osc5 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc5.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, when);
    osc5.frequency.setValueAtTime(baseFreq * 1.498, when); // power chord fifth

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, when);
    lp.frequency.exponentialRampToValueAtTime(380, when + 0.36);

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.065, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.38);

    osc.connect(lp);
    osc5.connect(lp);
    lp.connect(gain);
    gain.connect(dest);

    osc.start(when);
    osc5.start(when);
    osc.stop(when + 0.42);
    osc5.stop(when + 0.42);
    return;
  }

  if (kind === 'whoosh') {
    const dur = 0.78;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.7;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(2.2, when);
    bp.frequency.setValueAtTime(220, when);
    bp.frequency.exponentialRampToValueAtTime(1900, when + dur * 0.58);
    bp.frequency.exponentialRampToValueAtTime(280, when + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.16, when + dur * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    return;
  }

  if (kind === 'outroChord') {
    const freqs = [82.41, 123.47, 164.81, 246.94]; // E power chord sustain
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, when);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(980, when);
      lp.frequency.exponentialRampToValueAtTime(180, when + 2.1);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.09 : 0.045, when + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 2.3);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + 2.4);
    });
  }
}

export class EfsXtremeSoundEngine {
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
      this.masterGain.gain.value = this.isMuted ? 0 : 0.74;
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
        this.masterGain.gain.setTargetAtTime(0.74, ctx.currentTime, 0.02);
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

    const t = ((timeSeconds % EFS_XTREME_DURATION) + EFS_XTREME_DURATION) % EFS_XTREME_DURATION;
    if (this.lastT >= 0 && t < this.lastT - 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    for (const cue of EFS_CUES) {
      if (t >= cue.time && t - cue.time < 0.12 && !this.fired.has(cue.id)) {
        this.fired.add(cue.id);
        triggerEfsCue(ctx, this.masterGain, ctx.currentTime + 0.005, cue.kind);
      }
    }
  }
}

export async function renderEfsXtremeOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDur = EFS_XTREME_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.76;
  master.connect(offline.destination);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const base = loopIdx * EFS_XTREME_DURATION;
    for (const cue of EFS_CUES) {
      triggerEfsCue(offline, master, base + cue.time, cue.kind);
    }
  }

  return offline.startRendering();
}
