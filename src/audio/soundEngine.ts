import { LOOP_DURATION } from '../engine/timeline';

/**
 * Procedural Web Audio API sound design engine synchronized to the 7.167s motion loop:
 * - Act 1 (0.00s - 0.85s): Ethereal sub-bass swell + crystalline shimmer peaking at 0.63s flash
 * - Act 2 (1.65s - 2.22s): Rhythmic glassy micro-clicks synced to "Don't Skip" typing
 * - Act 3 (2.55s): Crisp resonant UI pop chime on pill ignition
 * - Act 4 (4.15s - 4.95s): Deep stereo filtered whoosh riser across macro zoom-out
 * - Act 5 (4.95s - 5.92s): Delicate crystalline keystrokes + serene airy pad chord
 */
export class MotionSoundEngine {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  private master: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private muted = true;
  private forceCapture = false;
  private lastT = -1;
  private firedEvents = new Set<string>();

  public init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.bus = this.ctx.createGain();
      this.bus.gain.value = 1.0;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.45;
      this.bus.connect(this.master);
      this.master.connect(this.ctx.destination);

      this.streamDest = this.ctx.createMediaStreamDestination();
      const captureGain = this.ctx.createGain();
      captureGain.gain.value = 0.55;
      this.bus.connect(captureGain);
      captureGain.connect(this.streamDest);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public getCaptureStream(): MediaStream | null {
    this.init();
    return this.streamDest ? this.streamDest.stream : null;
  }

