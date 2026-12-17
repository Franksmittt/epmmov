/**
 * Synchronized Dark Luxury Product Commercial Soundtrack for Lizzard 9:16 Film (22.20s).
 * Beat-matched to the exact transient map of the reference launch concept:
 *  - 0.00–2.65s: Pitch-black suspense sub-bed + 3 minimalist metallic rim chimes + breath riser
 *  - 2.68s: Heavy 808 sub-bass drop + crisp hi-tech punch (lid unscrew reveal)
 *  - 5.10s / 5.38s: Double bass slam on worm's-eye monumental logo hero cut
 *  - 7.80s / 8.58s / 9.40s: Tight precision mechanical hits on hinged chug lid macro
 *  - 11.28s / 12.08s / 12.88s: Deep resonant underside reveal pulses
 *  - 13.98s–18.00s: Final drop + lush 5-voice dark synth chord swell for 5-bottle fanout
 *  - 18.24s–22.20s: Clean blackout breath + crystalline two-note Lizzard endcard signature
 */

export const LIZZARD_FILM_DURATION = 22.2;
export const LIZZARD_FILM_FPS = 60;
export const LIZZARD_FILM_TOTAL_FRAMES = Math.round(LIZZARD_FILM_DURATION * LIZZARD_FILM_FPS);

export const REFERENCE_VIDEO_URL =
  '/assets/aistudio/2133b165e13d373392f70cae3f8561e3_38274b7b.mp4';

export type LizzardAudioMode = 'synth' | 'reference' | 'muted';

function makeSoftClipCurve(amount = 2.4): Float32Array<ArrayBuffer> {
  const n = 2048;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  return curve;
}

function createNoiseBuffer(ctx: BaseAudioContext, durationSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  let seed = 0x51a7c3d9;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = nextRand();
    }
  }
  return buf;
}

function schedule808Hit(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  pitchHz: number,
  endHz: number,
  durationSec: number,
  gainPeak: number
) {
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const clickOsc = ctx.createOscillator();
  const amp = ctx.createGain();
  const clickAmp = ctx.createGain();
  const shaper = ctx.createWaveShaper();
  shaper.curve = makeSoftClipCurve(1.85);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitchHz * 2.1, startTime);
  osc.frequency.exponentialRampToValueAtTime(pitchHz, startTime + 0.045);
  osc.frequency.exponentialRampToValueAtTime(Math.max(26, endHz), startTime + durationSec);

  sub.type = 'triangle';
  sub.frequency.setValueAtTime(pitchHz, startTime);
  sub.frequency.exponentialRampToValueAtTime(Math.max(26, endHz), startTime + durationSec);

  const subMix = ctx.createGain();
  subMix.gain.value = 0.24;

  amp.gain.setValueAtTime(0.0001, startTime);
  amp.gain.linearRampToValueAtTime(gainPeak, startTime + 0.008);
  amp.gain.exponentialRampToValueAtTime(gainPeak * 0.62, startTime + 0.14);
  amp.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  // Subtle dark punch transient
  clickOsc.type = 'triangle';
  clickOsc.frequency.setValueAtTime(240, startTime);
  clickOsc.frequency.exponentialRampToValueAtTime(48, startTime + 0.032);
  clickAmp.gain.setValueAtTime(0.0001, startTime);
  clickAmp.gain.linearRampToValueAtTime(gainPeak * 0.42, startTime + 0.003);
  clickAmp.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.036);

  osc.connect(shaper);
  sub.connect(subMix);
  subMix.connect(shaper);
  shaper.connect(amp);
  amp.connect(dest);

  clickOsc.connect(clickAmp);
  clickAmp.connect(dest);

  osc.start(startTime);
  sub.start(startTime);
  clickOsc.start(startTime);
  osc.stop(startTime + durationSec + 0.04);
  sub.stop(startTime + durationSec + 0.04);
  clickOsc.stop(startTime + 0.05);
}

