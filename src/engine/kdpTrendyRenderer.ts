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
import {
  DEFAULT_KDP_TRENDY_LAYERS,
  DEFAULT_KDP_TRENDY_PART1_COPY,
  DEFAULT_KDP_TRENDY_PART2_COPY,
  KDP_TRENDY_DURATION,
  KdpTrendyCustomCopy,
  KdpTrendyLayerFlags,
} from './kdpTrendyTimeline';

type TrendyPhotoKey =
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
  | 'newbuildFacade';

const PHOTO_MAP: Record<TrendyPhotoKey, string> = {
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
};

const ALL_PART1_PHOTOS: TrendyPhotoKey[] = [
  'pressureWash',
  'roofCoating',
  'boundaryWall',
  'rollerCraft',
  'roofAirless',
  'waterproofMembrane',
  'paintSwatches',
  'exteriorHome',
  'ibrWaterproof',
];

const ALL_PART2_PHOTOS: TrendyPhotoKey[] = [
  'estateComplex',
  'newbuildFacade',
  'vacantNewbuild',
  'boundaryWall',
  'exteriorHome',
  'paintSwatches',
  'rollerCraft',
  'ibrWaterproof',
  'roofCoating',
];

const imgCache: Partial<Record<TrendyPhotoKey, HTMLImageElement>> = {};

function getPhoto(key: TrendyPhotoKey): HTMLImageElement | null {
  let img = imgCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = PHOTO_MAP[key];
    imgCache[key] = img;
  }
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

if (typeof Image !== 'undefined') {
  (Object.keys(PHOTO_MAP) as TrendyPhotoKey[]).forEach((k) => getPhoto(k));
}

// ---------------------------------------------------------------------------
// EASING & HELPER PRIMITIVES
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

function easeInOutExpo(x: number): number {
  const t = clamp01(x);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
}

