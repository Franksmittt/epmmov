import {
  AspectMode,
  STAGE_H,
  STAGE_W,
  clamp,
  easeInExpo,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  easeOutQuart,
  invLerp,
  lerp,
  lerpColor,
  smoothstep,
} from './timeline';
import {
  RUNVA13K_CYCLE_START,
  RUNVA13K_DEFAULT_ASSETS,
  RUNVA13K_DURATION,
  RUNVA13K_ENDCARD_START,
  RUNVA13K_HERO_START,
  RUNVA13K_INCLUDED_ITEMS,
  RUNVA13K_LOGO_START,
  RUNVA13K_MORPH_START,
  Runva13kCustomCopy,
  Runva13kCustomPhotos,
  Runva13kIncludedItem,
  Runva13kLayerFlags,
} from './runva13kTimeline';
import { renderRunvaLogoFrame } from './runvaLogoRenderer';
import { DEFAULT_RUNVA_LOGO_COPY, DEFAULT_RUNVA_LOGO_LAYERS } from './runvaLogoTimeline';
import { ensureWinchInLogoLoaded } from './winchinShared';

const FONT_DISPLAY = '"Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const FONT_DM = '"DM Sans", "Plus Jakarta Sans", -apple-system, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';

const ACCENT_YELLOW = '#F5E600';
const ACCENT_RED = '#C8102E';

// --- Easing & Math Helpers ---

