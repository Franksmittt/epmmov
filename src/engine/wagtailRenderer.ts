import {
  WAGTAIL_COLORS,
  WAGTAIL_DURATION,
  WagtailCustomCopy,
  WagtailLayerFlags,
} from './wagtailTimeline';

// ── Math & Easing Helpers ───────────────────────────────────────────────────
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a), 0, 1);

const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x, 0, 1)));
const easeOutQuart = (x: number) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);
const easeInOutQuart = (x: number) => {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
};
const easeInOutCubic = (x: number) => {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

// ── Editorial Photographic Plate Cache ──────────────────────────────────────
type PlateKey =
  | 'skyscrapers'
  | 'blazer_portrait'
  | 'orange_dancer'
  | 'bridge_black'
  | 'alley_skater'
  | 'bridge_back'
  | 'rooftop_leather'
  | 'shopping_cart'
  | 'curly_hands'
  | 'warm_sleeper'
  | 'wire_glasses'
  | 'white_tee_dancer'
  | 'camel_hoodie'
  | 'denim_point'
  | 'headphones_girl'
  | 'headphones_guy'
  | 'curly_closeup'
  | 'dark_suit_think'
  | 'canal_bmx'
  | 'redhead_stripe'
  | 'run_hoodie'
  | 'mustard_puffer'
  | 'teal_sunglasses'
  | 'cobalt_fashion'
  | 'waterfall'
  | 'sunset_hair'
  | 'turquoise_coast'
  | 'seated_jacket'
  | 'pink_portrait'
  | 'denim_shades'
  | 'balcony_sunset'
  | 'bridge_skate'
  | 'tunnel_runners'
  | 'graffiti_alley'
  | 'mike_green'
  | 'waterfront_plaza'
  | 'canyon_cliff'
  | 'mountain_road';

const ALL_PLATES: PlateKey[] = [
  'skyscrapers',
  'blazer_portrait',
  'orange_dancer',
  'bridge_black',
  'alley_skater',
  'bridge_back',
  'rooftop_leather',
  'shopping_cart',
  'curly_hands',
  'warm_sleeper',
  'wire_glasses',
  'white_tee_dancer',
  'camel_hoodie',
  'denim_point',
  'headphones_girl',
  'headphones_guy',
  'curly_closeup',
  'dark_suit_think',
  'canal_bmx',
  'redhead_stripe',
  'run_hoodie',
  'mustard_puffer',
  'teal_sunglasses',
  'cobalt_fashion',
  'waterfall',
  'sunset_hair',
  'turquoise_coast',
  'seated_jacket',
  'pink_portrait',
  'denim_shades',
  'balcony_sunset',
  'bridge_skate',
  'tunnel_runners',
  'graffiti_alley',
  'mike_green',
  'waterfront_plaza',
  'canyon_cliff',
  'mountain_road',
];

const PLATE_FALLBACK_COLORS: Record<PlateKey, string> = {
  skyscrapers: '#1E293B',
  blazer_portrait: '#334155',
  orange_dancer: '#9A3412',
  bridge_black: '#3F3F46',
  alley_skater: '#44403C',
  bridge_back: '#475569',
  rooftop_leather: '#1E293B',
  shopping_cart: '#52525B',
  curly_hands: '#78716C',
  warm_sleeper: '#57534E',
  wire_glasses: '#64748B',
  white_tee_dancer: '#27272A',
  camel_hoodie: '#78350F',
  denim_point: '#334155',
  headphones_girl: '#1E293B',
  headphones_guy: '#3F3F46',
  curly_closeup: '#57534E',
  dark_suit_think: '#18181B',
  canal_bmx: '#334155',
  redhead_stripe: '#475569',
  run_hoodie: '#27272A',
  mustard_puffer: '#713F12',
  teal_sunglasses: '#115E59',
  cobalt_fashion: '#1E3A8A',
  waterfall: '#1E293B',
  sunset_hair: '#7C2D12',
  turquoise_coast: '#0F766E',
  seated_jacket: '#57534E',
  pink_portrait: '#831843',
  denim_shades: '#334155',
  balcony_sunset: '#451A03',
  bridge_skate: '#334155',
  tunnel_runners: '#27272A',
  graffiti_alley: '#3F3F46',
  mike_green: '#451A03',
  waterfront_plaza: '#475569',
  canyon_cliff: '#7C2D12',
  mountain_road: '#334155',
};

const PLATE_INDEX_MAP: Record<PlateKey, number> = ALL_PLATES.reduce(
  (acc, key, idx) => {
    acc[key] = idx;
    return acc;
  },
  {} as Record<PlateKey, number>
);

interface BoesmanPlateSpec {
  file: string;
  focalY: number;
}

// Hand-curated 1-to-1 shot choreography mapping every scene slot to the exact Boesman LC79
// accessory photo from LANDCRUISER_79_ACCESSORY_LIBRARY.txt with tuned vertical focal framing.
const BOESMAN_PLATE_MAP: Record<PlateKey, BoesmanPlateSpec> = {
  // Act 01 opener (BOESMAN) + Act 02 ONCA BUMPER rail + Act 06c stance rush
  skyscrapers: { file: 'boesman_05_095736.jpg', focalY: 0.56 },
  // Act 02a LC79 square hero + ONCA BUMPER rail
  blazer_portrait: { file: 'boesman_14_100104.jpg', focalY: 0.56 },
  // Act 02c HELLA beat drop + 6-layer concentric optical tunnel (close front hoop & twin Hella spotlights)
  orange_dancer: { file: 'boesman_12_100030.jpg', focalY: 0.54 },
  // Act 03 FUEL MAGS hero pull-back (pure side profile: Fuel Mags, Maxxis RAZR, Safari Armax, red callipers)
  bridge_black: { file: 'boesman_16_100208.jpg', focalY: 0.65 },
  // Act 03 3x2 FUEL MAGS grid tiles
  shopping_cart: { file: 'boesman_20_100313.jpg', focalY: 0.52 },
  alley_skater: { file: 'boesman_07_095805.jpg', focalY: 0.58 },
  curly_hands: { file: 'boesman_06_095755.jpg', focalY: 0.58 },
  warm_sleeper: { file: 'boesman_15_100115.jpg', focalY: 0.58 },
  bridge_back: { file: 'boesman_02_095706.jpg', focalY: 0.58 },
  rooftop_leather: { file: 'boesman_28_100512.jpg', focalY: 0.48 },
  // Act 04 #LANDCRUISER split & MAXXIS RAZR macro letterbox
  wire_glasses: { file: 'boesman_20_100313.jpg', focalY: 0.52 },
  // Act 05a center-slit ONCA RACK hero (upward roof rack, LED bar & Safari Armax snorkel)
  white_tee_dancer: { file: 'boesman_10_095951.jpg', focalY: 0.46 },
  // Act 05b 4-column portrait detail strip (roof rack, snorkel, mirror arm, TOYOTA LANDCRUISER badge)
  camel_hoodie: { file: 'boesman_31_100604.jpg', focalY: 0.50 },
  denim_point: { file: 'boesman_09_095923.jpg', focalY: 0.52 },
  headphones_girl: { file: 'boesman_32_100612.jpg', focalY: 0.50 },
  // Act 05c AOR STORAGE 3-col vertical conveyor & red plaque (AOR bracket + ONCA lockable boxes + bed rack)
  headphones_guy: { file: 'boesman_21_100332.jpg', focalY: 0.46 },
  curly_closeup: { file: 'boesman_28_100512.jpg', focalY: 0.46 },
  dark_suit_think: { file: 'boesman_22_100347.jpg', focalY: 0.46 },
  // Act 06a ONCA REAR full-bleed sweep (rear low hero: Onca rear bumper, swing-away spare, red shackle)
  canal_bmx: { file: 'boesman_23_100359.jpg', focalY: 0.56 },
  // Act 06b 5-tile rear & recovery filmstrip
  redhead_stripe: { file: 'boesman_25_100415.jpg', focalY: 0.56 },
  run_hoodie: { file: 'boesman_26_100442.jpg', focalY: 0.56 },
  mustard_puffer: { file: 'boesman_27_100450.jpg', focalY: 0.56 },
  teal_sunglasses: { file: 'boesman_36_100710.jpg', focalY: 0.54 },
  // Act 07a LIFTED photo-knockout & 3x3 center hero (ground-level ultra-wide front axle & suspension)
  cobalt_fashion: { file: 'boesman_13_100048.jpg', focalY: 0.58 },
  // Act 07b 3x3 build wall surrounding tiles
  waterfall: { file: 'boesman_04_095726.jpg', focalY: 0.56 },
  sunset_hair: { file: 'boesman_33_100624.jpg', focalY: 0.54 },
  turquoise_coast: { file: 'boesman_30_100545.jpg', focalY: 0.52 },
  seated_jacket: { file: 'boesman_35_100651.jpg', focalY: 0.54 },
  pink_portrait: { file: 'boesman_01_095657.jpg', focalY: 0.54 },
  denim_shades: { file: 'boesman_34_100631.jpg', focalY: 0.54 },
  // Act 07c ARMOUR dive hero
  balcony_sunset: { file: 'boesman_15_100115.jpg', focalY: 0.58 },
  // Act 08a STORAGE BOXES / V8 3-tier white gallery stack (AOR bracket, dual boxes, Brown Davis skid plate)
  bridge_skate: { file: 'boesman_21_100332.jpg', focalY: 0.44 },
  tunnel_runners: { file: 'boesman_28_100512.jpg', focalY: 0.42 },
  graffiti_alley: { file: 'boesman_34_100631.jpg', focalY: 0.54 },
  // Act 08b BUILT BY -> ABSOLUTE | AOR bracket | OFFROAD
  mike_green: { file: 'boesman_21_100332.jpg', focalY: 0.46 },
  // Act 08c 3 rapid whip-pan climax cuts (Front bumper + Rear spare + Dead-centre hero!)
  waterfront_plaza: { file: 'boesman_03_095719.jpg', focalY: 0.56 },
  canyon_cliff: { file: 'boesman_08_095826.jpg', focalY: 0.54 },
  mountain_road: { file: 'boesman_05_095736.jpg', focalY: 0.56 },
};

const plateCache: Partial<Record<PlateKey, HTMLImageElement>> = {};
const boesmanFileCache: Record<string, HTMLImageElement> = {};
let platesBooted = false;
let boesmanPlatesBooted = false;
let aoLogoWhiteCanvas: HTMLCanvasElement | null = null;
let aoLogoBooted = false;
let activeCustomPhotos: HTMLImageElement[] | undefined = undefined;
let activeLandscapePhotos: HTMLImageElement[] = [];
let activePortraitPhotos: HTMLImageElement[] = [];
let activeBoesmanStudioFallback = false;

function ensurePlatesLoaded() {
  if (!platesBooted && typeof Image !== 'undefined') {
    platesBooted = true;
    for (const key of ALL_PLATES) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/assets/wagtail/${key}.jpg`;
      plateCache[key] = img;
    }
  }
  if (!boesmanPlatesBooted && typeof Image !== 'undefined') {
    boesmanPlatesBooted = true;
    const uniqueFiles = new Set(Object.values(BOESMAN_PLATE_MAP).map((s) => s.file));
    for (const file of uniqueFiles) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/assets/boesman/${file}`;
      boesmanFileCache[file] = img;
    }
  }
  if (!aoLogoBooted && typeof Image !== 'undefined' && typeof document !== 'undefined') {
    aoLogoBooted = true;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const cctx = c.getContext('2d');
        if (!cctx) return;
        cctx.drawImage(img, 0, 0);
        const imgData = cctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        // Convert black-on-white logo into razor-crisp pure white on transparent alpha
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const inkAlpha = clamp((235 - lum) / 145, 0, 1);
          d[i] = 255;
          d[i + 1] = 255;
          d[i + 2] = 255;
          d[i + 3] = Math.round(inkAlpha * 255);
        }
        cctx.putImageData(imgData, 0, 0);
        aoLogoWhiteCanvas = c;
      } catch {
        // Fallback to clean text lockup if canvas pixel read is unavailable
      }
    };
    img.src = '/assets/ao-logo.jpg';
  }
}

