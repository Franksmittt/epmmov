import { ActDefinition, TARGET_FPS } from './timeline';

export const GENERAL_CONDITION_DURATION = 10.0; // Matches exact 10.010s MP4 master
export const GENERAL_CONDITION_TOTAL_FRAMES = Math.round(
  GENERAL_CONDITION_DURATION * TARGET_FPS
); // 600 frames @ 60fps

export const GENERAL_CONDITION_REFERENCE_URL =
  '/assets/aistudio/b712bdcf5817a7bb7b0bd961478b83ab_720w_2c2566f9.mp4';

export interface GeneralConditionLayerFlags {
  zDepthCollage: boolean;
  horizontalExhibition: boolean;
  brandTypography: boolean;
  editorialCards: boolean;
  depthShadows: boolean;
  studioGrain: boolean;
}

export const DEFAULT_GENERAL_CONDITION_LAYERS: GeneralConditionLayerFlags = {
  zDepthCollage: true,
  horizontalExhibition: true,
  brandTypography: true,
  editorialCards: true,
  depthShadows: true,
  studioGrain: true,
};

export interface GeneralConditionCustomCopy {
  brandName: string;
  aboutHeading: string;
  servicesTitle: string;
  invoiceTitle: string;
  lightboxQuote: string;
  workCount: string;
  canvasHex: string;
  accentRedHex: string;
}

export const DEFAULT_GENERAL_CONDITION_COPY: GeneralConditionCustomCopy = {
  brandName: 'generalcondition',
  aboutHeading: 'ABOUT—US',
  servicesTitle: 'SERVICES',
  invoiceTitle: 'Invoice',
  lightboxQuote: "WELL, IT'S ABOUT TIME...",
  workCount: '40+',
  canvasHex: '#000000',
  accentRedHex: '#B92622',
};

const GC_SWATCHES = [
  { name: 'Void Pitch', hex: '#000000' },
  { name: 'Studio Slate', hex: '#141416' },
  { name: 'Kangaroo Crimson', hex: '#B92622' },
  { name: 'Cobalt Packaging', hex: '#2C57B8' },
  { name: 'Archival Cream', hex: '#E8E3DC' },
];

export const GENERAL_CONDITION_ACTS: ActDefinition[] = [
  {
    id: 'gc-act-1',
    number: '01',
    title: 'Z-Depth Portfolio Drift (Wave 1)',
    start: 0.0,
    end: 1.3,
    summary:
      'Opens on a 3-plane scattered monochrome portfolio cloud over pure #000000: matte-black 3D sculptural poster, canted "ABOUT—US" tablet, "Discover more about SERVICES" iPhone, and "make it simple" asterisk plate gliding downward in layered Z-parallax.',
    cameraSpec:
      '3-tier Z-depth parallax stack (deep 38% dim, mid 70%, foreground 100% with dark cast shadows) descending smoothly with differential depth speeds.',
    easingSpec:
      'Trio-fitted exponential surge peaking at 0.33s (MAD 27.5) with long velvety settle into 1.25s.',
    shapeSpec:
      'Matte-charcoal studio mockups, angled rounded UI frames, sculptural organic forms, and crisp Swiss grotesque typography.',
    audioSpec: '84 BPM dark ambient R&B synth swell with crisp triplet hi-hat ticks.',
    swatches: GC_SWATCHES,
  },
  {
    id: 'gc-act-2',
    number: '02',
    title: 'Kangaroo Pull-In → Strip Convergence',
    start: 1.3,
    end: 2.85,
    summary:
      'Second downward parallax surge frames the vertical pen-etched kangaroo poster ("BE TRUE HERE.") dead-center before the scattered Z-planes seamlessly converge and lock into a razor-clean 73%-tall horizontal exhibition strip.',
    cameraSpec:
      'Wave 2 downward parallax glide (1.35s–2.40s) followed by crisp 0.40s Z-zoom convergence into locked Y ∈ [13.5%, 86.5%] exhibition rail.',
    easingSpec:
      'Rhythmic double-surge curve (peaks at 1.60s and 2.53s) snapping cleanly into the horizontal strip.',
    shapeSpec:
      'High-detail white-on-black vintage kangaroo pen etching flanked by matte tote, services UI, and asterisk posters.',
    audioSpec: 'First major 808 sub drop at 2.20s propelling the Z-plane convergence.',
    swatches: GC_SWATCHES,
  },
  {
    id: 'gc-act-3',
    number: '03',
    title: 'Dual-Wave Horizontal Exhibition Reel',
    start: 2.85,
    end: 8.1,
    summary:
      'Holds on the plinth tote bag before launching two high-velocity horizontal whip-glides across 7 bespoke brand artifacts: diagonal wordmark ribbon, dual kangaroo/elephant iPhones, overhead "Invoice" & red kangaroo stationery flatlay, LED footprint lightbox, "W—ORK 40+" poster, and street stairs tote bag.',
    cameraSpec:
      'Strictly locked Y ∈ [13.5%, 86.5%] portrait gallery strip (74% card width, 3.4% black gutters) with dynamic momentum gutter-breathing.',
    easingSpec:
      'Two calibrated whip-deceleration waves: Wave 1 (3.55s–5.95s, peak 4.10s) onto Invoice flatlay; Wave 2 (5.95s–8.10s, peak 6.93s) onto Stairs Tote.',
    shapeSpec:
      '7 rich studio-lit editorial plates mixing chiaroscuro matte canvas, Swiss packaging stationery, crimson/cobalt accents, and stark B&W posters.',
    audioSpec: '84 BPM trap groove with triplet hi-hat rolls & bass hits at 3.30s, 4.13s, 6.61s, and 7.75s.',
    swatches: GC_SWATCHES,
  },
  {
    id: 'gc-act-4',
    number: '04',
    title: 'Reverse Z-Depth Fan-Out & Hold',
    start: 8.1,
    end: 10.0,
    summary:
      'The concrete-stairs geometric tote card steps gently back in foreground scale while 7 dark UI, iPhone, "W—ORK 40+", and iridescent violet-emerald icon cards fan cleanly outward behind it in 3D Z-depth, settling to a dead-still architectural hold.',
    cameraSpec:
      'Reverse Z-depth expansion (8.10s–9.15s): hero card settles to 62% height at foreground center while radial mid & deep planes bloom outward.',
    easingSpec:
      'Quintic ease-out fan (peak velocity 8.20s) landing at a 0.00px rock-solid gallery hold from 9.20s to 10.00s.',
    shapeSpec:
      'Anchored foreground tote bag with deep elevation shadow framed by dark titanium iPhone mockups and glowing violet/emerald app icon tiles.',
    audioSpec: 'Final 8.57s sub impact decaying cleanly into ambient studio tail.',
    swatches: GC_SWATCHES,
  },
];

export function getActiveGeneralConditionAct(time: number): ActDefinition {
  const t =
    ((time % GENERAL_CONDITION_DURATION) + GENERAL_CONDITION_DURATION) %
    GENERAL_CONDITION_DURATION;
  for (let i = GENERAL_CONDITION_ACTS.length - 1; i >= 0; i--) {
    if (t >= GENERAL_CONDITION_ACTS[i].start) return GENERAL_CONDITION_ACTS[i];
  }
  return GENERAL_CONDITION_ACTS[0];
}
