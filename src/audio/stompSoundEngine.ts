import { STOMP_DURATION } from '../engine/stompTimeline';

type PercEvent = {
  t: number;
  kind: 'stomp' | 'clap' | 'snap' | 'accent' | 'whoosh' | 'drop';
  gain?: number;
};

/**
 * Generates an exact 125 BPM rhythmic stomp, handclap, finger-snap & transition whoosh
 * percussion score locked to every cut and slit transition in the 39.24s opener.
 */
function buildStompScore(): PercEvent[] {
  const events: PercEvent[] = [];
  const beat = 0.48; // 125 BPM (0.48s per quarter beat)

  // Intro swoosh + opening stomp
  events.push({ t: 0.04, kind: 'whoosh', gain: 0.55 });
  events.push({ t: 0.28, kind: 'stomp', gain: 0.9 });
  events.push({ t: 0.64, kind: 'snap', gain: 0.45 });
  events.push({ t: 1.0, kind: 'clap', gain: 0.85 });
  events.push({ t: 1.48, kind: 'stomp', gain: 0.75 });
  events.push({ t: 1.62, kind: 'whoosh', gain: 0.45 });
  events.push({ t: 1.92, kind: 'clap', gain: 0.75 });

  // Main groove 2.30s -> 36.20s
  for (let t = 2.32; t < 36.15; t += beat / 2) {
    const step = Math.round((t - 2.32) / (beat / 2));
    const mod = step % 8;
    // Skip groove slightly during quiet tension pockets
    if (t > 26.25 && t < 27.55) {
      if (mod === 0 || mod === 4) {
        events.push({ t, kind: 'snap', gain: 0.5 });
      }
      continue;
    }
    if (mod === 0) {
      events.push({ t, kind: 'stomp', gain: 0.92 });
    } else if (mod === 2) {
      events.push({ t, kind: 'clap', gain: 0.78 });
    } else if (mod === 3) {
      events.push({ t, kind: 'snap', gain: 0.42 });
    } else if (mod === 4) {
      events.push({ t, kind: 'stomp', gain: 0.84 });
    } else if (mod === 6) {
      events.push({ t, kind: 'clap', gain: 0.85 });
    } else if (mod === 7) {
      events.push({ t, kind: 'snap', gain: 0.36 });
    }
  }

  // Hero transition & visual accent hits locked to exact edit timestamps
  const accents: { t: number; kind: PercEvent['kind']; gain: number }[] = [
    { t: 2.32, kind: 'drop', gain: 0.9 },      // "New" knockout
    { t: 3.2, kind: 'whoosh', gain: 0.5 },     // City reveal
    { t: 4.18, kind: 'accent', gain: 0.75 },   // "Dynamic"
    { t: 5.0, kind: 'drop', gain: 0.95 },      // Violet square "Stomp Opener"
    { t: 6.22, kind: 'clap', gain: 0.85 },     // "LOVE"
    { t: 6.48, kind: 'clap', gain: 0.85 },     // "THE"
    { t: 6.68, kind: 'accent', gain: 0.9 },    // "WORDS."
    { t: 7.36, kind: 'whoosh', gain: 0.55 },   // Portrait wipe
    { t: 8.42, kind: 'whoosh', gain: 0.6 },    // Purple Marina shutters
    { t: 9.48, kind: 'accent', gain: 0.85 },   // Black tag bar slide
    { t: 10.18, kind: 'drop', gain: 1.0 },     // Giant "VIDEO"
    { t: 10.8, kind: 'clap', gain: 0.85 },     // "Rythmic."
    { t: 11.28, kind: 'clap', gain: 0.85 },    // "Amazing."
    { t: 11.56, kind: 'clap', gain: 0.9 },     // "Clean."
    { t: 11.95, kind: 'whoosh', gain: 0.75 },  // Giant marquee rush
    { t: 13.34, kind: 'accent', gain: 0.8 },   // Marquee snap
    { t: 14.08, kind: 'drop', gain: 0.95 },    // Violet "Attention!"
    { t: 14.68, kind: 'accent', gain: 0.85 },  // Lavender "Attention!"
    { t: 15.22, kind: 'drop', gain: 0.9 },     // Neon-X "Attention!"
    { t: 16.38, kind: 'snap', gain: 0.7 },     // "Make" pulse
    { t: 17.2, kind: 'snap', gain: 0.7 },      // "awesome" pulse
    { t: 18.54, kind: 'drop', gain: 0.95 },    // Violet "Typography"
    { t: 18.88, kind: 'whoosh', gain: 0.65 },  // Slit 1 -> "Just"
    { t: 20.02, kind: 'whoosh', gain: 0.65 },  // Slit 2 -> "rhythmic"
    { t: 21.22, kind: 'whoosh', gain: 0.65 },  // Slit 3 -> "motion"
    { t: 22.44, kind: 'whoosh', gain: 0.65 },  // Slit 4 -> "and"
    { t: 23.62, kind: 'drop', gain: 0.95 },    // Slit 5 -> "Music"
    { t: 24.78, kind: 'whoosh', gain: 0.6 },   // Neon club drop
    { t: 26.08, kind: 'whoosh', gain: 0.65 },  // Slit pinch -> "The Future?"
    { t: 27.68, kind: 'drop', gain: 0.95 },    // "CREATE"
    { t: 28.5, kind: 'whoosh', gain: 0.6 },    // Slide -> "Fast and Easy"
    { t: 29.18, kind: 'accent', gain: 0.9 },   // Jump 1
    { t: 29.48, kind: 'drop', gain: 1.0 },     // Jump 2 macro
    { t: 30.0, kind: 'clap', gain: 0.8 },      // "Promo" knockout
    { t: 30.48, kind: 'whoosh', gain: 0.55 },  // Purple wipe
    { t: 31.18, kind: 'accent', gain: 0.85 },  // "Modern"
    { t: 31.98, kind: 'clap', gain: 0.85 },    // "clean"
    { t: 32.64, kind: 'clap', gain: 0.85 },    // "dynamic"
    { t: 33.24, kind: 'drop', gain: 0.95 },    // Slit -> "Design."
    { t: 33.96, kind: 'whoosh', gain: 0.65 },  // Slit -> "buy the best"
    { t: 34.62, kind: 'clap', gain: 0.85 },    // "items"
    { t: 35.46, kind: 'clap', gain: 0.85 },    // "follow us"
    { t: 36.28, kind: 'drop', gain: 1.0 },     // Envato endcard
  ];

  for (const a of accents) events.push(a);
  events.sort((a, b) => a.t - b.t);
  return events;
}

