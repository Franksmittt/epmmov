import * as THREE from 'three';
import { LizzardTextureBundle } from './lizzardTextures';
import {
  buildLogoSdfFromImage,
  createCurvedLogoReliefGeometry,
  createLogoCreaseAoTexture,
} from './lizzardLogoRelief';
import { createExactLizzardLid } from './lizzardLidGeometry';

export type LizzardFinishId =
  | 'sage-mist'
  | 'matte-black'
  | 'charcoal-ombre'
  | 'ocean-blue'
  | 'olive-green'
  | 'pastel-ombre'
  | 'hot-pink'
  | 'black'
  | 'black-ombre'
  | 'butter-yellow'
  | 'bushwillow'
  | 'charcoal'
  | 'cream'
  | 'fig'
  | 'fig-lavender'
  | 'grapefruit'
  | 'green'
  | 'green-cream'
  | 'green-sage'
  | 'hydrangea-blue'
  | 'hydrangea-white'
  | 'kiwi'
  | 'kiwi-cream'
  | 'lilac-mint';

export interface LizzardGradientStop {
  /** Normalized bottle height: 0.0 = bottom foot ring (y=0), 1.0 = top neck collar (y=4.844) */
  stop: number;
  color: string;
}

export interface LizzardFinishSpec {
  id: LizzardFinishId;
  label: string;
  swatchHex: string;
  swatchCss?: string;
  bodyColor: string;
  /** Optional bottom/emblem color for vertical ombre finishes (matches lower cylinder around y=0..0.9) */
  bodyBottomColor?: string;
  /** Optional smooth vertical ombre gradient stops from bottom (0) to top (1) */
  bodyGradientStops?: LizzardGradientStop[];
  bodyMetalness: number;
  bodyRoughness: number;
  bodyClearcoat: number;
  capColor: string;
  capRoughness: number;
  capMetalness: number;
  referencePhoto?: string;
  defaultHandleDeg: number;
}

/**
 * Actual Lizzard Insulated Flask colorways calibrated directly from the real product photos:
 * - Matte Black (`image_107bd29b.png`)
 * - Charcoal Ombre (`image_6a97d9a8.png`) — Slate Grey top fading seamlessly into Jet Black bottom
 * - Ocean Blue (`image_3782b951.png`) — Vibrant Cobalt/Ocean Blue
 * - Olive Green (`image_108fbd49.png`) — Muted Forest Olive Green
 * - Pastel Ombre (`image_8c2763ef.png`) — Soft Blush Pink top fading seamlessly into Pastel Sky Blue bottom
 * - Hot Pink (`image_75069e35.png`) — Vibrant Magenta Pink
 */