// Reusable offscreen canvas for live-photo knockout typography
let scratchCanvas: HTMLCanvasElement | null = null;
let scratchCtx: CanvasRenderingContext2D | null = null;

function getScratch(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
    scratchCtx = scratchCanvas.getContext('2d');
  }
  if (!scratchCtx) return null;
  if (scratchCanvas.width !== w || scratchCanvas.height !== h) {
    scratchCanvas.width = w;
    scratchCanvas.height = h;
  }
  return { canvas: scratchCanvas, ctx: scratchCtx };
}

// ── Shared Drawing Primitives ───────────────────────────────────────────────

const DISPLAY_FONT = `'Plus Jakarta Sans', 'Outfit', 'Helvetica Neue', Arial, sans-serif`;

function resolvePlateImage(
  key: PlateKey,
  targetW: number,
  targetH: number
): { img: HTMLImageElement | undefined; focalY: number } {
  if (activeCustomPhotos && activeCustomPhotos.length > 0) {
    const aspect = targetW / Math.max(1, targetH);
    const pool =
      aspect > 1.15 && activeLandscapePhotos.length > 0
        ? activeLandscapePhotos
        : aspect < 0.88 && activePortraitPhotos.length > 0
        ? activePortraitPhotos
        : activeCustomPhotos;
    const idx = PLATE_INDEX_MAP[key] % pool.length;
    const customImg = pool[idx];
    if (customImg && customImg.complete && customImg.naturalWidth > 0) {
      return { img: customImg, focalY: 0.54 };
    }
  }
  if (activeBoesmanStudioFallback) {
    const spec = BOESMAN_PLATE_MAP[key];
    const boesmanImg = boesmanFileCache[spec.file];
    if (boesmanImg && boesmanImg.complete && boesmanImg.naturalWidth > 0) {
      return { img: boesmanImg, focalY: spec.focalY };
    }
    return { img: undefined, focalY: 0.5 };
  }
  return { img: plateCache[key], focalY: 0.5 };
}

const BOESMAN_STUDIO_TONES: [string, string, string][] = [
  ['#1E2228', '#0A0C0F', 'rgba(249,25,8,0.22)'],
  ['#262422', '#0D0B0A', 'rgba(245,158,11,0.18)'],
  ['#171D26', '#070A0F', 'rgba(148,163,184,0.20)'],
  ['#2A1C1B', '#0B0707', 'rgba(249,25,8,0.26)'],
  ['#20262A', '#090C0E', 'rgba(226,232,240,0.16)'],
  ['#231F1D', '#0A0908', 'rgba(234,88,12,0.20)'],
];

function drawBoesmanStudioPlate(
  ctx: CanvasRenderingContext2D,
  key: PlateKey,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom: number,
  panX: number,
  panY: number
) {
  const idx = PLATE_INDEX_MAP[key];
  const [c1, c2, glow] = BOESMAN_STUDIO_TONES[idx % BOESMAN_STUDIO_TONES.length];

  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, c1);
  bg.addColorStop(1, c2);
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Sculpted directional studio light sweep so tunnels, grids & photo-knockout have bold tonal texture
  const gx = x + w * (0.28 + ((idx * 17) % 45) / 100) + panX * 0.4;
  const gy = y + h * (0.25 + ((idx * 23) % 45) / 100) + panY * 0.4;
  const rad = Math.max(w, h) * 0.68 * zoom;
  const rg = ctx.createRadialGradient(gx, gy, rad * 0.05, gx, gy, rad);
  rg.addColorStop(0, glow);
  rg.addColorStop(0.55, 'rgba(255,255,255,0.04)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(x, y, w, h);

  // Subtle metallic bevel diagonal reflection lines
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.003);
  const step = Math.max(48, Math.min(w, h) * 0.24);
  for (let d = -h; d < w + h; d += step) {
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d - h * 0.42, y + h);
    ctx.stroke();
  }

  // Crisp subtle LC79 shot-slot index in corner for large cells
  if (w >= 260 && h >= 180) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.font = `700 ${Math.round(clamp(Math.min(w, h) * 0.036, 11, 16))}px ${DISPLAY_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`BOESMAN LC79 // SHOT ${String((idx % 24) + 1).padStart(2, '0')}`, x + 18, y + 16);
  }
  ctx.restore();
}

