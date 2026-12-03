import { WAGTAIL_DURATION } from '../engine/wagtailTimeline';

/**
 * High-Octane 128 BPM Hybrid Electro-Rock / Action Soundtrack for Boesman LC79: Full House Build
 *
 * Engineered with real Web Audio DSP mastering:
 * - Warm bus waveshaper saturation + DynamicsCompressorNode glue
 * - Driving D-Minor progression (Dm -> Bb -> F -> C / Gm -> A)
 * - Punchy layered kick, cracking snare + clap, 16th-note electro/trap hats
 * - Distorted Reese/sawtooth octave bassline + sidechain-pumped supersaw power chords
 * - Energetic staccato lead riff + climbing 16th synth arp in Peak Drop 2
 * - Frame-accurate risers, whip-pans, center-slit zips, and V8 sub-drops synced to all 8 acts
 */

interface BoesmanCue {
  time: number;
  kind: 'ignition' | 'whoosh' | 'slam' | 'riser' | 'slit' | 'whip' | 'click' | 'outroChord';
  pitch?: number;
  gain?: number;
  dur?: number;
}

const BOESMAN_SFX_CUES: BoesmanCue[] = [
  { time: 0.04, kind: 'ignition', pitch: 73.42, gain: 0.38, dur: 1.45 }, // V8 D2 sub growl
  { time: 0.66, kind: 'whoosh', pitch: 1200, gain: 0.28 }, // White polarity wipe
  { time: 1.55, kind: 'riser', pitch: 1800, gain: 0.22, dur: 0.56 }, // Build into Act 02
  { time: 2.10, kind: 'slam', pitch: 130, gain: 0.42 }, // Cut to LC79 obsidian
  { time: 3.22, kind: 'whoosh', pitch: 1350, gain: 0.24 }, // BOESMAN marquee entry
  { time: 4.35, kind: 'riser', pitch: 2600, gain: 0.28, dur: 0.90 }, // Huge pre-drop riser
  { time: 5.26, kind: 'slam', pitch: 165, gain: 0.52 }, // DROP 1: BUILT. impact
  { time: 6.38, kind: 'click', pitch: 1600, gain: 0.18 }, // Tunnel step 1
  { time: 6.58, kind: 'click', pitch: 1950, gain: 0.18 }, // Tunnel step 2
  { time: 6.78, kind: 'click', pitch: 2300, gain: 0.18 }, // Tunnel step 3
  { time: 7.56, kind: 'whoosh', pitch: 980, gain: 0.28 }, // Act 03 rise
  { time: 8.38, kind: 'whoosh', pitch: 780, gain: 0.26 }, // 3x2 grid pull-back
  { time: 9.80, kind: 'slam', pitch: 150, gain: 0.48 }, // Red LAND CRUISER slam
  { time: 11.20, kind: 'whoosh', pitch: 1450, gain: 0.26 }, // White polarity drop
  { time: 12.32, kind: 'slam', pitch: 120, gain: 0.42 }, // #BOESMAN79 half-time drop
  { time: 15.10, kind: 'slam', pitch: 140, gain: 0.44 }, // CUSTOM letterbox punch
  { time: 16.38, kind: 'slam', pitch: 175, gain: 0.50 }, // Black 4X4 smash cut
  { time: 17.18, kind: 'slam', pitch: 195, gain: 0.56 }, // Colossal Red 4X4 smash
  { time: 17.78, kind: 'slit', pitch: 1900, gain: 0.36 }, // Center-slit DROP 2: OFFROAD
  { time: 19.65, kind: 'whoosh', pitch: 1200, gain: 0.24 }, // 4-col gallery slide
  { time: 21.05, kind: 'whoosh', pitch: 940, gain: 0.24 }, // 3-col vertical conveyor
  { time: 22.54, kind: 'slam', pitch: 160, gain: 0.48 }, // Red EXTREME impact
  { time: 24.18, kind: 'whoosh', pitch: 1350, gain: 0.28 }, // OVERLAND sweep
  { time: 26.36, kind: 'whoosh', pitch: 1080, gain: 0.24 }, // #BOESMAN79 strip
  { time: 28.90, kind: 'riser', pitch: 2800, gain: 0.30, dur: 1.45 }, // Canyon rush build-up
  { time: 30.42, kind: 'whoosh', pitch: 1600, gain: 0.24 }, // TOUGH knockout breath
  { time: 30.92, kind: 'slam', pitch: 170, gain: 0.52 }, // TOUGH reveal drop
  { time: 32.35, kind: 'whoosh', pitch: 760, gain: 0.26 }, // 3x3 masonry zoom-out
  { time: 33.82, kind: 'whoosh', pitch: 1450, gain: 0.28 }, // Dive into CRUISER
  { time: 35.56, kind: 'slam', pitch: 150, gain: 0.42 }, // CUSTOM BUILT stack
  { time: 38.15, kind: 'click', pitch: 1850, gain: 0.20 }, // V8 lock
  { time: 39.38, kind: 'slam', pitch: 175, gain: 0.50 }, // Red BUILT BY slam
  { time: 40.42, kind: 'whoosh', pitch: 1400, gain: 0.26 }, // ABSOLUTE | photo | OFFROAD
  { time: 41.72, kind: 'slam', pitch: 138, gain: 0.44 }, // Dark polarity drop
  { time: 42.86, kind: 'whip', pitch: 1700, gain: 0.32 }, // Whip cut 1
  { time: 43.36, kind: 'whip', pitch: 2050, gain: 0.32 }, // Whip cut 2
  { time: 43.78, kind: 'whip', pitch: 2400, gain: 0.34 }, // Whip cut 3
  { time: 44.20, kind: 'slam', pitch: 165, gain: 0.52 }, // Red FOLLOW US climax hit
  { time: 45.10, kind: 'slit', pitch: 1350, gain: 0.36 }, // Center-slit AOR logo reveal
  { time: 45.32, kind: 'outroChord', pitch: 146.83, gain: 0.38, dur: 3.4 }, // Epic D-minor resolve
];

