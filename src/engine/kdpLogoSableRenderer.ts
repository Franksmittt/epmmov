import {
  DEFAULT_KDP_LOGO_SABLE_COPY,
  DEFAULT_KDP_LOGO_SABLE_LAYERS,
  KDP_LOGO_SABLE_DURATION,
  KDP_LOGO_SABLE_PNG_URL,
  KdpLogoSableCustomCopy,
  KdpLogoSableLayerFlags,
  KdpLogoThemePalette,
  resolveKdpLogoPalette,
} from './kdpLogoSableTimeline';

// ============================================================================
// KRUGERSDORP PAINTING · KINETIC POLARITY LOGO REVEAL RENDERER (6.50s)
// - True round-capped, feathered centerline skeleton trim-paths measured to
//   ±0.005 precision on kdp_of_b0158fb0.png (1252×680) — ZERO sharp clipping!
// - Mobile-first large logo (~80% width) + bold KRUGERSDORP PAINTING + HUGE
//   high-contrast 076 471 9933 phone number held cleanly for 3.75 full seconds!
// ============================================================================

let rawLogoImg: HTMLImageElement | null = null;
let rawLogoReady = false;
let rawLogoRequested = false;

function ensureLogoLoaded(): HTMLImageElement | null {
  if (rawLogoReady && rawLogoImg) return rawLogoImg;
  if (!rawLogoRequested && typeof Image !== 'undefined') {
    rawLogoRequested = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      rawLogoImg = img;
      rawLogoReady = true;
    };
    img.src = KDP_LOGO_SABLE_PNG_URL;
  }
  return null;
}

const tintedCache = new Map<string, HTMLCanvasElement>();

function getTintedLogoCanvas(
  img: HTMLImageElement,
  bodyHex: string,
  rollerHex: string,
  twoTone: boolean
): HTMLCanvasElement {
  const key = `${bodyHex}|${rollerHex}|${twoTone ? '1' : '0'}`;
  const cached = tintedCache.get(key);
  if (cached) return cached;

  const w = img.naturalWidth || 1252;
  const h = img.naturalHeight || 680;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.clearRect(0, 0, w, h);
  octx.drawImage(img, 0, 0, w, h);

  // Fill entire logo silhouette cleanly with body colour
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = bodyHex;
  octx.fillRect(0, 0, w, h);

  // Pixel-exact roller head sleeve bounds measured on grid: x=0.585..0.912, y=0.05..0.302
  // Cleanly isolated from both D (ends ~0.580) and wire axle (starts ~0.917)
  if (twoTone && rollerHex.toLowerCase() !== bodyHex.toLowerCase()) {
    octx.globalCompositeOperation = 'source-atop';
    octx.fillStyle = rollerHex;
    octx.beginPath();
    octx.roundRect(w * 0.585, h * 0.05, w * 0.327, h * 0.252, w * 0.024);
    octx.fill();
  }

  octx.globalCompositeOperation = 'source-over';

  if (tintedCache.size > 24) {
    const firstKey = tintedCache.keys().next().value;
    if (firstKey) tintedCache.delete(firstKey);
  }
  tintedCache.set(key, off);
  return off;
}

// Reusable scratch canvas for velvety round-capped skeleton masking
let scratchCanvas: HTMLCanvasElement | null = null;
function getScratchCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!scratchCanvas) {
    scratchCanvas = document.createElement('canvas');
  }
  if (scratchCanvas.width !== w || scratchCanvas.height !== h) {
    scratchCanvas.width = w;
    scratchCanvas.height = h;
  }
  return scratchCanvas;
}

// Subtle cached architectural plaster grain
let grainCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainCanvas) return grainCanvas;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  const id = gctx.createImageData(160, 160);
  let seed = 133791;
  for (let i = 0; i < id.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 0xff;
    id.data[i] = v;
    id.data[i + 1] = v;
    id.data[i + 2] = v;
    id.data[i + 3] = 255;
  }
  gctx.putImageData(id, 0, 0);
  grainCanvas = c;
  return c;
}

// ============================================================================
// EASING HELPERS
// ============================================================================
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(0.0001, b - a));

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);
const easeInQuart = (x: number) => x * x * x * x;
const easeInOutExpo = (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
};
const easeOutBack = (x: number, s = 1.65) => {
  const c3 = s + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
};

// ============================================================================
// TRUE ARC-LENGTH ROUND-CAPPED CENTERLINE STROKE ENGINE (ZERO SHARP EDGES!)
// ============================================================================
type NormPt = readonly [number, number];

// Grid-verified pixel-accurate skeleton strokes of kdp_of_b0158fb0.png (1252×680):
// 1) K Left Vertical Bar
const STROKE_K_STEM: NormPt[] = [
  [0.062, 0.105],
  [0.062, 0.662],
];

// 2) K Lower Diagonal Leg
const STROKE_K_LEG: NormPt[] = [
  [0.132, 0.392],
  [0.205, 0.530],
  [0.268, 0.638],
  [0.312, 0.656],
];

// 3) Continuous K Upper Diagonal -> D Top Arch -> D Rounded Belly -> D Bottom Bar
const STROKE_KD_RIBBON: NormPt[] = [
  [0.125, 0.365],
  [0.185, 0.242],
  [0.242, 0.135],
  [0.355, 0.135],
  [0.468, 0.135],
  [0.535, 0.168],
  [0.578, 0.238],
  [0.598, 0.332],
  [0.598, 0.432],
  [0.574, 0.525],
  [0.524, 0.595],
  [0.452, 0.632],
  [0.372, 0.632],
];

// 4) D Inner Vertical Bar
const STROKE_D_BAR: NormPt[] = [
  [0.362, 0.295],
  [0.362, 0.630],
];

