import * as THREE from 'three';
import {
  buildLogoSdfFromImage,
  LogoSdfField,
} from './lizzardLogoRelief';

export type SiliconeBumperColorId =
  | 'black'
  | 'blush'
  | 'bushwillow'
  | 'butter-yellow'
  | 'cream'
  | 'desert'
  | 'froth'
  | 'grapefruit'
  | 'green'
  | 'hydrangea-blue'
  | 'lavender'
  | 'midnight-blue'
  | 'olive'
  | 'ocean-blue'
  | 'pink'
  | 'sage'
  | 'sand';

export interface SiliconeBumperColorSpec {
  id: SiliconeBumperColorId;
  label: string;
  hex: string;
  swatchHex: string;
  sheenHex: string;
  roughness: number;
  specularIntensity: number;
  sheen: number;
  envMapIntensity: number;
  refPhoto?: string;
}

/**
 * Official Lizzard Silicone Protective Bumper colorway lineup (17 colors):
 * Batch 1: Black, Blush, Bushwillow, Butter Yellow, Cream, Desert
 * Batch 2 (3-region pixel-averaged directly from official studio photos):
 *   - Froth (`image_580611ee.png`) -> avg #ded9c8
 *   - Grapefruit (`image_7d91974f.png`) -> avg #d6645f
 *   - Green (`image_a35c9846.png`) -> avg #025469
 *   - Hydrangea Blue (`image_d6f65626.png`) -> avg #8196cd
 *   - Lavender (`image_18616d90.png`) -> avg #baa9c9
 *   - Midnight Blue (`image_98cc011b.png`) -> avg #475895
 */
export const SILICONE_BUMPER_COLORS: SiliconeBumperColorSpec[] = [
  {
    id: 'black',
    label: 'Black',
    hex: '#090a0d',
    swatchHex: '#131418',
    sheenHex: '#1a1c22',
    roughness: 0.58,
    specularIntensity: 0.36,
    sheen: 0.10,
    envMapIntensity: 0.44,
    refPhoto: '/assets/aistudio/image_4ff15436.png',
  },
  {
    id: 'blush',
    label: 'Blush',
    hex: '#d9aeb8',
    swatchHex: '#deb5be',
    sheenHex: '#f0d2d9',
    roughness: 0.62,
    specularIntensity: 0.48,
    sheen: 0.16,
    envMapIntensity: 0.72,
  },
  {
    id: 'bushwillow',
    label: 'Bushwillow',
    hex: '#4c573d',
    swatchHex: '#556146',
    sheenHex: '#6e7b5c',
    roughness: 0.64,
    specularIntensity: 0.44,
    sheen: 0.14,
    envMapIntensity: 0.66,
  },
  {
    id: 'butter-yellow',
    label: 'Butter Yellow',
    hex: '#ead07f',
    swatchHex: '#efd88d',
    sheenHex: '#f8e9b5',
    roughness: 0.61,
    specularIntensity: 0.48,
    sheen: 0.16,
    envMapIntensity: 0.72,
  },
  {
    id: 'cream',
    label: 'Cream',
    hex: '#e2d9ca',
    swatchHex: '#e7dfd1',
    sheenHex: '#f4eee4',
    roughness: 0.61,
    specularIntensity: 0.48,
    sheen: 0.16,
    envMapIntensity: 0.72,
  },
  {
    id: 'desert',
    label: 'Desert',
    hex: '#9a866f',
    swatchHex: '#a38f78',
    sheenHex: '#bfb09c',
    roughness: 0.63,
    specularIntensity: 0.46,
    sheen: 0.15,
    envMapIntensity: 0.68,
  },
  {
    id: 'froth',
    label: 'Froth',
    hex: '#d5cfbd',
    swatchHex: '#ded9c8',
    sheenHex: '#ece8dc',
    roughness: 0.61,
    specularIntensity: 0.44,
    sheen: 0.14,
    envMapIntensity: 0.68,
    refPhoto: '/assets/aistudio/image_580611ee.png',
  },
  {
    id: 'grapefruit',
    label: 'Grapefruit',
    hex: '#cf5853',
    swatchHex: '#d6645f',
    sheenHex: '#e68c88',
    roughness: 0.61,
    specularIntensity: 0.44,
    sheen: 0.14,
    envMapIntensity: 0.65,
    refPhoto: '/assets/aistudio/image_7d91974f.png',
  },
  {
    id: 'green',
    label: 'Green',
    hex: '#01485b',
    swatchHex: '#025469',
    sheenHex: '#1b768c',
    roughness: 0.60,
    specularIntensity: 0.40,
    sheen: 0.12,
    envMapIntensity: 0.54,
    refPhoto: '/assets/aistudio/image_a35c9846.png',
  },
  {
    id: 'hydrangea-blue',
    label: 'Hydrangea Blue',
    hex: '#768bc4',
    swatchHex: '#8196cd',
    sheenHex: '#a8b9e4',
    roughness: 0.61,
    specularIntensity: 0.45,
    sheen: 0.15,
    envMapIntensity: 0.68,
    refPhoto: '/assets/aistudio/image_d6f65626.png',
  },
  {
    id: 'lavender',
    label: 'Lavender',
    hex: '#b19fc1',
    swatchHex: '#baa9c9',
    sheenHex: '#d6cae1',
    roughness: 0.61,
    specularIntensity: 0.45,
    sheen: 0.15,
    envMapIntensity: 0.68,
    refPhoto: '/assets/aistudio/image_18616d90.png',
  },
  {
    id: 'midnight-blue',
    label: 'Midnight Blue',
    hex: '#3d4d88',
    swatchHex: '#475895',
    sheenHex: '#6c7db9',
    roughness: 0.60,
    specularIntensity: 0.42,
    sheen: 0.13,
    envMapIntensity: 0.58,
    refPhoto: '/assets/aistudio/image_98cc011b.png',
  },
  {
    // 3 face patches averaged: #3a4d34, #3a5134, #35472f
    id: 'olive',
    label: 'Olive',
    hex: '#30442a',
    swatchHex: '#384c32',
    sheenHex: '#6e7c68',
    roughness: 0.63,
    specularIntensity: 0.44,
    sheen: 0.14,
    envMapIntensity: 0.64,
    refPhoto: '/assets/lizzard/bumper-olive.png',
  },
  {
    // 3 face patches averaged: #3e70a7, #3e70a7, #3b6ca4
    id: 'ocean-blue',
    label: 'Ocean Blue',
    hex: '#35669e',
    swatchHex: '#3d6ea6',
    sheenHex: '#7396bf',
    roughness: 0.60,
    specularIntensity: 0.44,
    sheen: 0.14,
    envMapIntensity: 0.66,
    refPhoto: '/assets/lizzard/bumper-ocean-blue.png',
  },
  {
    // 3 face patches averaged: #d55578, #d65776, #d14f71
    id: 'pink',
    label: 'Pink',
    hex: '#cc4b6d',
    swatchHex: '#d45375',
    sheenHex: '#e0839b',
    roughness: 0.61,
    specularIntensity: 0.46,
    sheen: 0.15,
    envMapIntensity: 0.68,
    refPhoto: '/assets/lizzard/bumper-pink.png',
  },
  {
    // 3 face patches averaged: #7ca09e, #7da29b, #789e99
    id: 'sage',
    label: 'Sage',
    hex: '#739893',
    swatchHex: '#7ba09b',
    sheenHex: '#a0bbb7',
    roughness: 0.61,
    specularIntensity: 0.46,
    sheen: 0.16,
    envMapIntensity: 0.70,
    refPhoto: '/assets/lizzard/bumper-sage.png',
  },
  {
    // 3 face patches averaged: #9d8f76, #9d8d77, #9b8c74
    id: 'sand',
    label: 'Sand',
    hex: '#94856d',
    swatchHex: '#9c8d75',
    sheenHex: '#b8ad9b',
    roughness: 0.62,
    specularIntensity: 0.46,
    sheen: 0.15,
    envMapIntensity: 0.68,
    refPhoto: '/assets/lizzard/bumper-sand.png',
  },
];

