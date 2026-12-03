import { ActDefinition } from './timeline';

export const GOOGLE_DURATION = 30.8667; // 1852 frames @ 60fps
export const GOOGLE_TOTAL_FRAMES = 1852;
export const GOOGLE_STAGE_W = 1280;
export const GOOGLE_STAGE_H = 720;

export interface GoogleLayerFlags {
  camera3D: boolean;
  geminiGradients: boolean;
  opticalBlurGlow: boolean;
  polarityFlashes: boolean;
  phoneSilhouette: boolean;
}

export const DEFAULT_GOOGLE_LAYERS: GoogleLayerFlags = {
  camera3D: true,
  geminiGradients: true,
  opticalBlurGlow: true,
  polarityFlashes: true,
  phoneSilhouette: true,
};

export interface GoogleCustomCopy {
  madeBy: string;
  brand: string;
  aiName: string;
  osName: string;
  productPrefix: string;
  productHighlight: string;
  productSuffix: string;
}

export const DEFAULT_GOOGLE_COPY: GoogleCustomCopy = {
  madeBy: 'Made by',
  brand: 'Google',
  aiName: 'Gemini',
  osName: 'Android',
  productPrefix: 'Google P',
  productHighlight: 'ix',
  productSuffix: 'el',
};

export const GOOGLE_ACTS: ActDefinition[] = [
  {
    id: 'g-act-1',
    number: '01',
    title: '3D Drum-Roll & Hinged Stack',
    start: 0.0,
    end: 3.35,
    summary:
      '"Made by" and "Google" share adjacent 90° faces of a horizontal 3D drum—rolling simultaneously up and over each other with true trapezoid perspective—before "Made", "by", and "Google" hinge downward line-by-line from their top edges in a diagonal Gemini gradient.',
    cameraSpec: 'True pinhole 3D X-axis drum rotation (r = 92px) transitioning into top-edge hinged unfolds.',
    easingSpec: 'Quartic ease-out drum locks with overlapping dual-face handoff at 0.93s and 1.93s.',
    shapeSpec: '28-strip perspective-projected text sprites yielding true trapezoid foreshortening.',
    audioSpec: 'Atmospheric synth bass swell + crisp rhythmic pulse opening the 106 BPM groove.',
    swatches: [
      { name: 'Pure Type', hex: '#FFFFFF' },
      { name: 'Gemini Blue', hex: '#5A8BFF' },
      { name: 'Orchid Violet', hex: '#9E75FF' },
      { name: 'Coral Rose', hex: '#EC5E7A' },
    ],
  },
  {
    id: 'g-act-2',
    number: '02',
    title: 'Ecosystem & P[IX]el Spotlight',
    start: 3.35,
    end: 9.55,
    summary:
      '"Gemini", "Android", and "Google Pixel" cycle through subtle chromatic reveals. At 7.30s a soft blue-violet optical blur spotlight dissolves "Google", "P", and "el" away—isolating the glowing "IX" inside "Pixel" and gliding it to dead center.',
    cameraSpec: 'Gentle scale drift + horizontal recentering pan locking "IX" to exact origin.',
    easingSpec: 'Velvety smoothstep optical blur wipe across word width (7.30s–8.85s).',
    shapeSpec: 'Layered sharp + Gaussian-blurred text buffers masked by a sliding spotlight.',
    audioSpec: 'Minimalist deep pulse building anticipation into the main drum beat drop at 9.55s.',
    swatches: [
      { name: 'Soft Blush', hex: '#F4A2C4' },
      { name: 'Spotlight Blue', hex: '#4F8BFF' },
      { name: 'Mist Violet', hex: '#8B6EFF' },
      { name: 'Isolated Core', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'g-act-3',
    number: '03',
    title: 'IX Backflip-Snap, VIII & Portal',
    start: 9.55,
    end: 12.98,
    summary:
      '"IX" swells on the beat, leans steeply backward to -68° pitch as the "I" recedes, then suddenly snaps forward upright (+6° at 11.00s) and whips over +90° to trigger a 3D domino wave of "VIII" bars—followed by a Z-depth portal fly-through into white.',
    cameraSpec: 'Anticipation back-pitch (-68°), violent forward snap (+6° → +92°), and -760px Z fly-through.',
    easingSpec: 'Ease-in-out backward anticipation snapping into exponential forward whip.',
    shapeSpec: 'True 3D projected Roman polygon vertices with dynamic trapezoid perspective.',
    audioSpec: 'Punchy downtempo kick/snare drop at 9.55s with bass stabs locking to IX and VIII.',
    swatches: [
      { name: 'Coral Flare', hex: '#F2707D' },
      { name: 'Periwinkle', hex: '#6D9BFF' },
      { name: 'Neon Lavender', hex: '#B07CFF' },
      { name: 'Portal White', hex: '#F7F9FF' },
    ],
  },
  {
    id: 'g-act-4',
    number: '04',
    title: 'White VII 360° Somersault → VI',
    start: 12.98,
    end: 16.28,
    summary:
      'On luminous cloud-white, "VII" swings in from 3D yaw, then executes a full 360° backflip somersault: "V" flips completely upside-down (^ at 14.66s) as the "I" bars kick upward, then completes its flip right-side-up while zooming forward into bold "VI" and shuttering to black.',
    cameraSpec: 'Full 0° → 180° → 360° X-axis somersault paired with 1450px Z-depth zoom surge.',
    easingSpec: 'Continuous cubic somersault pitch with quartic forward arrival on VI.',
    shapeSpec: '3D ink-black/burgundy Roman polygons over drifting sky-blue & blush-rose clouds.',
    audioSpec: 'Syncopated snare & hi-hat groove with warm bright synth chords during white mode.',
    swatches: [
      { name: 'Cloud Canvas', hex: '#F8F9FE' },
      { name: 'Cobalt VII', hex: '#3B6BFF' },
      { name: 'Deep Burgundy', hex: '#7A1E32' },
      { name: 'Ink Black', hex: '#111116' },
    ],
  },
  {
    id: 'g-act-5',
    number: '05',
    title: 'V Cylindrical Echo Ribbon & IV',
    start: 16.28,
    end: 19.86,
    summary:
      'A solo Coral-to-White "V" fans into 8 true 3D echo "V"s on a spinning vertical cylinder—naturally foreshortening edge-on into thin "|" bars mid-spin—before collapsing left behind a monumental frosted-white "IV" whose glyphs separate horizontally.',
    cameraSpec: 'Depth-sorted 3D cylindrical Y-orbit (r = 420px) merging into monumental IV.',
    easingSpec: 'Smooth 180° cylindrical spin decelerating cleanly into frosted IV.',
    shapeSpec: 'Depth-sorted 3D V polygons turning edge-on into vertical slivers at ±90° yaw.',
    audioSpec: 'Filtered synth sweep matching the spinning echo ribbon into the IV downbeat.',
    swatches: [
      { name: 'Coral V', hex: '#EE6374' },
      { name: 'Echo Periwinkle', hex: '#759BFF' },
      { name: 'Mist Indigo', hex: '#283882' },
      { name: 'Frosted IV', hex: '#EAEFFF' },
    ],
  },
  {
    id: 'g-act-6',
    number: '06',
    title: 'Barrel-Warped III & Twist Cut',
    start: 19.85,
    end: 21.85,
    summary:
      'A second portal fly-through explodes back into white, pulling back across three wide-angle barrel-warped dark bars ("III"). They relax, lean steeply to -16° toward the lens, and twist in 3D Y-yaw so the 3rd bar peels away right into a hard cut to black.',
    cameraSpec: 'High-speed Z pull-back with concave lens warp transitioning into a leaning Y-yaw twist.',
    easingSpec: 'Ease-out barrel relaxation (20.16s–20.72s) into exponential leaning surge (21.14s–21.84s).',
    shapeSpec: '12-segment arched 3D polygons simulating wide-angle optical barrel distortion.',
    audioSpec: 'Rhythmic three-hit accent building tension up to the razor-sharp smash cut at 21.85s.',
    swatches: [
      { name: 'Bright Field', hex: '#FAFAFF' },
      { name: 'Portal Crimson', hex: '#EF4758' },
      { name: 'Portal Cobalt', hex: '#3B7BFF' },
      { name: 'Charcoal III', hex: '#15151C' },
    ],
  },
  {
    id: 'g-act-7',
    number: '07',
    title: 'II Swing & Pixel 90° Monolith Spin',
    start: 21.85,
    end: 27.32,
    summary:
      'Slanted Cobalt "II" catches the exact -15° angle from "III" and swings upright while shifting to Crimson, dissolving into bokeh mist. A lone "I" locks center inside an illuminated Pixel bezel, which concludes by spinning 90° edge-on in 3D before vanishing.',
    cameraSpec: 'Matched-angle whip upright (-15° → 0°), bokeh swoop, and 0° → 90° Y-axis monolith spin exit.',
    easingSpec: 'Exponential upright settle on II; crisp 220ms 3D edge-on spin-out at 27.08s–27.30s.',
    shapeSpec: 'True 3D projected rounded smartphone bezel with orbiting conic specular rim flare.',
    audioSpec: 'Deep resonant sub-bass pulse + shimmering atmospheric chord under the phone reveal.',
    swatches: [
      { name: 'Electric II', hex: '#3B82F6' },
      { name: 'Crimson I', hex: '#E94E5E' },
      { name: 'Bezel Orchid', hex: '#C084FC' },
      { name: 'Rim Specular', hex: '#F8FAFC' },
    ],
  },
  {
    id: 'g-act-8',
    number: '08',
    title: 'Closing Made by Google Outro',
    start: 27.25,
    end: 30.8667,
    summary:
      'Echoing the opening motif, "Made by" and "Google" swing upright in bold white 3D pitch, concluding with the staggered 3-line Gemini-gradient "Made / by / Google" lockup fading gently into pure black.',
    cameraSpec: 'Matching 3D X-axis pitch swings resolving into a calm locked outro frame.',
    easingSpec: 'Crisp beat-matched pitch locks with a long velvety ease-out fade (29.85s–30.86s).',
    shapeSpec: 'Centered 3-line lockup matching Act 01 geometry and diagonal spectral sweep.',
    audioSpec: 'Final warm sustained synth chord resolving cleanly into silence.',
    swatches: [
      { name: 'Outro White', hex: '#FFFFFF' },
      { name: 'Gemini Blue', hex: '#5A8BFF' },
      { name: 'Lavender', hex: '#A875F8' },
      { name: 'Coral Rose', hex: '#EC5E7A' },
    ],
  },
];

export function getActiveGoogleAct(t: number): ActDefinition {
  const modT = ((t % GOOGLE_DURATION) + GOOGLE_DURATION) % GOOGLE_DURATION;
  for (let i = GOOGLE_ACTS.length - 1; i >= 0; i--) {
    if (modT >= GOOGLE_ACTS[i].start) return GOOGLE_ACTS[i];
  }
  return GOOGLE_ACTS[0];
}
