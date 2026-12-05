import {
  CLEAN_SEAL_CONTACT_AT,
  CLEAN_SEAL_DURATION,
  CLEAN_SEAL_EXPAND_AT,
  CLEAN_SEAL_LEAD,
  CLEAN_SEAL_LOGO_AT,
  CLEAN_SEAL_MERGE_AT,
  CLEAN_SEAL_SHAPE_AT,
} from '../engine/kdpCleanSealTimeline';

interface SoundEvent {
  id: string;
  time: number;
  kind:
    | 'riser'
    | 'chime'
    | 'key'
    | 'pill'
    | 'click'
    | 'whoosh'
    | 'pad'
    | 'slitOpen'
    | 'slitClose'
    | 'gridTap'
    | 'logoResolve'
    | 'contactTick';
  freq?: number;
  dur?: number;
  gain?: number;
}

function buildCueSheet(): SoundEvent[] {
  const cues: SoundEvent[] = [];

  // ── Opening (0.00s – 9.40s) ──
  cues.push({ id: 'op_riser', time: 0.04, kind: 'riser', freq: 110, dur: 0.62, gain: 0.16 });
  cues.push({ id: 'op_flash', time: 0.62, kind: 'chime', freq: 880, dur: 0.48, gain: 0.18 });

  // "Krugersdorp Painting" light crystalline keystrokes (1.62s..2.24s)
  for (let i = 0; i < 12; i++) {
    cues.push({
      id: `op_name_key_${i}`,
      time: 1.62 + i * 0.052,
      kind: 'key',
      freq: 1580 + (i % 6) * 85,
      gain: 0.08,
    });
  }

  // Pill spring ignition chime
  cues.push({ id: 'op_pill', time: 2.5, kind: 'pill', freq: 587.33, dur: 0.6, gain: 0.2 });

  // Search bar glide-in breath
  cues.push({ id: 'op_bar_whoosh', time: 4.12, kind: 'whoosh', dur: 0.68, gain: 0.19 });

  // Continuous warm ambient harmonic pad bridged across opening -> body!
  cues.push({ id: 'pad_1', time: 4.5, kind: 'pad', dur: 5.6, gain: 0.11 });
  cues.push({ id: 'pad_2', time: 9.2, kind: 'pad', dur: 6.8, gain: 0.1 });
  cues.push({ id: 'pad_3', time: 15.2, kind: 'pad', dur: 6.8, gain: 0.1 });
  cues.push({ id: 'pad_4', time: 21.0, kind: 'pad', dur: 5.2, gain: 0.11 });

  // "Need your roof Painted?" search keystrokes
  for (let i = 0; i < 13; i++) {
    cues.push({
      id: `op_search_key_${i}`,
      time: 4.62 + i * 0.056,
      kind: 'key',
      freq: 2050 + (i % 5) * 130,
      gain: 0.065,
    });
  }

  // Send button tactile click + overlapped spin->expand silk whoosh
  cues.push({ id: 'op_send_click', time: 5.98, kind: 'click', freq: 720, gain: 0.24 });
  cues.push({ id: 'op_spin_whoosh', time: 6.38, kind: 'whoosh', dur: 1.15, gain: 0.26 });

  // Seamless bridge slit into "We clean"
  cues.push({ id: 'op_bridge_slit', time: 8.82, kind: 'slitClose', dur: 0.58, gain: 0.2 });

  // ── Body (9.40s – 26.20s): Velocity-shaped air whooshes + tactile chimes ──
  // We clean slit open
  cues.push({ id: 'b_clean_open', time: CLEAN_SEAL_LEAD + 0.78, kind: 'slitOpen', dur: 0.74, gain: 0.26 });
  // We seal close & open
  cues.push({ id: 'b_seal_close', time: CLEAN_SEAL_LEAD + 3.2, kind: 'slitClose', dur: 0.66, gain: 0.21 });
  cues.push({ id: 'b_seal_open', time: CLEAN_SEAL_LEAD + 4.42, kind: 'slitOpen', dur: 0.74, gain: 0.26 });
  // We paint close & open
  cues.push({ id: 'b_paint_close', time: CLEAN_SEAL_LEAD + 6.55, kind: 'slitClose', dur: 0.65, gain: 0.21 });
  cues.push({ id: 'b_paint_open', time: CLEAN_SEAL_LEAD + 7.76, kind: 'slitOpen', dur: 0.74, gain: 0.26 });

  // Hero drop-in anticipation whoosh + kinetic impact burst as 1 card explodes into 9
  cues.push({ id: 'b_shape', time: CLEAN_SEAL_LEAD + CLEAN_SEAL_SHAPE_AT, kind: 'slitClose', dur: 0.48, gain: 0.22 });
  cues.push({ id: 'b_explode_whoosh', time: CLEAN_SEAL_LEAD + CLEAN_SEAL_EXPAND_AT, kind: 'slitOpen', dur: 0.62, gain: 0.3 });
  cues.push({ id: 'b_explode_pop', time: CLEAN_SEAL_LEAD + CLEAN_SEAL_EXPAND_AT + 0.01, kind: 'click', freq: 340, gain: 0.26 });

  const gridNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66];
  gridNotes.forEach((freq, idx) => {
    cues.push({
      id: `b_grid_${idx}`,
      time: CLEAN_SEAL_LEAD + CLEAN_SEAL_EXPAND_AT + 0.04 + idx * 0.052,
      kind: 'gridTap',
      freq,
      gain: 0.085,
    });
  });

  // Swirling vortex implosion back to 1 card
  cues.push({ id: 'b_merge', time: CLEAN_SEAL_LEAD + CLEAN_SEAL_MERGE_AT + 0.04, kind: 'slitClose', dur: 0.86, gain: 0.26 });

  // Center card catches momentum -> 3D flip + Z-spin -> explosive expand into KDP logo!
  cues.push({ id: 'b_spin_whoosh', time: CLEAN_SEAL_LEAD + 12.82, kind: 'whoosh', dur: 0.96, gain: 0.3 });
  cues.push({ id: 'b_spin_flash', time: CLEAN_SEAL_LEAD + 13.16, kind: 'pill', freq: 587.33, dur: 0.55, gain: 0.18 });

  // Official KDP logo warm harmonic resolve
  cues.push({ id: 'b_logo', time: CLEAN_SEAL_LEAD + CLEAN_SEAL_LOGO_AT - 0.06, kind: 'logoResolve', dur: 2.75, gain: 0.26 });

  // Kinetic glass Contact Dock lift + CTA glint & UI row micro-ticks
  cues.push({
    id: 'b_dock_whoosh',
    time: CLEAN_SEAL_LEAD + CLEAN_SEAL_CONTACT_AT - 0.04,
    kind: 'whoosh',
    dur: 0.52,
    gain: 0.14,
  });
  cues.push({
    id: 'b_contact_cta',
    time: CLEAN_SEAL_LEAD + CLEAN_SEAL_CONTACT_AT + 0.12,
    kind: 'pill',
    freq: 659.25,
    dur: 0.42,
    gain: 0.13,
  });
  cues.push({
    id: 'b_contact_email',
    time: CLEAN_SEAL_LEAD + CLEAN_SEAL_CONTACT_AT + 0.28,
    kind: 'contactTick',
    freq: 987.77,
    gain: 0.075,
  });
  cues.push({
    id: 'b_contact_web',
    time: CLEAN_SEAL_LEAD + CLEAN_SEAL_CONTACT_AT + 0.42,
    kind: 'contactTick',
    freq: 1174.66,
    gain: 0.075,
  });
  cues.push({
    id: 'b_contact_sheen',
    time: CLEAN_SEAL_LEAD + CLEAN_SEAL_CONTACT_AT + 0.72,
    kind: 'chime',
    freq: 1318.51,
    dur: 0.45,
    gain: 0.08,
  });

  return cues;
}

