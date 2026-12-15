import { ActDefinition } from './timeline';

export const KDP_TRENDY_DURATION = 18.0; // 18.00s crisp high-energy Trendy Mosaic Intro
export const KDP_TRENDY_FPS = 60;
export const KDP_TRENDY_TOTAL_FRAMES = Math.round(KDP_TRENDY_DURATION * KDP_TRENDY_FPS);

export const KDP_TRENDY_REFERENCE_URL =
  '/assets/aistudio/c146aed4c6c6795f780ded0893a69397_d199a0d3.mp4';

// ---------------------------------------------------------------------------
// STUDY 66 (16:9) & STUDY 68 (4:5 VERTICAL)
// PART 1: EXTERIOR HOUSE PAINTING, ROOF COATING & WATERPROOFING
// Mirrors 0:00 – 0:20 + signature Deep-Plum Logo Outro of Trendy Intro
// ---------------------------------------------------------------------------
export const KDP_TRENDY_PART1_ACTS: ActDefinition[] = [
  {
    id: 'kdpt1-act-1',
    number: '01',
    title: 'Void Mosaic Fly-In → Brush Title Intro',
    start: 0.0,
    end: 2.8,
    summary:
      'Opens on deep plum-indigo (#170F30) void as razor-sharp Krugersdorp Painting photos slam in from every edge to build a seamless edge-to-edge wall, then snap-zooms into a moody hero frame with script "Krugersdorp" + tracked "P A I N T I N G".',
    cameraSpec: 'Edge-to-edge zero-gap mosaic assembly snapping into dramatic full-bleed hero.',
    easingSpec: 'Quintic inward tile slam + snap zoom-in + smooth tracked opacity reveal.',
    shapeSpec: 'Seamless full-bleed photographic mosaic tiles, italic brush display title, wide-tracked sublabel.',
    audioSpec: '126 BPM glossy future-bass swell + crisp snap drop on brand lock.',
    swatches: [
      { name: 'Plum Indigo Void', hex: '#170F30' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Neon Magenta', hex: '#FF4F9A' },
      { name: 'Cobalt Sky', hex: '#287BFF' },
    ],
  },
  {
    id: 'kdpt1-act-2',
    number: '02',
    title: 'Cross-Slit → 3×3 Wall → Mixed-Weight Zoom',
    start: 2.8,
    end: 6.4,
    summary:
      'A crisp vertical + horizontal cross-slit opens into a 9-tile mosaic wall before smoothly zooming into the center roof-coating hero as bold-plus-thin "ROOFCOATING" (with hollow stroked echo) locks dead-center.',
    cameraSpec: 'Cross-slit expansion → full mosaic grid → continuous center-cell zoom to 100% full-bleed.',
    easingSpec: 'Expo-out cross slit + quintic zoom-through + sliding hollow-to-solid text mask.',
    shapeSpec: 'Zero-border mosaic wall, EXTRA-BOLD + ULTRA-THIN typography pairing, hollow white stroke ghost.',
    audioSpec: 'Driving future-bass vocal-style pluck hook + punchy four-on-the-floor kick.',
    swatches: [
      { name: 'Roof Charcoal', hex: '#2B323B' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Warm Sunlight', hex: '#F9C74F' },
      { name: 'Plum Indigo Void', hex: '#170F30' },
    ],
  },
  {
    id: 'kdpt1-act-3',
    number: '03',
    title: 'Tracked Thin Frame-In-Mosaic + Kaleidoscope Blur',
    start: 6.4,
    end: 10.6,
    summary:
      'Holds on crisp full-bleed exterior walls with wide-tracked "E X T E R I O R   P R O S", pulls back into a 4-sided photographic mosaic frame ("W A T E R P R O O F I N G"), then hits rapid beat flashes into a vertical kaleidoscope mirror-blur ("P R E P  ·  S E A L  ·  C O A T").',
    cameraSpec: 'Hero pull-back into framed mosaic + beat-synced rapid flashes + kaleidoscope reflection smear.',
    easingSpec: 'Smooth expo pull-back + sharp 0.45s rhythmic beat cuts + horizontal motion-blur sweep.',
    shapeSpec: 'Wide-tracked ultra-thin white capitals, 4-quadrant border mosaic, vertical mirror reflection.',
    audioSpec: 'Syncopated future-bass chord stabs + rising air-sweep across kaleidoscope mirror.',
    swatches: [
      { name: 'Cobalt Sky', hex: '#287BFF' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Slate Sealant', hex: '#52606D' },
      { name: 'Plum Indigo Void', hex: '#170F30' },
    ],
  },
  {
    id: 'kdpt1-act-4',
    number: '04',
    title: 'Mosaic Rosettes + Opposing Photo Ribbons',
    start: 10.6,
    end: 14.4,
    summary:
      'Zooms out across a vibrant mosaic wall stamped with hollow-and-solid "UVSHIELD" flanked by popping 8-petal geometric star-dot rosettes, then glides through opposing multi-track photographic ribbons into a punchy "BUILT TO LAST" split wipe.',
    cameraSpec: 'Continuous mosaic zoom-out → opposing multi-row/column photographic conveyor → wipe cut.',
    easingSpec: 'Quartic zoom-out + elastic rosette pop + opposing continuous ribbon glide.',
    shapeSpec: 'Mixed hollow/solid display word, 8-petal pink/yellow/white star dots, edge-to-edge photo ribbons.',
    audioSpec: 'High-energy beat drop + crisp hi-hat shuffle + stereo ribbon swoosh.',
    swatches: [
      { name: 'Neon Magenta', hex: '#FF4F9A' },
      { name: 'Sunburst Yellow', hex: '#FFD166' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Plum Indigo Void', hex: '#170F30' },
    ],
  },
  {
    id: 'kdpt1-act-5',
    number: '05',
    title: 'RGB Chromatic Flash → Deep-Plum Logo Outro',
    start: 14.4,
    end: KDP_TRENDY_DURATION,
    summary:
      'Fires crisp beat-synced exterior/roof showcase flashes with subtle cyan/magenta RGB chromatic split and tracked "F R E E   S I T E   Q U O T E S", dissolving cleanly onto the signature #170F30 deep-plum Krugersdorp Painting logo & 076 471 9933 endcard.',
    cameraSpec: 'Rapid 0.42s RGB-split montage settling into a clean 2.4s centered brand lockup.',
    easingSpec: 'Sharp beat cuts + chromatic offset snap + smooth scale-in logo settle.',
    shapeSpec: 'RGB split glitch overlay, geometric roof-and-brush emblem, bold wordmark & phone/URL.',
    audioSpec: 'Resolved future-bass major-9th ring-out with clean tail.',
    swatches: [
      { name: 'Plum Indigo Void', hex: '#170F30' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Electric Cyan', hex: '#38BDF8' },
      { name: 'Neon Magenta', hex: '#FF4F9A' },
    ],
  },
];

// ---------------------------------------------------------------------------
// STUDY 67 (16:9) & STUDY 69 (4:5 VERTICAL)
// PART 2: ESTATES, COMPLEXES, BODY CORPORATES & VACANT UNITS / NEW BUILDS ONLY
// Mirrors 0:20 – 0:41 of the Trendy Intro Reference
// ---------------------------------------------------------------------------
export const KDP_TRENDY_PART2_ACTS: ActDefinition[] = [
  {
    id: 'kdpt2-act-1',
    number: '01',
    title: '2×2 Quad Horizon → 3-Band Color/Photo Wipe',
    start: 0.0,
    end: 3.8,
    summary:
      'Opens directly on the iconic edge-to-edge 2×2 quad mosaic of West Rand complexes & vacant new builds with wide-tracked "E S T A T E S   &   H O A S" across the equator, morphing smoothly into a 3-band architectural color & photo wipe ("W E S T   R A N D").',
    cameraSpec: 'Seamless 2×2 quad wall sliding directly into 3 bold architectural photo/swatch bands.',
    easingSpec: 'Quintic quad push + synchronized horizontal/vertical 3-band slide.',
    shapeSpec: 'Edge-to-edge 2×2 quad mosaic, wide-tracked thin typography, warm sandstone & slate color bands.',
    audioSpec: '126 BPM punchy future-bass opener + crisp snare crack on 3-band lock.',
    swatches: [
      { name: 'Plum Indigo Void', hex: '#170F30' },
      { name: 'Warm Sandstone', hex: '#D4A359' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Cobalt Sky', hex: '#287BFF' },
    ],
  },
  {
    id: 'kdpt2-act-2',
    number: '02',
    title: 'High-Speed Whip-Pan Architectural Showcase',
    start: 3.8,
    end: 7.4,
    summary:
      'Executes 5 snappy directional whip-pan slides with subtle motion-blur smear through Featherbrooke townhouses, freshly painted boundary walls, empty unfurnished new-build interiors, and crisp paint swatches.',
    cameraSpec: 'Rapid directional whip-pan conveyor cycling across 5 distinct estate & new-build plates.',
    easingSpec: 'Expo-in-out whip slides synced every 0.7s with kinetic blur edge trail.',
    shapeSpec: 'Full-bleed photographic plates, subtle tracked suburb tags (Featherbrooke · Noordheuwel · Avianto).',
    audioSpec: 'Driving bass groove + airy whip-pan whooshes on every cut.',
    swatches: [
      { name: 'Alabaster Wall', hex: '#EFECE6' },
      { name: 'Charcoal Trim', hex: '#2C323B' },
      { name: 'Cobalt Sky', hex: '#287BFF' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpt2-act-3',
    number: '03',
    title: 'Multi-Screen Wall Pull-Out · Vacant Units Only',
    start: 7.4,
    end: 10.8,
    summary:
      'Pulls smoothly back from an empty new-build interior to reveal a rich full-bleed mosaic wall of vacant properties, complexes, and clean finishes under crisp tracked capitals: "V A C A N T   U N I T S   &   N E W   B U I L D S".',
    cameraSpec: 'Continuous camera zoom-out from single hero interior into a full edge-to-edge mosaic.',
    easingSpec: 'Quartic zoom-out + crisp tracked headline fade & subtle letter-spacing breath.',
    shapeSpec: 'Seamless edge-to-edge photo grid, ultra-clean tracked thin white capitals.',
    audioSpec: 'Bright future-bass synth arpeggio swell + tight clap groove.',
    swatches: [
      { name: 'Alabaster Wall', hex: '#EFECE6' },
      { name: 'Plum Indigo Void', hex: '#170F30' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Neon Magenta', hex: '#FF4F9A' },
    ],
  },
  {
    id: 'kdpt2-act-4',
    number: '04',
    title: 'Dark-Void Card Punch-In · Zero Mess & Owner-Managed',
    start: 10.8,
    end: 14.4,
    summary:
      'Cuts to a sharp photographic box floating inside deep plum-indigo (#170F30) void as hollow-to-solid "ZEROMESS" slams across frame, rapidly expanding to full-bleed before quick rhythmic proof cuts ("OWNER MANAGED BY RICO").',
    cameraSpec: 'Centered card inside dark void rapidly expanding to 100% full-bleed + snappy beat cuts.',
    easingSpec: 'Quintic void-box zoom + hollow-outline-to-solid fill snap + 0.48s rhythmic cuts.',
    shapeSpec: 'Deep plum void margin, bold mixed-fill typography, high-contrast estate/interior proof.',
    audioSpec: 'Sub-bass punch on box lock + energetic beat roll into finale.',
    swatches: [
      { name: 'Plum Indigo Void', hex: '#170F30' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Neon Magenta', hex: '#FF4F9A' },
      { name: 'Sunburst Yellow', hex: '#FFD166' },
    ],
  },
  {
    id: 'kdpt2-act-5',
    number: '05',
    title: 'RGB Split Finale → Deep-Plum Site-Visit Outro',
    start: 14.4,
    end: KDP_TRENDY_DURATION,
    summary:
      'Flashes 3 vibrant beat-synced shots with crisp cyan/magenta RGB chromatic shift under tracked "B O O K   A   S I T E   V I S I T", resolving cleanly into the signature #170F30 Krugersdorp Painting logo & 076 471 9933 endcard.',
    cameraSpec: 'Beat-synced RGB glitch flashes resolving into a crisp 2.4s centered contact lockup.',
    easingSpec: 'Sharp chromatic snap cuts + smooth scale-in logo & phone settle.',
    shapeSpec: 'Chromatic RGB channel offset, custom roof-and-brush logo mark, direct WhatsApp & web CTA.',
    audioSpec: 'Warm resolved major-9th chord fade-out.',
    swatches: [
      { name: 'Plum Indigo Void', hex: '#170F30' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Electric Cyan', hex: '#38BDF8' },
      { name: 'Neon Magenta', hex: '#FF4F9A' },
    ],
  },
];

export const KDP_TRENDY_4X5_PART1_ACTS: ActDefinition[] = KDP_TRENDY_PART1_ACTS.map((act, idx) => ({
  ...act,
  id: `kdpt1v-act-${idx + 1}`,
  cameraSpec: `Native 4:5 vertical portrait mosaic architecture — ${act.cameraSpec}`,
}));

export const KDP_TRENDY_4X5_PART2_ACTS: ActDefinition[] = KDP_TRENDY_PART2_ACTS.map((act, idx) => ({
  ...act,
  id: `kdpt2v-act-${idx + 1}`,
  cameraSpec: `Native 4:5 vertical portrait mosaic architecture — ${act.cameraSpec}`,
}));

export interface KdpTrendyLayerFlags {
  mosaicPhotography: boolean;
  kineticTypography: boolean;
  kaleidoscopeAndRgbFx: boolean; // Mirror blur, whip-pan smear, RGB split & star rosettes
  brandLogoOutro: boolean;
}

export const DEFAULT_KDP_TRENDY_LAYERS: KdpTrendyLayerFlags = {
  mosaicPhotography: true,
  kineticTypography: true,
  kaleidoscopeAndRgbFx: true,
  brandLogoOutro: true,
};

export interface KdpTrendyCustomCopy {
  introScript: string;
  introSub: string;
  mixedBold: string;
  mixedThin: string;
  trackedLine1: string;
  trackedLine2: string;
  kaleidoscopeLine: string;
  rosetteWord: string;
  punchWord: string;
  finaleTracked: string;
  brandName: string;
  phoneNumber: string;
  website: string;
  voidHex: string;
  accentPinkHex: string;
  accentCyanHex: string;
}

export const DEFAULT_KDP_TRENDY_PART1_COPY: KdpTrendyCustomCopy = {
  introScript: 'Krugersdorp',
  introSub: 'PAINTING',
  mixedBold: 'ROOF',
  mixedThin: 'COATING',
  trackedLine1: 'EXTERIOR PROS',
  trackedLine2: 'WATERPROOFING',
  kaleidoscopeLine: 'PREP · SEAL · COAT',
  rosetteWord: 'UVSHIELD',
  punchWord: 'DURABLE',
  finaleTracked: 'FREE SITE QUOTES',
  brandName: 'KRUGERSDORP PAINTING',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  voidHex: '#170F30',
  accentPinkHex: '#FF4F9A',
  accentCyanHex: '#38BDF8',
};

export const DEFAULT_KDP_TRENDY_PART2_COPY: KdpTrendyCustomCopy = {
  introScript: 'Krugersdorp',
  introSub: 'ESTATES & HOAS',
  mixedBold: 'ESTATES',
  mixedThin: '& COMPLEXES',
  trackedLine1: 'ESTATES & HOAS',
  trackedLine2: 'WEST RAND',
  kaleidoscopeLine: 'VACANT UNITS & NEW BUILDS',
  rosetteWord: 'EMPTYHOMES',
  punchWord: 'ZEROMESS',
  finaleTracked: 'BOOK A SITE VISIT',
  brandName: 'KRUGERSDORP PAINTING',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  voidHex: '#170F30',
  accentPinkHex: '#FF4F9A',
  accentCyanHex: '#38BDF8',
};

export function getActiveKdpTrendyPart1Act(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_TRENDY_DURATION) + KDP_TRENDY_DURATION) % KDP_TRENDY_DURATION;
  for (let i = KDP_TRENDY_PART1_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_TRENDY_PART1_ACTS[i].start) return KDP_TRENDY_PART1_ACTS[i];
  }
  return KDP_TRENDY_PART1_ACTS[0];
}

export function getActiveKdpTrendyPart2Act(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_TRENDY_DURATION) + KDP_TRENDY_DURATION) % KDP_TRENDY_DURATION;
  for (let i = KDP_TRENDY_PART2_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_TRENDY_PART2_ACTS[i].start) return KDP_TRENDY_PART2_ACTS[i];
  }
  return KDP_TRENDY_PART2_ACTS[0];
}

export function getActiveKdpTrendy4x5Part1Act(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_TRENDY_DURATION) + KDP_TRENDY_DURATION) % KDP_TRENDY_DURATION;
  for (let i = KDP_TRENDY_4X5_PART1_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_TRENDY_4X5_PART1_ACTS[i].start) return KDP_TRENDY_4X5_PART1_ACTS[i];
  }
  return KDP_TRENDY_4X5_PART1_ACTS[0];
}

export function getActiveKdpTrendy4x5Part2Act(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_TRENDY_DURATION) + KDP_TRENDY_DURATION) % KDP_TRENDY_DURATION;
  for (let i = KDP_TRENDY_4X5_PART2_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_TRENDY_4X5_PART2_ACTS[i].start) return KDP_TRENDY_4X5_PART2_ACTS[i];
  }
  return KDP_TRENDY_4X5_PART2_ACTS[0];
}
