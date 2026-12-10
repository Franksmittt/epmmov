import { ActDefinition } from './timeline';

// Study 44 · Elastic COMING SOON Variable-Width Stretch (4.00s seamless loop = 2 × 2.00s cycles @ 60fps)
// Forensically reverse-engineered from 720×720 30fps reference:
//   • Exact 2.00s rhythm: Dead-still Hold A (0.40s) → Steep Elastic Snap A→B (0.58s) → Hold B (0.42s) → Snap B→A (0.60s)
//   • Exact zero-sum pixel conservation: both lines stay locked at 80.0% total width (x=[72..648]) on every frame
//   • Row 1 (COMING): Stadium capsule O (207px→85px) trades width 1:1 with solid-block slab I (32px→154px) while M slides like a piston
//   • Row 2 (SOON): O1 (112px→254px) trades width 1:1 with compressed oval O2 (252px→70px) + expanding solid-block left-stem N (98px→138px)
//   • True parametric constant-stroke-weight vector paths (zero scaleX curve distortion!)
export const COMING_STRETCH_DURATION = 4.0;
export const COMING_STRETCH_TOTAL_FRAMES = 240;
export const COMING_STRETCH_CYCLE_SEC = 2.0;
export const COMING_STRETCH_REFERENCE_URL =
  '/assets/aistudio/a295b12c6dce5d7a1fadd2195e186871_1b3eef80.mp4';

export interface ComingStretchLayerFlags {
  constantStrokeVectors: boolean;
  solidStemSlabExpansion: boolean;
  zeroSumLockGuides: boolean;
  footerCreditLine: boolean;
}

export const DEFAULT_COMING_STRETCH_LAYERS: ComingStretchLayerFlags = {
  constantStrokeVectors: true,
  solidStemSlabExpansion: true,
  zeroSumLockGuides: false,
  footerCreditLine: true,
};

export interface ComingStretchCustomCopy {
  topLine: string;
  bottomLine: string;
  footerTag: string;
  snapSharpness: number; // 0.5–1.5 (default 1.0)
}

export const DEFAULT_COMING_STRETCH_COPY: ComingStretchCustomCopy = {
  topLine: 'COMING',
  bottomLine: 'SOON',
  footerTag: 'VARIABLE KINETIC TYPE',
  snapSharpness: 1.0,
};

export const COMING_STRETCH_ACTS: ActDefinition[] = [
  {
    id: 'cs-act-1',
    number: '01',
    title: 'State A Hold · Wide O1 / Wide O2',
    start: 0.0,
    end: 0.42,
    summary:
      '0.00–0.42s · Dead-still Swiss typographic lockup: top row extends O into a wide stadium capsule while I stays narrow; bottom row extends the second O while S, O1, and N remain compact.',
    cameraSpec: 'Locked 1:1 flat graphic plane with exact 80.0% block width and 2px hairline inter-line gap',
    easingSpec: 'Zero-velocity architectural hold before the opposing snap',
    shapeSpec: 'Parametric geometric grotesque vectors preserving exact stroke weight across all capsule arcs',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Ochre Credit', hex: '#A4942C' },
    ],
  },
  {
    id: 'cs-act-2',
    number: '02',
    title: 'Zero-Sum Snap A → B (Slab I & Thick-Stem N)',
    start: 0.42,
    end: 1.42,
    summary:
      '0.42–1.42s · Opposing zero-sum snap: top O contracts while I explodes into a bold solid white rectangular slab; simultaneously bottom O1 expands while O2 squeezes narrow and N thickens its left vertical stem by +40px.',
    cameraSpec: 'Outer left & right edges stay frozen to sub-pixel precision while interior glyphs glide like hydraulic pistons',
    easingSpec: 'Steep asymmetric S-curve snap (0.56s) settling cleanly into State B hold',
    shapeSpec: 'Exact 540px === 540px glyph-width conservation across both rows',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Void Black', hex: '#000000' },
      { name: 'Ochre Credit', hex: '#A4942C' },
    ],
  },
  {
    id: 'cs-act-3',
    number: '03',
    title: 'Return Snap B → A & Seamless Cycle 2',
    start: 1.42,
    end: COMING_STRETCH_DURATION,
    summary:
      '1.42–4.00s · Symmetric reverse hydraulic snap restores State A cleanly at 2.00s and repeats seamlessly through Cycle 2.',
    cameraSpec: 'Perfect 2.00s modular loop with optional hairline alignment guides',
    easingSpec: 'Mirror cubic-bezier whip returning cleanly to State A',
    shapeSpec: 'Supports live custom 2-line text with automatic variable-width conservation',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Ochre Credit', hex: '#A4942C' },
    ],
  },
];

export function getActiveComingStretchAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % COMING_STRETCH_DURATION) + COMING_STRETCH_DURATION) %
    COMING_STRETCH_DURATION;
  for (let i = COMING_STRETCH_ACTS.length - 1; i >= 0; i--) {
    if (t >= COMING_STRETCH_ACTS[i].start) return COMING_STRETCH_ACTS[i];
  }
  return COMING_STRETCH_ACTS[0];
}
