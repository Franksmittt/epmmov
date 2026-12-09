import {
  AOR_LOGO_ASSET_URL,
  AOR_LOGO_DURATION,
  AorLogoCustomCopy,
  AorLogoLayerFlags,
} from './aorLogoTimeline';
import { clamp, invLerp, lerp } from './timeline';

/**
 * Project 34 — "Absolute Offroad (AOR): Kinetic Monogram Reveal"
 * 1:1 reverse-engineered choreography of the 5.067s ARDV minimalist monogram reveal
 * applied directly to the real 1812×744 RGBA Absolute Offroad AOR logo asset:
 * - Stage 1 (0.00–1.08s): Opposing 180°-symmetric bold stroke dance -> chevron whip -> parallel // -> center \\ seed lock
 * - Stage 2 (1.08–1.74s): Center-outward accordion unfold of A wing, O ring & R wing + center-outward ABSOLUTE OFFROAD letter ripple
 * - Stage 3 (1.74–4.22s): Razor-sharp full-resolution AOR logo hold with subtle studio breathing scale
 * - Stage 4 (4.22–5.067s): Symmetric inward collapse back to twin \\ bars -> crisp trim to pure white seamless loop
 */

const REF_W = 720;
const REF_H = 1280;
const LOGO_DRAW_W = 584; // generous balanced width inside 720px portrait frame (68px side margins)
const LOGO_ASPECT = 1812 / 744; // 2.4355
const LOGO_DRAW_H = LOGO_DRAW_W / LOGO_ASPECT; // ~239.8px
const MONOGRAM_CENTER_Y = REF_H * 0.5 - 32; // balanced vertical center including contact number below

function easeInOutQuart(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}

