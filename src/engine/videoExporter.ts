import { ArrayBufferTarget as Mp4ArrayBufferTarget, Muxer as Mp4Muxer } from 'mp4-muxer';
import { ArrayBufferTarget as WebmArrayBufferTarget, Muxer as WebmMuxer } from 'webm-muxer';
import { AspectMode, TARGET_FPS } from './timeline';

export type ExportFormat = 'mp4' | 'webm';

export interface ExportOptions {
  width: number;
  height: number;
  aspect: AspectMode;
  format: ExportFormat;
  loops: number;
  totalFramesPerLoop: number;
  includeAudio: boolean;
  renderFrameFn: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    aspect: AspectMode
  ) => void;
  renderAudioFn: (loops: number, sampleRate: number) => Promise<AudioBuffer>;
  onProgress: (info: {
    phase: 'audio' | 'video' | 'finalizing';
    frame: number;
    totalFrames: number;
    percent: number;
  }) => void;
  shouldCancel: () => boolean;
}

export interface ExportResult {
  blob: Blob;
  ext: ExportFormat;
  mimeType: string;
  codecSummary: string;
  audioIncluded: boolean;
  totalFrames: number;
}

export function isWebCodecsSupported(): boolean {
  return (
    typeof VideoEncoder !== 'undefined' &&
    typeof VideoFrame !== 'undefined'
  );
}

async function pickVideoConfig(
  format: ExportFormat,
  width: number,
  height: number,
  fps: number
): Promise<{ config: VideoEncoderConfig; muxerCodec: 'avc' | 'V_VP9' | 'V_VP8'; label: string }> {
  const bitrate = width >= 1080 || height >= 1920 ? 12_000_000 : 7_500_000;

  if (format === 'mp4') {
    const candidates = [
      'avc1.64002a', // High Profile Level 4.2 (1080p60)
      'avc1.4d002a', // Main Profile Level 4.2
      'avc1.42002a', // Baseline Level 4.2
      'avc1.640028', // High Profile Level 4.0
      'avc1.42E01F', // Baseline Level 3.1
    ];
    for (const codec of candidates) {
      for (const accel of ['prefer-hardware', 'no-preference'] as const) {
        const cfg: VideoEncoderConfig = {
          codec,
          width,
          height,
          bitrate,
          framerate: fps,
          hardwareAcceleration: accel,
          avc: { format: 'avc' },
        };
        try {
          const support = await VideoEncoder.isConfigSupported(cfg);
          if (support.supported) {
            return { config: cfg, muxerCodec: 'avc', label: 'H.264' };
          }
        } catch {
          // try next
        }
      }
    }
    throw new Error('H.264 WebCodecs video encoding is not supported in this browser. Try WebM format.');
  }

  const webmCandidates: { codec: string; muxerCodec: 'V_VP9' | 'V_VP8'; label: string }[] = [
    { codec: 'vp09.00.41.08', muxerCodec: 'V_VP9', label: 'VP9' },
    { codec: 'vp8', muxerCodec: 'V_VP8', label: 'VP8' },
  ];
  for (const item of webmCandidates) {
    const cfg: VideoEncoderConfig = {
      codec: item.codec,
      width,
      height,
      bitrate,
      framerate: fps,
    };
    try {
      const support = await VideoEncoder.isConfigSupported(cfg);
      if (support.supported) {
        return { config: cfg, muxerCodec: item.muxerCodec, label: item.label };
      }
    } catch {
      // try next
    }
  }
  throw new Error('VP9/VP8 WebCodecs video encoding is not supported in this browser.');
}