function drawPlateCover(
  ctx: CanvasRenderingContext2D,
  key: PlateKey,
  x: number,
  y: number,
  w: number,
  h: number,
  options?: {
    zoom?: number;
    panX?: number;
    panY?: number;
    dim?: number;
    enabled?: boolean;
  }
) {
  if (w <= 0 || h <= 0) return;
  const zoom = options?.zoom ?? 1;
  const panX = options?.panX ?? 0;
  const panY = options?.panY ?? 0;
  const dim = options?.dim ?? 0;
  const enabled = options?.enabled ?? true;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const { img, focalY } = enabled
    ? resolvePlateImage(key, w, h)
    : { img: undefined, focalY: 0.5 };
  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) * 0.5 + panX;
    const dy = y + (h - dh) * focalY + panY;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else if (activeBoesmanStudioFallback) {
    drawBoesmanStudioPlate(ctx, key, x, y, w, h, zoom, panX, panY);
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, PLATE_FALLBACK_COLORS[key]);
    g.addColorStop(1, '#0F172A');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  if (dim > 0) {
    ctx.fillStyle = `rgba(0, 5, 11, ${dim})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

/**
 * Calibrated geometric Swiss display text helper that auto-fits maxWidth when provided
 * so custom text never clips or overflows calibrated layout bounds.
 */
function measureTrackedWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontSize: number,
  weight: number,
  tracking: number
): number {
  ctx.font = `${weight} ${fontSize}px ${DISPLAY_FONT}`;
  const chars = Array.from(text);
  let total = 0;
  for (let i = 0; i < chars.length; i++) {
    total += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) total += tracking;
  }
  return total;
}

/**
 * Wagtail signature per-character bottom-up baseline clip-mask reveal.
 * Each glyph rises crisply out of an invisible horizontal baseline floor staggered L -> R.
 */
function drawBaselineRevealText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  fontSize: number,
  color: string,
  elapsed: number,
  opts?: {
    weight?: number;
    letterSpacing?: number;
    align?: 'center' | 'left' | 'right';
    stagger?: number;
    glyphDur?: number;
    fromTop?: boolean;
    maxWidth?: number;
  }
) {
  if (!text) return;
  const weight = opts?.weight ?? 900;
  let size = fontSize;
  let tracking = opts?.letterSpacing ?? -0.032 * size;
  const align = opts?.align ?? 'center';
  const stagger = opts?.stagger ?? 0.03;
  const glyphDur = opts?.glyphDur ?? 0.32;
  const fromTop = opts?.fromTop ?? false;

  ctx.save();
  let totalW = measureTrackedWidth(ctx, text, size, weight, tracking);
  if (opts?.maxWidth && totalW > opts.maxWidth && totalW > 0) {
    const ratio = opts.maxWidth / totalW;
    size *= ratio;
    tracking *= ratio;
    totalW = measureTrackedWidth(ctx, text, size, weight, tracking);
  }

  ctx.font = `${weight} ${size}px ${DISPLAY_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = color;

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);

  let startX = cx - totalW * 0.5;
  if (align === 'left') startX = cx;
  if (align === 'right') startX = cx - totalW;

  // Tight cap-height baseline floor clip so glyphs emerge sharply from an exact horizontal edge
  const clipTop = cy - size * 0.54;
  const clipH = size * 1.06;
  ctx.beginPath();
  ctx.rect(startX - size * 0.3, clipTop, totalW + size * 0.6, clipH);
  ctx.clip();

  let cursorX = startX;
  for (let i = 0; i < chars.length; i++) {
    const u = easeOutExpo(clamp((elapsed - i * stagger) / glyphDur, 0, 1));
    const offsetY = (1 - u) * size * 1.02 * (fromTop ? -1 : 1);
    if (u > 0.005) {
      ctx.fillText(chars[i], cursorX, cy + offsetY);
    }
    cursorX += widths[i] + tracking;
  }
  ctx.restore();
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  color: string,
  opts?: {
    weight?: number;
    letterSpacing?: number;
    align?: 'center' | 'left' | 'right';
    strokeOnly?: boolean;
    strokeWidth?: number;
    maxWidth?: number;
  }
) {
  if (!text) return;
  const weight = opts?.weight ?? 900;
  let size = fontSize;
  let tracking = opts?.letterSpacing ?? -0.032 * size;
  const align = opts?.align ?? 'center';

  ctx.save();
  let totalW = measureTrackedWidth(ctx, text, size, weight, tracking);
  if (opts?.maxWidth && totalW > opts.maxWidth && totalW > 0) {
    const ratio = opts.maxWidth / totalW;
    size *= ratio;
    tracking *= ratio;
    totalW = measureTrackedWidth(ctx, text, size, weight, tracking);
  }

  ctx.font = `${weight} ${size}px ${DISPLAY_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);

  let cursorX = x - totalW * 0.5;
  if (align === 'left') cursorX = x;
  if (align === 'right') cursorX = x - totalW;

  if (opts?.strokeOnly) {
    ctx.strokeStyle = color;
    ctx.lineWidth = opts.strokeWidth ?? 1.8;
    ctx.lineJoin = 'round';
  } else {
    ctx.fillStyle = color;
  }

  for (let i = 0; i < chars.length; i++) {
    if (opts?.strokeOnly) {
      ctx.strokeText(chars[i], cursorX, y);
    } else {
      ctx.fillText(chars[i], cursorX, y);
    }
    cursorX += widths[i] + tracking;
  }
  ctx.restore();
}

/**
 * Calibrated Envato-style leaf droplet + geometric brand wordmark
 * Exact reference footprint (Frame 27 @ 46.5s): 37% canvas width (~474px), centered at (640, 360)
 */
function drawBrandLockup(
  ctx: CanvasRenderingContext2D,
  brandText: string,
  cx: number,
  cy: number,
  scale: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Render the official white-inverted AOR · ABSOLUTE OFFROAD brand mark when selected
  if (brandText.trim().toLowerCase() === 'absolute offroad' && aoLogoWhiteCanvas) {
    const targetW = 460;
    const ratio = aoLogoWhiteCanvas.height / aoLogoWhiteCanvas.width;
    const targetH = targetW * ratio;
    ctx.drawImage(aoLogoWhiteCanvas, -targetW * 0.5, -targetH * 0.5, targetW, targetH);
    ctx.restore();
    return;
  }

  const fontSize = 96;
  ctx.font = `600 ${fontSize}px ${DISPLAY_FONT}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const textW = ctx.measureText(brandText).width;
  const iconW = 68;
  const gap = 18;
  const totalW = iconW + gap + textW;
  const left = -totalW * 0.5;

  // Stylized Envato leaf-droplet silhouette matching reference proportions
  ctx.save();
  ctx.translate(left + iconW * 0.48, 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(18, -38);
  ctx.bezierCurveTo(36, -24, 34, 16, 10, 33);
  ctx.bezierCurveTo(-14, 44, -36, 23, -27, -3);
  ctx.bezierCurveTo(-23, -17, -11, -22, -7, -18);
  ctx.bezierCurveTo(-13, -6, -13, 10, -4, 16);
  ctx.bezierCurveTo(7, 22, 18, 4, 18, -38);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = color;
  ctx.fillText(brandText, left + iconW + gap, 4);
  ctx.restore();
}

// ── Scene Renderers (Calibrated 1280×720 Pixel-Grid Geometry) ───────────────

const SW = 1280;
const SH = 720;

/** ACT 01 (0.00s – 2.12s): Skyscraper Canyon + WAGTAIL + White Polarity Matte Sweep */
function renderAct1WagtailOpener(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy,
  accent: string
) {
  const exitU = easeInOutQuart(invLerp(1.88, 2.12, t));
  const exitShiftX = -exitU * SW * 0.42;

  ctx.save();
  ctx.fillStyle = WAGTAIL_COLORS.obsidian;
  ctx.fillRect(0, 0, SW, SH);

  // Crisp left-to-right white matte polarity sweep (0.64s -> 1.00s)
  const wipeU = layers.polarityWipes ? easeInOutQuart(invLerp(0.64, 1.0, t)) : 0;
  const splitX = wipeU * SW;

  // Frame 01 calibrated metrics:
  // MARCH 2022: x = 14% (179px), y = 14% (101px), 44px
  // WAGTAIL: x = 14%..86% (920px span), y = 46% (331px), 212px
  // NEW OPENER red bar: 35% x 12% (448x86px), centered at y = 65.5% (472px)
  const badgeW = 448;
  const badgeH = 86;
  const badgeY = SH * 0.655;
  const badgeReveal = easeOutExpo(invLerp(0.42, 0.78, t));

  const drawLockupPass = (isWhiteSide: boolean) => {
    ctx.save();
    ctx.translate(exitShiftX, 0);
    if (isWhiteSide) {
      ctx.fillStyle = WAGTAIL_COLORS.white;
      ctx.fillRect(-SW, -SH, SW * 3, SH * 3);
    } else {
      drawPlateCover(ctx, 'skyscrapers', 0, 0, SW, SH, {
        zoom: 1.0 + t * 0.045,
        panY: -t * 14,
        dim: 0.2,
        enabled: layers.editorialPlates,
      });
    }

    const ink = isWhiteSide ? WAGTAIL_COLORS.obsidian : WAGTAIL_COLORS.pureWhite;

    // MARCH 2022 left-aligned precisely with WAGTAIL's left edge (x = 179px)
    drawBaselineRevealText(ctx, copy.dateLabel, 179, 101, 44, ink, t - 0.3, {
      align: 'left',
      weight: 900,
      letterSpacing: -1.5,
      stagger: 0.022,
      glyphDur: 0.28,
    });

    // Hero WAGTAIL centered slightly above horizontal midline (y = 331px, maxWidth 930px)
    drawBaselineRevealText(ctx, copy.mainTitle, SW * 0.5, 331, 212, ink, t - 0.08, {
      weight: 900,
      letterSpacing: -8,
      stagger: 0.035,
      glyphDur: 0.36,
      maxWidth: 940,
    });

    // Red NEW OPENER editorial bar
    if (badgeReveal > 0.01) {
      const curW = badgeW * badgeReveal;
      const bx = SW * 0.5 - curW * 0.5;
      ctx.fillStyle = t >= 0.58 || isWhiteSide ? accent : WAGTAIL_COLORS.pureWhite;
      ctx.fillRect(bx, badgeY - badgeH * 0.5, curW, badgeH);

      const badgeTextInk = t >= 0.58 || isWhiteSide ? WAGTAIL_COLORS.pureWhite : WAGTAIL_COLORS.obsidian;
      drawBaselineRevealText(
        ctx,
        copy.badgeText,
        SW * 0.5,
        badgeY + 2,
        48,
        badgeTextInk,
        t - 0.46,
        { weight: 800, letterSpacing: -0.5, stagger: 0.024, glyphDur: 0.28, maxWidth: badgeW - 44 }
      );
    }
    ctx.restore();
  };

  if (splitX < SW) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, SW - splitX, SH);
    ctx.clip();
    drawLockupPass(false);
    ctx.restore();
  }

  if (splitX > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, SH);
    ctx.clip();
    drawLockupPass(true);
    ctx.restore();
  }

  // Fast dark cover sliding in from right at end of Act 01
  if (exitU > 0.01) {
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(SW * (1 - exitU), 0, SW * exitU + 4, SH);
  }
  ctx.restore();
}

