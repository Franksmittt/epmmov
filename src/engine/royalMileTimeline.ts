import { ActDefinition } from './timeline';

// ── Study 47 · Royal Black Royal Mile — 15s Monochrome Editorial Tyre Commercial ──
// Pure ad-agency kinetic typography + full-bleed edge-to-edge product photography:
//   • Zero prices, zero UI badges, zero bordered boxes, zero clip-art icons
//   • Exact 15.00s (900 frames @ 60fps, 118 BPM groove)
//   • Act 1 (0.00–2.60s): Large 2-line re-centering typewriter hook + blurred backspace swap
//   • Act 2 (2.60–6.00s): Full-bleed edge-to-edge vertical bar-wipe: Plate 01 (Hero Tyre) -> Plate 02 (4-Groove Macro)
//   • Act 3 (6.00–9.60s): Oversized 4-row staggered Swiss stairstep + per-line masked slot-roll
//   • Act 4 (9.60–12.50s): Full-bleed Plate 03 (Wet Road Action) + oversized locked-prefix vertical slot-roll
//   • Act 5 (12.50–15.00s): Typewriter payoff callback + pure typographic ROYAL BLACK · ROYAL MILE sign-off

export const ROYAL_MILE_DURATION = 15.0;
export const ROYAL_MILE_TOTAL_FRAMES = 900;

export type RoyalMileSlotKey = 'heroTyre' | 'treadMacro' | 'wetRoad';

export interface RoyalMilePhotoSlot {
  key: RoyalMileSlotKey;
  label: string;
  sceneHint: string;
  defaultUrl: string;
}

export const ROYAL_MILE_SLOTS: RoyalMilePhotoSlot[] = [
  {
    key: 'heroTyre',
    label: 'Plate 01 · Hero 3/4 Hollow Tyre',
    sceneHint: 'Act 2A (2.6–4.2s) · Authentic Royal Black 9:16 studio hero',
    defaultUrl: '/assets/royal-mile-hero.jpg?v=2',
  },
  {
    key: 'treadMacro',
    label: 'Plate 02 · 4-Groove Wet Tread Macro',
    sceneHint: 'Act 2B (4.2–6.0s) · Exact Royal Mile asymmetric tread macro',
    defaultUrl: '/assets/royal-mile-tread.jpg?v=2',
  },
  {
    key: 'wetRoad',
    label: 'Plate 03 · Wet Road Groove Action',
    sceneHint: 'Act 4 (9.6–12.5s) · Low-angle rear-tread water evacuation',
    defaultUrl: '/assets/royal-mile-road.jpg?v=2',
  },
];

export type RoyalMileCustomUrls = Partial<Record<RoyalMileSlotKey, string>>;

export interface RoyalMileLayerFlags {
  directionalMotionBlur: boolean;
  fullBleedPhotography: boolean;
  subtleFilmGrain: boolean;
}

export const DEFAULT_ROYAL_MILE_LAYERS: RoyalMileLayerFlags = {
  directionalMotionBlur: true,
  fullBleedPhotography: true,
  subtleFilmGrain: true,
};

export interface RoyalMileCustomCopy {
  hookTop: string;
  hookBoldA: string;
  hookBoldB: string;
  brandName: string;
  modelName: string;
  specFooter: string;
  payoffLine: string;
}

export const DEFAULT_ROYAL_MILE_COPY: RoyalMileCustomCopy = {
  hookTop: "It's not just",
  hookBoldA: 'a touring tyre.',
  hookBoldB: 'built to last.',
  brandName: 'ROYAL BLACK',
  modelName: 'ROYAL MILE',
  specFooter: '12" – 16"  ·  70 dB  ·  SUMMER TOURING',
  payoffLine: 'Everyday touring.',
};

