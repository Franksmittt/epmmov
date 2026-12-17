import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Columns2,
  Download,
  Film,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  LIZZARD_650_FINISHES,
  LIZZARD_FINISHES,
  LizzardFinishId,
} from '../three/lizzardBottle/lizzardBottleGeometry';
import {
  createLizzardCommercialDirector,
  getActForTime,
  LIZZARD_COMMERCIAL_ACTS,
  LizzardCommercialDirector,
} from '../three/lizzardBottle/lizzardCommercialScene';
import {
  createLizzardKineticDirector,
  getKineticActForTime,
  LIZZARD_KINETIC_ACTS,
  LizzardKineticDirector,
} from '../three/lizzardBottle/lizzardKineticScene';
import {
  createLizzardOctopusDirector,
  getOctopusActForTime,
  LIZZARD_OCTOPUS_ACTS,
  LizzardOctopusDirector,
} from '../three/lizzardBottle/lizzardOctopusScene';
import {
  createLizzardStudioRackDirector,
  getStudioRackActForTime,
  LIZZARD_STUDIO_RACK_ACTS,
  LizzardStudioRackDirector,
} from '../three/lizzardBottle/lizzardStudioRackScene';
import {
  createLizzardMacroDropsDirector,
  getMacroDropsActForTime,
  LIZZARD_MACRO_DROPS_ACTS,
  LizzardMacroDropsDirector,
} from '../three/lizzardBottle/lizzardMacroDropsScene';
import {
  createLizzardSquadSplashDirector,
  getSquadSplashActForTime,
  LIZZARD_SQUAD_SPLASH_ACTS,
  LizzardSquadSplashDirector,
} from '../three/lizzardBottle/lizzardSquadSplashScene';
import {
  createLizzardFlatlayStopmoDirector,
  getFlatlayStopmoActForTime,
  LIZZARD_FLATLAY_STOPMO_ACTS,
  LizzardFlatlayStopmoDirector,
} from '../three/lizzardBottle/lizzardFlatlayStopmoScene';
import {
  createLizzardPaintPourDirector,
  getPaintPourActForTime,
  LIZZARD_PAINT_POUR_ACTS,
  LizzardPaintPourDirector,
} from '../three/lizzardBottle/lizzardPaintPourScene';
import {
  LIZZARD_FILM_DURATION,
  LIZZARD_FILM_TOTAL_FRAMES,
  LizzardAudioMode,
  REFERENCE_VIDEO_URL,
  renderLizzardCommercialAudioBuffer,
  renderReferenceVideoAudioBuffer,
} from '../audio/lizzardCommercialAudio';
import {
  KINETIC_FILM_DURATION,
  KINETIC_FILM_TOTAL_FRAMES,
  KINETIC_REFERENCE_VIDEO_URL,
  renderKineticReferenceAudioBuffer,
  renderLizzardKineticAudioBuffer,
} from '../audio/lizzardKineticAudio';
import {
  OCTOPUS_FILM_DURATION,
  OCTOPUS_FILM_TOTAL_FRAMES,
  OCTOPUS_REFERENCE_VIDEO_URL,
  renderLizzardOctopusAudioBuffer,
} from '../audio/lizzardOctopusAudio';
import {
  FLATLAY_STOPMO_DURATION,
  FLATLAY_STOPMO_REF_VIDEO_URL,
  FLATLAY_STOPMO_TOTAL_FRAMES,
  MACRO_DROPS_DURATION,
  MACRO_DROPS_REF_VIDEO_URL,
  MACRO_DROPS_TOTAL_FRAMES,
  PAINT_POUR_DURATION,
  PAINT_POUR_REF_VIDEO_URL,
  PAINT_POUR_TOTAL_FRAMES,
  renderFlatlayStopmoAudioBuffer,
  renderFlatlayStopmoRefAudioBuffer,
  renderMacroDropsAudioBuffer,
  renderMacroDropsRefAudioBuffer,
  renderPaintPourAudioBuffer,
  renderPaintPourRefAudioBuffer,
  renderSquadSplashAudioBuffer,
  renderSquadSplashRefAudioBuffer,
  renderStudioRackAudioBuffer,
  renderStudioRackRefAudioBuffer,
  SQUAD_SPLASH_DURATION,
  SQUAD_SPLASH_REF_VIDEO_URL,
  SQUAD_SPLASH_TOTAL_FRAMES,
  STUDIO_RACK_DURATION,
  STUDIO_RACK_REF_VIDEO_URL,
  STUDIO_RACK_TOTAL_FRAMES,
} from '../audio/lizzardEditorialAudio';
import {
  exportDeterministicVideo,
  ExportFormat,
  isWebCodecsSupported,
} from '../engine/videoExporter';

const LOGO_URL = '/assets/aistudio/image_51d315a6.png';

