import {
  DEFAULT_ZIPPO_FIRE_COPY,
  DEFAULT_ZIPPO_FIRE_LAYERS,
  ZIPPO_FIRE_DURATION,
  ZippoFireCustomCopy,
  ZippoFireLayerFlags,
} from './zippoFireTimeline';
import {
  getZippoCelFrames,
  ZIPPO_FRAME_MAP,
  ZIPPO_SOURCE_FPS,
  ZIPPO_SOURCE_FRAMES,
  ZIPPO_VEC_H,
  ZIPPO_VEC_W,
} from './zippoHandVectorData';

const REF_W = 720;
const REF_H = 1280;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [4, 56, 255];
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(rgb: [number, number, number], a: number): string {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(3)})`;
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

/**
 * Trace a closed polygon as a smooth hand-drawn quadratic midpoint Bezier spline
 * so every finger contour, knuckle, Zippo edge, and flame tongue is 100% crisp and liquid!
 */
function traceSmoothClosedPoly(
  ctx: CanvasRenderingContext2D,
  pts: number[],
  scaleX: number,
  scaleY: number
): void {
  const count = pts.length >> 1;
  if (count < 3) return;

  const xLast = pts[(count - 1) * 2] * scaleX;
  const yLast = pts[(count - 1) * 2 + 1] * scaleY;
  const xFirst = pts[0] * scaleX;
  const yFirst = pts[1] * scaleY;

  ctx.moveTo((xLast + xFirst) * 0.5, (yLast + yFirst) * 0.5);

  for (let i = 0; i < count; i++) {
    const cx = pts[i * 2] * scaleX;
    const cy = pts[i * 2 + 1] * scaleY;
    const ni = (i + 1) % count;
    const nx = pts[ni * 2] * scaleX;
    const ny = pts[ni * 2 + 1] * scaleY;
    ctx.quadraticCurveTo(cx, cy, (cx + nx) * 0.5, (cy + ny) * 0.5);
  }
  ctx.closePath();
}

/**
 * Build a compound path for all polygons in a cel layer (supports even-odd holes cleanly!).
 */
function traceLayerPolys(
  ctx: CanvasRenderingContext2D,
  polys: number[][],
  scaleX: number,
  scaleY: number
): void {
  ctx.beginPath();
  for (let i = 0; i < polys.length; i++) {
    traceSmoothClosedPoly(ctx, polys[i], scaleX, scaleY);
  }
}

/**
 * Compute approximate centroid and bounding span of the active flame polygons
 * for realistic dynamic blue firelight cast onto the hand & subtle floating sparks.
 */
function computeFlameMetrics(
  polys: number[][],
  scaleX: number,
  scaleY: number
): { cx: number; cy: number; radius: number; hasFlame: boolean } {
  if (!polys || polys.length === 0) {
    return { cx: REF_W * 0.5, cy: REF_H * 0.65, radius: 0, hasFlame: false };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let sumX = 0;
  let sumY = 0;
  let count = 0;

  for (let i = 0; i < polys.length; i++) {
    const pts = polys[i];
    for (let j = 0; j < pts.length; j += 2) {
      const x = pts[j] * scaleX;
      const y = pts[j + 1] * scaleY;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      sumX += x;
      sumY += y;
      count++;
    }
  }
  if (count === 0) {
    return { cx: REF_W * 0.5, cy: REF_H * 0.65, radius: 0, hasFlame: false };
  }
  const span = Math.hypot(maxX - minX, maxY - minY);
  return {
    cx: sumX / count,
    cy: sumY / count,
    radius: Math.max(45, span * 0.85),
    hasFlame: true,
  };
}

function hash1(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// ============================================================================
// MAIN FRAME RENDERER — Study 54: Hand-Drawn Blue-Flame Zippo Tricks
// ============================================================================
export function renderZippoFireFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  layers: ZippoFireLayerFlags = DEFAULT_ZIPPO_FIRE_LAYERS,
  copy: ZippoFireCustomCopy = DEFAULT_ZIPPO_FIRE_COPY
): void {
  const t =
    ((time % ZIPPO_FIRE_DURATION) + ZIPPO_FIRE_DURATION) %
    ZIPPO_FIRE_DURATION;

  const frames = getZippoCelFrames();
  const srcFrameIdx = Math.min(
    ZIPPO_SOURCE_FRAMES - 1,
    Math.max(0, Math.floor(t * ZIPPO_SOURCE_FPS))
  );
  const celIdx = ZIPPO_FRAME_MAP[srcFrameIdx] ?? 0;
  const cel = frames[celIdx] ?? frames[0];

  // Semantic layers inside cel[0..7]:
  // 0: sleeve | 1: skinShadow | 2: skinLit | 3: skinRim | 4: zippoMetal | 5: zippoCyan | 6: flameMid | 7: flameCore
  const sleevePolys = cel[0];
  const skinShadowPolys = cel[1];
  const skinLitPolys = cel[2];
  const skinRimPolys = cel[3];
  const zippoMetalPolys = cel[4];
  const zippoCyanPolys = cel[5];
  const flameMidPolys = cel[6];
  const flameCorePolys = cel[7];

  const bgHex = copy.bgHex || '#000000';
  const glowHex = copy.flameGlowHex || '#0438FF';
  const midHex = copy.flameMidHex || '#1ED8FF';
  const coreHex = copy.flameCoreHex || '#FFFFFF';
  const zippoHex = copy.zippoCaseHex || '#25A8C8';
  const skinLitHex = copy.skinLitHex || '#9C758E';
  const skinShadowHex = copy.skinShadowHex || '#4E3448';
  const skinRimHex = mixHex(skinLitHex, coreHex, 0.56);
  const sleeveHex = mixHex(skinShadowHex, '#0A0714', 0.72);
  const zippoMetalHex = mixHex(zippoHex, '#7A7E8C', 0.72);
  const glowRgb = hexToRgb(glowHex);
  const midRgb = hexToRgb(midHex);

  // Full canvas background
  ctx.save();
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, width, height);

  // Uniform 9:16 stage fit (native 720x1280)
  const fitScale = Math.min(width / REF_W, height / REF_H);
  const stageW = REF_W * fitScale;
  const stageH = REF_H * fitScale;
  const offX = (width - stageW) * 0.5;
  const offY = (height - stageH) * 0.5;

  ctx.translate(offX, offY);
  ctx.scale(fitScale, fitScale);

  ctx.beginPath();
  ctx.rect(0, 0, REF_W, REF_H);
  ctx.clip();

  const sx = REF_W / ZIPPO_VEC_W; // 2.0
  const sy = REF_H / ZIPPO_VEC_H; // 2.0

  // Subtle alive anime flame flicker factor
  const flicker = 0.94 + Math.sin(t * 48) * 0.04 + Math.cos(t * 31) * 0.02;
  const flameInfo = computeFlameMetrics(flameMidPolys, sx, sy);

  // --------------------------------------------------------------------------
  // 1. DEEP ATMOSPHERIC BACKGROUND ELECTRIC HALO BEHIND HAND & LIGHTER
  // --------------------------------------------------------------------------
  if (layers.electricBloomAndSparks && flameInfo.hasFlame) {
    ctx.save();
    const bgR = Math.min(REF_H * 0.78, flameInfo.radius * 2.15 * flicker);
    const halo = ctx.createRadialGradient(
      flameInfo.cx,
      flameInfo.cy,
      flameInfo.radius * 0.1,
      flameInfo.cx,
      flameInfo.cy,
      bgR
    );
    halo.addColorStop(0, rgba(glowRgb, 0.52));
    halo.addColorStop(0.38, rgba(glowRgb, 0.24));
    halo.addColorStop(0.75, rgba(glowRgb, 0.07));
    halo.addColorStop(1, rgba(glowRgb, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, REF_W, REF_H);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 2. DARK CUFFED SLEEVE & WRIST SILHOUETTE (Layer 0)
  // --------------------------------------------------------------------------
  if (layers.darkSleeveAndCuff && sleevePolys.length > 0) {
    ctx.save();
    traceLayerPolys(ctx, sleevePolys, sx, sy);
    ctx.fillStyle = sleeveHex;
    ctx.fill('evenodd');
    if (layers.handInkOutlines) {
      ctx.strokeStyle = '#050308';
      ctx.lineWidth = 4.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 3. HAND-DRAWN ANIME CEL HAND: SHADOW -> LIT SKIN -> FIRE RIM HIGHLIGHTS
  // --------------------------------------------------------------------------
  if (layers.handCelShading) {
    // 3A. Deep plum cel-shadow base (Layer 1)
    if (skinShadowPolys.length > 0) {
      ctx.save();
      traceLayerPolys(ctx, skinShadowPolys, sx, sy);
      ctx.fillStyle = skinShadowHex;
      ctx.fill('evenodd');
      if (layers.handInkOutlines) {
        ctx.strokeStyle = '#050308';
        ctx.lineWidth = 4.4;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3B. Lit mauve-lilac hand, fingers, palm & knuckles (Layer 2)
    if (skinLitPolys.length > 0) {
      ctx.save();
      traceLayerPolys(ctx, skinLitPolys, sx, sy);
      ctx.fillStyle = skinLitHex;
      ctx.fill('evenodd');

      // Subtle live flame color bounce onto lit skin near the fire!
      if (layers.electricBloomAndSparks && flameInfo.hasFlame) {
        ctx.save();
        ctx.clip('evenodd');
        const skinBounce = ctx.createRadialGradient(
          flameInfo.cx,
          flameInfo.cy,
          10,
          flameInfo.cx,
          flameInfo.cy,
          Math.max(170, flameInfo.radius * 1.45)
        );
        skinBounce.addColorStop(0, rgba(midRgb, 0.36));
        skinBounce.addColorStop(0.55, rgba(glowRgb, 0.16));
        skinBounce.addColorStop(1, rgba(glowRgb, 0));
        ctx.fillStyle = skinBounce;
        ctx.fillRect(0, 0, REF_W, REF_H);
        ctx.restore();
      }

      if (layers.handInkOutlines) {
        ctx.strokeStyle = '#050308';
        ctx.lineWidth = 4.6;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3C. Crisp fire-lit pale lavender rim highlights & bright fingernails (Layer 3)
    if (skinRimPolys.length > 0) {
      ctx.save();
      traceLayerPolys(ctx, skinRimPolys, sx, sy);
      ctx.fillStyle = skinRimHex;
      ctx.fill('evenodd');
      if (layers.handInkOutlines) {
        ctx.strokeStyle = 'rgba(5, 3, 8, 0.58)';
        ctx.lineWidth = 2.6;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // 4. ZIPPO LIGHTER: METALLIC CHIMNEY / WRIST STUDS (Layer 4) & TURQUOISE CASE (Layer 5)
  // --------------------------------------------------------------------------
  if (layers.zippoLighter) {
    if (zippoMetalPolys.length > 0) {
      ctx.save();
      traceLayerPolys(ctx, zippoMetalPolys, sx, sy);
      ctx.fillStyle = zippoMetalHex;
      ctx.fill('evenodd');
      if (layers.handInkOutlines) {
        ctx.strokeStyle = '#050308';
        ctx.lineWidth = 3.8;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
      ctx.restore();
    }

    if (zippoCyanPolys.length > 0) {
      ctx.save();
      traceLayerPolys(ctx, zippoCyanPolys, sx, sy);
      ctx.fillStyle = zippoHex;
      ctx.fill('evenodd');
      if (layers.handInkOutlines) {
        ctx.strokeStyle = '#050308';
        ctx.lineWidth = 4.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // 5. MULTI-PASS ELECTRIC BLUE ANIME FLAME & EXPLOSIVE WHITEOUT (Layers 6 & 7)
  // --------------------------------------------------------------------------
  if (layers.flameBodyAndCore && (flameMidPolys.length > 0 || flameCorePolys.length > 0)) {
    // 5A. Multi-pass additive electric cobalt outer bloom & intense flame aura
    if (layers.electricBloomAndSparks && flameMidPolys.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      traceLayerPolys(ctx, flameMidPolys, sx, sy);

      // Wide electric cobalt aura
      ctx.shadowColor = glowHex;
      ctx.shadowBlur = 52 * flicker;
      ctx.strokeStyle = rgba(glowRgb, 0.92);
      ctx.lineWidth = 22;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      // Tight electric cobalt-indigo rim
      ctx.shadowColor = glowHex;
      ctx.shadowBlur = 24 * flicker;
      ctx.fillStyle = rgba(glowRgb, 0.72);
      ctx.fill('evenodd');
      ctx.restore();
    }

    // 5B. Crisp electric cobalt outer border + vivid cyan-turquoise inner flame body (Layer 6)
    if (flameMidPolys.length > 0) {
      ctx.save();
      traceLayerPolys(ctx, flameMidPolys, sx, sy);
      ctx.strokeStyle = glowHex;
      ctx.lineWidth = 10;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      if (layers.electricBloomAndSparks) {
        ctx.shadowColor = midHex;
        ctx.shadowBlur = 18 * flicker;
      }
      ctx.fillStyle = midHex;
      ctx.fill('evenodd');
      ctx.restore();
    }

    // 5C. Blazing white-hot flame core & 10.0s–10.57s full-screen whiteout sheet (Layer 7)
    if (flameCorePolys.length > 0) {
      ctx.save();
      traceLayerPolys(ctx, flameCorePolys, sx, sy);
      if (layers.electricBloomAndSparks) {
        ctx.shadowColor = midHex;
        ctx.shadowBlur = 16;
      }
      ctx.fillStyle = coreHex;
      ctx.fill('evenodd');
      ctx.restore();
    }

    // 5D. Subtle live drifting electric-blue spark embers rising from active trick flame
    if (layers.electricBloomAndSparks && flameInfo.hasFlame && t > 1.1 && t < 9.9) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const life = ((t * 1.65 + hash1(i * 11.3)) % 1.0);
        const angle = -Math.PI * 0.5 + (hash1(i * 29.7 + Math.floor(t * 1.65)) - 0.5) * 1.1;
        const dist = life * (68 + hash1(i * 5.1) * 95);
        const px = flameInfo.cx + Math.cos(angle) * dist + Math.sin(t * 9 + i) * 8;
        const py = flameInfo.cy + Math.sin(angle) * dist - life * 28;
        const r = Math.max(1.2, (1 - life) * (3.2 + hash1(i * 17.9) * 3.0));
        const alpha = (1 - life) * 0.85;

        ctx.shadowColor = glowHex;
        ctx.shadowBlur = 12;
        ctx.fillStyle = rgba(midRgb, alpha);
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}
