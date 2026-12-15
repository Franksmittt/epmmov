import { AS_BROKERS_DURATION } from '../engine/asBrokersTimeline';

// ============================================================================
// AS BROKERS CC · HIGH-IMPACT COMMERCIAL SOUND ENGINE (18.60s @ 124 BPM)
// Modern dark-electronic tech-ad sound design tightly synced to every single
// visual slam: macro phone sub-whoosh, accelerating glass notification pings,
// shockwave white-out blast, digital letter ticks, cyan-blur bass slam,
// 808 void drop + 124 BPM punchy groove, stereo whip-pan slashes, double-glass
// UI ticks, shutter flash slam, 10× jet hyper-zoom, and major-9th brand bloom.
// ============================================================================

interface ScheduledCue {
  id: string;
  time: number;
  kind:
    | 'macroWhoosh'
    | 'ringPulse'
    | 'overheadWhip'
    | 'notifPing'
    | 'shockRiser'
    | 'shockBlast'
    | 'letterTick'
    | 'cyanSlam'
    | 'voidDrop'
    | 'kick'
    | 'hat'
    | 'bassNote'
    | 'waveformChime'
    | 'whipSlash'
    | 'uiClick'
    | 'shutterSlam'
    | 'hyperZoom'
    | 'brandBloom';
  freq?: number;
  pan?: number;
  gain?: number;
}

function buildCueSheet(): ScheduledCue[] {
  const cues: ScheduledCue[] = [
    // ACT 1: Macro rocket-out + ring pulses + overhead whip
    { id: 'macro', time: 0.28, kind: 'macroWhoosh', gain: 0.5 },
    { id: 'ring-1', time: 0.92, kind: 'ringPulse', freq: 587.33, gain: 0.24 },
    { id: 'ring-2', time: 1.62, kind: 'ringPulse', freq: 659.25, gain: 0.22 },
    { id: 'whip-up', time: 2.12, kind: 'overheadWhip', gain: 0.36 },

    // ACT 2: 3 distinct hero notification pings (0.35s cadence) + tight peripheral burst
    { id: 'n1', time: 2.66, kind: 'notifPing', freq: 1046.5, pan: -0.25, gain: 0.22 },
    { id: 'n2', time: 3.01, kind: 'notifPing', freq: 1318.5, pan: 0.25, gain: 0.22 },
    { id: 'n3', time: 3.36, kind: 'notifPing', freq: 1567.98, pan: -0.2, gain: 0.23 },
    { id: 'n4', time: 3.70, kind: 'notifPing', freq: 1396.91, pan: -0.6, gain: 0.16 },
    { id: 'n5', time: 3.79, kind: 'notifPing', freq: 1760.0, pan: 0.6, gain: 0.16 },
    { id: 'n6', time: 3.88, kind: 'notifPing', freq: 1975.5, pan: -0.7, gain: 0.16 },
    { id: 'n7', time: 3.97, kind: 'notifPing', freq: 2093.0, pan: 0.7, gain: 0.16 },
    { id: 'n8', time: 4.08, kind: 'notifPing', freq: 1567.98, pan: -0.45, gain: 0.15 },
    { id: 'n9', time: 4.18, kind: 'notifPing', freq: 1760.0, pan: 0.45, gain: 0.15 },

    // "Are you covered?" + Massive Shockwave Riser & Blast
    { id: 'q-slam', time: 4.35, kind: 'cyanSlam', freq: 92, gain: 0.36 },
    { id: 'riser', time: 4.62, kind: 'shockRiser', gain: 0.38 },
    { id: 'blast', time: 5.14, kind: 'shockBlast', gain: 0.54 },

    // ACT 3: Random-order letter ticks + "Not" + "Anymore." Electric Cyan Slam
    { id: 'lt1', time: 5.66, kind: 'letterTick', freq: 1480, pan: -0.4, gain: 0.11 },
    { id: 'lt2', time: 5.78, kind: 'letterTick', freq: 1760, pan: 0.3, gain: 0.11 },
    { id: 'lt3', time: 5.90, kind: 'letterTick', freq: 1975, pan: -0.2, gain: 0.12 },
    { id: 'lt4', time: 6.02, kind: 'letterTick', freq: 2217, pan: 0.45, gain: 0.12 },
    { id: 'not-pop', time: 7.32, kind: 'uiClick', freq: 520, gain: 0.24 },
    { id: 'anymore-slam', time: 7.76, kind: 'cyanSlam', freq: 73.42, gain: 0.52 },

    // ACT 4: MASSIVE 1-FRAME VOID DROP @ 9.10s + Waveform + S-curve + Whip-Pans + Glass Window
    { id: 'void-drop', time: 9.10, kind: 'voidDrop', freq: 49.0, gain: 0.64 },
    { id: 'wf-chime', time: 10.12, kind: 'waveformChime', freq: 587.33, gain: 0.24 },
    { id: 'orb-swoop', time: 11.05, kind: 'whipSlash', pan: -0.4, gain: 0.32 },
    { id: 'bubble-pop', time: 11.58, kind: 'uiClick', freq: 680, gain: 0.24 },
    { id: 'whip-spots', time: 12.60, kind: 'whipSlash', pan: 0.5, gain: 0.44 },
    { id: 'whip-win', time: 13.62, kind: 'whipSlash', pan: -0.35, gain: 0.38 },
    { id: 'p1', time: 13.78, kind: 'uiClick', freq: 880, pan: -0.2, gain: 0.16 },
    { id: 'p2', time: 13.92, kind: 'uiClick', freq: 1046.5, pan: 0.15, gain: 0.16 },
    { id: 'p3', time: 14.06, kind: 'uiClick', freq: 1174.66, pan: -0.1, gain: 0.17 },
    { id: 'p4', time: 14.20, kind: 'uiClick', freq: 1318.5, pan: 0.2, gain: 0.18 },

    // ACT 5: Shutter Flash Slam + 10× Hyper-Zoom Whoosh + AS Brokers Brand Chord
    { id: 'shutter', time: 14.95, kind: 'shutterSlam', gain: 0.58 },
    { id: 'hyper', time: 15.98, kind: 'hyperZoom', gain: 0.5 },
    { id: 'bloom', time: 16.52, kind: 'brandBloom', gain: 0.44 },
  ];

  // Add tight 124 BPM punchy dark-electronic groove across Act 4 (9.10s → 14.85s)!
  const beat = 60 / 124; // ~0.4838s
  const bassNotes = [49.0, 49.0, 58.27, 65.41, 49.0, 49.0, 73.42, 65.41, 49.0, 58.27, 65.41, 73.42];
  for (let b = 0; b < 12; b++) {
    const bt = 9.1 + b * beat;
    if (bt > 14.82) break;
    cues.push({ id: `k-${b}`, time: bt, kind: 'kick', gain: b === 0 ? 0.48 : 0.4 });
    cues.push({ id: `b-${b}`, time: bt + 0.03, kind: 'bassNote', freq: bassNotes[b % bassNotes.length], gain: 0.26 });
    if (bt + beat * 0.5 < 14.85) {
      cues.push({ id: `h-${b}`, time: bt + beat * 0.5, kind: 'hat', pan: b % 2 === 0 ? -0.3 : 0.3, gain: 0.14 });
    }
  }

  return cues.sort((a, b) => a.time - b.time);
}

