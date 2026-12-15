import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ProjectId } from '../engine/projects';
import {
  DEFAULT_KDP_SPLIT_LAYERS,
  DEFAULT_KDP_SPLIT_PART1_COPY,
  DEFAULT_KDP_SPLIT_PART2_COPY,
} from '../engine/kdpSplitTimeline';
import {
  renderKdpSplit4x5Part1Frame,
  renderKdpSplit4x5Part2Frame,
} from '../engine/kdpSplitRenderer';
import {
  DEFAULT_KDP_TRENDY_LAYERS,
  DEFAULT_KDP_TRENDY_PART1_COPY,
  DEFAULT_KDP_TRENDY_PART2_COPY,
} from '../engine/kdpTrendyTimeline';
import {
  renderKdpTrendy4x5Part1Frame,
  renderKdpTrendy4x5Part2Frame,
} from '../engine/kdpTrendyRenderer';
import {
  DEFAULT_KDP_MMG_CIRCLES_COPY,
  DEFAULT_KDP_MMG_DARK_COPY,
  DEFAULT_KDP_MMG_LAYERS,
  DEFAULT_KDP_MMG_LIGHT_COPY,
} from '../engine/kdpMmgTimeline';
import {
  renderKdpMmgCircles4x5Frame,
  renderKdpMmgDark4x5Frame,
  renderKdpMmgLight4x5Frame,
} from '../engine/kdpMmgRenderer';
import {
  DEFAULT_KDP_TNF_LAYERS,
  DEFAULT_KDP_TNF_NUPTSE_COPY,
  DEFAULT_KDP_TNF_THERMO_COPY,
} from '../engine/kdpTnfTimeline';
import {
  renderKdpTnfNuptse4x5Frame,
  renderKdpTnfThermo4x5Frame,
} from '../engine/kdpTnfRenderer';
import {
  DEFAULT_KDP_CARDFLIP_COPY,
  DEFAULT_KDP_CARDFLIP_LAYERS,
} from '../engine/kdpCardFlipTimeline';
import { renderKdpCardFlip4x5Frame } from '../engine/kdpCardFlipRenderer';
import {
  DEFAULT_KDP_STACK_COPY,
  DEFAULT_KDP_STACK_LAYERS,
} from '../engine/kdpStackTimeline';
import { renderKdpStack4x5Frame } from '../engine/kdpStackRenderer';
import {
  DEFAULT_KDP_DYNAMIC_COPY,
  DEFAULT_KDP_DYNAMIC_LAYERS,
} from '../engine/kdpDynamicTimeline';
import { renderKdpDynamic4x5Frame } from '../engine/kdpDynamicRenderer';
import {
  DEFAULT_KDP_LOGO_SABLE_COPY,
  DEFAULT_KDP_LOGO_SABLE_LAYERS,
  KdpLogoSableCustomCopy,
  KdpLogoSableLayerFlags,
} from '../engine/kdpLogoSableTimeline';
import {
  getKdp4x5OutroHandoff,
  getKdp4x5OutroStart,
  getKdp4x5TotalDuration,
  KDP_CIRCLE_IRIS_DUR,
  KDP_INTRO_DURATION,
  KDP_LOGO_OUTRO_START_OFFSET,
  renderWithKdpCircleOutro,
} from '../engine/kdpOutroCompositor';
import {
  downloadKdp4x5CoverPng,
  renderKdp4x5CoverImage,
} from '../engine/kdpIntroAndCover';
import { KdpLogoSableSoundEngine } from '../audio/kdpLogoSableSoundEngine';
import { getKdpWeeklyMusicTrack, KdpWeeklyMusicPlayer } from '../audio/kdpWeeklyMusic';

export type Kdp4x5ProjectId =
  | 'kdp-stack-4x5'
  | 'kdp-dynamic-4x5'
  | 'kdp-split-roof-exterior-4x5'
  | 'kdp-split-estates-vacant-4x5'
  | 'kdp-cardflip-4x5'
  | 'kdp-tnf-thermo-4x5'
  | 'kdp-tnf-nuptse-4x5'
  | 'kdp-mmg-dark-4x5'
  | 'kdp-mmg-circles-4x5'
  | 'kdp-mmg-light-4x5'
  | 'kdp-trendy-roof-exterior-4x5'
  | 'kdp-trendy-estates-vacant-4x5';

interface Kdp4x5TemplateMeta {
  id: Kdp4x5ProjectId;
  index: string;
  shortTitle: string;
  styleTag: string;
  focus: string;
  duration: number;
  photoGroup: 'unique-stack' | 'unique-dynamic' | 'tnf-set' | 'shared-early';
  photoStatusLabel: string;
  photoReady: boolean;
}

