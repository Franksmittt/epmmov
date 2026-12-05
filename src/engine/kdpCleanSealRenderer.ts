import beforeWeatheredUrl from '../assets/images/kdp_roof_before_weathered_1796386496319.jpg';
import finishedHomeUrl from '../assets/images/kdp_roof_finished_home_1796385442309.jpg';
import heroWideUrl from '../assets/images/kdp_cover_finished_roof.jpg';
import ibrSprayUrl from '../assets/images/kdp_roof_ibr_sheeting_spray_1796386497606.jpg';
import painterPortraitUrl from '../assets/images/kdp_roof_painter_portrait_1796386496682.jpg';
import pressureWashUrl from '../assets/images/kdp_roof_pressure_wash_1796385440243.jpg';
import weCleanUrl from '../assets/images/kdp_we_clean_hero.jpg';
import weCleanGreyUrl from '../assets/images/kdp_we_clean_grey.jpg';
import weCleanRedUrl from '../assets/images/kdp_we_clean_red.jpg';
import weSealUrl from '../assets/images/kdp_we_seal_ridge.jpg';
import weSealBrushUrl from '../assets/images/kdp_we_seal_brush.jpg';
import weSealWideUrl from '../assets/images/kdp_we_seal_wide.jpg';
import wePaintUrl from '../assets/images/kdp_we_paint_hero.jpg';
import wePaintCharcoalUrl from '../assets/images/kdp_we_paint_charcoal.jpg';
import wePaintRidgeUrl from '../assets/images/kdp_we_paint_ridge.jpg';
import tileSheenUrl from '../assets/images/kdp_roof_tile_macro_sheen_1796386497002.jpg';
import {
  CLEAN_SEAL_BEATS,
  CLEAN_SEAL_CONTACT_AT,
  CLEAN_SEAL_DURATION,
  CLEAN_SEAL_EXPAND_AT,
  CLEAN_SEAL_GRID,
  CLEAN_SEAL_GRID_AT,
  CLEAN_SEAL_LEAD,
  CLEAN_SEAL_LOGO_AT,
  CLEAN_SEAL_MERGE_AT,
  CLEAN_SEAL_MERGE_END,
  CLEAN_SEAL_SHAPE_AT,
  CLEAN_SEAL_SHAPE_END,
  CLEAN_SEAL_SOLID_AT,
  DEFAULT_KDP_CLEAN_SEAL_COPY,
  DEFAULT_KDP_CLEAN_SEAL_LAYERS,
  KdpCleanSealCopy,
  KdpCleanSealLayerFlags,
} from './kdpCleanSealTimeline';
import { AspectMode, STAGE_H, STAGE_W } from './timeline';

const LOGO_URL = '/assets/aistudio/kdp_of_b0158fb0.png';

// ── Curated 11-slot plate roster (real KDP roof photography; index 1 !== search card) ──
// index 0: We clean (hydro-wash)
// index 1: We seal (primer roller craft)
// index 2: We paint & 3x3 center (airless spray macro)
// index 3: Search bar reveal card & 3x3 top-left (sunlit finished wide roof)
// index 4..10: Remaining 3x3 showcase tiles
const BUILTIN_PLATE_URLS: string[] = [
  weCleanUrl, // 0: We clean
  weSealUrl, // 1: We seal
  wePaintUrl, // 2: We paint (and center of 3x3)
  heroWideUrl, // 3: Search bar hero reveal & 3x3 TL
  finishedHomeUrl, // 4: 3x3 TM
  ibrSprayUrl, // 5: 3x3 TR
  tileSheenUrl, // 6: 3x3 ML
  painterPortraitUrl, // 7: 3x3 MR
  beforeWeatheredUrl, // 8: 3x3 BL
  pressureWashUrl, // 9: 3x3 BM (alternate crop offset in grid)
  finishedHomeUrl, // 10: 3x3 BR (alternate crop offset in grid)
  weSealBrushUrl, // 11: seal close-up, scattered in the 3x3
  weSealWideUrl, // 12: seal wide ridge, scattered in the 3x3
  weCleanGreyUrl, // 13: clean, scattered in the 3x3
  weCleanRedUrl, // 14: clean, scattered in the 3x3
  wePaintCharcoalUrl, // 15: paint, scattered in the 3x3
  wePaintRidgeUrl, // 16: paint, scattered in the 3x3
];

const builtinPlates: (HTMLImageElement | null)[] = new Array(BUILTIN_PLATE_URLS.length).fill(null);
let kdpLogoImg: HTMLImageElement | null = null;
let assetsStarted = false;

function ensureAssets() {
  if (assetsStarted || typeof window === 'undefined') return;
  assetsStarted = true;

  BUILTIN_PLATE_URLS.forEach((url, idx) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      builtinPlates[idx] = img;
    };
    img.src = url;
  });

  const logo = new Image();
  logo.crossOrigin = 'anonymous';
  logo.onload = () => {
    kdpLogoImg = logo;
  };
  logo.src = LOGO_URL;
}

/** Bottom-right mark from the end of the opener until the paint photo breaks into 9 cards. */
function cornerLogoAlpha(localT: number): number {
  const fadeIn = easeOutQuint(invLerp(0.06, 0.46, localT));
  const fadeOut = 1 - easeInOutQuart(invLerp(CLEAN_SEAL_SHAPE_AT - 0.12, CLEAN_SEAL_SHAPE_AT + 0.28, localT));
  return fadeIn * fadeOut;
}

let cornerLogoCutout: HTMLCanvasElement | null = null;

/** Cream mark only. The PNG's black plate is cleared so nothing sits behind it. */
function getCornerLogoCutout(): HTMLCanvasElement | null {
  if (cornerLogoCutout) return cornerLogoCutout;
  if (!kdpLogoImg || !kdpLogoImg.complete || kdpLogoImg.naturalWidth <= 0) return null;
  const cut = document.createElement('canvas');
  cut.width = kdpLogoImg.naturalWidth;
  cut.height = kdpLogoImg.naturalHeight;
  const g = cut.getContext('2d');
  if (!g) return null;
  g.drawImage(kdpLogoImg, 0, 0);
  const frame = g.getImageData(0, 0, cut.width, cut.height);
  const px = frame.data;
  for (let i = 0; i < px.length; i += 4) {
    const peak = Math.max(px[i], px[i + 1], px[i + 2]);
    px[i + 3] = peak < 28 ? 0 : peak;
  }
  g.putImageData(frame, 0, 0);
  cornerLogoCutout = cut;
  return cut;
}

function drawCornerLogo(ctx: CanvasRenderingContext2D, w: number, h: number, localT: number) {
  const alpha = cornerLogoAlpha(localT);
  if (alpha < 0.012) return;
  const cut = getCornerLogoCutout();
  if (!cut) return;

  const aspect = cut.height / cut.width;
  const logoW = w * 0.27;
  const logoH = logoW * aspect;
  const x = w - w * 0.04 - logoW;
  const y = h - h * 0.032 - logoH;

  ctx.save();
  ctx.globalAlpha = alpha * 0.85;
  ctx.drawImage(cut, x, y, logoW, logoH);
  ctx.restore();
}

function getPlate(index: number, customPhotos?: HTMLImageElement[]): HTMLImageElement | null {
  if (customPhotos && customPhotos.length > 0) {
    const pick = customPhotos[((index % customPhotos.length) + customPhotos.length) % customPhotos.length];
    if (pick && pick.complete && pick.naturalWidth > 0) return pick;
  }
  const built = builtinPlates[index % builtinPlates.length];
  if (built && built.complete && built.naturalWidth > 0) return built;
  return null;
}

// ── High-Contrast Fluid Motion Math & Curves ────────────────────────────────
const clamp01 = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const invLerp = (a: number, b: number, v: number) =>
  Math.abs(b - a) < 1e-6 ? (v >= b ? 1 : 0) : clamp01((v - a) / (b - a));

// Asymmetric high-whip quartic in-out: fast cinematic center, velvety settle
const easeInOutQuart = (u: number) => {
  const c = clamp01(u);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
};

// Quint out: effortless instant launch with long silky deceleration (for type, logos, cards)
const easeOutQuint = (u: number) => 1 - Math.pow(1 - clamp01(u), 5);

// Expo in: crisp magnetic anticipation pull
const easeInExpo = (u: number) => {
  const c = clamp01(u);
  return c === 0 ? 0 : Math.pow(2, 10 * c - 10);
};

// Gentle sine out for continuous breathing drift
const easeOutSine = (u: number) => Math.sin((clamp01(u) * Math.PI) / 2);

// Under-damped tactile spring (subtle 4% organic overshoot, settles smoothly to 1)
function springOut(u: number, freq = 1.65, decay = 5.4): number {
  const c = clamp01(u);
  if (c === 0) return 0;
  if (c === 1) return 1;
  return 1 - Math.exp(-decay * c) * Math.cos(freq * Math.PI * 2 * c);
}

// Energetic elastic overshoot out (for explosive card bursts & spring logo pops)
function easeOutBack(u: number, s = 1.70158): number {
  const c = clamp01(u);
  const t = c - 1;
  return 1 + (s + 1) * t * t * t + s * t * t;
}

// Snappy anticipation pull-back before launch/implosion
function easeInBack(u: number, s = 1.55): number {
  const c = clamp01(u);
  return (s + 1) * c * c * c - s * c * c;
}

// Deterministic hash for subtle electric spark glints
function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Humanized typing cumulative timestamp map (organic micro-pauses on spaces & capitals)
function buildHumanTypingTimes(text: string, start: number, end: number): number[] {
  const weights: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const prev = i > 0 ? text[i - 1] : '';
    let w = 1.0;
    if (ch === ' ') w = 1.45;
    else if (prev === ' ') w = 1.3;
    else if (ch >= 'A' && ch <= 'Z' && i > 0) w = 1.28;
    else if (ch === '?') w = 1.45;
    else if ('aeiou'.includes(ch.toLowerCase())) w = 0.78;
    else w = 0.85 + hash01(i * 19 + ch.charCodeAt(0)) * 0.34;
    weights.push(w);
  }
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const times: number[] = [];
  let acc = 0;
  for (let i = 0; i < weights.length; i++) {
    times.push(start + (acc / total) * (end - start));
    acc += weights[i];
  }
  return times;
}

// ── Reusable Offscreen Canvases & Tactile Film Grain ────────────────────────
let bufA: HTMLCanvasElement | null = null;
let bufB: HTMLCanvasElement | null = null;
let grainTile: HTMLCanvasElement | null = null;

function ensureScratch(w: number, h: number): {
  a: HTMLCanvasElement;
  ctxA: CanvasRenderingContext2D;
  b: HTMLCanvasElement;
  ctxB: CanvasRenderingContext2D;
} {
  if (!bufA) bufA = document.createElement('canvas');
  if (!bufB) bufB = document.createElement('canvas');
  if (bufA.width !== w || bufA.height !== h) {
    bufA.width = w;
    bufA.height = h;
  }
  if (bufB.width !== w || bufB.height !== h) {
    bufB.width = w;
    bufB.height = h;
  }
  return {
    a: bufA,
    ctxA: bufA.getContext('2d')!,
    b: bufB,
    ctxB: bufB.getContext('2d')!,
  };
}

function getFineGrain(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainTile) return grainTile;
  const c = document.createElement('canvas');
  c.width = 144;
  c.height = 144;
  const g = c.getContext('2d');
  if (!g) return null;
  const data = g.createImageData(144, 144);
  let seed = 48271;
  for (let i = 0; i < data.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const v = (seed >>> 24) & 255;
    data.data[i] = v;
    data.data[i + 1] = v;
    data.data[i + 2] = v;
    data.data[i + 3] = 11;
  }
  g.putImageData(data, 0, 0);
  grainTile = c;
  return c;
}

function overlaySubtleGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.4) {
  const tile = getFineGrain();
  if (!tile) return;
  const pat = ctx.createPattern(tile, 'repeat');
  if (!pat) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// ── Shared Vector Primitives ────────────────────────────────────────────────
function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

/**
 * Architectural pitched-roof gable mark (replaces the 4-point AI star for Krugersdorp Painting).
 * Clean modern chevron roofline with subtle chimney notch.
 */
function traceRoofMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  rotationRad = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationRad);
  const w = size;
  const h = size * 0.64;
  const thick = size * 0.23;

  ctx.beginPath();
  // Outer roof ridge peak
  ctx.moveTo(0, -h * 0.56);
  // Right eave
  ctx.lineTo(w * 0.96, h * 0.44);
  ctx.lineTo(w * 0.66, h * 0.44);
  // Inner soffit peak
  ctx.lineTo(0, -h * 0.56 + thick * 1.38);
  // Left eave
  ctx.lineTo(-w * 0.66, h * 0.44);
  ctx.lineTo(-w * 0.96, h * 0.44);
  ctx.closePath();
  ctx.restore();
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
  fallbackHex = '#1E3A5F'
) {
  if (w < 0.5 || h < 0.5) return;
  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgAR = img.naturalWidth / img.naturalHeight;
    const boxAR = w / h;
    let dw: number;
    let dh: number;
    if (imgAR > boxAR) {
      dh = h * zoom;
      dw = dh * imgAR;
    } else {
      dw = w * zoom;
      dh = dw / imgAR;
    }
    const dx = x + (w - dw) * 0.5 + offsetX;
    const dy = y + (h - dh) * 0.5 + offsetY;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, fallbackHex);
    grad.addColorStop(1, '#0B1F33');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }
}

// ── Radial-Lit Brand Blue Surface (Replaces flat harsh #2563EB) ─────────────
function drawBrandBlueField(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  brandBlue: string,
  grainOn: boolean,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  if (brandBlue.toLowerCase() === '#2563eb') {
    rad.addColorStop(0, '#3374F6');
    rad.addColorStop(0.55, '#2563EB');
    rad.addColorStop(1, '#1A49B8');
  } else {
    rad.addColorStop(0, brandBlue);
    rad.addColorStop(1, '#153A94');
  }
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);
  if (grainOn) overlaySubtleGrain(ctx, w, h, 0.34);
  ctx.restore();
}

// ── Masked Two-Word Editorial Title Card ("We clean", "We seal", "We paint") ──
function drawTitleCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  fullText: string,
  introProgress: number, // 0..1 after close completes
  slitProgress: number, // 0..1 while parting open (subtle outward breath!)
  brandBlue: string,
  grainOn: boolean
) {
  drawBrandBlueField(ctx, w, h, brandBlue, grainOn, 1);

  const words = fullText.trim().split(/\s+/);
  const wordA = words[0] ?? '';
  const wordB = words.slice(1).join(' ');
  const fontSize = Math.round(w * 0.106);

  ctx.save();
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", "DM Sans", -apple-system, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const gap = fontSize * 0.28;
  const wA = ctx.measureText(wordA).width;
  const wB = wordB ? ctx.measureText(wordB).width : 0;
  // Subtle outward tracking breath as slit begins parting
  const extraTrack = slitProgress * fontSize * 0.09;
  const totalW = wA + (wordB ? gap + wB + extraTrack : 0);
  const startX = (w - totalW) * 0.5;
  const cy = h * 0.5;

  const drawMaskedWord = (txt: string, x: number, delayFrac: number) => {
    if (!txt) return;
    const localU = clamp01((introProgress - delayFrac) / Math.max(0.01, 1 - delayFrac));
    const eased = easeOutQuint(localU);
    const alpha = lerp(0.0, 1.0, clamp01(localU * 1.8));
    const riseY = lerp(fontSize * 0.38, 0, eased);
    const sc = lerp(0.95, 1.0, eased);

    ctx.save();
    // Invisible horizontal clip mask around the word baseline
    ctx.beginPath();
    ctx.rect(0, cy - fontSize * 0.72, w, fontSize * 1.44);
    ctx.clip();

    ctx.globalAlpha = alpha;
    ctx.translate(x, cy + riseY);
    ctx.scale(sc, sc);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  };

  drawMaskedWord(wordA, startX, 0.0);
  if (wordB) {
    drawMaskedWord(wordB, startX + wA + gap + extraTrack, 0.16);
  }
  ctx.restore();
}

