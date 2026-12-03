import { clamp, lerp } from './timeline';
import { cubicBezier } from './skyMotionSystem';
import { HAVOLINE_COLORS, HavolineBottlePreset } from './havolineTimeline';

export const HAVOLINE_FONT = '"Montserrat", "Plus Jakarta Sans", "Arial Black", sans-serif';

const _havExpoOut = cubicBezier(0.16, 1.0, 0.3, 1.0);
const _havBackOut = cubicBezier(0.34, 1.56, 0.64, 1.0);
const _havSmooth = cubicBezier(0.45, 0.0, 0.55, 1.0);

export function havOut(t: number): number {
  return _havExpoOut(clamp(t, 0, 1));
}

export function havPop(t: number): number {
  return _havBackOut(clamp(t, 0, 1));
}

export function havSmooth(t: number): number {
  return _havSmooth(clamp(t, 0, 1));
}

/* ============================================================================
 * PRELOADED STUDIO BOTTLE PNG ASSETS (Zero-CORS local /public/assets/ PNGs)
 * - Default ('havoline'): Pixel-extracted Havoline Formula SAE 20W-50 transparent PNG
 * - Provided ('autozone'): User-supplied AutoZone Synthetic 5W-40 transparent PNG
 * ============================================================================ */
const bottleCache: Record<HavolineBottlePreset, HTMLImageElement | null> = {
  havoline: null,
  autozone: null,
};

function ensureBottleImage(preset: HavolineBottlePreset): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (!bottleCache[preset]) {
    const img = new Image();
    img.src = preset === 'havoline' ? '/assets/havoline-jug.png' : '/assets/autozone-jug.png';
    bottleCache[preset] = img;
  }
  const img = bottleCache[preset];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

// Kick off preload immediately on module import so first frame renders crisply
if (typeof window !== 'undefined') {
  ensureBottleImage('havoline');
  ensureBottleImage('autozone');
}

/* ============================================================================
 * STUDIO BACKLIGHT RADIAL HALO & GROUND CONTACT SHADOW
 * ============================================================================ */