export const KDP_4X5_TEMPLATES: Kdp4x5TemplateMeta[] = [
  {
    id: 'kdp-stack-4x5',
    index: '#83',
    shortTitle: '3D Vertical Card Stack',
    styleTag: 'Dark 3D Rolodex',
    focus: 'Craftsmanship & Trade Detail',
    duration: getKdp4x5TotalDuration('kdp-stack-4x5'),
    photoGroup: 'unique-stack',
    photoStatusLabel: '6 exclusive logic-checked photos',
    photoReady: true,
  },
  {
    id: 'kdp-dynamic-4x5',
    index: '#85',
    shortTitle: 'Dynamic Kinetic Opener',
    styleTag: 'Midnight Indigo Fast-Cut',
    focus: 'Full-Services High-Energy Reel',
    duration: getKdp4x5TotalDuration('kdp-dynamic-4x5'),
    photoGroup: 'unique-dynamic',
    photoStatusLabel: '6 exclusive logic-checked photos',
    photoReady: true,
  },
  {
    id: 'kdp-split-roof-exterior-4x5',
    index: '#64',
    shortTitle: 'Split-Screen Bento · Roof & Exterior',
    styleTag: 'Clean Modern Bento',
    focus: 'Exterior Painting, Roofs & Free Quotes',
    duration: getKdp4x5TotalDuration('kdp-split-roof-exterior-4x5'),
    photoGroup: 'shared-early',
    photoStatusLabel: 'Needs fresh unique photo set',
    photoReady: false,
  },
  {
    id: 'kdp-split-estates-vacant-4x5',
    index: '#65',
    shortTitle: 'Split-Screen Bento · Estates & New Builds',
    styleTag: 'Clean Modern Bento',
    focus: 'Complexes, Body Corporates & Vacant Units',
    duration: getKdp4x5TotalDuration('kdp-split-estates-vacant-4x5'),
    photoGroup: 'shared-early',
    photoStatusLabel: 'Needs fresh unique photo set',
    photoReady: false,
  },
  {
    id: 'kdp-cardflip-4x5',
    index: '#81',
    shortTitle: '3D Postcard Flip',
    styleTag: 'Warm Cream 3D Card',
    focus: 'Exterior · Roof · Estates · Vacant',
    duration: getKdp4x5TotalDuration('kdp-cardflip-4x5'),
    photoGroup: 'shared-early',
    photoStatusLabel: 'Needs fresh unique photo set',
    photoReady: false,
  },
  {
    id: 'kdp-tnf-thermo-4x5',
    index: '#78',
    shortTitle: 'Split-Pulse 01 · Exterior & Waterproof',
    styleTag: 'Bold Swiss Split-Pulse',
    focus: 'Exterior · Waterproof · Flawless',
    duration: getKdp4x5TotalDuration('kdp-tnf-thermo-4x5'),
    photoGroup: 'tnf-set',
    photoStatusLabel: 'Own TNF photo set (pre-logic pass)',
    photoReady: false,
  },
  {
    id: 'kdp-tnf-nuptse-4x5',
    index: '#79',
    shortTitle: 'Cobalt Pillar 02 · Roofing & Estates',
    styleTag: 'Swiss Cobalt Blocks',
    focus: 'Roofing · Estates · Forever',
    duration: getKdp4x5TotalDuration('kdp-tnf-nuptse-4x5'),
    photoGroup: 'tnf-set',
    photoStatusLabel: 'Own TNF photo set (pre-logic pass)',
    photoReady: false,
  },
  {
    id: 'kdp-mmg-dark-4x5',
    index: '#73',
    shortTitle: 'Clip 1 · Dark Acid-Lime Bento',
    styleTag: 'Dark Bento + Lime',
    focus: 'Exterior, Roofs & Waterproofing',
    duration: getKdp4x5TotalDuration('kdp-mmg-dark-4x5'),
    photoGroup: 'shared-early',
    photoStatusLabel: 'Needs fresh unique photo set',
    photoReady: false,
  },
  {
    id: 'kdp-mmg-circles-4x5',
    index: '#74',
    shortTitle: 'Clip 2 · Circle Orbitals',
    styleTag: 'Black Void Orbitals',
    focus: 'Estates, Complexes & Owner-Managed',
    duration: getKdp4x5TotalDuration('kdp-mmg-circles-4x5'),
    photoGroup: 'shared-early',
    photoStatusLabel: 'Needs fresh unique photo set',
    photoReady: false,
  },
  {
    id: 'kdp-mmg-light-4x5',
    index: '#75',
    shortTitle: 'Clip 3 · Gallery-White Light Bento',
    styleTag: 'Crisp White Light-Mode',
    focus: 'Vacant Units & New Builds Only',
    duration: getKdp4x5TotalDuration('kdp-mmg-light-4x5'),
    photoGroup: 'shared-early',
    photoStatusLabel: 'Needs fresh unique photo set',
    photoReady: false,
  },
  {
    id: 'kdp-trendy-roof-exterior-4x5',
    index: '#68',
    shortTitle: 'Trendy Mosaic · Roofs & Exterior',
    styleTag: 'Plum Indigo Mosaic',
    focus: 'Roof Coating & Exterior Painting',
    duration: getKdp4x5TotalDuration('kdp-trendy-roof-exterior-4x5'),
    photoGroup: 'shared-early',
    photoStatusLabel: 'Needs fresh unique photo set',
    photoReady: false,
  },
  {
    id: 'kdp-trendy-estates-vacant-4x5',
    index: '#69',
    shortTitle: 'Trendy Mosaic · Estates & Vacant',
    styleTag: 'Plum Indigo Mosaic',
    focus: 'Estates, Complexes & Vacant Units',
    duration: getKdp4x5TotalDuration('kdp-trendy-estates-vacant-4x5'),
    photoGroup: 'shared-early',
    photoStatusLabel: 'Needs fresh unique photo set',
    photoReady: false,
  },
];