/**
 * Exact photo-calibrated dimensions of the Lizzard Silicone Protective Bumper (boot sleeve)
 * in Lizzard Flask normalized coordinates (`R_flask = 1.000`, `D_flask = 2.000` ≈ 75 mm):
 *
 * Measured directly from `/assets/aistudio/image_4ff15436.png`:
 * - Flask body width = 544 px (`R_flask = 272 px = 1.000` unit)
 * - Bumper outer width = 569 px -> `outerRadius = 569 / 544 = 1.046` (~1.73 mm wall thickness)
 * - Bumper total height = 335 px -> `height = 335 / 272 = 1.232` (~46.2 mm tall)
 * - Bottom corner outer fillet = `0.130 (flask fillet) + 0.046 (wall) = 0.176` (~6.6 mm)
 * - Cushioned non-slip sole pad = `0.060` (~2.25 mm thick underfoot)
 * - Debossed Lizzard shield crest center = `0.740` from bumper bottom (60% of bumper height;
 *   sits at `y = 0.68` above flask bottom — right in line with the flask's own `y = 0.78` embossed logo!)
 */
export interface SiliconeBumperDimensions {
  innerRadius: number;
  outerRadius: number;
  height: number;
  soleThickness: number;
  innerBottomFilletR: number;
  outerBottomFilletR: number;
  ventHoleRadius: number;
  logoCenterY: number;
  logoArcWidth: number;
  logoHeight: number;
  logoDebossDepth: number;
}

