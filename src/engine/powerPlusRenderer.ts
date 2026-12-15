import monolithUrl from '../assets/images/battery_xerox_monolith_1797009248074.jpg';
import bakkieUrl from '../assets/images/battery_xerox_bakkie_1797009243973.jpg';
import clampsUrl from '../assets/images/battery_xerox_clamps_1797009246695.jpg';
import ignitionUrl from '../assets/images/battery_xerox_ignition_1797009248894.jpg';
import surgeUrl from '../assets/images/battery_xerox_surge_1797009248101.jpg';
import {
  DEFAULT_POWER_PLUS_COPY,
  DEFAULT_POWER_PLUS_LAYERS,
  POWER_PLUS_DURATION,
  POWER_PLUS_FPS,
  POWER_PLUS_PRODUCT_IMAGE_URL,
  PowerPlusCustomCopy,
  PowerPlusLayerFlags,
} from './powerPlusTimeline';

type PlateKey = 'monolith' | 'bakkie' | 'clamps' | 'ignition' | 'surge' | 'product';

const PLATE_URLS: Record<PlateKey, string> = {
  monolith: monolithUrl,
  bakkie: bakkieUrl,
  clamps: clampsUrl,
  ignition: ignitionUrl,
  surge: surgeUrl,
  product: POWER_PLUS_PRODUCT_IMAGE_URL,
};

const plateCache: Partial<Record<PlateKey, HTMLImageElement>> = {};
let grainCanvas: HTMLCanvasElement | null = null;

function getPlate(key: PlateKey): HTMLImageElement | null {
  let img = plateCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = PLATE_URLS[key];
    plateCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

// Pre-warm all 6 images on module load in browser
if (typeof Image !== 'undefined') {
  (Object.keys(PLATE_URLS) as PlateKey[]).forEach((k) => {
    getPlate(k);
  });
}

function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainCanvas) return grainCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const imgData = g.createImageData(256, 256);
  const d = imgData.data;
  let seed = 133791;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 255;
    const grain = v > 175 ? 245 : v < 65 ? 8 : v;
    d[i] = grain;
    d[i + 1] = grain;
    d[i + 2] = grain;
    d[i + 3] = v > 195 || v < 55 ? 72 : 24;
  }
  g.putImageData(imgData, 0, 0);
  grainCanvas = c;
  return c;
}

// Deterministic hash for 24fps analog boil & grain jitter
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

// ---------------------------------------------------------------------------
// HAND-SCRATCHED CHALK-DUST STROKE FONT (matches reference raw hand lettering)
// Normalized glyph box: x in [0, 1], y in [0, 1]
// ---------------------------------------------------------------------------
type StrokePath = Array<[number, number]>;

const CHALK_GLYPHS: Record<string, StrokePath[]> = {
  A: [
    [
      [0.08, 0.98],
      [0.48, 0.04],
      [0.92, 0.98],
    ],
    [
      [0.2, 0.62],
      [0.82, 0.58],
    ],
  ],
  B: [
    [
      [0.14, 0.04],
      [0.12, 0.96],
    ],
    [
      [0.14, 0.06],
      [0.72, 0.08],
      [0.82, 0.28],
      [0.64, 0.48],
      [0.15, 0.5],
    ],
    [
      [0.16, 0.5],
      [0.78, 0.54],
      [0.88, 0.76],
      [0.72, 0.96],
      [0.12, 0.96],
    ],
  ],
  C: [
    [
      [0.88, 0.22],
      [0.64, 0.04],
      [0.24, 0.14],
      [0.1, 0.52],
      [0.24, 0.88],
      [0.66, 0.96],
      [0.9, 0.78],
    ],
  ],
  D: [
    [
      [0.14, 0.04],
      [0.14, 0.96],
    ],
    [
      [0.14, 0.06],
      [0.68, 0.12],
      [0.9, 0.46],
      [0.74, 0.88],
      [0.14, 0.96],
    ],
  ],
  E: [
    [
      [0.16, 0.05],
      [0.14, 0.96],
    ],
    [
      [0.14, 0.06],
      [0.86, 0.04],
    ],
    [
      [0.16, 0.49],
      [0.74, 0.47],
    ],
    [
      [0.14, 0.95],
      [0.88, 0.94],
    ],
  ],
  F: [
    [
      [0.16, 0.05],
      [0.14, 0.97],
    ],
    [
      [0.15, 0.06],
      [0.88, 0.05],
    ],
    [
      [0.16, 0.5],
      [0.74, 0.48],
    ],
  ],
  G: [
    [
      [0.86, 0.2],
      [0.58, 0.04],
      [0.18, 0.18],
      [0.1, 0.56],
      [0.26, 0.92],
      [0.78, 0.94],
      [0.88, 0.54],
      [0.52, 0.54],
    ],
  ],
  H: [
    [
      [0.14, 0.04],
      [0.14, 0.96],
    ],
    [
      [0.86, 0.04],
      [0.84, 0.96],
    ],
    [
      [0.14, 0.5],
      [0.86, 0.48],
    ],
  ],
  I: [
    [
      [0.2, 0.06],
      [0.82, 0.05],
    ],
    [
      [0.5, 0.06],
      [0.5, 0.94],
    ],
    [
      [0.18, 0.95],
      [0.84, 0.94],
    ],
  ],
  J: [
    [
      [0.22, 0.06],
      [0.84, 0.06],
    ],
    [
      [0.64, 0.06],
      [0.64, 0.78],
      [0.44, 0.96],
      [0.16, 0.84],
    ],
  ],
  K: [
    [
      [0.14, 0.04],
      [0.14, 0.96],
    ],
    [
      [0.88, 0.06],
      [0.18, 0.52],
      [0.9, 0.96],
    ],
  ],
  L: [
    [
      [0.16, 0.04],
      [0.16, 0.95],
      [0.88, 0.93],
    ],
  ],
  M: [
    [
      [0.1, 0.96],
      [0.14, 0.06],
      [0.5, 0.56],
      [0.86, 0.06],
      [0.9, 0.96],
    ],
  ],
  N: [
    [
      [0.14, 0.96],
      [0.16, 0.05],
      [0.84, 0.95],
      [0.86, 0.05],
    ],
  ],
  O: [
    [
      [0.5, 0.04],
      [0.16, 0.22],
      [0.1, 0.56],
      [0.22, 0.88],
      [0.52, 0.96],
      [0.84, 0.84],
      [0.9, 0.46],
      [0.78, 0.14],
      [0.48, 0.04],
    ],
  ],
  P: [
    [
      [0.16, 0.96],
      [0.16, 0.05],
      [0.76, 0.07],
      [0.88, 0.28],
      [0.74, 0.52],
      [0.16, 0.54],
    ],
  ],
  R: [
    [
      [0.14, 0.96],
      [0.14, 0.05],
      [0.74, 0.07],
      [0.86, 0.28],
      [0.7, 0.5],
      [0.16, 0.52],
    ],
    [
      [0.46, 0.51],
      [0.88, 0.96],
    ],
  ],
  S: [
    [
      [0.84, 0.16],
      [0.52, 0.04],
      [0.16, 0.18],
      [0.18, 0.42],
      [0.82, 0.58],
      [0.86, 0.84],
      [0.52, 0.96],
      [0.14, 0.84],
    ],
  ],
  T: [
    [
      [0.08, 0.06],
      [0.94, 0.05],
    ],
    [
      [0.5, 0.06],
      [0.48, 0.96],
    ],
  ],
  U: [
    [
      [0.14, 0.05],
      [0.16, 0.78],
      [0.46, 0.96],
      [0.82, 0.8],
      [0.86, 0.05],
    ],
  ],
  V: [
    [
      [0.1, 0.05],
      [0.5, 0.96],
      [0.9, 0.05],
    ],
  ],
  W: [
    [
      [0.06, 0.05],
      [0.24, 0.95],
      [0.5, 0.36],
      [0.76, 0.95],
      [0.94, 0.05],
    ],
  ],
  X: [
    [
      [0.12, 0.06],
      [0.88, 0.94],
    ],
    [
      [0.88, 0.06],
      [0.12, 0.94],
    ],
  ],
  Y: [
    [
      [0.1, 0.05],
      [0.5, 0.52],
      [0.9, 0.05],
    ],
    [
      [0.5, 0.52],
      [0.48, 0.96],
    ],
  ],
  Z: [
    [
      [0.12, 0.06],
      [0.88, 0.06],
      [0.12, 0.94],
      [0.9, 0.94],
    ],
  ],
  '0': [
    [
      [0.5, 0.04],
      [0.16, 0.2],
      [0.12, 0.54],
      [0.22, 0.88],
      [0.52, 0.96],
      [0.84, 0.82],
      [0.88, 0.44],
      [0.76, 0.14],
      [0.48, 0.04],
    ],
    [
      [0.24, 0.82],
      [0.76, 0.18],
    ],
  ],
  '1': [
    [
      [0.26, 0.22],
      [0.54, 0.05],
      [0.52, 0.95],
    ],
    [
      [0.22, 0.95],
      [0.82, 0.94],
    ],
  ],
  '2': [
    [
      [0.16, 0.22],
      [0.46, 0.04],
      [0.84, 0.18],
      [0.82, 0.44],
      [0.14, 0.94],
      [0.9, 0.94],
    ],
  ],
  '4': [
    [
      [0.72, 0.96],
      [0.72, 0.05],
      [0.1, 0.64],
      [0.92, 0.62],
    ],
  ],
  '5': [
    [
      [0.84, 0.06],
      [0.18, 0.06],
      [0.16, 0.46],
      [0.74, 0.46],
      [0.88, 0.72],
      [0.64, 0.96],
      [0.14, 0.88],
    ],
  ],
  '6': [
    [
      [0.82, 0.12],
      [0.46, 0.04],
      [0.16, 0.28],
      [0.14, 0.76],
      [0.46, 0.96],
      [0.84, 0.82],
      [0.82, 0.54],
      [0.46, 0.44],
      [0.16, 0.58],
    ],
  ],
  '7': [
    [
      [0.12, 0.06],
      [0.9, 0.05],
      [0.34, 0.96],
    ],
  ],
  '9': [
    [
      [0.84, 0.36],
      [0.54, 0.5],
      [0.18, 0.42],
      [0.16, 0.16],
      [0.52, 0.04],
      [0.84, 0.2],
      [0.82, 0.74],
      [0.48, 0.96],
      [0.18, 0.88],
    ],
  ],
  '+': [
    [
      [0.5, 0.16],
      [0.5, 0.84],
    ],
    [
      [0.16, 0.5],
      [0.84, 0.5],
    ],
  ],
  '-': [
    [
      [0.14, 0.5],
      [0.86, 0.5],
    ],
  ],
  ',': [
    [
      [0.55, 0.76],
      [0.42, 0.98],
    ],
  ],
};

