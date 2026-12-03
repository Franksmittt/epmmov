import { HAVOLINE_DURATION } from '../engine/havolineTimeline';

interface HavolineSoundEvent {
  id: string;
  time: number;
  kind: 'kick' | 'clap' | 'hat' | 'guitar' | 'bass' | 'swoosh' | 'hey' | 'chordEnd';
  freq?: number;
  gain?: number;
  dur?: number;
}

function buildHavolineEvents(): HavolineSoundEvent[] {
  const events: HavolineSoundEvent[] = [];
  let idx = 0;
  const push = (
    time: number,
    kind: HavolineSoundEvent['kind'],
    freq?: number,
    gain?: number,
    dur?: number
  ) => {
    if (time < 0 || time >= HAVOLINE_DURATION - 0.05) return;
    events.push({ id: `hav-${idx++}`, time, kind, freq, gain, dur });
  };

  // Exact 125 BPM stompy rock-funk groove (beat = 0.480s, 8th = 0.240s, 4-bar phrase = 9.60s!)
  // Reconciled directly against Pass 3 audio onset timestamps!
  const beat = 0.48;
  const eighth = beat * 0.5; // 0.240s
  // Punchy blues-rock riff in E minor pentatonic (E2, G2, A2, B2, D3, E3)
  const riffPattern: (number | null)[] = [
    164.81, null, 196.0, 220.0, null, 196.0, 164.81, null,
    146.83, null, 164.81, null, 196.0, 220.0, 246.94, null,
  ];
  const bassPattern: (number | null)[] = [
    82.41, null, null, 82.41, 98.0, null, 110.0, null,
    73.42, null, 82.41, null, 98.0, null, 82.41, null,
  ];

  // Energetic "HEY!" percussive vocal accent right at the opening stomp (0.48s)
  push(0.48, 'hey', 680, 0.22, 0.22);

  // Groove runs cleanly up to 19.68s (hard cut to endcard at 19.72s!)
  const totalEighths = Math.floor(19.68 / eighth);
  for (let step = 0; step < totalEighths; step++) {
    const t = step * eighth;
    const sub = step % 16;

    // Driving stomp kick on beats 1, 2.5, 3
    if (sub === 0 || sub === 3 || sub === 8 || sub === 11 || sub === 14) {
      push(t, 'kick', 58, 0.26, 0.16);
    }
    // Crisp stadium handclap/snare on beats 2 & 4 (0.48s, 1.44s, 2.40s...)
    if (sub === 2 || sub === 6 || sub === 10 || sub === 14) {
      push(t, 'clap', 1550, 0.15, 0.1);
    }
    // Tight driving hi-hat on every eighth
    push(t, 'hat', 8200, sub % 2 === 0 ? 0.05 : 0.032, 0.045);

    // Overdriven rock-funk electric guitar riff
    const gf = riffPattern[sub];
    if (gf && t >= 0.48) {
      push(t, 'guitar', gf, 0.13, 0.21);
    }

    // Punchy electric bass locking with kick
    const bf = bassPattern[sub];
    if (bf && t >= 0.48) {
      push(t, 'bass', bf, 0.17, 0.22);
    }
  }

  // Exact choreographed motion swooshes synced to Pass 2 & Pass 3 bottle entrances
  push(0.12, 'swoosh', 950, 0.15, 0.28); // "WANT" macro slam
  push(3.16, 'swoosh', 1200, 0.22, 0.4); // Hero bottle 3.6x zoom-slam
  push(6.4, 'swoosh', 1100, 0.18, 0.42); // Superior Engine Protection right whip-in
  push(10.04, 'swoosh', 1350, 0.17, 0.44); // Smoother Oil Flow tiny-to-hero pop
  push(13.72, 'swoosh', 1100, 0.18, 0.44); // Cleaner Engine left whip-in
  push(17.4, 'swoosh', 1450, 0.22, 0.48); // Vertical hero bottle rocket rise

  // Final ringing E5 power-chord resolution at 19.72s fading smoothly out by ~20.9s (exact Pass 3 RMS tail!)
  push(19.72, 'chordEnd', 164.81, 0.22, 1.25);
  push(19.72, 'chordEnd', 246.94, 0.16, 1.25);
  push(19.72, 'chordEnd', 329.63, 0.12, 1.25);
  push(19.72, 'kick', 52, 0.3, 0.25);

  return events.sort((a, b) => a.time - b.time);
}