const TEMPLATE_BY_ID: Record<Kdp4x5ProjectId, Kdp4x5TemplateMeta> = KDP_4X5_TEMPLATES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<Kdp4x5ProjectId, Kdp4x5TemplateMeta>
);

function renderKdp4x5BodyById(
  id: Kdp4x5ProjectId,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number
): void {
  switch (id) {
    case 'kdp-stack-4x5':
      renderKdpStack4x5Frame(ctx, width, height, timeSec, DEFAULT_KDP_STACK_LAYERS, DEFAULT_KDP_STACK_COPY);
      break;
    case 'kdp-dynamic-4x5':
      renderKdpDynamic4x5Frame(ctx, width, height, timeSec, DEFAULT_KDP_DYNAMIC_LAYERS, DEFAULT_KDP_DYNAMIC_COPY);
      break;
    case 'kdp-split-roof-exterior-4x5':
      renderKdpSplit4x5Part1Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_SPLIT_LAYERS,
        DEFAULT_KDP_SPLIT_PART1_COPY
      );
      break;
    case 'kdp-split-estates-vacant-4x5':
      renderKdpSplit4x5Part2Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_SPLIT_LAYERS,
        DEFAULT_KDP_SPLIT_PART2_COPY
      );
      break;
    case 'kdp-cardflip-4x5':
      renderKdpCardFlip4x5Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_CARDFLIP_LAYERS,
        DEFAULT_KDP_CARDFLIP_COPY
      );
      break;
    case 'kdp-tnf-thermo-4x5':
      renderKdpTnfThermo4x5Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_TNF_LAYERS,
        DEFAULT_KDP_TNF_THERMO_COPY
      );
      break;
    case 'kdp-tnf-nuptse-4x5':
      renderKdpTnfNuptse4x5Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_TNF_LAYERS,
        DEFAULT_KDP_TNF_NUPTSE_COPY
      );
      break;
    case 'kdp-mmg-dark-4x5':
      renderKdpMmgDark4x5Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_MMG_LAYERS,
        DEFAULT_KDP_MMG_DARK_COPY
      );
      break;
    case 'kdp-mmg-circles-4x5':
      renderKdpMmgCircles4x5Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_MMG_LAYERS,
        DEFAULT_KDP_MMG_CIRCLES_COPY
      );
      break;
    case 'kdp-mmg-light-4x5':
      renderKdpMmgLight4x5Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_MMG_LAYERS,
        DEFAULT_KDP_MMG_LIGHT_COPY
      );
      break;
    case 'kdp-trendy-roof-exterior-4x5':
      renderKdpTrendy4x5Part1Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_TRENDY_LAYERS,
        DEFAULT_KDP_TRENDY_PART1_COPY
      );
      break;
    case 'kdp-trendy-estates-vacant-4x5':
      renderKdpTrendy4x5Part2Frame(
        ctx,
        width,
        height,
        timeSec,
        DEFAULT_KDP_TRENDY_LAYERS,
        DEFAULT_KDP_TRENDY_PART2_COPY
      );
      break;
  }
}

function renderKdp4x5ById(
  id: Kdp4x5ProjectId,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  outroLayers: KdpLogoSableLayerFlags,
  outroCopy: KdpLogoSableCustomCopy
): void {
  renderWithKdpCircleOutro(
    ctx,
    width,
    height,
    timeSec,
    getKdp4x5OutroHandoff(id),
    (c, w, h, bodyT) => renderKdp4x5BodyById(id, c, w, h, bodyT),
    outroLayers,
    outroCopy,
    id
  );
}

interface WeeklySlotState {
  slotLabel: string;
  dayLabel: string;
  projectId: Kdp4x5ProjectId;
  approved: boolean;
}