export const DEFAULT_SILICONE_BUMPER_DIMS: SiliconeBumperDimensions = {
  innerRadius: 1.003,
  outerRadius: 1.046,
  height: 1.232,
  soleThickness: 0.060,
  innerBottomFilletR: 0.130,
  outerBottomFilletR: 0.176,
  ventHoleRadius: 0.062,
  logoCenterY: 0.742,
  logoArcWidth: 0.64,
  logoHeight: 0.63,
  logoDebossDepth: 0.0110,
};

export const BUMPER_REF_PHOTO = '/assets/aistudio/image_4ff15436.png';

export interface LizzardSiliconeBumperRig {
  root: THREE.Group;
  bumperMeshGroup: THREE.Group;
  hitTarget: THREE.Object3D;
  /** Switch bumper color live across the 6 official Lizzard silicone bumper colorways */
  applyColor: (spec: SiliconeBumperColorSpec) => void;
  /** Upgrade front debossed shield relief & crevice AO directly from the official Lizzard logo image */
  setDebossedLogoFromImage: (img: HTMLImageElement, maxAnisotropy: number) => void;
  /**
   * Choreographed "Slip Bumper Off / Snap Bumper On" motion when mounted on the Lizzard Flask:
   * - `0.00`: snugly seated over flask base (`y = -soleThickness` so flask bottom rests on inner sole)
   * - `0.00 .. 0.35`: subtle radial stretch (+2.8%) as elastomer slides over flask wall
   * - `0.26 .. 0.90`: glides cleanly downward (`-1.78` units) revealing bare powder-coated flask base
   * - `0.84 .. 1.00`: relaxes elastically back to snug resting diameter (`98.5%`)
   */
  setSlipOffFactor: (t: number) => void;
  /**
   * Tactile silicone squeeze / flex test for standalone bumper inspection (`0` = resting, `1` = flexed oval).
   */
  setFlexFactor: (t: number) => void;
  dispose: () => void;
}

const smootherstep = (e0: number, e1: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * Applies a separable 2D Gaussian smoothing pass directly on the SDF float field.
 * Smoothing the Signed Distance Field preserves continuous contour topology while eliminating
 * every raster stair-step into mathematically C∞-smooth liquid-silicone mold curves.
 */
function smoothSdfField(field: LogoSdfField, sigma = 1.65): LogoSdfField {
  const { size, sdf } = field;
  const radius = Math.max(1, Math.ceil(sigma * 3));
  const kernel = new Float32Array(radius * 2 + 1);
  let sum = 0;
  for (let k = -radius; k <= radius; k++) {
    const w = Math.exp(-(k * k) / (2 * sigma * sigma));
    kernel[k + radius] = w;
    sum += w;
  }
  for (let i = 0; i < kernel.length; i++) kernel[i] /= sum;

  const tmp = new Float32Array(size * size);
  const out = new Float32Array(size * size);

  // Horizontal pass
  for (let y = 0; y < size; y++) {
    const row = y * size;
    for (let x = 0; x < size; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const sx = Math.max(0, Math.min(size - 1, x + k));
        acc += sdf[row + sx] * kernel[k + radius];
      }
      tmp[row + x] = acc;
    }
  }

  // Vertical pass
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const sy = Math.max(0, Math.min(size - 1, y + k));
        acc += tmp[sy * size + x] * kernel[k + radius];
      }
      out[y * size + x] = acc;
    }
  }

  return { size, sdf: out };
}

/** Bicubic (Catmull-Rom) SDF sampler for C1-smooth contour interpolation with zero grid faceting. */
function sampleSdfSmooth(field: LogoSdfField, u: number, v: number): number {
  const { size, sdf } = field;
  const fx = Math.max(0, Math.min(size - 1.001, u * (size - 1)));
  const fy = Math.max(0, Math.min(size - 1.001, v * (size - 1)));
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;

  const at = (x: number, y: number): number => {
    const cx = Math.max(0, Math.min(size - 1, x));
    const cy = Math.max(0, Math.min(size - 1, y));
    return sdf[cy * size + cx];
  };

  const cubic = (p0: number, p1: number, p2: number, p3: number, t: number): number => {
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
    );
  };

  let rowVals0 = 0;
  let rowVals1 = 0;
  let rowVals2 = 0;
  let rowVals3 = 0;
  for (let j = -1; j <= 2; j++) {
    const y = iy + j;
    const val = cubic(at(ix - 1, y), at(ix, y), at(ix + 1, y), at(ix + 2, y), tx);
    if (j === -1) rowVals0 = val;
    else if (j === 0) rowVals1 = val;
    else if (j === 1) rowVals2 = val;
    else rowVals3 = val;
  }
  return cubic(rowVals0, rowVals1, rowVals2, rowVals3, ty);
}

/**
 * Pure C2-smooth molded liquid-silicone-rubber (LSR) deboss elevation profile:
 * - Zero 1st AND 2nd derivative at both the outer rounded shoulder AND the inner recessed floor fillet!
 * - Scales automatically with `field.size` so bevel physical width stays soft (~0.85 mm rounded fillet).
 */
