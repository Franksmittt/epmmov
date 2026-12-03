import {
  RUNVA13K_CYCLE_START,
  RUNVA13K_DURATION,
  RUNVA13K_ENDCARD_START,
  RUNVA13K_HERO_START,
  RUNVA13K_INCLUDED_ITEMS,
  RUNVA13K_LOGO_START,
  RUNVA13K_MORPH_START,
} from '../engine/runva13kTimeline';

/**
 * Synchronized procedural Web Audio engine for Project 14 (Winch-In Runva 13,000LBS):
 * - 0.00s–7.45s: Exact Aesthetic Therapy sound architecture (riser, flash chime, typing clicks,
 *   orbit pill ignition, macro whoosh, major-9th shimmer pad, "13000lbs?" clicks, tactile Send click)
 * - 7.45s–11.20s: Crisp horizontal split impact + grounded sub touchdown for the hero Runva winch
 * - 11.20s–18.60s: 4 restrained Oxygo-inspired crystalline metallic studio chimes synced to each item glide
 * - 18.60s–21.50s: 5-column curtain whoosh + warm low brand lockup chord
 */
export class Runva13kSoundEngine {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private lastT = -1;
  private firedEvents = new Set<string>();

  public init() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.bus = this.ctx.createGain();
      this.bus.gain.value = 1.0;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.45;
      this.bus.connect(this.master);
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
      this.master.gain.setTargetAtTime(mute ? 0 : 0.45, this.ctx.currentTime, 0.03);
    }
  }

  public resetEvents() {
    this.firedEvents.clear();
    this.lastT = -1;
  }

  public update(t: number, isPlaying: boolean) {
    if (!isPlaying || this.muted || !this.ctx || !this.bus) {
      this.lastT = t;
      return;
    }

    const modT = ((t % RUNVA13K_DURATION) + RUNVA13K_DURATION) % RUNVA13K_DURATION;
    if (this.lastT > modT + 0.5 || this.lastT < 0) {
      this.firedEvents.clear();
    }

    // Act 1: Swell riser + prism flash
    this.triggerOnce('act1_swell', modT, 0.04, () => this.playRiser(0.66, 110, 420, 0.16));
    this.triggerOnce('act1_flash', modT, 0.62, () => this.playChime(880, 0.45, 0.18));

    // Act 2: "Looking for a Winch?" typing clicks (14 light clicks across 1.64s..2.28s)
    for (let i = 0; i < 14; i++) {
      const hit = 1.64 + i * 0.045;
      this.triggerOnce(`act2_key_${i}`, modT, hit, () => this.playClick(1620 + (i % 6) * 85, 0.095));
    }

    // Act 3: Orbiting pill pop chime
    this.triggerOnce('act3_pill', modT, 2.55, () => {
      this.playChime(587.33, 0.55, 0.22);
      this.playChime(1174.66, 0.42, 0.12);
    });

    // Act 4: Macro sweep whoosh + shimmer pad + "13000lbs?" clicks + Send click
    this.triggerOnce('act4_whoosh', modT, 4.15, () => this.playWhoosh(0.92, 0.26));
    this.triggerOnce('act4_pad', modT, 4.85, () => this.playShimmerPad(2.3, 0.13));
    for (let i = 0; i < 9; i++) {
      const hit = 4.94 + i * 0.072;
      this.triggerOnce(`act4_key_${i}`, modT, hit, () => this.playClick(2180 + (i % 4) * 140, 0.085));
    }
    this.triggerOnce('act4_send_click', modT, 7.18, () => {
      this.playClick(1120, 0.24);
      this.playChime(987.77, 0.34, 0.16);
    });

    // Act 5: Center-slit split reveal + grounded hero winch touchdown
    this.triggerOnce('act5_split', modT, RUNVA13K_HERO_START, () => {
      this.playWhoosh(0.42, 0.28);
      this.playSubImpact(92, 42, 0.48, 0.3);
    });

    // Act 6: 4 What's Included crystalline studio glides
    RUNVA13K_INCLUDED_ITEMS.forEach((item, idx) => {
      this.triggerOnce(`inc_${idx}`, modT, item.start + 0.04, () => {
        this.playStudioGlassChime(idx);
      });
    });

    // Act 6 (18.60–23.60s): Runva Kinetic Logo Reveal cues (WEAVE + ARDV)
    this.triggerOnce('logo_flash', modT, RUNVA13K_LOGO_START + 0.01, () => {
      this.playClick(2900, 0.22);
      this.playWhoosh(0.38, 0.16);
    });
    this.triggerOnce('logo_boom1', modT, RUNVA13K_LOGO_START + 0.56, () => {
      this.playSubImpact(136, 38, 0.42, 0.34);
    });
    this.triggerOnce('logo_plunge', modT, RUNVA13K_LOGO_START + 1.16, () => {
      this.playWhoosh(0.24, 0.26);
    });
    this.triggerOnce('logo_strobe1', modT, RUNVA13K_LOGO_START + 1.4, () => {
      this.playSubImpact(148, 36, 0.44, 0.38);
      this.playClick(2150, 0.24);
    });
    this.triggerOnce('logo_strobe2', modT, RUNVA13K_LOGO_START + 1.53, () => {
      this.playClick(2450, 0.24);
    });
    this.triggerOnce('logo_snap', modT, RUNVA13K_LOGO_START + 2.15, () => {
      this.playClick(1520, 0.18);
      this.playSubImpact(96, 44, 0.2, 0.2);
    });
    this.triggerOnce('logo_streak', modT, RUNVA13K_LOGO_START + 2.92, () => {
      this.playWhoosh(0.22, 0.28);
    });
    this.triggerOnce('logo_glitch', modT, RUNVA13K_LOGO_START + 3.13, () => {
      this.playSubImpact(160, 34, 0.5, 0.42);
      this.playClick(2650, 0.26);
    });
    this.triggerOnce('logo_glitch2', modT, RUNVA13K_LOGO_START + 3.36, () => {
      this.playClick(1780, 0.18);
    });
    this.triggerOnce('logo_lock', modT, RUNVA13K_LOGO_START + 3.57, () => {
      this.playSubImpact(128, 38, 0.55, 0.36);
      this.playChime(440, 0.85, 0.14);
      this.playChime(659.25, 0.78, 0.1);
    });

    // Act 7 (23.60–24.66s): WEAVE Reverse Slice-Collapse & R Zoom -> 7-Blade Center-Out Wipe
    this.triggerOnce('exit_glitch1', modT, RUNVA13K_MORPH_START + 0.02, () => {
      this.playClick(2400, 0.24);
    });
    this.triggerOnce('exit_glitch2', modT, RUNVA13K_MORPH_START + 0.18, () => {
      this.playClick(1750, 0.22);
      this.playSubImpact(118, 42, 0.26, 0.28);
    });
    this.triggerOnce('exit_zoom', modT, RUNVA13K_MORPH_START + 0.28, () => {
      this.playWhoosh(0.32, 0.30);
    });

    // Act 8 (24.18–27.60s): Symmetrical 7-Blade Center-Out Reveal -> Flat Light Winch-In Endcard Lockup
    this.triggerOnce('endcard_blades', modT, RUNVA13K_ENDCARD_START, () => {
      this.playClick(3100, 0.26);
      this.playWhoosh(0.42, 0.26);
      this.playChime(587.33, 0.62, 0.18);
      this.playChime(880, 0.56, 0.12);
      this.playSubImpact(86, 40, 0.52, 0.28);
    });
    this.triggerOnce('endcard_chord', modT, RUNVA13K_ENDCARD_START + 0.22, () => {
      this.playShimmerPad(2.6, 0.14);
    });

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
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(1900, now + duration * 0.52);
    filter.frequency.exponentialRampToValueAtTime(300, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + duration * 0.42);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.bus);
    noise.start(now);
    noise.stop(now + duration + 0.05);
  }

  private playSubImpact(startFreq: number, endFreq: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  private playStudioGlassChime(stepIdx: number) {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const pitchMult = 1 + stepIdx * 0.06;
    const harmonics = [
      { f: 1480 * pitchMult, g: 0.07 },
      { f: 2960 * pitchMult, g: 0.05 },
      { f: 4440 * pitchMult, g: 0.028 },
    ];
    for (const h of harmonics) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(h.f, now);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(h.g, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.48);
      osc.connect(gain);
      gain.connect(this.bus);
      osc.start(now);
      osc.stop(now + 0.52);
    }
    this.playSubImpact(115, 58, 0.2, 0.14);
  }

  private playShimmerPad(duration: number, peakGain: number) {
    if (!this.ctx || !this.bus) return;
    const now = this.ctx.currentTime;
    const freqs = [293.66, 440.0, 659.25, 739.99];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.bus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      const level = peakGain / (idx + 1.5);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.42);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
      osc.connect(gain);
      gain.connect(this.bus);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }
}