/** ACT 02 (2.12s – 7.58s): 2022 Square -> AWESOME Marquee Rail -> MOOD. -> 6-Layer Tunnel */
function renderAct2AwesomeMood(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy
) {
  ctx.fillStyle = WAGTAIL_COLORS.obsidian;
  ctx.fillRect(0, 0, SW, SH);

  // Sub-phase 2A: 2.12s -> 3.22s (Frame 02 calibrated: 514x514 square portrait + flanking 2022 at x=14.5% & 85.5%)
  if (t < 3.22) {
    const u = easeOutExpo(invLerp(2.12, 2.54, t));
    const size = lerp(320, 514, u);
    const sx = (SW - size) * 0.5;
    const sy = (SH - size) * 0.5;

    drawPlateCover(ctx, 'blazer_portrait', sx, sy, size, size, {
      zoom: 1.04 + (t - 2.12) * 0.035,
      enabled: layers.editorialPlates,
    });

    const yearPrefix = copy.yearTag.slice(0, Math.max(0, copy.yearTag.length - 1));
    const yearLast = copy.yearTag.slice(-1);
    const leftX = lerp(250, 186, u);
    const rightX = lerp(SW - 250, SW - 186, u);
    const lastU = easeOutExpo(invLerp(2.32, 2.66, t));

    for (const anchorX of [leftX, rightX]) {
      drawBaselineRevealText(ctx, yearPrefix, anchorX - 14, SH * 0.5, 44, WAGTAIL_COLORS.pureWhite, t - 2.16, {
        weight: 800,
        letterSpacing: -1,
        stagger: 0.03,
      });
      if (lastU > 0.01) {
        ctx.save();
        ctx.globalAlpha = lerp(0.35, 1, lastU);
        drawTrackedText(ctx, yearLast, anchorX + 36, SH * 0.5 + (1 - lastU) * 14, 44, WAGTAIL_COLORS.pureWhite, {
          weight: 800,
        });
        ctx.restore();
      }
    }
    return;
  }

  // Sub-phase 2B: 3.22s -> 5.34s (Frame 03 calibrated: 51% photo band y=24.5..75.5%, seamless 0-gap panels, giant touching AWESOME marquees)
  if (t < 5.34) {
    const railIn = easeOutExpo(invLerp(3.22, 3.64, t));
    const expandFull = easeInOutQuart(invLerp(5.06, 5.34, t));

    const bandH = lerp(lerp(514, 368, railIn), SH, expandFull);
    const bandY = (SH - bandH) * 0.5;

    // Top & bottom counter-scrolling AWESOME marquees kissing the photo band edges
    if (layers.marqueeRibbons && expandFull < 0.98) {
      const mText = `${copy.marqueeWord}  `.repeat(7);
      const speed = (t - 3.22) * 245;
      const topY = lerp(108, -110, expandFull);
      const botY = lerp(SH - 108, SH + 110, expandFull);

      ctx.save();
      ctx.globalAlpha = railIn * (1 - expandFull);
      drawTrackedText(ctx, mText, SW * 0.5 - (speed % 620), topY, 168, WAGTAIL_COLORS.pureWhite, {
        weight: 900,
        letterSpacing: -5,
      });
      drawTrackedText(ctx, mText, SW * 0.5 + (speed % 620) - 260, botY, 168, WAGTAIL_COLORS.pureWhite, {
        weight: 900,
        letterSpacing: -5,
      });
      ctx.restore();
    }

    // Seamless 0-gap 3-panel horizontal photo conveyor gliding right -> left onto orange_dancer
    const slideProgress = easeInOutCubic(invLerp(3.22, 5.08, t));
    const tileW = lerp(520, SW, expandFull);
    const panels: PlateKey[] = ['skyscrapers', 'blazer_portrait', 'orange_dancer', 'graffiti_alley'];
    const centerIdx = lerp(1.0, 2.0, slideProgress);

    for (let i = 0; i < panels.length; i++) {
      const px = SW * 0.5 + (i - centerIdx) * tileW - tileW * 0.5;
      if (px + tileW < -20 || px > SW + 20) continue;
      drawPlateCover(ctx, panels[i], px, bandY, tileW + 1, bandH, {
        zoom: 1.04 + (t - 3.22) * 0.02,
        enabled: layers.editorialPlates,
      });
    }

    // Crisp 1.5px hollow white AWESOME outline spanning across the middle band
    if (layers.marqueeRibbons && t > 3.92 && t < 5.14) {
      const outAlpha =
        invLerp(3.92, 4.16, t) * (1 - invLerp(4.92, 5.14, t));
      const driftX = (t - 4.45) * -90;
      ctx.save();
      ctx.globalAlpha = outAlpha * 0.92;
      drawTrackedText(
        ctx,
        `${copy.marqueeWord}  ${copy.marqueeWord}`,
        SW * 0.5 + driftX,
        SH * 0.5 + 4,
        186,
        WAGTAIL_COLORS.pureWhite,
        { weight: 900, letterSpacing: -5, strokeOnly: true, strokeWidth: 1.8 }
      );
      ctx.restore();
    }
    return;
  }

  // Sub-phase 2C: 5.34s -> 7.58s (Frame 04 & 05 calibrated: MOOD. 148px + seamless cascading concentric optical tunnel)
  const wipeUp = easeInOutQuart(invLerp(7.28, 7.58, t));
  ctx.save();
  ctx.translate(0, -wipeUp * SH);

  const tunnelU = layers.concentricTunnel ? easeOutQuart(invLerp(6.32, 7.26, t)) : 0;

  if (tunnelU <= 0.005) {
    drawPlateCover(ctx, 'orange_dancer', 0, 0, SW, SH, {
      zoom: 1.02 + (t - 5.34) * 0.04,
      dim: 0.06,
      enabled: layers.editorialPlates,
    });
    drawBaselineRevealText(ctx, copy.moodWord, SW * 0.5, SH * 0.5, 148, WAGTAIL_COLORS.pureWhite, t - 5.36, {
      weight: 900,
      letterSpacing: -4,
      stagger: 0.036,
      maxWidth: 920,
    });
  } else {
    // 6-shell cascading borderless optical tunnel (100% -> 84% -> 69% -> 56% -> 45% -> 35%)
    const shellScales = [1.0, 0.84, 0.69, 0.56, 0.45, 0.35];
    for (let i = 0; i < shellScales.length; i++) {
      const layerDelay = i * 0.085;
      const lu = easeOutQuart(clamp((tunnelU - layerDelay) / (1 - layerDelay * 0.65), 0, 1));
      const scale = lerp(1.0, shellScales[i], lu);
      const rw = SW * scale;
      const rh = SH * scale;
      const rx = (SW - rw) * 0.5;
      const ry = (SH - rh) * 0.5;

      // Subtle vertical framing offset per shell recreates the iconic stacked orange-bodysuit optical ladder!
      drawPlateCover(ctx, 'orange_dancer', rx, ry, rw, rh, {
        zoom: 1.05 + (shellScales.length - 1 - i) * 0.035,
        panY: (i % 2 === 0 ? -1 : 1) * i * 4,
        dim: 0.04,
        enabled: layers.editorialPlates,
      });
    }

    // Crisp MOOD. locked inside innermost shell (Frame 05 @ 6.95s: ~70px)
    const innerScale = lerp(1.0, 0.46, easeOutQuart(tunnelU));
    drawTrackedText(
      ctx,
      copy.moodWord,
      SW * 0.5,
      SH * 0.5,
      148 * innerScale,
      WAGTAIL_COLORS.pureWhite,
      { weight: 900, letterSpacing: -4 * innerScale }
    );
  }
  ctx.restore();
}

/** ACT 03 (7.58s – 12.32s): Bridge Solo -> 3×2 MULTISCREEN Grid -> Red Band -> White Invert */
function renderAct3Multiscreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy,
  accent: string
) {
  ctx.fillStyle = WAGTAIL_COLORS.obsidian;
  ctx.fillRect(0, 0, SW, SH);

  // Pull-back camera from bridge_black to 2x2 (9.0s) and then 3x2 (9.6s+) matching Frames 06 & 07
  const riseIn = easeOutExpo(invLerp(7.58, 7.9, t));
  const pullStage1 = layers.multiscreenGrids ? easeInOutQuart(invLerp(8.34, 9.02, t)) : 0;
  const pullStage2 = layers.multiscreenGrids ? easeInOutQuart(invLerp(9.2, 9.85, t)) : 0;
  const rowShift = easeInOutCubic(invLerp(9.25, 10.45, t));

  // Red MULTISCREEN band: Frame 07 calibrated y = 30.5%..69.5% (height = 39% = 280px), expands to 100% at 10.62s -> 11.12s
  const bandWipe = easeOutExpo(invLerp(9.78, 10.16, t));
  const bandExpand = easeInOutQuart(invLerp(10.62, 11.12, t));
  // Frame 08 calibrated: White sweeps down to 96.5% height leaving crisp 3.5% (25px) red footer strip
  const whiteSweep = layers.polarityWipes ? easeInOutQuart(invLerp(11.18, 11.65, t)) : 0;
  const darkDrop = easeInOutQuart(invLerp(12.04, 12.32, t));

  if (bandExpand < 0.99) {
    ctx.save();
    ctx.translate(0, (1 - riseIn) * SH);

    // Smooth two-step zoom-out: 3.0x (single tile) -> 1.5x (Frame 06 2x2 view) -> 1.0x (Frame 07 3x2 view)
    const camScale = lerp(lerp(3.0, 1.52, pullStage1), 1.0, pullStage2);
    const focusX = SW * 0.5;
    const focusY = lerp(SH * 0.25, SH * 0.5, pullStage1);

    ctx.translate(SW * 0.5, SH * 0.5);
    ctx.scale(camScale, camScale);
    ctx.translate(-focusX, -focusY);

    const cellW = SW / 3;
    const cellH = SH / 2;
    const topRow: PlateKey[] = ['shopping_cart', 'bridge_black', 'alley_skater', 'curly_hands'];
    const botRow: PlateKey[] = ['warm_sleeper', 'bridge_back', 'rooftop_leather', 'skyscrapers'];
    const slidePx = rowShift * cellW * 0.72;

    for (let c = -1; c < 4; c++) {
      const idxTop = ((c % topRow.length) + topRow.length) % topRow.length;
      const idxBot = ((c % botRow.length) + botRow.length) % botRow.length;
      drawPlateCover(ctx, topRow[idxTop], c * cellW - slidePx, 0, cellW + 1, cellH + 1, {
        zoom: 1.04 + (t - 7.58) * 0.015,
        enabled: layers.editorialPlates,
      });
      drawPlateCover(ctx, botRow[idxBot], c * cellW + slidePx * 0.45 - cellW * 0.15, cellH, cellW + 1, cellH + 1, {
        zoom: 1.04 + (t - 7.58) * 0.015,
        enabled: layers.editorialPlates,
      });
    }
    ctx.restore();
  }

  // Vermilion Red MULTISCREEN band (Frame 07: height 39% = 280px, text 150px spanning 92% width)
  if (bandWipe > 0.005) {
    const bandH = lerp(SH * 0.39, SH, bandExpand);
    const bandY = (SH - bandH) * 0.5;
    const bandW = SW * bandWipe;

    ctx.fillStyle = accent;
    ctx.fillRect(0, bandY, bandW, bandH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, bandY, bandW, bandH);
    ctx.clip();
    drawBaselineRevealText(
      ctx,
      copy.gridWord,
      SW * 0.5,
      SH * 0.5 + 3,
      150,
      WAGTAIL_COLORS.pureWhite,
      t - 9.88,
      { weight: 900, letterSpacing: -5, stagger: 0.024, glyphDur: 0.28, maxWidth: SW * 0.92 }
    );
    ctx.restore();
  }

  // White polarity sweep top -> bottom (Frame 08: holds 3.5% red bar at bottom before finishing)
  if (whiteSweep > 0.005) {
    const whiteH =
      lerp(0, SH * 0.965, whiteSweep) + easeOutQuart(invLerp(11.82, 12.04, t)) * SH * 0.035;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, SW, whiteH);
    ctx.clip();
    ctx.fillStyle = WAGTAIL_COLORS.white;
    ctx.fillRect(0, 0, SW, SH);
    drawTrackedText(ctx, copy.gridWord, SW * 0.5, SH * 0.5 + 3, 142, WAGTAIL_COLORS.obsidian, {
      weight: 900,
      letterSpacing: -5,
      maxWidth: SW * 0.89,
    });
    ctx.restore();
  }

  if (darkDrop > 0.005) {
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, 0, SW, darkDrop * SH + 2);
  }
}