function sdfToDebossDisplacement(dPx: number, fieldSize: number, depth: number): number {
  const scale = fieldSize / 512;
  const bevelMin = -8.0 * scale;
  const bevelMax = 9.5 * scale;
  if (dPx <= bevelMin) return 0;
  if (dPx >= bevelMax) return -depth;
  return -depth * smootherstep(bevelMin, bevelMax, dPx);
}

/**
 * Generates ultra-fine seamless matte food-grade silicone elastomer micro-grain normal & roughness maps.
 * Kept deliberately velvety & soft (no harsh noise or 3D-print lines!).
 */
function createMatteSiliconeGrainMaps(maxAnisotropy: number): {
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  dispose: () => void;
} {
  const N = 256;
  const h = new Float32Array(N * N);
  let seed = 0x5c3e91a7;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < N * N; i++) {
    h[i] = rand();
  }
  // 2-pass toroidal box blur for soft velvety elastomer micro-stipple
  const tmp = new Float32Array(N * N);
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? h : tmp;
    const dst = pass === 0 ? tmp : h;
    for (let y = 0; y < N; y++) {
      const ym = ((y - 1 + N) % N) * N;
      const y0 = y * N;
      const yp = ((y + 1) % N) * N;
      for (let x = 0; x < N; x++) {
        const xm = (x - 1 + N) % N;
        const xp = (x + 1) % N;
        dst[y0 + x] =
          (src[ym + xm] +
            src[ym + x] * 2 +
            src[ym + xp] +
            src[y0 + xm] * 2 +
            src[y0 + x] * 4 +
            src[y0 + xp] * 2 +
            src[yp + xm] +
            src[yp + x] * 2 +
            src[yp + xp]) /
          16;
      }
    }
  }

  const normBytes = new Uint8Array(N * N * 4);
  const roughBytes = new Uint8Array(N * N * 4);
  const slopeGain = 0.45;

  for (let y = 0; y < N; y++) {
    const ym = ((y - 1 + N) % N) * N;
    const y0 = y * N;
    const yp = ((y + 1) % N) * N;
    for (let x = 0; x < N; x++) {
      const xm = (x - 1 + N) % N;
      const xp = (x + 1) % N;
      const dx = (h[y0 + xp] - h[y0 + xm]) * slopeGain;
      const dy = (h[yp + x] - h[ym + x]) * slopeGain;
      const len = Math.hypot(dx, dy, 1);
      const p = (y0 + x) * 4;
      normBytes[p] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      normBytes[p + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      normBytes[p + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      normBytes[p + 3] = 255;

      // Very subtle velvet roughness variation (0.94..1.00 multiplier)
      const rv = Math.round((0.94 + h[y0 + x] * 0.06) * 255);
      roughBytes[p] = rv;
      roughBytes[p + 1] = rv;
      roughBytes[p + 2] = rv;
      roughBytes[p + 3] = 255;
    }
  }

  const normalMap = new THREE.DataTexture(normBytes, N, N, THREE.RGBAFormat);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(10, 4);
  normalMap.anisotropy = maxAnisotropy;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(roughBytes, N, N, THREE.RGBAFormat);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(10, 4);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  return {
    normalMap,
    roughnessMap,
    dispose: () => {
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates a gentle, soft molded cavity ambient occlusion map for the recessed Lizzard shield
 * (NO harsh black outline ring — just natural soft elastomer ambient shadowing inside the molded recess).
 */
function createSleeveSoftCavityAoMap(
  field: LogoSdfField,
  dims: SiliconeBumperDimensions,
  sleeveBotY: number,
  sleeveTopY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const W = 2048;
  const H = 512;
  const sleeveH = sleeveTopY - sleeveBotY;
  const scale = field.size / 512;

  const uCenter = 0.5;
  const uSpan = dims.logoArcWidth / (Math.PI * 2);
  const vTop = 1 - (dims.logoCenterY + dims.logoHeight * 0.5 - sleeveBotY) / sleeveH;
  const vBot = 1 - (dims.logoCenterY - dims.logoHeight * 0.5 - sleeveBotY) / sleeveH;

  const pxStartX = Math.max(0, Math.floor((uCenter - uSpan * 0.5) * W) - 8);
  const pxEndX = Math.min(W - 1, Math.ceil((uCenter + uSpan * 0.5) * W) + 8);
  const pxStartY = Math.max(0, Math.floor(vTop * H) - 8);
  const pxEndY = Math.min(H - 1, Math.ceil(vBot * H) + 8);

  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = W;
  aoCanvas.height = H;
  const aoCtx = aoCanvas.getContext('2d')!;
  const aoImg = aoCtx.createImageData(W, H);
  const aoData = aoImg.data;
  aoData.fill(255);

  for (let py = pxStartY; py <= pxEndY; py++) {
    const vNorm = py / H;
    const logoV = (vNorm - vTop) / (vBot - vTop);
    if (logoV < 0 || logoV > 1) continue;

    for (let px = pxStartX; px <= pxEndX; px++) {
      const uNorm = px / W;
      const logoU = (uNorm - (uCenter - uSpan * 0.5)) / uSpan;
      if (logoU < 0 || logoU > 1) continue;

      const dPx = sampleSdfSmooth(field, logoU, logoV);
      // Soft progressive recessed-cavity shading (gentle ~10% floor occlusion + ~14% soft inner valley)
      const inRecess = smootherstep(-4.0 * scale, 10.0 * scale, dPx);
      const valley = Math.exp(-Math.pow((dPx - 5.5 * scale) / (9.0 * scale), 2));
      const darken = inRecess * 0.08 + valley * 0.12;
      const ao = Math.round(255 * (1 - darken));

      const p = (py * W + px) * 4;
      aoData[p] = ao;
      aoData[p + 1] = ao;
      aoData[p + 2] = ao;
      aoData[p + 3] = 255;
    }
  }
  aoCtx.putImageData(aoImg, 0, 0);

  const aoMap = new THREE.CanvasTexture(aoCanvas);
  aoMap.wrapS = THREE.RepeatWrapping;
  aoMap.wrapT = THREE.ClampToEdgeWrapping;
  aoMap.anisotropy = maxAnisotropy;
  aoMap.needsUpdate = true;
  return aoMap;
}

/**
 * Part 2: Seamless rolled top lip, thick interior gripping cavity, concentric bottom corner fillet,
 * flat non-slip underside sole with concentric anti-slip ring, and realistic central air-release vent hole!
 * Traversed strictly CCW from `(rOut, sleeveTopY)` around the top/inside/bottom back to `(rOut, sleeveBotY)`
 * so EVERY LatheGeometry face normal points outward with zero gaps or paper-thin edges!
 */
function createBumperCoreLatheGeometry(
  dims: SiliconeBumperDimensions,
  sleeveBotY: number,
  sleeveTopY: number
): THREE.BufferGeometry {
  const rOut = dims.outerRadius;
  const rIn = dims.innerRadius;
  const h = dims.height;
  const sole = dims.soleThickness;
  const rVent = dims.ventHoleRadius;
  const rInnerFillet = dims.innerBottomFilletR;
  const rOuterFillet = dims.outerBottomFilletR;

  const pts: THREE.Vector2[] = [];

  // 1. Upper rolled silicone lip (from outer sleeve top up over rounded rim into inner gripping bore)
  const lipMidR = (rOut + rIn) * 0.5;
  const lipRx = (rOut - rIn) * 0.5;
  const lipRy = h - sleeveTopY; // ~0.030 rounded lip crown
  const lipSteps = 12;
  for (let i = 0; i <= lipSteps; i++) {
    const a = (i / lipSteps) * Math.PI; // 0 = outer edge, PI/2 = top crest, PI = inner edge
    pts.push(
      new THREE.Vector2(
        lipMidR + lipRx * Math.cos(a),
        sleeveTopY + lipRy * Math.sin(a)
      )
    );
  }

  // 2. Smooth vertical matte interior gripping wall (hugs flask wall at r = 1.003)
  const innerFilletTopY = sole + rInnerFillet;
  pts.push(new THREE.Vector2(rIn, sleeveTopY - 0.18));
  pts.push(new THREE.Vector2(rIn, (sleeveTopY + innerFilletTopY) * 0.5));
  pts.push(new THREE.Vector2(rIn, innerFilletTopY));

  // 3. Concentric interior bottom corner fillet (matches flask's 0.130 bottom fillet!)
  const innerFlatR = rIn - rInnerFillet;
  const inFilletSteps = 14;
  for (let i = 1; i <= inFilletSteps; i++) {
    const a = (i / inFilletSteps) * (Math.PI * 0.5);
    pts.push(
      new THREE.Vector2(
        innerFlatR + rInnerFillet * Math.cos(a),
        innerFilletTopY - rInnerFillet * Math.sin(a)
      )
    );
  }

  // 4. Interior cushioned floor inward to central air-release vent hole chamfer
  pts.push(new THREE.Vector2(innerFlatR * 0.55, sole));
  pts.push(new THREE.Vector2(rVent + 0.016, sole));
  pts.push(new THREE.Vector2(rVent + 0.005, sole - 0.004));
  pts.push(new THREE.Vector2(rVent, sole - 0.012));

  // 5. Central air-release vent bore (allows air to escape cleanly when slipping bumper onto flask!)
  pts.push(new THREE.Vector2(rVent, 0.012));
  pts.push(new THREE.Vector2(rVent + 0.006, 0.003));
  pts.push(new THREE.Vector2(rVent + 0.018, 0.0));

  // 6. Flat non-slip bottom landing pad with subtle molded concentric anti-slip traction groove
  const outerFlatR = rOut - rOuterFillet; // 0.870 — matches flask base landing diameter!
  pts.push(new THREE.Vector2(0.42, 0.0));
  pts.push(new THREE.Vector2(0.66, 0.0));
  pts.push(new THREE.Vector2(0.674, 0.007));
  pts.push(new THREE.Vector2(0.716, 0.007));
  pts.push(new THREE.Vector2(0.730, 0.0));
  pts.push(new THREE.Vector2(outerFlatR, 0.0));

  // 7. Plush concentric outer bottom corner fillet rising seamlessly to meet outer sleeve at (rOut, sleeveBotY)
  const outFilletSteps = 18;
  for (let i = 1; i <= outFilletSteps; i++) {
    const a = (i / outFilletSteps) * (Math.PI * 0.5);
    pts.push(
      new THREE.Vector2(
        outerFlatR + rOuterFillet * Math.sin(a),
        rOuterFillet - rOuterFillet * Math.cos(a)
      )
    );
  }

  // Ensure exact seam vertex match at sleeveBotY
  if (Math.abs(pts[pts.length - 1].y - sleeveBotY) > 1e-5) {
    pts.push(new THREE.Vector2(rOut, sleeveBotY));
  }

  const geo = new THREE.LatheGeometry(pts, 160);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper: builds strictly monotonic 1D coordinate array concentrating high resolution (`denseSteps`)
 * smoothly across `[denseStart .. denseEnd]` while keeping `[minVal .. maxVal]` clean and lightweight.
 */
function buildAdaptiveAxis(
  minVal: number,
  denseStart: number,
  denseEnd: number,
  maxVal: number,
  outerStepsBefore: number,
  denseSteps: number,
  outerStepsAfter: number
): number[] {
  const vals: number[] = [];
  for (let i = 0; i < outerStepsBefore; i++) {
    const t = i / outerStepsBefore;
    vals.push(minVal + (denseStart - minVal) * t);
  }
  for (let i = 0; i < denseSteps; i++) {
    const t = i / denseSteps;
    vals.push(denseStart + (denseEnd - denseStart) * t);
  }
  for (let i = 0; i <= outerStepsAfter; i++) {
    const t = i / outerStepsAfter;
    vals.push(denseEnd + (maxVal - denseEnd) * t);
  }
  return vals;
}

/**
 * Part 1: Adaptive high-resolution outer cylindrical silicone sleeve (`y = sleeveBotY .. sleeveTopY`)
 * concentrating a 192×180 ultra-fine mesh (~0.14 mm vertex spacing!) directly across the front logo zone
 * with real C2-smooth 3D physical inward debossing AND exact analytical SDF surface normals!
 * Zero sawtooth triangle faceting, zero hard-cut edges, 100% watertight & seam-free!
 */
function createOuterDebossedSleeveGeometry(
  dims: SiliconeBumperDimensions,
  sleeveBotY: number,
  sleeveTopY: number,
  field: LogoSdfField | null
): THREE.BufferGeometry {
  const sleeveH = sleeveTopY - sleeveBotY;
  const rBase = dims.outerRadius;

  const halfArc = dims.logoArcWidth * 0.5;
  const logoPadArc = 0.04;
  const logoBotY = dims.logoCenterY - dims.logoHeight * 0.5;
  const logoTopY = dims.logoCenterY + dims.logoHeight * 0.5;
  const denseBotY = Math.max(sleeveBotY + 0.01, logoBotY - 0.04);
  const denseTopY = Math.min(sleeveTopY - 0.01, logoTopY + 0.04);

  // Adaptive angular stations from -PI to +PI (theta = 0 at +Z front):
  // 220 ultra-dense columns across the front logo window (~0.12 mm spacing!) + 56 each side around the smooth back!
  const thetas = field
    ? buildAdaptiveAxis(
        -Math.PI,
        -(halfArc + logoPadArc),
        halfArc + logoPadArc,
        Math.PI,
        56,
        220,
        56
      )
    : buildAdaptiveAxis(-Math.PI, -0.5, 0.5, Math.PI, 48, 64, 48);

  // Adaptive vertical stations from sleeveBotY to sleeveTopY:
  // 200 ultra-dense rows across the logo height + smooth skirts above & below!
  const ys = field
    ? buildAdaptiveAxis(sleeveBotY, denseBotY, denseTopY, sleeveTopY, 10, 200, 10)
    : buildAdaptiveAxis(sleeveBotY, denseBotY, denseTopY, sleeveTopY, 8, 24, 8);

  const cols = thetas.length;
  const rows = ys.length;
  const vertCount = cols * rows;

  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);

  // Evaluate smooth debossed radius at arbitrary (theta, y) using bicubic C1 SDF sampling + C2 bevel
  const evalRadius = (theta: number, y: number): number => {
    if (!field) return rBase;
    if (y < logoBotY || y > logoTopY) return rBase;
    const logoU = (theta + halfArc) / dims.logoArcWidth;
    if (logoU < 0 || logoU > 1) return rBase;
    const logoV = (logoTopY - y) / dims.logoHeight;
    if (logoV < 0 || logoV > 1) return rBase;

    const dPx = sampleSdfSmooth(field, logoU, logoV);
    return rBase + sdfToDebossDisplacement(dPx, field.size, dims.logoDebossDepth);
  };

  // Finite-difference step matched to ~1.5 pixels of the 512px SDF for silky analytical normals
  const epsTheta = dims.logoArcWidth / 340;
  const epsY = dims.logoHeight / 340;

  for (let iy = 0; iy < rows; iy++) {
    const y = ys[iy];
    const v = (y - sleeveBotY) / sleeveH;
    const inLogoY = field !== null && y >= logoBotY - epsY && y <= logoTopY + epsY;

    for (let ix = 0; ix < cols; ix++) {
      const theta = thetas[ix];
      const u = (theta + Math.PI) / (Math.PI * 2);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const inLogo =
        inLogoY && theta >= -(halfArc + epsTheta) && theta <= halfArc + epsTheta;

      const r = inLogo ? evalRadius(theta, y) : rBase;

      let nx = sinT;
      let ny = 0;
      let nz = cosT;

      if (inLogo) {
        // Exact analytical surface normal N = normalize(T_theta × T_y) from smooth SDF gradient!
        const drDTheta =
          (evalRadius(theta + epsTheta, y) - evalRadius(theta - epsTheta, y)) / (2 * epsTheta);
        const drDy = (evalRadius(theta, y + epsY) - evalRadius(theta, y - epsY)) / (2 * epsY);

        // T_theta = (drDTheta * sinT + r * cosT, 0, drDTheta * cosT - r * sinT)
        // T_y     = (drDy * sinT, 1, drDy * cosT)
        const tx = drDTheta * sinT + r * cosT;
        const tz = drDTheta * cosT - r * sinT;
        const yx = drDy * sinT;
        const yz = drDy * cosT;

        // Cross product T_theta × T_y:
        const cx = -tz;
        const cy = tz * yx - tx * yz;
        const cz = tx;
        const len = Math.hypot(cx, cy, cz) || 1;
        nx = cx / len;
        ny = cy / len;
        nz = cz / len;
      }

      const idx = iy * cols + ix;
      positions[idx * 3] = r * sinT;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = r * cosT;

      normals[idx * 3] = nx;
      normals[idx * 3 + 1] = ny;
      normals[idx * 3 + 2] = nz;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  // CCW outward-facing indexed triangles across the adaptive grid
  const quadCount = (cols - 1) * (rows - 1);
  const indices = new Uint32Array(quadCount * 6);
  let ptr = 0;
  for (let iy = 0; iy < rows - 1; iy++) {
    const row0 = iy * cols;
    const row1 = (iy + 1) * cols;
    for (let ix = 0; ix < cols - 1; ix++) {
      const a = row0 + ix;
      const b = row0 + ix + 1;
      const c = row1 + ix;
      const d = row1 + ix + 1;
      // Increasing theta = +X (right), increasing y = +Y (up) -> CCW facing +Z is (a, b, d) & (a, d, c)
      indices[ptr++] = a;
      indices[ptr++] = b;
      indices[ptr++] = d;
      indices[ptr++] = a;
      indices[ptr++] = d;
      indices[ptr++] = c;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('uv1', new THREE.BufferAttribute(new Float32Array(uvs), 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  return geo;
}

/**
 * Constructs a reusable, millimeter-accurate 3D **Lizzard Protective Silicone Bumper** (bottom boot sleeve)
 * with real C2-smooth physically debossed Lizzard shield crest, thick shock-absorbing sole, central air-release vent,
 * and interactive Slip-On / Slip-Off & Flex kinematics.
 */
export function createLizzardSiliconeBumperRig(
  initialColor: SiliconeBumperColorSpec = SILICONE_BUMPER_COLORS[0],
  dims: SiliconeBumperDimensions = DEFAULT_SILICONE_BUMPER_DIMS,
  maxAnisotropy = 8
): LizzardSiliconeBumperRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const sleeveBotY = dims.outerBottomFilletR;
  const sleeveTopY = dims.height - 0.030;

  const grainMaps = createMatteSiliconeGrainMaps(maxAnisotropy);

  // Soft-touch velvety matte food-grade silicone elastomer material (core lip, inside cavity & non-slip sole)
  const coreMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: initialColor.roughness,
      metalness: 0.0,
      ior: 1.41,
      specularIntensity: initialColor.specularIntensity,
      normalMap: grainMaps.normalMap,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughnessMap: grainMaps.roughnessMap,
      sheen: initialColor.sheen,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color(initialColor.sheenHex),
      clearcoat: 0.0,
      envMapIntensity: initialColor.envMapIntensity,
    })
  );

  // Outer debossed wall material: identical velvety silicone grain + soft molded cavity AO (zero seam with core!)
  const sleeveMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: initialColor.roughness,
      metalness: 0.0,
      ior: 1.41,
      specularIntensity: initialColor.specularIntensity,
      normalMap: grainMaps.normalMap,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughnessMap: grainMaps.roughnessMap,
      aoMapIntensity: 0.85,
      sheen: initialColor.sheen,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color(initialColor.sheenHex),
      clearcoat: 0.0,
      envMapIntensity: initialColor.envMapIntensity,
    })
  );

  const root = new THREE.Group();
  root.name = 'LizzardSiliconeBumperRoot';

  const bumperMeshGroup = new THREE.Group();
  bumperMeshGroup.name = 'LizzardSiliconeBumperBody';
  root.add(bumperMeshGroup);

  const coreMesh = new THREE.Mesh(
    trackGeo(createBumperCoreLatheGeometry(dims, sleeveBotY, sleeveTopY)),
    coreMat
  );
  coreMesh.name = 'SiliconeBumperCoreAndSole';
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  bumperMeshGroup.add(coreMesh);

  let sleeveGeo = createOuterDebossedSleeveGeometry(dims, sleeveBotY, sleeveTopY, null);
  const sleeveMesh = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeveMesh.name = 'SiliconeBumperOuterDebossedWall';
  sleeveMesh.castShadow = true;
  sleeveMesh.receiveShadow = true;
  bumperMeshGroup.add(sleeveMesh);

  let debossAoMap: THREE.CanvasTexture | null = null;

  const setDebossedLogoFromImage = (img: HTMLImageElement, aniso: number) => {
    // 512×512 high-precision SDF + separable Gaussian smoothing eliminates every raster jaggy
    const rawField = buildLogoSdfFromImage(img, 512);
    const smoothField = smoothSdfField(rawField, 2.1);

    // Rebuild adaptive 220×200 logo sleeve with real C2-smooth inward debossing & analytical normals
    const nextGeo = createOuterDebossedSleeveGeometry(dims, sleeveBotY, sleeveTopY, smoothField);
    sleeveMesh.geometry = nextGeo;
    sleeveGeo.dispose();
    sleeveGeo = nextGeo;

    // Gentle soft cavity AO map (no harsh black edge ring, keeping velvety grain normalMap intact!)
    if (debossAoMap) {
      debossAoMap.dispose();
      debossAoMap = null;
    }
    debossAoMap = createSleeveSoftCavityAoMap(smoothField, dims, sleeveBotY, sleeveTopY, aniso);
    sleeveMat.aoMap = debossAoMap;
    sleeveMat.needsUpdate = true;
  };

  const applyColor = (spec: SiliconeBumperColorSpec) => {
    coreMat.color.set(spec.hex);
    coreMat.roughness = spec.roughness;
    coreMat.specularIntensity = spec.specularIntensity;
    coreMat.sheen = spec.sheen;
    coreMat.sheenColor.set(spec.sheenHex);
    coreMat.envMapIntensity = spec.envMapIntensity;

    sleeveMat.color.set(spec.hex);
    sleeveMat.roughness = spec.roughness;
    sleeveMat.specularIntensity = spec.specularIntensity;
    sleeveMat.sheen = spec.sheen;
    sleeveMat.sheenColor.set(spec.sheenHex);
    sleeveMat.envMapIntensity = spec.envMapIntensity;
  };

  const setSlipOffFactor = (t: number) => {
    const u = Math.max(0, Math.min(1, t));
    // Phase 1 (0.00..0.32): silicone sleeve gently stretches radially (+2.8%) as it slides down off flask
    // Phase 2 (0.20..0.90): glides cleanly down off the flask bottom (-1.82 units)
    // Phase 3 (0.80..1.00): elastically relaxes back to snug unstretched diameter (98.5%)
    const stretchOut = smootherstep(0.0, 0.32, u);
    const relaxOff = smootherstep(0.76, 1.0, u);
    const radialScale = 1.0 + 0.028 * stretchOut - 0.043 * relaxOff;
    const heightScale = 1.0 - 0.018 * stretchOut + 0.026 * relaxOff;
    const slideY = -1.82 * smootherstep(0.18, 0.92, u);

    bumperMeshGroup.scale.set(radialScale, heightScale, radialScale);
    bumperMeshGroup.position.set(0, slideY, 0);
  };

  const setFlexFactor = (t: number) => {
    const s = Math.max(0, Math.min(1, t));
    // Realistic soft-touch silicone oval hand squeeze (+12% wider X, -11% pinched Z, +3% Y lift)
    bumperMeshGroup.scale.set(1 + 0.12 * s, 1 + 0.03 * s, 1 - 0.11 * s);
    bumperMeshGroup.position.set(0, 0, 0);
  };

  return {
    root,
    bumperMeshGroup,
    hitTarget: bumperMeshGroup,
    applyColor,
    setDebossedLogoFromImage,
    setSlipOffFactor,
    setFlexFactor,
    dispose: () => {
      sleeveGeo.dispose();
      if (debossAoMap) debossAoMap.dispose();
      grainMaps.dispose();
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