function scheduleRimChime(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  freqHz: number,
  gainPeak: number,
  decaySec: number,
  panValue: number
) {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(panValue, startTime);

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freqHz, startTime);

  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freqHz * 2.756, startTime); // glassy metallic overtone

  const overGain = ctx.createGain();
  overGain.gain.setValueAtTime(0.18, startTime);
  overGain.gain.exponentialRampToValueAtTime(0.001, startTime + decaySec * 0.45);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decaySec);

  osc1.connect(gain);
  osc2.connect(overGain);
  overGain.connect(gain);
  gain.connect(panner);
  panner.connect(dest);

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + decaySec + 0.05);
  osc2.stop(startTime + decaySec + 0.05);
}

function scheduleWhoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  startTime: number,
  durationSec: number,
  startFreq: number,
  peakFreq: number,
  gainPeak: number,
  panStart = -0.35,
  panEnd = 0.35
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 2.4;
  filter.frequency.setValueAtTime(startFreq, startTime);
  filter.frequency.exponentialRampToValueAtTime(peakFreq, startTime + durationSec * 0.62);
  filter.frequency.exponentialRampToValueAtTime(Math.max(120, startFreq * 0.7), startTime + durationSec);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + durationSec * 0.52);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(panStart, startTime);
  panner.pan.linearRampToValueAtTime(panEnd, startTime + durationSec);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(dest);

  src.start(startTime);
  src.stop(startTime + durationSec + 0.04);
}

function scheduleDarkPadChord(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startTime: number,
  durationSec: number,
  freqs: number[],
  gainPeak: number
) {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(280, startTime);
  filter.frequency.exponentialRampToValueAtTime(1450, startTime + durationSec * 0.45);
  filter.frequency.exponentialRampToValueAtTime(260, startTime + durationSec);
  filter.Q.value = 1.1;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, startTime);
  master.gain.linearRampToValueAtTime(gainPeak, startTime + Math.min(0.65, durationSec * 0.3));
  master.gain.setValueAtTime(gainPeak * 0.85, startTime + durationSec * 0.72);
  master.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  filter.connect(master);
  master.connect(dest);

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(f, startTime);
    osc.detune.setValueAtTime((idx - (freqs.length - 1) * 0.5) * 7, startTime);
    const voiceGain = ctx.createGain();
    voiceGain.gain.value = 1 / freqs.length;
    osc.connect(voiceGain);
    voiceGain.connect(filter);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.05);
  });
}

function scheduleCrispHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  startTime: number,
  gainPeak: number,
  decaySec = 0.045,
  pan = 0
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 7200;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decaySec);

  const panner = ctx.createStereoPanner();
  panner.pan.value = pan;

  src.connect(hp);
  hp.connect(gain);
  gain.connect(panner);
  panner.connect(dest);

  src.start(startTime);
  src.stop(startTime + decaySec + 0.02);
}

/**
 * Renders the complete 22.20s stereo soundtrack offline into an AudioBuffer.
 * Used identically for live studio playback and sample-accurate MP4/WebM export!
 */