function easeOutExpo(x: number): number {
  const t = clamp(x, 0, 1);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Exact Skyscanner Emphasised Easing cubic-bezier(0.38, 0.00, 0.04, 1.00)
 */
function emphasisedEase(x: number): number {
  const u = clamp(x, 0, 1);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const x1 = 0.38;
  const x2 = 0.04;
  let lo = 0;
  let hi = 1;
  let s = u;
  for (let i = 0; i < 16; i++) {
    const ms = 1 - s;
    const cx = 3 * ms * ms * s * x1 + 3 * ms * s * s * x2 + s * s * s;
    if (cx < u) lo = s;
    else hi = s;
    s = 0.5 * (lo + hi);
  }
  const ms = 1 - s;
  return 3 * ms * s * s + s * s * s;
}

/**
 * Steep 88% speed-graph ease-out (Dodge Charger landing punch)
 */
function speedGraph88(x: number): number {
  const u = clamp(x, 0, 1);
  return 1 - Math.pow(1 - u, 4.6);
}

function progress(t: number, t0: number, t1: number): number {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp((t - t0) / (t1 - t0), 0, 1);
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function lerpRgbTuple(
  a: [number, number, number],
  b: [number, number, number],
  u: number
): [number, number, number] {
  const k = clamp(u, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function rgbStr(c: [number, number, number], alpha = 1): string {
  return alpha >= 0.999 ? `rgb(${c[0]}, ${c[1]}, ${c[2]})` : `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;
}

// --- Built-in Real Product PNG Preloader ---

const defaultProductImgs: (HTMLImageElement | null)[] = [null, null, null, null, null];
let preloadStarted = false;

function ensureRunvaAssetsLoaded() {
  ensureWinchInLogoLoaded();
  if (preloadStarted || typeof Image === 'undefined') return;
  preloadStarted = true;

  const urls = [
    RUNVA13K_DEFAULT_ASSETS.heroWinch,
    RUNVA13K_DEFAULT_ASSETS.hook,
    RUNVA13K_DEFAULT_ASSETS.fairlead,
    RUNVA13K_DEFAULT_ASSETS.controlBox,
    RUNVA13K_DEFAULT_ASSETS.clutch,
  ];

  urls.forEach((src, idx) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      defaultProductImgs[idx] = img;
    };
    img.src = src;
  });
}

function resolveProductImg(
  slotIndex: number,
  customPhotos: Runva13kCustomPhotos
): HTMLImageElement | null {
  const custom = customPhotos[slotIndex];
  if (custom && custom.complete && custom.naturalWidth > 0) return custom;
  const builtin = defaultProductImgs[slotIndex];
  if (builtin && builtin.complete && builtin.naturalWidth > 0) return builtin;
  return null;
}

// --- Reusable Offscreen Buffers ---

const GLOW_SCALE = 0.5;
let glowCanvas: HTMLCanvasElement | null = null;
let glowCtx: CanvasRenderingContext2D | null = null;
let slitBuf: HTMLCanvasElement | null = null;
let sheenBuf: HTMLCanvasElement | null = null;

function getGlowBuffer(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (!glowCanvas) {
    glowCanvas = document.createElement('canvas');
    glowCanvas.width = Math.round(STAGE_W * GLOW_SCALE);
    glowCanvas.height = Math.round(STAGE_H * GLOW_SCALE);
    glowCtx = glowCanvas.getContext('2d')!;
  }
  return { canvas: glowCanvas, ctx: glowCtx! };
}

function ensureBuf(existing: HTMLCanvasElement | null, w: number, h: number): HTMLCanvasElement {
  const c = existing ?? document.createElement('canvas');
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return c;
}

// --- Vector & Typography Helpers ---

/**
 * Precision chamfered octagonal recovery reticle (inspired by Winch-In's
 * chamfered steel badge + machined winch hub — zero Gemini star resemblance).
 */
function drawWinchReticleMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotationRad: number,
  mode: 'stroke' | 'fill'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationRad);

  // Outer chamfered octagon
  const sides = 8;
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / 8;
    const px = Math.cos(a) * radius;
    const py = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  if (mode === 'fill') {
    // Punch clean circular winch-drum bore in the center via evenodd fill
    const boreR = radius * 0.44;
    ctx.moveTo(boreR, 0);
    ctx.arc(0, 0, boreR, 0, Math.PI * 2, true);
    ctx.fill('evenodd');

    // Precision center pin
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2, radius * 0.16), 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.stroke();

    // Inner circular hub ring
    const innerR = radius * 0.48;
    ctx.beginPath();
    ctx.arc(0, 0, innerR, 0, Math.PI * 2);
    ctx.stroke();

    // 4 cardinal machined indexing ticks
    const tickIn = radius * 0.62;
    const tickOut = radius * 0.94;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      ctx.moveTo(Math.cos(a) * tickIn, Math.sin(a) * tickIn);
      ctx.lineTo(Math.cos(a) * tickOut, Math.sin(a) * tickOut);
    }
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Precision laser/weld crosshair glint (+) with bright center core for typing sparks.
 */
function drawCrosshairSpark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotationRad: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationRad);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1.8, radius * 0.22);
  ctx.beginPath();
  ctx.moveTo(-radius, 0);
  ctx.lineTo(radius, 0);
  ctx.moveTo(0, -radius);
  ctx.lineTo(0, radius);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.2, radius * 0.34), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Minimalist magnifying glass search icon (○ + 45° handle) bridging the Act 03
 * search pill and the Act 04 stadium search bar.
 */
function drawSearchLensIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeColor: string,
  lineWidth: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const lensOffset = -radius * 0.18;
  const lensR = radius * 0.72;
  ctx.beginPath();
  ctx.arc(lensOffset, lensOffset, lensR, 0, Math.PI * 2);
  ctx.stroke();

  const hStart = lensOffset + lensR * 0.72;
  const hEnd = lensOffset + lensR * 1.46;
  ctx.beginPath();
  ctx.moveTo(hStart, hStart);
  ctx.lineTo(hEnd, hEnd);
  ctx.stroke();
  ctx.restore();
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

function drawTrackedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  trackingPx: number
) {
  if (!text) return;
  let totalW = 0;
  const widths: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const cw = ctx.measureText(text[i]).width;
    widths.push(cw);
    totalW += cw + (i < text.length - 1 ? trackingPx : 0);
  }
  let x = cx - totalW * 0.5;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], x, cy);
    x += widths[i] + trackingPx;
  }
}

function measureTrackedWidth(ctx: CanvasRenderingContext2D, text: string, trackingPx: number): number {
  if (!text) return 0;
  let totalW = 0;
  for (let i = 0; i < text.length; i++) {
    totalW += ctx.measureText(text[i]).width + (i < text.length - 1 ? trackingPx : 0);
  }
  return totalW;
}

// --- Prompt Box Perimeter Geometry (Canonical 720×1280 Aesthetic Therapy Box) ---

interface Point2D {
  x: number;
  y: number;
}

const BOX_W = 612;
const BOX_H = 114;
const BOX_R = 56;
const BOX_X = (STAGE_W - BOX_W) / 2;
const BOX_Y = (STAGE_H - BOX_H) / 2;
const BOX_CX = STAGE_W / 2;
const BOX_CY = STAGE_H / 2;

function buildRoundedRectPerimeter(x: number, y: number, w: number, h: number, r: number): Point2D[] {
  const pts: Point2D[] = [];
  const pushArc = (cx: number, cy: number, a0: number, a1: number) => {
    for (let i = 0; i <= 24; i++) {
      const a = lerp(a0, a1, i / 24);
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  };
  const pushLine = (x1: number, y1: number, x2: number, y2: number, steps: number) => {
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      pts.push({ x: lerp(x1, x2, u), y: lerp(y1, y2, u) });
    }
  };
  pushLine(x + r + 130, y + h, x + r, y + h, 18);
  pushArc(x + r, y + h - r, Math.PI / 2, Math.PI);
  pushLine(x, y + h - r, x, y + r, 24);
  pushArc(x + r, y + r, Math.PI, Math.PI * 1.5);
  pushLine(x + r, y, x + w - r, y, 56);
  pushArc(x + w - r, y + r, Math.PI * 1.5, Math.PI * 2);
  pushLine(x + w, y + r, x + w, y + h - r, 24);
  pushArc(x + w - r, y + h - r, 0, Math.PI / 2);
  pushLine(x + w - r, y + h, x + r + 130, y + h, 42);
  return pts;
}

const PERIMETER_POINTS = buildRoundedRectPerimeter(BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
const PERIMETER_CUM_LEN: number[] = [0];
for (let i = 1; i < PERIMETER_POINTS.length; i++) {
  PERIMETER_CUM_LEN.push(
    PERIMETER_CUM_LEN[i - 1] +
      Math.hypot(
        PERIMETER_POINTS[i].x - PERIMETER_POINTS[i - 1].x,
        PERIMETER_POINTS[i].y - PERIMETER_POINTS[i - 1].y
      )
  );
}
const TOTAL_PERIMETER_LEN = PERIMETER_CUM_LEN[PERIMETER_CUM_LEN.length - 1];

function samplePerimeter(sNorm: number): Point2D {
  const target = (((sNorm % 1) + 1) % 1) * TOTAL_PERIMETER_LEN;
  let lo = 0;
  let hi = PERIMETER_CUM_LEN.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (PERIMETER_CUM_LEN[mid] <= target) lo = mid;
    else hi = mid;
  }
  const segLen = PERIMETER_CUM_LEN[hi] - PERIMETER_CUM_LEN[lo];
  const frac = segLen > 1e-5 ? (target - PERIMETER_CUM_LEN[lo]) / segLen : 0;
  return {
    x: lerp(PERIMETER_POINTS[lo].x, PERIMETER_POINTS[hi].x, frac),
    y: lerp(PERIMETER_POINTS[lo].y, PERIMETER_POINTS[hi].y, frac),
  };
}

function drawPerimeterSubpath(ctx: CanvasRenderingContext2D, sStart: number, sEnd: number, steps = 84) {
  if (sEnd <= sStart) return;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = samplePerimeter(lerp(sStart, sEnd, i / steps));
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
}

// ============================================================================
// PART A (0.00s–7.45s): AUTHENTIC AESTHETIC THERAPY OPENING
// "Looking for a Winch?" -> Orbiting Pill -> Prompt Box "13000lbs?" -> Send ↑
// ============================================================================

function renderAct1Emblem(ctx: CanvasRenderingContext2D, t: number, layers: Runva13kLayerFlags) {
  if (t < 0 || t > 1.64) return;

  if (t < 0.62) {
    const u = invLerp(0.0, 0.62, t);
    const alpha = smoothstep(invLerp(0.0, 0.08, t));
    const x = lerp(608, 536, easeInOutCubic(u));
    const y = lerp(612, 608, u);
    const growth = 10 + 14 * u + 34 * easeInExpo(u);
    const rot = lerp(-0.22, 0.28, u);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowBlur = lerp(6, 22, easeInExpo(u));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = lerp(2.2, 4.4, u);
      drawWinchReticleMark(ctx, x, y, growth, rot, 'stroke');
      ctx.restore();
    }

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = lerp(1.8, 3.0, u);
    drawWinchReticleMark(ctx, x, y, growth, rot, 'stroke');
    ctx.restore();
    return;
  }

  if (t < 1.12) {
    const u = invLerp(0.62, 1.12, t);
    const flight = easeOutCubic(u);
    const inv = 1 - flight;
    const x = inv * inv * 536 + 2 * inv * flight * 340 + flight * flight * 118;
    const y = inv * inv * 608 + 2 * inv * flight * 516 + flight * flight * 512;
    const burstPop =
      t < 0.65
        ? lerp(50, 68, invLerp(0.62, 0.65, t))
        : lerp(68, 13, Math.pow(invLerp(0.65, 1.12, t), 0.52));
    const rot = lerp(0.28, 1.15, flight);

    let fillColor = '#FF1230';
    if (u < 0.14) fillColor = lerpColor('#FF1230', '#FF1464', invLerp(0.0, 0.14, u));
    else if (u < 0.3) fillColor = lerpColor('#FF1464', '#C81CFF', invLerp(0.14, 0.3, u));
    else if (u < 0.52) fillColor = lerpColor('#C81CFF', '#1E5BFF', invLerp(0.3, 0.52, u));
    else if (u < 0.68) fillColor = lerpColor('#1E5BFF', '#28C8FF', invLerp(0.52, 0.68, u));
    else fillColor = lerpColor('#28C8FF', '#24F260', invLerp(0.68, 0.92, u));

    ctx.save();
    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = fillColor;
      ctx.shadowBlur = lerp(42, 14, u);
      ctx.fillStyle = fillColor;
      ctx.globalAlpha = 0.65;
      drawWinchReticleMark(ctx, x, y, burstPop * 1.06, rot, 'fill');
      ctx.restore();
    }
    ctx.fillStyle = fillColor;
    drawWinchReticleMark(ctx, x, y, burstPop, rot, 'fill');
    ctx.restore();
    return;
  }

  const u = invLerp(1.12, 1.62, t);
  const fadeOut = 1 - smoothstep(invLerp(1.42, 1.62, t));
  ctx.save();
  ctx.globalAlpha = fadeOut * 0.85;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  drawWinchReticleMark(ctx, lerp(118, 134, u), lerp(512, 504, u), lerp(13, 10.5, u), 0.12, 'stroke');
  ctx.restore();
}

function renderAct2And3(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: Runva13kLayerFlags,
  copy: Runva13kCustomCopy
) {
  if (t < 1.02 || t > 4.2) return;

  let camScale = 1.0;
  let camRotDeg = 0;
  let camTx = 0;

  if (layers.cameraMotion) {
    if (t < 1.62) {
      camScale = 1.0;
    } else if (t < 2.52) {
      const u = easeInOutCubic(invLerp(1.62, 2.3, t));
      camRotDeg = lerp(0, -4.3, u);
      camScale = lerp(1.0, 1.13, u);
      camTx = lerp(0, -10, u);
    } else if (t < 2.86) {
      const u = easeInOutCubic(invLerp(2.52, 2.86, t));
      camRotDeg = lerp(-4.3, 5.4, u);
      camScale = lerp(1.13, 1.11, u);
      camTx = lerp(-10, 4, u);
    } else if (t < 3.55) {
      const u = easeOutCubic(invLerp(2.86, 3.55, t));
      camRotDeg = lerp(5.4, 0, u);
      camScale = lerp(1.11, 1.15, u);
      camTx = lerp(4, 0, u);
    } else {
      const u = invLerp(3.55, 4.18, t);
      camScale = lerp(1.15, 1.24, easeInExpo(u * 0.8));
      camTx = lerp(0, -14, easeInExpo(u * 0.7));
    }
  }

  ctx.save();
  ctx.translate(STAGE_W / 2 + camTx, STAGE_H / 2);
  ctx.rotate((camRotDeg * Math.PI) / 180);
  ctx.scale(camScale, camScale);
  ctx.translate(-STAGE_W / 2, -STAGE_H / 2);

  // Measure phrase & dynamically size for crisp mobile legibility beside the search pill
  const phrase = copy.introPhrase.trim() || 'Looking for a Winch?';
  let fontSize = 40;
  ctx.font = `500 ${fontSize}px ${FONT_DM}`;
  let totalTextW = ctx.measureText(phrase).width;
  const maxTextW = 426;
  if (totalTextW > maxTextW && totalTextW > 0) {
    fontSize = fontSize * (maxTextW / totalTextW);
    ctx.font = `500 ${fontSize}px ${FONT_DM}`;
    totalTextW = ctx.measureText(phrase).width;
  }

  const pillW = 92;
  const pillH = 46;
  const pillR = 23;
  const gapToPill = 20;
  const combinedW = totalTextW + gapToPill + pillW;

  const textStartBeforePill = STAGE_W / 2 - totalTextW / 2;
  const textStartWithPill = STAGE_W / 2 - combinedW / 2;
  const startX = lerp(textStartBeforePill, textStartWithPill, smoothstep(invLerp(2.5, 2.86, t)));
  const textY = 650;
  const pillCX = startX + totalTextW + gapToPill + pillW / 2;
  const pillCY = 638;

  const lineY = 674;
  const lineLeft = 72;
  const lineRight = 648;
  const lineW = lineRight - lineLeft;

  // 1. Minimalist Horizon Line & Dual-Tone Plasma Beam
  if (t >= 1.02 && t <= 2.62) {
    const baseFadeIn = smoothstep(invLerp(1.02, 1.26, t));
    const baseFadeOut = 1 - smoothstep(invLerp(2.38, 2.6, t));
    const lineAlpha = baseFadeIn * baseFadeOut;

    ctx.save();
    ctx.globalAlpha = lineAlpha * 0.75;
    ctx.strokeStyle = '#232B7A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lineLeft, lineY);
    ctx.lineTo(lineRight, lineY);
    ctx.stroke();
    ctx.restore();

    if (t >= 1.06 && t < 1.64) {
      const blink = 0.25 + 0.55 * Math.pow(Math.sin((t - 1.06) * Math.PI * 3.4), 2);
      ctx.save();
      ctx.globalAlpha = blink * baseFadeIn;
      ctx.strokeStyle = 'rgba(225, 232, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(textStartBeforePill - 4, lineY - 38);
      ctx.lineTo(textStartBeforePill - 4, lineY - 12);
      ctx.stroke();
      ctx.restore();
    }

    if (t >= 1.64 && t <= 2.58) {
      const beamAlpha =
        smoothstep(invLerp(1.64, 1.78, t)) * (1 - smoothstep(invLerp(2.26, 2.56, t)));
      const typeProg = clamp(invLerp(1.64, 2.28, t), 0, 1);
      const headX = lerp(textStartBeforePill, textStartBeforePill + totalTextW, easeOutCubic(typeProg));
      const redX = lerp(textStartBeforePill, textStartBeforePill + totalTextW * 0.45, typeProg);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (layers.outerBloom) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(lineLeft - 40, lineY - 6, lineW + 80, 130);
        ctx.clip();

        const redGlow = ctx.createRadialGradient(redX, lineY + 4, 2, redX, lineY + 14, 120);
        redGlow.addColorStop(0, `rgba(255, 58, 42, ${0.65 * beamAlpha})`);
        redGlow.addColorStop(0.45, `rgba(220, 38, 38, ${0.28 * beamAlpha})`);
        redGlow.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = redGlow;
        ctx.fillRect(lineLeft - 40, lineY - 10, lineW + 80, 140);

        const blueGlow = ctx.createRadialGradient(headX, lineY + 2, 4, headX, lineY + 24, 155);
        blueGlow.addColorStop(0, `rgba(110, 225, 255, ${0.72 * beamAlpha})`);
        blueGlow.addColorStop(0.32, `rgba(37, 99, 235, ${0.58 * beamAlpha})`);
        blueGlow.addColorStop(0.7, `rgba(29, 78, 216, ${0.18 * beamAlpha})`);
        blueGlow.addColorStop(1, 'rgba(29, 78, 216, 0)');
        ctx.fillStyle = blueGlow;
        ctx.fillRect(lineLeft - 40, lineY - 10, lineW + 80, 150);
        ctx.restore();
      }

      const lineGrad = ctx.createLinearGradient(lineLeft, lineY, lineRight, lineY);
      const redStop = clamp((redX - lineLeft) / lineW, 0.08, 0.65);
      const headStop = clamp((headX - lineLeft) / lineW, redStop + 0.08, 0.92);
      lineGrad.addColorStop(0, 'rgba(255, 60, 40, 0)');
      lineGrad.addColorStop(redStop, `rgba(255, 92, 68, ${0.88 * beamAlpha})`);
      lineGrad.addColorStop(headStop, `rgba(195, 244, 255, ${1.0 * beamAlpha})`);
      lineGrad.addColorStop(Math.min(1, headStop + 0.16), `rgba(56, 189, 248, ${0.42 * beamAlpha})`);
      lineGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');

      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lineLeft, lineY);
      ctx.lineTo(lineRight, lineY);
      ctx.stroke();

      if (layers.outerBloom) {
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. "Looking for a Winch?" Kinetic Typography with Electric Cyan Sparkle Echoes
  const typeStart = 1.64;
  const typeEnd = 2.28;
  const textFadeOut = 1 - smoothstep(invLerp(3.96, 4.16, t));

  ctx.save();
  ctx.font = `500 ${fontSize}px ${FONT_DM}`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  let activeTipX = startX;
  const charDur = (typeEnd - typeStart) / Math.max(1, phrase.length);

  if (t >= typeStart && textFadeOut > 0.001) {
    let cursorX = startX;
    for (let i = 0; i < phrase.length; i++) {
      const ch = phrase[i];
      const charAppear = typeStart + i * charDur;
      const w = ctx.measureText(ch).width;
      if (t >= charAppear) {
        const age = t - charAppear;
        const fresh = 1 - clamp(age / 0.16, 0, 1);

        if (fresh > 0 && layers.typingSpark && ch.trim() !== '') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fresh * textFadeOut;
          ctx.fillStyle = '#7DD3FC';
          ctx.shadowColor = '#00D4FF';
          ctx.shadowBlur = 16 * fresh;
          ctx.fillText(ch, cursorX, textY);

          const frameTick = Math.floor(t * 45);
          ctx.strokeStyle = `rgba(125, 226, 255, ${0.85 * fresh})`;
          ctx.lineWidth = 1.25;
          for (let s = 0; s < 3; s++) {
            const jx = (hash01(frameTick * 13 + i * 7 + s * 3) - 0.5) * 13 * fresh;
            const jy = (hash01(frameTick * 19 + i * 11 + s * 5) - 0.5) * 16 * fresh;
            const len = 7 + hash01(frameTick + s * 17) * 11;
            ctx.beginPath();
            ctx.moveTo(cursorX + w * 0.5 + jx, textY - 12 + jy);
            ctx.quadraticCurveTo(
              cursorX + w * 0.5 + jx * 1.4,
              textY - 16 + jy - len * 0.5,
              cursorX + w * 0.5 + jx * 0.6 + (s - 1) * 7,
              textY - 12 + jy - len
            );
            ctx.stroke();
          }
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = smoothstep(clamp(age / 0.045, 0, 1)) * textFadeOut;
        ctx.fillStyle =
          fresh > 0.45 && layers.typingSpark
            ? lerpColor('#F5F7FF', '#BAE6FD', fresh * 0.6)
            : '#F5F7FF';
        ctx.fillText(ch, cursorX, textY);
        ctx.restore();

        activeTipX = cursorX + w;
      }
      cursorX += w;
    }
  }
  ctx.restore();

  // 3. Precision Cyan Crosshair Spark diving into the Orbiting Search Pill
  if (t >= 1.64 && t <= 2.59 && layers.typingSpark) {
    let sx: number;
    let sy: number;
    let sr: number;
    let sAlpha = 1;

    if (t < 2.28) {
      sx = activeTipX + 6;
      sy = textY - 38 + Math.sin(t * 28) * 3;
      sr = 8.4 + Math.sin(t * 35) * 1.4;
      sAlpha = smoothstep(invLerp(1.64, 1.72, t));
    } else if (t < 2.48) {
      const u = easeOutCubic(invLerp(2.28, 2.48, t));
      sx = lerp(activeTipX + 6, pillCX - 20, u);
      sy = lerp(textY - 38, 560, u);
      sr = lerp(8.5, 11.8, u);
    } else {
      const u = easeInExpo(invLerp(2.48, 2.58, t));
      sx = lerp(pillCX - 20, pillCX, u);
      sy = lerp(560, pillCY, u);
      sr = lerp(11.8, 9.5, u);
      sAlpha = 1 - invLerp(2.55, 2.59, t);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(sAlpha, 0, 1);

    if (layers.outerBloom) {
      const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, sr * 3.8);
      halo.addColorStop(0, 'rgba(224, 247, 255, 0.95)');
      halo.addColorStop(0.32, 'rgba(56, 189, 248, 0.72)');
      halo.addColorStop(0.68, 'rgba(37, 99, 235, 0.25)');
      halo.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, sr * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    drawCrosshairSpark(ctx, sx, sy, sr, t * 1.8);
    ctx.restore();
  }

  // 4. Orbiting Crimson & Electric Blue Search Pill Button
  if (t >= 2.55 && t <= 4.18) {
    const popT = invLerp(2.55, 2.78, t);
    const pillScale = t < 2.78 ? easeOutBack(popT) : 1.0;
    const pillExitAlpha = 1 - smoothstep(invLerp(4.06, 4.18, t));
    const orbitAngle = (t - 2.55) * 4.35;

    ctx.save();
    ctx.translate(pillCX, pillCY);
    ctx.scale(pillScale, pillScale);
    ctx.globalAlpha = pillExitAlpha;

    if (t < 3.08 && layers.typingSpark) {
      const impU = invLerp(2.56, 3.05, t);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(96, 185, 255, ${(1 - impU) * 0.55})`;
      ctx.lineWidth = 1.4;
      traceRoundedRect(
        ctx,
        -pillW / 2 - impU * 14,
        -pillH / 2 - impU * 14,
        pillW + impU * 28,
        pillH + impU * 28,
        pillR + impU * 14
      );
      ctx.stroke();

      for (let m = 0; m < 10; m++) {
        const ang = -0.95 + (m - 5) * 0.22 + hash01(m * 11) * 0.15;
        const dist = 24 + impU * (28 + hash01(m * 23) * 26);
        const mAlpha = (1 - impU) * (0.4 + 0.6 * hash01(m * 31));
        ctx.fillStyle =
          m % 2 === 0 ? `rgba(186, 230, 253, ${mAlpha})` : `rgba(255, 130, 145, ${mAlpha})`;
        ctx.fillRect(Math.cos(ang) * dist * 1.45 - 1.2, Math.sin(ang) * dist - 1.2, 2.4, 2.4);
      }
      ctx.restore();
    }

    const makePillConic = (a = 1) => {
      const grad = ctx.createConicGradient(orbitAngle, 0, 0);
      grad.addColorStop(0.0, `rgba(255, 28, 48, ${a})`);
      grad.addColorStop(0.16, `rgba(255, 78, 88, ${a})`);
      grad.addColorStop(0.32, `rgba(16, 14, 28, ${0.25 * a})`);
      grad.addColorStop(0.5, `rgba(29, 98, 255, ${a})`);
      grad.addColorStop(0.66, `rgba(56, 189, 248, ${a})`);
      grad.addColorStop(0.84, `rgba(16, 14, 28, ${0.25 * a})`);
      grad.addColorStop(1.0, `rgba(255, 28, 48, ${a})`);
      return grad;
    };

    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(16px)';
      ctx.strokeStyle = makePillConic(0.95);
      ctx.lineWidth = 14;
      traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
      ctx.stroke();

      ctx.filter = 'blur(5px)';
      ctx.strokeStyle = makePillConic(1.0);
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#040407';
    traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
    ctx.fill();

    if (layers.coreRim) {
      const crispGrad = ctx.createConicGradient(orbitAngle, 0, 0);
      crispGrad.addColorStop(0.0, '#FF4D5E');
      crispGrad.addColorStop(0.14, '#FFA4AD');
      crispGrad.addColorStop(0.32, 'rgba(180, 185, 210, 0.22)');
      crispGrad.addColorStop(0.5, '#60A5FA');
      crispGrad.addColorStop(0.65, '#BAE6FD');
      crispGrad.addColorStop(0.84, 'rgba(180, 185, 210, 0.22)');
      crispGrad.addColorStop(1.0, '#FF4D5E');

      ctx.strokeStyle = crispGrad;
      ctx.lineWidth = 2.0;
      traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
      ctx.stroke();
    }

    const lensPulse = 10.2 + Math.sin((t - 2.55) * 4.5) * 0.65;
    drawSearchLensIcon(ctx, 0, 0, lensPulse, '#FFFFFF', 2.4);

    ctx.restore();
  }

  ctx.restore();
}

function renderAct4PromptBox(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: Runva13kLayerFlags,
  copy: Runva13kCustomCopy,
  _aspectMode: AspectMode
) {
  void _aspectMode;
  if (t < 4.14) return;

  let zoom = 1.0;
  let focusX = BOX_CX;
  let focusY = BOX_CY;
  let camRot = 0;

  if (layers.cameraMotion) {
    if (t < 4.46) {
      const u = smoothstep(invLerp(4.15, 4.46, t));
      zoom = lerp(2.28, 2.02, u);
      focusX = lerp(118, 168, u);
      focusY = lerp(668, 618, u);
      camRot = lerp(0.012, 0.004, u);
    } else if (t < 5.48) {
      const u = easeOutQuart(invLerp(4.46, 5.48, t));
      zoom = lerp(2.02, 1.0, u);
      focusX = lerp(168, BOX_CX, u);
      focusY = lerp(618, BOX_CY, u);
      camRot = lerp(0.004, 0, u);
    } else {
      zoom = 1.0 + Math.sin((t - 5.48) * 1.4) * 0.006;
    }
  }

  ctx.save();

  ctx.translate(STAGE_W / 2, STAGE_H / 2);
  ctx.rotate(camRot);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);

  const auraAlpha = smoothstep(invLerp(4.65, 5.42, t));
  const auraTheta = 1.65 + (t - 5.1) * 0.56;

  if (auraAlpha > 0.002 && layers.outerBloom) {
    const { canvas: gCanvas, ctx: gCtx } = getGlowBuffer();
    gCtx.setTransform(1, 0, 0, 1, 0, 0);
    gCtx.clearRect(0, 0, gCanvas.width, gCanvas.height);

    const buildSpectralGradient = (
      targetCtx: CanvasRenderingContext2D,
      alpha: number,
      bright = false
    ) => {
      const grad = targetCtx.createConicGradient(auraTheta, BOX_CX, BOX_CY);
      if (bright) {
        grad.addColorStop(0.0, `rgba(254, 240, 138, ${alpha})`);
        grad.addColorStop(0.14, `rgba(125, 211, 252, ${alpha})`);
        grad.addColorStop(0.32, `rgba(96, 165, 250, ${alpha})`);
        grad.addColorStop(0.5, `rgba(192, 132, 252, ${alpha})`);
        grad.addColorStop(0.66, `rgba(244, 114, 182, ${alpha})`);
        grad.addColorStop(0.8, `rgba(253, 186, 116, ${alpha})`);
        grad.addColorStop(0.92, `rgba(253, 224, 71, ${alpha})`);
        grad.addColorStop(1.0, `rgba(254, 240, 138, ${alpha})`);
      } else {
        grad.addColorStop(0.0, `rgba(250, 204, 21, ${alpha})`);
        grad.addColorStop(0.14, `rgba(56, 189, 248, ${alpha})`);
        grad.addColorStop(0.34, `rgba(37, 99, 235, ${alpha})`);
        grad.addColorStop(0.52, `rgba(147, 51, 234, ${alpha})`);
        grad.addColorStop(0.66, `rgba(217, 70, 239, ${alpha})`);
        grad.addColorStop(0.8, `rgba(249, 115, 22, ${alpha})`);
        grad.addColorStop(0.92, `rgba(234, 179, 8, ${alpha})`);
        grad.addColorStop(1.0, `rgba(250, 204, 21, ${alpha})`);
      }
      return grad;
    };

    gCtx.save();
    gCtx.scale(GLOW_SCALE, GLOW_SCALE);

    gCtx.filter = 'blur(27px)';
    gCtx.strokeStyle = `rgba(29, 78, 216, ${0.82 * auraAlpha})`;
    gCtx.lineWidth = 74;
    traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    gCtx.stroke();

    gCtx.globalCompositeOperation = 'lighter';
    gCtx.filter = 'blur(19px)';
    gCtx.strokeStyle = buildSpectralGradient(gCtx, 0.78 * auraAlpha, false);
    gCtx.lineWidth = 42;
    traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    gCtx.stroke();

    gCtx.filter = 'blur(7px)';
    gCtx.strokeStyle = buildSpectralGradient(gCtx, 0.95 * auraAlpha, true);
    gCtx.lineWidth = 14;
    traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    gCtx.stroke();
    gCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(gCanvas, 0, 0, STAGE_W, STAGE_H);
    ctx.restore();
  }

  // Jet-black interior search bar
  ctx.fillStyle = '#020204';
  traceRoundedRect(ctx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
  ctx.fill();

  // Macro corner trace sweep (4.15s–5.35s)
  if (t >= 4.15 && t <= 5.35) {
    const traceProg = invLerp(4.15, 5.2, t);
    const traceFadeOut = 1 - smoothstep(invLerp(4.85, 5.32, t));
    const sHead = lerp(0.02, 1.08, easeOutCubic(traceProg));
    const tailLen = lerp(0.14, 0.55, traceProg);
    const sTail = Math.max(0, sHead - tailLen);
    const pTail = samplePerimeter(sTail);
    const pHead = samplePerimeter(Math.min(1, sHead));

    const makeSweepGrad = (alpha: number, core = false) => {
      const g = ctx.createLinearGradient(pTail.x, pTail.y, pHead.x, pHead.y);
      if (core) {
        g.addColorStop(0, 'rgba(217, 70, 239, 0)');
        g.addColorStop(0.35, `rgba(240, 171, 252, ${0.85 * alpha})`);
        g.addColorStop(0.82, `rgba(255, 245, 255, ${alpha})`);
        g.addColorStop(1, `rgba(255, 138, 101, ${0.95 * alpha})`);
      } else {
        g.addColorStop(0, 'rgba(192, 38, 211, 0)');
        g.addColorStop(0.35, `rgba(232, 121, 249, ${0.85 * alpha})`);
        g.addColorStop(0.78, `rgba(255, 92, 198, ${0.95 * alpha})`);
        g.addColorStop(1, `rgba(255, 102, 66, ${0.9 * alpha})`);
      }
      return g;
    };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(22px)';
      ctx.strokeStyle = makeSweepGrad(traceFadeOut * 0.95, false);
      ctx.lineWidth = 22;
      drawPerimeterSubpath(ctx, sTail, Math.min(1, sHead), 90);
      ctx.stroke();

      ctx.filter = 'blur(7px)';
      ctx.strokeStyle = makeSweepGrad(traceFadeOut, true);
      ctx.lineWidth = 7;
      drawPerimeterSubpath(ctx, sTail, Math.min(1, sHead), 90);
      ctx.stroke();
      ctx.restore();
    }

    if (layers.coreRim) {
      ctx.strokeStyle = makeSweepGrad(traceFadeOut, true);
      ctx.lineWidth = 2.6;
      drawPerimeterSubpath(ctx, sTail, Math.min(1, sHead), 90);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp iridescent perimeter rim
  if (layers.coreRim && auraAlpha > 0.005) {
    ctx.save();
    const rimGrad = ctx.createConicGradient(auraTheta, BOX_CX, BOX_CY);
    rimGrad.addColorStop(0.0, `rgba(254, 249, 195, ${auraAlpha})`);
    rimGrad.addColorStop(0.14, `rgba(186, 230, 253, ${auraAlpha})`);
    rimGrad.addColorStop(0.32, `rgba(147, 197, 253, ${0.88 * auraAlpha})`);
    rimGrad.addColorStop(0.5, `rgba(216, 180, 254, ${0.95 * auraAlpha})`);
    rimGrad.addColorStop(0.66, `rgba(245, 208, 254, ${auraAlpha})`);
    rimGrad.addColorStop(0.8, `rgba(254, 215, 170, ${auraAlpha})`);
    rimGrad.addColorStop(1.0, `rgba(254, 249, 195, ${auraAlpha})`);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 2.4;
    traceRoundedRect(ctx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    ctx.stroke();
    ctx.restore();
  }

  // Sleek Search Bar Chrome: Left Search Lens Icon & Right Circular Send (↑) Button (zero bottom pills)
  const searchIconX = BOX_X + 48;
  const sendX = BOX_X + BOX_W - 50;
  const sendY = BOX_CY;
  const clickPress = progress(t, 7.18, 7.42);

  if (layers.uiChrome && t >= 4.8) {
    const lensA = smoothstep(invLerp(4.8, 5.14, t));
    const sendA = smoothstep(invLerp(5.28, 5.66, t));

    if (lensA > 0.005) {
      ctx.save();
      ctx.globalAlpha = lensA * 0.72;
      drawSearchLensIcon(ctx, searchIconX, BOX_CY, 13, '#E2E8F0', 2.7);
      ctx.restore();
    }

    if (sendA > 0.005) {
      ctx.save();
      ctx.globalAlpha = sendA;
      const btnScale = clickPress > 0 ? 1 - Math.sin(clickPress * Math.PI) * 0.18 : 1;
      ctx.translate(sendX, sendY);
      ctx.scale(btnScale, btnScale);

      if (clickPress > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255, 62, 78, ${(1 - clickPress) * 0.95})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 25 + clickPress * 48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const pressed = clickPress > 0.06;
      ctx.fillStyle = pressed ? '#E11D48' : '#F4F3EF';
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pressed ? '#FFFFFF' : '#0B0B0E';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 8.2);
      ctx.lineTo(0, -8.2);
      ctx.moveTo(-6.6, -1.8);
      ctx.lineTo(0, -8.6);
      ctx.lineTo(6.6, -1.8);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Main Typed Query: Large mobile-friendly "13000lbs?" with Cyan Plasma Spark
  const promptPhrase = copy.promptPhrase.trim() || '13000lbs?';
  const pTypeStart = 4.94;
  const pTypeEnd = 5.64;

  ctx.save();
  let promptFs = 44;
  ctx.font = `500 ${promptFs}px ${FONT_DM}`;
  const maxPromptW = BOX_W - 188;
  const measuredW = ctx.measureText(promptPhrase).width;
  if (measuredW > maxPromptW && measuredW > 0) {
    promptFs = promptFs * (maxPromptW / measuredW);
    ctx.font = `500 ${promptFs}px ${FONT_DM}`;
  }
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const promptStartX = BOX_X + 86;
  const promptY = BOX_CY + 1;

  let sparkX = promptStartX;
  const pCharDur = (pTypeEnd - pTypeStart) / Math.max(1, promptPhrase.length);

  if (t >= pTypeStart) {
    let cx = promptStartX;
    for (let i = 0; i < promptPhrase.length; i++) {
      const ch = promptPhrase[i];
      const appear = pTypeStart + i * pCharDur;
      const cw = ctx.measureText(ch).width;
      if (t >= appear) {
        const age = t - appear;
        const fresh = 1 - clamp(age / 0.16, 0, 1);

        if (fresh > 0 && layers.typingSpark && ch.trim() !== '') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = '#67E8F9';
          ctx.shadowColor = '#06B6D4';
          ctx.shadowBlur = 18 * fresh;
          ctx.globalAlpha = fresh;
          ctx.fillText(ch, cx, promptY);

          const tick = Math.floor(t * 42);
          ctx.strokeStyle = `rgba(165, 243, 252, ${0.85 * fresh})`;
          ctx.lineWidth = 1.4;
          for (let s = 0; s < 2; s++) {
            const jx = (hash01(tick * 11 + i * 5 + s * 9) - 0.5) * 12 * fresh;
            const jy = (hash01(tick * 17 + i * 3 + s * 7) - 0.5) * 18 * fresh;
            ctx.beginPath();
            ctx.moveTo(cx + cw * 0.5 + jx, promptY - 13 + jy);
            ctx.lineTo(cx + cw * 0.5 + jx + (s === 0 ? 5 : -5), promptY + 13 + jy);
            ctx.stroke();
          }
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = smoothstep(clamp(age / 0.045, 0, 1));
        ctx.fillStyle =
          fresh > 0.4 && layers.typingSpark
            ? lerpColor('#F8FAFC', '#CFFAFE', fresh * 0.65)
            : '#F8FAFC';
        ctx.fillText(ch, cx, promptY);
        ctx.restore();

        sparkX = cx + cw;
      }
      cx += cw;
    }

    if (layers.typingSpark && t <= 5.95) {
      const sAlpha =
        smoothstep(invLerp(4.94, 5.02, t)) * (1 - smoothstep(invLerp(5.64, 5.92, t)));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = sAlpha;
      const flare = ctx.createRadialGradient(sparkX, promptY, 1, sparkX, promptY, 34);
      flare.addColorStop(0, 'rgba(236, 254, 255, 1)');
      flare.addColorStop(0.28, 'rgba(34, 211, 238, 0.85)');
      flare.addColorStop(0.62, 'rgba(59, 130, 246, 0.3)');
      flare.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(sparkX, promptY, 34, 0, Math.PI * 2);
      ctx.fill();

      drawCrosshairSpark(ctx, sparkX, promptY, 9.6 + Math.sin(t * 32) * 1.4, t * 2.2);
      ctx.restore();
    }
  }
  ctx.restore();

  // Hollow Wireframe Cursor gliding across the search bar and clicking Send (↑) at 7.18s
  if (layers.wireframeCursor && t >= 4.74) {
    const cAlpha = smoothstep(invLerp(4.74, 4.95, t));
    let curX = 240;
    let curY = 668;
    let curRot = -0.22;

    if (t < 5.05) {
      const u = easeOutCubic(invLerp(4.74, 5.05, t));
      curX = lerp(240, 310, u);
      curY = lerp(678, 662, u);
    } else if (t < 6.05) {
      const u = easeInOutCubic(invLerp(5.05, 6.05, t));
      curX = lerp(310, 485, u);
      curY = lerp(662, 654, u) + Math.sin(u * Math.PI) * 9;
      curRot = lerp(-0.22, -0.14, u);
    } else {
      const u = easeInOutCubic(invLerp(6.05, 7.18, t));
      curX = lerp(485, sendX - 2, u);
      curY = lerp(654, sendY + 2, u);
      curRot = lerp(-0.14, -0.05, u);
    }

    ctx.save();
    ctx.globalAlpha = cAlpha;
    ctx.translate(curX, curY);
    ctx.rotate(curRot);
    ctx.scale(1.18, 1.18);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 22);
    ctx.lineTo(6.6, 16.2);
    ctx.lineTo(15, 17);
    ctx.closePath();
    ctx.fillStyle = '#020204';
    ctx.fill();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.94)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function renderAestheticStage(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: Runva13kLayerFlags,
  copy: Runva13kCustomCopy,
  aspectMode: AspectMode
) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  renderAct1Emblem(ctx, t, layers);
  renderAct2And3(ctx, t, layers, copy);
  renderAct4PromptBox(ctx, t, layers, copy, aspectMode);
}

// ============================================================================
// PHYSICAL CENTER-SLIT SPLIT HELPER (Horizontal or Vertical Doors)
// ============================================================================

function renderCenterSplitReveal(
  ctx: CanvasRenderingContext2D,
  splitP: number,
  direction: 'horizontal' | 'vertical',
  drawUnder: (c: CanvasRenderingContext2D) => void,
  drawOver: (c: CanvasRenderingContext2D) => void,
  enabled: boolean
) {
  if (!enabled) {
    if (splitP < 0.5) drawOver(ctx);
    else drawUnder(ctx);
    return;
  }

  const eased = easeInOutCubic(clamp(splitP, 0, 1));
  if (eased <= 0.001) {
    drawOver(ctx);
    return;
  }
  if (eased >= 0.999) {
    drawUnder(ctx);
    return;
  }

  drawUnder(ctx);

  slitBuf = ensureBuf(slitBuf, STAGE_W, STAGE_H);
  const sctx = slitBuf.getContext('2d');
  if (!sctx) return;
  sctx.clearRect(0, 0, STAGE_W, STAGE_H);
  drawOver(sctx);

  const shadowA = 0.36 * (1 - eased * 0.45);

  if (direction === 'horizontal') {
    const halfH = STAGE_H * 0.5;
    const openDist = eased * (halfH + 4);
    const topY = halfH - openDist;
    const botY = halfH + openDist;
    const shH = 34;

    if (topY > 0) {
      const sh = ctx.createLinearGradient(0, topY, 0, topY + shH);
      sh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
      sh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(0, topY, STAGE_W, shH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, STAGE_W, topY);
      ctx.clip();
      ctx.drawImage(slitBuf, 0, -openDist);
      ctx.restore();
    }
    if (botY < STAGE_H) {
      const sh = ctx.createLinearGradient(0, botY, 0, botY - shH);
      sh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
      sh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(0, botY - shH, STAGE_W, shH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, botY, STAGE_W, STAGE_H - botY);
      ctx.clip();
      ctx.drawImage(slitBuf, 0, openDist);
      ctx.restore();
    }
  } else {
    const halfW = STAGE_W * 0.5;
    const openDist = eased * (halfW + 4);
    const leftX = halfW - openDist;
    const rightX = halfW + openDist;
    const shW = 28;

    if (leftX > 0) {
      const sh = ctx.createLinearGradient(leftX, 0, leftX + shW, 0);
      sh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
      sh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(leftX, 0, shW, STAGE_H);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, leftX, STAGE_H);
      ctx.clip();
      ctx.drawImage(slitBuf, -openDist, 0);
      ctx.restore();
    }
    if (rightX < STAGE_W) {
      const sh = ctx.createLinearGradient(rightX, 0, rightX - shW, 0);
      sh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
      sh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(rightX - shW, 0, shW, STAGE_H);

      ctx.save();
      ctx.beginPath();
      ctx.rect(rightX, 0, STAGE_W - rightX, STAGE_H);
      ctx.clip();
      ctx.drawImage(slitBuf, openDist, 0);
      ctx.restore();
    }
  }
}

// ============================================================================
// PART B (7.45s–11.20s): HERO WINCH REVEAL — RUNVA ADVENTURE 13,000LBS
// ============================================================================

function drawStudioFloorShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  opacity: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));

  // Wide soft ambient occlusion shadow
  const g1 = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  g1.addColorStop(0, `rgba(0, 0, 0, ${opacity * 0.42})`);
  g1.addColorStop(0.55, `rgba(0, 0, 0, ${opacity * 0.18})`);
  g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g1;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();

  // Tight grounded contact shadow
  const g2 = ctx.createRadialGradient(0, 0, 2, 0, 0, rx * 0.62);
  g2.addColorStop(0, `rgba(0, 0, 0, ${opacity * 0.56})`);
  g2.addColorStop(0.65, `rgba(0, 0, 0, ${opacity * 0.16})`);
  g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 0.62, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function renderHeroWinchScene(
  ctx: CanvasRenderingContext2D,
  localT: number,
  layers: Runva13kLayerFlags,
  copy: Runva13kCustomCopy,
  customPhotos: Runva13kCustomPhotos
) {
  const heroDur = RUNVA13K_CYCLE_START - RUNVA13K_HERO_START;

  // Clean architectural warm chalk studio cyclorama (#F4F3EF)
  const bgGrad = ctx.createRadialGradient(STAGE_W * 0.5, 580, 60, STAGE_W * 0.5, 640, 860);
  bgGrad.addColorStop(0, '#FFFFFF');
  bgGrad.addColorStop(0.58, '#F4F3EF');
  bgGrad.addColorStop(1, '#E6E3DA');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Subtle architectural floor horizon gradient below y = 780
  const floorGrad = ctx.createLinearGradient(0, 770, 0, STAGE_H);
  floorGrad.addColorStop(0, 'rgba(11, 11, 14, 0)');
  floorGrad.addColorStop(0.42, 'rgba(11, 11, 14, 0.032)');
  floorGrad.addColorStop(1, 'rgba(11, 11, 14, 0.075)');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 770, STAGE_W, STAGE_H - 770);

  // Top editorial lockup (bold, minimal, mobile-legible)
  const kickP = easeOutCubic(progress(localT, 0.12, 0.54));
  ctx.save();
  ctx.globalAlpha = kickP * 0.72;
  ctx.font = `700 24px ${FONT_MONO}`;
  ctx.fillStyle = '#27272A';
  drawTrackedCenteredText(
    ctx,
    'RUNVA ADVENTURE',
    STAGE_W / 2,
    176 + (1 - kickP) * 14,
    2.6
  );
  ctx.restore();

  // Bold tight-tracked "13,000 LBS" masked slide-up
  const titleText = (copy.heroTitle.trim() || '13,000 LBS').toUpperCase();
  const titleP = easeOutExpo(progress(localT, 0.16, 0.72));
  ctx.save();
  let titleFs = 110;
  ctx.font = `800 ${titleFs}px ${FONT_DISPLAY}`;
  let tracking = -titleFs * 0.035;
  const tw = measureTrackedWidth(ctx, titleText, tracking);
  if (tw > 636 && tw > 0) {
    titleFs = titleFs * (636 / tw);
    tracking = -titleFs * 0.035;
    ctx.font = `800 ${titleFs}px ${FONT_DISPLAY}`;
  }
  const titleY = 268;
  ctx.beginPath();
  ctx.rect(0, titleY - titleFs * 0.62, STAGE_W, titleFs * 1.24);
  ctx.clip();
  ctx.globalAlpha = clamp(titleP * 1.35, 0, 1);
  ctx.fillStyle = '#0B0B0E';
  drawTrackedCenteredText(ctx, titleText, STAGE_W / 2, titleY + (1 - titleP) * titleFs * 0.85, tracking);
  ctx.restore();

  // Crisp crimson accent subline ("5,897 KG · IP67")
  const subText = (copy.heroSubline.trim() || '5,897 KG  ·  IP67').toUpperCase();
  const subP = easeOutCubic(progress(localT, 0.34, 0.78));
  ctx.save();
  ctx.globalAlpha = subP;
  let subFs = 28;
  ctx.font = `700 ${subFs}px ${FONT_MONO}`;
  const sw = measureTrackedWidth(ctx, subText, 2.0);
  if (sw > 636 && sw > 0) {
    subFs = subFs * (636 / sw);
    ctx.font = `700 ${subFs}px ${FONT_MONO}`;
  }
  ctx.fillStyle = ACCENT_RED;
  drawTrackedCenteredText(ctx, subText, STAGE_W / 2, 356 + (1 - subP) * 14, 2.0);
  ctx.restore();

  // Hero Winch Real Transparent Cutout PNG with 88% speed-graph landing + slow cinema push-in
  const heroImg = resolveProductImg(0, customPhotos);
  const landP = speedGraph88(progress(localT, 0.08, 0.88));
  const holdFrac = clamp(localT / Math.max(0.1, heroDur), 0, 1);
  const breatheScale = layers.cameraMotion ? lerp(1.0, 1.055, easeOutCubic(holdFrac)) : 1.0;
  const heroScale = lerp(0.9, 1.0, landP) * breatheScale;
  const heroDropY = lerp(92, 0, landP);
  const heroAlpha = smoothstep(progress(localT, 0.05, 0.34));
  const heroCY = 642;

  if (layers.studioShadows) {
    drawStudioFloorShadow(
      ctx,
      STAGE_W / 2,
      798,
      lerp(225, 302, landP) * (0.96 + 0.04 * breatheScale),
      32,
      heroAlpha * 0.88
    );
  }

  if (heroImg) {
    const iw = heroImg.naturalWidth || 1174;
    const ih = heroImg.naturalHeight || 538;
    const fit = Math.min(660 / iw, 354 / ih);
    const dw = iw * fit;
    const dh = ih * fit;

    ctx.save();
    ctx.globalAlpha = heroAlpha;
    ctx.translate(STAGE_W / 2, heroCY + heroDropY);
    ctx.scale(heroScale, heroScale);
    ctx.drawImage(heroImg, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }

  // Clean, uncluttered bottom lockup sized for mobile phones
  const specP = easeOutCubic(progress(localT, 0.5, 0.98));
  const ruleW = lerp(0, 520, easeOutExpo(progress(localT, 0.42, 0.9)));
  const ruleY = 944;

  ctx.save();
  ctx.fillStyle = 'rgba(11, 11, 14, 0.16)';
  ctx.fillRect(STAGE_W / 2 - ruleW / 2, ruleY, ruleW, 1.5);

  ctx.globalAlpha = specP;
  ctx.font = `800 34px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#0B0B0E';
  drawTrackedCenteredText(
    ctx,
    '12V  ·  SYNTHETIC ROPE',
    STAGE_W / 2,
    ruleY + 62 + (1 - specP) * 14,
    0.8
  );

  const warP = smoothstep(progress(localT, 0.66, 1.12));
  ctx.globalAlpha = warP * 0.68;
  ctx.font = `700 22px ${FONT_MONO}`;
  ctx.fillStyle = '#3F3F46';
  drawTrackedCenteredText(
    ctx,
    'LIFETIME MECH. WARRANTY',
    STAGE_W / 2,
    ruleY + 120 + (1 - warP) * 10,
    1.8
  );
  ctx.restore();
}

// ============================================================================
// PART C (11.20s–18.60s): "WHAT'S INCLUDED" — 4-PART STUDIO SHOWCASE CYCLE
// Uses ALL 4 real transparent cutout PNGs with Emphasised Easing & matte studio crossfades
// ============================================================================

function getIncludedBackdropRgb(t: number): [number, number, number] {
  const items = RUNVA13K_INCLUDED_ITEMS;
  const xfade = 0.44;
  for (let i = 0; i < items.length; i++) {
    const cur = items[i];
    if (i < items.length - 1) {
      const next = items[i + 1];
      if (t >= cur.end - xfade * 0.5 && t <= cur.end + xfade * 0.5) {
        const u = invLerp(cur.end - xfade * 0.5, cur.end + xfade * 0.5, t);
        return lerpRgbTuple(cur.bgRgb, next.bgRgb, smoothstep(u));
      }
    }
    if (t < cur.end) return cur.bgRgb;
  }
  return items[items.length - 1].bgRgb;
}

function getIncludedDarkMix(t: number): number {
  const items = RUNVA13K_INCLUDED_ITEMS;
  const xfade = 0.44;
  for (let i = 0; i < items.length; i++) {
    const cur = items[i];
    if (i < items.length - 1) {
      const next = items[i + 1];
      if (t >= cur.end - xfade * 0.5 && t <= cur.end + xfade * 0.5) {
        const u = smoothstep(invLerp(cur.end - xfade * 0.5, cur.end + xfade * 0.5, t));
        return lerp(cur.isDark ? 1 : 0, next.isDark ? 1 : 0, u);
      }
    }
    if (t < cur.end) return cur.isDark ? 1 : 0;
  }
  return items[items.length - 1].isDark ? 1 : 0;
}

function drawIncludedProductCutout(
  ctx: CanvasRenderingContext2D,
  item: Runva13kIncludedItem,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  scale: number,
  rotRad: number,
  alpha: number,
  layers: Runva13kLayerFlags
) {
  if (alpha <= 0.002) return;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  if (item.framedMacro) {
    // Sleek architectural rounded macro loupe frame floating cleanly on the light stone gallery backdrop
    const frameS = 446;
    const frameR = 40;

    if (layers.studioShadows) {
      drawStudioFloorShadow(ctx, cx, cy + frameS * 0.5 + 34, 212, 24, alpha * 0.72);
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotRad);
    ctx.scale(scale, scale);

    // Crisp elevated card shadow on bright studio backdrop
    if (layers.studioShadows) {
      ctx.save();
      ctx.shadowColor = 'rgba(11, 11, 14, 0.22)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 14;
      traceRoundedRect(ctx, -frameS / 2, -frameS / 2, frameS, frameS, frameR);
      ctx.fillStyle = '#0D0E12';
      ctx.fill();
      ctx.restore();
    } else {
      traceRoundedRect(ctx, -frameS / 2, -frameS / 2, frameS, frameS, frameR);
      ctx.fillStyle = '#0D0E12';
      ctx.fill();
    }

    // Clip macro clutch image cleanly inside rounded squircle
    ctx.save();
    traceRoundedRect(ctx, -frameS / 2, -frameS / 2, frameS, frameS, frameR);
    ctx.clip();
    if (img) {
      const iw = img.naturalWidth || 694;
      const ih = img.naturalHeight || 687;
      const cover = Math.max(frameS / iw, frameS / ih) * 1.03;
      const dw = iw * cover;
      const dh = ih * cover;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    }
    ctx.restore();

    // Crisp hairline metallic loupe bezel tailored for bright studio backdrop
    traceRoundedRect(ctx, -frameS / 2, -frameS / 2, frameS, frameS, frameR);
    ctx.strokeStyle = 'rgba(11, 11, 14, 0.22)';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    ctx.restore();
    ctx.restore();
    return;
  }

  // Standard floating studio cutout (Hook, Fairlead, Control Box)
  const boxSpecs: Record<number, { maxW: number; maxH: number; shadowRx: number; shadowDy: number }> = {
    0: { maxW: 486, maxH: 336, shadowRx: 215, shadowDy: 190 }, // Billet Safety Hook
    1: { maxW: 590, maxH: 230, shadowRx: 268, shadowDy: 136 }, // CNC Hawse Fairlead
    2: { maxW: 454, maxH: 392, shadowRx: 210, shadowDy: 204 }, // IP67 Control Box
  };
  const spec = boxSpecs[item.index] ?? { maxW: 480, maxH: 340, shadowRx: 215, shadowDy: 185 };

  // On dark slate backdrop (#1B1D22), cast a subtle studio rim spotlight behind the black IP67 box
  if (item.isDark && layers.outerBloom) {
    const rim = ctx.createRadialGradient(cx, cy - 10, 40, cx, cy, 310);
    rim.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    rim.addColorStop(0.55, 'rgba(239, 68, 68, 0.065)');
    rim.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rim;
    ctx.fillRect(cx - 320, cy - 320, 640, 640);
  }

  if (layers.studioShadows) {
    drawStudioFloorShadow(
      ctx,
      cx,
      cy + spec.shadowDy,
      spec.shadowRx * (0.94 + 0.06 * scale),
      26,
      alpha * (item.isDark ? 0.95 : 0.78)
    );
  }

  if (img) {
    const iw = img.naturalWidth || 800;
    const ih = img.naturalHeight || 500;
    const fit = Math.min(spec.maxW / iw, spec.maxH / ih);
    const dw = iw * fit;
    const dh = ih * fit;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotRad);
    ctx.scale(scale, scale);
    ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }

  ctx.restore();
}

function renderIncludedCycleScene(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: Runva13kLayerFlags,
  customPhotos: Runva13kCustomPhotos
) {
  const items = RUNVA13K_INCLUDED_ITEMS;
  const bgRgb = getIncludedBackdropRgb(t);
  const darkMix = getIncludedDarkMix(t);

  // Matte studio backdrop with subtle softbox tonal vignette
  ctx.fillStyle = rgbStr(bgRgb);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  const softbox = ctx.createRadialGradient(STAGE_W * 0.5, 500, 40, STAGE_W * 0.5, 560, 740);
  if (darkMix > 0.5) {
    softbox.addColorStop(0, `rgba(255, 255, 255, ${0.06 * darkMix})`);
    softbox.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
  } else {
    softbox.addColorStop(0, `rgba(255, 255, 255, ${0.42 * (1 - darkMix)})`);
    softbox.addColorStop(1, 'rgba(0, 0, 0, 0.04)');
  }
  ctx.fillStyle = softbox;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Determine active item index
  let activeIdx = items.length - 1;
  for (let i = 0; i < items.length; i++) {
    if (t < items[i].end) {
      activeIdx = i;
      break;
    }
  }
  const activeItem = items[activeIdx];
  const inkRgb = lerpRgbTuple([11, 11, 14], [244, 243, 239], darkMix);
  const mutedRgb = lerpRgbTuple([82, 82, 91], [161, 161, 170], darkMix);

  // Persistent Architectural Header Bar ("WHAT'S INCLUDED" + "01 / 04") — mobile-sized
  const headerY = 136;
  ctx.save();
  ctx.font = `700 24px ${FONT_MONO}`;
  ctx.fillStyle = rgbStr(inkRgb, 0.9);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("WHAT'S INCLUDED", 56, headerY);

  ctx.textAlign = 'right';
  ctx.fillStyle = rgbStr(mutedRgb, 0.92);
  ctx.fillText(activeItem.code, STAGE_W - 56, headerY);

  ctx.fillStyle = rgbStr(inkRgb, 0.16);
  ctx.fillRect(56, headerY + 34, STAGE_W - 112, 1.5);
  ctx.restore();

  // Render gliding products (supports overlapping Emphasised-Easing exit & entrance!)
  const transDur = 0.5;
  const stageCY = 528;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const img = resolveProductImg(item.slotIndex, customPhotos);
    const localT = t - item.start;
    const itemDur = item.end - item.start;

    // Visible window: from item.start to item.end + transDur * 0.72
    if (localT < -0.02 || localT > itemDur + transDur * 0.75) continue;

    let xOff = 0;
    let rot = 0;
    let scale = 1.0;
    let alpha = 1.0;

    if (localT < transDur) {
      // Enter glide with Skyscanner Emphasised Easing
      const p = emphasisedEase(invLerp(0, transDur, localT));
      if (i === 0) {
        // First item settles vertically out of the vertical center-slit split
        xOff = 0;
        scale = lerp(0.92, 1.0, p);
        alpha = smoothstep(invLerp(0, 0.22, localT));
      } else {
        xOff = lerp(660, 0, p);
        rot = lerp(0.08, 0, p);
        scale = lerp(0.9, 1.0, p);
        alpha = smoothstep(invLerp(0, 0.18, localT));
      }
    } else if (localT > itemDur) {
      // Exit glide cleanly off to the left while next item arrives
      const p = emphasisedEase(invLerp(itemDur, itemDur + transDur * 0.72, localT));
      xOff = lerp(0, -660, p);
      rot = lerp(0, -0.08, p);
      scale = lerp(1.0, 0.92, p);
      alpha = 1 - smoothstep(invLerp(itemDur + transDur * 0.18, itemDur + transDur * 0.72, localT));
    }

    // Subtle cinema breathing scale during hold
    const holdU = clamp(localT / Math.max(0.1, itemDur), 0, 1);
    const breathe = layers.cameraMotion ? lerp(1.0, 1.045, easeOutCubic(holdU)) : 1.0;

    drawIncludedProductCutout(
      ctx,
      item,
      img,
      STAGE_W / 2 + xOff,
      stageCY,
      scale * breathe,
      rot,
      alpha,
      layers
    );
  }

  // Clean 2-Line Mobile-Sized Component Caption (zero verbose clutter)
  const itemLocalT = Math.max(0, t - activeItem.start);
  const itemDur = activeItem.end - activeItem.start;
  const captionIn = easeOutExpo(progress(itemLocalT, 0.08, 0.5));
  const captionOut =
    activeIdx < items.length - 1
      ? 1 - smoothstep(progress(itemLocalT, itemDur - 0.18, itemDur))
      : 1;
  const capAlpha = clamp(captionIn * 1.3, 0, 1) * captionOut;

  ctx.save();
  // Accent eyebrow (e.g. "16,000 LB RATED")
  ctx.globalAlpha = capAlpha;
  ctx.font = `700 26px ${FONT_MONO}`;
  ctx.fillStyle = activeItem.accentHex;
  drawTrackedCenteredText(
    ctx,
    activeItem.subtitle,
    STAGE_W / 2,
    858 + (1 - captionIn) * 14,
    2.2
  );

  // Tight-tracked display component title
  const titleY = 928;
  let titleFs = 60;
  ctx.font = `800 ${titleFs}px ${FONT_DISPLAY}`;
  let tr = -titleFs * 0.028;
  const tw = measureTrackedWidth(ctx, activeItem.title, tr);
  if (tw > 630 && tw > 0) {
    titleFs = titleFs * (630 / tw);
    tr = -titleFs * 0.028;
    ctx.font = `800 ${titleFs}px ${FONT_DISPLAY}`;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, titleY - titleFs * 0.65, STAGE_W, titleFs * 1.3);
  ctx.clip();
  ctx.fillStyle = rgbStr(inkRgb);
  drawTrackedCenteredText(
    ctx,
    activeItem.title,
    STAGE_W / 2,
    titleY + (1 - captionIn) * titleFs * 0.85,
    tr
  );
  ctx.restore();
  ctx.restore();

  // Oxygo-inspired 4-dot matte studio swatch progress bar
  const dotY = 1084;
  const dotSpacing = 52;
  const dotStartX = STAGE_W / 2 - ((items.length - 1) * dotSpacing) / 2;

  items.forEach((it, idx) => {
    const dx = dotStartX + idx * dotSpacing;
    const isActive = idx === activeIdx;

    ctx.save();
    if (layers.studioShadows) {
      ctx.shadowColor = darkMix > 0.5 ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
    }
    ctx.fillStyle = it.bgHex;
    ctx.beginPath();
    ctx.arc(dx, dotY, isActive ? 14 : 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = isActive
      ? it.accentHex === '#18181B' && darkMix > 0.5
        ? '#FFFFFF'
        : it.accentHex
      : rgbStr(inkRgb, 0.24);
    ctx.lineWidth = isActive ? 2.8 : 1.4;
    ctx.stroke();
    ctx.restore();
  });
}

// ============================================================================
// PART D (18.60s–23.60s): RUNVA KINETIC LOGO REVEAL (WEAVE + ARDV ENGINE)
// PART E (23.60s–24.66s): WEAVE REVERSE COLLAPSE -> 7-BLADE CENTER-OUT WIPE
// PART F (24.18s–27.60s): FLAT LIGHT "AVAILABLE AT" WINCH-IN ENDCARD & CONTACT
// ============================================================================

function renderWinchInLightEndcard(
  ctx: CanvasRenderingContext2D,
  localT: number,
  layers: Runva13kLayerFlags,
  copy: Runva13kCustomCopy
) {
  // Pure flat architectural warm-chalk background (ZERO radial gradient behind logo!)
  ctx.fillStyle = '#F4F3EF';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  const settle = layers.cameraMotion ? lerp(1.04, 1.0, easeOutExpo(progress(localT, 0.08, 0.72))) : 1;

  ctx.save();
  ctx.translate(STAGE_W / 2, STAGE_H / 2);
  ctx.scale(settle, settle);

  // 1. "AVAILABLE AT" Architectural Eyebrow (clipped slide-up right above the badge)
  const availP = easeOutExpo(progress(localT, 0.14, 0.62));
  const availY = -362;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-320, availY - 26, 640, 52);
  ctx.clip();
  ctx.globalAlpha = clamp(availP * 1.25, 0, 1);
  ctx.font = `700 24px ${FONT_MONO}`;
  ctx.fillStyle = '#52525B';
  drawTrackedCenteredText(ctx, 'AVAILABLE AT', 0, availY + (1 - availP) * 32, 4.4);
  ctx.restore();

  // 2. Official Winch-In Steel Badge PNG — crisp clean reveal emerging from the bounce portal
  const logoImg = ensureWinchInLogoLoaded();
  const badgeW = 556;
  const badgeH = logoImg
    ? Math.round(badgeW * (logoImg.naturalHeight / Math.max(1, logoImg.naturalWidth)))
    : 254;
  const badgeTopY = -304;
  const badgeScale = lerp(0.84, 1.0, easeOutBack(progress(localT, 0.04, 0.56)));
  const badgeAlpha = smoothstep(progress(localT, 0.02, 0.28));

  ctx.save();
  ctx.translate(0, badgeTopY + badgeH * 0.5);
  ctx.scale(badgeScale, badgeScale);
  ctx.globalAlpha = badgeAlpha;

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    // Subtle clean contact shadow ONLY (no radial background glow!)
    if (layers.studioShadows) {
      ctx.save();
      ctx.shadowColor = 'rgba(11, 11, 14, 0.14)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 9;
      ctx.drawImage(logoImg, -badgeW / 2, -badgeH / 2, badgeW, badgeH);
      ctx.restore();
    } else {
      ctx.drawImage(logoImg, -badgeW / 2, -badgeH / 2, badgeW, badgeH);
    }

    // Crisp metallic diagonal sheen sweep across steel bezel (0.48s–1.55s)
    const sweepP = progress(localT, 0.48, 1.55);
    if (sweepP > 0.01 && sweepP < 0.99) {
      sheenBuf = ensureBuf(sheenBuf, badgeW, badgeH);
      const sctx = sheenBuf.getContext('2d');
      if (sctx) {
        sctx.clearRect(0, 0, badgeW, badgeH);
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(logoImg, 0, 0, badgeW, badgeH);
        sctx.globalCompositeOperation = 'source-in';
        const sx = lerp(-badgeW * 0.35, badgeW * 1.35, sweepP);
        const sg = sctx.createLinearGradient(sx - badgeW * 0.18, 0, sx + badgeW * 0.18, badgeH);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.82)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        sctx.fillStyle = sg;
        sctx.fillRect(0, 0, badgeW, badgeH);
        sctx.globalCompositeOperation = 'source-over';

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.42 * badgeAlpha;
        ctx.drawImage(sheenBuf, -badgeW / 2, -badgeH / 2, badgeW, badgeH);
        ctx.restore();
      }
    }
  } else {
    ctx.font = `900 80px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#0B0B0E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WINCH-IN', 0, 0);
  }
  ctx.restore();

  // 3. ARDV-style center-out dark architectural hairline rule
  const divY = badgeTopY + badgeH + 38;
  const barW = lerp(0, 460, easeOutExpo(progress(localT, 0.24, 0.72)));
  ctx.fillStyle = 'rgba(11, 11, 14, 0.16)';
  ctx.fillRect(-barW / 2, divY, barW, 1.5);

  // 4. Product & Bold Mobile-First Price Lockup (high-contrast obsidian on chalk)
  const infoP = easeOutCubic(progress(localT, 0.32, 0.76));
  ctx.save();
  ctx.globalAlpha = infoP;
  ctx.font = `700 24px ${FONT_MONO}`;
  ctx.fillStyle = ACCENT_RED;
  drawTrackedCenteredText(
    ctx,
    'RUNVA ADVENTURE  ·  13,000 LBS',
    0,
    divY + 46 + (1 - infoP) * 12,
    2.2
  );

  const priceText = copy.priceText.trim() || 'R15,995';
  ctx.font = `800 88px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#0B0B0E';
  drawTrackedCenteredText(ctx, priceText, 0, divY + 128 + (1 - infoP) * 16, -2.4);
  ctx.restore();

  // 5. Oxygo-inspired Circle-to-Pill CTA (Obsidian pill + Winch-In Yellow URL for razor contrast on light)
  const pillAppear = easeOutCubic(progress(localT, 0.44, 0.66));
  const pillExpand = emphasisedEase(progress(localT, 0.6, 1.12));
  if (pillAppear > 0.01) {
    const ctaText = (copy.ctaUrl.trim() || 'WINCH-IN.CO.ZA').toUpperCase();
    const pillH = 74;
    const pillW = lerp(pillH, 438, pillExpand);
    const pillY = divY + 226;

    ctx.save();
    ctx.globalAlpha = pillAppear;
    if (layers.studioShadows) {
      ctx.shadowColor = 'rgba(11, 11, 14, 0.18)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 7;
    }
    ctx.fillStyle = '#0B0B0E';
    traceRoundedRect(ctx, -pillW / 2, pillY - pillH / 2, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    const ctaTextA = smoothstep(progress(localT, 0.8, 1.1));
    if (ctaTextA > 0.01) {
      ctx.globalAlpha = ctaTextA;
      let ctaFs = 28;
      ctx.font = `800 ${ctaFs}px ${FONT_DISPLAY}`;
      const ctaW = measureTrackedWidth(ctx, ctaText, 2.2);
      if (ctaW > 382 && ctaW > 0) {
        ctaFs = ctaFs * (382 / ctaW);
        ctx.font = `800 ${ctaFs}px ${FONT_DISPLAY}`;
      }
      ctx.fillStyle = ACCENT_YELLOW;
      drawTrackedCenteredText(ctx, ctaText, 0, pillY + 1, 2.2);
    }
    ctx.restore();
  }

  // 6. Clean Official Contact Details Block (Phone / WhatsApp + Alrode Address)
  const contactP = easeOutCubic(progress(localT, 0.72, 1.24));
  if (contactP > 0.01) {
    const phoneText = (copy.contactPhone.trim() || '+27 82 375 6051').toUpperCase();
    const addrText = (copy.footerLine.trim() || '4 COMBRINCK ST  ·  ALRODE, ALBERTON').toUpperCase();

    ctx.save();
    ctx.globalAlpha = contactP;

    // Phone / WhatsApp line
    const phoneLine = `WHATSAPP / CALL   ${phoneText}`;
    let pFs = 22;
    ctx.font = `700 ${pFs}px ${FONT_MONO}`;
    const pw = measureTrackedWidth(ctx, phoneLine, 1.5);
    if (pw > 630 && pw > 0) {
      pFs = pFs * (630 / pw);
      ctx.font = `700 ${pFs}px ${FONT_MONO}`;
    }
    ctx.fillStyle = '#18181B';
    drawTrackedCenteredText(ctx, phoneLine, 0, divY + 314 + (1 - contactP) * 12, 1.5);

    // Physical Alrode address line
    let aFs = 19;
    ctx.font = `600 ${aFs}px ${FONT_MONO}`;
    const aw = measureTrackedWidth(ctx, addrText, 1.6);
    if (aw > 630 && aw > 0) {
      aFs = aFs * (630 / aw);
      ctx.font = `600 ${aFs}px ${FONT_MONO}`;
    }
    ctx.fillStyle = '#52525B';
    drawTrackedCenteredText(ctx, addrText, 0, divY + 356 + (1 - contactP) * 10, 1.6);
    ctx.restore();
  }

  ctx.restore();
}

function renderWeaveCollapseToBladeReveal(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: Runva13kLayerFlags,
  copy: Runva13kCustomCopy
) {
  const m = t - RUNVA13K_MORPH_START; // 0.00s -> 1.06s (23.60s -> 24.66s)

  // PHASE 1 (m: 0.00s -> 0.58s, i.e., 23.60s -> 24.18s):
  // Authentic WEAVE Act 5 reverse 7-band slice-collapse into R monogram + aggressive camera rush!
  // Maps cleanly onto renderRunvaLogoFrame(6.08s -> 6.82s) so exit matches Runva reveal's exact DNA.
  if (m < 0.58) {
    const weaveExitT = lerp(6.08, 6.82, clamp(m / 0.58, 0, 1));
    renderRunvaLogoFrame(
      ctx,
      STAGE_W,
      STAGE_H,
      weaveExitT,
      DEFAULT_RUNVA_LOGO_LAYERS,
      DEFAULT_RUNVA_LOGO_COPY
    );
    return;
  }

  // PHASE 2 (m: 0.58s -> 1.06s, i.e., 24.18s -> 24.66s):
  // Symmetrical 7-Blade Center-Out Architectural Accordion Wipe (AutoStore + ARDV DNA)!
  // Underneath: final dark WEAVE R-rush punch; fanning out symmetrically from center: live flat #F4F3EF Winch-In stage!
  const wipeT = m - 0.58; // 0.00s -> 0.48s
  const endLocalT = t - RUNVA13K_ENDCARD_START;

  // Base dark frame still holding the zooming R behind the opening blades
  const bgWeaveT = lerp(6.82, 6.94, clamp(wipeT / 0.16, 0, 1));
  renderRunvaLogoFrame(
    ctx,
    STAGE_W,
    STAGE_H,
    bgWeaveT,
    DEFAULT_RUNVA_LOGO_LAYERS,
    DEFAULT_RUNVA_LOGO_COPY
  );

  // Build symmetrical center-out 7-blade clipping path (col 3 first -> 2&4 -> 1&5 -> 0&6)
  const cols = 7;
  const colW = STAGE_W / cols;
  const centerIdx = 3;
  const bladeEdges: { x: number; y: number; w: number; p: number; dir: number }[] = [];

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < cols; i++) {
    const dist = Math.abs(i - centerIdx); // 0, 1, 2, 3
    const delay = dist * 0.055;
    const bp = emphasisedEase(progress(wipeT, delay, delay + 0.30));
    if (bp > 0.004) {
      // Each column expands vertically from exact screen center outward (ARDV center-out symmetry!)
      const halfH = bp * (STAGE_H * 0.5 + 4);
      const yTop = STAGE_H * 0.5 - halfH;
      ctx.rect(i * colW - 0.8, yTop, colW + 1.6, halfH * 2);
      if (bp < 0.96) {
        bladeEdges.push({ x: i * colW, y: yTop, w: colW, p: bp, dir: -1 });
        bladeEdges.push({ x: i * colW, y: STAGE_H * 0.5 + halfH, w: colW, p: bp, dir: 1 });
      }
    }
  }
  ctx.clip();
  renderWinchInLightEndcard(ctx, endLocalT, layers, copy);
  ctx.restore();

  // Razor-crisp 2.5px Winch-In Yellow leading trim lines riding the opening blade tips
  if (bladeEdges.length > 0) {
    ctx.save();
    for (const edge of bladeEdges) {
      const fade = 1 - smoothstep(invLerp(0.75, 0.96, edge.p));
      ctx.fillStyle = ACCENT_YELLOW;
      ctx.globalAlpha = fade * 0.92;
      ctx.fillRect(edge.x, edge.y - 1.5, edge.w + 0.5, 3.0);
    }
    ctx.restore();
  }
}

// ============================================================================
// MASTER 60FPS RENDERER FOR PROJECT 14 ("Winch-In: Runva 13000LBS")
// ============================================================================

export function renderRunva13kFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  rawTime: number,
  layers: Runva13kLayerFlags,
  copy: Runva13kCustomCopy,
  aspectMode: AspectMode,
  customPhotos: Runva13kCustomPhotos = [null, null, null, null, null]
) {
  ensureRunvaAssetsLoaded();
  const t = ((rawTime % RUNVA13K_DURATION) + RUNVA13K_DURATION) % RUNVA13K_DURATION;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Map canonical 720×1280 stage cleanly into canvas (both 9:16 and 16:9 safe!)
  const scale = Math.min(canvasWidth / STAGE_W, canvasHeight / STAGE_H);
  const offsetX = (canvasWidth - STAGE_W * scale) / 2;
  const offsetY = (canvasHeight - STAGE_H * scale) / 2;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Clip strictly to canonical stage bounds so transitions stay razor-clean in 16:9 pillarbox
  ctx.beginPath();
  ctx.rect(0, 0, STAGE_W, STAGE_H);
  ctx.clip();

  // 1. Acts 01–03 (0.00s–7.45s): Aesthetic Therapy Kinetic UI ("Looking for a Winch?" -> "13000lbs?" -> Send ↑)
  if (t < RUNVA13K_HERO_START) {
    renderAestheticStage(ctx, t, layers, copy, aspectMode);
    ctx.restore();
    return;
  }

  // 2. Act 04 (7.45s–11.20s): Horizontal Center-Slit Split -> Hero Runva Adventure 13,000LBS Reveal
  if (t < RUNVA13K_CYCLE_START) {
    const heroLocalT = t - RUNVA13K_HERO_START;
    const splitDur = 0.44;
    if (heroLocalT < splitDur) {
      renderCenterSplitReveal(
        ctx,
        heroLocalT / splitDur,
        'horizontal',
        (c) => renderHeroWinchScene(c, heroLocalT, layers, copy, customPhotos),
        (c) => renderAestheticStage(c, RUNVA13K_HERO_START - 0.01, layers, copy, aspectMode),
        layers.splitTransitions
      );
    } else {
      renderHeroWinchScene(ctx, heroLocalT, layers, copy, customPhotos);
    }
    ctx.restore();
    return;
  }

  // 3. Act 05 (11.20s–18.60s): Vertical Center-Slit Split -> What's Included 4-Item Light Studio Cycle
  if (t < RUNVA13K_LOGO_START) {
    const cycleLocalT = t - RUNVA13K_CYCLE_START;
    const splitDur = 0.42;
    if (cycleLocalT < splitDur) {
      const heroEndLocalT = RUNVA13K_CYCLE_START - RUNVA13K_HERO_START;
      renderCenterSplitReveal(
        ctx,
        cycleLocalT / splitDur,
        'vertical',
        (c) => renderIncludedCycleScene(c, t, layers, customPhotos),
        (c) => renderHeroWinchScene(c, heroEndLocalT, layers, copy, customPhotos),
        layers.splitTransitions
      );
    } else {
      renderIncludedCycleScene(ctx, t, layers, customPhotos);
    }
    ctx.restore();
    return;
  }

  // 4. Act 06 (18.60s–23.60s): Runva Kinetic Logo Reveal (WEAVE strobes + R monogram + slice-glitch Runva)
  if (t < RUNVA13K_MORPH_START) {
    const logoLocalT = t - RUNVA13K_LOGO_START;
    renderRunvaLogoFrame(
      ctx,
      STAGE_W,
      STAGE_H,
      logoLocalT,
      DEFAULT_RUNVA_LOGO_LAYERS,
      DEFAULT_RUNVA_LOGO_COPY
    );
    ctx.restore();
    return;
  }

  // 5. Act 07 (23.60s–24.66s): WEAVE Reverse Slice-Collapse & R Rush -> Symmetrical 7-Blade Center-Out Wipe
  if (t < 24.66) {
    renderWeaveCollapseToBladeReveal(ctx, t, layers, copy);
    ctx.restore();
    return;
  }

  // 6. Act 08 (24.66s–27.60s): Pure Flat Light "AVAILABLE AT" Winch-In Badge & Contact Details
  renderWinchInLightEndcard(ctx, t - RUNVA13K_ENDCARD_START, layers, copy);
  ctx.restore();
}
