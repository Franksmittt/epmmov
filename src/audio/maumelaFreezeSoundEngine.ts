import { MAUMELA_FREEZE_DURATION } from '../engine/maumelaFreezeTimeline';

// Study 59: High-Stakes Court Battle — Maumela R900M SIU Asset Freeze
// Investigative courtroom pizzicato & cello tension bed, wooden gavel + crystalline ice shatter,
// metallic iron preservation bar slams, rubber stamp thuds, + synced Gemini 3.8 TTS voiceover WAV!

let activeMaumelaVoUrl: string | null = '/assets/voiceover_maumela_freeze.wav';
let cachedVoUrlLoaded: string | null = null;
let cachedVoRawBytes: ArrayBuffer | null = null;
let voFetchInFlight: Promise<ArrayBuffer | null> | null = null;

export function setMaumelaFreezeVoiceoverUrl(url: string | null): void {
  if (url !== activeMaumelaVoUrl) {
    activeMaumelaVoUrl = url;
    cachedVoUrlLoaded = null;
    cachedVoRawBytes = null;
    voFetchInFlight = null;
  }
}

export function getMaumelaFreezeVoiceoverUrl(): string | null {
  return activeMaumelaVoUrl;
}

async function fetchMaumelaVoiceoverBytes(): Promise<ArrayBuffer | null> {
  if (!activeMaumelaVoUrl) return null;
  if (cachedVoRawBytes && cachedVoUrlLoaded === activeMaumelaVoUrl) {
    return cachedVoRawBytes;
  }
  if (voFetchInFlight) return voFetchInFlight;

  const targetUrl = activeMaumelaVoUrl;
  voFetchInFlight = fetch(targetUrl, { cache: 'no-store' })
    .then(async (res) => {
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html')) return null;
      const ab = await res.arrayBuffer();
      if (ab.byteLength < 1024) return null;
      cachedVoRawBytes = ab;
      cachedVoUrlLoaded = targetUrl;
      return ab;
    })
    .catch(() => null)
    .finally(() => {
      voFetchInFlight = null;
    });

  return voFetchInFlight;
}

function createNoiseBuffer(ctx: BaseAudioContext, durationSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 77319;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buffer;
}

function triggerCourtroomPluck(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  freq: number,
  vol: number
): void {
  const osc = ctx.createOscillator();
  const filt = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, when);

  filt.type = 'lowpass';
  filt.frequency.setValueAtTime(freq * 4.0, when);
  filt.frequency.exponentialRampToValueAtTime(Math.max(140, freq * 1.15), when + 0.24);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.34);

  osc.connect(filt).connect(gain).connect(dest);
  osc.start(when);
  osc.stop(when + 0.36);
}

function triggerGavelAndIceCrack(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.56
): void {
  // 1. Heavy mahogany wooden gavel thud
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'sine';
  body.frequency.setValueAtTime(155, when);
  body.frequency.exponentialRampToValueAtTime(36, when + 0.16);
  bodyGain.gain.setValueAtTime(0.0001, when);
  bodyGain.gain.linearRampToValueAtTime(vol * 0.9, when + 0.005);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
  body.connect(bodyGain).connect(dest);
  body.start(when);
  body.stop(when + 0.24);

  // 2. Sharp wooden crack transient
  const crack = ctx.createBufferSource();
  crack.buffer = noiseBuf;
  const crackBp = ctx.createBiquadFilter();
  crackBp.type = 'bandpass';
  crackBp.frequency.setValueAtTime(1150, when);
  crackBp.Q.setValueAtTime(1.4, when);
  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(vol * 0.72, when);
  crackGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.075);
  crack.connect(crackBp).connect(crackGain).connect(dest);
  crack.start(when);
  crack.stop(when + 0.09);

  // 3. Crystalline ice-fracture high shimmer burst (when + 0.03s .. 0.32s)
  const ice = ctx.createBufferSource();
  ice.buffer = noiseBuf;
  const iceHp = ctx.createBiquadFilter();
  iceHp.type = 'highpass';
  iceHp.frequency.setValueAtTime(4200, when + 0.03);
  const iceGain = ctx.createGain();
  iceGain.gain.setValueAtTime(0.0001, when + 0.025);
  iceGain.gain.linearRampToValueAtTime(vol * 0.34, when + 0.045);
  iceGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.34);
  ice.connect(iceHp).connect(iceGain).connect(dest);
  ice.start(when + 0.025);
  ice.stop(when + 0.36);

  // Glass/ice ping partials
  [3120, 4680, 6190].forEach((f, idx) => {
    const ping = ctx.createOscillator();
    const pg = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(f, when + 0.03 + idx * 0.022);
    pg.gain.setValueAtTime(0.0001, when + 0.03 + idx * 0.022);
    pg.gain.linearRampToValueAtTime(vol * 0.11, when + 0.035 + idx * 0.022);
    pg.gain.exponentialRampToValueAtTime(0.0001, when + 0.24 + idx * 0.03);
    ping.connect(pg).connect(dest);
    ping.start(when + 0.03 + idx * 0.022);
    ping.stop(when + 0.28 + idx * 0.03);
  });
}

