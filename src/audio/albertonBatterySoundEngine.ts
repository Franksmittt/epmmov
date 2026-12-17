import { ALBERTON_BATTERY_DURATION } from '../engine/albertonBatteryTimeline';

// ============================================================================
// ALBERTON BATTERY MART · MINIMALISTIC 110 BPM SOUNDTRACK + TACTILE SFX (14.00s)
//
// Track: /assets/aistudio/Minimalistic_c947ee96.wav (44.1kHz stereo, 110.00 BPM)
// Exact slice: 130.360s → 144.360s (Bars 60–64 peak finale + natural 3s outro tail)
//
// Beat-to-visual lock:
//   0.000s (130.360s, Bar 60 Beat 1) : Warm 1180 Hz veiled intro while ABM squircle launches
//   2.182s (132.542s, Bar 61 Beat 1) : Hand cursor clicks (2.18s) → filter snaps open wide
//                                      right as the bright bell/marimba peak enters!
//   4.364s (134.724s, Bar 62 Beat 1) : GPS radar lock & road tilt; Beat 2 (4.91s) → "Battery's here!"
//   6.545s (136.906s, Bar 63 Beat 1) : Map contracts (6.55s); Beat 2 (7.09s) → "Delivered in Alberton."
//  10.364s (140.724s, Bar 64 Beat 4) : Final kick hit of the entire track
//  10.909s (141.269s, Bar 65 Beat 1) : Drums drop out cleanly 91ms before white→black implosion (11.00s)
//  11.000s → 14.000s                 : Track's own real 3.0s reverb tail resolves over black endcard
// ============================================================================

export const ALBERTON_TRACK_URL = '/assets/aistudio/Minimalistic_c947ee96.wav';
export const ALBERTON_TRACK_BPM = 110;
export const ALBERTON_TRACK_SLICE_START = 130.36; // Exact Bar 60 Beat 1 downbeat
export const ALBERTON_TRACK_FILTER_OPEN_SEC = 2.182; // Exact Bar 61 Beat 1 (hand click)

const MUSIC_BASE_GAIN = 0.88;
const INTRO_LOWPASS_HZ = 1180;
const FULL_LOWPASS_HZ = 20000;
const INTRO_GAIN_MULT = 0.82;

interface FxCue {
  time: number;
  kind: 'drop' | 'click' | 'swell' | 'radar' | 'pop' | 'tick' | 'implode';
  pitch?: number;
  gain?: number;
}

const FX_CUES: FxCue[] = [
  { time: 0.14, kind: 'drop', pitch: 118, gain: 0.13 },
  { time: 2.18, kind: 'click', pitch: 2150, gain: 0.2 },
  { time: 2.66, kind: 'swell', pitch: 440, gain: 0.12 },
  { time: 3.95, kind: 'radar', pitch: 760, gain: 0.085 },
  { time: 4.95, kind: 'pop', pitch: 680, gain: 0.16 },
  { time: 6.55, kind: 'swell', pitch: 310, gain: 0.1 },
  { time: 7.1, kind: 'tick', pitch: 1580, gain: 0.095 },
  { time: 8.4, kind: 'tick', pitch: 1710, gain: 0.095 },
  { time: 9.7, kind: 'tick', pitch: 1850, gain: 0.095 },
  { time: 11.0, kind: 'implode', pitch: 290, gain: 0.17 },
];

// Shared fetch/decode caches so live preview and MP4 export never re-download the 25MB WAV
let rawTrackBytesPromise: Promise<ArrayBuffer> | null = null;
const decodedTrackCache = new WeakMap<BaseAudioContext, Promise<AudioBuffer>>();

function fetchAlbertonTrackBytes(): Promise<ArrayBuffer> {
  if (rawTrackBytesPromise) return rawTrackBytesPromise;
  const p = fetch(ALBERTON_TRACK_URL).then((res) => {
    if (!res.ok) {
      throw new Error(`Failed to load Alberton soundtrack (${res.status})`);
    }
    return res.arrayBuffer();
  });
  rawTrackBytesPromise = p;
  p.catch(() => {
    if (rawTrackBytesPromise === p) {
      rawTrackBytesPromise = null;
    }
  });
  return p;
}