export async function renderLizzardCommercialAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const totalSec = LIZZARD_FILM_DURATION * loops;
  const totalFrames = Math.ceil(totalSec * sampleRate);
  const ctx = new OfflineAudioContext(2, totalFrames, sampleRate);

  const masterComp = ctx.createDynamicsCompressor();
  masterComp.threshold.value = -10;
  masterComp.knee.value = 12;
  masterComp.ratio.value = 4.5;
  masterComp.attack.value = 0.004;
  masterComp.release.value = 0.14;

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.9;
  masterComp.connect(masterGain);
  masterGain.connect(ctx.destination);

  const noiseBuf = createNoiseBuffer(ctx, 2.6);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const t0 = loopIdx * LIZZARD_FILM_DURATION;

    // --- ACT 1 (0.00s–2.65s): Obsidian silhouette light-sweeps + anticipation riser ---
    scheduleDarkPadChord(ctx, masterComp, t0 + 0.05, 2.55, [55, 110, 164.81], 0.08);
    scheduleRimChime(ctx, masterComp, t0 + 0.42, 880, 0.09, 0.85, -0.45);
    scheduleRimChime(ctx, masterComp, t0 + 1.24, 1046.5, 0.10, 0.85, 0.42);
    scheduleRimChime(ctx, masterComp, t0 + 1.98, 1318.5, 0.08, 0.65, -0.15);
    scheduleWhoosh(ctx, masterComp, noiseBuf, t0 + 1.88, 0.78, 220, 2600, 0.14, -0.3, 0.3);

    // --- ACT 2 (2.68s–5.10s): Beat Drop + Mechanical Wide Lid Unscrew ---
    schedule808Hit(ctx, masterComp, t0 + 2.68, 58, 36, 0.78, 0.72);
    scheduleWhoosh(ctx, masterComp, noiseBuf, t0 + 2.74, 1.05, 420, 1800, 0.12, -0.5, 0.5);
    schedule808Hit(ctx, masterComp, t0 + 3.50, 55, 38, 0.65, 0.58);
    schedule808Hit(ctx, masterComp, t0 + 4.30, 62, 41, 0.68, 0.62);
    scheduleDarkPadChord(ctx, masterComp, t0 + 2.68, 2.42, [110, 164.81, 220, 261.63], 0.14);

    // Crisp minimalist sub-pulse hi-hats between 2.68s and 14.0s
    const hatTimes = [
      3.08, 3.30, 3.90, 4.10, 4.70, 4.90,
      5.75, 6.15, 6.55, 7.38,
      8.18, 8.98, 10.10, 10.50, 10.88,
      11.68, 12.48, 13.28,
    ];
    hatTimes.forEach((ht, i) => {
      scheduleCrispHat(ctx, masterComp, noiseBuf, t0 + ht, i % 2 === 0 ? 0.085 : 0.055, 0.04, i % 2 === 0 ? -0.25 : 0.25);
    });

    // --- ACT 3 (5.10s–7.88s): Monumental Worm's-Eye Logo Hero Glide ---
    schedule808Hit(ctx, masterComp, t0 + 5.10, 55, 34, 0.42, 0.74);
    schedule808Hit(ctx, masterComp, t0 + 5.38, 49, 34, 0.95, 0.66);
    scheduleDarkPadChord(ctx, masterComp, t0 + 5.10, 2.75, [82.41, 164.81, 246.94, 329.63], 0.16);
    scheduleWhoosh(ctx, masterComp, noiseBuf, t0 + 5.45, 1.35, 300, 1500, 0.11, 0.45, -0.45);
    schedule808Hit(ctx, masterComp, t0 + 6.98, 58, 36, 0.72, 0.70);

    // --- ACT 4 (7.88s–11.12s): Macro Hinged Chug Lid Engineering ---
    schedule808Hit(ctx, masterComp, t0 + 7.82, 52, 35, 0.65, 0.72);
    schedule808Hit(ctx, masterComp, t0 + 8.58, 55, 37, 0.62, 0.64);
    // Precision mechanical click + spout flip shimmer
    scheduleRimChime(ctx, masterComp, t0 + 8.65, 1760, 0.08, 0.35, 0.2);
    scheduleWhoosh(ctx, masterComp, noiseBuf, t0 + 8.68, 0.65, 650, 2400, 0.10, -0.35, 0.35);
    schedule808Hit(ctx, masterComp, t0 + 9.40, 62, 38, 0.38, 0.68);
    schedule808Hit(ctx, masterComp, t0 + 9.65, 55, 35, 0.78, 0.62);
    scheduleDarkPadChord(ctx, masterComp, t0 + 7.88, 3.20, [98, 146.83, 220, 293.66], 0.13);

    // --- ACT 5 (11.12s–14.00s): Recessed Underside Laser-Etched Base Reveal ---
    scheduleWhoosh(ctx, masterComp, noiseBuf, t0 + 11.04, 0.52, 260, 1900, 0.13, 0.4, -0.4);
    schedule808Hit(ctx, masterComp, t0 + 11.28, 55, 36, 0.68, 0.68);
    schedule808Hit(ctx, masterComp, t0 + 12.08, 52, 35, 0.68, 0.64);
    scheduleRimChime(ctx, masterComp, t0 + 12.42, 1318.5, 0.085, 0.65, 0.0);
    schedule808Hit(ctx, masterComp, t0 + 12.88, 58, 36, 0.68, 0.62);
    schedule808Hit(ctx, masterComp, t0 + 13.65, 65.4, 42, 0.35, 0.56);
    scheduleDarkPadChord(ctx, masterComp, t0 + 11.12, 2.84, [87.31, 130.81, 196, 261.63], 0.14);

    // --- ACT 6 (14.00s–18.24s): "7 finishes" + 5-Bottle V-Formation Hero Fanout ---
    schedule808Hit(ctx, masterComp, t0 + 13.98, 55, 32, 1.35, 0.76);
    scheduleWhoosh(ctx, masterComp, noiseBuf, t0 + 15.18, 1.15, 240, 2900, 0.16, -0.6, 0.6);
    scheduleDarkPadChord(ctx, masterComp, t0 + 14.00, 4.15, [110, 164.81, 220, 329.63, 440], 0.21);
    // 5-bottle fanout shimmering arpeggio across stereo field
    const fanNotes = [523.25, 659.25, 783.99, 987.77, 1318.5];
    fanNotes.forEach((hz, idx) => {
      const pan = -0.6 + idx * 0.3;
      scheduleRimChime(ctx, masterComp, t0 + 15.42 + idx * 0.11, hz, 0.075, 1.35, pan);
    });
    // Smooth final blackout swell
    scheduleWhoosh(ctx, masterComp, noiseBuf, t0 + 17.65, 0.58, 1200, 180, 0.09, 0.2, -0.2);

    // --- ACT 7 (18.24s–22.20s): Pure Black Minimalist LIZZARD Endcard ---
    // Exact signature two-note luxury brand chime at 18.60s & 19.22s
    scheduleRimChime(ctx, masterComp, t0 + 18.60, 659.25, 0.14, 1.65, -0.18);
    scheduleRimChime(ctx, masterComp, t0 + 19.22, 987.77, 0.13, 2.15, 0.18);
    schedule808Hit(ctx, masterComp, t0 + 19.22, 55, 38, 1.85, 0.28);
    scheduleDarkPadChord(ctx, masterComp, t0 + 19.22, 2.55, [110, 220, 329.63], 0.08);
  }

  return await ctx.startRendering();
}

/**
 * Fetches and decodes the audio track directly from the reference video file
 * into a 48kHz stereo AudioBuffer (repeated for `loops` if > 1) for playback & MP4 export.
 */
export async function renderReferenceVideoAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const res = await fetch(REFERENCE_VIDEO_URL);
  if (!res.ok) {
    throw new Error('Could not load reference video audio track.');
  }
  const arrayBuf = await res.arrayBuffer();
  const decodeCtx = new AudioContext({ sampleRate });
  let decoded: AudioBuffer;
  try {
    decoded = await decodeCtx.decodeAudioData(arrayBuf.slice(0));
  } finally {
    await decodeCtx.close();
  }

  const singleFrames = Math.ceil(LIZZARD_FILM_DURATION * sampleRate);
  const totalFrames = singleFrames * loops;
  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);

  for (let i = 0; i < loops; i++) {
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(i * LIZZARD_FILM_DURATION, 0, LIZZARD_FILM_DURATION);
  }
  return await offline.startRendering();
}
