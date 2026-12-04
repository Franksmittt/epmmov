import { CAMBRIDGE_AUDIO_DURATION } from '../engine/cambridgeAudioTimeline';

interface CaCue {
  id: string;
  time: number;
  kind: 'detent' | 'pad' | 'shimmer';
  freq?: number;
  gain?: number;
}

function buildCambridgeAudioCues(): CaCue[] {
  const cues: CaCue[] = [];

  // Warm audiophile Rhodes-like harmonic swells across the 16.50s loop
  const chords = [
    { t: 0.05, f: 174.61 }, // Fmaj7
    { t: 4.5, f: 196.0 },   // G6
    { t: 9.0, f: 220.0 },   // Am9
    { t: 13.5, f: 164.81 }, // Em7 -> resolves cleanly back to Fmaj7 at 16.50s!
  ];
  chords.forEach((c, idx) => {
    cues.push({ id: `ca-pad-${idx}`, time: c.t, kind: 'pad', freq: c.f, gain: 0.13 });
  });

  // Soft machined rotary-dial detent click right on every 1.50s carousel launch (0.48s, 1.98s, ..., 15.48s)
  for (let i = 0; i < 11; i++) {
    const launchT = i * 1.5 + 0.48;
    cues.push({
      id: `ca-detent-${i}`,
      time: launchT,
      kind: 'detent',
      freq: 820 + (i % 3) * 110,
      gain: 0.085,
    });
    if (i % 3 === 1) {
      cues.push({
        id: `ca-shim-${i}`,
        time: launchT + 0.18,
        kind: 'shimmer',
        freq: 1318.5 + (i % 2) * 249.5,
        gain: 0.045,
      });
    }
  }

  return cues;
}

const CA_CUES = buildCambridgeAudioCues();

function triggerCaCue(ctx: BaseAudioContext, dest: AudioNode, cue: CaCue, at: number) {
  const t = Math.max(0, at);
  const g = cue.gain ?? 0.1;

  if (cue.kind === 'detent') {
    // Tactile brushed-aluminum Hi-Fi rotary knob click + gentle low thump
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const f = cue.freq ?? 880;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.055);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(g, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.08);
    return;
  }

  if (cue.kind === 'shimmer') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(cue.freq ?? 1318.5, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(g, t + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.7);
    return;
  }

  if (cue.kind === 'pad') {
    const base = cue.freq ?? 174.61;
    const notes = [base, base * 1.25, base * 1.5, base * 1.875];
    const dur = 4.3;
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(780, t);
      lp.frequency.exponentialRampToValueAtTime(340, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(g / (idx * 0.55 + 1.8), t + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  }
}

export class CambridgeAudioSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastTime = -1;

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.ensure();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents() {
    this.fired.clear();
    this.lastTime = -1;
  }

  private ensure() {
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public update(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) {
      this.lastTime = timeSec;
      return;
    }
    this.ensure();
    if (!this.ctx || !this.master) return;
    if (timeSec < this.lastTime - 0.25) this.fired.clear();

    const now = this.ctx.currentTime;
    for (const cue of CA_CUES) {
      if (!this.fired.has(cue.id) && cue.time <= timeSec && cue.time >= Math.max(0, timeSec - 0.14)) {
        this.fired.add(cue.id);
        triggerCaCue(this.ctx, this.master, cue, now);
      }
    }
    this.lastTime = timeSec;
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.master = null;
    }
  }
}

export async function renderCambridgeAudioOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const safeLoops = Math.max(1, loops);
  const total = CAMBRIDGE_AUDIO_DURATION * safeLoops;
  const offline = new OfflineAudioContext(2, Math.max(1, Math.ceil(total * sampleRate)), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.88;
  master.connect(offline.destination);

  for (let l = 0; l < safeLoops; l++) {
    const offset = l * CAMBRIDGE_AUDIO_DURATION;
    for (const cue of CA_CUES) {
      triggerCaCue(offline, master, cue, offset + cue.time);
    }
  }
  return offline.startRendering();
}