  public setForceCapture(active: boolean) {
    this.forceCapture = active;
    if (active) {
      this.init();
    }
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (!mute) {
      this.init();
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(mute ? 0 : 0.45, this.ctx.currentTime, 0.03);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public resetEvents() {
    this.firedEvents.clear();
    this.lastT = -1;
  }

  public update(t: number, isPlaying: boolean) {
    if (!isPlaying || (this.muted && !this.forceCapture) || !this.ctx || !this.bus) {
      this.lastT = t;
      return;
    }

    const modT = ((t % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION;
    if (this.lastT > modT + 0.5 || this.lastT < 0) {
      // Loop wrapped or scrubbed backward
      this.firedEvents.clear();
    }

    // Act 1: Swell riser (0.04s)
    this.triggerOnce('act1_swell', modT, 0.04, () => this.playRiser(0.68, 110, 420, 0.16));
    // Act 1: Crimson flash chime (0.62s)
    this.triggerOnce('act1_flash', modT, 0.62, () => this.playChime(880, 0.45, 0.18));

    // Act 2: "Don't Skip" typing clicks (10 glyphs from 1.65s to 2.22s)
    for (let i = 0; i < 10; i++) {
      const hit = 1.65 + i * 0.057;
      this.triggerOnce(`act2_key_${i}`, modT, hit, () => this.playClick(1650 + i * 65, 0.11));
    }

    // Act 3: Pill pop ignition chime (2.55s)
    this.triggerOnce('act3_pill', modT, 2.55, () => {
      this.playChime(587.33, 0.55, 0.22);
      this.playChime(1174.66, 0.42, 0.12);
    });

    // Act 4: Macro sweep cinematic whoosh (4.15s)
    this.triggerOnce('act4_whoosh', modT, 4.15, () => this.playWhoosh(0.95, 0.28));

    // Act 5: Warm ambient shimmer chord (4.85s)
    this.triggerOnce('act5_pad', modT, 4.85, () => this.playShimmerPad(2.15, 0.13));

    // Act 5: "Aesthetic Therapy" crystalline keystrokes (17 glyphs from 4.94s to 5.92s)
    for (let i = 0; i < 17; i++) {
      const hit = 4.94 + i * 0.057;
      this.triggerOnce(`act5_key_${i}`, modT, hit, () => this.playClick(2200 + (i % 5) * 140, 0.075));
    }

    this.lastT = modT;
  }

  private triggerOnce(key: string, currentT: number, targetT: number, fn: () => void) {
    if (this.firedEvents.has(key)) return;
    if (currentT >= targetT && currentT - targetT < 0.14) {
      this.firedEvents.add(key);
      fn();
    }
  }

  private playRiser(duration: number, startFreq: number, endFreq: number, peakGain: number) {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + duration * 0.85);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.15);

    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(now);
    osc.stop(now + duration + 0.18);
  }

  private playChime(freq: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playClick(freq: number, peakGain: number) {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.032);

    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.038);

    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  private playWhoosh(duration: number, peakGain: number) {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.4;
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.exponentialRampToValueAtTime(1950, now + duration * 0.55);
    filter.frequency.exponentialRampToValueAtTime(320, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.bus);
    noise.start(now);
    noise.stop(now + duration + 0.05);
  }

  private playShimmerPad(duration: number, peakGain: number) {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    // Lush major-9th ethereal shimmer chord (D4, A4, E5, F#5)
    const freqs = [293.66, 440.0, 659.25, 739.99];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.bus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      const level = peakGain / (idx + 1.5);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

      osc.connect(gain);
      gain.connect(this.bus);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }
}

/**
 * Deterministically synthesizes the complete stereo audio track offline via
 * OfflineAudioContext so exported videos have exact sample-accurate sync
 * with zero drift or real-time jitter.
 */
export async function renderOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDuration = LOOP_DURATION * loops;
  const totalSamples = Math.ceil(totalDuration * sampleRate);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  const master = offline.createGain();
  master.gain.value = 0.55;
  master.connect(offline.destination);

  const scheduleRiser = (start: number, duration: number, startFreq: number, endFreq: number, peakGain: number) => {
    const osc = offline.createOscillator();
    const gain = offline.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, start);
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
    gain.gain.setValueAtTime(0.0005, start);
    gain.gain.exponentialRampToValueAtTime(peakGain, start + duration * 0.85);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + duration + 0.15);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.18);
  };

  const scheduleChime = (start: number, freq: number, duration: number, peakGain: number) => {
    const osc = offline.createOscillator();
    const gain = offline.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.008, start + duration);
    gain.gain.setValueAtTime(0.0005, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };

  const scheduleClick = (start: number, freq: number, peakGain: number) => {
    const osc = offline.createOscillator();
    const gain = offline.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, start + 0.032);
    gain.gain.setValueAtTime(peakGain, start);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + 0.038);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + 0.045);
  };

  const scheduleWhoosh = (start: number, duration: number, peakGain: number) => {
    const bufLen = Math.floor(sampleRate * duration);
    const buffer = offline.createBuffer(1, bufLen, sampleRate);
    const ch = buffer.getChannelData(0);
    // Deterministic LCG noise so offline render is reproducible
    let seed = 1337;
    for (let i = 0; i < bufLen; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      ch[i] = (seed / 0xffffffff) * 2 - 1;
    }
    const noise = offline.createBufferSource();
    noise.buffer = buffer;

    const filter = offline.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.4;
    filter.frequency.setValueAtTime(140, start);
    filter.frequency.exponentialRampToValueAtTime(1950, start + duration * 0.55);
    filter.frequency.exponentialRampToValueAtTime(320, start + duration);

    const gain = offline.createGain();
    gain.gain.setValueAtTime(0.0005, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start(start);
    noise.stop(start + duration + 0.05);
  };

  const scheduleShimmerPad = (start: number, duration: number, peakGain: number) => {
    const freqs = [293.66, 440.0, 659.25, 739.99];
    freqs.forEach((f, idx) => {
      const osc = offline.createOscillator();
      const gain = offline.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      const level = peakGain / (idx + 1.5);
      gain.gain.setValueAtTime(0.0005, start);
      gain.gain.linearRampToValueAtTime(level, start + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  };

  for (let loop = 0; loop < loops; loop++) {
    const base = loop * LOOP_DURATION;
    scheduleRiser(base + 0.04, 0.68, 110, 420, 0.16);
    scheduleChime(base + 0.62, 880, 0.45, 0.18);

    for (let i = 0; i < 10; i++) {
      scheduleClick(base + 1.65 + i * 0.057, 1650 + i * 65, 0.11);
    }

    scheduleChime(base + 2.55, 587.33, 0.55, 0.22);
    scheduleChime(base + 2.55, 1174.66, 0.42, 0.12);
    scheduleWhoosh(base + 4.15, 0.95, 0.28);
    scheduleShimmerPad(base + 4.85, 2.15, 0.13);

    for (let i = 0; i < 17; i++) {
      scheduleClick(base + 4.94 + i * 0.057, 2200 + (i % 5) * 140, 0.075);
    }
  }

  return offline.startRendering();
}

