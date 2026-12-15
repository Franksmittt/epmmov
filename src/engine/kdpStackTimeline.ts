import { ActDefinition } from './timeline';

export const KDP_STACK_FPS = 60;
export const KDP_STACK_CARD_COUNT = 8;
export const KDP_STACK_CARD_DUR = 1.5;
export const KDP_STACK_DURATION = KDP_STACK_CARD_COUNT * KDP_STACK_CARD_DUR; // 12.00s exact seamless loop
export const KDP_STACK_TOTAL_FRAMES = Math.round(KDP_STACK_DURATION * KDP_STACK_FPS);

export const KDP_STACK_REFERENCE_URL =
  '/assets/aistudio/e1b23d3adaf56a42569ab5d48403877e_720w_96fb762a.mp4';

export const KDP_STACK_9X16_ACTS: ActDefinition[] = [
  {
    id: 'kdpstk-act-1',
    number: '01',
    title: 'Cards 01–02 · Duplex Facade Split & Masked Window Vertical Roll',
    start: 0.0,
    end: 3.0,
    summary:
      'Opens on a Krugersdorp facebrick-and-plaster townhouse duplex with a painter on a mobile aluminium tower rolling top-to-bottom up to a crisp vertical expansion joint, then rolls upward into a strictly vertical upward roller pass alongside a blue-taped charcoal aluminium window with zero paint bleed.',
    cameraSpec: 'Vertical 3D perspective card-stack rolodex on pitch-black #000000 backdrop.',
    easingSpec: '0.42s poised dwell + 0.81s cubic-bezier vertical stack roll + 0.27s crisp settle.',
    shapeSpec: '69%W rounded portrait cards cascading 3 recessed depth tiers above and below.',
    audioSpec: 'Minimal art-gallery Rhodes pulse + soft matte-card rolodex flick on each advance.',
    swatches: [
      { name: 'Pitch Black Stage', hex: '#000000' },
      { name: 'Alabaster Type Card', hex: '#EDEDED' },
      { name: 'Editorial Charcoal', hex: '#1B1B1B' },
      { name: 'Warm Estate Taupe', hex: '#A4927F' },
    ],
  },
  {
    id: 'kdpstk-act-2',
    number: '02',
    title: 'Card 03 · Zero Shortcuts · Every Coat (Editorial Card A)',
    start: 3.0,
    end: 4.5,
    summary:
      'Rolls the crisp gallery-plaster (#F4F3EE) architectural statement card to center stage: clean Swiss geometric sans-serif "ZERO / SHORTCUTS. / EVERY COAT." framed by hairline rules and trade craft specs.',
    cameraSpec: 'Clean dead-center 1:1 scale arrival with soft inter-card cast shadows.',
    easingSpec: 'Symmetric S-curve orbital acceleration and deceleration into front focus.',
    shapeSpec: 'Bold geometric Archivo display type on warm plaster grid with hairline dividers.',
    audioSpec: 'Crisp tactile paper-flip transient synced to the drop groove.',
    swatches: [
      { name: 'Gallery Plaster', hex: '#F4F3EE' },
      { name: 'Carbon Ink', hex: '#111214' },
      { name: 'Gallery Black', hex: '#000000' },
      { name: 'Graphite Muted', hex: '#5A5D64' },
    ],
  },
  {
    id: 'kdpstk-act-3',
    number: '03',
    title: 'Cards 04–05 · Double Roman Roof Spray & Rising Damp Slurry',
    start: 4.5,
    end: 7.5,
    summary:
      'Advances through two raw West Rand jobsite snaps: airless-spraying matte charcoal roof acrylic downhill onto washed Double Roman concrete tiles from proper batten footing, followed by hacked-back bare clay brickwork tanked with cementitious damp-proofing slurry above taped plastic sheeting protecting the pavers.',
    cameraSpec: 'Back-to-front depth-sorted 3D stack with progressive ambient shadow dimming.',
    easingSpec: '1.50s rhythmic vertical rolodex step cadence across every card.',
    shapeSpec: 'Rounded 24px documentary photography frames with subtle Ken Burns life.',
    audioSpec: 'Subtle sub-bass pulse + brushed percussion groove.',
    swatches: [
      { name: 'Polymer Mortar Grey', hex: '#6F6D68' },
      { name: 'Clay Brick Rust', hex: '#8E4934' },
      { name: 'Gallery Plaster', hex: '#F4F3EE' },
      { name: 'Pitch Black', hex: '#000000' },
    ],
  },
  {
    id: 'kdpstk-act-4',
    number: '04',
    title: 'Cards 06–07 · Horizontal Cornice Cut-In & With-Grain Meranti Varnish',
    start: 7.5,
    end: 10.5,
    summary:
      'Rolls into strict trade-logic craft detail: a 50mm angled sash brush held horizontally cutting left-to-right along a spotless 75mm white coved cornice, followed by wet amber exterior varnish brushed strictly with the horizontal wood grain on a Meranti entrance door with blue-taped handle and frame.',
    cameraSpec: 'Vertical orbital carousel revealing the bottom-right phone teaser on Card 08 below.',
    easingSpec: 'Silky dwell-and-roll cadence keeping every detail razor legible on mobile.',
    shapeSpec: 'Consistent rounded portrait framing balancing warm amber wood and crisp white cornice.',
    audioSpec: 'Warm harmonic lift leading into the brand & contact finale card.',
    swatches: [
      { name: 'Meranti Amber', hex: '#A56327' },
      { name: 'Cornice Ivory', hex: '#ECEAE3' },
      { name: 'Gallery Plaster', hex: '#F4F3EE' },
      { name: 'Pitch Black', hex: '#000000' },
    ],
  },
  {
    id: 'kdpstk-act-5',
    number: '05',
    title: 'Card 08 · Done Once · Built To Last (Editorial Card B)',
    start: 10.5,
    end: KDP_STACK_DURATION,
    summary:
      'Resolves cleanly on the second warm gallery-plaster architectural card featuring clean Swiss display type "DONE ONCE. / DONE RIGHT. / BUILT TO LAST." with free-quote footer and bold 076 471 9933 contact line.',
    cameraSpec: 'Seamless wrap-around 3D stack loop with zero frame jump.',
    easingSpec: 'Exact 12.00s closed periodic cycle for effortless Reels/TikTok looping.',
    shapeSpec: 'Architectural Swiss typographic grid with hairline rules and crisp tabular contact number.',
    audioSpec: 'Resolved groove transitioning cleanly into the Circle-Iris KDP Logo Reveal Outro.',
    swatches: [
      { name: 'Gallery Plaster', hex: '#F4F3EE' },
      { name: 'Carbon Ink', hex: '#111214' },
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Graphite Muted', hex: '#5A5D64' },
    ],
  },
];

