import { ActDefinition } from './timeline';

// ── Study 46 · MAXXIS RAZR AT811 · 3D Through-Tyre Ribbon ──
// Single continuous 3D tilted cylindrical text ribbon interlocking through the
// transparent center bore of the Maxxis RAZR AT811 all-terrain tyre:
//   • Exact 4.500s seamless linear cycle (2 repeats around 360° -> 180° = π per loop)
//   • True 3-layer composite: BackSide ribbon (visible through center hole & behind tyre)
//     -> Transparent Maxxis RAZR AT811 cutout + live tread contact shadow
//     -> FrontSide solid white ribbon sweeping across the front tread & into the bore

export const MAXXIS_RIBBON_DURATION = 6.0;

export interface MaxxisRibbonLayerFlags {
  backRibbonPass: boolean;
  hollowOutlineBack: boolean;
  treadContactShadow: boolean;
  studioVignette: boolean;
}

export const DEFAULT_MAXXIS_RIBBON_LAYERS: MaxxisRibbonLayerFlags = {
  backRibbonPass: true,
  hollowOutlineBack: true,
  treadContactShadow: true,
  studioVignette: true,
};

export interface MaxxisRibbonCustomCopy {
  ribbonText: string;
  textScale: number;
  tiltAngleDeg: number;
  pitchAngleDeg: number;
}

export const DEFAULT_MAXXIS_RIBBON_COPY: MaxxisRibbonCustomCopy = {
  ribbonText: 'MAXXIS RAZR AT811',
  textScale: 1.0,
  tiltAngleDeg: -14,
  pitchAngleDeg: 17,
};

export const MAXXIS_RIBBON_ACTS: ActDefinition[] = [
  {
    id: 'front-sweep',
    number: '01',
    title: 'Front Tread Sweep (0° → 180°)',
    start: 0.0,
    end: 3.0,
    summary:
      '0.00–3.00s · Giant solid pure-white MAXXIS RAZR AT811 3D ribbon glides across the front all-terrain tread blocks with a live rubber-clipped contact shadow and curves cleanly into the transparent center bore.',
    cameraSpec: '34° WebGL telephoto perspective optically registered to the Maxxis RAZR AT811 center bore',
    easingSpec: '100% constant linear angular velocity (60°/s = 360° per 6.00s)',
    shapeSpec: '3-layer composite: BackSide hollow outline → transparent tyre PNG + tread shadow → FrontSide white cylinder',
    audioSpec: 'Silent / custom audio optional',
    swatches: [
      { name: 'Obsidian Studio', hex: '#090A0D' },
      { name: 'Rubber Matte', hex: '#2B2D31' },
      { name: 'Front White', hex: '#FFFFFF' },
      { name: 'Outline Back', hex: '#9EA3AC' },
    ],
  },
  {
    id: 'bore-return',
    number: '02',
    title: 'Through-Bore Return (180° → 360°)',
    start: 3.0,
    end: MAXXIS_RIBBON_DURATION,
    summary:
      '3.00–6.00s · The rear arc threads visibly through the cut-out center bore behind the tyre and wraps seamlessly around the left outer tread edge for an infinite zero-seam 360° loop.',
    cameraSpec: 'Live text scale, roll tilt (-30°..+30°), perspective pitch (6°..26°), and editable all-caps text in Inspector',
    easingSpec: 'Exact modular 2π phase wrap',
    shapeSpec: '2048×256 anisotropic CanvasTexture with toggleable hollow-outline vs dimmed-grey back pass',
    audioSpec: 'Silent / custom audio optional',
    swatches: [
      { name: 'Obsidian Studio', hex: '#090A0D' },
      { name: 'Front White', hex: '#FFFFFF' },
      { name: 'Outline Back', hex: '#9EA3AC' },
    ],
  },
];

export function getActiveMaxxisRibbonAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % MAXXIS_RIBBON_DURATION) + MAXXIS_RIBBON_DURATION) %
    MAXXIS_RIBBON_DURATION;
  for (let i = MAXXIS_RIBBON_ACTS.length - 1; i >= 0; i--) {
    if (t >= MAXXIS_RIBBON_ACTS[i].start) return MAXXIS_RIBBON_ACTS[i];
  }
  return MAXXIS_RIBBON_ACTS[0];
}
