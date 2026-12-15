import { AOR_RADIUS_ARMS_DURATION } from '../engine/aorRadiusArmsTimeline';

/**
 * Procedural 90 BPM Dark Trap / Urban Product Commercial Sound Engine
 * for Projects 86 & 87 — Absolute Offroad · Land Cruiser Radius Arms (11.00s)
 *
 * Beat-locked to the exact reference commercial audio onsets:
 *  - 0.00–1.60s: Punchy 808 kick + metallic thud bounces as the 5 arms land into lineup
 *  - 1.60s: High-velocity vertical whoosh into zero-gravity sub-bass swell
 *  - 3.55–4.77s: Crisp snap flash + rapid horizontal whip-pan air-cuts
 *  - 4.77–5.85s: 5 razor-sharp beat-locked colour-swap percussive clicks/slams
 *  - 5.85–7.57s: Driving trap snare/hat groove building into the 7.57s climax drop
 *  - 7.57s: Massive sub-bass 808 drop on vibrant colour backdrop cut
 *  - 9.27s: Explosive liquid-splash impact burst + glossy high-frequency shimmer tail
 */

function scheduleAorRadiusArmsAudio(
  ctx: BaseAudioContext,
  dest: AudioNode,
  startOffsetSec: number,
  playFromTime: number
): void {
  const now = startOffsetSec;
  const beat = 60 / 90; // 0.6667s (matches exact 0.67s / 1.33s / 3.33s / 6.70s reference onsets)

  const master = ctx.createGain();
  master.gain.value = 0.85;
  master.connect(dest);

  // Create reusable noise buffer
  const noiseLen = Math.floor(ctx.sampleRate * 1.2);
  const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const ch = noiseBuf.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) {
    ch[i] = Math.random() * 2 - 1;
  }

  const at = (t: number) => now + (t - playFromTime);
  const shouldPlay = (t: number, tol = 0.02) => t >= playFromTime - tol && t < AOR_RADIUS_ARMS_DURATION;

  const trigger808Kick = (t: number, gainPeak = 0.72, tail = 0.34, startHz = 135, endHz = 39) => {
    if (!shouldPlay(t)) return;
    const when = Math.max(now, at(t));
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, when);
    osc.frequency.exponentialRampToValueAtTime(endHz, when + 0.065);
    osc.frequency.exponentialRampToValueAtTime(32, when + tail);
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(gainPeak, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, when + tail);
    osc.connect(g);
    g.connect(master);
    osc.start(when);
    osc.stop(when + tail + 0.02);
  };

  const triggerTrapSnare = (t: number, gainPeak = 0.34) => {
    if (!shouldPlay(t)) return;
    const when = Math.max(now, at(t));
    // Crisp body
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, when);
    osc.frequency.exponentialRampToValueAtTime(115, when + 0.07);
    og.gain.setValueAtTime(gainPeak * 0.65, when);
    og.gain.exponentialRampToValueAtTime(0.001, when + 0.09);
    osc.connect(og);
    og.connect(master);
    osc.start(when);
    osc.stop(when + 0.1);

    // Filtered noise clap/snap
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 2400;
    filt.Q.value = 1.1;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gainPeak, when);
    ng.gain.exponentialRampToValueAtTime(0.001, when + 0.14);
    src.connect(filt);
    filt.connect(ng);
    ng.connect(master);
    src.start(when);
    src.stop(when + 0.16);
  };

  const triggerHiHat = (t: number, gainPeak = 0.11, decay = 0.045) => {
    if (!shouldPlay(t)) return;
    const when = Math.max(now, at(t));
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainPeak, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + decay);
    src.connect(hp);
    hp.connect(g);
    g.connect(master);
    src.start(when);
    src.stop(when + decay + 0.01);
  };

  const triggerDarkPad = (t: number, dur: number, freq: number, gainPeak = 0.13) => {
    if (!shouldPlay(t, dur)) return;
    const when = Math.max(now, at(t));
    const remaining = Math.min(dur, AOR_RADIUS_ARMS_DURATION - Math.max(t, playFromTime));
    if (remaining <= 0.04) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.value = freq;
    osc2.frequency.value = freq * 1.006;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, when);
    lp.frequency.linearRampToValueAtTime(760, when + remaining * 0.5);
    lp.frequency.linearRampToValueAtTime(340, when + remaining);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(gainPeak, when + Math.min(0.18, remaining * 0.3));
    g.gain.exponentialRampToValueAtTime(0.001, when + remaining);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(g);
    g.connect(master);
    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + remaining + 0.03);
    osc2.stop(when + remaining + 0.03);
  };

  const triggerWhoosh = (t: number, dur: number, startFreq: number, endFreq: number, gainPeak = 0.28) => {
    if (!shouldPlay(t)) return;
    const when = Math.max(now, at(t));
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.0;
    bp.frequency.setValueAtTime(startFreq, when);
    bp.frequency.exponentialRampToValueAtTime(endFreq, when + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(gainPeak, when + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(master);
    src.start(when);
    src.stop(when + dur + 0.02);
  };

  const triggerMetalClink = (t: number, pitch = 920, gainPeak = 0.16) => {
    if (!shouldPlay(t)) return;
    const when = Math.max(now, at(t));
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, when);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, when + 0.08);
    g.gain.setValueAtTime(gainPeak, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.09);
    osc.connect(g);
    g.connect(master);
    osc.start(when);
    osc.stop(when + 0.1);
  };

  // 1) Dark atmospheric bass-pad bed (F minor trap mood: F2 -> Db2 -> Eb2 -> F2)
  triggerDarkPad(0.0, 2.65, 87.31, 0.12);
  triggerDarkPad(2.65, 2.1, 69.3, 0.13);
  triggerDarkPad(4.75, 2.8, 77.78, 0.14);
  triggerDarkPad(7.57, 3.4, 87.31, 0.18);

  // 2) Driving 90 BPM Trap Beat Grid across the full 11.00s commercial
  const kickTimes = [
    0.04, 0.67, 1.33, 1.76, 2.33, 3.0, 3.63, 4.0, 4.45,
    4.77, 5.19, 5.62, 6.0, 6.67, 7.0, 7.33,
    7.57, 8.22, 8.88, 9.27, 9.93, 10.45,
  ];
  for (const kt of kickTimes) {
    const heavy = kt === 7.57 || kt === 9.27 || kt === 0.04;
    trigger808Kick(kt, heavy ? 0.85 : 0.58, heavy ? 0.48 : 0.28, heavy ? 155 : 128, heavy ? 34 : 40);
  }

  const snareTimes = [0.67, 1.33, 2.0, 2.67, 3.33, 4.0, 4.67, 6.0, 6.67, 7.33, 8.22, 8.88, 9.93, 10.58];
  for (const st of snareTimes) {
    triggerTrapSnare(st, st >= 7.57 ? 0.4 : 0.28);
  }

  // Crisp 16th/8th hi-hat groove
  for (let i = 0; i < 64; i++) {
    const ht = i * (beat / 4);
    if (ht >= AOR_RADIUS_ARMS_DURATION - 0.1) break;
    const isRoll = (ht > 3.2 && ht < 3.55) || (ht > 7.2 && ht < 7.55) || (ht > 9.05 && ht < 9.26);
    if (i % 2 === 0 || isRoll) {
      triggerHiHat(ht, isRoll ? 0.14 : 0.085, isRoll ? 0.03 : 0.045);
    }
  }

  // 3) Shot-specific Foley & Kinetic Transitions
  // Shot 1: 5 steel arms landing bounce clinks
  triggerMetalClink(0.18, 720, 0.14);
  triggerMetalClink(0.36, 860, 0.13);
  triggerMetalClink(0.54, 980, 0.13);
  triggerMetalClink(0.74, 1120, 0.12);
  triggerMetalClink(0.92, 1240, 0.12);

  // Shot 2: Smash-zoom vertical whoosh
  triggerWhoosh(1.56, 0.24, 340, 2900, 0.34);

  // Shot 3: Flash snap + whip-pan air-cuts
  triggerWhoosh(3.52, 0.2, 500, 3200, 0.3);
  triggerWhoosh(3.92, 0.22, 900, 2600, 0.26);
  triggerWhoosh(4.18, 0.22, 1100, 3000, 0.26);
  triggerWhoosh(4.44, 0.22, 800, 2200, 0.24);

  // Shot 4: Rapid 5-colour swap precision clicks
  [4.77, 4.98, 5.19, 5.4, 5.62].forEach((t, idx) => {
    triggerMetalClink(t, 820 + idx * 145, 0.22);
  });

  // Shot 5: Re-assembly whoosh
  triggerWhoosh(5.82, 0.34, 420, 1900, 0.26);

  // Shot 6: Vibrant backdrop hard-cut riser & bass impact
  triggerWhoosh(7.35, 0.26, 260, 3600, 0.34);

  // Shot 7: 9.27s Climax Liquid Pigment Splash Burst!
  triggerWhoosh(9.23, 0.58, 3200, 480, 0.44);
  triggerWhoosh(9.27, 0.85, 6200, 1400, 0.24); // glossy liquid spray shimmer
  triggerMetalClink(9.27, 1380, 0.24);
}