// Energetic 128 BPM engine
const BPM = 128;
const BEAT = 60 / BPM; // 0.46875s
const STEP16 = BEAT / 4; // 0.1171875s

// D Minor heroic driving progression: Dm -> Bb -> F -> C (bars 0..3), then Dm -> Bb -> Gm -> A (bars 4..7)
const BASS_ROOTS = [
  73.42, // D2
  58.27, // Bb1
  87.31, // F2
  65.41, // C2
  73.42, // D2
  58.27, // Bb1
  49.00, // G1
  55.00, // A1
];

const POWER_CHORDS: number[][] = [
  [146.83, 220.0, 293.66, 349.23, 440.0], // Dm
  [116.54, 174.61, 233.08, 293.66, 349.23], // Bb
  [174.61, 220.0, 261.63, 349.23, 440.0], // F
  [130.81, 196.0, 261.63, 329.63, 392.0], // C
  [146.83, 220.0, 293.66, 349.23, 440.0], // Dm
  [116.54, 174.61, 233.08, 293.66, 349.23], // Bb
  [196.0, 233.08, 293.66, 392.0, 466.16], // Gm
  [110.0, 164.81, 220.0, 277.18, 329.63], // A
];

// Punchy D-Minor pentatonic hook riff (16 steps per bar, 0 = rest)
const LEAD_RIFF_A = [
  587.33, 0, 587.33, 659.25, 0, 698.46, 0, 587.33,
  523.25, 0, 587.33, 0, 440.0, 0, 523.25, 0,
];

const LEAD_RIFF_B = [
  880.0, 0, 783.99, 698.46, 0, 659.25, 587.33, 0,
  698.46, 0, 659.25, 0, 587.33, 523.25, 440.0, 0,
];

// Driving 16th-note arpeggio pattern (D minor / F / Bb / C)
const ARP_PATTERNS: number[][] = [
  [293.66, 349.23, 440.0, 587.33], // Dm
  [233.08, 293.66, 349.23, 466.16], // Bb
  [261.63, 349.23, 440.0, 523.25], // F
  [261.63, 329.63, 392.0, 523.25], // C
  [293.66, 349.23, 440.0, 587.33], // Dm
  [233.08, 293.66, 349.23, 466.16], // Bb
  [293.66, 392.0, 466.16, 587.33], // Gm
  [277.18, 329.63, 440.0, 554.37], // A
];

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 1.6): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 42079;
  for (let i = 0; i < len; i++) {
    seed = (seed * 16807) % 2147483647;
    data[i] = seed / 1073741823.5 - 1;
  }
  return buf;
}