function drawChalkPolyline(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  color: string,
  thickness: number,
  seed: number,
  sprayAmount = 1.0
): void {
  if (pts.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 3 jittered dry-chalk core passes
  for (let pass = 0; pass < 3; pass++) {
    ctx.beginPath();
    const jitter = thickness * (0.28 + pass * 0.12);
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      const jx = (hash(seed + i * 19.3 + pass * 7.1) - 0.5) * jitter;
      const jy = (hash(seed + i * 31.7 + pass * 11.9) - 0.5) * jitter;
      if (i === 0) ctx.moveTo(px + jx, py + jy);
      else ctx.lineTo(px + jx, py + jy);
    }
    ctx.globalAlpha = pass === 0 ? 0.9 : 0.46;
    ctx.lineWidth = thickness * (pass === 0 ? 0.82 : 0.52);
    ctx.stroke();
  }

  // Chalk-dust spray stipple along every segment
  const stepDist = Math.max(4, thickness * 0.55);
  let dotIdx = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(2, Math.ceil(dist / stepDist));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const bx = x0 + (x1 - x0) * u;
      const by = y0 + (y1 - y0) * u;
      const count = Math.round(5 * sprayAmount);
      for (let k = 0; k < count; k++) {
        dotIdx++;
        const r1 = hash(seed + dotIdx * 13.37) - 0.5;
        const r2 = hash(seed + dotIdx * 29.91) - 0.5;
        const spread = thickness * (0.9 + hash(seed + dotIdx * 5.7) * 1.35);
        const dx = bx + r1 * spread * 2;
        const dy = by + r2 * spread * 2;
        const rad = Math.max(0.8, thickness * (0.06 + hash(seed + dotIdx * 3.1) * 0.14));
        ctx.globalAlpha = 0.28 + hash(seed + dotIdx * 17.1) * 0.62;
        ctx.fillRect(dx - rad * 0.5, dy - rad * 0.5, rad, rad);
      }
    }
  }
  ctx.restore();
}

interface ChalkWordOptions {
  scaleX?: number;
  scaleY?: number;
  staggerY?: number;
  rotation?: number;
  offsetY?: number;
  drips?: number;
  invertPaper?: boolean;
  paperHex?: string;
  thicknessMul?: number;
  glow?: number;
}

