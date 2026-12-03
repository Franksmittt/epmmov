import { GOOGLE_DURATION } from '../engine/googleTimeline';

// Beat tempo ~106 BPM (beat interval ≈ 0.566s) matching the downtempo electronic groove
const BEAT = 60 / 106;

interface BeatHit {
  time: number;
  kind: 'kick' | 'snare' | 'hat' | 'bass' | 'chord' | 'whoosh' | 'sub';
  freq?: number;
  dur?: number;
  gain?: number;
}

function buildScoreEvents(): BeatHit[] {
  const hits: BeatHit[] = [];

  // Intro atmospheric synth pulses (0.0s - 9.5s)
  const introChords = [
    { t: 0.02, f: 220.0, d: 1.85 },
    { t: 1.94, f: 261.63, d: 1.4 },
    { t: 3.35, f: 246.94, d: 1.3 },
    { t: 4.65, f: 293.66, d: 1.2 },
    { t: 5.88, f: 220.0, d: 2.0 },
    { t: 8.45, f: 329.63, d: 1.05 },
  ];
  introChords.forEach((c) => {
    hits.push({ time: c.t, kind: 'chord', freq: c.f, dur: c.d, gain: 0.14 });
    hits.push({ time: c.t, kind: 'sub', freq: c.f / 4, dur: 0.45, gain: 0.2 });
  });

  // Main downtempo beat drop during Roman numeral countdown (9.55s - 27.20s)
  const dropStart = 9.55;
  const dropEnd = 27.20;
  let step = 0;
  const bassNotes = [110.0, 110.0, 130.81, 98.0, 87.31, 87.31, 98.0, 123.47];

  for (let t = dropStart; t < dropEnd; t += BEAT / 2) {
    const eighth = step % 8;
    // Kick on 0, 3, 4
    if (eighth === 0 || eighth === 3 || eighth === 4) {
      hits.push({ time: t, kind: 'kick', gain: 0.32 });
    }
    // Crisp clap/snare on 2 and 6
    if (eighth === 2 || eighth === 6) {
      hits.push({ time: t, kind: 'snare', gain: 0.18 });
    }
    // Delicate hi-hat groove
    hits.push({ time: t, kind: 'hat', gain: eighth % 2 === 0 ? 0.055 : 0.032 });

    // Groovy bass pluck on downbeats
    if (eighth === 0 || eighth === 3) {
      const note = bassNotes[Math.floor(step / 4) % bassNotes.length];
      hits.push({ time: t, kind: 'bass', freq: note, dur: 0.34, gain: 0.22 });
    }
    step++;
  }

  // Accent chords & whooshes synced to every Roman numeral portal & hero transition
  const numeralAccents = [
    { t: 9.55, f: 220.0 },  // IX
    { t: 11.15, f: 261.63 }, // VIII
    { t: 12.60, f: 0, whoosh: true }, // Portal -> VII
    { t: 13.00, f: 329.63 }, // VII (White mode bright chord)
    { t: 14.80, f: 293.66 }, // VI
    { t: 16.28, f: 220.0 },  // V
    { t: 17.20, f: 0, whoosh: true }, // V Ribbon spin
    { t: 18.28, f: 261.63 }, // IV
    { t: 19.86, f: 0, whoosh: true }, // Portal -> III
    { t: 20.15, f: 329.63 }, // III (White mode)
    { t: 21.76, f: 246.94 }, // II
    { t: 23.75, f: 0, whoosh: true }, // Swoop -> I
    { t: 24.75, f: 220.0 },  // I + Pixel Phone silhouette
    { t: 27.28, f: 261.63 }, // Outro Made by
    { t: 29.30, f: 220.0 },  // Final Made by Google chord
  ];

  numeralAccents.forEach((a) => {
    if (a.whoosh) {
      hits.push({ time: a.t, kind: 'whoosh', dur: 0.65, gain: 0.2 });
    } else {
      hits.push({ time: a.t, kind: 'chord', freq: a.f, dur: 1.35, gain: 0.14 });
    }
  });

  return hits.sort((a, b) => a.time - b.time);
}

const SCORE = buildScoreEvents();

