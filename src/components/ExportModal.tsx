import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Film, X } from 'lucide-react';
import { AspectMode } from '../engine/timeline';
import { ProjectMeta } from '../engine/projects';
import {
  exportDeterministicVideo,
  ExportFormat,
  isWebCodecsSupported,
} from '../engine/videoExporter';

interface ExportPreset {
  id: string;
  label: string;
  aspect: AspectMode;
  width: number;
  height: number;
  detail: string;
}

const RESOLUTION_PRESETS: ExportPreset[] = [
  { id: '4x5-1080', label: '1080 × 1350', aspect: '4:5', width: 1080, height: 1350, detail: '4:5 Portrait HD Master' },
  { id: '4x5-720', label: '720 × 900', aspect: '4:5', width: 720, height: 900, detail: '4:5 Native Editorial' },
  { id: '1x1-1080', label: '1080 × 1080', aspect: '1:1', width: 1080, height: 1080, detail: '1:1 Square HD Master' },
  { id: '1x1-720', label: '720 × 720', aspect: '1:1', width: 720, height: 720, detail: '1:1 Native Original' },
  { id: '16x9-1080', label: '1920 × 1080', aspect: '16:9', width: 1920, height: 1080, detail: '16:9 Full HD Cinema' },
  { id: '16x9-720', label: '1280 × 720', aspect: '16:9', width: 1280, height: 720, detail: '16:9 HD Fast Render' },
  { id: '9x16-1080', label: '1080 × 1920', aspect: '9:16', width: 1080, height: 1920, detail: '9:16 Full HD Reel' },
  { id: '9x16-720', label: '720 × 1280', aspect: '9:16', width: 720, height: 1280, detail: '9:16 Original Reel' },
];

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectMeta;
  defaultAspect: AspectMode;
  renderFrameFn: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    aspect: AspectMode
  ) => void;
  renderAudioFn: (loops: number, sampleRate: number) => Promise<AudioBuffer>;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  project,
  defaultAspect,
  renderFrameFn,
  renderAudioFn,
}) => {
  const webCodecsReady = isWebCodecsSupported();

  const [presetId, setPresetId] = useState<string>(
    defaultAspect === '4:5'
      ? '4x5-1080'
      : defaultAspect === '1:1'
      ? '1x1-1080'
      : defaultAspect === '9:16'
      ? '9x16-1080'
      : '16x9-1080'
  );
  const [format, setFormat] = useState<ExportFormat>('mp4');
  const [loops, setLoops] = useState<number>(1);
  const [includeAudio, setIncludeAudio] = useState<boolean>(true);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadReady, setDownloadReady] = useState<{
    url: string;
    filename: string;
    summary: string;
  } | null>(null);

  const cancelRef = useRef<boolean>(false);

  const loopOptions = project.duration > 20 ? [1, 2] : [1, 2, 3];

  useEffect(() => {
    if (isOpen) {
      setPresetId(
        defaultAspect === '4:5'
          ? '4x5-1080'
          : defaultAspect === '1:1'
          ? '1x1-1080'
          : defaultAspect === '9:16'
          ? '9x16-1080'
          : '16x9-1080'
      );
      setLoops(1);
      setErrorMessage(null);
      if (!isRendering) {
        setStatusMessage(null);
        setProgress(0);
      }
    }
  }, [isOpen, defaultAspect, project.id, isRendering]);

  useEffect(() => {
    return () => {
      if (downloadReady?.url) {
        URL.revokeObjectURL(downloadReady.url);
      }
    };
  }, [downloadReady]);

  if (!isOpen) return null;

  const selectedPreset =
    RESOLUTION_PRESETS.find((p) => p.id === presetId) ?? RESOLUTION_PRESETS[0];
  const totalDuration = project.duration * loops;
  const totalFrameCount = project.totalFrames * loops;

  const handleStartExport = async () => {
    if (isRendering) return;

    if (downloadReady?.url) {
      URL.revokeObjectURL(downloadReady.url);
      setDownloadReady(null);
    }

    cancelRef.current = false;
    setIsRendering(true);
    setErrorMessage(null);
    setProgress(0);
    setStatusMessage('Initializing frame-by-frame encoder…');

    try {
      const result = await exportDeterministicVideo({
        width: selectedPreset.width,
        height: selectedPreset.height,
        aspect: selectedPreset.aspect,
        format,
        loops,
        totalFramesPerLoop: project.totalFrames,
        includeAudio,
        renderFrameFn,
        renderAudioFn,
        onProgress: ({ phase, frame, totalFrames, percent }) => {
          setProgress(percent);
          if (phase === 'audio') {
            setStatusMessage('Synthesizing sample-accurate stereo audio…');
          } else if (phase === 'video') {
            setStatusMessage(
              `Encoding frame ${String(frame).padStart(4, '0')} / ${totalFrames} at exact 60.0 fps…`
            );
          } else {
            setStatusMessage('Writing seek index & finalizing container…');
          }
        },
        shouldCancel: () => cancelRef.current,
      });

      const url = URL.createObjectURL(result.blob);
      const filename = `${project.id}-${selectedPreset.width}x${selectedPreset.height}-${loops}x.${result.ext}`;
      const sizeMb = (result.blob.size / (1024 * 1024)).toFixed(2);
      const summary = `${result.codecSummary} · ${sizeMb} MB`;

      setDownloadReady({ url, filename, summary });
      setStatusMessage(`Export ready (${summary})`);
      setProgress(100);

      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'CANCELLED') {
        setStatusMessage('Export canceled.');
        setProgress(0);
      } else {
        setErrorMessage(msg);
        setStatusMessage(null);
        setProgress(0);
      }
    } finally {
      setIsRendering(false);
    }
  };

  const handleClose = () => {
    if (isRendering) {
      cancelRef.current = true;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-lg bg-[#0B0B0F] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-800/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Film className="w-4 h-4 text-blue-400 shrink-0" />
            <div>
              <h2 id="export-modal-title" className="text-base font-semibold text-white">
                Export {project.title}
              </h2>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Offline frame-by-frame constant 60 fps MP4 / WebM with full seek index
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
            aria-label="Close export modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-5">
          {!webCodecsReady && (
            <div className="px-3.5 py-2.5 text-xs text-amber-200 bg-amber-950/40 border border-amber-800/60 rounded-lg">
              WebCodecs offline export requires Chrome, Edge, or Safari 16.4+.
            </div>
          )}

          {/* Resolution Presets */}
          <div>
            <div className="text-xs font-medium text-zinc-300 mb-2">Resolution & Aspect</div>
            <div className="grid grid-cols-2 gap-2.5">
              {RESOLUTION_PRESETS.map((preset) => {
                const active = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isRendering}
                    onClick={() => setPresetId(preset.id)}
                    className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'bg-zinc-900 border-blue-500 text-white'
                        : 'bg-black/40 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    <div className="text-xs font-mono tabular-nums font-medium">{preset.label}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{preset.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Format & Loop Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-medium text-zinc-300 mb-2">Container Format</div>
              <div className="inline-flex w-full p-1 bg-black/60 border border-zinc-800 rounded-lg">
                <button
                  type="button"
                  disabled={isRendering}
                  onClick={() => setFormat('mp4')}
                  className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                    format === 'mp4' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  MP4 (H.264)
                </button>
                <button
                  type="button"
                  disabled={isRendering}
                  onClick={() => setFormat('webm')}
                  className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                    format === 'webm' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  WebM (VP9)
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-zinc-300 mb-2">Loop Length</div>
              <div className="inline-flex w-full p-1 bg-black/60 border border-zinc-800 rounded-lg">
                {loopOptions.map((count) => {
                  const active = loops === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      disabled={isRendering}
                      onClick={() => setLoops(count)}
                      className={`flex-1 px-2 py-1.5 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                        active ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {count}× ({(project.duration * count).toFixed(1)}s)
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Audio Track Toggle */}
          <button
            type="button"
            disabled={isRendering}
            onClick={() => setIncludeAudio((prev) => !prev)}
            className="w-full flex items-center justify-between gap-4 px-3.5 py-3 rounded-lg bg-black/40 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <div className="text-left">
              <div className="text-xs font-medium text-zinc-200">Include Synthesized Audio</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Offline-rendered 48 kHz stereo soundtrack synced to exact frame timestamps
              </div>
            </div>
            <span
              className={`w-8 h-4.5 rounded-full relative transition-colors shrink-0 ${
                includeAudio ? 'bg-blue-600' : 'bg-zinc-800'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform duration-150 ${
                  includeAudio ? 'translate-x-3.5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          {/* Error Feedback */}
          {errorMessage && (
            <div className="px-3.5 py-2.5 text-xs text-rose-200 bg-rose-950/40 border border-rose-800/60 rounded-lg">
              {errorMessage}
            </div>
          )}

          {/* Progress Bar / Status */}
          {(isRendering || statusMessage) && (
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-zinc-300 truncate">{statusMessage}</span>
                <span className="font-mono tabular-nums text-zinc-400 shrink-0">{progress}%</span>
              </div>
              <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-black/40 border-t border-zinc-800/80 flex items-center justify-between gap-4">
          <div className="text-xs font-mono tabular-nums text-zinc-500">
            {totalFrameCount} frames · {totalDuration.toFixed(1)}s · 60 fps
          </div>

          <div className="flex items-center gap-2.5">
            {isRendering && (
              <button
                type="button"
                onClick={() => {
                  cancelRef.current = true;
                }}
                className="px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
            )}

            {downloadReady && !isRendering && (
              <a
                href={downloadReady.url}
                download={downloadReady.filename}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-emerald-300 bg-emerald-950/40 border border-emerald-800/60 hover:bg-emerald-900/40 rounded-lg transition-colors whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                Save Again
              </a>
            )}

            <button
              type="button"
              onClick={handleStartExport}
              disabled={isRendering || !webCodecsReady}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900/60 disabled:text-zinc-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isRendering ? 'Encoding…' : 'Render & Download'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
