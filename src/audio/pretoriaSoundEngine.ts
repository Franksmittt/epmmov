import { PRETORIA_DURATION } from '../engine/pretoriaTimeline';

// Study 61: The History of Pretoria (60.00s Documentary Soundscape)
// Warm investigative C-minor / Eb-major civic documentary pizzicato pulse, brass courthouse bell,
// crimson stamp slams, marker underline scratch, + synced 60.00s Gemini 3.8 TTS voiceover WAV!

let activePretoriaVoUrl: string | null = '/assets/voiceover_pretoria.wav';
let cachedVoUrlLoaded: string | null = null;
let cachedVoRawBytes: ArrayBuffer | null = null;
let voFetchInFlight: Promise<ArrayBuffer | null> | null = null;

export function setPretoriaVoiceoverUrl(url: string | null): void {
  if (url !== activePretoriaVoUrl) {
    activePretoriaVoUrl = url;
    cachedVoUrlLoaded = null;
    cachedVoRawBytes = null;
    voFetchInFlight = null;
  }
}

export function getPretoriaVoiceoverUrl(): string | null {
  return activePretoriaVoUrl;
}

async function fetchPretoriaVoiceoverBytes(): Promise<ArrayBuffer | null> {
  if (!activePretoriaVoUrl) return null;
  if (cachedVoRawBytes && cachedVoUrlLoaded === activePretoriaVoUrl) {
    return cachedVoRawBytes;
  }
  if (voFetchInFlight) return voFetchInFlight;

  const targetUrl = activePretoriaVoUrl;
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
  let seed = 611855;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buffer;
}

function triggerCivicPluck(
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
  filt.frequency.setValueAtTime(freq * 3.6, when);
  filt.frequency.exponentialRampToValueAtTime(Math.max(140, freq * 1.1), when + 0.28);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.38);

  osc.connect(filt).connect(gain).connect(dest);
  osc.start(when);
  osc.stop(when + 0.4);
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
  bp.frequency.setValueAtTime(1450, when);
  bp.frequency.exponentialRampToValueAtTime(2900, when + 0.12);
  bp.Q.setValueAtTime(1.5, when);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.16);

  src.connect(bp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.17);
}

function triggerStampSlam(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.46
): void {
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(126, when);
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

function triggerCivicChime(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  vol = 0.14
): void {
  [523.25, 1046.5, 1567.98].forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol / (idx + 1), when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.9 / (idx + 1));
    osc.connect(g).connect(dest);
    osc.start(when);
    osc.stop(when + 0.95);
  });
}

function triggerMarkerStroke(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  when: number,
  vol = 0.24
): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2100, when);
  bp.frequency.linearRampToValueAtTime(1180, when + 0.24);
  bp.Q.setValueAtTime(2.6, when);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.26);
  src.connect(bp).connect(gain).connect(dest);
  src.start(when);
  src.stop(when + 0.28);
}

function schedulePretoriaMusicAndFoley(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  baseWhen: number,
  durationSec: number,
  duckForVoiceover: boolean
): void {
  const bedGain = ctx.createGain();
  bedGain.gain.setValueAtTime(duckForVoiceover ? 0.52 : 0.9, baseWhen);
  bedGain.connect(dest);

  // Warm investigative C-minor / Ab-major / Eb-major civic documentary pulse (110 BPM eighth notes)
  const beatDur = 0.2727;
  const progression = [
    [130.81, 0, 155.56, 196.0, 130.81, 0, 174.61, 155.56], // Cm
    [116.54, 0, 146.83, 174.61, 116.54, 0, 155.56, 146.83], // Bb
    [103.83, 0, 130.81, 155.56, 103.83, 0, 146.83, 130.81], // Ab
    [98.0, 0, 130.81, 146.83, 98.0, 0, 116.54, 130.81], // G7sus
  ];

  const steps = Math.floor(durationSec / beatDur);
  for (let s = 0; s < steps; s++) {
    const t = s * beatDur;
    const when = baseWhen + t;
    if (t >= 58.6) break;
    const barIdx = Math.floor(s / 8) % progression.length;
    const note = progression[barIdx][s % 8];
    const isHushed =
      (t >= 7.4 && t < 10.3) ||
      (t >= 20.9 && t < 23.0) ||
      (t >= 42.3 && t < 45.2) ||
      t >= 56.5;

    if (note > 0) {
      triggerCivicPluck(ctx, bedGain, when, note, isHushed ? 0.065 : 0.14);
    }
    if (s % 4 === 0) {
      triggerCivicPluck(ctx, bedGain, when, (note || 130.81) * 0.5, isHushed ? 0.058 : 0.12);
    }
  }

  // Exact timeline historical foley beats
  [7.4, 10.3, 14.8, 20.9, 23.0, 32.6, 42.3, 45.2, 51.9, 54.6].forEach((at) => {
    if (at < durationSec) triggerPaperSwoosh(ctx, bedGain, noiseBuf, baseWhen + at, 0.22);
  });
  if (durationSec > 18.3) triggerStampSlam(ctx, bedGain, noiseBuf, baseWhen + 18.2, 0.44);
  if (durationSec > 28.0) triggerStampSlam(ctx, bedGain, noiseBuf, baseWhen + 27.9, 0.38);
  if (durationSec > 38.1) triggerStampSlam(ctx, bedGain, noiseBuf, baseWhen + 38.0, 0.44);
  if (durationSec > 43.0) triggerMarkerStroke(ctx, bedGain, noiseBuf, baseWhen + 42.95, 0.24);
  if (durationSec > 45.9) triggerCivicChime(ctx, bedGain, baseWhen + 45.75, 0.15);
  if (durationSec > 55.3) triggerStampSlam(ctx, bedGain, noiseBuf, baseWhen + 55.22, 0.5);
}

