export const OCTOPUS_FILM_DURATION = 30.25; // exact 30.250s duration of uploaded reference video (726 frames @ 24fps)
export const OCTOPUS_FILM_FPS = 60;
export const OCTOPUS_FILM_TOTAL_FRAMES = Math.round(OCTOPUS_FILM_DURATION * OCTOPUS_FILM_FPS); // 1815 frames
export const OCTOPUS_REFERENCE_VIDEO_URL =
  '/assets/aistudio/47948f4b46a8047af0e29ece6500d6fd_720w_c3680cde.mp4';

/**
 * Generates a deterministic 30.25s tactile aquatic studio foley & cinematic abyssal soundscape
 * synced to the exact lighting & grip phases of the Octopus-Latching Lizzard Flask commercial:
 * - 0.00–5.50s: High-key studio mist, subtle wet suction micro-clicks, organic low pulse
 * - 5.50–14.50s: Tightening tentacle grip swells & crystalline water droplet plinks
 * - 14.50–23.00s: Deep-sea obsidian blackout eclipse — resonant 41 Hz sub-bass pressure drop & sonar shimmer
 * - 23.00–30.25s: Return to crisp studio white — cascading water beads & commanding bass resolve
 */
export async function renderLizzardOctopusAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const loopDur = OCTOPUS_FILM_DURATION;
  const totalDur = loopDur * Math.max(1, loops);
  const frameCount = Math.ceil(totalDur * sampleRate);

  const offline = new OfflineAudioContext(2, frameCount, sampleRate);

  // Master gentle dynamics compressor + output gain
  const masterGain = offline.createGain();
  masterGain.gain.value = 0.88;
  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.knee.value = 18;
  comp.ratio.value = 3.5;
  comp.attack.value = 0.008;
  comp.release.value = 0.22;
  comp.connect(masterGain);
  masterGain.connect(offline.destination);

  // Shared deterministic noise buffer (3s stereo)
  const noiseLen = sampleRate * 3;
  const noiseBuf = offline.createBuffer(2, noiseLen, sampleRate);
  let seed = 0x71c42e89;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let ch = 0; ch < 2; ch++) {
    const data = noiseBuf.getChannelData(ch);
    for (let i = 0; i < noiseLen; i++) {
      data[i] = rand() * 2 - 1;
    }
  }

  // Helper: crystalline water droplet (fast upward pitch-chirped sine resonance)
  const triggerDroplet = (atSec: number, panVal: number, baseFreq: number, gainPeak: number) => {
    if (atSec < 0 || atSec >= totalDur - 0.05) return;
    const osc = offline.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, atSec);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.95, atSec + 0.045);

    const g = offline.createGain();
    g.gain.setValueAtTime(0.0001, atSec);
    g.gain.linearRampToValueAtTime(gainPeak, atSec + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, atSec + 0.095);

    const pan = offline.createStereoPanner();
    pan.pan.value = Math.max(-0.85, Math.min(0.85, panVal));

    osc.connect(g);
    g.connect(pan);
    pan.connect(comp);
    osc.start(atSec);
    osc.stop(atSec + 0.11);
  };

  // Helper: tactile wet suction-cup latch pop (short low-mid bandpass burst + pitch pop)
  const triggerSuctionPop = (atSec: number, panVal: number, freq: number, gainPeak: number) => {
    if (atSec < 0 || atSec >= totalDur - 0.06) return;
    const osc = offline.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.55, atSec);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, atSec + 0.022);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, atSec + 0.055);

    const filt = offline.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = freq * 1.1;
    filt.Q.value = 3.2;

    const g = offline.createGain();
    g.gain.setValueAtTime(0.0001, atSec);
    g.gain.linearRampToValueAtTime(gainPeak, atSec + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, atSec + 0.065);

    const pan = offline.createStereoPanner();
    pan.pan.value = Math.max(-0.8, Math.min(0.8, panVal));

    osc.connect(filt);
    filt.connect(g);
    g.connect(pan);
    pan.connect(comp);
    osc.start(atSec);
    osc.stop(atSec + 0.08);
  };

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const t0 = loopIdx * loopDur;

    // 1. Continuous Atmospheric Water/Air Bed (bright airy mist in studio, deep muffled ocean in eclipse!)
    const bedSrc = offline.createBufferSource();
    bedSrc.buffer = noiseBuf;
    bedSrc.loop = true;

    const bedFilter = offline.createBiquadFilter();
    bedFilter.type = 'bandpass';
    bedFilter.Q.value = 1.4;
    bedFilter.frequency.setValueAtTime(1450, t0);
    bedFilter.frequency.linearRampToValueAtTime(1650, t0 + 14.0);
    bedFilter.frequency.exponentialRampToValueAtTime(240, t0 + 16.5); // plunges underwater at blackout!
    bedFilter.frequency.setValueAtTime(210, t0 + 22.8);
    bedFilter.frequency.exponentialRampToValueAtTime(1750, t0 + 25.8); // rises back into crisp bright studio!
    bedFilter.frequency.linearRampToValueAtTime(1500, t0 + loopDur);

    const bedGain = offline.createGain();
    bedGain.gain.setValueAtTime(0.001, t0);
    bedGain.gain.linearRampToValueAtTime(0.045, t0 + 1.2);
    bedGain.gain.linearRampToValueAtTime(0.055, t0 + 14.5);
    bedGain.gain.linearRampToValueAtTime(0.095, t0 + 17.0);
    bedGain.gain.linearRampToValueAtTime(0.05, t0 + 26.0);
    bedGain.gain.linearRampToValueAtTime(0.001, t0 + loopDur - 0.15);

    bedSrc.connect(bedFilter);
    bedFilter.connect(bedGain);
    bedGain.connect(comp);
    bedSrc.start(t0);
    bedSrc.stop(t0 + loopDur);

    // 2. Cinematic Deep Sub-Bass & Harmonic Pad (swells massively during the 14.5s -> 23.0s obsidian eclipse!)
    const subOsc = offline.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(55.0, t0); // A1
    subOsc.frequency.linearRampToValueAtTime(55.0, t0 + 14.2);
    subOsc.frequency.exponentialRampToValueAtTime(41.2, t0 + 16.2); // E1 deep abyssal drop!
    subOsc.frequency.setValueAtTime(41.2, t0 + 22.8);
    subOsc.frequency.exponentialRampToValueAtTime(55.0, t0 + 25.6); // A1 hero resolve

    const subGain = offline.createGain();
    subGain.gain.setValueAtTime(0.001, t0);
    subGain.gain.linearRampToValueAtTime(0.14, t0 + 2.2);
    subGain.gain.linearRampToValueAtTime(0.19, t0 + 13.8);
    subGain.gain.linearRampToValueAtTime(0.36, t0 + 16.6); // massive sub pressure in obsidian eclipse
    subGain.gain.linearRampToValueAtTime(0.32, t0 + 22.5);
    subGain.gain.linearRampToValueAtTime(0.22, t0 + 26.0);
    subGain.gain.linearRampToValueAtTime(0.001, t0 + loopDur - 0.15);

    subOsc.connect(subGain);
    subGain.connect(comp);
    subOsc.start(t0);
    subOsc.stop(t0 + loopDur);

    // Warm dark cello-like 5th harmonic drone
    const padOsc = offline.createOscillator();
    padOsc.type = 'sawtooth';
    padOsc.frequency.setValueAtTime(110.0, t0);
    padOsc.frequency.setValueAtTime(110.0, t0 + 14.4);
    padOsc.frequency.exponentialRampToValueAtTime(82.41, t0 + 16.2);
    padOsc.frequency.setValueAtTime(82.41, t0 + 23.0);
    padOsc.frequency.exponentialRampToValueAtTime(110.0, t0 + 25.5);

    const padLp = offline.createBiquadFilter();
    padLp.type = 'lowpass';
    padLp.frequency.setValueAtTime(340, t0);
    padLp.frequency.linearRampToValueAtTime(460, t0 + 14.0);
    padLp.frequency.linearRampToValueAtTime(220, t0 + 17.5);
    padLp.frequency.linearRampToValueAtTime(540, t0 + 26.2);
    padLp.Q.value = 1.6;

    const padGain = offline.createGain();
    padGain.gain.setValueAtTime(0.001, t0);
    padGain.gain.linearRampToValueAtTime(0.065, t0 + 2.5);
    padGain.gain.linearRampToValueAtTime(0.11, t0 + 16.8);
    padGain.gain.linearRampToValueAtTime(0.085, t0 + 26.5);
    padGain.gain.linearRampToValueAtTime(0.001, t0 + loopDur - 0.15);

    padOsc.connect(padLp);
    padLp.connect(padGain);
    padGain.connect(comp);
    padOsc.start(t0);
    padOsc.stop(t0 + loopDur);

    // 3. Soft Sonar / Glass Bell Shimmer Notes at Act Transitions (0.4s, 6.0s, 15.6s, 19.2s, 25.2s)
    const chimeCues: Array<[number, number, number]> = [
      [0.6, 440.0, 0.045],
      [6.2, 523.25, 0.05],
      [15.4, 329.63, 0.085], // eclipse entry
      [19.2, 246.94, 0.07],  // deep overhead hold
      [25.0, 440.0, 0.075],  // bright studio return
      [27.8, 659.25, 0.045], // shimmering hero end hold
    ];
    for (const [offset, freq, peak] of chimeCues) {
      const start = t0 + offset;
      const osc = offline.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = offline.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 2.8);
      osc.connect(g);
      g.connect(comp);
      osc.start(start);
      osc.stop(start + 2.9);
    }

    // 4. Tactile Wet Suction-Cup Latch Pops (concentrated during initial coil latch & final double-coil squeeze!)
    for (let s = 0; s < 34; s++) {
      const frac = s / 34;
      const timeInLoop =
        frac < 0.45
          ? 0.4 + frac * 12.5
          : frac < 0.72
          ? 7.0 + (frac - 0.45) * 26.0
          : 23.4 + (frac - 0.72) * 21.0;
      const panVal = (rand() - 0.5) * 1.1;
      const f = 190 + rand() * 240;
      triggerSuctionPop(t0 + timeInLoop, panVal, f, 0.045 + rand() * 0.045);
    }

    // 5. Crystalline Falling Water Droplet Plinks (synced to heavy drip phases 5.5–14.8s & 24.5–30.0s!)
    for (let d = 0; d < 62; d++) {
      const inSecondBurst = d >= 34;
      const timeInLoop = inSecondBurst
        ? 24.2 + rand() * 5.6
        : 5.2 + rand() * 9.8;
      const panVal = (rand() - 0.5) * 1.4;
      const f = 920 + rand() * 1450;
      const gain = inSecondBurst ? 0.055 + rand() * 0.055 : 0.045 + rand() * 0.05;
      triggerDroplet(t0 + timeInLoop, panVal, f, gain);
    }
  }

  return await offline.startRendering();
}
