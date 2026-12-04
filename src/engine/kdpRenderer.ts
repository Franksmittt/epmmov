import heroWideUrl from '../assets/images/kdp_roof_hero_wide_1796385439523.jpg';
import sprayMacroUrl from '../assets/images/kdp_roof_spray_macro_1796385439183.jpg';
import pressureWashUrl from '../assets/images/kdp_roof_pressure_wash_1796385440243.jpg';
import rollerCraftUrl from '../assets/images/kdp_roof_roller_craft_1796385440842.jpg';
import finishedHomeUrl from '../assets/images/kdp_roof_finished_home_1796385442309.jpg';
import { KDP_DURATION, KdpCustomCopy, KdpLayerFlags } from './kdpTimeline';
import { AspectMode } from './timeline';

const KDP_LOGO_URL = '/assets/aistudio/kdp_of_b0158fb0.png';

// ── Math & Exact PAC ■ NYC Cubic-Bezier Easing ──────────────────────────────
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function cubicBezier(x1: number, y1: number, x2: number, y2: number, t: number): number {
  const u = clamp(t, 0, 1);
  if (u === 0 || u === 1) return u;
  // Newton-Raphson solve for parameter s where Bx(s) = u
  let s = u;
  for (let i = 0; i < 6; i++) {
    const inv = 1 - s;
    const bx = 3 * inv * inv * s * x1 + 3 * inv * s * s * x2 + s * s * s;
    const dbx =
      3 * inv * inv * x1 + 6 * inv * s * (x2 - x1) + 3 * s * s * (1 - x2);
    if (Math.abs(dbx) < 1e-5) break;
    s = clamp(s - (bx - u) / dbx, 0, 1);
  }
  const inv = 1 - s;
  return 3 * inv * inv * s * y1 + 3 * inv * s * s * y2 + s * s * s;
}

// Exact Gretel / PAC ■ NYC emphasised expansion & collapse curves
const easePac = (t: number) => cubicBezier(0.76, 0.0, 0.16, 1.0, t);
const easePacFast = (t: number) => cubicBezier(0.82, 0.0, 0.14, 1.0, t);
const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 5);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

function seg(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp((t - start) / (end - start), 0, 1);
}

// ── Asset Loader (Official KDP Logo + 5 High-Res Roof Painting Plates) ──────
type PlateKey = 'heroWide' | 'sprayMacro' | 'pressureWash' | 'rollerCraft' | 'finishedHome';

const PLATE_URLS: Record<PlateKey, string> = {
  heroWide: heroWideUrl,
  sprayMacro: sprayMacroUrl,
  pressureWash: pressureWashUrl,
  rollerCraft: rollerCraftUrl,
  finishedHome: finishedHomeUrl,
};

const loadedPlates: Partial<Record<PlateKey, HTMLImageElement>> = {};
let kdpLogoImg: HTMLImageElement | null = null;
let assetsInitialized = false;

function ensureAssetsLoaded() {
  if (assetsInitialized || typeof window === 'undefined') return;
  assetsInitialized = true;

  (Object.keys(PLATE_URLS) as PlateKey[]).forEach((key) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedPlates[key] = img;
    };
    img.src = PLATE_URLS[key];
  });

  const logo = new Image();
  logo.crossOrigin = 'anonymous';
  logo.onload = () => {
    kdpLogoImg = logo;
  };
  logo.src = KDP_LOGO_URL;
}

function getPlateImage(
  key: PlateKey,
  slotIdx: number,
  customPhotos?: HTMLImageElement[]
): HTMLImageElement | null {
  if (customPhotos && customPhotos.length > 0) {
    const pick = customPhotos[slotIdx % customPhotos.length];
    if (pick && pick.complete && pick.naturalWidth > 0) return pick;
  }
  const builtIn = loadedPlates[key];
  if (builtIn && builtIn.complete && builtIn.naturalWidth > 0) return builtIn;
  return null;
}