export const KDP_STACK_4X5_ACTS: ActDefinition[] = KDP_STACK_9X16_ACTS.map((act, idx) => ({
  ...act,
  id: `kdpstk4x5-act-${idx + 1}`,
  cameraSpec: `Native 4:5 portrait feed stack geometry (zero cropping) — ${act.cameraSpec}`,
}));

export interface KdpStackLayerFlags {
  recessedStackTiers: boolean;
  typographyCards: boolean;
  depthShadows: boolean;
  cornerWatermark: boolean;
}

export const DEFAULT_KDP_STACK_LAYERS: KdpStackLayerFlags = {
  recessedStackTiers: true,
  typographyCards: true,
  depthShadows: true,
  cornerWatermark: true,
};

export interface KdpStackCustomCopy {
  cardATag: string;
  cardALine1: string;
  cardALine2: string;
  cardALine3: string;
  cardAFooter: string;
  cardBTag: string;
  cardBLine1: string;
  cardBLine2: string;
  cardBLine3: string;
  cardBCornerLabel: string;
  cornerWatermark: string;
  cardBgHex: string;
  inkHex: string;
}

export const DEFAULT_KDP_STACK_COPY: KdpStackCustomCopy = {
  cardATag: '',
  cardALine1: 'ZERO',
  cardALine2: 'SHORTCUTS',
  cardALine3: '',
  cardAFooter: '',
  cardBTag: '',
  cardBLine1: 'DONE',
  cardBLine2: 'RIGHT',
  cardBLine3: '',
  cardBCornerLabel: '',
  cornerWatermark: 'krugersdorppainting.co.za',
  cardBgHex: '#F4F3EE',
  inkHex: '#111214',
};

function resolveAct(acts: ActDefinition[], timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_STACK_DURATION) + KDP_STACK_DURATION) % KDP_STACK_DURATION;
  for (let i = acts.length - 1; i >= 0; i--) {
    if (t >= acts[i].start) return acts[i];
  }
  return acts[0];
}

export const getActiveKdpStack9x16Act = (t: number) => resolveAct(KDP_STACK_9X16_ACTS, t);
export const getActiveKdpStack4x5Act = (t: number) => resolveAct(KDP_STACK_4X5_ACTS, t);
