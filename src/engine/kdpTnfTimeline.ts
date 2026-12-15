import { ActDefinition } from './timeline';

export const KDP_TNF_FPS = 60;
export const KDP_TNF_DURATION = 15.0;
export const KDP_TNF_TOTAL_FRAMES = Math.round(KDP_TNF_DURATION * KDP_TNF_FPS);

export const KDP_TNF_THERMO_REFERENCE_URL =
  '/assets/aistudio/07f6b8d495c15fe8d339c21255b86b35_bf997e88.mp4';
export const KDP_TNF_NUPTSE_REFERENCE_URL =
  '/assets/aistudio/d1dd0fad6df9c22a790f8397339f9a72__1__7688d15d.mp4';

export type KdpTnfMode = 'thermo' | 'nuptse';

// ---------------------------------------------------------------------------
// CLIP 1 — SPLIT-PULSE 01 (Thermoball Reference) · 15.00s
// Focus: Exterior House Painting, Pressure Wash Prep & Waterproofing
// ---------------------------------------------------------------------------
export const KDP_TNF_THERMO_ACTS: ActDefinition[] = [
  {
    id: 'kdptnf1-act-1',
    number: '01',
    title: '50/50 Split-World → Sliding Strip Collage → "EXTERIOR."',
    start: 0.0,
    end: 2.94,
    summary:
      'Opens with a crisp 50/50 vertical split contrasting a sunlit Krugersdorp architectural facade against fresh roller texture, snaps through a fast 3-band offset sliding collage on the riser whoosh, and slams to textured matte charcoal-black for the bold Swiss statement card: "EXTERIOR."',
    cameraSpec: '50/50 vertical split → 3-band sliding offset collage → dead-center blackout title.',
    easingSpec: 'Hard beat-locked snaps + directional strip slide on the opening impact.',
    shapeSpec: 'Zero-radius razor architectural masks on mottled matte charcoal (#0B0B0D).',
    audioSpec: '132 BPM dark kinetic trap riser into sub-bass drop on "EXTERIOR."',
    swatches: [
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Highveld Sky', hex: '#7C8FA6' },
      { name: 'Slate Trim', hex: '#232830' },
    ],
  },
  {
    id: 'kdptnf1-act-2',
    number: '02',
    title: 'Framed Strip Hero Cuts → "WATERPROOF."',
    start: 2.94,
    end: 5.94,
    summary:
      'Locks into the signature 3-band letterboxed editorial framing — thin sky/roof strip on top, thin masonry strip on bottom, dominant centered hero band pulsing on every beat across freshly painted homes, master painter Rico, pressure wash prep, and roller craft — before snapping to "WATERPROOF."',
    cameraSpec: '3-band top/bottom strip framing (13%/74%/13%) → hard cut to blackout card.',
    easingSpec: 'Exact beat-locked cuts (2.94s, 3.44s, 3.84s, 4.27s) with micro punch-in settle.',
    shapeSpec: 'Crisp top & bottom contextual texture strips framing full-width architectural heroes.',
    audioSpec: 'Punchy 808 bounce + crisp snare hits synchronized to every cut.',
    swatches: [
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Chalk White', hex: '#F3F4F6' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Roof Charcoal', hex: '#2D343E' },
    ],
  },
  {
    id: 'kdptnf1-act-3',
    number: '03',
    title: 'Full-Bleed Strobe Match Cuts & Double-Time Zoom Climax',
    start: 5.94,
    end: 10.71,
    summary:
      'Breaks full-bleed across the entire frame with alternating editorial match cuts contrasting completed Krugersdorp exteriors, owner-managed craftsmanship, and waterproofed rooflines — accelerating into double-time 0.37s cuts with progressive scale zoom-ins.',
    cameraSpec: 'Full-bleed beat-locked montage with progressive punch-in zoom (1.00× → 1.24×).',
    easingSpec: 'Half-bar editorial beats shifting into rapid double-time climax cuts at 8.48s.',
    shapeSpec: 'Edge-to-edge full-bleed photography with crisp micro-contrast grading.',
    audioSpec: 'Heavy trap sub-bass glide + double-time hi-hat roll driving the climax.',
    swatches: [
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Architectural White', hex: '#FFFFFF' },
      { name: 'Highveld Blue', hex: '#2563EB' },
      { name: 'Graphite Slate', hex: '#1E242D' },
    ],
  },
  {
    id: 'kdptnf1-act-4',
    number: '04',
    title: '"FLAWLESS." → 4-Tile Staggered Dark Grid Snap',
    start: 10.71,
    end: 12.75,
    summary:
      'Drops cleanly to matte charcoal-black for the bold third statement card "FLAWLESS.", then snaps four razor-sharp rectangular photo tiles sequentially across a staggered 4-column dark grid matrix before clearing instantly to void.',
    cameraSpec: 'Centered Swiss blackout card → staggered 4-tile dark matrix snap-out.',
    easingSpec: 'Exact 0.13s rhythmic tile flashes (12.04s, 12.18s, 12.31s, 12.45s).',
    shapeSpec: '4 crisp offset rectangular apertures floating on textured charcoal-black.',
    audioSpec: 'Staccato snare rim ticks matching each tile flash into silence.',
    swatches: [
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Stone Grey', hex: '#9CA3AF' },
      { name: 'Deep Slate', hex: '#181B20' },
    ],
  },
  {
    id: 'kdptnf1-act-5',
    number: '05',
    title: 'Dual-Column Editorial End-Card · Krugersdorp Painting',
    start: 12.75,
    end: KDP_TNF_DURATION,
    summary:
      'Resolves on the unmistakable dual-column matte-black editorial lockup: bold stacked white services on the left ("EXTERIOR. / ROOFING. / WATERPROOFING.") paired with the architectural Krugersdorp Painting + 3-arc dome/roller emblem on the right, anchored by 076 471 9933 & krugersdorppainting.co.za.',
    cameraSpec: 'Locked dead-still dual-column Swiss brand sign-off with clean fade tail.',
    easingSpec: '1-frame crisp editorial snap-in → dead-still readable hold → gentle fade out.',
    shapeSpec: 'Left stacked sans-serif tagline + right wordmark & 3-arc architectural emblem.',
    audioSpec: 'Deep resonant 808 decay & crisp air tail.',
    swatches: [
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Silver Micro', hex: '#A1A1AA' },
      { name: 'Deep Obsidian', hex: '#050506' },
    ],
  },
];