function easeOutExpo(t: number): number {
  const c = clamp(t, 0, 1);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

// --- Built-in Real AOR Logo Preloader & Color-Tint Cache ---
let builtInLogoImg: HTMLImageElement | null = null;
let preloadStarted = false;
let whiteLogoCache: HTMLCanvasElement | null = null;
let cachedSourceImg: HTMLImageElement | null = null;

function ensureLogoLoaded(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.onload = () => {
    builtInLogoImg = img;
  };
  img.src = AOR_LOGO_ASSET_URL;
}

function getActiveLogoSource(
  customLogo?: HTMLImageElement | null
): HTMLImageElement | null {
  ensureLogoLoaded();
  if (customLogo && customLogo.complete && customLogo.naturalWidth > 0) {
    return customLogo;
  }
  if (builtInLogoImg && builtInLogoImg.complete && builtInLogoImg.naturalWidth > 0) {
    return builtInLogoImg;
  }
  return null;
}

/**
 * Produces a crisp pure-white silhouette version of the transparent RGBA logo
 * when Dark Studio Invert mode is toggled on.
 */
function getTintedLogoDrawable(
  img: HTMLImageElement,
  invertToWhite: boolean
): HTMLImageElement | HTMLCanvasElement {
  if (!invertToWhite || typeof document === 'undefined') return img;
  if (whiteLogoCache && cachedSourceImg === img) return whiteLogoCache;

  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const cctx = c.getContext('2d');
  if (!cctx) return img;

  cctx.drawImage(img, 0, 0);
  cctx.globalCompositeOperation = 'source-in';
  cctx.fillStyle = '#FFFFFF';
  cctx.fillRect(0, 0, c.width, c.height);

  whiteLogoCache = c;
  cachedSourceImg = img;
  return c;
}

interface Vec2 {
  x: number;
  y: number;
}

/**
 * Draws a crisp trimmed polyline path between normalized start/end distances [u0..u1]
 * so strokes draw on, whip around sharp geometric vertices, and trim cleanly off their tails.
 */
function drawTrimmedPolyline(
  ctx: CanvasRenderingContext2D,
  pts: Vec2[],
  u0: number,
  u1: number,
  lineWidth: number,
  inkColor: string
): void {
  const start = clamp(u0, 0, 1);
  const end = clamp(u1, 0, 1);
  if (end - start <= 0.002 || pts.length < 2) return;

  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x;
    const dy = pts[i + 1].y - pts[i].y;
    const d = Math.hypot(dx, dy);
    segLens.push(d);
    totalLen += d;
  }
  if (totalLen <= 0.001) return;

  const targetStart = start * totalLen;
  const targetEnd = end * totalLen;

  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 6;
  ctx.beginPath();

  let acc = 0;
  let started = false;
  for (let i = 0; i < segLens.length; i++) {
    const segStart = acc;
    const segEnd = acc + segLens[i];
    acc = segEnd;

    if (segEnd < targetStart || segStart > targetEnd || segLens[i] <= 0.0001) continue;

    const localT0 = clamp((targetStart - segStart) / segLens[i], 0, 1);
    const localT1 = clamp((targetEnd - segStart) / segLens[i], 0, 1);

    const p0x = lerp(pts[i].x, pts[i + 1].x, localT0);
    const p0y = lerp(pts[i].y, pts[i + 1].y, localT0);
    const p1x = lerp(pts[i].x, pts[i + 1].x, localT1);
    const p1y = lerp(pts[i].y, pts[i + 1].y, localT1);

    if (!started) {
      ctx.moveTo(p0x, p0y);
      started = true;
    } else {
      ctx.lineTo(p0x, p0y);
    }
    ctx.lineTo(p1x, p1y);
  }

  if (started) {
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Stage 1 (0.00s – 1.08s): Exact 1:1 recreation of the ARDV opposing 180°-symmetric
 * kinetic stroke dance — calibrated to AOR's bold geometric stroke weight and 56° diagonal pitch!
 *   - 0.04–0.36s: Two opposing diagonals draw on (\  \)
 *   - 0.36–0.54s: Both bend sharply at vertices into opposing chevrons (V  ^)
 *   - 0.54–0.74s: Trailing arms trim away leaving crisp parallel forward slashes (//) gliding inward
 *   - 0.74–0.96s: Slashes fold through tight center chevron kiss (^v) into two parallel diagonal seed bars (\\)
 *   - 0.96–1.10s: Locked dead-center parallel diagonal seed (\\) ready to unfold into A|O|R!
 */
function drawIntroStrokeDance(
  ctx: CanvasRenderingContext2D,
  t: number,
  inkColor: string,
  alpha = 1
): void {
  if (alpha <= 0.005 || t < 0.04) return;

  const cx = REF_W * 0.5;
  const cy = MONOGRAM_CENTER_Y - 14;
  // Bold geometric stroke weight tuned to bridge seamlessly into AOR's heavy stems
  const strokeW = lerp(18, 22, easeInOutCubic(invLerp(0.7, 1.08, t)));

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);

  // Phase A: 0.04s -> 0.68s (Two opposing strokes draw \, bend into V/^, trim into // moving inward)
  if (t < 0.72) {
    // Horizontal separation smoothly contracts toward center
    const spreadX = lerp(114, 34, easeInOutQuart(invLerp(0.32, 0.72, t)));
    const offsetY = lerp(34, 0, easeInOutQuart(invLerp(0.34, 0.7, t)));

    // 3-vertex chevron path in local coords: top-left -> bottom vertex -> top-right (56° pitch)
    const dx = 42;
    const dy = 74;

    const headU = easeOutCubic(invLerp(0.05, 0.54, t));
    const tailU = easeInOutQuart(invLerp(0.38, 0.64, t)) * 0.5;

    // Left path: V shape (down-right \ then up-right /)
    const leftPts: Vec2[] = [
      { x: -spreadX - dx, y: offsetY - dy * 0.55 },
      { x: -spreadX, y: offsetY + dy * 0.45 },
      { x: -spreadX + dx, y: offsetY - dy * 0.55 },
    ];
    drawTrimmedPolyline(ctx, leftPts, tailU, headU, strokeW, inkColor);

    // Right path: exact 180° point-symmetric ^ shape (up-left \ then down-left /)
    const rightPts: Vec2[] = [
      { x: spreadX + dx, y: -offsetY + dy * 0.55 },
      { x: spreadX, y: -offsetY - dy * 0.45 },
      { x: spreadX - dx, y: -offsetY + dy * 0.55 },
    ];
    drawTrimmedPolyline(ctx, rightPts, tailU, headU, strokeW, inkColor);
  }
  // Phase B: 0.72s -> 1.12s (Parallel // slashes whip through tight center ^v fold into twin parallel \\ seed bars)
  else {
    const foldP = easeInOutQuart(invLerp(0.72, 0.98, t));
    const spreadX = lerp(34, 21, foldP);
    const dx = 42;
    const dy = 74;

    // 3-vertex path continuing seamlessly from the / segment into the final \ diagonal seed bar!
    // Left stroke: starts as / (bottom-left -> top vertex) then bends sharply down-right into \
    const leftFoldPts: Vec2[] = [
      { x: -spreadX - dx * 0.25, y: dy * 0.5 },
      { x: -spreadX + dx * 0.55, y: -dy * 0.5 },
      { x: -spreadX + dx * 1.35, y: dy * 0.5 },
    ];
    // Trim shifts cleanly from [0..0.5] (the / bar) -> [0.5..1.0] (the final \ bar!)
    const u0 = lerp(0.0, 0.5, foldP);
    const u1 = lerp(0.5, 1.0, easeOutCubic(invLerp(0.72, 0.92, t)));

    // Keep twin parallel \\ centered symmetrically around x = 0 at foldP = 1
    const recenterX = lerp(0, -dx * 0.95, foldP);
    ctx.save();
    ctx.translate(recenterX, 0);
    drawTrimmedPolyline(ctx, leftFoldPts, u0, u1, strokeW, inkColor);
    ctx.restore();

    // Right stroke: exact 180° point-symmetric mirror -> locks right beside left stroke as twin \\ seed!
    const rightFoldPts: Vec2[] = [
      { x: spreadX + dx * 0.25, y: -dy * 0.5 },
      { x: spreadX - dx * 0.55, y: dy * 0.5 },
      { x: spreadX - dx * 1.35, y: -dy * 0.5 },
    ];
    ctx.save();
    ctx.translate(-recenterX, 0);
    drawTrimmedPolyline(ctx, rightFoldPts, u0, u1, strokeW, inkColor);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Stage 4 Tail (4.65s – 4.96s): Draws the twin parallel diagonal bars (\\)
 * cleanly trimming inward from both ends into pure white void for a seamless loop.
 */
function drawOutroSeedTrim(
  ctx: CanvasRenderingContext2D,
  t: number,
  inkColor: string
): void {
  const trimP = easeInOutQuart(invLerp(4.65, 4.95, t));
  if (trimP >= 0.998) return;

  const cx = REF_W * 0.5;
  const cy = MONOGRAM_CENTER_Y - 14;
  const dx = 34;
  const dy = 74;
  const halfGap = 21;
  const strokeW = lerp(22, 16, trimP);

  // Symmetric trim from outer tips inward (matching frames 4.70s -> 4.95s of reference)
  const u0 = trimP * 0.5;
  const u1 = 1 - trimP * 0.5;

  ctx.save();
  ctx.translate(cx, cy);

  const leftBar: Vec2[] = [
    { x: -halfGap - dx * 0.5, y: -dy * 0.5 },
    { x: -halfGap + dx * 0.5, y: dy * 0.5 },
  ];
  const rightBar: Vec2[] = [
    { x: halfGap - dx * 0.5, y: -dy * 0.5 },
    { x: halfGap + dx * 0.5, y: dy * 0.5 },
  ];

  drawTrimmedPolyline(ctx, leftBar, u0, u1, strokeW, inkColor);
  drawTrimmedPolyline(ctx, rightBar, u0, u1, strokeW, inkColor);
  ctx.restore();
}

/**
 * Draws the real 1812×744 AOR monogram split surgically along its natural diagonal/curved bevel
 * channels so A wing, O ring, and R wing unfold symmetrically outward from the center twin-slash seed
 * (or collapse smoothly back into center during Stage 4).
 */
function drawKineticAorMonogram(
  ctx: CanvasRenderingContext2D,
  logoDrawable: HTMLImageElement | HTMLCanvasElement,
  unfoldP: number,
  breathScale: number,
  enableCenterUnfold: boolean,
  enableSubtitleRipple: boolean,
  customCopy: AorLogoCustomCopy,
  inkColor: string
): void {
  const p = clamp(unfoldP, 0, 1);
  if (p <= 0.005) return;

  const cx = REF_W * 0.5;
  const cy = MONOGRAM_CENTER_Y;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(breathScale, breathScale);

  const w = LOGO_DRAW_W;
  const h = LOGO_DRAW_H;
  const left = -w * 0.5;
  const top = -h * 0.5;

  // Monogram band occupies y = 0..0.785 of the 1812×744 PNG; wordmark occupies y = 0.835..1.0
  const monoBottom = h * 0.79;

  // When fully locked (p >= 0.992), draw the untouched full-resolution PNG directly for zero seams!
  if (p >= 0.992 || !enableCenterUnfold) {
    ctx.save();
    ctx.globalAlpha = enableCenterUnfold ? 1 : easeOutCubic(p);
    // Draw monogram portion cleanly
    ctx.beginPath();
    ctx.rect(left - 2, top - 2, w + 4, monoBottom + 4);
    ctx.clip();
    ctx.drawImage(logoDrawable, left, top, w, h);
    ctx.restore();
  } else {
    // ------------------------------------------------------------------
    // SURGICAL 3-PART CENTER-OUTWARD UNFOLD OF REAL AOR MONOGRAM PIXELS
    // ------------------------------------------------------------------
    const wingP = easeOutExpo(p);
    const oScaleP = easeOutCubic(clamp(p * 1.12, 0, 1));
    const revealMaskHalfW = lerp(w * 0.055, w * 0.52, wingP);

    // Master symmetric center-outward aperture clip (mirrors ARDV's crisp center wipe!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(-revealMaskHalfW, top - 6, revealMaskHalfW * 2, monoBottom + 12);
    ctx.clip();

    // 1. CENTER "O" RING (blooms smoothly out of center from narrow oval -> true circular ring)
    const oScaleX = lerp(0.32, 1.0, oScaleP);
    const oScaleY = lerp(0.82, 1.0, oScaleP);
    ctx.save();
    ctx.scale(oScaleX, oScaleY);
    ctx.beginPath();
    // Exact polygon tracing the A|O diagonal channel on left & curved O|R channel on right
    ctx.moveTo(left + w * 0.34, top);
    ctx.lineTo(left + w * 0.578, top);
    ctx.lineTo(left + w * 0.648, top + h * 0.18);
    ctx.lineTo(left + w * 0.668, top + h * 0.38);
    ctx.lineTo(left + w * 0.66, top + h * 0.56);
    ctx.lineTo(left + w * 0.605, top + monoBottom);
    ctx.lineTo(left + w * 0.415, top + monoBottom);
    ctx.lineTo(left + w * 0.405, top + h * 0.45);
    ctx.lineTo(left + w * 0.335, top + h * 0.2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoDrawable, left, top, w, h);
    ctx.restore();

    // 2. LEFT "A" WING (glides crisply outward from center along its 56° diagonal bevel)
    const wingShift = lerp(118, 0, wingP);
    ctx.save();
    ctx.translate(wingShift, 0);
    ctx.beginPath();
    ctx.moveTo(left - 2, top);
    ctx.lineTo(left + w * 0.34, top);
    ctx.lineTo(left + w * 0.335, top + h * 0.2);
    ctx.lineTo(left + w * 0.405, top + h * 0.45);
    ctx.lineTo(left + w * 0.415, top + monoBottom);
    ctx.lineTo(left - 2, top + monoBottom);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoDrawable, left, top, w, h);
    ctx.restore();

    // 3. RIGHT "R" WING (glides crisply outward from center along the curved O|R channel)
    ctx.save();
    ctx.translate(-wingShift, 0);
    ctx.beginPath();
    ctx.moveTo(left + w * 0.578, top);
    ctx.lineTo(left + w + 2, top);
    ctx.lineTo(left + w + 2, top + monoBottom);
    ctx.lineTo(left + w * 0.605, top + monoBottom);
    ctx.lineTo(left + w * 0.66, top + h * 0.56);
    ctx.lineTo(left + w * 0.668, top + h * 0.38);
    ctx.lineTo(left + w * 0.648, top + h * 0.18);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoDrawable, left, top, w, h);
    ctx.restore();

    ctx.restore();
  }

  // ------------------------------------------------------------------
  // SUBTITLE WORDMARK: "ABSOLUTE OFFROAD" CENTER-OUTWARD LETTER RIPPLE
  // (Exact visual match to ARDV's "DEVELOPMENT" center-outward reveal!)
  // ------------------------------------------------------------------
  const customSub = customCopy.customSubtitle.trim();
  const subTop = top + h * 0.82;
  const subH = h * 0.2;

  if (customSub) {
    // Optional live custom text override rendered cleanly with center-outward stagger
    const chars = customSub.toUpperCase().split('');
    const mid = (chars.length - 1) * 0.5;
    const tracking = Math.min(26, (w * 0.94) / Math.max(1, chars.length));
    const startX = -((chars.length - 1) * tracking) * 0.5;

    ctx.save();
    ctx.fillStyle = inkColor;
    ctx.font = '800 22px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < chars.length; i++) {
      const distNorm = mid > 0 ? Math.abs(i - mid) / mid : 0;
      const charAlpha = enableSubtitleRipple
        ? easeOutCubic(invLerp(distNorm * 0.68, distNorm * 0.68 + 0.32, p))
        : easeOutCubic(p);
      if (charAlpha <= 0.01) continue;
      ctx.globalAlpha = charAlpha;
      const spreadScale = lerp(0.88, 1.0, easeOutCubic(p));
      ctx.fillText(chars[i], (startX + i * tracking) * spreadScale, subTop + subH * 0.48);
    }
    ctx.restore();
  } else {
    // Default: Use the EXACT real "ABSOLUTE OFFROAD" pixels from aorpng_ced16687.png
    // sliced into 16 symmetric vertical strips revealing from center outward!
    const slices = 16;
    const sliceW = w / slices;
    const midIdx = (slices - 1) * 0.5;
    const trackScaleX = enableSubtitleRipple ? lerp(0.9, 1.0, easeOutCubic(p)) : 1;

    ctx.save();
    ctx.scale(trackScaleX, 1);

    if (p >= 0.992 || !enableSubtitleRipple) {
      ctx.globalAlpha = enableSubtitleRipple ? 1 : easeOutCubic(p);
      ctx.beginPath();
      ctx.rect(left - 2, subTop, w + 4, subH + 6);
      ctx.clip();
      ctx.drawImage(logoDrawable, left, top, w, h);
    } else {
      for (let i = 0; i < slices; i++) {
        const distNorm = Math.abs(i - midIdx) / midIdx; // 0 at center -> 1 at outer edges
        const sliceAlpha = easeOutCubic(invLerp(distNorm * 0.68, distNorm * 0.68 + 0.32, p));
        if (sliceAlpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = sliceAlpha;
        const sx = left + i * sliceW;
        ctx.beginPath();
        ctx.rect(sx - 0.5, subTop, sliceW + 1.2, subH + 6);
        ctx.clip();
        ctx.drawImage(logoDrawable, left, top, w, h);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // Clean, high-contrast, easy-to-read Contact Number below ABSOLUTE OFFROAD (e.g. "079 507 0901")
  const contactText = customCopy.microTag.trim();
  if (contactText && p > 0.25) {
    const numP = easeOutCubic(invLerp(0.28, 0.92, p));
    const ruleHalfW = lerp(0, 42, numP);
    const slideY = lerp(8, 0, numP);

    ctx.save();
    // Subtle minimalist divider rule expanding from center
    ctx.globalAlpha = numP * 0.24;
    ctx.fillStyle = inkColor;
    ctx.fillRect(-ruleHalfW, top + h + 30, ruleHalfW * 2, 1.5);

    // Bold, crisp, full-contrast phone number (natural spacing for instant mobile readability)
    ctx.globalAlpha = numP;
    ctx.fillStyle = inkColor;
    ctx.font = '700 32px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    if ('letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '2.5px';
    }
    ctx.fillText(contactText.toUpperCase(), 0, top + h + 52 + slideY);
    ctx.restore();
  }

  ctx.restore();
}

// --- Master 60fps Renderer ---
export function renderAorLogoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSeconds: number,
  layers: AorLogoLayerFlags,
  copy: AorLogoCustomCopy,
  customLogo?: HTMLImageElement | null
): void {
  ensureLogoLoaded();

  const t = ((timeSeconds % AOR_LOGO_DURATION) + AOR_LOGO_DURATION) % AOR_LOGO_DURATION;
  const bgColor = layers.darkStudioInvert ? '#08080A' : '#FFFFFF';
  const inkColor = layers.darkStudioInvert ? '#FFFFFF' : '#000000';

  // 1. Clean Studio Canvas Backdrop (#FFFFFF default matching reference, or #08080A dark invert)
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Fit 720×1280 9:16 logical stage proportionally into any aspect ratio
  const scale = Math.min(width / REF_W, height / REF_H);
  const offsetX = (width - REF_W * scale) * 0.5;
  const offsetY = (height - REF_H * scale) * 0.5;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  const logoImg = getActiveLogoSource(customLogo);
  const logoDrawable = logoImg ? getTintedLogoDrawable(logoImg, layers.darkStudioInvert) : null;

  // =========================================================================
  // STAGE 1 (0.00s – 1.12s): Opposing Dual Stroke Dance -> Twin \\ Seed Lock
  // =========================================================================
  if (t < 1.16) {
    if (layers.introStrokeDance) {
      // Cross-fade the twin \\ seed cleanly out right as AOR's real center seed takes over (1.06–1.15s)
      const seedFadeOut = 1 - easeInOutCubic(invLerp(1.06, 1.15, t));
      drawIntroStrokeDance(ctx, t, inkColor, seedFadeOut);
    }
  }

  // =========================================================================
  // STAGE 2 (1.08s – 1.74s): Center-Outward AOR Unfold & Subtitle Ripple
  // STAGE 3 (1.74s – 4.22s): Razor-Sharp Full Brand Hold
  // STAGE 4 (4.22s – 4.68s): Symmetric Inward Collapse Back to Twin \\ Seed
  // =========================================================================
  if (logoDrawable && t >= 1.07 && (t < 4.7 || !layers.reverseCollapseLoop)) {
    let unfoldP = 1;
    if (t < 1.74) {
      unfoldP = invLerp(1.08, 1.72, t);
    } else if (layers.reverseCollapseLoop && t >= 4.22) {
      unfoldP = 1 - easeInOutQuart(invLerp(4.22, 4.66, t));
    }

    // Whisper-subtle studio breathing push across the confident brand hold
    const breathScale = layers.subtleBreathScale
      ? lerp(0.992, 1.012, clamp(invLerp(1.4, 4.3, t), 0, 1))
      : 1.0;

    drawKineticAorMonogram(
      ctx,
      logoDrawable,
      unfoldP,
      breathScale,
      layers.centerOutUnfold,
      layers.subtitleRipple,
      copy,
      inkColor
    );
  }

  // =========================================================================
  // STAGE 4 TAIL (4.62s – 5.067s): Twin \\ Seed Trim-Out -> Clean Blank Loop
  // =========================================================================
  if (layers.reverseCollapseLoop && t >= 4.61 && t < 4.97) {
    const seedFadeIn = easeOutCubic(invLerp(4.61, 4.67, t));
    ctx.save();
    ctx.globalAlpha = seedFadeIn;
    drawOutroSeedTrim(ctx, t, inkColor);
    ctx.restore();
  }

  ctx.restore();
}