function getDecodedAlbertonTrack(ctx: BaseAudioContext): Promise<AudioBuffer> {
  const cached = decodedTrackCache.get(ctx);
  if (cached) return cached;
  const p = fetchAlbertonTrackBytes().then((bytes) => ctx.decodeAudioData(bytes.slice(0)));
  decodedTrackCache.set(ctx, p);
  p.catch(() => {
    if (decodedTrackCache.get(ctx) === p) {
      decodedTrackCache.delete(ctx);
    }
  });
  return p;
}

function computeMusicGainAt(t: number): number {
  let g = MUSIC_BASE_GAIN;

  // Smooth 140ms fade-in at 0.00s
  if (t < 0.14) {
    const p = Math.max(0, t / 0.14);
    g *= 0.5 * (1 - Math.cos(Math.PI * p));
  }

  // Subtle veiled dynamic before the hand-cursor click at 2.182s, opening to 100% right on click
  if (t < ALBERTON_TRACK_FILTER_OPEN_SEC) {
    g *= INTRO_GAIN_MULT;
  } else if (t < ALBERTON_TRACK_FILTER_OPEN_SEC + 0.16) {
    const p = (t - ALBERTON_TRACK_FILTER_OPEN_SEC) / 0.16;
    g *= INTRO_GAIN_MULT + (1 - INTRO_GAIN_MULT) * p;
  }

  // Gentle taper at the very end of the natural 3.0s reverb tail (13.35s → 13.94s) for click-free loops
  if (t > 13.35) {
    const p = Math.min(1, Math.max(0, (t - 13.35) / 0.59));
    g *= 0.5 * (1 + Math.cos(Math.PI * p));
  }

  return Math.max(0.0001, g);
}

function computeFilterFreqAt(t: number): number {
  if (t < ALBERTON_TRACK_FILTER_OPEN_SEC) {
    // Slowly rises from 1080Hz → 1260Hz as the cursor glides toward the squircle
    const p = Math.max(0, t / ALBERTON_TRACK_FILTER_OPEN_SEC);
    return INTRO_LOWPASS_HZ - 100 + p * 180;
  }
  if (t < ALBERTON_TRACK_FILTER_OPEN_SEC + 0.18) {
    const p = (t - ALBERTON_TRACK_FILTER_OPEN_SEC) / 0.18;
    const eased = 1 - Math.pow(1 - p, 3);
    return INTRO_LOWPASS_HZ + (FULL_LOWPASS_HZ - INTRO_LOWPASS_HZ) * eased;
  }
  return FULL_LOWPASS_HZ;
}

function makeNoise(ctx: BaseAudioContext, dur: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let s = 442917;
  for (let i = 0; i < len; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    data[i] = ((s >>> 16) / 32768 - 1) * 0.85;
  }
  return buf;
}

function playFxCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  cue: FxCue,
  atTime: number
) {
  const gain = cue.gain ?? 0.14;

  if (cue.kind === 'drop') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(cue.pitch ?? 118, atTime);
    osc.frequency.exponentialRampToValueAtTime(48, atTime + 0.17);
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain, atTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.2);
    osc.connect(g);
    g.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + 0.21);
    return;
  }

  if (cue.kind === 'click' || cue.kind === 'tick') {
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx, 0.028);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = cue.pitch ?? 2000;
    bp.Q.value = 3.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain, atTime + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.024);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(atTime);
    src.stop(atTime + 0.03);

    if (cue.kind === 'click') {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, atTime);
      osc.frequency.exponentialRampToValueAtTime(195, atTime + 0.034);
      og.gain.setValueAtTime(0.0001, atTime);
      og.gain.linearRampToValueAtTime(gain * 0.55, atTime + 0.002);
      og.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.038);
      osc.connect(og);
      og.connect(dest);
      osc.start(atTime);
      osc.stop(atTime + 0.042);
    }
    return;
  }

  if (cue.kind === 'radar') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(cue.pitch ?? 760, atTime);
    osc.frequency.exponentialRampToValueAtTime((cue.pitch ?? 760) * 1.16, atTime + 0.2);
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain, atTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.3);
    osc.connect(g);
    g.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + 0.32);
    return;
  }

  if (cue.kind === 'pop') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(430, atTime);
    osc.frequency.exponentialRampToValueAtTime(cue.pitch ?? 680, atTime + 0.068);
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain, atTime + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.13);
    osc.connect(g);
    g.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + 0.15);
    return;
  }

  if (cue.kind === 'swell' || cue.kind === 'implode') {
    const dur = cue.kind === 'implode' ? 0.5 : 0.38;
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx, dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const base = cue.pitch ?? 380;
    if (cue.kind === 'implode') {
      bp.frequency.setValueAtTime(base * 2.1, atTime);
      bp.frequency.exponentialRampToValueAtTime(base * 0.45, atTime + dur * 0.92);
    } else {
      bp.frequency.setValueAtTime(base * 0.55, atTime);
      bp.frequency.exponentialRampToValueAtTime(base * 1.75, atTime + dur * 0.48);
      bp.frequency.exponentialRampToValueAtTime(base * 0.6, atTime + dur * 0.95);
    }
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, atTime);
    g.gain.linearRampToValueAtTime(gain * 0.52, atTime + dur * 0.36);
    g.gain.exponentialRampToValueAtTime(0.0001, atTime + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(atTime);
    src.stop(atTime + dur + 0.02);
  }
}