export async function renderRunva13kOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDuration = RUNVA13K_DURATION * loops;
  const totalSamples = Math.ceil(totalDuration * sampleRate);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  const master = offline.createGain();
  master.gain.value = 0.55;
  master.connect(offline.destination);

  const scheduleRiser = (
    start: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    peakGain: number
  ) => {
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

  const scheduleSub = (
    start: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    peakGain: number
  ) => {
    const osc = offline.createOscillator();
    const gain = offline.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, start);
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
    gain.gain.setValueAtTime(0.0005, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.04);
  };

  const scheduleWhoosh = (start: number, duration: number, peakGain: number) => {
    const bufLen = Math.floor(sampleRate * duration);
    const buffer = offline.createBuffer(1, bufLen, sampleRate);
    const ch = buffer.getChannelData(0);
    let seed = 4242;
    for (let i = 0; i < bufLen; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      ch[i] = (seed / 0xffffffff) * 2 - 1;
    }
    const noise = offline.createBufferSource();
    noise.buffer = buffer;
    const filter = offline.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(160, start);
    filter.frequency.exponentialRampToValueAtTime(1900, start + duration * 0.52);
    filter.frequency.exponentialRampToValueAtTime(300, start + duration);
    const gain = offline.createGain();
    gain.gain.setValueAtTime(0.0005, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + duration * 0.42);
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
      gain.gain.linearRampToValueAtTime(level, start + 0.42);
      gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  };

  for (let loop = 0; loop < loops; loop++) {
    const base = loop * RUNVA13K_DURATION;

    scheduleRiser(base + 0.04, 0.66, 110, 420, 0.16);
    scheduleChime(base + 0.62, 880, 0.45, 0.18);

    for (let i = 0; i < 14; i++) {
      scheduleClick(base + 1.64 + i * 0.045, 1620 + (i % 6) * 85, 0.095);
    }

    scheduleChime(base + 2.55, 587.33, 0.55, 0.22);
    scheduleChime(base + 2.55, 1174.66, 0.42, 0.12);

    scheduleWhoosh(base + 4.15, 0.92, 0.26);
    scheduleShimmerPad(base + 4.85, 2.3, 0.13);

    for (let i = 0; i < 9; i++) {
      scheduleClick(base + 4.94 + i * 0.072, 2180 + (i % 4) * 140, 0.085);
    }

    scheduleClick(base + 7.18, 1120, 0.24);
    scheduleChime(base + 7.18, 987.77, 0.34, 0.16);

    scheduleWhoosh(base + RUNVA13K_HERO_START, 0.42, 0.28);
    scheduleSub(base + RUNVA13K_HERO_START, 92, 42, 0.48, 0.3);

    RUNVA13K_INCLUDED_ITEMS.forEach((item, idx) => {
      const t = base + item.start + 0.04;
      const pitchMult = 1 + idx * 0.06;
      const harms = [
        { f: 1480 * pitchMult, g: 0.07 },
        { f: 2960 * pitchMult, g: 0.05 },
        { f: 4440 * pitchMult, g: 0.028 },
      ];
      for (const h of harms) {
        const osc = offline.createOscillator();
        const gain = offline.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(h.f, t);
        gain.gain.setValueAtTime(0.0005, t);
        gain.gain.linearRampToValueAtTime(h.g, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.48);
        osc.connect(gain);
        gain.connect(master);
        osc.start(t);
        osc.stop(t + 0.52);
      }
      scheduleSub(t, 115, 58, 0.2, 0.14);
    });

    // Act 6: Runva Kinetic Logo Reveal offline cues
    const ls = base + RUNVA13K_LOGO_START;
    scheduleClick(ls + 0.01, 2900, 0.22);
    scheduleWhoosh(ls + 0.01, 0.38, 0.16);
    scheduleSub(ls + 0.56, 136, 38, 0.42, 0.34);
    scheduleWhoosh(ls + 1.16, 0.24, 0.26);
    scheduleSub(ls + 1.4, 148, 36, 0.44, 0.38);
    scheduleClick(ls + 1.4, 2150, 0.24);
    scheduleClick(ls + 1.53, 2450, 0.24);
    scheduleClick(ls + 2.15, 1520, 0.18);
    scheduleSub(ls + 2.15, 96, 44, 0.2, 0.2);
    scheduleWhoosh(ls + 2.92, 0.22, 0.28);
    scheduleSub(ls + 3.13, 160, 34, 0.5, 0.42);
    scheduleClick(ls + 3.13, 2650, 0.26);
    scheduleClick(ls + 3.36, 1780, 0.18);
    scheduleSub(ls + 3.57, 128, 38, 0.55, 0.36);
    scheduleChime(ls + 3.57, 440, 0.85, 0.14);
    scheduleChime(ls + 3.57, 659.25, 0.78, 0.1);

    // Act 7: WEAVE Reverse Slice-Collapse & R Zoom offline cues
    const ms = base + RUNVA13K_MORPH_START;
    scheduleClick(ms + 0.02, 2400, 0.24);
    scheduleClick(ms + 0.18, 1750, 0.22);
    scheduleSub(ms + 0.18, 118, 42, 0.26, 0.28);
    scheduleWhoosh(ms + 0.28, 0.32, 0.30);

    // Act 8: Symmetrical 7-Blade Center-Out Wipe & Light Winch-In Endcard Lockup
    scheduleClick(base + RUNVA13K_ENDCARD_START, 3100, 0.26);
    scheduleWhoosh(base + RUNVA13K_ENDCARD_START, 0.42, 0.26);
    scheduleChime(base + RUNVA13K_ENDCARD_START, 587.33, 0.62, 0.18);
    scheduleChime(base + RUNVA13K_ENDCARD_START, 880, 0.56, 0.12);
    scheduleSub(base + RUNVA13K_ENDCARD_START, 86, 40, 0.52, 0.28);
    scheduleShimmerPad(base + RUNVA13K_ENDCARD_START + 0.22, 2.6, 0.14);
  }

  // Silence unused import warning if cycle start constant is referenced
  void RUNVA13K_CYCLE_START;

  return offline.startRendering();
}