/** ACT 04 (12.32s – 17.78s): #INSPIRATION Split -> CREATE Letterbox -> NEW Box & Red Slam */
function renderAct4InspirationCreateNew(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy,
  accent: string
) {
  // Sub-phase 4A: 12.32s -> 14.84s (Frame 09 calibrated: photo 0..62%, #INSPIRATION top of black bar y=69.5% x=5%..80%)
  if (t < 14.84) {
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, 0, SW, SH);

    const revealPhoto = easeOutExpo(invLerp(12.36, 12.86, t));
    const expandEnd = easeInOutQuart(invLerp(14.48, 14.84, t));
    const photoH = lerp(SH * 0.62 * revealPhoto, SH, expandEnd);

    drawPlateCover(ctx, 'wire_glasses', 0, 0, SW, photoH, {
      zoom: 1.03 + (t - 12.32) * 0.025,
      enabled: layers.editorialPlates,
    });

    // Top-left date / build tag
    const dateAlpha = invLerp(12.56, 12.95, t) * (1 - expandEnd);
    if (dateAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = dateAlpha;
      const topLeftTag =
        copy.dateLabel === 'MARCH 2022' ? 'FEBRUARY, 22/02/2022' : copy.dateLabel;
      drawTrackedText(ctx, topLeftTag, 64, 78, 22, WAGTAIL_COLORS.pureWhite, {
        weight: 800,
        align: 'left',
        letterSpacing: 0.4,
      });
      ctx.restore();
    }

    // Lower obsidian editorial bar
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, photoH, SW, SH - photoH);

    ctx.save();
    ctx.translate(0, expandEnd * SH * 0.45);
    // Exact Frame 09 position: x = 64px (5%), y = 500px (69.5%), fontSize = 114px
    drawBaselineRevealText(
      ctx,
      copy.hashtagWord,
      64,
      500,
      114,
      WAGTAIL_COLORS.pureWhite,
      t - 12.56,
      { align: 'left', weight: 900, letterSpacing: -4, stagger: 0.025, maxWidth: 960 }
    );

    // Lower-right manifesto copy: Frame 09 x = 62% (794px), y = 85.5% & 89.5% (616px / 644px)
    const lines = copy.inspirationSub.split('\n');
    const subU = easeOutExpo(invLerp(13.12, 13.85, t));
    if (subU > 0.01) {
      ctx.save();
      ctx.globalAlpha = subU;
      for (let i = 0; i < lines.length; i++) {
        drawTrackedText(
          ctx,
          lines[i],
          794,
          616 + i * 28 + (1 - subU) * 12,
          19,
          WAGTAIL_COLORS.pureWhite,
          { align: 'left', weight: 700, letterSpacing: 0.2 }
        );
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Sub-phase 4B: 14.84s -> 16.38s (Frame 10 calibrated: 50%x50% 640x360 center letterbox + giant 248px CREATE)
  if (t < 16.38) {
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, 0, SW, SH);

    const punchBack = easeOutExpo(invLerp(14.92, 15.4, t));
    const fw = lerp(SW, 640, punchBack);
    const fh = lerp(SH, 360, punchBack);
    const fx = (SW - fw) * 0.5;
    const fy = (SH - fh) * 0.5;

    drawPlateCover(ctx, 'wire_glasses', fx, fy, fw, fh, {
      zoom: 1.08 + (t - 14.84) * 0.03,
      enabled: layers.editorialPlates,
    });

    // Oversized 248px white CREATE spanning x = 10.5%..89.5% (1010px)
    drawBaselineRevealText(
      ctx,
      copy.createWord,
      SW * 0.5,
      SH * 0.505,
      248,
      WAGTAIL_COLORS.pureWhite,
      t - 15.04,
      { weight: 900, letterSpacing: -10, stagger: 0.042, glyphDur: 0.34, maxWidth: 1020 }
    );
    return;
  }

  // Sub-phase 4C: 16.38s -> 17.18s (Frame 11 calibrated: white BG + 690x266 black box + 210px NEW scaling gently)
  if (t < 17.18) {
    ctx.fillStyle = WAGTAIL_COLORS.white;
    ctx.fillRect(0, 0, SW, SH);

    const creep = invLerp(16.38, 17.18, t);
    const scale = lerp(0.95, 1.12, creep);
    const bw = 690 * scale;
    const bh = 266 * scale;
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect((SW - bw) * 0.5, (SH - bh) * 0.5, bw, bh);

    drawTrackedText(ctx, copy.flashWord, SW * 0.5, SH * 0.5 + 5, 210 * scale, WAGTAIL_COLORS.pureWhite, {
      weight: 900,
      letterSpacing: -7 * scale,
      maxWidth: bw * 0.88,
    });
    return;
  }

  // Sub-phase 4D: 17.18s -> 17.78s (Frame 12 calibrated: full-bleed #F91908 + colossal 485px NEW filling 92% width!)
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, SW, SH);
  const redZoom = 1.0 + invLerp(17.18, 17.78, t) * 0.04;
  drawTrackedText(ctx, copy.flashWord, SW * 0.5, SH * 0.51, 485 * redZoom, WAGTAIL_COLORS.pureWhite, {
    weight: 900,
    letterSpacing: -18 * redZoom,
    maxWidth: SW * 0.93,
  });
}

/** ACT 05 (17.78s – 24.18s): Center-Slit TYPOGRAPHY -> 4-Col Gallery -> 3-Col DYNA/MIC -> DYNAMIC */
function renderAct5TypographyDynamic(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy,
  accent: string
) {
  ctx.fillStyle = WAGTAIL_COLORS.obsidian;
  ctx.fillRect(0, 0, SW, SH);

  // Sub-phase 5A: 17.78s -> 20.95s
  // Frame 13 calibrated: 12% top/bottom obsidian margins (86px), inset 32px white #INSPIRATION tickers (y=12..16.5% & 83.5..88%),
  // 67% central cinema band (y=16.5..83.5% = 482px)
  if (t < 20.95) {
    const slitOpen = layers.centerSlitSplits ? easeInOutQuart(invLerp(17.78, 18.28, t)) : 1;
    const tickerU = easeOutExpo(invLerp(18.26, 18.62, t));
    const gallerySlide = easeInOutCubic(invLerp(19.35, 20.55, t));

    const outerBarH = 86; // 12% cinema letterbox
    const tickerH = 32; // 4.5% white ribbon
    const contentTop = outerBarH + tickerH; // 118px (16.4%)
    const contentH = SH - contentTop * 2; // 484px (67.2%)

    ctx.save();
    const slitHalfH = (SH * 0.5) * slitOpen;
    ctx.beginPath();
    ctx.rect(0, SH * 0.5 - slitHalfH, SW, slitHalfH * 2);
    ctx.clip();

    // Pure obsidian behind letterbox margins
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, 0, SW, SH);

    const offsetX = -gallerySlide * SW;

    // Frame A: White-tee dancer + TYPOGRAPHY (Frame 13: 152px spanning x=4..96%)
    drawPlateCover(ctx, 'white_tee_dancer', offsetX, contentTop, SW, contentH, {
      zoom: 1.04 + (t - 17.78) * 0.03,
      dim: 0.14,
      enabled: layers.editorialPlates,
    });
    drawBaselineRevealText(
      ctx,
      copy.typographyWord,
      SW * 0.5 + offsetX,
      SH * 0.505,
      152,
      WAGTAIL_COLORS.pureWhite,
      t - 17.98,
      { weight: 900, letterSpacing: -5, stagger: 0.028, maxWidth: SW * 0.92 }
    );

    // Frame B: 4-column editorial portrait carousel entering from right
    const cols: PlateKey[] = ['camel_hoodie', 'denim_point', 'skyscrapers', 'headphones_girl'];
    const colW = SW / 4;
    for (let i = 0; i < cols.length; i++) {
      const cx = SW + offsetX + i * colW;
      if (cx > SW + 10) continue;
      drawPlateCover(ctx, cols[i], cx, contentTop, colW + 1, contentH, {
        zoom: 1.06 + (t - 19.35) * 0.03,
        enabled: layers.editorialPlates,
      });
    }

    // Inset top & bottom white #INSPIRATION scrolling ticker ribbons (y = 86..118px & y = 602..634px)
    if (layers.marqueeRibbons && tickerU > 0.01) {
      const stripStr = `${copy.hashtagWord}      `.repeat(12);
      const scroll = (t - 18.26) * 145;
      const curH = tickerH * tickerU;

      // Top ticker
      ctx.save();
      ctx.fillStyle = WAGTAIL_COLORS.white;
      ctx.fillRect(0, outerBarH + (tickerH - curH), SW, curH);
      ctx.beginPath();
      ctx.rect(0, outerBarH + (tickerH - curH), SW, curH);
      ctx.clip();
      drawTrackedText(
        ctx,
        stripStr,
        SW * 0.5 - (scroll % 340),
        outerBarH + tickerH * 0.5 + 1,
        15,
        WAGTAIL_COLORS.obsidian,
        { weight: 900, letterSpacing: 0.6 }
      );
      ctx.restore();

      // Bottom ticker
      ctx.save();
      ctx.fillStyle = WAGTAIL_COLORS.white;
      ctx.fillRect(0, SH - outerBarH - tickerH, SW, curH);
      ctx.beginPath();
      ctx.rect(0, SH - outerBarH - tickerH, SW, curH);
      ctx.clip();
      drawTrackedText(
        ctx,
        stripStr,
        SW * 0.5 + (scroll % 340) - 220,
        SH - outerBarH - tickerH * 0.5 + 1,
        15,
        WAGTAIL_COLORS.obsidian,
        { weight: 900, letterSpacing: 0.6 }
      );
      ctx.restore();
    }
    ctx.restore();

    // Splitting colossal red NEW halves sliding cleanly out top & bottom
    if (slitOpen < 0.995) {
      const halfH = SH * 0.5;
      const pushY = slitOpen * halfH;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, -pushY, SW, halfH);
      ctx.clip();
      ctx.translate(0, -pushY);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, SW, SH);
      drawTrackedText(ctx, copy.flashWord, SW * 0.5, SH * 0.51, 504, WAGTAIL_COLORS.pureWhite, {
        weight: 900,
        letterSpacing: -18,
        maxWidth: SW * 0.93,
      });
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, halfH + pushY, SW, halfH);
      ctx.clip();
      ctx.translate(0, pushY);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, SW, SH);
      drawTrackedText(ctx, copy.flashWord, SW * 0.5, SH * 0.51, 504, WAGTAIL_COLORS.pureWhite, {
        weight: 900,
        letterSpacing: -18,
        maxWidth: SW * 0.93,
      });
      ctx.restore();
    }
    return;
  }

  // Sub-phase 5B: 20.95s -> 22.38s (Frame 14 calibrated: 51% 652px center photo column + 24.5% 314px hollow DYNA/MIC columns)
  if (t < 22.38) {
    const expandFinal = easeInOutQuart(invLerp(22.02, 22.38, t));
    const centerW = lerp(652, SW, expandFinal);
    const sideW = (SW - centerW) * 0.5;

    if (layers.marqueeRibbons && sideW > 2) {
      const scrollY = (t - 20.95) * 165;
      const spaceIdx = copy.dynamicWord.indexOf(' ');
      const wordA =
        spaceIdx > 0 ? copy.dynamicWord.slice(0, spaceIdx) : copy.dynamicWord.slice(0, 4);
      const wordB =
        spaceIdx > 0
          ? copy.dynamicWord.slice(spaceIdx + 1)
          : copy.dynamicWord.slice(4) || copy.dynamicWord.slice(0, 3);
      const rowH = 148;
      const sideFont = Math.max(wordA.length, wordB.length) > 5 ? 92 : 138;

      for (const isRight of [false, true]) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(isRight ? SW - sideW : 0, 0, sideW, SH);
        ctx.clip();
        const dir = isRight ? -1 : 1;
        for (let r = -2; r < 8; r++) {
          const y = ((r * rowH + dir * scrollY) % (rowH * 9) + rowH * 9) % (rowH * 9) - rowH;
          const lbl = r % 2 === 0 ? wordA : wordB;
          drawTrackedText(
            ctx,
            lbl,
            isRight ? SW - sideW + 10 : sideW - 10,
            y,
            sideFont,
            'rgba(255,255,255,0.72)',
            {
              align: isRight ? 'left' : 'right',
              weight: 900,
              letterSpacing: -3,
              strokeOnly: true,
              strokeWidth: 1.5,
            }
          );
        }
        ctx.restore();
      }
    }

    const stripProgress = easeInOutCubic(invLerp(20.95, 22.05, t));
    const tileH = lerp(370, SH, expandFinal);
    const vPlates: PlateKey[] = ['headphones_guy', 'curly_closeup', 'rooftop_leather', 'dark_suit_think'];
    const focusIdx = lerp(0.5, 3.0, stripProgress);

    ctx.save();
    ctx.beginPath();
    ctx.rect(sideW, 0, centerW, SH);
    ctx.clip();
    for (let i = 0; i < vPlates.length; i++) {
      const py = SH * 0.5 + (i - focusIdx) * tileH - tileH * 0.5;
      if (py + tileH < -20 || py > SH + 20) continue;
      drawPlateCover(ctx, vPlates[i], sideW, py, centerW, tileH + 1, {
        zoom: 1.05,
        enabled: layers.editorialPlates,
      });
    }
    ctx.restore();
    return;
  }

  // Sub-phase 5C: 22.38s -> 24.18s (Frame 15 calibrated: 56%x27% 716x194 red plaque + 114px DYNAMIC)
  const wipeOut = easeInOutQuart(invLerp(23.86, 24.18, t));
  drawPlateCover(ctx, 'dark_suit_think', 0, 0, SW, SH, {
    zoom: 1.02 + (t - 22.38) * 0.03,
    enabled: layers.editorialPlates,
  });

  const barOpen = easeOutExpo(invLerp(22.52, 23.02, t));
  if (barOpen > 0.005) {
    const bw = 716 * barOpen;
    const bh = 194;
    const bx = (SW - bw) * 0.5;
    const by = (SH - bh) * 0.5;

    ctx.fillStyle = accent;
    ctx.fillRect(bx, by, bw, bh);

    ctx.save();
    ctx.beginPath();
    ctx.rect(bx, by, bw, bh);
    ctx.clip();
    drawBaselineRevealText(
      ctx,
      copy.dynamicWord,
      SW * 0.5,
      SH * 0.5 + 3,
      114,
      WAGTAIL_COLORS.pureWhite,
      t - 22.84,
      { weight: 900, letterSpacing: -3.5, stagger: 0.03, maxWidth: 630 }
    );
    ctx.restore();
  }

  if (wipeOut > 0.005) {
    const rx = SW * (1 - wipeOut);
    drawPlateCover(ctx, 'canal_bmx', rx, 0, SW - rx, SH, {
      zoom: 1.04,
      enabled: layers.editorialPlates,
    });
  }
}