// ── Dimensional Horizontal Center Slit (Quartic whip, edge depth shadow, counter-scale) ──
function drawDimensionalSlit(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rawProgress: number, // 0 = full Scene A, 1 = full Scene B
  drawSceneA: (c: CanvasRenderingContext2D) => void,
  drawSceneB: (c: CanvasRenderingContext2D) => void,
  dimensionalOn: boolean
) {
  const eased = easeInOutQuart(rawProgress);
  const { a, ctxA, b, ctxB } = ensureScratch(w, h);

  ctxA.setTransform(1, 0, 0, 1, 0, 0);
  ctxA.clearRect(0, 0, w, h);
  drawSceneA(ctxA);

  ctxB.setTransform(1, 0, 0, 1, 0, 0);
  ctxB.clearRect(0, 0, w, h);
  drawSceneB(ctxB);

  const mid = h * 0.5;
  const halfOpen = eased * mid;

  // 1. Center revealed band (Scene B) with subtle counter-scale arrival out of depth
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, mid - halfOpen, w, halfOpen * 2);
  ctx.clip();
  if (dimensionalOn) {
    const bScale = lerp(1.06, 1.0, eased);
    ctx.translate(w * 0.5, mid);
    ctx.scale(bScale, bScale);
    ctx.translate(-w * 0.5, -mid);
  }
  ctx.drawImage(b, 0, 0, w, h);

  // Soft depth shadow cast by the parting curtain lips onto Scene B
  if (dimensionalOn && halfOpen > 1 && eased < 0.995) {
    const shDepth = Math.min(halfOpen, h * 0.065);
    const shAlpha = 0.42 * Math.sin(Math.PI * eased);

    const topSh = ctx.createLinearGradient(0, mid - halfOpen, 0, mid - halfOpen + shDepth);
    topSh.addColorStop(0, `rgba(5, 10, 20, ${shAlpha})`);
    topSh.addColorStop(1, 'rgba(5, 10, 20, 0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(0, mid - halfOpen, w, shDepth);

    const botSh = ctx.createLinearGradient(0, mid + halfOpen, 0, mid + halfOpen - shDepth);
    botSh.addColorStop(0, `rgba(5, 10, 20, ${shAlpha})`);
    botSh.addColorStop(1, 'rgba(5, 10, 20, 0)');
    ctx.fillStyle = botSh;
    ctx.fillRect(0, mid + halfOpen - shDepth, w, shDepth);
  }
  ctx.restore();

  // 2. Top parting half of Scene A (subtle scale push outward as it leaves)
  const aScale = dimensionalOn ? lerp(1.0, 1.04, eased) : 1.0;
  if (mid - halfOpen > 0.5) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, mid - halfOpen);
    ctx.clip();
    ctx.translate(w * 0.5, mid - halfOpen);
    ctx.scale(aScale, aScale);
    ctx.translate(-w * 0.5, -mid);
    ctx.drawImage(a, 0, 0, w, h);
    ctx.restore();
  }

  // 3. Bottom parting half of Scene A
  if (mid + halfOpen < h - 0.5) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, mid + halfOpen, w, h - (mid + halfOpen));
    ctx.clip();
    ctx.translate(w * 0.5, mid + halfOpen);
    ctx.scale(aScale, aScale);
    ctx.translate(-w * 0.5, -mid);
    ctx.drawImage(a, 0, 0, w, h);
    ctx.restore();
  }

  // 4. Sine-modulated luminous hairline on both cut edges (never hard-pops)
  const lineAlpha = 0.58 * Math.sin(Math.PI * eased);
  if (lineAlpha > 0.01) {
    const lineH = Math.max(1.5, w * 0.0022);
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${lineAlpha})`;
    ctx.fillRect(0, mid - halfOpen - lineH * 0.5, w, lineH);
    ctx.fillRect(0, mid + halfOpen - lineH * 0.5, w, lineH);
    ctx.restore();
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// PART 1: FLUID OPENING (0.00s – 9.40s, designed in 720×1280 stage coordinates)
// ═════════════════════════════════════════════════════════════════════════════

function measureKdpIntro(ctx: CanvasRenderingContext2D, phrase: string) {
  const pillW = 78;
  const gap = 18;
  const maxW = STAGE_W - 104;
  let fontSize = 32;
  ctx.save();
  while (fontSize > 20) {
    ctx.font = `500 ${fontSize}px "DM Sans", "Plus Jakarta Sans", sans-serif`;
    const tw = ctx.measureText(phrase).width;
    if (tw + gap + pillW <= maxW) break;
    fontSize -= 0.5;
  }
  ctx.font = `500 ${fontSize}px "DM Sans", "Plus Jakarta Sans", sans-serif`;
  const textW = ctx.measureText(phrase).width;
  ctx.restore();
  const groupW = textW + gap + pillW;
  const startX = (STAGE_W - groupW) * 0.5;
  const pillCX = startX + textW + gap + pillW * 0.5;
  return { fontSize, textW, pillW, gap, groupW, startX, pillCX };
}

function drawPointerCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rotRad: number,
  alpha: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rotRad);
  ctx.scale(scale, scale);

  // Subtle soft drop shadow for lift off the dark glass bar
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 27);
  ctx.lineTo(7.4, 20.4);
  ctx.lineTo(12.2, 30.2);
  ctx.lineTo(15.6, 28.6);
  ctx.lineTo(10.8, 18.8);
  ctx.lineTo(19.6, 18.4);
  ctx.closePath();

  ctx.fillStyle = '#F4EFE6';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#14171A';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function renderOpeningStage(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: KdpCleanSealLayerFlags,
  copy: KdpCleanSealCopy,
  customPhotos?: HTMLImageElement[]
) {
  const brandBlue = copy.brandBlue || '#2563EB';

  // Deep obsidian canvas
  ctx.fillStyle = '#030407';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // ── 1A. Fluid Architectural Roof Mark Opener (0.00s – 1.66s) ──
  if (t >= 0 && t <= 1.66) {
    if (t < 0.62) {
      const u = invLerp(0.0, 0.62, t);
      const alpha = easeOutQuint(invLerp(0.0, 0.14, t));
      const x = lerp(506, 424, easeInOutQuart(u));
      const y = lerp(618, 606, easeOutSine(u));
      const size = 12 + 12 * u + 36 * easeInExpo(u);
      const rot = lerp(-0.12, 0.06, easeInOutQuart(u));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (layers.blueGlowTrail) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = 'rgba(96, 165, 250, 0.9)';
        ctx.shadowBlur = lerp(8, 28, easeInExpo(u));
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.6)';
        ctx.lineWidth = lerp(2.2, 4.4, u);
        traceRoofMark(ctx, x, y, size, rot);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = lerp(1.8, 2.8, u);
      traceRoofMark(ctx, x, y, size, rot);
      ctx.stroke();
      ctx.restore();
    } else if (t < 1.14) {
      // Solid brand-blue flash + velvety curved arc to upper-left
      const u = invLerp(0.62, 1.14, t);
      const flight = easeOutQuint(u);
      const p0x = 424, p0y = 606;
      const p1x = 278, p1y = 508;
      const p2x = 138, p2y = 524;
      const inv = 1 - flight;
      const x = inv * inv * p0x + 2 * inv * flight * p1x + flight * flight * p2x;
      const y = inv * inv * p0y + 2 * inv * flight * p1y + flight * flight * p2y;

      const size =
        t < 0.67
          ? lerp(58, 76, easeOutQuint(invLerp(0.62, 0.67, t)))
          : lerp(76, 15, Math.pow(invLerp(0.67, 1.14, t), 0.56));
      const rot = lerp(0.06, -0.08, flight);

      ctx.save();
      if (layers.blueGlowTrail) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = brandBlue;
        ctx.shadowBlur = lerp(46, 14, u);
        ctx.fillStyle = '#60A5FA';
        ctx.globalAlpha = 0.72 * (1 - u * 0.35);
        traceRoofMark(ctx, x, y, size * 1.07, rot);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = brandBlue;
      traceRoofMark(ctx, x, y, size, rot);
      ctx.fill();
      ctx.restore();
    } else {
      // Delicate hollow outline settle & whisper fade
      const u = invLerp(1.14, 1.66, t);
      const fadeOut = 1 - easeInOutQuart(invLerp(1.38, 1.66, t));
      const x = lerp(138, 148, easeOutSine(u));
      const y = lerp(524, 518, easeOutSine(u));
      const size = lerp(15, 11, u);
      ctx.save();
      ctx.globalAlpha = fadeOut * 0.85;
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      traceRoofMark(ctx, x, y, size, -0.05);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ── 1B. Brand Name Typing, Continuous Blue Filament Through Pill (1.00s – 4.24s) ──
  if (t >= 1.0 && t <= 4.24) {
    const phrase = copy.brandName || 'Krugersdorp Painting';
    const layout = measureKdpIntro(ctx, phrase);
    const lineY = 668;
    const textY = 648;
    const pillCY = 638;
    const pillW = layout.pillW;
    const pillH = 42;
    const pillR = 21;
    const pillLeft = layout.pillCX - pillW * 0.5;

    // Safe living micro-camera drift (never clips right side!) + gentle roll breath
    const lifeU = invLerp(1.0, 4.2, t);
    const camScale = lerp(1.0, 1.032, easeOutSine(lifeU));
    let camRotDeg = 0;
    if (t >= 1.62 && t < 2.52) {
      camRotDeg = lerp(0, -1.25, easeInOutQuart(invLerp(1.62, 2.35, t)));
    } else if (t >= 2.52 && t < 3.05) {
      camRotDeg = lerp(-1.25, 1.35, easeInOutQuart(invLerp(2.52, 3.05, t)));
    } else if (t >= 3.05) {
      camRotDeg = lerp(1.35, 0.0, easeOutQuint(invLerp(3.05, 3.85, t)));
    }

    // Smooth exit dissolve as search bar glides in
    const actExit = 1 - easeInOutQuart(invLerp(3.88, 4.22, t));

    ctx.save();
    ctx.translate(STAGE_W * 0.5, STAGE_H * 0.5);
    ctx.rotate((camRotDeg * Math.PI) / 180);
    ctx.scale(camScale, camScale);
    ctx.translate(-STAGE_W * 0.5, -STAGE_H * 0.5);

    // 1. Horizon underline from startX cleanly to LEFT edge of pill (never cuts through button)
    if (t <= 3.55) {
      const uIn = easeOutQuint(invLerp(1.02, 1.32, t));
      const uOut = 1 - easeInOutQuart(invLerp(3.05, 3.55, t));
      const lineAlpha = uIn * uOut;
      const curRight = lerp(layout.startX, pillLeft - 4, uIn);

      ctx.save();
      ctx.globalAlpha = lineAlpha * 0.72;
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(layout.startX, lineY);
      ctx.lineTo(curRight, lineY);
      ctx.stroke();
      ctx.restore();

      // Soft blinking idle caret before typing
      if (t >= 1.08 && t < 1.64) {
        const blink = 0.22 + 0.65 * Math.pow(Math.sin((t - 1.08) * Math.PI * 3.2), 2);
        ctx.save();
        ctx.globalAlpha = blink * uIn;
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(layout.startX, lineY - 36);
        ctx.lineTo(layout.startX, lineY - 10);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Continuous Luminous Glow Filament flowing PAST the words & fading smoothly THROUGH the pill
    if (layers.blueGlowTrail && t >= 1.6 && t <= 3.48) {
      const beamIn = easeOutQuint(invLerp(1.6, 1.84, t));
      const beamOut = 1 - easeInOutQuart(invLerp(2.86, 3.48, t));
      const beamAlpha = beamIn * beamOut;
      const sweepU = easeOutQuint(invLerp(1.62, 2.75, t));

      const spanLeft = layout.startX - 8;
      const spanRight = layout.pillCX + pillW * 0.68; // continues through the pill!
      const activeRight = lerp(spanLeft + 40, spanRight, sweepU);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Unclipped radial blooms (zero hard vertical box edge!)
      const redX = lerp(layout.startX + 45, layout.startX + layout.textW * 0.42, sweepU);
      const redBloom = ctx.createRadialGradient(redX, lineY + 4, 4, redX, lineY + 12, 130);
      redBloom.addColorStop(0, `rgba(239, 68, 68, ${0.34 * beamAlpha})`);
      redBloom.addColorStop(0.5, `rgba(185, 28, 28, ${0.12 * beamAlpha})`);
      redBloom.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = redBloom;
      ctx.fillRect(redX - 140, lineY - 125, 280, 260);

      const blueX = lerp(layout.startX + 60, layout.pillCX + 12, sweepU);
      const blueBloom = ctx.createRadialGradient(blueX, lineY + 2, 6, blueX, lineY + 16, 175);
      blueBloom.addColorStop(0, `rgba(96, 165, 250, ${0.65 * beamAlpha})`);
      blueBloom.addColorStop(0.38, `rgba(37, 99, 235, ${0.42 * beamAlpha})`);
      blueBloom.addColorStop(0.75, `rgba(29, 78, 216, ${0.12 * beamAlpha})`);
      blueBloom.addColorStop(1, 'rgba(29, 78, 216, 0)');
      ctx.fillStyle = blueBloom;
      ctx.fillRect(blueX - 185, lineY - 165, 370, 350);

      // Soft 8px round-capped luminous filament fading seamlessly through the pill
      const filGrad = ctx.createLinearGradient(spanLeft, lineY, spanRight, lineY);
      filGrad.addColorStop(0.0, 'rgba(239, 68, 68, 0)');
      filGrad.addColorStop(0.2, `rgba(248, 113, 113, ${0.46 * beamAlpha})`);
      filGrad.addColorStop(0.46, `rgba(191, 219, 254, ${0.88 * beamAlpha})`);
      filGrad.addColorStop(0.68, `rgba(59, 130, 246, ${0.84 * beamAlpha})`);
      filGrad.addColorStop(0.86, `rgba(37, 99, 235, ${0.36 * beamAlpha})`);
      filGrad.addColorStop(1.0, 'rgba(37, 99, 235, 0)');

      ctx.strokeStyle = filGrad;
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(37, 99, 235, 0.85)';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(spanLeft, lineY);
      ctx.lineTo(activeRight, lineY);
      ctx.stroke();

      // Inner razor core along filament
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Humanized Kinetic Typing: "Krugersdorp Painting"
    const typeTimes = buildHumanTypingTimes(phrase, 1.62, 2.26);
    let activeTipX = layout.startX;

    ctx.save();
    ctx.font = `500 ${layout.fontSize}px "DM Sans", "Plus Jakarta Sans", sans-serif`;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    if (t >= 1.62 && actExit > 0.002) {
      let cx = layout.startX;
      for (let i = 0; i < phrase.length; i++) {
        const ch = phrase[i];
        const chW = ctx.measureText(ch).width;
        const appear = typeTimes[i];
        if (t >= appear) {
          const age = t - appear;
          const fresh = 1 - clamp01(age / 0.18);
          const glyphIn = easeOutQuint(clamp01(age / 0.11));

          if (fresh > 0 && layers.blueGlowTrail && ch.trim() !== '') {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = fresh * actExit * 0.9;
            ctx.fillStyle = '#93C5FD';
            ctx.shadowColor = brandBlue;
            ctx.shadowBlur = 18 * fresh;
            ctx.fillText(ch, cx, textY);
            ctx.restore();
          }

          ctx.save();
          ctx.globalAlpha = glyphIn * actExit;
          ctx.fillStyle = fresh > 0.35 ? '#DBEAFE' : '#F8FAFC';
          ctx.fillText(ch, cx, textY + lerp(5, 0, glyphIn));
          ctx.restore();

          activeTipX = cx + chW;
        }
        cx += chW;
      }
    }
    ctx.restore();

    // 4. Dancing Blue Roof-Mark Spark riding above typing head & diving into pill
    if (layers.blueGlowTrail && t >= 1.62 && t <= 2.58) {
      let sx = activeTipX + 4;
      let sy = textY - 34 + Math.sin(t * 24) * 2.5;
      let sSize = 9.5 + Math.sin(t * 30) * 1.4;
      let sAlpha = easeOutQuint(invLerp(1.62, 1.72, t));

      if (t >= 2.26 && t < 2.46) {
        const u = easeOutQuint(invLerp(2.26, 2.46, t));
        sx = lerp(activeTipX + 4, layout.pillCX - 18, u);
        sy = lerp(textY - 34, 574, u);
        sSize = lerp(9.5, 13, u);
      } else if (t >= 2.46) {
        const u = easeInExpo(invLerp(2.46, 2.56, t));
        sx = lerp(layout.pillCX - 18, layout.pillCX, u);
        sy = lerp(574, pillCY, u);
        sSize = lerp(13, 10, u);
        sAlpha = 1 - invLerp(2.52, 2.58, t);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp01(sAlpha);
      const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, sSize * 3.4);
      halo.addColorStop(0, 'rgba(219, 234, 254, 0.95)');
      halo.addColorStop(0.35, 'rgba(59, 130, 246, 0.72)');
      halo.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, sSize * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      traceRoofMark(ctx, sx, sy, sSize, Math.sin(t * 6) * 0.08);
      ctx.fill();
      ctx.restore();
    }

    // 5. Orbiting Brand-Blue / Crimson Pill Button (spring settle, white roof mark)
    if (t >= 2.5 && t <= 4.22) {
      const popU = invLerp(2.5, 2.94, t);
      const pillScale = t < 2.94 ? springOut(popU, 1.4, 6.2) : 1.0;
      const orbitAng = (t - 2.5) * 3.8;

      ctx.save();
      ctx.translate(layout.pillCX, pillCY);
      ctx.scale(pillScale, pillScale);
      ctx.globalAlpha = actExit;

      // Expanding spring ripple ring on ignition
      if (t < 3.12 && layers.blueGlowTrail) {
        const impU = easeOutQuint(invLerp(2.52, 3.12, t));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(96, 165, 250, ${(1 - impU) * 0.55})`;
        ctx.lineWidth = 1.5;
        roundRectPath(
          ctx,
          -pillW * 0.5 - impU * 18,
          -pillH * 0.5 - impU * 18,
          pillW + impU * 36,
          pillH + impU * 36,
          pillR + impU * 18
        );
        ctx.stroke();
        ctx.restore();
      }

      const makeConic = (a: number) => {
        const g = ctx.createConicGradient(orbitAng, 0, 0);
        g.addColorStop(0.0, `rgba(239, 68, 68, ${a})`);
        g.addColorStop(0.18, `rgba(248, 113, 113, ${a})`);
        g.addColorStop(0.36, `rgba(15, 23, 42, ${0.22 * a})`);
        g.addColorStop(0.52, `rgba(37, 99, 235, ${a})`);
        g.addColorStop(0.7, `rgba(96, 165, 250, ${a})`);
        g.addColorStop(0.86, `rgba(15, 23, 42, ${0.22 * a})`);
        g.addColorStop(1.0, `rgba(239, 68, 68, ${a})`);
        return g;
      };

      if (layers.blueGlowTrail) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.filter = 'blur(12px)';
        ctx.strokeStyle = makeConic(0.9);
        ctx.lineWidth = 11;
        roundRectPath(ctx, -pillW * 0.5, -pillH * 0.5, pillW, pillH, pillR);
        ctx.stroke();
        ctx.restore();
      }

      // Near-black interior
      ctx.fillStyle = '#040407';
      roundRectPath(ctx, -pillW * 0.5, -pillH * 0.5, pillW, pillH, pillR);
      ctx.fill();

      // Crisp orbiting border
      ctx.strokeStyle = makeConic(1.0);
      ctx.lineWidth = 2.0;
      roundRectPath(ctx, -pillW * 0.5, -pillH * 0.5, pillW, pillH, pillR);
      ctx.stroke();

      // Crisp white roof mark inside pill
      const iconPulse = 10.5 + Math.sin((t - 2.5) * 4.2) * 0.6;
      ctx.fillStyle = '#FFFFFF';
      traceRoofMark(ctx, 0, 1, iconPulse, 0);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // ── 1C. Search Bar, Bezier Cursor, Momentum-Linked Spin→Expand & Hero Roof Card (4.10s – 9.40s) ──
  if (layers.openingSearch && t >= 4.08) {
    const barW = 600;
    const barH = 76;
    const barR = 38;
    const barX = (STAGE_W - barW) * 0.5; // 60
    const barY = 602;
    const barCX = STAGE_W * 0.5;
    const barCY = barY + barH * 0.5; // 640

    const sendR = 22;
    const sendCx = barX + barW - 16 - sendR;
    const sendCy = barCY;

    // Overlapped motion phases (NO dead stop between spin and expand!):
    const popU = easeOutQuint(invLerp(4.1, 4.62, t));
    const solidU = easeInOutQuart(invLerp(6.14, 6.44, t));
    const spinU = easeInOutQuart(invLerp(6.36, 7.18, t)); // 0..1 -> 0..PI
    const expandU = easeInOutQuart(invLerp(6.86, 7.9, t)); // OVERLAPS spin by 0.32s!
    // Seamless full-bleed bridge (8.55..8.95) right before slitting shut into "We clean" (8.82..9.40)
    const fullBleedU = easeInOutQuart(invLerp(8.55, 8.95, t));

    // Side inset of the settled card is (720-620)/2 = 50. Match top and bottom to that.
    const heroW = 620;
    const sideInset = (STAGE_W - heroW) * 0.5;
    const heroH = STAGE_H - sideInset * 2;
    const curW = lerp(lerp(barW, heroW, expandU), STAGE_W, fullBleedU);
    const curH = lerp(lerp(barH, heroH, expandU), STAGE_H, fullBleedU);
    const curR = lerp(lerp(barR, 28, expandU), 0, fullBleedU);
    const curScale = t < 4.62 ? lerp(0.91, 1.0, popU) : 1.0;
    const curAlpha = easeOutQuint(invLerp(4.1, 4.32, t));
    const rotRad = spinU * Math.PI;

    // Seamless full-frame ambient blue glow behind search bar before expand (zero hard horizontal seams)
    if (layers.blueGlowTrail && expandU < 0.85) {
      const glowA = curAlpha * (1 - expandU) * lerp(0.32, 0.7, solidU);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(barCX, barCY, 20, barCX, barCY, 380);
      g.addColorStop(0, `rgba(37, 99, 235, ${glowA})`);
      g.addColorStop(0.52, `rgba(29, 78, 216, ${glowA * 0.34})`);
      g.addColorStop(1, 'rgba(29, 78, 216, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.restore();
    }

    // Draw transforming bar -> spinning blue capsule -> hero roof photograph card
    const drawSearchCard = (targetCtx: CanvasRenderingContext2D) => {
      targetCtx.save();
      targetCtx.globalAlpha = curAlpha;
      targetCtx.translate(barCX, barCY);
      targetCtx.rotate(rotRad);
      targetCtx.scale(curScale, curScale);

      const x0 = -curW * 0.5;
      const y0 = -curH * 0.5;

      // Base dark glass fill transitioning cleanly into radial-lit brand blue
      roundRectPath(targetCtx, x0, y0, curW, curH, curR);
      targetCtx.fillStyle = '#0D121D';
      targetCtx.fill();

      if (solidU > 0.005) {
        targetCtx.save();
        targetCtx.globalAlpha = solidU * curAlpha;
        roundRectPath(targetCtx, x0, y0, curW, curH, curR);
        const bgGrad = targetCtx.createLinearGradient(x0, y0, x0 + curW, y0 + curH);
        bgGrad.addColorStop(0, '#3374F6');
        bgGrad.addColorStop(0.55, brandBlue);
        bgGrad.addColorStop(1, '#1A49B8');
        targetCtx.fillStyle = bgGrad;
        targetCtx.fill();
        targetCtx.restore();
      }

      // Crisp glass rim before solidification
      if (solidU < 0.98) {
        targetCtx.save();
        targetCtx.globalAlpha = (1 - solidU) * curAlpha;
        roundRectPath(targetCtx, x0, y0, curW, curH, curR);
        targetCtx.strokeStyle = 'rgba(244, 239, 230, 0.22)';
        targetCtx.lineWidth = 1.6;
        targetCtx.stroke();
        targetCtx.restore();
      }

      // Hero Roof Photograph fades in gracefully during expand, counter-rotated so it lands upright!
      if (expandU > 0.01) {
        const photoAlpha = easeOutQuint(invLerp(0.04, 0.36, expandU));
        // Continuous breathing drift from the instant the photo appears until slit close (zero dead freeze!)
        const breathU = invLerp(6.86, 9.4, t);
        const photoZoom = lerp(1.11, 1.0, easeOutSine(breathU));
        const heroImg = getPlate(3, customPhotos); // distinct sunlit wide Highveld roof!

        targetCtx.save();
        roundRectPath(targetCtx, x0, y0, curW, curH, curR);
        targetCtx.clip();
        targetCtx.globalAlpha = photoAlpha * curAlpha;
        // Counter-rotate by -rotRad so the roof is always upright as the card finishes its 180deg spin
        targetCtx.rotate(-rotRad);
        drawCover(targetCtx, heroImg, -curW * 0.5, -curH * 0.5, curW, curH, photoZoom, 0, 0, '#0B1F33');
        targetCtx.restore();
      }

      // Search Bar UI Chrome (fades smoothly into solid blue before spin takes off)
      const uiAlpha = (1 - solidU) * curAlpha;
      if (uiAlpha > 0.01 && t < 6.44) {
        targetCtx.save();
        targetCtx.globalAlpha = uiAlpha;

        // Magnifying glass icon on left
        const magX = x0 + 34;
        const magY = 0;
        targetCtx.strokeStyle = 'rgba(235, 234, 221, 0.72)';
        targetCtx.lineWidth = 2.1;
        targetCtx.lineCap = 'round';
        targetCtx.beginPath();
        targetCtx.arc(magX - 2, magY - 2, 8.5, 0, Math.PI * 2);
        targetCtx.stroke();
        targetCtx.beginPath();
        targetCtx.moveTo(magX + 4.5, magY + 4.5);
        targetCtx.lineTo(magX + 10.5, magY + 10.5);
        targetCtx.stroke();

        // Humanized prompt typing: "Need your roof Painted?"
        const prompt = copy.searchPrompt || 'Need your roof Painted?';
        const pTimes = buildHumanTypingTimes(prompt, 4.62, 5.36);
        let typed = '';
        for (let i = 0; i < prompt.length; i++) {
          if (t >= pTimes[i]) typed += prompt[i];
        }

        targetCtx.font = '500 24px "DM Sans", "Plus Jakarta Sans", sans-serif';
        targetCtx.textBaseline = 'middle';
        targetCtx.textAlign = 'left';
        targetCtx.fillStyle = '#F4EFE6';
        const textStartX = x0 + 62;
        targetCtx.fillText(typed, textStartX, 1);

        // Soft blinking caret right after typed text
        if (t >= 4.5 && t <= 5.65) {
          const caretX = textStartX + targetCtx.measureText(typed).width + 3;
          const blink = t < 5.36 ? 0.92 : 0.25 + 0.65 * Math.pow(Math.sin(t * 14), 2);
          targetCtx.fillStyle = `rgba(147, 197, 253, ${blink})`;
          targetCtx.fillRect(caretX, -13, 2.2, 26);
        }

        // Send button with spring click recoil & pale-blue #D7E6FF flash
        const clickLocal = invLerp(5.98, 6.24, t);
        const pressPulse =
          t >= 5.98 && t <= 6.24
            ? 1 - 0.14 * Math.sin(Math.PI * clamp01(invLerp(5.98, 6.12, t))) + 0.04 * Math.sin(Math.PI * clamp01(invLerp(6.12, 6.24, t)))
            : 1.0;
        const flashMix = t >= 5.98 && t <= 6.22 ? Math.sin(Math.PI * invLerp(5.98, 6.22, t)) : 0;

        const btnLocalX = sendCx - barCX;
        targetCtx.save();
        targetCtx.translate(btnLocalX, 0);
        targetCtx.scale(pressPulse, pressPulse);

        // Click expanding ring ripple
        if (t >= 5.98 && t <= 6.32) {
          const rU = easeOutQuint(invLerp(5.98, 6.32, t));
          targetCtx.beginPath();
          targetCtx.arc(0, 0, sendR + rU * 26, 0, Math.PI * 2);
          targetCtx.strokeStyle = `rgba(215, 230, 255, ${(1 - rU) * 0.78})`;
          targetCtx.lineWidth = 2.0;
          targetCtx.stroke();
        }

        targetCtx.beginPath();
        targetCtx.arc(0, 0, sendR, 0, Math.PI * 2);
        targetCtx.fillStyle = flashMix > 0.15 ? '#D7E6FF' : brandBlue;
        targetCtx.fill();

        // Crisp upward-right / upward send arrow inside button
        targetCtx.strokeStyle = flashMix > 0.35 ? '#1D4ED8' : '#FFFFFF';
        targetCtx.lineWidth = 2.4;
        targetCtx.lineCap = 'round';
        targetCtx.lineJoin = 'round';
        targetCtx.beginPath();
        targetCtx.moveTo(0, 7);
        targetCtx.lineTo(0, -7);
        targetCtx.moveTo(-6, -1.5);
        targetCtx.lineTo(0, -7.5);
        targetCtx.lineTo(6, -1.5);
        targetCtx.stroke();

        // Keep clickLocal referenced cleanly
        void clickLocal;
        targetCtx.restore();
        targetCtx.restore();
      }

      targetCtx.restore();
    };

    // Seamless Opening->Body Bridge (8.82s..9.40s):
    // Instead of hard-cutting to flat blue at 9.40s, the hero roof slits shut cleanly into "We clean"!
    if (t >= 8.82) {
      const bridgeP = 1 - invLerp(8.82, CLEAN_SEAL_LEAD, t); // 1 -> 0 (peels shut into blue card)
      drawDimensionalSlit(
        ctx,
        STAGE_W,
        STAGE_H,
        bridgeP,
        (cA) => {
          // Scene A: incoming "We clean" blue card (text begins rising in final 20% of bridge)
          const preIntro = invLerp(9.18, CLEAN_SEAL_LEAD, t) * 0.35;
          drawTitleCard(
            cA,
            STAGE_W,
            STAGE_H,
            copy.beat1Word || 'We clean',
            preIntro,
            0,
            brandBlue,
            layers.subtleGrain
          );
        },
        (cB) => {
          cB.fillStyle = '#030407';
          cB.fillRect(0, 0, STAGE_W, STAGE_H);
          drawSearchCard(cB);
        },
        layers.dimensionalSlits
      );
    } else {
      drawSearchCard(ctx);
    }

    // Curved Quadratic Bezier Cursor gliding organically to Send button (5.30s – 6.32s)
    if (t >= 5.26 && t <= 6.34) {
      const curIn = easeOutQuint(invLerp(5.26, 5.44, t));
      const curOut = 1 - easeInOutQuart(invLerp(6.14, 6.34, t));
      const moveU = easeInOutQuart(invLerp(5.32, 5.98, t));

      const p0x = barX + 178, p0y = barY + barH + 46;
      const p1x = barX + 415, p1y = barY + barH + 62; // organic downward-right hand arc
      const p2x = sendCx + 3, p2y = sendCy + 4;
      const inv = 1 - moveU;
      const cx = inv * inv * p0x + 2 * inv * moveU * p1x + moveU * moveU * p2x;
      const cy = inv * inv * p0y + 2 * inv * moveU * p1y + moveU * moveU * p2y;

      // Velocity-coupled subtle wrist tilt + springy click press
      const velocityTilt = Math.sin(Math.PI * moveU) * 0.11;
      const clickDip = t >= 5.98 && t <= 6.16 ? Math.sin(Math.PI * invLerp(5.98, 6.16, t)) : 0;
      const curScale = 1 - clickDip * 0.12;
      drawPointerCursor(ctx, cx, cy + clickDip * 4, curScale, -0.06 + velocityTilt, curIn * curOut);
    }
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// PART 2: FLUID BODY, DIMENSIONAL SLITS, PARALLAX 3×3 & KDP OUTRO (9.40s – 26.20s)
// ═════════════════════════════════════════════════════════════════════════════

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function getGridCellRect(w: number, h: number, idx: number): Rect {
  const gap = w * 0.018;
  const mx = w * 0.045;
  const my = h * 0.072;
  const cellW = (w - mx * 2 - gap * 2) / 3;
  const cellH = (h - my * 2 - gap * 2) / 3;
  const col = idx % 3;
  const row = Math.floor(idx / 3);
  return {
    x: mx + col * (cellW + gap),
    y: my + row * (cellH + gap),
    w: cellW,
    h: cellH,
  };
}

function lerpRect(a: Rect, b: Rect, u: number): Rect {
  return {
    x: lerp(a.x, b.x, u),
    y: lerp(a.y, b.y, u),
    w: lerp(a.w, b.w, u),
    h: lerp(a.h, b.h, u),
  };
}

function renderBody(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  layers: KdpCleanSealLayerFlags,
  copy: KdpCleanSealCopy,
  customPhotos?: HTMLImageElement[]
) {
  const brandBlue = copy.brandBlue || '#2563EB';
  const navyBg = copy.navyBg || '#0B1F33';
  const outroBg = copy.outroBg || '#050608';
  const beatWords = [
    copy.beat1Word || 'We clean',
    copy.beat2Word || 'We seal',
    copy.beat3Word || 'We paint',
  ];

  // Base deep navy canvas
  ctx.fillStyle = navyBg;
  ctx.fillRect(0, 0, w, h);

  // ── Check if localT falls inside one of the 3 clean/seal/paint beats ──
  for (let bIdx = 0; bIdx < CLEAN_SEAL_BEATS.length; bIdx++) {
    const beat = CLEAN_SEAL_BEATS[bIdx];
    if (localT >= beat.card && localT < beat.end) {
      const word = beatWords[bIdx];
      const currImg = getPlate(beat.photoIndex, customPhotos);
      const prevBeat = bIdx > 0 ? CLEAN_SEAL_BEATS[bIdx - 1] : null;
      const prevImg = prevBeat ? getPlate(prevBeat.photoIndex, customPhotos) : null;

      // Continuous breathing photo zoom starting AT `slit` (never frozen!)
      const photoBreathZoom = (tVal: number, slitT: number, endT: number) => {
        const u = invLerp(slitT, endT, tVal);
        return lerp(1.11, 1.0, easeOutSine(u));
      };

      // Phase A: Reverse slit closing previous photo into this title card
      if (beat.closeDur > 0 && localT < beat.card + beat.closeDur) {
        const closeU = invLerp(beat.card, beat.card + beat.closeDur, localT);
        const reverseP = 1 - closeU; // 1 -> 0
        const preIntro = invLerp(0.65, 1.0, closeU) * 0.35;
        drawDimensionalSlit(
          ctx,
          w,
          h,
          reverseP,
          (cA) => drawTitleCard(cA, w, h, word, preIntro, 0, brandBlue, layers.subtleGrain),
          (cB) => {
            cB.fillStyle = navyBg;
            cB.fillRect(0, 0, w, h);
            // Previous photo continues slight settle right into the peel-shut
            const z = lerp(1.015, 0.985, closeU);
            drawCover(cB, prevImg, 0, 0, w, h, z, 0, 0, navyBg);
          },
          layers.dimensionalSlits
        );
        drawCornerLogo(ctx, w, h, localT);
        return;
      }

      // Phase B: Title card hold with masked staggered word reveal
      const titleReadyAt = beat.card + beat.closeDur;
      if (localT < beat.slit) {
        const baseOffset = bIdx === 0 ? 0.35 : 0.35;
        const introU = clamp01(baseOffset + invLerp(titleReadyAt, titleReadyAt + 0.44, localT) * (1 - baseOffset));
        drawTitleCard(ctx, w, h, word, introU, 0, brandBlue, layers.subtleGrain);
        drawCornerLogo(ctx, w, h, localT);
        return;
      }

      // Phase C: Dimensional center slit opening onto this beat's roof photo
      if (localT < beat.open) {
        const slitP = invLerp(beat.slit, beat.open, localT);
        const z = photoBreathZoom(localT, beat.slit, beat.end + 0.45);
        drawDimensionalSlit(
          ctx,
          w,
          h,
          slitP,
          (cA) => drawTitleCard(cA, w, h, word, 1, slitP, brandBlue, layers.subtleGrain),
          (cB) => {
            cB.fillStyle = navyBg;
            cB.fillRect(0, 0, w, h);
            drawCover(cB, currImg, 0, 0, w, h, z, 0, 0, navyBg);
          },
          layers.dimensionalSlits
        );
        drawCornerLogo(ctx, w, h, localT);
        return;
      }

      // Phase D: Full-bleed roof photo hold with continuous living zoom drift
      const z = photoBreathZoom(localT, beat.slit, beat.end + 0.45);
      drawCover(ctx, currImg, 0, 0, w, h, z, 0, 0, navyBg);
      drawCornerLogo(ctx, w, h, localT);
      return;
    }
  }

  // ── Post-Beat Finale: Kinetic Drop-Impact Explosion → 9 Floating Cards → Vortex Implosion → 3D Spin & Expand → KDP Outro ──
  const fullRect: Rect = { x: 0, y: 0, w, h };
  const centerSlot = getGridCellRect(w, h, 4);
  const centerCx = centerSlot.x + centerSlot.w * 0.5;
  const centerCy = centerSlot.y + centerSlot.h * 0.5;

  // Phase timings
  const shapeRaw = invLerp(CLEAN_SEAL_SHAPE_AT, CLEAN_SEAL_SHAPE_END, localT);
  const shapeU = easeInOutQuart(shapeRaw);
  const expandRaw = invLerp(CLEAN_SEAL_EXPAND_AT, CLEAN_SEAL_GRID_AT, localT);
  const mergeRaw = invLerp(CLEAN_SEAL_MERGE_AT, CLEAN_SEAL_MERGE_END, localT);

  // Spin + 3D flip + explosive expand window (12.78s -> 13.86s body-local)
  const spinRaw = invLerp(CLEAN_SEAL_SOLID_AT, CLEAN_SEAL_LOGO_AT + 0.34, localT);
  const spinAngleU = easeInOutQuart(spinRaw);
  // Expansion begins right as the card hits its mid-spin crossover (zero pause!)
  const expandOutRaw = invLerp(CLEAN_SEAL_SOLID_AT + 0.24, CLEAN_SEAL_LOGO_AT + 0.32, localT);
  const expandOutU = easeInOutQuart(expandOutRaw);
  const logoU = easeOutQuint(invLerp(CLEAN_SEAL_LOGO_AT - 0.14, CLEAN_SEAL_LOGO_AT + 0.52, localT));

  // Drop-in impact beat at CLEAN_SEAL_EXPAND_AT (10.32s): punchy camera bounce + shockwave!
  const burstAge = localT - CLEAN_SEAL_EXPAND_AT;
  const impactPunch =
    burstAge >= 0 && burstAge < 0.42
      ? Math.sin(Math.PI * clamp01(burstAge / 0.22)) * Math.exp(-burstAge * 7.5)
      : 0;
  // Implosion catch impact at 12.82s when all 8 swirling cards slam back into center
  const catchAge = localT - (CLEAN_SEAL_MERGE_END - 0.1);
  const catchPunch =
    catchAge >= 0 && catchAge < 0.34
      ? Math.sin(Math.PI * clamp01(catchAge / 0.18)) * Math.exp(-catchAge * 8.5)
      : 0;

  // Dynamic living camera breathe + subtle impact zoom punch (never dead-still!)
  const gridBreathe =
    localT >= CLEAN_SEAL_SHAPE_AT && localT <= CLEAN_SEAL_LOGO_AT + 0.35
      ? 1.0 +
        0.026 * Math.sin(Math.PI * invLerp(CLEAN_SEAL_SHAPE_AT, CLEAN_SEAL_MERGE_END, localT)) +
        impactPunch * 0.042 -
        catchPunch * 0.028
      : 1.0;

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(gridBreathe, gridBreathe);
  ctx.translate(-w * 0.5, -h * 0.5);

  // Deep atmospheric navy stage behind the exploding cards
  const bgRad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.05, w * 0.5, h * 0.5, h * 0.74);
  bgRad.addColorStop(0, '#163558');
  bgRad.addColorStop(0.55, '#0E243D');
  bgRad.addColorStop(1, navyBg);
  ctx.fillStyle = bgRad;
  ctx.fillRect(0, 0, w, h);

  // Radial luminous shockwave ring + kinetic energy streaks bursting out on drop-impact!
  if (burstAge > 0 && burstAge < 0.68) {
    const shockU = easeOutQuint(clamp01(burstAge / 0.62));
    const shockFade = 1 - clamp01(burstAge / 0.64);
    const ringR = lerp(w * 0.08, w * 0.88, shockU);

    ctx.save();
    // Soft blue explosion halo
    const burstHalo = ctx.createRadialGradient(centerCx, centerCy, ringR * 0.15, centerCx, centerCy, ringR);
    burstHalo.addColorStop(0, 'rgba(59, 130, 246, 0)');
    burstHalo.addColorStop(0.7, `rgba(59, 130, 246, ${(0.24 * shockFade).toFixed(4)})`);
    burstHalo.addColorStop(1, 'rgba(37, 99, 235, 0)');
    ctx.fillStyle = burstHalo;
    ctx.beginPath();
    ctx.arc(centerCx, centerCy, ringR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp luminous shockwave ring
    ctx.beginPath();
    ctx.arc(centerCx, centerCy, ringR * 0.84, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(147, 197, 253, ${(0.55 * shockFade * shockFade).toFixed(4)})`;
    ctx.lineWidth = Math.max(2, w * 0.008 * shockFade);
    ctx.stroke();

    // 8 subtle radial speed-burst streaks aligned with the flying cards
    ctx.strokeStyle = `rgba(191, 219, 254, ${(0.32 * shockFade).toFixed(4)})`;
    ctx.lineWidth = Math.max(1.5, w * 0.0032);
    ctx.lineCap = 'round';
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2 + 0.39;
      const r0 = lerp(w * 0.06, w * 0.42, shockU);
      const r1 = r0 + w * 0.15 * shockFade;
      ctx.beginPath();
      ctx.moveTo(centerCx + Math.cos(ang) * r0, centerCy + Math.sin(ang) * r0);
      ctx.lineTo(centerCx + Math.cos(ang) * r1, centerCy + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 1. Draw the 8 surrounding roof cards (Explosive Radial Burst -> Alive Zero-G Float -> Swirling Vortex Implosion!)
  const drawOrder = [0, 2, 6, 8, 1, 3, 5, 7];
  // Punchy radial explosion wave: cardinals fire instantly on impact, corners blast 60ms behind!
  const expandDelay: Record<number, number> = {
    1: 0.0,
    5: 0.025,
    7: 0.045,
    3: 0.065,
    2: 0.095,
    8: 0.115,
    6: 0.135,
    0: 0.155,
  };
  // Spiral implosion stagger: clockwise whip pulling corners first, then cardinals into the spin!
  const mergeDelay: Record<number, number> = {
    0: 0.0,
    2: 0.035,
    8: 0.07,
    6: 0.105,
    1: 0.135,
    5: 0.165,
    7: 0.195,
    3: 0.22,
  };
  // Signature playful launch rotation per tile (in radians) so cards fan out dynamically like a flung deck
  const burstSpinSign: Record<number, number> = {
    0: -1.15,
    1: 0.72,
    2: 1.18,
    3: -0.82,
    5: 0.84,
    6: -1.12,
    7: -0.74,
    8: 1.16,
  };

  for (const cellIdx of drawOrder) {
    const eD = expandDelay[cellIdx] ?? 0;
    const mD = mergeDelay[cellIdx] ?? 0;
    const openT = clamp01((expandRaw - eD) / (1 - 0.18));
    const closeT = clamp01((mergeRaw - mD) / (1 - 0.24));

    if (openT <= 0.005 || closeT >= 0.995) continue;

    // Elastic radial burst out (`easeOutBack` overshoot!) + snappy anticipation pull-back into vortex (`easeInBack`!)
    const burstProgress = easeOutBack(openT, 1.55);
    const collapseProgress = easeInBack(closeT, 1.45);
    const radialFactor = closeT > 0.001 ? 1 - collapseProgress : burstProgress;

    const target = getGridCellRect(w, h, cellIdx);
    const targetCx = target.x + target.w * 0.5;
    const targetCy = target.y + target.h * 0.5;
    const dx = targetCx - centerCx;
    const dy = targetCy - centerCy;

    // Curved tangential fling arc on explosion + dramatic clockwise vortex spiral on implosion!
    const perpX = -dy;
    const perpY = dx;
    const explodeArc = Math.sin(Math.PI * openT) * 0.14 * (burstSpinSign[cellIdx] >= 0 ? 1 : -1);
    const vortexArc = Math.sin(Math.PI * closeT) * 0.42; // tight clockwise swirl feeding into the center spin!
    const swirl = closeT > 0.001 ? vortexArc : explodeArc;

    // Subtle alive zero-G floating motion during the 3x3 hold (so cards never feel stiff/frozen!)
    const settlePresence = clamp01(openT * 1.4) * (1 - clamp01(closeT * 2.2));
    const floatPhase = localT * 3.1 + cellIdx * 0.92;
    const floatY = Math.sin(floatPhase) * h * 0.0038 * settlePresence;
    const floatTilt = Math.cos(floatPhase * 0.85) * 0.014 * settlePresence;

    const curCx = centerCx + dx * radialFactor + perpX * swirl;
    const curCy = centerCy + dy * radialFactor + perpY * swirl + floatY;

    // Elastic pop-in scale on explosion (0.38 -> 1.07 -> 1.00), shrinking smoothly as it swirls behind center
    const tileScale =
      closeT > 0.001
        ? lerp(1.0, 0.36, clamp01(collapseProgress))
        : lerp(0.38, 1.0, clamp01(burstProgress)) + Math.sin(Math.PI * openT) * 0.075;

    // Dynamic flight tilt: flung cards spin out & snap level, then whip clockwise into the vortex!
    const tileRot =
      closeT > 0.001
        ? collapseProgress * 0.58 + floatTilt
        : (1 - easeOutQuint(openT)) * 0.34 * (burstSpinSign[cellIdx] ?? 1) + floatTilt;

    const tileW = target.w * tileScale;
    const tileH = target.h * tileScale;
    const rad = lerp(w * 0.032, w * 0.018, clamp01(radialFactor));
    const img = getPlate(CLEAN_SEAL_GRID[cellIdx], customPhotos);

    // Inner-photo floating window parallax
    let px = 0;
    let py = 0;
    let innerZoom = 1.04;
    if (layers.innerParallax) {
      const travel = clamp01(1 - radialFactor);
      px = -dx * 0.14 * travel;
      py = -dy * 0.14 * travel;
      if (cellIdx === 7) px += tileW * 0.08;
      if (cellIdx === 8) py -= tileH * 0.06;
      innerZoom = lerp(1.2, 1.04, clamp01(radialFactor));
    }

    ctx.save();
    ctx.translate(curCx, curCy);
    ctx.rotate(tileRot);

    // Crisp elevation drop shadow while flying through air
    const airFactor = Math.sin(Math.PI * openT) + Math.sin(Math.PI * closeT);
    if (airFactor > 0.04) {
      ctx.save();
      ctx.shadowColor = `rgba(2, 6, 18, ${(0.34 * clamp01(airFactor)).toFixed(3)})`;
      ctx.shadowBlur = w * 0.035;
      ctx.shadowOffsetY = h * 0.008;
      roundRectPath(ctx, -tileW * 0.5, -tileH * 0.5, tileW, tileH, rad);
      ctx.fillStyle = '#0B1F33';
      ctx.fill();
      ctx.restore();
    }

    roundRectPath(ctx, -tileW * 0.5, -tileH * 0.5, tileW, tileH, rad);
    ctx.clip();

    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(-tileW * 0.5, -tileH * 0.5, tileW, tileH);
    drawCover(ctx, img, -tileW * 0.5, -tileH * 0.5, tileW, tileH, innerZoom, px, py, '#1E3A5F');

    // Subtle specular sheen + depth shading while emerging/imploding
    const shadeAlpha = clamp01(1 - radialFactor) * 0.36;
    if (shadeAlpha > 0.01) {
      ctx.fillStyle = `rgba(6, 15, 28, ${shadeAlpha.toFixed(3)})`;
      ctx.fillRect(-tileW * 0.5, -tileH * 0.5, tileW, tileH);
    }

    // Crisp hairline rim around each floating card so overlapping motion reads razor-sharp
    roundRectPath(ctx, -tileW * 0.5, -tileH * 0.5, tileW, tileH, rad);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = Math.max(1, w * 0.002);
    ctx.stroke();

    ctx.restore();
  }

  // 2. Center Hero Stage:
  //    Drop-In & Elastic Squash/Recoil -> Living Center Anchor -> 360° Z-Spin + 180° 3D Flip -> Explosive Expand to Obsidian!
  const stageBase = lerpRect(fullRect, centerSlot, shapeU);
  const stageRect = lerpRect(stageBase, fullRect, expandOutU);

  // Kinetic drop-in inertia (card whips down slightly past center and bounces upward on explosion impact!)
  const dropDipY =
    shapeRaw > 0 && burstAge < 0.45
      ? Math.sin(Math.PI * shapeRaw) * h * 0.026 - impactPunch * h * 0.012
      : 0;
  const dropDipRot =
    shapeRaw > 0 && burstAge < 0.45
      ? Math.sin(Math.PI * shapeRaw) * -0.065 + impactPunch * 0.045
      : 0;
  // Center card squash on impact & catch recoil before launching into spin!
  const dropImpactScale =
    1.0 -
    Math.sin(Math.PI * clamp01((localT - (CLEAN_SEAL_EXPAND_AT - 0.12)) / 0.16)) * 0.085 +
    impactPunch * 0.095 -
    catchPunch * 0.09;

  // 3D Card Flip (0 -> Math.PI) + Full 360° Z-Spin (0 -> 2*PI) coupled seamlessly into full-screen expansion!
  const flipAngle = spinAngleU * Math.PI; // 0 -> 180° horizontal flip
  const cosFlip = Math.cos(flipAngle);
  const isBackFace = cosFlip < 0;
  // Keep flip width smoothly readable at edge-on (minimum 0.08 thickness) and smoothly relax to 1.0 as card expands full-bleed
  const flipScaleX = lerp(Math.max(0.075, Math.abs(cosFlip)), 1.0, easeOutQuint(clamp01((expandOutU - 0.35) / 0.65)));
  // Full 360° clockwise Z-spin continuing the vortex momentum directly into the logo unfold!
  const zSpinRad = spinRaw > 0 && spinRaw < 1 ? spinAngleU * Math.PI * 2 : 0;
  // Subtle perspective skew while flipping mid-air
  const flipSkewY = Math.sin(flipAngle) * 0.18 * (1 - expandOutU);

  // Gentle floating sway on center tile during the 3x3 hold
  const centerFloatPresence = clamp01((localT - CLEAN_SEAL_EXPAND_AT) * 2.5) * (1 - clamp01(spinRaw * 4));
  const centerFloatY = Math.sin(localT * 3.1 + 1.4) * h * 0.003 * centerFloatPresence;

  const stageCx = stageRect.x + stageRect.w * 0.5;
  const stageCy = stageRect.y + stageRect.h * 0.5 + dropDipY + centerFloatY;
  const stageRadius =
    shapeU > 0.001 ? lerp(0, centerSlot.w * 0.065, shapeU) * (1 - easeOutQuint(expandOutU)) : 0;

  // Center card transforms (Drop bounce + 3D flip + Z-spin)
  ctx.save();
  ctx.translate(stageCx, stageCy);
  ctx.rotate(dropDipRot + zSpinRad);
  ctx.transform(flipScaleX, flipSkewY, 0, 1, 0, 0);
  ctx.scale(dropImpactScale, dropImpactScale);

  const halfW = stageRect.w * 0.5;
  const halfH = stageRect.h * 0.5;

  // Soft elevation shadow behind center card while floating/spinning
  const shadowAlpha = shapeU * (1 - expandOutU) * 0.55;
  if (shadowAlpha > 0.01) {
    ctx.save();
    ctx.shadowColor = `rgba(3, 8, 22, ${shadowAlpha.toFixed(3)})`;
    ctx.shadowBlur = w * 0.065;
    ctx.shadowOffsetY = h * 0.012;
    roundRectPath(ctx, -halfW, -halfH, stageRect.w, stageRect.h, stageRadius);
    ctx.fillStyle = '#070B14';
    ctx.fill();
    ctx.restore();
  }

  // Draw center card face inside clipped rounded rect
  ctx.save();
  roundRectPath(ctx, -halfW, -halfH, stageRect.w, stageRect.h, stageRadius);
  ctx.clip();

  if (!isBackFace) {
    // FRONT FACE: The "We paint" roof photograph catching an electric blue rim flash right before the 90° flip!
    const paintImg = getPlate(2, customPhotos);
    const centerZoom = lerp(1.01, 1.07, shapeU * (1 - expandOutU));
    drawCover(ctx, paintImg, -halfW, -halfH, stageRect.w, stageRect.h, centerZoom, 0, 0, navyBg);

    // Specular brand-blue energy flash peaking right as the card turns edge-on (flipAngle -> PI/2)
    const edgeFlash = clamp01(Math.pow(Math.sin(flipAngle), 2.2)) * (spinRaw > 0 ? 1 : 0);
    if (edgeFlash > 0.01) {
      ctx.fillStyle = `rgba(59, 130, 246, ${(edgeFlash * 0.78).toFixed(3)})`;
      ctx.fillRect(-halfW, -halfH, stageRect.w, stageRect.h);
    }
  } else {
    // BACK FACE (post-90° flip): Luminous Brand Blue flashing straight into Deep Obsidian #050608 as it explodes full-screen!
    const obsBlend = easeOutQuint(clamp01((expandOutRaw - 0.08) / 0.52));

    // Base obsidian field (ready immediately for the seamless KDP logo PNG)
    ctx.fillStyle = outroBg;
    ctx.fillRect(-halfW, -halfH, stageRect.w, stageRect.h);

    // Luminous centered radial brand-blue wash that gleams on the flipped card and dissolves cleanly into pure #050608
    const blueFlashAlpha = (1 - obsBlend) * 0.98;
    if (blueFlashAlpha > 0.005) {
      const bGrad = ctx.createRadialGradient(
        0,
        0,
        stageRect.w * 0.04,
        0,
        0,
        Math.max(stageRect.w, stageRect.h) * 0.78
      );
      bGrad.addColorStop(0, `rgba(96, 165, 250, ${(blueFlashAlpha * 0.95).toFixed(3)})`);
      bGrad.addColorStop(0.45, `rgba(37, 99, 235, ${(blueFlashAlpha * 0.94).toFixed(3)})`);
      bGrad.addColorStop(1, `rgba(15, 36, 92, ${(blueFlashAlpha * 0.98).toFixed(3)})`);
      ctx.fillStyle = bGrad;
      ctx.fillRect(-halfW, -halfH, stageRect.w, stageRect.h);

      // Architectural KDP roof emblem flashing crisply on the spinning blue card right before the full logo pops!
      const emblemFade = clamp01(1 - obsBlend * 1.4);
      if (emblemFade > 0.02) {
        ctx.save();
        ctx.globalAlpha = emblemFade * 0.96;
        ctx.fillStyle = '#FFFFFF';
        traceRoofMark(ctx, 0, 0, Math.min(stageRect.w, stageRect.h) * 0.36, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Luminous blue specular border rim around the card while spinning & expanding
  const spinRimAlpha = Math.sin(Math.PI * clamp01(spinRaw)) * (1 - expandOutU * 0.85);
  if (spinRimAlpha > 0.02) {
    roundRectPath(ctx, -halfW, -halfH, stageRect.w, stageRect.h, stageRadius);
    ctx.strokeStyle = `rgba(147, 197, 253, ${(spinRimAlpha * 0.85).toFixed(3)})`;
    ctx.lineWidth = Math.max(2, w * 0.006);
    ctx.stroke();
  }

  ctx.restore(); // end card clip
  ctx.restore(); // end card transform
  ctx.restore(); // end gridBreathe transform

  // Subtle radial blue expansion shock-halo behind the emerging logo right as the spin unfolds full-screen!
  const unfoldBurstU = invLerp(CLEAN_SEAL_LOGO_AT - 0.24, CLEAN_SEAL_LOGO_AT + 0.42, localT);
  if (unfoldBurstU > 0.005 && unfoldBurstU < 0.995) {
    const uFade = (1 - unfoldBurstU) * Math.sin(Math.PI * unfoldBurstU);
    const uRad = lerp(w * 0.12, w * 0.95, easeOutQuint(unfoldBurstU));
    ctx.save();
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.26, uRad, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(59, 130, 246, ${(uFade * 0.42).toFixed(4)})`;
    ctx.lineWidth = Math.max(2, w * 0.006 * (1 - unfoldBurstU));
    ctx.stroke();
    ctx.restore();
  }

  // 3 & 4. Flagship Kinetic Dark-Glass Contact Dock Outro (22.92s – 26.20s)
  if (logoU > 0.004) {
    renderKineticOutro(ctx, w, h, localT, logoU, brandBlue, layers, copy);
  }

  // Stays on top while the paint photo drops, then is gone before the 9 cards land.
  drawCornerLogo(ctx, w, h, localT);
}

// ── Outro Typography & Crisp Vector Icon Primitives ──────────────────────────

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  maxPx: number,
  minPx: number,
  maxW: number
): number {
  let size = maxPx;
  while (size > minPx) {
    ctx.font = `${weight} ${Math.round(size)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    if (ctx.measureText(text).width <= maxW) return size;
    size -= 1;
  }
  return minPx;
}

function measureTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  trackingPx: number
): number {
  if (!text) return 0;
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    total += ctx.measureText(text[i]).width;
    if (i < text.length - 1) total += trackingPx;
  }
  return total;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
  align: 'left' | 'center' | 'right' = 'left'
) {
  if (!text) return;
  const totalW = measureTrackedText(ctx, text, trackingPx);
  let curX = align === 'center' ? x - totalW * 0.5 : align === 'right' ? x - totalW : x;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    ctx.fillText(ch, curX, y);
    curX += ctx.measureText(ch).width + trackingPx;
  }
}

function drawPhoneIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  const s = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.8, size * 0.115);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Clean modern rounded handset silhouette
  ctx.moveTo(-s * 0.62, -s * 0.72);
  ctx.lineTo(-s * 0.24, -s * 0.72);
  ctx.quadraticCurveTo(-s * 0.1, -s * 0.72, -s * 0.05, -s * 0.55);
  ctx.lineTo(s * 0.05, -s * 0.22);
  ctx.quadraticCurveTo(s * 0.08, -s * 0.08, -s * 0.05, s * 0.02);
  ctx.lineTo(-s * 0.18, s * 0.12);
  ctx.quadraticCurveTo(-s * 0.06, s * 0.36, s * 0.18, s * 0.48);
  ctx.lineTo(s * 0.28, s * 0.35);
  ctx.quadraticCurveTo(s * 0.38, s * 0.22, s * 0.52, s * 0.25);
  ctx.lineTo(s * 0.85, s * 0.35);
  ctx.quadraticCurveTo(s * 0.96, s * 0.4, s * 0.96, s * 0.56);
  ctx.lineTo(s * 0.96, s * 0.82);
  ctx.quadraticCurveTo(s * 0.96, s * 0.96, s * 0.78, s * 0.96);
  ctx.bezierCurveTo(-s * 0.26, s * 0.94, -s * 0.94, s * 0.24, -s * 0.92, -s * 0.54);
  ctx.quadraticCurveTo(-s * 0.92, -s * 0.72, -s * 0.62, -s * 0.72);
  ctx.stroke();
  ctx.restore();
}

function drawEnvelopeIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  const rw = size * 0.94;
  const rh = size * 0.68;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.105);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  roundRectPath(ctx, -rw * 0.5, -rh * 0.5, rw, rh, size * 0.14);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-rw * 0.44, -rh * 0.36);
  ctx.lineTo(0, rh * 0.08);
  ctx.lineTo(rw * 0.44, -rh * 0.36);
  ctx.stroke();
  ctx.restore();
}

function drawGlobeIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  const r = size * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.105);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  // Vertical meridian ellipse
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.46, r, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Equator line
  ctx.beginPath();
  ctx.moveTo(-r * 0.96, 0);
  ctx.lineTo(r * 0.96, 0);
  ctx.stroke();
  ctx.restore();
}

function drawArrowUpRightIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  const s = size * 0.34;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.9, size * 0.125);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-s, s);
  ctx.lineTo(s, -s);
  ctx.moveTo(-s * 0.25, -s);
  ctx.lineTo(s, -s);
  ctx.lineTo(s, s * 0.25);
  ctx.stroke();
  ctx.restore();
}

function drawChevronRightIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  const s = size * 0.28;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.45, -s);
  ctx.lineTo(s * 0.55, 0);
  ctx.lineTo(-s * 0.45, s);
  ctx.stroke();
  ctx.restore();
}

function extractPillarWord(phrase: string, fallback: string): string {
  const trimmed = (phrase || fallback).trim();
  const stripped = trimmed.replace(/^we\s+/i, '').trim();
  return (stripped || fallback).toUpperCase();
}

/**
 * Outro lockup. Official logo stays on clear #050608.
 * Contact details sit in a plain card: phone, email, website, tagline.
 */
function renderKineticOutro(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  logoU: number,
  brandBlue: string,
  layers: KdpCleanSealLayerFlags,
  copy: KdpCleanSealCopy
) {
  const dockRaw = invLerp(CLEAN_SEAL_CONTACT_AT, CLEAN_SEAL_CONTACT_AT + 0.56, localT);
  const dockEase = easeOutQuint(dockRaw);

  // ── B. Official KDP Roller Logo Lockup (y ≈ 13%..29%, spring-popping out of the 3D spin expand!) ──
  const logoPopRaw = invLerp(CLEAN_SEAL_LOGO_AT - 0.04, CLEAN_SEAL_LOGO_AT + 0.62, localT);
  const logoSpring = easeOutBack(logoPopRaw, 1.38);
  const logoAlpha = clamp01(logoPopRaw * 1.45) * clamp01(logoU * 1.35);
  const logoScale = lerp(0.74, 1.0, logoSpring);
  const logoSettleY = lerp(h * 0.028, 0, easeOutQuint(logoPopRaw));
  const logoCY = h * 0.205 + logoSettleY;

  let drawnLogoH = h * 0.125;

  if (kdpLogoImg && kdpLogoImg.complete && kdpLogoImg.naturalWidth > 0) {
    const aspect = kdpLogoImg.naturalHeight / kdpLogoImg.naturalWidth;
    let targetW = w * 0.68 * logoScale;
    let targetH = targetW * aspect;
    const maxLogoH = h * 0.175 * logoScale;
    if (targetH > maxLogoH) {
      targetH = maxLogoH;
      targetW = targetH / aspect;
    }
    drawnLogoH = targetH;

    ctx.save();
    ctx.globalAlpha = logoAlpha;
    // Lighten compositing over #050608 guarantees zero visible black rectangle edge
    ctx.globalCompositeOperation = 'lighten';
    ctx.drawImage(kdpLogoImg, (w - targetW) * 0.5, logoCY - targetH * 0.5, targetW, targetH);
    ctx.restore();
  } else {
    ctx.save();
    ctx.globalAlpha = logoAlpha;
    ctx.font = `800 ${Math.round(w * 0.064 * logoScale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#E1D5CE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KRUGERSDORP PAINTING', w * 0.5, logoCY);
    ctx.restore();
  }

  // Subtle tapered center-drawn luminous accent trace beneath logo
  const ruleEase = easeOutQuint(invLerp(CLEAN_SEAL_LOGO_AT + 0.16, CLEAN_SEAL_LOGO_AT + 0.76, localT));
  if (ruleEase > 0.005) {
    const ruleW = w * 0.19 * ruleEase;
    const ruleH = Math.max(2.5, h * 0.0024);
    const ruleY = Math.min(h * 0.306, logoCY + drawnLogoH * 0.54 + h * 0.018);
    ctx.save();
    const rg = ctx.createLinearGradient(w * 0.5 - ruleW * 0.5, ruleY, w * 0.5 + ruleW * 0.5, ruleY);
    rg.addColorStop(0, 'rgba(37, 99, 235, 0)');
    rg.addColorStop(0.22, brandBlue);
    rg.addColorStop(0.5, '#60A5FA');
    rg.addColorStop(0.78, brandBlue);
    rg.addColorStop(1, 'rgba(37, 99, 235, 0)');
    ctx.globalAlpha = clamp01(ruleEase * 1.2);
    ctx.fillStyle = rg;
    roundRectPath(ctx, (w - ruleW) * 0.5, ruleY, ruleW, ruleH, ruleH * 0.5);
    ctx.fill();
    ctx.restore();
  }

  // ── C. Plain contact card: phone, email, website, tagline ──
  if (layers.outroContacts && dockRaw > 0.002) {
    const cardW = w * 0.86;
    const cardH = h * 0.36;
    const cardX = (w - cardW) * 0.5;
    const cardY = h * 0.42;
    const cardR = w * 0.02;

    const cardLiftY = lerp(h * 0.026, 0, dockEase);
    const cardAlpha = clamp01(dockRaw * 1.45);

    ctx.save();
    ctx.globalAlpha = cardAlpha;
    ctx.translate(0, cardLiftY);

    roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
    ctx.fillStyle = '#0C1016';
    ctx.fill();
    ctx.lineWidth = Math.max(1, w * 0.0015);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.stroke();

    const phone = copy.phone || '076 471 9933';
    const email = copy.email || 'info@krugersdorppainting.co.za';
    const site = copy.website || 'krugersdorppainting.co.za';
    const tag = (copy.tagline || 'Free on-site quotes · West Rand').trim().toUpperCase();
    const maxTextW = cardW - w * 0.1;

    const phoneSize = fitFontSize(ctx, phone, 700, w * 0.078, w * 0.05, maxTextW);
    const emailSize = fitFontSize(ctx, email, 500, w * 0.04, w * 0.024, maxTextW);
    const siteSize = fitFontSize(ctx, site, 500, w * 0.044, w * 0.026, maxTextW);
    const tagSize = fitFontSize(ctx, tag, 600, w * 0.024, w * 0.016, maxTextW);

    const lineU = (delay: number) =>
      easeOutQuint(invLerp(CLEAN_SEAL_CONTACT_AT + delay, CLEAN_SEAL_CONTACT_AT + delay + 0.38, localT));

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const phoneU = lineU(0.04);
    if (phoneU > 0.01) {
      ctx.save();
      ctx.globalAlpha = cardAlpha * phoneU;
      ctx.font = `700 ${Math.round(phoneSize)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(phone, w * 0.5, cardY + cardH * 0.26);
      ctx.restore();
    }

    const ruleU = lineU(0.12);
    if (ruleU > 0.01) {
      const ruleW = w * 0.1 * ruleU;
      ctx.save();
      ctx.globalAlpha = cardAlpha * ruleU;
      ctx.fillStyle = brandBlue;
      ctx.fillRect(w * 0.5 - ruleW * 0.5, cardY + cardH * 0.38, ruleW, Math.max(3, h * 0.0026));
      ctx.restore();
    }

    const emailU = lineU(0.16);
    if (emailU > 0.01) {
      ctx.save();
      ctx.globalAlpha = cardAlpha * emailU;
      ctx.font = `500 ${Math.round(emailSize)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillStyle = '#E7E5E4';
      ctx.fillText(email, w * 0.5, cardY + cardH * 0.52);
      ctx.restore();
    }

    const siteU = lineU(0.24);
    if (siteU > 0.01) {
      ctx.save();
      ctx.globalAlpha = cardAlpha * siteU;
      ctx.font = `500 ${Math.round(siteSize)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillStyle = '#F5F5F4';
      ctx.fillText(site, w * 0.5, cardY + cardH * 0.66);
      ctx.restore();
    }

    const tagU = lineU(0.32);
    if (tagU > 0.01) {
      ctx.save();
      ctx.globalAlpha = cardAlpha * tagU;
      ctx.font = `600 ${Math.round(tagSize)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillStyle = '#A8A29E';
      drawTrackedText(ctx, tag, w * 0.5, cardY + cardH * 0.84, tagSize * 0.06, 'center');
      ctx.restore();
    }

    ctx.restore();
  }

  // ── E. Bottom Kinetic Story Signature: CLEAN · SEAL · PAINT (y ≈ 89.2%) ──
  const footU = invLerp(CLEAN_SEAL_CONTACT_AT + 0.44, CLEAN_SEAL_CONTACT_AT + 0.94, localT);
  if (footU > 0.004) {
    const footEase = easeOutQuint(footU);
    const footY = h * 0.892 + lerp(h * 0.012, 0, footEase);
    const pillars = [
      extractPillarWord(copy.beat1Word, 'CLEAN'),
      extractPillarWord(copy.beat2Word, 'SEAL'),
      extractPillarWord(copy.beat3Word, 'PAINT'),
    ];

    // Smooth luminous highlight wave gliding sequentially across CLEAN -> SEAL -> PAINT
    const wavePos = invLerp(CLEAN_SEAL_CONTACT_AT + 0.82, CLEAN_SEAL_CONTACT_AT + 2.38, localT) * 2.4 - 0.2;

    ctx.save();
    ctx.globalAlpha = clamp01(footU * 1.55);
    const footFont = Math.round(w * 0.0285);
    ctx.font = `700 ${footFont}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const tracking = footFont * 0.22;
    const sepGap = w * 0.056;

    const wordWidths = pillars.map((p) => measureTrackedText(ctx, p, tracking));
    const totalFooterW =
      wordWidths[0] + wordWidths[1] + wordWidths[2] + sepGap * 2;
    let curX = (w - totalFooterW) * 0.5;

    pillars.forEach((word, idx) => {
      const ww = wordWidths[idx];
      const cx = curX + ww * 0.5;
      const dist = Math.abs(wavePos - idx);
      const glow = clamp01(1 - dist * 1.25);

      const rCol = Math.round(lerp(116, 241, glow));
      const gCol = Math.round(lerp(132, 245, glow));
      const bCol = Math.round(lerp(156, 255, glow));
      ctx.fillStyle = `rgb(${rCol}, ${gCol}, ${bCol})`;
      drawTrackedText(ctx, word, curX, footY, tracking, 'left');

      // Subtle glowing blue underline pill beneath the active word
      if (glow > 0.05) {
        const underW = ww * (0.45 + glow * 0.35);
        const underH = Math.max(2, h * 0.0018);
        ctx.save();
        ctx.globalAlpha = glow * 0.9 * clamp01(footU * 1.55);
        ctx.fillStyle = '#3B82F6';
        roundRectPath(ctx, cx - underW * 0.5, footY + footFont * 0.78, underW, underH, underH * 0.5);
        ctx.fill();
        ctx.restore();
      }

      // Clean blue dot separator between pillars
      if (idx < 2) {
        const dotX = curX + ww + sepGap * 0.5;
        ctx.beginPath();
        ctx.arc(dotX, footY, Math.max(2.2, w * 0.0042), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.72)';
        ctx.fill();
      }

      curX += ww + sepGap;
    });
    ctx.restore();
  }
}

// ── Single-Pass Frame Renderer (supports both 9:16 native and 16:9 letterbox preview) ──
function renderSingleInstant(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  clock: number,
  aspectMode: AspectMode,
  layers: KdpCleanSealLayerFlags,
  copy: KdpCleanSealCopy,
  customPhotos?: HTMLImageElement[]
) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#030407';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Compute safe 9:16 viewport (fills 100% in 9:16; neatly pillarboxed in 16:9)
  const scale = Math.min(canvasWidth / STAGE_W, canvasHeight / STAGE_H);
  const viewW = Math.round(STAGE_W * scale);
  const viewH = Math.round(STAGE_H * scale);
  const offX = Math.round((canvasWidth - viewW) * 0.5);
  const offY = Math.round((canvasHeight - viewH) * 0.5);

  if (aspectMode === '16:9') {
    ctx.beginPath();
    ctx.rect(offX, offY, viewW, viewH);
    ctx.clip();
  }

  if (clock < CLEAN_SEAL_LEAD) {
    // Opening draws in 720x1280 stage coordinates scaled cleanly
    ctx.translate(offX, offY);
    ctx.scale(scale, scale);
    renderOpeningStage(ctx, clock, layers, copy, customPhotos);
  } else {
    // Body draws directly at native viewport pixel resolution for razor-sharp phone typography
    ctx.translate(offX, offY);
    renderBody(ctx, viewW, viewH, clock - CLEAN_SEAL_LEAD, layers, copy, customPhotos);
  }

  ctx.restore();
}

// Check if current timestamp sits inside a high-velocity peak (spin, slits, 3x3 fan-out/merge)
function isHighVelocityWindow(t: number): boolean {
  if (t >= 6.45 && t <= 7.75) return true; // spin + expand peak
  if (t >= 8.85 && t <= 9.35) return true; // bridge slit
  const lt = t - CLEAN_SEAL_LEAD;
  if (lt >= 0.85 && lt <= 1.45) return true; // We clean slit
  if (lt >= 3.25 && lt <= 3.82) return true; // We seal close
  if (lt >= 4.48 && lt <= 5.1) return true; // We seal slit
  if (lt >= 6.6 && lt <= 7.16) return true; // We paint close
  if (lt >= 7.82 && lt <= 8.44) return true; // We paint slit
  if (lt >= 10.18 && lt <= 11.18) return true; // drop-impact & 9-card explosion
  if (lt >= 12.12 && lt <= 13.82) return true; // vortex implosion + 3D flip-spin & explosive expand
  return false;
}

let shutterCanvas: HTMLCanvasElement | null = null;

/**
 * Master entry point for Krugersdorp Painting: We Clean, We Seal, We Paint (26.20s @ 60fps).
 * Includes optional 2-tap cinema shutter accumulation on high-velocity transition peaks for
 * buttery After Effects-style motion silkiness without taxing static/calm sections.
 */
export function renderKdpCleanSealFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  rawTime: number,
  aspectMode: AspectMode = '9:16',
  layers: KdpCleanSealLayerFlags = DEFAULT_KDP_CLEAN_SEAL_LAYERS,
  copy: KdpCleanSealCopy = DEFAULT_KDP_CLEAN_SEAL_COPY,
  customPhotos?: HTMLImageElement[]
) {
  ensureAssets();

  const clock = ((rawTime % CLEAN_SEAL_DURATION) + CLEAN_SEAL_DURATION) % CLEAN_SEAL_DURATION;

  // Lightweight 2-tap motion shutter blend during peak-velocity transitions
  if (layers.motionShutter && isHighVelocityWindow(clock) && typeof document !== 'undefined') {
    if (!shutterCanvas) shutterCanvas = document.createElement('canvas');
    if (shutterCanvas.width !== canvasWidth || shutterCanvas.height !== canvasHeight) {
      shutterCanvas.width = canvasWidth;
      shutterCanvas.height = canvasHeight;
    }
    const sCtx = shutterCanvas.getContext('2d')!;
    const prevT = ((clock - 0.0055) % CLEAN_SEAL_DURATION + CLEAN_SEAL_DURATION) % CLEAN_SEAL_DURATION;

    renderSingleInstant(ctx, canvasWidth, canvasHeight, clock, aspectMode, layers, copy, customPhotos);
    renderSingleInstant(sCtx, canvasWidth, canvasHeight, prevT, aspectMode, layers, copy, customPhotos);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.24;
    ctx.drawImage(shutterCanvas, 0, 0);
    ctx.restore();
    return;
  }

  renderSingleInstant(ctx, canvasWidth, canvasHeight, clock, aspectMode, layers, copy, customPhotos);
}
