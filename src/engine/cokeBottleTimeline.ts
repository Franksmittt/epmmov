import { ActDefinition } from './timeline';

export const COKE_BOTTLE_DURATION = 5.033;
export const COKE_BOTTLE_FRAMES = 302;

export interface CokeBottleLayerFlags {
  contourBottle: boolean;
  capPopAndGeyser: boolean;
  liquidSplashWaves: boolean;
  twoToneCalligraphy: boolean;
  dynamicRibbon: boolean;
}

export const DEFAULT_COKE_BOTTLE_LAYERS: CokeBottleLayerFlags = {
  contourBottle: true,
  capPopAndGeyser: true,
  liquidSplashWaves: true,
  twoToneCalligraphy: true,
  dynamicRibbon: true,
};

export interface CokeBottleCustomCopy {
  brandText: string;
  cokeRedHex: string;
  darkColaHex: string;
  burgundyHex: string;
  studioWhiteHex: string;
}

export const DEFAULT_COKE_BOTTLE_COPY: CokeBottleCustomCopy = {
  brandText: 'Coca-Cola',
  cokeRedHex: '#E70001',
  darkColaHex: '#650012',
  burgundyHex: '#A20624',
  studioWhiteHex: '#FFFFFF',
};

export const COKE_BOTTLE_ACTS: ActDefinition[] = [
  {
    id: 'cb-act-1',
    number: '01',
    title: 'Contour Bottle Glide & Inertia Rock',
    start: 0.0,
    end: 1.23,
    summary:
      'Pure #FFFFFF studio frame opens as the flat Coca-Cola Red (#E70001) contour glass bottle glides rapidly in from offscreen left to dead-center, leaning +3.1° rightward under deceleration inertia before settling cleanly upright.',
    cameraSpec: 'Locked 16:9 1280×720 pure-white stage with horizontal entry travel.',
    easingSpec: 'Exponential ease-out slide (0.05s–0.85s) + damped inertia lean peaking +3.1° at 0.88s.',
    shapeSpec: '28-point exact symmetric Coca-Cola contour bottle silhouette (326px tall, y=[152..478]).',
    audioSpec: 'Crisp glass counter-glide whisper decelerating smoothly to silence.',
    swatches: [
      { name: 'Studio White', hex: '#FFFFFF' },
      { name: 'Coca-Cola Red', hex: '#E70001' },
    ],
  },
  {
    id: 'cb-act-2',
    number: '02',
    title: 'Crown Cap Pop & Carbonated Geyser',
    start: 1.23,
    end: 1.83,
    summary:
      'The bottle hops -12px in recoil as the red crown cap cleanly separates and rockets upward, unleashing a flared dark-cola maroon (#650012) carbonated geyser straight to the top edge before pinching off into flying splash droplets.',
    cameraSpec: 'Static stage with -12px vertical pop recoil on the bottle body.',
    easingSpec: 'Instant pop impulse at 1.25s → rapid V-cone plume expansion → organic pinch-off scatter.',
    shapeSpec: 'Detached crown cap + dynamic animated Bézier V-geyser plume + 14 ballistic cola droplets.',
    audioSpec: 'Tactile crown-cap metallic POP + high-pressure fizzy carbonated geyser burst.',
    swatches: [
      { name: 'Coca-Cola Red', hex: '#E70001' },
      { name: 'Dark Cola Syrup', hex: '#650012' },
    ],
  },
  {
    id: 'cb-act-3',
    number: '03',
    title: 'Dual-Layer Liquid Pour Cascade',
    start: 1.83,
    end: 2.13,
    summary:
      'Giant viscous lobes of dark cola syrup (#650012) cascade down from the top edge engulfing the red bottle by 2.00s, immediately chased by a second rolling wave of rich crimson burgundy (#A20624) filling 100% of the frame by 2.07s.',
    cameraSpec: 'Full-bleed top-to-bottom vertical liquid curtain flood.',
    easingSpec: 'Multi-harmonic viscous liquid lobes accelerating top-to-bottom in 0.24s.',
    shapeSpec: 'Two stacked animated organic multi-crest wave polygons (#650012 → #A20624).',
    audioSpec: 'Deep low-passed liquid swell and resonant crimson splash cascade.',
    swatches: [
      { name: 'Dark Cola Syrup', hex: '#650012' },
      { name: 'Crimson Burgundy', hex: '#A20624' },
    ],
  },
  {
    id: 'cb-act-4',
    number: '04',
    title: 'Two-Tone Calligraphic Script & Red Splash',
    start: 2.13,
    end: 3.4,
    summary:
      'Signature Spencerian script writes on continuously left-to-right with a dark wine lead-in trail chasing 0.13s ahead of pure white ink, while Wave 3 (vibrant Coca-Cola Red #E70001) splashes down over the burgundy background (2.30s–2.68s).',
    cameraSpec: 'Centered hero typographic stage during full-bleed crimson-to-red liquid transition.',
    easingSpec: 'Choreographed multi-stroke calligraphic write-on mask + energetic Wave 3 crest splash.',
    shapeSpec: 'Exact 13-loop vectorized Coca-Cola Spencerian SVG path (454 control points) + Wave 3 splash.',
    audioSpec: 'Silky liquid calligraphy brush swooshes layered over refreshing fizz sparkle.',
    swatches: [
      { name: 'Coca-Cola Red', hex: '#E70001' },
      { name: 'Crimson Burgundy', hex: '#A20624' },
      { name: 'Studio White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'cb-act-5',
    number: '05',
    title: 'Dual-Tone Dynamic Ribbon & Lockup Hold',
    start: 3.4,
    end: 5.033,
    summary:
      'A dark burgundy lead ribbon snakes edge-to-edge across the stage (2.87s–3.27s) immediately chased by the crisp white Dynamic Ribbon (3.10s–3.53s), locking cleanly into the iconic Coca-Cola Red & White hero composition for a 1.50s hold.',
    cameraSpec: 'Dead-still studio hero lockup holding crisp high-contrast brand framing.',
    easingSpec: 'Fast cubic-out S-curve ribbon whip (x=0→1280) with 0.23s burgundy-to-white chase.',
    shapeSpec: '33-point exact variable-thickness Dynamic Ribbon S-curve tapering smoothly beneath the script.',
    audioSpec: 'Sweeping satin ribbon whoosh resolving into a warm crystalline brand chime.',
    swatches: [
      { name: 'Coca-Cola Red', hex: '#E70001' },
      { name: 'Studio White', hex: '#FFFFFF' },
      { name: 'Crimson Burgundy', hex: '#A20624' },
    ],
  },
];

export function getActiveCokeBottleAct(timeSeconds: number): ActDefinition {
  const t = ((timeSeconds % COKE_BOTTLE_DURATION) + COKE_BOTTLE_DURATION) % COKE_BOTTLE_DURATION;
  return (
    COKE_BOTTLE_ACTS.find((act) => t >= act.start && t < act.end) ??
    COKE_BOTTLE_ACTS[COKE_BOTTLE_ACTS.length - 1]
  );
}