function triggerMetallicBarClank(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.26
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(340, when);
  osc.frequency.exponentialRampToValueAtTime(118, when + 0.09);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(980, when);
  bp.Q.setValueAtTime(3.2, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.12);

  osc.connect(bp).connect(gain).connect(dest);
  osc.start(when);
  osc.stop(when + 0.13);

  const n = ctx.createBufferSource();
  n.buffer = noiseBuf;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(vol * 0.35, when);
  ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
  n.connect(bp).connect(ng).connect(dest);
  n.start(when);
  n.stop(when + 0.05);
}

function triggerPaperSwoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.22
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1400, when);
  bp.frequency.exponentialRampToValueAtTime(2800, when + 0.11);
  bp.Q.setValueAtTime(1.5, when);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.14);

  src.connect(bp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.15);
}

function triggerStampSlam(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.48
): void {
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(132, when);
  sub.frequency.exponentialRampToValueAtTime(34, when + 0.16);
  subGain.gain.setValueAtTime(0.0001, when);
  subGain.gain.linearRampToValueAtTime(vol * 0.85, when + 0.006);
  subGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.2);
  sub.connect(subGain).connect(dest);
  sub.start(when);
  sub.stop(when + 0.22);

  const slap = ctx.createBufferSource();
  slap.buffer = noiseBuf;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(920, when);
  const slapGain = ctx.createGain();
  slapGain.gain.setValueAtTime(vol * 0.55, when);
  slapGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
  slap.connect(lp).connect(slapGain).connect(dest);
  slap.start(when);
  slap.stop(when + 0.08);
}

function scheduleMaumelaMusicAndFoley(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  baseWhen: number,
  durationSec: number,
  duckForVoiceover: boolean
): void {
  const bedGain = ctx.createGain();
  bedGain.gain.setValueAtTime(duckForVoiceover ? 0.55 : 0.92, baseWhen);
  bedGain.connect(dest);

  // Tense investigative C-minor courtroom pizzicato bass & cello pulse
  const beatDur = 0.25; // 120 BPM eighth-notes
  const pattern = [130.81, 0, 155.56, 130.81, 196.0, 0, 174.61, 155.56];
  const steps = Math.floor(durationSec / beatDur);

  for (let s = 0; s < steps; s++) {
    const t = s * beatDur;
    const when = baseWhen + t;
    const isHushed = (t >= 2.55 && t < 3.95) || (t >= 11.4 && t < 14.65);
    const note = pattern[s % pattern.length];
    if (note > 0 && t < 16.6) {
      triggerCourtroomPluck(ctx, bedGain, when, note, isHushed ? 0.065 : 0.16);
    }
    if (s % 4 === 0 && t < 16.2) {
      triggerCourtroomPluck(ctx, bedGain, when, note > 0 ? note * 0.5 : 65.41, isHushed ? 0.07 : 0.14);
    }
  }

  // Exact timeline foley hits
  if (durationSec > 1.3) triggerGavelAndIceCrack(ctx, bedGain, noiseBuf, baseWhen + 1.25, 0.54);
  if (durationSec > 2.6) triggerPaperSwoosh(ctx, bedGain, noiseBuf, baseWhen + 2.55, 0.24);
  if (durationSec > 4.0) triggerPaperSwoosh(ctx, bedGain, noiseBuf, baseWhen + 3.96, 0.22);

  // Staggered metallic iron bar lock-clanks over luxury assets (4.58s .. 4.98s)
  for (let b = 0; b < 5; b++) {
    const bt = 4.58 + b * 0.085;
    if (bt < durationSec) {
      triggerMetallicBarClank(ctx, bedGain, noiseBuf, baseWhen + bt, 0.23);
    }
  }

  // Kinetic headline bar swooshes
  [7.68, 8.38, 9.18].forEach((bt) => {
    if (bt < durationSec) triggerPaperSwoosh(ctx, bedGain, noiseBuf, baseWhen + bt, 0.24);
  });

  // Crimson stamp R900M FROZEN
  if (durationSec > 10.2) triggerStampSlam(ctx, bedGain, noiseBuf, baseWhen + 10.15, 0.46);
  // Scales scene subtle metallic resonance tick
  if (durationSec > 12.7) triggerCourtroomPluck(ctx, bedGain, baseWhen + 12.68, 523.25, 0.14);
  // Final High Court Docket slam + COURT BATTLE rubber stamp
  if (durationSec > 14.7) triggerPaperSwoosh(ctx, bedGain, noiseBuf, baseWhen + 14.66, 0.28);
  if (durationSec > 15.25) triggerStampSlam(ctx, bedGain, noiseBuf, baseWhen + 15.2, 0.52);
}