// ---------------------------------------------------------------------------
// CLIP 2 — COBALT PILLAR 02 (Nuptse Reference) · 15.00s
// Focus: Tiled & IBR Roof Coating, Estates, Body Corporates & Vacant New Builds
// ---------------------------------------------------------------------------
export const KDP_TNF_NUPTSE_ACTS: ActDefinition[] = [
  {
    id: 'kdptnf2-act-1',
    number: '01',
    title: 'Narrow Pillar Reveal → 50/50 Cobalt Brick Split → "ROOFING."',
    start: 0.0,
    end: 2.77,
    summary:
      'Slices open a single tall narrow rectangular portal on textured charcoal revealing a crisp roof ridge against blue sky, expands into a full-height 50/50 split pairing West Rand rooftops with a freshly painted cobalt-blue masonry brick wall, and snaps to "ROOFING."',
    cameraSpec: 'Left-of-center vertical aperture → 50/50 full-height split → blackout card.',
    easingSpec: 'Crisp architectural shutter expansion at 0.87s → hard snap at 1.87s.',
    shapeSpec: 'Narrow vertical slit aperture expanding into crisp 50/50 dual-world frame.',
    audioSpec: '118 BPM moody atmospheric riser → deep sub-bass drop on "ROOFING."',
    swatches: [
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Cobalt Blue', hex: '#1546B5' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Concrete Mist', hex: '#D1D5DB' },
    ],
  },
  {
    id: 'kdptnf2-act-2',
    number: '02',
    title: '3-Row Horizontal Band Collage → "ESTATES."',
    start: 2.77,
    end: 4.87,
    summary:
      'Constructs the iconic 3-row horizontal split-background collage — Highveld sky & roof peaks on top, vivid cobalt corrugated IBR roof sheeting across the middle band, and freshly coated estate walls along the bottom — snapping on the groove into "ESTATES."',
    cameraSpec: '3-row horizontal collage (22% / 52% / 26%) pulsing on beats → blackout card.',
    easingSpec: 'Hard beat-synced band swaps at 2.77s, 3.17s, and 3.67s.',
    shapeSpec: 'Horizontal three-zone parallax slice anchored by vibrant cobalt IBR ribs.',
    audioSpec: 'Deep moody drill/trap groove with crisp metallic rim accents.',
    swatches: [
      { name: 'Cobalt Blue', hex: '#1546B5' },
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Estate Sand', hex: '#C7BDAE' },
    ],
  },
  {
    id: 'kdptnf2-act-3',
    number: '03',
    title: 'Cobalt & Black Color-Block Pillars + Center Hero Column',
    start: 4.87,
    end: 7.51,
    summary:
      'Frames a razor-sharp centered vertical column (master painter Rico, luxury West Rand complexes, and vacant new-build interiors) between bold solid Cobalt Blue (#1546B5) and Matte Black (#0B0B0D) geometric color blocks, flipping from horizontal flank splits to asymmetric left-black/right-cobalt pillars.',
    cameraSpec: 'Centered vertical column flanked by solid cobalt & matte-black geometric blocks.',
    easingSpec: 'Beat-locked flank polarity flips (4.87s, 5.11s, 5.31s, 6.11s, 6.64s).',
    shapeSpec: 'Solid architectural Cobalt Blue color blocks + high-contrast center portrait column.',
    audioSpec: 'Syncopated 808 bassline + crisp hi-hat triplets on flank switches.',
    swatches: [
      { name: 'Cobalt Blue', hex: '#1546B5' },
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Slate Shadow', hex: '#1C222B' },
    ],
  },
  {
    id: 'kdptnf2-act-4',
    number: '04',
    title: 'Extreme Roof Coating Macro Punch-In & Climax Cuts',
    start: 7.51,
    end: 10.88,
    summary:
      'Punches full-bleed into an extreme macro close-up of gleaming satin-coated concrete roof tiles and corrugated IBR ribs, accelerating through rapid beat-locked cuts of West Rand estates, vacant new builds, and Rico on site before snapping to "FOREVER."',
    cameraSpec: 'Extreme macro texture punch-in → rapid climax montage → blackout card.',
    easingSpec: 'Tactile macro zoom (7.51s–8.51s) → 4 rapid climax hits → blackout at 9.61s.',
    shapeSpec: 'Full-bleed architectural surface textures + stark white Swiss typography.',
    audioSpec: 'Sub-bass swell + rapid climax percussion hits into blackout.',
    swatches: [
      { name: 'Roof Satin Charcoal', hex: '#28313D' },
      { name: 'Cobalt Blue', hex: '#1546B5' },
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdptnf2-act-5',
    number: '05',
    title: '2-Tile Diagonal Scatter → Dual-Column Krugersdorp Painting Lockup',
    start: 10.88,
    end: KDP_TNF_DURATION,
    summary:
      'Flashes the signature 2-tile diagonal offset collage (tall roof ridge tile top-left-center + tall cobalt brick tile bottom-right-center) over dark charcoal before resolving cleanly onto the dual-column Krugersdorp Painting editorial lockup ("ESTATES. / NEW BUILDS. / OWNER-RUN.").',
    cameraSpec: '2-tile diagonal offset flash (10.88s–11.85s) → locked dual-column outro.',
    easingSpec: 'Crisp rhythmic tile flashes → dead-still dual-column brand lockup.',
    shapeSpec: 'Offset twin vertical portals → stacked tagline + architectural brand mark.',
    audioSpec: 'Two-hit percussion echo into warm dark chord tail.',
    swatches: [
      { name: 'Matte Charcoal', hex: '#0B0B0D' },
      { name: 'Cobalt Blue', hex: '#1546B5' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Deep Obsidian', hex: '#050506' },
    ],
  },
];

export const KDP_TNF_THERMO_4X5_ACTS: ActDefinition[] = KDP_TNF_THERMO_ACTS.map((act, idx) => ({
  ...act,
  id: `kdptnf1v-act-${idx + 1}`,
  cameraSpec: `Native 4:5 portrait re-architecture — ${act.cameraSpec}`,
}));

export const KDP_TNF_NUPTSE_4X5_ACTS: ActDefinition[] = KDP_TNF_NUPTSE_ACTS.map((act, idx) => ({
  ...act,
  id: `kdptnf2v-act-${idx + 1}`,
  cameraSpec: `Native 4:5 portrait re-architecture — ${act.cameraSpec}`,
}));

export interface KdpTnfLayerFlags {
  photography: boolean;
  swissInterstitials: boolean;
  colorBlocksAndStrips: boolean;
  matteCharcoalGrain: boolean;
}

export const DEFAULT_KDP_TNF_LAYERS: KdpTnfLayerFlags = {
  photography: true,
  swissInterstitials: true,
  colorBlocksAndStrips: true,
  matteCharcoalGrain: true,
};

export interface KdpTnfCustomCopy {
  word1: string;
  word2: string;
  word3: string;
  outroLeftLine1: string;
  outroLeftLine2: string;
  outroLeftLine3: string;
  brandLine1: string;
  brandLine2: string;
  phoneNumber: string;
  website: string;
  accentCobaltHex: string;
  charcoalBgHex: string;
}

export const DEFAULT_KDP_TNF_THERMO_COPY: KdpTnfCustomCopy = {
  word1: 'EXTERIOR.',
  word2: 'WATERPROOF.',
  word3: 'FLAWLESS.',
  outroLeftLine1: 'EXTERIOR.',
  outroLeftLine2: 'ROOFING.',
  outroLeftLine3: 'WATERPROOFING.',
  brandLine1: 'KRUGERSDORP',
  brandLine2: 'PAINTING',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  accentCobaltHex: '#1546B5',
  charcoalBgHex: '#0B0B0D',
};

export const DEFAULT_KDP_TNF_NUPTSE_COPY: KdpTnfCustomCopy = {
  word1: 'ROOFING.',
  word2: 'ESTATES.',
  word3: 'FOREVER.',
  outroLeftLine1: 'ESTATES.',
  outroLeftLine2: 'NEW BUILDS.',
  outroLeftLine3: 'OWNER-RUN.',
  brandLine1: 'KRUGERSDORP',
  brandLine2: 'PAINTING',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  accentCobaltHex: '#1546B5',
  charcoalBgHex: '#0B0B0D',
};

function resolveAct(acts: ActDefinition[], timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_TNF_DURATION) + KDP_TNF_DURATION) % KDP_TNF_DURATION;
  for (let i = acts.length - 1; i >= 0; i--) {
    if (t >= acts[i].start) return acts[i];
  }
  return acts[0];
}

export const getActiveKdpTnfThermo9x16Act = (t: number) => resolveAct(KDP_TNF_THERMO_ACTS, t);
export const getActiveKdpTnfNuptse9x16Act = (t: number) => resolveAct(KDP_TNF_NUPTSE_ACTS, t);
export const getActiveKdpTnfThermo4x5Act = (t: number) => resolveAct(KDP_TNF_THERMO_4X5_ACTS, t);
export const getActiveKdpTnfNuptse4x5Act = (t: number) => resolveAct(KDP_TNF_NUPTSE_4X5_ACTS, t);