// 5) Paint Roller Rounded Cylinder Head (pill stroke gliding left -> right)
const STROKE_ROLLER_HEAD: NormPt[] = [
  [0.642, 0.176],
  [0.858, 0.176],
];

// 6) Paint Roller Steel Wire Frame (curving smoothly around both elbows)
const STROKE_ROLLER_WIRE: NormPt[] = [
  [0.918, 0.176],
  [0.946, 0.185],
  [0.955, 0.218],
  [0.955, 0.320],
  [0.943, 0.355],
  [0.902, 0.384],
  [0.774, 0.468],
  [0.752, 0.506],
  [0.750, 0.585],
];

// 7) Paint Roller Ergonomic Grip Handle (flowing down into rounded base)
const STROKE_ROLLER_HANDLE: NormPt[] = [
  [0.750, 0.602],
  [0.750, 0.892],
];

/**
 * Draws a uniform arc-length trimmed round-capped stroke on the offscreen mask canvas.
 * - `fromFrac` -> `toFrac` in [0..1] lets us draw forward (reveal) OR retract smoothly!
 * - Applies a soft velvety brush feather (`shadowBlur`) ONLY while actively moving so
 *   no leading tip EVER looks harsh or clipped, fading smoothly to razor-sharp when settled.
 */
function drawTrimmedSkeletonStroke(
  sctx: CanvasRenderingContext2D,
  normPts: NormPt[],
  w: number,
  h: number,
  lineWidthPx: number,
  fromFrac: number,
  toFrac: number,
  featherPx: number
): void {
  const f0 = clamp01(fromFrac);
  const f1 = clamp01(toFrac);
  const span = f1 - f0;
  if (span <= 0.002) return;

  const pts = normPts.map(([nx, ny]) => [nx * w, ny * h] as const);
  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(d);
    totalLen += d;
  }
  if (totalLen <= 0.001) return;

  const startDist = f0 * totalLen;
  const endDist = f1 * totalLen;

  const sampleAt = (dist: number): [number, number] => {
    let acc = 0;
    for (let i = 0; i < segLens.length; i++) {
      const len = segLens[i];
      if (dist <= acc + len || i === segLens.length - 1) {
        const local = len > 0 ? clamp01((dist - acc) / len) : 0;
        return [
          pts[i][0] + (pts[i + 1][0] - pts[i][0]) * local,
          pts[i][1] + (pts[i + 1][1] - pts[i][1]) * local,
        ];
      }
      acc += len;
    }
    return [pts[pts.length - 1][0], pts[pts.length - 1][1]];
  };

  // Sample densely so curves stay silky round during partial trim
  const steps = Math.max(10, Math.ceil(span * 36));
  const [sx, sy] = sampleAt(startDist);

  // Smoothly ramp width in/out right at the very start (0..0.08) so strokes bloom organically
  const widthRamp = clamp01(span / 0.08);
  const activeLW = Math.max(2, lineWidthPx * (0.45 + 0.55 * easeOutCubic(widthRamp)));

  sctx.save();
  sctx.strokeStyle = '#FFFFFF';
  sctx.lineWidth = activeLW;
  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';

  // Soft liquid-ink feathering ONLY while actively in motion (tapers to 0 at 100% fill)
  const motionActivity = span < 0.995 ? Math.sin(Math.min(1, span) * Math.PI) : 0;
  const activeFeather = featherPx * (0.35 + 0.65 * motionActivity);
  if (activeFeather > 0.4) {
    sctx.shadowColor = '#FFFFFF';
    sctx.shadowBlur = activeFeather;
  }

  sctx.beginPath();
  sctx.moveTo(sx, sy);
  for (let i = 1; i <= steps; i++) {
    const d = startDist + ((endDist - startDist) * i) / steps;
    const [px, py] = sampleAt(d);
    sctx.lineTo(px, py);
  }
  sctx.stroke();
  sctx.restore();
}

// ============================================================================
// ARCHITECTURAL GALLERY & FOOTER METRICS
// ============================================================================
interface LogoMetrics {
  x: number;
  y: number;
  w: number;
  h: number;
  rollerCenterX: number;
  rollerCenterY: number;
  wordmarkY: number;
  footerTop: number;
  footerH: number;
}

function computeLogoMetrics(
  stageW: number,
  stageH: number,
  scaleMult: number,
  hasWordmark: boolean,
  hasContact: boolean,
  footerLiftP: number
): LogoMetrics {
  const isLandscape = stageW > stageH * 1.15;
  const footerH = hasContact ? stageH * (isLandscape ? 0.285 : 0.272) : 0;
  const footerTop = stageH - footerH;

  // Big mobile-first logo footprint (~78% width on 4:5 / 9:16 portrait)
  const baseTargetW = isLandscape ? stageH * 0.66 : stageW * 0.78;
  let targetW = Math.min(stageW * 0.86, baseTargetW) * Math.max(0.75, Math.min(1.2, scaleMult));
  const aspect = 1252 / 680;
  let targetH = targetW / aspect;

  const wordmarkGap = hasWordmark ? Math.max(26, stageH * 0.048) : 0;
  const wordmarkVisualH = hasWordmark ? Math.max(24, (isLandscape ? stageH : stageW) * 0.058) : 0;
  const lockupH = targetH + wordmarkGap + wordmarkVisualH;

  // Keep generous architectural gallery margin above the footer on landscape / tall scale
  const upperZoneH = stageH - footerH;
  const maxSafeLockupH = upperZoneH * 0.76;
  if (hasContact && lockupH > maxSafeLockupH && footerLiftP > 0.001) {
    const fitRatio = maxSafeLockupH / lockupH;
    const blendedScale = 1 - (1 - fitRatio) * footerLiftP;
    targetW *= blendedScale;
    targetH = targetW / aspect;
  }

  const adjWordmarkGap = hasWordmark ? Math.max(24, stageH * 0.048) : 0;
  const adjLockupH = targetH + adjWordmarkGap + wordmarkVisualH;

  // Center lockup in full canvas during pure reveal (footerLiftP=0),
  // then glide smoothly into the mathematical center of the upper gallery zone (footerLiftP=1)
  const centerFullY = (stageH - adjLockupH) * 0.5;
  const centerUpperY = (upperZoneH - adjLockupH) * 0.5;
  const x = (stageW - targetW) * 0.5;
  const y = Math.max(
    stageH * 0.065,
    centerFullY + (centerUpperY - centerFullY) * footerLiftP
  );

  // Exact visual center of the paint-roller sleeve inside kdp_of_b0158fb0.png
  const rollerCenterX = x + targetW * 0.75;
  const rollerCenterY = y + targetH * 0.176;
  const wordmarkY = y + targetH + adjWordmarkGap + wordmarkVisualH * 0.35;

  return {
    x,
    y,
    w: targetW,
    h: targetH,
    rollerCenterX,
    rollerCenterY,
    wordmarkY,
    footerTop,
    footerH,
  };
}