// Edge-to-edge zero-border photo tile (Signature Trendy Intro look: NO rounded corners, NO gaps!)
function drawSharpPhoto(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  key: TrendyPhotoKey,
  layers: KdpTrendyLayerFlags,
  opts?: {
    zoom?: number;
    panX?: number;
    panY?: number;
    scrim?: number;
    tint?: string;
    rgbSplit?: number;
    flipY?: boolean;
  }
): void {
  if (w <= 1 || h <= 1) return;
  const zoom = opts?.zoom ?? 1.06;
  const panX = opts?.panX ?? 0;
  const panY = opts?.panY ?? 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.fillStyle = '#1B1433';
  ctx.fillRect(x, y, w, h);

  const img = getPhoto(key);
  if (layers.mosaicPhotography && img) {
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    const drawW = (ir > cr ? h * ir : w) * zoom;
    const drawH = (ir > cr ? h : w / ir) * zoom;
    const dx = x + (w - drawW) * 0.5 + panX;
    const dy = y + (h - drawH) * 0.5 + panY;

    if (opts?.flipY) {
      ctx.translate(0, y * 2 + h);
      ctx.scale(1, -1);
    }

    ctx.drawImage(img, dx, dy, drawW, drawH);

    // Optional Chromatic RGB Split Glitch (matches 0:37 reference beat!)
    if (layers.kaleidoscopeAndRgbFx && opts?.rgbSplit && opts.rgbSplit > 0.5) {
      const shift = opts.rgbSplit;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.28;
      ctx.drawImage(img, dx - shift, dy, drawW, drawH);
      ctx.drawImage(img, dx + shift, dy, drawW, drawH);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    if (opts?.tint) {
      ctx.fillStyle = opts.tint;
      ctx.fillRect(x, y, w, h);
    }

    if (opts?.scrim && opts.scrim > 0) {
      ctx.fillStyle = `rgba(14, 10, 28, ${opts.scrim})`;
      ctx.fillRect(x, y, w, h);
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SIGNATURE TRENDY INTRO TYPOGRAPHY PRIMITIVES
// ---------------------------------------------------------------------------

// 1. Wide-Tracked Ultra-Thin Capitals ("E X T E R I O R   P R O S" — matches 0:08, 0:10, 0:13, 0:27, 0:35)
function drawTrackedThinText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  fontSize: number,
  letterSpacing: number,
  alpha: number,
  maxWidth?: number
): void {
  if (alpha <= 0.01) return;
  const chars = text.toUpperCase().split('');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `300 ${Math.round(fontSize)}px "Inter", "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(10, 6, 24, 0.55)';
  ctx.shadowBlur = fontSize * 0.45;

  const widths = chars.map((c) => ctx.measureText(c).width);
  const rawTotal = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * letterSpacing;
  const scale = maxWidth && rawTotal > maxWidth ? maxWidth / rawTotal : 1;

  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  let cursor = -rawTotal * 0.5;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursor + widths[i] * 0.5, 0);
    cursor += widths[i] + letterSpacing;
  }
  ctx.restore();
}

// 2. Mixed-Weight Heavy + Ultra-Thin Lockup ("ROOFCOATING" / "TRENDYINTRO" — matches 0:05–0:07!)
function drawMixedWeightTitle(
  ctx: CanvasRenderingContext2D,
  boldPart: string,
  thinPart: string,
  cx: number,
  cy: number,
  fontSize: number,
  revealP: number,
  maxW: number,
  hollowMode = false
): void {
  const p = easeOutQuart(revealP);
  if (p <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const bText = boldPart.toUpperCase();
  const tText = thinPart.toUpperCase();

  ctx.font = `900 ${Math.round(fontSize)}px "Archivo", "Inter", sans-serif`;
  const bw = ctx.measureText(bText).width;
  ctx.font = `200 ${Math.round(fontSize)}px "Inter", "Plus Jakarta Sans", sans-serif`;
  const tw = ctx.measureText(tText).width;

  const totalW = bw + tw;
  const fit = totalW > maxW ? maxW / totalW : 1;
  ctx.scale(fit, fit);

  const startX = -totalW * 0.5;
  const slideOffset = (1 - p) * fontSize * 0.35;

  ctx.shadowColor = 'rgba(12, 8, 28, 0.48)';
  ctx.shadowBlur = fontSize * 0.28;
  ctx.globalAlpha = p;

  // Bold Half
  ctx.font = `900 ${Math.round(fontSize)}px "Archivo", "Inter", sans-serif`;
  if (hollowMode) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, fontSize * 0.032);
    ctx.strokeText(bText, startX - slideOffset, 0);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(bText, startX - slideOffset, 0);
  }

  // Thin Half
  ctx.font = `200 ${Math.round(fontSize)}px "Inter", "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fillText(tText, startX + bw + slideOffset, 0);

  ctx.restore();
}

// 3. Mixed Hollow-Outline & Solid Word ("STYLISH" -> "UVSHIELD" / "ZEROMESS" — matches 0:14 & 0:29!)
function drawHollowSolidStamp(
  ctx: CanvasRenderingContext2D,
  word: string,
  cx: number,
  cy: number,
  fontSize: number,
  fillSweepP: number,
  maxW: number,
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  const txt = word.toUpperCase();
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `900 ${Math.round(fontSize)}px "Archivo", "Inter", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(txt).width;
  const fit = tw > maxW ? maxW / tw : 1;

  ctx.translate(cx, cy);
  ctx.scale(fit, fit);

  // Full hollow outline stroke
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(2.2, fontSize * 0.034);
  ctx.strokeText(txt, 0, 0);

  // Sweeping solid fill clip from left to right
  const sweep = easeInOutQuint(fillSweepP);
  if (sweep > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-tw * 0.55, -fontSize, tw * 1.1 * sweep, fontSize * 2);
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(12, 8, 28, 0.45)';
    ctx.shadowBlur = fontSize * 0.25;
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

// 4. 8-Petal Geometric Star-Dot Rosettes (Signature 0:14 micro-accent next to "STYLISH"!)
function drawStarRosette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  popP: number,
  spinRad: number
): void {
  const s = easeOutExpo(popP);
  if (s <= 0.02) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spinRad);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius, Math.sin(a) * radius, radius * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// 5. Script Opener Title ("Krugersdorp" / "P A I N T I N G" — matches 0:02 "Majoroff PRESENTS"!)
function drawBrushOpenerLockup(
  ctx: CanvasRenderingContext2D,
  scriptLine: string,
  subLine: string,
  cx: number,
  cy: number,
  scaleUnit: number,
  p: number
): void {
  const a = easeOutQuart(p);
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(cx, cy + (1 - a) * 18 * scaleUnit);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(12, 8, 30, 0.6)';
  ctx.shadowBlur = 18 * scaleUnit;

  // Bold italicized editorial brush script
  const mainSize = Math.round(64 * scaleUnit);
  ctx.font = `italic 800 ${mainSize}px "Playfair Display", Georgia, serif`;
  ctx.fillText(scriptLine, 0, -14 * scaleUnit);

  ctx.shadowBlur = 0;
  drawTrackedThinText(ctx, subLine, 0, 32 * scaleUnit, 16 * scaleUnit, 11 * scaleUnit, a);
  ctx.restore();
}

// 6. Signature Deep-Plum Logo Outro (Matches 0:38–0:41 Envato endcard, customized to Krugersdorp Painting!)
function drawTrendyLogoOutro(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  layers: KdpTrendyLayerFlags,
  copy: KdpTrendyCustomCopy,
  isVertical: boolean
): void {
  ctx.fillStyle = copy.voidHex || '#170F30';
  ctx.fillRect(0, 0, w, h);

  // Subtle deep plum radial studio vignette matching exact reference frame at 0:39
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  rad.addColorStop(0, 'rgba(62, 42, 120, 0.24)');
  rad.addColorStop(1, 'rgba(10, 6, 22, 0.55)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  if (!layers.brandLogoOutro) return;

  const s = isVertical ? Math.min(w / 720, h / 900) : Math.min(w / 1280, h / 720);
  const p = easeOutExpo(clamp01(localT / 0.65));
  const cx = w * 0.5;
  const cy = h * 0.5;

  ctx.save();
  ctx.globalAlpha = p;
  ctx.translate(cx, cy);
  const scalePop = lerp(0.88, 1.0, p);
  ctx.scale(scalePop, scalePop);

  // Clean geometric House-Roof + Paint-Drop emblem (mirrors the crisp white icon beside "envato"!)
  const iconSize = (isVertical ? 54 : 50) * s;
  const iconY = isVertical ? -72 * s : -52 * s;
  ctx.save();
  ctx.translate(0, iconY);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4.2 * s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Roof chevron
  ctx.beginPath();
  ctx.moveTo(-iconSize * 0.75, iconSize * 0.12);
  ctx.lineTo(0, -iconSize * 0.52);
  ctx.lineTo(iconSize * 0.75, iconSize * 0.12);
  ctx.stroke();
  // Clean roller bar accent underneath
  ctx.fillStyle = copy.accentPinkHex || '#FF4F9A';
  ctx.fillRect(-iconSize * 0.36, iconSize * 0.22, iconSize * 0.72, 6.5 * s);
  ctx.restore();

  // Brand Wordmark
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const titleSize = Math.round((isVertical ? 40 : 48) * s);
  ctx.font = `900 ${titleSize}px "Archivo", "Inter", sans-serif`;
  ctx.fillText(copy.brandName.toUpperCase(), 0, isVertical ? 6 * s : 12 * s, w * 0.86);

  // Direct Phone & Website CTA
  const pSub = easeOutQuart(clamp01((localT - 0.22) / 0.55));
  drawTrackedThinText(
    ctx,
    `${copy.phoneNumber}  ·  ${copy.website}`,
    0,
    isVertical ? 62 * s : 66 * s,
    (isVertical ? 15 : 17) * s,
    (isVertical ? 3.5 : 5.5) * s,
    pSub * 0.92,
    w * 0.88
  );

  // Subtle bottom micro-credit ("OWNER-MANAGED BY RICO · WEST RAND")
  ctx.globalAlpha = pSub * 0.58;
  ctx.font = `600 ${Math.round(11.5 * s)}px "Inter", sans-serif`;
  ctx.fillText('OWNER-MANAGED BY RICO  ·  KRUGERSDORP & WEST RAND', 0, isVertical ? 114 * s : 108 * s);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SEAMLESS MOSAIC GRID RENDERER (ADAPTS NATIVE 3x3 FOR 16:9 & 2x3 FOR 4:5!)
// ---------------------------------------------------------------------------
function drawSeamlessMosaic(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  photos: TrendyPhotoKey[],
  layers: KdpTrendyLayerFlags,
  cols: number,
  rows: number,
  opts?: {
    zoomFactor?: number; // 1 = full mosaic, cols/rows = center tile fills screen!
    flyInP?: number; // 0 -> 1 tiles fly in from outer void
    scrim?: number;
    timeDrift?: number;
    centerKeyOverride?: TrendyPhotoKey;
  }
): void {
  const zoom = opts?.zoomFactor ?? 1;
  const flyInP = opts?.flyInP ?? 1;
  const drift = opts?.timeDrift ?? 0;

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(zoom, zoom);
  ctx.translate(-w * 0.5, -h * 0.5);

  const cellW = w / cols;
  const cellH = h / rows;
  const centerC = Math.floor(cols / 2);
  const centerR = Math.floor(rows / 2);

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isCenter = r === centerR && c === centerC;
      const key = isCenter && opts?.centerKeyOverride ? opts.centerKeyOverride : photos[idx % photos.length];
      idx++;

      // Fly-in stagger from outer void edges (matches 0:00–0:01 reference!)
      const cellDelay = ((r * cols + c) % 5) * 0.08;
      const cp = easeOutExpo(clamp01((flyInP - cellDelay) / (1 - cellDelay)));
      const dirX = c < centerC ? -1 : c > centerC ? 1 : 0;
      const dirY = r < centerR ? -1 : r > centerR ? 1 : (c === centerC ? -1 : 0);
      const offX = (1 - cp) * dirX * cellW * 1.4;
      const offY = (1 - cp) * dirY * cellH * 1.4;

      if (cp > 0.02) {
        drawSharpPhoto(
          ctx,
          c * cellW + offX - 0.5,
          r * cellH + offY - 0.5,
          cellW + 1,
          cellH + 1,
          key,
          layers,
          {
            zoom: 1.05 + drift * 0.018,
            scrim: opts?.scrim ?? 0.08,
          }
        );
      }
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// PART 1 CORE CHOREOGRAPHY (ROOF COATING, WATERPROOFING & EXTERIOR PAINTING)
// Works natively for BOTH 16:9 AND re-architected 4:5 Vertical!
// ---------------------------------------------------------------------------
function renderTrendyPart1Core(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTrendyLayerFlags,
  copy: KdpTrendyCustomCopy,
  isVertical: boolean
): void {
  const t = ((timeSec % KDP_TRENDY_DURATION) + KDP_TRENDY_DURATION) % KDP_TRENDY_DURATION;
  const s = isVertical ? Math.min(w / 720, h / 900) : Math.min(w / 1280, h / 720);

  ctx.save();
  ctx.fillStyle = copy.voidHex || '#170F30';
  ctx.fillRect(0, 0, w, h);

  // ACT 1 (0.0 – 2.8s): Void Tile Fly-In → Full Mosaic → Deep-Blue Mood Hero + Brush Script Intro
  if (t < 2.8) {
    if (t < 1.35) {
      const cols = isVertical ? 2 : 3;
      const rows = isVertical ? 3 : 3;
      const flyP = clamp01(t / 0.92);
      const zoomEnd = lerp(1.0, 1.18, easeInOutQuint(clamp01((t - 0.95) / 0.4)));
      drawSeamlessMosaic(ctx, w, h, ALL_PART1_PHOTOS, layers, cols, rows, {
        flyInP: flyP,
        zoomFactor: zoomEnd,
        timeDrift: t,
        scrim: 0.06,
      });
    } else {
      const lt = t - 1.35;
      // Moody cobalt-indigo graded hero shot (matches 0:02 "Majoroff PRESENTS"!)
      drawSharpPhoto(ctx, 0, 0, w, h, isVertical ? 'roofAirless' : 'exteriorHome', layers, {
        zoom: 1.06 + lt * 0.05,
        tint: 'rgba(28, 34, 148, 0.36)',
        scrim: 0.22,
      });
      if (layers.kineticTypography) {
        drawBrushOpenerLockup(
          ctx,
          copy.introScript,
          copy.introSub,
          w * 0.5,
          h * 0.5,
          s,
          clamp01(lt / 0.55)
        );
      }
    }
  }
  // ACT 2 (2.8 – 6.4s): Cross-Slit Mosaic Reveal → Full Grid → Center Hero Zoom + Mixed-Weight "ROOFCOATING"
  else if (t < 6.4) {
    const lt = t - 2.8;
    const cols = isVertical ? 3 : 3;
    const rows = isVertical ? 3 : 3;
    const heroPhoto: TrendyPhotoKey = isVertical ? 'roofAirless' : 'roofCoating';

    if (lt < 0.85) {
      // Cross-Slit Opening (matches 0:03 exact vertical + horizontal center cross!)
      drawSharpPhoto(ctx, 0, 0, w, h, 'exteriorHome', layers, {
        zoom: 1.12,
        tint: 'rgba(28, 34, 148, 0.34)',
      });
      const slitP = easeOutExpo(lt / 0.72);
      const barW = (w / cols) * slitP;
      const barH = (h / rows) * slitP;

      ctx.save();
      ctx.beginPath();
      ctx.rect(w * 0.5 - barW * 0.5, 0, barW, h);
      ctx.rect(0, h * 0.5 - barH * 0.5, w, barH);
      ctx.clip();
      drawSeamlessMosaic(ctx, w, h, ALL_PART1_PHOTOS, layers, cols, rows, {
        centerKeyOverride: heroPhoto,
        timeDrift: lt,
        scrim: 0.06,
      });
      ctx.restore();
    } else {
      // Zoom smoothly from full 3x3 mosaic directly into the center tile (0.85s -> 2.15s)!
      const zoomP = easeInOutExpo(clamp01((lt - 1.15) / 0.95));
      const zoomFactor = lerp(1.0, 3.02, zoomP);

      drawSeamlessMosaic(ctx, w, h, ALL_PART1_PHOTOS, layers, cols, rows, {
        zoomFactor,
        centerKeyOverride: heroPhoto,
        timeDrift: lt,
        scrim: lerp(0.1, 0.24, zoomP),
      });

      if (layers.kineticTypography) {
        // Hollow stroke ghost slides in first (matches 0:04 -> 0:05!), then solidifies!
        const isHollow = lt < 1.38 || lt > 3.15;
        const textP = clamp01((lt - 0.92) / 0.55);
        const fontSize = (isVertical ? 64 : 84) * s;
        drawMixedWeightTitle(
          ctx,
          copy.mixedBold,
          copy.mixedThin,
          w * 0.5,
          h * 0.5,
          fontSize,
          textP,
          w * 0.88,
          isHollow
        );
      }
    }
  }
  // ACT 3 (6.4 – 10.6s): Wide-Tracked Thin Hero → Framed-In-Mosaic Pull-Back → Rapid Flashes + Kaleidoscope Mirror Blur!
  else if (t < 10.6) {
    const lt = t - 6.4;

    if (lt < 2.2) {
      // 0.0 – 0.9s full-bleed hero ("EXTERIOR PROS") -> pulls back into 4-border mosaic ("WATERPROOFING")!
      const pullP = easeInOutQuint(clamp01((lt - 0.85) / 0.65));

      if (pullP > 0.02) {
        // Surrounding 4-border photographic mosaic (re-proportioned natively for 4:5 vs 16:9!)
        const borderX = isVertical ? w * 0.14 * pullP : w * 0.19 * pullP;
        const borderY = isVertical ? h * 0.18 * pullP : h * 0.16 * pullP;

        // Top strip
        drawSharpPhoto(ctx, 0, 0, w * 0.52, borderY + 2, 'paintSwatches', layers, { zoom: 1.08 });
        drawSharpPhoto(ctx, w * 0.52, 0, w * 0.48, borderY + 2, 'waterproofMembrane', layers, { zoom: 1.08 });
        // Left & Right pillars
        drawSharpPhoto(ctx, 0, borderY, borderX + 2, h - borderY, 'rollerCraft', layers, { zoom: 1.08 });
        drawSharpPhoto(ctx, w - borderX - 2, 0, borderX + 2, h, 'roofAirless', layers, { zoom: 1.08 });
        // Bottom strip
        drawSharpPhoto(ctx, borderX, h - borderY - 2, w - borderX * 2, borderY + 2, 'pressureWash', layers, { zoom: 1.08 });

        // Center framed hero
        drawSharpPhoto(
          ctx,
          borderX,
          borderY,
          w - borderX * 2,
          h - borderY * 2,
          'boundaryWall',
          layers,
          { zoom: 1.04 + lt * 0.03, scrim: 0.3 }
        );
      } else {
        drawSharpPhoto(ctx, 0, 0, w, h, 'boundaryWall', layers, {
          zoom: 1.04 + lt * 0.03,
          scrim: 0.3,
        });
      }

      if (layers.kineticTypography) {
        const showSecond = lt >= 1.1;
        const label = showSecond ? copy.trackedLine2 : copy.trackedLine1;
        const a = showSecond
          ? easeOutQuart(clamp01((lt - 1.1) / 0.38))
          : easeOutQuart(clamp01(lt / 0.35));
        drawTrackedThinText(
          ctx,
          label,
          w * 0.5,
          h * 0.5,
          (isVertical ? 26 : 30) * s,
          (isVertical ? 11 : 16) * s,
          a,
          w * 0.86
        );
      }
    } else if (lt < 3.1) {
      // Rapid 0.45s beat flashes ("BRIGHT" beat at 0:11–0:12!)
      const flashIdx = lt < 2.65 ? 0 : 1;
      const flashPhoto: TrendyPhotoKey = flashIdx === 0 ? 'pressureWash' : 'paintSwatches';
      drawSharpPhoto(ctx, 0, 0, w, h, flashPhoto, layers, {
        zoom: 1.08 + (lt - 2.2) * 0.09,
        scrim: 0.16,
      });
      if (layers.kineticTypography && flashIdx === 0) {
        drawTrackedThinText(
          ctx,
          'CRISP FINISH',
          w * 0.5,
          h * 0.5,
          (isVertical ? 28 : 34) * s,
          (isVertical ? 12 : 18) * s,
          0.95,
          w * 0.86
        );
      }
    } else {
      // SIGNATURE VERTICAL KALEIDOSCOPE MIRROR + MOTION BLUR SMEAR (Matches 0:13 "D Y N A M I C"!)
      const kt = lt - 3.1;
      const halfH = h * 0.5;
      const smear = layers.kaleidoscopeAndRgbFx ? Math.sin(clamp01(kt / 1.1) * Math.PI) * 18 * s : 0;

      // Top sky/roof normal + Bottom flipped mirror reflection!
      drawSharpPhoto(ctx, 0, 0, w, halfH + 1, 'exteriorHome', layers, {
        zoom: 1.14 + kt * 0.08,
        panX: -smear,
        scrim: 0.18,
      });
      drawSharpPhoto(ctx, 0, halfH, w, halfH, 'exteriorHome', layers, {
        zoom: 1.14 + kt * 0.08,
        panX: -smear,
        flipY: true,
        scrim: 0.24,
      });

      // Directional horizontal motion-blur streaks on outer edges (exact 0:13 look!)
      if (layers.kaleidoscopeAndRgbFx && smear > 1) {
        ctx.save();
        ctx.globalAlpha = 0.24;
        drawSharpPhoto(ctx, -smear * 1.4, 0, w, halfH, 'exteriorHome', layers, { zoom: 1.18 });
        drawSharpPhoto(ctx, smear * 1.4, halfH, w, halfH, 'exteriorHome', layers, { zoom: 1.18, flipY: true });
        ctx.restore();
      }

      if (layers.kineticTypography) {
        drawTrackedThinText(
          ctx,
          copy.kaleidoscopeLine,
          w * 0.5,
          h * 0.5,
          (isVertical ? 26 : 32) * s,
          (isVertical ? 10 : 16) * s,
          easeOutQuart(clamp01(kt / 0.35)),
          w * 0.88
        );
      }
    }
  }
  // ACT 4 (10.6 – 14.4s): 3x3 Mosaic + Hollow/Solid "UVSHIELD" + 8-Petal Star Rosettes → Opposing Ribbons → Punch Word
  else if (t < 14.4) {
    const lt = t - 10.6;

    if (lt < 1.85) {
      // Mosaic zoom-out with mixed hollow/solid word + 8-petal rosettes (Matches 0:14–0:15!)
      const cols = isVertical ? 2 : 3;
      const rows = isVertical ? 3 : 3;
      const zoomOut = lerp(1.32, 1.0, easeOutQuart(clamp01(lt / 0.9)));
      drawSeamlessMosaic(ctx, w, h, ALL_PART1_PHOTOS, layers, cols, rows, {
        zoomFactor: zoomOut,
        centerKeyOverride: 'ibrWaterproof',
        timeDrift: lt,
        scrim: 0.24,
      });

      if (layers.kineticTypography) {
        const fontSize = (isVertical ? 66 : 92) * s;
        drawHollowSolidStamp(
          ctx,
          copy.rosetteWord,
          w * 0.5,
          h * 0.5,
          fontSize,
          clamp01((lt - 0.15) / 0.72),
          w * 0.86
        );
      }

      if (layers.kaleidoscopeAndRgbFx) {
        const rx = isVertical ? w * 0.84 : w * 0.72;
        drawStarRosette(ctx, rx, h * 0.44, 15 * s, '#FFD166', clamp01((lt - 0.2) / 0.4), lt * 1.4);
        drawStarRosette(ctx, rx, h * 0.56, 15 * s, copy.accentPinkHex, clamp01((lt - 0.35) / 0.4), -lt * 1.2);
      }
    } else if (lt < 2.95) {
      // Opposing Photo Ribbons (16:9: 3 Horizontal Rows; 4:5 Vertical: Re-architected 3 Vertical Portrait Columns!)
      const rt = lt - 1.85;
      const slide = easeInOutQuint(clamp01(rt / 1.05));

      if (!isVertical) {
        const rowH = h / 3;
        const rowPhotos: [TrendyPhotoKey, TrendyPhotoKey, TrendyPhotoKey][] = [
          ['pressureWash', 'roofCoating', 'exteriorHome'],
          ['waterproofMembrane', 'boundaryWall', 'paintSwatches'],
          ['ibrWaterproof', 'rollerCraft', 'roofAirless'],
        ];
        for (let r = 0; r < 3; r++) {
          const dir = r % 2 === 0 ? 1 : -1;
          const shift = dir * lerp(-w * 0.16, w * 0.16, slide);
          const tileW = w * 0.52;
          for (let k = -1; k <= 2; k++) {
            const pKey = rowPhotos[r][((k + 3) % 3)];
            drawSharpPhoto(ctx, k * tileW + shift, r * rowH, tileW + 1, rowH + 1, pKey, layers, { zoom: 1.08 });
          }
        }
      } else {
        // Native 4:5 Vertical Adaptation: 3 Opposing Vertical Portrait Columns gliding up/down/up!
        const colW = w / 3;
        const colPhotos: [TrendyPhotoKey, TrendyPhotoKey, TrendyPhotoKey][] = [
          ['rollerCraft', 'roofAirless', 'exteriorHome'],
          ['pressureWash', 'boundaryWall', 'waterproofMembrane'],
          ['paintSwatches', 'roofCoating', 'ibrWaterproof'],
        ];
        for (let c = 0; c < 3; c++) {
          const dir = c % 2 === 0 ? 1 : -1;
          const shift = dir * lerp(-h * 0.16, h * 0.16, slide);
          const tileH = h * 0.52;
          for (let k = -1; k <= 2; k++) {
            const pKey = colPhotos[c][((k + 3) % 3)];
            drawSharpPhoto(ctx, c * colW, k * tileH + shift, colW + 1, tileH + 1, pKey, layers, { zoom: 1.08 });
          }
        }
      }
    } else {
      // Bold Punch Word over Full-Bleed Action Shot ("ACTIVE" beat at 0:18–0:19!)
      const pt = lt - 2.95;
      drawSharpPhoto(ctx, 0, 0, w, h, 'roofAirless', layers, {
        zoom: 1.05 + pt * 0.06,
        scrim: 0.24,
      });
      if (layers.kineticTypography) {
        drawHollowSolidStamp(
          ctx,
          copy.punchWord,
          w * 0.5,
          h * 0.5,
          (isVertical ? 76 : 104) * s,
          clamp01(pt / 0.45),
          w * 0.86
        );
      }
    }
  }
  // ACT 5 (14.4 – 18.0s): RGB Split Beat Montage (14.4–15.8s) → Deep-Plum Logo & Contact Outro (15.8–18.0s)
  else {
    const lt = t - 14.4;
    if (lt < 1.45) {
      const idx = Math.min(2, Math.floor(lt / 0.48));
      const flashKeys: TrendyPhotoKey[] = ['exteriorHome', 'roofCoating', 'boundaryWall'];
      const rgbAmt = idx === 2 ? 12 * s : 6 * s;
      drawSharpPhoto(ctx, 0, 0, w, h, flashKeys[idx], layers, {
        zoom: 1.07 + (lt % 0.48) * 0.12,
        scrim: 0.28,
        rgbSplit: rgbAmt,
      });
      if (layers.kineticTypography) {
        drawTrackedThinText(
          ctx,
          copy.finaleTracked,
          w * 0.5,
          h * 0.5,
          (isVertical ? 26 : 32) * s,
          (isVertical ? 10 : 16) * s,
          1,
          w * 0.88
        );
      }
    } else {
      drawTrendyLogoOutro(ctx, w, h, lt - 1.45, layers, copy, isVertical);
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// PART 2 CORE CHOREOGRAPHY (ESTATES, COMPLEXES & VACANT UNITS / NEW BUILDS)
// Mirrors 0:20 – 0:41 of Trendy Intro — Native 16:9 AND Re-Architected 4:5!
// ---------------------------------------------------------------------------
function renderTrendyPart2Core(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTrendyLayerFlags,
  copy: KdpTrendyCustomCopy,
  isVertical: boolean
): void {
  const t = ((timeSec % KDP_TRENDY_DURATION) + KDP_TRENDY_DURATION) % KDP_TRENDY_DURATION;
  const s = isVertical ? Math.min(w / 720, h / 900) : Math.min(w / 1280, h / 720);

  ctx.save();
  ctx.fillStyle = copy.voidHex || '#170F30';
  ctx.fillRect(0, 0, w, h);

  // ACT 1 (0.0 – 3.8s): 2x2 Seamless Quad Horizon (0:21) → 3-Band Architectural Wipe (0:22)
  if (t < 3.8) {
    if (t < 1.95) {
      const halfW = w * 0.5;
      const halfH = h * 0.5;
      const push = easeOutQuart(clamp01(t / 0.55));
      const drift = t * 0.02;

      drawSharpPhoto(ctx, 0, 0, halfW + 1, halfH + 1, 'estateComplex', layers, {
        zoom: 1.05 + drift,
        scrim: 0.22,
      });
      drawSharpPhoto(ctx, halfW, 0, halfW + 1, halfH + 1, 'newbuildFacade', layers, {
        zoom: 1.05 + drift,
        scrim: 0.22,
      });
      drawSharpPhoto(ctx, 0, halfH, halfW + 1, halfH + 1, 'vacantNewbuild', layers, {
        zoom: 1.05 + drift,
        scrim: 0.22,
      });
      drawSharpPhoto(ctx, halfW, halfH, halfW + 1, halfH + 1, 'boundaryWall', layers, {
        zoom: 1.05 + drift,
        scrim: 0.22,
      });

      if (layers.kineticTypography) {
        drawTrackedThinText(
          ctx,
          copy.trackedLine1,
          w * 0.5,
          h * 0.5,
          (isVertical ? 30 : 38) * s,
          (isVertical ? 11 : 18) * s,
          push,
          w * 0.9
        );
      }
    } else {
      // Morphs into 3 Architectural Color/Photo Bands (16:9: 3 Vertical Columns; 4:5: Re-architected 3 Bold Horizontal Tiers!)
      const lt = t - 1.95;
      const wipeP = easeOutExpo(clamp01(lt / 0.62));

      if (!isVertical) {
        const colW = w / 3;
        drawSharpPhoto(ctx, 0, (1 - wipeP) * -h, colW + 1, h, 'vacantNewbuild', layers, {
          zoom: 1.06,
          tint: 'rgba(182, 118, 188, 0.22)',
          scrim: 0.16,
        });
        ctx.fillStyle = '#B8893D'; // Warm architectural ochre band (exact 0:22 center tone!)
        ctx.fillRect(colW, (1 - wipeP) * h, colW + 1, h);
        drawSharpPhoto(ctx, colW * 2, (1 - wipeP) * -h, colW + 1, h, 'estateComplex', layers, {
          zoom: 1.06,
          scrim: 0.16,
        });
      } else {
        // Native 4:5 Vertical Adaptation: 3 Bold Horizontal Architectural Bands gliding left/right/left!
        const rowH = h / 3;
        drawSharpPhoto(ctx, (1 - wipeP) * -w, 0, w, rowH + 1, 'estateComplex', layers, {
          zoom: 1.06,
          scrim: 0.16,
        });
        ctx.fillStyle = '#B8893D';
        ctx.fillRect((1 - wipeP) * w, rowH, w, rowH + 1);
        drawSharpPhoto(ctx, (1 - wipeP) * -w, rowH * 2, w, rowH + 1, 'vacantNewbuild', layers, {
          zoom: 1.06,
          scrim: 0.16,
        });
      }

      if (layers.kineticTypography) {
        drawTrackedThinText(
          ctx,
          copy.trackedLine2,
          w * 0.5,
          h * 0.5,
          (isVertical ? 32 : 42) * s,
          (isVertical ? 14 : 22) * s,
          easeOutQuart(clamp01((lt - 0.12) / 0.45)),
          w * 0.88
        );
      }
    }
  }
  // ACT 2 (3.8 – 7.4s): High-Speed Directional Whip-Pan Carousel (Matches 0:23–0:26!)
  else if (t < 7.4) {
    const lt = t - 3.8;
    const slides: { key: TrendyPhotoKey; suburb: string }[] = [
      { key: 'estateComplex', suburb: 'FEATHERBROOKE ESTATE' },
      { key: 'newbuildFacade', suburb: 'AVIANTO & HOMES HAVEN' },
      { key: 'vacantNewbuild', suburb: 'EMPTY HOMES ONLY' },
      { key: 'boundaryWall', suburb: 'NOORDHEUWEL & KENMARE' },
      { key: 'paintSwatches', suburb: 'PHASED BODY CORPORATES' },
    ];
    const segDur = 3.6 / slides.length; // 0.72s per whip slide
    const idx = Math.min(slides.length - 1, Math.floor(lt / segDur));
    const segT = lt - idx * segDur;
    const whipP = easeInOutExpo(clamp01(segT / 0.28));

    if (idx > 0 && segT < 0.28) {
      const prev = slides[idx - 1];
      const curr = slides[idx];
      if (!isVertical) {
        drawSharpPhoto(ctx, -w * whipP, 0, w, h, prev.key, layers, { zoom: 1.08, scrim: 0.2 });
        drawSharpPhoto(ctx, w * (1 - whipP), 0, w, h, curr.key, layers, { zoom: 1.08, scrim: 0.2 });
      } else {
        drawSharpPhoto(ctx, 0, -h * whipP, w, h, prev.key, layers, { zoom: 1.08, scrim: 0.2 });
        drawSharpPhoto(ctx, 0, h * (1 - whipP), w, h, curr.key, layers, { zoom: 1.08, scrim: 0.2 });
      }
    } else {
      drawSharpPhoto(ctx, 0, 0, w, h, slides[idx].key, layers, {
        zoom: 1.06 + segT * 0.05,
        scrim: 0.24,
      });
    }

    if (layers.kineticTypography) {
      drawTrackedThinText(
        ctx,
        slides[idx].suburb,
        w * 0.5,
        h * 0.5,
        (isVertical ? 22 : 28) * s,
        (isVertical ? 8 : 14) * s,
        easeOutQuart(clamp01(segT / 0.26)),
        w * 0.88
      );
    }
  }
  // ACT 3 (7.4 – 10.8s): Continuous Pull-Out from Hero Vacant Interior into Full Mosaic Wall (Matches 0:27–0:28!)
  else if (t < 10.8) {
    const lt = t - 7.4;
    const cols = isVertical ? 2 : 3;
    const rows = isVertical ? 3 : 3;
    const pullOutP = easeInOutExpo(clamp01((lt - 0.35) / 1.15));
    const zoomFactor = lerp(isVertical ? 2.6 : 2.9, 1.0, pullOutP);

    drawSeamlessMosaic(ctx, w, h, ALL_PART2_PHOTOS, layers, cols, rows, {
      zoomFactor,
      centerKeyOverride: 'vacantNewbuild',
      timeDrift: lt,
      scrim: 0.28,
    });

    if (layers.kineticTypography) {
      drawTrackedThinText(
        ctx,
        copy.kaleidoscopeLine,
        w * 0.5,
        h * 0.5,
        (isVertical ? 24 : 30) * s,
        (isVertical ? 8 : 14) * s,
        easeOutQuart(clamp01((lt - 0.25) / 0.5)),
        w * 0.9
      );
    }
  }
  // ACT 4 (10.8 – 14.4s): Dark-Plum Void Box Punch-In → Hollow-to-Solid "ZEROMESS" → Fast Proof Cuts (Matches 0:29–0:33!)
  else if (t < 14.4) {
    const lt = t - 10.8;

    if (lt < 1.9) {
      // Floats centered inside deep plum void (#170F30), then punches to 100% full-bleed!
      const expandP = easeInOutExpo(clamp01((lt - 0.65) / 0.62));
      const boxW = lerp(w * (isVertical ? 0.64 : 0.48), w, expandP);
      const boxH = lerp(h * (isVertical ? 0.44 : 0.48), h, expandP);
      drawSharpPhoto(
        ctx,
        (w - boxW) * 0.5,
        (h - boxH) * 0.5,
        boxW,
        boxH,
        'newbuildFacade',
        layers,
        { zoom: 1.08 + lt * 0.04, scrim: 0.26 }
      );

      if (layers.kineticTypography) {
        drawHollowSolidStamp(
          ctx,
          copy.punchWord,
          w * 0.5,
          h * 0.5,
          (isVertical ? 68 : 96) * s,
          clamp01((lt - 0.42) / 0.55),
          w * 0.86
        );
      }
    } else {
      // Rapid 0.55s energetic proof cuts ("OWNER MANAGED BY RICO")
      const ct = lt - 1.9;
      const idx = Math.min(2, Math.floor(ct / 0.56));
      const cutKeys: TrendyPhotoKey[] = ['rollerCraft', 'estateComplex', 'exteriorHome'];
      drawSharpPhoto(ctx, 0, 0, w, h, cutKeys[idx], layers, {
        zoom: 1.07 + (ct % 0.56) * 0.08,
        scrim: 0.28,
      });
      if (layers.kineticTypography) {
        drawMixedWeightTitle(
          ctx,
          'OWNER',
          'MANAGED',
          w * 0.5,
          h * 0.5,
          (isVertical ? 56 : 78) * s,
          clamp01(ct / 0.45),
          w * 0.88,
          idx === 0
        );
      }
    }
  }
  // ACT 5 (14.4 – 18.0s): RGB Split Glitch Montage (14.4–15.8s) → Deep-Plum Logo Outro (15.8–18.0s)
  else {
    const lt = t - 14.4;
    if (lt < 1.45) {
      const idx = Math.min(2, Math.floor(lt / 0.48));
      const flashKeys: TrendyPhotoKey[] = ['vacantNewbuild', 'newbuildFacade', 'estateComplex'];
      drawSharpPhoto(ctx, 0, 0, w, h, flashKeys[idx], layers, {
        zoom: 1.07 + (lt % 0.48) * 0.12,
        scrim: 0.28,
        rgbSplit: idx === 2 ? 12 * s : 6 * s,
      });
      if (layers.kineticTypography) {
        drawTrackedThinText(
          ctx,
          copy.finaleTracked,
          w * 0.5,
          h * 0.5,
          (isVertical ? 26 : 32) * s,
          (isVertical ? 10 : 16) * s,
          1,
          w * 0.88
        );
      }
    } else {
      drawTrendyLogoOutro(ctx, w, h, lt - 1.45, layers, copy, isVertical);
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// PUBLIC RENDERERS: STUDIES 66–69 (16:9 LANDSCAPE & NATIVE 4:5 VERTICAL)
// ---------------------------------------------------------------------------
export function renderKdpTrendyPart1Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTrendyLayerFlags = DEFAULT_KDP_TRENDY_LAYERS,
  copy: KdpTrendyCustomCopy = DEFAULT_KDP_TRENDY_PART1_COPY
): void {
  renderTrendyPart1Core(ctx, w, h, timeSec, layers, copy, false);
}

export function renderKdpTrendyPart2Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTrendyLayerFlags = DEFAULT_KDP_TRENDY_LAYERS,
  copy: KdpTrendyCustomCopy = DEFAULT_KDP_TRENDY_PART2_COPY
): void {
  renderTrendyPart2Core(ctx, w, h, timeSec, layers, copy, false);
}

export function renderKdpTrendy4x5Part1Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTrendyLayerFlags = DEFAULT_KDP_TRENDY_LAYERS,
  copy: KdpTrendyCustomCopy = DEFAULT_KDP_TRENDY_PART1_COPY
): void {
  renderTrendyPart1Core(ctx, w, h, timeSec, layers, copy, true);
}

export function renderKdpTrendy4x5Part2Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTrendyLayerFlags = DEFAULT_KDP_TRENDY_LAYERS,
  copy: KdpTrendyCustomCopy = DEFAULT_KDP_TRENDY_PART2_COPY
): void {
  renderTrendyPart2Core(ctx, w, h, timeSec, layers, copy, true);
}
