export const STUDIO_RACK_DURATION = 6.9; // Exact 6.90s Stanley reference (207 frames @ 30fps)
export const STUDIO_RACK_FPS = 60;
export const STUDIO_RACK_TOTAL_FRAMES = Math.round(STUDIO_RACK_DURATION * STUDIO_RACK_FPS); // 414 frames
export const STUDIO_RACK_REF_VIDEO_URL =
  '/assets/aistudio/b066698204d77f2d408d0f1417eb19ec_78f226e4.mp4';

export const MACRO_DROPS_DURATION = 11.52; // Exact 11.52s Ape Bräu reference (288 frames @ 25fps)
export const MACRO_DROPS_FPS = 60;
export const MACRO_DROPS_TOTAL_FRAMES = Math.round(MACRO_DROPS_DURATION * MACRO_DROPS_FPS); // 691 frames
export const MACRO_DROPS_REF_VIDEO_URL =
  '/assets/aistudio/e75e99c43a82bd61f61c4bc41e0191d5_720w_a0068c7b.mp4';

export const SQUAD_SPLASH_DURATION = 11.07; // Exact 11.07s commercial edit (stops right before TikTok outro at 11.067s)
export const SQUAD_SPLASH_FPS = 60;
export const SQUAD_SPLASH_TOTAL_FRAMES = Math.round(SQUAD_SPLASH_DURATION * SQUAD_SPLASH_FPS); // 664 frames
export const SQUAD_SPLASH_REF_VIDEO_URL =
  '/assets/aistudio/Download__1__293d2f91.mp4';

export const FLATLAY_STOPMO_DURATION = 9.12; // Exact 9.12s Hydrate stop-motion flat-lay (228 frames @ 25fps)
export const FLATLAY_STOPMO_FPS = 60;
export const FLATLAY_STOPMO_TOTAL_FRAMES = Math.round(FLATLAY_STOPMO_DURATION * FLATLAY_STOPMO_FPS); // 547 frames
export const FLATLAY_STOPMO_REF_VIDEO_URL =
  '/assets/aistudio/042985561672995f6175fa4ffac9471e_9f63866c.mp4';

export const PAINT_POUR_DURATION = 11.5; // Exact 11.50s Chilly's paint-pour morph (345 frames @ 30fps)
export const PAINT_POUR_FPS = 60;
export const PAINT_POUR_TOTAL_FRAMES = Math.round(PAINT_POUR_DURATION * PAINT_POUR_FPS); // 690 frames
export const PAINT_POUR_REF_VIDEO_URL =
  '/assets/aistudio/edb0587d17fdd06969b6267a9aa7c0c6_71d2df01.mp4';

/** Shared helper: fetches, decodes, loops, and resamples an attached reference MP4's real audio track. */
async function decodeAndLoopReferenceTrack(
  url: string,
  durationSec: number,
  loops: number,
  sampleRate: number,
  fallbackFn: (loops: number, sampleRate: number) => Promise<AudioBuffer>
): Promise<AudioBuffer> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arrayBuf = await res.arrayBuffer();

    const tempCtx = new AudioContext();
    let decoded: AudioBuffer;
    try {
      decoded = await tempCtx.decodeAudioData(arrayBuf.slice(0));
    } finally {
      await tempCtx.close().catch(() => {});
    }

    const totalDur = durationSec * Math.max(1, loops);
    const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);

    for (let i = 0; i < loops; i++) {
      const src = offline.createBufferSource();
      src.buffer = decoded;
      src.connect(offline.destination);
      src.start(i * durationSec, 0, Math.min(durationSec, decoded.duration));
    }

    return await offline.startRendering();
  } catch {
    return await fallbackFn(loops, sampleRate);
  }
}

/**
 * 6.90s Minimalist Deep-House Studio Pulse synced to the exact 2.867s beat cut & rack-focus bloom.
 */
