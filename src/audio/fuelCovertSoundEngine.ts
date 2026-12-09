import { FUEL_COVERT_DURATION } from '../engine/fuelCovertTimeline';

// Tactile studio foley & sub-impact soundscape for Study 37 (13.50s Two-Scene Fuel Covert D694):
//   Scene 1 (0.00–5.65s): Watermark swell, left mag drop rush & heavy landing thud (1.66s),
//                         right mag rise sweep & machined metallic lock click (2.18s), sheen (3.4s)
//   Scene 2 (5.65–13.50s): Left mag drop departure (5.65s), deep cinematic zoom swell into the
//                          full-height Half-Moon macro showcase (5.75–7.30s), soft ambient sub
//                          hum & crystalline sheen during slow detail spin (9.15s), clean exit (12.25s)

function scheduleSubImpact(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  startHz = 132,
  endHz = 34,
  dur = 0.42,
  gainPeak = 0.42,
) {
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startHz, at);
  osc.frequency.exponentialRampToValueAtTime(endHz, at + dur * 0.85);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainPeak, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(g).connect(dest);
  osc.start(at);
  osc.stop(at + dur + 0.03);
}

function scheduleWhoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  dur: number,
  startFreq: number,
  endFreq: number,
  gainPeak = 0.14,
) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.sin((i / len) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const bpf = ctx.createBiquadFilter();
  bpf.type = 'bandpass';
  bpf.Q.setValueAtTime(1.8, at);
  bpf.frequency.setValueAtTime(startFreq, at);
  bpf.frequency.exponentialRampToValueAtTime(endFreq, at + dur);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainPeak, at + dur * 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  src.connect(bpf).connect(g).connect(dest);
  src.start(at);
  src.stop(at + dur + 0.02);
}

function scheduleMetallicLock(ctx: BaseAudioContext, dest: AudioNode, at: number, gainPeak = 0.16) {
  const freqs = [1480, 2960, 4420];
  freqs.forEach((hz, idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(hz, at);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gainPeak / (idx + 1), at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.14 / (idx + 0.5));
    osc.connect(g).connect(dest);
    osc.start(at);
    osc.stop(at + 0.18);
  });
}

function scheduleZoomSwell(ctx: BaseAudioContext, dest: AudioNode, at: number, dur = 1.65) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(42, at);
  osc.frequency.exponentialRampToValueAtTime(84, at + dur * 0.72);
  osc.frequency.exponentialRampToValueAtTime(52, at + dur);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'lowpass';
  lpf.frequency.setValueAtTime(160, at);
  lpf.frequency.exponentialRampToValueAtTime(420, at + dur * 0.75);
  lpf.frequency.exponentialRampToValueAtTime(180, at + dur);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(0.24, at + dur * 0.65);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  osc.connect(lpf).connect(g).connect(dest);
  osc.start(at);
  osc.stop(at + dur + 0.04);
}

function scheduleFuelCovertScore(ctx: BaseAudioContext, dest: AudioNode, baseOffset = 0) {
  const at = (t: number) => baseOffset + t;

  // Scene 1: Watermark + opposing top-drop / bottom-rise
  scheduleWhoosh(ctx, dest, at(0.04), 0.72, 220, 740, 0.09);
  scheduleWhoosh(ctx, dest, at(0.62), 0.95, 1100, 190, 0.15);
  scheduleSubImpact(ctx, dest, at(1.66), 138, 32, 0.48, 0.44);
  scheduleWhoosh(ctx, dest, at(0.95), 1.12, 210, 1180, 0.13);
  scheduleSubImpact(ctx, dest, at(2.16), 96, 38, 0.34, 0.28);
  scheduleMetallicLock(ctx, dest, at(2.18), 0.15);
  scheduleWhoosh(ctx, dest, at(3.4), 0.95, 1800, 3600, 0.045);

  // Scene 2 Transition: Left mag drop departure + colossal Half-Moon macro zoom swell
  scheduleWhoosh(ctx, dest, at(5.65), 0.85, 820, 160, 0.13);
  scheduleZoomSwell(ctx, dest, at(5.72), 1.65);
  scheduleSubImpact(ctx, dest, at(7.25), 88, 36, 0.55, 0.32);

  // Warm studio sub bed across editorial hold + macro spin (2.2s – 12.2s)
  const pad = ctx.createOscillator();
  pad.type = 'sine';
  pad.frequency.setValueAtTime(55, at(2.2));
  pad.frequency.linearRampToValueAtTime(49, at(7.35));
  const padG = ctx.createGain();
  padG.gain.setValueAtTime(0.0001, at(2.2));
  padG.gain.linearRampToValueAtTime(0.11, at(2.9));
  padG.gain.setValueAtTime(0.12, at(11.6));
  padG.gain.exponentialRampToValueAtTime(0.0001, at(12.55));
  pad.connect(padG).connect(dest);
  pad.start(at(2.2));
  pad.stop(at(12.6));

  // Scene 2 macro sheen shimmer + clean exit whoosh
  scheduleWhoosh(ctx, dest, at(9.15), 1.35, 1600, 3400, 0.048);
  scheduleWhoosh(ctx, dest, at(12.25), 1.0, 560, 190, 0.11);
}