function createSaturationCurve(amount = 18): Float32Array<ArrayBuffer> {
  const n = 2048;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  const deg = Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

function createMasterBus(ctx: BaseAudioContext, initialGain: number): {
  input: AudioNode;
  masterGain: GainNode;
} {
  const shaper = ctx.createWaveShaper();
  shaper.curve = createSaturationCurve(10);
  shaper.oversample = '2x';

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 12;
  comp.ratio.value = 5.5;
  comp.attack.value = 0.004;
  comp.release.value = 0.14;

  const masterGain = ctx.createGain();
  masterGain.gain.value = initialGain;

  shaper.connect(comp).connect(masterGain).connect(ctx.destination);
  return { input: shaper, masterGain };
}

function schedulePunchKick(ctx: BaseAudioContext, dest: AudioNode, at: number, gainAmt: number) {
  // Deep punchy transient + tight 48Hz body
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(175, at);
  osc.frequency.exponentialRampToValueAtTime(52, at + 0.055);
  osc.frequency.exponentialRampToValueAtTime(36, at + 0.21);

  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainAmt, at + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.23);

  osc.connect(g).connect(dest);
  osc.start(at);
  osc.stop(at + 0.25);

  // Crisp beater click for modern EDM/rock cut-through on laptop/phone speakers
  const click = ctx.createOscillator();
  const cg = ctx.createGain();
  click.type = 'triangle';
  click.frequency.setValueAtTime(1800, at);
  click.frequency.exponentialRampToValueAtTime(180, at + 0.018);
  cg.gain.setValueAtTime(gainAmt * 0.34, at);
  cg.gain.exponentialRampToValueAtTime(0.0001, at + 0.022);
  click.connect(cg).connect(dest);
  click.start(at);
  click.stop(at + 0.028);
}

function scheduleCrackSnare(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  at: number,
  gainAmt: number,
  big = false
) {
  // Bright noise crack + layered clap snap
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(1250, at);
  const bp = ctx.createBiquadFilter();
  bp.type = 'peaking';
  bp.frequency.setValueAtTime(2800, at);
  bp.gain.setValueAtTime(5, at);

  const g = ctx.createGain();
  const dur = big ? 0.21 : 0.14;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainAmt, at + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);

  src.connect(hp).connect(bp).connect(g).connect(dest);
  src.start(at);
  src.stop(at + dur + 0.02);

  // Punchy 220Hz drum body
  const body = ctx.createOscillator();
  const bg = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(240, at);
  body.frequency.exponentialRampToValueAtTime(125, at + 0.055);
  bg.gain.setValueAtTime(gainAmt * 0.65, at);
  bg.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
  body.connect(bg).connect(dest);
  body.start(at);
  body.stop(at + 0.1);
}

function scheduleEnergyHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  at: number,
  gainAmt: number,
  open = false
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(open ? 6800 : 8400, at);

  const g = ctx.createGain();
  const dur = open ? 0.14 : 0.036;
  g.gain.setValueAtTime(gainAmt, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(hp).connect(g).connect(dest);
  src.start(at);
  src.stop(at + dur + 0.02);
}

function scheduleDrivingBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  at: number,
  dur: number,
  gainAmt: number,
  grit = 1.0
) {
  // Dual detuned sawtooth + pure sub layer through resonant lowpass envelope
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.setValueAtTime(3.2 * grit, at);
  lp.frequency.setValueAtTime(1600 * grit, at);
  lp.frequency.exponentialRampToValueAtTime(240, at + dur * 0.9);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainAmt, at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  lp.connect(g).connect(dest);

  for (const detune of [-7, 7]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, at);
    osc.detune.setValueAtTime(detune, at);
    osc.connect(lp);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }

  // Clean sub reinforcement
  const sub = ctx.createOscillator();
  const sg = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(freq, at);
  sg.gain.setValueAtTime(0.0001, at);
  sg.gain.linearRampToValueAtTime(gainAmt * 0.72, at + 0.008);
  sg.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  sub.connect(sg).connect(dest);
  sub.start(at);
  sub.stop(at + dur + 0.02);
}

function scheduleSupersawStab(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freqs: number[],
  at: number,
  dur: number,
  gainAmt: number
) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.setValueAtTime(1.6, at);
  lp.frequency.setValueAtTime(520, at);
  lp.frequency.exponentialRampToValueAtTime(4600, at + 0.045);
  lp.frequency.exponentialRampToValueAtTime(1400, at + dur);

  const g = ctx.createGain();
  const perVoice = gainAmt / Math.sqrt(freqs.length * 2);
  // Subtle sidechain pump bloom
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(perVoice * 0.35, at + 0.015);
  g.gain.linearRampToValueAtTime(perVoice, at + 0.065);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  lp.connect(g).connect(dest);

  for (const f of freqs) {
    for (const det of [-9, 9]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, at);
      osc.detune.setValueAtTime(det, at);
      osc.connect(lp);
      osc.start(at);
      osc.stop(at + dur + 0.03);
    }
  }
}