const CUES = buildCueSheet();

/** Transition effects that sit in the music, not a second soundtrack. */
function cuesOverMusic(): SoundEvent[] {
  return CUES.filter((cue) => cue.kind !== 'pad' && cue.kind !== 'logoResolve').map((cue) => {
    if (cue.kind === 'whoosh' || cue.kind === 'slitOpen' || cue.kind === 'slitClose') {
      return { ...cue, gain: (cue.gain ?? 0.2) * 0.82 };
    }
    if (cue.kind === 'key') return { ...cue, gain: (cue.gain ?? 0.07) * 0.65 };
    return cue;
  });
}

/**
 * Music level against the picture. Dips on slits and whooshes so the
 * transition can be heard, opens up on the 9-card hit, then sits back
 * for the contact card.
 */
export function musicBedGain(t: number): number {
  const points: Array<[number, number]> = [
    [0.0, 0.22],
    [0.55, 0.78],
    [3.9, 0.78],
    [4.12, 0.52],
    [4.85, 0.74],
    [5.9, 0.48],
    [7.55, 0.84],
    [8.7, 0.46],
    [9.55, 0.76],
    [10.12, 0.46],
    [10.95, 0.78],
    [12.5, 0.46],
    [13.25, 0.76],
    [13.75, 0.46],
    [14.6, 0.78],
    [15.85, 0.46],
    [16.55, 0.78],
    [17.1, 0.46],
    [17.95, 0.8],
    [19.1, 0.55],
    [19.72, 0.94],
    [20.55, 0.76],
    [21.35, 0.48],
    [22.2, 0.68],
    [23.35, 0.42],
    [26.2, 0.3],
  ];
  const time = Math.max(0, t);
  if (time <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [t0, g0] = points[i - 1];
    const [t1, g1] = points[i];
    if (time <= t1) {
      const u = (time - t0) / (t1 - t0);
      return g0 + (g1 - g0) * u;
    }
  }
  return points[points.length - 1][1];
}

