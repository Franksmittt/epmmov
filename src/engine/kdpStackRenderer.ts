import {
  DEFAULT_KDP_STACK_COPY,
  DEFAULT_KDP_STACK_LAYERS,
  KDP_STACK_CARD_COUNT,
  KDP_STACK_CARD_DUR,
  KDP_STACK_DURATION,
  KdpStackCustomCopy,
  KdpStackLayerFlags,
} from './kdpStackTimeline';

// 6 Exclusive Phase-3 Zero-Blunder Logic-Locked Smartphone-Realistic Krugersdorp Painting Photos
import complexDuplexUrl from '../assets/images/kdp_p3_complex_duplex_1797174856268.jpg';
import windowRollerUrl from '../assets/images/kdp_p3_window_roller_1797174856889.jpg';
import roofSprayUrl from '../assets/images/kdp_p3_roof_spray_1797174857687.jpg';
import dampSlurryUrl from '../assets/images/kdp_p3_damp_slurry_1797174857939.jpg';
import corniceCutInUrl from '../assets/images/kdp_p3_cornice_cutin_clean.jpg';
import merantiVarnishUrl from '../assets/images/kdp_p3_meranti_varnish_1797174861454.jpg';

type StackCardDef =
  | { kind: 'photo'; url: string; fx: number; fy: number; zoom: number }
  | { kind: 'typeA' }
  | { kind: 'typeB' };

const STACK_CARDS: StackCardDef[] = [
  // 0: Townhouse duplex facade vertical extension-pole roll with razor-sharp expansion-joint split
  { kind: 'photo', url: complexDuplexUrl, fx: 0.5, fy: 0.45, zoom: 1.02 },
  // 1: Strictly vertical upward roller pass alongside blue-taped charcoal aluminium window (zero bleed)
  { kind: 'photo', url: windowRollerUrl, fx: 0.52, fy: 0.46, zoom: 1.02 },
  // 2: Editorial Alabaster Card A (#Krugersdorp / Painting ↓)
  { kind: 'typeA' },
  // 3: Perpendicular 300mm airless roof spray split on Double Roman tiles (spotless facebrick chimney)
  { kind: 'photo', url: roofSprayUrl, fx: 0.5, fy: 0.48, zoom: 1.02 },
  // 4: Continuous overlapping cross-brushed cementitious rising-damp slurry over taped floor polythene
  { kind: 'photo', url: dampSlurryUrl, fx: 0.52, fy: 0.52, zoom: 1.02 },
  // 5: Strictly horizontal left-to-right 50mm sash brush cut-in along spotless white 75mm coved cornice
  { kind: 'photo', url: corniceCutInUrl, fx: 0.46, fy: 0.48, zoom: 1.02 },
  // 6: Horizontal with-grain amber exterior varnish on Meranti door with blue-taped handle & frame
  { kind: 'photo', url: merantiVarnishUrl, fx: 0.5, fy: 0.46, zoom: 1.02 },
  // 7: Editorial Alabaster Card B (HOMES · 076 471 9933)
  { kind: 'typeB' },
];

const photoCache = new Map<string, HTMLImageElement>();

function getPhoto(url: string): HTMLImageElement | null {
  let img = photoCache.get(url);
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    photoCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

// Warm up all 6 unique photos immediately
if (typeof window !== 'undefined') {
  for (const card of STACK_CARDS) {
    if (card.kind === 'photo') getPhoto(card.url);
  }
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number, x: number): number {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const xt = ((ax * t + bx) * t + cx) * t - x;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(dx) < 1e-6) break;
    t -= xt / dx;
  }
  t = clamp01(t);
  return ((ay * t + by) * t + cy) * t;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCoverPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  fx = 0.5,
  fy = 0.5,
  zoom = 1.0
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;
  const baseScale = Math.max(dw / iw, dh / ih);
  const scale = baseScale * zoom;
  const sw = iw * scale;
  const sh = ih * scale;
  const ox = dx + (dw - sw) * fx;
  const oy = dy + (dh - sh) * fy;
  ctx.drawImage(img, ox, oy, sw, sh);
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
  align: 'left' | 'right' = 'left'
) {
  if (!text) return;
  if (Math.abs(letterSpacing) < 0.05) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    return;
  }
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW =
    widths.reduce((sum, cw) => sum + cw, 0) + letterSpacing * Math.max(0, chars.length - 1);
  let cursor = align === 'right' ? x - totalW : x;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + letterSpacing;
  }
}

/**
 * Shared Swiss architectural typographic card layout (ZERO handwritten/script fonts).
 * Matches Krugersdorp Painting's warm gallery plaster + deep charcoal monochrome brand language.
 */
function drawSwissEditorialCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    bgHex: string;
    inkHex: string;
    topLeft: string;
    topRight: string;
    lines: string[];
    bottomLeft: string;
    bottomRight?: string;
  }
) {
  const bg = options.bgHex || '#F4F3EE';
  const ink = options.inkHex || '#111214';

  // 1. Matte warm gallery-plaster surface with subtle architectural top-light sheen
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const sheen = ctx.createLinearGradient(x, y, x, y + h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.32)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(1, 'rgba(17,18,20,0.045)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);

  const padX = w * 0.095;
  const padTop = h * 0.072;
  const padBot = h * 0.068;
  const innerW = w - padX * 2;

  const hasTop = Boolean(options.topLeft.trim() || options.topRight.trim());
  const hasBottom = Boolean(options.bottomLeft.trim() || (options.bottomRight && options.bottomRight.trim()));

  ctx.save();

  // 2. Optional architectural header bar (omitted when blank for pure minimalist cards)
  const metaSize = Math.max(9, Math.round(w * 0.036));
  let zoneTop = y + h * 0.14;
  if (hasTop) {
    ctx.font = `600 ${metaSize}px "DM Sans", "Plus Jakarta Sans", sans-serif`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.56;
    if (options.topLeft.trim()) {
      drawTrackedText(ctx, options.topLeft.trim().toUpperCase(), x + padX, y + padTop, metaSize * 0.1, 'left');
    }
    if (options.topRight.trim()) {
      drawTrackedText(
        ctx,
        options.topRight.trim().toUpperCase(),
        x + w - padX,
        y + padTop,
        metaSize * 0.1,
        'right'
      );
    }
    const topRuleY = y + padTop + metaSize * 1.9;
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = ink;
    ctx.fillRect(x + padX, topRuleY, innerW, Math.max(1, h * 0.002));
    zoneTop = topRuleY + h * 0.06;
  }

  // 3. Optional footer hairline + bottom strip (omitted when blank for pure minimalist cards)
  let zoneBot = y + h * 0.86;
  if (hasBottom) {
    const footerSize = Math.max(10, Math.round(w * 0.04));
    const phoneSize = Math.max(11, Math.round(w * 0.056));
    const botTextY = y + h - padBot;
    const botRuleY = botTextY - Math.max(footerSize, phoneSize) * 1.7;

    ctx.globalAlpha = 0.16;
    ctx.fillStyle = ink;
    ctx.fillRect(x + padX, botRuleY, innerW, Math.max(1, h * 0.002));

    if (options.bottomRight && options.bottomRight.trim()) {
      ctx.textBaseline = 'bottom';
      if (options.bottomLeft.trim()) {
        ctx.globalAlpha = 0.55;
        ctx.font = `600 ${Math.max(9, Math.round(w * 0.034))}px "DM Sans", "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = ink;
        drawTrackedText(
          ctx,
          options.bottomLeft.trim().toUpperCase(),
          x + padX,
          botTextY - phoneSize * 0.08,
          metaSize * 0.08,
          'left'
        );
      }

      ctx.globalAlpha = 1;
      ctx.font = `800 ${phoneSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = ink;
      ctx.textAlign = 'right';
      ctx.fillText(options.bottomRight.trim().toUpperCase(), x + w - padX, botTextY);
    } else if (options.bottomLeft.trim()) {
      ctx.textBaseline = 'bottom';
      ctx.globalAlpha = 0.66;
      ctx.font = `600 ${footerSize}px "DM Sans", "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = ink;
      drawTrackedText(
        ctx,
        options.bottomLeft.trim().toUpperCase(),
        x + padX,
        botTextY,
        footerSize * 0.09,
        'left'
      );
    }
    zoneBot = botRuleY - h * 0.075;
  }

  // 4. Oversized Swiss geometric sans headline (pure crisp centered block when minimal, flush-left with header/footer)
  const cleanLines = options.lines.map((l) => l.trim().toUpperCase()).filter(Boolean);
  if (cleanLines.length > 0) {
    const pureMinimal = !hasTop && !hasBottom;
    const zoneH = Math.max(40, zoneBot - zoneTop);

    ctx.font = `900 100px "Archivo", "Plus Jakarta Sans", sans-serif`;
    const maxRefW = Math.max(
      1,
      ...cleanLines.map((line) => ctx.measureText(line).width * 0.98)
    );
    const maxByWidth = ((pureMinimal ? w * 0.8 : innerW) / maxRefW) * 100;
    const lineStepRatio = 1.04;
    const maxByHeight = (zoneH * (pureMinimal ? 0.68 : 0.84)) / (cleanLines.length * lineStepRatio);
    const displaySize = Math.max(18, Math.min(w * (pureMinimal ? 0.22 : 0.195), maxByWidth, maxByHeight));
    const lineStep = displaySize * lineStepRatio;

    const totalTextH = cleanLines.length * lineStep - (lineStep - displaySize * 0.86);
    const startY = zoneTop + (zoneH - totalTextH) * 0.5;

    ctx.font = `900 ${Math.round(displaySize)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = ink;
    ctx.globalAlpha = 1;

    cleanLines.forEach((line, idx) => {
      const ly = startY + idx * lineStep;
      const tracking = -displaySize * 0.03;
      if (pureMinimal) {
        const chars = Array.from(line);
        const widths = chars.map((ch) => ctx.measureText(ch).width);
        const lineW =
          widths.reduce((sum, cw) => sum + cw, 0) + tracking * Math.max(0, chars.length - 1);
        drawTrackedText(ctx, line, x + (w - lineW) * 0.5, ly, tracking, 'left');
      } else {
        drawTrackedText(ctx, line, x + padX, ly, tracking, 'left');
      }
    });
  }

  ctx.restore();
}

function drawEditorialCardA(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  copy: KdpStackCustomCopy
) {
  const lines = [copy.cardALine1, copy.cardALine2, copy.cardALine3].filter((l) => l && l.trim());
  drawSwissEditorialCard(ctx, x, y, w, h, {
    bgHex: copy.cardBgHex || '#F4F3EE',
    inkHex: copy.inkHex || '#111214',
    topLeft: copy.cardATag || '',
    topRight: copy.cardATag?.trim() ? 'WEST RAND' : '',
    lines: lines.length > 0 ? lines : ['ZERO', 'SHORTCUTS'],
    bottomLeft: copy.cardAFooter || '',
  });
}

function drawEditorialCardB(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  copy: KdpStackCustomCopy
) {
  const lines = [copy.cardBLine1, copy.cardBLine2, copy.cardBLine3].filter((l) => l && l.trim());
  drawSwissEditorialCard(ctx, x, y, w, h, {
    bgHex: copy.cardBgHex || '#F4F3EE',
    inkHex: copy.inkHex || '#111214',
    topLeft: copy.cardBTag || '',
    topRight: copy.cardBTag?.trim() ? 'KRUGERSDORP' : '',
    lines: lines.length > 0 ? lines : ['DONE', 'RIGHT'],
    bottomLeft: copy.cardBCornerLabel?.trim() ? 'FREE SITE QUOTES' : '',
    bottomRight: copy.cardBCornerLabel || '',
  });
}

function renderCardStackCore(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  is4x5: boolean,
  layers: KdpStackLayerFlags,
  copy: KdpStackCustomCopy
) {
  // 1. Pure pitch-black editorial gallery canvas (#000000)
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  // 2. Compute smooth periodic stepped rolodex scroll position (8 cards × 1.50s = 12.00s)
  const t = ((timeSec % KDP_STACK_DURATION) + KDP_STACK_DURATION) % KDP_STACK_DURATION;
  const cardIdx = Math.floor(t / KDP_STACK_CARD_DUR);
  const localNorm = (t - cardIdx * KDP_STACK_CARD_DUR) / KDP_STACK_CARD_DUR;

  // Match exact reference cadence: 0.00–0.28 dwell → 0.28–0.84 snappy cubic-bezier upward roll → 0.84–1.00 settle
  let stepFrac = 0;
  if (localNorm > 0.28) {
    const u = clamp01((localNorm - 0.28) / 0.56);
    stepFrac = cubicBezier(0.74, 0.0, 0.22, 1.0, u);
  }
  const scrollPos = cardIdx + stepFrac;

  // 3. Ratio-native card geometry (zero cropping between 9:16 and 4:5!)
  const frontW = is4x5 ? w * 0.58 : w * 0.692;
  const frontH = is4x5 ? h * 0.515 : h * 0.46;
  const baseRadius = frontW * 0.048;
  const centerX = w * 0.5;
  const centerY = h * 0.5;
  const peekStep = is4x5 ? h * 0.044 : h * 0.039;

  // Build visible card instances with signed orbital distance d in [-N/2, +N/2)
  interface PlacedCard {
    idx: number;
    d: number;
    absD: number;
    scale: number;
    cw: number;
    ch: number;
    cx: number;
    cy: number;
    alpha: number;
    dim: number;
  }

  const placed: PlacedCard[] = [];
  const halfN = KDP_STACK_CARD_COUNT / 2;

  for (let i = 0; i < KDP_STACK_CARD_COUNT; i++) {
    const def = STACK_CARDS[i];
    if (!layers.typographyCards && (def.kind === 'typeA' || def.kind === 'typeB')) {
      continue;
    }

    let d = (i - scrollPos) % KDP_STACK_CARD_COUNT;
    if (d < -halfN) d += KDP_STACK_CARD_COUNT;
    if (d >= halfN) d -= KDP_STACK_CARD_COUNT;
    const absD = Math.abs(d);

    if (!layers.recessedStackTiers && absD > 0.55) continue;

    // Exact measured depth scale: 1.00 at d=0, ~0.916 at d=0.5, ~0.838 at d=1, ~0.703 at d=2, ~0.59 at d=3
    const scale = Math.pow(0.838, absD);
    const cw = frontW * scale;
    const ch = frontH * scale;

    // Compute Y offset so each recessed card protrudes cleanly by ~peekStep beyond the card in front of it!
    // Front half-height = frontH/2; card at d has half-height = ch/2.
    // Desired outer edge protrusion = |d| * peekStep (with gentle perspective compression at outer edges).
    const sign = d >= 0 ? 1 : -1;
    const edgeOut = Math.pow(absD, 0.94) * peekStep;
    const yOff = sign * (Math.max(0, (frontH - ch) * 0.5) + edgeOut);

    // Smooth opacity roll-off at the very back of the cylinder (absD > 3.35)
    let alpha = 1;
    if (absD > 3.35) {
      alpha = clamp01(1 - (absD - 3.35) / 0.65);
    }

    // Subtle progressive atmospheric darkening for recessed stack layers
    const dim = clamp01(absD * 0.085);

    placed.push({
      idx: i,
      d,
      absD,
      scale,
      cw,
      ch,
      cx: centerX,
      cy: centerY + yOff,
      alpha,
      dim,
    });
  }

  // Sort strictly back-to-front (largest absD drawn first, smallest absD / frontmost card drawn last!)
  placed.sort((a, b) => b.absD - a.absD);

  // 4. Render each stacked card in true Z-order
  for (const card of placed) {
    if (card.alpha <= 0.01) continue;
    const def = STACK_CARDS[card.idx];
    const x = card.cx - card.cw * 0.5;
    const y = card.cy - card.ch * 0.5;
    const r = baseRadius * card.scale;

    ctx.save();
    ctx.globalAlpha = card.alpha;

    // Soft cast depth shadow onto the cards behind it
    if (layers.depthShadows) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
      ctx.shadowBlur = Math.max(8, 30 * card.scale);
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = card.d * 3;
      ctx.fillStyle = '#0D0D0D';
      roundedRectPath(ctx, x, y, card.cw, card.ch, r);
      ctx.fill();
      ctx.restore();
    }

    // Clip to crisp rounded card silhouette
    roundedRectPath(ctx, x, y, card.cw, card.ch, r);
    ctx.clip();

    if (def.kind === 'photo') {
      const img = getPhoto(def.url);
      if (img) {
        // Gentle subtle focus breathing when card arrives at front
        const frontFocus = clamp01(1 - card.absD);
        const liveZoom = def.zoom + frontFocus * 0.025;
        drawCoverPhoto(ctx, img, x, y, card.cw, card.ch, def.fx, def.fy, liveZoom);
      } else {
        ctx.fillStyle = '#18181B';
        ctx.fillRect(x, y, card.cw, card.ch);
      }
    } else if (def.kind === 'typeA') {
      drawEditorialCardA(ctx, x, y, card.cw, card.ch, copy);
    } else {
      drawEditorialCardB(ctx, x, y, card.cw, card.ch, copy);
    }

    // Subtle depth darkening on recessed cards so the front card commands 100% focus
    if (layers.depthShadows && card.dim > 0.005) {
      ctx.fillStyle = `rgba(0, 0, 0, ${card.dim.toFixed(3)})`;
      ctx.fillRect(x, y, card.cw, card.ch);
    }

    ctx.restore();

    // Subtle 1px rim highlight on the frontmost card edge for tactile finish
    if (card.absD < 0.7) {
      ctx.save();
      ctx.globalAlpha = card.alpha * (1 - card.absD / 0.7) * 0.14;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      roundedRectPath(ctx, x + 0.5, y + 0.5, card.cw - 1, card.ch - 1, r);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 5. Subtle bottom-left brand signature (matching the reference's discreet studio mark)
  if (layers.cornerWatermark && copy.cornerWatermark.trim()) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    const wmSize = Math.round(Math.min(w, h) * 0.02);
    ctx.font = `600 ${wmSize}px "DM Sans", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(copy.cornerWatermark.trim(), w * 0.032, h - h * 0.018);
    ctx.restore();
  }
}

export function renderKdpStack9x16Frame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: KdpStackLayerFlags = DEFAULT_KDP_STACK_LAYERS,
  copy: KdpStackCustomCopy = DEFAULT_KDP_STACK_COPY
) {
  renderCardStackCore(ctx, width, height, timeSec, false, layers, copy);
}

export function renderKdpStack4x5Frame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: KdpStackLayerFlags = DEFAULT_KDP_STACK_LAYERS,
  copy: KdpStackCustomCopy = DEFAULT_KDP_STACK_COPY
) {
  renderCardStackCore(ctx, width, height, timeSec, true, layers, copy);
}