function scheduleLeadPluck(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  at: number,
  dur: number,
  gainAmt: number
) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.setValueAtTime(2.6, at);
  lp.frequency.setValueAtTime(5400, at);
  lp.frequency.exponentialRampToValueAtTime(1150, at + dur);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gainAmt, at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  lp.connect(g).connect(dest);

  for (const [type, det] of [
    ['sawtooth', -6],
    ['square', 6],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    osc.detune.setValueAtTime(det, at);
    osc.connect(lp);
    osc.start(at);
    osc.stop(at + dur + 0.02);
  }
}

function scheduleBoesmanCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  cue: BoesmanCue,
  at: number
) {
  const gainAmt = cue.gain ?? 0.3;
  if (cue.kind === 'ignition') {
    // Low V8-inspired growling rev-up sweep into beat 1
    const dur = cue.dur ?? 1.4;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(3.5, at);
    lp.frequency.setValueAtTime(180, at);
    lp.frequency.exponentialRampToValueAtTime(1400, at + dur * 0.65);
    lp.frequency.exponentialRampToValueAtTime(320, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gainAmt, at + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    lp.connect(g).connect(dest);

    const base = cue.pitch ?? 73.42;
    for (const mult of [0.5, 1, 1.5]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base * mult * 0.85, at);
      osc.frequency.exponentialRampToValueAtTime(base * mult * 1.12, at + dur * 0.55);
      osc.frequency.exponentialRampToValueAtTime(base * mult, at + dur);
      osc.connect(lp);
      osc.start(at);
      osc.stop(at + dur + 0.04);
    }
  } else if (cue.kind === 'riser') {
    const dur = cue.dur ?? 0.8;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(2.6, at);
    bp.frequency.setValueAtTime(260, at);
    bp.frequency.exponentialRampToValueAtTime(cue.pitch ?? 2800, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gainAmt, at + dur * 0.94);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.02);
    src.connect(bp).connect(g).connect(dest);
    src.start(at);
    src.stop(at + dur + 0.04);

    // Rising pitch synth siren tail
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(146.83, at);
    osc.frequency.exponentialRampToValueAtTime(587.33, at + dur);
    og.gain.setValueAtTime(0.0001, at);
    og.gain.exponentialRampToValueAtTime(gainAmt * 0.35, at + dur * 0.92);
    og.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.02);
    osc.connect(og).connect(dest);
    osc.start(at);
    osc.stop(at + dur + 0.04);
  } else if (cue.kind === 'whoosh' || cue.kind === 'whip' || cue.kind === 'slit') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(cue.kind === 'slit' ? 3.2 : 1.5, at);
    const startF = cue.kind === 'whip' ? 3200 : 340;
    const endF = cue.kind === 'whip' ? 520 : cue.pitch ?? 1400;
    const dur = cue.kind === 'whip' ? 0.14 : cue.kind === 'slit' ? 0.32 : 0.24;
    bp.frequency.setValueAtTime(startF, at);
    bp.frequency.exponentialRampToValueAtTime(endF, at + dur * 0.72);
    bp.frequency.exponentialRampToValueAtTime(240, at + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(gainAmt, at + dur * 0.32);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(bp).connect(g).connect(dest);
    src.start(at);
    src.stop(at + dur + 0.03);
  } else if (cue.kind === 'slam') {
    schedulePunchKick(ctx, dest, at, gainAmt);
    // Heavy sub-drop boom
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(92, at);
    sub.frequency.exponentialRampToValueAtTime(34, at + 0.42);
    sg.gain.setValueAtTime(gainAmt * 0.65, at);
    sg.gain.exponentialRampToValueAtTime(0.0001, at + 0.46);
    sub.connect(sg).connect(dest);
    sub.start(at);
    sub.stop(at + 0.48);

    // Metallic crash transient
    scheduleEnergyHat(ctx, dest, noiseBuf, at, gainAmt * 0.4, true);
  } else if (cue.kind === 'click') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(cue.pitch ?? 1600, at);
    osc.frequency.exponentialRampToValueAtTime(480, at + 0.028);
    g.gain.setValueAtTime(gainAmt * 0.6, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.036);
    osc.connect(g).connect(dest);
    osc.start(at);
    osc.stop(at + 0.045);
  } else if (cue.kind === 'outroChord') {
    const dur = cue.dur ?? 3.2;
    scheduleSupersawStab(ctx, dest, POWER_CHORDS[0], at, dur, gainAmt);
    scheduleDrivingBass(ctx, dest, 73.42, at, dur * 0.9, gainAmt * 0.7, 0.7);
  }
}

function scheduleBeatStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  step: number,
  stTime: number,
  at: number
) {
  if (stTime < 2.10 || stTime > 45.10) return;

  const bar = Math.floor(step / 16) % 8;
  const pos = step % 16;

  // Section energy map calibrated directly to Boesman LC79 8-act visual storyboard
  const isBuildIntro = stTime < 5.26;
  const isHalfTimeBreakdown = stTime >= 12.32 && stTime < 17.78;
  const isKnockoutBreath = stTime >= 30.36 && stTime < 30.88;
  const isPeakDrop2 = stTime >= 17.78 && stTime < 30.36;
  const isClimax = stTime >= 30.88 && stTime < 45.10;

  if (isKnockoutBreath) return;

  const root = BASS_ROOTS[bar];
  const chord = POWER_CHORDS[bar];

  // 1. Pre-drop rapid snare build rolls
  if (stTime >= 4.45 && stTime < 5.24) {
    const rollInterval = stTime >= 4.92 ? 1 : 2;
    if (pos % rollInterval === 0) {
      const ramp = (stTime - 4.45) / 0.79;
      scheduleCrackSnare(ctx, dest, noiseBuf, at, 0.14 + ramp * 0.24, false);
    }
  }
  if (stTime >= 29.40 && stTime < 30.34) {
    const rollInterval = stTime >= 29.90 ? 1 : 2;
    if (pos % rollInterval === 0) {
      const ramp = (stTime - 29.40) / 0.94;
      scheduleCrackSnare(ctx, dest, noiseBuf, at, 0.14 + ramp * 0.24, false);
    }
  }

  // 2. Drums: Driving 4-on-the-floor electro-rock vs heavy half-time breakdown
  if (isHalfTimeBreakdown) {
    if (pos === 0 || pos === 6 || pos === 10) {
      schedulePunchKick(ctx, dest, at, 0.44);
    }
    if (pos === 8) {
      scheduleCrackSnare(ctx, dest, noiseBuf, at, 0.36, true);
    }
    if (pos % 2 === 0) {
      scheduleEnergyHat(ctx, dest, noiseBuf, at, pos === 14 ? 0.13 : 0.075, pos === 14);
    }
  } else {
    // 4-on-the-floor driving kick + extra energetic syncopation on Drop 2 & Climax
    if (pos % 4 === 0 || (!isBuildIntro && pos === 14 && bar % 2 === 1)) {
      schedulePunchKick(ctx, dest, at, isBuildIntro ? 0.30 : 0.46);
    }
    // Cracking snare on 2 & 4
    if (!isBuildIntro && (pos === 4 || pos === 12)) {
      scheduleCrackSnare(ctx, dest, noiseBuf, at, 0.34, true);
    }
    // Relentless energetic 16th-note hats (accented off-beat open hats)
    if (pos % 2 === 0 || isPeakDrop2 || isClimax) {
      const isOffbeatOpen = !isBuildIntro && pos % 4 === 2;
      const accent = isOffbeatOpen ? 0.12 : pos % 2 === 0 ? 0.075 : 0.042;
      scheduleEnergyHat(ctx, dest, noiseBuf, at, accent, isOffbeatOpen);
    }
  }

  // 3. Driving distorted bassline (pumping 8th/16th octave bounce)
  if (isHalfTimeBreakdown) {
    if (pos === 0 || pos === 6 || pos === 10) {
      scheduleDrivingBass(ctx, dest, root, at, STEP16 * 3.8, 0.34, 1.15);
    }
  } else if (pos % 2 === 0) {
    const octaveBump = pos === 6 || pos === 14 ? 2 : 1;
    const bassGain = isBuildIntro ? 0.22 : 0.31;
    scheduleDrivingBass(ctx, dest, root * octaveBump, at, STEP16 * 1.85, bassGain, isBuildIntro ? 0.75 : 1.1);
  }

  // 4. Sidechain-pumped supersaw power chords on beats 1, syncopated 2.5, and 4
  if (!isBuildIntro && !isHalfTimeBreakdown) {
    if (pos === 0 || pos === 6 || pos === 12) {
      const dur = pos === 0 ? BEAT * 1.15 : BEAT * 0.72;
      scheduleSupersawStab(ctx, dest, chord, at, dur, isClimax ? 0.28 : 0.24);
    }
  } else if (isBuildIntro && pos === 0) {
    scheduleSupersawStab(ctx, dest, chord, at, BEAT * 1.8, 0.14);
  }

  // 5. Energetic Lead Hook Riff (Drop 1, Drop 2, Climax)
  if (!isBuildIntro && !isHalfTimeBreakdown) {
    const riff = isClimax || bar >= 4 ? LEAD_RIFF_B : LEAD_RIFF_A;
    const note = riff[pos];
    if (note > 0) {
      scheduleLeadPluck(ctx, dest, note, at, STEP16 * 1.9, isClimax ? 0.17 : 0.14);
    }
  }

  // 6. Racing 16th-note synth arpeggio in Peak Drop 2 & Climax for relentless forward drive
  if (isPeakDrop2 || isClimax) {
    const arp = ARP_PATTERNS[bar];
    const arpNote = arp[pos % arp.length] * (pos >= 8 ? 2 : 1);
    scheduleLeadPluck(ctx, dest, arpNote, at, STEP16 * 0.85, 0.068);
  }
}

