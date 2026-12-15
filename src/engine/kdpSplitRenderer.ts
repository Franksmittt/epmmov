import exteriorHomeUrl from '../assets/images/kdp_real_exterior_home_1797105657186.jpg';
import roofCoatingUrl from '../assets/images/kdp_real_roof_split_1797105659168.jpg';
import rollerCraftUrl from '../assets/images/kdp_real_ladder_cutin_1797105664854.jpg';
import estateComplexUrl from '../assets/images/kdp_real_townhouse_crew_1797105657720.jpg';
import vacantNewbuildUrl from '../assets/images/kdp_real_vacant_interior_1797105662712.jpg';
import ibrWaterproofUrl from '../assets/images/kdp_real_pressure_wash_1797105662447.jpg';
import {
  DEFAULT_KDP_SPLIT_LAYERS,
  DEFAULT_KDP_SPLIT_PART1_COPY,
  DEFAULT_KDP_SPLIT_PART2_COPY,
  KDP_SPLIT_DURATION,
  KdpSplitCustomCopy,
  KdpSplitLayerFlags,
} from './kdpSplitTimeline';

type KdpPhotoKey =
  | 'exteriorHome'
  | 'roofCoating'
  | 'rollerCraft'
  | 'estateComplex'
  | 'vacantNewbuild'
  | 'ibrWaterproof';

const PHOTO_URLS: Record<KdpPhotoKey, string> = {
  exteriorHome: exteriorHomeUrl,
  roofCoating: roofCoatingUrl,
  rollerCraft: rollerCraftUrl,
  estateComplex: estateComplexUrl,
  vacantNewbuild: vacantNewbuildUrl,
  ibrWaterproof: ibrWaterproofUrl,
};

const photoCache: Partial<Record<KdpPhotoKey, HTMLImageElement>> = {};

function getPhoto(key: KdpPhotoKey): HTMLImageElement | null {
  let img = photoCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = PHOTO_URLS[key];
    photoCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

if (typeof Image !== 'undefined') {
  (Object.keys(PHOTO_URLS) as KdpPhotoKey[]).forEach((k) => getPhoto(k));
}

// ---------------------------------------------------------------------------
// SILKY AFTER-EFFECTS MOTION CURVES
// ---------------------------------------------------------------------------
function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutQuart(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 4);
}

