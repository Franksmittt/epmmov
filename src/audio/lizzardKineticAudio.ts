/**
 * Upbeat 126 BPM Funky Kinetic Commercial Soundtrack for the Reverse-Engineered
 * Matte Black Lizzard 9:16 Film (22.68s).
 * Synced to the exact transient grid of 34f85b0b4f071b15f295714566b934d5_720w_20948fd1.mp4!
 */

export const KINETIC_FILM_DURATION = 22.68;
export const KINETIC_FILM_FPS = 60;
export const KINETIC_FILM_TOTAL_FRAMES = Math.round(KINETIC_FILM_DURATION * KINETIC_FILM_FPS);

export const KINETIC_REFERENCE_VIDEO_URL =
  '/assets/aistudio/34f85b0b4f071b15f295714566b934d5_720w_20948fd1.mp4';

function createNoiseBuf(ctx: BaseAudioContext, durSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  let seed = 0x7c31b9a5;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = rand();
  }
  return buf;
}

function scheduleFunkKick(ctx: BaseAudioContext, dest: AudioNode, t: number, gainPeak = 0.62) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(145, t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.055);
  osc.frequency.exponentialRampToValueAtTime(34, t + 0.18);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(gainPeak, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(t);
  osc.stop(t + 0.22);
}

function scheduleClapSnare(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  t: number,
  gainPeak = 0.26
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1850;
  bp.Q.value = 1.2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(gainPeak, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(gainPeak * 0.35, t + 0.028);
  gain.gain.linearRampToValueAtTime(gainPeak * 0.72, t + 0.036);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(dest);
  src.start(t);
  src.stop(t + 0.16);
}

function scheduleHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  t: number,
  gainPeak = 0.08,
  open = false,
  pan = 0
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 8200;

  const decay = open ? 0.16 : 0.04;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(gainPeak, t + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);

  const p = ctx.createStereoPanner();
  p.pan.value = pan;

  src.connect(hp);
  hp.connect(gain);
  gain.connect(p);
  p.connect(dest);
  src.start(t);
  src.stop(t + decay + 0.02);
}

function scheduleFunkBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  freqHz: number,
  durSec: number,
  gainPeak = 0.30
) {
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freqHz, t);
  sub.type = 'sine';
  sub.frequency.setValueAtTime(freqHz * 0.5, t);

  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(980, t);
  lp.frequency.exponentialRampToValueAtTime(220, t + Math.min(durSec, 0.18));
  lp.Q.value = 2.8;

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(gainPeak, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(gainPeak * 0.55, t + durSec * 0.55);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + durSec);

  const subG = ctx.createGain();
  subG.gain.value = 0.55;

  osc.connect(lp);
  sub.connect(subG);
  subG.connect(lp);
  lp.connect(gain);
  gain.connect(dest);

  osc.start(t);
  sub.start(t);
  osc.stop(t + durSec + 0.02);
  sub.stop(t + durSec + 0.02);
}

function scheduleEpChord(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t: number,
  freqs: number[],
  durSec: number,
  gainPeak = 0.14
) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2600, t);
  lp.frequency.exponentialRampToValueAtTime(750, t + durSec);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainPeak, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durSec);

  lp.connect(g);
  g.connect(dest);

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(f, t);
    const vg = ctx.createGain();
    vg.gain.value = 1 / freqs.length;
    osc.connect(vg);
    vg.connect(lp);
    osc.start(t);
    osc.stop(t + durSec + 0.03);
  });
}

function scheduleWhooshFx(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  t: number,
  durSec: number,
  f0: number,
  f1: number,
  gainPeak: number
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 2.0;
  bp.frequency.setValueAtTime(f0, t);
  bp.frequency.exponentialRampToValueAtTime(f1, t + durSec * 0.6);
  bp.frequency.exponentialRampToValueAtTime(Math.max(160, f0 * 0.7), t + durSec);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainPeak, t + durSec * 0.48);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durSec);

  src.connect(bp);
  bp.connect(g);
  g.connect(dest);
  src.start(t);
  src.stop(t + durSec + 0.03);
}

function schedulePopClick(ctx: BaseAudioContext, dest: AudioNode, t: number, fStart: number, fEnd: number, gainPeak = 0.24) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(fStart, t);
  osc.frequency.exponentialRampToValueAtTime(fEnd, t + 0.075);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gainPeak, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + 0.11);
}

