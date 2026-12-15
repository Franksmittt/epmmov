import { scheduleKdpOutroFoley } from './kdpLogoSableSoundEngine';

// ============================================================================
// KRUGERSDORP PAINTING · THIS WEEK'S 3 MUSIC TRACKS (DROP-SYNCED SLICES)
//
// Each track's start offset is calculated so its main beat / chorus drop lands
// frame-accurately at t = 2.20s — the exact moment the 2.20s kinetic typography
// intro wipes open into Scene 1 — and fades cleanly across the Circle-Iris into
// the KDP Logo Reveal Outro foley + D-major-9 bloom chord.
// ============================================================================

export interface KdpWeeklyMusicTrack {
  projectId: 'kdp-stack-4x5' | 'kdp-dynamic-4x5' | 'kdp-split-roof-exterior-4x5';
  url: string;
  /** Exact source timestamp (sec) that aligns with video t = 0.00s. */
  sliceStartSec: number;
  /** Exact source timestamp (sec) of the primary drop aligned to video t = 2.20s. */
  dropInTrackSec: number;
  /** Balanced RMS playback gain so all 3 posts + outro chime sit at broadcast level. */
  gain: number;
  shortName: string;
  sliceLabel: string;
  sliceNote: string;
}

export const KDP_WEEKLY_MUSIC_TRACKS: Record<
  'kdp-stack-4x5' | 'kdp-dynamic-4x5' | 'kdp-split-roof-exterior-4x5',
  KdpWeeklyMusicTrack
> = {
  'kdp-stack-4x5': {
    projectId: 'kdp-stack-4x5',
    url: '/assets/aistudio/post_1_c6dcf714.mp3',
    sliceStartSec: 0.65,
    dropInTrackSec: 2.85,
    gain: 0.94,
    shortName: 'Post 1 · Sleek Craft Groove',
    sliceLabel: '0:00.65 → 0:14.4 · Drop @ 2.2s',
    sliceNote: 'Atmospheric pad through intro, crisp beat drops at 2.2s on Card 01',
  },
  'kdp-dynamic-4x5': {
    projectId: 'kdp-dynamic-4x5',
    url: '/assets/aistudio/Lo_Fi_Hip_Hop_32dd6ea6.mp3',
    sliceStartSec: 8.55,
    dropInTrackSec: 10.75,
    gain: 0.88,
    shortName: 'Post 2 · Lo-Fi Hip-Hop Groove',
    sliceLabel: '0:08.55 → 0:32.0 · Drop @ 2.2s',
    sliceNote: 'Crisp chord stabs & breath through intro, bass + beat drop slams at 2.2s',
  },
  'kdp-split-roof-exterior-4x5': {
    projectId: 'kdp-split-roof-exterior-4x5',
    url: '/assets/aistudio/post_3_8d31981e.wav',
    sliceStartSec: 27.85,
    dropInTrackSec: 30.05,
    gain: 0.84,
    shortName: 'Post 3 · Upbeat Pop Hook',
    sliceLabel: '0:27.85 → 0:44.9 · Drop @ 2.2s',
    sliceNote: '2.2s pre-drop fill through intro, full uplifting chorus hits at 2.2s',
  },
};

export function getKdpWeeklyMusicTrack(projectId: string): KdpWeeklyMusicTrack | null {
  if (
    projectId === 'kdp-stack-4x5' ||
    projectId === 'kdp-dynamic-4x5' ||
    projectId === 'kdp-split-roof-exterior-4x5'
  ) {
    return KDP_WEEKLY_MUSIC_TRACKS[projectId];
  }
  return null;
}

export function hasKdpWeeklyMusic(projectId: string): boolean {
  return getKdpWeeklyMusicTrack(projectId) !== null;
}

// Shared fetch cache (raw encoded bytes) so switching tabs/views or exporting never re-downloads
const rawBytesCache = new Map<string, Promise<ArrayBuffer>>();
const decodedBufferCache = new WeakMap<BaseAudioContext, Map<string, Promise<AudioBuffer>>>();

function fetchTrackBytes(url: string): Promise<ArrayBuffer> {
  const existing = rawBytesCache.get(url);
  if (existing) return existing;
  const promise = fetch(url).then((res) => {
    if (!res.ok) {
      throw new Error(`Failed to load track ${url} (${res.status})`);
    }
    return res.arrayBuffer();
  });
  rawBytesCache.set(url, promise);
  promise.catch(() => {
    if (rawBytesCache.get(url) === promise) {
      rawBytesCache.delete(url);
    }
  });
  return promise;
}