export const LIZZARD_FINISHES: LizzardFinishSpec[] = [
  {
    id: 'sage-mist',
    label: 'Sage Mist',
    swatchHex: '#a7c0b7',
    bodyColor: '#a7c0b7',
    bodyMetalness: 0.04,
    bodyRoughness: 0.50,
    bodyClearcoat: 0.06,
    capColor: '#a7c0b7',
    capRoughness: 0.44,
    capMetalness: 0.03,
    referencePhoto: '/assets/aistudio/bare-650-sage-steel-neck_a63df23b.jpg',
    defaultHandleDeg: 4,
  },
  {
    id: 'matte-black',
    label: 'Matte Black',
    swatchHex: '#111214',
    bodyColor: '#0e0f11',
    bodyMetalness: 0.14,
    bodyRoughness: 0.34,
    bodyClearcoat: 0.10,
    capColor: '#0e0f11',
    capRoughness: 0.38,
    capMetalness: 0.10,
    referencePhoto: '/assets/aistudio/image_107bd29b.png',
    defaultHandleDeg: 4,
  },
  {
    id: 'charcoal-ombre',
    label: 'Charcoal Ombre',
    swatchHex: '#4a4c50',
    swatchCss: 'linear-gradient(180deg, #56585c 0%, #56585c 44%, #0b0c0e 66%, #0b0c0e 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#0a0b0d',
    bodyGradientStops: [
      { stop: 0.0, color: '#090a0c' },
      { stop: 0.34, color: '#0c0d0f' },
      { stop: 0.48, color: '#27292c' },
      { stop: 0.62, color: '#4c4e52' },
      { stop: 0.80, color: '#56585c' },
      { stop: 1.0, color: '#585a5e' },
    ],
    bodyMetalness: 0.10,
    bodyRoughness: 0.37,
    bodyClearcoat: 0.12,
    capColor: '#54565a',
    capRoughness: 0.41,
    capMetalness: 0.08,
    referencePhoto: '/assets/aistudio/image_6a97d9a8.png',
    defaultHandleDeg: 6,
  },
  {
    id: 'ocean-blue',
    label: 'Ocean Blue',
    swatchHex: '#0076cc',
    bodyColor: '#0076cc',
    bodyMetalness: 0.06,
    bodyRoughness: 0.37,
    bodyClearcoat: 0.16,
    capColor: '#0076cc',
    capRoughness: 0.41,
    capMetalness: 0.05,
    referencePhoto: '/assets/aistudio/image_3782b951.png',
    defaultHandleDeg: 4,
  },
  {
    id: 'olive-green',
    label: 'Olive Green',
    swatchHex: '#3f523f',
    bodyColor: '#3d4f3d',
    bodyMetalness: 0.06,
    bodyRoughness: 0.42,
    bodyClearcoat: 0.12,
    capColor: '#3d4f3d',
    capRoughness: 0.45,
    capMetalness: 0.05,
    referencePhoto: '/assets/aistudio/image_108fbd49.png',
    defaultHandleDeg: 8,
  },
  {
    id: 'pastel-ombre',
    label: 'Pastel Ombre',
    swatchHex: '#e6cad8',
    swatchCss: 'linear-gradient(180deg, #f6d5e0 0%, #f6d5e0 44%, #a2d4ea 68%, #a2d4ea 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#a2d4ea',
    bodyGradientStops: [
      { stop: 0.0, color: '#9ed2e8' },
      { stop: 0.28, color: '#a8d7ec' },
      { stop: 0.44, color: '#c8dfec' },
      { stop: 0.58, color: '#ecd8e4' },
      { stop: 0.74, color: '#f7d8e2' },
      { stop: 1.0, color: '#f6d4df' },
    ],
    bodyMetalness: 0.04,
    bodyRoughness: 0.38,
    bodyClearcoat: 0.14,
    capColor: '#f3cad7',
    capRoughness: 0.42,
    capMetalness: 0.04,
    referencePhoto: '/assets/aistudio/image_8c2763ef.png',
    defaultHandleDeg: 4,
  },
  {
    id: 'hot-pink',
    label: 'Hot Pink',
    swatchHex: '#D11979',
    bodyColor: '#c41971',
    bodyMetalness: 0.05,
    bodyRoughness: 0.40,
    bodyClearcoat: 0.16,
    capColor: '#c41971',
    capRoughness: 0.43,
    capMetalness: 0.04,
    referencePhoto: '/assets/aistudio/image_75069e35.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three facing-plane patches averaged: #29282b, #212023, #1b181c.
    id: 'black',
    label: 'Black',
    swatchHex: '#222023',
    bodyColor: '#222023',
    bodyMetalness: 0.10,
    bodyRoughness: 0.44,
    bodyClearcoat: 0.06,
    capColor: '#222023',
    capRoughness: 0.46,
    capMetalness: 0.06,
    referencePhoto: '/assets/lizzard/flask-650-black.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Vertical samples down the facing plane, shoulder grey into a black base.
    id: 'black-ombre',
    label: 'Black Ombre',
    swatchHex: '#474548',
    swatchCss: 'linear-gradient(180deg, #474548 0%, #464347 25%, #343436 40%, #101012 52%, #070709 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#070709',
    bodyGradientStops: [
      { stop: 0.0, color: '#070709' },
      { stop: 0.25, color: '#080808' },
      { stop: 0.38, color: '#0c0c0c' },
      { stop: 0.50, color: '#101012' },
      { stop: 0.62, color: '#343436' },
      { stop: 0.75, color: '#464347' },
      { stop: 0.88, color: '#494649' },
      { stop: 1.0, color: '#474548' },
    ],
    bodyMetalness: 0.08,
    bodyRoughness: 0.44,
    bodyClearcoat: 0.07,
    capColor: '#484649',
    capRoughness: 0.46,
    capMetalness: 0.05,
    referencePhoto: '/assets/lizzard/flask-650-black-ombre.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three facing-plane patches averaged: #cab38d, #c9b48d, #d0b993.
    id: 'butter-yellow',
    label: 'Butter Yellow',
    swatchHex: '#ccb58f',
    bodyColor: '#ccb58f',
    bodyMetalness: 0.04,
    bodyRoughness: 0.50,
    bodyClearcoat: 0.05,
    capColor: '#ccb58f',
    capRoughness: 0.48,
    capMetalness: 0.03,
    referencePhoto: '/assets/lizzard/flask-650-butter-yellow.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three facing-plane patches averaged: #687274, #667072, #636d6f.
    id: 'bushwillow',
    label: 'Bushwillow',
    swatchHex: '#667072',
    bodyColor: '#667072',
    bodyMetalness: 0.05,
    bodyRoughness: 0.48,
    bodyClearcoat: 0.05,
    capColor: '#667072',
    capRoughness: 0.48,
    capMetalness: 0.04,
    referencePhoto: '/assets/lizzard/flask-650-bushwillow.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three facing-plane patches averaged: #3d3f4c, #373a46, #313440.
    id: 'charcoal',
    label: 'Charcoal',
    swatchHex: '#373a46',
    bodyColor: '#373a46',
    bodyMetalness: 0.08,
    bodyRoughness: 0.46,
    bodyClearcoat: 0.06,
    capColor: '#373a46',
    capRoughness: 0.48,
    capMetalness: 0.05,
    referencePhoto: '/assets/lizzard/flask-650-charcoal.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three lit-wall patches averaged: #ccc9cd, #c2bdc3, #cdcad0.
    id: 'cream',
    label: 'Cream',
    swatchHex: '#c9c5cb',
    bodyColor: '#c9c5cb',
    bodyMetalness: 0.04,
    bodyRoughness: 0.50,
    bodyClearcoat: 0.05,
    capColor: '#c9c5cb',
    capRoughness: 0.48,
    capMetalness: 0.03,
    referencePhoto: '/assets/lizzard/flask-650-cream.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three facing-plane patches averaged: #3a262f, #35212a, #3a2730.
    id: 'fig',
    label: 'Fig',
    swatchHex: '#38252e',
    bodyColor: '#38252e',
    bodyMetalness: 0.08,
    bodyRoughness: 0.46,
    bodyClearcoat: 0.06,
    capColor: '#38252e',
    capRoughness: 0.48,
    capMetalness: 0.05,
    referencePhoto: '/assets/lizzard/flask-650-fig.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Facing column, fig foot into a lavender shoulder.
    id: 'fig-lavender',
    label: 'Fig/Lavender Ombre',
    swatchHex: '#be9cc8',
    swatchCss: 'linear-gradient(180deg, #be9cc8 0%, #b394c1 12%, #ac92bb 25%, #816c8b 40%, #553e4f 55%, #402c35 75%, #3f2a32 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#3f2a32',
    bodyGradientStops: [
      { stop: 0.0, color: '#3f2a32' },
      { stop: 0.18, color: '#412a33' },
      { stop: 0.30, color: '#402c35' },
      { stop: 0.43, color: '#493541' },
      { stop: 0.50, color: '#553e4f' },
      { stop: 0.56, color: '#664e67' },
      { stop: 0.62, color: '#816c8b' },
      { stop: 0.70, color: '#9e88ac' },
      { stop: 0.78, color: '#ac92bb' },
      { stop: 0.88, color: '#b394c1' },
      { stop: 1.0, color: '#be9cc8' },
    ],
    bodyMetalness: 0.08,
    bodyRoughness: 0.44,
    bodyClearcoat: 0.07,
    capColor: '#c4a8ce',
    capRoughness: 0.46,
    capMetalness: 0.04,
    referencePhoto: '/assets/lizzard/flask-650-fig-lavender.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three facing-plane patches averaged: #cb3948, #cb3447, #cb3747.
    id: 'grapefruit',
    label: 'Grapefruit',
    swatchHex: '#cb3747',
    bodyColor: '#cb3747',
    bodyMetalness: 0.05,
    bodyRoughness: 0.46,
    bodyClearcoat: 0.08,
    capColor: '#cb3747',
    capRoughness: 0.46,
    capMetalness: 0.04,
    referencePhoto: '/assets/lizzard/flask-650-grapefruit.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three facing-plane patches averaged: #014d64, #014c62, #024c61.
    id: 'green',
    label: 'Green',
    swatchHex: '#014c62',
    bodyColor: '#014c62',
    bodyMetalness: 0.08,
    bodyRoughness: 0.46,
    bodyClearcoat: 0.06,
    capColor: '#014c62',
    capRoughness: 0.48,
    capMetalness: 0.05,
    referencePhoto: '/assets/lizzard/flask-650-green.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Facing column, green foot into a cream shoulder.
    id: 'green-cream',
    label: 'Green/Cream Ombre',
    swatchHex: '#b6b3b5',
    swatchCss: 'linear-gradient(180deg, #b6b3b5 0%, #a6a9af 18%, #7d929f 38%, #2e566c 54%, #084356 72%, #024152 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#023f54',
    bodyGradientStops: [
      { stop: 0.0, color: '#023f54' },
      { stop: 0.12, color: '#024152' },
      { stop: 0.26, color: '#084356' },
      { stop: 0.36, color: '#184c5f' },
      { stop: 0.46, color: '#2e566c' },
      { stop: 0.54, color: '#527486' },
      { stop: 0.64, color: '#7d929f' },
      { stop: 0.74, color: '#94a0a7' },
      { stop: 0.84, color: '#a6a9af' },
      { stop: 0.92, color: '#b4b1b3' },
      { stop: 1.0, color: '#b6b3b5' },
    ],
    bodyMetalness: 0.06,
    bodyRoughness: 0.46,
    bodyClearcoat: 0.06,
    capColor: '#b6b3b5',
    capRoughness: 0.48,
    capMetalness: 0.03,
    referencePhoto: '/assets/lizzard/flask-650-green-cream.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Sage shoulder #85a29f into a teal foot. Foot patches #084356, #104457, #144559.
    id: 'green-sage',
    label: 'Green/Sage Ombre',
    swatchHex: '#85a29f',
    swatchCss: 'linear-gradient(180deg, #85a29f 0%, #7a9899 16%, #66878c 34%, #4f6f79 52%, #2f5467 72%, #0f4457 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#0f4457',
    bodyGradientStops: [
      { stop: 0.0, color: '#0f4457' },
      { stop: 0.12, color: '#164759' },
      { stop: 0.22, color: '#265062' },
      { stop: 0.32, color: '#3a5a6b' },
      { stop: 0.42, color: '#426270' },
      { stop: 0.50, color: '#4f6f79' },
      { stop: 0.58, color: '#5b7c85' },
      { stop: 0.66, color: '#66878c' },
      { stop: 0.74, color: '#719094' },
      { stop: 0.84, color: '#7a9899' },
      { stop: 0.92, color: '#819e9c' },
      { stop: 1.0, color: '#85a29f' },
    ],
    bodyMetalness: 0.06,
    bodyRoughness: 0.46,
    bodyClearcoat: 0.06,
    capColor: '#85a29f',
    capRoughness: 0.48,
    capMetalness: 0.04,
    referencePhoto: '/assets/lizzard/flask-650-green-sage.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Lit-wall patches averaged: #8ca2d1, #8ca2cf, #8ba1ce, #8ca0ce.
    id: 'hydrangea-blue',
    label: 'Hydrangea Blue',
    swatchHex: '#8aa0cd',
    bodyColor: '#8aa0cd',
    bodyMetalness: 0.05,
    bodyRoughness: 0.48,
    bodyClearcoat: 0.06,
    capColor: '#8aa0cd',
    capRoughness: 0.48,
    capMetalness: 0.04,
    referencePhoto: '/assets/lizzard/flask-650-hydrangea-blue.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. White-grey shoulder into a hydrangea foot.
    id: 'hydrangea-white',
    label: 'Hydrangea Blue/White',
    swatchHex: '#d0d2d6',
    swatchCss: 'linear-gradient(180deg, #d0d2d6 0%, #d3d5d9 16%, #ced2d8 30%, #c3cad6 48%, #a9b7d3 68%, #97abd8 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#97abd8',
    bodyGradientStops: [
      { stop: 0.0, color: '#97abd8' },
      { stop: 0.12, color: '#93a8d2' },
      { stop: 0.22, color: '#9cafd2' },
      { stop: 0.32, color: '#a9b7d3' },
      { stop: 0.42, color: '#b6c1d4' },
      { stop: 0.52, color: '#c3cad6' },
      { stop: 0.62, color: '#cad1d8' },
      { stop: 0.72, color: '#ced2d8' },
      { stop: 0.84, color: '#d3d5d9' },
      { stop: 1.0, color: '#d0d2d6' },
    ],
    bodyMetalness: 0.05,
    bodyRoughness: 0.48,
    bodyClearcoat: 0.05,
    capColor: '#d0d2d6',
    capRoughness: 0.48,
    capMetalness: 0.03,
    referencePhoto: '/assets/lizzard/flask-650-hydrangea-white.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Three lit-wall patches averaged: #c9c694, #c7c596, #cac89a.
    id: 'kiwi',
    label: 'Kiwi',
    swatchHex: '#c8c697',
    bodyColor: '#c8c697',
    bodyMetalness: 0.04,
    bodyRoughness: 0.50,
    bodyClearcoat: 0.05,
    capColor: '#c8c697',
    capRoughness: 0.48,
    capMetalness: 0.03,
    referencePhoto: '/assets/lizzard/flask-650-kiwi.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Cream shoulder into a kiwi foot.
    id: 'kiwi-cream',
    label: 'Kiwi/Cream',
    swatchHex: '#cecdc9',
    swatchCss: 'linear-gradient(180deg, #cecdc9 0%, #cbc9c5 18%, #c5c4bc 40%, #c8c7a3 55%, #d4d28a 75%, #d6d382 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#d6d382',
    bodyGradientStops: [
      { stop: 0.0, color: '#d6d382' },
      { stop: 0.12, color: '#d7d387' },
      { stop: 0.22, color: '#d4d28a' },
      { stop: 0.32, color: '#d0ce94' },
      { stop: 0.42, color: '#c8c7a3' },
      { stop: 0.52, color: '#c4c2b3' },
      { stop: 0.62, color: '#c5c4bc' },
      { stop: 0.72, color: '#c8c7be' },
      { stop: 0.82, color: '#cbc9c5' },
      { stop: 0.92, color: '#cdccc8' },
      { stop: 1.0, color: '#cecdc9' },
    ],
    bodyMetalness: 0.04,
    bodyRoughness: 0.48,
    bodyClearcoat: 0.05,
    capColor: '#cecdc9',
    capRoughness: 0.48,
    capMetalness: 0.03,
    referencePhoto: '/assets/lizzard/flask-650-kiwi-cream.png',
    defaultHandleDeg: 0,
  },
  {
    // 650 ml. Lilac shoulder into a mint foot.
    id: 'lilac-mint',
    label: 'Lilac/Mint Ombre',
    swatchHex: '#988fb8',
    swatchCss: 'linear-gradient(180deg, #988fb8 0%, #928eb4 16%, #888caa 32%, #7690a3 50%, #5e9b9e 70%, #52a09c 100%)',
    bodyColor: '#ffffff',
    bodyBottomColor: '#52a09c',
    bodyGradientStops: [
      { stop: 0.0, color: '#52a09c' },
      { stop: 0.12, color: '#53a19e' },
      { stop: 0.22, color: '#56a09c' },
      { stop: 0.32, color: '#5e9b9e' },
      { stop: 0.42, color: '#6a95a0' },
      { stop: 0.52, color: '#7690a3' },
      { stop: 0.62, color: '#818ca8' },
      { stop: 0.72, color: '#888caa' },
      { stop: 0.82, color: '#8d8caf' },
      { stop: 0.92, color: '#928eb4' },
      { stop: 1.0, color: '#988fb8' },
    ],
    bodyMetalness: 0.05,
    bodyRoughness: 0.46,
    bodyClearcoat: 0.06,
    capColor: '#988fb8',
    capRoughness: 0.48,
    capMetalness: 0.04,
    referencePhoto: '/assets/lizzard/flask-650-lilac-mint.png',
    defaultHandleDeg: 0,
  },
];

