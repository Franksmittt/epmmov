import { ActDefinition, TARGET_FPS } from './timeline';

export const KDP_NUPTSE_DURATION = 15.0;
export const KDP_NUPTSE_TOTAL_FRAMES = Math.round(KDP_NUPTSE_DURATION * TARGET_FPS); // 900 frames @ 60fps
export const KDP_NUPTSE_BPM = 120;

export interface KdpNuptseLayerFlags {
  gridSlices: boolean;
  titleCards: boolean;
  colorBlocks: boolean;
  photoPlates: boolean;
  charcoalGrain: boolean;
  checkerboardCascade: boolean;
  outroLockup: boolean;
}

export const DEFAULT_KDP_NUPTSE_LAYERS: KdpNuptseLayerFlags = {
  gridSlices: true,
  titleCards: true,
  colorBlocks: true,
  photoPlates: true,
  charcoalGrain: true,
  checkerboardCascade: true,
  outroLockup: true,
};

export interface KdpNuptseCustomCopy {
  cardOne: string;
  cardTwo: string;
  cardThree: string;
  outroSloganTop: string;
  outroSloganMid: string;
  outroSloganBot: string;
  outroBrand: string;
  darkHex: string;
  accentHex: string;
  lightHex: string;
}

export const DEFAULT_KDP_NUPTSE_COPY: KdpNuptseCustomCopy = {
  cardOne: 'SEALED.',
  cardTwo: 'PROTECTED.',
  cardThree: 'FOREVER.',
  outroSloganTop: 'ROOF',
  outroSloganMid: 'PAINTING',
  outroSloganBot: 'BUILT TO LAST.',
  outroBrand: 'KRUGERSDORP PAINTING',
  darkHex: '#0E1012',
  accentHex: '#C85A32',
  lightHex: '#F4F3EE',
};