export class AorRadiusArmsSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted = false;
  private isPlaying = false;
  private lastCycle = -1;
  private activeSourceStopTime = 0;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.9;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    this.lastCycle = -1;
    if (this.ctx && this.masterGain) {
      // Disconnect & rebuild clean master node to silence scheduled nodes cleanly
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.9;
      this.masterGain.connect(this.ctx.destination);
    }
  }

  public sync(timelineTime: number, playing: boolean): void {
    if (!playing) {
      if (this.isPlaying) this.stop();
      return;
    }
    this.unlock();
    if (!this.ctx || !this.masterGain) return;

    const cycle = Math.floor(timelineTime / AOR_RADIUS_ARMS_DURATION);
    const localT = timelineTime % AOR_RADIUS_ARMS_DURATION;

    if (!this.isPlaying || cycle !== this.lastCycle || this.ctx.currentTime > this.activeSourceStopTime) {
      this.stop();
      this.isPlaying = true;
      this.lastCycle = cycle;
      const startAt = this.ctx.currentTime + 0.015;
      scheduleAorRadiusArmsAudio(this.ctx, this.masterGain, startAt, localT);
      this.activeSourceStopTime = startAt + Math.max(0.1, AOR_RADIUS_ARMS_DURATION - localT);
    }
  }
}

export async function renderAorRadiusArmsOfflineAudioBuffer(
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  const count = Math.max(1, Math.round(loops));
  const totalSamples = Math.ceil(AOR_RADIUS_ARMS_DURATION * count * sampleRate);
  const offline = new OfflineCtx(2, totalSamples, sampleRate);
  for (let i = 0; i < count; i++) {
    scheduleAorRadiusArmsAudio(offline, offline.destination, i * AOR_RADIUS_ARMS_DURATION, 0);
  }
  return offline.startRendering();
}
