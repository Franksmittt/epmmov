import {
  WINCHIN_AD1_DURATION,
  WINCHIN_AD2_DURATION,
  WINCHIN_AD3_DURATION,
} from '../engine/winchinTimeline';

type SoundCueKind =
  | 'stomp'
  | 'barbellWhoosh'
  | 'specSnap'
  | 'cardPop'
  | 'spectrumSwell'
  | 'forcefieldDrop'
  | 'macroSlam'
  | 'bentoPulse'
  | 'keyTick'
  | 'sendLaunch'
  | 'shutterSplit'
  | 'posterWhip';

interface WinchInCue {
  id: string;
  time: number;
  kind: SoundCueKind;
}

const AD1_CUES: WinchInCue[] = [
  { id: 'a1-s1', time: 0.02, kind: 'stomp' },
  { id: 'a1-s2', time: 0.58, kind: 'stomp' },
  { id: 'a1-s3', time: 1.22, kind: 'stomp' },
  { id: 'a1-s4', time: 1.82, kind: 'stomp' },
  { id: 'a1-wb', time: 2.42, kind: 'barbellWhoosh' },
  { id: 'a1-p1', time: 3.85, kind: 'cardPop' },
  { id: 'a1-sp1', time: 5.42, kind: 'specSnap' },
  { id: 'a1-sp2', time: 7.15, kind: 'specSnap' },
  { id: 'a1-sp3', time: 8.88, kind: 'specSnap' },
  { id: 'a1-c1', time: 10.95, kind: 'cardPop' },
  { id: 'a1-c2', time: 11.18, kind: 'cardPop' },
  { id: 'a1-c3', time: 11.42, kind: 'cardPop' },
  { id: 'a1-tot', time: 11.98, kind: 'stomp' },
  { id: 'a1-end', time: 13.82, kind: 'spectrumSwell' },
];

const AD2_CUES: WinchInCue[] = [
  { id: 'a2-ff', time: 1.38, kind: 'forcefieldDrop' },
  { id: 'a2-ms', time: 3.02, kind: 'macroSlam' },
  { id: 'a2-k1', time: 5.84, kind: 'specSnap' },
  { id: 'a2-k2', time: 6.02, kind: 'specSnap' },
  { id: 'a2-k3', time: 6.2, kind: 'specSnap' },
  { id: 'a2-b1', time: 8.84, kind: 'bentoPulse' },
  { id: 'a2-b2', time: 9.78, kind: 'bentoPulse' },
  { id: 'a2-b3', time: 10.82, kind: 'bentoPulse' },
  { id: 'a2-pf', time: 12.02, kind: 'stomp' },
  { id: 'a2-bg', time: 13.06, kind: 'spectrumSwell' },
];

const AD3_CUES: WinchInCue[] = [
  { id: 'a3-k1', time: 0.42, kind: 'keyTick' },
  { id: 'a3-k2', time: 0.68, kind: 'keyTick' },
  { id: 'a3-k3', time: 0.96, kind: 'keyTick' },
  { id: 'a3-k4', time: 1.24, kind: 'keyTick' },
  { id: 'a3-k5', time: 1.54, kind: 'keyTick' },
  { id: 'a3-k6', time: 1.84, kind: 'keyTick' },
  { id: 'a3-snd', time: 2.52, kind: 'sendLaunch' },
  { id: 'a3-sh1', time: 3.66, kind: 'shutterSplit' },
  { id: 'a3-sh2', time: 5.41, kind: 'shutterSplit' },
  { id: 'a3-sh3', time: 7.16, kind: 'shutterSplit' },
  { id: 'a3-wh', time: 8.72, kind: 'posterWhip' },
  { id: 'a3-mp', time: 9.95, kind: 'cardPop' },
  { id: 'a3-bd', time: 11.08, kind: 'spectrumSwell' },
];

function triggerWinchInCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  kind: SoundCueKind,
  at: number
): void {
  if (kind === 'stomp' || kind === 'macroSlam' || kind === 'forcefieldDrop') {
    // Deep industrial punchy kick + metallic transient
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const f0 = kind === 'forcefieldDrop' ? 145 : kind === 'macroSlam' ? 185 : 155;
    osc.frequency.setValueAtTime(f0, at);
    osc.frequency.exponentialRampToValueAtTime(38, at + 0.19);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(0.32, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(at);
    osc.stop(at + 0.26);
  } else if (kind === 'barbellWhoosh' || kind === 'spectrumSwell' || kind === 'posterWhip') {
    const dur = kind === 'spectrumSwell' ? 0.55 : 0.36;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(280, at);
    filt.frequency.exponentialRampToValueAtTime(1400, at + dur * 0.65);
    filt.frequency.exponentialRampToValueAtTime(420, at + dur);
    filt.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.14, at + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    noise.connect(filt);
    filt.connect(g);
    g.connect(dest);
    noise.start(at);
    noise.stop(at + dur + 0.02);

    // Warm sub foundation
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(55, at);
    sub.frequency.exponentialRampToValueAtTime(82, at + dur * 0.7);
    sg.gain.setValueAtTime(0.0001, at);
    sg.gain.linearRampToValueAtTime(0.16, at + dur * 0.35);
    sg.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    sub.connect(sg);
    sg.connect(dest);
    sub.start(at);
    sub.stop(at + dur + 0.02);
  } else if (kind === 'specSnap' || kind === 'shutterSplit' || kind === 'bentoPulse') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(kind === 'bentoPulse' ? 220 : 340, at);
    osc.frequency.exponentialRampToValueAtTime(95, at + 0.09);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.16, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
    osc.connect(g);
    g.connect(dest);
    osc.start(at);
    osc.stop(at + 0.13);
  } else if (kind === 'cardPop' || kind === 'sendLaunch') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, at);
    osc.frequency.exponentialRampToValueAtTime(kind === 'sendLaunch' ? 680 : 480, at + 0.12);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.14, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
    osc.connect(g);
    g.connect(dest);
    osc.start(at);
    osc.stop(at + 0.16);
  } else if (kind === 'keyTick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, at);
    osc.frequency.exponentialRampToValueAtTime(420, at + 0.025);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.06, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.032);
    osc.connect(g);
    g.connect(dest);
    osc.start(at);
    osc.stop(at + 0.035);
  }
}

class BaseWinchInSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = 0;

  constructor(private readonly duration: number, private readonly cues: WinchInCue[]) {}

  private ensure(): void {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.85;
    this.master.connect(this.ctx.destination);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensure();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents(): void {
    this.fired.clear();
    this.lastT = 0;
  }

  public update(timeSec: number, playing: boolean): void {
    if (!playing || this.muted) return;
    this.ensure();
    if (!this.ctx || !this.master) return;
    if (this.ctx.state === 'suspended') void this.ctx.resume();

    const t = ((timeSec % this.duration) + this.duration) % this.duration;
    if (t < this.lastT - 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    const now = this.ctx.currentTime;
    for (const cue of this.cues) {
      if (!this.fired.has(cue.id) && t >= cue.time && t - cue.time < 0.14) {
        this.fired.add(cue.id);
        triggerWinchInCue(this.ctx, this.master, cue.kind, now);
      }
    }
  }
}

export class WinchInAd1SoundEngine extends BaseWinchInSoundEngine {
  constructor() {
    super(WINCHIN_AD1_DURATION, AD1_CUES);
  }
}

export class WinchInAd2SoundEngine extends BaseWinchInSoundEngine {
  constructor() {
    super(WINCHIN_AD2_DURATION, AD2_CUES);
  }
}

export class WinchInAd3SoundEngine extends BaseWinchInSoundEngine {
  constructor() {
    super(WINCHIN_AD3_DURATION, AD3_CUES);
  }
}

async function renderWinchInOffline(
  duration: number,
  cues: WinchInCue[],
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const total = Math.max(1, loops) * duration;
  const offline = new OfflineAudioContext(2, Math.ceil(total * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.84;
  master.connect(offline.destination);

  for (let lp = 0; lp < loops; lp++) {
    const base = lp * duration;
    for (const cue of cues) {
      triggerWinchInCue(offline, master, cue.kind, base + cue.time);
    }
  }
  return offline.startRendering();
}

export function renderWinchInAd1OfflineAudioBuffer(loops: number, sampleRate = 48000) {
  return renderWinchInOffline(WINCHIN_AD1_DURATION, AD1_CUES, loops, sampleRate);
}

export function renderWinchInAd2OfflineAudioBuffer(loops: number, sampleRate = 48000) {
  return renderWinchInOffline(WINCHIN_AD2_DURATION, AD2_CUES, loops, sampleRate);
}

export function renderWinchInAd3OfflineAudioBuffer(loops: number, sampleRate = 48000) {
  return renderWinchInOffline(WINCHIN_AD3_DURATION, AD3_CUES, loops, sampleRate);
}
