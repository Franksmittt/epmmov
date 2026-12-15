import { AspectMode } from './timeline';
import {
  COKE_BOTTLE_PROFILE,
  COKE_DYNAMIC_RIBBON_POINTS,
  COKE_SCRIPT_SVG_PATH,
} from './cokeBottleLogoData';
import {
  COKE_BOTTLE_DURATION,
  CokeBottleCustomCopy,
  CokeBottleLayerFlags,
  DEFAULT_COKE_BOTTLE_COPY,
  DEFAULT_COKE_BOTTLE_LAYERS,
} from './cokeBottleTimeline';

const REF_W = 1280;
const REF_H = 720;

let cachedLogoPath2D: Path2D | null = null;
let offscreenLogoCanvas: HTMLCanvasElement | null = null;
let offscreenMaskCanvas: HTMLCanvasElement | null = null;

function getLogoPath2D(): Path2D | null {
  if (typeof Path2D === 'undefined') return null;
  if (!cachedLogoPath2D) {
    cachedLogoPath2D = new Path2D(COKE_SCRIPT_SVG_PATH);
  }
  return cachedLogoPath2D;
}

function ensureOffscreen(
  existing: HTMLCanvasElement | null,
  w: number,
  h: number
): HTMLCanvasElement {
  const c = existing ?? document.createElement('canvas');
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return c;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function seg(t: number, t0: number, t1: number): number {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp01((t - t0) / (t1 - t0));
}

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutQuart(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 4);
}