export async function renderStudioRackAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const loopDur = STUDIO_RACK_DURATION;
  const totalDur = loopDur * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);

  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.ratio.value = 3.5;
  const master = offline.createGain();
  master.gain.value = 0.85;
  comp.connect(master);
  master.connect(offline.destination);

  // Deterministic crisp noise buffer for soft hi-hat & riser air
  const noiseBuf = offline.createBuffer(2, sampleRate * 2, sampleRate);
  let seed = 0x4b8a1c3f;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let ch = 0; ch < 2; ch++) {
    const d = noiseBuf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
  }

  const triggerKick = (t: number, punch = 0.42) => {
    if (t >= totalDur - 0.05) return;
    const osc = offline.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + 0.085);
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(punch, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(g);
    g.connect(comp);
    osc.start(t);
    osc.stop(t + 0.3);
  };

  const triggerHat = (t: number, amp = 0.06, open = false) => {
    if (t >= totalDur - 0.04) return;
    const src = offline.createBufferSource();
    src.buffer = noiseBuf;
    const hp = offline.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    const g = offline.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.14 : 0.045));
    src.connect(hp);
    hp.connect(g);
    g.connect(comp);
    src.start(t);
    src.stop(t + (open ? 0.16 : 0.06));
  };

  const triggerChord = (t: number, dur: number, freqs: number[], amp: number) => {
    for (let i = 0; i < freqs.length; i++) {
      const osc = offline.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freqs[i];
      const lp = offline.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, t);
      lp.frequency.exponentialRampToValueAtTime(1450, t + 0.45);
      lp.frequency.exponentialRampToValueAtTime(480, t + dur);
      const g = offline.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp / freqs.length, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const pan = offline.createStereoPanner();
      pan.pan.value = ((i / Math.max(1, freqs.length - 1)) - 0.5) * 0.55;
      osc.connect(lp);
      lp.connect(g);
      g.connect(pan);
      pan.connect(comp);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }
  };

  for (let l = 0; l < loops; l++) {
    const t0 = l * loopDur;
    const beat = 0.478; // ~125.5 BPM matching measured 2.867s = 6 beats!

    // Filtered buildup 0.00s -> 2.867s
    triggerChord(t0 + 0.02, 2.8, [174.61, 220.0, 261.63, 329.63], 0.18); // Fmaj7 warm intro
    for (let b = 0; b < 6; b++) {
      const bt = t0 + b * beat;
      triggerKick(bt, 0.16 + b * 0.028);
      triggerHat(bt + beat * 0.5, 0.045, false);
    }

    // Smooth air riser into the 2.867s cut
    const riser = offline.createBufferSource();
    riser.buffer = noiseBuf;
    const rBp = offline.createBiquadFilter();
    rBp.type = 'bandpass';
    rBp.Q.value = 2.4;
    rBp.frequency.setValueAtTime(320, t0 + 1.85);
    rBp.frequency.exponentialRampToValueAtTime(2800, t0 + 2.86);
    const rGain = offline.createGain();
    rGain.gain.setValueAtTime(0.001, t0 + 1.85);
    rGain.gain.linearRampToValueAtTime(0.12, t0 + 2.84);
    rGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.95);
    riser.connect(rBp);
    rBp.connect(rGain);
    rGain.connect(comp);
    riser.start(t0 + 1.85);
    riser.stop(t0 + 3.0);

    // Beat drop at 2.867s -> 6.90s (rack-focus + lid levitation groove!)
    const dropT = t0 + 2.867;
    triggerChord(dropT, 2.1, [146.83, 220.0, 261.63, 329.63], 0.34); // Dm9 lush pad
    triggerChord(dropT + 1.92, 2.05, [130.81, 196.0, 246.94, 293.66], 0.28); // Cmaj9 tail

    // Warm sub bassline
    const bassNotes: Array<[number, number, number]> = [
      [2.867, 0.85, 73.42],
      [3.82, 0.85, 65.41],
      [4.78, 0.9, 58.27],
      [5.74, 0.95, 55.0],
    ];
    for (const [off, dur, f] of bassNotes) {
      const osc = offline.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = offline.createGain();
      g.gain.setValueAtTime(0.001, t0 + off);
      g.gain.linearRampToValueAtTime(0.28, t0 + off + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + Math.min(loopDur - 0.08, off + dur));
      osc.connect(g);
      g.connect(comp);
      osc.start(t0 + off);
      osc.stop(t0 + Math.min(loopDur, off + dur + 0.04));
    }

    for (let b = 0; b < 8; b++) {
      const bt = dropT + b * beat;
      if (bt >= t0 + loopDur - 0.15) break;
      const fadeTail = b >= 6 ? 0.45 : 1.0;
      triggerKick(bt, 0.42 * fadeTail);
      triggerHat(bt + beat * 0.5, 0.085 * fadeTail, b % 2 === 1);
    }
  }

  return await offline.startRendering();
}

