import { BORDER_BUST_DURATION } from '../engine/borderBustTimeline';

// Cached raw WAV ArrayBuffer so live playback & offline MP4/WebM export share the exact synced VO!
let cachedVoUrl: string | null = null;
let cachedVoRawBytes: ArrayBuffer | null = null;
let voFetchPromise: Promise<ArrayBuffer | null> | null = null;

export function setBorderBustVoiceoverUrl(url: string | null): void {
  if (url === cachedVoUrl) return;
  cachedVoUrl = url;
  cachedVoRawBytes = null;
  voFetchPromise = null;
}

export function getBorderBustVoiceoverUrl(): string | null {
  return cachedVoUrl;
}

async function fetchVoiceoverBytes(url: string | null): Promise<ArrayBuffer | null> {
  const target = url || '/assets/voiceover_border_bust.wav';
  if (cachedVoUrl === target && cachedVoRawBytes) {
    return cachedVoRawBytes;
  }
  if (voFetchPromise && cachedVoUrl === target) {
    return voFetchPromise;
  }
  cachedVoUrl = target;
  voFetchPromise = fetch(target)
    .then(async (res) => {
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 100) return null;
      cachedVoRawBytes = buf;
      return buf;
    })
    .catch(() => null);
  return voFetchPromise;
}

function scheduleBorderBustTrack(
  ctx: BaseAudioContext,
  master: GainNode,
  startOffsetSec: number,
  whenStart: number,
  voiceoverBuffer: AudioBuffer | null
): void {
  const noiseLen = Math.floor(ctx.sampleRate * 1.5);
  const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const nData = noiseBuf.getChannelData(0);
  let seed = 447812;
  for (let i = 0; i < noiseLen; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    nData[i] = ((seed >>> 16) / 32768) - 1;
  }

  const at = (evT: number, fn: (t: number) => void) => {
    if (evT < startOffsetSec - 0.04 || evT >= BORDER_BUST_DURATION) return;
    fn(whenStart + Math.max(0, evT - startOffsetSec));
  };

  // Gently duck investigative underscore bed when real studio voiceover is active
  const bedGainMult = voiceoverBuffer ? 0.58 : 1.0;

  // 0. Synced Studio Documentary Voiceover Track (exact 18.00s Gemini TTS master WAV!)
  if (voiceoverBuffer && startOffsetSec < voiceoverBuffer.duration - 0.02) {
    const voSrc = ctx.createBufferSource();
    voSrc.buffer = voiceoverBuffer;
    const voGain = ctx.createGain();
    voGain.gain.setValueAtTime(1.12, whenStart);
    voSrc.connect(voGain);
    voGain.connect(master);
    const offset = Math.max(0, startOffsetSec);
    const remaining = Math.min(BORDER_BUST_DURATION - offset, voiceoverBuffer.duration - offset);
    if (remaining > 0.02) {
      voSrc.start(whenStart, offset, remaining);
    }
  }

  // 1. Inquisitive Documentary Pluck Pulse (D-minor investigative bed, mixed softly under VO!)
  const pluckNotes = [146.83, 174.61, 220.0, 174.61, 130.81, 164.81, 196.0, 164.81];
  for (let step = 0; step < 34; step++) {
    const evT = step * 0.375;
    if (evT >= 12.75) break; // Drop music for hushed tension during "The big question now:"
    const freq = pluckNotes[step % pluckNotes.length];
    at(evT, (when) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, when);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(860, when);
      lp.frequency.exponentialRampToValueAtTime(220, when + 0.24);
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.088 * bedGainMult, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.28);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(when);
      osc.stop(when + 0.3);
    });
  }

  // 2. Rapid Mechanical Flip-Counter Ticks (0.05s - 1.90s synced to 0 -> 582!)
  for (let i = 0; i < 20; i++) {
    const tickT = 0.06 + i * 0.092;
    at(tickT, (when) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1150 + i * 38, when);
      osc.frequency.exponentialRampToValueAtTime(320, when + 0.022);
      g.gain.setValueAtTime(0.042 * bedGainMult, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.028);
      osc.connect(g);
      g.connect(master);
      osc.start(when);
      osc.stop(when + 0.032);
    });
  }

  // 3. Crisp Paper Flip / Passport & Banknote Fan Foley Swooshes
  const paperSwooshes = [2.25, 3.55, 3.92, 4.3, 4.68, 5.65, 7.4, 8.4, 8.72, 9.05, 9.4, 9.8, 12.8, 14.55];
  paperSwooshes.forEach((pt, idx) => {
    at(pt, (when) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1600 + (idx % 4) * 380, when);
      bp.Q.setValueAtTime(1.8, when);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.09 * bedGainMult, when + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.14);
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start(when);
      src.stop(when + 0.16);
    });
  });

  // 4. Heavy Crimson Rubber Stamp Slam Impacts (11.05s "INTERCEPTED" & 15.13s Case File Stamp!)
  [11.05, 15.13].forEach((st) => {
    at(st, (when) => {
      const thud = ctx.createOscillator();
      const tg = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(145, when);
      thud.frequency.exponentialRampToValueAtTime(42, when + 0.16);
      tg.gain.setValueAtTime(0.36 * Math.max(0.75, bedGainMult), when);
      tg.gain.exponentialRampToValueAtTime(0.001, when + 0.24);
      thud.connect(tg);
      tg.connect(master);
      thud.start(when);
      thud.stop(when + 0.26);

      const slap = ctx.createBufferSource();
      slap.buffer = noiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, when);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.2 * Math.max(0.75, bedGainMult), when);
      sg.gain.exponentialRampToValueAtTime(0.001, when + 0.09);
      slap.connect(lp);
      lp.connect(sg);
      sg.connect(master);
      slap.start(when);
      slap.stop(when + 0.11);
    });
  });

  // 5. Crisp "?" Reveal Rim-Tick (13.65s) + Open-Ended Suspense Documentary Chord Hold (14.6s - 17.9s)
  at(13.65, (when) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, when);
    osc.frequency.exponentialRampToValueAtTime(440, when + 0.06);
    g.gain.setValueAtTime(0.11 * Math.max(0.7, bedGainMult), when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.12);
    osc.connect(g);
    g.connect(master);
    osc.start(when);
    osc.stop(when + 0.14);
  });

  at(14.58, (when) => {
    [73.42, 146.83, 174.61, 220.0, 329.63].forEach((freq) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(640, when);
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.048 * bedGainMult, when + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, when + 3.25);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(when);
      osc.stop(when + 3.3);
    });
  });
}

