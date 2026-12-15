import {
  DEFAULT_KDP_TNF_LAYERS,
  DEFAULT_KDP_TNF_NUPTSE_COPY,
  DEFAULT_KDP_TNF_THERMO_COPY,
  KDP_TNF_DURATION,
  KdpTnfCustomCopy,
  KdpTnfLayerFlags,
} from './kdpTnfTimeline';

// Exclusive Documentary Krugersdorp Painting Photo Set for Studies 76–79 (Zero overlap with 3D Postcard Flip)
import tnfCobaltBrickUrl from '../assets/images/kdp_tnf_cobalt_brick_1797101277081.jpg';
import tnfCorrugatedIbrUrl from '../assets/images/kdp_tnf_corrugated_ibr_1797101276534.jpg';
import tnfExteriorHeroUrl from '../assets/images/kdp_tnf_real_boundary_roll_1797106335795.jpg';
import tnfRicoPortraitUrl from '../assets/images/kdp_tnf_real_ibr_roll_1797106330841.jpg';
import tnfRoofMacroUrl from '../assets/images/kdp_real_pressure_wash_1797105662447.jpg';
import tnfVacantArchUrl from '../assets/images/kdp_tnf_real_tape_peel_1797106336655.jpg';

// Supporting Exclusive Documentary & Surface Macro Set for Studies 76–79
import mmgRoofRidgeUrl from '../assets/images/kdp_tnf_real_boots_spray_1797106329630.jpg';
import mmgRollerEdgeUrl from '../assets/images/kdp_tnf_real_sheepskin_wall_1797106334649.jpg';
import mmgEstateAerialUrl from '../assets/images/kdp_tnf_real_boundary_roll_1797106335795.jpg';
import mmgScaffoldingUrl from '../assets/images/kdp_tnf_real_ibr_roll_1797106330841.jpg';
import mmgPainterPortraitUrl from '../assets/images/kdp_tnf_real_boots_spray_1797106329630.jpg';
import kdpPressureWashUrl from '../assets/images/kdp_real_pressure_wash_1797105662447.jpg';
import kdpRoofSprayUrl from '../assets/images/kdp_tnf_real_boots_spray_1797106329630.jpg';
import kdpWaterproofUrl from '../assets/images/kdp_tnf_real_membrane_brush_1797106336722.jpg';
import kdpBoundaryWallUrl from '../assets/images/kdp_tnf_real_boundary_roll_1797106335795.jpg';
import kdpExteriorHomeUrl from '../assets/images/kdp_tnf_real_sheepskin_wall_1797106334649.jpg';
import kdpEstateComplexUrl from '../assets/images/kdp_tnf_real_membrane_brush_1797106336722.jpg';
import kdpRoofCoatingUrl from '../assets/images/kdp_tnf_real_ibr_roll_1797106330841.jpg';

type PhotoKey =
  | 'cobaltBrick'
  | 'corrugatedIbr'
  | 'exteriorHero'
  | 'ricoPortrait'
  | 'roofMacro'
  | 'vacantArch'
  | 'roofRidge'
  | 'rollerEdge'
  | 'estateAerial'
  | 'scaffolding'
  | 'painterPortrait'
  | 'pressureWash'
  | 'roofSpray'
  | 'waterproof'
  | 'boundaryWall'
  | 'exteriorHome'
  | 'estateComplex'
  | 'roofCoating';

const PHOTO_URLS: Record<PhotoKey, string> = {
  cobaltBrick: tnfCobaltBrickUrl,
  corrugatedIbr: tnfCorrugatedIbrUrl,
  exteriorHero: tnfExteriorHeroUrl,
  ricoPortrait: tnfRicoPortraitUrl,
  roofMacro: tnfRoofMacroUrl,
  vacantArch: tnfVacantArchUrl,
  roofRidge: mmgRoofRidgeUrl,
  rollerEdge: mmgRollerEdgeUrl,
  estateAerial: mmgEstateAerialUrl,
  scaffolding: mmgScaffoldingUrl,
  painterPortrait: mmgPainterPortraitUrl,
  pressureWash: kdpPressureWashUrl,
  roofSpray: kdpRoofSprayUrl,
  waterproof: kdpWaterproofUrl,
  boundaryWall: kdpBoundaryWallUrl,
  exteriorHome: kdpExteriorHomeUrl,
  estateComplex: kdpEstateComplexUrl,
  roofCoating: kdpRoofCoatingUrl,
};

const imgCache: Partial<Record<PhotoKey, HTMLImageElement>> = {};
let charcoalGrainPatternCanvas: HTMLCanvasElement | null = null;