function getDecodedTrackBuffer(ctx: BaseAudioContext, url: string): Promise<AudioBuffer> {
  let ctxMap = decodedBufferCache.get(ctx);
  if (!ctxMap) {
    ctxMap = new Map();
    decodedBufferCache.set(ctx, ctxMap);
  }
  const existing = ctxMap.get(url);
  if (existing) return existing;

  const promise = fetchTrackBytes(url).then((bytes) => ctx.decodeAudioData(bytes.slice(0)));
  ctxMap.set(url, promise);
  promise.catch(() => {
    if (ctxMap?.get(url) === promise) {
      ctxMap.delete(url);
    }
  });
  return promise;
}

const MUSIC_FADE_IN_SEC = 0.06;
const MUSIC_OUTRO_FADE_LEAD_SEC = 0.12;
const MUSIC_OUTRO_FADE_TAIL_SEC = 0.68;

function computeMusicEnvelopeGain(
  videoTimeSec: number,
  outroStartSec: number,
  baseGain: number
): number {
  const fadeStart = Math.max(0.1, outroStartSec - MUSIC_OUTRO_FADE_LEAD_SEC);
  const fadeEnd = outroStartSec + MUSIC_OUTRO_FADE_TAIL_SEC;
  if (videoTimeSec >= fadeEnd) return 0;

  let env = 1;
  if (videoTimeSec < MUSIC_FADE_IN_SEC) {
    env = Math.max(0, videoTimeSec / MUSIC_FADE_IN_SEC);
  } else if (videoTimeSec > fadeStart) {
    const p = Math.min(1, Math.max(0, (videoTimeSec - fadeStart) / (fadeEnd - fadeStart)));
    // Smooth cosine curve into the Circle-Iris suction
    env = 0.5 * (1 + Math.cos(Math.PI * p));
  }
  return baseGain * env;
}

/**
 * Sample-accurate WebAudio sliced track player for live 60fps canvas previews
 * (used in both KDP · This Week cards and the main Studio player).
 */
export class KdpWeeklyMusicPlayer {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeProjectId: string | null = null;
  private anchorCtxTime = 0;
  private anchorTrackOffset = 0;
  private activeSpeed = 1;
  private buffers = new Map<string, AudioBuffer>();
  private loadingUrls = new Set<string>();

  public unlock(): void {
    this.ensureCtx();
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public preload(projectId: string): void {
    const track = getKdpWeeklyMusicTrack(projectId);
    if (!track) return;
    // Start raw network fetch immediately even before AudioContext is created
    void fetchTrackBytes(track.url).catch(() => {});
    if (this.ctx) {
      this.ensureDecoded(track.url);
    }
  }

  private ensureCtx(): void {
    if (this.ctx || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0;
    this.gainNode.connect(this.ctx.destination);
  }

  private ensureDecoded(url: string): AudioBuffer | null {
    const cached = this.buffers.get(url);
    if (cached) return cached;
    if (!this.ctx || this.loadingUrls.has(url)) return null;
    this.loadingUrls.add(url);
    void getDecodedTrackBuffer(this.ctx, url)
      .then((buf) => {
        this.buffers.set(url, buf);
      })
      .catch(() => {})
      .finally(() => {
        this.loadingUrls.delete(url);
      });
    return null;
  }

  private stopSourceImmediate(): void {
    if (this.activeSource) {
      try {
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // Already stopped
      }
      this.activeSource = null;
      this.activeProjectId = null;
    }
  }

  public stop(): void {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015);
    }
    this.stopSourceImmediate();
  }

