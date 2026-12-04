import { ActDefinition, TARGET_FPS } from './timeline';

export const VERTICAL_INDEX_DURATION = 18.0; // Exact 2× seamless cycles of 9.00s (5 × 1.80s) matching 17.997s MP4
export const VERTICAL_INDEX_TOTAL_FRAMES = Math.round(VERTICAL_INDEX_DURATION * TARGET_FPS); // 1080 frames @ 60fps

export const VERTICAL_INDEX_REFERENCE_URL =
  '/assets/aistudio/e969affd49b0aad36a280c9ee577de4e_720w_c0ea094f.mp4';

export interface VerticalIndexLayerFlags {
  mediaCards: boolean;
  centerTitle: boolean;
  hairlinesAndMeta: boolean;
  stopMotionReel: boolean;
  hardwareMotion: boolean;
  filmGrain: boolean;
}

export const DEFAULT_VERTICAL_INDEX_LAYERS: VerticalIndexLayerFlags = {
  mediaCards: true,
  centerTitle: true,
  hairlinesAndMeta: true,
  stopMotionReel: true,
  hardwareMotion: true,
  filmGrain: true,
};

export interface VerticalIndexCustomCopy {
  item1Title: string;
  item1LeftMeta: string;
  item1RightMeta: string;
  item2Title: string;
  item2LeftMeta: string;
  item2RightMeta: string;
  item3Title: string;
  item3LeftMeta: string;
  item3RightMeta: string;
  item4Title: string;
  item4LeftMeta: string;
  item4RightMeta: string;
  item5Title: string;
  item5LeftMeta: string;
  item5RightMeta: string;
  canvasHex: string;
  accentOrangeHex: string;
}

export const DEFAULT_VERTICAL_INDEX_COPY: VerticalIndexCustomCopy = {
  item1Title: 'Lummi Video',
  item1LeftMeta: 'Lummi',
  item1RightMeta: 'AI Video',
  item2Title: 'Hunter® Icon',
  item2LeftMeta: 'HUNTER®',
  item2RightMeta: 'Icon Collection',
  item3Title: 'Rico® Supply',
  item3LeftMeta: 'Rico® Supply',
  item3RightMeta: 'Interactive A-Z',
  item4Title: 'Visual Electric',
  item4LeftMeta: 'Visual Electric',
  item4RightMeta: 'Human',
  item5Title: 'JIDU Sticker',
  item5LeftMeta: 'JIDU',
  item5RightMeta: 'Studio Rhaz®',
  canvasHex: '#000000',
  accentOrangeHex: '#C43100',
};

const VI_SWATCHES = [
  { name: 'Pitch Stage', hex: '#000000' },
  { name: 'Lummi Vermilion', hex: '#C43100' },
  { name: 'Hunter Studio', hex: '#ECEEF2' },
  { name: 'Electric Petrol', hex: '#0C353E' },
  { name: 'JIDU Titanium', hex: '#C4C7D6' },
];