const STOMP_SCORE = buildStompScore();

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.6): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 918273;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buf;
}

function schedulePercEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  ev: PercEvent
) {
  const gScale = ev.gain ?? 0.8;

  if (ev.kind === 'stomp' || ev.kind === 'drop') {
    // Deep wooden studio foot-stomp + sub punch
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = ev.kind === 'drop' ? 148 : 118;
    const endFreq = ev.kind === 'drop' ? 36 : 44;
    osc.frequency.setValueAtTime(startFreq, when);
    osc.frequency.exponentialRampToValueAtTime(endFreq, when + (ev.kind === 'drop' ? 0.24 : 0.14));

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.46 * gScale, when + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + (ev.kind === 'drop' ? 0.34 : 0.18));

    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + 0.36);

    // Subtle wooden thud transient
    const thud = ctx.createBufferSource();
    thud.buffer = noiseBuf;
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'bandpass';
    lpf.frequency.setValueAtTime(240, when);
    lpf.Q.setValueAtTime(1.4, when);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.28 * gScale, when);
    tg.gain.exponentialRampToValueAtTime(0.0001, when + 0.075);
    thud.connect(lpf);
    lpf.connect(tg);
    tg.connect(dest);
    thud.start(when);
    thud.stop(when + 0.09);
    return;
  }

  if (ev.kind === 'clap') {
    // 3 micro-flammed handclap bursts for authentic acoustic stomp-clap energy
    const offsets = [0, 0.011, 0.023];
    for (let i = 0; i < offsets.length; i++) {
      const t0 = when + offsets[i];
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1350 + i * 220, t0);
      bp.Q.setValueAtTime(1.5, t0);
      const gain = ctx.createGain();
      const tail = i === 2 ? 0.14 : 0.032;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime((i === 2 ? 0.28 : 0.2) * gScale, t0 + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + tail);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(dest);
      src.start(t0);
      src.stop(t0 + tail + 0.02);
    }
    return;
  }

  if (ev.kind === 'snap') {
    // Crisp high-frequency finger snap / woodblock click
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2800, when);
    hp.Q.setValueAtTime(3.2, when);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.22 * gScale, when + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    src.start(when);
    src.stop(when + 0.06);
    return;
  }

  if (ev.kind === 'accent') {
    // Punchy metallic rim + tonal click
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, when);
    osc.frequency.exponentialRampToValueAtTime(140, when + 0.065);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.25 * gScale, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.11);
    return;
  }

  if (ev.kind === 'whoosh') {
    // Sweeping filtered air transition
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, when);
    bp.frequency.exponentialRampToValueAtTime(2600, when + 0.11);
    bp.frequency.exponentialRampToValueAtTime(480, when + 0.24);
    bp.Q.setValueAtTime(1.2, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.24 * gScale, when + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.25);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + 0.28);
  }
}

export class StompSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastT = -1;

  private ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.6);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) {
      this.ensureContext();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public resetEvents() {
    this.lastT = -1;
  }

  public update(currentTime: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) {
      this.lastT = currentTime;
      return;
    }
    this.ensureContext();
    if (!this.ctx || !this.masterGain || !this.noiseBuf) return;

    const prev = this.lastT;
    this.lastT = currentTime;
    if (prev < 0 || currentTime < prev) return;
    if (currentTime - prev > 0.2) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < STOMP_SCORE.length; i++) {
      const ev = STOMP_SCORE[i];
      if (ev.t > prev && ev.t <= currentTime) {
        schedulePercEvent(this.ctx, this.masterGain, this.noiseBuf, now + 0.005, ev);
      }
    }
  }
}

export async function renderStompOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = STOMP_DURATION * loops;
  const totalSamples = Math.ceil(totalSec * sampleRate);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.75;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.6);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const offset = loopIdx * STOMP_DURATION;
    for (let i = 0; i < STOMP_SCORE.length; i++) {
      const ev = STOMP_SCORE[i];
      const when = offset + ev.t;
      if (when < totalSec - 0.05) {
        schedulePercEvent(offline, master, noiseBuf, when, ev);
      }
    }
  }

  return offline.startRendering();
}