function drawChalkWord(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  word: string,
  frameIdx: number,
  opts: ChalkWordOptions = {}
): void {
  const clean = word.toUpperCase();
  const chars = clean.split('');
  if (chars.length === 0) return;

  const {
    scaleX = 1,
    scaleY = 1,
    staggerY = 0,
    rotation = 0,
    offsetY = 0,
    drips = 0,
    invertPaper = false,
    paperHex = '#EFEFEF',
    thicknessMul = 1,
    glow = 0,
  } = opts;

  ctx.save();
  if (invertPaper) {
    ctx.fillStyle = paperHex;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = '#030304';
    ctx.fillRect(0, 0, w, h);
  }

  const fg = invertPaper ? '#070709' : paperHex;

  // Frame-level analog micro-boil
  const boilX = (hash(frameIdx * 17.3) - 0.5) * w * 0.012;
  const boilY = (hash(frameIdx * 23.9) - 0.5) * h * 0.008;

  ctx.translate(w * 0.5 + boilX, h * 0.5 + offsetY * h + boilY);
  ctx.rotate(rotation);

  const count = chars.length;
  const baseW = Math.min((w * 0.78) / Math.max(1, count * 0.86), w * 0.24) * scaleX;
  const baseH = Math.min(h * 0.24, baseW * 1.85) * scaleY;
  const gap = baseW * 0.16;
  const totalW = count * baseW + (count - 1) * gap;
  const startX = -totalW * 0.5;
  const thickness = Math.max(5, Math.min(26, Math.min(baseW, baseH) * 0.135)) * thicknessMul;

  if (glow > 0 && !invertPaper) {
    ctx.shadowColor = paperHex;
    ctx.shadowBlur = glow;
  }

  chars.forEach((ch, idx) => {
    const strokes = CHALK_GLYPHS[ch];
    if (!strokes) return;
    const x0 = startX + idx * (baseW + gap);
    const stag =
      staggerY !== 0
        ? ((idx % 2 === 0 ? -1 : 1) * 0.5 + (idx / Math.max(1, count - 1) - 0.5)) *
          staggerY *
          baseH
        : (hash(frameIdx * 7.1 + idx * 13.7) - 0.5) * baseH * 0.05;
    const y0 = -baseH * 0.5 + stag;

    strokes.forEach((stroke, sIdx) => {
      const mapped: Array<[number, number]> = stroke.map(([nx, ny]) => [
        x0 + nx * baseW,
        y0 + ny * baseH,
      ]);
      drawChalkPolyline(
        ctx,
        mapped,
        fg,
        thickness,
        frameIdx * 101 + idx * 37 + sIdx * 11,
        1.1
      );
    });

    // Optional dripping chalk lines falling downward from letter bases (f=048-49, f=117-119)
    if (drips > 0 && hash(idx * 19.3 + 4.1) > 0.25) {
      const dx = x0 + baseW * (0.28 + hash(idx * 7.7) * 0.44);
      const dripLen = baseH * drips * (0.45 + hash(idx * 23.1 + frameIdx * 0.2) * 0.9);
      drawChalkPolyline(
        ctx,
        [
          [dx, y0 + baseH * 0.85],
          [dx + (hash(frameIdx + idx) - 0.5) * 10, y0 + baseH * 0.85 + dripLen],
        ],
        fg,
        thickness * 0.48,
        frameIdx * 73 + idx * 19,
        0.7
      );
    }
  });

  // Loose background chalk-dust cloud around word
  ctx.fillStyle = fg;
  for (let i = 0; i < 42; i++) {
    const rx = (hash(frameIdx * 41 + i * 3.7) - 0.5) * Math.min(w * 0.92, totalW * 1.45);
    const ry = (hash(frameIdx * 53 + i * 8.1) - 0.5) * Math.min(h * 0.86, baseH * 1.55);
    const s = 1 + hash(frameIdx * 11 + i) * 2.4;
    ctx.globalAlpha = 0.14 + hash(frameIdx + i * 9) * 0.35;
    ctx.fillRect(rx, ry, s, s);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// XEROX PLATE RENDERER (with invert strobe, contrast, whip-blur & fallback)
// ---------------------------------------------------------------------------
interface PlateRenderOpts {
  zoom?: number;
  panX?: number;
  panY?: number;
  invert?: boolean;
  contrast?: number;
  brightness?: number;
  whipBlurX?: number;
  shake?: number;
  rotate?: number;
}

function drawFallbackBatterySilhouette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  invert: boolean
): void {
  ctx.fillStyle = invert ? '#EAEAEA' : '#060608';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = invert ? '#111114' : '#E5E5E5';
  const bw = w * 0.62;
  const bh = h * 0.34;
  ctx.fillRect((w - bw) * 0.5, (h - bh) * 0.5, bw, bh);
  ctx.fillRect((w - bw) * 0.5 + bw * 0.14, (h - bh) * 0.5 - bh * 0.12, bw * 0.12, bh * 0.12);
  ctx.fillRect((w - bw) * 0.5 + bw * 0.74, (h - bh) * 0.5 - bh * 0.12, bw * 0.12, bh * 0.12);
}

function drawXeroxPlate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  key: PlateKey,
  frameIdx: number,
  opts: PlateRenderOpts = {}
): void {
  const {
    zoom = 1.04,
    panX = 0,
    panY = 0,
    invert = false,
    contrast = 1.38,
    brightness = 1.0,
    whipBlurX = 0,
    shake = 1.0,
    rotate = 0,
  } = opts;

  const img = getPlate(key);
  ctx.save();
  ctx.fillStyle = invert ? '#F0F0F0' : '#030304';
  ctx.fillRect(0, 0, w, h);

  if (!img) {
    drawFallbackBatterySilhouette(ctx, w, h, invert);
    ctx.restore();
    return;
  }

  const jx = (hash(frameIdx * 13.1) - 0.5) * 10 * shake;
  const jy = (hash(frameIdx * 29.7) - 0.5) * 10 * shake;

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > canRatio) {
    drawH = h;
    drawW = h * imgRatio;
  } else {
    drawW = w;
    drawH = w / imgRatio;
  }

  const filterStr = `${invert ? 'invert(1) ' : ''}grayscale(1) contrast(${contrast.toFixed(
    2
  )}) brightness(${brightness.toFixed(2)})`;

  const renderOnce = (offsetX: number, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.filter = filterStr;
    ctx.translate(w * 0.5 + panX * w + jx + offsetX, h * 0.5 + panY * h + jy);
    ctx.rotate(rotate);
    ctx.scale(zoom, zoom);
    ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    ctx.restore();
  };

  if (whipBlurX > 0) {
    const passes = 7;
    for (let i = 0; i < passes; i++) {
      const u = (i / (passes - 1) - 0.5) * 2;
      renderOnce(u * whipBlurX * w, 1 / (passes * 0.55));
    }
  } else {
    renderOnce(0, 1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// HAND-SCRATCHED GRAFFITI / DOODLE OVERLAYS (X X, lightning cracks, crown)
// ---------------------------------------------------------------------------
type ScribbleKind =
  | 'opening-cracks'
  | 'xx-terminals'
  | 'white-arcs'
  | 'micro-600'
  | 'portrait-doodle'
  | 'crown-bolt';

function drawScribbleOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  kind: ScribbleKind,
  frameIdx: number,
  invertBg: boolean
): void {
  const fg = invertBg ? '#060608' : '#F4F4F4';
  const alt = invertBg ? '#F4F4F4' : '#060608';

  ctx.save();
  if (kind === 'opening-cracks') {
    // Bold horizontal black & white scratched lightning fissures across close-up (f=003-008)
    for (let row = 0; row < 5; row++) {
      const baseY = h * (0.28 + row * 0.13);
      const pts: Array<[number, number]> = [];
      for (let s = 0; s <= 8; s++) {
        const x = (s / 8) * w;
        const y = baseY + (hash(frameIdx * 19 + row * 31 + s * 7) - 0.5) * h * 0.075;
        pts.push([x, y]);
      }
      drawChalkPolyline(ctx, pts, row % 2 === 0 ? '#050507' : '#F2F2F2', 11 - row, frameIdx * 23 + row, 0.7);
    }
    // Small scratched "652" tag at top like "TELL" on f=003
    if (frameIdx <= 4) {
      drawChalkPolyline(
        ctx,
        [
          [w * 0.25, h * 0.12],
          [w * 0.36, h * 0.2],
          [w * 0.24, h * 0.25],
          [w * 0.44, h * 0.31],
        ],
        '#F5F5F5',
        5,
        frameIdx * 17,
        0.9
      );
    }
  } else if (kind === 'xx-terminals') {
    // Iconic hand-drawn X X over eyes/headlights/posts (f=052, f=090-91, f=096-99)
    const drawX = (cx: number, cy: number, r: number, s: number) => {
      drawChalkPolyline(
        ctx,
        [
          [cx - r, cy - r],
          [cx + r, cy + r],
        ],
        fg,
        12,
        s,
        0.9
      );
      drawChalkPolyline(
        ctx,
        [
          [cx + r, cy - r],
          [cx - r, cy + r],
        ],
        fg,
        12,
        s + 7,
        0.9
      );
    };
    drawX(w * 0.28, h * 0.49, w * 0.08, frameIdx * 13);
    drawX(w * 0.74, h * 0.47, w * 0.08, frameIdx * 29);
    // Jagged voltage grin / arc between them
    drawChalkPolyline(
      ctx,
      [
        [w * 0.26, h * 0.65],
        [w * 0.38, h * 0.72],
        [w * 0.5, h * 0.66],
        [w * 0.62, h * 0.73],
        [w * 0.74, h * 0.65],
      ],
      fg,
      8,
      frameIdx * 43,
      0.85
    );
  } else if (kind === 'white-arcs') {
    // Thin white chalk wire lightning crackling around dark monolith (f=053-054)
    for (let i = 0; i < 4; i++) {
      const startX = i < 2 ? w * 0.12 : w * 0.88;
      const startY = h * (0.28 + (i % 2) * 0.34);
      const pts: Array<[number, number]> = [[startX, startY]];
      let cx = startX;
      let cy = startY;
      for (let k = 0; k < 5; k++) {
        cx += (i < 2 ? 1 : -1) * w * (0.06 + hash(frameIdx + i * 7 + k) * 0.08);
        cy += (hash(frameIdx * 11 + i * 19 + k) - 0.5) * h * 0.12;
        pts.push([cx, cy]);
      }
      drawChalkPolyline(ctx, pts, '#F5F5F5', 4.5, frameIdx * 37 + i, 0.65);
    }
  } else if (kind === 'micro-600') {
    // Flickering scratched "600" tag tucked onto the sparking terminal (mirrors "DIED" f=141-145)
    ctx.save();
    ctx.translate(w * 0.54, h * 0.44);
    ctx.rotate(0.28);
    ctx.fillStyle = '#070709';
    ctx.fillRect(-74, -28, 148, 56);
    ctx.strokeStyle = '#F5F5F5';
    ctx.lineWidth = 3;
    ctx.strokeRect(-74, -28, 148, 56);
    ctx.fillStyle = '#F5F5F5';
    ctx.font = '900 34px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('600 CCA', 0, 2);
    ctx.restore();
  } else if (kind === 'portrait-doodle') {
    // Chaotic chalk mask / + - / X X graffiti over rapid invert strobe (f=213-215)
    drawChalkPolyline(
      ctx,
      [
        [w * 0.22, h * 0.24],
        [w * 0.78, h * 0.24],
        [w * 0.82, h * 0.74],
        [w * 0.2, h * 0.74],
        [w * 0.22, h * 0.24],
      ],
      fg,
      7,
      frameIdx * 17,
      0.85
    );
    // + and - battery posts scribbled
    drawChalkPolyline(
      ctx,
      [
        [w * 0.32, h * 0.44],
        [w * 0.44, h * 0.44],
      ],
      fg,
      9,
      frameIdx * 19,
      0.9
    );
    drawChalkPolyline(
      ctx,
      [
        [w * 0.38, h * 0.38],
        [w * 0.38, h * 0.5],
      ],
      fg,
      9,
      frameIdx * 23,
      0.9
    );
    drawChalkPolyline(
      ctx,
      [
        [w * 0.58, h * 0.44],
        [w * 0.7, h * 0.44],
      ],
      fg,
      9,
      frameIdx * 31,
      0.9
    );
    // Sawtooth spark bars
    drawChalkPolyline(
      ctx,
      [
        [w * 0.28, h * 0.62],
        [w * 0.38, h * 0.57],
        [w * 0.46, h * 0.65],
        [w * 0.55, h * 0.56],
        [w * 0.64, h * 0.64],
        [w * 0.72, h * 0.58],
      ],
      alt,
      7,
      frameIdx * 41,
      0.8
    );
  } else if (kind === 'crown-bolt') {
    // Hand-scratched Basquiat-style chalk crown + bolt over the top of the battery (mirrors f=293!)
    drawChalkPolyline(
      ctx,
      [
        [w * 0.26, h * 0.26],
        [w * 0.22, h * 0.11],
        [w * 0.4, h * 0.19],
        [w * 0.52, h * 0.08],
        [w * 0.64, h * 0.19],
        [w * 0.8, h * 0.11],
        [w * 0.74, h * 0.26],
        [w * 0.26, h * 0.26],
      ],
      fg,
      10,
      frameIdx * 59,
      1.0
    );
    // Jagged white bolt cutting diagonally
    drawChalkPolyline(
      ctx,
      [
        [w * 0.58, h * 0.3],
        [w * 0.42, h * 0.5],
        [w * 0.56, h * 0.52],
        [w * 0.38, h * 0.76],
      ],
      fg,
      9,
      frameIdx * 71,
      1.0
    );
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// CHALK EMBLEMS (f=017-026 blinking terminal eye, f=076-77 bolt flash, f=236-37 Rorschach)
// ---------------------------------------------------------------------------
function drawChalkEmblem(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frameIdx: number,
  invertPaper: boolean,
  variant: 'ring' | 'double' | 'pulse-dark' | 'bolt-flash' | 'rorschach' | 'hourglass'
): void {
  ctx.save();
  ctx.fillStyle = invertPaper ? '#ECECEC' : '#030304';
  ctx.fillRect(0, 0, w, h);
  const fg = invertPaper ? '#070709' : '#EFEFEF';
  const cx = w * 0.5;
  const cy = h * 0.5;

  if (variant === 'ring' || variant === 'double') {
    // Hand-drawn chalk eye / battery-arc ring (mirrors f=017-021)
    const rx = w * 0.34;
    const ry = h * 0.095;
    const topArc: Array<[number, number]> = [];
    const botArc: Array<[number, number]> = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const x = cx - rx + u * rx * 2;
      const curve = Math.sin(u * Math.PI) * ry;
      topArc.push([x, cy - curve]);
      botArc.push([x, cy + curve]);
    }
    drawChalkPolyline(ctx, topArc, fg, 12, frameIdx * 17, 1.1);
    drawChalkPolyline(ctx, botArc, fg, 12, frameIdx * 29, 1.1);
    // Inner circular lead post / iris + lightning spark
    const ringPts: Array<[number, number]> = [];
    const ir = w * 0.13;
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      ringPts.push([cx + Math.cos(a) * ir, cy + Math.sin(a) * ir]);
    }
    drawChalkPolyline(ctx, ringPts, fg, 10, frameIdx * 37, 1.0);
    // Central bolt inside ring
    drawChalkPolyline(
      ctx,
      [
        [cx + ir * 0.15, cy - ir * 0.65],
        [cx - ir * 0.22, cy + ir * 0.05],
        [cx + ir * 0.18, cy + ir * 0.05],
        [cx - ir * 0.15, cy + ir * 0.68],
      ],
      fg,
      8,
      frameIdx * 53,
      0.9
    );

    if (variant === 'double') {
      // Extra concentric vertical halo (mirrors f=018 / f=021)
      const outer: Array<[number, number]> = [];
      for (let i = 0; i <= 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        outer.push([cx + Math.cos(a) * w * 0.39, cy + Math.sin(a) * h * 0.2]);
      }
      drawChalkPolyline(ctx, outer, fg, 6, frameIdx * 61, 0.85);
    }
  } else if (variant === 'pulse-dark') {
    // Stark dark void with glowing circular terminal / headlight pulse (mirrors f=022-025)
    const bright = frameIdx % 2 === 0;
    if (bright) {
      const grad = ctx.createRadialGradient(cx, cy, w * 0.04, cx, cy, w * 0.38);
      grad.addColorStop(0, '#040406');
      grad.addColorStop(0.32, '#0A0A0D');
      grad.addColorStop(0.45, '#EAEAEA');
      grad.addColorStop(0.65, '#333338');
      grad.addColorStop(1, '#030304');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Glint highlight dot
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + w * 0.045, cy - w * 0.035, w * 0.025, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === 'bolt-flash') {
    // 2-frame subliminal stark white lightning bolt / P+ silhouette on black (mirrors f=076-077 moth flash)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(frameIdx === 76 ? -0.18 : 0.22);
    ctx.fillStyle = '#F5F5F5';
    ctx.beginPath();
    ctx.moveTo(w * 0.08, -h * 0.28);
    ctx.lineTo(-w * 0.2, h * 0.02);
    ctx.lineTo(-w * 0.02, h * 0.02);
    ctx.lineTo(-w * 0.14, h * 0.28);
    ctx.lineTo(w * 0.22, -h * 0.05);
    ctx.lineTo(w * 0.02, -h * 0.05);
    ctx.closePath();
    ctx.fill();
    // Radiating fine chalk sparks
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      drawChalkPolyline(
        ctx,
        [
          [Math.cos(a) * w * 0.14, Math.sin(a) * h * 0.1],
          [Math.cos(a) * w * 0.36, Math.sin(a) * h * 0.22],
        ],
        '#EFEFEF',
        3,
        frameIdx * 19 + i,
        0.6
      );
    }
    ctx.restore();
  } else if (variant === 'rorschach') {
    // 2-frame symmetrical Rorschach high-contrast battery-arc flash (mirrors f=236-237)
    const img = getPlate('clamps');
    if (img) {
      ctx.save();
      ctx.filter = 'grayscale(1) contrast(3.2) brightness(1.35)';
      // Left half
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w * 0.5, h);
      ctx.clip();
      ctx.drawImage(img, 0, h * 0.12, w * 0.65, h * 0.76);
      ctx.restore();
      // Right mirrored half
      ctx.save();
      ctx.beginPath();
      ctx.rect(w * 0.5, 0, w * 0.5, h);
      ctx.clip();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, h * 0.12, w * 0.65, h * 0.76);
      ctx.restore();
      ctx.restore();
    }
  } else if (variant === 'hourglass') {
    // Morphing hourglass/bolt transition frame (mirrors f=124-125)
    drawChalkPolyline(
      ctx,
      [
        [cx - w * 0.2, cy - h * 0.14],
        [cx + w * 0.2, cy - h * 0.14],
        [cx - w * 0.18, cy + h * 0.14],
        [cx + w * 0.2, cy + h * 0.14],
        [cx - w * 0.2, cy - h * 0.14],
      ],
      fg,
      14,
      frameIdx * 47,
      1.2
    );
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// MULTI-ROW HORIZONTAL SLICED STRIPS (mirrors f=161-181!)
// ---------------------------------------------------------------------------
function drawHorizontalSlices(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frameIdx: number,
  rows: number,
  invert: boolean
): void {
  const plateA = getPlate('bakkie');
  const plateB = getPlate('monolith');
  const plateC = getPlate('clamps');
  const pool = [plateA, plateB, plateC].filter(Boolean) as HTMLImageElement[];

  ctx.save();
  ctx.fillStyle = invert ? '#F2F2F2' : '#050507';
  ctx.fillRect(0, 0, w, h);

  const rowH = h / rows;
  const gap = Math.max(3, Math.round(h * 0.005));

  for (let r = 0; r < rows; r++) {
    const img = pool[(r + frameIdx) % Math.max(1, pool.length)];
    if (!img) continue;
    const y = r * rowH;
    const dir = r % 2 === 0 ? 1 : -1;
    const slide = ((frameIdx * 37 + r * 91) % 240) - 120;
    const shiftX = dir * slide * (w / 720) * 1.4;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y + gap * 0.5, w, rowH - gap);
    ctx.clip();

    ctx.filter = `${invert ? 'invert(1) ' : ''}grayscale(1) contrast(2.1) brightness(${
      invert ? '1.15' : '1.08'
    })`;

    // Crop from high-contrast middle band (headlights / terminals)
    const srcY = img.naturalHeight * (0.28 + ((r * 0.17 + (frameIdx % 3) * 0.06) % 0.42));
    const srcH = img.naturalHeight * (rows <= 3 ? 0.26 : 0.16);

    // Tile twice horizontally so scrolling never shows empty edges
    const drawW = w * 1.15;
    const drawH = rowH * 1.15;
    const xBase = ((shiftX % drawW) + drawW) % drawW - drawW;
    ctx.drawImage(img, 0, srcY, img.naturalWidth, srcH, xBase, y, drawW, drawH);
    ctx.drawImage(img, 0, srcY, img.naturalWidth, srcH, xBase + drawW, y, drawW, drawH);
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2x3 MIRRORED KALEIDOSCOPE HALFTONE FINALE (mirrors f=302-310!)
// ---------------------------------------------------------------------------
function drawKaleidoscope(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frameIdx: number
): void {
  const img = getPlate(frameIdx % 2 === 0 ? 'surge' : 'clamps');
  ctx.save();
  ctx.fillStyle = '#040406';
  ctx.fillRect(0, 0, w, h);
  if (!img) {
    ctx.restore();
    return;
  }

  const cols = 2;
  const rows = 3;
  const cellW = w / cols;
  const cellH = h / rows;
  const zoom = 1.25 + (frameIdx % 3) * 0.12;
  const jx = (hash(frameIdx * 31) - 0.5) * 28;
  const jy = (hash(frameIdx * 47) - 0.5) * 28;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(c * cellW, r * cellH, cellW, cellH);
      ctx.clip();

      ctx.translate(c * cellW + cellW * 0.5, r * cellH + cellH * 0.5);
      ctx.scale(c % 2 === 1 ? -1 : 1, r % 2 === 1 ? -1 : 1);
      ctx.filter = `grayscale(1) contrast(2.45) brightness(${
        frameIdx % 3 === 0 ? '1.2' : '1.05'
      })`;
      const dw = cellW * zoom;
      const dh = cellH * zoom;
      ctx.drawImage(img, -dw * 0.5 + jx, -dh * 0.5 + jy, dw, dh);
      ctx.restore();
    }
  }

  // Stark halftone cross-hair / xerox fold seams
  ctx.strokeStyle = 'rgba(245,245,245,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 0);
  ctx.lineTo(w * 0.5, h);
  ctx.moveTo(0, h / 3);
  ctx.lineTo(w, h / 3);
  ctx.moveTo(0, (h * 2) / 3);
  ctx.lineTo(w, (h * 2) / 3);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 24FPS ANALOG XEROX GRAIN, VERTICAL SCRATCHES & GATE WEAVE
// ---------------------------------------------------------------------------
function drawAnalogFilmOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frameIdx: number,
  intensity = 1.0
): void {
  const gCanvas = getGrainCanvas();
  ctx.save();
  if (gCanvas) {
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.34 * intensity;
    const ox = Math.floor(hash(frameIdx * 17.7) * 256);
    const oy = Math.floor(hash(frameIdx * 31.3) * 256);
    for (let y = -oy; y < h; y += 256) {
      for (let x = -ox; x < w; x += 256) {
        ctx.drawImage(gCanvas, x, y);
      }
    }
  }

  // Fine vertical 35mm film scratches
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) {
    if (hash(frameIdx * 13.7 + i * 29.1) > 0.55) {
      const sx = hash(frameIdx * 7.3 + i * 51.9) * w;
      ctx.strokeStyle = `rgba(245,245,245,${(0.14 + hash(frameIdx + i) * 0.24) * intensity})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + (hash(frameIdx + i * 3) - 0.5) * 4, h);
      ctx.stroke();
    }
  }

  // Subtle darkroom vignette
  ctx.globalCompositeOperation = 'source-over';
  const vig = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    Math.min(w, h) * 0.34,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(0,0,0,${0.42 * intensity})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ACT 6 (13.01s - 16.20s): CLEAN IGNITION TRANSITION INTO ACTUAL POWER PLUS 652
// ---------------------------------------------------------------------------
function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rw: number,
  rh: number,
  r: number
): void {
  const rad = Math.min(r, rw * 0.5, rh * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
  ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
  ctx.arcTo(x, y + rh, x, y, rad);
  ctx.arcTo(x, y, x + rw, y, rad);
  ctx.closePath();
}

function drawProductRevealFinale(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  copy: PowerPlusCustomCopy
): void {
  const localT = timeSec - 13.013; // 0.0 -> 3.187s
  const accent = copy.accentHex || '#F5D016';

  // 0.00 - 0.24s: stark black breath matching ref f=312-317
  if (localT < 0.24) {
    ctx.fillStyle = '#040406';
    ctx.fillRect(0, 0, w, h);
    // Subtle charging electric horizontal hairline right before ignition
    if (localT > 0.14) {
      const p = (localT - 0.14) / 0.1;
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = p;
      const lineW = w * easeOutExpo(p);
      ctx.fillRect((w - lineW) * 0.5, h * 0.45 - 2, lineW, 4);
      ctx.restore();
    }
    return;
  }

  const revT = localT - 0.24; // 0 -> 2.947s
  const snapP = easeOutExpo(revT / 0.42);
  const specP = easeOutCubic((revT - 0.22) / 0.42);
  const ctaP = easeOutCubic((revT - 0.46) / 0.42);

  // Deep obsidian automotive studio backdrop
  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.41, w * 0.05, w * 0.5, h * 0.45, h * 0.72);
  bgGrad.addColorStop(0, '#1B1D22');
  bgGrad.addColorStop(0.45, '#0D0E12');
  bgGrad.addColorStop(1, '#060709');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle industrial grid lines in background
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  const gridStep = Math.round(w / 10);
  for (let gx = gridStep; gx < w; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = gridStep; gy < h; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }
  ctx.restore();

  const padX = w * 0.075;

  // --- TOP BRAND LOCKUP ---
  ctx.save();
  ctx.globalAlpha = snapP;
  ctx.translate(0, (1 - snapP) * -18);

  // Yellow power accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(padX, h * 0.056, w * 0.12, 5);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(w * 0.068)}px "Archivo", "Oswald", "Inter", sans-serif`;
  ctx.fillText(copy.brandName.toUpperCase(), padX, h * 0.072);

  ctx.fillStyle = 'rgba(244,244,245,0.68)';
  ctx.font = `600 ${Math.round(w * 0.028)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(
    `${copy.categoryLine.toUpperCase()}  ·  SKU ${copy.skuCode.toUpperCase()}`,
    padX,
    h * 0.124
  );

  // Right-aligned 24-month warranty mark (unboxed clean typographic stack)
  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = `900 ${Math.round(w * 0.056)}px "Archivo", "Oswald", sans-serif`;
  ctx.fillText(copy.skuCode.toUpperCase(), w - padX, h * 0.068);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = `700 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
  ctx.fillText(`${copy.warranty.toUpperCase()} WARRANTY`, w - padX, h * 0.114);
  ctx.restore();

  // --- HERO REAL PRODUCT STUDIO FRAME (/assets/power_plus_652.png) ---
  const cardX = padX;
  const cardY = h * 0.168;
  const cardW = w - padX * 2;
  const cardH = h * 0.425;

  ctx.save();
  const cardScale = 0.88 + 0.12 * snapP + Math.sin(revT * 1.4) * 0.008;
  ctx.translate(cardX + cardW * 0.5, cardY + cardH * 0.5);
  ctx.scale(cardScale, cardScale);
  ctx.translate(-(cardX + cardW * 0.5), -(cardY + cardH * 0.5));

  // Subtle golden rim aura behind studio pedestal card
  ctx.save();
  ctx.shadowColor = 'rgba(245, 208, 22, 0.22)';
  ctx.shadowBlur = 44;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.restore();

  // Subtle architectural hairline frame
  ctx.strokeStyle = 'rgba(245, 208, 22, 0.55)';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.stroke();

  // Actual Power Plus 652 PNG image inside clean white studio frame
  const prodImg = getPlate('product');
  if (prodImg) {
    ctx.save();
    drawRoundedRectPath(ctx, cardX + 2, cardY + 2, cardW - 4, cardH - 4, 18);
    ctx.clip();

    const innerPad = cardW * 0.045;
    const availW = cardW - innerPad * 2;
    const availH = cardH - innerPad * 2;
    const ir = prodImg.naturalWidth / prodImg.naturalHeight;
    let dw = availW;
    let dh = availW / ir;
    if (dh > availH) {
      dh = availH;
      dw = availH * ir;
    }
    const dx = cardX + (cardW - dw) * 0.5;
    const dy = cardY + (cardH - dh) * 0.5;
    ctx.drawImage(prodImg, dx, dy, dw, dh);

    // Subtle specular sweep across the studio card on entrance
    if (revT < 1.1) {
      const sweepX = cardX - cardW * 0.4 + (revT / 1.1) * cardW * 1.9;
      const sGrad = ctx.createLinearGradient(sweepX - 90, cardY, sweepX + 90, cardY + cardH);
      sGrad.addColorStop(0, 'rgba(255,255,255,0)');
      sGrad.addColorStop(0.5, 'rgba(245,208,22,0.22)');
      sGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sGrad;
      ctx.fillRect(cardX, cardY, cardW, cardH);
    }
    ctx.restore();
  } else {
    drawFallbackBatterySilhouette(ctx, cardW, cardH, true);
  }
  ctx.restore();

  // --- SPEC STRIP & FITMENT (Zero-Pill Clean Editorial Hierarchy) ---
  ctx.save();
  ctx.globalAlpha = specP;
  ctx.translate(0, (1 - specP) * 22);

  // Product title
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(w * 0.044)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(copy.productTitle, padX, h * 0.622);

  // Fitment line
  ctx.fillStyle = 'rgba(228, 228, 231, 0.84)';
  ctx.font = `500 ${Math.round(w * 0.031)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(copy.fitsLine, padX, h * 0.662);

  // Hairline divider
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, h * 0.704, w - padX * 2, 1.5);

  // 4-column tabular spec row: SKU | Capacity | CCA | Warranty
  const specs = [
    { label: 'SKU / CODE', value: copy.skuCode },
    { label: 'CAPACITY', value: copy.capacity },
    { label: 'COLD CRANK', value: copy.cca },
    { label: 'WARRANTY', value: copy.warranty },
  ];
  const colW = (w - padX * 2) / 4;
  specs.forEach((sp, idx) => {
    const sx = padX + idx * colW;
    ctx.fillStyle = 'rgba(161,161,170,0.88)';
    ctx.font = `600 ${Math.round(w * 0.022)}px "JetBrains Mono", monospace`;
    ctx.fillText(sp.label, sx, h * 0.72);

    ctx.fillStyle = idx === 2 ? accent : '#FFFFFF';
    ctx.font = `800 ${Math.round(w * 0.04)}px "Archivo", "Inter", sans-serif`;
    ctx.fillText(sp.value, sx, h * 0.742);
  });

  // Second hairline divider
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, h * 0.794, w - padX * 2, 1.5);
  ctx.restore();

  // --- PRICE & CALL / WHATSAPP CTA BLOCK ---
  ctx.save();
  ctx.globalAlpha = ctaP;
  ctx.translate(0, (1 - ctaP) * 24);

  // Big bold price
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = accent;
  ctx.font = `900 ${Math.round(w * 0.112)}px "Archivo", "Oswald", sans-serif`;
  ctx.fillText(copy.priceText, padX, h * 0.812);

  // Bottom action bar: Call 010 109 6211 (Yellow primary) + WhatsApp Quote (Clean dark outline)
  const btnY = h * 0.902;
  const btnH = h * 0.056;
  const gap = w * 0.03;
  const primaryW = (w - padX * 2 - gap) * 0.56;
  const secondaryW = w - padX * 2 - gap - primaryW;

  ctx.fillStyle = accent;
  drawRoundedRectPath(ctx, padX, btnY, primaryW, btnH, 10);
  ctx.fill();
  ctx.fillStyle = '#09090B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(w * 0.034)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(copy.phoneText, padX + primaryW * 0.5, btnY + btnH * 0.5 + 1);

  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, padX + primaryW + gap, btnY, secondaryW, btnH, 10);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(w * 0.032)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(copy.whatsappText, padX + primaryW + gap + secondaryW * 0.5, btnY + btnH * 0.5 + 1);
  ctx.restore();

  // Initial electric yellow/white ignition flash decaying cleanly in first 0.22s
  if (revT < 0.24) {
    const fAlpha = Math.pow(1 - revT / 0.24, 2.2);
    ctx.save();
    ctx.fillStyle = revT < 0.08 ? '#FFFFFF' : accent;
    ctx.globalAlpha = fAlpha * 0.92;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// MAIN FRAME-ACCURATE 322+66 FRAME CHOREOGRAPHY RENDERER
// Matches reference video frames 0..311 1:1 @ 23.976fps, then reveals real Power Plus 652
// ---------------------------------------------------------------------------
export function renderPowerPlusFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: PowerPlusLayerFlags = DEFAULT_POWER_PLUS_LAYERS,
  copy: PowerPlusCustomCopy = DEFAULT_POWER_PLUS_COPY
): void {
  const t = ((timeSec % POWER_PLUS_DURATION) + POWER_PLUS_DURATION) % POWER_PLUS_DURATION;
  const f = Math.floor(t * POWER_PLUS_FPS);
  const paper = copy.paperHex || '#EFEFEF';
  const allowInvert = layers.invertStrobes;
  const allowPlates = layers.xeroxPlates;
  const allowChalk = layers.chalkTypography;
  const allowScribble = layers.scribbleDoodles;

  ctx.save();
  ctx.fillStyle = '#030304';
  ctx.fillRect(0, 0, w, h);

  // ACT 6 (f >= 312 / t >= 13.013s): Clean Transition into Real Power Plus 652 Product Image
  if (f >= 312) {
    if (layers.productReveal) {
      drawProductRevealFinale(ctx, w, h, t, copy);
    } else {
      ctx.fillStyle = '#030304';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
    return;
  }

  // -------------------------------------------------------------------------
  // FRAMES 000–009: OPENING 4-SHOT RAPID MACRO + SCRATCHED LIGHTNING CRACKS
  // -------------------------------------------------------------------------
  if (f <= 8) {
    if (allowPlates) {
      if (f === 0) {
        drawXeroxPlate(ctx, w, h, 'clamps', f, { zoom: 1.55, panX: -0.06, panY: -0.04, contrast: 1.6 });
      } else if (f === 1) {
        drawXeroxPlate(ctx, w, h, 'monolith', f, { zoom: 1.75, panX: 0.14, panY: 0.08, contrast: 1.65 });
      } else if (f === 2) {
        drawXeroxPlate(ctx, w, h, 'bakkie', f, { zoom: 1.6, panX: -0.1, panY: 0.05, contrast: 1.7 });
      } else if (f === 3) {
        drawXeroxPlate(ctx, w, h, 'surge', f, { zoom: 1.38, invert: false, contrast: 1.8 });
      } else {
        // f=4..8: high-contrast white/bright xerox macro with heavy horizontal ink cracks
        drawXeroxPlate(ctx, w, h, 'monolith', f, {
          zoom: 1.42 + (f - 4) * 0.05,
          panY: -0.06,
          invert: allowInvert,
          contrast: 1.85,
          brightness: 1.08,
        });
      }
    }
    if (allowScribble && f >= 2) {
      drawScribbleOverlay(ctx, w, h, 'opening-cracks', f, f >= 4 && allowInvert);
    }
  } else if (f === 9) {
    // 1f horizontal whip-blur smear out
    if (allowPlates) {
      drawXeroxPlate(ctx, w, h, 'monolith', f, {
        zoom: 1.5,
        invert: allowInvert,
        whipBlurX: 0.22,
        contrast: 1.5,
      });
    }
  } else if (f === 10) {
    // 1f pitch black impact pause
    ctx.fillStyle = '#030304';
    ctx.fillRect(0, 0, w, h);
  }
  // -------------------------------------------------------------------------
  // FRAMES 011–016: "600" (mirrors YOU: tall vertical stretch -> squash -> morph)
  // -------------------------------------------------------------------------
  else if (f >= 11 && f <= 16) {
    if (allowChalk) {
      const stretchY = [3.6, 2.35, 1.25, 1.12, 1.04, 0.85][f - 11];
      const stretchX = [1.05, 1.02, 0.94, 0.98, 0.96, 1.05][f - 11];
      drawChalkWord(ctx, w, h, f === 16 ? 'P+' : '600', f, {
        scaleX: stretchX,
        scaleY: stretchY,
        paperHex: paper,
        thicknessMul: f <= 12 ? 1.15 : 1.0,
      });
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 017–026: HAND-DRAWN CHALK POWER EMBLEM + 1f INVERT STROBES (f=20, f=26)
  // -------------------------------------------------------------------------
  else if (f >= 17 && f <= 26) {
    if (f === 17 || f === 19) {
      drawChalkEmblem(ctx, w, h, f, false, 'ring');
    } else if (f === 18 || f === 21) {
      drawChalkEmblem(ctx, w, h, f, false, 'double');
    } else if (f === 20 || f === 26) {
      drawChalkEmblem(ctx, w, h, f, allowInvert, 'ring');
    } else {
      // f=22..25: pulsing dark twin headlight / terminal iris
      drawChalkEmblem(ctx, w, h, f, false, 'pulse-dark');
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 027–049: "CCA" / "COLD" / "CRANK" / "RAW" / "POWER"
  // -------------------------------------------------------------------------
  else if (f >= 27 && f <= 29) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, 'CCA', f, {
        scaleX: 0.95,
        scaleY: 2.0 + (f - 27) * 0.25,
        staggerY: 0.28,
        drips: 0.45,
        paperHex: paper,
      });
    }
  } else if (f >= 30 && f <= 33) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, 'COLD', f, {
        scaleX: 0.95,
        scaleY: 1.9 - (f - 30) * 0.16,
        paperHex: paper,
      });
    }
  } else if (f >= 34 && f <= 38) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, 'CRANK', f, {
        scaleX: 0.92,
        scaleY: 1.45 - (f - 34) * 0.1,
        staggerY: f <= 37 ? 0.32 : 0.08,
        rotation: f === 34 ? -0.06 : 0.03,
        paperHex: paper,
      });
    }
  } else if (f >= 39 && f <= 43) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, 'RAW', f, {
        scaleX: 0.92 + (f - 39) * 0.06,
        scaleY: 1.12 + (f - 39) * 0.18,
        rotation: -0.08 + (f - 39) * 0.03,
        paperHex: paper,
      });
    }
  } else if (f >= 44 && f <= 49) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, 'POWER', f, {
        scaleX: 0.96,
        scaleY: f === 44 ? 1.55 : 1.1 + (f - 45) * 0.16,
        rotation: f === 44 ? -0.22 : -0.06 + (f - 45) * 0.02,
        drips: f >= 48 ? 0.95 : 0,
        paperHex: paper,
      });
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 050–068: PLATE 1 — TOWERING XEROX POWER PLUS MONOLITH + INVERT STROBES
  // Exact match: f=50 pure white, f=51 dark, f=52 invert+XX, f=53-54 dark+arcs,
  // f=55-58 4f negative invert, f=59-68 10f dark slow push-in
  // -------------------------------------------------------------------------
  else if (f === 50) {
    ctx.fillStyle = allowInvert ? '#ECECEC' : '#060608';
    ctx.fillRect(0, 0, w, h);
  } else if (f >= 51 && f <= 68) {
    const isInv = allowInvert && (f === 52 || (f >= 55 && f <= 58));
    if (allowPlates) {
      const push = 1.04 + ((f - 51) / 18) * 0.24;
      drawXeroxPlate(ctx, w, h, 'monolith', f, {
        zoom: push,
        invert: isInv,
        contrast: isInv ? 1.65 : 1.5,
        brightness: isInv ? 1.08 : 0.94,
        shake: f <= 58 ? 1.6 : 0.7,
      });
    }
    if (allowScribble && f === 52) {
      drawScribbleOverlay(ctx, w, h, 'xx-terminals', f, isInv);
    } else if (allowScribble && (f === 53 || f === 54)) {
      drawScribbleOverlay(ctx, w, h, 'white-arcs', f, false);
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 069–080: WHIP OUT -> DARK STATIC -> 2f LIGHTNING BOLT FLASH (f=76-77) -> WHITE WHIP (f=80)
  // -------------------------------------------------------------------------
  else if (f === 69) {
    if (allowPlates) {
      drawXeroxPlate(ctx, w, h, 'monolith', f, { zoom: 1.35, whipBlurX: 0.25, brightness: 0.55 });
    }
  } else if (f >= 70 && f <= 75) {
    ctx.fillStyle = '#030304';
    ctx.fillRect(0, 0, w, h);
  } else if (f === 76 || f === 77) {
    drawChalkEmblem(ctx, w, h, f, false, 'bolt-flash');
  } else if (f === 78 || f === 79) {
    ctx.fillStyle = '#030304';
    ctx.fillRect(0, 0, w, h);
  } else if (f === 80) {
    if (allowPlates) {
      drawXeroxPlate(ctx, w, h, 'bakkie', f, {
        zoom: 1.3,
        invert: allowInvert,
        whipBlurX: 0.28,
        brightness: 1.3,
      });
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 081–099: PLATE 2 — XEROX BAKKIE (HILUX/RANGER) HEADLIGHTS + INVERT STROBES
  // Exact match: f=81-89 dark, f=90-91 invert+scribble, f=92-95 dark, f=96-99 invert+XX
  // -------------------------------------------------------------------------
  else if (f >= 81 && f <= 99) {
    const isInv = allowInvert && (f === 90 || f === 91 || (f >= 96 && f <= 99));
    if (allowPlates) {
      const zoom = 1.05 + ((f - 81) / 19) * 0.2;
      drawXeroxPlate(ctx, w, h, 'bakkie', f, {
        zoom,
        panY: 0.04,
        invert: isInv,
        contrast: isInv ? 1.85 : 1.55,
        brightness: isInv ? 1.05 : 1.0,
        shake: isInv ? 1.8 : 0.9,
      });
    }
    if (allowScribble && isInv) {
      drawScribbleOverlay(ctx, w, h, 'xx-terminals', f, isInv);
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 100–129: "POWER+" / "652" / "70AH" / "HILUX" / "RANGER" / "START"
  // Exact white-paper invert flashes at f=100 and f=105!
  // -------------------------------------------------------------------------
  else if (f >= 100 && f <= 105) {
    if (allowChalk) {
      const invPaper = allowInvert && (f === 100 || f === 105);
      drawChalkWord(ctx, w, h, 'POWER+', f, {
        scaleX: f === 105 ? 0.85 : 0.96,
        scaleY: f === 100 ? 2.4 : f === 105 ? 2.8 : 1.45 - (f - 101) * 0.1,
        staggerY: f === 100 || f === 101 ? 0.22 : 0.05,
        invertPaper: invPaper,
        paperHex: paper,
      });
    }
  } else if (f >= 106 && f <= 109) {
    if (allowChalk) {
      const sy = [2.6, 1.55, 0.95, 1.42][f - 106];
      drawChalkWord(ctx, w, h, '652', f, {
        scaleX: 0.95,
        scaleY: sy,
        paperHex: paper,
      });
    }
  } else if (f >= 110 && f <= 114) {
    if (allowChalk) {
      const sc = [1.65, 1.5, 1.15, 0.88, 0.52][f - 110];
      drawChalkWord(ctx, w, h, '70AH', f, {
        scaleX: sc * 0.85,
        scaleY: sc * 1.45,
        rotation: (f - 110) * -0.04,
        paperHex: paper,
      });
    }
  } else if (f >= 115 && f <= 119) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, 'HILUX', f, {
        scaleX: 0.92,
        scaleY: 1.05 + (f - 115) * 0.22,
        drips: f >= 117 ? 0.9 + (f - 117) * 0.45 : 0,
        rotation: -0.05,
        paperHex: paper,
      });
    }
  } else if (f >= 120 && f <= 125) {
    if (f >= 124) {
      drawChalkEmblem(ctx, w, h, f, false, 'hourglass');
    } else if (allowChalk) {
      drawChalkWord(ctx, w, h, 'RANGER', f, {
        scaleX: f === 120 ? 0.88 : 0.96 - (f - 121) * 0.1,
        scaleY: f === 120 ? 2.3 : 1.25 - (f - 121) * 0.12,
        paperHex: paper,
      });
    }
  } else if (f >= 126 && f <= 129) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, 'START', f, {
        scaleX: 0.92 + (f - 126) * 0.06,
        scaleY: 1.3 + (f - 126) * 0.32,
        glow: f === 129 ? 28 : 0,
        paperHex: paper,
      });
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 130–149: PLATE 3 — SPARKING JUMPER CLAMPS + INVERT STROBE + MICRO "600 CCA"
  // Exact match: f=130 whip, f=131-132 strobe, f=133-149 17f intense macro + f=141-145 micro tag
  // -------------------------------------------------------------------------
  else if (f === 130) {
    if (allowPlates) {
      drawXeroxPlate(ctx, w, h, 'clamps', f, {
        zoom: 1.35,
        invert: allowInvert,
        whipBlurX: 0.24,
        contrast: 1.8,
      });
    }
  } else if (f >= 131 && f <= 149) {
    const isInv = allowInvert && f === 132;
    if (allowPlates) {
      const zoom = 1.12 + ((f - 131) / 18) * 0.26;
      drawXeroxPlate(ctx, w, h, 'clamps', f, {
        zoom,
        invert: isInv,
        contrast: 1.78,
        brightness: f % 4 === 0 ? 1.16 : 1.0,
        shake: 1.65,
      });
    }
    if (allowScribble && f >= 141 && f <= 145) {
      drawScribbleOverlay(ctx, w, h, 'micro-600', f, false);
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 150–160: WHIP OUT -> "NEVER" -> "STALL" -> f=160 WHITE PAPER INVERT FLASH!
  // -------------------------------------------------------------------------
  else if (f === 150) {
    if (allowPlates) {
      drawXeroxPlate(ctx, w, h, 'clamps', f, { zoom: 1.4, whipBlurX: 0.26, brightness: 0.65 });
    }
  } else if (f >= 151 && f <= 155) {
    if (allowChalk) {
      const sy = [3.1, 2.2, 1.6, 1.18, 0.96][f - 151];
      drawChalkWord(ctx, w, h, 'NEVER', f, {
        scaleX: 0.94,
        scaleY: sy,
        staggerY: f === 153 ? 0.3 : 0,
        paperHex: paper,
      });
    }
  } else if (f >= 156 && f <= 160) {
    if (allowChalk) {
      const invPaper = allowInvert && f === 160;
      const sy = [1.05, 1.45, 2.0, 2.75, 3.2][f - 156];
      drawChalkWord(ctx, w, h, 'STALL', f, {
        scaleX: 0.94 + (f - 156) * 0.03,
        scaleY: sy,
        rotation: f >= 159 ? -0.08 : 0,
        invertPaper: invPaper,
        paperHex: paper,
      });
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 161–181: MULTI-ROW COUNTER-SCROLLING SLICED XEROX STRIPS!
  // f=161-170: 6 rows, f=171-175: 3 wide rows, f=176-179: 6 fast rows, f=180-181: INVERTED!
  // -------------------------------------------------------------------------
  else if (f >= 161 && f <= 181) {
    if (allowPlates) {
      const rows = f >= 171 && f <= 175 ? 3 : 6;
      const isInv = allowInvert && (f === 180 || f === 181);
      drawHorizontalSlices(ctx, w, h, f, rows, isInv);
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 182–188: MACRO PULSING TERMINAL POST + 3f DARK/BRIGHT STROBE
  // -------------------------------------------------------------------------
  else if (f >= 182 && f <= 188) {
    if (allowPlates) {
      const darkPulse = f === 186 || f === 188;
      drawXeroxPlate(ctx, w, h, 'clamps', f, {
        zoom: 2.05 + (f - 182) * 0.08,
        panY: 0.12,
        contrast: 2.2,
        brightness: darkPulse ? 0.35 : 1.18,
        shake: 1.9,
      });
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 189–210: "TURN" / "THE" / "KEY" / "24M" (GIANT ZOOM BACK!) / "WARRANTY"
  // -------------------------------------------------------------------------
  else if (f >= 189 && f <= 192) {
    if (allowChalk) {
      const sy = [3.1, 2.35, 1.4, 0.92][f - 189];
      drawChalkWord(ctx, w, h, 'TURN', f, {
        scaleX: 0.94,
        scaleY: sy,
        paperHex: paper,
      });
    }
  } else if (f >= 193 && f <= 196) {
    if (allowChalk) {
      const sy = [0.95, 1.65, 2.45, 3.1][f - 193];
      drawChalkWord(ctx, w, h, 'THE', f, {
        scaleX: 0.95,
        scaleY: sy,
        paperHex: paper,
      });
    }
  } else if (f >= 197 && f <= 201) {
    if (allowChalk) {
      const sy = [3.0, 1.7, 0.85, 0.72, 0.65][f - 197];
      const offY = [0, 0.12, 0.28, 0.3, 0.31][f - 197];
      drawChalkWord(ctx, w, h, 'KEY', f, {
        scaleX: f >= 199 ? 0.78 : 0.94,
        scaleY: sy,
        offsetY: offY,
        paperHex: paper,
      });
    }
  } else if (f >= 202 && f <= 207) {
    if (allowChalk) {
      // Mirrors giant O zooming back into stacked O/N (f=202-207)!
      const sc = [4.2, 3.4, 2.2, 1.25, 1.15, 1.05][f - 202];
      drawChalkWord(ctx, w, h, f <= 203 ? '24' : '24M', f, {
        scaleX: sc,
        scaleY: sc * 1.15,
        staggerY: f >= 205 ? 0.25 : 0,
        paperHex: paper,
      });
    }
  } else if (f >= 208 && f <= 210) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, '24 MO', f, {
        scaleX: 0.95,
        scaleY: 1.35,
        staggerY: f === 208 ? 0.3 : 0.05,
        drips: f === 210 ? 0.45 : 0,
        paperHex: paper,
      });
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 211–230: PLATE 4 — MECHANIC CLAMPING BATTERY + 5f ALTERNATING INVERT STROBE
  // Exact match: f=211 white, f=212 dark, f=213 white+doodle, f=214 dark+doodle,
  // f=215 white+doodle, f=216-220 solarized bright, f=221-230 brooding dark push-in
  // -------------------------------------------------------------------------
  else if (f >= 211 && f <= 230) {
    const isInv =
      allowInvert && (f === 211 || f === 213 || f === 215 || (f >= 216 && f <= 220));
    if (allowPlates) {
      const zoom = 1.05 + ((f - 211) / 20) * 0.22;
      drawXeroxPlate(ctx, w, h, 'ignition', f, {
        zoom,
        invert: isInv,
        contrast: f >= 216 && f <= 220 ? 2.4 : 1.55,
        brightness: f >= 221 ? 0.88 : 1.08,
        shake: f <= 220 ? 1.85 : 0.55,
      });
    }
    if (allowScribble && f >= 213 && f <= 216) {
      drawScribbleOverlay(ctx, w, h, 'portrait-doodle', f, isInv);
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 231–241: WHIP OUT -> 4f DARK -> 2f SYMMETRICAL RORSCHACH FLASH (f=236-237) -> 4f DARK
  // -------------------------------------------------------------------------
  else if (f === 231) {
    if (allowPlates) {
      drawXeroxPlate(ctx, w, h, 'ignition', f, { zoom: 1.35, whipBlurX: 0.25, brightness: 0.8 });
    }
  } else if (f >= 232 && f <= 235) {
    ctx.fillStyle = '#030304';
    ctx.fillRect(0, 0, w, h);
  } else if (f === 236 || f === 237) {
    drawChalkEmblem(ctx, w, h, f, false, 'rorschach');
  } else if (f >= 238 && f <= 241) {
    ctx.fillStyle = '#030304';
    ctx.fillRect(0, 0, w, h);
  }
  // -------------------------------------------------------------------------
  // FRAMES 242–262: HYPNOTIC 21-FRAME SLOW PUSH-IN & DARKENING ON BAKKIE HEADLIGHTS!
  // -------------------------------------------------------------------------
  else if (f >= 242 && f <= 262) {
    if (allowPlates) {
      const p = (f - 242) / 20;
      const zoom = 1.35 + p * 0.55;
      const bright = 1.35 - p * 0.92;
      drawXeroxPlate(ctx, w, h, 'bakkie', f, {
        zoom,
        panY: 0.04,
        contrast: 1.65 + p * 0.85,
        brightness: bright,
        shake: 0.35,
      });
      // Twin blazing headlight glints persisting as the frame darkens to pitch black
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const glowAlpha = 0.25 + p * 0.55;
      const drawGlint = (gx: number, gy: number) => {
        const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, w * 0.14);
        g.addColorStop(0, `rgba(255,255,255,${glowAlpha})`);
        g.addColorStop(0.35, `rgba(235,235,240,${glowAlpha * 0.35})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx - w * 0.16, gy - w * 0.16, w * 0.32, w * 0.32);
      };
      drawGlint(w * 0.22, h * 0.51);
      drawGlint(w * 0.8, h * 0.49);
      ctx.restore();
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 263–291: "R1,950" (f=266 WHITE INVERT!) -> "ONLY" -> DIAGONAL VOLTAGE BAR (f=272-277) ->
  // "70AH" (BURSTING OUT OF STREAK!) -> "600CCA" -> "652"
  // -------------------------------------------------------------------------
  else if (f >= 263 && f <= 267) {
    if (allowChalk) {
      const invPaper = allowInvert && f === 266;
      drawChalkWord(ctx, w, h, 'R1950', f, {
        scaleX: f === 267 ? 1.15 : 0.95,
        scaleY: [1.05, 1.45, 2.25, 3.25, 3.8][f - 263],
        invertPaper: invPaper,
        drips: f === 267 ? 1.4 : 0,
        paperHex: paper,
      });
    }
  } else if (f >= 268 && f <= 271) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, 'ONLY', f, {
        scaleX: 0.94,
        scaleY: 1.05 + (f - 268) * 0.08,
        thicknessMul: f === 268 ? 0.52 : 1.0,
        paperHex: paper,
      });
    }
  } else if (f >= 272 && f <= 277) {
    // Mirrors the iconic horizontal serif bar tilting & smearing diagonally across screen (f=272-277)!
    if (allowChalk) {
      const p = (f - 272) / 5;
      ctx.save();
      ctx.fillStyle = '#030304';
      ctx.fillRect(0, 0, w, h);
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(-0.18 - p * 0.22);
      const halfLen = w * (0.28 + p * 0.55);
      const thick = 14 + p * 18;
      drawChalkPolyline(
        ctx,
        [
          [-halfLen, 0],
          [halfLen, 0],
        ],
        paper,
        thick,
        f * 61,
        1.25
      );
      if (f <= 274) {
        drawChalkPolyline(
          ctx,
          [
            [-halfLen * 0.6, -42],
            [halfLen * 0.6, -42],
          ],
          paper,
          10,
          f * 73,
          0.9
        );
        drawChalkPolyline(
          ctx,
          [
            [-halfLen * 0.6, 42],
            [halfLen * 0.6, 42],
          ],
          paper,
          10,
          f * 89,
          0.9
        );
      }
      ctx.restore();
    }
  } else if (f >= 278 && f <= 282) {
    if (allowChalk) {
      // Exploding out of the diagonal streak (mirrors WISH f=278-282)
      const sc = [0.85, 0.96, 1.15, 1.38, 1.6][f - 278];
      drawChalkWord(ctx, w, h, '70AH', f, {
        scaleX: sc * 0.88,
        scaleY: sc * 1.12,
        rotation: -0.14 + (f - 278) * 0.04,
        glow: f >= 281 ? 24 : 0,
        paperHex: paper,
      });
    }
  } else if (f >= 283 && f <= 286) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, '600CCA', f, {
        scaleX: 0.96,
        scaleY: 1.35 - (f - 283) * 0.1,
        rotation: -0.06,
        paperHex: paper,
      });
    }
  } else if (f >= 287 && f <= 291) {
    if (allowChalk) {
      drawChalkWord(ctx, w, h, '652', f, {
        scaleX: 0.9 + (f - 287) * 0.06,
        scaleY: 1.5 - (f - 287) * 0.12,
        paperHex: paper,
      });
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 292–301: PLATE 5 — HIGH-VOLTAGE SURGE BATTERY + 4f CROWN STROBE (f=292-295)
  // Exact match: f=292 white, f=293 dark+CROWN, f=294 white, f=295-301 intense dark surge
  // -------------------------------------------------------------------------
  else if (f >= 292 && f <= 301) {
    const isInv = allowInvert && (f === 292 || f === 294);
    if (allowPlates) {
      const zoom = 1.06 + ((f - 292) / 10) * 0.24;
      drawXeroxPlate(ctx, w, h, 'surge', f, {
        zoom,
        invert: isInv,
        contrast: 1.85,
        brightness: isInv ? 1.12 : 1.04,
        shake: 1.9,
      });
    }
    if (allowScribble && (f === 293 || f === 295)) {
      drawScribbleOverlay(ctx, w, h, 'crown-bolt', f, isInv);
    }
  }
  // -------------------------------------------------------------------------
  // FRAMES 302–310: 9-FRAME 2x3 MIRRORED KALEIDOSCOPE HALFTONE COLLAGE!
  // -------------------------------------------------------------------------
  else if (f >= 302 && f <= 310) {
    if (allowPlates) {
      drawKaleidoscope(ctx, w, h, f);
    }
  }
  // -------------------------------------------------------------------------
  // FRAME 311: FINAL HORIZONTAL WHIP-BLUR SMEAR INTO BLACKOUT!
  // -------------------------------------------------------------------------
  else if (f === 311) {
    if (allowPlates) {
      drawXeroxPlate(ctx, w, h, 'surge', f, {
        zoom: 1.45,
        whipBlurX: 0.3,
        invert: allowInvert,
        contrast: 1.9,
      });
    }
  }

  // Global 24fps analog xerox film grain, dust & vertical scratches across 0-13.01s
  if (layers.filmGrainOverlay) {
    drawAnalogFilmOverlay(ctx, w, h, f, 1.0);
  }

  ctx.restore();
}