export class PretoriaSoundEngine {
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
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      setPretoriaVoiceoverUrl(url);
      this.voBuffer = null;
      this.voDecodedUrl = null;
    }
    await fetchPretoriaVoiceoverBytes();
    if (this.ctx) {
      await this.ensureVoDecoded();
    }
  }

  private async ensureVoDecoded(): Promise<void> {
    if (!this.ctx || !activePretoriaVoUrl) return;
    if (this.voBuffer && this.voDecodedUrl === activePretoriaVoUrl) return;
    if (this.voDecoding) return;

    this.voDecoding = true;
    const urlAtStart = activePretoriaVoUrl;
    try {
      const raw = await fetchPretoriaVoiceoverBytes();
      if (!raw || !this.ctx) return;
      const decoded = await this.ctx.decodeAudioData(raw.slice(0));
      if (activePretoriaVoUrl === urlAtStart) {
        this.voBuffer = decoded;
        this.voDecodedUrl = urlAtStart;
      }
    } catch {
      // Fall back silently to music bed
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

    const t = ((timeSec % PRETORIA_DURATION) + PRETORIA_DURATION) % PRETORIA_DURATION;
    const jumped = this.lastT < 0 || t < this.lastT - 0.15 || t > this.lastT + 0.45;
    if (jumped) {
      this.firedFoley.clear();
      this.stepCursor = Math.floor(t / 0.2727) - 1;
      if (this.voBuffer) {
        this.startVoAt(t);
      }
    } else if (this.voBuffer && !this.voSource && t < this.voBuffer.duration - 0.1) {
      this.startVoAt(t);
    }

    const now = this.ctx.currentTime;
    const duckMult = this.voBuffer ? 0.54 : 0.9;
    const step = Math.floor(t / 0.2727);
    if (step !== this.stepCursor && t < 58.6) {
      this.stepCursor = step;
      const progression = [
        [130.81, 0, 155.56, 196.0, 130.81, 0, 174.61, 155.56],
        [116.54, 0, 146.83, 174.61, 116.54, 0, 155.56, 146.83],
        [103.83, 0, 130.81, 155.56, 103.83, 0, 146.83, 130.81],
        [98.0, 0, 130.81, 146.83, 98.0, 0, 116.54, 130.81],
      ];
      const barIdx = Math.floor(step / 8) % progression.length;
      const note = progression[barIdx][step % 8];
      const isHushed =
        (t >= 7.4 && t < 10.3) ||
        (t >= 20.9 && t < 23.0) ||
        (t >= 42.3 && t < 45.2) ||
        t >= 56.5;

      if (note > 0) {
        triggerCivicPluck(this.ctx, this.masterGain, now, note, (isHushed ? 0.065 : 0.14) * duckMult);
      }
      if (step % 4 === 0) {
        triggerCivicPluck(
          this.ctx,
          this.masterGain,
          now,
          (note || 130.81) * 0.5,
          (isHushed ? 0.055 : 0.12) * duckMult
        );
      }
    }

    const fireOnce = (id: string, atSec: number, fn: () => void) => {
      if (t >= atSec && t < atSec + 0.18 && !this.firedFoley.has(id)) {
        this.firedFoley.add(id);
        fn();
      }
    };

    fireOnce('cut-1', 7.4, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.22 * duckMult));
    fireOnce('cut-2', 10.3, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.22 * duckMult));
    fireOnce('stamp-treaty', 18.2, () => triggerStampSlam(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.44 * duckMult));
    fireOnce('cut-3', 20.9, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.22 * duckMult));
    fireOnce('stamp-jac', 27.9, () => triggerStampSlam(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.38 * duckMult));
    fireOnce('cut-4', 32.6, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.22 * duckMult));
    fireOnce('stamp-union', 38.0, () => triggerStampSlam(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.44 * duckMult));
    fireOnce('stroke-women', 42.95, () => triggerMarkerStroke(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.24 * duckMult));
    fireOnce('chime-court', 45.75, () => triggerCivicChime(this.ctx!, this.masterGain!, now, 0.15 * duckMult));
    fireOnce('cut-final', 54.6, () => triggerPaperSwoosh(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.26 * duckMult));
    fireOnce('stamp-final', 55.22, () => triggerStampSlam(this.ctx!, this.masterGain!, this.noiseBuf!, now, 0.5 * duckMult));

    this.lastT = t;
  }

  public stop(): void {
    this.stopVoSource();
    this.lastT = -1;
    this.firedFoley.clear();
  }
}

export async function renderPretoriaOfflineAudioBuffer(
  durationSec = PRETORIA_DURATION,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const offline = new OfflineAudioContext(2, Math.ceil(durationSec * sampleRate), sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.94;
  master.connect(offline.destination);

  const noiseBuf = createNoiseBuffer(offline, 0.6);

  let voDecoded: AudioBuffer | null = null;
  try {
    const raw = await fetchPretoriaVoiceoverBytes();
    if (raw) {
      voDecoded = await offline.decodeAudioData(raw.slice(0));
    }
  } catch {
    voDecoded = null;
  }

  schedulePretoriaMusicAndFoley(offline, master, noiseBuf, 0, durationSec, Boolean(voDecoded));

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
