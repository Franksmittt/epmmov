import { ActDefinition } from './timeline';

// =============================================================================
// PROJECT 13 — WINCH-IN BUMPER TURNTABLE (OXYGO CONCEPT ADAPTATION)
// Native 720×1280 (9:16) · 30/60 fps · Exact 12.067s (362f @ 30fps / 724f @ 60fps)
// =============================================================================
export const TURNTABLE_DURATION = 12.067;
export const TURNTABLE_TOTAL_FRAMES = 724; // 60 fps master export

export type TurntableSlotIndex = 0 | 1 | 2 | 3;
export type TurntablePhotos = [
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null
];
export type TurntablePhotoUrls = [string | null, string | null, string | null, string | null];

export interface BumperSlotSpec {
  index: TurntableSlotIndex;
  code: string;
  defaultName: string;
  defaultSubtitle: string;
  bgHex: string;
  bgRgb: [number, number, number];
}

// Four refined matte editorial backgrounds modeled directly on the Oxygo color architecture
// so black/steel bullbar PNGs pop crisply off the fixed #CCCCC9 left disc.
export const TURNTABLE_SLOTS: BumperSlotSpec[] = [
  {
    index: 0,
    code: '01',
    defaultName: 'MCC POST TYPE',
    defaultSubtitle: 'ADR69 STEEL · R24,995',
    bgHex: '#89090D',
    bgRgb: [137, 9, 13],
  },
  {
    index: 1,
    code: '02',
    defaultName: 'MCC ROCKER BAR',
    defaultSubtitle: 'WINCH READY · R25,995',
    bgHex: '#696D55',
    bgRgb: [105, 109, 85],
  },
  {
    index: 2,
    code: '03',
    defaultName: 'MCC PHOENIX BAR',
    defaultSubtitle: 'TRIPLE HOOP · R26,995',
    bgHex: '#5E6266',
    bgRgb: [94, 98, 102],
  },
  {
    index: 3,
    code: '04',
    defaultName: 'MCC FALCON BAR',
    defaultSubtitle: 'LOW PROFILE · R27,495',
    bgHex: '#9A7B3E',
    bgRgb: [154, 123, 62],
  },
];

export interface TurntableLayerFlags {
  greyDisc: boolean;
  colorSwatches: boolean;
  cornerBrandMark: boolean;
  placeholderGuides: boolean;
  ecgPulseSweeps: boolean;
  endcardLogoPill: boolean;
}

export const DEFAULT_TURNTABLE_LAYERS: TurntableLayerFlags = {
  greyDisc: true,
  colorSwatches: true,
  cornerBrandMark: true,
  placeholderGuides: true,
  ecgPulseSweeps: true,
  endcardLogoPill: true,
};

export interface TurntableCustomCopy {
  brandWord: string;
  tagline: string;
  websitePill: string;
  slot1Label: string;
  slot2Label: string;
  slot3Label: string;
  slot4Label: string;
  useBadgeOnEndcard: boolean;
}

export const DEFAULT_TURNTABLE_COPY: TurntableCustomCopy = {
  brandWord: 'WINCH-IN',
  tagline: 'MCC 4X4 · RUNVA SA',
  websitePill: 'WINCH-IN.CO.ZA',
  slot1Label: 'MCC POST TYPE',
  slot2Label: 'MCC ROCKER BAR',
  slot3Label: 'MCC PHOENIX BAR',
  slot4Label: 'MCC FALCON BAR',
  useBadgeOnEndcard: false,
};