/**
 * Draws the tinted KDP logo using smooth round-capped centerline trim-paths.
 * Never creates harsh flat/angular edges during reveal OR retract!
 */
function drawKdpLogoWithStage(
  ctx: CanvasRenderingContext2D,
  tinted: HTMLCanvasElement,
  m: LogoMetrics,
  mode: 'full' | 'retract' | 'reveal',
  phaseP: number,
  seedColor: string,
  accentColor: string,
  useSequential: boolean,
  microScale: number
): void {
  if (mode === 'full' || !useSequential) {
    ctx.save();
    if (Math.abs(microScale - 1) > 0.0005) {
      const cx = m.x + m.w * 0.5;
      const cy = m.y + m.h * 0.5;
      ctx.translate(cx, cy);
      ctx.scale(microScale, microScale);
      ctx.translate(-cx, -cy);
    }
    ctx.drawImage(tinted, m.x, m.y, m.w, m.h);
    ctx.restore();
    return;
  }

  const pad = Math.ceil(Math.max(28, m.w * 0.06));
  const sw = Math.max(8, Math.ceil(m.w + pad * 2));
  const sh = Math.max(8, Math.ceil(m.h + pad * 2));
  const scratch = getScratchCanvas(sw, sh);
  if (!scratch) {
    ctx.drawImage(tinted, m.x, m.y, m.w, m.h);
    return;
  }
  const sctx = scratch.getContext('2d');
  if (!sctx) return;

  sctx.clearRect(0, 0, sw, sh);
  sctx.save();
  sctx.translate(pad, pad);

  const softFeather = Math.max(6, m.w * 0.022);

  if (mode === 'retract') {
    const p = clamp01(phaseP);
    const keepK = 1 - easeInOutCubic(prog(p, 0.0, 0.88));
    const keepKD = 1 - easeInOutCubic(prog(p, 0.04, 0.92));
    const keepRoller = 1 - easeInOutCubic(prog(p, 0.0, 0.82));

    drawTrimmedSkeletonStroke(sctx, STROKE_K_STEM, m.w, m.h, m.w * 0.115, 0, keepK, softFeather);
    drawTrimmedSkeletonStroke(sctx, STROKE_K_LEG, m.w, m.h, m.w * 0.135, 0, keepK, softFeather);
    drawTrimmedSkeletonStroke(
      sctx,
      STROKE_KD_RIBBON,
      m.w,
      m.h,
      m.w * 0.15,
      0,
      keepKD,
      softFeather
    );
    drawTrimmedSkeletonStroke(sctx, STROKE_D_BAR, m.w, m.h, m.w * 0.12, 0, keepKD, softFeather);
    drawTrimmedSkeletonStroke(
      sctx,
      STROKE_ROLLER_HEAD,
      m.w,
      m.h,
      m.h * 0.255,
      0,
      keepRoller,
      softFeather
    );
    drawTrimmedSkeletonStroke(
      sctx,
      STROKE_ROLLER_WIRE,
      m.w,
      m.h,
      m.w * 0.072,
      0,
      keepRoller,
      softFeather
    );
    drawTrimmedSkeletonStroke(
      sctx,
      STROKE_ROLLER_HANDLE,
      m.w,
      m.h,
      m.w * 0.135,
      0,
      keepRoller,
      softFeather
    );

    sctx.globalCompositeOperation = 'source-in';
    sctx.drawImage(tinted, 0, 0, m.w, m.h);
    sctx.globalCompositeOperation = 'source-over';
    sctx.restore();

    ctx.save();
    ctx.globalAlpha = clamp01(0.18 + (1 - easeInOutCubic(p)) * 0.82);
    ctx.drawImage(scratch, m.x - pad, m.y - pad, sw, sh);
    ctx.restore();
    return;
  }

  // MODE === 'reveal' (0.82s -> 2.15s on Dark Void)
  const pKStem = easeOutQuint(prog(phaseP, 0.0, 0.28));
  const pKLeg = easeOutCubic(prog(phaseP, 0.12, 0.42));
  const pKdRibbon = easeInOutCubic(prog(phaseP, 0.14, 0.66));
  const pDBar = easeOutCubic(prog(phaseP, 0.34, 0.62));
  const pRollerHead = easeOutQuint(prog(phaseP, 0.5, 0.82));
  const pRollerWire = easeInOutCubic(prog(phaseP, 0.64, 0.9));
  const pRollerHandle = easeOutQuint(prog(phaseP, 0.78, 1.0));

  drawTrimmedSkeletonStroke(sctx, STROKE_K_STEM, m.w, m.h, m.w * 0.12, 0, pKStem, softFeather);
  drawTrimmedSkeletonStroke(sctx, STROKE_K_LEG, m.w, m.h, m.w * 0.145, 0, pKLeg, softFeather);
  drawTrimmedSkeletonStroke(
    sctx,
    STROKE_KD_RIBBON,
    m.w,
    m.h,
    m.w * 0.155,
    0,
    pKdRibbon,
    softFeather
  );
  drawTrimmedSkeletonStroke(sctx, STROKE_D_BAR, m.w, m.h, m.w * 0.125, 0, pDBar, softFeather);
  drawTrimmedSkeletonStroke(
    sctx,
    STROKE_ROLLER_HEAD,
    m.w,
    m.h,
    m.h * 0.265,
    0,
    pRollerHead,
    softFeather
  );
  drawTrimmedSkeletonStroke(
    sctx,
    STROKE_ROLLER_WIRE,
    m.w,
    m.h,
    m.w * 0.075,
    0,
    pRollerWire,
    softFeather
  );
  drawTrimmedSkeletonStroke(
    sctx,
    STROKE_ROLLER_HANDLE,
    m.w,
    m.h,
    m.w * 0.145,
    0,
    pRollerHandle,
    softFeather
  );

  if (phaseP > 0.92) {
    const finishAlpha = easeOutCubic(prog(phaseP, 0.92, 1.0));
    sctx.save();
    sctx.globalAlpha = finishAlpha;
    sctx.fillStyle = '#FFFFFF';
    sctx.fillRect(0, 0, m.w, m.h);
    sctx.restore();
  }

  sctx.globalCompositeOperation = 'source-in';
  sctx.drawImage(tinted, 0, 0, m.w, m.h);
  sctx.globalCompositeOperation = 'source-over';
  sctx.restore();

  ctx.drawImage(scratch, m.x - pad, m.y - pad, sw, sh);

  const sparkAlpha = 1 - easeOutCubic(prog(phaseP, 0.08, 0.28));
  if (sparkAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = sparkAlpha;
    const rDot = Math.max(3, m.w * 0.012);
    const seeds: Array<[number, number, string]> = [
      [m.x + m.w * 0.062, m.y + m.h * 0.105, seedColor],
      [m.x + m.w * 0.362, m.y + m.h * 0.295, seedColor],
      [m.x + m.w * 0.642, m.y + m.h * 0.176, accentColor],
    ];
    seeds.forEach(([sx, sy, col], idx) => {
      const pop = easeOutBack(prog(phaseP, idx * 0.025, 0.12 + idx * 0.025));
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.5, rDot * pop), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }
}

// ============================================================================
// PRECISION TYPOGRAPHY HELPERS (MANUAL TRACKING + AUTO-FIT + ALIGNMENT)
// ============================================================================
function drawTrackedTextAligned(
  ctx: CanvasRenderingContext2D,
  text: string,
  anchorX: number,
  y: number,
  align: 'left' | 'center' | 'right',
  baseSize: number,
  weight: number,
  fontFamily: string,
  trackingRatio: number,
  maxWidth: number
): { width: number; fontSize: number } {
  const chars = Array.from(text);
  if (chars.length === 0) return { width: 0, fontSize: baseSize };

  let fontSize = baseSize;
  const measureTotal = (fs: number) => {
    ctx.font = `${weight} ${fs}px ${fontFamily}`;
    const sp = fs * trackingRatio;
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + sp * Math.max(0, chars.length - 1);
    return { total, widths, sp };
  };

  let measured = measureTotal(fontSize);
  if (measured.total > maxWidth && measured.total > 0) {
    fontSize = fontSize * (maxWidth / measured.total);
    measured = measureTotal(fontSize);
  }

  let cursor =
    align === 'center'
      ? anchorX - measured.total * 0.5
      : align === 'right'
      ? anchorX - measured.total
      : anchorX;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursor, y);
    cursor += measured.widths[i] + measured.sp;
  }

  return { width: measured.total, fontSize };
}