// ── Cover-Fit Image Renderer with Architectural Zoom/Pan & Clean Fallback ───
function drawCoverPlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1.0,
  focalX = 0.5,
  focalY = 0.5,
  fallbackHex = '#23282E'
) {
  if (w < 0.75 || h < 0.75) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgAR = img.naturalWidth / img.naturalHeight;
    const boxAR = w / h;
    let drawW: number;
    let drawH: number;

    if (imgAR > boxAR) {
      drawH = h * zoom;
      drawW = drawH * imgAR;
    } else {
      drawW = w * zoom;
      drawH = drawW / imgAR;
    }

    const dx = x + (w - drawW) * focalX;
    const dy = y + (h - drawH) * focalY;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    // Architectural gradient fallback while plate loads
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, fallbackHex);
    grad.addColorStop(1, '#14171A');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();
}

// ── Subtle Archival Linen Paper Grain (Light & Tactile) ─────────────────────
let grainCanvas: HTMLCanvasElement | null = null;
function getGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainCanvas) return grainCanvas;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const g = c.getContext('2d');
  if (!g) return null;
  const imgData = g.createImageData(160, 160);
  const d = imgData.data;
  let seed = 1337;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const n = (seed >>> 24) & 255;
    d[i] = n;
    d[i + 1] = n;
    d[i + 2] = n;
    d[i + 3] = 10;
  }
  g.putImageData(imgData, 0, 0);
  grainCanvas = c;
  return c;
}