export const TURNTABLE_ACTS: ActDefinition[] = [
  {
    id: 'tt-act-1',
    number: '01',
    title: 'Bumper 01 Hold → CW Spin 01',
    start: 0.0,
    end: 2.667,
    summary:
      'Opens on Bumper 01 locked horizontally at 3 o’clock over the fixed #CCCCC9 left disc on matte MCC Crimson (#89090D), with Bumper 02 perched at 12 o’clock and Bumper 04 at 6 o’clock. At 1.333s the background linearly crossfades over 40 frames while the concentric turntable rotates +90° clockwise.',
    cameraSpec: 'Static 720×1280 editorial framing; concentric turntable pivoted at (71, 639).',
    easingSpec: 'Wheel: exact cubic-bezier(0.61, 0.00, 0.39, 1.00) over 1.200s (45° @ 2.000s). BG: 1.333s linear RGB crossfade.',
    shapeSpec: 'Fixed #CCCCC9 disc (cx=69.2, cy=644.1, R=343) + 4 static bottom-right swatches (d=48px) with soft drop shadows.',
    audioSpec: 'Crystalline metallic chime swell (1.51s – 2.03s, harmonics at 2100/4200/5300/6600 Hz).',
    swatches: [
      { name: 'MCC Crimson', hex: '#89090D' },
      { name: 'Studio Disc', hex: '#CCCCC9' },
      { name: 'Bushveld Olive', hex: '#696D55' },
    ],
  },
  {
    id: 'tt-act-2',
    number: '02',
    title: 'Bumper 02 Hold → CW Spin 02',
    start: 2.667,
    end: 4.667,
    summary:
      'Holds cleanly on Bumper 02 against Bushveld Olive (#696D55) as Swatch 02 sinks optically into the matching backdrop leaving only its shadow edge. At 3.333s the turntable executes its second +90° clockwise rotation into Bumper 03.',
    cameraSpec: 'Rigid 4-spoke wheel rotation with baked shadow orientation locked to each bumper.',
    easingSpec: 'Symmetric Easy Ease (61% influence) hitting exact 45° midpoint at 4.000s.',
    shapeSpec: 'Slot 02 rotates down to 6 o’clock as Slot 03 swings from 12 o’clock into horizontal hero lock.',
    audioSpec: 'Crystalline metallic chime swell (3.65s – 4.17s).',
    swatches: [
      { name: 'Bushveld Olive', hex: '#696D55' },
      { name: 'Gunmetal Slate', hex: '#5E6266' },
      { name: 'Studio Disc', hex: '#CCCCC9' },
    ],
  },
  {
    id: 'tt-act-3',
    number: '03',
    title: 'Bumper 03 Hold → CW Spin 03',
    start: 4.667,
    end: 6.667,
    summary:
      'Holds on Bumper 03 over matte Gunmetal Slate (#5E6266) while Swatch 03 blends seamlessly into the background. At 5.333s the final +90° clockwise spin rotates Bumper 04 into hero position over Kalahari Ochre (#9A7B3E).',
    cameraSpec: 'Concentric turntable spin locked to exact 2.000s rhythmic peaks (2.0s / 4.0s / 6.0s).',
    easingSpec: 'Exact 1.200s cubic-bezier(0.61, 0, 0.39, 1) wheel ease inside 1.333s linear color crossfade.',
    shapeSpec: 'Four 90°-spaced bumper mounts maintaining constant radial clearance from (71, 639).',
    audioSpec: 'Crystalline metallic chime swell (5.48s – 5.99s).',
    swatches: [
      { name: 'Gunmetal Slate', hex: '#5E6266' },
      { name: 'Kalahari Ochre', hex: '#9A7B3E' },
      { name: 'Studio Disc', hex: '#CCCCC9' },
    ],
  },
  {
    id: 'tt-act-4',
    number: '04',
    title: 'Bumper 04 Hold, Fade & 4× ECG Sweeps',
    start: 6.667,
    end: 8.833,
    summary:
      'Bumper 04 holds cleanly until 7.500s, then linearly fades to pure #000000 over 16 frames (0.533s). Cutting across the fade, four staggered horizontal QRS pulse lines sweep left-to-right: glowing Safety Yellow, glowing Crimson, glowing Steel Cyan, and razor-sharp flat White.',
    cameraSpec: 'Centered horizontal pulse beam sweep across dark stage.',
    easingSpec: 'Strict 16-frame linear fade-to-black (7.500s–8.033s) + constant-velocity pulse travel.',
    shapeSpec: 'Classic Q-dip / R-spike / S-return heartbeat waveform with soft optical bloom on passes 1–3 and sharp flat vector on pass 4.',
    audioSpec: 'Clean digital silence matching the restrained minimal outro.',
    swatches: [
      { name: 'Pure Black', hex: '#000000' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'MCC Crimson', hex: '#D91E24' },
    ],
  },
  {
    id: 'tt-act-5',
    number: '05',
    title: 'Dual-Pass Trim-Path Brand & Pill Hold',
    start: 8.833,
    end: TURNTABLE_DURATION,
    summary:
      'Paced with the original 25 fps European pre-comp cadence: three white baseline dashes expand, followed by a dual-pass Safety Yellow → White trim-path reveal of WINCH-IN, left-to-right MCC 4X4 · RUNVA SA reveal, and an expanding yellow dot-to-pill revealing WINCH-IN.CO.ZA.',
    cameraSpec: 'Centered editorial brand lockup holding cleanly on pure #000000 through 12.067s.',
    easingSpec: 'Staggered trim-path reveal (8.83s–10.37s) + horizontal pill expansion (9.80s–10.33s).',
    shapeSpec: 'Bold geometric architectural wordmark + #F5E600 rounded capsule pill (h=35px, r=17.5px).',
    audioSpec: 'Silent architectural hold.',
    swatches: [
      { name: 'Pure Black', hex: '#000000' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Safety Yellow', hex: '#F5E600' },
    ],
  },
];

export function getActiveTurntableAct(timeSec: number): ActDefinition {
  const t = ((timeSec % TURNTABLE_DURATION) + TURNTABLE_DURATION) % TURNTABLE_DURATION;
  return (
    TURNTABLE_ACTS.find((a) => t >= a.start && t < a.end) ??
    TURNTABLE_ACTS[TURNTABLE_ACTS.length - 1]
  );
}