type FilmConceptId =
  | 'paint-pour'
  | 'flatlay-stopmo'
  | 'squad-splash'
  | 'macro-drops'
  | 'studio-rack'
  | 'octopus-latch'
  | 'kinetic-black'
  | 'dark-luxury';
type ExportResolutionId = '1080x1920' | '720x1280';

const CONCEPT_META: Record<
  FilmConceptId,
  {
    shortLabel: string;
    heading: string;
    stageCaption: string;
    synthLabel: string;
    duration: number;
    totalFrames: number;
    refVideoUrl: string;
    hasRefAudio: boolean;
    refAspectClass: string;
    supportsFinishPicker: boolean;
  }
> = {
  'paint-pour': {
    shortLabel: 'Paint Pour Morph (11.5s)',
    heading: 'Lizzard Flask — Glossy Paint Pour & Matte Reveal',
    stageCaption: 'Paint Pour Morph · 9:16 Custom GLSL Liquid Enamel Cascade (Zero Text)',
    synthLabel: 'Future-Funk Synth',
    duration: PAINT_POUR_DURATION,
    totalFrames: PAINT_POUR_TOTAL_FRAMES,
    refVideoUrl: PAINT_POUR_REF_VIDEO_URL,
    hasRefAudio: true,
    refAspectClass: 'aspect-[9/16]',
    supportsFinishPicker: true,
  },
  'flatlay-stopmo': {
    shortLabel: 'Flat-Lay Stop-Mo (9.1s)',
    heading: 'Lizzard Flasks — Overhead Stop-Motion & Color-Block Strobe',
    stageCaption: 'Flat-Lay Stop-Mo · 10fps Diagonal Parade & 360ms Color-Block Cuts (Zero Text)',
    synthLabel: 'Stomp-Clap Beat',
    duration: FLATLAY_STOPMO_DURATION,
    totalFrames: FLATLAY_STOPMO_TOTAL_FRAMES,
    refVideoUrl: FLATLAY_STOPMO_REF_VIDEO_URL,
    hasRefAudio: true,
    refAspectClass: 'aspect-[9/16]',
    supportsFinishPicker: true,
  },
  'squad-splash': {
    shortLabel: 'Squad Kinetic (11.1s)',
    heading: 'Lizzard Flasks — 5-Colorway Kinetic Squad',
    stageCaption: 'Squad Kinetic · 5 Real Lizzard Flasks · Wipe-Reveal & Electric Hero Finale',
    synthLabel: 'Kinetic 808 Beat',
    duration: SQUAD_SPLASH_DURATION,
    totalFrames: SQUAD_SPLASH_TOTAL_FRAMES,
    refVideoUrl: SQUAD_SPLASH_REF_VIDEO_URL,
    hasRefAudio: true,
    refAspectClass: 'aspect-[9/16]',
    supportsFinishPicker: true,
  },
  'macro-drops': {
    shortLabel: 'Macro Clean (11.5s)',
    heading: 'Lizzard Flask — Clean Macro Studio Reel',
    stageCaption: 'Macro Clean · 9:16 5-Shot Editorial (Dry Matte Finish · Zero Floor)',
    synthLabel: 'Chill Groove',
    duration: MACRO_DROPS_DURATION,
    totalFrames: MACRO_DROPS_TOTAL_FRAMES,
    refVideoUrl: MACRO_DROPS_REF_VIDEO_URL,
    hasRefAudio: true,
    refAspectClass: 'aspect-[9/16]',
    supportsFinishPicker: true,
  },
  'studio-rack': {
    shortLabel: 'Studio Rack-Focus (6.9s)',
    heading: 'Lizzard Flask — Studio Rack-Focus Reveal',
    stageCaption: 'Studio Rack-Focus · 9:16 Optical Bokeh & Floating Lid Unscrew',
    synthLabel: 'Studio Pulse',
    duration: STUDIO_RACK_DURATION,
    totalFrames: STUDIO_RACK_TOTAL_FRAMES,
    refVideoUrl: STUDIO_RACK_REF_VIDEO_URL,
    hasRefAudio: true,
    refAspectClass: 'aspect-[4/5]',
    supportsFinishPicker: true,
  },
  'octopus-latch': {
    shortLabel: 'Octopus Latch (30.2s)',
    heading: 'Lizzard Flask — Octopus Tentacle Latch',
    stageCaption: 'Octopus Latch · 9:16 Pure 3D Cinema (Zero Text · Zero Floor)',
    synthLabel: 'Deep Aquatic Foley',
    duration: OCTOPUS_FILM_DURATION,
    totalFrames: OCTOPUS_FILM_TOTAL_FRAMES,
    refVideoUrl: OCTOPUS_REFERENCE_VIDEO_URL,
    hasRefAudio: false,
    refAspectClass: 'aspect-[9/16]',
    supportsFinishPicker: true,
  },
  'kinetic-black': {
    shortLabel: 'Kinetic Black (22.7s)',
    heading: 'Lizzard Matte Black — Kinetic 3D Commercial',
    stageCaption: 'Matte Black Lizzard · 9:16 Master (1080×1920 · Zero Floor)',
    synthLabel: '126 BPM Groove',
    duration: KINETIC_FILM_DURATION,
    totalFrames: KINETIC_FILM_TOTAL_FRAMES,
    refVideoUrl: KINETIC_REFERENCE_VIDEO_URL,
    hasRefAudio: true,
    refAspectClass: 'aspect-[9/16]',
    supportsFinishPicker: false,
  },
  'dark-luxury': {
    shortLabel: 'Dark Luxury (22.2s)',
    heading: 'Lizzard Insulated Flask — Dark Luxury Launch',
    stageCaption: 'Lizzard 3D · 9:16 Master (1080×1920 · Zero Floor)',
    synthLabel: 'Lizzard 808',
    duration: LIZZARD_FILM_DURATION,
    totalFrames: LIZZARD_FILM_TOTAL_FRAMES,
    refVideoUrl: REFERENCE_VIDEO_URL,
    hasRefAudio: true,
    refAspectClass: 'aspect-video',
    supportsFinishPicker: true,
  },
};

