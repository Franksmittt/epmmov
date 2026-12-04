import { ActDefinition, TARGET_FPS } from './timeline';

export const KDP_DURATION = 15.0;
export const KDP_TOTAL_FRAMES = Math.round(KDP_DURATION * TARGET_FPS); // 900 frames @ 60fps
export const KDP_BPM = 120;

export interface KdpLayerFlags {
  rollerIntro: boolean;
  modularPortals: boolean;
  flankingType: boolean;
  fourTileAccordion: boolean;
  photoPlates: boolean;
  paperGrain: boolean;
  outroLogo: boolean;
}

export const DEFAULT_KDP_LAYERS: KdpLayerFlags = {
  rollerIntro: true,
  modularPortals: true,
  flankingType: true,
  fourTileAccordion: true,
  photoPlates: true,
  paperGrain: true,
  outroLogo: true,
};

export interface KdpCustomCopy {
  introHeadline: string;
  introSubline: string;
  flankLeft: string;
  flankRight: string;
  outroBrand: string;
  outroServices: string;
  outroContact: string;
  canvasHex: string;
  inkHex: string;
  accentHex: string;
}

export const DEFAULT_KDP_COPY: KdpCustomCopy = {
  introHeadline: 'ROOF PAINTING',
  introSubline: 'KRUGERSDORP · WEST RAND',
  flankLeft: 'KDP',
  flankRight: 'ROOF',
  outroBrand: 'KRUGERSDORP PAINTING',
  outroServices: 'ROOF PAINTING · WATERPROOFING · RESTORATION',
  outroContact: 'FREE ON-SITE QUOTES · WEST RAND',
  canvasHex: '#EBEADD',
  inkHex: '#14171A',
  accentHex: '#C85A32',
};