export class AlbertonBatterySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private trackBuffer: AudioBuffer | null = null;
  private loadingTrack = false;

  private activeSource: AudioBufferSourceNode | null = null;
  private anchorCtxTime = 0;
  private anchorVideoTime = 0;
  private activeSpeed = 1;

  private muted = true;
  private lastTime = -1;

  private ensureCtx(): void {
    if (this.ctx || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.94;
    this.masterGain.connect(this.ctx.destination);

    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = FULL_LOWPASS_HZ;
    this.musicFilter.Q.value = 0.72;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0;
    this.musicFilter.connect(this.musicGain);
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.85;
    this.sfxGain.connect(this.masterGain);
  }

  public preload(): void {
    if (typeof window === 'undefined') return;
    void fetchAlbertonTrackBytes().catch(() => {});
    if (this.ctx) {
      this.ensureDecoded();
    }
  }

  private ensureDecoded(): AudioBuffer | null {
    if (this.trackBuffer) return this.trackBuffer;
    if (!this.ctx || this.loadingTrack) return null;
    this.loadingTrack = true;
    void getDecodedAlbertonTrack(this.ctx)
      .then((buf) => {
        this.trackBuffer = buf;
      })
      .catch(() => {})
      .finally(() => {
        this.loadingTrack = false;
      });
    return null;
  }

  public unlock(): void {
    this.ensureCtx();
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.preload();
    this.ensureDecoded();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.94,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  public stop(): void {
    this.stopMusic();
    this.lastTime = -1;
  }

  public resetEvents(): void {
    this.lastTime = -1;
    this.stopMusic();
  }

  private stopMusic(): void {
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // already stopped
      }
      this.activeSource = null;
    }
    if (this.musicGain && this.ctx) {
      try {
        this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015);
      } catch {
        // ignore
      }
    }
  }

  private startMusicAt(videoTimeSec: number, speed: number): void {
    if (!this.ctx || !this.musicFilter || !this.musicGain || !this.trackBuffer) return;
    this.stopMusic();

    const safeSpeed = Math.max(0.25, Math.min(2.5, speed || 1));
    const srcOffset = ALBERTON_TRACK_SLICE_START + videoTimeSec;
    const remaining = Math.min(
      ALBERTON_BATTERY_DURATION - videoTimeSec,
      this.trackBuffer.duration - srcOffset
    );
    if (remaining <= 0.03 || srcOffset >= this.trackBuffer.duration) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.trackBuffer;
    src.playbackRate.value = safeSpeed;
    src.connect(this.musicFilter);

    const now = this.ctx.currentTime;
    this.musicFilter.frequency.setValueAtTime(computeFilterFreqAt(videoTimeSec), now);
    this.musicGain.gain.setValueAtTime(computeMusicGainAt(videoTimeSec), now);

    src.onended = () => {
      if (this.activeSource === src) {
        this.activeSource = null;
      }
    };

    try {
      src.start(now, Math.max(0, srcOffset), remaining + 0.06);
      this.activeSource = src;
      this.anchorCtxTime = now;
      this.anchorVideoTime = videoTimeSec;
      this.activeSpeed = safeSpeed;
    } catch {
      this.activeSource = null;
    }
  }

  public update(timeSec: number, playing: boolean, speed = 1): void {
    if (!playing || this.muted) {
      this.stopMusic();
      return;
    }

    this.ensureCtx();
    if (!this.ctx || !this.masterGain || !this.sfxGain || !this.musicFilter || !this.musicGain) {
      return;
    }
    if (this.ctx.state === 'suspended') return;

    const t =
      ((timeSec % ALBERTON_BATTERY_DURATION) + ALBERTON_BATTERY_DURATION) %
      ALBERTON_BATTERY_DURATION;

    // Ensure the real Minimalistic WAV is decoded and locked sample-accurately to t
    const buf = this.ensureDecoded();
    const now = this.ctx.currentTime;
    const safeSpeed = Math.max(0.25, Math.min(2.5, speed || 1));

    if (buf) {
      const expectedVideoT =
        this.anchorVideoTime + (now - this.anchorCtxTime) * this.activeSpeed;
      const drift = Math.abs(expectedVideoT - t);

      if (!this.activeSource || drift > 0.12 || Math.abs(this.activeSpeed - safeSpeed) > 0.02) {
        this.startMusicAt(t, safeSpeed);
      } else {
        this.musicFilter.frequency.setTargetAtTime(computeFilterFreqAt(t), now, 0.022);
        this.musicGain.gain.setTargetAtTime(computeMusicGainAt(t), now, 0.022);
      }
    }

    // Trigger crisp tactile UI SFX cues cleanly once per pass
    if (this.lastTime < 0 || t < this.lastTime - 0.5) {
      this.lastTime = Math.max(0, t - 0.02);
    }

    for (const cue of FX_CUES) {
      if (cue.time > this.lastTime && cue.time <= t) {
        playFxCue(this.ctx, this.sfxGain, cue, now);
      }
    }

    this.lastTime = t;
  }
}