export const KDP_NUPTSE_ACTS: ActDefinition[] = [
  {
    id: 'kdpn-act-1',
    number: '01',
    title: '4-Column Modular Grid Opener',
    start: 0.0,
    end: 1.87,
    summary:
      'Exact 4-column × 4-row vertical architecture: opens on mottled roof charcoal (#0E1012), snaps open a single weathered-roof slot (0.13s), snaps a freshly painted matte charcoal roof beside it (0.50s), expands 3 full-height vertical columns (0.87s), and locks edge-to-edge across all 4 columns (1.37s).',
    cameraSpec: '4 hard rhythmic grid pops (0.13s → 0.50s → 0.87s → 1.37s) on strict 25% column seams',
    easingSpec: 'Zero-ease architectural hard cuts synced to crisp mechanical percussion snaps',
    shapeSpec: 'Strict 4×4 modular aperture grid over organic matte charcoal grain canvas',
    audioSpec: 'Atmospheric ambient swell + 4 tight percussive snaps into the 1.87s sub-drop',
    swatches: [
      { name: 'Mottled Charcoal', hex: '#0E1012' },
      { name: 'Weathered Terracotta', hex: '#A4644B' },
      { name: 'Fresh Anthracite', hex: '#282E36' },
    ],
  },
  {
    id: 'kdpn-act-2',
    number: '02',
    title: 'SEALED. & Center-Band Slice',
    start: 1.87,
    end: 3.94,
    summary:
      'Drops onto a stark full-screen charcoal card stamped with bold grotesque SEALED. (1.87s), hard-cuts to a full-bleed Highveld roof craftsman portrait (2.77s), slices a contrasting horizontal center-band punch-in across rows 2–3 (3.17s), then blacks out top and bottom bands for an 8-frame punctuation hit (3.67s).',
    cameraSpec: 'Full title card → full-bleed wide → horizontal 50% band cut-in → isolated center strip',
    easingSpec: 'Frame-accurate hard cuts mirroring The North Face Nuptse 3-beat horizontal rhythm',
    shapeSpec: 'Horizontal band mask (y: 25%–75%) carving clean Swiss typography & photographic layers',
    audioSpec: 'Deep 808 bass drop at 1.90s + punchy kick/snare hits on 2.77s, 3.17s & 3.67s',
    swatches: [
      { name: 'Studio Ink', hex: '#0E1012' },
      { name: 'Pure Swiss White', hex: '#F7F7F7' },
      { name: 'Highveld Gold', hex: '#D8B478' },
    ],
  },
  {
    id: 'kdpn-act-3',
    number: '03',
    title: 'PROTECTED. & Color-Block Pillar',
    start: 3.94,
    end: 7.11,
    summary:
      'Cuts to PROTECTED. (3.94s), snaps in a lower half split with solid Highveld Terracotta (#C85A32) and hydro-wash preparation (4.87s), frames a central vertical roller-craft hero pillar between alternating terracotta and charcoal side columns (5.11s), flips sidebar polarity (6.11s), and snaps into a full-width horizon split (6.64s).',
    cameraSpec: 'Lower-half reveal → centered 50% vertical pillar → left/right color polarity flip → horizon split',
    easingSpec: 'Crisp grid-locked column snaps on every downbeat with subtle 2% photographic drift',
    shapeSpec: '25% flank columns alternating #C85A32 terracotta and #0E1012 charcoal framing 50% hero pillar',
    audioSpec: 'Rolling trap hi-hat pocket + deep sub pulse + sharp snare cracks on column swaps',
    swatches: [
      { name: 'Highveld Terracotta', hex: '#C85A32' },
      { name: 'Roof Charcoal', hex: '#0E1012' },
      { name: 'Hydro-Clean Slate', hex: '#38414C' },
    ],
  },
  {
    id: 'kdpn-act-4',
    number: '04',
    title: 'Tile Sheen Macro & Beat Montage',
    start: 7.11,
    end: 9.61,
    summary:
      'Accelerates into rapid tactile proof: a sky-to-roof horizon cut (7.11s), an extreme full-bleed macro of freshly coated glistening charcoal roof tiles (7.51s), backlit airless IBR spray misting (7.94s), and 4 rapid quarter-bar match cuts (8.51s, 8.78s, 9.01s, 9.31s) cycling hydro-wash, roller finish, spray wand, and restored residence.',
    cameraSpec: 'Full-bleed tile macro → spray-gun punch-in → 4 rapid rhythmic match cuts',
    easingSpec: 'Staccato quarter-beat editorial cuts locked to snare and kick transients',
    shapeSpec: 'Full-bleed tactile macro alternating with horizontal mid-band contrast overlays',
    audioSpec: 'Double-time snare fills & tight bass stabs accelerating toward the 9.61s climax card',
    swatches: [
      { name: 'Wet Acrylic Sheen', hex: '#21262D' },
      { name: 'Sunlit Mist', hex: '#E3B980' },
      { name: 'IBR Steel Grey', hex: '#7A8694' },
    ],
  },
  {
    id: 'kdpn-act-5',
    number: '05',
    title: 'FOREVER. & 4×4 Grid Deconstruction',
    start: 9.61,
    end: 11.54,
    summary:
      'Lands on the third Swiss statement card FOREVER. (9.61s), then detonates into a full 16-cell (4×4) mosaic of roof textures, crisp plaster-white architectural squares (#F4F3EE), and terracotta accent blocks (10.88s) that snap off to charcoal in 5 rapid stepped waves until the screen clears to pure black (11.54s).',
    cameraSpec: 'Full-screen statement hold → 16-cell mosaic flash → 5-wave checkerboard blackout cascade',
    easingSpec: 'Stepped 4-frame (133ms) architectural cell extinction cadence',
    shapeSpec: 'Exact 4×4 checkered grid balancing photography, #F4F3EE white & #C85A32 terracotta blocks',
    audioSpec: 'Heavy bass boom on FOREVER. + 5 descending percussive clicks clearing the grid',
    swatches: [
      { name: 'Plaster White', hex: '#F4F3EE' },
      { name: 'Highveld Terracotta', hex: '#C85A32' },
      { name: 'Mottled Charcoal', hex: '#0E1012' },
    ],
  },
  {
    id: 'kdpn-act-6',
    number: '06',
    title: 'Dual-Column Official KDP Outro',
    start: 11.54,
    end: 15.0,
    summary:
      'Holds a dramatic 0.64s charcoal breath before unveiling the signature split dual-column end card (12.18s): left-aligned stacked manifesto (ROOF / PAINTING / BUILT TO LAST.) balanced cleanly against the official warm-linen Krugersdorp Painting paint-roller logo on the right, fading smoothly to dark charcoal.',
    cameraSpec: '0.64s black breath → crisp dual-column end card hold (12.18s–13.80s) → velvet fade out',
    easingSpec: 'Clean opacity fade-in (180ms) & smooth reverberant fade-out matching reference tail',
    shapeSpec: 'Balanced 2-column horizontal lockup over mottled charcoal grain with official KDP PNG',
    audioSpec: 'Final deep sub impact at 12.00s ringing out into a clean ambient reverb tail',
    swatches: [
      { name: 'Official KDP Linen', hex: '#E1D5CE' },
      { name: 'Mottled Charcoal', hex: '#0E1012' },
      { name: 'Terracotta Rule', hex: '#C85A32' },
    ],
  },
];

export function getActiveKdpNuptseAct(time: number): ActDefinition {
  const t = ((time % KDP_NUPTSE_DURATION) + KDP_NUPTSE_DURATION) % KDP_NUPTSE_DURATION;
  return (
    KDP_NUPTSE_ACTS.find((a) => t >= a.start && t < a.end) ??
    KDP_NUPTSE_ACTS[KDP_NUPTSE_ACTS.length - 1]
  );
}