const CUES = buildCueSheet();

function createNoiseBuffer(ctx: BaseAudioContext, durSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    d[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function triggerCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: ScheduledCue,
  when: number,
  noiseBuf: AudioBuffer
) {
  const gVal = cue.gain ?? 0.25;

  const connectPanned = (node: AudioNode) => {
    if (typeof ctx.createStereoPanner === 'function' && cue.pan) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(cue.pan, when);
      node.connect(p);
      p.connect(dest);
    } else {
      node.connect(dest);
    }
  };

  if (cue.kind === 'macroWhoosh' || cue.kind === 'overheadWhip' || cue.kind === 'whipSlash') {
    const dur = cue.kind === 'macroWhoosh' ? 0.58 : 0.34;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(2.6, when);
    bp.frequency.setValueAtTime(cue.kind === 'macroWhoosh' ? 220 : 1800, when);
    bp.frequency.exponentialRampToValueAtTime(cue.kind === 'macroWhoosh' ? 2600 : 340, when + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gVal, when + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp);
    bp.connect(g);
    connectPanned(g);
    src.start(when);
    src.stop(when + dur + 0.04);

    // Tight low punch layer under whip
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, when);
    sub.frequency.exponentialRampToValueAtTime(42, when + 0.22);
    sg.gain.setValueAtTime(gVal * 0.65, when);
    sg.gain.exponentialRampToValueAtTime(0.0001, when + 0.24);
    sub.connect(sg);
    sg.connect(dest);
    sub.start(when);
    sub.stop(when + 0.26);
    return;
  }

  if (cue.kind === 'ringPulse' || cue.kind === 'waveformChime') {
    const base = cue.freq ?? 587.33;
    [1, 1.5, 2].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(base * mult, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(gVal / (idx + 1.2), when + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.45);
      osc.connect(g);
      connectPanned(g);
      osc.start(when);
      osc.stop(when + 0.48);
    });
    return;
  }

  if (cue.kind === 'notifPing' || cue.kind === 'letterTick' || cue.kind === 'uiClick') {
    const f = cue.freq ?? 1200;
    const dur = cue.kind === 'notifPing' ? 0.17 : 0.075;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, when);
    osc.frequency.exponentialRampToValueAtTime(f * 1.12, when + 0.025);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(gVal, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g);
    connectPanned(g);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    return;
  }

  if (cue.kind === 'shockRiser' || cue.kind === 'hyperZoom') {
    const dur = cue.kind === 'shockRiser' ? 0.62 : 0.52;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.Q.setValueAtTime(3.2, when);
    hp.frequency.setValueAtTime(280, when);
    hp.frequency.exponentialRampToValueAtTime(6200, when + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.exponentialRampToValueAtTime(gVal, when + dur * 0.92);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.05);
    src.connect(hp);
    hp.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.08);

    // Pitch-rising synth tension tone
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, when);
    osc.frequency.exponentialRampToValueAtTime(880, when + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, when);
    og.gain.setValueAtTime(0.001, when);
    og.gain.exponentialRampToValueAtTime(gVal * 0.35, when + dur * 0.9);
    og.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.04);
    osc.connect(lp);
    lp.connect(og);
    og.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.06);
    return;
  }

  if (cue.kind === 'shockBlast' || cue.kind === 'cyanSlam' || cue.kind === 'shutterSlam' || cue.kind === 'voidDrop') {
    const subDur = cue.kind === 'voidDrop' ? 0.95 : 0.48;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(cue.kind === 'shutterSlam' ? 175 : 135, when);
    osc.frequency.exponentialRampToValueAtTime(cue.freq ?? 42, when + subDur * 0.65);
    g.gain.setValueAtTime(gVal, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + subDur);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + subDur + 0.04);

    // Crisp transient crack on impact!
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1400, when);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gVal * 0.62, when);
    ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.14);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(dest);
    src.start(when);
    src.stop(when + 0.16);
    return;
  }

  if (cue.kind === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(148, when);
    osc.frequency.exponentialRampToValueAtTime(44, when + 0.11);
    g.gain.setValueAtTime(gVal, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.2);
    return;
  }

  if (cue.kind === 'hat') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gVal, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    src.connect(hp);
    hp.connect(g);
    connectPanned(g);
    src.start(when);
    src.stop(when + 0.075);
    return;
  }

  if (cue.kind === 'bassNote') {
    const f = cue.freq ?? 49.0;
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, when);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, when);
    lp.frequency.exponentialRampToValueAtTime(150, when + 0.36);
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(gVal, when + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.42);
    osc.connect(lp);
    lp.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.44);
    return;
  }

  if (cue.kind === 'brandBloom') {
    // Rich warm Gmaj9 harmonic resolution chord across the AS Brokers contact lockup
    const chord = [196.0, 293.66, 369.99, 440.0, 493.88, 587.33];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, when);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, when);
      lp.frequency.exponentialRampToValueAtTime(650, when + 1.85);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(gVal * 0.24, when + 0.08 + idx * 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 1.95);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(when);
      osc.stop(when + 2.0);
    });
  }
}