function easeInOutQuad(x: number): number {
  const c = clamp01(x);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Draws either the bottle body (t in [0.064..1]) or crown cap (t in [0..0.064])
 * from the exact 29-point measured silhouette profile.
 */
function traceBottleSlice(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<[number, number]>,
  topY: number,
  height: number
): void {
  if (pts.length < 2) return;
  const rightPts = pts.map(([ny, hw]) => ({ x: hw, y: topY + ny * height }));
  const leftPts = [...pts].reverse().map(([ny, hw]) => ({ x: -hw, y: topY + ny * height }));

  ctx.beginPath();
  ctx.moveTo(rightPts[0].x, rightPts[0].y);
  for (let i = 1; i < rightPts.length - 1; i++) {
    const mx = (rightPts[i].x + rightPts[i + 1].x) * 0.5;
    const my = (rightPts[i].y + rightPts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(rightPts[i].x, rightPts[i].y, mx, my);
  }
  const lastR = rightPts[rightPts.length - 1];
  ctx.lineTo(lastR.x, lastR.y);

  for (let i = 0; i < leftPts.length - 1; i++) {
    const mx = (leftPts[i].x + leftPts[i + 1].x) * 0.5;
    const my = (leftPts[i].y + leftPts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(leftPts[i].x, leftPts[i].y, mx, my);
  }
  const lastL = leftPts[leftPts.length - 1];
  ctx.lineTo(lastL.x, lastL.y);
  ctx.closePath();
}

const CAP_PROFILE = COKE_BOTTLE_PROFILE.filter(([ny]) => ny <= 0.068);
const BODY_PROFILE: ReadonlyArray<[number, number]> = [
  [0.064, 14.2],
  ...COKE_BOTTLE_PROFILE.filter(([ny]) => ny >= 0.0675),
];

/**
 * Draws the flared dark-cola carbonated geyser plume erupting from the open bottle mouth (1.29s-1.86s)
 * plus organic ballistic pinch-off splash droplets (1.58s-1.88s).
 */
function drawColaGeyser(
  ctx: CanvasRenderingContext2D,
  t: number,
  bottleCx: number,
  mouthY: number,
  stageTopY: number,
  darkColaHex: string
): void {
  if (t < 1.29 || t > 2.02) return;

  ctx.save();
  ctx.fillStyle = darkColaHex;

  // Phase A (1.29s-1.66s): Continuous rising & flaring V-geyser jet hitting top edge
  if (t <= 1.67) {
    const shootP = easeOutCubic(seg(t, 1.29, 1.40));
    const flareP = easeOutCubic(seg(t, 1.32, 1.56));
    const pinchP = easeInOutQuad(seg(t, 1.57, 1.66));

    const jetTopY = lerp(mouthY - 10, stageTopY - 12, shootP);
    const stemBaseW = lerp(13.5, 2.0, pinchP);
    const topHalfW = lerp(18, 74, flareP) * (1 - pinchP * 0.32);

    const steps = 20;
    const leftSide: Array<{ x: number; y: number }> = [];
    const rightSide: Array<{ x: number; y: number }> = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 = mouth, 1 = top of geyser
      const y = lerp(mouthY + 6, jetTopY, u);
      // Trumpet flare curve: narrow at mouth, expanding steadily toward top
      const flareShape = Math.pow(u, 0.88);
      // Pinch-off waist right above neck as geyser detaches
      const pinchWaist =
        pinchP > 0 ? 1 - pinchP * 0.92 * Math.exp(-Math.pow((u - 0.16) / 0.14, 2)) : 1;
      const baseHalfW = lerp(stemBaseW, topHalfW, flareShape) * Math.max(0.06, pinchWaist);
      // Vigorous upward-traveling liquid turbulence ripples along edges
      const waveAmp = (2.5 + 8.5 * u) * (1 - pinchP * 0.35);
      const ripL = Math.sin(u * 9.5 - t * 34.0) * waveAmp + Math.sin(u * 17.0 - t * 48.0) * (waveAmp * 0.35);
      const ripR = Math.cos(u * 8.8 - t * 32.0 + 1.1) * waveAmp + Math.sin(u * 15.5 - t * 44.0) * (waveAmp * 0.35);

      leftSide.push({ x: bottleCx - baseHalfW + ripL * 0.5, y });
      rightSide.push({ x: bottleCx + baseHalfW + ripR * 0.5, y });
    }

    ctx.beginPath();
    ctx.moveTo(leftSide[0].x, leftSide[0].y);
    for (let i = 1; i < leftSide.length; i++) {
      ctx.lineTo(leftSide[i].x, leftSide[i].y);
    }
    for (let i = rightSide.length - 1; i >= 0; i--) {
      ctx.lineTo(rightSide[i].x, rightSide[i].y);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Phase B (1.59s-1.92s): Pinch-off splash droplets & flying organic tendrils above bottle mouth
  if (t >= 1.59) {
    const dp = seg(t, 1.59, 1.92);
    const droplets = [
      { vx: -38, vy: -290, r: 9.5, stretch: 2.3, rot: -0.25, delay: 0.0 },
      { vx: 26, vy: -340, r: 11.0, stretch: 2.6, rot: 0.18, delay: 0.0 },
      { vx: -12, vy: -410, r: 13.0, stretch: 2.1, rot: -0.08, delay: 0.0 },
      { vx: 44, vy: -245, r: 7.5, stretch: 2.2, rot: 0.36, delay: 0.03 },
      { vx: -52, vy: -215, r: 7.0, stretch: 2.0, rot: -0.42, delay: 0.04 },
      { vx: 14, vy: -195, r: 6.5, stretch: 2.4, rot: 0.12, delay: 0.06 },
      { vx: -22, vy: -165, r: 6.0, stretch: 1.9, rot: -0.2, delay: 0.08 },
      { vx: 58, vy: -150, r: 5.2, stretch: 1.8, rot: 0.5, delay: 0.09 },
      { vx: -40, vy: -120, r: 5.5, stretch: 1.7, rot: -0.35, delay: 0.1 },
      { vx: 8, vy: -110, r: 8.0, stretch: 2.5, rot: 0.05, delay: 0.02 },
      { vx: -6, vy: -65, r: 6.5, stretch: 2.0, rot: -0.06, delay: 0.05 },
      { vx: 22, vy: -82, r: 4.8, stretch: 1.7, rot: 0.28, delay: 0.08 },
    ];

    for (const d of droplets) {
      const u = clamp01((dp - d.delay) / (1 - d.delay));
      if (u <= 0) continue;
      const dt = u * 0.42;
      const px = bottleCx + d.vx * dt * 2.2;
      const py = mouthY - 8 + d.vy * dt + 280 * dt * dt;
      const sc = Math.max(0, 1 - u * 0.55);
      const rx = d.r * sc;
      const ry = d.r * d.stretch * sc;
      if (rx < 0.8) continue;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(d.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Draws an organic top-down pouring viscous liquid curtain wave spanning full canvas width.
 */
function drawTopDownLiquidWave(
  ctx: CanvasRenderingContext2D,
  leftX: number,
  rightX: number,
  topY: number,
  baseY: number,
  color: string,
  lobeProfile: (nx: number) => number
): void {
  const samples = 56;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(leftX, topY);
  ctx.lineTo(rightX, topY);

  const pts: Array<{ x: number; y: number }> = [];
  for (let i = samples; i >= 0; i--) {
    const nx = i / samples; // 1 -> 0 across virtual [0..1]
    const x = lerp(leftX, rightX, nx);
    const y = baseY + lobeProfile(nx);
    pts.push({ x, y });
  }
  ctx.lineTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) * 0.5;
    const my = (pts[i].y + pts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

interface CalligraphicStroke {
  t0: number;
  t1: number;
  width: number;
  points: ReadonlyArray<[number, number]>;
}

/**
 * Choreographed calligraphic pen-stroke sequence matching the exact Coca-Cola Spencerian write-on
 * observed in frames f63-f103 (2.10s-3.44s):
 *   1) First 'C' curved loop + sweeping underline ribbon
 *   2) 'o' loop
 *   3) 'c' curve
 *   4) 'a' loop & stem
 *   5) Center wave hyphen
 *   6) Second 'C' loop + signature long top flourish across 'ola'
 *   7) 'o' loop
 *   8) 'l' tall ascender loop
 *   9) 'a' loop & final exit tail
 */
const SCRIPT_PEN_STROKES: ReadonlyArray<CalligraphicStroke> = [
  // 1. Capital 'C' main sweeping bowl (top-right -> top-left -> bottom-left -> bottom-right)
  {
    t0: 0.0,
    t1: 0.22,
    width: 62,
    points: [
      [486, 286],
      [464, 276],
      [426, 294],
      [392, 344],
      [372, 396],
      [378, 434],
      [414, 444],
      [468, 434],
      [530, 424],
      [592, 438],
    ],
  },
  // 2. 'o' right inside 'C'
  {
    t0: 0.16,
    t1: 0.30,
    width: 44,
    points: [
      [462, 340],
      [438, 356],
      [432, 394],
      [454, 404],
      [482, 382],
      [488, 344],
      [472, 336],
    ],
  },
  // 3. 'c'
  {
    t0: 0.27,
    t1: 0.39,
    width: 44,
    points: [
      [544, 346],
      [518, 342],
      [496, 376],
      [506, 408],
      [544, 396],
    ],
  },
  // 4. 'a'
  {
    t0: 0.36,
    t1: 0.49,
    width: 46,
    points: [
      [602, 342],
      [564, 354],
      [554, 398],
      [576, 406],
      [604, 366],
      [602, 406],
      [626, 394],
    ],
  },
  // 5. Center wave hyphen
  {
    t0: 0.46,
    t1: 0.53,
    width: 34,
    points: [
      [624, 352],
      [656, 352],
    ],
  },
  // 6. Second capital 'C' bowl + iconic overhead wave swash!
  {
    t0: 0.50,
    t1: 0.72,
    width: 62,
    points: [
      [756, 286],
      [718, 284],
      [678, 324],
      [652, 384],
      [662, 434],
      [704, 444],
      [752, 420],
    ],
  },
  // 7. Second 'o'
  {
    t0: 0.65,
    t1: 0.77,
    width: 44,
    points: [
      [764, 342],
      [738, 362],
      [736, 402],
      [764, 404],
      [786, 374],
      [782, 342],
    ],
  },
  // 8. Tall Spencerian 'l' loop
  {
    t0: 0.73,
    t1: 0.88,
    width: 50,
    points: [
      [794, 388],
      [826, 340],
      [860, 290],
      [842, 280],
      [814, 336],
      [804, 398],
      [832, 408],
    ],
  },
  // 9. Final 'a' + upper right flourish ribbon tip
  {
    t0: 0.82,
    t1: 1.0,
    width: 52,
    points: [
      [898, 344],
      [862, 356],
      [852, 402],
      [878, 408],
      [902, 364],
      [898, 412],
      [936, 394],
      [956, 348],
    ],
  },
  // 10. Signature top flourish sweeping cleanly right across the top of 'Cola'
  {
    t0: 0.56,
    t1: 0.94,
    width: 40,
    points: [
      [726, 284],
      [786, 284],
      [854, 296],
      [918, 284],
      [956, 274],
    ],
  },
];

function drawStrokePartial(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<[number, number]>,
  progress: number,
  lineWidth: number
): void {
  const p = clamp01(progress);
  if (p <= 0 || pts.length < 2) return;

  // Compute cumulative polyline lengths
  const lens: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lens.push(total);
  }
  const target = total * p;

  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);

  for (let i = 1; i < pts.length; i++) {
    if (lens[i] <= target) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    } else {
      const segLen = Math.max(1e-5, lens[i] - lens[i - 1]);
      const frac = (target - lens[i - 1]) / segLen;
      const x = lerp(pts[i - 1][0], pts[i][0], frac);
      const y = lerp(pts[i - 1][1], pts[i][1], frac);
      ctx.lineTo(x, y);
      break;
    }
  }
  ctx.stroke();
}

/**
 * Renders either the exact Coca-Cola Spencerian vector logo or custom client script text
 * with the two-tone dark-wine lead-in + pure-white calligraphic stroke reveal.
 */
function drawTwoToneCalligraphyLogo(
  ctx: CanvasRenderingContext2D,
  t: number,
  copy: CokeBottleCustomCopy
): void {
  if (t < 2.10) return;

  const isDefaultCoke = copy.brandText.trim().toLowerCase() === 'coca-cola';
  const logoPath = isDefaultCoke ? getLogoPath2D() : null;

  const leadP = seg(t, 2.10, 3.28);
  const whiteP = seg(t, 2.20, 3.44);

  // Full crisp vector lockup once write-on finishes (3.45s+)
  if (whiteP >= 0.999) {
    ctx.save();
    ctx.fillStyle = copy.studioWhiteHex;
    if (logoPath) {
      ctx.fill(logoPath, 'evenodd');
    } else {
      ctx.font = 'italic 900 132px "Playfair Display", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(copy.brandText.trim() || 'Coca-Cola', REF_W * 0.5, 362);
    }
    ctx.restore();
    return;
  }

  // Render masked pass onto reusable offscreen 1280x720 canvases for razor-sharp source-in compositing
  offscreenLogoCanvas = ensureOffscreen(offscreenLogoCanvas, REF_W, REF_H);
  offscreenMaskCanvas = ensureOffscreen(offscreenMaskCanvas, REF_W, REF_H);
  const lCtx = offscreenLogoCanvas.getContext('2d');
  const mCtx = offscreenMaskCanvas.getContext('2d');
  if (!lCtx || !mCtx) return;

  const renderMaskedColor = (progress: number, color: string) => {
    if (progress <= 0.001) return;
    mCtx.clearRect(0, 0, REF_W, REF_H);
    mCtx.strokeStyle = '#FFFFFF';
    if (logoPath) {
      for (const st of SCRIPT_PEN_STROKES) {
        const sp = easeOutCubic(seg(progress, st.t0, st.t1));
        if (sp > 0.001) {
          drawStrokePartial(mCtx, st.points, sp, st.width);
        }
      }
    } else {
      // Smooth slanted calligraphic wipe for custom client brand text
      const sweepX = lerp(240, 1060, easeOutCubic(progress));
      mCtx.fillStyle = '#FFFFFF';
      mCtx.beginPath();
      mCtx.moveTo(220, 220);
      mCtx.lineTo(sweepX + 44, 220);
      mCtx.lineTo(sweepX - 36, 480);
      mCtx.lineTo(220, 480);
      mCtx.closePath();
      mCtx.fill();
    }

    lCtx.clearRect(0, 0, REF_W, REF_H);
    lCtx.globalCompositeOperation = 'source-over';
    lCtx.fillStyle = color;
    if (logoPath) {
      lCtx.fill(logoPath, 'evenodd');
    } else {
      lCtx.font = 'italic 900 132px "Playfair Display", Georgia, serif';
      lCtx.textAlign = 'center';
      lCtx.textBaseline = 'middle';
      lCtx.fillText(copy.brandText.trim() || 'Coca-Cola', REF_W * 0.5, 362);
    }
    lCtx.globalCompositeOperation = 'destination-in';
    lCtx.drawImage(offscreenMaskCanvas!, 0, 0);
    lCtx.globalCompositeOperation = 'source-over';

    ctx.drawImage(offscreenLogoCanvas!, 0, 0);
  };

  // Pass 1: Dark liquid wine lead-in trail (~0.12s ahead)
  renderMaskedColor(leadP, copy.darkColaHex);
  // Pass 2: Pure studio white ink chasing smoothly on top
  renderMaskedColor(whiteP, copy.studioWhiteHex);
}

/**
 * Traces the exact 33-point Dynamic Ribbon polygon, optionally clipped up to `maxX`
 * with a graceful calligraphic slanted leading edge.
 */
function drawDynamicRibbonBand(
  ctx: CanvasRenderingContext2D,
  maxX: number,
  color: string,
  leftBleedX: number,
  rightBleedX: number
): void {
  if (maxX <= leftBleedX) return;
  const pts = COKE_DYNAMIC_RIBBON_POINTS;

  ctx.save();
  if (maxX < rightBleedX) {
    // Slanted liquid leading-edge clip for the sweeping ribbon reveal
    ctx.beginPath();
    ctx.moveTo(leftBleedX - 20, 240);
    ctx.lineTo(maxX + 26, 240);
    ctx.quadraticCurveTo(maxX + 4, 440, maxX - 30, 620);
    ctx.lineTo(leftBleedX - 20, 620);
    ctx.closePath();
    ctx.clip();
  }

  ctx.fillStyle = color;
  ctx.beginPath();

  // Left bleed continuation if stage aspect is wider than 16:9
  const first = pts[0];
  const last = pts[pts.length - 1];
  const leftSlopeTop = (pts[1][1] - first[1]) / (pts[1][0] - first[0]);
  const leftSlopeBot = (pts[1][2] - first[2]) / (pts[1][0] - first[0]);
  const rightSlopeTop = (last[1] - pts[pts.length - 2][1]) / (last[0] - pts[pts.length - 2][0]);
  const rightSlopeBot = (last[2] - pts[pts.length - 2][2]) / (last[0] - pts[pts.length - 2][0]);

  const startX = Math.min(0, leftBleedX);
  const endX = Math.max(REF_W, rightBleedX);

  ctx.moveTo(startX, first[1] + (startX - first[0]) * leftSlopeTop);
  // Smooth upper contour left -> right
  for (let i = 0; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
    const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(last[0], last[1]);
  ctx.lineTo(endX, last[1] + (endX - last[0]) * rightSlopeTop);
  ctx.lineTo(endX, last[2] + (endX - last[0]) * rightSlopeBot);
  ctx.lineTo(last[0], last[2]);

  // Smooth lower contour right -> left
  for (let i = pts.length - 1; i > 0; i--) {
    const mx = (pts[i][0] + pts[i - 1][0]) * 0.5;
    const my = (pts[i][2] + pts[i - 1][2]) * 0.5;
    ctx.quadraticCurveTo(pts[i][0], pts[i][2], mx, my);
  }
  ctx.lineTo(first[0], first[2]);
  ctx.lineTo(startX, first[2] + (startX - first[0]) * leftSlopeBot);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderCokeBottleFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTimeSec: number,
  _aspect: AspectMode = '16:9',
  layersInput?: Partial<CokeBottleLayerFlags>,
  copyInput?: Partial<CokeBottleCustomCopy>
): void {
  const layers: CokeBottleLayerFlags = {
    ...DEFAULT_COKE_BOTTLE_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: CokeBottleCustomCopy = {
    ...DEFAULT_COKE_BOTTLE_COPY,
    ...(copyInput ?? {}),
  };

  const t = ((rawTimeSec % COKE_BOTTLE_DURATION) + COKE_BOTTLE_DURATION) % COKE_BOTTLE_DURATION;

  // Base full-bleed background fill
  const stageFill =
    t >= 2.68 && layers.liquidSplashWaves
      ? copy.cokeRedHex
      : t >= 2.07 && layers.liquidSplashWaves
      ? copy.burgundyHex
      : copy.studioWhiteHex;
  ctx.fillStyle = stageFill;
  ctx.fillRect(0, 0, width, height);

  // Uniform fit-inside virtual 1280x720 coordinate space (no distortion on 9:16 or 16:9)
  const scale = Math.min(width / REF_W, height / REF_H);
  const ox = (width - REF_W * scale) * 0.5;
  const oy = (height - REF_H * scale) * 0.5;
  const leftBleedX = -ox / scale - 12;
  const rightBleedX = (width - ox) / scale + 12;
  const topBleedY = -oy / scale - 12;
  const botBleedY = (height - oy) / scale + 12;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // =========================================================================
  // ACT 1 & ACT 2: CONTOUR BOTTLE, CROWN CAP POP & CARBONATED GEYSER (0-2.06s)
  // =========================================================================
  if (t < 2.07) {
    // Bottle horizontal slide-in: offscreen left -> dead-center x=637.5
    const slideP = seg(t, 0.05, 0.88);
    const slideEase = 1 - Math.pow(1 - slideP, 3.55);
    const bottleCx = lerp(-56, 637.5, slideEase);

    // Subtle deceleration inertia tilt peaking +3.1° around 0.88s, settling back upright by 1.20s
    let tiltDeg = 0;
    if (t >= 0.30 && t < 1.22) {
      if (t < 0.88) {
        tiltDeg = 3.15 * Math.sin(seg(t, 0.30, 0.88) * Math.PI * 0.5);
      } else {
        tiltDeg = 3.15 * Math.cos(seg(t, 0.88, 1.22) * Math.PI * 0.5);
      }
    }

    // Crisp -12px vertical hop recoil when crown cap pops off (1.24s-1.36s)
    const hopUp = easeOutCubic(seg(t, 1.24, 1.32));
    const hopBack = easeInOutQuad(seg(t, 1.32, 1.48));
    const bottleRecoilY = -12 * hopUp + 6 * hopBack;

    const bottleTopY = 152 + bottleRecoilY;
    const bottleH = 326;
    const pivotY = bottleTopY + bottleH * 0.92; // Rocks around bottle base!

    // 1. Carbonated Cola Geyser (behind bottle mouth lip)
    if (layers.capPopAndGeyser && t >= 1.29) {
      drawColaGeyser(
        ctx,
        t,
        bottleCx,
        bottleTopY + bottleH * 0.075,
        topBleedY,
        copy.darkColaHex
      );
    }

    // 2. Red Coca-Cola Contour Bottle Body
    if (layers.contourBottle && t >= 0.04) {
      ctx.save();
      ctx.translate(bottleCx, pivotY);
      ctx.rotate((tiltDeg * Math.PI) / 180);
      ctx.translate(0, -pivotY);
      ctx.fillStyle = copy.cokeRedHex;
      traceBottleSlice(ctx, BODY_PROFILE, bottleTopY, bottleH);
      ctx.fill();

      // Attached crown cap before pop (t < 1.24s)
      if (t < 1.24 || !layers.capPopAndGeyser) {
        traceBottleSlice(ctx, CAP_PROFILE, bottleTopY, bottleH);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Detached Flying Crown Cap (1.24s-1.45s)
    if (layers.contourBottle && layers.capPopAndGeyser && t >= 1.24 && t <= 1.46) {
      const capP = seg(t, 1.24, 1.44);
      const capDy = -480 * Math.pow(capP, 1.55) - 18 * capP;
      const capDx = 24 * capP;
      const capRot = (28 * capP * Math.PI) / 180;
      ctx.save();
      ctx.translate(bottleCx + capDx, bottleTopY + 10 + capDy);
      ctx.rotate(capRot);
      ctx.translate(0, -(bottleTopY + 10));
      ctx.fillStyle = copy.cokeRedHex;
      traceBottleSlice(ctx, CAP_PROFILE, bottleTopY, bottleH);
      ctx.fill();
      ctx.restore();
    }
  }

  // =========================================================================
  // ACT 3: DUAL-LAYER LIQUID POUR CASCADE (1.83s - 2.08s)
  // =========================================================================
  if (layers.liquidSplashWaves) {
    // Wave 1 (Dark Cola #650012): cascades down 1.83s -> 2.02s in giant viscous lobes
    if (t >= 1.82 && t < 2.08) {
      const w1 = seg(t, 1.82, 2.01);
      const baseY = lerp(topBleedY - 80, botBleedY + 200, easeInOutQuad(w1));
      const amp = 145 * Math.sin(clamp01(w1) * Math.PI * 0.92 + 0.12);
      drawTopDownLiquidWave(ctx, leftBleedX, rightBleedX, topBleedY, baseY, copy.darkColaHex, (nx) => {
        // Matches f56-f59: deep left lobe, central lobe sweeping past bottle, trailing right crest
        return (
          Math.sin(nx * Math.PI * 2.6 + 0.4) * amp +
          Math.cos(nx * Math.PI * 5.2 - 1.2) * (amp * 0.42) +
          (1 - nx) * amp * 0.65
        );
      });
    }

    // Wave 2 (Crimson Burgundy #A20624): surges right behind Wave 1 (1.94s -> 2.08s)
    if (t >= 1.94 && t < 2.68) {
      if (t >= 2.08) {
        // Already filled full burgundy canvas (handled by stageFill or explicit fill)
        ctx.fillStyle = copy.burgundyHex;
        ctx.fillRect(leftBleedX, topBleedY, rightBleedX - leftBleedX, botBleedY - topBleedY);
      } else {
        const w2 = seg(t, 1.94, 2.08);
        const baseY = lerp(topBleedY - 60, botBleedY + 180, easeInOutQuad(w2));
        const amp = 120 * Math.sin(clamp01(w2) * Math.PI * 0.9 + 0.1);
        drawTopDownLiquidWave(ctx, leftBleedX, rightBleedX, topBleedY, baseY, copy.burgundyHex, (nx) => {
          return (
            Math.sin(nx * Math.PI * 3.0 + 0.9) * amp +
            Math.sin(nx * Math.PI * 6.4 - 0.5) * (amp * 0.34) +
            (0.5 - nx) * amp * 0.55
          );
        });
      }
    }

    // Wave 3 (Vibrant Coca-Cola Red #E70001): splashes down 2.29s -> 2.69s BEHIND writing-on logo
    if (t >= 2.29 && t < 2.69) {
      const w3 = seg(t, 2.29, 2.68);
      const baseY = lerp(topBleedY - 40, botBleedY + 160, easeInOutQuad(w3));
      const amp = 92 * Math.sin(clamp01(w3) * Math.PI * 0.92 + 0.08);
      drawTopDownLiquidWave(ctx, leftBleedX, rightBleedX, topBleedY, baseY, copy.cokeRedHex, (nx) => {
        // Matches f70-f79: energetic center-left and far-right splashing tongues
        return (
          Math.sin(nx * Math.PI * 4.2 - 1.1 + w3 * 2.4) * amp +
          Math.cos(nx * Math.PI * 8.6 + 0.6 - w3 * 3.8) * (amp * 0.38) +
          Math.sin(nx * Math.PI * 13.0 + w3 * 5.0) * (amp * 0.14)
        );
      });
    }
  }

  // =========================================================================
  // ACT 4: TWO-TONE CALLIGRAPHIC SPENCERIAN LOGO WRITE-ON (2.10s - 5.033s)
  // =========================================================================
  if (layers.twoToneCalligraphy) {
    drawTwoToneCalligraphyLogo(ctx, t, copy);
  }

  // =========================================================================
  // ACT 5: DUAL-TONE DYNAMIC RIBBON SWEEP & LOCKUP HOLD (2.86s - 5.033s)
  // =========================================================================
  if (layers.dynamicRibbon && t >= 2.85) {
    const burgP = easeOutQuart(seg(t, 2.86, 3.29));
    const whiteP = easeOutQuart(seg(t, 3.10, 3.55));

    const burgMaxX = lerp(leftBleedX, rightBleedX + 60, burgP);
    const whiteMaxX = lerp(leftBleedX, rightBleedX + 60, whiteP);

    // Lead-in dark burgundy Dynamic Ribbon (only needed while ahead of white ribbon)
    if (whiteP < 0.999) {
      drawDynamicRibbonBand(ctx, burgMaxX, copy.burgundyHex, leftBleedX, rightBleedX);
    }

    // Hero white Dynamic Ribbon chasing smoothly across full width
    if (whiteP > 0.001) {
      drawDynamicRibbonBand(
        ctx,
        whiteP >= 0.999 ? rightBleedX + 100 : whiteMaxX,
        copy.studioWhiteHex,
        leftBleedX,
        rightBleedX
      );
    }
  }

  ctx.restore();
}
