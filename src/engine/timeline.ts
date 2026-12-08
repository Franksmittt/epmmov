export const LOOP_DURATION = 7.1667; // 430 frames @ 60fps
export const TARGET_FPS = 60;
export const TOTAL_FRAMES = 430;
export const STAGE_W = 720;
export const STAGE_H = 1280;

export type AspectMode = '4:5' | '1:1' | '9:16' | '16:9';

export interface LayerFlags {
  ambientLetterbox: boolean;
  outerBloom: boolean;
  coreRim: boolean;
  cameraMotion: boolean;
  typingSpark: boolean;
  wireframeCursor: boolean;
  uiChrome: boolean;
  captionOverlay: boolean;
}

export const DEFAULT_LAYER_FLAGS: LayerFlags = {
  ambientLetterbox: true,
  outerBloom: true,
  coreRim: true,
  cameraMotion: true,
  typingSpark: true,
  wireframeCursor: true,
  uiChrome: true,
  captionOverlay: false,
};

export interface CustomCopy {
  introPhrase: string;
  promptPhrase: string;
  captionText: string;
}

export const DEFAULT_COPY: CustomCopy = {
  introPhrase: "Don't Skip",
  promptPhrase: 'Aesthetic Therapy',
  captionText: 'Download Link Below',
};

export interface ActDefinition {
  id: string;
  number: string;
  title: string;
  start: number;
  end: number;
  summary: string;
  cameraSpec: string;
  easingSpec: string;
  shapeSpec: string;
  audioSpec: string;
  swatches: { name: string; hex: string }[];
}