function easeInOutQuint(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeOutBackSoft(x: number): number {
  const t = clamp01(x);
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// REFERENCE VIDEO MICRO-MOTIFS (EXACT VISUAL GRAMMAR)
// ---------------------------------------------------------------------------

// 1. Animated White Pill Toggle Switch (top-left or top-right of hero photo cards)
function drawToggleSwitch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  dotColor: string,
  slideP: number
): void {
  const tw = 58 * scale;
  const th = 28 * scale;
  const r = th * 0.5;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.22)';
  ctx.shadowBlur = 10 * scale;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  roundedRectPath(ctx, x, y, tw, th, r);
  ctx.fill();
  ctx.shadowBlur = 0;

  const p = easeInOutQuint(slideP);
  const dotR = th * 0.36;
  const dotX = lerp(x + r, x + tw - r, p);
  const dotY = y + th * 0.5;
  ctx.fillStyle = dotColor;
  ctx.beginPath();
  ctx.arc(dotX, dotY, dotR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// 2. Outlined Glass Pill Chips (bottom-left of hero photos: KRUGERSDORP | WEST RAND)
function drawOutlinePillChips(
  ctx: CanvasRenderingContext2D,
  startX: number,
  y: number,
  labels: string[],
  scale: number,
  revealP: number
): void {
  const p = easeOutQuart(revealP);
  if (p <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = p;
  const fontSize = Math.max(10, Math.round(11.5 * scale));
  ctx.font = `600 ${fontSize}px "Inter", "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  let cursorX = startX;
  const chipH = 28 * scale;
  const gap = 10 * scale;

  labels.forEach((rawLabel, idx) => {
    const label = rawLabel.toUpperCase();
    const tw = ctx.measureText(label).width;
    const chipW = tw + 26 * scale;
    const slideOffset = (1 - easeOutQuart(clamp01((revealP - idx * 0.14) / 0.72))) * 14 * scale;

    ctx.save();
    ctx.translate(0, slideOffset);
    ctx.fillStyle = 'rgba(18, 18, 22, 0.24)';
    roundedRectPath(ctx, cursorX, y - chipH * 0.5, chipW, chipH, chipH * 0.5);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.lineWidth = Math.max(1.2, 1.45 * scale);
    roundedRectPath(ctx, cursorX, y - chipH * 0.5, chipW, chipH, chipH * 0.5);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, cursorX + chipW * 0.5, y + 0.5 * scale);
    ctx.restore();

    cursorX += chipW + gap;
  });

  ctx.restore();
}

// 3. Crisp Geometric 45° Corner Arrow (↗ or ↘) matching exact stroke weight of reference
function drawDiagonalArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  dir: 'up-right' | 'down-right',
  revealP: number
): void {
  const p = easeOutQuart(revealP);
  if (p <= 0.01) return;
  const angle = dir === 'up-right' ? -Math.PI * 0.25 : Math.PI * 0.25;
  const shift = (1 - p) * -size * 0.65;

  ctx.save();
  ctx.globalAlpha = p;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.translate(shift, 0);

  const half = size * 0.44;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(4, size * 0.155);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  // Shaft
  ctx.beginPath();
  ctx.moveTo(-half, 0);
  ctx.lineTo(half * 0.85, 0);
  ctx.stroke();

  // Arrowhead chevron
  ctx.beginPath();
  ctx.moveTo(half * 0.16, -half * 0.68);
  ctx.lineTo(half * 0.9, 0);
  ctx.lineTo(half * 0.16, half * 0.68);
  ctx.stroke();

  ctx.restore();
}

// 4. White Rounded-Square Corner Icon Badge (bottom-right of color cards)
function drawCornerBadgeIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  accentHex: string,
  iconType: 'heart' | 'shield' | 'roller' | 'spark',
  revealP: number
): void {
  const s = easeOutBackSoft(revealP);
  if (s <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  const half = size * 0.5;
  ctx.fillStyle = '#FFFFFF';
  roundedRectPath(ctx, -half, -half, size, size, size * 0.24);
  ctx.fill();

  ctx.fillStyle = accentHex;
  ctx.strokeStyle = accentHex;

  if (iconType === 'heart') {
    const r = size * 0.24;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.92);
    ctx.bezierCurveTo(-r * 1.35, r * 0.15, -r * 1.28, -r * 0.95, -r * 0.48, -r * 0.88);
    ctx.bezierCurveTo(-r * 0.1, -r * 0.85, 0, -r * 0.42, 0, -r * 0.42);
    ctx.bezierCurveTo(0, -r * 0.42, r * 0.1, -r * 0.85, r * 0.48, -r * 0.88);
    ctx.bezierCurveTo(r * 1.28, -r * 0.95, r * 1.35, r * 0.15, 0, r * 0.92);
    ctx.closePath();
    ctx.fill();
  } else if (iconType === 'shield') {
    const r = size * 0.26;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.85, -r * 0.62);
    ctx.lineTo(r * 0.72, r * 0.24);
    ctx.quadraticCurveTo(0, r * 0.95, 0, r * 1.02);
    ctx.quadraticCurveTo(0, r * 0.95, -r * 0.72, r * 0.24);
    ctx.lineTo(-r * 0.85, -r * 0.62);
    ctx.closePath();
    ctx.fill();
  } else if (iconType === 'roller') {
    const r = size * 0.24;
    roundedRectPath(ctx, -r * 1.0, -r * 0.92, r * 1.75, r * 0.72, r * 0.2);
    ctx.fill();
    ctx.lineWidth = Math.max(2, size * 0.065);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.75, -r * 0.56);
    ctx.lineTo(r * 1.0, -r * 0.56);
    ctx.lineTo(r * 1.0, -r * 0.02);
    ctx.lineTo(0, r * 0.15);
    ctx.lineTo(0, r * 0.95);
    ctx.stroke();
  } else {
    const r = size * 0.28;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.36;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// BENTO CARD PRIMITIVES (PHOTO CARD + SOLID COLOR TYPOGRAPHY CARD)
// ---------------------------------------------------------------------------
interface PhotoCardOptions {
  photoKey: KdpPhotoKey;
  radius: number;
  zoom?: number;
  panX?: number;
  panY?: number;
  toggle?: { pos: 'tl' | 'tr'; dotColor: string; slideP: number };
  pills?: { labels: string[]; revealP: number };
  arrow?: { dir: 'up-right' | 'down-right'; revealP: number };
  layers: KdpSplitLayerFlags;
  scaleUnit: number;
}

function drawPhotoCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: PhotoCardOptions
): void {
  if (w <= 4 || h <= 4) return;
  const { radius, zoom = 1.05, panX = 0, panY = 0, layers, scaleUnit } = opts;

  ctx.save();
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  // Clean fallback slate fill while image loads
  ctx.fillStyle = '#2B2C30';
  ctx.fillRect(x, y, w, h);

  const img = getPhoto(opts.photoKey);
  if (layers.photography && img) {
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    const drawW = (ir > cr ? h * ir : w) * zoom;
    const drawH = (ir > cr ? h : w / ir) * zoom;
    const dx = x + (w - drawW) * 0.5 + panX;
    const dy = y + (h - drawH) * 0.5 + panY;
    ctx.drawImage(img, dx, dy, drawW, drawH);

    if (layers.subtleMotionGrade) {
      // Gentle bright editorial depth gradient so white pills & arrows always stay crisp
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, 'rgba(12, 14, 18, 0.14)');
      grad.addColorStop(0.5, 'rgba(12, 14, 18, 0.02)');
      grad.addColorStop(1, 'rgba(12, 14, 18, 0.30)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
    }
  }

  if (layers.uiAccents) {
    const pad = Math.min(28 * scaleUnit, Math.min(w, h) * 0.14);

    if (opts.toggle && w > 120 * scaleUnit && h > 90 * scaleUnit) {
      const tw = 58 * scaleUnit;
      const tx = opts.toggle.pos === 'tl' ? x + pad : x + w - pad - tw;
      const ty = y + pad;
      drawToggleSwitch(ctx, tx, ty, scaleUnit, opts.toggle.dotColor, opts.toggle.slideP);
    }

    if (opts.pills && w > 220 * scaleUnit && h > 110 * scaleUnit) {
      drawOutlinePillChips(ctx, x + pad, y + h - pad - 10 * scaleUnit, opts.pills.labels, scaleUnit, opts.pills.revealP);
    }

    if (opts.arrow && w > 120 * scaleUnit && h > 110 * scaleUnit) {
      const arrowSize = Math.min(54 * scaleUnit, Math.min(w, h) * 0.24);
      const ax = x + w - pad - arrowSize * 0.48;
      const ay =
        opts.arrow.dir === 'up-right'
          ? y + pad + arrowSize * 0.48
          : y + h - pad - arrowSize * 0.48;
      drawDiagonalArrow(ctx, ax, ay, arrowSize, opts.arrow.dir, opts.arrow.revealP);
    }
  }

  ctx.restore();
}

interface ColorCardOptions {
  bgHex: string;
  radius: number;
  line1: string;
  line2?: string;
  subtitle?: string;
  align?: 'left' | 'center';
  line2Alpha?: number;
  revealP: number;
  badge?: { icon: 'heart' | 'shield' | 'roller' | 'spark'; pos?: 'br' | 'tr' };
  layers: KdpSplitLayerFlags;
  scaleUnit: number;
}

function drawColorCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: ColorCardOptions
): void {
  if (w <= 4 || h <= 4 || !opts.layers.colorBlocksAndTypography) return;
  const { bgHex, radius, line1, line2, subtitle, align = 'left', line2Alpha = 0.62, revealP, scaleUnit } = opts;

  ctx.save();
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  ctx.fillStyle = bgHex;
  ctx.fillRect(x, y, w, h);

  // Subtle modern matte sheen
  const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.06)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);

  const p = easeOutQuart(revealP);
  const padX = Math.min(36 * scaleUnit, w * 0.1);
  const availW = Math.max(40, w - padX * 2 - (opts.badge && align === 'left' ? 42 * scaleUnit : 0));

  // Scale headline smoothly to card size
  const baseFont =
    align === 'center' && !line2
      ? Math.min(34 * scaleUnit, h * 0.24, w * 0.16)
      : Math.min(44 * scaleUnit, h * 0.19, w * 0.115);
  const fontSize = Math.max(14, Math.round(baseFont));

  ctx.textBaseline = 'middle';
  ctx.textAlign = align;

  const textX = align === 'center' ? x + w * 0.5 : x + padX;
  const hasL2 = Boolean(line2 && line2.trim().length > 0);
  const hasSub = Boolean(subtitle && subtitle.trim().length > 0);

  const lineGap = fontSize * 1.06;
  const totalTextH =
    fontSize + (hasL2 ? lineGap : 0) + (hasSub ? fontSize * 0.62 : 0);
  let curY = y + h * 0.5 - totalTextH * 0.5 + fontSize * 0.48;

  // Masked upward typography reveal matching the Envato After Effects preset!
  const slide1 = (1 - p) * fontSize * 0.55;
  ctx.save();
  ctx.globalAlpha = p;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${fontSize}px "Archivo", "Syne", "Inter", sans-serif`;
  ctx.fillText(line1, textX, curY + slide1, availW);
  ctx.restore();

  if (hasL2 && line2) {
    curY += lineGap;
    const p2 = easeOutQuart(clamp01((revealP - 0.12) / 0.82));
    const slide2 = (1 - p2) * fontSize * 0.55;
    ctx.save();
    ctx.globalAlpha = p2 * line2Alpha;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${fontSize}px "Archivo", "Syne", "Inter", sans-serif`;
    ctx.fillText(line2, textX, curY + slide2, availW);
    ctx.restore();
  }

  if (hasSub && subtitle) {
    curY += fontSize * 0.72;
    const p3 = easeOutQuart(clamp01((revealP - 0.24) / 0.76));
    const subSize = Math.max(9.5, Math.round(fontSize * 0.3));
    ctx.save();
    ctx.globalAlpha = p3 * 0.9;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${subSize}px "Inter", "JetBrains Mono", sans-serif`;
    ctx.fillText(subtitle.toUpperCase(), textX, curY + (1 - p3) * 10 * scaleUnit, availW);
    ctx.restore();
  }

  if (opts.badge && opts.layers.uiAccents && w > 120 * scaleUnit && h > 95 * scaleUnit) {
    const bSize = Math.min(44 * scaleUnit, Math.min(w, h) * 0.24);
    const bPad = Math.min(24 * scaleUnit, Math.min(w, h) * 0.12);
    const bx = x + w - bPad - bSize * 0.5;
    const by =
      opts.badge.pos === 'tr' ? y + bPad + bSize * 0.5 : y + h - bPad - bSize * 0.5;
    drawCornerBadgeIcon(ctx, bx, by, bSize, bgHex, opts.badge.icon, clamp01((revealP - 0.18) / 0.7));
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE LAYOUT RENDERERS FOR STUDY 62 (PART 1: ROOF & EXTERIOR)
// ---------------------------------------------------------------------------
function drawPart1Scene1(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Stage 1: Full photo -> Bottom photo slides UP compressing top photo (0.45s - 1.15s)
  const splitV = easeInOutQuint(clamp01((localT - 0.45) / 0.68));
  // Stage 2: Coral Pink card slides IN from right compressing bottom photo (1.28s - 1.92s)
  const splitH = easeInOutQuint(clamp01((localT - 1.28) / 0.62));

  const topH = lerp(innerH, (innerH - gap) * 0.5, splitV);
  const botY = oy + pad + topH + gap * splitV;
  const botH = Math.max(0, oy + H - pad - botY);

  // Top Wide Hero Photo (Sunlit Krugersdorp Home Exterior)
  drawPhotoCard(ctx, ox + pad, oy + pad, innerW, topH, {
    photoKey: 'exteriorHome',
    radius: rad,
    zoom: 1.03 + localT * 0.025,
    panY: -localT * 4 * s,
    toggle: { pos: 'tl', dotColor: copy.accentPinkHex, slideP: clamp01((localT - 0.15) / 0.7) },
    pills: { labels: [copy.pillTag1, copy.pillTag2], revealP: clamp01((localT - 0.1) / 0.55) },
    layers,
    scaleUnit: s,
  });

  // Bottom Row: Roof Coating Photo + Sliding Coral Brand Card
  if (botH > 4) {
    const cardTargetW = innerW * 0.34;
    const cardW = cardTargetW * splitH;
    const leftPhotoW = innerW - (cardW > 1 ? cardW + gap * splitH : 0);

    drawPhotoCard(ctx, ox + pad, botY, leftPhotoW, botH, {
      photoKey: 'roofCoating',
      radius: rad,
      zoom: 1.06 + localT * 0.02,
      arrow: { dir: 'up-right', revealP: clamp01((localT - 0.78) / 0.5) },
      layers,
      scaleUnit: s,
    });

    if (cardW > 4) {
      drawColorCard(ctx, ox + pad + leftPhotoW + gap * splitH, botY, cardW, botH, {
        bgHex: copy.accentPinkHex,
        radius: rad,
        line1: copy.brandLine1,
        line2: copy.brandLine2,
        line2Alpha: 0.62,
        revealP: clamp01((localT - 1.45) / 0.55),
        badge: { icon: 'roller', pos: 'br' },
        layers,
        scaleUnit: s,
      });
    }
  }
}

function drawPart1Scene2(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Right vertical column slides in compressing left stack (0.55s - 1.25s)
  const rightIn = easeInOutQuint(clamp01((localT - 0.55) / 0.68));
  // Indigo UV-Rated pill card drops down from top-right (1.38s - 1.98s)
  const topRightDrop = easeInOutQuint(clamp01((localT - 1.38) / 0.58));

  const rightTargetW = innerW * 0.34;
  const rightW = rightTargetW * rightIn;
  const leftW = innerW - (rightW > 1 ? rightW + gap * rightIn : 0);
  const topH = (innerH - gap) * 0.48;
  const botH = innerH - gap - topH;

  // Left Top: IBR Waterproofed Roof Photo
  drawPhotoCard(ctx, ox + pad, oy + pad, leftW, topH, {
    photoKey: 'ibrWaterproof',
    radius: rad,
    zoom: 1.04 + localT * 0.025,
    toggle: { pos: 'tr', dotColor: copy.accentPinkHex, slideP: clamp01((localT - 0.2) / 0.65) },
    layers,
    scaleUnit: s,
  });

  // Left Bottom: Mint EXTERIOR & ROOF COATING Card
  drawColorCard(ctx, ox + pad, oy + pad + topH + gap, leftW, botH, {
    bgHex: copy.accentMintHex,
    radius: rad,
    line1: copy.heroTitle1,
    line2: copy.heroTitle2,
    subtitle: copy.heroSubtitle,
    line2Alpha: 0.92,
    revealP: clamp01((localT - 0.15) / 0.62),
    badge: { icon: 'shield', pos: 'br' },
    layers,
    scaleUnit: s,
  });

  // Right Column: Indigo Badge dropping above Roller Craft Photo
  if (rightW > 4) {
    const rx = ox + pad + leftW + gap * rightIn;
    const badgeTargetH = innerH * 0.24;
    const badgeH = badgeTargetH * topRightDrop;
    const photoY = oy + pad + (badgeH > 1 ? badgeH + gap * topRightDrop : 0);
    const photoH = Math.max(0, oy + H - pad - photoY);

    if (badgeH > 4) {
      drawColorCard(ctx, rx, oy + pad, rightW, badgeH, {
        bgHex: copy.accentIndigoHex,
        radius: rad,
        line1: copy.badgeTop,
        align: 'center',
        revealP: clamp01((localT - 1.55) / 0.5),
        layers,
        scaleUnit: s,
      });
    }

    drawPhotoCard(ctx, rx, photoY, rightW, photoH, {
      photoKey: 'rollerCraft',
      radius: rad,
      zoom: 1.05 + localT * 0.02,
      layers,
      scaleUnit: s,
    });
  }
}

function drawPart1Scene3(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;
  const colW = (innerW - gap * 2) / 3;

  // Staggered column entry + opposing vertical color card pushes!
  const dropCol1 = easeInOutQuint(clamp01((localT - 0.58) / 0.62));
  const riseCol2 = easeInOutQuint(clamp01((localT - 0.85) / 0.62));

  // Column 1: Coral "Prep & Seal" drops down compressing Roller Craft photo
  const c1x = ox + pad;
  const c1CardH = innerH * 0.29 * dropCol1;
  const c1PhotoY = oy + pad + (c1CardH > 1 ? c1CardH + gap * dropCol1 : 0);
  const c1PhotoH = oy + H - pad - c1PhotoY;

  if (c1CardH > 4) {
    drawColorCard(ctx, c1x, oy + pad, colW, c1CardH, {
      bgHex: copy.accentPinkHex,
      radius: rad,
      line1: copy.badgeMid1,
      align: 'center',
      revealP: clamp01((localT - 0.72) / 0.48),
      layers,
      scaleUnit: s,
    });
  }
  drawPhotoCard(ctx, c1x, c1PhotoY, colW, c1PhotoH, {
    photoKey: 'rollerCraft',
    radius: rad,
    zoom: 1.06 + localT * 0.022,
    layers,
    scaleUnit: s,
  });

  // Column 2: Roof Coating photo compressed from bottom by Indigo "Built to Last"
  const c2x = c1x + colW + gap;
  const c2CardH = innerH * 0.29 * riseCol2;
  const c2PhotoH = innerH - (c2CardH > 1 ? c2CardH + gap * riseCol2 : 0);

  drawPhotoCard(ctx, c2x, oy + pad, colW, c2PhotoH, {
    photoKey: 'roofCoating',
    radius: rad,
    zoom: 1.08 + localT * 0.02,
    layers,
    scaleUnit: s,
  });
  if (c2CardH > 4) {
    drawColorCard(ctx, c2x, oy + pad + c2PhotoH + gap * riseCol2, colW, c2CardH, {
      bgHex: copy.accentIndigoHex,
      radius: rad,
      line1: copy.badgeMid2,
      align: 'center',
      revealP: clamp01((localT - 1.0) / 0.48),
      layers,
      scaleUnit: s,
    });
  }

  // Column 3: Tall Sunlit Exterior Home Photo with bold ↘ arrow
  const c3x = c2x + colW + gap;
  drawPhotoCard(ctx, c3x, oy + pad, colW, innerH, {
    photoKey: 'exteriorHome',
    radius: rad,
    zoom: 1.05 + localT * 0.025,
    arrow: { dir: 'down-right', revealP: clamp01((localT - 0.35) / 0.55) },
    layers,
    scaleUnit: s,
  });
}

function drawPart1Scene4(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Starts as full sunlit Hero Photo (0.0 - 0.9s), then morphs smoothly into 2x2 Asymmetric Bento!
  const bentoP = easeInOutQuint(clamp01((localT - 0.85) / 0.72));
  const pinkIn = easeInOutQuint(clamp01((localT - 1.55) / 0.62));

  const leftW = lerp(innerW, (innerW - gap) * 0.48, bentoP);
  const rightW = Math.max(0, innerW - leftW - gap * bentoP);
  const mintH = lerp(0, (innerH - gap) * 0.48, bentoP);
  const leftPhotoY = oy + pad + (mintH > 1 ? mintH + gap * bentoP : 0);
  const leftPhotoH = oy + H - pad - leftPhotoY;

  // Top-Left Mint Service Card
  if (mintH > 4) {
    drawColorCard(ctx, ox + pad, oy + pad, leftW, mintH, {
      bgHex: copy.accentMintHex,
      radius: rad,
      line1: copy.gridTitle1,
      line2: copy.gridTitle2,
      subtitle: 'HIGHVELD WEATHER SHIELD',
      line2Alpha: 0.92,
      revealP: clamp01((localT - 1.15) / 0.55),
      badge: { icon: 'shield', pos: 'tr' },
      layers,
      scaleUnit: s,
    });
  }

  // Bottom-Left (starts full-bleed hero!) Sunlit Exterior Photo
  drawPhotoCard(ctx, ox + pad, leftPhotoY, leftW, leftPhotoH, {
    photoKey: 'exteriorHome',
    radius: rad,
    zoom: 1.04 + localT * 0.02,
    toggle: { pos: 'tr', dotColor: copy.accentPinkHex, slideP: clamp01((localT - 0.2) / 0.6) },
    pills: { labels: ['NOORDHEUWEL', 'RANGEVIEW'], revealP: clamp01((localT - 0.15) / 0.5) },
    layers,
    scaleUnit: s,
  });

  // Right Column: Roof Photo + IBR Photo + Coral Direct Owner Supervision Card
  if (rightW > 4) {
    const rx = ox + pad + leftW + gap * bentoP;
    const pinkH = (innerH - gap) * 0.42 * pinkIn;
    const topRightPhotoH = innerH - (pinkH > 1 ? pinkH + gap * pinkIn : 0);

    drawPhotoCard(ctx, rx, oy + pad, rightW, topRightPhotoH, {
      photoKey: 'roofCoating',
      radius: rad,
      zoom: 1.06 + localT * 0.02,
      layers,
      scaleUnit: s,
    });

    if (pinkH > 4) {
      drawColorCard(ctx, rx, oy + pad + topRightPhotoH + gap * pinkIn, rightW, pinkH, {
        bgHex: copy.accentPinkHex,
        radius: rad,
        line1: 'OWNER',
        line2: 'SUPERVISED',
        subtitle: copy.gridSub,
        line2Alpha: 0.85,
        revealP: clamp01((localT - 1.75) / 0.55),
        layers,
        scaleUnit: s,
      });
    }
  }
}

function drawSignatureOutroScene(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy,
  leftPhotoKey: KdpPhotoKey,
  topRightPhotoKey: KdpPhotoKey,
  leftTopL1: string,
  leftTopL2: string
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  const leftW = (innerW - gap) * 0.255;
  const rightW = innerW - gap - leftW;
  const leftTopH = (innerH - gap) * 0.48;
  const leftBotH = innerH - gap - leftTopH;

  // Right bottom Indigo CTA card slides up compressing top-right hero photo (0.45s - 1.15s)
  const ctaRise = easeInOutQuint(clamp01((localT - 0.35) / 0.65));
  const ctaH = (innerH - gap) * 0.47 * ctaRise;
  const rightTopH = innerH - (ctaH > 1 ? ctaH + gap * ctaRise : 0);

  // Left Top Coral Card
  drawColorCard(ctx, ox + pad, oy + pad, leftW, leftTopH, {
    bgHex: copy.accentPinkHex,
    radius: rad,
    line1: leftTopL1,
    line2: leftTopL2,
    align: 'center',
    line2Alpha: 0.94,
    revealP: clamp01((localT - 0.1) / 0.55),
    layers,
    scaleUnit: s,
  });

  // Left Bottom Photo
  drawPhotoCard(ctx, ox + pad, oy + pad + leftTopH + gap, leftW, leftBotH, {
    photoKey: leftPhotoKey,
    radius: rad,
    zoom: 1.05 + localT * 0.018,
    layers,
    scaleUnit: s,
  });

  // Right Top Wide Photo with ↗ arrow + phone & website chips
  const rx = ox + pad + leftW + gap;
  drawPhotoCard(ctx, rx, oy + pad, rightW, rightTopH, {
    photoKey: topRightPhotoKey,
    radius: rad,
    zoom: 1.04 + localT * 0.02,
    arrow: { dir: 'up-right', revealP: clamp01((localT - 0.25) / 0.52) },
    pills: { labels: [copy.phoneNumber, copy.website], revealP: clamp01((localT - 0.25) / 0.55) },
    layers,
    scaleUnit: s,
  });

  // Right Bottom Wide Indigo CTA Card ("FREE SITE QUOTES" / "BOOK A SITE VISIT TODAY")
  if (ctaH > 4) {
    drawColorCard(ctx, rx, oy + pad + rightTopH + gap * ctaRise, rightW, ctaH, {
      bgHex: copy.accentIndigoHex,
      radius: rad,
      line1: copy.ctaTitle1,
      line2: copy.ctaTitle2,
      subtitle: copy.ctaSub,
      line2Alpha: 0.95,
      revealP: clamp01((localT - 0.58) / 0.58),
      badge: { icon: 'heart', pos: 'br' },
      layers,
      scaleUnit: s,
    });
  }
}

// ---------------------------------------------------------------------------
// SCENE LAYOUT RENDERERS FOR STUDY 63 (PART 2: ESTATES & VACANT NEW BUILDS)
// ---------------------------------------------------------------------------
function drawPart2Scene1(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Mirrors 0:12 of reference: Left large hero photo + Right top Coral Card + Right bottom Photo w/ ↘ arrow!
  const splitIn = easeInOutQuint(clamp01((localT - 0.22) / 0.65));
  const leftW = lerp(innerW, (innerW - gap) * 0.49, splitIn);
  const rightW = Math.max(0, innerW - leftW - gap * splitIn);
  const rightTopH = (innerH - gap) * 0.36;
  const rightBotH = innerH - gap - rightTopH;

  drawPhotoCard(ctx, ox + pad, oy + pad, leftW, innerH, {
    photoKey: 'estateComplex',
    radius: rad,
    zoom: 1.04 + localT * 0.025,
    pills: { labels: [copy.pillTag1, copy.pillTag2], revealP: clamp01((localT - 0.12) / 0.52) },
    layers,
    scaleUnit: s,
  });

  if (rightW > 4) {
    const rx = ox + pad + leftW + gap * splitIn;
    drawColorCard(ctx, rx, oy + pad, rightW, rightTopH, {
      bgHex: copy.accentPinkHex,
      radius: rad,
      line1: copy.brandLine1,
      line2: copy.brandLine2,
      subtitle: 'BODY CORPORATES · HOAS · WEST RAND',
      line2Alpha: 0.9,
      revealP: clamp01((localT - 0.45) / 0.55),
      layers,
      scaleUnit: s,
    });

    drawPhotoCard(ctx, rx, oy + pad + rightTopH + gap, rightW, rightBotH, {
      photoKey: 'exteriorHome',
      radius: rad,
      zoom: 1.06 + localT * 0.022,
      arrow: { dir: 'down-right', revealP: clamp01((localT - 0.62) / 0.52) },
      layers,
      scaleUnit: s,
    });
  }
}

function drawPart2Scene2(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;
  const rowH = (innerH - gap) * 0.5;

  // Mirrors 0:13–0:15: Opposing dual-row conveyor glide!
  const slideTop = easeInOutQuint(clamp01(localT / 0.82));
  const slideBot = easeInOutQuint(clamp01((localT - 0.12) / 0.82));

  const blockW = innerW * 0.255;
  const photoW = innerW - gap - blockW;

  // Row 1 glides in from left: Indigo "Phased" + Estate Complex photo
  const r1Offset = lerp(-W * 0.22, 0, slideTop);
  drawColorCard(ctx, ox + pad + r1Offset, oy + pad, blockW, rowH, {
    bgHex: copy.accentIndigoHex,
    radius: rad,
    line1: copy.badgeTop,
    align: 'center',
    revealP: clamp01((localT - 0.25) / 0.55),
    layers,
    scaleUnit: s,
  });
  drawPhotoCard(ctx, ox + pad + blockW + gap + r1Offset, oy + pad, photoW, rowH, {
    photoKey: 'estateComplex',
    radius: rad,
    zoom: 1.05 + localT * 0.02,
    pills: { labels: ['AVIANTO ESTATE', 'CHANCLIFF'], revealP: clamp01((localT - 0.35) / 0.52) },
    layers,
    scaleUnit: s,
  });

  // Row 2 glides in from right: Vacant New Build photo + Mint "Vacant Units"
  const r2Y = oy + pad + rowH + gap;
  const r2Offset = lerp(W * 0.22, 0, slideBot);
  drawPhotoCard(ctx, ox + pad + r2Offset, r2Y, photoW, rowH, {
    photoKey: 'vacantNewbuild',
    radius: rad,
    zoom: 1.04 + localT * 0.022,
    toggle: { pos: 'tl', dotColor: copy.accentPinkHex, slideP: clamp01((localT - 0.3) / 0.65) },
    layers,
    scaleUnit: s,
  });
  drawColorCard(ctx, ox + pad + photoW + gap + r2Offset, r2Y, blockW, rowH, {
    bgHex: copy.accentMintHex,
    radius: rad,
    line1: 'Vacant',
    line2: 'Units',
    align: 'center',
    line2Alpha: 0.94,
    revealP: clamp01((localT - 0.4) / 0.55),
    layers,
    scaleUnit: s,
  });
}

function drawPart2Scene3(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Mirrors 0:16 of reference: Top wide banner w/ ↗ arrow & pill chip + Bottom left photo + Bottom right Coral card w/ squircle!
  const splitV = easeInOutQuint(clamp01(localT / 0.62));
  const coralW = (innerW - gap) * 0.54;
  const botLeftW = innerW - gap - coralW;
  const topH = (innerH - gap) * 0.49;
  const botH = innerH - gap - topH;

  drawPhotoCard(ctx, ox + pad, oy + pad, innerW, topH, {
    photoKey: 'ibrWaterproof',
    radius: rad,
    zoom: 1.05 + localT * 0.02,
    arrow: { dir: 'up-right', revealP: clamp01((localT - 0.25) / 0.52) },
    pills: { labels: ['KRUGERSDORP PAINTING'], revealP: clamp01((localT - 0.2) / 0.52) },
    layers,
    scaleUnit: s,
  });

  const botY = oy + pad + topH + gap + (1 - splitV) * 40 * s;
  drawPhotoCard(ctx, ox + pad, botY, botLeftW, botH, {
    photoKey: 'vacantNewbuild',
    radius: rad,
    zoom: 1.06 + localT * 0.022,
    layers,
    scaleUnit: s,
  });

  drawColorCard(ctx, ox + pad + botLeftW + gap, botY, coralW, botH, {
    bgHex: copy.accentPinkHex,
    radius: rad,
    line1: copy.heroTitle1,
    line2: copy.heroTitle2,
    subtitle: copy.heroSubtitle,
    line2Alpha: 0.92,
    revealP: clamp01((localT - 0.35) / 0.58),
    badge: { icon: 'spark', pos: 'tr' },
    layers,
    scaleUnit: s,
  });
}

function drawPart2Scene4(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 1280, H / 720);
  const pad = 28 * s;
  const gap = 18 * s;
  const rad = 24 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Mirrors 0:18–0:19 of reference: Iconic 5-Panel Gallery (Centerpiece Hero flanked by 2 stacked side columns!)
  const wingsP = easeInOutQuint(clamp01((localT - 0.22) / 0.68));
  const sideW = innerW * 0.245 * wingsP;
  const centerW = innerW - (sideW > 1 ? sideW * 2 + gap * 2 * wingsP : 0);
  const centerX = ox + pad + (sideW > 1 ? sideW + gap * wingsP : 0);
  const halfH = (innerH - gap) * 0.5;

  // Centerpiece Vacant New Build Interior
  drawPhotoCard(ctx, centerX, oy + pad, centerW, innerH, {
    photoKey: 'vacantNewbuild',
    radius: rad,
    zoom: 1.04 + localT * 0.025,
    layers,
    scaleUnit: s,
  });

  if (sideW > 4) {
    // Left Column: Top Roller Craft Photo + Bottom Mint "Clean Finish"
    drawPhotoCard(ctx, ox + pad, oy + pad, sideW, halfH, {
      photoKey: 'rollerCraft',
      radius: rad,
      zoom: 1.08 + localT * 0.02,
      layers,
      scaleUnit: s,
    });
    drawColorCard(ctx, ox + pad, oy + pad + halfH + gap, sideW, halfH, {
      bgHex: copy.accentMintHex,
      radius: rad,
      line1: copy.badgeMid1,
      align: 'center',
      revealP: clamp01((localT - 0.48) / 0.52),
      layers,
      scaleUnit: s,
    });

    // Right Column: Top Coral "On Schedule" + Bottom Exterior Home Photo
    const rx = centerX + centerW + gap * wingsP;
    drawColorCard(ctx, rx, oy + pad, sideW, halfH, {
      bgHex: copy.accentPinkHex,
      radius: rad,
      line1: copy.badgeMid2,
      align: 'center',
      revealP: clamp01((localT - 0.58) / 0.52),
      layers,
      scaleUnit: s,
    });
    drawPhotoCard(ctx, rx, oy + pad + halfH + gap, sideW, halfH, {
      photoKey: 'exteriorHome',
      radius: rad,
      zoom: 1.07 + localT * 0.02,
      layers,
      scaleUnit: s,
    });
  }
}

// ---------------------------------------------------------------------------
// CONVEYOR TRANSITION HELPER (SILKY HORIZONTAL / VERTICAL CAMERA GLIDE!)
// ---------------------------------------------------------------------------
function renderSceneWithTransition(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  cuts: { start: number; end: number; dir: 'left' | 'up'; draw: (ox: number, oy: number, lt: number) => void }[]
): void {
  const transDur = 0.58;

  for (let i = 0; i < cuts.length; i++) {
    const c = cuts[i];
    if (t >= c.start && t < c.end) {
      const localT = t - c.start;
      // Smoothly glide OUT previous scene while gliding IN current scene during first 0.58s!
      if (i > 0 && localT < transDur) {
        const prev = cuts[i - 1];
        const p = easeInOutQuint(localT / transDur);
        const dx = c.dir === 'left' ? -w * p : 0;
        const dy = c.dir === 'up' ? -h * p : 0;
        prev.draw(dx, dy, prev.end - prev.start);
        c.draw(dx + (c.dir === 'left' ? w : 0), dy + (c.dir === 'up' ? h : 0), localT);
      } else {
        c.draw(0, 0, localT);
      }
      return;
    }
  }
}

// ---------------------------------------------------------------------------
// PUBLIC RENDERERS: STUDY 62 (PART 1) & STUDY 63 (PART 2)
// ---------------------------------------------------------------------------
export function renderKdpSplitPart1Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpSplitLayerFlags = DEFAULT_KDP_SPLIT_LAYERS,
  copy: KdpSplitCustomCopy = DEFAULT_KDP_SPLIT_PART1_COPY
): void {
  const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;

  ctx.save();
  ctx.fillStyle = copy.bgHex || '#1E1E20';
  ctx.fillRect(0, 0, w, h);

  renderSceneWithTransition(ctx, w, h, t, [
    {
      start: 0.0,
      end: 2.7,
      dir: 'left',
      draw: (ox, oy, lt) => drawPart1Scene1(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 2.7,
      end: 5.6,
      dir: 'left',
      draw: (ox, oy, lt) => drawPart1Scene2(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 5.6,
      end: 8.3,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart1Scene3(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 8.3,
      end: 11.8,
      dir: 'left',
      draw: (ox, oy, lt) => drawPart1Scene4(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 11.8,
      end: KDP_SPLIT_DURATION + 0.01,
      dir: 'left',
      draw: (ox, oy, lt) =>
        drawSignatureOutroScene(
          ctx,
          ox,
          oy,
          w,
          h,
          lt,
          layers,
          copy,
          'rollerCraft',
          'exteriorHome',
          'KRUGERSDORP',
          'PAINTING'
        ),
    },
  ]);

  ctx.restore();
}

export function renderKdpSplitPart2Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpSplitLayerFlags = DEFAULT_KDP_SPLIT_LAYERS,
  copy: KdpSplitCustomCopy = DEFAULT_KDP_SPLIT_PART2_COPY
): void {
  const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;

  ctx.save();
  ctx.fillStyle = copy.bgHex || '#1E1E20';
  ctx.fillRect(0, 0, w, h);

  renderSceneWithTransition(ctx, w, h, t, [
    {
      start: 0.0,
      end: 2.8,
      dir: 'left',
      draw: (ox, oy, lt) => drawPart2Scene1(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 2.8,
      end: 5.6,
      dir: 'left',
      draw: (ox, oy, lt) => drawPart2Scene2(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 5.6,
      end: 8.6,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart2Scene3(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 8.6,
      end: 11.8,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart2Scene4(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 11.8,
      end: KDP_SPLIT_DURATION + 0.01,
      dir: 'left',
      draw: (ox, oy, lt) =>
        drawSignatureOutroScene(
          ctx,
          ox,
          oy,
          w,
          h,
          lt,
          layers,
          copy,
          'vacantNewbuild',
          'estateComplex',
          'OWNER',
          'MANAGED'
        ),
    },
  ]);

  ctx.restore();
}

// ===========================================================================
// NATIVE 4:5 VERTICAL BENTO ENGINE — STUDIES 64 & 65 (720×900 / 1080×1350)
// Re-architected vertical split-screen geometry (NOT cropped 16:9!)
// ===========================================================================

function drawPart1VerticalScene1(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Stage 1: Full tall 4:5 exterior photo -> Bottom roof & brand row glides UP (0.45s - 1.15s)
  const splitV = easeInOutQuint(clamp01((localT - 0.45) / 0.68));
  // Stage 2: Coral KRUGERSDORP PAINTING card slides IN from right taking a bold 50% width (1.28s - 1.92s)
  const splitH = easeInOutQuint(clamp01((localT - 1.28) / 0.62));

  const topH = lerp(innerH, (innerH - gap) * 0.54, splitV);
  const botY = oy + pad + topH + gap * splitV;
  const botH = Math.max(0, oy + H - pad - botY);

  // Top 4:5 Hero Exterior Photo
  drawPhotoCard(ctx, ox + pad, oy + pad, innerW, topH, {
    photoKey: 'exteriorHome',
    radius: rad,
    zoom: 1.04 + localT * 0.024,
    panY: -localT * 4 * s,
    toggle: { pos: 'tl', dotColor: copy.accentPinkHex, slideP: clamp01((localT - 0.15) / 0.7) },
    pills: { labels: [copy.pillTag1, copy.pillTag2], revealP: clamp01((localT - 0.1) / 0.55) },
    layers,
    scaleUnit: ui,
  });

  // Bottom Row: Tiled Roof Photo + Wide Coral Brand Card (balanced 50/50 for 4:5 readability!)
  if (botH > 4) {
    const cardTargetW = (innerW - gap) * 0.52;
    const cardW = cardTargetW * splitH;
    const leftPhotoW = innerW - (cardW > 1 ? cardW + gap * splitH : 0);

    drawPhotoCard(ctx, ox + pad, botY, leftPhotoW, botH, {
      photoKey: 'roofCoating',
      radius: rad,
      zoom: 1.06 + localT * 0.02,
      arrow: { dir: 'up-right', revealP: clamp01((localT - 0.78) / 0.5) },
      layers,
      scaleUnit: ui,
    });

    if (cardW > 4) {
      drawColorCard(ctx, ox + pad + leftPhotoW + gap * splitH, botY, cardW, botH, {
        bgHex: copy.accentPinkHex,
        radius: rad,
        line1: copy.brandLine1,
        line2: copy.brandLine2,
        line2Alpha: 0.68,
        revealP: clamp01((localT - 1.45) / 0.55),
        badge: { icon: 'roller', pos: 'br' },
        layers,
        scaleUnit: ui,
      });
    }
  }
}

function drawPart1VerticalScene2(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Vertical 3-tier bento: Top IBR photo + Middle full-width Mint Hero -> Bottom row rises + Indigo UV-Rated snaps in!
  const botRise = easeInOutQuint(clamp01((localT - 0.52) / 0.68));
  const indigoIn = easeInOutQuint(clamp01((localT - 1.32) / 0.58));

  const botTargetH = (innerH - gap * 2) * 0.34;
  const botH = botTargetH * botRise;
  const upperAvailH = innerH - (botH > 1 ? botH + gap * botRise : 0);
  const topH = (upperAvailH - gap) * 0.52;
  const midH = upperAvailH - gap - topH;

  // Tier 1: Wide IBR Roof Waterproofing Photo
  drawPhotoCard(ctx, ox + pad, oy + pad, innerW, topH, {
    photoKey: 'ibrWaterproof',
    radius: rad,
    zoom: 1.04 + localT * 0.022,
    toggle: { pos: 'tr', dotColor: copy.accentPinkHex, slideP: clamp01((localT - 0.18) / 0.65) },
    layers,
    scaleUnit: ui,
  });

  // Tier 2: Full-Width Mint "EXTERIOR & ROOF COATING" Typography Card
  drawColorCard(ctx, ox + pad, oy + pad + topH + gap, innerW, midH, {
    bgHex: copy.accentMintHex,
    radius: rad,
    line1: copy.heroTitle1,
    line2: copy.heroTitle2,
    subtitle: copy.heroSubtitle,
    line2Alpha: 0.94,
    revealP: clamp01((localT - 0.15) / 0.62),
    badge: { icon: 'shield', pos: 'br' },
    layers,
    scaleUnit: ui,
  });

  // Tier 3: Roller Craft Photo + Indigo "UV-Rated" Card sliding in from right
  if (botH > 4) {
    const by = oy + pad + upperAvailH + gap * botRise;
    const badgeW = (innerW - gap) * 0.44 * indigoIn;
    const photoW = innerW - (badgeW > 1 ? badgeW + gap * indigoIn : 0);

    drawPhotoCard(ctx, ox + pad, by, photoW, botH, {
      photoKey: 'rollerCraft',
      radius: rad,
      zoom: 1.06 + localT * 0.02,
      layers,
      scaleUnit: ui,
    });

    if (badgeW > 4) {
      drawColorCard(ctx, ox + pad + photoW + gap * indigoIn, by, badgeW, botH, {
        bgHex: copy.accentIndigoHex,
        radius: rad,
        line1: copy.badgeTop,
        subtitle: 'SUN & HAIL',
        align: 'center',
        revealP: clamp01((localT - 1.5) / 0.5),
        layers,
        scaleUnit: ui,
      });
    }
  }
}

function drawPart1VerticalScene3(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // True 4:5 Staggered 2-Column Upper Grid (64% H) + Wide Lower Exterior Banner (36% H)
  const upperH = (innerH - gap) * 0.64;
  const lowerH = innerH - gap - upperH;
  const colW = (innerW - gap) * 0.5;

  const dropCol1 = easeInOutQuint(clamp01((localT - 0.52) / 0.62));
  const riseCol2 = easeInOutQuint(clamp01((localT - 0.82) / 0.62));

  // Column 1: Coral "Prep & Seal" drops down compressing vertical Roller Craft photo
  const c1x = ox + pad;
  const c1CardH = upperH * 0.34 * dropCol1;
  const c1PhotoY = oy + pad + (c1CardH > 1 ? c1CardH + gap * dropCol1 : 0);
  const c1PhotoH = oy + pad + upperH - c1PhotoY;

  if (c1CardH > 4) {
    drawColorCard(ctx, c1x, oy + pad, colW, c1CardH, {
      bgHex: copy.accentPinkHex,
      radius: rad,
      line1: copy.badgeMid1,
      align: 'center',
      revealP: clamp01((localT - 0.68) / 0.48),
      layers,
      scaleUnit: ui,
    });
  }
  drawPhotoCard(ctx, c1x, c1PhotoY, colW, c1PhotoH, {
    photoKey: 'rollerCraft',
    radius: rad,
    zoom: 1.05 + localT * 0.022,
    layers,
    scaleUnit: ui,
  });

  // Column 2: Roof Coating photo compressed from bottom by Indigo "Built to Last"
  const c2x = c1x + colW + gap;
  const c2CardH = upperH * 0.34 * riseCol2;
  const c2PhotoH = upperH - (c2CardH > 1 ? c2CardH + gap * riseCol2 : 0);

  drawPhotoCard(ctx, c2x, oy + pad, colW, c2PhotoH, {
    photoKey: 'roofCoating',
    radius: rad,
    zoom: 1.07 + localT * 0.02,
    layers,
    scaleUnit: ui,
  });
  if (c2CardH > 4) {
    drawColorCard(ctx, c2x, oy + pad + c2PhotoH + gap * riseCol2, colW, c2CardH, {
      bgHex: copy.accentIndigoHex,
      radius: rad,
      line1: copy.badgeMid2,
      align: 'center',
      revealP: clamp01((localT - 0.96) / 0.48),
      layers,
      scaleUnit: ui,
    });
  }

  // Bottom Wide Exterior Showcase Banner with bold ↘ arrow
  drawPhotoCard(ctx, ox + pad, oy + pad + upperH + gap, innerW, lowerH, {
    photoKey: 'exteriorHome',
    radius: rad,
    zoom: 1.04 + localT * 0.025,
    arrow: { dir: 'down-right', revealP: clamp01((localT - 0.32) / 0.55) },
    pills: { labels: ['WASH · SEAL · COAT'], revealP: clamp01((localT - 0.28) / 0.55) },
    layers,
    scaleUnit: ui,
  });
}

function drawPart1VerticalScene4(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Starts full-bleed 4:5 sunlit hero -> Morphs into interlocking asymmetric 2x2 portrait bento!
  const bentoP = easeInOutQuint(clamp01((localT - 0.82) / 0.72));
  const pinkIn = easeInOutQuint(clamp01((localT - 1.52) / 0.62));

  const leftW = lerp(innerW, (innerW - gap) * 0.52, bentoP);
  const rightW = Math.max(0, innerW - leftW - gap * bentoP);
  const mintH = lerp(0, (innerH - gap) * 0.43, bentoP);
  const leftPhotoY = oy + pad + (mintH > 1 ? mintH + gap * bentoP : 0);
  const leftPhotoH = oy + H - pad - leftPhotoY;

  // Top-Left Mint "TILED & IBR ROOFS"
  if (mintH > 4) {
    drawColorCard(ctx, ox + pad, oy + pad, leftW, mintH, {
      bgHex: copy.accentMintHex,
      radius: rad,
      line1: copy.gridTitle1,
      line2: copy.gridTitle2,
      subtitle: 'HIGHVELD WEATHER SHIELD',
      line2Alpha: 0.94,
      revealP: clamp01((localT - 1.12) / 0.55),
      badge: { icon: 'shield', pos: 'tr' },
      layers,
      scaleUnit: ui,
    });
  }

  // Bottom-Left (starts full-bleed hero!) Sunlit Exterior Photo
  drawPhotoCard(ctx, ox + pad, leftPhotoY, leftW, leftPhotoH, {
    photoKey: 'exteriorHome',
    radius: rad,
    zoom: 1.04 + localT * 0.02,
    toggle: { pos: 'tr', dotColor: copy.accentPinkHex, slideP: clamp01((localT - 0.2) / 0.6) },
    pills: { labels: ['NOORDHEUWEL', 'RANGEVIEW'], revealP: clamp01((localT - 0.15) / 0.5) },
    layers,
    scaleUnit: ui,
  });

  // Right Column: Staggered seam (56% top photo / 44% bottom Coral card)
  if (rightW > 4) {
    const rx = ox + pad + leftW + gap * bentoP;
    const pinkH = (innerH - gap) * 0.44 * pinkIn;
    const topRightPhotoH = innerH - (pinkH > 1 ? pinkH + gap * pinkIn : 0);

    drawPhotoCard(ctx, rx, oy + pad, rightW, topRightPhotoH, {
      photoKey: 'roofCoating',
      radius: rad,
      zoom: 1.06 + localT * 0.02,
      layers,
      scaleUnit: ui,
    });

    if (pinkH > 4) {
      drawColorCard(ctx, rx, oy + pad + topRightPhotoH + gap * pinkIn, rightW, pinkH, {
        bgHex: copy.accentPinkHex,
        radius: rad,
        line1: 'OWNER',
        line2: 'SUPERVISED',
        subtitle: copy.gridSub,
        line2Alpha: 0.88,
        revealP: clamp01((localT - 1.72) / 0.55),
        layers,
        scaleUnit: ui,
      });
    }
  }
}

function drawVerticalSignatureOutroScene(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy,
  topRightPhotoKey: KdpPhotoKey,
  midWidePhotoKey: KdpPhotoKey,
  topLeftL1: string,
  topLeftL2: string
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Native 4:5 3-Tier Conversion Outro:
  // Row 1 (31% H): Left Coral Brand Block (47% W) + Right Portrait Craft Photo (53% W)
  // Row 2 (34% H): Wide Showcase Photo w/ ↗ arrow + phone & website chips
  // Row 3 (35% H): Full-Width Indigo CTA Card rising elastically from bottom!
  const ctaRise = easeInOutQuint(clamp01((localT - 0.32) / 0.65));
  const row1H = (innerH - gap * 2) * 0.30;
  const ctaH = (innerH - gap * 2) * 0.35 * ctaRise;
  const midH = innerH - row1H - gap - (ctaH > 1 ? ctaH + gap * ctaRise : 0);

  const leftW = (innerW - gap) * 0.47;
  const rightW = innerW - gap - leftW;

  // Row 1 Left: Coral Brand Card
  drawColorCard(ctx, ox + pad, oy + pad, leftW, row1H, {
    bgHex: copy.accentPinkHex,
    radius: rad,
    line1: topLeftL1,
    line2: topLeftL2,
    align: 'center',
    line2Alpha: 0.94,
    revealP: clamp01((localT - 0.1) / 0.55),
    layers,
    scaleUnit: ui,
  });

  // Row 1 Right: Portrait Detail Photo
  drawPhotoCard(ctx, ox + pad + leftW + gap, oy + pad, rightW, row1H, {
    photoKey: topRightPhotoKey,
    radius: rad,
    zoom: 1.05 + localT * 0.018,
    layers,
    scaleUnit: ui,
  });

  // Row 2: Wide Showcase Photo with ↗ arrow + Phone & Website Pill Chips
  const midY = oy + pad + row1H + gap;
  drawPhotoCard(ctx, ox + pad, midY, innerW, midH, {
    photoKey: midWidePhotoKey,
    radius: rad,
    zoom: 1.04 + localT * 0.02,
    arrow: { dir: 'up-right', revealP: clamp01((localT - 0.25) / 0.52) },
    pills: { labels: [copy.phoneNumber, copy.website], revealP: clamp01((localT - 0.25) / 0.55) },
    layers,
    scaleUnit: ui,
  });

  // Row 3: Full-Width Indigo CTA Card
  if (ctaH > 4) {
    drawColorCard(ctx, ox + pad, midY + midH + gap * ctaRise, innerW, ctaH, {
      bgHex: copy.accentIndigoHex,
      radius: rad,
      line1: copy.ctaTitle1,
      line2: copy.ctaTitle2,
      subtitle: copy.ctaSub,
      line2Alpha: 0.96,
      revealP: clamp01((localT - 0.55) / 0.58),
      badge: { icon: 'heart', pos: 'br' },
      layers,
      scaleUnit: ui,
    });
  }
}

// ---------------------------------------------------------------------------
// SCENE LAYOUT RENDERERS FOR STUDY 65 (PART 2 · 4:5 VERTICAL)
// ---------------------------------------------------------------------------
function drawPart2VerticalScene1(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Vertical Asymmetric Opener: Top Estate Hero (52% H) -> Bottom row rises with Coral ESTATES & COMPLEXES + Exterior Photo w/ ↘ arrow!
  const splitIn = easeInOutQuint(clamp01((localT - 0.24) / 0.66));
  const topH = lerp(innerH, (innerH - gap) * 0.51, splitIn);
  const botY = oy + pad + topH + gap * splitIn;
  const botH = Math.max(0, oy + H - pad - botY);

  drawPhotoCard(ctx, ox + pad, oy + pad, innerW, topH, {
    photoKey: 'estateComplex',
    radius: rad,
    zoom: 1.04 + localT * 0.024,
    pills: { labels: [copy.pillTag1, copy.pillTag2], revealP: clamp01((localT - 0.12) / 0.52) },
    layers,
    scaleUnit: ui,
  });

  if (botH > 4) {
    const leftW = (innerW - gap) * 0.55;
    const rightW = innerW - gap - leftW;

    drawColorCard(ctx, ox + pad, botY, leftW, botH, {
      bgHex: copy.accentPinkHex,
      radius: rad,
      line1: copy.brandLine1,
      line2: copy.brandLine2,
      subtitle: 'BODY CORPORATES · HOAS',
      line2Alpha: 0.92,
      revealP: clamp01((localT - 0.45) / 0.55),
      layers,
      scaleUnit: ui,
    });

    drawPhotoCard(ctx, ox + pad + leftW + gap, botY, rightW, botH, {
      photoKey: 'exteriorHome',
      radius: rad,
      zoom: 1.06 + localT * 0.022,
      arrow: { dir: 'down-right', revealP: clamp01((localT - 0.62) / 0.52) },
      layers,
      scaleUnit: ui,
    });
  }
}

function drawPart2VerticalScene2(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;
  const rowH = (innerH - gap * 2) / 3;

  // 3-Track Opposing Conveyor built specifically for tall 4:5 portrait!
  const slide1 = easeInOutQuint(clamp01(localT / 0.78));
  const slide2 = easeInOutQuint(clamp01((localT - 0.12) / 0.78));
  const slide3 = easeInOutQuint(clamp01((localT - 0.24) / 0.78));

  const blockW = (innerW - gap) * 0.39;
  const photoW = innerW - gap - blockW;

  // Track 1 (from left): Indigo "Phased" + Estate Complex
  const o1 = lerp(-W * 0.24, 0, slide1);
  drawColorCard(ctx, ox + pad + o1, oy + pad, blockW, rowH, {
    bgHex: copy.accentIndigoHex,
    radius: rad,
    line1: copy.badgeTop,
    align: 'center',
    revealP: clamp01((localT - 0.22) / 0.52),
    layers,
    scaleUnit: ui,
  });
  drawPhotoCard(ctx, ox + pad + blockW + gap + o1, oy + pad, photoW, rowH, {
    photoKey: 'estateComplex',
    radius: rad,
    zoom: 1.05 + localT * 0.02,
    pills: { labels: ['AVIANTO ESTATE'], revealP: clamp01((localT - 0.32) / 0.52) },
    layers,
    scaleUnit: ui,
  });

  // Track 2 (from right): Vacant New Build + Mint "Vacant Units"
  const y2 = oy + pad + rowH + gap;
  const o2 = lerp(W * 0.24, 0, slide2);
  drawPhotoCard(ctx, ox + pad + o2, y2, photoW, rowH, {
    photoKey: 'vacantNewbuild',
    radius: rad,
    zoom: 1.04 + localT * 0.022,
    toggle: { pos: 'tl', dotColor: copy.accentPinkHex, slideP: clamp01((localT - 0.28) / 0.62) },
    layers,
    scaleUnit: ui,
  });
  drawColorCard(ctx, ox + pad + photoW + gap + o2, y2, blockW, rowH, {
    bgHex: copy.accentMintHex,
    radius: rad,
    line1: 'Vacant',
    line2: 'Units',
    align: 'center',
    line2Alpha: 0.94,
    revealP: clamp01((localT - 0.38) / 0.52),
    layers,
    scaleUnit: ui,
  });

  // Track 3 (from left): Coral "Zero Mess" + IBR Waterproof strip
  const y3 = oy + pad + (rowH + gap) * 2;
  const o3 = lerp(-W * 0.24, 0, slide3);
  drawColorCard(ctx, ox + pad + o3, y3, blockW, rowH, {
    bgHex: copy.accentPinkHex,
    radius: rad,
    line1: 'Zero',
    line2: 'Mess',
    align: 'center',
    line2Alpha: 0.9,
    revealP: clamp01((localT - 0.48) / 0.52),
    layers,
    scaleUnit: ui,
  });
  drawPhotoCard(ctx, ox + pad + blockW + gap + o3, y3, photoW, rowH, {
    photoKey: 'ibrWaterproof',
    radius: rad,
    zoom: 1.06 + localT * 0.02,
    pills: { labels: ['CHANCLIFF', 'KENMARE'], revealP: clamp01((localT - 0.52) / 0.52) },
    layers,
    scaleUnit: ui,
  });
}

function drawPart2VerticalScene3(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Vertical 3-Tier Banner Lock:
  // Top Wide IBR Banner (31% H) + Mid 2-Up Portrait Photos (36% H) + Bottom Full-Width Coral Hero Card (33% H)
  const splitV = easeInOutQuint(clamp01(localT / 0.62));
  const topH = (innerH - gap * 2) * 0.31;
  const midH = (innerH - gap * 2) * 0.36;
  const botH = innerH - gap * 2 - topH - midH;

  drawPhotoCard(ctx, ox + pad, oy + pad, innerW, topH, {
    photoKey: 'ibrWaterproof',
    radius: rad,
    zoom: 1.05 + localT * 0.02,
    arrow: { dir: 'up-right', revealP: clamp01((localT - 0.25) / 0.52) },
    pills: { labels: ['KRUGERSDORP PAINTING'], revealP: clamp01((localT - 0.2) / 0.52) },
    layers,
    scaleUnit: ui,
  });

  const midY = oy + pad + topH + gap + (1 - splitV) * 28 * s;
  const leftW = (innerW - gap) * 0.54;
  const rightW = innerW - gap - leftW;

  drawPhotoCard(ctx, ox + pad, midY, leftW, midH, {
    photoKey: 'vacantNewbuild',
    radius: rad,
    zoom: 1.05 + localT * 0.022,
    layers,
    scaleUnit: ui,
  });
  drawPhotoCard(ctx, ox + pad + leftW + gap, midY, rightW, midH, {
    photoKey: 'rollerCraft',
    radius: rad,
    zoom: 1.06 + localT * 0.02,
    layers,
    scaleUnit: ui,
  });

  const botY = oy + pad + topH + gap + midH + gap + (1 - splitV) * 44 * s;
  drawColorCard(ctx, ox + pad, botY, innerW, botH, {
    bgHex: copy.accentPinkHex,
    radius: rad,
    line1: copy.heroTitle1,
    line2: copy.heroTitle2,
    subtitle: copy.heroSubtitle,
    line2Alpha: 0.94,
    revealP: clamp01((localT - 0.35) / 0.58),
    badge: { icon: 'spark', pos: 'tr' },
    layers,
    scaleUnit: ui,
  });
}

function drawPart2VerticalScene4(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  W: number,
  H: number,
  localT: number,
  layers: KdpSplitLayerFlags,
  copy: KdpSplitCustomCopy
): void {
  const s = Math.min(W / 720, H / 900);
  const ui = s * 0.88;
  const pad = 22 * s;
  const gap = 15 * s;
  const rad = 22 * s;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;

  // Vertical 5-Panel Gallery: Centerpiece Vacant New Build flanked symmetrically by TOP & BOTTOM paired tiles!
  const wingsP = easeInOutQuint(clamp01((localT - 0.2) / 0.68));
  const wingH = innerH * 0.255 * wingsP;
  const centerH = innerH - (wingH > 1 ? wingH * 2 + gap * 2 * wingsP : 0);
  const centerY = oy + pad + (wingH > 1 ? wingH + gap * wingsP : 0);
  const halfW = (innerW - gap) * 0.5;

  // Centerpiece Vacant New Build Interior
  drawPhotoCard(ctx, ox + pad, centerY, innerW, centerH, {
    photoKey: 'vacantNewbuild',
    radius: rad,
    zoom: 1.04 + localT * 0.024,
    layers,
    scaleUnit: ui,
  });

  if (wingH > 4) {
    // Top Wing Pair: Left Roller Craft Photo + Right Mint "Clean Finish"
    drawPhotoCard(ctx, ox + pad, oy + pad, halfW, wingH, {
      photoKey: 'rollerCraft',
      radius: rad,
      zoom: 1.08 + localT * 0.02,
      layers,
      scaleUnit: ui,
    });
    drawColorCard(ctx, ox + pad + halfW + gap, oy + pad, halfW, wingH, {
      bgHex: copy.accentMintHex,
      radius: rad,
      line1: copy.badgeMid1,
      align: 'center',
      revealP: clamp01((localT - 0.45) / 0.52),
      layers,
      scaleUnit: ui,
    });

    // Bottom Wing Pair: Left Coral "On Schedule" + Right Exterior Home Photo
    const by = centerY + centerH + gap * wingsP;
    drawColorCard(ctx, ox + pad, by, halfW, wingH, {
      bgHex: copy.accentPinkHex,
      radius: rad,
      line1: copy.badgeMid2,
      align: 'center',
      revealP: clamp01((localT - 0.55) / 0.52),
      layers,
      scaleUnit: ui,
    });
    drawPhotoCard(ctx, ox + pad + halfW + gap, by, halfW, wingH, {
      photoKey: 'exteriorHome',
      radius: rad,
      zoom: 1.07 + localT * 0.02,
      layers,
      scaleUnit: ui,
    });
  }
}

export function renderKdpSplit4x5Part1Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpSplitLayerFlags = DEFAULT_KDP_SPLIT_LAYERS,
  copy: KdpSplitCustomCopy = DEFAULT_KDP_SPLIT_PART1_COPY
): void {
  const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;

  ctx.save();
  ctx.fillStyle = copy.bgHex || '#1E1E20';
  ctx.fillRect(0, 0, w, h);

  renderSceneWithTransition(ctx, w, h, t, [
    {
      start: 0.0,
      end: 2.7,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart1VerticalScene1(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 2.7,
      end: 5.6,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart1VerticalScene2(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 5.6,
      end: 8.3,
      dir: 'left',
      draw: (ox, oy, lt) => drawPart1VerticalScene3(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 8.3,
      end: 11.8,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart1VerticalScene4(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 11.8,
      end: KDP_SPLIT_DURATION + 0.01,
      dir: 'up',
      draw: (ox, oy, lt) =>
        drawVerticalSignatureOutroScene(
          ctx,
          ox,
          oy,
          w,
          h,
          lt,
          layers,
          copy,
          'rollerCraft',
          'exteriorHome',
          'KRUGERSDORP',
          'PAINTING'
        ),
    },
  ]);

  ctx.restore();
}

export function renderKdpSplit4x5Part2Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpSplitLayerFlags = DEFAULT_KDP_SPLIT_LAYERS,
  copy: KdpSplitCustomCopy = DEFAULT_KDP_SPLIT_PART2_COPY
): void {
  const t = ((timeSec % KDP_SPLIT_DURATION) + KDP_SPLIT_DURATION) % KDP_SPLIT_DURATION;

  ctx.save();
  ctx.fillStyle = copy.bgHex || '#1E1E20';
  ctx.fillRect(0, 0, w, h);

  renderSceneWithTransition(ctx, w, h, t, [
    {
      start: 0.0,
      end: 2.8,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart2VerticalScene1(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 2.8,
      end: 5.6,
      dir: 'left',
      draw: (ox, oy, lt) => drawPart2VerticalScene2(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 5.6,
      end: 8.6,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart2VerticalScene3(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 8.6,
      end: 11.8,
      dir: 'up',
      draw: (ox, oy, lt) => drawPart2VerticalScene4(ctx, ox, oy, w, h, lt, layers, copy),
    },
    {
      start: 11.8,
      end: KDP_SPLIT_DURATION + 0.01,
      dir: 'up',
      draw: (ox, oy, lt) =>
        drawVerticalSignatureOutroScene(
          ctx,
          ox,
          oy,
          w,
          h,
          lt,
          layers,
          copy,
          'vacantNewbuild',
          'estateComplex',
          'OWNER',
          'MANAGED'
        ),
    },
  ]);

  ctx.restore();
}

