import { ActDefinition } from './timeline';

export const ZIPPO_FIRE_DURATION = 317 / 30; // Exact 10.5667s (317 frames @ 30fps)
export const ZIPPO_FIRE_FPS = 60;
export const ZIPPO_FIRE_TOTAL_FRAMES = Math.round(
  ZIPPO_FIRE_DURATION * ZIPPO_FIRE_FPS
); // 634
export const ZIPPO_FIRE_REFERENCE_URL =
  '/assets/aistudio/ba444acb457acda4a605876376fe6f4c_720w_e193b7e9.mp4';

export interface ZippoFireLayerFlags {
  darkSleeveAndCuff: boolean;
  handCelShading: boolean;
  handInkOutlines: boolean;
  zippoLighter: boolean;
  flameBodyAndCore: boolean;
  electricBloomAndSparks: boolean;
}

export const DEFAULT_ZIPPO_FIRE_LAYERS: ZippoFireLayerFlags = {
  darkSleeveAndCuff: true,
  handCelShading: true,
  handInkOutlines: true,
  zippoLighter: true,
  flameBodyAndCore: true,
  electricBloomAndSparks: true,
};

export interface ZippoFireCustomCopy {
  flameGlowHex: string;
  flameMidHex: string;
  flameCoreHex: string;
  zippoCaseHex: string;
  skinLitHex: string;
  skinShadowHex: string;
  bgHex: string;
}

export const DEFAULT_ZIPPO_FIRE_COPY: ZippoFireCustomCopy = {
  flameGlowHex: '#0438FF',
  flameMidHex: '#1ED8FF',
  flameCoreHex: '#FFFFFF',
  zippoCaseHex: '#25A8C8',
  skinLitHex: '#9C758E',
  skinShadowHex: '#4E3448',
  bgHex: '#000000',
};

