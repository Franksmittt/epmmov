import { ActDefinition } from './timeline';

export const KDP_SPLIT_DURATION = 15.0; // 15.00s crisp commercial split-screen bento reel
export const KDP_SPLIT_FPS = 60;
export const KDP_SPLIT_TOTAL_FRAMES = Math.round(KDP_SPLIT_DURATION * KDP_SPLIT_FPS);

export const KDP_SPLIT_REFERENCE_URL =
  '/assets/aistudio/502af7f2e067bbbcc182c52606c26b32_a5b857ee.mp4';

// ---------------------------------------------------------------------------
// STUDY 62 — PART 1: EXTERIOR HOUSE & ROOF PAINTING (15.00s, 16:9)
// Mirrors 0:00 - 0:12 + signature finale of the Envato Split-Screen Intro
// ---------------------------------------------------------------------------
export const KDP_SPLIT_PART1_ACTS: ActDefinition[] = [
  {
    id: 'kdps1-act-1',
    number: '01',
    title: 'Elastic Split Intro · Krugersdorp Painting',
    start: 0.0,
    end: 2.7,
    summary:
      'Opens on a full-bleed sunlit Krugersdorp exterior photo with animated toggle switch and pill chips, then elastically compresses as a freshly coated charcoal roof card slides up and a coral-pink KRUGERSDORP PAINTING card snaps in from bottom-right.',
    cameraSpec: 'Static charcoal matte stage with elastic card-compression physics (zero hard cuts).',
    easingSpec: 'Quintic elastic split-screen compression + diagonal ↗ arrow slide + toggle dot glide.',
    shapeSpec: 'Rounded 24px bento cards, animated white toggle switch, thin outline pill chips, squircle corner badge.',
    audioSpec: '122 BPM bright electronic pop chord swell, crisp snap on split, and warm sub-bass drop.',
    swatches: [
      { name: 'Stage Charcoal', hex: '#1E1E20' },
      { name: 'Coral Accent', hex: '#F577A8' },
      { name: 'Mint Accent', hex: '#6AE1B4' },
      { name: 'Indigo Accent', hex: '#4E3BC9' },
    ],
  },
  {
    id: 'kdps1-act-2',
    number: '02',
    title: 'Exterior & Roof Coating · UV-Rated',
    start: 2.7,
    end: 5.6,
    summary:
      'Glides horizontally into an IBR roof detail strip above a wide mint EXTERIOR & ROOF COATING card before a vertical paint-roller craftsmanship card enters from right and an indigo UV-RATED card drops in above it.',
    cameraSpec: 'Smooth horizontal camera pan transitioning directly into elastic 3-card asymmetric compression.',
    easingSpec: 'Expo-out horizontal conveyor glide + two-stage right-column squeeze.',
    shapeSpec: 'Wide mint typography card, vertical roller photo crop, indigo pill card, corner icon squircle.',
    audioSpec: 'Syncopated future-bass pluck arpeggio + airy whoosh across horizontal pan.',
    swatches: [
      { name: 'Mint Accent', hex: '#6AE1B4' },
      { name: 'Indigo Accent', hex: '#4E3BC9' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Slate Roof', hex: '#2D343C' },
    ],
  },
  {
    id: 'kdps1-act-3',
    number: '03',
    title: '3-Column Rhythmic Prep · Seal · Coat',
    start: 5.6,
    end: 8.3,
    summary:
      'Three tall vertical photo columns glide into frame—roller craft, tiled roof, and sunlit home—before coral PREP & SEAL drops into column 1 and indigo BUILT TO LAST rises into column 2 while column 3 pops a crisp ↘ arrow.',
    cameraSpec: 'Full-width 3-column bento layout with opposing top/bottom vertical card pushes.',
    easingSpec: 'Staggered column slide-in + opposing elastic vertical compression on beat.',
    shapeSpec: '3-column rounded photo triptych, coral & indigo service blocks, geometric ↘ arrow.',
    audioSpec: 'Punchy four-on-the-floor kick + crisp hi-hat shuffle + chord stab.',
    swatches: [
      { name: 'Coral Accent', hex: '#F577A8' },
      { name: 'Indigo Accent', hex: '#4E3BC9' },
      { name: 'Stage Charcoal', hex: '#1E1E20' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdps1-act-4',
    number: '04',
    title: 'Hero Pan → 2×2 Service Proof Bento',
    start: 8.3,
    end: 11.8,
    summary:
      'Pans smoothly onto a full-width sunlit home hero tagged NOORDHEUWEL & RANGEVIEW, then morphs into a crisp 2×2 bento highlighting TILED & IBR ROOFS alongside DIRECT OWNER SUPERVISION managed by Rico.',
    cameraSpec: 'Horizontal showcase pan resolving into an asymmetric 4-card editorial bento.',
    easingSpec: 'Smooth expo-out pan + elastic 4-quadrant split choreography.',
    shapeSpec: 'Mint & coral split cards, toggle switch, West Rand suburb chips, crisp photo crops.',
    audioSpec: 'Uplifting chord lift + crisp rimshot snap on quadrant lock.',
    swatches: [
      { name: 'Mint Accent', hex: '#6AE1B4' },
      { name: 'Coral Accent', hex: '#F577A8' },
      { name: 'Stage Charcoal', hex: '#1E1E20' },
      { name: 'Sky Daylight', hex: '#3B95D6' },
    ],
  },
  {
    id: 'kdps1-act-5',
    number: '05',
    title: 'Signature Outro Bento · Free Site Quotes',
    start: 11.8,
    end: KDP_SPLIT_DURATION,
    summary:
      'Concludes on the iconic 4-card finale grid: coral FREE SITE QUOTES + roller photo on the left, paired with a wide exterior showcase and a wide indigo KRUGERSDORP PAINTING · 076 471 9933 CTA card on the right.',
    cameraSpec: 'Final horizontal glide locking cleanly into a 2.4s readable contact hold.',
    easingSpec: 'Expo-out grid settle + masked upward kinetic CTA reveal + subtle badge pulse.',
    shapeSpec: '4-card finale bento, diagonal ↗ arrow, phone & domain pill chips, indigo CTA block.',
    audioSpec: 'Resolved major-7th electronic chord ring-out with clean tail.',
    swatches: [
      { name: 'Indigo Accent', hex: '#4E3BC9' },
      { name: 'Coral Accent', hex: '#F577A8' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Stage Charcoal', hex: '#1E1E20' },
    ],
  },
];

// ---------------------------------------------------------------------------
// STUDY 63 — PART 2: ESTATES, COMPLEXES & VACANT NEW BUILDS (15.00s, 16:9)
// Mirrors 0:12 - 0:24 of the Envato Split-Screen Minimal Slideshow
// ---------------------------------------------------------------------------
export const KDP_SPLIT_PART2_ACTS: ActDefinition[] = [
  {
    id: 'kdps2-act-1',
    number: '01',
    title: 'Estates & Complexes Split Opener',
    start: 0.0,
    end: 2.8,
    summary:
      'Opens on the asymmetric 3-card hero layout: a large sunlit West Rand security estate photo on the left paired with coral ESTATES & COMPLEXES (Body Corporates & HOAs) and an exterior showcase card with ↘ arrow on the right.',
    cameraSpec: 'Clean asymmetric 2-column split with subtle Ken Burns architectural drift.',
    easingSpec: 'Elastic entrance from center gutters + staggered line-mask headline reveal.',
    shapeSpec: 'Large rounded estate showcase, coral service block, crisp ↘ arrow, pill chip.',
    audioSpec: '122 BPM bright electronic pop groove + crisp clap on block lock.',
    swatches: [
      { name: 'Stage Charcoal', hex: '#1E1E20' },
      { name: 'Coral Accent', hex: '#F577A8' },
      { name: 'Indigo Accent', hex: '#4E3BC9' },
      { name: 'Mint Accent', hex: '#6AE1B4' },
    ],
  },
  {
    id: 'kdps2-act-2',
    number: '02',
    title: 'Dual-Row Conveyor · Phased & Vacant',
    start: 2.8,
    end: 5.6,
    summary:
      'Opposing dual-row conveyor belts glide smoothly across the canvas: indigo PHASED + Featherbrooke & Avianto estate banner moving right, over an empty new-build interior + mint VACANT UNITS moving left.',
    cameraSpec: 'Opposing two-track horizontal conveyor glide matching 0:13–0:15 of reference.',
    easingSpec: 'Continuous quintic counter-slide + animated toggle switch activation.',
    shapeSpec: 'Indigo & mint square blocks, wide rounded photo strips, suburb pill chips.',
    audioSpec: 'Driving future-bass plucks + airy stereo sweep across opposing tracks.',
    swatches: [
      { name: 'Indigo Accent', hex: '#4E3BC9' },
      { name: 'Mint Accent', hex: '#6AE1B4' },
      { name: 'Stage Charcoal', hex: '#1E1E20' },
      { name: 'Warm Plaster', hex: '#E8E2D5' },
    ],
  },
  {
    id: 'kdps2-act-3',
    number: '03',
    title: 'Vacant Units & New Builds Banner',
    start: 5.6,
    end: 8.6,
    summary:
      'Staggered indigo NEW BUILDS and mint EMPTY RENTALS cards transition vertically into a full-width estate header with ↗ arrow over an empty interior photo and coral VACANT UNITS & NEW BUILDS (Empty Homes Only) block.',
    cameraSpec: 'Vertical kinetic transition locking into classic top-banner + split-bottom bento.',
    easingSpec: 'Expo-out vertical cascade + elastic bottom-right card reveal.',
    shapeSpec: 'Wide banner with ↗ arrow, vacant interior crop, coral headline block + corner squircle.',
    audioSpec: 'Energetic beat build + crisp snare hit on banner lock.',
    swatches: [
      { name: 'Coral Accent', hex: '#F577A8' },
      { name: 'Indigo Accent', hex: '#4E3BC9' },
      { name: 'Mint Accent', hex: '#6AE1B4' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdps2-act-4',
    number: '04',
    title: '5-Panel Gallery · Clean Finish & On Schedule',
    start: 8.6,
    end: 11.8,
    summary:
      'Mirrors the iconic 5-panel gallery frame: a large centerpiece vacant new-build interior framed by stacked side tiles featuring mint CLEAN FINISH on the lower left and coral ON SCHEDULE on the upper right.',
    cameraSpec: 'Balanced 3-column 5-card gallery with symmetric lateral spring expansion.',
    easingSpec: 'Outward symmetric column reveal + smooth inner photo zoom.',
    shapeSpec: 'Hero center card, 4 flanking rounded tiles, bold single-concept badges.',
    audioSpec: 'Bright arpeggiated synth lift + crisp rhythmic hi-hats.',
    swatches: [
      { name: 'Mint Accent', hex: '#6AE1B4' },
      { name: 'Coral Accent', hex: '#F577A8' },
      { name: 'Stage Charcoal', hex: '#1E1E20' },
      { name: 'Alabaster Wall', hex: '#EFECE6' },
    ],
  },
  {
    id: 'kdps2-act-5',
    number: '05',
    title: 'Signature Outro · Book a Site Visit',
    start: 11.8,
    end: KDP_SPLIT_DURATION,
    summary:
      'Glides into the 4-card finale bento: coral OWNER MANAGED (By Rico) over a crisp interior on the left, paired with a sunlit estate hero and a wide indigo BOOK A SITE VISIT · 076 471 9933 CTA block on the right.',
    cameraSpec: 'Final horizontal pan settling into a clean 2.4s conversion hold.',
    easingSpec: 'Expo-out grid settle + kinetic CTA rise + white corner squircle pop.',
    shapeSpec: '4-card outro grid, ↗ arrow, direct phone & website chips, indigo CTA card.',
    audioSpec: 'Warm resolved electronic pop outro chord decay.',
    swatches: [
      { name: 'Indigo Accent', hex: '#4E3BC9' },
      { name: 'Coral Accent', hex: '#F577A8' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Stage Charcoal', hex: '#1E1E20' },
    ],
  },
];

export interface KdpSplitLayerFlags {
  photography: boolean;
  colorBlocksAndTypography: boolean;
  uiAccents: boolean; // Toggle switches, pill chips, arrows, corner squircle badges
  subtleMotionGrade: boolean; // Soft photo vignette & gentle daylight lift
}

export const DEFAULT_KDP_SPLIT_LAYERS: KdpSplitLayerFlags = {
  photography: true,
  colorBlocksAndTypography: true,
  uiAccents: true,
  subtleMotionGrade: true,
};

export interface KdpSplitCustomCopy {
  brandLine1: string;
  brandLine2: string;
  pillTag1: string;
  pillTag2: string;
  heroTitle1: string;
  heroTitle2: string;
  heroSubtitle: string;
  badgeTop: string;
  badgeMid1: string;
  badgeMid2: string;
  gridTitle1: string;
  gridTitle2: string;
  gridSub: string;
  ctaTitle1: string;
  ctaTitle2: string;
  ctaSub: string;
  phoneNumber: string;
  website: string;
  bgHex: string;
  accentPinkHex: string;
  accentMintHex: string;
  accentIndigoHex: string;
}

export const DEFAULT_KDP_SPLIT_PART1_COPY: KdpSplitCustomCopy = {
  brandLine1: 'KRUGERSDORP',
  brandLine2: 'PAINTING',
  pillTag1: 'KRUGERSDORP',
  pillTag2: 'WEST RAND',
  heroTitle1: 'EXTERIOR &',
  heroTitle2: 'ROOF COATING',
  heroSubtitle: 'TILES · IBR · FACADES · WALLS',
  badgeTop: 'UV-Rated',
  badgeMid1: 'Prep & Seal',
  badgeMid2: 'Built to Last',
  gridTitle1: 'TILED & IBR',
  gridTitle2: 'ROOFS',
  gridSub: 'DIRECT OWNER SUPERVISION',
  ctaTitle1: 'FREE SITE',
  ctaTitle2: 'QUOTES',
  ctaSub: 'CALL OR WHATSAPP 076 471 9933',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  bgHex: '#1E1E20',
  accentPinkHex: '#F577A8',
  accentMintHex: '#6AE1B4',
  accentIndigoHex: '#4E3BC9',
};

export const DEFAULT_KDP_SPLIT_PART2_COPY: KdpSplitCustomCopy = {
  brandLine1: 'ESTATES &',
  brandLine2: 'COMPLEXES',
  pillTag1: 'FEATHERBROOKE',
  pillTag2: 'NOORDHEUWEL',
  heroTitle1: 'VACANT UNITS',
  heroTitle2: '& NEW BUILDS',
  heroSubtitle: 'EMPTY HOMES ONLY · ZERO MESS',
  badgeTop: 'Phased',
  badgeMid1: 'Clean Finish',
  badgeMid2: 'On Schedule',
  gridTitle1: 'BODY CORPS',
  gridTitle2: '& HOAS',
  gridSub: 'OWNER-MANAGED BY RICO',
  ctaTitle1: 'BOOK A SITE',
  ctaTitle2: 'VISIT TODAY',
  ctaSub: 'KRUGERSDORP PAINTING · 076 471 9933',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  bgHex: '#1E1E20',
  accentPinkHex: '#F577A8',
  accentMintHex: '#6AE1B4',
  accentIndigoHex: '#4E3BC9',
};

export function getActiveKdpSplitPart1Act(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;
  for (let i = KDP_SPLIT_PART1_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_SPLIT_PART1_ACTS[i].start) return KDP_SPLIT_PART1_ACTS[i];
  }
  return KDP_SPLIT_PART1_ACTS[0];
}

export function getActiveKdpSplitPart2Act(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;
  for (let i = KDP_SPLIT_PART2_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_SPLIT_PART2_ACTS[i].start) return KDP_SPLIT_PART2_ACTS[i];
  }
  return KDP_SPLIT_PART2_ACTS[0];
}

// ---------------------------------------------------------------------------
// STUDIES 64 & 65 — NATIVE 4:5 VERTICAL BENTO ADAPTATIONS (1080×1350 / 720×900)
// Re-architected vertical split-screen bento choreography (zero cropping!)
// ---------------------------------------------------------------------------
export const KDP_SPLIT_4X5_PART1_ACTS: ActDefinition[] = KDP_SPLIT_PART1_ACTS.map((act, idx) => ({
  ...act,
  id: `kdps1v-act-${idx + 1}`,
  cameraSpec: `4:5 vertical portrait bento architecture — ${act.cameraSpec}`,
}));

export const KDP_SPLIT_4X5_PART2_ACTS: ActDefinition[] = KDP_SPLIT_PART2_ACTS.map((act, idx) => ({
  ...act,
  id: `kdps2v-act-${idx + 1}`,
  cameraSpec: `4:5 vertical portrait bento architecture — ${act.cameraSpec}`,
}));

export function getActiveKdpSplit4x5Part1Act(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;
  for (let i = KDP_SPLIT_4X5_PART1_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_SPLIT_4X5_PART1_ACTS[i].start) return KDP_SPLIT_4X5_PART1_ACTS[i];
  }
  return KDP_SPLIT_4X5_PART1_ACTS[0];
}

export function getActiveKdpSplit4x5Part2Act(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;
  for (let i = KDP_SPLIT_4X5_PART2_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_SPLIT_4X5_PART2_ACTS[i].start) return KDP_SPLIT_4X5_PART2_ACTS[i];
  }
  return KDP_SPLIT_4X5_PART2_ACTS[0];
}