// Shared deterministic pink-noise generator for silky air whooshes
function createPinkNoiseBuffer(ctx: BaseAudioContext, durSec: number, seedStart = 1337): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  let seed = seedStart;
  for (let ch = 0; ch < 2; ch++) {
    const out = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) | 0;
      const white = ((seed >>> 16) / 32768) - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      out[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
    }
  }
  return buf;
}

function scheduleCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  ev: SoundEvent,
  when: number,
  seedOffset = 0
) {
  const gVal = ev.gain ?? 0.2;

  if (ev.kind === 'riser') {
    const dur = ev.dur ?? 0.62;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(ev.freq ?? 110, when);
    osc.frequency.exponentialRampToValueAtTime(440, when + dur);
    g.gain.setValueAtTime(0.0008, when);
    g.gain.exponentialRampToValueAtTime(gVal, when + dur * 0.85);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.14);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.16);
    return;
  }

  if (ev.kind === 'chime' || ev.kind === 'pill' || ev.kind === 'gridTap' || ev.kind === 'contactTick') {
    const dur = ev.dur ?? (ev.kind === 'gridTap' ? 0.28 : ev.kind === 'contactTick' ? 0.2 : 0.48);
    const freq = ev.freq ?? 740;
    const partials = ev.kind === 'pill' ? [1, 2] : [1];
    partials.forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * mult, when);
      osc.frequency.exponentialRampToValueAtTime(freq * mult * 1.006, when + dur);
      g.gain.setValueAtTime(0.0005, when);
      g.gain.linearRampToValueAtTime(gVal / (idx + 1), when + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0005, when + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(when);
      osc.stop(when + dur + 0.03);
    });
    return;
  }

  if (ev.kind === 'key' || ev.kind === 'click') {
    const freq = ev.freq ?? 1600;
    const dur = ev.kind === 'click' ? 0.09 : 0.036;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);
    osc.frequency.exponentialRampToValueAtTime(freq * (ev.kind === 'click' ? 0.22 : 0.45), when + dur);
    g.gain.setValueAtTime(gVal, when);
    g.gain.exponentialRampToValueAtTime(0.0006, when + dur + 0.01);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + dur + 0.02);
    return;
  }

  if (ev.kind === 'whoosh' || ev.kind === 'slitOpen' || ev.kind === 'slitClose') {
    const dur = ev.dur ?? 0.75;
    const src = ctx.createBufferSource();
    src.buffer = createPinkNoiseBuffer(ctx, dur + 0.08, 2903 + seedOffset);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = ev.kind === 'whoosh' ? 2.0 : 2.6;
    if (ev.kind === 'slitClose') {
      bp.frequency.setValueAtTime(1450, when);
      bp.frequency.exponentialRampToValueAtTime(480, when + dur * 0.52);
      bp.frequency.exponentialRampToValueAtTime(190, when + dur);
    } else {
      bp.frequency.setValueAtTime(180, when);
      bp.frequency.exponentialRampToValueAtTime(1650, when + dur * 0.5);
      bp.frequency.exponentialRampToValueAtTime(340, when + dur);
    }

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, when);
    g.gain.linearRampToValueAtTime(gVal, when + dur * 0.48);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.06);

    // Subtle soft warm sub-body underneath slit open/close for physical weight
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(ev.kind === 'slitClose' ? 110 : 88, when + dur * 0.25);
    sub.frequency.exponentialRampToValueAtTime(46, when + dur * 0.88);
    sg.gain.setValueAtTime(0.0005, when);
    sg.gain.linearRampToValueAtTime(gVal * 0.55, when + dur * 0.44);
    sg.gain.exponentialRampToValueAtTime(0.0005, when + dur);
    sub.connect(sg);
    sg.connect(dest);
    sub.start(when);
    sub.stop(when + dur + 0.04);
    return;
  }

  if (ev.kind === 'pad') {
    // Warm low-passed Dmaj9 / Bm7 ambient chord bed bridging the entire film seamlessly
    const dur = ev.dur ?? 6.2;
    const notes = [146.83, 220.0, 293.66, 369.99, 440.0];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, when);
    lp.connect(dest);

    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, when);
      const peak = gVal / (idx * 0.75 + 1.6);
      g.gain.setValueAtTime(0.0004, when);
      g.gain.linearRampToValueAtTime(peak, when + 1.1);
      g.gain.setValueAtTime(peak * 0.88, when + Math.max(1.2, dur - 1.4));
      g.gain.exponentialRampToValueAtTime(0.0004, when + dur);
      osc.connect(g);
      g.connect(lp);
      osc.start(when);
      osc.stop(when + dur + 0.06);
    });
    return;
  }

  if (ev.kind === 'logoResolve') {
    // Lush resonant warm brand-blue resolve chord (D3, A3, F#4, A4, E5) + deep velvet sub
    const dur = ev.dur ?? 2.2;
    const notes = [73.42, 146.83, 220.0, 369.99, 554.37, 659.25];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, when);
    lp.frequency.exponentialRampToValueAtTime(520, when + dur);
    lp.connect(dest);

    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx < 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, when);
      const peak = gVal / (idx * 0.65 + 1.4);
      g.gain.setValueAtTime(0.0005, when);
      g.gain.linearRampToValueAtTime(peak, when + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0005, when + dur);
      osc.connect(g);
      g.connect(lp);
      osc.start(when);
      osc.stop(when + dur + 0.08);
    });
  }
}