const HAVOLINE_EVENTS = buildHavolineEvents();

function scheduleHavolineEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  ev: HavolineSoundEvent,
  startAt: number
): void {
  const g = ev.gain ?? 0.14;
  const dur = ev.dur ?? 0.16;
  const freq = ev.freq ?? 220;

  if (ev.kind === 'kick') {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, startAt);
    osc.frequency.exponentialRampToValueAtTime(Math.max(36, freq), startAt + dur);
    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(g, startAt + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(amp);
    amp.connect(dest);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
    return;
  }

  if (ev.kind === 'bass') {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startAt);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, startAt);
    filter.frequency.exponentialRampToValueAtTime(180, startAt + dur);
    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(g, startAt + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
    return;
  }

  if (ev.kind === 'guitar' || ev.kind === 'chordEnd') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(freq, startAt);
    osc2.frequency.setValueAtTime(freq * 1.498, startAt); // gritty 5th power-chord harmonic
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(ev.kind === 'chordEnd' ? 1400 : 1250, startAt);
    filter.Q.value = 1.1;

    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(g, startAt + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    osc1.start(startAt);
    osc2.start(startAt);
    osc1.stop(startAt + dur + 0.03);
    osc2.stop(startAt + dur + 0.03);
    return;
  }

  if (ev.kind === 'hey') {
    // Punchy formant-filtered vocal stomp shout accent
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, startAt);
    osc.frequency.exponentialRampToValueAtTime(320, startAt + 0.06);
    osc.frequency.exponentialRampToValueAtTime(210, startAt + dur);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, startAt);
    filter.Q.value = 2.8;
    amp.gain.setValueAtTime(0.0001, startAt);
    amp.gain.linearRampToValueAtTime(g, startAt + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
    return;
  }

  // Noise-based clap, hat, and directional swoosh
  const len = Math.max(128, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = ev.kind === 'hat' ? 'highpass' : 'bandpass';
  filter.frequency.setValueAtTime(freq, startAt);
  if (ev.kind === 'swoosh') {
    filter.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 0.28), startAt + dur);
  }
  filter.Q.value = ev.kind === 'swoosh' ? 1.4 : 2.1;

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, startAt);
  const atk = ev.kind === 'swoosh' ? dur * 0.3 : 0.004;
  amp.gain.linearRampToValueAtTime(g, startAt + atk);
  amp.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(dest);
  src.start(startAt);
  src.stop(startAt + dur + 0.02);
}

export class HavolineSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = true;
  private fired = new Set<string>();
  private lastT = 0;

  private ensureContext(): void {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents(): void {
    this.fired.clear();
    this.lastT = 0;
  }

  public update(t: number, isPlaying: boolean): void {
    if (!isPlaying || this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    if (t < this.lastT - 0.5) {
      this.fired.clear();
    }
    this.lastT = t;

    const now = this.ctx.currentTime;
    for (let i = 0; i < HAVOLINE_EVENTS.length; i++) {
      const ev = HAVOLINE_EVENTS[i];
      if (!this.fired.has(ev.id) && ev.time <= t && ev.time >= t - 0.12) {
        this.fired.add(ev.id);
        scheduleHavolineEvent(this.ctx, this.masterGain, ev, now);
      }
    }
  }
}

export async function renderHavolineOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDuration = HAVOLINE_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDuration * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.74;
  master.connect(offline.destination);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const offset = loopIdx * HAVOLINE_DURATION;
    for (let i = 0; i < HAVOLINE_EVENTS.length; i++) {
      const ev = HAVOLINE_EVENTS[i];
      scheduleHavolineEvent(offline, master, ev, offset + ev.time);
    }
  }

  return offline.startRendering();
}