/** ACT 06 (24.18s – 30.38s): SHOWREEL Canal -> #HASHTAG 5-Photo Filmstrip -> Skyscraper Zoom */
function renderAct6ShowreelFilmstrip(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy
) {
  ctx.fillStyle = WAGTAIL_COLORS.obsidian;
  ctx.fillRect(0, 0, SW, SH);

  // Sub-phase 6A: 24.18s -> 26.36s (Frame 16 calibrated: 122px SHOWREEL spanning 65% width dead-center)
  if (t < 26.36) {
    const pushOut = easeInOutQuart(invLerp(26.06, 26.36, t));
    ctx.save();
    ctx.translate(-pushOut * SW, 0);
    drawPlateCover(ctx, 'canal_bmx', 0, 0, SW, SH, {
      zoom: 1.02 + (t - 24.18) * 0.035,
      dim: 0.1,
      enabled: layers.editorialPlates,
    });
    drawBaselineRevealText(
      ctx,
      copy.showreelWord,
      SW * 0.5,
      SH * 0.5,
      124,
      WAGTAIL_COLORS.pureWhite,
      t - 24.3,
      { weight: 900, letterSpacing: -4, stagger: 0.032, maxWidth: 860 }
    );
    ctx.restore();
    return;
  }

  // Sub-phase 6B: 26.36s -> 29.18s (Frame 17 calibrated: 38% 274px strip, 370px tiles, 4 corner #HASHTAG at x=12.5%/87.5%, y=14%/86%)
  const expandSky = easeInOutQuart(invLerp(28.68, 29.18, t));
  if (t < 29.18) {
    const bandH = lerp(274, SH, expandSky);
    const bandY = (SH - bandH) * 0.5;
    const stripPlates: PlateKey[] = [
      'redhead_stripe',
      'rooftop_leather',
      'run_hoodie',
      'mustard_puffer',
      'teal_sunglasses',
      'skyscrapers',
    ];
    const tileW = lerp(372, SW, expandSky);
    const glide = easeInOutCubic(invLerp(26.36, 28.68, t));
    const totalScroll = lerp(-0.1, stripPlates.length - 1, glide);

    for (let i = 0; i < stripPlates.length; i++) {
      const px = SW * 0.5 + (i - totalScroll) * tileW - tileW * 0.5;
      if (px + tileW < -20 || px > SW + 20) continue;
      drawPlateCover(ctx, stripPlates[i], px, bandY, tileW + 1, bandH, {
        zoom: 1.04 + (t - 26.36) * 0.02,
        enabled: layers.editorialPlates,
      });
    }

    const tagAlpha = invLerp(26.48, 26.78, t) * (1 - expandSky);
    if (tagAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = tagAlpha;
      const tag = copy.hashtagWord === '#INSPIRATION' ? '#HASHTAG' : copy.hashtagWord || '#HASHTAG';
      drawTrackedText(ctx, tag, 160, 100, 24, WAGTAIL_COLORS.pureWhite, { align: 'center', weight: 800 });
      drawTrackedText(ctx, tag, SW - 160, 100, 24, WAGTAIL_COLORS.pureWhite, { align: 'center', weight: 800 });
      drawTrackedText(ctx, tag, 160, SH - 100, 24, WAGTAIL_COLORS.pureWhite, { align: 'center', weight: 800 });
      drawTrackedText(ctx, tag, SW - 160, SH - 100, 24, WAGTAIL_COLORS.pureWhite, { align: 'center', weight: 800 });
      ctx.restore();
    }
    return;
  }

  // Sub-phase 6C: 29.18s -> 30.38s (Full-Bleed Skyscraper Canyon Rush)
  const rush = invLerp(29.18, 30.38, t);
  drawPlateCover(ctx, 'skyscrapers', 0, 0, SW, SH, {
    zoom: 1.05 + rush * 0.18,
    panY: -rush * 30,
    enabled: layers.editorialPlates,
  });
}