export const VERTICAL_INDEX_ACTS: ActDefinition[] = [
  {
    id: 'vi-act-1',
    number: '01',
    title: 'Lummi Video → Hunter® Icon',
    start: 0.0,
    end: 1.8,
    summary:
      'Opens on the burnt-orange Lummi silhouette locked at 400×400 dead center with "Lu … eo" peeking behind the frame, then surges upward on an asymmetric whip-ease to part a 54px gap revealing full "Lummi Video" before settling onto the rotating 3D Hunter® Icon hub.',
    cameraSpec:
      'Continuous power-of-2 vertical accordion stack (H = 400 × 0.5^|d|) with exact 54px constant hairline gaps.',
    easingSpec:
      'Trio-fitted asymmetric whip-settle curve: peak surge at 0.45s, 1.15s long-tail exponential glide.',
    shapeSpec:
      'Behind-card giant neo-grotesk center title: bright #ECECEC side wings + #5E5E5E center band revealed through the parting 54px gap.',
    audioSpec: '140 BPM dark minimal trap hi-hat pulse + sub-bass slide on the upward detent.',
    swatches: VI_SWATCHES,
  },
  {
    id: 'vi-act-2',
    number: '02',
    title: 'Hunter® Icon → Rico® Supply',
    start: 1.8,
    end: 3.6,
    summary:
      'The matte-white 3D mechanical hub collapses smoothly to 200px height while "Hunter® Icon" flashes cleanly across the center gap, handing center stage to Rico® Supply — an electrifying 6.7fps rapid-fire stop-motion archive of Swiss grids, neon, 3D objects, and editorial stills.',
    cameraSpec: 'Accordion collapse 400px → 200px paired with simultaneous 200px → 400px expansion below.',
    easingSpec: 'Matched 1.80s cycle step with instant title snap right as the 54px gap clears y = 640.',
    shapeSpec: '14-plate procedural stop-motion reel cutting every 0.15s even while collapsed into 200px & 100px strips.',
    audioSpec: 'Crisp rim-shot + snare drop landing directly on the 3.11s stop-motion montage climax.',
    swatches: VI_SWATCHES,
  },
  {
    id: 'vi-act-3',
    number: '03',
    title: 'Rico® Supply → Visual Electric',
    start: 3.6,
    end: 5.4,
    summary:
      'Rico® Supply rockets upward past the center title ("Ri … ply" → full "Rico® Supply") as the deep petrol-teal Visual Electric studio portrait expands to dead-center 400×400 prominence.',
    cameraSpec: 'Locked 400px column alignment (x = 160..560) preserving 160px left/right typographic wings.',
    easingSpec: 'Long-tail exponential deceleration settling cleanly into "Vis … tric" framing.',
    shapeSpec: 'Editorial portrait chiaroscuro lighting over deep #0C353E studio backdrop with subtle breathing motion.',
    audioSpec: 'Punchy 808 sub hit at 3.76s & 4.40s locking to the accordion rise.',
    swatches: VI_SWATCHES,
  },
  {
    id: 'vi-act-4',
    number: '04',
    title: 'Visual Electric → JIDU Sticker',
    start: 5.4,
    end: 7.2,
    summary:
      'The high-fashion portrait glides upward revealing "Visual Electric" in full across the black equator, expanding the isometric floating 3D JIDU mechanical hardware assembly with levitating micro-screws and laser-etched "32 X / AC" plates.',
    cameraSpec: 'Synchronized 5-row vertical stack conveyor maintaining exact 100 → 200 → 400 → 200 → 100 depth hierarchy.',
    easingSpec: 'Seamless 1.80s whip-detent with zero velocity hiccup across all 5 stacked rows.',
    shapeSpec: 'Isometric 3D exploded matte-obsidian slab & brushed anodized aluminium plates with zero-gravity bobbing hardware.',
    audioSpec: 'Syncopated 140 BPM percussion roll (5.48s–6.55s) accenting the hardware reveal.',
    swatches: VI_SWATCHES,
  },
  {
    id: 'vi-act-5',
    number: '05',
    title: 'JIDU → Lummi Seamless Double-Loop',
    start: 7.2,
    end: 18.0,
    summary:
      'JIDU collapses cleanly upward revealing the final gap title before wrapping effortlessly back onto Lummi Video at 9.00s — completing two full seamless 9.00s cycles across the 18.00s soundtrack.',
    cameraSpec: 'Infinite modulo-5 circular vertical feed with zero visible seam at 9.00s or 18.00s.',
    easingSpec: 'Identical 1.80s asymmetric whip-settle cadence across all 10 steps in the 18.00s master.',
    shapeSpec: 'Full-width 1px #2E2E2E technical hairlines + flush left/right monospace micro-captions riding each card.',
    audioSpec: 'Full 18.00s original AAC track sync + synthesized 140 BPM dark studio trap & detent clicks.',
    swatches: VI_SWATCHES,
  },
];

export function getActiveVerticalIndexAct(time: number): ActDefinition {
  const t = ((time % VERTICAL_INDEX_DURATION) + VERTICAL_INDEX_DURATION) % VERTICAL_INDEX_DURATION;
  for (let i = VERTICAL_INDEX_ACTS.length - 1; i >= 0; i--) {
    if (t >= VERTICAL_INDEX_ACTS[i].start) return VERTICAL_INDEX_ACTS[i];
  }
  return VERTICAL_INDEX_ACTS[0];
}