function scheduleHitOnContext(ctx: BaseAudioContext, dest: AudioNode, hit: BeatHit, startTime: number) {
  const gVal = hit.gain ?? 0.2;

  if (hit.kind === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.12);
    g.gain.setValueAtTime(gVal, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.19);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + 0.21);
    return;
  }

  if (hit.kind === 'snare' || hit.kind === 'hat') {
    const dur = hit.kind === 'snare' ? 0.13 : 0.04;
    const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let seed = Math.floor(startTime * 1000) + 91;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      ch[i] = (seed / 0xffffffff) * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const flt = ctx.createBiquadFilter();
    flt.type = hit.kind === 'snare' ? 'bandpass' : 'highpass';
    flt.frequency.value = hit.kind === 'snare' ? 1850 : 7200;
    flt.Q.value = hit.kind === 'snare' ? 1.2 : 0.7;

    const g = ctx.createGain();
    g.gain.setValueAtTime(gVal, startTime);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(startTime);
    src.stop(startTime + dur + 0.01);
    return;
  }

  if (hit.kind === 'bass' || hit.kind === 'sub') {
    const dur = hit.dur ?? 0.35;
    const f = hit.freq ?? 110;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = hit.kind === 'bass' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(f, startTime);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(hit.kind === 'bass' ? 520 : 180, startTime);
    flt.frequency.exponentialRampToValueAtTime(140, startTime + dur);

    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(gVal, startTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
    return;
  }

  if (hit.kind === 'chord') {
    const dur = hit.dur ?? 1.2;
    const root = hit.freq ?? 220;
    const ratios = [1, 1.2, 1.5, 1.875]; // lush minor-9th synth pad
    ratios.forEach((r, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(root * r, startTime);
      const lvl = gVal / (idx + 2.2);
      g.gain.setValueAtTime(0.0005, startTime);
      g.gain.linearRampToValueAtTime(lvl, startTime + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0005, startTime + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.03);
    });
    return;
  }

  if (hit.kind === 'whoosh') {
    const dur = hit.dur ?? 0.65;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let seed = 4242;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      ch[i] = (seed / 0xffffffff) * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.value = 2.0;
    flt.frequency.setValueAtTime(160, startTime);
    flt.frequency.exponentialRampToValueAtTime(2100, startTime + dur * 0.55);
    flt.frequency.exponentialRampToValueAtTime(280, startTime + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(gVal, startTime + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(startTime);
    src.stop(startTime + dur + 0.03);
  }
}

export class GoogleSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private lastT = -1;
  private fired = new Set<number>();

  public init() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.48;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (!mute) this.init();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(mute ? 0 : 0.48, this.ctx.currentTime, 0.03);
    }
  }

  public resetEvents() {
    this.fired.clear();
    this.lastT = -1;
  }

  public update(t: number, isPlaying: boolean) {
    if (!isPlaying || this.muted || !this.ctx || !this.master) {
      this.lastT = t;
      return;
    }

    const modT = ((t % GOOGLE_DURATION) + GOOGLE_DURATION) % GOOGLE_DURATION;
    if (this.lastT > modT + 0.5 || this.lastT < 0) {
      this.fired.clear();
    }

    const now = this.ctx.currentTime;
    for (let i = 0; i < SCORE.length; i++) {
      if (this.fired.has(i)) continue;
      const h = SCORE[i];
      if (modT >= h.time && modT - h.time < 0.12) {
        this.fired.add(i);
        scheduleHitOnContext(this.ctx, this.master, h, now);
      }
    }

    this.lastT = modT;
  }
}

export async function renderGoogleOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDuration = GOOGLE_DURATION * loops;
  const totalSamples = Math.ceil(totalDuration * sampleRate);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  const master = offline.createGain();
  master.gain.value = 0.55;
  master.connect(offline.destination);

  for (let loop = 0; loop < loops; loop++) {
    const base = loop * GOOGLE_DURATION;
    for (let i = 0; i < SCORE.length; i++) {
      const h = SCORE[i];
      if (base + h.time < totalDuration - 0.05) {
        scheduleHitOnContext(offline, master, h, base + h.time);
      }
    }
  }

  return offline.startRendering();
}