export async function renderStudioRackRefAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  return decodeAndLoopReferenceTrack(
    STUDIO_RACK_REF_VIDEO_URL,
    STUDIO_RACK_DURATION,
    loops,
    sampleRate,
    renderStudioRackAudioBuffer
  );
}

/**
 * 11.52s Chill Lo-Fi Neo-Soul / Rhodes Groove synced to the exact 4 macro cuts
 * (`1.04s, 3.04s, 5.04s, 8.04s`) plus subtle chilled water micro-foley.
 */
export async function renderMacroDropsAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const loopDur = MACRO_DROPS_DURATION;
  const totalDur = loopDur * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);

  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -11;
  comp.ratio.value = 3.0;
  const master = offline.createGain();
  master.gain.value = 0.86;
  comp.connect(master);
  master.connect(offline.destination);

  const noiseBuf = offline.createBuffer(2, sampleRate * 2, sampleRate);
  let seed = 0x82e5c1a3;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let ch = 0; ch < 2; ch++) {
    const d = noiseBuf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
  }

  const triggerWarmKick = (t: number, amp = 0.46) => {
    if (t >= totalDur - 0.05) return;
    const osc = offline.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(104, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.095);
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    osc.connect(g);
    g.connect(comp);
    osc.start(t);
    osc.stop(t + 0.34);
  };

  const triggerLoFiSnare = (t: number, amp = 0.24) => {
    if (t >= totalDur - 0.05) return;
    // Soft rim/brush body + filtered crack
    const src = offline.createBufferSource();
    src.buffer = noiseBuf;
    const bp = offline.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 0.9;
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(bp);
    bp.connect(g);
    g.connect(comp);
    src.start(t);
    src.stop(t + 0.18);

    const tone = offline.createOscillator();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(210, t);
    tone.frequency.exponentialRampToValueAtTime(132, t + 0.05);
    const tg = offline.createGain();
    tg.gain.setValueAtTime(amp * 0.45, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    tone.connect(tg);
    tg.connect(comp);
    tone.start(t);
    tone.stop(t + 0.1);
  };

  const triggerRhodesChord = (t: number, dur: number, freqs: number[], amp: number) => {
    for (let i = 0; i < freqs.length; i++) {
      const f = freqs[i];
      const osc = offline.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;

      // Classic electric-piano tine overtone (3x harmonic fast bell decay)
      const tine = offline.createOscillator();
      tine.type = 'sine';
      tine.frequency.value = f * 3.0;
      const tineG = offline.createGain();
      tineG.gain.setValueAtTime(0.0001, t);
      tineG.gain.linearRampToValueAtTime((amp * 0.14) / freqs.length, t + 0.008);
      tineG.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

      const g = offline.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp / freqs.length, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      const pan = offline.createStereoPanner();
      pan.pan.value = ((i / Math.max(1, freqs.length - 1)) - 0.5) * 0.65;

      osc.connect(g);
      tine.connect(tineG);
      tineG.connect(pan);
      g.connect(pan);
      pan.connect(comp);

      osc.start(t);
      tine.start(t);
      osc.stop(t + dur + 0.05);
      tine.stop(t + 0.28);
    }
  };

  for (let l = 0; l < loops; l++) {
    const t0 = l * loopDur;
    const bar = 2.94; // relaxed ~81.6 BPM chill neo-soul pocket!
    const beat = bar / 4;

    // 4 lush jazzy Rhodes chords aligned across the 11.52s edit
    triggerRhodesChord(t0 + 0.02, 2.95, [220.0, 261.63, 329.63, 392.0, 493.88], 0.34); // Am9
    triggerRhodesChord(t0 + 3.04, 2.05, [196.0, 246.94, 293.66, 369.99, 440.0], 0.34); // Gmaj9
    triggerRhodesChord(t0 + 5.04, 3.05, [174.61, 220.0, 261.63, 329.63, 392.0], 0.36); // Fmaj9
    triggerRhodesChord(t0 + 8.04, 3.35, [164.81, 196.0, 246.94, 293.66, 392.0], 0.34); // Em7(11)

    // Warm deep bass notes locking into each cut
    const bassSeq: Array<[number, number, number]> = [
      [0.02, 1.0, 110.0],
      [1.04, 1.9, 110.0],
      [3.04, 1.9, 98.0],
      [5.04, 2.9, 87.31],
      [8.04, 3.2, 82.41],
    ];
    for (const [off, dur, f] of bassSeq) {
      const osc = offline.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = offline.createGain();
      g.gain.setValueAtTime(0.001, t0 + off);
      g.gain.linearRampToValueAtTime(0.28, t0 + off + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + Math.min(loopDur - 0.1, off + dur));
      osc.connect(g);
      g.connect(comp);
      osc.start(t0 + off);
      osc.stop(t0 + Math.min(loopDur, off + dur + 0.05));
    }

    // Laid-back boom-bap groove kicks & snares hitting right around the visual cut accents
    const kicks = [0.02, 1.04, 1.56, 2.65, 3.04, 4.48, 5.04, 5.56, 7.02, 8.04, 8.54, 10.25];
    const snares = [0.74, 2.22, 3.76, 5.92, 7.40, 8.84, 10.32];
    for (const k of kicks) triggerWarmKick(t0 + k, 0.44);
    for (const s of snares) triggerLoFiSnare(t0 + s, 0.24);

    // Subtle crisp hi-hat swing
    for (let i = 0; i < 30; i++) {
      const ht = t0 + i * (beat * 0.5) + (i % 2 === 1 ? 0.032 : 0);
      if (ht >= t0 + loopDur - 0.12) break;
      const src = offline.createBufferSource();
      src.buffer = noiseBuf;
      const hp = offline.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6800;
      const g = offline.createGain();
      g.gain.setValueAtTime(0.0001, ht);
      g.gain.linearRampToValueAtTime(i % 2 === 0 ? 0.045 : 0.026, ht + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, ht + 0.038);
      src.connect(hp);
      hp.connect(g);
      g.connect(comp);
      src.start(ht);
      src.stop(ht + 0.05);
    }
  }

  return await offline.startRendering();
}