function parseMetadataColumns(sublineText: string): { left: string; right: string } {
  const raw = sublineText.trim();
  if (!raw) return { left: 'West Rand', right: 'Free Site Quotes' };
  const parts = raw
    .split(/\s*[·•|/]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return { left: parts[0], right: parts.slice(1).join(' / ') };
  }
  return { left: parts[0], right: 'Call or WhatsApp' };
}

function drawArchitecturalArrow(
  ctx: CanvasRenderingContext2D,
  rightX: number,
  centerY: number,
  size: number,
  color: string,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  const half = size * 0.5;
  const x0 = rightX - size;
  const y0 = centerY + half;
  const x1 = rightX;
  const y1 = centerY - half;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(1.8, size * 0.075);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  // Diagonal shaft
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1 - 1, y1 + 1);
  ctx.stroke();

  // Sharp Swiss geometric arrowhead
  ctx.beginPath();
  ctx.moveTo(x1 - size * 0.62, y1);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1, y1 + size * 0.62);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// BRAND WORDMARK ("KRUGERSDORP PAINTING") — KEPT CLEAN & ICONIC
// ============================================================================
function drawBrandWordmark(
  ctx: CanvasRenderingContext2D,
  stageW: number,
  stageH: number,
  m: LogoMetrics,
  textColor: string,
  copy: KdpLogoSableCustomCopy,
  showWordmark: boolean,
  wordmarkProgress: number
): void {
  if (!showWordmark || !copy.wordmarkText.trim() || wordmarkProgress <= 0.005) return;

  const cx = stageW * 0.5;
  const maxTextW = stageW * 0.86;
  const isLandscape = stageW > stageH * 1.15;
  const scaleRef = isLandscape ? stageH * 0.92 : stageW;
  const baseSize = Math.max(18, scaleRef * 0.058);
  const p = easeOutQuint(clamp01(wordmarkProgress));

  ctx.save();
  const clipH = baseSize * 1.8;
  ctx.beginPath();
  ctx.rect(0, m.wordmarkY - clipH * 0.6, stageW, clipH);
  ctx.clip();

  ctx.fillStyle = textColor;
  ctx.globalAlpha = clamp01(p * 1.35);
  const slideY = m.wordmarkY + (1 - p) * (baseSize * 1.05);
  drawTrackedTextAligned(
    ctx,
    copy.wordmarkText.toUpperCase(),
    cx,
    slideY,
    'center',
    baseSize,
    800,
    '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
    0.13,
    maxTextW
  );
  ctx.restore();
}