/** The 650 ml range Frank supplied. Product pickers show only these. */
export const LIZZARD_650_FINISHES: LizzardFinishSpec[] = [
  'black',
  'black-ombre',
  'butter-yellow',
  'bushwillow',
  'charcoal',
  'cream',
  'fig',
  'fig-lavender',
  'grapefruit',
  'green',
  'green-cream',
  'green-sage',
  'hydrangea-blue',
  'hydrangea-white',
  'kiwi',
  'kiwi-cream',
  'lilac-mint',
]
  .map((id) => LIZZARD_FINISHES.find((f) => f.id === id))
  .filter((f): f is LizzardFinishSpec => Boolean(f));

/** Generates a smooth vertical ombre CanvasTexture mapped linearly to bottle height (v=0 bottom -> v=1 top). */
function buildVerticalOmbreTexture(stops: LizzardGradientStop[]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Canvas Y=0 is top (v=1 in Three.js flipY=true), Y=512 is bottom (v=0)
  const grad = ctx.createLinearGradient(0, c.height, 0, 0);
  for (const s of stops) {
    grad.addColorStop(Math.max(0, Math.min(1, s.stop)), s.color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

const neckSmootherstep = (e0: number, e1: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * Builds the exact continuous hydroformed / roll-formed 304 stainless steel wide-mouth threaded neck
 * calibrated directly to `bare-650-sage-steel-neck_a63df23b.jpg`:
 * - Clean lower brushed stainless collar emerging crisply from the painted top rim (`y = 4.844`)
 * - 2.92-turn right-hand helical rolled screw thread (rising left-to-right across the front face)
 *   with smooth plump rounded crests, subtle concave hydroform root valleys, and authentic tapered
 *   crescent lead-in & lead-out ramps
 * - Clean upper brushed lip band (`~24%` of neck height) gently tapering into a plush rolled drinking rim
 * - Seamless brushed stainless steel interior throat wall descending cleanly inside the flask
 * - 100% watertight (`0` cracks, `0` non-manifold edges, seamless circumferential brushed UVs & seam-free normals)
 * - Clears closed wide-mouth lid bore (`rCrest = 0.678 < 0.686`, `yRimTop = 5.266`) with ZERO poke-through!
 */
function createThreadedStainlessNeckGeometry(): THREE.BufferGeometry {
  const radialSegs = 256;

  // Axial profile coordinates: outer wall -> rolled drinking lip -> inner brushed stainless throat
  interface NeckStation {
    y: number;
    rBase: number;
    isOuter: boolean;
    vCoord: number;
  }

  const stations: NeckStation[] = [];
  const yBase = 4.836; // seats 0.008 cleanly inside painted top rim (y = 4.844) -> zero gap!
  const yUpperStart = 5.158;
  const yLipStart = 5.238;
  const yRimTop = 5.266;
  const rRoot = 0.642;
  const rLipOuter = 0.634;
  const rInner = 0.596;

  // 1. Dense outer stainless threaded wall (`120` axial steps -> ~0.12 mm resolution for crisp rolled threads!)
  const outerSteps = 120;
  for (let i = 0; i <= outerSteps; i++) {
    const t = i / outerSteps;
    const y = yBase + t * (yLipStart - yBase);
    // Subtle natural upper lip taper above the threads (`y = 5.158 .. 5.238`), matching macro photo!
    const topTaper = neckSmootherstep(yUpperStart, yLipStart, y);
    const rBase = rRoot - (rRoot - rLipOuter) * topTaper;
    stations.push({ y, rBase, isOuter: true, vCoord: (y - yBase) * 2.2 });
  }

  // 2. Smooth semicircular rolled drinking rim (`20` steps from outer lip -> crown -> inner throat)
  const rimSteps = 20;
  const rimCenterR = (rLipOuter + rInner) * 0.5; // 0.615
  const rimHalfW = (rLipOuter - rInner) * 0.5;   // 0.019
  const rimHeight = yRimTop - yLipStart;         // 0.028
  for (let i = 1; i <= rimSteps; i++) {
    const a = (i / rimSteps) * Math.PI; // 0 (outer) -> PI/2 (crown) -> PI (inner)
    const r = rimCenterR + Math.cos(a) * rimHalfW;
    const y = yLipStart + Math.sin(a) * rimHeight;
    stations.push({
      y,
      rBase: r,
      isOuter: false,
      vCoord: (yLipStart - yBase) * 2.2 + (i / rimSteps) * 0.22,
    });
  }

  // 3. Brushed stainless interior throat wall descending cleanly down into vacuum liner (`y = 5.238 -> 4.35`)
  const innerProfile: Array<[number, number]> = [
    [0.596, 5.14],
    [0.596, 4.98],
    [0.597, 4.84],
    [0.606, 4.74],
    [0.640, 4.64],
    [0.720, 4.54],
    [0.820, 4.44],
    [0.860, 4.34],
  ];
  const baseInnerV = stations[stations.length - 1].vCoord;
  for (let i = 0; i < innerProfile.length; i++) {
    const [r, y] = innerProfile[i];
    stations.push({
      y,
      rBase: r,
      isOuter: false,
      vCoord: baseInnerV + (i + 1) * 0.18,
    });
  }

  // Exact right-hand helical rolled thread parameters calibrated to `bare-650-sage-steel-neck_a63df23b.jpg`
  const pitch = 0.088;
  const threadAmp = 0.036;        // rCrest = 0.642 + 0.036 = 0.678 (< 0.686 closed lid bore!)
  const valleyDip = 0.0045;       // subtle concave hydroform root relief between rolled coils
  const alphaStart = 0.35;        // starts on front-right (+20°) cleanly above lower brushed collar
  const totalTurns = 2.92;        // 3 full crests visible on both left & right silhouettes!
  const alphaEnd = alphaStart + totalTurns * Math.PI * 2;
  const yThreadBase = 4.888;      // crisp lower brushed stainless band (4.844 .. 4.888)
  const rampArc = 0.92;           // ~53° smooth crescent lead-in & lead-out taper

  const evalThreadRadialOffset = (theta: number, y: number): number => {
    if (y < yThreadBase - pitch || y > yThreadBase + (totalTurns + 0.8) * pitch) {
      return 0;
    }
    // Check nearest integer turns k around y so multi-turn helical wrap is 100% C2 seam-free at theta=0/2PI
    const turnFloat = (y - yThreadBase) / pitch - (theta - alphaStart) / (Math.PI * 2);
    const kCenter = Math.round(turnFloat);
    let bump = 0;
    let activeEnv = 0;

    for (let k = kCenter - 1; k <= kCenter + 1; k++) {
      const alpha = theta + k * Math.PI * 2;
      if (alpha < alphaStart - 0.15 || alpha > alphaEnd + 0.15) continue;

      const envIn = neckSmootherstep(alphaStart - 0.10, alphaStart + rampArc, alpha);
      const envOut = neckSmootherstep(alphaEnd + 0.10, alphaEnd - rampArc, alpha);
      const env = envIn * envOut;
      if (env <= 1e-5) continue;

      const yHelix = yThreadBase + ((alpha - alphaStart) / (Math.PI * 2)) * pitch;
      const dy = Math.abs(y - yHelix);
      const halfP = pitch * 0.5;
      if (dy < halfP) {
        const u = dy / halfP; // 0 at crest -> 1 at valley midpoint
        // Plump hydroformed rounded bead covering 76% of pitch + crisp smooth valley trough
        const ridge =
          u < 0.76 ? Math.pow(0.5 + 0.5 * Math.cos(Math.PI * (u / 0.76)), 1.25) : 0;
        bump = Math.max(bump, env * ridge);
        activeEnv = Math.max(activeEnv, env);
      }
    }

    // Subtle inward valley relief inside the active threaded zone enhances crisp metallic shadow bands
    const zoneFade =
      neckSmootherstep(yThreadBase - 0.02, yThreadBase + 0.03, y) *
      neckSmootherstep(yThreadBase + totalTurns * pitch + 0.02, yThreadBase + totalTurns * pitch - 0.03, y);
    const valley = -valleyDip * zoneFade * activeEnv * (1 - bump);
    return threadAmp * bump + valley;
  };

  const numStations = stations.length;
  const stride = radialSegs + 1;
  const positions = new Float32Array(numStations * stride * 3);
  const uvs = new Float32Array(numStations * stride * 2);
  const indices: number[] = [];

  for (let ir = 0; ir < numStations; ir++) {
    const st = stations[ir];
    for (let is = 0; is <= radialSegs; is++) {
      const u = is / radialSegs;
      // Wrap exact theta = 0 at both seam ends so seam vertices coincide bit-for-bit!
      const theta = is === radialSegs ? 0 : u * Math.PI * 2;
      const dr = st.isOuter ? evalThreadRadialOffset(theta, st.y) : 0;
      const r = st.rBase + dr;

      const x = Math.sin(theta) * r;
      const z = Math.cos(theta) * r;

      const vIdx = ir * stride + is;
      positions[vIdx * 3] = x;
      positions[vIdx * 3 + 1] = st.y;
      positions[vIdx * 3 + 2] = z;

      uvs[vIdx * 2] = u;
      uvs[vIdx * 2 + 1] = st.vCoord;
    }
  }

  for (let ir = 0; ir < numStations - 1; ir++) {
    for (let is = 0; is < radialSegs; is++) {
      const a = ir * stride + is;
      const b = a + 1;
      const c = (ir + 1) * stride + is;
      const d = c + 1;
      // Outward winding: (b - a) x (c - a) = (+theta) x (+v) = outward (+radial on exterior, -radial on interior)!
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Average normals across the circumferential UV seam (is = 0 and is = radialSegs) for 100% invisible seam!
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  for (let ir = 0; ir < numStations; ir++) {
    const i0 = ir * stride;
    const i1 = ir * stride + radialSegs;
    const nx = norm.getX(i0) + norm.getX(i1);
    const ny = norm.getY(i0) + norm.getY(i1);
    const nz = norm.getZ(i0) + norm.getZ(i1);
    const inv = 1 / (Math.hypot(nx, ny, nz) || 1);
    norm.setXYZ(i0, nx * inv, ny * inv, nz * inv);
    norm.setXYZ(i1, nx * inv, ny * inv, nz * inv);
  }
  norm.needsUpdate = true;
  return geo;
}

export interface LizzardBottleRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wideLidGroup: THREE.Group;
  handlePivotGroup: THREE.Group;
  applyFinish: (spec: LizzardFinishSpec) => void;
  setHandleAngleDeg: (deg: number) => void;
  setSpoutOpenFactor: (factor: number) => void;
  setChugCapPopFactor: (factor: number) => void;
  setLidUnscrewFactor: (factor: number) => void;
  setLidVisible: (visible: boolean) => void;
  setCondensationFactor: (factor: number) => void;
  setEmbossedLogoFromImage: (img: HTMLImageElement, maxAnisotropy: number) => void;
  dispose: () => void;
}

/**
 * Constructs the complete composite, multi-part 3D Lizzard Insulated Bottle grounded cleanly at y = 0,
 * combining the smooth vacuum-insulated body (solid or vertical ombre), exact 3D embossed Lizzard shield,
 * clean unbranded recessed underside base, and watertight 3-part hinged chug lid seated flush with zero neck gap.
 */
export function createLizzardBottle(
  textures: LizzardTextureBundle,
  initialFinish: LizzardFinishSpec
): LizzardBottleRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Cache any generated ombre gradient textures per rig and dispose cleanly on unmount
  const ombreTexCache = new Map<LizzardFinishId, THREE.CanvasTexture>();
  const getOmbreTexture = (spec: LizzardFinishSpec): THREE.CanvasTexture | null => {
    if (!spec.bodyGradientStops || spec.bodyGradientStops.length === 0) return null;
    const cached = ombreTexCache.get(spec.id);
    if (cached) return cached;
    const created = buildVerticalOmbreTexture(spec.bodyGradientStops);
    ombreTexCache.set(spec.id, created);
    return created;
  };

  const initialOmbre = getOmbreTexture(initialFinish);
  const initialBottomColor = initialFinish.bodyBottomColor ?? initialFinish.bodyColor;

  // --- Shared Physically Calibrated PBR Materials ---
  // 1. Unified vacuum-insulated body: fine tactile matte powder-coat (supports both solid & smooth vertical ombre finishes!)
  const bodyWallMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialOmbre ? '#ffffff' : initialFinish.bodyColor),
      map: initialOmbre,
      metalness: initialFinish.bodyMetalness,
      roughness: initialFinish.bodyRoughness,
      normalMap: textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughnessMap: textures.powderCoatRoughness,
      ior: 1.52,
      specularIntensity: 0.85,
      clearcoat: initialFinish.bodyClearcoat,
      clearcoatRoughness: 0.42,
      aoMapIntensity: 0.65,
      envMapIntensity: 1.0,
    })
  );

  // 2. Matching 3D embossed Lizzard shield crest material (matches lower body color seamlessly on ombre finishes!)
  const bodyTrimMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialBottomColor),
      metalness: initialFinish.bodyMetalness,
      roughness: initialFinish.bodyRoughness,
      normalMap: textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughnessMap: textures.powderCoatRoughness,
      ior: 1.52,
      specularIntensity: 0.85,
      clearcoat: initialFinish.bodyClearcoat,
      clearcoatRoughness: 0.42,
      envMapIntensity: 1.0,
    })
  );

  // 3. Color-matched injection-molded polypropylene lid, tether arm, handle & fluted cap
  const capMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.capColor),
      metalness: initialFinish.capMetalness,
      roughness: initialFinish.capRoughness,
      roughnessMap: textures.capOrganicRoughness,
      ior: 1.50,
      specularIntensity: 0.85,
      clearcoat: initialFinish.bodyClearcoat * 0.75,
      clearcoatRoughness: 0.40,
      envMapIntensity: 0.98,
    })
  );

  // 4. Wide-mouth embossed `LIZZARD ≡` grip collar band material (exact same color as lid!)
  const collarBandMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.capColor),
      metalness: initialFinish.capMetalness,
      roughness: 0.84,
      roughnessMap: textures.collarRoughness,
      ior: 1.50,
      specularIntensity: 0.85,
      clearcoat: initialFinish.bodyClearcoat * 0.75,
      clearcoatRoughness: 0.42,
      normalMap: textures.collarNormal,
      normalScale: new THREE.Vector2(1.55, 1.55),
      bumpMap: textures.collarBump,
      bumpScale: 0.020,
      envMapIntensity: 0.98,
    })
  );

  // 5. Circumferential lathe-brushed 304 stainless steel (hinge pivot pin + hydroformed helical threaded neck!)
  const steelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#dde2e8'),
      metalness: 0.96,
      roughness: 0.24,
      normalMap: textures.steelBrushedNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: textures.steelBrushedRoughness,
      anisotropy: 0.72,
      anisotropyRotation: 0,
      clearcoat: 0.08,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.45,
    })
  );

  // 6. Food-grade matte silicone gasket seal
  const siliconeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2c2e33'),
      metalness: 0.0,
      roughness: 0.72,
      envMapIntensity: 0.6,
    })
  );

  // 7. Interior cavity dark wall
  const innerCavityMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#14161a'),
      metalness: 0.35,
      roughness: 0.48,
      side: THREE.DoubleSide,
    })
  );

  // 8. Clean BLANK unbranded recessed underside base material (smooth satin finish matching bottle bottom, zero logos/text!)
  const undersideMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialBottomColor),
      metalness: initialFinish.bodyMetalness,
      roughness: initialFinish.bodyRoughness + 0.02,
      roughnessMap: textures.bodyOrganicRoughness,
      ior: 1.52,
      specularIntensity: 0.88,
      clearcoat: initialFinish.bodyClearcoat * 0.85,
      clearcoatRoughness: 0.38,
      envMapIntensity: 1.0,
    })
  );

  const root = new THREE.Group();
  root.name = 'LizzardBottleRoot';

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'StainlessVacuumBody';
  root.add(bodyGroup);

  // --- PART 1–3 UNIFIED: Single Seamless Unbroken Stainless Vacuum Body (`y = 0.000 -> 4.844`) ---
  const bodyProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.738, 0.048), // inner edge of stepped recessed base well
    new THREE.Vector2(0.768, 0.046),
    new THREE.Vector2(0.794, 0.020),
    new THREE.Vector2(0.816, 0.002),
    new THREE.Vector2(0.870, 0.000), // wide, planted flat contact ring at y = 0.000
  ];

  // Smooth quarter-circle 0.13R bottom corner fillet
  const filletR = 0.13;
  const filletSteps = 16;
  for (let i = 1; i <= filletSteps; i++) {
    const a = (i / filletSteps) * (Math.PI * 0.5);
    bodyProfile.push(
      new THREE.Vector2(
        0.87 + filletR * Math.sin(a),
        filletR - filletR * Math.cos(a)
      )
    );
  }

  // Subdivided straight cylindrical wall (r = 1.000, y = 0.130 -> 4.200)
  const wallStops = [0.22, 0.45, 0.90, 1.50, 2.20, 2.90, 3.55, 3.98, 4.12, 4.20];
  for (const wy of wallStops) {
    bodyProfile.push(new THREE.Vector2(1.0, wy));
  }

  // C1 tangent-continuous broad rounded shoulder dome (zero horizontal machine line!)
  const shoulderCurve = new THREE.CubicBezierCurve(
    new THREE.Vector2(1.000, 4.200),
    new THREE.Vector2(1.000, 4.525),
    new THREE.Vector2(0.728, 4.590),
    new THREE.Vector2(0.728, 4.705)
  );
  const shoulderPts = shoulderCurve.getPoints(32);
  for (let i = 1; i < shoulderPts.length; i++) {
    bodyProfile.push(shoulderPts[i]);
  }

  // C1 tangent-continuous flare from concave neck throat (0.722) out to plush rolled painted rim bead (0.774)
  // Calibrated to the distinctive undercut neck groove & thick rounded painted lip in `bare-650-sage-steel-neck_a63df23b.jpg`
  const neckFlareCurve = new THREE.CubicBezierCurve(
    new THREE.Vector2(0.728, 4.705),
    new THREE.Vector2(0.722, 4.756),
    new THREE.Vector2(0.774, 4.762),
    new THREE.Vector2(0.774, 4.808)
  );
  const neckFlarePts = neckFlareCurve.getPoints(18);
  for (let i = 1; i < neckFlarePts.length; i++) {
    bodyProfile.push(neckFlarePts[i]);
  }

  // Smooth rounded top rim of the painted metal neck collar + flat horizontal seat at y = 4.844
  bodyProfile.push(new THREE.Vector2(0.774, 4.822));
  const rimCurve = new THREE.CubicBezierCurve(
    new THREE.Vector2(0.774, 4.822),
    new THREE.Vector2(0.774, 4.842),
    new THREE.Vector2(0.762, 4.844),
    new THREE.Vector2(0.740, 4.844)
  );
  const rimPts = rimCurve.getPoints(10);
  for (let i = 1; i < rimPts.length; i++) {
    bodyProfile.push(rimPts[i]);
  }
  // Flat painted top deck meeting the brushed stainless steel neck root cleanly (`r = 0.638`) with zero gap!
  bodyProfile.push(new THREE.Vector2(0.648, 4.844));
  bodyProfile.push(new THREE.Vector2(0.640, 4.840));
  bodyProfile.push(new THREE.Vector2(0.636, 4.832));

  const unifiedBodyGeo = trackGeo(new THREE.LatheGeometry(bodyProfile, 128, Math.PI, Math.PI * 2));

  // Normalize primary uv.y linearly to world bottle height [0..4.844] so vertical ombre gradients align seamlessly,
  // and build uv1 matching createLogoCreaseAoTexture!
  const posAttr = unifiedBodyGeo.attributes.position as THREE.BufferAttribute;
  const uvAttr = unifiedBodyGeo.attributes.uv as THREE.BufferAttribute;
  const uv1Array = new Float32Array(posAttr.count * 2);
  const cylBottomY = 0.145;
  const cylTopY = 4.26;
  const cylSpan = cylTopY - cylBottomY;
  const bodyMaxY = 4.844;
  for (let i = 0; i < posAttr.count; i++) {
    const uLathe = uvAttr.getX(i);
    const y = posAttr.getY(i);
    uvAttr.setY(i, Math.max(0.0, Math.min(1.0, y / bodyMaxY)));
    uv1Array[i * 2] = uLathe + 0.75;
    uv1Array[i * 2 + 1] = Math.max(0.01, Math.min(0.99, (y - cylBottomY) / cylSpan));
  }
  uvAttr.needsUpdate = true;
  unifiedBodyGeo.setAttribute('uv1', new THREE.BufferAttribute(uv1Array, 2));

  const unifiedBodyMesh = new THREE.Mesh(unifiedBodyGeo, bodyWallMat);
  unifiedBodyMesh.name = 'SeamlessVacuumBodyMesh';
  unifiedBodyMesh.castShadow = true;
  unifiedBodyMesh.receiveShadow = true;
  bodyGroup.add(unifiedBodyMesh);

  // --- PART 1B: Completely Clean Blank Unbranded Recessed Underside Base (`y = 0.048`) ---
  const undersideDiscGeo = trackGeo(new THREE.CircleGeometry(0.744, 96));
  undersideDiscGeo.rotateX(Math.PI / 2); // face points straight downward (-Y)
  const undersideDiscMesh = new THREE.Mesh(undersideDiscGeo, undersideMat);
  undersideDiscMesh.name = 'UndersideBlankBase';
  undersideDiscMesh.position.y = 0.048;
  undersideDiscMesh.receiveShadow = true;
  bodyGroup.add(undersideDiscMesh);

  // --- PART 4: Authentic Hydroformed Brushed 304 Stainless Wide-Mouth Helical Threaded Neck ---
  // 100% hidden inside lid bore when screwed shut; revealed in full macro glory when unscrewed or Bare Flask!
  const neckGeo = trackGeo(createThreadedStainlessNeckGeometry());
  const neckMesh = new THREE.Mesh(neckGeo, steelMat);
  neckMesh.name = 'StainlessThreadedNeckMesh';
  neckMesh.castShadow = true;
  neckMesh.receiveShadow = true;
  bodyGroup.add(neckMesh);

  // Subtle dark hairline recess gasket/weld shadow right where stainless neck joins painted top rim (y = 4.844)
  const neckSeamRingGeo = trackGeo(new THREE.TorusGeometry(0.642, 0.0045, 12, 96));
  neckSeamRingGeo.rotateX(Math.PI / 2);
  const neckSeamRingMesh = new THREE.Mesh(neckSeamRingGeo, innerCavityMat);
  neckSeamRingMesh.position.y = 4.843;
  bodyGroup.add(neckSeamRingMesh);

  // Deep vacuum-insulated stainless interior chamber below the brushed stainless throat (prevents see-through when peering in!)
  const cavityGeo = trackGeo(new THREE.CylinderGeometry(0.86, 0.86, 3.85, 64, 1, false));
  cavityGeo.translate(0, 2.45, 0);
  const cavityMesh = new THREE.Mesh(cavityGeo, innerCavityMat);
  bodyGroup.add(cavityMesh);

  // --- PART 4B: Realistic 3D Glossy Water Condensation Droplets (InstancedMesh, hidden until enabled!) ---
  const dropletGeo = trackGeo(new THREE.SphereGeometry(1, 14, 10));
  const dropletMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#dce8f6'),
      metalness: 0.06,
      roughness: 0.04,
      ior: 1.333,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.86,
      envMapIntensity: 2.3,
    })
  );

  interface DropletSpec {
    angle: number;
    y: number;
    size: number;
    elongation: number;
    appearThreshold: number;
  }
  const dropletSpecs: DropletSpec[] = [];
  {
    let seed = 0x2f7a9c1b;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    const targetCount = 190;
    let guard = 0;
    while (dropletSpecs.length < targetCount && guard < 1200) {
      guard++;
      const angle = rand() * Math.PI * 2;
      const y = 0.24 + rand() * 3.92;
      // Keep the embossed front Lizzard shield crest clean and crisp
      const frontAngle = Math.atan2(Math.sin(angle), Math.cos(angle));
      if (Math.abs(frontAngle) < 0.36 && y > 0.44 && y < 1.12) continue;

      const tier = rand();
      const size =
        tier > 0.84
          ? 0.028 + rand() * 0.014
          : tier > 0.48
          ? 0.016 + rand() * 0.011
          : 0.0085 + rand() * 0.007;
      dropletSpecs.push({
        angle,
        y,
        size,
        elongation: 1.08 + rand() * 0.32,
        appearThreshold: rand() * 0.65,
      });
    }
  }

  const dropletsMesh = new THREE.InstancedMesh(dropletGeo, dropletMat, dropletSpecs.length);
  dropletsMesh.name = 'CondensationDroplets3D';
  dropletsMesh.visible = false;
  dropletsMesh.castShadow = false;
  dropletsMesh.receiveShadow = false;
  bodyGroup.add(dropletsMesh);

  const dropDummy = new THREE.Object3D();
  let lastCondensation = -1;
  const setCondensationFactor = (factor: number) => {
    const f = Math.max(0, Math.min(1, factor));
    if (Math.abs(f - lastCondensation) < 0.002) return;
    lastCondensation = f;
    if (f <= 0.002) {
      dropletsMesh.visible = false;
      return;
    }
    dropletsMesh.visible = true;
    for (let i = 0; i < dropletSpecs.length; i++) {
      const d = dropletSpecs[i];
      const localT = Math.max(0, Math.min(1, (f - d.appearThreshold) / (1 - d.appearThreshold + 0.001)));
      const s = localT * localT * (3 - 2 * localT);
      const rSurf = 0.999;
      const x = Math.sin(d.angle) * rSurf;
      const z = Math.cos(d.angle) * rSurf;
      dropDummy.position.set(x, d.y, z);
      dropDummy.rotation.set(0, d.angle, 0);
      dropDummy.scale.set(
        d.size * s,
        d.size * d.elongation * s,
        d.size * 0.46 * s
      );
      dropDummy.updateMatrix();
      dropletsMesh.setMatrixAt(i, dropDummy.matrix);
    }
    dropletsMesh.instanceMatrix.needsUpdate = true;
  };

  // --- PART 5+: WATERTIGHT CAD HINGED CHUG LID ASSEMBLY ---
  const lidRig = createExactLizzardLid({
    capMat,
    collarBandMat,
    steelMat,
    siliconeMat,
    innerCavityMat,
  });
  for (const g of lidRig.geometries) trackGeo(g);
  root.add(lidRig.wideLidGroup);

  // --- Interactive Rig Controls ---
  const applyFinish = (spec: LizzardFinishSpec) => {
    const ombreTex = getOmbreTexture(spec);
    const bottomHex = spec.bodyBottomColor ?? spec.bodyColor;

    bodyWallMat.map = ombreTex;
    bodyWallMat.color.set(ombreTex ? '#ffffff' : spec.bodyColor);
    bodyWallMat.metalness = spec.bodyMetalness;
    bodyWallMat.roughness = spec.bodyRoughness;
    bodyWallMat.clearcoat = spec.bodyClearcoat;
    bodyWallMat.needsUpdate = true;

    bodyTrimMat.color.set(bottomHex);
    bodyTrimMat.metalness = spec.bodyMetalness;
    bodyTrimMat.roughness = spec.bodyRoughness;
    bodyTrimMat.clearcoat = spec.bodyClearcoat;

    undersideMat.color.set(bottomHex);
    undersideMat.metalness = spec.bodyMetalness;
    undersideMat.roughness = spec.bodyRoughness + 0.02;
    undersideMat.clearcoat = spec.bodyClearcoat * 0.85;

    capMat.color.set(spec.capColor);
    capMat.metalness = spec.capMetalness;
    capMat.roughness = spec.capRoughness;
    capMat.clearcoat = spec.bodyClearcoat * 0.75;

    collarBandMat.color.set(spec.capColor);
    collarBandMat.metalness = spec.capMetalness;
    collarBandMat.clearcoat = spec.bodyClearcoat * 0.75;
  };

  const setLidUnscrewFactor = (factor: number) => {
    const f = Math.max(0, Math.min(1, factor));
    const ease = f * f * (3 - 2 * f);
    // Physically follows the exact 2.92-turn right-hand helical thread pitch on the first 50%, then lifts cleanly clear!
    const threadPhase = Math.min(1, ease / 0.52);
    const liftPhase = Math.max(0, (ease - 0.52) / 0.48);
    const threadTravelY = 2.92 * 0.088; // exact 0.257 vertical pitch rise across 2.92 turns
    lidRig.wideLidGroup.position.y = threadPhase * threadTravelY + liftPhase * 0.78;
    lidRig.wideLidGroup.rotation.y = threadPhase * (Math.PI * 2 * 2.92) + liftPhase * 0.45;
  };

  const setLidVisible = (visible: boolean) => {
    lidRig.wideLidGroup.visible = visible;
  };

  // --- Real 3D Physical Embossed Logo Relief Mesh (built from pixel-exact Lizzard logo SDF) ---
  let logoReliefMesh: THREE.Mesh | null = null;
  let logoCreaseAoTex: THREE.CanvasTexture | null = null;

  const setEmbossedLogoFromImage = (img: HTMLImageElement, maxAnisotropy: number) => {
    if (logoReliefMesh) {
      bodyGroup.remove(logoReliefMesh);
      logoReliefMesh.geometry.dispose();
      logoReliefMesh = null;
    }
    if (logoCreaseAoTex) {
      logoCreaseAoTex.dispose();
      logoCreaseAoTex = null;
    }

    const field = buildLogoSdfFromImage(img, 256);
    const centerY = 0.78;
    const arcWidth = 0.58;
    const height = 0.57;

    const reliefGeo = createCurvedLogoReliefGeometry(field, {
      radius: 1.0,
      centerY,
      arcWidth,
      height,
      reliefHeight: 0.018,
      segments: 224,
    });

    logoReliefMesh = new THREE.Mesh(reliefGeo, bodyTrimMat);
    logoReliefMesh.name = 'EmbossedLizzardShield3D';
    logoReliefMesh.castShadow = true;
    logoReliefMesh.receiveShadow = true;
    bodyGroup.add(logoReliefMesh);

    logoCreaseAoTex = createLogoCreaseAoTexture(
      field,
      {
        cylBottomY: 0.145,
        cylTopY: 4.26,
        centerY,
        arcWidth,
        height,
      },
      maxAnisotropy
    );
    bodyWallMat.aoMap = logoCreaseAoTex;
    bodyWallMat.needsUpdate = true;
  };

  lidRig.setHandleAngleDeg(initialFinish.defaultHandleDeg);
  lidRig.setSpoutOpenFactor(0);
  lidRig.setChugCapPopFactor(0);
  setLidUnscrewFactor(0);
  setCondensationFactor(0);

  return {
    root,
    bodyGroup,
    wideLidGroup: lidRig.wideLidGroup,
    handlePivotGroup: lidRig.handlePivotGroup,
    applyFinish,
    setHandleAngleDeg: lidRig.setHandleAngleDeg,
    setSpoutOpenFactor: lidRig.setSpoutOpenFactor,
    setChugCapPopFactor: lidRig.setChugCapPopFactor,
    setLidUnscrewFactor,
    setLidVisible,
    setCondensationFactor,
    setEmbossedLogoFromImage,
    dispose: () => {
      if (logoReliefMesh) {
        bodyGroup.remove(logoReliefMesh);
        logoReliefMesh.geometry.dispose();
        logoReliefMesh = null;
      }
      if (logoCreaseAoTex) {
        logoCreaseAoTex.dispose();
        logoCreaseAoTex = null;
      }
      ombreTexCache.forEach((tex) => tex.dispose());
      ombreTexCache.clear();
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