export class BoesmanSoundEngine {
  private ctx: AudioContext | null = null;
  private busInput: AudioNode | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = true;
  private lastTime = -1;
  private lastStep = -1;
  private firedCues = new Set<number>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const bus = createMasterBus(this.ctx, this.muted ? 0 : 0.84);
      this.busInput = bus.input;
      this.masterGain = bus.masterGain;
      this.noiseBuf = createNoiseBuffer(this.ctx, 1.6);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) this.ensureContext();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.84, this.ctx.currentTime, 0.025);
    }
  }

  public reset(time = 0) {
    this.lastTime = time;
    this.lastStep = Math.floor(time / STEP16);
    this.firedCues.clear();
  }

  public resetEvents() {
    this.reset(0);
  }

  public update(time: number, isPlaying: boolean) {
    if (!isPlaying || this.muted) {
      this.lastTime = time;
      this.lastStep = Math.floor(time / STEP16);
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.busInput || !this.noiseBuf) return;

    if (time < this.lastTime - 0.25 || Math.abs(time - this.lastTime) > 0.6) {
      this.reset(time);
      return;
    }

    const now = ctx.currentTime + 0.008;

    // 1. Trigger precision SFX & riser cues
    for (let i = 0; i < BOESMAN_SFX_CUES.length; i++) {
      const cue = BOESMAN_SFX_CUES[i];
      if (!this.firedCues.has(i) && cue.time >= this.lastTime && cue.time <= time + 0.03) {
        this.firedCues.add(i);
        scheduleBoesmanCue(ctx, this.busInput, this.noiseBuf, cue, now);
      }
    }

    // 2. Trigger 128 BPM high-octane groove
    const curStep = Math.floor(time / STEP16);
    if (curStep > this.lastStep) {
      const startStep = Math.max(this.lastStep + 1, curStep - 2);
      for (let step = startStep; step <= curStep; step++) {
        const stTime = step * STEP16;
        scheduleBeatStep(ctx, this.busInput, this.noiseBuf, step, stTime, now);
      }
      this.lastStep = curStep;
    }

    this.lastTime = time;
  }
}

export async function renderBoesmanOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const totalDur = WAGTAIL_DURATION * loops;
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);
  const { input } = createMasterBus(offline, 0.86);
  const noiseBuf = createNoiseBuffer(offline, 1.6);

  for (let l = 0; l < loops; l++) {
    const offset = l * WAGTAIL_DURATION;

    for (const cue of BOESMAN_SFX_CUES) {
      if (cue.time < WAGTAIL_DURATION - 0.05) {
        scheduleBoesmanCue(offline, input, noiseBuf, cue, offset + cue.time);
      }
    }

    const totalSteps = Math.floor(WAGTAIL_DURATION / STEP16);
    for (let step = 0; step < totalSteps; step++) {
      const stTime = step * STEP16;
      scheduleBeatStep(offline, input, noiseBuf, step, stTime, offset + stTime);
    }
  }

  return offline.startRendering();
}