// ============================================================================
// SWISS ARCHITECTURAL CONTACT ENDCARDS (3 CURATED NON-VIBE-CODED LAYOUTS)
// ============================================================================
function drawArchitecturalEndcard(
  ctx: CanvasRenderingContext2D,
  stageW: number,
  stageH: number,
  m: LogoMetrics,
  palette: KdpLogoThemePalette,
  copy: KdpLogoSableCustomCopy,
  contactProgress: number,
  applyGrain: (isDark: boolean, clipY?: number) => void
): void {
  if (contactProgress <= 0.004 || m.footerH <= 4) return;

  const style = copy.endcardStyle || 'polarity-slab';
  const isLandscape = stageW > stageH * 1.15;
  const scaleRef = isLandscape ? stageH * 0.95 : stageW;
  const marginX = stageW * (isLandscape ? 0.065 : 0.072);
  const contentW = stageW - marginX * 2;
  const rightEdge = stageW - marginX;
  const phoneStr = copy.phoneText.trim();
  const meta = parseMetadataColumns(copy.sublineText);

  const pMain = easeOutQuint(clamp01(contactProgress));
  const pRule = easeOutCubic(prog(contactProgress, 0.08, 0.68));
  const pMeta = easeOutCubic(prog(contactProgress, 0.22, 0.78));
  const pPhone = easeOutQuint(prog(contactProgress, 0.16, 0.88));
  const pArrow = easeOutCubic(prog(contactProgress, 0.45, 0.96));

  // --------------------------------------------------------------------------
  // STYLE 1 (DEFAULT): POLARITY SLAB — Edge-to-Edge Inverted Matte Obsidian Band
  // Mirrors the exact dark↔light polarity language of the logo reveal itself!
  // --------------------------------------------------------------------------
  if (style === 'polarity-slab') {
    const slabH = m.footerH;
    const currentTop = m.footerTop + (1 - pMain) * (slabH + 8);

    // 1. Matte dark architectural slab rising cleanly from the bottom edge
    ctx.save();
    ctx.fillStyle = palette.darkBg;
    ctx.fillRect(0, currentTop, stageW, stageH - currentTop + 4);
    applyGrain(true, currentTop);

    // 2. Crisp neutral architectural top seam hairline
    if (pRule > 0.005) {
      ctx.fillStyle = palette.darkStageLogo;
      ctx.globalAlpha = 0.14 * pRule;
      ctx.fillRect(0, currentTop, stageW * pRule, 1);
    }

    // 3. Upper Editorial Ledger Row (Left: West Rand | Right: Free Site Quotes)
    const metaY = currentTop + slabH * 0.24;
    const hairlineY = currentTop + slabH * 0.385;
    const metaSize = Math.max(13, Math.min(slabH * 0.105, scaleRef * 0.032));

    if (pMeta > 0.005) {
      ctx.save();
      const metaSlide = (1 - pMeta) * 8;

      ctx.fillStyle = palette.darkStageLogo;
      ctx.globalAlpha = 0.9 * pMeta;
      drawTrackedTextAligned(
        ctx,
        meta.left,
        marginX,
        metaY + metaSlide,
        'left',
        metaSize,
        500,
        '"DM Sans", "Plus Jakarta Sans", sans-serif',
        0.01,
        contentW * 0.48
      );

      ctx.globalAlpha = 0.56 * pMeta;
      drawTrackedTextAligned(
        ctx,
        meta.right,
        rightEdge,
        metaY + metaSlide,
        'right',
        metaSize,
        400,
        '"DM Sans", "Plus Jakarta Sans", sans-serif',
        0.01,
        contentW * 0.48
      );
      ctx.restore();
    }

    // 4. Crisp 1px internal Swiss hairline rule
    if (pRule > 0.005) {
      ctx.save();
      ctx.fillStyle = palette.darkStageLogo;
      ctx.globalAlpha = 0.15 * pRule;
      ctx.fillRect(marginX, Math.round(hairlineY) + 0.5, contentW * pRule, 1);
      ctx.restore();
    }

    // 5. Monumental Pure Chalk Mobile-Hero Phone Number ("076 471 9933")
    if (phoneStr && pPhone > 0.005) {
      const phoneY = currentTop + slabH * 0.7;
      const arrowSize = Math.max(18, Math.min(slabH * 0.14, scaleRef * 0.038));
      const phoneMaxW = contentW - arrowSize - Math.max(18, scaleRef * 0.032);
      const targetPhoneSize = Math.min(slabH * 0.42, scaleRef * 0.118);

      ctx.save();
      const clipH = targetPhoneSize * 1.38;
      ctx.beginPath();
      ctx.rect(marginX - 4, phoneY - clipH * 0.54, contentW + 8, clipH);
      ctx.clip();

      ctx.fillStyle = palette.darkStageLogo;
      ctx.globalAlpha = clamp01(pPhone * 1.25);
      const slideY = phoneY + (1 - pPhone) * (targetPhoneSize * 0.92);
      drawTrackedTextAligned(
        ctx,
        phoneStr,
        marginX,
        slideY,
        'left',
        targetPhoneSize,
        700,
        '"Archivo", "Plus Jakarta Sans", sans-serif',
        0.015,
        phoneMaxW
      );
      ctx.restore();

      // Quiet Swiss directional hairline arrow anchoring the right margin
      drawArchitecturalArrow(
        ctx,
        rightEdge,
        phoneY,
        arrowSize,
        palette.darkStageLogo,
        0.48 * pArrow
      );
    }

    ctx.restore();
    return;
  }

  // --------------------------------------------------------------------------
  // STYLE 2: SWISS POSTER — Pure Gallery-Light Monograph Hairline Grid
  // --------------------------------------------------------------------------
  if (style === 'swiss-poster') {
    const topY = m.footerTop;
    const footerH = m.footerH;
    const ink = palette.lightStageLogo;

    ctx.save();
    // 1. Full-margin 1px razor hairline rule
    if (pRule > 0.005) {
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.24 * pRule;
      ctx.fillRect(marginX, Math.round(topY) + 0.5, contentW * pRule, 1);
    }

    // 2. Clean editorial metadata row
    const metaY = topY + footerH * 0.23;
    const metaSize = Math.max(13, Math.min(footerH * 0.105, scaleRef * 0.032));
    if (pMeta > 0.005) {
      const slide = (1 - pMeta) * 8;

      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.88 * pMeta;
      drawTrackedTextAligned(
        ctx,
        meta.left,
        marginX,
        metaY + slide,
        'left',
        metaSize,
        500,
        '"DM Sans", "Plus Jakarta Sans", sans-serif',
        0.01,
        contentW * 0.48
      );

      ctx.globalAlpha = 0.52 * pMeta;
      drawTrackedTextAligned(
        ctx,
        meta.right,
        rightEdge,
        metaY + slide,
        'right',
        metaSize,
        400,
        '"DM Sans", "Plus Jakarta Sans", sans-serif',
        0.01,
        contentW * 0.48
      );
    }

    // 3. Monumental Pure Dark-Ink Phone Numerals (NEVER WordArt blue!)
    if (phoneStr && pPhone > 0.005) {
      const phoneY = topY + footerH * 0.64;
      const arrowSize = Math.max(18, Math.min(footerH * 0.14, scaleRef * 0.038));
      const phoneMaxW = contentW - arrowSize - Math.max(18, scaleRef * 0.032);
      const targetPhoneSize = Math.min(footerH * 0.44, scaleRef * 0.12);

      ctx.save();
      const clipH = targetPhoneSize * 1.38;
      ctx.beginPath();
      ctx.rect(marginX - 4, phoneY - clipH * 0.54, contentW + 8, clipH);
      ctx.clip();

      ctx.fillStyle = ink;
      ctx.globalAlpha = clamp01(pPhone * 1.25);
      const slideY = phoneY + (1 - pPhone) * (targetPhoneSize * 0.92);
      drawTrackedTextAligned(
        ctx,
        phoneStr,
        marginX,
        slideY,
        'left',
        targetPhoneSize,
        700,
        '"Archivo", "Plus Jakarta Sans", sans-serif',
        0.015,
        phoneMaxW
      );
      ctx.restore();

      drawArchitecturalArrow(ctx, rightEdge, phoneY, arrowSize, ink, 0.42 * pArrow);
    }
    ctx.restore();
    return;
  }

  // --------------------------------------------------------------------------
  // STYLE 3: EDITORIAL SPLIT — Asymmetric 34% / 66% Swiss Index Footer
  // --------------------------------------------------------------------------
  const topY = m.footerTop;
  const footerH = m.footerH;
  const ink = palette.lightStageLogo;
  const splitX = marginX + contentW * 0.35;
  const colPad = Math.max(16, scaleRef * 0.026);
  const bottomPad = footerH * 0.18;
  const midY = topY + (footerH - bottomPad) * 0.54;

  ctx.save();
  // Horizontal top rule
  if (pRule > 0.005) {
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.24 * pRule;
    ctx.fillRect(marginX, Math.round(topY) + 0.5, contentW * pRule, 1);

    // Crisp vertical column divider
    const vRuleH = (footerH - bottomPad * 1.35) * pRule;
    ctx.fillRect(Math.round(splitX) + 0.5, topY + footerH * 0.14, 1, vRuleH);
  }

  // Left Column (35%): Location + Service Offer + Subtle Accent Bar
  if (pMeta > 0.005) {
    const leftMaxW = splitX - marginX - colPad * 0.8;
    const primarySize = Math.max(14, Math.min(footerH * 0.125, scaleRef * 0.036));
    const secondarySize = Math.max(12, Math.min(footerH * 0.095, scaleRef * 0.028));
    const slide = (1 - pMeta) * 10;

    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.92 * pMeta;
    drawTrackedTextAligned(
      ctx,
      meta.left,
      marginX,
      midY - primarySize * 0.58 + slide,
      'left',
      primarySize,
      600,
      '"DM Sans", "Plus Jakarta Sans", sans-serif',
      0.0,
      leftMaxW
    );

    ctx.globalAlpha = 0.55 * pMeta;
    drawTrackedTextAligned(
      ctx,
      meta.right,
      marginX,
      midY + secondarySize * 0.72 + slide,
      'left',
      secondarySize,
      400,
      '"DM Sans", "Plus Jakarta Sans", sans-serif',
      0.0,
      leftMaxW
    );

    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.3 * pMeta;
    ctx.fillRect(
      marginX,
      midY + secondarySize * 1.65 + slide,
      Math.max(18, scaleRef * 0.032) * pRule,
      Math.max(1.5, scaleRef * 0.0022)
    );
  }

  // Right Column (65%): Monumental Condensed Architectural Numerals (Barlow Condensed 700)
  if (phoneStr && pPhone > 0.005) {
    const rightColW = rightEdge - (splitX + colPad);
    const targetPhoneSize = Math.min(footerH * 0.54, scaleRef * 0.145);

    ctx.save();
    const clipH = targetPhoneSize * 1.3;
    ctx.beginPath();
    ctx.rect(splitX + colPad - 4, midY - clipH * 0.54, rightColW + 8, clipH);
    ctx.clip();

    ctx.fillStyle = ink;
    ctx.globalAlpha = clamp01(pPhone * 1.25);
    const slideY = midY + (1 - pPhone) * (targetPhoneSize * 0.92);
    drawTrackedTextAligned(
      ctx,
      phoneStr,
      rightEdge,
      slideY,
      'right',
      targetPhoneSize,
      700,
      '"Barlow Condensed", "Archivo", sans-serif',
      0.03,
      rightColW
    );
    ctx.restore();
  }
  ctx.restore();
}