export class AsBrokersSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastTime = -1;
  private fired = new Set<string>();

  private ensureContext() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 6;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.92;
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 1.2);
    }
  }

  public unlock() {
    this.ensureContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.unlock();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.92, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents() {
    this.fired.clear();
    this.lastTime = -1;
  }

  public update(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain || !this.noiseBuf) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const t = ((timeSec % AS_BROKERS_DURATION) + AS_BROKERS_DURATION) % AS_BROKERS_DURATION;
    if (this.lastTime >= 0 && t < this.lastTime - 0.5) {
      this.fired.clear();
    }

    const now = this.ctx.currentTime;
    for (const cue of CUES) {
      if (!this.fired.has(cue.id) && t >= cue.time && t - cue.time < 0.16) {
        this.fired.add(cue.id);
        triggerCue(this.ctx, this.masterGain, cue, now, this.noiseBuf);
      }
    }
    this.lastTime = t;
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuf = null;
    }
  }
}

export async function renderAsBrokersOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = AS_BROKERS_DURATION * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalSec * sampleRate), sampleRate);
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 6;
  const master = offline.createGain();
  master.gain.value = 0.92;
  master.connect(comp);
  comp.connect(offline.destination);
  const noiseBuf = createNoiseBuffer(offline, 1.2);

  for (let loopIdx = 0; loopIdx < Math.max(1, loops); loopIdx++) {
    const offset = loopIdx * AS_BROKERS_DURATION;
    for (const cue of CUES) {
      triggerCue(offline, master, cue, offset + cue.time, noiseBuf);
    }
  }
  return offline.startRendering();
}