export const KDP_ACTS: ActDefinition[] = [
  {
    id: 'kdp-act-1',
    number: '01',
    title: 'Paint-Roller Curtain & Masked Intro',
    start: 0.0,
    end: 2.7,
    summary:
      'Opens on deep roof charcoal (#14171A) as the official Krugersdorp Painting roller mark sweeps left-to-right, rolling a fresh coat of warm PAC-NYC linen (#EBEADD) across the frame to unveil masked ROOF PAINTING typography that collapses cleanly into the KDP ■ ROOF caliper lockup.',
    cameraSpec: 'Horizontal roller wipe (0.15s–1.25s) → masked baseline reveal → caliper settle',
    easingSpec: 'Emphasised cubic-bezier(0.76, 0, 0.16, 1) roller glide & crisp clip-mask snap',
    shapeSpec: 'Archival linen paint field (#EBEADD), terracotta hairline (#C85A32) & resting 37×35 square',
    audioSpec: 'Soft roller brush sweep into crisp acoustic percussive lock at 2.40s',
    swatches: [
      { name: 'PAC Gallery Linen', hex: '#EBEADD' },
      { name: 'Roof Charcoal Ink', hex: '#14171A' },
      { name: 'Terracotta Coat', hex: '#C85A32' },
    ],
  },
  {
    id: 'kdp-act-2',
    number: '02',
    title: 'Modular Portal Expansion',
    start: 2.7,
    end: 4.75,
    summary:
      'Reproduces the exact PAC ■ NYC Gretel expansion curve: the solid charcoal square springs open to 74% viewport height with razor-sharp 0px corners and 8px gutters, physically pushing KDP and ROOF apart to frame a freshly painted Highveld charcoal tiled roof.',
    cameraSpec: 'Resting square (37px) → steep emphasised bloom to 74% height square with gentle zoom',
    easingSpec: 'Exact PAC ■ NYC cubic-bezier(0.76, 0.00, 0.16, 1.00) caliper expansion',
    shapeSpec: 'Zero-radius architectural aperture strictly equidistant between KDP and ROOF',
    audioSpec: 'Warm bass swell + crisp woodblock click as portal locks open at 3.85s',
    swatches: [
      { name: 'Gallery Linen', hex: '#EBEADD' },
      { name: 'Anthracite Tile', hex: '#282E36' },
      { name: 'Highveld Gold', hex: '#D8B478' },
    ],
  },
  {
    id: 'kdp-act-3',
    number: '03',
    title: 'Full-Bleed Immersion & Spray Macro',
    start: 4.75,
    end: 7.45,
    summary:
      'Accelerates out of the framed square into 100% edge-to-edge cinema—pushing KDP and ROOF off the canvas edges—holding on the sunlit newly coated roof before hard-cutting at 6.15s to a backlit airless spray gun laying matte charcoal coating across corrugated sheets.',
    cameraSpec: 'Steep exponential dive to 100% full-bleed → slow dolly → crisp 6.15s macro hard cut',
    easingSpec: 'High-velocity ease-in-out plunge mirroring PAC ■ NYC’s full-frame stage dive',
    shapeSpec: 'Uninterrupted edge-to-edge architectural & craftsmanship photography',
    audioSpec: 'Deep sub-drop on immersion lock + sharp transient snap on the 6.15s spray cut',
    swatches: [
      { name: 'IBR Steel Charcoal', hex: '#1F242A' },
      { name: 'Backlit Mist', hex: '#E3B980' },
      { name: 'Spray Gun Red', hex: '#A4362C' },
    ],
  },
  {
    id: 'kdp-act-4',
    number: '04',
    title: '4-Tile Asymmetric Roof Showcase',
    start: 7.45,
    end: 11.45,
    summary:
      'Pulls back to a centered square and staggers open 4 exact PAC ■ NYC proportioned windows side-by-side between KDP and ROOF: 1:1 high-pressure hydro-cleaning, 4:5 master roller application, 1:1 micro wet-coat sheen, and 4:5 finished Krugersdorp home—before cascading shut right-to-left.',
    cameraSpec: 'Pull-back → 4-stage left-to-right accordion open → breath hold → reverse cascade close',
    easingSpec: '110ms staggered architectural springs with exact 90:174:55:138 horizontal width rhythm',
    shapeSpec: '4 distinct midline-centered razor apertures (1:1, 4:5, 1:1 micro, 4:5) with 8px gutters',
    audioSpec: '4 ascending tactile clicks on stagger open & 3 descending clicks on cascade close',
    swatches: [
      { name: 'Prep Water Mist', hex: '#DCE5EC' },
      { name: 'Clay Tile Undercoat', hex: '#9D523A' },
      { name: 'Fresh Slate Coat', hex: '#2B3038' },
    ],
  },
  {
    id: 'kdp-act-5',
    number: '05',
    title: 'Charcoal Curtain & Official KDP Outro',
    start: 11.45,
    end: 15.0,
    summary:
      'The reunited ■ square expands smoothly into a deep matte charcoal architectural panel (#14171A), revealing the authentic warm-linen Krugersdorp Painting paint-roller logo, a center-out terracotta rule, and crisp service typography.',
    cameraSpec: 'Center-out charcoal panel expansion → masked logo settle (0.94×→1.00×) → poised hold',
    easingSpec: 'Cubic ease-out architectural settle with center-out hairline draw',
    shapeSpec: 'Official KDP paint-roller PNG (#E1D5CE) centered over deep roof charcoal (#14171A)',
    audioSpec: 'Warm acoustic chord bloom + clean final percussive button',
    swatches: [
      { name: 'Studio Charcoal', hex: '#14171A' },
      { name: 'Official KDP Linen', hex: '#E1D5CE' },
      { name: 'Terracotta Accent', hex: '#C85A32' },
    ],
  },
];

export function getActiveKdpAct(time: number): ActDefinition {
  const t = ((time % KDP_DURATION) + KDP_DURATION) % KDP_DURATION;
  return KDP_ACTS.find((a) => t >= a.start && t < a.end) ?? KDP_ACTS[KDP_ACTS.length - 1];
}