export class MaumelaFreezeSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private voBuffer: AudioBuffer | null = null;
  private voDecodedUrl: string | null = null;
  private voDecoding = false;
  private voSource: AudioBufferSourceNode | null = null;
  private lastT = -1;
  private stepCursor = -1;
  private firedFoley = new Set<string>();
  private muted = true;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.92, this.ctx.currentTime, 0.02);
    }
    if (muted) {
      this.stopVoSource();
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.92;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuf = createNoiseBuffer(this.ctx, 0.6);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    void this.ensureVoDecoded();
  }

  public async preloadVoiceover(url?: string): Promise<void> {
    if (url) {
      setMaumelaFreezeVoiceoverUrl(url);
      this.voBuffer = null;
      this.voDecodedUrl = null;
    }
    await fetchMaumelaVoiceoverBytes();
    if (this.ctx) {
      await this.ensureVoDecoded();
    }
  }

  private async ensureVoDecoded(): Promise<void> {
    if (!this.ctx || !activeMaumelaVoUrl) return;
    if (this.voBuffer && this.voDecodedUrl === activeMaumelaVoUrl) return;
    if (this.voDecoding) return;

    this.voDecoding = true;
    const urlAtStart = activeMaumelaVoUrl;
    try {
      const raw = await fetchMaumelaVoiceoverBytes();
      if (!raw || !this.ctx) return;
      const decoded = await this.ctx.decodeAudioData(raw.slice(0));
      if (activeMaumelaVoUrl === urlAtStart) {
        this.voBuffer = decoded;
        this.voDecodedUrl = urlAtStart;
      }
    } catch {
      // Fall back silently to music & foley bed
    } finally {
      this.voDecoding = false;
    }
  }

  private stopVoSource(): void {
    if (this.voSource) {
      try {
        this.voSource.stop();
        this.voSource.disconnect();
      } catch {
        // Ignore
      }
      this.voSource = null;
    }
  }

  private startVoAt(timeSec: number): void {
    if (!this.ctx || !this.masterGain || !this.voBuffer || this.muted) return;
    this.stopVoSource();
    const offset = Math.max(0, Math.min(this.voBuffer.duration - 0.05, timeSec));
    if (offset >= this.voBuffer.duration - 0.05) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.voBuffer;
    const voGain = this.ctx.createGain();
    voGain.gain.value = 1.05;
    src.connect(voGain).connect(this.masterGain);
    src.start(this.ctx.currentTime, offset);
    this.voSource = src;
  }

  public sync(timeSec: number, isPlaying: boolean): void {
    if (!isPlaying || this.muted) {
      this.stopVoSource();
      this.lastT = -1;
      return;
    }
    this.unlock();
    if (!this.ctx || !this.masterGain || !this.noiseBuf) return;

    const t = ((timeSec % MAUMELA_FREEZE_DURATION) + MAUMELA_FREEZE_DURATION) % MAUMELA_FREEZE_DURATION;
    const jumped = this.lastT < 0 || t < this.lastT - 0.15 || t > this.lastT + 0.45;
    if (jumped) {
      this.firedFoley.clear();
      this.stepCursor = Math.floor(t / 0.25) - 1;
      if (this.voBuffer) {
        this.startVoAt(t);
      }
    } else if (this.voBuffer && !this.voSource && t < this.voBuffer.duration - 0.1) {
      this.startVoAt(t);
    }

    const now = this.ctx.currentTime;
    const duckMult = this.voBuffer ? 0.56 : 0.92;
    const step = Math.floor(t / 0.25);
    if (step !== this.stepCursor) {
      this.stepCursor = step;
      const pattern = [130.81, 0, 155.56, 130.81, 196.0, 0, 174.61, 155.56];
      const note = pattern[step % pattern.length];
      const isHushed = (t >= 2.55 && t < 3.95) || (t >= 11.4 && t < 14.65);
      if (note > 0 && t < 16.6) {
        triggerCourtroomPluck(this.ctx, this.masterGain, now, note, (isHushed ? 0.065 : 0.15) * duckMult);
      }
      if (step % 4 === 0 && t < 16.2) {
        triggerCourtroomPluck(this.ctx, this.masterGain, now, note > 0 ? note * 0.5 : 65.41, (isHushed ? 0.06 : 0.13) * duckMult);
      }
    }

    const fireOnce = (id: string, atSec: number, fn: () => void) => {
      if (t >= atSec && t < atSec + 0.18 && !this.firedFoley.has(id)) {
        this.firedFoley.add(id);
        fn();
      }
    };

    fireOnce('gavel-ice', 1.25, () => triggerGavelAndIceCrack(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.54 * duckMult));
    fireOnce('breather-1', 2.55, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.22 * duckMult));
    fireOnce('bars-1', 4.58, () => triggerMetallicBarClank(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.24 * duckMult));
    fireOnce('bars-2', 4.74, () => triggerMetallicBarClank(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.24 * duckMult));
    fireOnce('bars-3', 4.9, () => triggerMetallicBarClank(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.24 * duckMult));
    fireOnce('kinetic-1', 7.68, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.22 * duckMult));
    fireOnce('kinetic-2', 8.38, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.22 * duckMult));
    fireOnce('kinetic-3', 9.18, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.22 * duckMult));
    fireOnce('stamp-1', 10.15, () => triggerStampSlam(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.46 * duckMult));
    fireOnce('scales-chime', 12.68, () => triggerCourtroomPluck(this.ctx!, this.masterGain!, now, 523.25, 0.14 * duckMult));
    fireOnce('docket-close', 14.66, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.26 * duckMult));
    fireOnce('stamp-2', 15.2, () => triggerStampSlam(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.5 * duckMult));

    this.lastT = t;
  }

  public stop(): void {
    this.stopVoSource();
    this.lastT = -1;
    this.firedFoley.clear();
  }
}

export async function renderMaumelaFreezeOfflineAudioBuffer(
  durationSec = MAUMELA_FREEZE_DURATION,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const offline = new OfflineAudioContext(2, Math.ceil(durationSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.94;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.6);

  let voDecoded: AudioBuffer | null = null;
  try {
    const raw = await fetchMaumelaVoiceoverBytes();
    if (raw) {
      voDecoded = await offline.decodeAudioData(raw.slice(0));
    }
  } catch {
    voDecoded = null;
  }

  scheduleMaumelaMusicAndFoley(offline, master, noiseBuf, 0, durationSec, Boolean(voDecoded));

  if (voDecoded) {
    const voSrc = offline.createBufferSource();
    voSrc.buffer = voDecoded;
    const voGain = offline.createGain();
    voGain.gain.value = 1.05;
    voSrc.connect(voGain).connect(master);
    voSrc.start(0);
  }

  return offline.startRendering();
}