const DEFAULT_WEEKLY_SLOTS: WeeklySlotState[] = [
  {
    slotLabel: 'Post 01',
    dayLabel: 'Monday · Craft & Detail',
    projectId: 'kdp-stack-4x5',
    approved: false,
  },
  {
    slotLabel: 'Post 02',
    dayLabel: 'Wednesday · High-Energy Reel',
    projectId: 'kdp-dynamic-4x5',
    approved: false,
  },
  {
    slotLabel: 'Post 03',
    dayLabel: 'Friday · Services & Quote CTA',
    projectId: 'kdp-split-roof-exterior-4x5',
    approved: false,
  },
];

const STORAGE_KEY = 'kdp_weekly_queue_v1';

function loadSavedSlots(): WeeklySlotState[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WEEKLY_SLOTS;
    const parsed = JSON.parse(raw) as WeeklySlotState[];
    if (!Array.isArray(parsed) || parsed.length !== 3) return DEFAULT_WEEKLY_SLOTS;
    return parsed.map((slot, idx) => ({
      slotLabel: DEFAULT_WEEKLY_SLOTS[idx].slotLabel,
      dayLabel: DEFAULT_WEEKLY_SLOTS[idx].dayLabel,
      projectId: TEMPLATE_BY_ID[slot.projectId]
        ? slot.projectId
        : DEFAULT_WEEKLY_SLOTS[idx].projectId,
      approved: Boolean(slot.approved),
    }));
  } catch {
    return DEFAULT_WEEKLY_SLOTS;
  }
}

interface KdpSlotPlayerProps {
  slot: WeeklySlotState;
  slotIndex: number;
  globalPlayToken: number;
  globalPlaying: boolean;
  globalRestartToken: number;
  globalOutroJumpToken: number;
  globalViewModeToken: number;
  globalViewMode: 'video' | 'cover';
  outroLayers: KdpLogoSableLayerFlags;
  outroCopy: KdpLogoSableCustomCopy;
  hasDuplicatePhotoWarning: boolean;
  isAudioActive: boolean;
  onToggleAudio: () => void;
  onChangeTemplate: (nextId: Kdp4x5ProjectId) => void;
  onToggleApprove: () => void;
  onOpenInStudio: (id: ProjectId) => void;
  onExportProject: (id: ProjectId) => void;
}

