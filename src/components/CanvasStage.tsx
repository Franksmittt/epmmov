import React, { useEffect, useRef } from 'react';
import { AspectMode } from '../engine/timeline';
import { ProjectMeta } from '../engine/projects';

interface CanvasStageProps {
  project: ProjectMeta;
  currentTime: number;
  isPlaying: boolean;
  speed: number;
  aspectMode: AspectMode;
  compareMode: boolean;
  audioSource: 'synth' | 'original' | 'muted';
  muteReferenceVideo?: boolean;
  renderCanvasFrame: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    aspect: AspectMode
  ) => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  project,
  currentTime,
  isPlaying,
  speed,
  aspectMode,
  compareMode,
  audioSource,
  muteReferenceVideo = false,
  renderCanvasFrame,
  canvasRef,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const effectiveAspect: AspectMode = compareMode ? project.defaultAspect : aspectMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const targetW =
      effectiveAspect === '1:1' || effectiveAspect === '4:5' || effectiveAspect === '9:16'
        ? 720
        : 1280;
    const targetH =
      effectiveAspect === '1:1'
        ? 720
        : effectiveAspect === '4:5'
        ? 900
        : effectiveAspect === '9:16'
        ? 1280
        : 720;

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    renderCanvasFrame(ctx, targetW, targetH, currentTime, effectiveAspect);
  }, [currentTime, effectiveAspect, renderCanvasFrame, canvasRef]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    vid.playbackRate = speed;
    vid.muted = muteReferenceVideo || audioSource !== 'original';

    const modTime = ((currentTime % project.duration) + project.duration) % project.duration;
    if (isPlaying) {
      if (Math.abs(vid.currentTime - modTime) > 0.16) {
        vid.currentTime = modTime;
      }
      if (vid.paused) {
        vid.play().catch(() => {});
      }
    } else {
      if (!vid.paused) {
        vid.pause();
      }
      if (Math.abs(vid.currentTime - modTime) > 0.015) {
        vid.currentTime = modTime;
      }
    }
  }, [
    currentTime,
    isPlaying,
    speed,
    compareMode,
    audioSource,
    muteReferenceVideo,
    project.duration,
    project.referenceVideoUrl,
  ]);

  if (compareMode) {
    const isPortrait = project.defaultAspect === '9:16';
    const isFourFive = project.defaultAspect === '4:5';
    const isSquare = project.defaultAspect === '1:1';
    const boxSizeClass = isSquare
      ? 'max-w-[420px] aspect-square'
      : isFourFive
      ? 'max-w-[400px] aspect-[4/5]'
      : isPortrait
      ? 'max-w-[360px] aspect-[9/16]'
      : 'max-w-[720px] aspect-video';
    const headerMaxClass = isSquare
      ? 'max-w-[420px]'
      : isFourFive
      ? 'max-w-[400px]'
      : isPortrait
      ? 'max-w-[360px]'
      : 'max-w-[720px]';
    return (
      <div
        className={`w-full grid gap-6 items-start justify-items-center ${
          isPortrait || isFourFive || isSquare ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {/* Live Coded Canvas */}
        <div className="w-full flex flex-col items-center">
          <div
            className={`w-full flex items-center justify-between mb-2 text-xs text-zinc-400 ${headerMaxClass}`}
          >
            <span className="font-medium text-zinc-200">Code Recreation</span>
            <span className="font-mono tabular-nums text-zinc-500">HTML5 Canvas · 60 fps</span>
          </div>
          <div
            className={`w-full bg-black rounded-xl overflow-hidden border border-zinc-800/90 shadow-2xl ${boxSizeClass}`}
          >
            <canvas
              ref={canvasRef}
              className="w-full h-full block object-contain"
              aria-label={`${project.title} live coded recreation canvas`}
            />
          </div>
        </div>

        {/* Original Reference Video */}
        <div className="w-full flex flex-col items-center">
          <div
            className={`w-full flex items-center justify-between mb-2 text-xs text-zinc-400 ${headerMaxClass}`}
          >
            <span className="font-medium text-zinc-200">
              {/\.(png|jpe?g|webp)$/i.test(project.referenceVideoUrl)
                ? 'Reference Poster'
                : 'Reference Video'}
            </span>
            <span className="font-mono tabular-nums text-zinc-500">
              {/\.(png|jpe?g|webp)$/i.test(project.referenceVideoUrl)
                ? `Original Layout · ${project.nativeResolution}`
                : `Original MP4 · ${project.nativeResolution}`}
            </span>
          </div>
          <div
            className={`w-full bg-black rounded-xl overflow-hidden border border-zinc-800/90 shadow-2xl ${boxSizeClass}`}
          >
            {/\.(png|jpe?g|webp)$/i.test(project.referenceVideoUrl) ? (
              <img
                key={project.referenceVideoUrl}
                src={project.referenceVideoUrl}
                alt={project.title}
                referrerPolicy="no-referrer"
                className="w-full h-full block object-contain bg-white"
              />
            ) : (
              <video
                key={project.referenceVideoUrl}
                ref={videoRef}
                src={project.referenceVideoUrl}
                playsInline
                loop
                preload="auto"
                className="w-full h-full block object-contain"
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center justify-center">
      <div
        className={`relative bg-black rounded-xl overflow-hidden border border-zinc-800/90 shadow-2xl transition-[max-width] duration-300 ${
          effectiveAspect === '1:1'
            ? 'w-full max-w-[540px] aspect-square'
            : effectiveAspect === '4:5'
            ? 'w-full max-w-[460px] aspect-[4/5]'
            : effectiveAspect === '9:16'
            ? 'w-full max-w-[378px] aspect-[9/16]'
            : 'w-full max-w-[880px] aspect-video'
        }`}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block object-contain"
          aria-label={`${project.title} live coded recreation canvas`}
        />
      </div>
    </div>
  );
};