export const MOTION_ACTS: ActDefinition[] = [
  {
    id: 'act-1',
    number: '01',
    title: 'Sparkle Prism Ignition',
    start: 0.0,
    end: 1.55,
    summary:
      'A hollow four-pointed concave astroid star fades in right-of-center, swells exponentially, then flashes solid through a rapid chromatic spectrum (Crimson → Magenta → Cobalt → Cyan → Emerald) while shrinking on an upward-left arc before settling back into a delicate hollow outline.',
    cameraSpec: 'Static locked frame (1.0× zoom, 0° roll) to isolate the star trajectory.',
    easingSpec: 'Exponential anticipation surge (easeInExpo) on scale 0.00s–0.62s; cubic ease-out arc flight 0.62s–1.12s.',
    shapeSpec: '4-point quadratic Bézier astroid (concavity k = 0.13, rounded stroke caps).',
    audioSpec: 'Low sub-bass swell + airy crystalline harmonic riser peaking at 0.63s.',
    swatches: [
      { name: 'Pure Core', hex: '#FFFFFF' },
      { name: 'Crimson Flash', hex: '#FF1230' },
      { name: 'Hyper Magenta', hex: '#D91EFF' },
      { name: 'Cobalt Arc', hex: '#1E6BFF' },
      { name: 'Emerald Pin', hex: '#26F05C' },
    ],
  },
  {
    id: 'act-2',
    number: '02',
    title: 'Horizon Beam & Kinetic Type',
    start: 1.05,
    end: 2.56,
    summary:
      'A razor-thin indigo baseline and blinking caret emerge. As "Don\'t Skip" types at ~57ms/glyph, the line ignites into a dual-tone crimson-to-cyan plasma horizon while each newly struck character flickers with electric cyan displacement echoes beneath a dancing star spark.',
    cameraSpec: '2.5D Dutch roll to -4.2° with gentle push-in (1.00× → 1.14×) tracking the typing head.',
    easingSpec: 'Smooth S-curve camera tilt (easeInOutCubic) paired with staccato 57ms stepped character reveals.',
    shapeSpec: '1.5px linear-gradient beam + anisotropic downward radial spill + jittering glyph strokes.',
    audioSpec: 'Rhythmic crystalline micro-clicks synced to each letter + high sparkle ping at word end.',
    swatches: [
      { name: 'Idle Line', hex: '#232B78' },
      { name: 'Scarlet Trail', hex: '#FF3B2F' },
      { name: 'Plasma Blue', hex: '#2979FF' },
      { name: 'Electric Spark', hex: '#60EFFF' },
    ],
  },
  {
    id: 'act-3',
    number: '03',
    title: 'Dual-Orbit Pill Button',
    start: 2.55,
    end: 4.16,
    summary:
      'The floating blue star plunges into position right of "Don\'t Skip", snapping open a jet-black stadium pill capsule bordered by counter-orbiting Crimson Red and Electric Blue neon arcs, with micro-sparkle dust bursting off the top-right corner.',
    cameraSpec: 'Dynamic roll swing from -4.2° through +5.5° (2.80s) before leveling smoothly back to 0° (3.55s).',
    easingSpec: 'Overshoot elastic spring (easeOutBack) on pill pop-in; linear 240°/s conic perimeter orbit.',
    shapeSpec: '96×42px stadium pill (r = 21px), 3-pass additive conic stroke + centered solid 4-point star.',
    audioSpec: 'Resonant glass UI pop chime on impact (2.55s) followed by soft pulsing harmonic bed.',
    swatches: [
      { name: 'Pill Core', hex: '#040407' },
      { name: 'Orbit Crimson', hex: '#FF2438' },
      { name: 'Orbit Cobalt', hex: '#1D5BFF' },
      { name: 'Ice Glint', hex: '#38BDF8' },
    ],
  },
  {
    id: 'act-4',
    number: '04',
    title: 'Macro Corner Trace & Pull-Back',
    start: 4.15,
    end: 5.45,
    summary:
      'The camera punches in 2.15× onto the top-left corner of the prompt box as a blazing white-hot magenta and warm coral light beam whips up the left edge and curves around the 46px radius, followed by a buttery wide pull-back revealing the full container.',
    cameraSpec: 'Macro zoom 2.15× anchored at top-left corner (140, 610) pulling smoothly back to 1.00× center (360, 640).',
    easingSpec: 'Quintic/quartic exponential deceleration (easeOutQuart) for authentic After Effects graph-editor feel.',
    shapeSpec: 'Arc-length parameterized rounded rectangle (592×264px, r = 46px) with Trim Paths light head.',
    audioSpec: 'Deep filtered stereo whoosh riser sweeping from 120Hz to 2.4kHz across the zoom-out.',
    swatches: [
      { name: 'White-Hot Core', hex: '#FFF5FF' },
      { name: 'Laser Magenta', hex: '#E879F9' },
      { name: 'Neon Pink', hex: '#EC4899' },
      { name: 'Coral Tip', hex: '#FF6B4A' },
    ],
  },
  {
    id: 'act-5',
    number: '05',
    title: 'Iridescent Prompt Box & Cursor',
    start: 4.85,
    end: 7.17,
    summary:
      'Inside the jet-black prompt box, a 4-pass rotating Apple-Intelligence-style spectral aura (Cobalt, Cyan, Lemon-Gold, Magenta, Coral) blooms outward while "Aesthetic Therapy" types with a cyan plasma spark, bottom pills and plus icon fade in, and a hollow wireframe pointer glides smoothly across.',
    cameraSpec: 'Settled 1.00× locked framing with micro breathing drift and ambient indigo letterbox reflections.',
    easingSpec: 'Continuous linear conic rotation (0.52 rad/s) + smooth cubic Bezier cursor glide.',
    shapeSpec: 'Rounded prompt box + outlined paperclip/chevron capsules + thin plus + hollow delta cursor.',
    audioSpec: 'Delicate crystalline keystrokes (4.95s–5.92s) floating over a serene lush chord shimmer.',
    swatches: [
      { name: 'Cobalt Cloud', hex: '#1D4ED8' },
      { name: 'Aqua Cyan', hex: '#38BDF8' },
      { name: 'Lemon Gold', hex: '#FDE047' },
      { name: 'Orchid Glow', hex: '#D946EF' },
      { name: 'Warm Peach', hex: '#FB7185' },
    ],
  },
];

// --- Precision Easing & Math Utilities ---

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function invLerp(a: number, b: number, v: number): number {
  if (Math.abs(b - a) < 1e-6) return v >= b ? 1 : 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function easeInExpo(t: number): number {
  const c = clamp(t, 0, 1);
  return c === 0 ? 0 : Math.pow(2, 10 * c - 10);
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutQuart(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 4);
}

export function easeOutBack(t: number): number {
  const c = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

export function lerpColor(hexA: string, hexB: string, t: number): string {
  const c = clamp(t, 0, 1);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(lerp(ar, br, c));
  const g = Math.round(lerp(ag, bg, c));
  const bl = Math.round(lerp(ab, bb, c));
  return `rgb(${r}, ${g}, ${bl})`;
}

export function getActiveAct(t: number): ActDefinition {
  const modT = ((t % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION;
  if (modT < 1.35) return MOTION_ACTS[0];
  if (modT < 2.55) return MOTION_ACTS[1];
  if (modT < 4.15) return MOTION_ACTS[2];
  if (modT < 4.95) return MOTION_ACTS[3];
  return MOTION_ACTS[4];
}
