import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileJson,
  ImagePlus,
  Info,
  Music,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { AspectMode, TARGET_FPS } from '../engine/timeline';
import { ProjectMeta, STUDIO_LIBRARY } from '../engine/projects';
import { renderAudioTrackOfflineBuffer } from '../audio/customTrackEngine';
import { ExportModal } from './ExportModal';
import {
  CATEGORY_META,
  ClientBrandKit,
  MixSceneInstance,
  ModuleCategory,
  ROLE_META,
  SceneRole,
  TRANSITION_LIBRARY,
  TransitionId,
  VibeTag,
  WARDROBE_MODULES,
  WardrobeModule,
  getTotalRecipeDuration,
  getUniqueCoveredTemplateCount,
  getWardrobeModuleById,
} from '../wardrobe/wardrobeRegistry';
import {
  renderMixSequenceFrame,
  renderWardrobeModule,
} from '../wardrobe/sceneRenderers';
import {
  CLIENT_BRIEF_PRESETS,
  GOAL_OPTIONS,
  VIBE_OPTIONS,
  generateStyledRecipe,
} from '../wardrobe/creativeDirectorBrain';
import {
  MixAudioEnergy,
  MixSoundEngine,
  renderMixOfflineAudioBuffer,
} from '../wardrobe/mixSoundEngine';

interface ModulePreviewThumbProps {
  mod: WardrobeModule;
  kit: ClientBrandKit;
  customPhotos: HTMLImageElement[];
}

const TECH_BADGE_STYLE: Record<WardrobeModule['renderTech'], string> = {
  'Three.js 3D WebGL': 'bg-cyan-950/90 text-cyan-200 border-cyan-500/40',
  '2D Physics': 'bg-violet-950/90 text-violet-200 border-violet-500/40',
  '10fps Cel': 'bg-pink-950/90 text-pink-200 border-pink-500/40',
  'Vector Font': 'bg-amber-950/90 text-amber-200 border-amber-500/40',
  'Canvas 2D': 'bg-zinc-900/90 text-zinc-300 border-zinc-700/70',
};

const ModulePreviewThumb: React.FC<ModulePreviewThumbProps> = React.memo(
  ({ mod, kit, customPhotos }) => {
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [hasEntered, setHasEntered] = useState<boolean>(false);

    useEffect(() => {
      const el = wrapRef.current;
      if (!el || hasEntered) return;
      if (typeof IntersectionObserver === 'undefined') {
        setHasEntered(true);
        return;
      }
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setHasEntered(true);
            obs.disconnect();
          }
        },
        { rootMargin: '260px' }
      );
      obs.observe(el);
      return () => obs.disconnect();
    }, [hasEntered]);

    useEffect(() => {
      if (!hasEntered) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sampleInstance: MixSceneInstance = {
        instanceId: `thumb-${mod.id}`,
        moduleId: mod.id,
        duration: mod.defaultDuration,
        headline: mod.defaultHeadline,
        subline: mod.defaultSubline,
        tag: mod.defaultTag,
        photoOffset: 0,
        transitionIn: 'cut',
      };

      const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        renderWardrobeModule(
          ctx,
          canvas.width,
          canvas.height,
          sampleInstance,
          kit,
          customPhotos,
          mod.defaultDuration * 0.56,
          0.56
        );
      };

      const rafId = window.requestAnimationFrame(draw);
      // Re-draw briefly after async image assets / fonts settle
      const t = window.setTimeout(draw, 320);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(t);
      };
    }, [
      hasEntered,
      mod.id,
      mod.defaultDuration,
      mod.defaultHeadline,
      mod.defaultSubline,
      mod.defaultTag,
      kit.bgHex,
      kit.darkHex,
      kit.accentHex,
      kit.lightHex,
      kit.brandName,
      kit.logoUrl,
      customPhotos,
    ]);

    return (
      <div ref={wrapRef} className="relative">
        <canvas
          ref={canvasRef}
          width={320}
          height={180}
          className="w-full aspect-video rounded-lg bg-[#050507] border border-zinc-800/80 block"
        />
        <span
          className={`absolute top-2 right-2 px-1.5 py-0.5 text-[10px] font-mono rounded border backdrop-blur-sm ${TECH_BADGE_STYLE[mod.renderTech]}`}
        >
          {mod.renderTech}
        </span>
      </div>
    );
  }
);

ModulePreviewThumb.displayName = 'ModulePreviewThumb';

interface MixMatchStudioProps {
  isActive: boolean;
}

const STORAGE_KEY = 'motion-archive-mix-recipe-v1';