export async function renderAlbertonBatteryOfflineAudioBuffer(
  loops = 1,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const safeLoops = Math.max(1, loops);
  const totalDur = ALBERTON_BATTERY_DURATION * safeLoops;
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  const offline = new OfflineCtx(2, Math.ceil(totalDur * sampleRate), sampleRate);

  const master = offline.createGain();
  master.gain.value = 0.94;
  master.connect(offline.destination);

  const sfxBus = offline.createGain();
  sfxBus.gain.value = 0.85;
  sfxBus.connect(master);

  // Decode the real 110 BPM Minimalistic WAV onto the offline context
  let trackBuf: AudioBuffer | null = null;
  try {
    const bytes = await fetchAlbertonTrackBytes();
    trackBuf = await offline.decodeAudioData(bytes.slice(0));
  } catch {
    trackBuf = null;
  }

  for (let l = 0; l < safeLoops; l++) {
    const loopStart = l * ALBERTON_BATTERY_DURATION;

    if (trackBuf && ALBERTON_TRACK_SLICE_START < trackBuf.duration) {
      const sliceDur = Math.min(
        ALBERTON_BATTERY_DURATION,
        trackBuf.duration - ALBERTON_TRACK_SLICE_START
      );

      const src = offline.createBufferSource();
      src.buffer = trackBuf;

      const lp = offline.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.72;
      lp.frequency.setValueAtTime(INTRO_LOWPASS_HZ - 100, loopStart);
      lp.frequency.linearRampToValueAtTime(
        INTRO_LOWPASS_HZ + 80,
        loopStart + ALBERTON_TRACK_FILTER_OPEN_SEC
      );
      lp.frequency.exponentialRampToValueAtTime(
        FULL_LOWPASS_HZ,
        loopStart + ALBERTON_TRACK_FILTER_OPEN_SEC + 0.16
      );

      const g = offline.createGain();
      g.gain.setValueAtTime(0.0001, loopStart);
      g.gain.linearRampToValueAtTime(MUSIC_BASE_GAIN * INTRO_GAIN_MULT, loopStart + 0.14);
      g.gain.setValueAtTime(
        MUSIC_BASE_GAIN * INTRO_GAIN_MULT,
        loopStart + ALBERTON_TRACK_FILTER_OPEN_SEC
      );
      g.gain.linearRampToValueAtTime(
        MUSIC_BASE_GAIN,
        loopStart + ALBERTON_TRACK_FILTER_OPEN_SEC + 0.16
      );
      g.gain.setValueAtTime(MUSIC_BASE_GAIN, loopStart + 13.35);
      g.gain.linearRampToValueAtTime(0.0001, loopStart + 13.95);

      src.connect(lp);
      lp.connect(g);
      g.connect(master);

      src.start(loopStart, ALBERTON_TRACK_SLICE_START, sliceDur);
    }

    for (const cue of FX_CUES) {
      if (cue.time < ALBERTON_BATTERY_DURATION) {
        playFxCue(offline, sfxBus, cue, loopStart + cue.time);
      }
    }
  }

  return offline.startRendering();
}