const KdpSlotPlayer: React.FC<KdpSlotPlayerProps> = ({
  slot,
  slotIndex,
  globalPlayToken,
  globalPlaying,
  globalRestartToken,
  globalOutroJumpToken,
  globalViewModeToken,
  globalViewMode,
  outroLayers,
  outroCopy,
  hasDuplicatePhotoWarning,
  isAudioActive,
  onToggleAudio,
  onChangeTemplate,
  onToggleApprove,
  onOpenInStudio,
  onExportProject,
}) => {
  const meta = TEMPLATE_BY_ID[slot.projectId];
  const outroStartSec = getKdp4x5OutroStart(slot.projectId);
  const weeklyTrack = getKdpWeeklyMusicTrack(slot.projectId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewMode, setViewMode] = useState<'video' | 'cover'>('video');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timeSec, setTimeSec] = useState<number>(0);
  const [isExportingCover, setIsExportingCover] = useState<boolean>(false);
  const timeRef = useRef<number>(0);
  const musicPlayerRef = useRef<KdpWeeklyMusicPlayer | null>(null);
  const outroSfxRef = useRef<KdpLogoSableSoundEngine | null>(null);
  const isAudioActiveRef = useRef<boolean>(isAudioActive);
  isAudioActiveRef.current = isAudioActive;

  if (!musicPlayerRef.current) {
    musicPlayerRef.current = new KdpWeeklyMusicPlayer();
  }
  if (!outroSfxRef.current) {
    outroSfxRef.current = new KdpLogoSableSoundEngine();
  }

  // Preload this slot's music track and cleanly stop/dispose audio on unmount or mute
  useEffect(() => {
    musicPlayerRef.current?.preload(slot.projectId);
  }, [slot.projectId]);

  useEffect(() => {
    const canSound = isAudioActive && isPlaying && viewMode === 'video';
    outroSfxRef.current?.setMuted(!canSound);
    if (!canSound) {
      musicPlayerRef.current?.stop();
    }
  }, [isAudioActive, isPlaying, viewMode]);

  useEffect(() => {
    return () => {
      musicPlayerRef.current?.dispose();
      outroSfxRef.current?.dispose();
    };
  }, []);

  // Sync with global Video/Cover grid toggle
  useEffect(() => {
    if (globalViewModeToken > 0) {
      setViewMode(globalViewMode);
    }
  }, [globalViewModeToken, globalViewMode]);

  // Sync with global Play/Pause button
  useEffect(() => {
    if (globalPlayToken > 0) {
      setIsPlaying(globalPlaying);
      if (globalPlaying) setViewMode('video');
    }
  }, [globalPlayToken, globalPlaying]);

  // Sync with global Restart button
  useEffect(() => {
    if (globalRestartToken > 0) {
      timeRef.current = 0;
      setTimeSec(0);
      setViewMode('video');
      setIsPlaying(true);
    }
  }, [globalRestartToken]);

  // Sync with global Jump-to-Outro button
  useEffect(() => {
    if (globalOutroJumpToken > 0) {
      const target = Math.max(0, outroStartSec - 1.1);
      timeRef.current = target;
      setTimeSec(target);
      setViewMode('video');
      setIsPlaying(true);
    }
  }, [globalOutroJumpToken, outroStartSec]);

  // Reset playhead when swapping template
  useEffect(() => {
    timeRef.current = 0;
    setTimeSec(0);
  }, [slot.projectId]);

  // Dedicated 60fps canvas animation loop (renders either looping Video or crisp 4:5 Cover)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let uiSyncAccum = 0;

    const LOGICAL_W = 540;
    const LOGICAL_H = 675; // exact 4:5 aspect ratio

    const drawFrame = (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(LOGICAL_W * dpr);
      const targetH = Math.round(LOGICAL_H * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (viewMode === 'cover') {
        renderKdp4x5CoverImage(ctx, LOGICAL_W, LOGICAL_H, slot.projectId, outroCopy);
      } else {
        renderKdp4x5ById(slot.projectId, ctx, LOGICAL_W, LOGICAL_H, t, outroLayers, outroCopy);
      }
      ctx.restore();
    };

    // Draw initial frame immediately
    drawFrame(timeRef.current);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (viewMode === 'cover') {
        uiSyncAccum += dt;
        if (uiSyncAccum >= 0.2) {
          uiSyncAccum = 0;
          drawFrame(timeRef.current);
        }
      } else if (isPlaying) {
        let next = timeRef.current + dt;
        if (next >= meta.duration) {
          next = next % meta.duration;
          outroSfxRef.current?.resetEvents();
        }
        timeRef.current = next;
        drawFrame(next);

        // Drive live music + KDP Logo Reveal Outro SFX when this card is unmuted
        const soundOn = isAudioActiveRef.current;
        if (soundOn) {
          musicPlayerRef.current?.sync(slot.projectId, next, true, false, outroStartSec, 1);
          if (next >= outroStartSec) {
            const outroElapsed = next - outroStartSec;
            const mappedLogoT =
              outroElapsed < KDP_CIRCLE_IRIS_DUR
                ? 0.35 + (outroElapsed / KDP_CIRCLE_IRIS_DUR) * 0.45
                : KDP_LOGO_OUTRO_START_OFFSET + (outroElapsed - KDP_CIRCLE_IRIS_DUR);
            outroSfxRef.current?.update(mappedLogoT, true);
          } else if (!weeklyTrack && next < KDP_INTRO_DURATION) {
            outroSfxRef.current?.updateIntro(next, true);
          }
        }

        uiSyncAccum += dt;
        if (uiSyncAccum >= 0.06) {
          uiSyncAccum = 0;
          setTimeSec(next);
        }
      } else {
        uiSyncAccum += dt;
        if (uiSyncAccum >= 0.25) {
          uiSyncAccum = 0;
          drawFrame(timeRef.current);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, viewMode, meta.duration, slot.projectId, outroLayers, outroCopy, outroStartSec, weeklyTrack]);

  const handleSoundButtonClick = () => {
    musicPlayerRef.current?.unlock();
    if (!isAudioActive) {
      outroSfxRef.current?.setMuted(false);
      outroSfxRef.current?.resetEvents();
      if (viewMode === 'cover') setViewMode('video');
      if (!isPlaying) setIsPlaying(true);
    } else {
      musicPlayerRef.current?.stop();
      outroSfxRef.current?.setMuted(true);
    }
    onToggleAudio();
  };

  const handleScrub = (val: number) => {
    setViewMode('video');
    timeRef.current = val;
    setTimeSec(val);
    outroSfxRef.current?.resetEvents();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderKdp4x5ById(slot.projectId, ctx, 540, 675, val, outroLayers, outroCopy);
    ctx.restore();
  };

  const handleDownloadCover = async () => {
    setIsExportingCover(true);
    try {
      await downloadKdp4x5CoverPng(
        slot.projectId,
        outroCopy,
        `kdp-post-0${slotIndex + 1}-cover-4x5`
      );
    } finally {
      setIsExportingCover(false);
    }
  };

  return (
    <div
      className={`flex flex-col rounded-2xl border transition-colors bg-[#0B0B10] overflow-hidden ${
        slot.approved
          ? 'border-emerald-500/60 shadow-[0_0_24px_rgba(16,185,129,0.12)]'
          : 'border-zinc-800/90'
      }`}
    >
      {/* Top Slot Bar */}
      <div className="px-4 py-3 border-b border-zinc-800/80 flex items-center justify-between gap-2 bg-[#0E0E15]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400 font-semibold">
              {slot.slotLabel}
            </span>
            <span className="text-[11px] text-zinc-500 truncate">{slot.dayLabel}</span>
          </div>
          <h3 className="text-sm font-semibold text-white truncate mt-0.5">
            {meta.index} · {meta.shortTitle}
          </h3>
        </div>

        <button
          type="button"
          onClick={onToggleApprove}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors shrink-0 cursor-pointer border ${
            slot.approved
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/30'
              : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-zinc-500 hover:text-white'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          {slot.approved ? 'Approved' : 'Approve'}
        </button>
      </div>

      {/* Live 4:5 Canvas Preview (Video or Cover Thumbnail) */}
      <div className="relative bg-black flex flex-col items-center justify-center p-3 gap-2">
        {/* Video / Cover Switcher */}
        <div className="w-full max-w-[360px] flex items-center justify-between gap-2">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-zinc-950 border border-zinc-800">
            <button
              type="button"
              onClick={() => setViewMode('video')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                viewMode === 'video'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Film className="w-3 h-3" />
              Video
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cover')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                viewMode === 'cover'
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              Cover
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleDownloadCover()}
            disabled={isExportingCover}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3 h-3" />
            {isExportingCover ? 'Saving…' : 'Cover PNG'}
          </button>
        </div>

        <div className="relative w-full max-w-[360px] aspect-[4/5] rounded-xl overflow-hidden border border-zinc-800 bg-black shadow-2xl">
          <canvas
            ref={canvasRef}
            onClick={() => {
              if (viewMode === 'cover') {
                setViewMode('video');
                setIsPlaying(true);
              } else {
                setIsPlaying((p) => !p);
              }
            }}
            className="w-full h-full block cursor-pointer"
          />

          {/* Subtle aspect & time overlay */}
          <div className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-mono text-zinc-200 border border-white/10">
              {viewMode === 'cover' ? 'COVER · 1080×1350' : '4:5 · 1080×1350'}
            </span>
          </div>
          {viewMode === 'video' && (
            <div className="pointer-events-none absolute top-2.5 right-2.5">
              <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-mono tabular-nums text-zinc-200 border border-white/10">
                {timeSec.toFixed(1)}s / {meta.duration.toFixed(1)}s
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Scrub & Playback Controls */}
      <div className="px-4 py-2.5 border-t border-zinc-800/70 bg-[#0A0A0F] flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (viewMode === 'cover') {
              setViewMode('video');
              setIsPlaying(true);
            } else {
              setIsPlaying((p) => !p);
            }
          }}
          aria-label={isPlaying && viewMode === 'video' ? 'Pause preview' : 'Play preview'}
          className="w-7 h-7 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 flex items-center justify-center text-zinc-200 shrink-0 cursor-pointer"
        >
          {isPlaying && viewMode === 'video' ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={handleSoundButtonClick}
          aria-label={isAudioActive ? `Mute ${slot.slotLabel}` : `Play audio for ${slot.slotLabel}`}
          title={
            isAudioActive
              ? 'Mute audio'
              : weeklyTrack
              ? `Listen with ${weeklyTrack.shortName}`
              : 'Play intro & outro audio'
          }
          className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            isAudioActive
              ? 'bg-blue-600/25 border-blue-500/60 text-blue-300 hover:bg-blue-600/35'
              : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {isAudioActive ? (
            <Volume2 className="w-3.5 h-3.5" />
          ) : (
            <VolumeX className="w-3.5 h-3.5" />
          )}
        </button>

        <input
          type="range"
          min={0}
          max={meta.duration}
          step={0.05}
          value={Math.min(timeSec, meta.duration)}
          onChange={(e) => handleScrub(parseFloat(e.target.value))}
          aria-label={`Scrub timeline for ${slot.slotLabel}`}
          className="flex-1 accent-blue-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />

        <button
          type="button"
          onClick={() => {
            handleScrub(0);
            setIsPlaying(true);
          }}
          title="Play Kinetic Typography Intro"
          className="px-2 h-7 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-mono text-zinc-300 hover:text-white shrink-0 cursor-pointer"
        >
          Intro
        </button>

        <button
          type="button"
          onClick={() => {
            handleScrub(Math.max(0, outroStartSec - 1.1));
            setIsPlaying(true);
          }}
          title="Jump directly to Circle-Iris Logo Outro"
          className="px-2 h-7 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[10px] font-mono text-zinc-300 hover:text-white shrink-0 cursor-pointer"
        >
          Outro
        </button>

        <button
          type="button"
          onClick={() => handleScrub(0)}
          aria-label="Restart preview"
          className="w-7 h-7 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-200 shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Template Switcher & Photo Status */}
      <div className="px-4 py-3.5 space-y-3 border-t border-zinc-800/70 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          <div>
            <label
              htmlFor={`kdp-slot-select-${slotIndex}`}
              className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1"
            >
              Template for {slot.slotLabel} (All 12 KDP 4:5)
            </label>
            <select
              id={`kdp-slot-select-${slotIndex}`}
              value={slot.projectId}
              onChange={(e) => onChangeTemplate(e.target.value as Kdp4x5ProjectId)}
              className="w-full px-2.5 py-2 rounded-lg bg-[#111118] border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {KDP_4X5_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.index} · {tpl.shortTitle} ({tpl.duration}s)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
              {meta.styleTag}
            </span>
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
              {meta.focus}
            </span>
          </div>

          {weeklyTrack && (
            <button
              type="button"
              onClick={handleSoundButtonClick}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-left text-[11px] leading-snug transition-colors cursor-pointer ${
                isAudioActive
                  ? 'bg-blue-950/40 border-blue-500/50 text-blue-200'
                  : 'bg-zinc-900/80 hover:bg-zinc-900 border-zinc-800 text-zinc-300'
              }`}
            >
              <span className="flex items-start gap-2 min-w-0">
                <Music
                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    isAudioActive ? 'text-blue-400' : 'text-zinc-400'
                  }`}
                />
                <span className="min-w-0">
                  <strong className="font-semibold block truncate">{weeklyTrack.shortName}</strong>
                  <span className="text-[10px] font-mono text-zinc-400 block truncate">
                    {weeklyTrack.sliceLabel}
                  </span>
                </span>
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono shrink-0 border ${
                  isAudioActive
                    ? 'bg-blue-500/20 border-blue-400/40 text-blue-200'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                }`}
              >
                {isAudioActive ? 'Playing' : 'Listen'}
              </span>
            </button>
          )}

          {/* Photo uniqueness status */}
          <div
            className={`flex items-start gap-2 px-2.5 py-2 rounded-lg border text-[11px] leading-snug ${
              meta.photoReady
                ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300'
                : 'bg-amber-950/30 border-amber-800/50 text-amber-200'
            }`}
          >
            {meta.photoReady ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
            )}
            <span>
              <strong className="font-semibold">Photos:</strong> {meta.photoStatusLabel}
            </span>
          </div>

          {hasDuplicatePhotoWarning && (
            <div className="flex items-start gap-2 px-2.5 py-2 rounded-lg border bg-rose-950/30 border-rose-800/50 text-rose-200 text-[11px] leading-snug">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-400" />
              <span>Shares photos with another selected slot — swap template or refresh its images.</span>
            </div>
          )}
        </div>

        {/* Direct Studio & Export Actions */}
        <div className="pt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenInStudio(slot.projectId)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700/80 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Studio
          </button>
          <button
            type="button"
            onClick={() => onExportProject(slot.projectId)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export 4:5
          </button>
        </div>
      </div>
    </div>
  );
};

interface KdpWeeklyQueueProps {
  onOpenInStudio: (id: ProjectId) => void;
  onExportProject: (id: ProjectId) => void;
  outroLayers?: KdpLogoSableLayerFlags;
  outroCopy?: KdpLogoSableCustomCopy;
}

export const KdpWeeklyQueue: React.FC<KdpWeeklyQueueProps> = ({
  onOpenInStudio,
  onExportProject,
  outroLayers = DEFAULT_KDP_LOGO_SABLE_LAYERS,
  outroCopy = DEFAULT_KDP_LOGO_SABLE_COPY,
}) => {
  const [slots, setSlots] = useState<WeeklySlotState[]>(loadSavedSlots);
  const [globalPlaying, setGlobalPlaying] = useState<boolean>(true);
  const [globalPlayToken, setGlobalPlayToken] = useState<number>(0);
  const [globalRestartToken, setGlobalRestartToken] = useState<number>(0);
  const [globalOutroJumpToken, setGlobalOutroJumpToken] = useState<number>(0);
  const [globalViewMode, setGlobalViewMode] = useState<'video' | 'cover'>('video');
  const [globalViewModeToken, setGlobalViewModeToken] = useState<number>(0);
  const [isExportingAllCovers, setIsExportingAllCovers] = useState<boolean>(false);
  const [activeAudioSlot, setActiveAudioSlot] = useState<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
    } catch {
      // Ignore storage quota errors
    }
  }, [slots]);

  const approvedCount = slots.filter((s) => s.approved).length;

  // Detect if two selected templates currently pull from the same photo pool
  const duplicatePhotoGroups = useMemo(() => {
    const counts: Record<string, number> = {};
    slots.forEach((s) => {
      const group = TEMPLATE_BY_ID[s.projectId].photoGroup;
      counts[group] = (counts[group] || 0) + 1;
    });
    return counts;
  }, [slots]);

  const handleTemplateChange = (index: number, nextId: Kdp4x5ProjectId) => {
    setSlots((prev) =>
      prev.map((slot, i) =>
        i === index ? { ...slot, projectId: nextId, approved: false } : slot
      )
    );
  };

  const handleToggleApprove = (index: number) => {
    setSlots((prev) =>
      prev.map((slot, i) => (i === index ? { ...slot, approved: !slot.approved } : slot))
    );
  };

  const handleResetRecommended = () => {
    setSlots(DEFAULT_WEEKLY_SLOTS);
    setGlobalRestartToken((t) => t + 1);
  };

  const handleDownloadAllCovers = async () => {
    setIsExportingAllCovers(true);
    try {
      for (let i = 0; i < slots.length; i++) {
        await downloadKdp4x5CoverPng(
          slots[i].projectId,
          outroCopy,
          `kdp-post-0${i + 1}-cover-4x5`
        );
        await new Promise((r) => setTimeout(r, 220));
      }
    } finally {
      setIsExportingAllCovers(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header & Global Review Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-zinc-900">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-500 mb-1.5">
            <span className="text-blue-400">KRUGERSDORP PAINTING</span>
            <span aria-hidden="true">·</span>
            <span>3 × 4:5 FEED VIDEOS + COVERS</span>
            <span aria-hidden="true">·</span>
            <span className={approvedCount === 3 ? 'text-emerald-400' : 'text-zinc-400'}>
              {approvedCount} / 3 Approved
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
            This Week’s 3-Video Posting Lineup (4:5)
          </h1>
          <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
            Every video opens with a 2.2s kinetic typography intro, closes into the circle-iris KDP
            logo reveal outro, and ships with a matching 1080×1350 cover thumbnail ready to download.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = globalViewMode === 'video' ? 'cover' : 'video';
              setGlobalViewMode(next);
              setGlobalViewModeToken((t) => t + 1);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700 transition-colors cursor-pointer"
          >
            {globalViewMode === 'video' ? (
              <>
                <ImageIcon className="w-3.5 h-3.5" />
                View All 3 Covers
              </>
            ) : (
              <>
                <Film className="w-3.5 h-3.5" />
                View All 3 Videos
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadAllCovers()}
            disabled={isExportingAllCovers}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-zinc-100 hover:bg-white text-zinc-950 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            {isExportingAllCovers ? 'Downloading…' : 'Download All 3 Covers'}
          </button>

          <button
            type="button"
            onClick={() => {
              setGlobalPlaying((prev) => !prev);
              setGlobalPlayToken((t) => t + 1);
            }}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 transition-colors cursor-pointer"
          >
            {globalPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {globalPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => {
              setGlobalPlaying(true);
              setGlobalRestartToken((t) => t + 1);
            }}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Intros
          </button>

          <button
            type="button"
            onClick={() => {
              setGlobalPlaying(true);
              setGlobalOutroJumpToken((t) => t + 1);
            }}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 transition-colors cursor-pointer"
          >
            Outros
          </button>

          <button
            type="button"
            onClick={handleResetRecommended}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 transition-colors cursor-pointer"
          >
            Reset 3
          </button>
        </div>
      </div>

      {/* 3-Column Live 4:5 Stage Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {slots.map((slot, idx) => {
          const group = TEMPLATE_BY_ID[slot.projectId].photoGroup;
          const hasDup = (duplicatePhotoGroups[group] || 0) > 1;
          return (
            <KdpSlotPlayer
              key={slot.slotLabel}
              slot={slot}
              slotIndex={idx}
              globalPlayToken={globalPlayToken}
              globalPlaying={globalPlaying}
              globalRestartToken={globalRestartToken}
              globalOutroJumpToken={globalOutroJumpToken}
              globalViewModeToken={globalViewModeToken}
              globalViewMode={globalViewMode}
              outroLayers={outroLayers}
              outroCopy={outroCopy}
              hasDuplicatePhotoWarning={hasDup}
              isAudioActive={activeAudioSlot === idx}
              onToggleAudio={() => setActiveAudioSlot((prev) => (prev === idx ? null : idx))}
              onChangeTemplate={(nextId) => handleTemplateChange(idx, nextId)}
              onToggleApprove={() => handleToggleApprove(idx)}
              onOpenInStudio={onOpenInStudio}
              onExportProject={onExportProject}
            />
          );
        })}
      </div>
    </section>
  );
};