export function drawStudioBacklight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cx: number,
  cy: number,
  radius: number,
  intensity = 1
): void {
  if (intensity <= 0.01) return;
  ctx.save();
  const r = Math.max(40, radius);
  const grad = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r);
  grad.addColorStop(0.0, `rgba(255, 165, 138, ${(0.88 * intensity).toFixed(3)})`);
  grad.addColorStop(0.32, `rgba(255, 112, 82, ${(0.76 * intensity).toFixed(3)})`);
  grad.addColorStop(0.64, `rgba(254, 48, 28, ${(0.48 * intensity).toFixed(3)})`);
  grad.addColorStop(1.0, 'rgba(254, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export function drawBottleContactShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  bottleW: number,
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  const rx = bottleW * 0.44;
  const ry = Math.max(8, bottleW * 0.048);
  ctx.translate(cx, bottomY - ry * 0.15);
  ctx.scale(1, ry / rx);
  const grad = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  grad.addColorStop(0, `rgba(45, 0, 0, ${(0.62 * alpha).toFixed(3)})`);
  grad.addColorStop(0.6, `rgba(95, 0, 0, ${(0.32 * alpha).toFixed(3)})`);
  grad.addColorStop(1, 'rgba(180, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* ============================================================================
 * MULTI-TAP DIRECTIONAL & RADIAL MOTION-BLUR BOTTLE RENDERER
 * Renders crisp bottle PNG with authentic camera motion smear (horizontal whip,
 * vertical rocket rise, or macro radial zoom-slam!).
 * ============================================================================ */
export function drawOilBottle(
  ctx: CanvasRenderingContext2D,
  preset: HavolineBottlePreset,
  customBottleImg: HTMLImageElement | null,
  cx: number,
  cy: number,
  targetH: number,
  options: {
    blurX?: number; // horizontal smear px
    blurY?: number; // vertical smear px
    zoomBlur?: number; // 0..1 radial zoom-slam smear
    enableBlur?: boolean;
    alpha?: number;
  } = {}
): { w: number; h: number } {
  const img = customBottleImg ?? ensureBottleImage(preset);
  const aspect = img && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 470 / 728;
  const drawH = targetH;
  const drawW = targetH * aspect;
  const { blurX = 0, blurY = 0, zoomBlur = 0, enableBlur = true, alpha = 1 } = options;

  if (alpha <= 0.005) return { w: drawW, h: drawH };

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  if (!img) {
    // Graceful vector silhouette fallback while image loads (first ~1 frame)
    ctx.fillStyle = '#222126';
    ctx.fillRect(cx - drawW * 0.45, cy - drawH * 0.45, drawW * 0.9, drawH * 0.9);
    ctx.restore();
    return { w: drawW, h: drawH };
  }

  const hasDirectional = enableBlur && (Math.abs(blurX) > 1.5 || Math.abs(blurY) > 1.5);
  const hasZoom = enableBlur && zoomBlur > 0.02;

  if (hasZoom) {
    // Radial macro zoom-slam blur (Act 02: 3.16s–3.52s)
    const taps = 7;
    for (let i = taps - 1; i >= 0; i--) {
      const frac = i / (taps - 1);
      const tapScale = 1 + frac * zoomBlur * 0.34;
      const w = drawW * tapScale;
      const h = drawH * tapScale;
      ctx.globalAlpha = clamp(alpha * (i === 0 ? 0.58 : 0.16 * (1 - frac * 0.5)), 0, 1);
      ctx.drawImage(img, cx - w * 0.5, cy - h * 0.5, w, h);
    }
  } else if (hasDirectional) {
    // Directional shutter-angle motion blur (Acts 03, 05 horizontal whip & Act 06 vertical rise)
    const taps = 9;
    const weights = [0.05, 0.08, 0.12, 0.16, 0.22, 0.16, 0.12, 0.08, 0.05];
    for (let i = 0; i < taps; i++) {
      const offsetFrac = i / (taps - 1) - 0.5;
      const ox = offsetFrac * blurX;
      const oy = offsetFrac * blurY;
      ctx.globalAlpha = clamp(alpha * weights[i] * 1.45, 0, 1);
      ctx.drawImage(img, cx - drawW * 0.5 + ox, cy - drawH * 0.5 + oy, drawW, drawH);
    }
  } else {
    ctx.drawImage(img, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH);
  }

  ctx.restore();
  return { w: drawW, h: drawH };
}

/* ============================================================================
 * PIXEL-MATCHED GOLDEN-YELLOW FEATURE VECTOR ICONS (#FFE042)
 * Verified against icon1_gears.png, icon2_flow.png, and icon3_pistons.png!
 * ============================================================================ */

function drawGearOutline(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  outerR: number,
  innerR: number,
  holeR: number,
  teeth: number,
  angleOffset = 0
): void {
  ctx.beginPath();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = angleOffset + i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.46;
    const a3 = a0 + step * 0.64;
    const a4 = a0 + step * 0.92;
    const pts: [number, number][] = [
      [gx + Math.cos(a0) * innerR, gy + Math.sin(a0) * innerR],
      [gx + Math.cos(a1) * outerR, gy + Math.sin(a1) * outerR],
      [gx + Math.cos(a2) * outerR, gy + Math.sin(a2) * outerR],
      [gx + Math.cos(a3) * innerR, gy + Math.sin(a3) * innerR],
      [gx + Math.cos(a4) * innerR, gy + Math.sin(a4) * innerR],
    ];
    for (let k = 0; k < pts.length; k++) {
      if (i === 0 && k === 0) ctx.moveTo(pts[k][0], pts[k][1]);
      else ctx.lineTo(pts[k][0], pts[k][1]);
    }
  }
  ctx.closePath();
  // Mask out shield stroke cleanly behind gear so gear sits crisp in foreground!
  ctx.fillStyle = HAVOLINE_COLORS.redBg;
  ctx.fill();
  ctx.stroke();

  // Inner circular bore
  ctx.beginPath();
  ctx.arc(gx, gy, holeR, 0, Math.PI * 2);
  ctx.stroke();
}

/** Icon 01 (Act 03): Shield + Large Lower-Left Gear + Small Upper-Right Gear + Checkmark */
export function drawProtectionShieldIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  scale = 1,
  alpha = 1
): void {
  if (scale <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const u = size / 200; // normalized to 200x200 coordinate space
  ctx.strokeStyle = HAVOLINE_COLORS.iconGold;
  ctx.fillStyle = HAVOLINE_COLORS.iconGold;
  ctx.lineWidth = 5.4 * u;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Crest Shield Outline (exact peaked top & pointed curved base matching icon1_gears.png)
  ctx.beginPath();
  ctx.moveTo(6 * u, -90 * u);
  ctx.quadraticCurveTo(38 * u, -72 * u, 82 * u, -70 * u);
  ctx.lineTo(82 * u, -10 * u);
  ctx.bezierCurveTo(82 * u, 42 * u, 46 * u, 74 * u, 6 * u, 92 * u);
  ctx.bezierCurveTo(-34 * u, 74 * u, -70 * u, 42 * u, -70 * u, -10 * u);
  ctx.lineTo(-70 * u, -70 * u);
  ctx.quadraticCurveTo(-26 * u, -72 * u, 6 * u, -90 * u);
  ctx.closePath();
  ctx.stroke();

  // 2. Large 8-tooth gear overlapping left edge of shield
  drawGearOutline(ctx, -44 * u, 14 * u, 50 * u, 37 * u, 17 * u, 8, 0.22);

  // 3. Smaller 8-tooth gear nested upper-right inside shield
  drawGearOutline(ctx, 26 * u, -24 * u, 28 * u, 21 * u, 9.5 * u, 8, 0.55);

  // 4. Sharp filled tapered checkmark bottom-right inside shield
  ctx.beginPath();
  ctx.moveTo(22 * u, 18 * u);
  ctx.lineTo(35 * u, 32 * u);
  ctx.lineTo(64 * u, -18 * u);
  ctx.lineTo(40 * u, 54 * u);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/** Icon 02 (Act 04): Dual Circular Thick-Outlined Arrows + Central Oil Teardrop */
export function drawOilFlowIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  scale = 1,
  alpha = 1
): void {
  if (scale <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const u = size / 200;
  ctx.strokeStyle = HAVOLINE_COLORS.iconGold;
  ctx.lineWidth = 4.6 * u;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Helper: Draw a hollow outlined curved ribbon arrow along a circular arc
  const drawHollowCurvedArrow = (rotRad: number) => {
    ctx.save();
    ctx.rotate(rotRad);
    const rOut = 92 * u;
    const rIn = 74 * u;
    const aStart = -Math.PI * 0.96;
    const aEnd = -Math.PI * 0.16;

    ctx.beginPath();
    // Outer arc
    ctx.arc(0, 0, rOut, aStart, aEnd, false);
    // Arrowhead outer wing
    ctx.lineTo(Math.cos(aEnd + 0.02) * (rOut + 14 * u), Math.sin(aEnd + 0.02) * (rOut + 14 * u));
    // Arrowhead tip
    ctx.lineTo(Math.cos(aEnd + 0.28) * ((rOut + rIn) * 0.5), Math.sin(aEnd + 0.28) * ((rOut + rIn) * 0.5));
    // Arrowhead inner wing
    ctx.lineTo(Math.cos(aEnd + 0.02) * (rIn - 14 * u), Math.sin(aEnd + 0.02) * (rIn - 14 * u));
    // Inner arc returning to start
    ctx.arc(0, 0, rIn, aEnd, aStart, true);
    // Rounded tail cap
    const tailMidX = Math.cos(aStart) * ((rOut + rIn) * 0.5);
    const tailMidY = Math.sin(aStart) * ((rOut + rIn) * 0.5);
    ctx.arc(tailMidX, tailMidY, (rOut - rIn) * 0.5, aStart + Math.PI, aStart, false);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  };

  // Top clockwise arrow & bottom clockwise arrow (exact 180° symmetry matching icon2_flow.png)
  drawHollowCurvedArrow(-0.08);
  drawHollowCurvedArrow(Math.PI - 0.08);

  // Central Oil Teardrop
  ctx.beginPath();
  ctx.moveTo(0, -48 * u);
  ctx.bezierCurveTo(22 * u, -20 * u, 36 * u, 2 * u, 36 * u, 20 * u);
  ctx.arc(0, 20 * u, 36 * u, 0, Math.PI, false);
  ctx.bezierCurveTo(-36 * u, 2 * u, -22 * u, -20 * u, 0, -48 * u);
  ctx.closePath();
  ctx.stroke();

  // Inner specular crescent + dot on lower-right curve of oil drop
  ctx.beginPath();
  ctx.arc(0, 20 * u, 24 * u, 0.16, 0.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(10 * u, 40 * u, 1.8 * u, 0, Math.PI * 2);
  ctx.fillStyle = HAVOLINE_COLORS.iconGold;
  ctx.fill();

  ctx.restore();
}

/** Icon 03 (Act 05): V-Twin Dual Engine Pistons & Concentric Crankshaft */
export function drawCleanerPistonsIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  scale = 1,
  alpha = 1
): void {
  if (scale <= 0.01 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const u = size / 200;
  ctx.strokeStyle = HAVOLINE_COLORS.iconGold;
  ctx.lineWidth = 5.4 * u;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Top two horizontal cylinder-head lines
  ctx.beginPath();
  ctx.moveTo(-40 * u, -74 * u);
  ctx.lineTo(40 * u, -74 * u);
  ctx.moveTo(-22 * u, -48 * u);
  ctx.lineTo(22 * u, -48 * u);
  ctx.stroke();

  // Helper: Draw angled piston + connecting rod at ±38°
  const drawPistonArm = (dir: -1 | 1) => {
    ctx.save();
    ctx.translate(0, 44 * u); // Crankshaft center
    ctx.rotate(dir * 0.68); // ~39° V-angle

    // Connecting rod trapezoid tapering down toward crankshaft
    ctx.beginPath();
    ctx.moveTo(-16 * u, -96 * u);
    ctx.lineTo(-26 * u, 0);
    ctx.lineTo(26 * u, 0);
    ctx.lineTo(16 * u, -96 * u);
    ctx.stroke();

    // Piston skirt & compression ring grooves (filled red background to cleanly layer over rod)
    ctx.fillStyle = HAVOLINE_COLORS.redBg;
    ctx.beginPath();
    ctx.rect(-34 * u, -148 * u, 68 * u, 52 * u);
    ctx.fill();
    ctx.stroke();

    // Two horizontal piston-ring grooves near crown
    ctx.beginPath();
    ctx.moveTo(-34 * u, -135 * u);
    ctx.lineTo(34 * u, -135 * u);
    ctx.moveTo(-34 * u, -124 * u);
    ctx.lineTo(34 * u, -124 * u);
    ctx.stroke();

    // Wrist-pin rectangular slot on lower skirt
    ctx.strokeRect(-14 * u, -112 * u, 28 * u, 11 * u);

    ctx.restore();
  };

  drawPistonArm(-1);
  drawPistonArm(1);

  // Concentric Crankshaft Hub at bottom center (opaque red fill so hub sits cleanly in front of rods)
  ctx.fillStyle = HAVOLINE_COLORS.redBg;
  ctx.beginPath();
  ctx.arc(0, 44 * u, 38 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 44 * u, 24 * u, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 44 * u, 9 * u, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/* ============================================================================
 * ENDCARD BRAND LOCKUP: CALTEX / Havoline® + CIRCULAR CALTEX STAR (h7_endcard.png)
 * ============================================================================ */
export function drawCaltexStarEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle soft glow behind emblem
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = r * 0.35;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Inner circle clipped for split navy-teal / bright-red halves
  const innerR = r * 0.935;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.clip();

  // Left half: deep Caltex navy-teal (#0A3D56)
  ctx.fillStyle = HAVOLINE_COLORS.caltexNavy;
  ctx.fillRect(-innerR, -innerR, innerR * 1.02, innerR * 2);

  // Right half: Caltex crimson (#E21B17)
  ctx.fillStyle = HAVOLINE_COLORS.caltexRed;
  ctx.fillRect(0, -innerR, innerR, innerR * 2);

  // Diagonal dynamic split wedge matching official Caltex star mark
  ctx.fillStyle = HAVOLINE_COLORS.caltexRed;
  ctx.beginPath();
  ctx.moveTo(0, -innerR);
  ctx.lineTo(innerR, -innerR);
  ctx.lineTo(innerR, innerR);
  ctx.lineTo(-innerR * 0.55, innerR);
  ctx.closePath();
  ctx.fill();

  // Crisp 5-point white star extending cleanly to the ring rim
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  const outerStar = innerR * 1.01;
  const innerStar = innerR * 0.38;
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? outerStar : innerStar;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Iconic red horizontal swoosh/notch across the upper-center of the Caltex Star!
  ctx.fillStyle = HAVOLINE_COLORS.caltexRed;
  ctx.beginPath();
  ctx.moveTo(-innerR * 0.34, -innerR * 0.08);
  ctx.lineTo(innerR * 0.52, -innerR * 0.08);
  ctx.lineTo(innerR * 0.16, innerR * 0.11);
  ctx.lineTo(-innerR * 0.18, innerR * 0.08);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Crisp white outer border ring
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = r * 0.068;
  ctx.beginPath();
  ctx.arc(0, 0, r - ctx.lineWidth * 0.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawEndcardLockup(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  scale: number,
  brandTop: string,
  brandMain: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const topStr = (brandTop || 'CALTEX').trim() || 'CALTEX';
  const mainStr = (brandMain || 'Havoline').trim() || 'Havoline';

  // Left-aligned wordmark block positioned at x = -255*s (matching h7_endcard.png x=[108..405]!)
  const leftX = -254 * s;

  // 1. White geometric "CALTEX" top wordmark
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${42 * s}px ${HAVOLINE_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(topStr.toUpperCase(), leftX, -14 * s);
  ctx.restore();

  // 2. Bold italic yellow "Havoline®" with thick black stroke & warm red drop shadow
  ctx.save();
  ctx.font = `italic 900 ${74 * s}px "Montserrat", "Arial Black", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const mainY = 50 * s;

  // Subtle dark-red drop shadow behind black outline
  ctx.save();
  ctx.shadowColor = 'rgba(85, 0, 0, 0.55)';
  ctx.shadowBlur = 12 * s;
  ctx.shadowOffsetX = 3 * s;
  ctx.shadowOffsetY = 5 * s;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 7.5 * s;
  ctx.strokeStyle = HAVOLINE_COLORS.inkBlack;
  ctx.strokeText(mainStr, leftX, mainY);
  ctx.restore();

  // Rich golden-yellow vertical gradient fill
  const goldGrad = ctx.createLinearGradient(0, mainY - 56 * s, 0, mainY + 4 * s);
  goldGrad.addColorStop(0, HAVOLINE_COLORS.havolineGoldTop);
  goldGrad.addColorStop(0.55, '#FFE026');
  goldGrad.addColorStop(1, HAVOLINE_COLORS.havolineGoldBot);
  ctx.fillStyle = goldGrad;
  ctx.fillText(mainStr, leftX, mainY);

  // Tiny ® superscript mark
  const mainW = ctx.measureText(mainStr).width;
  ctx.fillStyle = HAVOLINE_COLORS.inkBlack;
  ctx.font = `700 ${11 * s}px ${HAVOLINE_FONT}`;
  ctx.fillText('®', leftX + mainW + 3 * s, mainY - 40 * s);
  ctx.restore();

  // 3. Circular Caltex Star Emblem positioned cleanly on the right (x = +194*s, y = -24*s)
  drawCaltexStarEmblem(ctx, 194 * s, -22 * s, 60 * s);

  ctx.restore();
}