export class KdpCleanSealSoundEngine {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private layered = false;
  private lastT = -1;
  private fired = new Set<string>();

  public init() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.bus = this.ctx.createGain();
      this.bus.gain.value = 1.0;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.62;
      this.bus.connect(this.master);
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private outputGain(): number {
    if (this.muted) return 0;
    return this.layered ? 0.5 : 0.62;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (!mute) this.init();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.outputGain(), this.ctx.currentTime, 0.03);
    }
  }

  /** Transition hits only. The music replaces the synth pad and logo chord. */
  public setLayered(layered: boolean) {
    this.layered = layered;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.outputGain(), this.ctx.currentTime, 0.03);
    }
  }

  public resetEvents() {
    this.fired.clear();
    this.lastT = -1;
  }

  public update(t: number, isPlaying: boolean) {
    if (!isPlaying || this.muted || !this.ctx || !this.bus) {
      this.lastT = t;
      return;
    }

    const modT = ((t % CLEAN_SEAL_DURATION) + CLEAN_SEAL_DURATION) % CLEAN_SEAL_DURATION;
    if (this.lastT > modT + 0.5 || this.lastT < 0) {
      this.fired.clear();
    }

    const now = this.ctx.currentTime;
    const cues = this.layered ? cuesOverMusic() : CUES;
    for (let i = 0; i < cues.length; i++) {
      const ev = cues[i];
      if (this.fired.has(ev.id)) continue;
      if (modT >= ev.time && modT - ev.time < 0.14) {
        this.fired.add(ev.id);
        scheduleCue(this.ctx, this.bus, ev, now, i * 37);
      }
    }

    this.lastT = modT;
  }
}