export class BorderBustSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = true;
  private isPlaying = false;
  private lastAnchor = -1;
  private decodedVoUrl: string | null = null;
  private decodedVoBuffer: AudioBuffer | null = null;
  private isDecoding = false;

  public async preloadVoiceover(url: string): Promise<void> {
    setBorderBustVoiceoverUrl(url);
    if (this.decodedVoUrl === url && this.decodedVoBuffer) return;
    const raw = await fetchVoiceoverBytes(url);
    if (!raw) return;
    if (this.ctx) {
      try {
        const decoded = await this.ctx.decodeAudioData(raw.slice(0));
        this.decodedVoUrl = url;
        this.decodedVoBuffer = decoded;
        // Resync cleanly if currently playing so voiceover kicks in immediately!
        if (this.isPlaying && this.lastAnchor >= 0) {
          const anchor = this.lastAnchor;
          this.stop();
          this.sync(anchor, true);
        }
      } catch {
        // ignore decode error
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    this.lastAnchor = -1;
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
      this.master = null;
      this.decodedVoBuffer = null;
      this.decodedVoUrl = null;
      this.isDecoding = false;
    }
  }

  public sync(timeSec: number, playing: boolean): void {
    if (!playing) {
      if (this.isPlaying) this.stop();
      return;
    }
    const looped = ((timeSec % BORDER_BUST_DURATION) + BORDER_BUST_DURATION) % BORDER_BUST_DURATION;
    if (!this.isPlaying || Math.abs(looped - this.lastAnchor) > 0.65 || looped < this.lastAnchor - 0.1) {
      this.stop();
      if (typeof window === 'undefined') return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.9;
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
      this.isPlaying = true;

      const activeUrl = cachedVoUrl || '/assets/voiceover_border_bust.wav';
      if (cachedVoRawBytes && !this.isDecoding) {
        this.isDecoding = true;
        ctx
          .decodeAudioData(cachedVoRawBytes.slice(0))
          .then((decoded) => {
            if (this.ctx !== ctx) return;
            this.decodedVoBuffer = decoded;
            this.decodedVoUrl = activeUrl;
            this.isDecoding = false;
            const liveOffset = Math.min(BORDER_BUST_DURATION - 0.05, Math.max(0, this.lastAnchor >= 0 ? this.lastAnchor : looped));
            scheduleBorderBustTrack(ctx, master, liveOffset, ctx.currentTime + 0.01, decoded);
          })
          .catch(() => {
            if (this.ctx !== ctx) return;
            this.isDecoding = false;
            scheduleBorderBustTrack(ctx, master, looped, ctx.currentTime + 0.01, null);
          });
      } else {
        scheduleBorderBustTrack(ctx, master, looped, ctx.currentTime + 0.01, null);
        // Kick off background fetch so next loop or immediate reload includes the VO!
        void fetchVoiceoverBytes(activeUrl).then((bytes) => {
          if (bytes && this.ctx === ctx && this.isPlaying) {
            void this.preloadVoiceover(activeUrl);
          }
        });
      }
    }
    this.lastAnchor = looped;
  }
}

export async function renderBorderBustOfflineAudioBuffer(sampleRate = 44100): Promise<AudioBuffer> {
  const length = Math.ceil(BORDER_BUST_DURATION * sampleRate);
  const offline = new OfflineAudioContext(2, length, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.92;
  master.connect(offline.destination);

  // Automatically fetch & mix the synced 18.00s Gemini TTS Voice Over into exported MP4/WebM!
  let voBuffer: AudioBuffer | null = null;
  try {
    const raw = await fetchVoiceoverBytes(cachedVoUrl);
    if (raw) {
      voBuffer = await offline.decodeAudioData(raw.slice(0));
    }
  } catch {
    voBuffer = null;
  }

  scheduleBorderBustTrack(offline, master, 0, 0, voBuffer);
  return offline.startRendering();
}