function getPhoto(key: PhotoKey): HTMLImageElement | null {
  let img = imgCache[key];
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = PHOTO_URLS[key];
    imgCache[key] = img;
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function warmUpKdpTnfAssets(): void {
  (Object.keys(PHOTO_URLS) as PhotoKey[]).forEach((k) => {
    getPhoto(k);
  });
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutExpo(t: number): number {
  const c = clamp01(t);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Generates the signature mottled matte charcoal-black editorial cloth/stone backdrop
 * visible throughout both reference videos (rich organic dark texture, never sterile flat black).
 */
function getCharcoalTextureCanvas(): HTMLCanvasElement {
  if (charcoalGrainPatternCanvas) return charcoalGrainPatternCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#0B0B0D';
    g.fillRect(0, 0, 256, 256);

    // Soft organic matte mottling blobs (deterministic pseudo-random)
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 65; i++) {
      const cx = rand() * 256;
      const cy = rand() * 256;
      const r = 18 + rand() * 54;
      const light = rand() > 0.45;
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, light ? 'rgba(255,255,255,0.036)' : 'rgba(0,0,0,0.22)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
    }

    // Fine editorial film grain specks
    const imgData = g.getImageData(0, 0, 256, 256);
    const d = imgData.data;
    for (let p = 0; p < d.length; p += 4) {
      const n = (rand() - 0.5) * 14;
      d[p] = Math.max(0, Math.min(255, d[p] + n));
      d[p + 1] = Math.max(0, Math.min(255, d[p + 1] + n));
      d[p + 2] = Math.max(0, Math.min(255, d[p + 2] + n));
    }
    g.putImageData(imgData, 0, 0);
  }
  charcoalGrainPatternCanvas = c;
  return c;
}

function drawCharcoalBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgHex: string,
  withGrain: boolean,
  t: number
): void {
  ctx.fillStyle = bgHex || '#0B0B0D';
  ctx.fillRect(0, 0, w, h);

  if (!withGrain) return;

  ctx.save();
  const tex = getCharcoalTextureCanvas();
  const pat = ctx.createPattern(tex, 'repeat');
  if (pat) {
    // Subtle 12fps editorial film-grain drift matching the organic living dark canvas
    const step = Math.floor(t * 12);
    const ox = ((step * 37) % 128) - 64;
    const oy = ((step * 53) % 128) - 64;
    ctx.globalAlpha = 0.85;
    ctx.translate(ox, oy);
    ctx.fillStyle = pat;
    ctx.fillRect(-ox, -oy, w + 128, h + 128);
  }
  ctx.restore();

  // Subtle edge vignette for museum-grade depth
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Draws a crisp photo inside an arbitrary sharp rectangular mask with cover-fit,
 * zoom, focal point (fx, fy in 0..1), and optional subtle architectural contrast polish.
 */
function drawPhotoRect(
  ctx: CanvasRenderingContext2D,
  key: PhotoKey,
  x: number,
  y: number,
  rw: number,
  rh: number,
  opts?: {
    zoom?: number;
    fx?: number;
    fy?: number;
    panX?: number;
    panY?: number;
    enabled?: boolean;
    tintOverlay?: string;
  }
): void {
  if (rw <= 0.5 || rh <= 0.5) return;
  const zoom = opts?.zoom ?? 1.02;
  const fx = opts?.fx ?? 0.5;
  const fy = opts?.fy ?? 0.5;
  const panX = opts?.panX ?? 0;
  const panY = opts?.panY ?? 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, rw, rh);
  ctx.clip();

  if (opts?.enabled === false) {
    ctx.fillStyle = '#181B22';
    ctx.fillRect(x, y, rw, rh);
    ctx.restore();
    return;
  }

  const img = getPhoto(key);
  if (img) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(rw / iw, rh / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (rw - dw) * fx + panX;
    const dy = y + (rh - dh) * fy + panY;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#191D24';
    ctx.fillRect(x, y, rw, rh);
  }

  if (opts?.tintOverlay) {
    ctx.fillStyle = opts.tintOverlay;
    ctx.fillRect(x, y, rw, rh);
  }

  ctx.restore();
}

/**
 * Draws the unmistakable Swiss bold white uppercase single-word interstitial title card
 * (e.g. "EXTERIOR.", "WATERPROOF.", "FLAWLESS." / "ROOFING.", "ESTATES.", "FOREVER.")
 * centered over the mottled matte charcoal canvas.
 */