function drawSubtlePaperGrain(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = getGrainCanvas();
  if (!g) return;
  const pat = ctx.createPattern(g, 'repeat');
  if (!pat) return;
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// ── Helper: Measure Bold Wide Architectural Flank Typography ────────────────
function getFlankMetrics(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  leftText: string,
  rightText: string
) {
  // Exact PAC ■ NYC vertical cap proportion: ~7.7% of canvas height (37px / 480px)
  // Clamped safely for portrait 9:16 so 4 tiles still breathe cleanly
  const isPortrait = h > w * 1.1;
  const baseCap = isPortrait ? w * 0.068 : h * 0.078;
  const fontSize = Math.max(16, Math.round(baseCap * 1.32));
  const scaleX = 1.08; // wide geometric Swiss sans character (PAC NYC Akzidenz/Extended feel)

  ctx.save();
  ctx.font = `900 ${fontSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  const leftRaw = ctx.measureText(leftText).width * scaleX;
  const rightRaw = ctx.measureText(rightText).width * scaleX;
  ctx.restore();

  // Exact cap height & resting center square size (37×35 in 720×480 = 1.0× cap height)
  const capH = fontSize * 0.72;
  const restSq = Math.round(capH * 1.0);
  const gutter = Math.max(6, Math.round(w * 0.0115));

  return { fontSize, scaleX, leftW: leftRaw, rightW: rightRaw, capH, restSq, gutter };
}

function drawFlankWord(
  ctx: CanvasRenderingContext2D,
  text: string,
  xEdge: number,
  cy: number,
  align: 'left' | 'right',
  fontSize: number,
  scaleX: number,
  inkHex: string,
  alpha = 1
) {
  if (!text || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(xEdge, cy + fontSize * 0.035);
  ctx.scale(scaleX, 1);
  ctx.font = `900 ${fontSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = inkHex;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// ── ACT 01: Paint-Roller Curtain Wipe & Masked Intro Typography (0.00s–2.70s)
function drawRollerIntro(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: KdpCustomCopy,
  layers: KdpLayerFlags
) {
  const ink = copy.inkHex || '#14171A';
  const canvas = copy.canvasHex || '#EBEADD';
  const accent = copy.accentHex || '#C85A32';
  const cx = w * 0.5;
  const cy = h * 0.5;
  const unit = Math.min(w, h);

  // Base deep roof charcoal backdrop
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural roof-ridge diagonal sheen on dark opening
  const bgSheen = ctx.createLinearGradient(0, 0, w, h);
  bgSheen.addColorStop(0, 'rgba(255,255,255,0.035)');
  bgSheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  bgSheen.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = bgSheen;
  ctx.fillRect(0, 0, w, h);

  // 1. Fresh Coat Roller Sweep (0.14s → 1.24s) painting archival linen across charcoal
  const wipeP = easePac(seg(t, 0.14, 1.24));
  const rollerX = lerp(-w * 0.14, w * 1.14, wipeP);
  const paintRightEdge = clamp(rollerX - unit * 0.02, 0, w);

  if (paintRightEdge > 0) {
    ctx.fillStyle = canvas;
    ctx.fillRect(0, 0, paintRightEdge, h);

    // Subtle crisp wet-paint edge sheen while actively rolling
    if (wipeP > 0.02 && wipeP < 0.96) {
      const edgeW = Math.max(8, unit * 0.022);
      const wetGrad = ctx.createLinearGradient(paintRightEdge - edgeW, 0, paintRightEdge, 0);
      wetGrad.addColorStop(0, 'rgba(20, 23, 26, 0)');
      wetGrad.addColorStop(1, 'rgba(20, 23, 26, 0.12)');
      ctx.fillStyle = wetGrad;
      ctx.fillRect(paintRightEdge - edgeW, 0, edgeW, h);
    }
  }

  // Official KDP Roller Logo gliding across the leading paint edge during the wipe!
  if (t >= 0.05 && t < 1.32 && kdpLogoImg) {
    const logoH = unit * 0.24;
    const logoW = logoH * (kdpLogoImg.naturalWidth / Math.max(1, kdpLogoImg.naturalHeight));
    const fadeOut = 1 - seg(t, 1.12, 1.3);
    ctx.save();
    ctx.globalAlpha = 0.96 * fadeOut;
    ctx.translate(rollerX - logoW * 0.12, cy);
    // Slight forward kinetic tilt while rolling paint
    const tilt = Math.sin(wipeP * Math.PI) * 0.04;
    ctx.rotate(tilt);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 18;
    ctx.drawImage(kdpLogoImg, -logoW * 0.5, -logoH * 0.5, logoW, logoH);
    ctx.restore();
  }

  // 2. Masked Baseline-Reveal Intro Headline ("ROOF PAINTING / KRUGERSDORP · WEST RAND")
  // Appears as fresh linen settles (0.96s → 2.18s), clips smoothly away into KDP ■ ROOF (2.18s → 2.55s)
  if (layers.flankingType && t >= 0.92 && t < 2.52) {
    const inP = easeOutQuint(seg(t, 0.94, 1.48));
    const outP = easePac(seg(t, 2.02, 2.46));
    const head = (copy.introHeadline || 'ROOF PAINTING').trim().toUpperCase();
    const sub = (copy.introSubline || 'KRUGERSDORP · WEST RAND').trim().toUpperCase();

    const headSize = Math.round(unit * (w > h ? 0.115 : 0.088));
    const subSize = Math.round(unit * (w > h ? 0.025 : 0.022));

    // Reveal headline inside a crisp horizontal baseline clip mask (Wagtail fusion)
    const clipH = headSize * 1.25;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, cy - clipH * 0.72, w, clipH);
    ctx.clip();

    ctx.font = `900 ${headSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    const headY = lerp(cy + clipH * 0.65, cy - unit * 0.025, inP) - outP * clipH * 0.95;
    ctx.globalAlpha = clamp(inP * 1.6, 0, 1) * (1 - outP);
    ctx.fillText(head, cx, headY);
    ctx.restore();

    // Center-out terracotta architectural hairline
    const ruleW = unit * 0.22 * easeOutCubic(seg(t, 1.08, 1.48)) * (1 - outP);
    if (ruleW > 1) {
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 1 - outP;
      ctx.fillRect(cx - ruleW * 0.5, cy + headSize * 0.48, ruleW, Math.max(2.5, unit * 0.0055));
      ctx.restore();
    }

    // Tracked subtitle below rule
    if (sub) {
      const subIn = easeOutCubic(seg(t, 1.15, 1.6));
      ctx.save();
      ctx.globalAlpha = subIn * (1 - outP) * 0.78;
      ctx.font = `700 ${subSize}px "Plus Jakarta Sans", "Archivo", sans-serif`;
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const chars = sub.split('');
      const gap = subSize * 0.28;
      const totalW =
        chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
        Math.max(0, chars.length - 1) * gap;
      let sx = cx - totalW * 0.5;
      const sy = cy + headSize * 0.48 + unit * 0.048 + (1 - subIn) * 10;
      for (const ch of chars) {
        const cw = ctx.measureText(ch).width;
        ctx.fillText(ch, sx + cw * 0.5, sy);
        sx += cw + gap;
      }
      ctx.restore();
    }
  }

  // 3. Caliper Lockup Entrance ("KDP ■ ROOF") cleanly snapping into resting position (2.32s → 2.70s)
  if (t >= 2.3) {
    const lockP = easeOutQuint(seg(t, 2.3, 2.68));
    const leftText = (copy.flankLeft || 'KDP').trim().toUpperCase();
    const rightText = (copy.flankRight || 'ROOF').trim().toUpperCase();
    const m = getFlankMetrics(ctx, w, h, leftText, rightText);

    const sqW = m.restSq * lockP;
    const sqH = m.restSq * lockP;
    const halfGap = sqW * 0.5 + m.gutter;
    const slideExtra = (1 - lockP) * unit * 0.06;

    if (layers.modularPortals && sqW > 0.5) {
      ctx.fillStyle = ink;
      ctx.fillRect(cx - sqW * 0.5, cy - sqH * 0.5, sqW, sqH);
    }

    if (layers.flankingType) {
      drawFlankWord(
        ctx,
        leftText,
        cx - halfGap - slideExtra,
        cy,
        'right',
        m.fontSize,
        m.scaleX,
        ink,
        lockP
      );
      drawFlankWord(
        ctx,
        rightText,
        cx + halfGap + slideExtra,
        cy,
        'left',
        m.fontSize,
        m.scaleX,
        ink,
        lockP
      );
    }
  }
}

// ── ACT 02–04: Exact PAC ■ NYC Modular Caliper Engine (2.70s – 11.45s) ──────
interface TileSpec {
  plate: PlateKey;
  slotIdx: number;
  w: number;
  h: number;
  zoom: number;
  focalX: number;
  focalY: number;
  solidMix?: number; // 0 = full photo, 1 = solid charcoal ink square
}

function drawModularSequence(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: KdpCustomCopy,
  layers: KdpLayerFlags,
  customPhotos?: HTMLImageElement[]
) {
  const ink = copy.inkHex || '#14171A';
  const canvas = copy.canvasHex || '#EBEADD';
  const cx = w * 0.5;
  const cy = h * 0.5;

  const leftText = (copy.flankLeft || 'KDP').trim().toUpperCase();
  const rightText = (copy.flankRight || 'ROOF').trim().toUpperCase();
  const m = getFlankMetrics(ctx, w, h, leftText, rightText);

  // Archival PAC ■ NYC warm gallery linen background
  ctx.fillStyle = canvas;
  ctx.fillRect(0, 0, w, h);

  // Responsive reference scale matching exact 720×480 PAC ■ NYC proportions
  const isPortrait = h > w * 1.1;
  const heroSqSize = isPortrait ? w * 0.72 : h * 0.742; // 356 / 480 = 0.742
  const pullbackSqSize = isPortrait ? w * 0.36 : h * 0.39; // 187 / 480 = 0.390

  // Available width for the 4-tile accordion between KDP and ROOF with exact gutters
  const maxAccordionSpan = Math.max(
    w * 0.42,
    w - (m.leftW + m.rightW) - m.gutter * 7 - w * 0.036
  );

  // Exact measured PAC ■ NYC 4-tile horizontal & vertical proportions (from f=330 @ 720×480):
  // Tile 1: 90×91  | Tile 2: 174×215 | Tile 3: 55×53 | Tile 4: 138×171 (total W = 457 + 3*8 = 481)
  const rawTotalW = 90 + 174 + 55 + 138;
  const tileScale = Math.min(
    (maxAccordionSpan - m.gutter * 3) / rawTotalW,
    (h * 0.47) / 215
  );

  const t1W = 90 * tileScale;
  const t1H = 91 * tileScale;
  const t2W = 174 * tileScale;
  const t2H = 215 * tileScale;
  const t3W = 55 * tileScale;
  const t3H = 53 * tileScale;
  const t4W = 138 * tileScale;
  const t4H = 171 * tileScale;

  // Build active horizontal tiles for current timestamp
  const tiles: TileSpec[] = [];

  if (t < 8.15) {
    // SINGLE EXPANDING / FULL-BLEED / PULL-BACK PORTAL (2.70s – 8.15s)
    let boxW = m.restSq;
    let boxH = m.restSq;
    let solidMix = 1.0;
    let activePlate: PlateKey = 'heroWide';
    let slotIdx = 0;
    let zoom = 1.02;
    let focalX = 0.5;
    let focalY = 0.5;

    if (t < 4.75) {
      // ACT 02: Square bloom (2.82s → 3.92s) + poised architectural hold (3.92s → 4.75s)
      const expP = easePac(seg(t, 2.82, 3.92));
      boxW = lerp(m.restSq, heroSqSize, expP);
      boxH = lerp(m.restSq, heroSqSize, expP);
      // Photo reveals crisply as soon as the square starts opening (exact PAC NYC magic!)
      solidMix = 1 - clamp(seg(t, 2.94, 3.16), 0, 1);
      zoom = lerp(1.16, 1.04, expP) + seg(t, 3.92, 4.75) * 0.03;
      activePlate = 'heroWide';
      slotIdx = 0;
    } else if (t < 7.45) {
      // ACT 03: Steep dive into 100% full-bleed (4.75s → 5.45s) + hard cut to Spray Macro at 6.15s!
      const diveP = easePacFast(seg(t, 4.75, 5.45));
      boxW = lerp(heroSqSize, w + 2, diveP);
      boxH = lerp(heroSqSize, h + 2, diveP);
      solidMix = 0;

      if (t < 6.15) {
        activePlate = 'heroWide';
        slotIdx = 0;
        zoom = 1.07 + seg(t, 4.75, 6.15) * 0.08;
      } else {
        // Hard cinematic cut inside full-bleed to airless spray macro!
        activePlate = 'sprayMacro';
        slotIdx = 1;
        zoom = 1.02 + seg(t, 6.15, 7.45) * 0.08;
        focalX = lerp(0.46, 0.54, seg(t, 6.15, 7.45));
      }
    } else {
      // ACT 04 Start: Elastic pull-back from full-bleed (7.45s → 8.08s) to centered pullback square
      const pullP = easePac(seg(t, 7.45, 8.08));
      boxW = lerp(w + 2, pullbackSqSize, pullP);
      boxH = lerp(h + 2, pullbackSqSize, pullP);
      solidMix = 0;
      activePlate = 'pressureWash';
      slotIdx = 2;
      zoom = lerp(1.14, 1.04, pullP);
    }

    tiles.push({
      plate: activePlate,
      slotIdx,
      w: boxW,
      h: boxH,
      zoom,
      focalX,
      focalY,
      solidMix,
    });
  } else if (t < 10.9) {
    // ACT 04 CORE: 4-TILE ASYMMETRIC MODULAR ACCORDION (8.15s – 10.90s)
    // Open staggers left-to-right (110ms intervals); close cascades right-to-left!
    const t1Morph = easePac(seg(t, 8.15, 8.55));
    const open2 = easePac(seg(t, 8.26, 8.66));
    const open3 = easePac(seg(t, 8.42, 8.8));
    const open4 = easePac(seg(t, 8.58, 8.98));

    const close4 = easePacFast(seg(t, 10.22, 10.48));
    const close3 = easePacFast(seg(t, 10.34, 10.58));
    const close2 = easePacFast(seg(t, 10.48, 10.82));

    const p2 = clamp(open2 * (1 - close2), 0, 1);
    const p3 = clamp(open3 * (1 - close3), 0, 1);
    const p4 = clamp(open4 * (1 - close4), 0, 1);

    const breathe = seg(t, 8.15, 10.9);

    // Tile 1 (1:1 Square — Pressure Wash Prep)
    tiles.push({
      plate: 'pressureWash',
      slotIdx: 2,
      w: lerp(pullbackSqSize, t1W, t1Morph),
      h: lerp(pullbackSqSize, t1H, t1Morph),
      zoom: 1.04 + breathe * 0.08,
      focalX: 0.54,
      focalY: 0.5,
    });

    // Tile 2 (4:5 Tall Editorial Hero — Master Roller Application)
    if (layers.fourTileAccordion && p2 > 0.005) {
      tiles.push({
        plate: 'rollerCraft',
        slotIdx: 3,
        w: t2W * p2,
        h: t2H * lerp(0.72, 1.0, p2),
        zoom: 1.02 + breathe * 0.07,
        focalX: 0.5,
        focalY: 0.36,
      });
    }

    // Tile 3 (1:1 Micro Square — Macro Wet Charcoal Spray Texture)
    if (layers.fourTileAccordion && p3 > 0.005) {
      tiles.push({
        plate: 'sprayMacro',
        slotIdx: 1,
        w: t3W * p3,
        h: t3H * lerp(0.6, 1.0, p3),
        zoom: 1.85 + breathe * 0.12,
        focalX: 0.56,
        focalY: 0.58,
      });
    }

    // Tile 4 (4:5 Portrait — Finished Restored Krugersdorp Home)
    if (layers.fourTileAccordion && p4 > 0.005) {
      tiles.push({
        plate: 'finishedHome',
        slotIdx: 4,
        w: t4W * p4,
        h: t4H * lerp(0.7, 1.0, p4),
        zoom: 1.03 + breathe * 0.07,
        focalX: 0.5,
        focalY: 0.32,
      });
    }
  } else {
    // ACT 04 CLOSE: Tile 1 holds briefly (10.90s–11.12s) then snaps to resting ■ square (11.12s–11.45s)
    const snapP = easePac(seg(t, 11.1, 11.42));
    tiles.push({
      plate: 'pressureWash',
      slotIdx: 2,
      w: lerp(t1W, m.restSq, snapP),
      h: lerp(t1H, m.restSq, snapP),
      zoom: 1.12,
      focalX: 0.54,
      focalY: 0.5,
      solidMix: clamp(seg(t, 11.2, 11.38), 0, 1),
    });
  }

  // Compute exact symmetric horizontal assembly centered at cx
  const activeCount = tiles.length;
  const totalTilesW = tiles.reduce((sum, tile) => sum + tile.w, 0);
  const totalInnerGutters = Math.max(0, activeCount - 1) * m.gutter;
  const clusterW = totalTilesW + totalInnerGutters;
  const clusterLeft = cx - clusterW * 0.5;
  const clusterRight = cx + clusterW * 0.5;

  // Draw flanking KDP (left) & ROOF (right) pushed cleanly outward by the living cluster!
  if (layers.flankingType) {
    drawFlankWord(
      ctx,
      leftText,
      clusterLeft - m.gutter,
      cy,
      'right',
      m.fontSize,
      m.scaleX,
      ink
    );
    drawFlankWord(
      ctx,
      rightText,
      clusterRight + m.gutter,
      cy,
      'left',
      m.fontSize,
      m.scaleX,
      ink
    );
  }

  // Draw all active razor-edge modular apertures centered vertically on cy
  if (layers.modularPortals) {
    let cursorX = clusterLeft;
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const tx = cursorX;
      const ty = cy - tile.h * 0.5;
      const solidMix = tile.solidMix ?? 0;

      if (layers.photoPlates && solidMix < 0.995) {
        const img = getPlateImage(tile.plate, tile.slotIdx, customPhotos);
        drawCoverPlate(ctx, img, tx, ty, tile.w, tile.h, tile.zoom, tile.focalX, tile.focalY, ink);
      }

      if (solidMix > 0.005 || !layers.photoPlates) {
        ctx.save();
        ctx.globalAlpha = layers.photoPlates ? solidMix : 1;
        ctx.fillStyle = ink;
        ctx.fillRect(tx, ty, tile.w, tile.h);
        ctx.restore();
      }

      cursorX += tile.w + m.gutter;
    }
  }
}

// ── ACT 05: Architectural Charcoal Curtain & Official KDP Logo Outro (11.45s–15.00s)
function drawKdpLogoOutro(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: KdpCustomCopy,
  layers: KdpLayerFlags
) {
  const ink = copy.inkHex || '#14171A';
  const canvas = copy.canvasHex || '#EBEADD';
  const accent = copy.accentHex || '#C85A32';
  const cx = w * 0.5;
  const cy = h * 0.5;
  const unit = Math.min(w, h);

  const leftText = (copy.flankLeft || 'KDP').trim().toUpperCase();
  const rightText = (copy.flankRight || 'ROOF').trim().toUpperCase();
  const m = getFlankMetrics(ctx, w, h, leftText, rightText);

  // Underlying warm linen canvas before the ■ square expands into the dark studio panel
  ctx.fillStyle = canvas;
  ctx.fillRect(0, 0, w, h);

  // Center-out expansion of the resting ■ square into full-frame deep roof charcoal (#14171A)
  const expandP = easePac(seg(t, 11.52, 12.18));
  const panelW = lerp(m.restSq, w + 4, expandP);
  const panelH = lerp(m.restSq, h + 4, expandP);

  // Push KDP & ROOF smoothly off the edges as the charcoal panel takes over
  if (layers.flankingType && expandP < 0.96) {
    drawFlankWord(
      ctx,
      leftText,
      cx - panelW * 0.5 - m.gutter,
      cy,
      'right',
      m.fontSize,
      m.scaleX,
      ink
    );
    drawFlankWord(
      ctx,
      rightText,
      cx + panelW * 0.5 + m.gutter,
      cy,
      'left',
      m.fontSize,
      m.scaleX,
      ink
    );
  }

  // Deep matte roof charcoal panel
  ctx.fillStyle = ink;
  ctx.fillRect(cx - panelW * 0.5, cy - panelH * 0.5, panelW, panelH);

  if (!layers.outroLogo || t < 12.02) return;

  // Soft loop-closing fade on final 0.35s so the 15.0s loop returns cleanly to Act 01 charcoal
  const loopFadeOut = 1 - seg(t, 14.62, 14.98);

  // Subtle architectural studio radial depth behind the warm linen KDP logo
  const halo = ctx.createRadialGradient(cx, cy - unit * 0.04, unit * 0.05, cx, cy, unit * 0.72);
  halo.addColorStop(0, `rgba(225, 213, 206, ${0.065 * loopFadeOut})`);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // 1. Official Krugersdorp Painters Paint-Roller Logo (/assets/aistudio/kdp_of_b0158fb0.png)
  const logoIn = easeOutQuint(seg(t, 12.05, 12.75));
  const logoScale = lerp(0.92, 1.0, logoIn);
  const logoY = cy - unit * 0.115 + (1 - logoIn) * unit * 0.035;

  const targetLogoW = Math.min(w * 0.52, unit * 0.56);
  let targetLogoH = targetLogoW * 0.54;

  ctx.save();
  ctx.globalAlpha = logoIn * loopFadeOut;
  ctx.translate(cx, logoY);
  ctx.scale(logoScale, logoScale);

  if (kdpLogoImg && kdpLogoImg.naturalWidth > 0) {
    targetLogoH = targetLogoW * (kdpLogoImg.naturalHeight / kdpLogoImg.naturalWidth);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 22;
    ctx.drawImage(kdpLogoImg, -targetLogoW * 0.5, -targetLogoH * 0.5, targetLogoW, targetLogoH);
  } else {
    ctx.fillStyle = '#E1D5CE';
    ctx.font = `900 ${Math.round(unit * 0.16)}px "Archivo", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KDP', 0, 0);
  }
  ctx.restore();

  // 2. Center-out terracotta architectural accent rule
  const ruleIn = easeOutCubic(seg(t, 12.35, 12.88));
  const ruleW = Math.min(w * 0.34, unit * 0.32) * ruleIn;
  const ruleY = logoY + targetLogoH * 0.5 + unit * 0.055;
  if (ruleW > 1) {
    ctx.save();
    ctx.globalAlpha = loopFadeOut;
    ctx.fillStyle = accent;
    ctx.fillRect(cx - ruleW * 0.5, ruleY, ruleW, Math.max(2.5, unit * 0.005));
    ctx.restore();
  }

  // 3. Brand Wordmark: KRUGERSDORP PAINTING
  const brand = (copy.outroBrand || 'KRUGERSDORP PAINTING').trim().toUpperCase();
  if (brand) {
    const brandIn = easeOutCubic(seg(t, 12.48, 13.0));
    const brandSize = Math.round(unit * (w > h ? 0.044 : 0.046));
    const brandY = ruleY + unit * 0.068;

    ctx.save();
    ctx.globalAlpha = brandIn * loopFadeOut;
    ctx.font = `800 ${brandSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#EBEADD';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const chars = brand.split('');
    const gap = brandSize * 0.16;
    const totalW =
      chars.reduce((a, c) => a + ctx.measureText(c).width, 0) +
      Math.max(0, chars.length - 1) * gap;
    const fitScale = totalW > w * 0.86 ? (w * 0.86) / totalW : 1;
    ctx.translate(cx, brandY + (1 - brandIn) * 10);
    ctx.scale(fitScale, fitScale);
    let sx = -totalW * 0.5;
    for (const ch of chars) {
      const cw = ctx.measureText(ch).width;
      ctx.fillText(ch, sx + cw * 0.5, 0);
      sx += cw + gap;
    }
    ctx.restore();
  }

  // 4. Clean Unboxed Services & Contact Metadata Lines (Zero-Pill Editorial Style)
  const services = (copy.outroServices || '').trim().toUpperCase();
  const contact = (copy.outroContact || '').trim().toUpperCase();
  const metaIn = easeOutCubic(seg(t, 12.68, 13.22));

  if (services) {
    const sSize = Math.round(unit * (w > h ? 0.021 : 0.022));
    ctx.save();
    ctx.globalAlpha = metaIn * loopFadeOut * 0.72;
    ctx.font = `600 ${sSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#E1D5CE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const maxW = w * 0.86;
    const mW = ctx.measureText(services).width;
    const fit = mW > maxW && mW > 0 ? maxW / mW : 1;
    ctx.translate(cx, ruleY + unit * 0.125 + (1 - metaIn) * 8);
    ctx.scale(fit, fit);
    ctx.fillText(services, 0, 0);
    ctx.restore();
  }

  if (contact) {
    const cSize = Math.round(unit * (w > h ? 0.0185 : 0.02));
    ctx.save();
    ctx.globalAlpha = metaIn * loopFadeOut * 0.55;
    ctx.font = `500 ${cSize}px "JetBrains Mono", "Plus Jakarta Sans", monospace`;
    ctx.fillStyle = '#E1D5CE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(contact, cx, ruleY + unit * 0.172 + (1 - metaIn) * 8);
    ctx.restore();
  }
}

// ── Master 60fps Canvas Frame Renderer (Project 20) ─────────────────────────
export function renderKdpFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: KdpLayerFlags,
  copy: KdpCustomCopy,
  _aspect: AspectMode,
  customPhotos?: HTMLImageElement[]
): void {
  ensureAssetsLoaded();

  const t = ((timeSec % KDP_DURATION) + KDP_DURATION) % KDP_DURATION;

  ctx.save();
  if (t < 2.7 && layers.rollerIntro) {
    drawRollerIntro(ctx, width, height, t, copy, layers);
  } else if (t < 11.45) {
    drawModularSequence(ctx, width, height, t, copy, layers, customPhotos);
  } else {
    drawKdpLogoOutro(ctx, width, height, t, copy, layers);
  }

  // Subtle archival paper grain across the gallery linen acts
  if (layers.paperGrain && t >= 0.4 && t < 11.9) {
    drawSubtlePaperGrain(ctx, width, height);
  }

  ctx.restore();
}