export async function renderMacroDropsRefAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  return decodeAndLoopReferenceTrack(
    MACRO_DROPS_REF_VIDEO_URL,
    MACRO_DROPS_DURATION,
    loops,
    sampleRate,
    renderMacroDropsAudioBuffer
  );
}

/**
 * 11.07s High-Energy Kinetic Trap-Phonk Motion Design Track synced to exact Squad Splash beats:
 * - 0.00s–1.54s: Tumble drop-in & V-lineup lock (0.70s / 1.30s hits)
 * - 1.54s–1.85s: Foreground whip-wipe swoosh
 * - 1.85s–3.55s: Weightless floating trio ambient build -> 3.35s HUGE 808 BASS DROP!
 * - 3.63s–4.92s: High-speed drop-stack percussion & kinetic impacts
 * - 4.92s–6.18s: 200ms colorway strobe snare-rolls (5.17, 5.37, 5.57, 5.77s)
 * - 6.18s–7.56s: Wipe-reveal sweep & 6.75s lineup impact lock
 * - 7.57s–9.26s: Vibrant lime-backdrop hero rise with heavy dark 808 sub
 * - 9.27s–11.07s: Zoom-out tension -> 10.05s EXPLOSIVE LIQUID SPLASH IMPACT!
 */
export async function renderSquadSplashAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const loopDur = SQUAD_SPLASH_DURATION;
  const totalDur = loopDur * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);

  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -10;
  comp.ratio.value = 4.2;
  const master = offline.createGain();
  master.gain.value = 0.88;
  comp.connect(master);
  master.connect(offline.destination);

  const noiseBuf = offline.createBuffer(2, sampleRate * 2, sampleRate);
  let seed = 0x91d4f23a;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let ch = 0; ch < 2; ch++) {
    const d = noiseBuf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
  }

  const trigger808 = (t: number, fStart: number, fEnd: number, dur: number, amp = 0.52) => {
    if (t >= totalDur - 0.05) return;
    const osc = offline.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, fEnd), t + Math.min(0.11, dur * 0.35));
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, totalDur - t));
    osc.connect(g);
    g.connect(comp);
    osc.start(t);
    osc.stop(t + Math.min(dur + 0.04, totalDur - t + 0.02));
  };

  const triggerClap = (t: number, amp = 0.28) => {
    if (t >= totalDur - 0.04) return;
    const src = offline.createBufferSource();
    src.buffer = noiseBuf;
    const bp = offline.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2150;
    bp.Q.value = 1.1;
    const g = offline.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    src.connect(bp);
    bp.connect(g);
    g.connect(comp);
    src.start(t);
    src.stop(t + 0.16);
  };

  const triggerWhoosh = (t: number, dur: number, f0: number, f1: number, amp = 0.22) => {
    if (t >= totalDur - 0.04) return;
    const src = offline.createBufferSource();
    src.buffer = noiseBuf;
    const bp = offline.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.9;
    bp.frequency.setValueAtTime(f0, t);
    bp.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.55);
    bp.frequency.exponentialRampToValueAtTime(Math.max(180, f0 * 0.6), t + dur);
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(comp);
    src.start(t);
    src.stop(t + dur + 0.03);
  };

  const triggerDarkSynth = (t: number, dur: number, freqs: number[], amp: number) => {
    for (let i = 0; i < freqs.length; i++) {
      const osc = offline.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freqs[i];
      const lp = offline.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, t);
      lp.frequency.exponentialRampToValueAtTime(1600, t + 0.14);
      lp.frequency.exponentialRampToValueAtTime(360, t + dur);
      const g = offline.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp / freqs.length, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(comp);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    }
  };

  for (let l = 0; l < loops; l++) {
    const t0 = l * loopDur;

    // Act 1 (0.00–1.54s): Crisp tumble hits + moody intro chord
    triggerDarkSynth(t0 + 0.04, 1.5, [110.0, 164.81, 220.0], 0.16);
    trigger808(t0 + 0.36, 130, 52, 0.24, 0.34);
    trigger808(t0 + 0.70, 125, 48, 0.36, 0.46);
    trigger808(t0 + 1.30, 135, 45, 0.34, 0.48);

    // Act 2 (1.54–1.85s): Foreground wipe-through swoosh
    triggerWhoosh(t0 + 1.54, 0.34, 240, 2600, 0.28);

    // Act 3 (1.85–3.55s): Floating trio pad + sub riser into 3.35s DROP!
    triggerDarkSynth(t0 + 1.88, 1.55, [130.81, 196.0, 246.94], 0.15);
    triggerWhoosh(t0 + 3.18, 0.38, 300, 3200, 0.24);

    // BIG BEAT DROP at 3.35s–6.18s (Drop-stack & 200ms Colorway Strobe!)
    const trapKicks = [3.35, 3.68, 4.02, 4.35, 4.72, 4.92, 5.17, 5.37, 5.57, 5.77, 6.02];
    for (const k of trapKicks) {
      trigger808(t0 + k, 138, 44, 0.30, k === 3.35 || k === 4.92 ? 0.58 : 0.44);
    }
    const trapClaps = [3.85, 4.52, 5.17, 5.37, 5.57, 5.77];
    for (const c of trapClaps) triggerClap(t0 + c, 0.26);
    triggerDarkSynth(t0 + 3.35, 1.55, [110.0, 146.83, 220.0, 261.63], 0.26);
    triggerDarkSynth(t0 + 4.92, 1.25, [123.47, 164.81, 246.94, 293.66], 0.28);

    // Act 6 (6.18–7.56s): Wipe-reveal whoosh & 6.75s lineup lock slam!
    triggerWhoosh(t0 + 6.18, 0.72, 220, 2100, 0.26);
    trigger808(t0 + 6.75, 142, 42, 0.52, 0.56);
    triggerClap(t0 + 6.75, 0.24);
    triggerDarkSynth(t0 + 6.75, 0.80, [110.0, 164.81, 220.0], 0.24);

    // Act 7 (7.57–9.26s): Electric Lime Flip + Slow Hero Rise
    trigger808(t0 + 7.57, 128, 39, 0.78, 0.58);
    trigger808(t0 + 8.04, 118, 44, 0.46, 0.46);
    trigger808(t0 + 8.68, 122, 42, 0.52, 0.48);
    triggerClap(t0 + 8.32, 0.22);
    triggerDarkSynth(t0 + 7.57, 1.65, [98.0, 146.83, 196.0, 293.66], 0.28);

    // Act 8 (9.27–11.07s): Zoom-Out Tension -> 10.05s EXPLOSIVE LIQUID SPLASH!
    trigger808(t0 + 9.27, 132, 44, 0.45, 0.48);
    triggerWhoosh(t0 + 9.68, 0.38, 280, 3400, 0.24);
    // 10.05s HUGE SPLASH IMPACT + liquid burst fizz!
    trigger808(t0 + 10.05, 156, 36, 0.92, 0.64);
    triggerClap(t0 + 10.05, 0.34);
    triggerWhoosh(t0 + 10.02, 0.95, 1400, 5400, 0.30);
    triggerDarkSynth(t0 + 10.05, 0.98, [110.0, 164.81, 220.0, 329.63], 0.32);
  }

  return await offline.startRendering();
}