export async function renderLizzardKineticAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = KINETIC_FILM_DURATION * loops;
  const totalFrames = Math.ceil(totalSec * sampleRate);
  const ctx = new OfflineAudioContext(2, totalFrames, sampleRate);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -9;
  comp.knee.value = 10;
  comp.ratio.value = 4.0;
  comp.attack.value = 0.003;
  comp.release.value = 0.12;

  const master = ctx.createGain();
  master.gain.value = 0.9;
  comp.connect(master);
  master.connect(ctx.destination);

  const noiseBuf = createNoiseBuf(ctx, 2.5);
  const beat = 60 / 126; // ~0.4762s

  // Funky A-minor / Fmaj7 / G6 commercial groove progression
  const bassNotes = [110.0, 110.0, 130.81, 146.83, 87.31, 87.31, 98.0, 110.0];
  const chords = [
    [220.0, 261.63, 329.63, 392.0],   // Am7
    [174.61, 220.0, 261.63, 329.63],  // Fmaj7
    [196.0, 246.94, 293.66, 392.0],   // G6
    [220.0, 261.63, 329.63, 440.0],   // Am9
  ];

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const t0 = loopIdx * KINETIC_FILM_DURATION;

    // Intro backlight shimmer & subtle rim ticks (0.00s – 1.85s)
    scheduleWhooshFx(ctx, comp, noiseBuf, t0 + 0.12, 1.45, 220, 1800, 0.11);
    scheduleEpChord(ctx, comp, t0 + 0.92, chords[0], 1.1, 0.11);

    // Main 126 BPM funky groove from 1.90s -> 20.05s
    const startGroove = 1.90;
    const endGroove = 19.98;
    let step = 0;
    for (let bt = startGroove; bt < endGroove; bt += beat) {
      const t = t0 + bt;
      const inBrightDrop = bt >= 9.15 && bt < 20.0;
      const kickGain = inBrightDrop ? 0.66 : 0.56;

      // Four-on-the-floor kick
      scheduleFunkKick(ctx, comp, t, kickGain);

      // Snappy clap/snare on beats 2 & 4
      if (step % 2 === 1) {
        scheduleClapSnare(ctx, comp, noiseBuf, t, inBrightDrop ? 0.28 : 0.22);
      }

      // Syncopated hi-hats
      scheduleHat(ctx, comp, noiseBuf, t, 0.06, false, -0.25);
      scheduleHat(ctx, comp, noiseBuf, t + beat * 0.5, inBrightDrop ? 0.10 : 0.075, step % 4 === 3, 0.25);
      if (inBrightDrop) {
        scheduleHat(ctx, comp, noiseBuf, t + beat * 0.75, 0.055, false, -0.15);
      }

      // Funk bassline
      const note = bassNotes[step % bassNotes.length];
      scheduleFunkBass(ctx, comp, t, note, beat * 0.68, inBrightDrop ? 0.30 : 0.25);
      if (step % 4 === 2) {
        scheduleFunkBass(ctx, comp, t + beat * 0.5, note * 1.5, beat * 0.38, 0.20);
      }

      // Crisp electric piano chord stabs every 2 beats
      if (step % 2 === 0) {
        const ch = chords[Math.floor(step / 4) % chords.length];
        scheduleEpChord(ctx, comp, t, ch, beat * 0.72, inBrightDrop ? 0.14 : 0.11);
      }

      step++;
    }

    // --- Precision Foley & Motion Accents Matched to Every Key Action ---
    // Act 2: 360° mid-air whip-tumble whoosh (2.55s)
    scheduleWhooshFx(ctx, comp, noiseBuf, t0 + 2.48, 0.72, 320, 2400, 0.16);
    // Act 3: 3-part mid-air explosion POP (3.62s) & magnetic snap-back CLICK (4.74s)
    schedulePopClick(ctx, comp, t0 + 3.60, 260, 780, 0.28);
    schedulePopClick(ctx, comp, t0 + 3.74, 380, 1120, 0.22);
    schedulePopClick(ctx, comp, t0 + 4.76, 620, 140, 0.30);
    // Act 4: Overhead whip-spin whoosh (5.75s) + Starburst transition riser (8.60s -> 9.18s)
    scheduleWhooshFx(ctx, comp, noiseBuf, t0 + 5.72, 0.68, 280, 2200, 0.15);
    scheduleWhooshFx(ctx, comp, noiseBuf, t0 + 8.58, 0.60, 240, 3200, 0.18);
    // Act 6: Condensation sparkle fizz (14.85s) + Hero drop slam (16.58s) + White flash sweep (19.45s -> 20.10s)
    scheduleWhooshFx(ctx, comp, noiseBuf, t0 + 14.85, 0.85, 1800, 6400, 0.11);
    scheduleWhooshFx(ctx, comp, noiseBuf, t0 + 19.35, 0.76, 400, 3800, 0.18);

    // Act 7: Pure white flash endcard warm major resolution chord (20.10s)
    scheduleEpChord(ctx, comp, t0 + 20.10, [220.0, 261.63, 329.63, 392.0, 493.88], 2.25, 0.19);
    schedulePopClick(ctx, comp, t0 + 20.12, 880, 1320, 0.12);
  }

  return await ctx.startRendering();
}

export async function renderKineticReferenceAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const res = await fetch(KINETIC_REFERENCE_VIDEO_URL);
  if (!res.ok) {
    throw new Error('Could not load uploaded kinetic reference video audio.');
  }
  const arrayBuf = await res.arrayBuffer();
  const decodeCtx = new AudioContext({ sampleRate });
  let decoded: AudioBuffer;
  try {
    decoded = await decodeCtx.decodeAudioData(arrayBuf.slice(0));
  } finally {
    await decodeCtx.close();
  }

  const singleFrames = Math.ceil(KINETIC_FILM_DURATION * sampleRate);
  const totalFrames = singleFrames * loops;
  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);

  for (let i = 0; i < loops; i++) {
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(i * KINETIC_FILM_DURATION, 0, KINETIC_FILM_DURATION);
  }
  return await offline.startRendering();
}