  public sync(
    projectId: string,
    videoTimeSec: number,
    isPlaying: boolean,
    muted: boolean,
    outroStartSec: number,
    speed = 1
  ): void {
    const track = getKdpWeeklyMusicTrack(projectId);
    if (!track || muted || !isPlaying) {
      if (this.activeSource) {
        this.stop();
      }
      return;
    }

    this.ensureCtx();
    if (!this.ctx || !this.gainNode) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const fadeEnd = outroStartSec + MUSIC_OUTRO_FADE_TAIL_SEC;
    if (videoTimeSec >= fadeEnd) {
      if (this.activeSource) {
        this.stop();
      }
      return;
    }

    const buffer = this.ensureDecoded(track.url);
    if (!buffer) return;

    const safeSpeed = Math.max(0.25, Math.min(2, speed || 1));
    const desiredOffset = Math.max(
      0,
      Math.min(buffer.duration - 0.05, track.sliceStartSec + Math.max(0, videoTimeSec))
    );
    const now = this.ctx.currentTime;
    const targetGain = computeMusicEnvelopeGain(videoTimeSec, outroStartSec, track.gain);

    let needsRestart = false;
    if (!this.activeSource || this.activeProjectId !== projectId) {
      needsRestart = true;
    } else {
      const estimatedOffset =
        this.anchorTrackOffset + (now - this.anchorCtxTime) * this.activeSpeed;
      if (Math.abs(estimatedOffset - desiredOffset) > 0.14) {
        needsRestart = true;
      }
    }

    if (needsRestart) {
      this.stopSourceImmediate();
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.setValueAtTime(safeSpeed, now);
      src.connect(this.gainNode);

      const remainingAudio = Math.max(0.05, buffer.duration - desiredOffset);
      // Brief 18ms de-click fade-in when starting/seeking
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(0.0001, now);
      this.gainNode.gain.linearRampToValueAtTime(Math.max(0.0001, targetGain), now + 0.018);

      src.start(now, desiredOffset, remainingAudio);
      this.activeSource = src;
      this.activeProjectId = projectId;
      this.anchorCtxTime = now;
      this.anchorTrackOffset = desiredOffset;
      this.activeSpeed = safeSpeed;
      return;
    }

    // Keep speed & gain smoothly updated
    if (this.activeSource && Math.abs(this.activeSpeed - safeSpeed) > 0.001) {
      const currentEst = this.anchorTrackOffset + (now - this.anchorCtxTime) * this.activeSpeed;
      this.activeSource.playbackRate.setValueAtTime(safeSpeed, now);
      this.anchorCtxTime = now;
      this.anchorTrackOffset = currentEst;
      this.activeSpeed = safeSpeed;
    }
    this.gainNode.gain.setTargetAtTime(targetGain, now, 0.025);
  }

  public dispose(): void {
    this.stopSourceImmediate();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.gainNode = null;
    }
    this.buffers.clear();
  }
}

/**
 * Renders the drop-synced uploaded music slice across Intro + Body (0.00s → outroStartSec),
 * fades cleanly through the Circle-Iris collapse, and layers the KDP Logo Reveal Outro foley
 * (iris suction, K/D/Roller ticks, and warm D-major-9 bloom chord) for HD MP4/WebM export.
 */
export async function renderKdpWeeklyMusicWithOutroOfflineBuffer(
  projectId: 'kdp-stack-4x5' | 'kdp-dynamic-4x5' | 'kdp-split-roof-exterior-4x5',
  handoffSec: number,
  outroTotalDurSec: number,
  irisDurSec: number,
  introDurSec: number,
  loops = 1,
  sampleRate = 48000
): Promise<AudioBuffer> {
  const track = KDP_WEEKLY_MUSIC_TRACKS[projectId];
  const singleDur = introDurSec + handoffSec + outroTotalDurSec;
  const safeLoops = Math.max(1, loops);
  const totalSec = singleDur * safeLoops;
  const totalFrames = Math.max(1, Math.ceil(totalSec * sampleRate));

  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);
  const master = offline.createGain();
  master.gain.value = 0.94;
  master.connect(offline.destination);

  const bytes = await fetchTrackBytes(track.url);
  const decoded = await offline.decodeAudioData(bytes.slice(0));
  const safeOffset = Math.max(0, Math.min(track.sliceStartSec, Math.max(0, decoded.duration - 0.5)));

  for (let l = 0; l < safeLoops; l++) {
    const baseAt = l * singleDur;
    const outroStartAt = baseAt + introDurSec + handoffSec;
    const fadeStartAt = Math.max(baseAt + 0.1, outroStartAt - MUSIC_OUTRO_FADE_LEAD_SEC);
    const fadeEndAt = Math.min(baseAt + singleDur, outroStartAt + MUSIC_OUTRO_FADE_TAIL_SEC);
    const musicDur = Math.min(
      Math.max(0.1, decoded.duration - safeOffset),
      fadeEndAt - baseAt + 0.04
    );

    // 1. Drop-synced real music track across Intro + Body with smooth fade through the Circle-Iris
    const src = offline.createBufferSource();
    src.buffer = decoded;

    const musicGain = offline.createGain();
    musicGain.gain.setValueAtTime(0.0001, baseAt);
    musicGain.gain.linearRampToValueAtTime(track.gain, baseAt + MUSIC_FADE_IN_SEC);
    musicGain.gain.setValueAtTime(track.gain, fadeStartAt);
    musicGain.gain.linearRampToValueAtTime(0.0001, fadeEndAt);

    src.connect(musicGain).connect(master);
    src.start(baseAt, safeOffset, musicDur);

    // 2. Circle-Iris suction + K/D/Roller ticks + D-major-9 bloom chord over the KDP Logo Outro
    scheduleKdpOutroFoley(offline, master, outroStartAt, irisDurSec, baseAt + singleDur, 0.88);
  }

  return offline.startRendering();
}