// ============================================================================
// MAIN RENDER ENTRYPOINT (6.50s — PURE MINIMAL REVEAL -> 3.80s EDITORIAL HOLD)
// ============================================================================
export function renderKdpLogoSableFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: KdpLogoSableLayerFlags = DEFAULT_KDP_LOGO_SABLE_LAYERS,
  copy: KdpLogoSableCustomCopy = DEFAULT_KDP_LOGO_SABLE_COPY
): void {
  const palette: KdpLogoThemePalette = resolveKdpLogoPalette(copy, layers.rollerAccentTint);
  const img = ensureLogoLoaded();

  const localT =
    ((timeSec % KDP_LOGO_SABLE_DURATION) + KDP_LOGO_SABLE_DURATION) % KDP_LOGO_SABLE_DURATION;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxDiagR = Math.hypot(width, height) * 0.92;

  // Smooth gallery lift ONLY after the polarity bloom completes (2.66s -> 3.22s),
  // keeping Beats 1-4 100% pure, centered, gallery-grade Sable minimalism!
  const footerLiftP = layers.contactSubline
    ? easeOutQuint(prog(localT, 2.66, 3.22))
    : 0;

  const metrics = computeLogoMetrics(
    width,
    height,
    copy.logoScale || 1.0,
    layers.brandWordmark,
    layers.contactSubline,
    footerLiftP
  );

  // Subtle anticipation micro-scale before iris collapse & roller bloom
  const preCollapseDip =
    localT >= 0.2 && localT < 0.38
      ? 1 - 0.028 * Math.sin(prog(localT, 0.2, 0.38) * Math.PI)
      : 1;
  const bloomPop =
    localT >= 2.1 && localT < 2.45
      ? 1 + 0.022 * Math.sin(prog(localT, 2.1, 2.45) * Math.PI)
      : 1;
  const holdSettle =
    localT >= 2.75 ? 1 + 0.005 * Math.sin(prog(localT, 2.75, 6.5) * Math.PI) : 1;
  const logoMicroScale = preCollapseDip * bloomPop * holdSettle;

  const darkLogoOnLight = img
    ? getTintedLogoCanvas(
        img,
        palette.lightStageLogo,
        palette.useTwoToneRoller ? palette.rollerAccent : palette.lightStageLogo,
        palette.useTwoToneRoller
      )
    : null;
  const lightLogoOnDark = img
    ? getTintedLogoCanvas(
        img,
        palette.darkStageLogo,
        palette.useTwoToneRoller ? palette.rollerAccent : palette.darkStageLogo,
        palette.useTwoToneRoller
      )
    : null;

  const applySubtleGrain = (isDark: boolean, clipY = 0) => {
    if (!layers.subtlePaperGrain) return;
    const gc = getGrainCanvas();
    if (!gc) return;
    ctx.save();
    ctx.globalAlpha = isDark ? 0.026 : 0.02;
    const pat = ctx.createPattern(gc, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, clipY, width, height - clipY);
    }
    ctx.restore();
  };

  const drawStageScene = (
    isLight: boolean,
    logoMode: 'full' | 'retract' | 'reveal',
    phaseP: number,
    wordmarkP: number
  ) => {
    ctx.fillStyle = isLight ? palette.lightBg : palette.darkBg;
    ctx.fillRect(0, 0, width, height);
    applySubtleGrain(!isLight);

    const tinted = isLight ? darkLogoOnLight : lightLogoOnDark;
    const textCol = isLight ? palette.lightStageLogo : palette.darkStageLogo;
    const accentCol = palette.useTwoToneRoller ? palette.rollerAccent : textCol;

    if (tinted) {
      drawKdpLogoWithStage(
        ctx,
        tinted,
        metrics,
        logoMode,
        phaseP,
        textCol,
        accentCol,
        layers.sequentialStrokeReveal,
        logoMicroScale
      );
    } else {
      ctx.save();
      ctx.fillStyle = textCol;
      ctx.font = `800 ${Math.round(metrics.h * 0.42)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('KDP', cx, metrics.y + metrics.h * 0.5);
      ctx.restore();
    }

    drawBrandWordmark(
      ctx,
      width,
      height,
      metrics,
      textCol,
      copy,
      layers.brandWordmark,
      wordmarkP
    );
  };

  // ==========================================================================
  // BEAT 1: 0.00s – 0.35s — Pure Minimal Gallery Opening Hold
  // ==========================================================================
  if (localT < 0.35) {
    drawStageScene(true, 'full', 0, 1);

    if (layers.paintDropPulse && localT > 0.2) {
      const dp = prog(localT, 0.2, 0.35);
      const rPulse = metrics.w * 0.035 * (1 - easeInQuart(dp));
      ctx.save();
      ctx.fillStyle = palette.useTwoToneRoller ? palette.rollerAccent : palette.lightStageLogo;
      ctx.globalAlpha = 0.25 * (1 - dp);
      ctx.beginPath();
      ctx.arc(metrics.rollerCenterX, metrics.rollerCenterY, rPulse * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // ==========================================================================
  // BEAT 2: 0.35s – 0.82s — Smooth Circular Iris Implosion into Dark Void
  // ==========================================================================
  if (localT < 0.82) {
    const irisP = prog(localT, 0.35, 0.77);
    const retractP = prog(localT, 0.33, 0.8);
    const textFade = 1 - easeInQuart(prog(localT, 0.35, 0.56));

    ctx.fillStyle = palette.darkBg;
    ctx.fillRect(0, 0, width, height);
    applySubtleGrain(true);

    if (layers.polarityIris) {
      const inv = 1 - easeInOutExpo(irisP);
      const portalR = maxDiagR * inv;

      if (portalR > 0.5) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, portalR, 0, Math.PI * 2);
        ctx.clip();
        drawStageScene(true, 'retract', retractP, textFade);
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.globalAlpha = 1 - easeInOutCubic(irisP);
      drawStageScene(true, 'retract', retractP, textFade);
      ctx.restore();
    }

    if (localT > 0.7) {
      const sparkP = easeOutCubic(prog(localT, 0.7, 0.82));
      const rDot = Math.max(3, metrics.w * 0.012) * sparkP;
      const accentCol = palette.useTwoToneRoller ? palette.rollerAccent : palette.darkStageLogo;
      ctx.save();
      ctx.fillStyle = palette.darkStageLogo;
      ctx.beginPath();
      ctx.arc(metrics.x + metrics.w * 0.062, metrics.y + metrics.h * 0.105, rDot, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(metrics.x + metrics.w * 0.362, metrics.y + metrics.h * 0.295, rDot, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentCol;
      ctx.beginPath();
      ctx.arc(metrics.x + metrics.w * 0.642, metrics.y + metrics.h * 0.176, rDot, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // ==========================================================================
  // BEAT 3: 0.82s – 2.15s — Silky Centerline K → D → Paint Roller Draw
  // ==========================================================================
  if (localT < 2.15) {
    const revealP = prog(localT, 0.82, 2.06);
    const wordmarkP = prog(localT, 1.64, 2.14);

    drawStageScene(false, 'reveal', revealP, wordmarkP);

    if (layers.paintDropPulse && localT > 1.98) {
      const popP = prog(localT, 1.98, 2.15);
      const r = metrics.w * 0.024 * easeOutBack(popP, 2.2);
      ctx.save();
      ctx.fillStyle = palette.lightBg;
      ctx.globalAlpha = clamp01(popP * 0.92);
      ctx.beginPath();
      ctx.arc(metrics.rollerCenterX, metrics.rollerCenterY, Math.max(0.5, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // ==========================================================================
  // BEAT 4: 2.15s – 2.75s — Paint-Roller Polarity Portal Bloom!
  // ==========================================================================
  if (localT < 2.75) {
    const bloomP = prog(localT, 2.15, 2.72);
    const wordmarkP = prog(localT, 1.64, 2.18);

    drawStageScene(false, 'full', 1, wordmarkP);

    if (layers.polarityIris) {
      const easedBloom = easeInOutExpo(bloomP);
      const dx = Math.max(metrics.rollerCenterX, width - metrics.rollerCenterX);
      const dy = Math.max(metrics.rollerCenterY, height - metrics.rollerCenterY);
      const targetR = Math.hypot(dx, dy) * 1.06;
      const portalR = metrics.w * 0.02 + targetR * easedBloom;

      ctx.save();
      ctx.beginPath();
      ctx.arc(metrics.rollerCenterX, metrics.rollerCenterY, portalR, 0, Math.PI * 2);
      ctx.clip();
      drawStageScene(true, 'full', 1, wordmarkP);
      ctx.restore();

      if (layers.paintDropPulse && bloomP < 0.78) {
        const ringAlpha = (1 - bloomP / 0.78) * 0.18;
        ctx.save();
        ctx.strokeStyle = palette.lightStageLogo;
        ctx.globalAlpha = ringAlpha;
        ctx.lineWidth = Math.max(1.5, width * 0.0035 * (1 - bloomP));
        ctx.beginPath();
        ctx.arc(metrics.rollerCenterX, metrics.rollerCenterY, portalR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.globalAlpha = easeInOutCubic(bloomP);
      drawStageScene(true, 'full', 1, wordmarkP);
      ctx.restore();
    }

    // Subtle start of footer lift right as bloom completes (2.66 -> 2.75)
    if (layers.contactSubline && localT > 2.66) {
      drawArchitecturalEndcard(
        ctx,
        width,
        height,
        metrics,
        palette,
        copy,
        prog(localT, 2.66, 3.35),
        applySubtleGrain
      );
    }
    return;
  }

  // ==========================================================================
  // BEAT 5: 2.75s – 6.50s — 3.75s ARCHITECTURAL END-SLATE HOLD
  // ==========================================================================
  drawStageScene(true, 'full', 1, 1);
  if (layers.contactSubline) {
    drawArchitecturalEndcard(
      ctx,
      width,
      height,
      metrics,
      palette,
      copy,
      prog(localT, 2.66, 3.35),
      applySubtleGrain
    );
  }
}