/** ACT 07 (30.38s – 35.55s): MODERN Live Photo-Knockout -> 3×3 Masonry -> DESIGN Balcony */
function renderAct7ModernMasonryDesign(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy
) {
  // Sub-phase 7A: 30.38s -> 32.32s (Frame 18 calibrated: MODERN 152px centered, ONLY ON ENVATO left-aligned to M at x=280px y=458px)
  if (t < 32.32) {
    const whiteRise = easeOutExpo(invLerp(30.38, 30.62, t));
    const photoCurtain = easeInOutQuart(invLerp(30.82, 31.18, t));

    if (whiteRise < 0.99) {
      drawPlateCover(ctx, 'skyscrapers', 0, 0, SW, SH, {
        zoom: 1.24,
        enabled: layers.editorialPlates,
      });
    }

    const whiteTop = (1 - whiteRise) * SH;
    ctx.fillStyle = WAGTAIL_COLORS.white;
    ctx.fillRect(0, whiteTop, SW, SH - whiteTop);

    // 1. Live Photo-Knockout MODERN on white (destination-in offscreen matte)
    if (layers.knockoutType && photoCurtain < 0.99) {
      const scratch = getScratch(SW, SH);
      if (scratch) {
        const sctx = scratch.ctx;
        sctx.clearRect(0, 0, SW, SH);
        drawBaselineRevealText(
          sctx,
          copy.modernWord,
          SW * 0.5,
          SH * 0.5,
          152,
          '#000000',
          t - 30.46,
          { weight: 900, letterSpacing: -5, stagger: 0.04, glyphDur: 0.34, maxWidth: 740 }
        );
        sctx.globalCompositeOperation = 'source-in';
        drawPlateCover(sctx, 'cobalt_fashion', 0, 0, SW, SH, {
          zoom: 1.06 + (t - 30.38) * 0.03,
          enabled: layers.editorialPlates,
        });
        sctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(scratch.canvas, 0, 0);
      }
    }

    // 2. Live cobalt_fashion photo wipes upward, flipping MODERN + ONLY ON ENVATO to crisp white
    if (photoCurtain > 0.005) {
      const curtainTop = (1 - photoCurtain) * SH;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, curtainTop, SW, SH - curtainTop);
      ctx.clip();

      drawPlateCover(ctx, 'cobalt_fashion', 0, 0, SW, SH, {
        zoom: 1.06 + (t - 30.38) * 0.03,
        dim: 0.1,
        enabled: layers.editorialPlates,
      });

      drawBaselineRevealText(
        ctx,
        copy.modernWord,
        SW * 0.5,
        SH * 0.5,
        152,
        WAGTAIL_COLORS.pureWhite,
        t - 30.46,
        { weight: 900, letterSpacing: -5, stagger: 0.04, glyphDur: 0.34, maxWidth: 740 }
      );

      // Compute exact left edge of MODERN so ONLY ON ENVATO aligns razor-flush beneath the 'M'
      const modernW = Math.min(740, measureTrackedWidth(ctx, copy.modernWord, 152, 900, -5));
      const subLeftX = SW * 0.5 - modernW * 0.5 + 4;
      drawBaselineRevealText(
        ctx,
        copy.modernSub,
        subLeftX,
        458,
        26,
        WAGTAIL_COLORS.pureWhite,
        t - 31.18,
        { align: 'left', weight: 800, letterSpacing: 0.4, stagger: 0.018 }
      );
      ctx.restore();
    }
    return;
  }

  // Sub-phase 7B: 32.32s -> 34.18s (Frame 19 calibrated: 3x3 masonry wall pulling out from right-middle cobalt_fashion -> diving into bottom-right balcony_sunset)
  if (t < 34.18) {
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, 0, SW, SH);

    const gridOut = layers.multiscreenGrids ? easeInOutQuart(invLerp(32.32, 32.98, t)) : 0;
    const diveIn = layers.multiscreenGrids ? easeInOutQuart(invLerp(33.58, 34.18, t)) : 0;

    const camScale = diveIn > 0.001 ? lerp(1.0, 3.0, diveIn) : lerp(3.0, 1.0, gridOut);
    const cellW = SW / 3;
    const cellH = SH / 3;

    const fx = diveIn > 0.001 ? lerp(SW * 0.5, cellW * 2.5, diveIn) : lerp(cellW * 2.5, SW * 0.5, gridOut);
    const fy = diveIn > 0.001 ? lerp(SH * 0.5, cellH * 2.5, diveIn) : lerp(cellH * 1.5, SH * 0.5, gridOut);

    ctx.save();
    ctx.translate(SW * 0.5, SH * 0.5);
    ctx.scale(camScale, camScale);
    ctx.translate(-fx, -fy);

    const grid: PlateKey[] = [
      'waterfall', 'sunset_hair', 'turquoise_coast',
      'seated_jacket', 'pink_portrait', 'cobalt_fashion',
      'denim_shades', 'camel_hoodie', 'balcony_sunset',
    ];

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        drawPlateCover(ctx, grid[r * 3 + c], c * cellW, r * cellH, cellW + 1, cellH + 1, {
          zoom: 1.04 + (t - 32.32) * 0.015,
          enabled: layers.editorialPlates,
        });
      }
    }

    // Center tile carries MODERN + left-aligned ONLY ON ENVATO matching Frame 19
    if (gridOut > 0.25 && diveIn < 0.75) {
      drawTrackedText(ctx, copy.modernWord, SW * 0.5, SH * 0.492, 54, WAGTAIL_COLORS.pureWhite, {
        weight: 900,
        letterSpacing: -2,
        maxWidth: 260,
      });
      const miniW = Math.min(260, measureTrackedWidth(ctx, copy.modernWord, 54, 900, -2));
      drawTrackedText(ctx, copy.modernSub, SW * 0.5 - miniW * 0.5 + 2, SH * 0.538, 10, WAGTAIL_COLORS.pureWhite, {
        align: 'left',
        weight: 800,
      });
    }
    ctx.restore();
    return;
  }

  // Sub-phase 7C: 34.18s -> 35.55s (Frame 20 calibrated: 146px DESIGN dead-center -> white curtain up)
  const whiteUp = easeInOutQuart(invLerp(35.28, 35.55, t));
  drawPlateCover(ctx, 'balcony_sunset', 0, 0, SW, SH, {
    zoom: 1.02 + (t - 34.18) * 0.04,
    dim: 0.14,
    enabled: layers.editorialPlates,
  });

  drawBaselineRevealText(
    ctx,
    copy.designWord,
    SW * 0.5,
    SH * 0.5,
    146,
    WAGTAIL_COLORS.pureWhite,
    t - 34.26,
    { weight: 900, letterSpacing: -4.5, stagger: 0.04, maxWidth: 680 }
  );

  if (whiteUp > 0.005) {
    ctx.fillStyle = WAGTAIL_COLORS.white;
    ctx.fillRect(0, SH * (1 - whiteUp), SW, SH * whiteUp + 2);
  }
}