export const ROYAL_MILE_ACTS: ActDefinition[] = [
  {
    id: 'rm-act-1',
    number: '01',
    title: 'Oversized Typewriter Hook',
    start: 0.0,
    end: 2.6,
    summary:
      '0.00–2.60s · Bold 2-line centered typewriter on pure #000000: "It\'s not just / a touring tyre." → blurred fast backspace → "built to last." before the caret expands into a full-height vertical wipe bar.',
    cameraSpec: 'Tight, commanding Swiss Neo-Grotesque lockup filling 80%+ frame width',
    easingSpec: '180° shutter horizontal blur on fast backspace/type bursts + 0.42s caret blink',
    shapeSpec: 'Regular (400) + Bold (800) pure monochrome contrast',
    audioSpec: '118 BPM warm lo-fi Rhodes groove + crisp tactile cursor clicks',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Swiss White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'rm-act-2',
    number: '02',
    title: 'Full-Bleed Bar-Wipe: Hero → Macro',
    start: 2.6,
    end: 6.0,
    summary:
      '2.60–6.00s · Full-height white bar sweeps R→L opening Plate 01 (Hero 3/4 Tyre) edge-to-edge with ROYAL BLACK / ROYAL MILE, then sweeps L→R slicing directly into Plate 02 (4-Groove Wet Tread Macro) with "Four wide / water grooves."',
    cameraSpec: '100% full-bleed edge-to-edge photography with smooth 1.06×→1.15× lens push-in',
    easingSpec: 'Simultaneous double-sided full-frame bar squeegee mask + per-line masked drop',
    shapeSpec: 'Zero frames, zero boxes — pure photographic editorial contrast',
    audioSpec: 'Filtered bar-wipe air swooshes locked to beat 1 and beat 4',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Swiss White', hex: '#FFFFFF' },
      { name: 'Rubber Matte', hex: '#1B1D21' },
    ],
  },
  {
    id: 'rm-act-3',
    number: '03',
    title: 'Monumental Stairstep Slot-Roll',
    start: 6.0,
    end: 9.6,
    summary:
      '6.00–9.60s · Four huge staggered editorial lines filling the entire canvas ("Four / wide grooves. / Five / quiet pitches.") cascade via per-line vertical & horizontal masked slot-rolls into "Built / for wet roads. / Built / for quiet miles."',
    cameraSpec: 'Oversized 4-column asymmetric Swiss staircase dominating the viewport',
    easingSpec: 'Tight per-row overflow-clip slot-rolls with vertical & horizontal shutter blur',
    shapeSpec: 'High-impact typographic rhythm with zero wasted margins',
    audioSpec: 'Tight rim-click accents on each staggered row swap',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Swiss White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'rm-act-4',
    number: '04',
    title: 'Full-Bleed Wet Action + Slot-Roll',
    start: 9.6,
    end: 12.5,
    summary:
      '9.60–12.50s · Plate 03 (Wet Road Action) runs 100% full-bleed edge-to-edge while oversized editorial type locks "Engineered for" above a crisp vertical slot-roll cycling "wet grip." → "even wear." → "quiet miles."',
    cameraSpec: 'Full-bleed wet-asphalt action plate with subtle bottom dark scrim for legibility',
    easingSpec: '0.24s snappy vertical slot-roll inside tight 1-line clip mask',
    shapeSpec: '2-line bold editorial overlay — zero boxes, zero badges',
    audioSpec: 'Warm minor-7th chord turn + soft mechanical roll ticks',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Swiss White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'rm-act-5',
    number: '05',
    title: 'Pure Typographic Brand Sign-Off',
    start: 12.5,
    end: ROYAL_MILE_DURATION,
    summary:
      '12.50–15.00s · Bold centered typewriter callback ("Everyday touring.|") collapses cleanly to the cursor and resolves into a pure, confident condensed ROYAL BLACK · ROYAL MILE typographic lockup.',
    cameraSpec: 'Centered monochrome typographic finale with restrained spec line (12"–16" · 70 dB · Summer Touring)',
    easingSpec: 'Blurred collapse → staggered clean fade-in',
    shapeSpec: 'Pure typography — zero clip-art, zero prices',
    audioSpec: 'Warm final chord resolution + clean tail decay',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Swiss White', hex: '#FFFFFF' },
    ],
  },
];

export function getActiveRoyalMileAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % ROYAL_MILE_DURATION) + ROYAL_MILE_DURATION) % ROYAL_MILE_DURATION;
  for (let i = ROYAL_MILE_ACTS.length - 1; i >= 0; i--) {
    if (t >= ROYAL_MILE_ACTS[i].start) return ROYAL_MILE_ACTS[i];
  }
  return ROYAL_MILE_ACTS[0];
}