const CONCEPT_ORDER: FilmConceptId[] = [
  'paint-pour',
  'flatlay-stopmo',
  'squad-splash',
  'macro-drops',
  'studio-rack',
  'octopus-latch',
  'kinetic-black',
  'dark-luxury',
];

const EXPORT_PRESETS: Record<
  ExportResolutionId,
  { width: number; height: number; label: string; detail: string }
> = {
  '1080x1920': {
    width: 1080,
    height: 1920,
    label: '1080 × 1920',
    detail: '9:16 Full HD Reel · 60 fps',
  },
  '720x1280': {
    width: 720,
    height: 1280,
    label: '720 × 1280',
    detail: '9:16 Fast Export · 60 fps',
  },
};

type AnyDirector =
  | LizzardPaintPourDirector
  | LizzardFlatlayStopmoDirector
  | LizzardSquadSplashDirector
  | LizzardMacroDropsDirector
  | LizzardStudioRackDirector
  | LizzardOctopusDirector
  | LizzardKineticDirector
  | LizzardCommercialDirector;

export const LizzardCommercial9x16: React.FC = () => {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeDirectorRef = useRef<AnyDirector | null>(null);
  const finishableDirectorRef = useRef<{ setHeroFinish: (id: LizzardFinishId) => void } | null>(
    null
  );
  const refVideoRef = useRef<HTMLVideoElement | null>(null);

  // Opens directly on the newly reverse-engineered Paint Pour Morph (with Flat-Lay Stop-Mo right beside it!)
  const [filmConcept, setFilmConcept] = useState<FilmConceptId>('paint-pour');
  const filmConceptRef = useRef<FilmConceptId>(filmConcept);
  filmConceptRef.current = filmConcept;

  const meta = CONCEPT_META[filmConcept];
  const activeDuration = meta.duration;
  const activeTotalFrames = meta.totalFrames;
  const activeRefVideoUrl = meta.refVideoUrl;
  const activeActs =
    filmConcept === 'paint-pour'
      ? LIZZARD_PAINT_POUR_ACTS
      : filmConcept === 'flatlay-stopmo'
      ? LIZZARD_FLATLAY_STOPMO_ACTS
      : filmConcept === 'squad-splash'
      ? LIZZARD_SQUAD_SPLASH_ACTS
      : filmConcept === 'macro-drops'
      ? LIZZARD_MACRO_DROPS_ACTS
      : filmConcept === 'studio-rack'
      ? LIZZARD_STUDIO_RACK_ACTS
      : filmConcept === 'octopus-latch'
      ? LIZZARD_OCTOPUS_ACTS
      : filmConcept === 'kinetic-black'
      ? LIZZARD_KINETIC_ACTS
      : LIZZARD_COMMERCIAL_ACTS;

  const activeDurationRef = useRef<number>(activeDuration);
  activeDurationRef.current = activeDuration;

  // Playback refs
  const isPlayingRef = useRef<boolean>(true);
  const timeRef = useRef<number>(0);
  const lastRafRef = useRef<number | null>(null);

  // Live Web Audio playback refs (cached per concept + mode)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBuffersRef = useRef<Record<string, AudioBuffer | undefined>>({});

  // Export state
  const exportCancelRef = useRef<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('mp4');
  const [exportRes, setExportRes] = useState<ExportResolutionId>('1080x1920');
  const [downloadReady, setDownloadReady] = useState<{
    url: string;
    filename: string;
    summary: string;
  } | null>(null);

  // Interactive studio controls
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [uiTime, setUiTime] = useState<number>(0);
  const [heroFinishId, setHeroFinishId] = useState<LizzardFinishId>('matte-black');
  const [audioMode, setAudioMode] = useState<LizzardAudioMode>('synth');
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);

  const audioModeRef = useRef<LizzardAudioMode>(audioMode);
  audioModeRef.current = audioMode;

  const isExportingRef = useRef<boolean>(isExporting);
  isExportingRef.current = isExporting;

  const webCodecsReady = isWebCodecsSupported();

  // --- Audio Helpers ---
  const stopLiveAudio = useCallback(() => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
      } catch {
        // already stopped
      }
      audioSourceRef.current = null;
    }
  }, []);

  const renderAudioForConcept = useCallback(
    async (
      concept: FilmConceptId,
      mode: 'synth' | 'reference',
      loops: number,
      sampleRate: number
    ): Promise<AudioBuffer> => {
      const effectiveMode = CONCEPT_META[concept].hasRefAudio ? mode : 'synth';
      if (concept === 'paint-pour') {
        return effectiveMode === 'reference'
          ? await renderPaintPourRefAudioBuffer(loops, sampleRate)
          : await renderPaintPourAudioBuffer(loops, sampleRate);
      }
      if (concept === 'flatlay-stopmo') {
        return effectiveMode === 'reference'
          ? await renderFlatlayStopmoRefAudioBuffer(loops, sampleRate)
          : await renderFlatlayStopmoAudioBuffer(loops, sampleRate);
      }
      if (concept === 'squad-splash') {
        return effectiveMode === 'reference'
          ? await renderSquadSplashRefAudioBuffer(loops, sampleRate)
          : await renderSquadSplashAudioBuffer(loops, sampleRate);
      }
      if (concept === 'macro-drops') {
        return effectiveMode === 'reference'
          ? await renderMacroDropsRefAudioBuffer(loops, sampleRate)
          : await renderMacroDropsAudioBuffer(loops, sampleRate);
      }
      if (concept === 'studio-rack') {
        return effectiveMode === 'reference'
          ? await renderStudioRackRefAudioBuffer(loops, sampleRate)
          : await renderStudioRackAudioBuffer(loops, sampleRate);
      }
      if (concept === 'octopus-latch') {
        return await renderLizzardOctopusAudioBuffer(loops, sampleRate);
      }
      if (concept === 'kinetic-black') {
        return effectiveMode === 'reference'
          ? await renderKineticReferenceAudioBuffer(loops, sampleRate)
          : await renderLizzardKineticAudioBuffer(loops, sampleRate);
      }
      return effectiveMode === 'reference'
        ? await renderReferenceVideoAudioBuffer(loops, sampleRate)
        : await renderLizzardCommercialAudioBuffer(loops, sampleRate);
    },
    []
  );

  const ensureAudioBuffer = useCallback(
    async (concept: FilmConceptId, mode: 'synth' | 'reference') => {
      const effectiveMode = CONCEPT_META[concept].hasRefAudio ? mode : 'synth';
      const key = `${concept}:${effectiveMode}`;
      if (audioBuffersRef.current[key]) {
        return audioBuffersRef.current[key]!;
      }
      setAudioLoading(true);
      try {
        const buf = await renderAudioForConcept(concept, effectiveMode, 1, 48000);
        audioBuffersRef.current[key] = buf;
        return buf;
      } finally {
        setAudioLoading(false);
      }
    },
    [renderAudioForConcept]
  );

  const startLiveAudioAt = useCallback(
    async (
      offsetSec: number,
      modeOverride?: LizzardAudioMode,
      conceptOverride?: FilmConceptId
    ) => {
      stopLiveAudio();
      const mode = modeOverride ?? audioModeRef.current;
      const concept = conceptOverride ?? filmConceptRef.current;
      if (mode === 'muted' || !isPlayingRef.current || isExportingRef.current) return;

      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContext({ sampleRate: 48000 });
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const buf = await ensureAudioBuffer(concept, mode);
        if (
          !isPlayingRef.current ||
          audioModeRef.current !== mode ||
          filmConceptRef.current !== concept ||
          isExportingRef.current
        ) {
          return;
        }
        const dur = CONCEPT_META[concept].duration;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.loopStart = 0;
        src.loopEnd = dur;
        src.connect(ctx.destination);
        const clampedOffset = ((offsetSec % dur) + dur) % dur;
        src.start(0, clampedOffset);
        audioSourceRef.current = src;
      } catch {
        // Ignore browser autoplay gate until user interacts
      }
    },
    [ensureAudioBuffer, stopLiveAudio]
  );

  // --- Initialize Active 3D Director & Animation Loop (re-inits cleanly on concept switch) ---
  useEffect(() => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return;

    const PREVIEW_W = 540;
    const PREVIEW_H = 960;
    canvas.width = PREVIEW_W;
    canvas.height = PREVIEW_H;
    const ctx2d = canvas.getContext('2d', { alpha: false });
    if (!ctx2d) return;

    stopLiveAudio();
    timeRef.current = 0;
    setUiTime(0);
    lastRafRef.current = null;

    let director: AnyDirector;
    if (filmConcept === 'paint-pour') {
      const d = createLizzardPaintPourDirector(PREVIEW_W, PREVIEW_H, heroFinishId);
      director = d;
      finishableDirectorRef.current = d;
    } else if (filmConcept === 'flatlay-stopmo') {
      const d = createLizzardFlatlayStopmoDirector(PREVIEW_W, PREVIEW_H, heroFinishId);
      director = d;
      finishableDirectorRef.current = d;
    } else if (filmConcept === 'squad-splash') {
      const d = createLizzardSquadSplashDirector(PREVIEW_W, PREVIEW_H, heroFinishId);
      director = d;
      finishableDirectorRef.current = d;
    } else if (filmConcept === 'macro-drops') {
      const d = createLizzardMacroDropsDirector(PREVIEW_W, PREVIEW_H, heroFinishId);
      director = d;
      finishableDirectorRef.current = d;
    } else if (filmConcept === 'studio-rack') {
      const d = createLizzardStudioRackDirector(PREVIEW_W, PREVIEW_H, heroFinishId);
      director = d;
      finishableDirectorRef.current = d;
    } else if (filmConcept === 'octopus-latch') {
      const d = createLizzardOctopusDirector(PREVIEW_W, PREVIEW_H, heroFinishId);
      director = d;
      finishableDirectorRef.current = d;
    } else if (filmConcept === 'kinetic-black') {
      director = createLizzardKineticDirector(PREVIEW_W, PREVIEW_H);
      finishableDirectorRef.current = null;
    } else {
      const d = createLizzardCommercialDirector(PREVIEW_W, PREVIEW_H, heroFinishId);
      director = d;
      finishableDirectorRef.current = d;
    }
    activeDirectorRef.current = director;

    // Load exact Lizzard shield image for 3D embossed SDF + crisp endcard mark
    const logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    logoImg.onload = () => {
      director.setLogoImage(logoImg);
    };
    logoImg.src = LOGO_URL;

    // Pre-warm synth soundtrack for active concept
    ensureAudioBuffer(filmConcept, 'synth').catch(() => {});

    let rafId = 0;
    let lastUiSync = 0;
    const dur = CONCEPT_META[filmConcept].duration;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      if (isExportingRef.current) {
        lastRafRef.current = now;
        return;
      }

      if (lastRafRef.current === null) {
        lastRafRef.current = now;
      }
      const dt = Math.min(0.1, (now - lastRafRef.current) / 1000);
      lastRafRef.current = now;

      if (isPlayingRef.current) {
        timeRef.current = (timeRef.current + dt) % dur;
      }

      const t = timeRef.current;
      director.renderCompositeFrame(ctx2d, PREVIEW_W, PREVIEW_H, t);

      // Sync reference comparison video cleanly
      const vid = refVideoRef.current;
      if (vid && vid.readyState >= 2) {
        if (Math.abs(vid.currentTime - t) > 0.14) {
          vid.currentTime = t;
        }
        if (isPlayingRef.current && vid.paused) {
          vid.play().catch(() => {});
        } else if (!isPlayingRef.current && !vid.paused) {
          vid.pause();
        }
      }

      if (now - lastUiSync > 50) {
        lastUiSync = now;
        setUiTime(t);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      stopLiveAudio();
      director.dispose();
      activeDirectorRef.current = null;
      finishableDirectorRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filmConcept]);

  // Clean up AudioContext only on full component unmount
  useEffect(() => {
    return () => {
      stopLiveAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopLiveAudio]);

  // Update hero bottle finish live without recreating WebGL
  useEffect(() => {
    finishableDirectorRef.current?.setHeroFinish(heroFinishId);
  }, [heroFinishId]);

  useEffect(() => {
    return () => {
      if (downloadReady?.url) {
        URL.revokeObjectURL(downloadReady.url);
      }
    };
  }, [downloadReady]);

  // Keyboard shortcuts: Space = Play/Pause, R = Restart
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleSeek(0, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTogglePlay = () => {
    if (isExportingRef.current) return;
    const next = !isPlayingRef.current;
    isPlayingRef.current = next;
    setIsPlaying(next);
    if (next) {
      startLiveAudioAt(timeRef.current);
    } else {
      stopLiveAudio();
    }
  };

  const handleSeek = (newTime: number, forcePlay?: boolean) => {
    if (isExportingRef.current) return;
    const dur = activeDurationRef.current;
    const clamped = Math.max(0, Math.min(dur - 0.01, newTime));
    timeRef.current = clamped;
    setUiTime(clamped);

    if (refVideoRef.current && refVideoRef.current.readyState >= 1) {
      refVideoRef.current.currentTime = clamped;
    }

    if (forcePlay === true) {
      isPlayingRef.current = true;
      setIsPlaying(true);
      startLiveAudioAt(clamped);
    } else if (isPlayingRef.current) {
      startLiveAudioAt(clamped);
    }
  };

  const handleSelectAudioMode = (nextMode: LizzardAudioMode) => {
    setAudioMode(nextMode);
    audioModeRef.current = nextMode;
    if (nextMode === 'muted') {
      stopLiveAudio();
    } else if (isPlayingRef.current) {
      startLiveAudioAt(timeRef.current, nextMode);
    }
  };

  const handleSwitchConcept = (nextConcept: FilmConceptId) => {
    if (isExporting || nextConcept === filmConcept) return;
    setExportStatus(null);
    setExportError(null);
    setExportProgress(0);
    if (!CONCEPT_META[nextConcept].hasRefAudio && audioMode === 'reference') {
      setAudioMode('synth');
      audioModeRef.current = 'synth';
    }
    setFilmConcept(nextConcept);
  };

  // --- Deterministic Frame-by-Frame 9:16 MP4/WebM Export ---
  const handleStartExport = async () => {
    if (isExporting) return;
    const activeDirector = activeDirectorRef.current;
    if (!activeDirector) return;

    if (downloadReady?.url) {
      URL.revokeObjectURL(downloadReady.url);
      setDownloadReady(null);
    }

    const wasPlaying = isPlayingRef.current;
    isPlayingRef.current = false;
    setIsPlaying(false);
    stopLiveAudio();

    exportCancelRef.current = false;
    setIsExporting(true);
    isExportingRef.current = true;
    setExportError(null);
    setExportProgress(0);
    setExportStatus('Preparing 9:16 3D render pipeline…');

    const preset = EXPORT_PRESETS[exportRes];
    const chosenAudio = audioModeRef.current;
    const concept = filmConceptRef.current;

    try {
      const result = await exportDeterministicVideo({
        width: preset.width,
        height: preset.height,
        aspect: '9:16',
        format: exportFormat,
        loops: 1,
        totalFramesPerLoop: activeTotalFrames,
        includeAudio: chosenAudio !== 'muted',
        renderFrameFn: (ctx, w, h, tSec) => {
          activeDirector.renderCompositeFrame(ctx, w, h, tSec);
        },
        renderAudioFn: async (loops, sampleRate) => {
          return await renderAudioForConcept(
            concept,
            chosenAudio === 'reference' ? 'reference' : 'synth',
            loops,
            sampleRate
          );
        },
        onProgress: ({ phase, frame, totalFrames, percent }) => {
          setExportProgress(percent);
          if (phase === 'audio') {
            setExportStatus('Rendering 48 kHz stereo soundtrack…');
          } else if (phase === 'video') {
            setExportStatus(
              `Rendering 3D frame ${String(frame).padStart(4, '0')} / ${totalFrames} (${preset.label} · 60 fps)…`
            );
          } else {
            setExportStatus('Finalizing video container & seek index…');
          }
        },
        shouldCancel: () => exportCancelRef.current,
      });

      const url = URL.createObjectURL(result.blob);
      const slug =
        concept === 'kinetic-black'
          ? 'lizzard-kinetic-matte-black'
          : `lizzard-${concept}-${heroFinishId}`;
      const filename = `${slug}-9x16-${preset.width}x${preset.height}.${result.ext}`;
      const sizeMb = (result.blob.size / (1024 * 1024)).toFixed(2);
      const summary = `${preset.label} · ${result.codecSummary} · ${sizeMb} MB`;

      setDownloadReady({ url, filename, summary });
      setExportStatus(`Ready · ${summary}`);
      setExportProgress(100);

      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'CANCELLED') {
        setExportStatus('Export canceled.');
        setExportProgress(0);
      } else {
        setExportError(msg);
        setExportStatus(null);
        setExportProgress(0);
      }
    } finally {
      setIsExporting(false);
      isExportingRef.current = false;
      activeDirector.resizeWebGL(540, 960, 1);
      if (wasPlaying) {
        isPlayingRef.current = true;
        setIsPlaying(true);
      }
    }
  };

  const activeAct =
    filmConcept === 'paint-pour'
      ? getPaintPourActForTime(uiTime)
      : filmConcept === 'flatlay-stopmo'
      ? getFlatlayStopmoActForTime(uiTime)
      : filmConcept === 'squad-splash'
      ? getSquadSplashActForTime(uiTime)
      : filmConcept === 'macro-drops'
      ? getMacroDropsActForTime(uiTime)
      : filmConcept === 'studio-rack'
      ? getStudioRackActForTime(uiTime)
      : filmConcept === 'octopus-latch'
      ? getOctopusActForTime(uiTime)
      : filmConcept === 'kinetic-black'
      ? getKineticActForTime(uiTime)
      : getActForTime(uiTime);
  const progressPct = (uiTime / activeDuration) * 100;

  return (
    <section className="flex flex-col gap-5">
      {/* Compact Header + Concept Switcher */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 font-mono tabular-nums mb-1">
              <span>9:16 VERTICAL 3D COMMERCIAL</span>
              <span aria-hidden="true">·</span>
              <span>
                Act {activeAct.id}/{activeActs.length}: {activeAct.title}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {uiTime.toFixed(2)}s / {activeDuration.toFixed(2)}s
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
              {meta.heading}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                showCompare
                  ? 'bg-zinc-800 border-zinc-600 text-white'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-white'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              {showCompare ? 'Hide Reference' : 'Sync Reference'}
            </button>

            <button
              type="button"
              onClick={() => handleSeek(0, true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
          </div>
        </div>

        {/* Clean Horizontal 5-Concept Switcher Bar */}
        <div className="inline-flex flex-wrap gap-1 p-1 bg-zinc-950 border border-zinc-800 rounded-lg self-start">
          {CONCEPT_ORDER.map((cid) => {
            const active = filmConcept === cid;
            return (
              <button
                key={cid}
                type="button"
                disabled={isExporting}
                onClick={() => handleSwitchConcept(cid)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {CONCEPT_META[cid].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Cinema Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: 9:16 Vertical Film Stage (+ Optional Synced Reference Video) */}
        <div className="lg:col-span-7 xl:col-span-7 flex flex-col gap-3">
          <div
            className={`grid gap-4 items-center justify-items-center bg-[#060709] border border-zinc-800/90 rounded-2xl p-4 sm:p-5 ${
              showCompare ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {/* 9:16 Vertical 3D Lizzard Film Canvas */}
            <div className="flex flex-col items-center gap-2 w-full">
              <div
                onClick={handleTogglePlay}
                className="relative w-full max-w-[345px] aspect-[9/16] bg-black rounded-xl overflow-hidden border border-zinc-800 shadow-2xl cursor-pointer select-none"
                title="Click to Play / Pause (Space)"
              >
                <canvas ref={displayCanvasRef} className="w-full h-full block" />
                {!isPlaying && !isExporting && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-zinc-900/90 border border-zinc-700 flex items-center justify-center text-white">
                      <Play className="w-5 h-5 translate-x-0.5" />
                    </div>
                  </div>
                )}
              </div>
              <div className="text-[11px] font-mono text-zinc-500">{meta.stageCaption}</div>
            </div>

            {/* Optional Side-by-Side Synced Reference Concept Video */}
            {showCompare && (
              <div className="flex flex-col items-center gap-2 w-full">
                <div className="w-full max-w-[345px] bg-black rounded-xl overflow-hidden border border-zinc-800 flex items-center justify-center">
                  <video
                    key={activeRefVideoUrl}
                    ref={refVideoRef}
                    src={activeRefVideoUrl}
                    muted
                    playsInline
                    loop
                    className={`w-full object-contain bg-black ${meta.refAspectClass}`}
                  />
                </div>
                <div className="text-[11px] font-mono text-zinc-500 text-center">
                  Reference Video · Frame-Synced ({uiTime.toFixed(2)}s)
                </div>
              </div>
            )}
          </div>

          {/* Interactive Timeline & Transport Bar */}
          <div className="bg-[#0B0C10] border border-zinc-800/90 rounded-xl p-3.5 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={isExporting}
                className="w-9 h-9 rounded-lg bg-white text-black hover:bg-zinc-200 disabled:opacity-50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-0.5" />}
              </button>

              <div className="flex-1 flex flex-col gap-1.5">
                <div className="relative h-6 flex items-center">
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white transition-[width] duration-75"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  {activeActs.slice(1).map((act) => (
                    <div
                      key={act.id}
                      style={{ left: `${(act.startSec / activeDuration) * 100}%` }}
                      className="absolute top-1.5 bottom-1.5 w-px bg-zinc-500/80 pointer-events-none"
                      title={`Act ${act.id}: ${act.title} (${act.startSec.toFixed(2)}s)`}
                    />
                  ))}
                  <input
                    type="range"
                    min={0}
                    max={activeDuration}
                    step={0.01}
                    value={uiTime}
                    disabled={isExporting}
                    onChange={(e) => handleSeek(parseFloat(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    aria-label="Commercial Timeline Scrubber"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-zinc-500">
                  <span>{activeAct.cameraNote}</span>
                  <span>
                    {uiTime.toFixed(2)}s / {activeDuration.toFixed(2)}s
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectAudioMode(audioMode === 'muted' ? 'synth' : 'muted')}
                className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                title={audioMode === 'muted' ? 'Unmute Soundtrack' : 'Mute Soundtrack'}
              >
                {audioMode === 'muted' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Export Card, (Optional Finish Selector for Dark Luxury), & 7-Act Cue Sheet */}
        <div className="lg:col-span-5 xl:col-span-5 flex flex-col gap-4">
          {/* 1. 9:16 Video Export Card */}
          <div className="bg-[#0B0C10] border border-zinc-800/90 rounded-2xl p-4 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-blue-400" />
                <h2 className="text-sm font-semibold text-white">Export 9:16 Video Master</h2>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">60 fps CFR</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(EXPORT_PRESETS) as ExportResolutionId[]).map((resId) => {
                const p = EXPORT_PRESETS[resId];
                const active = exportRes === resId;
                return (
                  <button
                    key={resId}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setExportRes(resId)}
                    className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'bg-zinc-900 border-blue-500 text-white'
                        : 'bg-black/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    <div className="text-xs font-mono font-medium">{p.label}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{p.detail}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setExportFormat('mp4')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                  exportFormat === 'mp4'
                    ? 'bg-zinc-900 border-zinc-600 text-white'
                    : 'bg-black/40 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                MP4 (H.264)
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setExportFormat('webm')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                  exportFormat === 'webm'
                    ? 'bg-zinc-900 border-zinc-600 text-white'
                    : 'bg-black/40 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                WebM (VP9)
              </button>
            </div>

            {/* Soundtrack Selector */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span>Soundtrack (Preview & Export)</span>
                {audioLoading && <span className="text-zinc-500 font-mono">Loading audio…</span>}
              </div>
              <div
                className={`grid gap-1.5 p-1 bg-black/60 border border-zinc-800 rounded-lg ${
                  meta.hasRefAudio ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {(meta.hasRefAudio
                  ? ([
                      { id: 'synth', label: meta.synthLabel },
                      { id: 'reference', label: 'Ref Track' },
                      { id: 'muted', label: 'Muted' },
                    ] as const)
                  : ([
                      { id: 'synth', label: meta.synthLabel },
                      { id: 'muted', label: 'Muted (Like Ref)' },
                    ] as const)
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleSelectAudioMode(opt.id)}
                    className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer disabled:opacity-50 ${
                      audioMode === opt.id
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {exportError && (
              <div className="px-3 py-2 text-xs text-rose-200 bg-rose-950/40 border border-rose-800/60 rounded-lg">
                {exportError}
              </div>
            )}

            {(isExporting || exportStatus) && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-zinc-300 truncate">{exportStatus}</span>
                  <span className="font-mono tabular-nums text-zinc-400 shrink-0">
                    {exportProgress}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-[width] duration-75"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              {isExporting ? (
                <button
                  type="button"
                  onClick={() => {
                    exportCancelRef.current = true;
                  }}
                  className="w-full px-3.5 py-2.5 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel Render
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleStartExport}
                    disabled={!webCodecsReady}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Render & Download 9:16 {exportFormat.toUpperCase()}
                  </button>
                  {downloadReady && (
                    <a
                      href={downloadReady.url}
                      download={downloadReady.filename}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-emerald-300 bg-emerald-950/40 border border-emerald-800/60 hover:bg-emerald-900/40 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Save
                    </a>
                  )}
                </>
              )}
            </div>
          </div>

          {/* 2. Hero Finish Selector (Available on all multi-finish concepts; Kinetic Black is strictly Matte Black) */}
          {meta.supportsFinishPicker && (
            <div className="bg-[#0B0C10] border border-zinc-800/90 rounded-2xl p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-200">Flask Finish</span>
                <span className="text-[11px] font-mono text-zinc-500">
                  {LIZZARD_FINISHES.find((f) => f.id === heroFinishId)?.label}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LIZZARD_650_FINISHES.map((fin) => {
                  const active = fin.id === heroFinishId;
                  return (
                    <button
                      key={fin.id}
                      type="button"
                      disabled={isExporting}
                      onClick={() => setHeroFinishId(fin.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                        active
                          ? 'bg-zinc-900 border-white text-white'
                          : 'bg-black/40 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                        style={{ background: fin.swatchCss ?? fin.swatchHex }}
                      />
                      {fin.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Beat-Matched Director Cue Sheet (Click to Jump) */}
          <div className="bg-[#0B0C10] border border-zinc-800/90 rounded-2xl p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-zinc-200">
                {activeActs.length}-Act Reverse-Engineered Cue Sheet
              </span>
              <span className="text-[11px] font-mono text-zinc-500">Click to jump</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {activeActs.map((act) => {
                const isCurrent = act.id === activeAct.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => handleSeek(act.startSec + 0.04)}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                      isCurrent
                        ? 'bg-zinc-900 border-zinc-600 text-white'
                        : 'bg-black/40 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">
                        {act.id}. {act.title}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-zinc-500 shrink-0">
                        {act.startSec.toFixed(2)}s – {act.endSec.toFixed(2)}s
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5 truncate">{act.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
