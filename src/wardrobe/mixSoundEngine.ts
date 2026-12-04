import { MixSceneInstance, TransitionId } from './wardrobeRegistry';

export type MixAudioEnergy = 'architectural' | 'sub-bass' | 'kinetic-shutter' | 'stomp-hype';

interface SceneAudioCue {
  id: string;
  time: number;
  kind: 'opener' | 'transition' | 'beat' | 'outro';
  transition?: TransitionId;
  accent?: boolean;
}

function buildCueList(scenes: MixSceneInstance[], energy: MixAudioEnergy): SceneAudioCue[] {
  const cues: SceneAudioCue[] = [];
  let cursor = 0;

  scenes.forEach((scene, idx) => {
    if (idx === 0) {
      cues.push({ id: `open-${idx}`, time: 0.03, kind: 'opener' });
    } else {
      cues.push({
        id: `tr-${idx}`,
        time: Math.max(0.05, cursor),
        kind: 'transition',
        transition: scene.transitionIn,
      });
    }

    const beatStep =
      energy === 'stomp-hype'
        ? 0.48
        : energy === 'kinetic-shutter'
        ? 0.56
        : energy === 'sub-bass'
        ? 0.62
        : 0.72;

    let beatIdx = 0;
    for (let t = cursor + beatStep; t < cursor + scene.duration - 0.15; t += beatStep) {
      cues.push({
        id: `beat-${idx}-${beatIdx}`,
        time: t,
        kind: 'beat',
        accent: beatIdx % 2 === 0,
      });
      beatIdx++;
    }

    cursor += Math.max(0.6, scene.duration);
  });

  if (cursor > 1.2) {
    cues.push({
      id: 'outro-resolve',
      time: Math.max(0.2, cursor - 1.15),
      kind: 'outro',
    });
  }

  return cues;
}

function createNoiseBuffer(ctx: BaseAudioContext, durSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function scheduleCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: SceneAudioCue,
  atTime: number,
  energy: MixAudioEnergy
) {
  const t = Math.max(0, atTime);

  if (cue.kind === 'opener') {
    // Deep warm bass swell + crisp studio transient
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = energy === 'stomp-hype' ? 'sawtooth' : 'triangle';
    const baseFreq = energy === 'sub-bass' ? 58 : energy === 'stomp-hype' ? 74 : 65.4;
    osc.frequency.setValueAtTime(baseFreq * 1.4, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, t + 0.16);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(energy === 'stomp-hype' ? 900 : 420, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.58);
    return;
  }

  if (cue.kind === 'outro') {
    // Warm resolving studio triad chord
    const freqs =
      energy === 'stomp-hype'
        ? [110, 164.81, 220, 329.63]
        : [130.81, 196.0, 246.94, 329.63];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, t);
      filter.frequency.exponentialRampToValueAtTime(420, t + 0.95);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.095 / (idx * 0.35 + 1), t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 1.1);
    });
    return;
  }

  if (cue.kind === 'transition') {
    const tr = cue.transition ?? 'cut';

    // Impact body
    const kick = ctx.createOscillator();
    const kGain = ctx.createGain();
    kick.type = 'sine';
    const startF = tr === 'flash' ? 165 : tr === 'barbell-wipe' ? 140 : 120;
    kick.frequency.setValueAtTime(startF, t);
    kick.frequency.exponentialRampToValueAtTime(42, t + 0.14);

    kGain.gain.setValueAtTime(0.0001, t);
    kGain.gain.linearRampToValueAtTime(tr === 'cut' ? 0.18 : 0.28, t + 0.008);
    kGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

    kick.connect(kGain);
    kGain.connect(dest);
    kick.start(t);
    kick.stop(t + 0.26);

    // Shaped noise whoosh / mechanical shutter click
    if (tr !== 'cut') {
      const dur = tr === 'seven-blade' || tr === 'barbell-wipe' ? 0.32 : 0.18;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, dur);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = tr === 'shutter-pinch' ? 4.2 : 1.8;
      const startCutoff = tr === 'shutter-pinch' ? 2800 : tr === 'flash' ? 3600 : 650;
      const endCutoff = tr === 'shutter-pinch' ? 900 : tr === 'seven-blade' ? 2400 : 1400;
      bp.frequency.setValueAtTime(startCutoff, t);
      bp.frequency.exponentialRampToValueAtTime(endCutoff, t + dur);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, t);
      nGain.gain.linearRampToValueAtTime(tr === 'flash' ? 0.22 : 0.16, t + 0.025);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(dest);
      noise.start(t);
      noise.stop(t + dur + 0.02);
    }
    return;
  }

  // Rhythmic pulse beat
  if (cue.accent) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const peak = energy === 'stomp-hype' ? 115 : energy === 'sub-bass' ? 92 : 85;
    osc.frequency.setValueAtTime(peak, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.09);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(energy === 'architectural' ? 0.12 : 0.2, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.16);
  } else {
    // Crisp closed studio tick / rim
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.045);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(energy === 'kinetic-shutter' ? 4200 : 3200, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(energy === 'stomp-hype' ? 0.1 : 0.065, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    noise.start(t);
    noise.stop(t + 0.05);
  }
}

export class MixSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastTime = -1;

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents() {
    this.fired.clear();
    this.lastTime = -1;
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public update(
    timeSec: number,
    isPlaying: boolean,
    scenes: MixSceneInstance[],
    energy: MixAudioEnergy
  ) {
    if (!isPlaying || this.muted) {
      this.lastTime = timeSec;
      return;
    }
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    if (timeSec < this.lastTime - 0.25) {
      this.fired.clear();
    }

    const cues = buildCueList(scenes, energy);
    const now = this.ctx.currentTime;

    for (const cue of cues) {
      if (!this.fired.has(cue.id) && cue.time <= timeSec && cue.time >= Math.max(0, timeSec - 0.14)) {
        this.fired.add(cue.id);
        scheduleCue(this.ctx, this.masterGain, cue, now, energy);
      }
    }

    this.lastTime = timeSec;
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export async function renderMixOfflineAudioBuffer(
  scenes: MixSceneInstance[],
  energy: MixAudioEnergy,
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const singleDuration = Math.max(1, scenes.reduce((sum, s) => sum + Math.max(0.6, s.duration), 0));
  const totalDuration = singleDuration * Math.max(1, loops);
  const frameCount = Math.max(1, Math.ceil(totalDuration * sampleRate));

  const offline = new OfflineAudioContext(2, frameCount, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.88;
  master.connect(offline.destination);

  const cues = buildCueList(scenes, energy);

  for (let loopIdx = 0; loopIdx < Math.max(1, loops); loopIdx++) {
    const offset = loopIdx * singleDuration;
    for (const cue of cues) {
      scheduleCue(offline, master, cue, offset + cue.time, energy);
    }
  }

  return offline.startRendering();
}