export const MixMatchStudio: React.FC<MixMatchStudioProps> = ({ isActive }) => {
  const initialRecipe = useMemo(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.brandKit && Array.isArray(parsed?.scenes) && parsed.scenes.length > 0) {
          return parsed as {
            title: string;
            directorSummary: string;
            brandKit: ClientBrandKit;
            scenes: MixSceneInstance[];
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return generateStyledRecipe(CLIENT_BRIEF_PRESETS[0].kit, 0);
  }, []);

  const [kit, setKit] = useState<ClientBrandKit>(initialRecipe.brandKit);
  const [scenes, setScenes] = useState<MixSceneInstance[]>(initialRecipe.scenes);
  const [directorSummary, setDirectorSummary] = useState<string>(initialRecipe.directorSummary);
  const [variantSeed, setVariantSeed] = useState<number>(0);
  const [selectedSceneId, setSelectedSceneId] = useState<string>(
    initialRecipe.scenes[0]?.instanceId ?? ''
  );

  // Playback state
  const [aspectMode, setAspectMode] = useState<AspectMode>('9:16');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [audioMuted, setAudioMuted] = useState<boolean>(true);

  // Custom client media uploads
  const [customPhotos, setCustomPhotos] = useState<HTMLImageElement[]>([]);
  const [customPhotoCount, setCustomPhotoCount] = useState<number>(0);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);

  // Wardrobe browser filters
  const [roleFilter, setRoleFilter] = useState<SceneRole | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ModuleCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedDocsId, setExpandedDocsId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState<boolean>(false);
  const coveredTemplates = useMemo(() => getUniqueCoveredTemplateCount(), []);

  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const soundEngineRef = useRef<MixSoundEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastRafTsRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  const totalDuration = useMemo(() => getTotalRecipeDuration(scenes), [scenes]);

  // Persist current recipe locally so reloads & Cursor local dev keep edits
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          title: `${kit.brandName} · ${kit.productOrService}`,
          directorSummary,
          brandKit: kit,
          scenes,
        })
      );
    } catch {
      // ignore quota issues
    }
  }, [kit, scenes, directorSummary]);

  // Keep selectedSceneId valid when scenes change
  useEffect(() => {
    if (scenes.length > 0 && !scenes.some((s) => s.instanceId === selectedSceneId)) {
      setSelectedSceneId(scenes[0].instanceId);
    }
  }, [scenes, selectedSceneId]);

  // Init & cleanup MixSoundEngine
  useEffect(() => {
    const engine = new MixSoundEngine();
    soundEngineRef.current = engine;
    return () => {
      engine.dispose();
      soundEngineRef.current = null;
    };
  }, []);

  // Sync mute state
  useEffect(() => {
    soundEngineRef.current?.setMuted(audioMuted || !isActive || Boolean(customAudioUrl));
    const el = customAudioRef.current;
    if (el) {
      el.muted = audioMuted || !isActive;
      if (audioMuted || !isActive || !isPlaying || !customAudioUrl) {
        el.pause();
      }
    }
  }, [audioMuted, isActive, isPlaying, customAudioUrl]);

  // Scene start timestamps for timeline navigation & active scene highlight
  const sceneRanges = useMemo(() => {
    let cursor = 0;
    return scenes.map((s) => {
      const start = cursor;
      const dur = Math.max(0.6, s.duration);
      cursor += dur;
      return { scene: s, start, end: cursor };
    });
  }, [scenes]);

  const activeRange = useMemo(() => {
    const t = totalDuration > 0 ? ((currentTime % totalDuration) + totalDuration) % totalDuration : 0;
    return (
      sceneRanges.find((r) => t >= r.start && t < r.end) ??
      sceneRanges[sceneRanges.length - 1]
    );
  }, [sceneRanges, currentTime, totalDuration]);

  const selectedScene = useMemo(
    () => scenes.find((s) => s.instanceId === selectedSceneId) ?? scenes[0] ?? null,
    [scenes, selectedSceneId]
  );

  // 60fps canvas animation loop
  useEffect(() => {
    if (!isActive) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastRafTsRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastRafTsRef.current === null) {
        lastRafTsRef.current = now;
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastRafTsRef.current) / 1000));
      lastRafTsRef.current = now;

      if (isPlaying && !exportOpen) {
        let next = timeRef.current + dt;
        if (next >= totalDuration) {
          next = next % totalDuration;
          soundEngineRef.current?.resetEvents();
          if (customAudioRef.current && customAudioUrl && !audioMuted) {
            customAudioRef.current.currentTime = next;
          }
        }
        timeRef.current = next;
        setCurrentTime(next);

        if (!customAudioUrl) {
          soundEngineRef.current?.update(next, true, scenes, kit.audioEnergy);
        } else if (customAudioRef.current && !audioMuted) {
          if (customAudioRef.current.paused) {
            customAudioRef.current.currentTime = next;
            customAudioRef.current.play().catch(() => {});
          } else if (Math.abs(customAudioRef.current.currentTime - next) > 0.25) {
            customAudioRef.current.currentTime = next;
          }
        }
      }

      const canvas = stageCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderMixSequenceFrame(
            ctx,
            canvas.width,
            canvas.height,
            timeRef.current,
            scenes,
            kit,
            customPhotos
          );
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastRafTsRef.current = null;
    };
  }, [isActive, isPlaying, exportOpen, totalDuration, scenes, kit, customPhotos, customAudioUrl, audioMuted]);

  const showToast = useCallback((msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const seekTo = useCallback(
    (t: number) => {
      const clamped = Math.max(0, Math.min(totalDuration - 0.01, t));
      timeRef.current = clamped;
      setCurrentTime(clamped);
      soundEngineRef.current?.resetEvents();
      if (customAudioRef.current && customAudioUrl) {
        customAudioRef.current.currentTime = clamped;
      }
    },
    [totalDuration, customAudioUrl]
  );

  // Creative Director Brain actions
  const handleApplyPreset = (presetId: string) => {
    const preset = CLIENT_BRIEF_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const styled = generateStyledRecipe(preset.kit, 0);
    setKit(preset.kit);
    setScenes(styled.scenes);
    setDirectorSummary(styled.directorSummary);
    setVariantSeed(0);
    setSelectedSceneId(styled.scenes[0]?.instanceId ?? '');
    seekTo(0);
    setIsPlaying(true);
    showToast(`Styled outfit for ${preset.kit.brandName}`);
  };

  const handleStyleBrief = (remix = false) => {
    const nextSeed = remix ? variantSeed + 1 : 0;
    const styled = generateStyledRecipe(kit, nextSeed);
    setScenes(styled.scenes);
    setDirectorSummary(styled.directorSummary);
    setVariantSeed(nextSeed);
    setSelectedSceneId(styled.scenes[0]?.instanceId ?? '');
    seekTo(0);
    setIsPlaying(true);
    showToast(
      remix
        ? `Remixed outfit #${nextSeed + 1} (${styled.scenes.length} scenes)`
        : `Styled ${styled.scenes.length}-scene commercial for ${kit.brandName || 'your client'}`
    );
  };

  // Timeline manipulation
  const handleAddModule = (mod: WardrobeModule) => {
    const newInst: MixSceneInstance = {
      instanceId: `scene-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      moduleId: mod.id,
      duration: mod.defaultDuration,
      headline:
        mod.role === 'outro'
          ? (kit.brandName || mod.defaultHeadline).toUpperCase()
          : mod.defaultHeadline,
      subline:
        mod.role === 'outro'
          ? (kit.productOrService || mod.defaultSubline).toUpperCase()
          : mod.defaultSubline,
      tag: mod.role === 'outro' ? (kit.ctaText || mod.defaultTag).toUpperCase() : mod.defaultTag,
      photoOffset: scenes.length * 2,
      transitionIn: scenes.length === 0 ? 'cut' : mod.defaultTransitionIn,
      rationale: `Manually added from ${mod.sourceLabel}.`,
    };

    // Smart insertion: insert non-outros right before an existing outro if the last scene is an outro
    setScenes((prev) => {
      if (
        mod.role !== 'outro' &&
        prev.length > 0 &&
        getWardrobeModuleById(prev[prev.length - 1].moduleId).role === 'outro'
      ) {
        const copy = [...prev];
        copy.splice(copy.length - 1, 0, newInst);
        return copy;
      }
      return [...prev, newInst];
    });
    setSelectedSceneId(newInst.instanceId);
    showToast(`Added "${mod.shortName}" to timeline`);
  };

  const handleSwapSelected = (mod: WardrobeModule) => {
    if (!selectedScene) {
      handleAddModule(mod);
      return;
    }
    setScenes((prev) =>
      prev.map((s) =>
        s.instanceId === selectedScene.instanceId
          ? {
              ...s,
              moduleId: mod.id,
              duration: mod.defaultDuration,
              rationale: `Swapped to ${mod.name} (${mod.sourceLabel}).`,
            }
          : s
      )
    );
    const range = sceneRanges.find((r) => r.scene.instanceId === selectedScene.instanceId);
    if (range) seekTo(range.start + 0.05);
    showToast(`Swapped active slot to "${mod.shortName}"`);
  };

  const handleUpdateSelectedScene = (patch: Partial<MixSceneInstance>) => {
    if (!selectedScene) return;
    setScenes((prev) =>
      prev.map((s) => (s.instanceId === selectedScene.instanceId ? { ...s, ...patch } : s))
    );
  };

  const handleMoveScene = (instanceId: string, dir: -1 | 1) => {
    setScenes((prev) => {
      const idx = prev.findIndex((s) => s.instanceId === instanceId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      if (next[0]) {
        next[0] = { ...next[0], transitionIn: 'cut' };
      }
      return next;
    });
  };

  const handleDuplicateScene = (instanceId: string) => {
    setScenes((prev) => {
      const idx = prev.findIndex((s) => s.instanceId === instanceId);
      if (idx < 0) return prev;
      const orig = prev[idx];
      const clone: MixSceneInstance = {
        ...orig,
        instanceId: `scene-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        photoOffset: orig.photoOffset + 1,
      };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      setSelectedSceneId(clone.instanceId);
      return next;
    });
  };

  const handleRemoveScene = (instanceId: string) => {
    setScenes((prev) => {
      if (prev.length <= 1) return prev;
      const filtered = prev.filter((s) => s.instanceId !== instanceId);
      if (filtered[0]) {
        filtered[0] = { ...filtered[0], transitionIn: 'cut' };
      }
      return filtered;
    });
  };

  // Client asset uploaders
  const handleLogoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setKit((prev) => ({ ...prev, logoUrl: reader.result as string }));
        showToast(`Loaded client logo: ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotosUpload = (files: FileList) => {
    const fileArr = Array.from(files).slice(0, 12);
    if (fileArr.length === 0) return;

    const loaded: HTMLImageElement[] = [];
    let completed = 0;

    fileArr.forEach((file) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        loaded.push(img);
        completed++;
        if (completed === fileArr.length) {
          setCustomPhotos(loaded);
          setCustomPhotoCount(loaded.length);
          showToast(`Loaded ${loaded.length} client photos into all scenes`);
        }
      };
      img.onerror = () => {
        completed++;
        if (completed === fileArr.length && loaded.length > 0) {
          setCustomPhotos(loaded);
          setCustomPhotoCount(loaded.length);
        }
      };
      img.src = url;
    });
  };

  const handleAudioUpload = (file: File) => {
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    setCustomAudioName(file.name);
    setAudioMuted(false);
    showToast(`Attached soundtrack: ${file.name}`);
  };

  // JSON Recipe Export & Import (ideal for Cursor workflow)
  const handleExportRecipeJson = () => {
    const payload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      title: `${kit.brandName} · ${kit.productOrService}`,
      directorSummary,
      brandKit: kit,
      scenes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (kit.brandName || 'client').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${slug}-mix-recipe.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded Recipe JSON');
  };

  const handleImportRecipeJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.brandKit && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
          setKit(parsed.brandKit);
          setScenes(parsed.scenes);
          setDirectorSummary(
            parsed.directorSummary || `Loaded custom recipe (${parsed.scenes.length} scenes).`
          );
          setSelectedSceneId(parsed.scenes[0].instanceId);
          seekTo(0);
          showToast(`Imported recipe: ${file.name}`);
        } else {
          showToast('Invalid recipe JSON structure.');
        }
      } catch {
        showToast('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  // Wardrobe filtering
  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return WARDROBE_MODULES.filter((mod) => {
      if (roleFilter !== 'all' && mod.role !== roleFilter) return false;
      if (categoryFilter !== 'all' && mod.category !== categoryFilter) return false;
      if (!q) return true;
      const haystack = [
        mod.name,
        mod.shortName,
        mod.sourceLabel,
        mod.sourceProjectId,
        mod.renderTech,
        mod.category,
        mod.description,
        mod.howItWorks,
        mod.vibes.join(' '),
        mod.bestFor.join(' '),
        mod.customizableControls.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [roleFilter, categoryFilter, searchQuery]);

  // ExportModal synthetic project & callbacks
  const syntheticProject: ProjectMeta = useMemo(
    () => ({
      id: 'krugersdorp-painters',
      index: 'MIX',
      title: `${kit.brandName || 'Custom Client'} — Mix & Match`,
      tagline: `${scenes.length} modular scenes · ${totalDuration.toFixed(1)}s`,
      duration: totalDuration,
      totalFrames: Math.max(60, Math.round(totalDuration * TARGET_FPS)),
      defaultAspect: aspectMode,
      nativeResolution: aspectMode === '9:16' ? '1080×1920' : '1920×1080',
      referenceVideoUrl: '',
      acts: [],
      heroJumpTimes: {},
      description: directorSummary,
    }),
    [kit.brandName, scenes.length, totalDuration, aspectMode, directorSummary]
  );

  const renderExportFrame = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, timeSec: number) => {
      renderMixSequenceFrame(ctx, w, h, timeSec, scenes, kit, customPhotos);
    },
    [scenes, kit, customPhotos]
  );

  const renderExportAudio = useCallback(
    (loops: number, sampleRate: number) => {
      if (customAudioUrl) {
        return renderAudioTrackOfflineBuffer(customAudioUrl, totalDuration, loops, sampleRate).catch(
          () => renderMixOfflineAudioBuffer(scenes, kit.audioEnergy, loops, sampleRate)
        );
      }
      return renderMixOfflineAudioBuffer(scenes, kit.audioEnergy, loops, sampleRate);
    },
    [customAudioUrl, totalDuration, scenes, kit.audioEnergy]
  );

  const stageWidth = aspectMode === '9:16' ? 540 : 960;
  const stageHeight = aspectMode === '9:16' ? 960 : 540;

  return (
    <div className="flex flex-col gap-10">
      {/* Hidden custom audio element */}
      {customAudioUrl && (
        <audio ref={customAudioRef} src={customAudioUrl} preload="auto" playsInline className="hidden" />
      )}

      {/* Top Studio Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-zinc-900">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-zinc-500 mb-1.5">
            <span>Mix & Match Creative Director Brain</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400">
              {coveredTemplates}/{STUDIO_LIBRARY.length} Templates Modular
            </span>
            <span aria-hidden="true">·</span>
            <span>{WARDROBE_MODULES.length} Wardrobe Modules</span>
            <span aria-hidden="true">·</span>
            <span>{TRANSITION_LIBRARY.length} Transitions</span>
            <span aria-hidden="true">·</span>
            <span>{scenes.length} Active Scenes ({totalDuration.toFixed(1)}s)</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white [text-wrap:balance]">
            Client Outfit Stylist & Scene Assembler
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
            Describe the client, product, and goal. The Brain selects matching scenes from your
            reverse-engineered library, writes tailored copy, and stitches them into an exportable
            60 fps commercial you can mix, swap, or remix live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {statusNotice && (
            <span className="text-xs text-emerald-400 font-medium mr-1">{statusNotice}</span>
          )}
          <button
            type="button"
            onClick={handleExportRecipeJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-[#0B0B0F] hover:bg-zinc-900 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            Save Recipe JSON
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-[#0B0B0F] hover:bg-zinc-900 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Load JSON
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImportRecipeJson(file);
                e.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setExportOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export 60fps MP4
          </button>
        </div>
      </div>

      {/* Main 12-Column Workspace: Client Brain (Left 5) + Live Stage & Timeline (Right 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Client Brief & Creative Director Brain */}
        <section className="lg:col-span-5 bg-[#0B0B0F] border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-white">01. Client Brief & Brand Kit</h2>
            <span className="text-xs text-zinc-500">1-Click Presets</span>
          </div>

          {/* 4 Client Brief Presets */}
          <div className="grid grid-cols-2 gap-2">
            {CLIENT_BRIEF_PRESETS.map((preset) => {
              const isCurrent = kit.brandName === preset.kit.brandName && kit.goal === preset.kit.goal;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset.id)}
                  className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-zinc-900 border-blue-500/70 text-white'
                      : 'bg-black/40 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <div className="text-xs font-medium truncate">{preset.kit.brandName}</div>
                  <div className="text-[11px] text-zinc-500 truncate mt-0.5">{preset.category}</div>
                </button>
              );
            })}
          </div>

          {/* Client Name & Service */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-zinc-400">Client / Brand Name</span>
              <input
                type="text"
                value={kit.brandName}
                onChange={(e) => setKit((prev) => ({ ...prev, brandName: e.target.value }))}
                placeholder="e.g. Krugersdorp Painting"
                className="w-full px-3 py-2 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-zinc-400">Product or Service</span>
              <input
                type="text"
                value={kit.productOrService}
                onChange={(e) => setKit((prev) => ({ ...prev, productOrService: e.target.value }))}
                placeholder="e.g. Roof Painting"
                className="w-full px-3 py-2 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
          </div>

          {/* Goal & Vibe */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-zinc-400">Campaign Goal</span>
              <select
                value={kit.goal}
                onChange={(e) => setKit((prev) => ({ ...prev, goal: e.target.value }))}
                className="w-full px-3 py-2 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              >
                {GOAL_OPTIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-zinc-400">Visual Vibe</span>
              <select
                value={kit.vibe}
                onChange={(e) => setKit((prev) => ({ ...prev, vibe: e.target.value as VibeTag }))}
                className="w-full px-3 py-2 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              >
                {VIBE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Offer & CTA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-zinc-400">Offer / Key Hook</span>
              <input
                type="text"
                value={kit.offerText}
                onChange={(e) => setKit((prev) => ({ ...prev, offerText: e.target.value }))}
                placeholder="e.g. Free On-Site Quotes"
                className="w-full px-3 py-2 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-zinc-400">Outro Call to Action</span>
              <input
                type="text"
                value={kit.ctaText}
                onChange={(e) => setKit((prev) => ({ ...prev, ctaText: e.target.value }))}
                placeholder="e.g. Book Your Inspection"
                className="w-full px-3 py-2 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </label>
          </div>

          {/* Free-text Brief */}
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-zinc-400">
              Client Brief (keywords like before/after, price, 4x4, roof, launch guide scene picks)
            </span>
            <textarea
              rows={3}
              value={kit.briefText}
              onChange={(e) => setKit((prev) => ({ ...prev, briefText: e.target.value }))}
              placeholder="Describe the client, audience, and what makes this ad work..."
              className="w-full px-3 py-2 text-xs text-zinc-200 bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
            />
          </label>

          {/* Brand Colors & Audio Groove */}
          <div className="grid grid-cols-4 gap-2.5 pt-1 border-t border-zinc-800/70">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Canvas Bg</span>
              <div className="flex items-center gap-1.5 px-2 py-1.5 bg-black/60 border border-zinc-800 rounded-lg">
                <input
                  type="color"
                  value={kit.bgHex}
                  onChange={(e) => setKit((prev) => ({ ...prev, bgHex: e.target.value }))}
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 p-0"
                />
                <span className="text-[10px] font-mono text-zinc-400 uppercase truncate">
                  {kit.bgHex}
                </span>
              </div>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Dark Matte</span>
              <div className="flex items-center gap-1.5 px-2 py-1.5 bg-black/60 border border-zinc-800 rounded-lg">
                <input
                  type="color"
                  value={kit.darkHex}
                  onChange={(e) => setKit((prev) => ({ ...prev, darkHex: e.target.value }))}
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 p-0"
                />
                <span className="text-[10px] font-mono text-zinc-400 uppercase truncate">
                  {kit.darkHex}
                </span>
              </div>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Brand Accent</span>
              <div className="flex items-center gap-1.5 px-2 py-1.5 bg-black/60 border border-zinc-800 rounded-lg">
                <input
                  type="color"
                  value={kit.accentHex}
                  onChange={(e) => setKit((prev) => ({ ...prev, accentHex: e.target.value }))}
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 p-0"
                />
                <span className="text-[10px] font-mono text-zinc-400 uppercase truncate">
                  {kit.accentHex}
                </span>
              </div>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] text-zinc-500">Audio Vibe</span>
              <select
                value={kit.audioEnergy}
                onChange={(e) =>
                  setKit((prev) => ({
                    ...prev,
                    audioEnergy: e.target.value as MixAudioEnergy,
                  }))
                }
                className="w-full h-[34px] px-2 text-[11px] text-zinc-200 bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="architectural">Architectural</option>
                <option value="sub-bass">Sub-Bass</option>
                <option value="kinetic-shutter">Shutter</option>
                <option value="stomp-hype">Stomp Hype</option>
              </select>
            </label>
          </div>

          {/* Client Media Uploads (Logo, Photos, Soundtrack) */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {kit.logoUrl ? 'Swap Logo PNG' : 'Upload Logo PNG'}
              <input
                type="file"
                accept="image/png,image/svg+xml,image/webp,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleLogoUpload(file);
                  e.target.value = '';
                }}
              />
            </label>

            {kit.logoUrl && (
              <button
                type="button"
                onClick={() => setKit((prev) => ({ ...prev, logoUrl: null }))}
                className="inline-flex items-center gap-1 px-2 py-2 text-xs text-zinc-400 hover:text-white bg-black/40 border border-zinc-800 rounded-lg cursor-pointer"
                title="Clear Logo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5" />
              {customPhotoCount > 0 ? `${customPhotoCount} Client Photos` : 'Upload Client Photos'}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) handlePhotosUpload(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>

            {customPhotoCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCustomPhotos([]);
                  setCustomPhotoCount(0);
                  showToast('Reverted to built-in studio plates');
                }}
                className="inline-flex items-center gap-1 px-2 py-2 text-xs text-zinc-400 hover:text-white bg-black/40 border border-zinc-800 rounded-lg cursor-pointer"
                title="Clear uploaded photos"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer">
              <Music className="w-3.5 h-3.5" />
              {customAudioName ? 'Swap MP3/WAV' : 'Custom Music'}
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAudioUpload(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {/* Primary Brain CTA Row */}
          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => handleStyleBrief(false)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              Style Commercial
            </button>
            <button
              type="button"
              onClick={() => handleStyleBrief(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Remix Outfit
            </button>
          </div>

          {/* Director Reasoning Box */}
          <div className="pt-4 border-t border-zinc-800/80">
            <div className="text-xs font-medium text-zinc-300 mb-1.5">Creative Director Notes</div>
            <p className="text-xs text-zinc-400 leading-relaxed">{directorSummary}</p>
          </div>
        </section>

        {/* RIGHT COLUMN: Live 60fps Stage + Stitched Timeline + Selected Scene Editor */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          {/* Live Stage Container */}
          <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-zinc-500">
                  <span>
                    {activeRange
                      ? `Scene ${String(
                          scenes.findIndex((s) => s.instanceId === activeRange.scene.instanceId) + 1
                        ).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}`
                      : 'Scene 01'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-zinc-300 truncate">
                    {activeRange ? getWardrobeModuleById(activeRange.scene.moduleId).name : ''}
                  </span>
                </div>
              </div>

              {/* Aspect Toggle */}
              <div className="inline-flex items-center p-1 bg-black/60 border border-zinc-800 rounded-lg shrink-0">
                <button
                  type="button"
                  onClick={() => setAspectMode('9:16')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    aspectMode === '9:16' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  9:16 Reel
                </button>
                <button
                  type="button"
                  onClick={() => setAspectMode('16:9')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    aspectMode === '16:9' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  16:9 Cinema
                </button>
              </div>
            </div>

            {/* Canvas Viewport */}
            <div className="w-full flex items-center justify-center bg-[#040406] border border-zinc-900 rounded-lg py-4 px-3 overflow-hidden">
              <canvas
                ref={stageCanvasRef}
                width={stageWidth}
                height={stageHeight}
                className={
                  aspectMode === '9:16'
                    ? 'h-[470px] w-auto max-w-full rounded shadow-2xl block'
                    : 'w-full max-w-[680px] aspect-video rounded shadow-2xl block'
                }
              />
            </div>

            {/* Playback Transport Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white transition-colors shrink-0 cursor-pointer"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  seekTo(0);
                  setIsPlaying(true);
                }}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800 transition-colors shrink-0 cursor-pointer"
                aria-label="Restart"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <input
                type="range"
                min={0}
                max={totalDuration}
                step={0.02}
                value={Math.min(totalDuration, currentTime)}
                onChange={(e) => seekTo(parseFloat(e.target.value))}
                className="flex-1 min-w-[140px] accent-blue-500 cursor-pointer"
              />

              <span className="text-xs font-mono tabular-nums text-zinc-400 shrink-0">
                {currentTime.toFixed(2)}s / {totalDuration.toFixed(2)}s
              </span>

              <button
                type="button"
                onClick={() => setAudioMuted((m) => !m)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !audioMuted
                    ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {audioMuted ? 'Sound Off' : customAudioName ? 'Custom Track' : 'Dynamic Audio'}
              </button>
            </div>
          </div>

          {/* Interactive Stitched Sequence Strip */}
          <div className="bg-[#0B0B0F] border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-white">02. Stitched Timeline Sequence</h2>
              <span className="text-xs font-mono tabular-nums text-zinc-500">
                Click any scene to edit or swap from Wardrobe below
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {sceneRanges.map(({ scene, start }, idx) => {
                const mod = getWardrobeModuleById(scene.moduleId);
                const roleInfo = ROLE_META[mod.role];
                const isSelected = scene.instanceId === selectedScene?.instanceId;
                const isLive = activeRange?.scene.instanceId === scene.instanceId;

                return (
                  <div
                    key={scene.instanceId}
                    onClick={() => {
                      setSelectedSceneId(scene.instanceId);
                      seekTo(start + 0.04);
                    }}
                    className={`rounded-lg border p-3 transition-colors cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-zinc-900/90 border-blue-500/80'
                        : isLive
                        ? 'bg-zinc-900/50 border-zinc-700'
                        : 'bg-black/40 border-zinc-800/80 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-zinc-500">
                      <span className={roleInfo.color}>
                        {String(idx + 1).padStart(2, '0')} · {roleInfo.label.split(' ')[0]}
                      </span>
                      <span>{scene.duration.toFixed(1)}s</span>
                    </div>

                    <div className="text-xs font-semibold text-white truncate">{mod.shortName}</div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {scene.headline || mod.defaultHeadline}
                    </div>

                    <div className="flex items-center justify-between gap-1 pt-2 mt-auto border-t border-zinc-800/70">
                      <span className="text-[10px] font-mono text-zinc-500 truncate">
                        {idx === 0 ? 'Start' : `In: ${scene.transitionIn}`}
                      </span>
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveScene(scene.instanceId, -1)}
                          className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                          title="Move earlier"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === scenes.length - 1}
                          onClick={() => handleMoveScene(scene.instanceId, 1)}
                          className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                          title="Move later"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateScene(scene.instanceId)}
                          className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                          title="Duplicate scene"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={scenes.length <= 1}
                          onClick={() => handleRemoveScene(scene.instanceId)}
                          className="p-1 text-zinc-400 hover:text-rose-400 disabled:opacity-30 cursor-pointer"
                          title="Remove scene"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Scene Inline Editor */}
            {selectedScene && (() => {
              const selectedMod = getWardrobeModuleById(selectedScene.moduleId);
              return (
              <div className="pt-4 mt-1 border-t border-zinc-800/80 flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-xs font-semibold text-white">
                      Editing: {selectedMod.name}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-mono rounded border ${TECH_BADGE_STYLE[selectedMod.renderTech]}`}
                    >
                      {selectedMod.renderTech}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">
                    {selectedMod.sourceLabel}
                  </span>
                </div>

                {/* Component Architecture & Controls Explainer */}
                <div className="rounded-lg bg-black/50 border border-zinc-800/80 p-3 flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
                    <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="text-zinc-300 font-medium">How this module works:</span>
                    <span className="text-zinc-500">
                      {selectedMod.photoSlotsNeeded > 0
                        ? `Uses ${selectedMod.photoSlotsNeeded} photo slot${selectedMod.photoSlotsNeeded > 1 ? 's' : ''}`
                        : 'Procedural / typography driven'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{selectedMod.howItWorks}</p>
                  <div className="text-[11px] font-mono text-zinc-500">
                    <span className="text-zinc-400">Controls:</span>{' '}
                    {selectedMod.customizableControls.join(' · ')}
                  </div>
                </div>

                {selectedScene.rationale && (
                  <p className="text-xs text-zinc-400">{selectedScene.rationale}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Headline / Primary Copy</span>
                    <input
                      type="text"
                      value={selectedScene.headline}
                      onChange={(e) => handleUpdateSelectedScene({ headline: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Subline / Secondary Copy</span>
                    <input
                      type="text"
                      value={selectedScene.subline}
                      onChange={(e) => handleUpdateSelectedScene({ subline: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Kicker / CTA Tag</span>
                    <input
                      type="text"
                      value={selectedScene.tag}
                      onChange={(e) => handleUpdateSelectedScene({ tag: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500 font-mono tabular-nums">
                      Duration: {selectedScene.duration.toFixed(1)}s
                    </span>
                    <input
                      type="range"
                      min={getWardrobeModuleById(selectedScene.moduleId).minDuration}
                      max={getWardrobeModuleById(selectedScene.moduleId).maxDuration}
                      step={0.1}
                      value={selectedScene.duration}
                      onChange={(e) =>
                        handleUpdateSelectedScene({ duration: parseFloat(e.target.value) })
                      }
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500">Transition In</span>
                    <select
                      value={selectedScene.transitionIn}
                      disabled={scenes[0]?.instanceId === selectedScene.instanceId}
                      onChange={(e) =>
                        handleUpdateSelectedScene({
                          transitionIn: e.target.value as TransitionId,
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs text-white bg-black/60 border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500 disabled:opacity-40"
                    >
                      {TRANSITION_LIBRARY.map((tr) => (
                        <option key={tr.id} value={tr.id}>
                          {tr.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] text-zinc-500 font-mono tabular-nums">
                      Photo Slot Offset (#{selectedScene.photoOffset})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateSelectedScene({
                            photoOffset: Math.max(0, selectedScene.photoOffset - 1),
                          })
                        }
                        className="px-2.5 py-1.5 text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:text-white cursor-pointer"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateSelectedScene({
                            photoOffset: selectedScene.photoOffset + 1,
                          })
                        }
                        className="px-2.5 py-1.5 text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:text-white cursor-pointer"
                      >
                        +
                      </button>
                      <span className="text-[11px] text-zinc-500 ml-1 truncate">
                        Cycles client shots
                      </span>
                    </div>
                  </label>
                </div>
              </div>
              );
            })()}
          </div>
        </section>
      </div>

      {/* FULL MOTION WARDROBE BROWSER (All 49/49 Templates · 61 Modules · 10 Transitions) */}
      <section className="pt-8 border-t border-zinc-900 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono tabular-nums text-zinc-500 mb-1">
              03. Full Motion Wardrobe · {coveredTemplates}/{STUDIO_LIBRARY.length} Templates Covered · {filteredModules.length} of{' '}
              {WARDROBE_MODULES.length} Modules Shown · Styled in {kit.brandName || 'Active Brand'}
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Browse, Inspect & Mix Every Template Component
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by template, 3D WebGL, tyre, stickman..."
              className="w-full pl-9 pr-3 py-2 text-xs text-white bg-[#0B0B0F] border border-zinc-800 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Engine / Discipline Filter Row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-zinc-500 mr-1">Engine / Discipline:</span>
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-[#0B0B0F] text-zinc-400 border border-zinc-800/80 hover:text-white'
            }`}
          >
            All Disciplines ({WARDROBE_MODULES.length})
          </button>
          {(Object.keys(CATEGORY_META) as ModuleCategory[]).map((cat) => {
            const count = WARDROBE_MODULES.filter((m) => m.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#0B0B0F] text-zinc-400 border border-zinc-800/80 hover:text-white'
                }`}
              >
                {CATEGORY_META[cat].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Role Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-mono text-zinc-500 mr-1">Timeline Role:</span>
          <button
            type="button"
            onClick={() => setRoleFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              roleFilter === 'all'
                ? 'bg-zinc-100 text-zinc-950'
                : 'bg-[#0B0B0F] text-zinc-400 border border-zinc-800/80 hover:text-white'
            }`}
          >
            All Roles ({WARDROBE_MODULES.length})
          </button>
          {(Object.keys(ROLE_META) as SceneRole[]).map((role) => {
            const count = WARDROBE_MODULES.filter((m) => m.role === role).length;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  roleFilter === role
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'bg-[#0B0B0F] text-zinc-400 border border-zinc-800/80 hover:text-white'
                }`}
              >
                {ROLE_META[role].label} ({count})
              </button>
            );
          })}
        </div>

        {/* Full 61-Module Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModules.map((mod) => {
            const roleInfo = ROLE_META[mod.role];
            const catInfo = CATEGORY_META[mod.category];
            const isInTimeline = scenes.some((s) => s.moduleId === mod.id);
            const isExpanded = expandedDocsId === mod.id;

            return (
              <article
                key={mod.id}
                className={`bg-[#0B0B0F] border rounded-xl p-4 flex flex-col gap-3 transition-colors ${
                  isInTimeline ? 'border-blue-500/50' : 'border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                <ModulePreviewThumb mod={mod} kit={kit} customPhotos={customPhotos} />

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-zinc-500">
                    <span className={roleInfo.color}>{roleInfo.label}</span>
                    <span>
                      {mod.defaultDuration.toFixed(1)}s · {mod.sourceLabel.split('·')[0].trim()}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">{mod.name}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                    {mod.description}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className={`text-[11px] font-mono ${catInfo.color}`}>
                      {catInfo.shortLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedDocsId(isExpanded ? null : mod.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <Info className="w-3 h-3" />
                      How it works
                      {isExpanded ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-2 p-2.5 rounded-lg bg-black/60 border border-zinc-800/80 flex flex-col gap-1.5 text-[11px]">
                      <div className="text-zinc-300 leading-relaxed">{mod.howItWorks}</div>
                      <div className="font-mono text-zinc-500">
                        <span className="text-zinc-400">Source:</span> {mod.sourceLabel} (
                        {mod.sourceProjectId})
                      </div>
                      <div className="font-mono text-zinc-500">
                        <span className="text-zinc-400">Controls:</span>{' '}
                        {mod.customizableControls.join(' · ')}
                      </div>
                      <div className="font-mono text-zinc-500">
                        <span className="text-zinc-400">Vibes:</span> {mod.vibes.join(' · ')} ·{' '}
                        {mod.photoSlotsNeeded > 0
                          ? `${mod.photoSlotsNeeded} photo slots`
                          : '0 photo slots needed'}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 mt-auto border-t border-zinc-800/70">
                  <button
                    type="button"
                    onClick={() => handleAddModule(mod)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Scene
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwapSelected(mod)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-black/50 hover:bg-zinc-900 border border-zinc-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Swap Active
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Transition Rack */}
        <div className="pt-6 border-t border-zinc-900">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="text-sm font-semibold text-white">
              04. Reusable Transition Library ({TRANSITION_LIBRARY.length} Transitions)
            </h3>
            <span className="text-xs text-zinc-500">
              Click any transition to apply it to your selected scene
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TRANSITION_LIBRARY.map((tr) => {
              const activeOnSelected = selectedScene?.transitionIn === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    if (selectedScene && scenes[0]?.instanceId !== selectedScene.instanceId) {
                      handleUpdateSelectedScene({ transitionIn: tr.id });
                      showToast(`Applied "${tr.name}" transition`);
                    } else {
                      showToast('Select Scene 02 or later to apply an incoming transition.');
                    }
                  }}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    activeOnSelected
                      ? 'bg-zinc-900 border-blue-500/70'
                      : 'bg-[#0B0B0F] border-zinc-800/80 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-zinc-500">
                    <span>{tr.sourceProject}</span>
                    <span>{tr.duration > 0 ? `${Math.round(tr.duration * 1000)}ms` : '0ms'}</span>
                  </div>
                  <div className="text-xs font-semibold text-white mt-1">{tr.name}</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                    {tr.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Export 60fps MP4 Modal */}
      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        project={syntheticProject}
        defaultAspect={aspectMode}
        renderFrameFn={renderExportFrame}
        renderAudioFn={renderExportAudio}
      />
    </div>
  );
};
