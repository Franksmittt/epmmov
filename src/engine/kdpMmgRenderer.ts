import exteriorHomeUrl from '../assets/images/kdp_real_exterior_home_1797105657186.jpg';
import roofCoatingUrl from '../assets/images/kdp_real_roof_split_1797105659168.jpg';
import rollerCraftUrl from '../assets/images/kdp_real_ladder_cutin_1797105664854.jpg';
import estateComplexUrl from '../assets/images/kdp_real_townhouse_crew_1797105657720.jpg';
import vacantNewbuildUrl from '../assets/images/kdp_real_vacant_interior_1797105662712.jpg';
import ibrWaterproofUrl from '../assets/images/kdp_ibr_waterproof_1797095859249.jpg';
import pressureWashUrl from '../assets/images/kdp_real_pressure_wash_1797105662447.jpg';
import paintSwatchesUrl from '../assets/images/kdp_paint_swatches_1797098393026.jpg';
import boundaryWallUrl from '../assets/images/kdp_boundary_wall_1797098391924.jpg';
import roofAirlessUrl from '../assets/images/kdp_real_roof_split_1797105659168.jpg';
import waterproofMembraneUrl from '../assets/images/kdp_waterproof_membrane_1797098394712.jpg';
import newbuildFacadeUrl from '../assets/images/kdp_real_exterior_home_1797105657186.jpg';
import mmgScaffoldingUrl from '../assets/images/kdp_real_townhouse_crew_1797105657720.jpg';
import mmgEstateAerialUrl from '../assets/images/kdp_real_townhouse_crew_1797105657720.jpg';
import mmgPainterPortraitUrl from '../assets/images/kdp_real_ladder_cutin_1797105664854.jpg';
import mmgRollerEdgeUrl from '../assets/images/kdp_mmg_roller_edge_1797100004654.jpg';
import mmgEmptyLivingUrl from '../assets/images/kdp_real_vacant_interior_1797105662712.jpg';
import mmgRoofRidgeUrl from '../assets/images/kdp_real_roof_split_1797105659168.jpg';
import {
  DEFAULT_KDP_MMG_CIRCLES_COPY,
  DEFAULT_KDP_MMG_DARK_COPY,
  DEFAULT_KDP_MMG_LAYERS,
  DEFAULT_KDP_MMG_LIGHT_COPY,
  KDP_MMG_CIRCLES_DURATION,
  KDP_MMG_DARK_DURATION,
  KDP_MMG_LIGHT_DURATION,
  KdpMmgCustomCopy,
  KdpMmgLayerFlags,
} from './kdpMmgTimeline';

type MmgPhotoKey =
  | 'exteriorHome'
  | 'roofCoating'
  | 'rollerCraft'
  | 'estateComplex'
  | 'vacantNewbuild'
  | 'ibrWaterproof'
  | 'pressureWash'
  | 'paintSwatches'
  | 'boundaryWall'
  | 'roofAirless'
  | 'waterproofMembrane'
  | 'newbuildFacade'
  | 'scaffolding'
  | 'estateAerial'
  | 'painterPortrait'
  | 'rollerEdge'
  | 'emptyLiving'
  | 'roofRidge';

const MMG_PHOTO_URLS: Record<MmgPhotoKey, string> = {
  exteriorHome: exteriorHomeUrl,
  roofCoating: roofCoatingUrl,
  rollerCraft: rollerCraftUrl,
  estateComplex: estateComplexUrl,
  vacantNewbuild: vacantNewbuildUrl,
  ibrWaterproof: ibrWaterproofUrl,
  pressureWash: pressureWashUrl,
  paintSwatches: paintSwatchesUrl,
  boundaryWall: boundaryWallUrl,
  roofAirless: roofAirlessUrl,
  waterproofMembrane: waterproofMembraneUrl,
  newbuildFacade: newbuildFacadeUrl,
  scaffolding: mmgScaffoldingUrl,
  estateAerial: mmgEstateAerialUrl,
  painterPortrait: mmgPainterPortraitUrl,
  rollerEdge: mmgRollerEdgeUrl,
  emptyLiving: mmgEmptyLivingUrl,
  roofRidge: mmgRoofRidgeUrl,
};

const imgCache = new Map<MmgPhotoKey, HTMLImageElement>();

function getMmgPhoto(key: MmgPhotoKey): HTMLImageElement | null {
  let img = imgCache.get(key);
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = MMG_PHOTO_URLS[key];
    imgCache.set(key, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

// Warm up all 18 photographs immediately so playback starts crisp on frame 0
(Object.keys(MMG_PHOTO_URLS) as MmgPhotoKey[]).forEach((k) => {
  getMmgPhoto(k);
});

const FONT_STACK = "'Plus Jakarta Sans', 'Inter', 'Helvetica Neue', Arial, sans-serif";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => clamp((t - a) / Math.max(0.0001, b - a), 0, 1);
const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 5);
const easeInOutQuint = (t: number) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeOutBack = (t: number) => {
  const x = clamp(t, 0, 1);
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(Math.max(0, r), Math.abs(w) * 0.5, Math.abs(h) * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1.04,
  panX = 0,
  panY = 0
) {
  const iw = img.naturalWidth || 1;
  const ih = img.naturalHeight || 1;
  const scale = Math.max(w / iw, h / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (w - dw) * 0.5 + panX * (dw - w) * 0.45;
  const dy = y + (h - dh) * 0.5 + panY * (dh - h) * 0.45;
  ctx.drawImage(img, dx, dy, dw, dh);
}

interface PhotoCardOpts {
  bw?: boolean;
  colorReveal?: number; // 0 = monochrome, 1 = full color wipe from bottom/left
  zoom?: number;
  panX?: number;
  panY?: number;
  darken?: number;
  gradBottom?: number;
  gradLeft?: number;
  tintHex?: string;
  tintAlpha?: number;
  ribbed?: boolean;
}

function drawRoundedPhotoCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  key: MmgPhotoKey,
  layers: KdpMmgLayerFlags,
  opts: PhotoCardOpts = {}
) {
  if (w < 2 || h < 2) return;
  const {
    bw = false,
    colorReveal,
    zoom = 1.06,
    panX = 0,
    panY = 0,
    darken = 0.14,
    gradBottom = 0,
    gradLeft = 0,
    tintHex,
    tintAlpha = 0,
    ribbed = false,
  } = opts;

  ctx.save();
  traceRoundedRect(ctx, x, y, w, h, r);
  ctx.clip();

  ctx.fillStyle = '#141518';
  ctx.fillRect(x, y, w, h);

  if (layers.photography) {
    const img = getMmgPhoto(key);
    if (img) {
      const effectiveZoom = key === 'painterPortrait' ? Math.max(zoom, 1.38) : zoom;
      const allowBw = layers.bwToColorReveal;

      if (colorReveal !== undefined && allowBw) {
        const cr = clamp(colorReveal, 0, 1);
        // Base monochrome pass
        ctx.save();
        ctx.filter = 'grayscale(100%) contrast(1.16) brightness(0.92)';
        drawCoverImage(ctx, img, x, y, w, h, effectiveZoom, panX, panY);
        ctx.restore();

        // Full-color wipe pass rising/expanding across frame
        if (cr > 0.005) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y + h * (1 - cr), w, h * cr);
          ctx.clip();
          ctx.filter = 'contrast(1.06) saturate(1.12)';
          drawCoverImage(ctx, img, x, y, w, h, effectiveZoom, panX, panY);
          ctx.restore();
        }
      } else {
        ctx.save();
        ctx.filter =
          bw && allowBw
            ? 'grayscale(100%) contrast(1.18) brightness(0.92)'
            : 'contrast(1.06) saturate(1.1)';
        drawCoverImage(ctx, img, x, y, w, h, effectiveZoom, panX, panY);
        ctx.restore();
      }
    }
  }

  if (tintHex && tintAlpha > 0 && layers.bwToColorReveal) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = clamp(tintAlpha, 0, 1);
    ctx.fillStyle = tintHex;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  if (ribbed && layers.bwToColorReveal) {
    ctx.save();
    const stripeW = Math.max(5, w * 0.022);
    for (let sx = x; sx < x + w; sx += stripeW) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(sx, y, stripeW * 0.42, h);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(sx + stripeW * 0.42, y, stripeW * 0.16, h);
    }
    ctx.restore();
  }

  if (darken > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${clamp(darken, 0, 0.85)})`;
    ctx.fillRect(x, y, w, h);
  }

  if (gradBottom > 0) {
    const g = ctx.createLinearGradient(x, y + h * 0.3, x, y + h);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${clamp(gradBottom, 0, 0.9)})`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  if (gradLeft > 0) {
    const g = ctx.createLinearGradient(x, y, x + w * 0.72, y);
    g.addColorStop(0, `rgba(0,0,0,${clamp(gradLeft, 0, 0.9)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();
}

function drawSolidCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  strokeW = 1.5
) {
  if (w < 2 || h < 2) return;
  ctx.save();
  traceRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeW;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCirclePortal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  key: MmgPhotoKey,
  layers: KdpMmgLayerFlags,
  opts: PhotoCardOpts & { bgFill?: string; ringColor?: string; ringWidth?: number } = {}
) {
  if (radius < 2) return;
  const {
    bw = false,
    zoom = 1.08,
    panX = 0,
    panY = 0,
    darken = 0.08,
    tintHex,
    tintAlpha = 0,
    ribbed = false,
    bgFill = '#121316',
    ringColor,
    ringWidth = 0,
  } = opts;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = bgFill;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  if (layers.photography) {
    const img = getMmgPhoto(key);
    if (img) {
      // Slightly tighter cover zoom on painterPortrait so its pre-rounded edges vanish completely
      const effectiveZoom = key === 'painterPortrait' ? Math.max(zoom, 1.14) : zoom;
      ctx.save();
      ctx.filter =
        bw && layers.bwToColorReveal
          ? 'grayscale(100%) contrast(1.18) brightness(0.92)'
          : 'contrast(1.06) saturate(1.12)';
      drawCoverImage(
        ctx,
        img,
        cx - radius,
        cy - radius,
        radius * 2,
        radius * 2,
        effectiveZoom,
        panX,
        panY
      );
      ctx.restore();
    }
  }

  if (tintHex && tintAlpha > 0 && layers.bwToColorReveal) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = clamp(tintAlpha, 0, 1);
    ctx.fillStyle = tintHex;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = clamp(tintAlpha * 0.25, 0, 0.35);
    ctx.fillStyle = tintHex;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  if (ribbed && layers.bwToColorReveal) {
    const stripeW = Math.max(6, radius * 0.055);
    for (let sx = cx - radius; sx < cx + radius; sx += stripeW) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.fillRect(sx, cy - radius, stripeW * 0.44, radius * 2);
      ctx.fillStyle = 'rgba(210, 255, 0, 0.06)';
      ctx.fillRect(sx + stripeW * 0.44, cy - radius, stripeW * 0.14, radius * 2);
    }
  }

  if (darken > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${clamp(darken, 0, 0.8)})`;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  ctx.restore();

  if (ringColor && ringWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = ringWidth;
    ctx.stroke();
    ctx.restore();
  }
}

function drawPillBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  opts: {
    bg?: string;
    border?: string;
    textColor: string;
    fontPx: number;
    padX?: number;
    padY?: number;
    align?: 'left' | 'right' | 'center';
  }
) {
  const { bg, border, textColor, fontPx, padX = fontPx * 1.1, padY = fontPx * 0.45, align = 'left' } = opts;
  ctx.save();
  ctx.font = `800 ${fontPx}px ${FONT_STACK}`;
  const tw = ctx.measureText(text).width;
  const bw = tw + padX * 2;
  const bh = fontPx + padY * 2;
  const bx = align === 'right' ? x - bw : align === 'center' ? x - bw * 0.5 : x;
  const by = y;
  traceRoundedRect(ctx, bx, by, bw, bh, bh * 0.5);
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fill();
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(1.4, fontPx * 0.11);
    ctx.stroke();
  }
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw * 0.5, by + bh * 0.52);
  ctx.restore();
}

function drawLimeDot(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string) {
  if (radius < 1) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawCircledArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  lineWidth = Math.max(2, radius * 0.11)
) {
  if (radius < 3) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  const half = radius * 0.44;
  ctx.beginPath();
  ctx.moveTo(cx - half, cy);
  ctx.lineTo(cx + half, cy);
  ctx.moveTo(cx + half * 0.15, cy - half * 0.68);
  ctx.lineTo(cx + half, cy);
  ctx.lineTo(cx + half * 0.15, cy + half * 0.68);
  ctx.stroke();
  ctx.restore();
}

function drawLongArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y: number,
  length: number,
  color: string,
  lineWidth = 3.2,
  progress = 1
) {
  const p = clamp(progress, 0, 1);
  if (p < 0.02 || length < 4) return;
  const x2 = x1 + length * p;
  const head = Math.min(length * 0.22, lineWidth * 4.2);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  if (p > 0.35) {
    ctx.moveTo(x2 - head, y - head * 0.72);
    ctx.lineTo(x2, y);
    ctx.lineTo(x2 - head, y + head * 0.72);
  }
  ctx.stroke();
  ctx.restore();
}

function drawCircledLetter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  letter: string,
  color: string,
  strokeWidth = Math.max(2, radius * 0.12)
) {
  if (radius < 3) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = `900 ${radius * 1.18}px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, cx, cy + radius * 0.05);
  ctx.restore();
}

function drawEditorialParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontPx: number,
  color: string,
  align: CanvasTextAlign = 'left',
  maxLines = 4
) {
  ctx.save();
  ctx.font = `700 ${fontPx}px ${FONT_STACK}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const words = text.toUpperCase().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  const lh = fontPx * 1.32;
  lines.forEach((ln, i) => {
    ctx.fillText(ln, x, y + i * lh);
  });
  ctx.restore();
}