export class FuelCovertSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastCycle = -1;
  private triggered = new Set<string>();

  public ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
  }

  public resetCycle() {
    this.triggered.clear();
  }

  public tick(timeSec: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    const cycle = Math.floor(timeSec / FUEL_COVERT_DURATION);
    const localT =
      ((timeSec % FUEL_COVERT_DURATION) + FUEL_COVERT_DURATION) % FUEL_COVERT_DURATION;
    if (cycle !== this.lastCycle) {
      this.lastCycle = cycle;
      this.triggered.clear();
    }

    const now = this.ctx.currentTime;
    const ctx = this.ctx;
    const dest = this.masterGain;
    const fire = (id: string, targetT: number, fn: () => void) => {
      if (localT >= targetT && localT < targetT + 0.14 && !this.triggered.has(id)) {
        this.triggered.add(id);
        fn();
      }
    };

    fire('wm-whoosh', 0.04, () => scheduleWhoosh(ctx, dest, now, 0.72, 220, 740, 0.09));
    fire('left-drop', 0.62, () => scheduleWhoosh(ctx, dest, now, 0.95, 1100, 190, 0.15));
    fire('right-rise', 0.95, () => scheduleWhoosh(ctx, dest, now, 1.12, 210, 1180, 0.13));
    fire('left-land', 1.66, () => scheduleSubImpact(ctx, dest, now, 138, 32, 0.48, 0.44));
    fire('right-lock', 2.16, () => {
      scheduleSubImpact(ctx, dest, now, 96, 38, 0.34, 0.28);
      scheduleMetallicLock(ctx, dest, now + 0.02, 0.15);
    });
    fire('sheen-1', 3.4, () => scheduleWhoosh(ctx, dest, now, 0.95, 1800, 3600, 0.045));
    fire('scene2-zoom', 5.65, () => {
      scheduleWhoosh(ctx, dest, now, 0.85, 820, 160, 0.13);
      scheduleZoomSwell(ctx, dest, now + 0.06, 1.65);
    });
    fire('macro-lock', 7.25, () => scheduleSubImpact(ctx, dest, now, 88, 36, 0.55, 0.32));
    fire('sheen-2', 9.15, () => scheduleWhoosh(ctx, dest, now, 1.35, 1600, 3400, 0.048));
    fire('exit-whoosh', 12.25, () => scheduleWhoosh(ctx, dest, now, 1.0, 560, 190, 0.11));
  }
}

export async function renderFuelCovertOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000,
): Promise<AudioBuffer> {
  const safeLoops = Math.max(1, Math.round(loops));
  const frameCount = Math.ceil(FUEL_COVERT_DURATION * safeLoops * sampleRate);
  const offline = new OfflineAudioContext(2, frameCount, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.88;
  master.connect(offline.destination);
  for (let i = 0; i < safeLoops; i++) {
    scheduleFuelCovertScore(offline, master, i * FUEL_COVERT_DURATION);
  }
  return offline.startRendering();
}