export async function renderSquadSplashRefAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  return decodeAndLoopReferenceTrack(
    SQUAD_SPLASH_REF_VIDEO_URL,
    SQUAD_SPLASH_DURATION,
    loops,
    sampleRate,
    renderSquadSplashAudioBuffer
  );
}

/**
 * 9.12s Crisp Rhythmic Stomp-Clap & Snap Percussion Track synced to every stop-motion step
 * and exact 360ms color-block beat cut (6.16, 6.52, 6.88, 7.24, 7.60, 7.96, 8.32s).
 */
export async function renderFlatlayStopmoAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const loopDur = FLATLAY_STOPMO_DURATION;
  const totalDur = loopDur * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);

  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -11;
  comp.ratio.value = 3.5;
  const master = offline.createGain();
  master.gain.value = 0.88;
  comp.connect(master);
  master.connect(offline.destination);

  const noiseBuf = offline.createBuffer(2, sampleRate * 1.5, sampleRate);
  let seed = 0x55a19b2e;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let ch = 0; ch < 2; ch++) {
    const d = noiseBuf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
  }

  const triggerStomp = (t: number, amp = 0.52) => {
    if (t >= totalDur - 0.04) return;
    const osc = offline.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.07);
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(g);
    g.connect(comp);
    osc.start(t);
    osc.stop(t + 0.24);
  };

  // Layered crisp acoustic handclap (3 micro-staggered bursts 8ms apart!)
  const triggerClap = (t: number, amp = 0.38) => {
    if (t >= totalDur - 0.04) return;
    const offsets = [0, 0.009, 0.019];
    for (let k = 0; k < offsets.length; k++) {
      const ct = t + offsets[k];
      const src = offline.createBufferSource();
      src.buffer = noiseBuf;
      const bp = offline.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1480 + k * 280;
      bp.Q.value = 1.4;
      const g = offline.createGain();
      g.gain.setValueAtTime(0.0001, ct);
      g.gain.linearRampToValueAtTime(amp * (k === 2 ? 1.0 : 0.62), ct + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, ct + (k === 2 ? 0.14 : 0.032));
      src.connect(bp);
      bp.connect(g);
      g.connect(comp);
      src.start(ct);
      src.stop(ct + 0.16);
    }
  };

  const triggerSnap = (t: number, amp = 0.22) => {
    if (t >= totalDur - 0.03) return;
    const osc = offline.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2200, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.022);
    const g = offline.createGain();
    g.gain.setValueAtTime(amp, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    osc.connect(g);
    g.connect(comp);
    osc.start(t);
    osc.stop(t + 0.045);
  };

  for (let l = 0; l < loops; l++) {
    const t0 = l * loopDur;
    const stomps = [0.04, 0.68, 1.0, 1.6, 2.52, 3.12, 4.08, 4.64, 5.6, 6.16, 6.88, 7.6, 8.32];
    const claps = [0.44, 1.0, 1.4, 1.96, 2.52, 3.12, 3.68, 4.44, 5.0, 5.6, 6.16, 6.52, 6.88, 7.24, 7.6, 7.96, 8.32];
    const snaps = [1.5, 1.7, 2.1, 2.3, 2.7, 2.9, 3.3, 3.5, 4.24, 4.76, 5.28, 5.88];

    for (const s of stomps) triggerStomp(t0 + s, s >= 6.16 ? 0.56 : 0.46);
    for (const c of claps) triggerClap(t0 + c, c >= 6.16 ? 0.42 : 0.34);
    for (const sn of snaps) triggerSnap(t0 + sn, 0.2);
  }

  return await offline.startRendering();
}

export async function renderFlatlayStopmoRefAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  return decodeAndLoopReferenceTrack(
    FLATLAY_STOPMO_REF_VIDEO_URL,
    FLATLAY_STOPMO_DURATION,
    loops,
    sampleRate,
    renderFlatlayStopmoAudioBuffer
  );
}

/**
 * 11.50s Glossy Future-Funk / Lush Brass Synth Groove synced to Chilly's exact 6 cuts:
 * - 0.00s–2.32s: Ethereal swelling synth-brass pad as paint coats the cap
 * - 2.32s–7.18s: Punchy futuristic groove locking hard cuts at 2.47s, 3.43s, 4.33s, 5.83s
 * - 7.18s–7.62s: Crisp dramatic audio breath before final 7.80s hero reveal drop!
 * - 7.62s–11.50s: Triumphant warm groove tail resolving into silky matte finish hold
 */
export async function renderPaintPourAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const loopDur = PAINT_POUR_DURATION;
  const totalDur = loopDur * Math.max(1, loops);
  const offline = new OfflineAudioContext(2, Math.ceil(totalDur * sampleRate), sampleRate);

  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -11;
  comp.ratio.value = 3.6;
  const master = offline.createGain();
  master.gain.value = 0.86;
  comp.connect(master);
  master.connect(offline.destination);

  const noiseBuf = offline.createBuffer(2, sampleRate * 1.5, sampleRate);
  let seed = 0x73c91a4d;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let ch = 0; ch < 2; ch++) {
    const d = noiseBuf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
  }

  const triggerBrassChord = (t: number, dur: number, freqs: number[], amp: number, swell = false) => {
    for (let i = 0; i < freqs.length; i++) {
      const osc = offline.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freqs[i];
      const lp = offline.createBiquadFilter();
      lp.type = 'lowpass';
      if (swell) {
        lp.frequency.setValueAtTime(260, t);
        lp.frequency.exponentialRampToValueAtTime(1950, t + dur * 0.78);
        lp.frequency.exponentialRampToValueAtTime(340, t + dur);
      } else {
        lp.frequency.setValueAtTime(2100, t);
        lp.frequency.exponentialRampToValueAtTime(640, t + dur);
      }
      const g = offline.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp / freqs.length, t + (swell ? dur * 0.65 : 0.03));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const pan = offline.createStereoPanner();
      pan.pan.value = ((i / Math.max(1, freqs.length - 1)) - 0.5) * 0.6;
      osc.connect(lp);
      lp.connect(g);
      g.connect(pan);
      pan.connect(comp);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    }
  };

  const triggerPunchKick = (t: number, amp = 0.52) => {
    if (t >= totalDur - 0.04) return;
    const osc = offline.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(126, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.09);
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(g);
    g.connect(comp);
    osc.start(t);
    osc.stop(t + 0.3);
  };

  const triggerCrispSnare = (t: number, amp = 0.28) => {
    if (t >= totalDur - 0.04) return;
    const src = offline.createBufferSource();
    src.buffer = noiseBuf;
    const bp = offline.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2300;
    bp.Q.value = 0.9;
    const g = offline.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    src.connect(bp);
    bp.connect(g);
    g.connect(comp);
    src.start(t);
    src.stop(t + 0.16);
  };

  for (let l = 0; l < loops; l++) {
    const t0 = l * loopDur;

    // 0.00s–1.85s: Warm swelling synth-brass bloom as paint drips from cap
    triggerBrassChord(t0 + 0.04, 1.75, [196.0, 246.94, 293.66, 369.99], 0.22, true);

    // 2.32s–7.18s: Lush future-funk groove drops right on the Shot 2–5 cuts!
    triggerBrassChord(t0 + 2.32, 1.05, [174.61, 220.0, 261.63, 329.63], 0.34, false);
    triggerBrassChord(t0 + 3.43, 0.88, [196.0, 246.94, 293.66, 369.99], 0.34, false);
    triggerBrassChord(t0 + 4.33, 1.45, [164.81, 196.0, 246.94, 329.63], 0.34, false);
    triggerBrassChord(t0 + 5.83, 1.25, [146.83, 220.0, 261.63, 329.63], 0.36, false);

    // 7.64s–10.65s: Triumphant post-pause reveal groove!
    triggerBrassChord(t0 + 7.64, 1.15, [174.61, 220.0, 261.63, 349.23], 0.38, false);
    triggerBrassChord(t0 + 8.84, 1.75, [196.0, 246.94, 293.66, 392.0], 0.34, false);

    const kicks = [2.32, 2.88, 3.43, 4.04, 4.33, 4.96, 5.32, 5.83, 6.2, 6.72, 7.64, 8.24, 8.84, 9.4, 9.96];
    const snares = [2.72, 3.52, 4.72, 5.4, 6.08, 6.8, 8.04, 8.72, 9.36, 10.04];
    for (const k of kicks) triggerPunchKick(t0 + k, k === 2.32 || k === 7.64 ? 0.56 : 0.44);
    for (const s of snares) triggerCrispSnare(t0 + s, 0.27);
  }

  return await offline.startRendering();
}

export async function renderPaintPourRefAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  return decodeAndLoopReferenceTrack(
    PAINT_POUR_REF_VIDEO_URL,
    PAINT_POUR_DURATION,
    loops,
    sampleRate,
    renderPaintPourAudioBuffer
  );
}