export const ZIPPO_FIRE_ACTS: ActDefinition[] = [
  {
    id: 'zf-act-1',
    number: '01',
    title: 'Lid Flick & Blue Ignition',
    start: 0.0,
    end: 1.25,
    summary:
      'Emerges from pitch-black negative space: a hand-inked anime hand wearing a dark cuffed sleeve and studded silver wrist bracelet flips a cyan-turquoise Zippo lighter open across the fingers and strikes the flint wheel at 1.10s, igniting an electric cobalt-and-white flame.',
    cameraSpec: 'Locked 9:16 pitch-black void staging with 202 exact hand-drawn cel keyframes mapped 1:1 to 30fps sakuga timing.',
    easingSpec: 'Authentic mixed 1s & 2s cel timing snapping crisp metallic lid momentum into ignition.',
    shapeSpec: 'Multi-layer quadratic-Bezier hand-drawn vector cels preserving every knuckle, nail, wrist stud, and Zippo hinge.',
    audioSpec: 'Crisp metallic Zippo lid clink, flint wheel spark scrape, and deep electric-blue flame whoosh.',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Mauve Cel Skin', hex: '#9C758E' },
      { name: 'Plum Shadow', hex: '#4E3448' },
      { name: 'Turquoise Zippo', hex: '#25A8C8' },
      { name: 'Cobalt Glow', hex: '#0438FF' },
    ],
  },
  {
    id: 'zf-act-2',
    number: '02',
    title: 'Knuckle Rolls & Flame Trails',
    start: 1.25,
    end: 4.15,
    summary:
      'Fluid high-dexterity Zippo finger-roll choreography: the lit lighter cascades across the back of the fingers, spins palm-up and palm-down, and casts pale ice-lavender firelight rim highlights onto knuckles and fingernails while whipping curved cobalt flame smears and tiny sparks into the dark.',
    cameraSpec: 'Dynamic center-lower composition keeping the blazing flame focal point luminous against pure #000000.',
    easingSpec: 'Continuous rapid sakuga finger flips with elastic blue flame drag and trailing spark embers.',
    shapeSpec: 'Separated lit-skin, shadow-skin, fire-rim highlight, steel chimney, and multi-pass bloom flame vectors.',
    audioSpec: 'Rhythmic whooshing fire passes over a moody dark slow-burn bass pulse.',
    swatches: [
      { name: 'Electric Cyan', hex: '#1ED8FF' },
      { name: 'Cobalt Halo', hex: '#0438FF' },
      { name: 'Ice Rim Light', hex: '#D0C6EA' },
      { name: 'White Core', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'zf-act-3',
    number: '03',
    title: 'Snap-Shut & Hidden Palm Spin',
    start: 4.15,
    end: 6.65,
    summary:
      'A dramatic crescent flame smear whips across the chimney before the fingers snap the Zippo lid shut (4.48s–4.72s), leaving only a glowing pinpoint ember; then the hand snaps it open again into a sharp sideways thumb-and-index spin with flaring cyan flames.',
    cameraSpec: 'Tight foreground hand study highlighting crisp anime ink linework and sudden light/dark contrast shifts.',
    easingSpec: 'Abrupt flame collapse on lid close followed by high-velocity snap-open re-ignition.',
    shapeSpec: 'Sharp black ink linework with dynamic rim lighting responding automatically to flame presence.',
    audioSpec: 'Metallic snap-close clack, brief electric hum silence, and explosive re-flick ignition.',
    swatches: [
      { name: 'Turquoise Zippo', hex: '#25A8C8' },
      { name: 'Steel Chimney', hex: '#6A7482' },
      { name: 'Cobalt Halo', hex: '#0438FF' },
      { name: 'Mauve Cel Skin', hex: '#9C758E' },
    ],
  },
  {
    id: 'zf-act-4',
    number: '04',
    title: 'Vertical Toss & Fire Waterfall',
    start: 6.65,
    end: 8.92,
    summary:
      'The lighter dances upright between splayed fingers before the hand flicks it straight upward toward the top edge of the frame (8.65s) and plunges down in a cascading waterfall of brilliant white-cyan fire spilling off the fingertips.',
    cameraSpec: 'Full vertical 9:16 throw span tracing the rising ember and cascading downward flame torrent.',
    easingSpec: 'Snappy upward ballistic flick followed by rapid downward plunge and liquid flame trail.',
    shapeSpec: 'High-contrast splayed finger silhouettes backlit by roaring electric-blue cel fire.',
    audioSpec: 'Ascending flame whoosh, metallic catch click, and roaring fire cascade.',
    swatches: [
      { name: 'Electric Cyan', hex: '#1ED8FF' },
      { name: 'Cobalt Halo', hex: '#0438FF' },
      { name: 'White Core', hex: '#FFFFFF' },
      { name: 'Plum Shadow', hex: '#4E3448' },
    ],
  },
  {
    id: 'zf-act-5',
    number: '05',
    title: 'Palm Fireball & Whiteout Eruption',
    start: 8.92,
    end: ZIPPO_FIRE_DURATION,
    summary:
      'The Zippo gives way to pure elemental fire: a surging blue-white fireball gathers in the cupped palm, dips low, then erupts exponentially upward from the open hand (9.80s–10.57s), engulfing the entire 9:16 screen in a blinding white inferno rimmed with glowing turquoise and deep cobalt.',
    cameraSpec: 'Full-canvas explosive expansion scaling from palm fireball to 95% screen-filling whiteout.',
    easingSpec: 'Exponential pyrokinetic bloom swelling smoothly across the final 0.75 seconds.',
    shapeSpec: 'Organic billowing flame sheets layered with multi-pass additive cobalt/cyan halation and pure white core.',
    audioSpec: 'Deep sub-bass swell erupting into a massive full-spectrum roaring flame crescendo.',
    swatches: [
      { name: 'Inferno White', hex: '#FFFFFF' },
      { name: 'Electric Cyan', hex: '#1ED8FF' },
      { name: 'Deep Cobalt', hex: '#0438FF' },
      { name: 'Void Black', hex: '#000000' },
    ],
  },
];

export function getActiveZippoFireAct(time: number): ActDefinition {
  const t =
    ((time % ZIPPO_FIRE_DURATION) + ZIPPO_FIRE_DURATION) %
    ZIPPO_FIRE_DURATION;
  for (let i = ZIPPO_FIRE_ACTS.length - 1; i >= 0; i--) {
    if (t >= ZIPPO_FIRE_ACTS[i].start) return ZIPPO_FIRE_ACTS[i];
  }
  return ZIPPO_FIRE_ACTS[0];
}