function drawSwissInterstitial(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  word: string,
  localT: number,
  is4x5: boolean,
  copy: KdpTnfCustomCopy,
  layers: KdpTnfLayerFlags,
  globalT: number
): void {
  drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, globalT);
  if (!layers.swissInterstitials) return;

  const text = (word || '').trim().toUpperCase();
  if (!text) return;

  // Ultra-subtle crisp pop settle (1.035 → 1.00 over first 0.14s) matching reference impact
  const settle = easeOutExpo(localT / 0.16);
  const scale = lerp(1.045, 1.0, settle);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(scale, scale);

  // Calibrate font size dynamically so word occupies ~74% width on 9:16 and ~68% width on 4:5
  const targetMaxW = w * (is4x5 ? 0.72 : 0.80);
  let fontSize = Math.round(w * (is4x5 ? 0.105 : 0.118));
  ctx.font = `900 ${fontSize}px "Helvetica Neue", "Inter", Arial, sans-serif`;
  const measured = ctx.measureText(text).width;
  if (measured > targetMaxW) {
    fontSize = Math.round(fontSize * (targetMaxW / measured));
    ctx.font = `900 ${fontSize}px "Helvetica Neue", "Inter", Arial, sans-serif`;
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/**
 * Draws the iconic Dual-Column Editorial End-Card Lockup mirroring both reference outros:
 *   Left column: 3-line stacked bold white uppercase tagline (tight leading)
 *   Right column: Bold stacked KRUGERSDORP / PAINTING + crisp geometric 3-arc dome/roller emblem
 *   Anchored cleanly below with crisp micro contact bar (076 471 9933 · KRUGERSDORPPAINTING.CO.ZA)
 */
function drawEditorialOutroLockup(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  durationLeft: number,
  is4x5: boolean,
  copy: KdpTnfCustomCopy,
  layers: KdpTnfLayerFlags,
  globalT: number
): void {
  drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, globalT);

  // Clean fade-to-black tail on final 0.45s
  const fadeOut = localT > durationLeft - 0.45 ? 1 - clamp01((localT - (durationLeft - 0.45)) / 0.42) : 1;
  const popIn = easeOutCubic(localT / 0.12);

  ctx.save();
  ctx.globalAlpha = popIn * fadeOut;

  const centerY = h * 0.485;
  const blockW = w * (is4x5 ? 0.74 : 0.82);
  const leftX = (w - blockW) * 0.5;
  const rightEdge = leftX + blockW;

  // --- LEFT COLUMN: 3-line stacked bold white statement ---
  const leftSize = Math.round(w * (is4x5 ? 0.036 : 0.041));
  const lineH = leftSize * 1.08;
  ctx.font = `900 ${leftSize}px "Helvetica Neue", "Inter", Arial, sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.fillText(copy.outroLeftLine1.toUpperCase(), leftX, centerY - lineH);
  ctx.fillText(copy.outroLeftLine2.toUpperCase(), leftX, centerY);
  ctx.fillText(copy.outroLeftLine3.toUpperCase(), leftX, centerY + lineH);

  // --- RIGHT COLUMN: Brand Wordmark + 3-Arc Architectural Dome/Roller Emblem ---
  const domeR = w * (is4x5 ? 0.044 : 0.050);
  const domeBaseX = rightEdge - domeR;
  const domeBaseY = centerY + lineH * 1.15;

  // Draw the crisp 3-concentric-quarter-arc architectural dome emblem (mirroring TNF geometry)
  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineCap = 'butt';
  const strokeW = Math.max(2.5, domeR * 0.175);
  ctx.lineWidth = strokeW;
  const radii = [domeR * 0.92, domeR * 0.62, domeR * 0.32];
  for (const r of radii) {
    ctx.beginPath();
    // Quarter arch curving upward-right from domeBaseX - domeR*0.2
    ctx.arc(domeBaseX - domeR * 0.08, domeBaseY, r, -Math.PI * 0.5, 0, false);
    ctx.stroke();
  }
  // Crisp solid base dot at bottom-left corner of the arch
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(domeBaseX - domeR * 0.08, domeBaseY, strokeW * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Stacked right-aligned brand wordmark flush against the left side of the 3-arc emblem
  const wordX = domeBaseX - domeR * 0.28;
  const brandSize = Math.round(w * (is4x5 ? 0.032 : 0.036));
  const brandLH = brandSize * 1.12;
  ctx.font = `900 ${brandSize}px "Helvetica Neue", "Inter", Arial, sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.brandLine1.toUpperCase(), wordX, centerY - brandLH * 0.45);
  ctx.fillText(copy.brandLine2.toUpperCase(), wordX, centerY + brandLH * 0.65);

  // Subtle architectural hairline & crisp phone + website contact line below lockup
  const contactY = centerY + lineH * 2.85;
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftX, contactY - w * 0.028);
  ctx.lineTo(rightEdge, contactY - w * 0.028);
  ctx.stroke();

  const microSize = Math.round(w * (is4x5 ? 0.021 : 0.025));
  ctx.font = `700 ${microSize}px "Helvetica Neue", "Inter", Arial, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.textAlign = 'left';
  ctx.fillText(copy.phoneNumber.toUpperCase(), leftX, contactY + w * 0.004);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.fillText(copy.website.toUpperCase(), rightEdge, contactY + w * 0.004);

  ctx.restore();
}

// ============================================================================
// CLIP 1 RENDERER — SPLIT-PULSE 01 (Thermoball Reference Choreography)
// Supports both native 9:16 (720×1280) and re-architected native 4:5 (1080×1350)
// ============================================================================
function renderKdpTnfThermoCore(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  is4x5: boolean,
  layers: KdpTnfLayerFlags = DEFAULT_KDP_TNF_LAYERS,
  copy: KdpTnfCustomCopy = DEFAULT_KDP_TNF_THERMO_COPY
): void {
  warmUpKdpTnfAssets();
  const t = ((timeSec % KDP_TNF_DURATION) + KDP_TNF_DURATION) % KDP_TNF_DURATION;
  const showPhotos = layers.photography;

  // ── 0.00s–1.67s: 50/50 Vertical Split → 3-Band Sliding Offset Collage ──
  if (t < 1.67) {
    drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, t);

    if (t < 0.47) {
      // Crisp 50/50 split contrasting sunlit Krugersdorp exterior vs close-up paint roller craft
      const p = t / 0.47;
      const splitX = is4x5 ? w * 0.48 : w * 0.5;
      drawPhotoRect(ctx, 'exteriorHero', 0, 0, splitX, h, {
        zoom: 1.06 + p * 0.04,
        fx: 0.45,
        fy: 0.5,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'rollerEdge', splitX, 0, w - splitX, h, {
        zoom: 1.08 + p * 0.05,
        fx: 0.5,
        fy: 0.45,
        enabled: showPhotos,
      });
    } else if (t < 0.80) {
      // Iconic 3-band offset sliding collage (top strip sky/roof, middle 50/50 split, bottom masonry)
      const p = easeOutCubic((t - 0.47) / 0.33);
      const topH = h * (is4x5 ? 0.14 : 0.13);
      const botH = h * (is4x5 ? 0.14 : 0.13);
      const midH = h - topH - botH;
      const splitX = w * 0.5;

      // Top strip sliding horizontally
      drawPhotoRect(ctx, 'roofRidge', 0, 0, splitX, topH, {
        zoom: 1.25,
        panX: (1 - p) * -w * 0.08,
        fy: 0.18,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'scaffolding', splitX, 0, w - splitX, topH, {
        zoom: 1.2,
        panX: (1 - p) * w * 0.08,
        fy: 0.25,
        enabled: showPhotos,
      });

      // Middle 50/50 split
      drawPhotoRect(ctx, 'pressureWash', 0, topH, splitX, midH, {
        zoom: 1.08,
        panY: (1 - p) * h * 0.06,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'roofMacro', splitX, topH, w - splitX, midH, {
        zoom: 1.1,
        panY: (1 - p) * -h * 0.06,
        enabled: showPhotos,
      });

      // Bottom strip
      drawPhotoRect(ctx, 'boundaryWall', 0, topH + midH, splitX, botH, {
        zoom: 1.22,
        fy: 0.78,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'waterproof', splitX, topH + midH, w - splitX, botH, {
        zoom: 1.22,
        fy: 0.7,
        enabled: showPhotos,
      });
    } else if (t < 1.13) {
      // Rapid alternating offset 2×2 kinetic split snap
      const p = easeOutCubic((t - 0.80) / 0.33);
      const midY = h * 0.5;
      const splitTop = w * (is4x5 ? 0.56 : 0.52);
      const splitBot = w * (is4x5 ? 0.44 : 0.48);

      drawPhotoRect(ctx, 'exteriorHome', 0, 0, splitTop, midY, {
        zoom: 1.08 + p * 0.04,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'ricoPortrait', splitTop, 0, w - splitTop, midY, {
        zoom: 1.12,
        fy: 0.22,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'roofSpray', 0, midY, splitBot, h - midY, {
        zoom: 1.1,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'exteriorHero', splitBot, midY, w - splitBot, h - midY, {
        zoom: 1.12,
        enabled: showPhotos,
      });
    } else {
      // Final energetic 3-strip burst rushing into blackout card
      const p = easeOutExpo((t - 1.13) / 0.54);
      const topH = h * (is4x5 ? 0.16 : 0.14);
      const botH = h * (is4x5 ? 0.16 : 0.14);
      const midH = h - topH - botH;

      drawPhotoRect(ctx, 'roofRidge', 0, 0, w, topH, { zoom: 1.15, fy: 0.2, enabled: showPhotos });
      drawPhotoRect(ctx, 'scaffolding', 0, topH, w * 0.5, midH, {
        zoom: 1.05 + p * 0.08,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'roofCoating', w * 0.5, topH, w * 0.5, midH, {
        zoom: 1.05 + p * 0.08,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'waterproof', 0, topH + midH, w, botH, { zoom: 1.2, enabled: showPhotos });
    }
    return;
  }

  // ── 1.67s–2.94s: Swiss Blackout Card 1 ("EXTERIOR.") ──
  if (t < 2.94) {
    drawSwissInterstitial(ctx, w, h, copy.word1, t - 1.67, is4x5, copy, layers, t);
    return;
  }

  // ── 2.94s–4.67s: Signature Top/Bottom Contextual Strip Framing + Beat-Locked Hero Band ──
  if (t < 4.67) {
    drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, t);
    const stripH = h * (is4x5 ? 0.145 : 0.125);
    const midY = stripH;
    const midH = h - stripH * 2;

    // 4 crisp beat cuts at exact reference timestamps: 2.94, 3.44, 3.84, 4.27
    let heroKey: PhotoKey = 'exteriorHero';
    let topKey: PhotoKey = 'roofRidge';
    let botKey: PhotoKey = 'boundaryWall';
    let fy = 0.45;
    let cutLocal = t - 2.94;

    if (t >= 4.27) {
      heroKey = 'rollerEdge';
      topKey = 'exteriorHome';
      botKey = 'waterproof';
      fy = 0.42;
      cutLocal = t - 4.27;
    } else if (t >= 3.84) {
      heroKey = 'pressureWash';
      topKey = 'roofRidge';
      botKey = 'roofMacro';
      fy = 0.5;
      cutLocal = t - 3.84;
    } else if (t >= 3.44) {
      heroKey = 'ricoPortrait';
      topKey = 'exteriorHero';
      botKey = 'boundaryWall';
      fy = 0.22;
      cutLocal = t - 3.44;
    }

    const zoom = 1.03 + clamp01(cutLocal / 0.45) * 0.04;

    if (layers.colorBlocksAndStrips) {
      drawPhotoRect(ctx, topKey, 0, 0, w, stripH, { zoom: 1.24, fy: 0.16, enabled: showPhotos });
      drawPhotoRect(ctx, botKey, 0, midY + midH, w, stripH, { zoom: 1.24, fy: 0.84, enabled: showPhotos });
    }
    drawPhotoRect(ctx, heroKey, 0, midY, w, midH, { zoom, fy, enabled: showPhotos });
    return;
  }

  // ── 4.67s–5.94s: Swiss Blackout Card 2 ("WATERPROOF.") ──
  if (t < 5.94) {
    drawSwissInterstitial(ctx, w, h, copy.word2, t - 4.67, is4x5, copy, layers, t);
    return;
  }

  // ── 5.94s–10.71s: Full-Bleed Strobe Match Cuts & Double-Time Progressive Zoom Climax ──
  if (t < 10.71) {
    // Exact scene-cut timestamps extracted from Video 1:
    // 5.94, 6.51, 7.31, 7.71, 8.48, 8.84, 9.21, 9.61, 9.98, 10.34
    const shots: Array<{ start: number; key: PhotoKey; zoom: number; fy: number }> = [
      { start: 5.94, key: 'ricoPortrait', zoom: 1.03, fy: 0.24 },
      { start: 6.51, key: 'exteriorHero', zoom: 1.05, fy: 0.52 },
      { start: 7.31, key: 'waterproof', zoom: 1.07, fy: 0.48 },
      { start: 7.71, key: 'painterPortrait', zoom: 1.08, fy: 0.22 },
      // Double-time escalating strobe cuts (progressive tighter camera zoom!)
      { start: 8.48, key: 'roofSpray', zoom: 1.11, fy: 0.45 },
      { start: 8.84, key: 'ricoPortrait', zoom: 1.15, fy: 0.20 },
      { start: 9.21, key: 'exteriorHome', zoom: 1.16, fy: 0.48 },
      { start: 9.61, key: 'roofMacro', zoom: 1.20, fy: 0.50 },
      { start: 9.98, key: 'rollerEdge', zoom: 1.22, fy: 0.45 },
      { start: 10.34, key: 'ricoPortrait', zoom: 1.32, fy: 0.16 },
    ];

    let active = shots[0];
    for (let i = shots.length - 1; i >= 0; i--) {
      if (t >= shots[i].start) {
        active = shots[i];
        break;
      }
    }

    const cutAge = t - active.start;
    drawPhotoRect(ctx, active.key, 0, 0, w, h, {
      zoom: active.zoom + clamp01(cutAge / 0.5) * 0.035,
      fy: active.fy,
      enabled: showPhotos,
    });
    return;
  }

  // ── 10.71s–12.04s: Swiss Blackout Card 3 ("FLAWLESS.") ──
  if (t < 12.04) {
    drawSwissInterstitial(ctx, w, h, copy.word3, t - 10.71, is4x5, copy, layers, t);
    return;
  }

  // ── 12.04s–12.75s: Scattered 4-Tile Staggered Dark Grid Snap Collage ──
  if (t < 12.75) {
    drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, t);

    // Re-proportioned natively for 4:5 (4 cols × 3 rows) vs 9:16 (4 cols × 4 rows)
    const cols = 4;
    const rows = is4x5 ? 3 : 4;
    const cw = w / cols;
    const ch = h / rows;

    const tiles: Array<{ c: number; r: number; key: PhotoKey; appearAt: number; fy?: number }> = is4x5
      ? [
          { c: 1, r: 0, key: 'ricoPortrait', appearAt: 12.04, fy: 0.2 },
          { c: 0, r: 1, key: 'exteriorHero', appearAt: 12.14, fy: 0.5 },
          { c: 3, r: 1, key: 'rollerEdge', appearAt: 12.24, fy: 0.45 },
          { c: 2, r: 2, key: 'roofRidge', appearAt: 12.34, fy: 0.3 },
        ]
      : [
          { c: 1, r: 0, key: 'ricoPortrait', appearAt: 12.04, fy: 0.2 },
          { c: 0, r: 1, key: 'exteriorHero', appearAt: 12.14, fy: 0.5 },
          { c: 3, r: 1, key: 'rollerEdge', appearAt: 12.24, fy: 0.45 },
          { c: 2, r: 3, key: 'roofRidge', appearAt: 12.34, fy: 0.3 },
        ];

    // Hold all 4 tiles brightly until 12.60s then snap cleanly off
    if (t < 12.64) {
      for (const tile of tiles) {
        if (t >= tile.appearAt) {
          drawPhotoRect(ctx, tile.key, tile.c * cw, tile.r * ch, cw, ch, {
            zoom: 1.06,
            fy: tile.fy ?? 0.5,
            enabled: showPhotos,
          });
        }
      }
    }
    return;
  }

  // ── 12.75s–15.00s: Dual-Column Editorial End-Card Lockup ──
  drawEditorialOutroLockup(ctx, w, h, t - 12.75, KDP_TNF_DURATION - 12.75, is4x5, copy, layers, t);
}

// ============================================================================
// CLIP 2 RENDERER — COBALT PILLAR 02 (Nuptse Reference Choreography)
// Supports both native 9:16 (720×1280) and re-architected native 4:5 (1080×1350)
// ============================================================================
function renderKdpTnfNuptseCore(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  is4x5: boolean,
  layers: KdpTnfLayerFlags = DEFAULT_KDP_TNF_LAYERS,
  copy: KdpTnfCustomCopy = DEFAULT_KDP_TNF_NUPTSE_COPY
): void {
  warmUpKdpTnfAssets();
  const t = ((timeSec % KDP_TNF_DURATION) + KDP_TNF_DURATION) % KDP_TNF_DURATION;
  const showPhotos = layers.photography;
  const cobaltHex = copy.accentCobaltHex || '#1546B5';

  // ── 0.00s–1.87s: Tall Narrow Vertical Pillar Reveal → 50/50 Cobalt Brick Split ──
  if (t < 1.87) {
    drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, t);

    if (t < 0.87) {
      // Single narrow tall rectangular portal slicing open left-of-center on textured matte charcoal
      const p = easeOutExpo(t / 0.35);
      const colW = w * (is4x5 ? 0.22 : 0.25);
      const colX = w * (is4x5 ? 0.27 : 0.25);
      const fullH = h * (is4x5 ? 0.58 : 0.50);
      const curH = fullH * p;
      const colY = (h - curH) * 0.5;

      drawPhotoRect(ctx, 'roofRidge', colX, colY, colW, curH, {
        zoom: 1.08 + clamp01(t / 0.87) * 0.04,
        fy: 0.35,
        enabled: showPhotos,
      });
    } else if (t < 1.37) {
      // Crisp full-height 50/50 split: Left = Roof Ridge / Estate Peaks, Right = Cobalt Painted Brick & Paving!
      const p = easeOutCubic((t - 0.87) / 0.22);
      const splitX = w * 0.5;

      drawPhotoRect(ctx, 'roofRidge', 0, 0, splitX, h, {
        zoom: 1.06 + p * 0.03,
        fx: 0.45,
        fy: 0.38,
        enabled: showPhotos,
      });
      drawPhotoRect(ctx, 'cobaltBrick', splitX, 0, w - splitX, h, {
        zoom: 1.04 + p * 0.03,
        fx: 0.5,
        fy: 0.55,
        enabled: showPhotos,
      });
    } else {
      // Rapid 3-strip architectural shutter flash into blackout
      const p = easeOutCubic((t - 1.37) / 0.5);
      const splitX = w * 0.5;
      drawPhotoRect(ctx, 'estateAerial', 0, 0, splitX, h, { zoom: 1.08 + p * 0.05, enabled: showPhotos });
      drawPhotoRect(ctx, 'corrugatedIbr', splitX, 0, w - splitX, h, {
        zoom: 1.1 + p * 0.06,
        enabled: showPhotos,
      });
    }
    return;
  }

  // ── 1.87s–2.77s: Swiss Blackout Card 1 ("ROOFING.") ──
  if (t < 2.77) {
    drawSwissInterstitial(ctx, w, h, copy.word1, t - 1.87, is4x5, copy, layers, t);
    return;
  }

  // ── 2.77s–3.94s: Signature 3-Row Horizontal Band Split-Background Collage ──
  if (t < 3.94) {
    drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, t);
    const topH = h * (is4x5 ? 0.24 : 0.22);
    const midH = h * (is4x5 ? 0.50 : 0.52);
    const botH = h - topH - midH;

    // 3 beat cuts at 2.77s, 3.17s, 3.67s matching Video 2's exact 3-row horizontal geometry
    let topKey: PhotoKey = 'roofRidge';
    let midKey: PhotoKey = 'corrugatedIbr';
    let botKey: PhotoKey = 'estateComplex';
    let midOverlay: PhotoKey | null = 'ricoPortrait';

    if (t >= 3.67) {
      topKey = 'estateAerial';
      midKey = 'cobaltBrick';
      botKey = 'roofCoating';
      midOverlay = null;
    } else if (t >= 3.17) {
      topKey = 'exteriorHero';
      midKey = 'corrugatedIbr';
      botKey = 'vacantArch';
      midOverlay = null;
    }

    drawPhotoRect(ctx, topKey, 0, 0, w, topH, { zoom: 1.12, fy: 0.22, enabled: showPhotos });
    drawPhotoRect(ctx, midKey, 0, topH, w, midH, { zoom: 1.06, fy: 0.5, enabled: showPhotos });
    drawPhotoRect(ctx, botKey, 0, topH + midH, w, botH, { zoom: 1.12, fy: 0.72, enabled: showPhotos });

    // On first hit (2.77–3.17s), center crisp portrait/estate cutout band accent just like 00:03
    if (midOverlay && layers.colorBlocksAndStrips) {
      const insetW = w * (is4x5 ? 0.56 : 0.62);
      const insetX = (w - insetW) * 0.5;
      drawPhotoRect(ctx, midOverlay, insetX, topH * 0.55, insetW, midH + topH * 0.45, {
        zoom: 1.06,
        fy: 0.18,
        enabled: showPhotos,
      });
    }
    return;
  }

  // ── 3.94s–4.87s: Swiss Blackout Card 2 ("ESTATES.") ──
  if (t < 4.87) {
    drawSwissInterstitial(ctx, w, h, copy.word2, t - 3.94, is4x5, copy, layers, t);
    return;
  }

  // ── 4.87s–7.51s: Bold Cobalt Blue (#1546B5) & Matte Black Color-Block Pillars + Center Column ──
  if (t < 7.51) {
    drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, t);

    if (t < 6.11) {
      // Top-half solid Cobalt Blue + Bottom-half Matte Charcoal flanks framing a centered vertical column!
      if (layers.colorBlocksAndStrips) {
        ctx.fillStyle = cobaltHex;
        ctx.fillRect(0, 0, w, h * 0.5);
      }

      const colW = w * (is4x5 ? 0.58 : 0.54);
      const colX = (w - colW) * 0.5;

      // Rapid beat cuts inside center column (4.87, 5.11, 5.31)
      const colKey: PhotoKey = t >= 5.31 ? 'ricoPortrait' : t >= 5.11 ? 'estateAerial' : 'vacantArch';
      const fy = colKey === 'ricoPortrait' ? 0.18 : 0.5;
      drawPhotoRect(ctx, colKey, colX, 0, colW, h, {
        zoom: 1.05 + clamp01((t - 4.87) / 1.24) * 0.04,
        fy,
        enabled: showPhotos,
      });
    } else if (t < 6.64) {
      // Asymmetric full-height vertical color flanks: Left = Matte Black, Right = Solid Cobalt Blue!
      const colW = w * (is4x5 ? 0.58 : 0.56);
      const colX = (w - colW) * 0.5;

      if (layers.colorBlocksAndStrips) {
        ctx.fillStyle = cobaltHex;
        ctx.fillRect(colX + colW, 0, w - (colX + colW), h);
      }

      drawPhotoRect(ctx, 'ricoPortrait', colX, 0, colW, h, {
        zoom: 1.02,
        fy: 0.38,
        enabled: showPhotos,
      });
    } else {
      // Full-bleed horizontal 2-world split background (6.64s–7.51s): Top sky/estate + Bottom cobalt corrugated IBR
      const splitY = h * 0.54;
      const topKey: PhotoKey = t >= 7.11 ? 'exteriorHero' : 'estateComplex';
      drawPhotoRect(ctx, topKey, 0, 0, w, splitY, { zoom: 1.08, fy: 0.35, enabled: showPhotos });
      drawPhotoRect(ctx, 'corrugatedIbr', 0, splitY, w, h - splitY, {
        zoom: 1.08,
        fy: 0.55,
        enabled: showPhotos,
      });
    }
    return;
  }

  // ── 7.51s–9.61s: Extreme Macro Sheen Punch-In & Rapid Climax Cuts ──
  if (t < 9.61) {
    const shots: Array<{ start: number; key: PhotoKey; zoom: number; fy: number }> = [
      // Extreme tactile macro texture punch-ins (matching 00:08 of Video 2!)
      { start: 7.51, key: 'roofMacro', zoom: 1.14, fy: 0.5 },
      { start: 7.94, key: 'corrugatedIbr', zoom: 1.18, fy: 0.48 },
      // Rapid climax beat hits (8.51, 8.78, 9.01, 9.31)
      { start: 8.51, key: 'estateAerial', zoom: 1.08, fy: 0.5 },
      { start: 8.78, key: 'vacantArch', zoom: 1.08, fy: 0.5 },
      { start: 9.01, key: 'cobaltBrick', zoom: 1.1, fy: 0.45 },
      { start: 9.31, key: 'ricoPortrait', zoom: 1.18, fy: 0.18 },
    ];

    let active = shots[0];
    for (let i = shots.length - 1; i >= 0; i--) {
      if (t >= shots[i].start) {
        active = shots[i];
        break;
      }
    }

    const cutAge = t - active.start;
    drawPhotoRect(ctx, active.key, 0, 0, w, h, {
      zoom: active.zoom + clamp01(cutAge / 0.5) * 0.04,
      fy: active.fy,
      enabled: showPhotos,
    });
    return;
  }

  // ── 9.61s–10.88s: Swiss Blackout Card 3 ("FOREVER.") ──
  if (t < 10.88) {
    drawSwissInterstitial(ctx, w, h, copy.word3, t - 9.61, is4x5, copy, layers, t);
    return;
  }

  // ── 10.88s–11.85s: Signature 2-Tile Diagonal Offset Dark Collage ──
  if (t < 11.85) {
    drawCharcoalBackdrop(ctx, w, h, copy.charcoalBgHex, layers.matteCharcoalGrain, t);

    // Re-proportioned natively for 4:5 vs 9:16 so both tiles stay crisp architectural rectangles
    const tileW = w * (is4x5 ? 0.25 : 0.25);
    const tileH = h * (is4x5 ? 0.34 : 0.25);

    const tile1X = w * 0.25;
    const tile1Y = 0;
    const tile2X = w * 0.50;
    const tile2Y = h - tileH;

    if (t < 11.68) {
      if (t >= 10.88) {
        drawPhotoRect(ctx, 'roofRidge', tile1X, tile1Y, tileW, tileH, {
          zoom: 1.08,
          fy: 0.3,
          enabled: showPhotos,
        });
      }
      if (t >= 11.08) {
        drawPhotoRect(ctx, 'cobaltBrick', tile2X, tile2Y, tileW, tileH, {
          zoom: 1.08,
          fy: 0.65,
          enabled: showPhotos,
        });
      }
    }
    return;
  }

  // ── 11.85s–15.00s: Dual-Column Editorial End-Card Lockup ──
  drawEditorialOutroLockup(ctx, w, h, t - 11.85, KDP_TNF_DURATION - 11.85, is4x5, copy, layers, t);
}

// ============================================================================
// PUBLIC RENDER EXPORTS (2 × 9:16 Vertical + 2 × Native 4:5 Vertical)
// ============================================================================
export function renderKdpTnfThermo9x16Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTnfLayerFlags = DEFAULT_KDP_TNF_LAYERS,
  copy: KdpTnfCustomCopy = DEFAULT_KDP_TNF_THERMO_COPY
): void {
  renderKdpTnfThermoCore(ctx, w, h, timeSec, false, layers, copy);
}

export function renderKdpTnfNuptse9x16Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTnfLayerFlags = DEFAULT_KDP_TNF_LAYERS,
  copy: KdpTnfCustomCopy = DEFAULT_KDP_TNF_NUPTSE_COPY
): void {
  renderKdpTnfNuptseCore(ctx, w, h, timeSec, false, layers, copy);
}

export function renderKdpTnfThermo4x5Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTnfLayerFlags = DEFAULT_KDP_TNF_LAYERS,
  copy: KdpTnfCustomCopy = DEFAULT_KDP_TNF_THERMO_COPY
): void {
  renderKdpTnfThermoCore(ctx, w, h, timeSec, true, layers, copy);
}

export function renderKdpTnfNuptse4x5Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpTnfLayerFlags = DEFAULT_KDP_TNF_LAYERS,
  copy: KdpTnfCustomCopy = DEFAULT_KDP_TNF_NUPTSE_COPY
): void {
  renderKdpTnfNuptseCore(ctx, w, h, timeSec, true, layers, copy);
}