/** ACT 08 (35.55s – 49.08s): PREMIUM/BEST Stack -> MUSIC BY -> MIKE GREEN -> Vistas -> FOLLOW US -> Split Brand Outro */
function renderAct8FinaleAndOutro(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy,
  accent: string
) {
  // Sub-phase 8A: 35.55s -> 39.38s
  // Frame 21 calibrated: 1140x316 wide banner (x=5.5..94.5%, y=28..72%) + centered #HASHTAG at y=12% & 88%
  // Frame 22 calibrated: top tunnel_runners (y=0..21% = 152px), center white band with 148px BEST, bottom graffiti_alley (y=79..100% = 152px)
  if (t < 39.38) {
    ctx.fillStyle = WAGTAIL_COLORS.white;
    ctx.fillRect(0, 0, SW, SH);

    const stripW = 1140;
    const stripX = (SW - stripW) * 0.5;
    const wipeCenter = easeOutExpo(invLerp(35.8, 36.36, t));
    const scrollUp = easeInOutQuart(invLerp(37.45, 38.42, t));
    // Exact scroll distance: 568px moves tunnel_runners (y=568) -> y=0 (152px tall), BEST (y=928) -> y=360, graffiti_alley (y=1136) -> y=568!
    const scrollOffset = scrollUp * 568;

    const tagAlpha = invLerp(35.75, 36.18, t) * (1 - scrollUp * 1.6);
    if (tagAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = clamp(tagAlpha, 0, 1);
      const tag = copy.hashtagWord === '#INSPIRATION' ? '#HASHTAG' : copy.hashtagWord || '#HASHTAG';
      drawTrackedText(ctx, tag, SW * 0.5, 86, 22, WAGTAIL_COLORS.obsidian, { weight: 800 });
      drawTrackedText(ctx, tag, SW * 0.5, SH - 86, 22, WAGTAIL_COLORS.obsidian, { weight: 800 });
      ctx.restore();
    }

    // Center Hero strip (Frame 21: y = 202..518, height = 316px)
    const y1 = 202 - scrollOffset;
    if (wipeCenter > 0.005 && y1 + 316 > -10) {
      const curW = stripW * wipeCenter;
      drawPlateCover(ctx, 'bridge_skate', stripX, y1, curW, 316, {
        zoom: 1.02 + (t - 35.8) * 0.025,
        dim: 0.14,
        enabled: layers.editorialPlates,
      });
      ctx.save();
      ctx.beginPath();
      ctx.rect(stripX, y1, curW, 316);
      ctx.clip();
      drawBaselineRevealText(
        ctx,
        copy.premiumWord,
        SW * 0.5,
        y1 + 168,
        74,
        WAGTAIL_COLORS.pureWhite,
        t - 36.52,
        { weight: 900, letterSpacing: -2, stagger: 0.02, maxWidth: 820 }
      );
      ctx.restore();
    }

    // Tunnel runners strip (scrolls cleanly to y = 0..152px at scrollUp = 1)
    const y2 = 568 - scrollOffset;
    if (y2 < SH + 10) {
      drawPlateCover(ctx, 'tunnel_runners', stripX, y2, stripW, 152, {
        zoom: 1.05,
        enabled: layers.editorialPlates,
      });
    }

    // White gallery slot carrying bold obsidian BEST (scrolls cleanly to y = 360px at scrollUp = 1)
    const yBest = 928 - scrollOffset;
    if (yBest < SH + 120) {
      drawBaselineRevealText(
        ctx,
        copy.bestWord,
        SW * 0.5,
        yBest,
        148,
        WAGTAIL_COLORS.obsidian,
        t - 38.04,
        { weight: 900, letterSpacing: -4.5, stagger: 0.03, maxWidth: 720 }
      );
    }

    // Graffiti alley strip (scrolls cleanly to y = 568..720px at scrollUp = 1)
    const y3 = 1136 - scrollOffset;
    if (y3 < SH + 10) {
      drawPlateCover(ctx, 'graffiti_alley', stripX, y3, stripW, 152, {
        zoom: 1.05,
        enabled: layers.editorialPlates,
      });
    }

    // Red swipe up into MUSIC BY
    const redRise = easeOutExpo(invLerp(39.18, 39.38, t));
    if (redRise > 0.005) {
      ctx.fillStyle = accent;
      ctx.fillRect(0, SH * (1 - redRise), SW, SH * redRise + 2);
    }
    return;
  }

  // Sub-phase 8B: 39.38s -> 40.42s (Frame 23 calibrated: Full Red + 146px MUSIC BY -> collapses to center stripe)
  if (t < 40.42) {
    ctx.fillStyle = WAGTAIL_COLORS.white;
    ctx.fillRect(0, 0, SW, SH);

    const collapse = easeInOutQuart(invLerp(40.12, 40.42, t));
    const bandH = lerp(SH, 160, collapse);
    const bandY = (SH - bandH) * 0.5;
    ctx.fillStyle = accent;
    ctx.fillRect(0, bandY, SW, bandH);

    drawBaselineRevealText(
      ctx,
      copy.creditTop,
      SW * 0.5,
      SH * 0.5,
      146,
      WAGTAIL_COLORS.pureWhite,
      t - 39.46,
      { weight: 900, letterSpacing: -4, stagger: 0.03, maxWidth: 840 }
    );

    if (collapse > 0.1) {
      const pScale = easeOutExpo(invLerp(40.16, 40.42, t));
      const pw = 384 * pScale;
      const ph = 432 * pScale;
      drawPlateCover(ctx, 'mike_green', (SW - pw) * 0.5, (SH - ph) * 0.5, pw, ph, {
        zoom: 1.04,
        enabled: layers.editorialPlates,
      });
    }
    return;
  }

  // Sub-phase 8C: 40.42s -> 42.86s
  // Frame 24 calibrated: 384x432 portrait, MIKE at x=250px (78px), GREEN at x=1042px (78px), WWW.ENVATO.COM at y=68/652px (20px)
  // Frame 25 calibrated: Obsidian drop with overlapping 126px white MIKE GREEN spanning x=15..85%
  if (t < 42.86) {
    const redFade = 1 - easeOutExpo(invLerp(40.42, 40.72, t));
    const darkDrop = layers.polarityWipes ? easeInOutQuart(invLerp(41.68, 42.04, t)) : 0;
    const pw = 384;
    const ph = 432;
    const px = (SW - pw) * 0.5;
    const py = (SH - ph) * 0.5;

    ctx.fillStyle = WAGTAIL_COLORS.white;
    ctx.fillRect(0, 0, SW, SH);

    if (redFade > 0.005) {
      const rh = 160 * redFade;
      ctx.fillStyle = accent;
      ctx.fillRect(0, (SH - rh) * 0.5, SW, rh);
    }

    drawPlateCover(ctx, 'mike_green', px, py, pw, ph, {
      zoom: 1.04 + (t - 40.42) * 0.02,
      enabled: layers.editorialPlates,
    });

    const spread = easeOutExpo(invLerp(40.42, 40.82, t));
    drawTrackedText(ctx, copy.creditFirst, lerp(410, 250, spread), SH * 0.5, 78, WAGTAIL_COLORS.obsidian, {
      weight: 900,
      letterSpacing: -2.5,
      maxWidth: 360,
    });
    drawTrackedText(ctx, copy.creditLast, lerp(SW - 410, 1042, spread), SH * 0.5, 78, WAGTAIL_COLORS.obsidian, {
      weight: 900,
      letterSpacing: -2.5,
      maxWidth: 360,
    });

    const urlAlpha = easeOutExpo(invLerp(40.55, 40.98, t));
    ctx.save();
    ctx.globalAlpha = urlAlpha;
    drawTrackedText(ctx, copy.creditUrl, SW * 0.5, 68, 20, WAGTAIL_COLORS.obsidian, {
      weight: 800,
      letterSpacing: 0.8,
    });
    drawTrackedText(ctx, copy.creditUrl, SW * 0.5, SH - 68, 20, WAGTAIL_COLORS.obsidian, {
      weight: 800,
      letterSpacing: 0.8,
    });
    ctx.restore();

    if (darkDrop > 0.005) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, SW, darkDrop * SH);
      ctx.clip();

      ctx.fillStyle = WAGTAIL_COLORS.obsidian;
      ctx.fillRect(0, 0, SW, SH);

      drawPlateCover(ctx, 'mike_green', px, py, pw, ph, {
        zoom: 1.06 + (t - 41.68) * 0.03,
        dim: 0.08,
        enabled: layers.editorialPlates,
      });

      drawBaselineRevealText(
        ctx,
        `${copy.creditFirst} ${copy.creditLast}`,
        SW * 0.5,
        SH * 0.505,
        126,
        WAGTAIL_COLORS.pureWhite,
        t - 41.92,
        { weight: 900, letterSpacing: -4, stagger: 0.032, maxWidth: 940 }
      );
      ctx.restore();
    }
    return;
  }

  // Sub-phase 8D: 42.86s -> 44.20s (3 Rapid Whip-Pan Outdoor Vistas)
  if (t < 44.2) {
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, 0, SW, SH);

    const cut1 = easeOutExpo(invLerp(42.86, 43.16, t));
    const cut2 = easeInOutQuart(invLerp(43.28, 43.54, t));
    const cut3 = easeInOutQuart(invLerp(43.72, 43.98, t));

    const x1 = lerp(SW, 0, cut1) - cut2 * SW;
    if (x1 > -SW && x1 < SW) {
      drawPlateCover(ctx, 'waterfront_plaza', x1, 0, SW, SH, {
        zoom: 1.04 + (t - 42.86) * 0.05,
        enabled: layers.editorialPlates,
      });
    }

    const x2 = SW * (1 - cut2) - cut3 * SW;
    if (cut2 > 0.005 && x2 > -SW && x2 < SW) {
      drawPlateCover(ctx, 'canyon_cliff', x2, 0, SW, SH, {
        zoom: 1.04 + (t - 43.28) * 0.06,
        enabled: layers.editorialPlates,
      });
    }

    const x3 = SW * (1 - cut3);
    if (cut3 > 0.005) {
      drawPlateCover(ctx, 'mountain_road', x3, 0, SW, SH, {
        zoom: 1.04 + (t - 43.72) * 0.04,
        enabled: layers.editorialPlates,
      });
    }
    return;
  }

  // Sub-phase 8E: 44.20s -> 49.08s
  // Frame 26 calibrated: 194px red ribbon (27% height) + 114px FOLLOW US
  // Frame 27 calibrated: Center-slit reveal -> obsidian + commanding 96px leaf-drop brand mark (37% width)
  const ribbonOpen = easeOutExpo(invLerp(44.2, 44.52, t));
  const slitSplit = layers.centerSlitSplits ? easeInOutQuart(invLerp(45.1, 45.76, t)) : invLerp(45.1, 45.76, t);
  const ribbonH = 194 * ribbonOpen;

  if (slitSplit < 0.995) {
    const pushY = slitSplit * (SH * 0.5 + 20);

    // Top half pushing upward
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, SW, Math.max(0, SH * 0.5 - pushY));
    ctx.clip();
    ctx.translate(0, -pushY);
    drawPlateCover(ctx, 'mountain_road', 0, 0, SW, SH, {
      zoom: 1.08 + (t - 44.2) * 0.02,
      enabled: layers.editorialPlates,
    });
    if (ribbonH > 1) {
      ctx.fillStyle = accent;
      ctx.fillRect(0, SH * 0.5 - ribbonH * 0.5, SW, ribbonH);
      drawBaselineRevealText(
        ctx,
        copy.ctaWord,
        SW * 0.5,
        SH * 0.5 + 3,
        114,
        WAGTAIL_COLORS.pureWhite,
        t - 44.32,
        { weight: 900, letterSpacing: -3.5, stagger: 0.03, maxWidth: 820 }
      );
    }
    ctx.restore();

    // Bottom half pushing downward
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, SH * 0.5 + pushY, SW, Math.max(0, SH * 0.5 - pushY));
    ctx.clip();
    ctx.translate(0, pushY);
    drawPlateCover(ctx, 'mountain_road', 0, 0, SW, SH, {
      zoom: 1.08 + (t - 44.2) * 0.02,
      enabled: layers.editorialPlates,
    });
    if (ribbonH > 1) {
      ctx.fillStyle = accent;
      ctx.fillRect(0, SH * 0.5 - ribbonH * 0.5, SW, ribbonH);
      drawBaselineRevealText(
        ctx,
        copy.ctaWord,
        SW * 0.5,
        SH * 0.5 + 3,
        114,
        WAGTAIL_COLORS.pureWhite,
        t - 44.32,
        { weight: 900, letterSpacing: -3.5, stagger: 0.03, maxWidth: 820 }
      );
    }
    ctx.restore();
  }

  // Center-Out Obsidian Slit Unveiling Brand Mark
  if (slitSplit > 0.005) {
    const halfSlit = slitSplit * (SH * 0.5 + 2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, SH * 0.5 - halfSlit, SW, halfSlit * 2);
    ctx.clip();

    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, 0, SW, SH);

    const logoBreath = 1.0 + Math.sin(Math.max(0, t - 45.4) * 0.7) * 0.012;
    const logoEnter = easeOutExpo(invLerp(45.16, 45.7, t));
    drawBrandLockup(
      ctx,
      copy.endBrand,
      SW * 0.5,
      SH * 0.5,
      lerp(0.88, 1.0, logoEnter) * logoBreath,
      WAGTAIL_COLORS.pureWhite
    );
    ctx.restore();
  }
}

// ── Subtle Editorial Film Grain Overlay ─────────────────────────────────────
function drawSubtleGrain(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  ctx.save();
  const seed = Math.floor(time * 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.024)';
  for (let i = 0; i < 90; i++) {
    const gx = Math.abs(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1;
    const gy = Math.abs(Math.sin(seed * 93.9898 + i * 19.133) * 24634.6345) % 1;
    ctx.fillRect(gx * w, gy * h, 2, 2);
  }
  ctx.restore();
}

// ── Master Exported Frame Renderer ──────────────────────────────────────────

export function renderWagtailFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: WagtailLayerFlags,
  copy: WagtailCustomCopy,
  customPhotos?: HTMLImageElement[],
  useBoesmanStudioFallback = false
) {
  ensurePlatesLoaded();
  activeCustomPhotos = customPhotos && customPhotos.length > 0 ? customPhotos : undefined;
  activeBoesmanStudioFallback = useBoesmanStudioFallback;
  activeLandscapePhotos = [];
  activePortraitPhotos = [];
  if (activeCustomPhotos) {
    for (const img of activeCustomPhotos) {
      if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
        if (img.naturalWidth >= img.naturalHeight * 1.05) {
          activeLandscapePhotos.push(img);
        } else if (img.naturalHeight >= img.naturalWidth * 1.05) {
          activePortraitPhotos.push(img);
        }
      }
    }
  }

  const t = ((timeSec % WAGTAIL_DURATION) + WAGTAIL_DURATION) % WAGTAIL_DURATION;
  const accent = copy.accentHex?.trim() || WAGTAIL_COLORS.red;

  ctx.save();
  try {
    ctx.fillStyle = WAGTAIL_COLORS.obsidian;
    ctx.fillRect(0, 0, width, height);

    // Aspect-preserving full-bleed cover transform from 1280×720 stage into viewport
    const scale = Math.max(width / SW, height / SH);
    const ox = (width - SW * scale) * 0.5;
    const oy = (height - SH * scale) * 0.5;

    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    if (t < 2.12) {
      renderAct1WagtailOpener(ctx, t, layers, copy, accent);
    } else if (t < 7.58) {
      renderAct2AwesomeMood(ctx, t, layers, copy);
    } else if (t < 12.32) {
      renderAct3Multiscreen(ctx, t, layers, copy, accent);
    } else if (t < 17.78) {
      renderAct4InspirationCreateNew(ctx, t, layers, copy, accent);
    } else if (t < 24.18) {
      renderAct5TypographyDynamic(ctx, t, layers, copy, accent);
    } else if (t < 30.38) {
      renderAct6ShowreelFilmstrip(ctx, t, layers, copy);
    } else if (t < 35.55) {
      renderAct7ModernMasonryDesign(ctx, t, layers, copy);
    } else {
      renderAct8FinaleAndOutro(ctx, t, layers, copy, accent);
    }

    if (layers.filmGrain) {
      drawSubtleGrain(ctx, SW, SH, t);
    }
  } finally {
    activeCustomPhotos = undefined;
    activeLandscapePhotos = [];
    activePortraitPhotos = [];
    activeBoesmanStudioFallback = false;
    ctx.restore();
  }
}
