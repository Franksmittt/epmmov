import { AspectMode } from './timeline';
import {
  DEFAULT_ROYAL_SPEC_ASSETS,
  DEFAULT_ROYAL_SPEC_COPY,
  DEFAULT_ROYAL_SPEC_LAYERS,
  ROYAL_SPEC_DURATION,
  ROYAL_SPEC_GROOVE_NORM_X,
  RoyalSpecCustomCopy,
  RoyalSpecImages,
  RoyalSpecLayerFlags,
} from './royalSpecTimeline';

// ============================================================================
// STUDY 48: ROYAL BLACK ROYAL MILE — 10s AUTOMOTIVE TECHNICAL SPEC REEL
// Exact frame-by-frame reverse-engineered recreation of reference commercial
// using authentic hollow transparent PNG cutouts of the real Royal Black tyre.
// ============================================================================

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, t0: number, t1: number) =>
  t1 <= t0 ? (t >= t1 ? 1 : 0) : clamp01((t - t0) / (t1 - t0));

const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutQuart = (x: number) => 1 - Math.pow(1 - clamp01(x), 4);
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutBack = (x: number) => {
  const t = clamp01(x);
  const c1 = 1.25;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// Default image cache so the studio renders immediately even before React finishes custom loads
const defaultAssetCache: Partial<Record<keyof typeof DEFAULT_ROYAL_SPEC_ASSETS, HTMLImageElement>> =
  {};
const loadingFlags: Partial<Record<keyof typeof DEFAULT_ROYAL_SPEC_ASSETS, boolean>> = {};

function getDefaultAsset(key: keyof typeof DEFAULT_ROYAL_SPEC_ASSETS): HTMLImageElement | null {
  if (defaultAssetCache[key]) return defaultAssetCache[key]!;
  if (!loadingFlags[key] && typeof Image !== 'undefined') {
    loadingFlags[key] = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      defaultAssetCache[key] = img;
    };
    img.src = DEFAULT_ROYAL_SPEC_ASSETS[key];
  }
  return null;
}

// Reusable grain pattern canvas
let grainCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainCanvas) return grainCanvas;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  const img = gctx.createImageData(160, 160);
  let seed = 4819201;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = (seed >>> 24) & 255;
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 10;
  }
  gctx.putImageData(img, 0, 0);
  grainCanvas = c;
  return c;
}

// Offscreen shadow-caster canvas so transparent tyre cutouts cast realistic long studio shadows
let shadowCanvas: HTMLCanvasElement | null = null;
function getShadowCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!shadowCanvas) shadowCanvas = document.createElement('canvas');
  if (shadowCanvas.width !== w || shadowCanvas.height !== h) {
    shadowCanvas.width = w;
    shadowCanvas.height = h;
  }
  return shadowCanvas;
}

const FONT_COND = '"Barlow Condensed", "Archivo", "Oswald", sans-serif';
const FONT_SANS = '"Plus Jakarta Sans", "DM Sans", sans-serif';

// ============================================================================
// STUDIO BACKDROP (EXACT SAMPLED GRAPHITE CYCLORAMA #53595C → #1D2123)
// ============================================================================

function drawStudioBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  // Base diagonal matte graphite gradient matching sampled video corners
  const grad = ctx.createLinearGradient(0, 0, w * 0.92, h * 0.98);
  grad.addColorStop(0.0, '#545a5d');
  grad.addColorStop(0.28, '#464c4f');
  grad.addColorStop(0.58, '#33383b');
  grad.addColorStop(0.85, '#222628');
  grad.addColorStop(1.0, '#1c2022');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Upper-left softbox studio keylight wash (subtle breathing drift)
  const driftX = Math.sin(t * 0.55) * w * 0.025;
  const key = ctx.createRadialGradient(
    w * 0.14 + driftX,
    h * 0.08,
    w * 0.02,
    w * 0.25 + driftX,
    h * 0.22,
    Math.max(w, h) * 0.78
  );
  key.addColorStop(0, 'rgba(130, 140, 145, 0.17)');
  key.addColorStop(0.45, 'rgba(85, 92, 96, 0.06)');
  key.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, w, h);

  // Subtle bottom-right studio vignette depth
  const vig = ctx.createRadialGradient(
    w * 0.48,
    h * 0.45,
    Math.min(w, h) * 0.25,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.85
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(6,8,10,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

// ============================================================================
// REALISTIC DIRECTIONAL STUDIO WALL SHADOW (MULTI-STEP LONG CAST DOWN-RIGHT)
// ============================================================================

function drawDirectionalCutout(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  drawH: number,
  scaleX: number,
  alpha: number,
  castShadow: boolean,
  shadowIntensity = 1.0,
  stickerImg?: HTMLImageElement | null,
  stickerPadRatio = 0.082
) {
  if (!img || !img.complete || img.naturalWidth <= 0 || alpha <= 0.002) return;
  const aspect = img.naturalWidth / img.naturalHeight;
  const drawW = drawH * aspect * scaleX;
  const x = cx - drawW / 2;
  const y = cy - drawH / 2;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Multi-layer elongated directional studio shadow down-and-right (+46° angle)
  if (castShadow) {
    const shadowSource = stickerImg && stickerImg.complete && stickerImg.naturalWidth > 0 ? stickerImg : img;
    const isSticker = shadowSource === stickerImg;
    const sw = isSticker ? drawW * (1 + stickerPadRatio) : drawW;
    const sh = isSticker ? drawH * (1 + stickerPadRatio * 0.72) : drawH;
    const sx = cx - sw / 2;
    const sy = cy - sh / 2;

    // Create dark silhouette once in a small offscreen canvas for super-clean elongated shadow casting
    const offW = Math.min(360, Math.max(80, Math.round(sw * 0.5)));
    const offH = Math.min(480, Math.max(80, Math.round(sh * 0.5)));
    const sc = getShadowCanvas(offW, offH);
    if (sc) {
      const sctx = sc.getContext('2d');
      if (sctx) {
        sctx.clearRect(0, 0, offW, offH);
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(shadowSource, 0, 0, offW, offH);
        sctx.globalCompositeOperation = 'source-in';
        sctx.fillStyle = '#07090b';
        sctx.fillRect(0, 0, offW, offH);

        // 5 stacked stepped shadow passes creating the iconic smooth long raking wall shadow
        const steps = [
          { dx: 0.028, dy: 0.032, blur: 10, a: 0.34 },
          { dx: 0.070, dy: 0.082, blur: 20, a: 0.24 },
          { dx: 0.130, dy: 0.150, blur: 32, a: 0.16 },
          { dx: 0.210, dy: 0.245, blur: 46, a: 0.10 },
          { dx: 0.300, dy: 0.355, blur: 60, a: 0.06 },
        ];
        for (const st of steps) {
          ctx.save();
          ctx.globalAlpha = alpha * st.a * shadowIntensity;
          ctx.filter = `blur(${Math.round(st.blur * (drawH / 760))}px)`;
          ctx.drawImage(
            sc,
            sx + drawH * st.dx,
            sy + drawH * st.dy,
            sw * (1 + st.dx * 0.14),
            sh * (1 + st.dy * 0.1)
          );
          ctx.restore();
        }
      }
    }
  }

  // Optional die-cut solid white vinyl sticker backing (Act 1)
  if (stickerImg && stickerImg.complete && stickerImg.naturalWidth > 0) {
    const stAspect = stickerImg.naturalWidth / stickerImg.naturalHeight;
    // Exact pixel ratio between sticker (957x1251) and cutout (885x1179): height ratio = 1251/1179 = 1.06107
    const stH = drawH * 1.0611;
    const stW = stH * stAspect * scaleX;
    ctx.drawImage(stickerImg, cx - stW / 2, cy - stH / 2, stW, stH);
  }

  // Main sharp hollow tyre PNG cutout
  ctx.drawImage(img, x, y, drawW, drawH);

  ctx.restore();
}

// ============================================================================
// TYPOGRAPHY & HUD HELPER PRIMITIVES (WITH UNIFIED DIRECTIONAL WALL SHADOWS)
// ============================================================================

function drawShadowedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign,
  shadowStrength = 1.0,
  letterSpacingPx = 0
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${letterSpacingPx}px`;
  }

  if (shadowStrength > 0.01) {
    // 2-layer long directional raking shadow matching the studio lighting angle
    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${0.42 * shadowStrength})`;
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 14;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${0.58 * shadowStrength})`;
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  } else {
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  ctx.restore();
}

/**
 * Draws the signature crisp white bullseye node + 45° elbow leader line + horizontal underline.
 */
function drawHudLeaderLine(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  elbowX: number,
  elbowY: number,
  endX: number,
  progress: number,
  u: number,
  endDot = false
) {
  if (progress <= 0.005) return;
  const pNode = easeOutBack(seg(progress, 0.0, 0.35));
  const pLine1 = easeOutCubic(seg(progress, 0.15, 0.62));
  const pLine2 = easeOutCubic(seg(progress, 0.55, 1.0));

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, 1.8 * u);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Subtle shadow under crisp HUD line
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 6 * u;
  ctx.shadowOffsetX = 3 * u;
  ctx.shadowOffsetY = 4 * u;

  // Bullseye anchor ring + center dot
  const outerR = 11.5 * u * pNode;
  const innerR = 4.6 * u * pNode;
  if (outerR > 0.5) {
    ctx.beginPath();
    ctx.arc(anchorX, anchorY, outerR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = Math.max(1.1, 1.5 * u);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(anchorX, anchorY, innerR, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // Segment 1: anchor -> elbow
  if (pLine1 > 0.005) {
    const curX = lerp(anchorX, elbowX, pLine1);
    const curY = lerp(anchorY, elbowY, pLine1);
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.lineTo(curX, curY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.lineWidth = Math.max(1.2, 1.7 * u);
    ctx.stroke();
  }

  // Segment 2: elbow -> endX
  if (pLine2 > 0.005) {
    const curEndX = lerp(elbowX, endX, pLine2);
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.lineTo(curEndX, elbowY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.lineWidth = Math.max(1.2, 1.7 * u);
    ctx.stroke();

    if (endDot && pLine2 > 0.85) {
      const dotA = seg(pLine2, 0.85, 1.0);
      ctx.beginPath();
      ctx.arc(endX + (endX < elbowX ? -8 * u : 8 * u), elbowY, 2.4 * u * dotA, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draws the diagonal industrial hatch bar (`//////` + optional solid tail block) seen in Acts 3 & 4.
 */
function drawDiagonalHatchBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  slashes: number,
  solidTailRatio: number,
  alpha: number,
  u: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const skew = h * 0.58;
  const slashZoneW = w * (1 - solidTailRatio);
  const step = slashZoneW / Math.max(1, slashes);
  const barW = step * 0.48;

  for (let i = 0; i < slashes; i++) {
    const sx = x + i * step;
    const fade = 0.32 + (i / Math.max(1, slashes - 1)) * 0.68;
    ctx.fillStyle = `rgba(255, 255, 255, ${fade.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(sx + skew, y);
    ctx.lineTo(sx + skew + barW, y);
    ctx.lineTo(sx + barW, y + h);
    ctx.lineTo(sx, y + h);
    ctx.closePath();
    ctx.fill();
  }

  if (solidTailRatio > 0.02) {
    const tx = x + slashZoneW + 2 * u;
    const tw = Math.max(0, w - slashZoneW - 2 * u);
    ctx.fillStyle = 'rgba(235, 240, 245, 0.92)';
    ctx.beginPath();
    ctx.moveTo(tx + skew, y);
    ctx.lineTo(tx + tw, y);
    ctx.lineTo(tx + tw, y + h);
    ctx.lineTo(tx, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Custom crisp vector Wet-Grip circular swirl + raindrop/tread emblem (Act 2).
 */
function drawWetGripIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  alpha: number,
  u: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, 2.2 * u);
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8 * u;
  ctx.shadowOffsetX = 4 * u;
  ctx.shadowOffsetY = 5 * u;

  // Outer dynamic circular water-evacuation swirl arc (295 deg)
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI * 0.72, Math.PI * 0.92);
  ctx.stroke();

  // Arrow tip on swirl end
  const ax = cx + Math.cos(Math.PI * 0.92) * r;
  const ay = cy + Math.sin(Math.PI * 0.92) * r;
  ctx.beginPath();
  ctx.moveTo(ax - 4 * u, ay - 6 * u);
  ctx.lineTo(ax, ay);
  ctx.lineTo(ax + 6 * u, ay - 2.5 * u);
  ctx.stroke();

  // Inner stylized water droplet + grip chevron
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.52);
  ctx.bezierCurveTo(
    cx + r * 0.44,
    cy + r * 0.02,
    cx + r * 0.42,
    cy + r * 0.50,
    cx,
    cy + r * 0.50
  );
  ctx.bezierCurveTo(
    cx - r * 0.42,
    cy + r * 0.50,
    cx - r * 0.44,
    cy + r * 0.02,
    cx,
    cy - r * 0.52
  );
  ctx.stroke();

  // Internal tread wave cut inside droplet
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.18, cy + r * 0.14);
  ctx.quadraticCurveTo(cx, cy - r * 0.04, cx + r * 0.18, cy + r * 0.16);
  ctx.stroke();

  ctx.restore();
}

/**
 * Live animated 5-Frequency Acoustic Cancellation Waveform (Act 3).
 * High-amplitude jagged resonance on the left smoothly damped to calm silence on the right.
 */
function drawAcousticWaveform(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  amp: number,
  revealProgress: number,
  phase: number,
  alpha: number,
  u: number
) {
  if (revealProgress <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = 'rgba(245, 248, 250, 0.92)';
  ctx.lineWidth = Math.max(1.4, 2.0 * u);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 7 * u;
  ctx.shadowOffsetX = 4 * u;
  ctx.shadowOffsetY = 6 * u;

  // Faint horizontal baseline
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = Math.max(0.8, 1.0 * u);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width * revealProgress, y);
  ctx.stroke();
  ctx.restore();

  const samples = 140;
  const activeSamples = Math.max(2, Math.floor(samples * revealProgress));
  ctx.beginPath();
  for (let i = 0; i <= activeSamples; i++) {
    const p = i / samples; // 0 -> 1
    const px = x + p * width;

    // 5-frequency harmonic burst peaking around p=0.35 then smoothly attenuating into quiet cabin comfort
    const burstEnv =
      Math.exp(-Math.pow((p - 0.36) / 0.17, 2)) * 1.0 +
      Math.exp(-Math.pow((p - 0.12) / 0.11, 2)) * 0.55 +
      Math.exp(-Math.pow((p - 0.72) / 0.18, 2)) * 0.34;
    const edgeTaper = Math.sin(clamp01(p / 0.06) * Math.PI * 0.5) * Math.sin(clamp01((1 - p) / 0.08) * Math.PI * 0.5);

    const w1 = Math.sin(p * 34 - phase * 6.0);
    const w2 = Math.sin(p * 62 + phase * 4.2) * 0.65;
    const w3 = Math.sin(p * 98 - phase * 9.0) * 0.42;
    const w4 = Math.sin(p * 17 + phase * 2.1) * 0.38;
    const val = ((w1 + w2 + w3 + w4) / 2.2) * burstEnv * edgeTaper * amp;

    if (i === 0) ctx.moveTo(px, y + val);
    else ctx.lineTo(px, y + val);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Glowing Electric-Cyan Water-Evacuation Flow Arrows locked pixel-for-pixel onto the 4 grooves (Act 2).
 */
function drawAquaplaningWaterFlows(
  ctx: CanvasRenderingContext2D,
  tyreX: number,
  tyreY: number,
  tyreW: number,
  tyreH: number,
  localT: number, // 0..2.0 inside Act 2
  u: number
) {
  if (localT < 0.36) return;

  // Staggered stream launches matching the exact organic flow choreography from frames 13..20
  const streams = [
    { grooveIdx: 0, start: 0.48, dur: 0.95, yStart: 0.10, yEnd: 0.80 },
    { grooveIdx: 1, start: 0.68, dur: 0.98, yStart: 0.14, yEnd: 0.93 },
    { grooveIdx: 2, start: 0.40, dur: 0.90, yStart: 0.08, yEnd: 0.72 },
    { grooveIdx: 3, start: 0.56, dur: 0.96, yStart: 0.12, yEnd: 0.86 },
  ];

  // Subtle top intake water flares at top of grooves 2 & 3 (as seen in frame_018.png)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const s of streams) {
    const gx = tyreX + tyreW * ROYAL_SPEC_GROOVE_NORM_X[s.grooveIdx];
    const p = seg(localT, s.start, s.start + s.dur);
    if (p <= 0.005) continue;

    // Fade out gently near the act cut (t = 1.82..2.0)
    const exitFade = 1 - seg(localT, 1.80, 1.98);
    const ep = easeOutCubic(p);

    const headY = tyreY + tyreH * lerp(s.yStart, s.yEnd, ep);
    // Tail trails behind head, leaving a long luminous streak down the groove
    const tailP = easeOutCubic(seg(localT, s.start + 0.16, s.start + s.dur + 0.65));
    const tailY = tyreY + tyreH * lerp(s.yStart, s.yStart + 0.24, tailP);

    const streamAlpha = clamp01(p * 3.5) * exitFade;

    // 1. Wide outer electric-blue neon bloom
    const bloomGrad = ctx.createLinearGradient(gx, tailY, gx, headY);
    bloomGrad.addColorStop(0, 'rgba(14, 165, 233, 0)');
    bloomGrad.addColorStop(0.25, `rgba(14, 165, 233, ${(0.42 * streamAlpha).toFixed(3)})`);
    bloomGrad.addColorStop(0.85, `rgba(56, 189, 248, ${(0.85 * streamAlpha).toFixed(3)})`);
    bloomGrad.addColorStop(1, `rgba(186, 230, 253, ${(0.95 * streamAlpha).toFixed(3)})`);

    ctx.save();
    ctx.strokeStyle = bloomGrad;
    ctx.lineWidth = 10.5 * u;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#0ea5e9';
    ctx.shadowBlur = 22 * u;
    ctx.beginPath();
    ctx.moveTo(gx, tailY);
    ctx.lineTo(gx, headY - 4 * u);
    ctx.stroke();

    // 2. Crisp bright cyan body
    ctx.strokeStyle = bloomGrad;
    ctx.lineWidth = 4.2 * u;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10 * u;
    ctx.beginPath();
    ctx.moveTo(gx, tailY + (headY - tailY) * 0.1);
    ctx.lineTo(gx, headY - 2 * u);
    ctx.stroke();

    // 3. Hot white-cyan core filament
    const coreGrad = ctx.createLinearGradient(gx, tailY, gx, headY);
    coreGrad.addColorStop(0, 'rgba(255,255,255,0)');
    coreGrad.addColorStop(0.55, `rgba(224,242,254,${(0.65 * streamAlpha).toFixed(3)})`);
    coreGrad.addColorStop(1, `rgba(255,255,255,${(0.98 * streamAlpha).toFixed(3)})`);
    ctx.strokeStyle = coreGrad;
    ctx.lineWidth = 1.8 * u;
    ctx.shadowBlur = 4 * u;
    ctx.beginPath();
    ctx.moveTo(gx, tailY + (headY - tailY) * 0.25);
    ctx.lineTo(gx, headY - 2 * u);
    ctx.stroke();

    // 4. Sharp glowing chevron arrowhead (▼) at the stream tip
    const tipSize = 11.5 * u;
    ctx.fillStyle = `rgba(186, 230, 253, ${(0.98 * streamAlpha).toFixed(3)})`;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 16 * u;
    ctx.beginPath();
    ctx.moveTo(gx, headY + tipSize * 0.65);
    ctx.lineTo(gx - tipSize * 0.72, headY - tipSize * 0.45);
    ctx.lineTo(gx, headY - tipSize * 0.12);
    ctx.lineTo(gx + tipSize * 0.72, headY - tipSize * 0.45);
    ctx.closePath();
    ctx.fill();

    // Secondary fast pulse bead travelling down the groove for living hydraulic feel
    const pulseCycle = ((localT - s.start) * 1.35) % 1;
    if (localT > s.start + 0.35 && pulseCycle > 0 && pulseCycle < 0.92) {
      const py = lerp(tailY, headY, pulseCycle);
      const pa = Math.sin(pulseCycle * Math.PI) * 0.75 * exitFade;
      const rad = ctx.createRadialGradient(gx, py, 0, gx, py, 14 * u);
      rad.addColorStop(0, `rgba(224, 242, 254, ${pa.toFixed(3)})`);
      rad.addColorStop(0.45, `rgba(56, 189, 248, ${(pa * 0.6).toFixed(3)})`);
      rad.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(gx, py, 14 * u, 0, Math.PI * 2);
      ctx.fill();
    }

    // Upper groove water-entry glow spark (matching upper blue glow in frame_018)
    const entryA = (0.45 + 0.35 * Math.sin(localT * 8 + s.grooveIdx * 1.7)) * exitFade * clamp01(p * 2);
    const entryY = tyreY + tyreH * (s.yStart + 0.02);
    const eg = ctx.createRadialGradient(gx, entryY, 0, gx, entryY, 13 * u);
    eg.addColorStop(0, `rgba(186, 230, 253, ${(entryA * 0.85).toFixed(3)})`);
    eg.addColorStop(0.5, `rgba(56, 189, 248, ${(entryA * 0.45).toFixed(3)})`);
    eg.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(gx, entryY, 13 * u, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
  ctx.restore();
}

/**
 * Mini tyre-belt icon for Act 4 (Internal Belt Sheet).
 */
function drawBeltMiniIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  alpha: number,
  u: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = Math.max(1.1, 1.5 * u);

  // Outer semicircle arc representing radial belt plies
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.15, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();

  // Compact vertical tyre block rectangle with internal grooves
  const bw = r * 1.1;
  const bh = r * 1.35;
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 3 * u);
  ctx.stroke();

  // 3 tiny vertical groove lines inside mini tyre
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * bw * 0.23, cy - bh * 0.44);
    ctx.lineTo(cx + i * bw * 0.23, cy + bh * 0.44);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// MAIN FRAME RENDERER (60FPS DETERMINISTIC)
// ============================================================================

export function renderRoyalSpecFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  _aspect: AspectMode,
  layers: RoyalSpecLayerFlags = DEFAULT_ROYAL_SPEC_LAYERS,
  copy: RoyalSpecCustomCopy = DEFAULT_ROYAL_SPEC_COPY,
  images?: RoyalSpecImages
) {
  const t = ((timeSec % ROYAL_SPEC_DURATION) + ROYAL_SPEC_DURATION) % ROYAL_SPEC_DURATION;

  // Compute safe virtual 9:16 coordinate box so layout looks crisp in 9:16 AND adapts cleanly to 16:9/1:1
  const stageW = Math.min(width, (height * 9) / 16);
  const stageH = height;
  const ox = (width - stageW) / 2;
  const oy = 0;
  const u = stageW / 720; // exact 720×1280 reference scale unit

  // Resolve loaded cutouts (user override -> default hollow PNGs)
  const right34Img = images?.right34 ?? getDefaultAsset('right34');
  const stickerImg =
    images?.right34
      ? null
      : (images?.right34Sticker ?? getDefaultAsset('right34Sticker'));
  const frontImg = images?.frontTread ?? getDefaultAsset('frontTread');
  const left34Img = images?.left34 ?? getDefaultAsset('left34');

  // 1. Studio matte graphite cyclorama backdrop
  drawStudioBackdrop(ctx, width, height, t);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();

  // ==========================================================================
  // ACT 1 (0.00s – 2.00s): STICKER HERO POP → LEFT SLIDE → SUMMER TOURING TYRE
  // ==========================================================================
  if (t < 2.0) {
    const popP = easeOutBack(seg(t, 0.0, 0.62));
    const slideLeftP = easeInOutCubic(seg(t, 0.92, 1.46));
    const exitFade = 1 - seg(t, 1.88, 2.0);

    // Tyre scale & position: pops dead-center (50%), then glides left to 11.5%
    const tyreScale = lerp(0.56, 1.0, popP);
    const tyreH = stageH * 0.455 * tyreScale;
    const panOffsetX = lerp(0, -stageW * 0.385, slideLeftP);
    const tyreCx = ox + stageW * 0.5 + panOffsetX;
    const tyreCy = oy + stageH * 0.502;

    // Subtle crisp architectural L-brackets around hero title/tyre (fade out smoothly during slide)
    const bracketIn = easeOutCubic(seg(t, 0.25, 0.72));
    const bracketOut = 1 - seg(t, 0.90, 1.18);
    const bracketAlpha = bracketIn * bracketOut * exitFade;
    if (layers.technicalHudLines && bracketAlpha > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 * bracketAlpha).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, 1.6 * u);

      // Top-left corner bracket above ROYAL BLACK
      const tlX = ox + stageW * 0.16 + panOffsetX;
      const tlY = oy + stageH * 0.175;
      ctx.beginPath();
      ctx.moveTo(tlX, tlY + 34 * u * bracketIn);
      ctx.lineTo(tlX, tlY);
      ctx.lineTo(tlX + 125 * u * bracketIn, tlY);
      ctx.stroke();

      // Bottom-right vertical & horizontal framing bracket wrapping ROYAL MILE
      const brX = ox + stageW * 0.83 + panOffsetX;
      const brY = oy + stageH * 0.862;
      ctx.beginPath();
      ctx.moveTo(brX, brY - 360 * u * bracketIn);
      ctx.lineTo(brX, brY);
      ctx.lineTo(brX - 150 * u * bracketIn, brY);
      ctx.stroke();

      // Bottom-left fine hairline rule under ROYAL MILE
      ctx.beginPath();
      ctx.moveTo(ox + stageW * 0.27 + panOffsetX, brY);
      ctx.lineTo(ox + stageW * (0.27 + 0.28 * bracketIn) + panOffsetX, brY);
      ctx.stroke();
      ctx.restore();
    }

    // Hero hollow 3/4 tyre + bold white die-cut sticker backing
    drawDirectionalCutout(
      ctx,
      right34Img,
      tyreCx,
      tyreCy,
      tyreH,
      1.0,
      exitFade,
      layers.studioWallShadow,
      1.05,
      layers.whiteStickerOutline ? stickerImg : null
    );

    // Top & Bottom Brand/Model Titles (slide together with the tyre during pan!)
    const topReveal = easeOutQuart(seg(t, 0.14, 0.62));
    const botReveal = easeOutQuart(seg(t, 0.30, 0.72));

    if (topReveal > 0.01) {
      ctx.save();
      ctx.globalAlpha = topReveal * exitFade;
      drawShadowedText(
        ctx,
        copy.brandName.toUpperCase(),
        tyreCx,
        oy + stageH * 0.236 + (1 - topReveal) * 26 * u,
        `italic 700 ${Math.round(74 * u)}px ${FONT_COND}`,
        '#f4f6f8',
        'center',
        layers.studioWallShadow ? 1.0 : 0,
        3.5 * u
      );
      ctx.restore();
    }

    if (botReveal > 0.01) {
      ctx.save();
      ctx.globalAlpha = botReveal * exitFade;
      drawShadowedText(
        ctx,
        copy.modelName.toUpperCase(),
        tyreCx,
        oy + stageH * 0.808 + (1 - botReveal) * 24 * u,
        `italic 700 ${Math.round(74 * u)}px ${FONT_COND}`,
        '#f4f6f8',
        'center',
        layers.studioWallShadow ? 1.0 : 0,
        3.5 * u
      );
      ctx.restore();
    }

    // Right-Side Callout: SUMMER TOURING TYRE / High Mileage Performance (1.10s – 2.00s)
    const calloutP = seg(t, 1.08, 1.56);
    if (calloutP > 0.005) {
      const anchorX = ox + stageW * 0.278;
      const anchorY = oy + stageH * 0.443;
      const elbowX = ox + stageW * 0.508;
      const elbowY = oy + stageH * 0.560;
      const endX = ox + stageW * 0.875;

      if (layers.technicalHudLines) {
        ctx.save();
        ctx.globalAlpha = exitFade;
        drawHudLeaderLine(ctx, anchorX, anchorY, elbowX, elbowY, endX, calloutP, u, false);
        ctx.restore();
      }

      const txtP = easeOutQuart(seg(t, 1.18, 1.58));
      const subP = easeOutCubic(seg(t, 1.32, 1.72));
      const textX = ox + stageW * 0.525;

      if (txtP > 0.01) {
        ctx.save();
        ctx.globalAlpha = txtP * exitFade;
        drawShadowedText(
          ctx,
          copy.touringHeadlineA.toUpperCase(),
          textX + (1 - txtP) * 28 * u,
          oy + stageH * 0.505,
          `italic 700 ${Math.round(52 * u)}px ${FONT_COND}`,
          '#ffffff',
          'left',
          layers.studioWallShadow ? 0.9 : 0,
          1.5 * u
        );
        drawShadowedText(
          ctx,
          copy.touringHeadlineB.toUpperCase(),
          textX + (1 - txtP) * 34 * u,
          oy + stageH * 0.547,
          `italic 700 ${Math.round(52 * u)}px ${FONT_COND}`,
          '#ffffff',
          'left',
          layers.studioWallShadow ? 0.9 : 0,
          1.5 * u
        );
        ctx.restore();
      }

      if (subP > 0.01) {
        ctx.save();
        ctx.globalAlpha = subP * 0.84 * exitFade;
        drawShadowedText(
          ctx,
          copy.touringSubhead,
          textX + (1 - subP) * 18 * u,
          oy + stageH * 0.587,
          `italic 300 ${Math.round(25 * u)}px ${FONT_SANS}`,
          '#d8dde2',
          'left',
          layers.studioWallShadow ? 0.65 : 0,
          0.3 * u
        );
        ctx.restore();
      }
    }
  }

  // ==========================================================================
  // ACTS 2, 3 & 4 (2.00s – 8.00s): CONTINUOUS STRAIGHT-ON FRONT TREAD CAMERA
  // Seamless single-shot choreography:
  //   Act 2 (2.0–4.0s): Right-of-center + 4× Aquaplaning Cyan Flow Arrows
  //   Act 3 (4.0–5.8s): Macro whip-pan right + 5-Frequency Variable Pitch Wave
  //   Act 4 (5.8–8.0s): Dead-center pull-back + Dual-Sided Engineering Specs
  // ==========================================================================
  if (t >= 2.0 && t < 8.15) {
    // Compute continuous camera coordinates for the straight-on tread PNG!
    const act2Entry = easeOutQuart(seg(t, 2.0, 2.38));
    const panToAct3 = easeInOutCubic(seg(t, 3.92, 4.34));
    const pullToAct4 = easeInOutCubic(seg(t, 5.72, 6.18));
    const exitToAct5 = easeInOutCubic(seg(t, 7.90, 8.15));

    // Smooth X position across Acts 2 → 3 → 4
    let tyreCxNorm = lerp(0.51, 0.615, act2Entry);
    tyreCxNorm = lerp(tyreCxNorm, 0.93, panToAct3);
    tyreCxNorm = lerp(tyreCxNorm, 0.50, pullToAct4);

    // Smooth height scale across Acts 2 → 3 → 4
    let tyreHNorm = lerp(0.58, 0.65, act2Entry);
    tyreHNorm = lerp(tyreHNorm, 0.84, panToAct3);
    tyreHNorm = lerp(tyreHNorm, 0.455, pullToAct4);

    // Subtle rotation squeeze on handoff to Act 5
    const handoffScaleX = lerp(1.0, 0.72, exitToAct5);
    const frontAlpha =
      easeOutCubic(seg(t, 2.0, 2.12)) * (1 - exitToAct5);

    const tyreCx = ox + stageW * tyreCxNorm;
    const tyreCy = oy + stageH * 0.50;
    const tyreH = stageH * tyreHNorm;
    const frontAspect =
      frontImg && frontImg.naturalHeight > 0
        ? frontImg.naturalWidth / frontImg.naturalHeight
        : 554 / 1151;
    const tyreW = tyreH * frontAspect * handoffScaleX;
    const tyreLeft = tyreCx - tyreW / 2;
    const tyreTop = tyreCy - tyreH / 2;

    // Render straight-on hollow Royal Black Royal Mile tread PNG + unified studio wall shadow
    drawDirectionalCutout(
      ctx,
      frontImg,
      tyreCx,
      tyreCy,
      tyreH,
      handoffScaleX,
      frontAlpha,
      layers.studioWallShadow,
      1.0
    );

    // ------------------------------------------------------------------------
    // ACT 2 OVERLAY (2.00s – 4.00s): 4× AQUAPLANING GROOVES + CYAN FLOW ARROWS
    // ------------------------------------------------------------------------
    if (t >= 2.0 && t < 4.10) {
      const localT = t - 2.0;
      const hudIn = seg(localT, 0.14, 0.58);
      const hudOut = 1 - seg(localT, 1.85, 2.04);

      // 4 Electric-Cyan Water Evacuation Arrows locked onto the 4 exact grooves!
      if (layers.aquaplaningWaterFlow && hudOut > 0.01) {
        ctx.save();
        ctx.globalAlpha = hudOut;
        drawAquaplaningWaterFlows(ctx, tyreLeft, tyreTop, tyreW, tyreH, localT, u);
        ctx.restore();
      }

      if (hudIn > 0.005 && hudOut > 0.005) {
        // Anchor onto left outer shoulder block of the straight-on tyre
        const anchorX = tyreLeft + tyreW * 0.165;
        const anchorY = oy + stageH * 0.530;
        const elbowX = ox + stageW * 0.285;
        const elbowY = oy + stageH * 0.450;
        const endX = ox + stageW * 0.055;

        if (layers.technicalHudLines) {
          ctx.save();
          ctx.globalAlpha = hudOut;
          drawHudLeaderLine(ctx, anchorX, anchorY, elbowX, elbowY, endX, hudIn, u, true);
          ctx.restore();
        }

        // Left-aligned / centered bold italic title above rule
        const titleP = easeOutQuart(seg(localT, 0.18, 0.58));
        const iconP = easeOutBack(seg(localT, 0.34, 0.72));
        const labelCenterX = ox + stageW * 0.170;

        if (titleP > 0.01) {
          ctx.save();
          ctx.globalAlpha = titleP * hudOut;
          const slideY = (1 - titleP) * 18 * u;
          const lines = copy.aquaplaningTitle.toUpperCase().split('\n');
          drawShadowedText(
            ctx,
            '4X',
            labelCenterX,
            oy + stageH * 0.370 + slideY,
            `italic 700 ${Math.round(48 * u)}px ${FONT_COND}`,
            '#ffffff',
            'center',
            layers.studioWallShadow ? 0.95 : 0,
            1.5 * u
          );
          drawShadowedText(
            ctx,
            lines[0] ?? 'AQUAPLANING',
            labelCenterX,
            oy + stageH * 0.405 + slideY,
            `italic 700 ${Math.round(45 * u)}px ${FONT_COND}`,
            '#ffffff',
            'center',
            layers.studioWallShadow ? 0.95 : 0,
            1.2 * u
          );
          drawShadowedText(
            ctx,
            lines[1] ?? 'GROOVES',
            labelCenterX,
            oy + stageH * 0.440 + slideY,
            `italic 700 ${Math.round(45 * u)}px ${FONT_COND}`,
            '#ffffff',
            'center',
            layers.studioWallShadow ? 0.95 : 0,
            1.2 * u
          );
          ctx.restore();
        }

        // Circular Wet Grip emblem + label below the rule
        if (iconP > 0.01) {
          drawWetGripIcon(
            ctx,
            labelCenterX,
            oy + stageH * 0.483,
            21 * u * iconP,
            clamp01(iconP) * hudOut,
            u
          );
          ctx.save();
          ctx.globalAlpha = clamp01(iconP) * 0.9 * hudOut;
          drawShadowedText(
            ctx,
            copy.wetGripLabel.toUpperCase(),
            labelCenterX,
            oy + stageH * 0.520,
            `italic 600 ${Math.round(23 * u)}px ${FONT_COND}`,
            '#e4e8ec',
            'center',
            layers.studioWallShadow ? 0.7 : 0,
            1.4 * u
          );
          ctx.restore();
        }
      }
    }

    // ------------------------------------------------------------------------
    // ACT 3 OVERLAY (4.00s – 5.80s): 5-FREQUENCY VARIABLE PITCH & ACOUSTIC WAVE
    // ------------------------------------------------------------------------
    if (t >= 4.02 && t < 5.88) {
      const localT = t - 4.0;
      const hudIn = seg(localT, 0.14, 0.62);
      const hudOut = 1 - seg(localT, 1.66, 1.84);

      if (hudIn > 0.005 && hudOut > 0.005) {
        const anchorX = tyreLeft + tyreW * 0.14;
        const anchorY = oy + stageH * 0.532;
        const elbowX = ox + stageW * 0.560;
        const elbowY = oy + stageH * 0.452;
        const endX = ox + stageW * 0.365;

        if (layers.technicalHudLines) {
          ctx.save();
          ctx.globalAlpha = hudOut;
          drawHudLeaderLine(ctx, anchorX, anchorY, elbowX, elbowY, endX, hudIn, u, false);
          ctx.restore();
        }

        // 5-frequency diagonal slash-hatch + solid bar right above horizontal leader
        const hatchP = easeOutCubic(seg(localT, 0.25, 0.64));
        if (layers.technicalHudLines && hatchP > 0.01) {
          drawDiagonalHatchBar(
            ctx,
            ox + stageW * 0.375,
            oy + stageH * 0.436,
            stageW * 0.182 * hatchP,
            10.5 * u,
            5,
            0.44,
            hatchP * hudOut,
            u
          );
        }

        // Headline: 5-FREQUENCY / VARIABLE PITCH
        const headP = easeOutQuart(seg(localT, 0.14, 0.56));
        if (headP > 0.01) {
          ctx.save();
          ctx.globalAlpha = headP * hudOut;
          const slideX = (1 - headP) * -28 * u;
          drawShadowedText(
            ctx,
            copy.pitchTitleA.toUpperCase(),
            ox + stageW * 0.525 + slideX,
            oy + stageH * 0.376,
            `italic 700 ${Math.round(54 * u)}px ${FONT_COND}`,
            '#ffffff',
            'right',
            layers.studioWallShadow ? 0.95 : 0,
            1.6 * u
          );
          drawShadowedText(
            ctx,
            copy.pitchTitleB.toUpperCase(),
            ox + stageW * 0.525 + slideX,
            oy + stageH * 0.420,
            `italic 700 ${Math.round(54 * u)}px ${FONT_COND}`,
            '#ffffff',
            'right',
            layers.studioWallShadow ? 0.95 : 0,
            1.6 * u
          );
          ctx.restore();
        }

        // Subhead: SILENT (Bold Italic) + CABIN COMFORT (Light Italic)
        const subP = easeOutCubic(seg(localT, 0.32, 0.72));
        if (subP > 0.01) {
          const sx = ox + stageW * 0.075;
          const sy = oy + stageH * 0.588;
          ctx.save();
          ctx.globalAlpha = subP * hudOut;
          ctx.font = `italic 700 ${Math.round(32 * u)}px ${FONT_COND}`;
          const boldW = ctx.measureText(copy.silentBold.toUpperCase() + ' ').width;
          drawShadowedText(
            ctx,
            copy.silentBold.toUpperCase(),
            sx,
            sy,
            `italic 700 ${Math.round(32 * u)}px ${FONT_COND}`,
            '#ffffff',
            'left',
            layers.studioWallShadow ? 0.85 : 0,
            1.0 * u
          );
          drawShadowedText(
            ctx,
            copy.silentLight.toUpperCase(),
            sx + boldW + 4 * u,
            sy,
            `italic 300 ${Math.round(32 * u)}px ${FONT_COND}`,
            '#dce2e8',
            'left',
            layers.studioWallShadow ? 0.75 : 0,
            1.2 * u
          );
          ctx.restore();
        }

        // Live Damped Acoustic Waveform beneath SILENT CABIN COMFORT
        if (layers.acousticWaveform) {
          const waveReveal = easeOutCubic(seg(localT, 0.36, 1.05));
          drawAcousticWaveform(
            ctx,
            ox + stageW * 0.075,
            oy + stageH * 0.630,
            stageW * 0.435,
            26 * u,
            waveReveal,
            localT * 1.15,
            hudOut * clamp01(waveReveal * 2),
            u
          );
        }
      }
    }

    // ------------------------------------------------------------------------
    // ACT 4 OVERLAY (5.80s – 8.00s): DUAL-SIDED FULL ENGINEERING SPEC BREAKDOWN
    // ------------------------------------------------------------------------
    if (t >= 5.95 && t < 8.05) {
      const localT = t - 5.95;
      const hudOut = 1 - seg(localT, 1.85, 2.06);

      // Clean safe margins inside 720×1280 so ZERO text clips on left or right edges!
      // 1. LEFT-TOP: INTERNAL BELT SHEET
      const pL1 = seg(localT, 0.06, 0.52);
      if (pL1 > 0.005 && hudOut > 0.005) {
        const ax = tyreLeft + tyreW * 0.13;
        const ay = oy + stageH * 0.478;
        const ex = ox + stageW * 0.275;
        const ey = oy + stageH * 0.422;
        const endX = ox + stageW * 0.045;

        if (layers.technicalHudLines) {
          ctx.save();
          ctx.globalAlpha = hudOut;
          drawHudLeaderLine(ctx, ax, ay, ex, ey, endX, pL1, u, false);
          ctx.restore();
        }

        const tp = easeOutCubic(seg(pL1, 0.25, 0.95));
        if (tp > 0.01) {
          ctx.save();
          ctx.globalAlpha = tp * hudOut;
          drawShadowedText(
            ctx,
            copy.beltSpec.toUpperCase(),
            ox + stageW * 0.270,
            ey - 10 * u,
            `italic 700 ${Math.round(25 * u)}px ${FONT_COND}`,
            '#ffffff',
            'right',
            layers.studioWallShadow ? 0.8 : 0,
            0.8 * u
          );
          drawBeltMiniIcon(ctx, ox + stageW * 0.088, ey + 26 * u, 14 * u, tp * hudOut, u);

          // Frosted dark telemetry bar beside icon
          ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
          ctx.fillRect(ox + stageW * 0.135, ey + 15 * u, stageW * 0.138 * tp, 22 * u);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.fillRect(ox + stageW * 0.135, ey + 37 * u, stageW * 0.138 * tp, 1.5 * u);
          ctx.restore();
        }
      }

      // 2. LEFT-BOTTOM: EVEN TREAD WEAR
      const pL2 = seg(localT, 0.18, 0.66);
      if (pL2 > 0.005 && hudOut > 0.005) {
        const ax = tyreLeft + tyreW * 0.18;
        const ay = oy + stageH * 0.520;
        const ex = ox + stageW * 0.265;
        const ey = oy + stageH * 0.600;
        const endX = ox + stageW * 0.055;

        if (layers.technicalHudLines) {
          ctx.save();
          ctx.globalAlpha = hudOut;
          drawHudLeaderLine(ctx, ax, ay, ex, ey, endX, pL2, u, false);
          ctx.restore();
        }

        const tp = easeOutCubic(seg(pL2, 0.25, 0.95));
        if (tp > 0.01) {
          ctx.save();
          ctx.globalAlpha = tp * hudOut;
          const lines = copy.wearSpec.toUpperCase().split('\n');
          drawShadowedText(
            ctx,
            lines[0] ?? 'EVEN TREAD',
            ox + stageW * 0.255,
            ey - 34 * u,
            `italic 700 ${Math.round(25 * u)}px ${FONT_COND}`,
            '#ffffff',
            'right',
            layers.studioWallShadow ? 0.8 : 0,
            0.8 * u
          );
          if (lines[1]) {
            drawShadowedText(
              ctx,
              lines[1],
              ox + stageW * 0.255,
              ey - 10 * u,
              `italic 700 ${Math.round(25 * u)}px ${FONT_COND}`,
              '#ffffff',
              'right',
              layers.studioWallShadow ? 0.8 : 0,
              0.8 * u
            );
          }

          // Compact pressure-balance wave underneath
          if (layers.acousticWaveform) {
            drawAcousticWaveform(
              ctx,
              ox + stageW * 0.055,
              ey + 24 * u,
              stageW * 0.20,
              15 * u,
              tp,
              localT * 1.4,
              hudOut * tp,
              u
            );
          }
          ctx.restore();
        }
      }

      // Helper for Right-Side Frosted Spec Plates (Fuel Efficiency, Speed Rating, Rim Size)
      const drawRightSpecPlate = (
        label: string,
        ax: number,
        ay: number,
        ey: number,
        progress: number,
        withCornerBracket: boolean
      ) => {
        if (progress <= 0.005 || hudOut <= 0.005) return;
        const ex = ox + stageW * 0.715;
        const endX = ox + stageW * 0.960;

        if (layers.technicalHudLines) {
          ctx.save();
          ctx.globalAlpha = hudOut;
          drawHudLeaderLine(ctx, ax, ay, ex, ey, endX, progress, u, false);
          ctx.restore();
        }

        const tp = easeOutCubic(seg(progress, 0.24, 0.92));
        if (tp > 0.01) {
          const boxX = ex + 4 * u;
          const boxW = (endX - boxX) * tp;
          const boxH = 34 * u;
          const boxY = ey - boxH - 4 * u;

          ctx.save();
          ctx.globalAlpha = tp * hudOut;

          // Frosted dark HUD bar
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(boxX, boxY, boxW, boxH);

          // Crisp optional top-left technical corner bracket
          if (withCornerBracket && layers.technicalHudLines) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
            ctx.lineWidth = Math.max(1.1, 1.4 * u);
            ctx.beginPath();
            ctx.moveTo(boxX, boxY + 9 * u);
            ctx.lineTo(boxX, boxY - 3 * u);
            ctx.lineTo(boxX + 12 * u, boxY - 3 * u);
            ctx.stroke();
          }

          drawShadowedText(
            ctx,
            label.toUpperCase(),
            boxX + 9 * u,
            boxY + 24.5 * u,
            `italic 700 ${Math.round(23.5 * u)}px ${FONT_COND}`,
            '#ffffff',
            'left',
            layers.studioWallShadow ? 0.75 : 0,
            0.7 * u
          );

          // Subtle diagonal hatch strip below the rule
          if (layers.technicalHudLines) {
            drawDiagonalHatchBar(
              ctx,
              boxX + 4 * u,
              ey + 6 * u,
              86 * u * tp,
              7.5 * u,
              8,
              0,
              tp * 0.65 * hudOut,
              u
            );
          }

          ctx.restore();
        }
      };

      // 3. RIGHT-TOP: FUEL EFFICIENCY: D
      drawRightSpecPlate(
        copy.fuelSpec,
        tyreLeft + tyreW * 0.85,
        oy + stageH * 0.445,
        oy + stageH * 0.378,
        seg(localT, 0.14, 0.62),
        true
      );

      // 4. RIGHT-MID: SPEED RATING: T-W
      drawRightSpecPlate(
        copy.speedSpec,
        tyreLeft + tyreW * 0.90,
        oy + stageH * 0.506,
        oy + stageH * 0.464,
        seg(localT, 0.28, 0.76),
        false
      );

      // 5. RIGHT-LOWER: RIM SIZE: 12" - 16"
      drawRightSpecPlate(
        copy.rimSpec,
        tyreLeft + tyreW * 0.88,
        oy + stageH * 0.525,
        oy + stageH * 0.542,
        seg(localT, 0.42, 0.88),
        true
      );

      // 6. RIGHT-BOTTOM: 4 PROGRESSIVE TONAL LOAD SQUARES (□ ▒ ■ ■)
      const pSq = seg(localT, 0.54, 0.98);
      if (pSq > 0.005 && hudOut > 0.005) {
        const ax = tyreLeft + tyreW * 0.86;
        const ay = oy + stageH * 0.540;
        const ex = ox + stageW * 0.715;
        const ey = oy + stageH * 0.602;
        const endX = ox + stageW * 0.855;

        if (layers.technicalHudLines) {
          ctx.save();
          ctx.globalAlpha = hudOut;
          drawHudLeaderLine(ctx, ax, ay, ex, ey, endX, pSq, u, false);
          ctx.restore();
        }

        const sqP = easeOutCubic(seg(pSq, 0.35, 1.0));
        if (sqP > 0.01) {
          const fills = [
            'rgba(255,255,255,0.08)',
            'rgba(255,255,255,0.34)',
            'rgba(255,255,255,0.72)',
            'rgba(255,255,255,0.96)',
          ];
          const sz = 16 * u;
          const gap = 6 * u;
          ctx.save();
          ctx.globalAlpha = sqP * hudOut;
          for (let i = 0; i < 4; i++) {
            const sx = ex + 8 * u + i * (sz + gap);
            const sy = ey - sz - 6 * u;
            ctx.fillStyle = fills[i];
            ctx.fillRect(sx, sy, sz, sz);
            ctx.strokeStyle = 'rgba(255,255,255,0.55)';
            ctx.lineWidth = Math.max(1, 1.2 * u);
            ctx.strokeRect(sx, sy, sz, sz);
          }
          ctx.restore();
        }
      }
    }
  }

  // ==========================================================================
  // ACT 5 (8.00s – 10.00s): HOLLOW 3/4 LEFT-SIDEWALL HERO + STACKED LOCKUP
  // ==========================================================================
  if (t >= 7.92) {
    const localT = t - 7.92;
    const tyreIn = easeOutQuart(seg(localT, 0.0, 0.45));
    const floatZoom = lerp(0.97, 1.035, seg(localT, 0.25, 2.08));

    // Smooth rotational unfold from 0.72 → 1.00 X-scale
    const scaleX = lerp(0.74, 1.0, tyreIn);
    const tyreH = stageH * 0.375 * floatZoom;
    const tyreCx = ox + stageW * 0.50;
    const tyreCy = oy + stageH * lerp(0.56, 0.652, tyreIn);

    // Unmounted HOLLOW left-3/4 tyre (NO sticker outline — dark slate wall shows cleanly through the bore!)
    drawDirectionalCutout(
      ctx,
      left34Img,
      tyreCx,
      tyreCy,
      tyreH,
      scaleX,
      tyreIn,
      layers.studioWallShadow,
      1.12,
      null
    );

    // Monumental stacked ROYAL BLACK / ROYAL MILE lockup in upper stage
    const line1P = easeOutQuart(seg(localT, 0.14, 0.62));
    const line2P = easeOutQuart(seg(localT, 0.28, 0.78));
    const tagP = easeOutCubic(seg(localT, 0.48, 0.96));
    const ruleP = easeOutCubic(seg(localT, 0.64, 1.12));

    // Top-left thin L-bracket framing the lockup momentarily during settle (matches frame_042)
    const frameBracketA =
      easeOutCubic(seg(localT, 0.18, 0.52)) * (1 - seg(localT, 0.72, 1.05));
    if (layers.technicalHudLines && frameBracketA > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(255,255,255,${(0.45 * frameBracketA).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, 1.6 * u);
      const bx = ox + stageW * 0.115;
      const by = oy + stageH * 0.378;
      ctx.beginPath();
      ctx.moveTo(bx, by - 58 * u);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + 150 * u, by);
      ctx.stroke();
      ctx.restore();
    }

    // Line 1: ROYAL BLACK
    if (line1P > 0.01) {
      ctx.save();
      ctx.globalAlpha = line1P;
      drawShadowedText(
        ctx,
        copy.brandName.toUpperCase(),
        ox + stageW * 0.50,
        oy + stageH * 0.252 + (1 - line1P) * 26 * u,
        `italic 800 ${Math.round(112 * u)}px ${FONT_COND}`,
        '#ffffff',
        'center',
        layers.studioWallShadow ? 1.1 : 0,
        2.5 * u
      );
      ctx.restore();
    }

    // Line 2: ROYAL MILE (crisp left-to-right clip reveal just like frames 41-44)
    if (line2P > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(
        ox,
        oy + stageH * 0.25,
        stageW * lerp(0.18, 1.0, line2P),
        stageH * 0.12
      );
      ctx.clip();
      ctx.globalAlpha = clamp01(line2P * 1.4);
      drawShadowedText(
        ctx,
        copy.modelName.toUpperCase(),
        ox + stageW * 0.50,
        oy + stageH * 0.332 + (1 - line2P) * 14 * u,
        `italic 800 ${Math.round(116 * u)}px ${FONT_COND}`,
        '#ffffff',
        'center',
        layers.studioWallShadow ? 1.1 : 0,
        2.5 * u
      );
      ctx.restore();
    }

    // Subline: THE ULTIMATE SUMMER TOURING TYRE + crisp underline under TOURING TYRE
    if (tagP > 0.01) {
      ctx.save();
      ctx.globalAlpha = tagP * 0.92;
      drawShadowedText(
        ctx,
        copy.outroTagline.toUpperCase(),
        ox + stageW * 0.50,
        oy + stageH * 0.371,
        `italic 400 ${Math.round(28 * u)}px ${FONT_COND}`,
        '#eef2f6',
        'center',
        layers.studioWallShadow ? 0.75 : 0,
        3.2 * u
      );
      ctx.restore();
    }

    if (ruleP > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.88 * ruleP).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.5, 2.2 * u);
      const rStart = ox + stageW * 0.565;
      const rEnd = lerp(rStart, ox + stageW * 0.872, ruleP);
      const rY = oy + stageH * 0.384;
      ctx.beginPath();
      ctx.moveTo(rStart, rY);
      ctx.lineTo(rEnd, rY);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Subtle fine studio film grain
  if (layers.subtleFilmGrain) {
    const gc = getGrainCanvas();
    if (gc) {
      const pat = ctx.createPattern(gc, 'repeat');
      if (pat) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.translate(
          ((Math.floor(t * 24) * 37) % 160) - 80,
          ((Math.floor(t * 24) * 53) % 160) - 80
        );
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, width + 160, height + 160);
        ctx.restore();
      }
    }
  }

  ctx.restore();
}