async function pickAudioConfig(
  format: ExportFormat,
  sampleRate: number,
  numberOfChannels: number
): Promise<{
  config: AudioEncoderConfig;
  mp4Codec?: 'aac' | 'opus';
  webmCodec?: 'A_OPUS';
  label: string;
} | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }

  if (format === 'mp4') {
    const aacCfg: AudioEncoderConfig = {
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels,
      bitrate: 192_000,
    };
    try {
      const sup = await AudioEncoder.isConfigSupported(aacCfg);
      if (sup.supported) {
        return { config: aacCfg, mp4Codec: 'aac', label: 'AAC' };
      }
    } catch {
      // fallback to opus
    }

    const opusCfg: AudioEncoderConfig = {
      codec: 'opus',
      sampleRate,
      numberOfChannels,
      bitrate: 128_000,
    };
    try {
      const sup = await AudioEncoder.isConfigSupported(opusCfg);
      if (sup.supported) {
        return { config: opusCfg, mp4Codec: 'opus', label: 'Opus' };
      }
    } catch {
      return null;
    }
    return null;
  }

  const opusCfg: AudioEncoderConfig = {
    codec: 'opus',
    sampleRate,
    numberOfChannels,
    bitrate: 128_000,
  };
  try {
    const sup = await AudioEncoder.isConfigSupported(opusCfg);
    if (sup.supported) {
      return { config: opusCfg, webmCodec: 'A_OPUS', label: 'Opus' };
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Deterministic, offline, constant-60fps video exporter powered by WebCodecs
 * + mp4-muxer (fastStart moov atom) / webm-muxer (full EBML Cues seek index).
 * Works cleanly for any project in the Motion Studio Library.
 */
export async function exportDeterministicVideo(options: ExportOptions): Promise<ExportResult> {
  if (!isWebCodecsSupported()) {
    throw new Error('WebCodecs API is unavailable in this browser. Please use Chrome, Edge, or Safari 16.4+.');
  }

  const fps = TARGET_FPS;
  const totalFrames = options.totalFramesPerLoop * options.loops;
  const frameDurationUs = Math.round(1_000_000 / fps);
  const sampleRate = 48000;
  const channels = 2;

  const videoChoice = await pickVideoConfig(options.format, options.width, options.height, fps);
  const audioChoice = options.includeAudio
    ? await pickAudioConfig(options.format, sampleRate, channels)
    : null;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  let mp4Muxer: Mp4Muxer<Mp4ArrayBufferTarget> | null = null;
  let webmMuxer: WebmMuxer<WebmArrayBufferTarget> | null = null;

  if (options.format === 'mp4') {
    mp4Muxer = new Mp4Muxer({
      target: new Mp4ArrayBufferTarget(),
      video: {
        codec: 'avc',
        width: options.width,
        height: options.height,
        frameRate: fps,
      },
      audio: audioChoice?.mp4Codec
        ? {
            codec: audioChoice.mp4Codec,
            numberOfChannels: channels,
            sampleRate,
          }
        : undefined,
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
    });
  } else {
    webmMuxer = new WebmMuxer({
      target: new WebmArrayBufferTarget(),
      video: {
        codec: videoChoice.muxerCodec === 'V_VP8' ? 'V_VP8' : 'V_VP9',
        width: options.width,
        height: options.height,
        frameRate: fps,
      },
      audio: audioChoice?.webmCodec
        ? {
            codec: audioChoice.webmCodec,
            numberOfChannels: channels,
            sampleRate,
          }
        : undefined,
      firstTimestampBehavior: 'offset',
    });
  }

  let encoderError: Error | null = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      if (mp4Muxer) mp4Muxer.addVideoChunk(chunk, meta);
      else if (webmMuxer) webmMuxer.addVideoChunk(chunk, meta);
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(videoChoice.config);

  let audioIncluded = false;
  if (audioChoice) {
    options.onProgress({ phase: 'audio', frame: 0, totalFrames, percent: 2 });
    const audioBuffer = await options.renderAudioFn(options.loops, sampleRate);

    const audioEncoder = new AudioEncoder({
      output: (chunk, meta) => {
        if (mp4Muxer) mp4Muxer.addAudioChunk(chunk, meta);
        else if (webmMuxer) webmMuxer.addAudioChunk(chunk, meta);
      },
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure(audioChoice.config);

    const ch0 = audioBuffer.getChannelData(0);
    const ch1 = audioBuffer.getChannelData(1);
    const chunkSize = 1024;
    const totalAudioFrames = audioBuffer.length;

    for (let offset = 0; offset < totalAudioFrames; offset += chunkSize) {
      if (options.shouldCancel() || encoderError) break;
      const framesInChunk = Math.min(chunkSize, totalAudioFrames - offset);
      const planar = new Float32Array(framesInChunk * channels);
      planar.set(ch0.subarray(offset, offset + framesInChunk), 0);
      planar.set(ch1.subarray(offset, offset + framesInChunk), framesInChunk);

      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate,
        numberOfFrames: framesInChunk,
        numberOfChannels: channels,
        timestamp: Math.round((offset / sampleRate) * 1_000_000),
        data: planar,
      });

      while (audioEncoder.encodeQueueSize > 16) {
        await new Promise((r) => setTimeout(r, 4));
      }
      audioEncoder.encode(audioData);
      audioData.close();
    }

    if (!options.shouldCancel() && !encoderError) {
      await audioEncoder.flush();
      audioIncluded = true;
    }
    audioEncoder.close();
  }

  if (options.shouldCancel()) {
    videoEncoder.close();
    throw new Error('CANCELLED');
  }
  if (encoderError) {
    videoEncoder.close();
    throw encoderError;
  }

  const canvas = document.createElement('canvas');
  canvas.width = options.width;
  canvas.height = options.height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    videoEncoder.close();
    throw new Error('Could not initialize export rendering context.');
  }

  for (let frame = 0; frame < totalFrames; frame++) {
    if (options.shouldCancel()) {
      videoEncoder.close();
      throw new Error('CANCELLED');
    }
    if (encoderError) {
      videoEncoder.close();
      throw encoderError;
    }

    while (videoEncoder.encodeQueueSize > 8) {
      await new Promise((r) => setTimeout(r, 8));
    }

    const timeSec = frame / fps;
    options.renderFrameFn(ctx, options.width, options.height, timeSec, options.aspect);

    const timestampUs = Math.round((frame * 1_000_000) / fps);
    const videoFrame = new VideoFrame(canvas, {
      timestamp: timestampUs,
      duration: frameDurationUs,
    });

    const keyFrame = frame % fps === 0;
    videoEncoder.encode(videoFrame, { keyFrame });
    videoFrame.close();

    if (frame % 4 === 0 || frame === totalFrames - 1) {
      const percent = Math.min(97, Math.round(4 + ((frame + 1) / totalFrames) * 93));
      options.onProgress({
        phase: 'video',
        frame: frame + 1,
        totalFrames,
        percent,
      });
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  options.onProgress({ phase: 'finalizing', frame: totalFrames, totalFrames, percent: 98 });
  await videoEncoder.flush();
  videoEncoder.close();

  if (encoderError) {
    throw encoderError;
  }

  let buffer: ArrayBuffer;
  let mimeType: string;

  if (mp4Muxer) {
    mp4Muxer.finalize();
    buffer = mp4Muxer.target.buffer;
    mimeType = 'video/mp4';
  } else {
    webmMuxer!.finalize();
    buffer = webmMuxer!.target.buffer;
    mimeType = 'video/webm';
  }

  const blob = new Blob([buffer], { type: mimeType });
  const codecSummary = audioIncluded
    ? `${videoChoice.label} + ${audioChoice!.label} · 60 fps CFR`
    : `${videoChoice.label} · 60 fps CFR`;

  return {
    blob,
    ext: options.format,
    mimeType,
    codecSummary,
    audioIncluded,
    totalFrames,
  };
}