export async function renderKdpCleanSealOfflineAudioBuffer(
  loops: number,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalDuration = CLEAN_SEAL_DURATION * loops;
  const totalSamples = Math.ceil(totalDuration * sampleRate);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

  const master = offline.createGain();
  master.gain.value = 0.78;
  master.connect(offline.destination);

  for (let loop = 0; loop < loops; loop++) {
    const offset = loop * CLEAN_SEAL_DURATION;
    CUES.forEach((ev, idx) => {
      const when = offset + ev.time;
      if (when < totalDuration - 0.02) {
        scheduleCue(offline, master, ev, when, loop * 997 + idx * 37);
      }
    });
  }

  return offline.startRendering();
}

/** Music bed with a transition ride, plus the slit, click, and impact effects. */
export async function renderKdpCleanSealScoredBuffer(
  trackUrl: string,
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const res = await fetch(trackUrl);
  if (!res.ok) throw new Error(`Could not load soundtrack (${res.status})`);
  const arrayBuf = await res.arrayBuffer();

  const totalDuration = CLEAN_SEAL_DURATION * loops;
  const totalSamples = Math.ceil(totalDuration * sampleRate);
  const offline = new OfflineAudioContext(2, totalSamples, sampleRate);
  const decoded = await offline.decodeAudioData(arrayBuf.slice(0));

  const master = offline.createGain();
  master.gain.value = 1;
  master.connect(offline.destination);

  const sfx = offline.createGain();
  sfx.gain.value = 0.5;
  sfx.connect(master);

  const cues = cuesOverMusic();

  for (let loop = 0; loop < loops; loop++) {
    const offset = loop * CLEAN_SEAL_DURATION;
    const music = offline.createGain();
    const steps = Math.ceil(CLEAN_SEAL_DURATION / 0.05);
    for (let i = 0; i <= steps; i++) {
      const local = Math.min(CLEAN_SEAL_DURATION, i * 0.05);
      music.gain.setValueAtTime(musicBedGain(local), offset + local);
    }
    music.connect(master);

    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(music);
    const playDur = Math.min(CLEAN_SEAL_DURATION, Math.max(0.05, decoded.duration));
    src.start(offset, 0, playDur);

    cues.forEach((ev, idx) => {
      const when = offset + ev.time;
      if (when < totalDuration - 0.02) {
        scheduleCue(offline, sfx, ev, when, loop * 997 + idx * 37);
      }
    });
  }

  return offline.startRendering();
}