function drawFittedHeadline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontPx: number,
  color: string,
  align: CanvasTextAlign = 'left',
  baseline: CanvasTextBaseline = 'alphabetic'
) {
  ctx.save();
  let size = fontPx;
  ctx.font = `900 ${size}px ${FONT_STACK}`;
  const measured = ctx.measureText(text).width;
  if (measured > maxWidth && measured > 0) {
    size = Math.max(10, size * (maxWidth / measured));
    ctx.font = `900 ${size}px ${FONT_STACK}`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * Draws bold uppercase letters curving smoothly around a circular perimeter (Clip 2 signature).
 */
function drawCurvedArcText(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  text: string,
  startAngleRad: number,
  angleStepRad: number,
  fontPx: number,
  color: string
) {
  ctx.save();
  ctx.font = `900 ${fontPx}px ${FONT_STACK}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = text.toUpperCase().split('');
  chars.forEach((ch, idx) => {
    const angle = startAngleRad + idx * angleStepRad;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI * 0.5);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

// ============================================================================
// CLIP 1 (STUDY 70) — 16:9 DARK-MODE BENTO + ACID LIME (#D2FF00) · 21.00s
// Exterior House Painting, Roof Coating, Pressure Wash Prep & Waterproofing
// ============================================================================
export function renderKdpMmgDark16x9Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpMmgLayerFlags = DEFAULT_KDP_MMG_LAYERS,
  copy: KdpMmgCustomCopy = DEFAULT_KDP_MMG_DARK_COPY
) {
  const t = ((timeSec % KDP_MMG_DARK_DURATION) + KDP_MMG_DARK_DURATION) % KDP_MMG_DARK_DURATION;
  const lime = copy.accentLimeHex || '#D2FF00';
  const bg = copy.stageBgHex || '#000000';
  const pad = w * 0.018;
  const gap = w * 0.014;
  const rad = w * 0.018;

  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // ---------------- SCENE 1 (0.0 – 4.4s): Zoom-In → 4-Panel Dark Bento ----------------
  if (t < 4.4) {
    const openIn = easeOutQuint(seg(t, 0.0, 0.95));
    const compress = easeInOutQuint(seg(t, 1.35, 2.45));
    const exitUp = easeInOutQuint(seg(t, 3.95, 4.4));

    ctx.save();
    ctx.translate(0, -exitUp * h * 1.06);

    const rightW = (w - pad * 2 - gap) * 0.225;
    const leftBlockW = w - pad * 2 - gap - rightW;
    const topH = (h - pad * 2 - gap) * 0.35;
    const botH = h - pad * 2 - gap - topH;

    // Hero card animates: centered preview box -> full-bleed -> bottom-left bento
    const heroX0 = lerp(w * 0.24, 0, openIn);
    const heroY0 = lerp(h * 0.24, 0, openIn);
    const heroW0 = lerp(w * 0.52, w, openIn);
    const heroH0 = lerp(h * 0.52, h, openIn);

    const heroX = lerp(heroX0, pad, compress);
    const heroY = lerp(heroY0, pad + topH + gap, compress);
    const heroW = lerp(heroW0, leftBlockW, compress);
    const heroH = lerp(heroH0, botH, compress);
    const heroR = lerp(lerp(rad, 0, openIn), rad, compress);

    // Peripheral bento cards enter as hero compresses
    if (compress > 0.01) {
      const topSlideY = (1 - compress) * -(topH + pad * 2);
      const topLeftW = leftBlockW * 0.58 - gap * 0.5;
      const topMidW = leftBlockW - topLeftW - gap;

      // Top-left dark editorial card (KDP + caption + lime dot)
      if (layers.acidLimeAndCards) {
        drawSolidCard(ctx, pad, pad + topSlideY, topLeftW, topH, rad, '#111214');
        drawFittedHeadline(
          ctx,
          copy.monogram,
          pad + w * 0.024,
          pad + topSlideY + topH * 0.36,
          topLeftW * 0.55,
          w * 0.036,
          lime
        );
        drawEditorialParagraph(
          ctx,
          copy.editorialCaption,
          pad + w * 0.024,
          pad + topSlideY + topH * 0.46,
          topLeftW - w * 0.055,
          w * 0.0115,
          '#E4E4E7',
          'left',
          3
        );
        if (layers.editorialUiBadges) {
          drawLimeDot(ctx, pad + topLeftW - w * 0.028, pad + topSlideY + topH * 0.24, w * 0.011, lime);
        }
      }

      // Top-mid sunlit exterior color photo card
      drawRoundedPhotoCard(
        ctx,
        pad + topLeftW + gap,
        pad + topSlideY,
        topMidW,
        topH,
        rad,
        'exteriorHome',
        layers,
        { bw: false, zoom: 1.08 + compress * 0.05, panY: -0.05, darken: 0.06 }
      );

      // Right tall portrait card with giant lime circle + bottom arrow
      const rightSlideX = (1 - compress) * (rightW + pad * 2);
      const rx = w - pad - rightW + rightSlideX;
      drawRoundedPhotoCard(ctx, rx, pad, rightW, h - pad * 2, rad, 'rollerEdge', layers, {
        bw: true,
        zoom: 1.06 + t * 0.02,
        darken: 0.16,
      });
      if (layers.editorialUiBadges) {
        drawLimeDot(ctx, rx + rightW * 0.28, pad + h * 0.125, w * 0.044 * compress, lime);
        drawLongArrow(
          ctx,
          rx + rightW * 0.14,
          h - pad - h * 0.085,
          rightW * 0.72,
          lime,
          w * 0.0042,
          easeOutCubic(seg(t, 2.0, 2.8))
        );
      }
    }

    // Main Hero Card (monochrome architectural scaffolding home)
    drawRoundedPhotoCard(ctx, heroX, heroY, heroW, heroH, heroR, 'scaffolding', layers, {
      bw: true,
      colorReveal: seg(t, 3.05, 3.75),
      zoom: 1.06 + seg(t, 0, 4.4) * 0.08,
      darken: 0.18,
      gradBottom: 0.55,
    });

    // Hero Typography & Lime UI Badges inside Hero Card
    const typeIn = easeOutQuint(seg(t, 0.55, 1.5));
    const subIn = easeOutQuint(seg(t, 1.15, 2.05));
    const fontScale = lerp(1.0, 0.76, compress);

    if (layers.editorialUiBadges && subIn > 0.05) {
      drawPillBadge(ctx, heroX + heroW * 0.045, heroY + heroH * 0.085, copy.pillBadge, {
        bg: lime,
        textColor: '#000000',
        fontPx: w * 0.0115 * fontScale,
      });
      drawLimeDot(
        ctx,
        heroX + heroW * 0.095,
        heroY + heroH * 0.77,
        w * 0.048 * lerp(0.55, 1.0, compress) * subIn,
        lime
      );
      drawCircledLetter(
        ctx,
        heroX + heroW * 0.935,
        heroY + heroH * 0.13,
        w * 0.012,
        'C',
        lime,
        w * 0.0022
      );
    }

    ctx.save();
    ctx.globalAlpha = typeIn;
    drawFittedHeadline(
      ctx,
      copy.scene1Line1,
      heroX + heroW * 0.945,
      heroY + heroH * 0.61 + (1 - typeIn) * h * 0.04,
      heroW * 0.85,
      w * 0.082 * fontScale,
      '#FFFFFF',
      'right'
    );
    ctx.globalAlpha = subIn;
    drawFittedHeadline(
      ctx,
      copy.scene1Line2,
      heroX + heroW * 0.945,
      heroY + heroH * 0.85 + (1 - subIn) * h * 0.04,
      heroW * 0.78,
      w * 0.072 * fontScale,
      '#FFFFFF',
      'right'
    );
    ctx.restore();

    ctx.restore();
  }

  // ---------------- SCENE 2 (4.4 – 8.8s): Split Acid-Lime Card → 4-Panel Roof Matrix ----------------
  else if (t < 8.8) {
    const enter = easeOutQuint(seg(t, 4.4, 5.15));
    const morph = easeInOutQuint(seg(t, 5.95, 7.05));
    const exitDown = easeInOutQuint(seg(t, 8.35, 8.8));

    ctx.save();
    ctx.translate(0, (1 - enter) * h * 0.92 + exitDown * h * 1.05);

    const leftColW = (w - pad * 2 - gap) * 0.585;
    const rightColW = w - pad * 2 - gap - leftColW;

    // Left column compresses vertically from 100% height to 64% height, revealing bottom-left photo
    const leftTopH = lerp(h - pad * 2, (h - pad * 2 - gap) * 0.635, morph);
    const leftBotH = h - pad * 2 - gap - leftTopH;

    // Right column: Solid Acid-Lime card compresses from 100% height to bottom 23%, revealing upper-right photo
    const rightTopH = lerp(0, (h - pad * 2 - gap) * 0.76, morph);
    const rightBotY = lerp(pad, pad + rightTopH + gap, morph);
    const rightBotH = h - pad - rightBotY;

    // Top-left hero photo (Roof Coating + bold lime stacked headline)
    drawRoundedPhotoCard(ctx, pad, pad, leftColW, leftTopH, rad, 'roofCoating', layers, {
      bw: false,
      zoom: 1.05 + seg(t, 4.4, 8.8) * 0.08,
      darken: 0.24,
      gradLeft: 0.52,
    });

    const titleIn = easeOutQuint(seg(t, 4.65, 5.5));
    const hScale = lerp(1.0, 0.86, morph);
    ctx.save();
    ctx.globalAlpha = titleIn;
    drawFittedHeadline(
      ctx,
      copy.scene2Line1,
      pad + w * 0.028,
      pad + leftTopH * 0.44,
      leftColW * 0.88,
      w * 0.068 * hScale,
      lime
    );
    drawFittedHeadline(
      ctx,
      copy.scene2Line2,
      pad + w * 0.028,
      pad + leftTopH * 0.65,
      leftColW * 0.9,
      w * 0.068 * hScale,
      lime
    );
    drawEditorialParagraph(
      ctx,
      'HIGH-PRESSURE WASH · FUNGICIDE TREAT · TWO-COAT UV ROOF SEAL FOR TILED & IBR ROOFS.',
      pad + w * 0.028,
      pad + leftTopH * 0.72,
      leftColW * 0.68,
      w * 0.0112,
      '#F4F4F5',
      'left',
      3
    );
    if (layers.editorialUiBadges) {
      drawCircledLetter(
        ctx,
        pad + leftColW - w * 0.032,
        pad + leftTopH - h * 0.065,
        w * 0.016,
        'C',
        lime,
        w * 0.0024
      );
    }
    ctx.restore();

    // Bottom-left photo card appears during morph (Pressure Wash Prep)
    if (morph > 0.02) {
      const lbY = pad + leftTopH + gap;
      drawRoundedPhotoCard(ctx, pad, lbY, leftColW, leftBotH, rad, 'pressureWash', layers, {
        bw: true,
        zoom: 1.08,
        darken: 0.16,
      });
      if (layers.editorialUiBadges) {
        drawCircledArrow(
          ctx,
          pad + w * 0.048,
          lbY + leftBotH * 0.56,
          w * 0.028 * morph,
          lime,
          w * 0.003
        );
      }
    }

    // Upper-right photo card slides in from top during morph (Airless Spray + PREP pill + lime circle)
    if (morph > 0.02 && rightTopH > 12) {
      const rx = pad + leftColW + gap;
      drawRoundedPhotoCard(ctx, rx, pad, rightColW, rightTopH, rad, 'roofAirless', layers, {
        bw: true,
        colorReveal: seg(t, 7.2, 8.0),
        zoom: 1.06,
        darken: 0.14,
      });
      if (layers.editorialUiBadges) {
        drawPillBadge(ctx, rx + w * 0.022, pad + h * 0.035, 'UV PROTECTED', {
          border: lime,
          textColor: lime,
          fontPx: w * 0.0125,
        });
        drawLimeDot(ctx, rx + rightColW - w * 0.055, pad + h * 0.105, w * 0.042 * morph, lime);
      }
    }

    // Solid Acid-Lime Card (compresses smoothly from full right height into bottom-right lockup!)
    if (layers.acidLimeAndCards) {
      const rx = pad + leftColW + gap;
      drawSolidCard(ctx, rx, rightBotY, rightColW, rightBotH, rad, lime);
      const wordY = lerp(rightBotY + rightBotH * 0.52, rightBotY + rightBotH * 0.48, morph);
      drawFittedHeadline(
        ctx,
        copy.scene2AccentWord,
        rx + w * 0.024,
        wordY,
        rightColW * 0.78,
        w * lerp(0.068, 0.052, morph),
        '#000000'
      );
      drawEditorialParagraph(
        ctx,
        'WATERPROOFED FLASHINGS & RIDGE CAPS BUILT FOR HIGHVELD HAIL & SUN.',
        rx + w * 0.024,
        wordY + h * 0.025,
        rightColW * 0.84,
        w * 0.0105,
        '#09090B',
        'left',
        2
      );
      if (layers.editorialUiBadges) {
        drawFittedHeadline(
          ctx,
          copy.monogram,
          rx + rightColW - w * 0.022,
          rightBotY + h * 0.048,
          rightColW * 0.25,
          w * 0.015,
          '#000000',
          'right'
        );
      }
    }

    ctx.restore();
  }

  // ---------------- SCENE 3 (8.8 – 12.8s): Center Hero Pull-Back → Symmetrical Frame ----------------
  else if (t < 12.8) {
    const enter = easeOutQuint(seg(t, 8.8, 9.5));
    const pullBack = easeInOutQuint(seg(t, 10.05, 11.15));
    const exitLeft = easeInOutQuint(seg(t, 12.35, 12.8));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.06, (1 - enter) * -h * 0.9);

    const topStripH = (h - pad * 2 - gap) * 0.25;
    const midY = pad + topStripH + gap;
    const midH = h - pad - midY;
    const sideW = (w - pad * 2 - gap * 2) * 0.205;
    const centerW = w - pad * 2 - gap * 2 - sideW * 2;

    // Top full-width monochrome brand banner
    if (pullBack > 0.01) {
      const topY = lerp(-topStripH - pad, pad, pullBack);
      drawRoundedPhotoCard(ctx, pad, topY, w - pad * 2, topStripH, rad, 'boundaryWall', layers, {
        bw: true,
        zoom: 1.08,
        darken: 0.42,
      });
      drawFittedHeadline(
        ctx,
        'KRUGERSDORP PAINTING ®',
        pad + w * 0.024,
        topY + topStripH * 0.5,
        w * 0.62,
        w * 0.036,
        lime
      );
      drawEditorialParagraph(
        ctx,
        'OWNER-MANAGED BY RICO · NOORDHEUWEL · RANGEVIEW · KENMARE · FEATHERBROOKE · MONUMENT',
        pad + w * 0.024,
        topY + topStripH * 0.6,
        w * 0.56,
        w * 0.011,
        '#FFFFFF',
        'left',
        2
      );
      if (layers.editorialUiBadges) {
        drawPillBadge(ctx, w - pad - w * 0.024, topY + topStripH * 0.28, copy.phoneNumber, {
          bg: lime,
          textColor: '#000000',
          fontPx: w * 0.014,
          align: 'right',
        });
      }

      // Left framing card (Waterproofing membrane + lime arrow)
      const leftX = lerp(-sideW - pad, pad, pullBack);
      drawRoundedPhotoCard(ctx, leftX, midY, sideW, midH, rad, 'waterproofMembrane', layers, {
        bw: false,
        zoom: 1.1,
        darken: 0.14,
      });
      if (layers.editorialUiBadges) {
        drawLongArrow(
          ctx,
          leftX + sideW * 0.14,
          midY + h * 0.08,
          sideW * 0.72,
          lime,
          w * 0.004,
          easeOutCubic(seg(t, 10.6, 11.3))
        );
      }

      // Right framing cards: Top Solid Acid-Lime Arrow card + Bottom Roof Ridge cobalt-sky photo
      const rightX = lerp(w + pad, w - pad - sideW, pullBack);
      const rTopH = midH * 0.34;
      const rBotH = midH - rTopH - gap;
      if (layers.acidLimeAndCards) {
        drawSolidCard(ctx, rightX, midY, sideW, rTopH, rad, lime);
        if (layers.editorialUiBadges) {
          drawCircledArrow(
            ctx,
            rightX + sideW * 0.7,
            midY + rTopH * 0.5,
            w * 0.031,
            '#000000',
            w * 0.0034
          );
        }
      }
      drawRoundedPhotoCard(ctx, rightX, midY + rTopH + gap, sideW, rBotH, rad, 'roofRidge', layers, {
        bw: false,
        zoom: 1.08,
        darken: 0.08,
      });
    }

    // Center Hero Card zooming smoothly from nearly full-screen into centered pocket
    const cx = lerp(pad, pad + sideW + gap, pullBack);
    const cy = lerp(pad, midY, pullBack);
    const cw = lerp(w - pad * 2, centerW, pullBack);
    const ch = lerp(h - pad * 2, midH, pullBack);

    drawRoundedPhotoCard(ctx, cx, cy, cw, ch, rad, 'ibrWaterproof', layers, {
      bw: true,
      zoom: 1.06 + seg(t, 8.8, 12.8) * 0.07,
      darken: 0.28,
      gradBottom: 0.45,
    });

    const hs = lerp(1.0, 0.72, pullBack);
    drawFittedHeadline(
      ctx,
      'ZERO',
      cx + cw * 0.06,
      cy + ch * 0.34,
      cw * 0.5,
      w * 0.082 * hs,
      lime
    );
    drawFittedHeadline(
      ctx,
      'SHORTCUTS',
      cx + cw * 0.94,
      cy + ch * 0.56,
      cw * 0.76,
      w * 0.078 * hs,
      '#FFFFFF',
      'right'
    );
    drawFittedHeadline(
      ctx,
      copy.scene3Line2,
      cx + cw * 0.06,
      cy + ch * 0.76,
      cw * 0.85,
      w * 0.076 * hs,
      lime
    );
    drawEditorialParagraph(
      ctx,
      'PROPER CRACK REPAIR, PRIMER SEALING & WEATHER-RATED TOPCOATS.',
      cx + cw * 0.06,
      cy + ch * 0.83,
      cw * 0.86,
      w * 0.0115 * lerp(1.0, 0.92, pullBack),
      '#F4F4F5',
      'left',
      2
    );

    ctx.restore();
  }

  // ---------------- SCENE 4 (12.8 – 17.0s): 3-Column Staggered Craft Strip ----------------
  else if (t < 17.0) {
    const enter = easeOutQuint(seg(t, 12.8, 13.65));
    const split = easeInOutQuint(seg(t, 14.2, 15.25));
    const exitLeft = easeInOutQuint(seg(t, 16.55, 17.0));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.06, 0);

    const colW = (w - pad * 2 - gap * 2) / 3;
    const x1 = pad;
    const x2 = pad + colW + gap;
    const x3 = pad + (colW + gap) * 2;

    // Column 1: Top photo compresses to reveal bottom Solid Acid-Lime "UV SHIELD" card
    const c1SlideY = (1 - enter) * h * 0.85;
    const c1TopH = lerp(h - pad * 2, (h - pad * 2 - gap) * 0.66, split);
    const c1BotH = h - pad * 2 - gap - c1TopH;
    drawRoundedPhotoCard(ctx, x1, pad + c1SlideY, colW, c1TopH, rad, 'paintSwatches', layers, {
      bw: true,
      colorReveal: seg(t, 14.3, 15.3),
      zoom: 1.08,
      darken: 0.22,
    });
    if (layers.editorialUiBadges) {
      drawCircledArrow(ctx, x1 + w * 0.036, pad + c1SlideY + h * 0.08, w * 0.024, lime, w * 0.0028);
    }
    drawFittedHeadline(
      ctx,
      copy.scene4Line1,
      x1 + w * 0.02,
      pad + c1SlideY + c1TopH * 0.72,
      colW * 0.9,
      w * 0.044,
      lime
    );
    drawFittedHeadline(
      ctx,
      copy.scene4Line2,
      x1 + w * 0.02,
      pad + c1SlideY + c1TopH * 0.9,
      colW * 0.9,
      w * 0.044,
      lime
    );

    if (split > 0.02 && layers.acidLimeAndCards) {
      const bY = pad + c1TopH + gap + c1SlideY;
      drawSolidCard(ctx, x1, bY, colW, c1BotH, rad, lime);
      drawPillBadge(ctx, x1 + w * 0.02, bY + c1BotH * 0.16, 'UV COATINGS', {
        border: '#000000',
        textColor: '#000000',
        fontPx: w * 0.0125,
      });
      if (layers.editorialUiBadges) {
        drawLimeDot(ctx, x1 + colW - w * 0.026, bY + c1BotH * 0.28, w * 0.011, '#000000');
      }
      drawEditorialParagraph(
        ctx,
        'PREMIUM WEATHER-RESISTANT EXTERIOR & ROOF SYSTEMS FOR WEST RAND HOMES.',
        x1 + w * 0.02,
        bY + c1BotH * 0.54,
        colW - w * 0.04,
        w * 0.0102,
        '#09090B',
        'left',
        3
      );
    }

    // Column 2: Full-height center hero photo with oversized Acid-Lime circle
    const c2Enter = easeOutQuint(seg(t, 12.95, 13.85));
    const c2SlideY = (1 - c2Enter) * h * 0.95;
    drawRoundedPhotoCard(ctx, x2, pad + c2SlideY, colW, h - pad * 2, rad, 'rollerCraft', layers, {
      bw: true,
      colorReveal: seg(t, 15.0, 15.9),
      zoom: 1.07 + seg(t, 12.8, 17.0) * 0.05,
      darken: 0.12,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, x2 + w * 0.045, pad + c2SlideY + h * 0.12, w * 0.034 * c2Enter, lime);
    }

    // Column 3: Splits into Top dark KDP editorial card + Bottom photo card
    const c3Enter = easeOutQuint(seg(t, 13.1, 14.0));
    const c3SlideY = (1 - c3Enter) * h * 1.02;
    const c3TopH = lerp(0, (h - pad * 2 - gap) * 0.34, split);
    const c3BotY = pad + (split > 0.02 ? c3TopH + gap : 0) + c3SlideY;
    const c3BotH = h - pad * 2 - (split > 0.02 ? c3TopH + gap : 0);

    if (split > 0.02 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, x3, pad + c3SlideY, colW, c3TopH, rad, '#111214');
      drawFittedHeadline(
        ctx,
        copy.monogram,
        x3 + w * 0.02,
        pad + c3SlideY + c3TopH * 0.34,
        colW * 0.55,
        w * 0.032,
        lime
      );
      if (layers.editorialUiBadges) {
        drawCircledLetter(
          ctx,
          x3 + colW - w * 0.026,
          pad + c3SlideY + c3TopH * 0.26,
          w * 0.012,
          'C',
          lime,
          w * 0.002
        );
      }
      drawEditorialParagraph(
        ctx,
        'NEAT MASKING, CLEAN SITES & DIRECT SUPERVISION ON EVERY ROOF AND FACADE.',
        x3 + w * 0.02,
        pad + c3SlideY + c3TopH * 0.48,
        colW - w * 0.04,
        w * 0.0105,
        '#E4E4E7',
        'left',
        3
      );
    }
    drawRoundedPhotoCard(ctx, x3, c3BotY, colW, c3BotH, rad, 'newbuildFacade', layers, {
      bw: false,
      zoom: 1.08,
      darken: 0.14,
    });
    if (layers.editorialUiBadges) {
      drawLongArrow(
        ctx,
        x3 + w * 0.024,
        c3BotY + c3BotH - h * 0.075,
        colW * 0.56,
        lime,
        w * 0.004,
        easeOutCubic(seg(t, 14.6, 15.5))
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 5 (17.0 – 21.0s): Dual Panoramic → Circled (R) & Free Quotes Finale ----------------
  else {
    const enter = easeOutQuint(seg(t, 17.0, 17.75));
    const split = easeInOutQuint(seg(t, 18.15, 19.15));

    ctx.save();
    ctx.translate((1 - enter) * w * 0.92, 0);

    const rowH = (h - pad * 2 - gap) * 0.5;
    const topLeftW = lerp(w - pad * 2, (w - pad * 2 - gap) * 0.64, split);
    const topRightW = w - pad * 2 - gap - topLeftW;
    const botLeftW = lerp(0, (w - pad * 2 - gap) * 0.27, split);
    const botRightX = pad + (split > 0.01 ? botLeftW + gap : 0);
    const botRightW = w - pad - botRightX;

    // Top-left monochrome architectural facade + lime URL pill + KDP mark
    drawRoundedPhotoCard(ctx, pad, pad, topLeftW, rowH, rad, 'exteriorHome', layers, {
      bw: true,
      zoom: 1.05 + seg(t, 17.0, 21.0) * 0.05,
      darken: 0.24,
    });
    if (layers.editorialUiBadges) {
      drawPillBadge(ctx, pad + w * 0.024, pad + h * 0.055, copy.website, {
        bg: lime,
        textColor: '#000000',
        fontPx: w * 0.0125,
      });
      drawFittedHeadline(
        ctx,
        copy.monogram,
        pad + topLeftW - w * 0.024,
        pad + h * 0.088,
        w * 0.14,
        w * 0.028,
        lime,
        'right'
      );
    }
    drawEditorialParagraph(
      ctx,
      'KRUGERSDORP PAINTING · EXTERIOR WALLS, TILED & IBR ROOFS, WATERPROOFING & COMPLEXES.',
      pad + w * 0.024,
      pad + rowH - h * 0.13,
      topLeftW * 0.62,
      w * 0.0112,
      '#FFFFFF',
      'left',
      2
    );

    // Top-right full-color showcase photo slides in
    if (split > 0.01 && topRightW > 8) {
      drawRoundedPhotoCard(
        ctx,
        pad + topLeftW + gap,
        pad,
        topRightW,
        rowH,
        rad,
        'scaffolding',
        layers,
        { bw: false, zoom: 1.1, darken: 0.08 }
      );
      if (layers.editorialUiBadges) {
        drawCircledLetter(
          ctx,
          w - pad - w * 0.028,
          pad + rowH - h * 0.055,
          w * 0.014,
          'C',
          lime,
          w * 0.0022
        );
      }
    }

    // Bottom-left iconic oversized Acid-Lime circled (R) seal card (Owner-Managed by Rico)
    const botY = pad + rowH + gap;
    if (split > 0.01 && botLeftW > 8) {
      drawRoundedPhotoCard(ctx, pad, botY, botLeftW, rowH, rad, 'roofRidge', layers, {
        bw: false,
        tintHex: '#7C3AED',
        tintAlpha: 0.45,
        zoom: 1.12,
        darken: 0.25,
      });
      if (layers.editorialUiBadges) {
        drawCircledLetter(
          ctx,
          pad + botLeftW * 0.5,
          botY + rowH * 0.5,
          Math.min(botLeftW, rowH) * 0.34,
          'R',
          lime,
          w * 0.0085
        );
        drawLimeDot(ctx, pad + botLeftW - w * 0.028, botY + h * 0.055, w * 0.011, lime);
      }
    }

    // Bottom-right bold CTA finale card
    drawRoundedPhotoCard(ctx, botRightX, botY, botRightW, rowH, rad, 'roofCoating', layers, {
      bw: true,
      zoom: 1.06,
      darken: 0.44,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, w - pad - w * 0.062, botY + h * 0.115, w * 0.042, lime);
    }
    drawFittedHeadline(
      ctx,
      copy.scene5Line1,
      botRightX + w * 0.028,
      botY + rowH * 0.44,
      botRightW * 0.72,
      w * 0.066,
      lime
    );
    drawFittedHeadline(
      ctx,
      copy.scene5Line2,
      botRightX + w * 0.028,
      botY + rowH * 0.74,
      botRightW * 0.62,
      w * 0.066,
      lime
    );
    drawFittedHeadline(
      ctx,
      copy.phoneNumber,
      w - pad - w * 0.03,
      botY + rowH * 0.78,
      botRightW * 0.45,
      w * 0.038,
      '#FFFFFF',
      'right'
    );
    drawEditorialParagraph(
      ctx,
      `CALL OR WHATSAPP RICO · ${copy.website}`,
      botRightX + w * 0.028,
      botY + rowH * 0.84,
      botRightW * 0.9,
      w * 0.0115,
      '#E4E4E7',
      'left',
      1
    );

    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// CLIP 2 (STUDY 71) — 16:9 BLACK-VOID CIRCULAR ORBITALS + CURVED ARC · 20.00s
// Estates, Complexes, Body Corporates, HOAs & Owner-Managed by Rico
// ============================================================================
export function renderKdpMmgCircles16x9Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpMmgLayerFlags = DEFAULT_KDP_MMG_LAYERS,
  copy: KdpMmgCustomCopy = DEFAULT_KDP_MMG_CIRCLES_COPY
) {
  const t = ((timeSec % KDP_MMG_CIRCLES_DURATION) + KDP_MMG_CIRCLES_DURATION) % KDP_MMG_CIRCLES_DURATION;
  const lime = copy.accentLimeHex || '#D2FF00';
  const bg = copy.stageBgHex || '#000000';

  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // ---------------- SCENE 1 (0.0 – 4.0s): Solar Eclipse Circles + Curved Lime Arc Text ----------------
  if (t < 4.0) {
    const pop = easeOutBack(seg(t, 0.0, 0.85));
    const bloom = easeOutQuint(seg(t, 0.65, 1.85));
    const exitUp = easeInOutQuint(seg(t, 3.55, 4.0));

    ctx.save();
    ctx.translate(0, -exitUp * h * 1.12);

    const cy = h * 0.52;
    const centerR = h * 0.355 * clamp(pop, 0, 1.04);
    const satR = h * 0.325 * bloom;
    const spread = w * 0.215 * bloom;

    // Left & Right overlapping B&W satellite circles behind center
    if (bloom > 0.02) {
      drawCirclePortal(ctx, w * 0.5 - spread, cy + h * 0.04, satR, 'boundaryWall', layers, {
        bw: true,
        zoom: 1.12,
        darken: 0.14,
      });
      drawCirclePortal(ctx, w * 0.5 + spread, cy + h * 0.04, satR, 'newbuildFacade', layers, {
        bw: true,
        zoom: 1.12,
        darken: 0.18,
      });
    }

    // Center vibrant sunlit Estate Aerial circle
    drawCirclePortal(ctx, w * 0.5, cy, centerR, 'estateAerial', layers, {
      bw: false,
      zoom: 1.04 + seg(t, 0, 4.0) * 0.08,
      darken: 0.05,
    });

    // Iconic Curved Acid-Lime Typography wrapping smoothly along right circle perimeter!
    if (bloom > 0.1 && layers.acidLimeAndCards) {
      const arcSweep = easeOutCubic(seg(t, 0.9, 2.1));
      const arcCx = w * 0.5 + spread;
      const arcCy = cy + h * 0.04;
      const arcRad = satR * 0.86;
      const startAngle = -Math.PI * 0.42 + (1 - arcSweep) * 0.45;
      drawCurvedArcText(
        ctx,
        arcCx,
        arcCy,
        arcRad,
        copy.scene1Line1,
        startAngle,
        0.132,
        w * 0.036,
        lime
      );
    }

    // Top-left editorial copy + bottom-left circled (R) badge
    if (bloom > 0.15) {
      drawEditorialParagraph(
        ctx,
        copy.editorialCaption,
        w * 0.085,
        h * 0.075,
        w * 0.31,
        w * 0.011,
        '#E4E4E7',
        'left',
        4
      );
      if (layers.editorialUiBadges) {
        drawCircledLetter(ctx, w * 0.125, h * 0.805, w * 0.038, 'R', lime, w * 0.0055);
      }
    }

    ctx.restore();
  }

  // ---------------- SCENE 2 (4.0 – 8.0s): 9-Portal Orbital Constellation ----------------
  else if (t < 8.0) {
    const enter = easeOutQuint(seg(t, 4.0, 4.75));
    const burst = easeOutQuint(seg(t, 4.55, 5.8));
    const drift = (t - 4.0) * 0.35;
    const exitLeft = easeInOutQuint(seg(t, 7.55, 8.0));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.12, (1 - enter) * h * 0.95);

    const satellites: {
      x: number;
      y: number;
      r: number;
      photo: MmgPhotoKey;
      bw?: boolean;
      tint?: string;
    }[] = [
      { x: 0.06, y: 0.16, r: 0.13, photo: 'exteriorHome' },
      { x: 0.29, y: 0.07, r: 0.145, photo: 'roofCoating' },
      { x: 0.72, y: 0.08, r: 0.145, photo: 'estateComplex' },
      { x: 0.94, y: 0.16, r: 0.13, photo: 'scaffolding' },
      { x: 0.18, y: 0.54, r: 0.14, photo: 'pressureWash', bw: true },
      { x: 0.82, y: 0.52, r: 0.14, photo: 'rollerEdge', tint: '#15803D' },
      { x: 0.07, y: 0.9, r: 0.135, photo: 'vacantNewbuild' },
      { x: 0.34, y: 0.95, r: 0.14, photo: 'paintSwatches' },
      { x: 0.88, y: 0.91, r: 0.145, photo: 'roofRidge', tint: '#991B1B' },
    ];

    satellites.forEach((sat, idx) => {
      const sx = lerp(w * 0.5, sat.x * w, burst) + Math.sin(drift + idx) * w * 0.005;
      const sy = lerp(h * 0.52, sat.y * h, burst) + Math.cos(drift + idx * 1.3) * h * 0.008;
      const sr = sat.r * h * burst;
      drawCirclePortal(ctx, sx, sy, sr, sat.photo, layers, {
        bw: sat.bw,
        tintHex: sat.tint,
        tintAlpha: sat.tint ? 0.52 : 0,
        ribbed: Boolean(sat.tint),
        zoom: 1.12,
        darken: 0.08,
      });
    });

    // Dramatic center crimson-lit hero portal
    drawCirclePortal(ctx, w * 0.5, h * 0.51, h * 0.345 * enter, 'estateAerial', layers, {
      bw: true,
      tintHex: '#B91C1C',
      tintAlpha: 0.62,
      zoom: 1.06 + (t - 4.0) * 0.02,
      darken: 0.18,
    });

    // Bold staggered white + lime typography across center
    const txtIn = easeOutQuint(seg(t, 4.7, 5.6));
    ctx.save();
    ctx.globalAlpha = txtIn;
    drawFittedHeadline(ctx, 'BODY', w * 0.78, h * 0.54, w * 0.44, w * 0.074, '#FFFFFF', 'right');
    drawFittedHeadline(ctx, 'CORPORATE', w * 0.21, h * 0.72, w * 0.56, w * 0.074, lime, 'left');
    drawFittedHeadline(
      ctx,
      copy.scene2Line2,
      w * 0.76,
      h * 0.89,
      w * 0.52,
      w * 0.068,
      '#FFFFFF',
      'right'
    );
    if (layers.editorialUiBadges) {
      drawFittedHeadline(ctx, copy.monogram, w * 0.055, h * 0.43, w * 0.1, w * 0.017, lime);
      drawFittedHeadline(ctx, copy.monogram, w * 0.945, h * 0.43, w * 0.1, w * 0.017, lime, 'right');
    }
    ctx.restore();

    ctx.restore();
  }

  // ---------------- SCENE 3 (8.0 – 12.0s): Floating Lime Spheres · Owner-Managed by Rico ----------------
  else if (t < 12.0) {
    const enter = easeOutQuint(seg(t, 8.0, 9.0));
    const exitLeft = easeInOutQuint(seg(t, 11.55, 12.0));
    const floatT = t - 8.0;

    ctx.save();
    ctx.translate((1 - enter) * w * 0.55 - exitLeft * w * 1.1, (1 - enter) * h * 0.35);

    // Peripheral orbiting architectural portals
    drawCirclePortal(ctx, w * 0.12, h * 0.18, h * 0.175, 'estateComplex', layers, {
      bw: true,
      zoom: 1.1,
    });
    drawCirclePortal(ctx, w * 0.42, h * 0.11, h * 0.19, 'roofCoating', layers, {
      bw: false,
      zoom: 1.1,
    });
    drawCirclePortal(ctx, w * 0.17, h * 0.88, h * 0.24, 'scaffolding', layers, {
      bw: false,
      zoom: 1.1,
    });
    drawCirclePortal(ctx, w * 0.96, h * 0.77, h * 0.16, 'ibrWaterproof', layers, {
      bw: false,
      zoom: 1.15,
    });

    // Iconic Solid Acid-Lime Floating Spheres
    if (layers.acidLimeAndCards) {
      drawLimeDot(
        ctx,
        w * 0.355 + Math.sin(floatT * 1.1) * w * 0.008,
        h * 0.41 + Math.cos(floatT * 0.9) * h * 0.012,
        h * 0.145 * enter,
        lime
      );
      drawLimeDot(
        ctx,
        w * 0.865 - Math.cos(floatT * 1.2) * w * 0.006,
        h * 0.215 + Math.sin(floatT * 1.0) * h * 0.01,
        h * 0.082 * enter,
        lime
      );
    }

    // Hero Right Portrait Circle (Contractor / Rico Direct Supervision)
    drawCirclePortal(ctx, w * 0.67, h * 0.64, h * 0.365, 'painterPortrait', layers, {
      bw: false,
      zoom: 1.15 + floatT * 0.015,
      darken: 0.06,
    });

    // Split white + lime headline lockup
    const txtIn = easeOutQuint(seg(t, 8.45, 9.3));
    ctx.save();
    ctx.globalAlpha = txtIn;
    if (layers.editorialUiBadges) {
      drawFittedHeadline(ctx, copy.monogram, w * 0.16, h * 0.56, w * 0.15, w * 0.024, lime);
    }
    drawFittedHeadline(
      ctx,
      copy.scene3Line1,
      w * 0.365,
      h * 0.74,
      w * 0.42,
      w * 0.048,
      '#FFFFFF'
    );
    drawFittedHeadline(
      ctx,
      copy.scene3Line2,
      w * 0.48,
      h * 0.85,
      w * 0.38,
      w * 0.056,
      lime
    );
    drawEditorialParagraph(
      ctx,
      'DIRECT ON-SITE QUALITY CONTROL · WRITTEN QUOTES · ZERO SUBCONTRACTOR CHAOS.',
      w * 0.52,
      h * 0.885,
      w * 0.34,
      w * 0.0108,
      '#F4F4F5',
      'left',
      2
    );
    ctx.restore();

    ctx.restore();
  }

  // ---------------- SCENE 4 (12.0 – 16.0s): Emerald Fluted-Glass Spotlight · West Rand Suburbs ----------------
  else if (t < 16.0) {
    const enter = easeOutQuint(seg(t, 12.0, 12.9));
    const exitFade = easeInOutQuint(seg(t, 15.55, 16.0));
    const floatT = t - 12.0;

    ctx.save();
    ctx.translate((1 - enter) * w * 0.85, 0);
    ctx.globalAlpha = 1 - exitFade;

    // Dramatic left emerald vertical-ribbed spotlight circle (exact match to 0:41!)
    drawCirclePortal(ctx, w * 0.285, h * 0.53, h * 0.315, 'exteriorHome', layers, {
      bw: true,
      tintHex: '#15803D',
      tintAlpha: 0.65,
      ribbed: true,
      zoom: 1.08 + floatT * 0.015,
      darken: 0.14,
    });

    // Right cascading architectural suburb cluster
    const cluster: { x: number; y: number; r: number; photo: MmgPhotoKey }[] = [
      { x: 0.51, y: 0.06, r: 0.145, photo: 'boundaryWall' },
      { x: 0.62, y: 0.35, r: 0.165, photo: 'estateAerial' },
      { x: 0.88, y: 0.17, r: 0.175, photo: 'newbuildFacade' },
      { x: 0.64, y: 0.72, r: 0.155, photo: 'roofAirless' },
      { x: 0.87, y: 0.62, r: 0.165, photo: 'emptyLiving' },
      { x: 0.91, y: 0.98, r: 0.135, photo: 'roofRidge' },
    ];
    cluster.forEach((c, idx) => {
      const pop = easeOutQuint(seg(t, 12.15 + idx * 0.08, 12.95 + idx * 0.08));
      drawCirclePortal(
        ctx,
        c.x * w + Math.sin(floatT + idx) * w * 0.004,
        c.y * h + Math.cos(floatT + idx) * h * 0.006,
        c.r * h * pop,
        c.photo,
        layers,
        { bw: false, zoom: 1.1, darken: 0.06 }
      );
    });

    if (layers.editorialUiBadges) {
      drawFittedHeadline(ctx, copy.monogram, w * 0.065, h * 0.15, w * 0.12, w * 0.024, lime);
    }
    drawFittedHeadline(
      ctx,
      copy.scene4Line1,
      w * 0.075,
      h * 0.785,
      w * 0.44,
      w * 0.052,
      lime
    );
    drawFittedHeadline(
      ctx,
      copy.scene4Line2,
      w * 0.16,
      h * 0.895,
      w * 0.48,
      w * 0.05,
      '#FFFFFF'
    );
    drawEditorialParagraph(
      ctx,
      'RANGEVIEW · KENMARE · MONUMENT · CHANCLIFF RIDGE · HOMES HAVEN · AVIANTO',
      w * 0.075,
      h * 0.925,
      w * 0.48,
      w * 0.0102,
      '#D4D4D8',
      'left',
      1
    );

    ctx.restore();
  }

  // ---------------- SCENE 5 (16.0 – 20.0s): 3-Circle Architectural Carousel Finale ----------------
  else {
    const enter = easeOutQuint(seg(t, 16.0, 16.75));
    const expand = easeOutQuint(seg(t, 16.55, 17.65));
    const cycle = easeInOutQuint(seg(t, 18.0, 19.05));

    const cy = h * 0.535;
    const centerR = h * 0.285 * enter;
    const sideR = h * 0.215 * expand;
    const sideDist = w * 0.305 * expand;

    // Carousel swaps featured project photos smoothly mid-scene (matching 0:44–0:47!)
    const leftKey: MmgPhotoKey = cycle < 0.5 ? 'estateComplex' : 'estateAerial';
    const centerKey: MmgPhotoKey = cycle < 0.5 ? 'estateAerial' : 'exteriorHome';
    const rightKey: MmgPhotoKey = cycle < 0.5 ? 'scaffolding' : 'roofCoating';

    // Left circle
    if (expand > 0.02) {
      drawCirclePortal(ctx, w * 0.5 - sideDist, cy, sideR, leftKey, layers, {
        bw: cycle >= 0.5,
        tintHex: cycle >= 0.5 ? '#991B1B' : undefined,
        tintAlpha: cycle >= 0.5 ? 0.55 : 0,
        zoom: 1.1,
      });
      // Right circle
      drawCirclePortal(ctx, w * 0.5 + sideDist, cy, sideR, rightKey, layers, {
        bw: false,
        zoom: 1.1,
      });
    }

    // Center hero circle
    drawCirclePortal(ctx, w * 0.5, cy, centerR, centerKey, layers, {
      bw: cycle < 0.5,
      tintHex: cycle < 0.5 ? '#991B1B' : undefined,
      tintAlpha: cycle < 0.5 ? 0.5 : 0,
      zoom: 1.08 + seg(t, 16.0, 20.0) * 0.05,
    });

    // Centered Bold White Wordmark + Registered (R) mark above
    const headIn = easeOutQuint(seg(t, 16.3, 17.15));
    ctx.save();
    ctx.globalAlpha = headIn;
    drawFittedHeadline(
      ctx,
      `${copy.scene5Line1} ${copy.scene5Line2} ®`,
      w * 0.5,
      h * 0.165,
      w * 0.78,
      w * 0.058,
      '#FFFFFF',
      'center'
    );
    drawEditorialParagraph(
      ctx,
      `CALL OR WHATSAPP RICO ON ${copy.phoneNumber} · ${copy.website} · FREE ON-SITE ESTATE & HOME QUOTES`,
      w * 0.5,
      h * 0.855,
      w * 0.54,
      w * 0.0118,
      '#E4E4E7',
      'center',
      2
    );
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, w * 0.068, h * 0.905, w * 0.012, lime);
      drawFittedHeadline(ctx, copy.monogram, w * 0.092, h * 0.92, w * 0.1, w * 0.022, lime);
      drawCircledArrow(ctx, w * 0.925, h * 0.902, w * 0.024, lime, w * 0.0028);
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// CLIP 3 (STUDY 72) — 16:9 CRISP WHITE LIGHT-MODE BENTO + BLACK & LIME · 19.50s
// Vacant Units, New Builds Only, Move-In Ready Turnovers & Free Site Quotes
// ============================================================================
export function renderKdpMmgLight16x9Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpMmgLayerFlags = DEFAULT_KDP_MMG_LAYERS,
  copy: KdpMmgCustomCopy = DEFAULT_KDP_MMG_LIGHT_COPY
) {
  const t = ((timeSec % KDP_MMG_LIGHT_DURATION) + KDP_MMG_LIGHT_DURATION) % KDP_MMG_LIGHT_DURATION;
  const lime = copy.accentLimeHex || '#D2FF00';
  const bg = copy.stageBgHex || '#FFFFFF';
  const pad = w * 0.018;
  const gap = w * 0.014;
  const rad = w * 0.018;

  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // ---------------- SCENE 1 (0.0 – 3.9s): Dual Stacked Banners → 4-Panel Black & Photo Bento ----------------
  if (t < 3.9) {
    const enter = easeOutQuint(seg(t, 0.0, 0.75));
    const split = easeInOutQuint(seg(t, 1.05, 2.05));
    const exitLeft = easeInOutQuint(seg(t, 3.45, 3.9));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.06, 0);

    const rowH = (h - pad * 2 - gap) * 0.5;
    const topLeftW = lerp(0, (w - pad * 2 - gap) * 0.255, split);
    const botLeftW = lerp(0, (w - pad * 2 - gap) * 0.64, split);

    // Top-left jet-black editorial card
    if (split > 0.01 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, pad, topLeftW, rowH, rad, '#000000');
      drawFittedHeadline(ctx, copy.monogram, pad + w * 0.02, pad + rowH * 0.28, topLeftW * 0.5, w * 0.028, lime);
      drawEditorialParagraph(
        ctx,
        copy.editorialCaption,
        pad + w * 0.02,
        pad + rowH * 0.38,
        topLeftW - w * 0.04,
        w * 0.0098,
        '#E4E4E7',
        'left',
        3
      );
      if (layers.editorialUiBadges) {
        drawPillBadge(ctx, pad + w * 0.02, pad + rowH * 0.72, copy.website, {
          bg: lime,
          textColor: '#000000',
          fontPx: w * 0.0096,
        });
      }
    }

    // Top-right vivid color Vacant Empty Living photo banner
    const trX = pad + (split > 0.01 ? topLeftW + gap : 0);
    const trW = w - pad - trX;
    const topScale = lerp(0.86, 1.0, enter);
    drawRoundedPhotoCard(
      ctx,
      trX + trW * (1 - topScale) * 0.5,
      pad,
      trW * topScale,
      rowH,
      rad,
      'emptyLiving',
      layers,
      { bw: false, zoom: 1.06 + seg(t, 0, 3.9) * 0.06, darken: 0.06 }
    );
    if (layers.editorialUiBadges && split > 0.15) {
      drawLimeDot(ctx, trX + w * 0.045, pad + h * 0.09, w * 0.036 * split, lime);
    }

    // Bottom-left jet-black hero card: Circled (R) + "CLEAN AND VACANT" + lime dot
    const botY = pad + rowH + gap;
    if (split > 0.01 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, botY, botLeftW, rowH, rad, '#000000');
      if (layers.editorialUiBadges) {
        drawCircledLetter(ctx, pad + w * 0.062, botY + rowH * 0.34, w * 0.036, 'R', lime, w * 0.005);
        drawLimeDot(ctx, pad + botLeftW - w * 0.055, botY + rowH * 0.28, w * 0.03, lime);
      }
      drawFittedHeadline(ctx, 'AND', pad + w * 0.03, botY + rowH * 0.84, botLeftW * 0.28, w * 0.052, '#FFFFFF');
      drawFittedHeadline(
        ctx,
        copy.scene1Line1,
        pad + botLeftW * 0.34,
        botY + rowH * 0.52,
        botLeftW * 0.58,
        w * 0.058,
        '#FFFFFF'
      );
      drawFittedHeadline(
        ctx,
        copy.scene1Line2,
        pad + botLeftW * 0.34,
        botY + rowH * 0.84,
        botLeftW * 0.62,
        w * 0.058,
        lime
      );
    }

    // Bottom-right monochrome exterior banner + long lime arrow
    const brX = pad + (split > 0.01 ? botLeftW + gap : 0);
    const brW = w - pad - brX;
    drawRoundedPhotoCard(ctx, brX, botY, brW, rowH, rad, 'vacantNewbuild', layers, {
      bw: true,
      zoom: 1.07,
      darken: 0.14,
    });
    if (layers.editorialUiBadges && split > 0.15) {
      drawCircledLetter(ctx, w - pad - w * 0.028, botY + h * 0.055, w * 0.013, 'C', lime, w * 0.0022);
      drawLongArrow(
        ctx,
        brX + brW * 0.16,
        botY + rowH - h * 0.075,
        brW * 0.68,
        lime,
        w * 0.0042,
        easeOutCubic(seg(t, 1.75, 2.55))
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 2 (3.9 – 7.8s): Horizontal Wipe → "WE PAINT VACANT UNITS" ----------------
  else if (t < 7.8) {
    const enter = easeOutQuint(seg(t, 3.9, 4.65));
    const split = easeInOutQuint(seg(t, 4.95, 5.9));
    const exitDown = easeInOutQuint(seg(t, 7.35, 7.8));

    ctx.save();
    ctx.translate((1 - enter) * w * 0.95, exitDown * h * 1.06);

    const rowH = (h - pad * 2 - gap) * 0.5;
    const topLeftW = lerp(0, (w - pad * 2 - gap) * 0.48, split);

    // Top-left jet-black card slides in smoothly
    if (split > 0.01 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, pad, topLeftW, rowH, rad, '#000000');
      if (layers.editorialUiBadges) {
        drawLimeDot(ctx, pad + w * 0.025, pad + h * 0.05, w * 0.01, lime);
        drawPillBadge(ctx, pad + topLeftW - w * 0.024, pad + h * 0.032, copy.scene2AccentWord, {
          border: lime,
          textColor: lime,
          fontPx: w * 0.012,
          align: 'right',
        });
      }
      drawFittedHeadline(
        ctx,
        copy.scene2Line1,
        pad + w * 0.024,
        pad + rowH * 0.58,
        topLeftW * 0.9,
        w * 0.044,
        '#FFFFFF'
      );
      drawFittedHeadline(
        ctx,
        copy.scene2Line2,
        pad + w * 0.024,
        pad + rowH * 0.84,
        topLeftW * 0.9,
        w * 0.046,
        lime
      );
    }

    // Top-right monochrome banner compresses smoothly
    const trX = pad + (split > 0.01 ? topLeftW + gap : 0);
    const trW = w - pad - trX;
    drawRoundedPhotoCard(ctx, trX, pad, trW, rowH, rad, 'rollerCraft', layers, {
      bw: true,
      zoom: 1.07,
      darken: 0.22,
    });
    if (split > 0.15) {
      drawEditorialParagraph(
        ctx,
        'ZERO FURNITURE TO COVER · ZERO OCCUPANCY DELAYS · PERFECT FOR LANDLORDS & DEVELOPERS.',
        trX + w * 0.022,
        pad + rowH * 0.66,
        trW * 0.65,
        w * 0.0102,
        '#FFFFFF',
        'left',
        2
      );
      if (layers.editorialUiBadges) {
        drawFittedHeadline(
          ctx,
          copy.monogram,
          w - pad - w * 0.022,
          pad + rowH * 0.86,
          w * 0.12,
          w * 0.024,
          lime,
          'right'
        );
        drawCircledLetter(ctx, w - pad - w * 0.026, pad + h * 0.055, w * 0.013, 'C', lime, w * 0.0022);
      }
    }

    // Bottom full-width vibrant color new-build interior banner
    const botY = pad + rowH + gap;
    drawRoundedPhotoCard(ctx, pad, botY, w - pad * 2, rowH, rad, 'vacantNewbuild', layers, {
      bw: false,
      zoom: 1.04 + seg(t, 3.9, 7.8) * 0.06,
      darken: 0.06,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, pad + w * 0.072, botY + rowH * 0.56, w * 0.048 * enter, lime);
      drawLongArrow(
        ctx,
        w - pad - w * 0.24,
        botY + rowH * 0.82,
        w * 0.21,
        lime,
        w * 0.0045,
        easeOutCubic(seg(t, 5.2, 6.2))
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 3 (7.8 – 11.7s): Vertical Push → Tall Portrait Column + "NEW BUILDS" ----------------
  else if (t < 11.7) {
    const enter = easeOutQuint(seg(t, 7.8, 8.55));
    const split = easeInOutQuint(seg(t, 8.85, 9.85));
    const exitLeft = easeInOutQuint(seg(t, 11.25, 11.7));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.06, (1 - enter) * -h * 0.9);

    const rowH = (h - pad * 2 - gap) * 0.5;
    const rightColW = lerp(0, (w - pad * 2 - gap) * 0.295, split);
    const leftW = w - pad * 2 - (split > 0.01 ? rightColW + gap : 0);

    // Top-left monochrome banner ("NEW BUILDS" in bold acid lime)
    drawRoundedPhotoCard(ctx, pad, pad, leftW, rowH, rad, 'newbuildFacade', layers, {
      bw: true,
      zoom: 1.06,
      darken: 0.24,
    });
    drawFittedHeadline(ctx, copy.scene3Line1, pad + w * 0.028, pad + rowH * 0.58, leftW * 0.7, w * 0.064, lime);
    drawFittedHeadline(ctx, copy.scene3Line2, pad + w * 0.028, pad + rowH * 0.88, leftW * 0.7, w * 0.064, lime);
    if (layers.editorialUiBadges) {
      drawFittedHeadline(
        ctx,
        copy.monogram,
        pad + leftW - w * 0.024,
        pad + h * 0.08,
        w * 0.12,
        w * 0.024,
        lime,
        'right'
      );
    }

    // Bottom-left sunlit color exterior facade + phone pill + oversized lime circle
    const botY = pad + rowH + gap;
    drawRoundedPhotoCard(ctx, pad, botY, leftW, rowH, rad, 'scaffolding', layers, {
      bw: false,
      zoom: 1.05 + seg(t, 7.8, 11.7) * 0.06,
      darken: 0.08,
    });
    if (layers.editorialUiBadges) {
      drawPillBadge(ctx, pad + w * 0.026, botY + rowH - h * 0.095, copy.phoneNumber, {
        bg: lime,
        textColor: '#000000',
        fontPx: w * 0.0135,
      });
      drawLimeDot(ctx, pad + leftW - w * 0.062, botY + rowH - h * 0.12, w * 0.048 * split, lime);
    }

    // Tall right portrait card rises up with circled lime arrow + craft caption
    if (split > 0.01 && rightColW > 8) {
      const rx = pad + leftW + gap;
      const ry = lerp(h, pad, split);
      drawRoundedPhotoCard(ctx, rx, ry, rightColW, h - pad * 2, rad, 'rollerEdge', layers, {
        bw: true,
        zoom: 1.06,
        darken: 0.26,
        gradBottom: 0.6,
      });
      if (layers.editorialUiBadges) {
        drawCircledArrow(ctx, rx + rightColW - w * 0.042, ry + h * 0.1, w * 0.026, lime, w * 0.003);
      }
      drawEditorialParagraph(
        ctx,
        'FRESH PLASTER PRIMING, TWO-COAT INTERIOR & EXTERIOR FINISHES FOR NEW DEVELOPMENTS.',
        rx + w * 0.022,
        ry + h - pad * 2 - h * 0.16,
        rightColW - w * 0.044,
        w * 0.0108,
        '#FFFFFF',
        'left',
        3
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 4 (11.7 – 15.6s): "MOVE-IN READY FINISH" + "THE EMPTY SPECIALISTS" ----------------
  else if (t < 15.6) {
    const enter = easeOutQuint(seg(t, 11.7, 12.45));
    const split = easeInOutQuint(seg(t, 12.75, 13.75));
    const exitUp = easeInOutQuint(seg(t, 15.15, 15.6));

    ctx.save();
    ctx.translate((1 - enter) * w * 0.95, -exitUp * h * 1.06);

    const rowH = (h - pad * 2 - gap) * 0.5;
    const botLeftW = lerp(0, (w - pad * 2 - gap) * 0.34, split);

    // Top full-width hero banner ("MOVE-IN / READY FINISH")
    drawRoundedPhotoCard(ctx, pad, pad, w - pad * 2, rowH, rad, 'emptyLiving', layers, {
      bw: false,
      zoom: 1.05 + seg(t, 11.7, 15.6) * 0.06,
      darken: 0.26,
      gradLeft: 0.56,
    });
    drawFittedHeadline(ctx, copy.scene4Line1, pad + w * 0.028, pad + rowH * 0.42, w * 0.55, w * 0.056, lime);
    drawFittedHeadline(ctx, copy.scene4Line2, pad + w * 0.028, pad + rowH * 0.68, w * 0.62, w * 0.056, lime);
    drawEditorialParagraph(
      ctx,
      'FAST TURNAROUND FOR PRE-SALE HOMES, VACANT RENTALS & NEW ESTATE BUILDS.',
      pad + w * 0.028,
      pad + rowH * 0.74,
      w * 0.5,
      w * 0.0108,
      '#FFFFFF',
      'left',
      2
    );
    if (layers.editorialUiBadges) {
      drawPillBadge(ctx, w - pad - w * 0.028, pad + h * 0.048, 'NEW BUILDS', {
        border: lime,
        textColor: lime,
        fontPx: w * 0.0125,
        align: 'right',
      });
      drawLimeDot(ctx, w - pad - w * 0.028, pad + rowH - h * 0.048, w * 0.01, lime);
    }

    // Bottom-left jet-black staggered typography card
    const botY = pad + rowH + gap;
    if (split > 0.01 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, botY, botLeftW, rowH, rad, '#000000');
      if (layers.editorialUiBadges) {
        drawCircledArrow(ctx, pad + botLeftW - w * 0.045, botY + h * 0.095, w * 0.026, lime, w * 0.003);
      }
      drawFittedHeadline(ctx, 'THE', pad + w * 0.024, botY + rowH * 0.38, botLeftW * 0.6, w * 0.04, '#FFFFFF');
      drawFittedHeadline(
        ctx,
        'EMPTY',
        pad + botLeftW - w * 0.024,
        botY + rowH * 0.64,
        botLeftW * 0.7,
        w * 0.044,
        lime,
        'right'
      );
      drawFittedHeadline(
        ctx,
        'SPECIALISTS',
        pad + w * 0.024,
        botY + rowH * 0.88,
        botLeftW * 0.88,
        w * 0.042,
        '#FFFFFF'
      );
    }

    // Bottom-right vibrant sunlit interior/paint photo + big lime dot + long arrow
    const brX = pad + (split > 0.01 ? botLeftW + gap : 0);
    const brW = w - pad - brX;
    drawRoundedPhotoCard(ctx, brX, botY, brW, rowH, rad, 'paintSwatches', layers, {
      bw: false,
      zoom: 1.07,
      darken: 0.1,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, brX + w * 0.068, botY + rowH * 0.72, w * 0.046 * split, lime);
      drawCircledLetter(ctx, w - pad - w * 0.028, botY + h * 0.055, w * 0.013, 'C', lime, w * 0.0022);
      drawLongArrow(
        ctx,
        w - pad - w * 0.21,
        botY + rowH * 0.84,
        w * 0.18,
        lime,
        w * 0.0044,
        easeOutCubic(seg(t, 13.3, 14.2))
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 5 (15.6 – 19.5s): 5-Panel Gallery-White Finale ----------------
  else {
    const enter = easeOutQuint(seg(t, 15.6, 16.55));
    const pop = easeOutBack(seg(t, 16.1, 17.05));

    ctx.save();
    ctx.translate(0, (1 - enter) * h * 0.92);

    const rowH = (h - pad * 2 - gap) * 0.5;
    const topW = (w - pad * 2 - gap * 2) / 3;
    const botLeftW = (w - pad * 2 - gap) * 0.48;
    const botRightW = w - pad * 2 - gap - botLeftW;

    // 1. Top-Left Jet-Black Card ("FREE SITE QUOTES" + URL pill)
    if (layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, pad, topW, rowH, rad, '#000000');
      drawFittedHeadline(ctx, 'FREE', pad + w * 0.022, pad + rowH * 0.29, topW * 0.82, w * 0.038, '#FFFFFF');
      drawFittedHeadline(ctx, 'SITE', pad + w * 0.075, pad + rowH * 0.5, topW * 0.76, w * 0.038, '#FFFFFF');
      drawFittedHeadline(ctx, 'QUOTES', pad + w * 0.022, pad + rowH * 0.71, topW * 0.84, w * 0.038, lime);
      if (layers.editorialUiBadges) {
        drawPillBadge(ctx, pad + w * 0.022, pad + rowH * 0.77, copy.website, {
          bg: lime,
          textColor: '#000000',
          fontPx: w * 0.0102,
        });
      }
    }

    // 2. Top-Center Photo with Giant Acid-Lime Circled (R) Seal
    const tcX = pad + topW + gap;
    drawRoundedPhotoCard(ctx, tcX, pad, topW, rowH, rad, 'exteriorHome', layers, {
      bw: true,
      zoom: 1.07,
      darken: 0.2,
    });
    if (layers.editorialUiBadges) {
      drawCircledLetter(
        ctx,
        tcX + topW * 0.5,
        pad + rowH * 0.5,
        rowH * 0.34 * clamp(pop, 0, 1.04),
        'R',
        lime,
        w * 0.0082
      );
      drawLimeDot(ctx, tcX + w * 0.026, pad + h * 0.052, w * 0.014, lime);
    }

    // 3. Top-Right Vibrant Color Sunlit Roof/Facade Card
    const trX = tcX + topW + gap;
    drawRoundedPhotoCard(ctx, trX, pad, topW, rowH, rad, 'roofCoating', layers, {
      bw: false,
      zoom: 1.08,
      darken: 0.06,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, trX + w * 0.062, pad + rowH - h * 0.085, w * 0.036 * clamp(pop, 0, 1.04), lime);
    }

    // 4. Bottom-Left Crisp Architectural Exterior + Long Lime Arrow
    const botY = pad + rowH + gap;
    drawRoundedPhotoCard(ctx, pad, botY, botLeftW, rowH, rad, 'emptyLiving', layers, {
      bw: false,
      zoom: 1.05,
      darken: 0.08,
    });
    if (layers.editorialUiBadges) {
      drawCircledLetter(ctx, pad + w * 0.026, botY + h * 0.052, w * 0.013, 'C', lime, w * 0.0022);
      drawLongArrow(
        ctx,
        pad + botLeftW - w * 0.22,
        botY + rowH - h * 0.068,
        w * 0.19,
        lime,
        w * 0.0044,
        easeOutCubic(seg(t, 16.4, 17.35))
      );
    }

    // 5. Bottom-Right Bold Black Conversion Card (076 471 9933 in huge Acid Lime + circled arrow)
    const brX = pad + botLeftW + gap;
    if (layers.acidLimeAndCards) {
      drawSolidCard(ctx, brX, botY, botRightW, rowH, rad, '#000000');
      if (layers.editorialUiBadges) {
        drawCircledArrow(
          ctx,
          w - pad - w * 0.048,
          botY + h * 0.11,
          w * 0.032,
          lime,
          w * 0.0036
        );
      }
      drawFittedHeadline(
        ctx,
        'KRUGERSDORP',
        brX + w * 0.026,
        botY + rowH * 0.36,
        botRightW * 0.72,
        w * 0.044,
        '#FFFFFF'
      );
      drawFittedHeadline(
        ctx,
        copy.phoneNumber,
        brX + w * 0.026,
        botY + rowH * 0.67,
        botRightW * 0.88,
        w * 0.056,
        lime
      );
      drawEditorialParagraph(
        ctx,
        `OWNER-MANAGED BY RICO · VACANT UNITS, NEW BUILDS, ROOFS & ESTATES · ${copy.website}`,
        brX + w * 0.026,
        botY + rowH * 0.76,
        botRightW - w * 0.052,
        w * 0.0108,
        '#E4E4E7',
        'left',
        2
      );
    }

    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// CLIP 1 VERTICAL (STUDY 73) — NATIVE 4:5 PORTRAIT DARK BENTO · 21.00s
// Re-architected specifically for 1080×1350 vertical social feeds (zero crop!)
// ============================================================================
export function renderKdpMmgDark4x5Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpMmgLayerFlags = DEFAULT_KDP_MMG_LAYERS,
  copy: KdpMmgCustomCopy = DEFAULT_KDP_MMG_DARK_COPY
) {
  const t = ((timeSec % KDP_MMG_DARK_DURATION) + KDP_MMG_DARK_DURATION) % KDP_MMG_DARK_DURATION;
  const lime = copy.accentLimeHex || '#D2FF00';
  const bg = copy.stageBgHex || '#000000';
  const pad = w * 0.032;
  const gap = w * 0.024;
  const rad = w * 0.032;

  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // ---------------- SCENE 1 (0.0 – 4.4s): Portrait Card Bloom → 4-Card Vertical Bento ----------------
  if (t < 4.4) {
    const openIn = easeOutQuint(seg(t, 0.0, 0.95));
    const compress = easeInOutQuint(seg(t, 1.35, 2.45));
    const exitUp = easeInOutQuint(seg(t, 3.95, 4.4));

    ctx.save();
    ctx.translate(0, -exitUp * h * 1.06);

    const topH = (h - pad * 2 - gap * 2) * 0.24;
    const midH = (h - pad * 2 - gap * 2) * 0.44;
    const botH = h - pad * 2 - gap * 2 - topH - midH;

    // Hero card animates: centered preview -> full-bleed -> center hero bento band
    const heroX = lerp(lerp(w * 0.14, 0, openIn), pad, compress);
    const heroY = lerp(lerp(h * 0.2, 0, openIn), pad + topH + gap, compress);
    const heroW = lerp(lerp(w * 0.72, w, openIn), w - pad * 2, compress);
    const heroH = lerp(lerp(h * 0.6, h, openIn), midH, compress);
    const heroR = lerp(lerp(rad, 0, openIn), rad, compress);

    if (compress > 0.01) {
      const topSlideY = (1 - compress) * -(topH + pad * 2);
      const topLeftW = (w - pad * 2 - gap) * 0.58;
      const topRightW = w - pad * 2 - gap - topLeftW;

      // Top-left dark KDP editorial card
      if (layers.acidLimeAndCards) {
        drawSolidCard(ctx, pad, pad + topSlideY, topLeftW, topH, rad, '#111214');
        drawFittedHeadline(
          ctx,
          copy.monogram,
          pad + w * 0.036,
          pad + topSlideY + topH * 0.34,
          topLeftW * 0.55,
          w * 0.064,
          lime
        );
        drawEditorialParagraph(
          ctx,
          copy.editorialCaption,
          pad + w * 0.036,
          pad + topSlideY + topH * 0.44,
          topLeftW - w * 0.072,
          w * 0.022,
          '#E4E4E7',
          'left',
          3
        );
        if (layers.editorialUiBadges) {
          drawLimeDot(ctx, pad + topLeftW - w * 0.048, pad + topSlideY + topH * 0.22, w * 0.02, lime);
        }
      }

      // Top-right sunlit color home card
      drawRoundedPhotoCard(
        ctx,
        pad + topLeftW + gap,
        pad + topSlideY,
        topRightW,
        topH,
        rad,
        'exteriorHome',
        layers,
        { bw: false, zoom: 1.08, darken: 0.06 }
      );

      // Bottom horizontal portrait strip (Roller Edge + big lime circle + long arrow)
      const botSlideY = (1 - compress) * (botH + pad * 2);
      const by = pad + topH + gap + midH + gap + botSlideY;
      drawRoundedPhotoCard(ctx, pad, by, w - pad * 2, botH, rad, 'rollerEdge', layers, {
        bw: true,
        zoom: 1.08,
        darken: 0.18,
      });
      if (layers.editorialUiBadges) {
        drawLimeDot(ctx, pad + w * 0.11, by + botH * 0.5, w * 0.072 * compress, lime);
        drawLongArrow(
          ctx,
          w - pad - w * 0.36,
          by + botH * 0.5,
          w * 0.3,
          lime,
          w * 0.008,
          easeOutCubic(seg(t, 2.0, 2.8))
        );
      }
    }

    // Center Hero Card
    drawRoundedPhotoCard(ctx, heroX, heroY, heroW, heroH, heroR, 'scaffolding', layers, {
      bw: true,
      colorReveal: seg(t, 3.05, 3.75),
      zoom: 1.06 + seg(t, 0, 4.4) * 0.07,
      darken: 0.2,
      gradBottom: 0.58,
    });

    const typeIn = easeOutQuint(seg(t, 0.55, 1.5));
    const subIn = easeOutQuint(seg(t, 1.15, 2.05));
    if (layers.editorialUiBadges && subIn > 0.05) {
      drawPillBadge(ctx, heroX + w * 0.04, heroY + h * 0.032, copy.pillBadge, {
        bg: lime,
        textColor: '#000000',
        fontPx: w * 0.023,
      });
      drawLimeDot(ctx, heroX + w * 0.11, heroY + heroH - h * 0.085, w * 0.066 * subIn, lime);
    }
    ctx.save();
    ctx.globalAlpha = typeIn;
    drawFittedHeadline(
      ctx,
      copy.scene1Line1,
      heroX + heroW - w * 0.04,
      heroY + heroH * 0.64,
      heroW * 0.86,
      w * 0.11,
      '#FFFFFF',
      'right'
    );
    ctx.globalAlpha = subIn;
    drawFittedHeadline(
      ctx,
      copy.scene1Line2,
      heroX + heroW - w * 0.04,
      heroY + heroH * 0.87,
      heroW * 0.78,
      w * 0.095,
      '#FFFFFF',
      'right'
    );
    ctx.restore();

    ctx.restore();
  }

  // ---------------- SCENE 2 (4.4 – 8.8s): Top Hero + Bottom Acid-Lime → 2×2 Portrait Grid ----------------
  else if (t < 8.8) {
    const enter = easeOutQuint(seg(t, 4.4, 5.15));
    const morph = easeInOutQuint(seg(t, 5.95, 7.05));
    const exitDown = easeInOutQuint(seg(t, 8.35, 8.8));

    ctx.save();
    ctx.translate(0, (1 - enter) * h * 0.92 + exitDown * h * 1.05);

    const topH = (h - pad * 2 - gap) * 0.58;
    const botY = pad + topH + gap;
    const botH = h - pad - botY;

    const topLeftW = lerp(w - pad * 2, (w - pad * 2 - gap) * 0.62, morph);
    const topRightW = w - pad * 2 - gap - topLeftW;
    const botLeftW = lerp(0, (w - pad * 2 - gap) * 0.44, morph);
    const botRightX = pad + (morph > 0.01 ? botLeftW + gap : 0);
    const botRightW = w - pad - botRightX;

    // Top-left hero Roof Coating card
    drawRoundedPhotoCard(ctx, pad, pad, topLeftW, topH, rad, 'roofCoating', layers, {
      bw: false,
      zoom: 1.06 + seg(t, 4.4, 8.8) * 0.07,
      darken: 0.26,
      gradBottom: 0.55,
    });
    drawFittedHeadline(ctx, copy.scene2Line1, pad + w * 0.04, pad + topH * 0.52, topLeftW * 0.86, w * 0.115, lime);
    drawFittedHeadline(ctx, copy.scene2Line2, pad + w * 0.04, pad + topH * 0.7, topLeftW * 0.88, w * 0.115, lime);
    drawEditorialParagraph(
      ctx,
      'HIGH-PRESSURE WASH · FUNGICIDE · TWO-COAT UV ROOF SEAL.',
      pad + w * 0.04,
      pad + topH * 0.76,
      topLeftW - w * 0.08,
      w * 0.022,
      '#FFFFFF',
      'left',
      3
    );

    // Top-right portrait Airless Spray card slides in
    if (morph > 0.01 && topRightW > 8) {
      drawRoundedPhotoCard(
        ctx,
        pad + topLeftW + gap,
        pad,
        topRightW,
        topH,
        rad,
        'roofAirless',
        layers,
        { bw: true, colorReveal: seg(t, 7.2, 8.0), zoom: 1.08, darken: 0.14 }
      );
      if (layers.editorialUiBadges) {
        drawLimeDot(ctx, w - pad - w * 0.085, pad + h * 0.085, w * 0.062 * morph, lime);
        drawPillBadge(ctx, pad + topLeftW + gap + w * 0.03, pad + topH - h * 0.075, 'UV SEALED', {
          border: lime,
          textColor: lime,
          fontPx: w * 0.021,
        });
      }
    }

    // Bottom-left Pressure Wash card slides in
    if (morph > 0.01 && botLeftW > 8) {
      drawRoundedPhotoCard(ctx, pad, botY, botLeftW, botH, rad, 'pressureWash', layers, {
        bw: true,
        zoom: 1.08,
        darken: 0.16,
      });
      if (layers.editorialUiBadges) {
        drawCircledArrow(ctx, pad + botLeftW * 0.5, botY + botH * 0.5, w * 0.064 * morph, lime, w * 0.006);
      }
    }

    // Bottom-right Solid Acid-Lime Neon Card ("SEALED")
    if (layers.acidLimeAndCards) {
      drawSolidCard(ctx, botRightX, botY, botRightW, botH, rad, lime);
      drawFittedHeadline(
        ctx,
        copy.scene2AccentWord,
        botRightX + w * 0.04,
        botY + botH * 0.48,
        botRightW * 0.84,
        w * lerp(0.14, 0.105, morph),
        '#000000'
      );
      drawEditorialParagraph(
        ctx,
        'TILED & IBR ROOFS WATERPROOFED FOR HIGHVELD STORMS.',
        botRightX + w * 0.04,
        botY + botH * 0.58,
        botRightW - w * 0.08,
        w * 0.021,
        '#09090B',
        'left',
        3
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 3 (8.8 – 12.8s): Center Pull-Back → Top Banner + Bottom Twin Frame ----------------
  else if (t < 12.8) {
    const enter = easeOutQuint(seg(t, 8.8, 9.5));
    const pullBack = easeInOutQuint(seg(t, 10.05, 11.15));
    const exitLeft = easeInOutQuint(seg(t, 12.35, 12.8));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.06, (1 - enter) * -h * 0.9);

    const topStripH = (h - pad * 2 - gap * 2) * 0.21;
    const centerH = (h - pad * 2 - gap * 2) * 0.53;
    const botH = h - pad * 2 - gap * 2 - topStripH - centerH;

    if (pullBack > 0.01) {
      const topY = lerp(-topStripH - pad, pad, pullBack);
      drawRoundedPhotoCard(ctx, pad, topY, w - pad * 2, topStripH, rad, 'boundaryWall', layers, {
        bw: true,
        zoom: 1.08,
        darken: 0.44,
      });
      drawFittedHeadline(
        ctx,
        'KRUGERSDORP PAINTING ®',
        pad + w * 0.04,
        topY + topStripH * 0.45,
        w * 0.84,
        w * 0.058,
        lime
      );
      if (layers.editorialUiBadges) {
        drawPillBadge(ctx, pad + w * 0.04, topY + topStripH * 0.58, copy.phoneNumber, {
          bg: lime,
          textColor: '#000000',
          fontPx: w * 0.024,
        });
      }

      // Bottom twin framing cards (Left Solid Acid-Lime Arrow + Right Roof Ridge)
      const botY = lerp(h + pad, pad + topStripH + gap + centerH + gap, pullBack);
      const halfW = (w - pad * 2 - gap) * 0.5;
      if (layers.acidLimeAndCards) {
        drawSolidCard(ctx, pad, botY, halfW, botH, rad, lime);
        if (layers.editorialUiBadges) {
          drawCircledArrow(ctx, pad + halfW * 0.5, botY + botH * 0.5, w * 0.072, '#000000', w * 0.007);
        }
      }
      drawRoundedPhotoCard(ctx, pad + halfW + gap, botY, halfW, botH, rad, 'roofRidge', layers, {
        bw: false,
        zoom: 1.08,
        darken: 0.08,
      });
    }

    const cy = lerp(pad, pad + topStripH + gap, pullBack);
    const ch = lerp(h - pad * 2, centerH, pullBack);
    drawRoundedPhotoCard(ctx, pad, cy, w - pad * 2, ch, rad, 'ibrWaterproof', layers, {
      bw: true,
      zoom: 1.06,
      darken: 0.3,
      gradBottom: 0.46,
    });
    drawFittedHeadline(ctx, 'ZERO', pad + w * 0.05, cy + ch * 0.34, w * 0.6, w * 0.12, lime);
    drawFittedHeadline(ctx, 'SHORTCUTS', w - pad - w * 0.05, cy + ch * 0.56, w * 0.82, w * 0.11, '#FFFFFF', 'right');
    drawFittedHeadline(ctx, copy.scene3Line2, pad + w * 0.05, cy + ch * 0.78, w * 0.82, w * 0.11, lime);

    ctx.restore();
  }

  // ---------------- SCENE 4 (12.8 – 17.0s): Vertical 2-Column Craft Stagger + Acid-Lime Strip ----------------
  else if (t < 17.0) {
    const enter = easeOutQuint(seg(t, 12.8, 13.65));
    const split = easeInOutQuint(seg(t, 14.2, 15.25));
    const exitLeft = easeInOutQuint(seg(t, 16.55, 17.0));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.06, 0);

    const topH = (h - pad * 2 - gap) * 0.68;
    const botY = pad + topH + gap;
    const botH = h - pad - botY;
    const colW = (w - pad * 2 - gap) * 0.5;

    // Left tall column (Paint Swatches wiping B&W → Color + PREP PRIME UV)
    const c1Y = (1 - enter) * h * 0.8;
    drawRoundedPhotoCard(ctx, pad, pad + c1Y, colW, topH, rad, 'paintSwatches', layers, {
      bw: true,
      colorReveal: seg(t, 14.3, 15.3),
      zoom: 1.08,
      darken: 0.24,
    });
    if (layers.editorialUiBadges) {
      drawCircledArrow(ctx, pad + w * 0.075, pad + c1Y + h * 0.065, w * 0.044, lime, w * 0.005);
    }
    drawFittedHeadline(ctx, copy.scene4Line1, pad + w * 0.036, pad + c1Y + topH * 0.74, colW * 0.86, w * 0.074, lime);
    drawFittedHeadline(ctx, copy.scene4Line2, pad + w * 0.036, pad + c1Y + topH * 0.89, colW * 0.86, w * 0.074, lime);

    // Right column (Roller Craft wiping B&W → Color + big lime dot)
    const c2Enter = easeOutQuint(seg(t, 12.98, 13.85));
    const c2Y = (1 - c2Enter) * h * 0.92;
    const rx = pad + colW + gap;
    drawRoundedPhotoCard(ctx, rx, pad + c2Y, colW, topH, rad, 'rollerCraft', layers, {
      bw: true,
      colorReveal: seg(t, 15.0, 15.9),
      zoom: 1.08,
      darken: 0.14,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, rx + w * 0.095, pad + c2Y + h * 0.085, w * 0.062 * c2Enter, lime);
    }

    // Bottom split row: Left Solid Acid-Lime Badge Card + Right Dark KDP Editorial Card
    if (layers.acidLimeAndCards) {
      const slideB = (1 - split) * (botH + pad * 2);
      drawSolidCard(ctx, pad, botY + slideB, colW, botH, rad, lime);
      drawPillBadge(ctx, pad + w * 0.034, botY + slideB + botH * 0.18, 'UV COATINGS', {
        border: '#000000',
        textColor: '#000000',
        fontPx: w * 0.022,
      });
      drawEditorialParagraph(
        ctx,
        'WEATHER-RATED EXTERIOR & ROOF SYSTEMS.',
        pad + w * 0.034,
        botY + slideB + botH * 0.52,
        colW - w * 0.068,
        w * 0.021,
        '#09090B',
        'left',
        3
      );

      drawSolidCard(ctx, rx, botY + slideB, colW, botH, rad, '#111214');
      drawFittedHeadline(ctx, copy.monogram, rx + w * 0.034, botY + slideB + botH * 0.34, colW * 0.6, w * 0.056, lime);
      drawEditorialParagraph(
        ctx,
        'NEAT MASKING, CLEAN SITES & DIRECT SUPERVISION.',
        rx + w * 0.034,
        botY + slideB + botH * 0.48,
        colW - w * 0.068,
        w * 0.02,
        '#E4E4E7',
        'left',
        3
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 5 (17.0 – 21.0s): 4:5 Portrait Conversion Finale ----------------
  else {
    const enter = easeOutQuint(seg(t, 17.0, 17.75));
    const split = easeInOutQuint(seg(t, 18.1, 19.1));

    ctx.save();
    ctx.translate((1 - enter) * w * 0.92, 0);

    const topH = (h - pad * 2 - gap * 2) * 0.3;
    const midH = (h - pad * 2 - gap * 2) * 0.3;
    const botH = h - pad * 2 - gap * 2 - topH - midH;

    // Top monochrome exterior card + URL pill + KDP
    drawRoundedPhotoCard(ctx, pad, pad, w - pad * 2, topH, rad, 'exteriorHome', layers, {
      bw: true,
      zoom: 1.06,
      darken: 0.24,
    });
    if (layers.editorialUiBadges) {
      drawPillBadge(ctx, pad + w * 0.038, pad + h * 0.032, copy.website, {
        bg: lime,
        textColor: '#000000',
        fontPx: w * 0.022,
      });
      drawFittedHeadline(ctx, copy.monogram, w - pad - w * 0.038, pad + h * 0.06, w * 0.2, w * 0.048, lime, 'right');
    }

    // Mid twin cards: Left Iconic Acid-Lime Circled (R) + Right Vivid Color Scaffolding
    const midY = pad + topH + gap;
    const leftW = (w - pad * 2 - gap) * 0.44;
    const rightW = w - pad * 2 - gap - leftW;
    drawRoundedPhotoCard(ctx, pad, midY, leftW, midH, rad, 'roofRidge', layers, {
      bw: false,
      tintHex: '#7C3AED',
      tintAlpha: 0.45,
      zoom: 1.12,
      darken: 0.24,
    });
    if (layers.editorialUiBadges) {
      drawCircledLetter(
        ctx,
        pad + leftW * 0.5,
        midY + midH * 0.5,
        Math.min(leftW, midH) * 0.36 * clamp(split, 0.2, 1),
        'R',
        lime,
        w * 0.015
      );
    }
    drawRoundedPhotoCard(ctx, pad + leftW + gap, midY, rightW, midH, rad, 'scaffolding', layers, {
      bw: false,
      zoom: 1.08,
      darken: 0.08,
    });

    // Bottom Full-Width Bold CTA Card ("FREE SITE QUOTES · 076 471 9933")
    const botY = midY + midH + gap;
    drawRoundedPhotoCard(ctx, pad, botY, w - pad * 2, botH, rad, 'roofCoating', layers, {
      bw: true,
      zoom: 1.07,
      darken: 0.48,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, w - pad - w * 0.11, botY + h * 0.075, w * 0.072, lime);
    }
    drawFittedHeadline(ctx, copy.scene5Line1, pad + w * 0.044, botY + botH * 0.34, w * 0.72, w * 0.11, lime);
    drawFittedHeadline(ctx, copy.scene5Line2, pad + w * 0.044, botY + botH * 0.58, w * 0.72, w * 0.11, lime);
    drawFittedHeadline(ctx, copy.phoneNumber, pad + w * 0.044, botY + botH * 0.81, w * 0.84, w * 0.086, '#FFFFFF');
    drawEditorialParagraph(
      ctx,
      `OWNER-MANAGED BY RICO · ${copy.website}`,
      pad + w * 0.044,
      botY + botH * 0.87,
      w * 0.86,
      w * 0.021,
      '#E4E4E7',
      'left',
      1
    );

    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// CLIP 2 VERTICAL (STUDY 74) — NATIVE 4:5 PORTRAIT CIRCULAR ORBITALS · 20.00s
// Estates, Complexes, Body Corporates, HOAs & Owner-Managed by Rico
// ============================================================================
export function renderKdpMmgCircles4x5Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpMmgLayerFlags = DEFAULT_KDP_MMG_LAYERS,
  copy: KdpMmgCustomCopy = DEFAULT_KDP_MMG_CIRCLES_COPY
) {
  const t = ((timeSec % KDP_MMG_CIRCLES_DURATION) + KDP_MMG_CIRCLES_DURATION) % KDP_MMG_CIRCLES_DURATION;
  const lime = copy.accentLimeHex || '#D2FF00';
  const bg = copy.stageBgHex || '#000000';

  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // ---------------- SCENE 1 (0.0 – 4.0s): Vertical Eclipse Bloom + Curved Lime Arc ----------------
  if (t < 4.0) {
    const pop = easeOutBack(seg(t, 0.0, 0.85));
    const bloom = easeOutQuint(seg(t, 0.65, 1.85));
    const exitUp = easeInOutQuint(seg(t, 3.55, 4.0));

    ctx.save();
    ctx.translate(0, -exitUp * h * 1.12);

    const cy = h * 0.5;
    const centerR = w * 0.34 * clamp(pop, 0, 1.04);
    const satR = w * 0.275 * bloom;

    if (bloom > 0.02) {
      // Upper-left & Lower-right diagonal portrait eclipse circles
      drawCirclePortal(ctx, w * 0.24, cy - h * 0.22 * bloom, satR, 'boundaryWall', layers, {
        bw: true,
        zoom: 1.12,
        darken: 0.16,
      });
      drawCirclePortal(ctx, w * 0.74, cy + h * 0.22 * bloom, satR, 'newbuildFacade', layers, {
        bw: true,
        zoom: 1.12,
        darken: 0.18,
      });
    }

    drawCirclePortal(ctx, w * 0.5, cy, centerR, 'estateAerial', layers, {
      bw: false,
      zoom: 1.04 + seg(t, 0, 4.0) * 0.08,
      darken: 0.05,
    });

    if (bloom > 0.1 && layers.acidLimeAndCards) {
      const arcSweep = easeOutCubic(seg(t, 0.9, 2.1));
      drawCurvedArcText(
        ctx,
        w * 0.5,
        cy,
        centerR * 1.09,
        copy.scene1Line1,
        -Math.PI * 0.74 + (1 - arcSweep) * 0.45,
        0.132,
        w * 0.058,
        lime
      );
    }

    if (bloom > 0.15) {
      drawEditorialParagraph(
        ctx,
        copy.editorialCaption,
        w * 0.08,
        h * 0.055,
        w * 0.84,
        w * 0.023,
        '#E4E4E7',
        'center',
        3
      );
      if (layers.editorialUiBadges) {
        drawCircledLetter(ctx, w * 0.18, h * 0.86, w * 0.072, 'R', lime, w * 0.01);
      }
    }

    ctx.restore();
  }

  // ---------------- SCENE 2 (4.0 – 8.0s): Tall 9-Portal Portrait Constellation ----------------
  else if (t < 8.0) {
    const enter = easeOutQuint(seg(t, 4.0, 4.75));
    const burst = easeOutQuint(seg(t, 4.55, 5.8));
    const drift = (t - 4.0) * 0.35;
    const exitLeft = easeInOutQuint(seg(t, 7.55, 8.0));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.12, (1 - enter) * h * 0.95);

    const satellites: {
      x: number;
      y: number;
      r: number;
      photo: MmgPhotoKey;
      bw?: boolean;
      tint?: string;
    }[] = [
      { x: 0.16, y: 0.13, r: 0.14, photo: 'exteriorHome' },
      { x: 0.5, y: 0.08, r: 0.135, photo: 'roofCoating' },
      { x: 0.84, y: 0.13, r: 0.14, photo: 'estateComplex' },
      { x: 0.12, y: 0.44, r: 0.135, photo: 'pressureWash', bw: true },
      { x: 0.88, y: 0.44, r: 0.135, photo: 'rollerEdge', tint: '#15803D' },
      { x: 0.18, y: 0.88, r: 0.145, photo: 'scaffolding' },
      { x: 0.52, y: 0.93, r: 0.135, photo: 'paintSwatches' },
      { x: 0.85, y: 0.86, r: 0.145, photo: 'roofRidge', tint: '#991B1B' },
    ];

    satellites.forEach((sat, idx) => {
      const sx = lerp(w * 0.5, sat.x * w, burst) + Math.sin(drift + idx) * w * 0.008;
      const sy = lerp(h * 0.48, sat.y * h, burst) + Math.cos(drift + idx * 1.3) * h * 0.008;
      drawCirclePortal(ctx, sx, sy, sat.r * w * burst, sat.photo, layers, {
        bw: sat.bw,
        tintHex: sat.tint,
        tintAlpha: sat.tint ? 0.52 : 0,
        ribbed: Boolean(sat.tint),
        zoom: 1.12,
      });
    });

    drawCirclePortal(ctx, w * 0.5, h * 0.46, w * 0.34 * enter, 'estateAerial', layers, {
      bw: true,
      tintHex: '#B91C1C',
      tintAlpha: 0.62,
      zoom: 1.07,
      darken: 0.18,
    });

    drawFittedHeadline(ctx, 'BODY', w * 0.9, h * 0.55, w * 0.72, w * 0.12, '#FFFFFF', 'right');
    drawFittedHeadline(ctx, 'CORPORATE', w * 0.08, h * 0.67, w * 0.84, w * 0.115, lime, 'left');
    drawFittedHeadline(ctx, copy.scene2Line2, w * 0.92, h * 0.78, w * 0.82, w * 0.105, '#FFFFFF', 'right');

    ctx.restore();
  }

  // ---------------- SCENE 3 (8.0 – 12.0s): Floating Lime Spheres · Owner-Managed by Rico ----------------
  else if (t < 12.0) {
    const enter = easeOutQuint(seg(t, 8.0, 9.0));
    const exitLeft = easeInOutQuint(seg(t, 11.55, 12.0));
    const floatT = t - 8.0;

    ctx.save();
    ctx.translate((1 - enter) * w * 0.55 - exitLeft * w * 1.1, (1 - enter) * h * 0.25);

    drawCirclePortal(ctx, w * 0.18, h * 0.14, w * 0.18, 'estateComplex', layers, { bw: true, zoom: 1.1 });
    drawCirclePortal(ctx, w * 0.78, h * 0.12, w * 0.16, 'roofCoating', layers, { bw: false, zoom: 1.1 });
    drawCirclePortal(ctx, w * 0.18, h * 0.89, w * 0.18, 'scaffolding', layers, { bw: false, zoom: 1.1 });

    if (layers.acidLimeAndCards) {
      drawLimeDot(
        ctx,
        w * 0.22 + Math.sin(floatT) * w * 0.012,
        h * 0.44 + Math.cos(floatT) * h * 0.01,
        w * 0.14 * enter,
        lime
      );
      drawLimeDot(ctx, w * 0.84, h * 0.34, w * 0.08 * enter, lime);
    }

    drawCirclePortal(ctx, w * 0.62, h * 0.49, w * 0.34, 'painterPortrait', layers, {
      bw: false,
      zoom: 1.15 + floatT * 0.015,
      darken: 0.06,
    });

    if (layers.editorialUiBadges) {
      drawFittedHeadline(ctx, copy.monogram, w * 0.08, h * 0.65, w * 0.22, w * 0.044, lime);
    }
    drawFittedHeadline(ctx, copy.scene3Line1, w * 0.5, h * 0.74, w * 0.86, w * 0.086, '#FFFFFF', 'center');
    drawFittedHeadline(ctx, copy.scene3Line2, w * 0.5, h * 0.825, w * 0.78, w * 0.096, lime, 'center');
    drawEditorialParagraph(
      ctx,
      'DIRECT ON-SITE QUALITY CONTROL · WRITTEN QUOTES · ZERO SUBCONTRACTOR CHAOS.',
      w * 0.5,
      h * 0.86,
      w * 0.8,
      w * 0.022,
      '#F4F4F5',
      'center',
      2
    );

    ctx.restore();
  }

  // ---------------- SCENE 4 (12.0 – 16.0s): Emerald Spotlight · West Rand Suburbs ----------------
  else if (t < 16.0) {
    const enter = easeOutQuint(seg(t, 12.0, 12.9));
    const exitFade = easeInOutQuint(seg(t, 15.55, 16.0));
    const floatT = t - 12.0;

    ctx.save();
    ctx.translate((1 - enter) * w * 0.85, 0);
    ctx.globalAlpha = 1 - exitFade;

    drawCirclePortal(ctx, w * 0.36, h * 0.35, w * 0.32, 'exteriorHome', layers, {
      bw: true,
      tintHex: '#15803D',
      tintAlpha: 0.65,
      ribbed: true,
      zoom: 1.08 + floatT * 0.015,
      darken: 0.14,
    });

    const cluster: { x: number; y: number; r: number; photo: MmgPhotoKey }[] = [
      { x: 0.78, y: 0.17, r: 0.16, photo: 'estateAerial' },
      { x: 0.82, y: 0.44, r: 0.17, photo: 'newbuildFacade' },
      { x: 0.68, y: 0.66, r: 0.15, photo: 'roofAirless' },
      { x: 0.22, y: 0.66, r: 0.14, photo: 'boundaryWall' },
    ];
    cluster.forEach((c, idx) => {
      const pop = easeOutQuint(seg(t, 12.15 + idx * 0.08, 12.95 + idx * 0.08));
      drawCirclePortal(ctx, c.x * w, c.y * h, c.r * w * pop, c.photo, layers, { bw: false, zoom: 1.1 });
    });

    if (layers.editorialUiBadges) {
      drawFittedHeadline(ctx, copy.monogram, w * 0.08, h * 0.1, w * 0.2, w * 0.044, lime);
    }
    drawFittedHeadline(ctx, copy.scene4Line1, w * 0.5, h * 0.835, w * 0.86, w * 0.092, lime, 'center');
    drawFittedHeadline(ctx, copy.scene4Line2, w * 0.5, h * 0.915, w * 0.86, w * 0.084, '#FFFFFF', 'center');
    drawEditorialParagraph(
      ctx,
      'RANGEVIEW · KENMARE · MONUMENT · CHANCLIFF RIDGE · HOMES HAVEN · AVIANTO',
      w * 0.5,
      h * 0.94,
      w * 0.84,
      w * 0.02,
      '#D4D4D8',
      'center',
      1
    );

    ctx.restore();
  }

  // ---------------- SCENE 5 (16.0 – 20.0s): 4:5 Portrait 3-Circle Pyramid Finale ----------------
  else {
    const enter = easeOutQuint(seg(t, 16.0, 16.75));
    const expand = easeOutQuint(seg(t, 16.55, 17.65));
    const cycle = easeInOutQuint(seg(t, 18.0, 19.05));

    const leftKey: MmgPhotoKey = cycle < 0.5 ? 'estateComplex' : 'estateAerial';
    const centerKey: MmgPhotoKey = cycle < 0.5 ? 'estateAerial' : 'exteriorHome';
    const rightKey: MmgPhotoKey = cycle < 0.5 ? 'scaffolding' : 'roofCoating';

    // Centered Hero Circle + 2 crisp lower-flanking satellite circles (native portrait triangle!)
    if (expand > 0.02) {
      drawCirclePortal(ctx, w * 0.24, h * 0.65, w * 0.21 * expand, leftKey, layers, {
        bw: cycle >= 0.5,
        tintHex: cycle >= 0.5 ? '#991B1B' : undefined,
        tintAlpha: cycle >= 0.5 ? 0.55 : 0,
        zoom: 1.1,
      });
      drawCirclePortal(ctx, w * 0.76, h * 0.65, w * 0.21 * expand, rightKey, layers, {
        bw: false,
        zoom: 1.1,
      });
    }

    drawCirclePortal(ctx, w * 0.5, h * 0.44, w * 0.29 * enter, centerKey, layers, {
      bw: cycle < 0.5,
      tintHex: cycle < 0.5 ? '#991B1B' : undefined,
      tintAlpha: cycle < 0.5 ? 0.48 : 0,
      zoom: 1.08,
    });

    drawFittedHeadline(ctx, copy.scene5Line1, w * 0.5, h * 0.115, w * 0.88, w * 0.094, '#FFFFFF', 'center');
    drawFittedHeadline(ctx, `${copy.scene5Line2} ®`, w * 0.5, h * 0.185, w * 0.88, w * 0.088, lime, 'center');
    drawFittedHeadline(ctx, copy.phoneNumber, w * 0.5, h * 0.875, w * 0.8, w * 0.076, '#FFFFFF', 'center');
    drawEditorialParagraph(
      ctx,
      `CALL OR WHATSAPP RICO · ${copy.website}`,
      w * 0.5,
      h * 0.905,
      w * 0.84,
      w * 0.022,
      '#E4E4E7',
      'center',
      1
    );
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, w * 0.1, h * 0.925, w * 0.022, lime);
      drawCircledArrow(ctx, w * 0.9, h * 0.925, w * 0.044, lime, w * 0.005);
    }
  }

  ctx.restore();
}

// ============================================================================
// CLIP 3 VERTICAL (STUDY 75) — NATIVE 4:5 PORTRAIT WHITE LIGHT-MODE BENTO · 19.50s
// Vacant Units, New Builds Only, Move-In Ready Turnovers & Free Site Quotes
// ============================================================================
export function renderKdpMmgLight4x5Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpMmgLayerFlags = DEFAULT_KDP_MMG_LAYERS,
  copy: KdpMmgCustomCopy = DEFAULT_KDP_MMG_LIGHT_COPY
) {
  const t = ((timeSec % KDP_MMG_LIGHT_DURATION) + KDP_MMG_LIGHT_DURATION) % KDP_MMG_LIGHT_DURATION;
  const lime = copy.accentLimeHex || '#D2FF00';
  const bg = copy.stageBgHex || '#FFFFFF';
  const pad = w * 0.032;
  const gap = w * 0.024;
  const rad = w * 0.032;

  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // ---------------- SCENE 1 (0.0 – 3.9s): Dual Portrait Banners → 3-Tier Light Bento ----------------
  if (t < 3.9) {
    const enter = easeOutQuint(seg(t, 0.0, 0.75));
    const split = easeInOutQuint(seg(t, 1.05, 2.05));
    const exitLeft = easeInOutQuint(seg(t, 3.45, 3.9));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.06, 0);

    const topH = lerp(0, (h - pad * 2 - gap * 2) * 0.24, split);
    const midY = pad + (split > 0.01 ? topH + gap : 0);
    const remainH = h - pad - midY;
    const midH = (remainH - gap) * 0.52;
    const botY = midY + midH + gap;
    const botH = h - pad - botY;

    // Top jet-black editorial card slides down smoothly
    if (split > 0.01 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, pad, w - pad * 2, topH, rad, '#000000');
      drawFittedHeadline(ctx, copy.monogram, pad + w * 0.04, pad + topH * 0.36, w * 0.3, w * 0.056, lime);
      if (layers.editorialUiBadges) {
        drawPillBadge(ctx, w - pad - w * 0.04, pad + topH * 0.14, copy.website, {
          bg: lime,
          textColor: '#000000',
          fontPx: w * 0.021,
          align: 'right',
        });
      }
      drawEditorialParagraph(
        ctx,
        copy.editorialCaption,
        pad + w * 0.04,
        pad + topH * 0.48,
        w - pad * 2 - w * 0.08,
        w * 0.021,
        '#E4E4E7',
        'left',
        3
      );
    }

    // Mid vivid color Empty Living banner
    const s1 = lerp(0.88, 1.0, enter);
    drawRoundedPhotoCard(
      ctx,
      pad + (w - pad * 2) * (1 - s1) * 0.5,
      midY,
      (w - pad * 2) * s1,
      midH,
      rad,
      'emptyLiving',
      layers,
      { bw: false, zoom: 1.06, darken: 0.06 }
    );
    if (layers.editorialUiBadges && split > 0.15) {
      drawLimeDot(ctx, pad + w * 0.095, midY + h * 0.065, w * 0.064 * split, lime);
    }

    // Bottom split row: Left Jet-Black "CLEAN AND VACANT" + Right B&W Vacant New Build
    const blW = lerp(0, (w - pad * 2 - gap) * 0.56, split);
    if (split > 0.01 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, botY, blW, botH, rad, '#000000');
      if (layers.editorialUiBadges) {
        drawCircledLetter(ctx, pad + w * 0.09, botY + botH * 0.24, w * 0.058, 'R', lime, w * 0.008);
      }
      drawFittedHeadline(ctx, copy.scene1Line1, pad + w * 0.04, botY + botH * 0.64, blW * 0.88, w * 0.086, '#FFFFFF');
      drawFittedHeadline(ctx, copy.scene1Line2, pad + w * 0.04, botY + botH * 0.88, blW * 0.88, w * 0.086, lime);
    }
    const brX = pad + (split > 0.01 ? blW + gap : 0);
    const brW = w - pad - brX;
    drawRoundedPhotoCard(ctx, brX, botY, brW, botH, rad, 'vacantNewbuild', layers, {
      bw: true,
      zoom: 1.08,
      darken: 0.14,
    });
    if (layers.editorialUiBadges && split > 0.15) {
      drawLongArrow(
        ctx,
        brX + brW * 0.16,
        botY + botH - h * 0.045,
        brW * 0.68,
        lime,
        w * 0.007,
        easeOutCubic(seg(t, 1.75, 2.55))
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 2 (3.9 – 7.8s): "WE PAINT VACANT UNITS" 4:5 Stack ----------------
  else if (t < 7.8) {
    const enter = easeOutQuint(seg(t, 3.9, 4.65));
    const split = easeInOutQuint(seg(t, 4.95, 5.9));
    const exitDown = easeInOutQuint(seg(t, 7.35, 7.8));

    ctx.save();
    ctx.translate((1 - enter) * w * 0.95, exitDown * h * 1.06);

    const topH = (h - pad * 2 - gap) * 0.44;
    const botY = pad + topH + gap;
    const botH = h - pad - botY;
    const tlW = lerp(0, (w - pad * 2 - gap) * 0.56, split);

    if (split > 0.01 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, pad, tlW, topH, rad, '#000000');
      if (layers.editorialUiBadges) {
        drawPillBadge(ctx, pad + w * 0.036, pad + h * 0.032, copy.scene2AccentWord, {
          border: lime,
          textColor: lime,
          fontPx: w * 0.022,
        });
      }
      drawFittedHeadline(ctx, copy.scene2Line1, pad + w * 0.036, pad + topH * 0.58, tlW * 0.88, w * 0.084, '#FFFFFF');
      drawFittedHeadline(ctx, copy.scene2Line2, pad + w * 0.036, pad + topH * 0.8, tlW * 0.88, w * 0.084, lime);
    }

    const trX = pad + (split > 0.01 ? tlW + gap : 0);
    const trW = w - pad - trX;
    drawRoundedPhotoCard(ctx, trX, pad, trW, topH, rad, 'rollerCraft', layers, {
      bw: true,
      zoom: 1.08,
      darken: 0.2,
    });

    drawRoundedPhotoCard(ctx, pad, botY, w - pad * 2, botH, rad, 'vacantNewbuild', layers, {
      bw: false,
      zoom: 1.05,
      darken: 0.06,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, pad + w * 0.12, botY + botH - h * 0.085, w * 0.082 * enter, lime);
      drawLongArrow(
        ctx,
        w - pad - w * 0.38,
        botY + botH - h * 0.065,
        w * 0.32,
        lime,
        w * 0.008,
        easeOutCubic(seg(t, 5.2, 6.2))
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 3 (7.8 – 11.7s): "NEW BUILDS" + Tall Craft Side Column ----------------
  else if (t < 11.7) {
    const enter = easeOutQuint(seg(t, 7.8, 8.55));
    const split = easeInOutQuint(seg(t, 8.85, 9.85));
    const exitLeft = easeInOutQuint(seg(t, 11.25, 11.7));

    ctx.save();
    ctx.translate(-exitLeft * w * 1.06, (1 - enter) * -h * 0.9);

    const rowH = (h - pad * 2 - gap) * 0.5;
    const rightColW = lerp(0, (w - pad * 2 - gap) * 0.38, split);
    const leftW = w - pad * 2 - (split > 0.01 ? rightColW + gap : 0);

    drawRoundedPhotoCard(ctx, pad, pad, leftW, rowH, rad, 'newbuildFacade', layers, {
      bw: true,
      zoom: 1.07,
      darken: 0.26,
    });
    drawFittedHeadline(ctx, copy.scene3Line1, pad + w * 0.04, pad + rowH * 0.62, leftW * 0.86, w * 0.115, lime);
    drawFittedHeadline(ctx, copy.scene3Line2, pad + w * 0.04, pad + rowH * 0.86, leftW * 0.86, w * 0.115, lime);

    const botY = pad + rowH + gap;
    drawRoundedPhotoCard(ctx, pad, botY, leftW, rowH, rad, 'scaffolding', layers, {
      bw: false,
      zoom: 1.06,
      darken: 0.08,
    });
    if (layers.editorialUiBadges) {
      drawPillBadge(ctx, pad + w * 0.038, botY + rowH - h * 0.075, copy.phoneNumber, {
        bg: lime,
        textColor: '#000000',
        fontPx: w * 0.024,
      });
    }

    if (split > 0.01 && rightColW > 8) {
      const rx = pad + leftW + gap;
      const ry = lerp(h, pad, split);
      drawRoundedPhotoCard(ctx, rx, ry, rightColW, h - pad * 2, rad, 'rollerEdge', layers, {
        bw: true,
        zoom: 1.08,
        darken: 0.24,
        gradBottom: 0.6,
      });
      if (layers.editorialUiBadges) {
        drawCircledArrow(ctx, rx + rightColW * 0.5, ry + h * 0.08, w * 0.052, lime, w * 0.0055);
      }
      drawEditorialParagraph(
        ctx,
        'FRESH PLASTER PRIMING & TWO-COAT NEW BUILD FINISHES.',
        rx + w * 0.032,
        ry + h - pad * 2 - h * 0.15,
        rightColW - w * 0.064,
        w * 0.021,
        '#FFFFFF',
        'left',
        3
      );
    }

    ctx.restore();
  }

  // ---------------- SCENE 4 (11.7 – 15.6s): "MOVE-IN READY FINISH" + "THE EMPTY SPECIALISTS" ----------------
  else if (t < 15.6) {
    const enter = easeOutQuint(seg(t, 11.7, 12.45));
    const split = easeInOutQuint(seg(t, 12.75, 13.75));
    const exitUp = easeInOutQuint(seg(t, 15.15, 15.6));

    ctx.save();
    ctx.translate((1 - enter) * w * 0.95, -exitUp * h * 1.06);

    const topH = (h - pad * 2 - gap) * 0.48;
    const botY = pad + topH + gap;
    const botH = h - pad - botY;
    const blW = lerp(0, (w - pad * 2 - gap) * 0.52, split);

    drawRoundedPhotoCard(ctx, pad, pad, w - pad * 2, topH, rad, 'emptyLiving', layers, {
      bw: false,
      zoom: 1.06,
      darken: 0.28,
      gradLeft: 0.55,
    });
    drawFittedHeadline(ctx, copy.scene4Line1, pad + w * 0.044, pad + topH * 0.44, w * 0.84, w * 0.11, lime);
    drawFittedHeadline(ctx, copy.scene4Line2, pad + w * 0.044, pad + topH * 0.66, w * 0.84, w * 0.1, lime);
    if (layers.editorialUiBadges) {
      drawPillBadge(ctx, w - pad - w * 0.044, pad + h * 0.034, 'NEW BUILDS', {
        border: lime,
        textColor: lime,
        fontPx: w * 0.022,
        align: 'right',
      });
    }

    if (split > 0.01 && layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, botY, blW, botH, rad, '#000000');
      if (layers.editorialUiBadges) {
        drawCircledArrow(ctx, pad + blW - w * 0.075, botY + h * 0.065, w * 0.046, lime, w * 0.005);
      }
      drawFittedHeadline(ctx, 'THE', pad + w * 0.036, botY + botH * 0.42, blW * 0.8, w * 0.074, '#FFFFFF');
      drawFittedHeadline(ctx, 'EMPTY', pad + w * 0.036, botY + botH * 0.64, blW * 0.84, w * 0.082, lime);
      drawFittedHeadline(ctx, 'SPECIALISTS', pad + w * 0.036, botY + botH * 0.86, blW * 0.86, w * 0.07, '#FFFFFF');
    }

    const brX = pad + (split > 0.01 ? blW + gap : 0);
    const brW = w - pad - brX;
    drawRoundedPhotoCard(ctx, brX, botY, brW, botH, rad, 'paintSwatches', layers, {
      bw: false,
      zoom: 1.08,
      darken: 0.08,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(ctx, brX + brW * 0.5, botY + botH * 0.72, w * 0.076 * split, lime);
    }

    ctx.restore();
  }

  // ---------------- SCENE 5 (15.6 – 19.5s): 5-Panel Portrait White-Canvas Finale ----------------
  else {
    const enter = easeOutQuint(seg(t, 15.6, 16.55));
    const pop = easeOutBack(seg(t, 16.1, 17.05));

    ctx.save();
    ctx.translate(0, (1 - enter) * h * 0.92);

    const row1H = (h - pad * 2 - gap * 2) * 0.3;
    const row2H = (h - pad * 2 - gap * 2) * 0.28;
    const row3H = h - pad * 2 - gap * 2 - row1H - row2H;
    const halfW = (w - pad * 2 - gap) * 0.5;

    // Row 1 Left: Jet-Black "FREE SITE QUOTES" + URL pill
    if (layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, pad, halfW, row1H, rad, '#000000');
      drawFittedHeadline(ctx, 'FREE', pad + w * 0.036, pad + row1H * 0.28, halfW * 0.82, w * 0.072, '#FFFFFF');
      drawFittedHeadline(ctx, 'SITE', pad + w * 0.036, pad + row1H * 0.5, halfW * 0.82, w * 0.072, '#FFFFFF');
      drawFittedHeadline(ctx, 'QUOTES', pad + w * 0.036, pad + row1H * 0.72, halfW * 0.84, w * 0.072, lime);
      if (layers.editorialUiBadges) {
        drawPillBadge(ctx, pad + w * 0.036, pad + row1H * 0.79, 'EMPTY ONLY', {
          bg: lime,
          textColor: '#000000',
          fontPx: w * 0.019,
        });
      }
    }

    // Row 1 Right: Monochrome Exterior with Giant Acid-Lime Circled (R)
    drawRoundedPhotoCard(ctx, pad + halfW + gap, pad, halfW, row1H, rad, 'exteriorHome', layers, {
      bw: true,
      zoom: 1.08,
      darken: 0.2,
    });
    if (layers.editorialUiBadges) {
      drawCircledLetter(
        ctx,
        pad + halfW + gap + halfW * 0.5,
        pad + row1H * 0.5,
        Math.min(halfW, row1H) * 0.36 * clamp(pop, 0, 1.04),
        'R',
        lime,
        w * 0.014
      );
    }

    // Row 2: Two sunlit architectural color cards side-by-side
    const row2Y = pad + row1H + gap;
    drawRoundedPhotoCard(ctx, pad, row2Y, halfW, row2H, rad, 'emptyLiving', layers, {
      bw: false,
      zoom: 1.06,
      darken: 0.06,
    });
    if (layers.editorialUiBadges) {
      drawLongArrow(
        ctx,
        pad + w * 0.04,
        row2Y + row2H - h * 0.04,
        halfW * 0.76,
        lime,
        w * 0.007,
        easeOutCubic(seg(t, 16.4, 17.35))
      );
    }
    drawRoundedPhotoCard(ctx, pad + halfW + gap, row2Y, halfW, row2H, rad, 'roofCoating', layers, {
      bw: false,
      zoom: 1.08,
      darken: 0.06,
    });
    if (layers.editorialUiBadges) {
      drawLimeDot(
        ctx,
        pad + halfW + gap + w * 0.09,
        row2Y + row2H - h * 0.06,
        w * 0.056 * clamp(pop, 0, 1.04),
        lime
      );
    }

    // Row 3: Full-Width Jet-Black Conversion Card (KRUGERSDORP PAINTING + 076 471 9933)
    const row3Y = row2Y + row2H + gap;
    if (layers.acidLimeAndCards) {
      drawSolidCard(ctx, pad, row3Y, w - pad * 2, row3H, rad, '#000000');
      if (layers.editorialUiBadges) {
        drawCircledArrow(ctx, w - pad - w * 0.095, row3Y + h * 0.075, w * 0.056, lime, w * 0.0065);
      }
      drawFittedHeadline(
        ctx,
        'KRUGERSDORP PAINTING',
        pad + w * 0.044,
        row3Y + row3H * 0.34,
        w * 0.7,
        w * 0.072,
        '#FFFFFF'
      );
      drawFittedHeadline(
        ctx,
        copy.phoneNumber,
        pad + w * 0.044,
        row3Y + row3H * 0.68,
        w * 0.84,
        w * 0.11,
        lime
      );
      drawEditorialParagraph(
        ctx,
        `OWNER-MANAGED BY RICO · ${copy.website}`,
        pad + w * 0.044,
        row3Y + row3H * 0.79,
        w * 0.84,
        w * 0.022,
        '#E4E4E7',
        'left',
        1
      );
    }

    ctx.restore();
  }

  ctx.restore();
}
