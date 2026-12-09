import * as THREE from 'three';
import { MetalCardsCustomCopy } from './metalCardsTimeline';
import foundersMetalUrl from '../assets/images/khalas_founders_metal_1796752520724.jpg';
import blackCardCarbonUrl from '../assets/images/khalas_blackcard_carbon_1796752523237.jpg';
import crewTitaniumUrl from '../assets/images/khalas_crew_titanium_1796752523383.jpg';

// Card 1 = 'obsidian' -> KHALAS FOUNDERS (Black anodized metal + 24K brushed gold lettering)
// Card 2 = 'gold'     -> KHALAS CREW (Brushed satin titanium silver digital pass)
// Card 3 = 'crimson'  -> KHALAS BLACK CARD (Stealth forged carbon black + Motorsport signal yellow)
export type MetalCardVariant = 'obsidian' | 'gold' | 'crimson';

// Ultra-crisp 2× Retina ISO/IEC 7810 ID-1 resolution (85.60 / 53.98 = 1.5858)
const TEX_W = 2048;
const TEX_H = 1292;

export const CARD_PALETTES: Record<
  MetalCardVariant,
  {
    edgeColor: number;
    edgeMetalness: number;
    edgeRoughness: number;
    faceMetalness: number;
    faceRoughness: number;
    faceEnvIntensity: number;
    anisotropyStrength: number;
  }
> = {
  // Card 1: KHALAS FOUNDERS — Brushed Black Anodized Aluminium + Polished 24K Champagne Gold Edge
  obsidian: {
    edgeColor: 0xe3c276,
    edgeMetalness: 0.96,
    edgeRoughness: 0.16,
    faceMetalness: 0.78,
    faceRoughness: 0.3,
    faceEnvIntensity: 1.55,
    anisotropyStrength: 0.92,
  },
  // Card 2: KHALAS CREW — Brushed Satin Titanium Silver + Machined Platinum Edge
  gold: {
    edgeColor: 0xdce2eb,
    edgeMetalness: 0.94,
    edgeRoughness: 0.18,
    faceMetalness: 0.72,
    faceRoughness: 0.32,
    faceEnvIntensity: 1.38,
    anisotropyStrength: 0.84,
  },
  // Card 3: KHALAS BLACK CARD — Stealth Forged Carbon + Anodized Motorsport Yellow Core Edge
  crimson: {
    edgeColor: 0xf4c818,
    edgeMetalness: 0.88,
    edgeRoughness: 0.2,
    faceMetalness: 0.56,
    faceRoughness: 0.36,
    faceEnvIntensity: 1.32,
    anisotropyStrength: 0.52,
  },
};

// Preload the 3 generated photorealistic macro material substrates
interface SubstrateCache {
  obsidian: HTMLImageElement | null;
  gold: HTMLImageElement | null;
  crimson: HTMLImageElement | null;
  revision: number;
}

const SUBSTRATES: SubstrateCache = {
  obsidian: null,
  gold: null,
  crimson: null,
  revision: 0,
};

let substratesInitiated = false;

export function ensureSubstratesLoaded(): number {
  if (!substratesInitiated && typeof window !== 'undefined') {
    substratesInitiated = true;
    const loadOne = (key: MetalCardVariant, url: string) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        SUBSTRATES[key] = img;
        SUBSTRATES.revision += 1;
      };
      img.src = url;
    };
    loadOne('obsidian', foundersMetalUrl);
    loadOne('gold', crewTitaniumUrl);
    loadOne('crimson', blackCardCarbonUrl);
  }
  return SUBSTRATES.revision;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  alpha = 1,
) {
  const iw = img.naturalWidth || img.width || w;
  const ih = img.naturalHeight || img.height || h;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
  ctx.restore();
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
  align: 'left' | 'right' | 'center' = 'left',
) {
  const chars = Array.from(text);
  if (chars.length === 0) return;

  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW =
    widths.reduce((sum, w) => sum + w, 0) + letterSpacing * Math.max(0, chars.length - 1);

  let cursorX = x;
  if (align === 'right') cursorX = x - totalW;
  else if (align === 'center') cursorX = x - totalW * 0.5;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + letterSpacing;
  }
  ctx.textAlign = prevAlign;
}

/**
 * Precision bespoke KHALAS geometric crest (forged alloy spoke 'K' inside beveled frame).
 * Crisp, luxury automotive engineering aesthetic — zero cartoon clichés.
 */
function drawKhalasCrest(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fillStyle: string | CanvasGradient,
  strokeStyle: string | CanvasGradient,
) {
  ctx.save();
  ctx.translate(x, y);
  const half = size * 0.5;
  const cut = size * 0.16;

  // Chamfered architectural octagon border
  ctx.beginPath();
  ctx.moveTo(-half + cut, -half);
  ctx.lineTo(half - cut, -half);
  ctx.lineTo(half, -half + cut);
  ctx.lineTo(half, half - cut);
  ctx.lineTo(half - cut, half);
  ctx.lineTo(-half + cut, half);
  ctx.lineTo(-half, half - cut);
  ctx.lineTo(-half, -half + cut);
  ctx.closePath();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = Math.max(2.4, size * 0.045);
  ctx.stroke();

  // Sharp forged-spoke geometric "K" glyph inside
  ctx.fillStyle = fillStyle;
  const s = size * 0.28;
  const bar = size * 0.088;

  // Left vertical pillar
  ctx.fillRect(-s, -s, bar, s * 2);

  // Upper forged diagonal blade
  ctx.beginPath();
  ctx.moveTo(-s + bar * 1.15, -bar * 0.12);
  ctx.lineTo(s * 0.92, -s);
  ctx.lineTo(s * 1.12, -s);
  ctx.lineTo(-s + bar * 1.95, bar * 0.35);
  ctx.closePath();
  ctx.fill();

  // Lower forged diagonal blade
  ctx.beginPath();
  ctx.moveTo(-s + bar * 1.55, -bar * 0.1);
  ctx.lineTo(s * 1.12, s);
  ctx.lineTo(s * 0.48, s);
  ctx.lineTo(-s + bar * 1.1, bar * 0.25);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Oversized tone-on-tone machined architectural 'K' watermark (subtle luxury relief).
 */
function drawMachinedKWatermark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  strokeColor: string,
  fillColor: string,
) {
  ctx.save();
  ctx.translate(x, y);

  // Precision concentric alloy-hub calibration rings
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2);
  ctx.stroke();

  // 5-lug forged hub micro-ticks (subtle motorsport DNA)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * size * 0.14, Math.sin(a) * size * 0.14, size * 0.024, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sculptural geometric K blades
  ctx.fillStyle = fillColor;
  const s = size * 0.31;
  const bar = size * 0.095;
  ctx.fillRect(-s, -s, bar, s * 2);

  ctx.beginPath();
  ctx.moveTo(-s + bar * 1.25, -bar * 0.12);
  ctx.lineTo(s * 0.9, -s);
  ctx.lineTo(s * 1.15, -s);
  ctx.lineTo(-s + bar * 2.05, bar * 0.32);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-s + bar * 1.6, -bar * 0.1);
  ctx.lineTo(s * 1.15, s);
  ctx.lineTo(s * 0.48, s);
  ctx.lineTo(-s + bar * 1.1, bar * 0.25);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Deterministic high-precision 21×21 QR code matrix for bay scanning (authentic finder patterns,
 * timing bars, and quiet zone — razor sharp at 2048px).
 */
function drawBayQrCode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  boxSize: number,
  seed: number,
  bgColor: string,
  fgColor: string,
  bracketColor: string,
) {
  ctx.save();
  // Quiet-zone plate
  const r = 18;
  ctx.beginPath();
  ctx.roundRect(x, y, boxSize, boxSize, r);
  ctx.fillStyle = bgColor;
  ctx.fill();

  const modules = 21;
  const pad = Math.round(boxSize * 0.1);
  const inner = boxSize - pad * 2;
  const cell = inner / modules;

  const isFinderArea = (col: number, row: number) =>
    (col < 8 && row < 8) || (col >= modules - 8 && row < 8) || (col < 8 && row >= modules - 8);

  const drawFinder = (fc: number, fr: number) => {
    const px = x + pad + fc * cell;
    const py = y + pad + fr * cell;
    ctx.fillStyle = fgColor;
    ctx.fillRect(px, py, cell * 7, cell * 7);
    ctx.fillStyle = bgColor;
    ctx.fillRect(px + cell, py + cell, cell * 5, cell * 5);
    ctx.fillStyle = fgColor;
    ctx.fillRect(px + cell * 2, py + cell * 2, cell * 3, cell * 3);
  };

  drawFinder(0, 0);
  drawFinder(modules - 7, 0);
  drawFinder(0, modules - 7);

  ctx.fillStyle = fgColor;
  for (let row = 0; row < modules; row++) {
    for (let col = 0; col < modules; col++) {
      if (isFinderArea(col, row)) continue;
      // Authentic timing patterns along row 6 and col 6
      if (row === 6 || col === 6) {
        if ((row + col) % 2 === 0) {
          ctx.fillRect(x + pad + col * cell, y + pad + row * cell, cell * 0.96, cell * 0.96);
        }
        continue;
      }
      // Deterministic high-density data modules
      const hash = Math.sin(seed * 73.1 + col * 19.7 + row * 41.3) * 43758.5453;
      const bit = hash - Math.floor(hash);
      if (bit > 0.46) {
        ctx.fillRect(
          x + pad + col * cell,
          y + pad + row * cell,
          cell * 0.96,
          cell * 0.96,
        );
      }
    }
  }

  // Precision viewfinder corner brackets framing the QR housing
  const bPad = 14;
  const bLen = 36;
  ctx.strokeStyle = bracketColor;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'square';
  const corners = [
    [x - bPad, y - bPad, 1, 1],
    [x + boxSize + bPad, y - bPad, -1, 1],
    [x - bPad, y + boxSize + bPad, 1, -1],
    [x + boxSize + bPad, y + boxSize + bPad, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * bLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * bLen, cy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCornerTicks(
  ctx: CanvasRenderingContext2D,
  inset: number,
  tickLen: number,
  color: string,
  lineWidth = 3,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  const pts = [
    [inset, inset, 1, 1],
    [TEX_W - inset, inset, -1, 1],
    [inset, TEX_H - inset, 1, -1],
    [TEX_W - inset, TEX_H - inset, -1, -1],
  ];
  for (const [px, py, dx, dy] of pts) {
    ctx.beginPath();
    ctx.moveTo(px, py + dy * tickLen);
    ctx.lineTo(px, py);
    ctx.lineTo(px + dx * tickLen, py);
    ctx.stroke();
  }
  ctx.restore();
}

function makeGoldFoilGradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#c69f50');
  g.addColorStop(0.28, '#f4dfaa');
  g.addColorStop(0.55, '#d8b467');
  g.addColorStop(0.82, '#fae8bc');
  g.addColorStop(1, '#ba9344');
  return g;
}

function makeYellowAccentGradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#facc15');
  g.addColorStop(0.5, '#ffe64d');
  g.addColorStop(1, '#eab308');
  return g;
}

// ============================================================================
// 1. KHALAS FOUNDERS (Black Brushed Anodized Aluminium + 24K Gold Lettering)
// ============================================================================
function renderFoundersFront(ctx: CanvasRenderingContext2D, copy: MetalCardsCustomCopy) {
  // Base CNC radial brushed black metal substrate
  ctx.fillStyle = '#0d0e11';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  if (SUBSTRATES.obsidian) {
    drawCoverImage(ctx, SUBSTRATES.obsidian, TEX_W, TEX_H, 0.92);
  }

  // Deep obsidian luxury tonal glaze (keeps dark metal ultra-rich & contrasty)
  const glaze = ctx.createRadialGradient(
    TEX_W * 0.52,
    TEX_H * 0.5,
    120,
    TEX_W * 0.52,
    TEX_H * 0.5,
    TEX_W * 0.72,
  );
  glaze.addColorStop(0, 'rgba(8, 9, 12, 0.28)');
  glaze.addColorStop(0.65, 'rgba(6, 7, 10, 0.52)');
  glaze.addColorStop(1, 'rgba(3, 3, 5, 0.78)');
  ctx.fillStyle = glaze;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Subtle recessed architectural K-hub watermark on right third
  drawMachinedKWatermark(
    ctx,
    TEX_W * 0.77,
    TEX_H * 0.53,
    620,
    'rgba(226, 193, 117, 0.11)',
    'rgba(226, 193, 117, 0.065)',
  );

  // Precision double-hairline luxury plaque border
  const goldStroke = makeGoldFoilGradient(ctx, 0, 0, TEX_W, TEX_H);
  ctx.strokeStyle = 'rgba(226, 193, 117, 0.28)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(74, 74, TEX_W - 148, TEX_H - 148, 36);
  ctx.stroke();
  drawCornerTicks(ctx, 98, 44, 'rgba(244, 223, 170, 0.68)', 3.5);

  // Top-Left: KHALAS Crest + Brand Wordmark in 24K Champagne Gold Foil
  const goldBrand = makeGoldFoilGradient(ctx, 130, 120, 760, 260);
  drawKhalasCrest(ctx, 186, 204, 108, goldBrand, goldBrand);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = goldBrand;
  ctx.font = '700 84px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, (copy.brandName.trim() || 'KHALAS').toUpperCase(), 272, 206, 22, 'left');
  ctx.restore();

  // Top-Right: FOUNDERS Edition Lockup
  const goldRight = makeGoldFoilGradient(ctx, 1400, 140, 1920, 260);
  ctx.fillStyle = goldRight;
  ctx.font = '600 44px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, 'FOUNDERS', TEX_W - 144, 184, 14, 'right');

  ctx.strokeStyle = 'rgba(226, 193, 117, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(TEX_W - 430, 224);
  ctx.lineTo(TEX_W - 144, 224);
  ctx.stroke();

  ctx.fillStyle = 'rgba(244, 223, 170, 0.78)';
  ctx.font = '500 24px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, 'EDITION 01 · LIMITED TO 1 000', TEX_W - 144, 260, 4.5, 'right');

  // Center-Left Hero Engraving: Collector Number (0027 / 1000)
  const goldNum = makeGoldFoilGradient(ctx, 140, 560, 1060, 740);
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = goldNum;
  ctx.font = '600 108px "JetBrains Mono", "SF Mono", monospace';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(ctx, copy.cardNumber.trim() || '0027 / 1000', 144, 706, 12, 'left');
  ctx.restore();

  // Engraved Subtitle directly beneath collector number
  ctx.fillStyle = 'rgba(244, 223, 170, 0.86)';
  ctx.font = '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(ctx, 'ORIGINAL FOUNDING MEMBER', 148, 774, 11, 'left');

  // Thin horizontal gold accent rule
  ctx.strokeStyle = goldStroke;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(148, 822);
  ctx.lineTo(640, 822);
  ctx.stroke();

  // Bottom-Left: Paid Membership Line ("IT PAYS TO BELONG.")
  ctx.fillStyle = '#f2dca4';
  ctx.font = '600 34px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(
    ctx,
    (copy.networkLabel.trim() || 'IT PAYS TO BELONG.').toUpperCase(),
    148,
    TEX_H - 142,
    9,
    'left',
  );

  // Bottom-Right: Collector Lifetime Status Hallmark
  ctx.fillStyle = 'rgba(232, 206, 146, 0.72)';
  ctx.font = '500 24px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, 'LIFETIME STATUS · NEVER REPEATED', TEX_W - 144, TEX_H - 142, 4, 'right');
}

function renderFoundersBack(ctx: CanvasRenderingContext2D, copy: MetalCardsCustomCopy) {
  ctx.fillStyle = '#0c0d10';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  if (SUBSTRATES.obsidian) {
    drawCoverImage(ctx, SUBSTRATES.obsidian, TEX_W, TEX_H, 0.86);
  }

  ctx.fillStyle = 'rgba(6, 7, 10, 0.56)';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Outer fine gold frame
  ctx.strokeStyle = 'rgba(226, 193, 117, 0.3)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(74, 74, TEX_W - 148, TEX_H - 148, 36);
  ctx.stroke();

  // Top Header Strip
  const goldGrad = makeGoldFoilGradient(ctx, 130, 120, 1900, 220);
  ctx.fillStyle = goldGrad;
  ctx.font = '700 42px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedText(
    ctx,
    `${(copy.brandName.trim() || 'KHALAS').toUpperCase()}  ·  FOUNDERS`,
    144,
    182,
    10,
    'left',
  );

  ctx.fillStyle = 'rgba(244, 223, 170, 0.78)';
  ctx.font = '500 28px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, `NO. ${copy.cardNumber.trim() || '0027 / 1000'}`, TEX_W - 144, 182, 5, 'right');

  ctx.strokeStyle = 'rgba(226, 193, 117, 0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(144, 242);
  ctx.lineTo(TEX_W - 144, 242);
  ctx.stroke();

  // Left: High-Contrast Precision Bay Scan QR Code
  drawBayQrCode(ctx, 172, 344, 460, 27, '#faf6eb', '#0b0c0e', '#e2c175');

  ctx.fillStyle = '#e8cb82';
  ctx.font = '600 26px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(ctx, 'SCAN IN BAY · MEMBER PROFILE', 402, 876, 5.5, 'center');

  // Right: Structured Engraved Member Ledger
  const rx = 768;
  const rows: [string, string][] = [
    ['EDITION', 'ORIGINAL FOUNDING MEMBER · 1 OF 1 000'],
    ['COLLECTOR SERIAL', copy.cardNumber.trim() || '0027 / 1000'],
    ['FOUNDER STATUS', 'PERMANENT · NEVER EXPIRES'],
    ['WORKSHOP BENEFITS', 'YEAR 01 INCLUDED · RENEWABLE ANNUALLY'],
    ['PRIVILEGES', 'EARLY DROPS · FOUNDERS STICKER SET · BAY QR'],
  ];

  rows.forEach(([label, value], i) => {
    const ry = 382 + i * 116;
    ctx.fillStyle = 'rgba(226, 193, 117, 0.64)';
    ctx.font = '600 22px "Inter", "Helvetica Neue", Arial, sans-serif';
    drawTrackedText(ctx, label, rx, ry, 6, 'left');

    ctx.fillStyle = i === 1 ? '#f5e2ae' : '#f3f4f6';
    ctx.font =
      i === 1
        ? '600 40px "JetBrains Mono", "SF Mono", monospace'
        : '500 32px "Inter", "Helvetica Neue", Arial, sans-serif';
    drawTrackedText(ctx, value, rx, ry + 46, i === 1 ? 6 : 2.5, 'left');
  });

  // Bottom Rule & Brand Tagline
  ctx.strokeStyle = 'rgba(226, 193, 117, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(144, TEX_H - 216);
  ctx.lineTo(TEX_W - 144, TEX_H - 216);
  ctx.stroke();

  ctx.fillStyle = goldGrad;
  ctx.font = '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(
    ctx,
    (copy.serviceLine.trim() || "MORE THAN FITMENT. IT'S A LIFESTYLE.").toUpperCase(),
    144,
    TEX_H - 138,
    6,
    'left',
  );

  ctx.fillStyle = 'rgba(244, 223, 170, 0.72)';
  ctx.font = '500 26px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, 'KHALAS.CO.ZA', TEX_W - 144, TEX_H - 138, 5, 'right');
}

// ============================================================================
// 2. KHALAS CREW (Brushed Satin Titanium Silver — Sleek Digital Member Pass)
// ============================================================================
function renderCrewFront(ctx: CanvasRenderingContext2D, copy: MetalCardsCustomCopy) {
  ctx.fillStyle = '#c8ced6';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  if (SUBSTRATES.gold) {
    drawCoverImage(ctx, SUBSTRATES.gold, TEX_W, TEX_H, 0.96);
  }

  // Refined cool platinum-titanium satin sheen glaze (Apple Titanium / Porsche GT Silver)
  const glaze = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
  glaze.addColorStop(0, 'rgba(235, 239, 245, 0.28)');
  glaze.addColorStop(0.5, 'rgba(206, 213, 222, 0.14)');
  glaze.addColorStop(1, 'rgba(130, 140, 152, 0.34)');
  ctx.fillStyle = glaze;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Subtle etched architectural K watermark on right
  drawMachinedKWatermark(
    ctx,
    TEX_W * 0.79,
    TEX_H * 0.54,
    580,
    'rgba(18, 22, 28, 0.085)',
    'rgba(18, 22, 28, 0.055)',
  );

  // Ultra-clean architectural titanium border & registration ticks
  ctx.strokeStyle = 'rgba(15, 18, 24, 0.22)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(74, 74, TEX_W - 148, TEX_H - 148, 36);
  ctx.stroke();
  drawCornerTicks(ctx, 98, 42, 'rgba(15, 18, 24, 0.55)', 3.5);

  // Top-Left: Precision Jet-Black KHALAS Crest & Wordmark
  drawKhalasCrest(ctx, 186, 204, 108, '#0f1217', '#0f1217');

  ctx.fillStyle = '#0f1217';
  ctx.font = '700 84px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, (copy.brandName.trim() || 'KHALAS').toUpperCase(), 272, 206, 22, 'left');

  // Top-Right: CREW Digital Pass Pill
  ctx.fillStyle = '#0f1217';
  ctx.beginPath();
  ctx.roundRect(TEX_W - 418, 154, 274, 72, 14);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 36px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(ctx, 'CREW', TEX_W - 281, 192, 14, 'center');

  ctx.fillStyle = 'rgba(15, 18, 24, 0.72)';
  ctx.font = '600 24px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, 'OFFICIAL DIGITAL PASS', TEX_W - 144, 266, 4.5, 'right');

  // Center-Left: Laser-Etched Membership Number
  const memberDigits = (copy.cvv.trim() || '001247').replace(/\D/g, '').padStart(6, '0').slice(-6);
  ctx.fillStyle = '#0c0f14';
  ctx.font = '700 94px "JetBrains Mono", "SF Mono", monospace';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(ctx, `MEMBER ${memberDigits}`, 144, 704, 8, 'left');

  ctx.fillStyle = 'rgba(15, 18, 24, 0.74)';
  ctx.font = '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(ctx, 'OFFICIAL KHALAS CREW HOLDER', 148, 772, 9, 'left');

  // Fine dark architectural divider
  ctx.strokeStyle = 'rgba(15, 18, 24, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(148, 820);
  ctx.lineTo(660, 820);
  ctx.stroke();

  // Bottom-Left: Brand Lifestyle Line
  ctx.fillStyle = '#11141a';
  ctx.font = '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(
    ctx,
    (copy.serviceLine.trim() || "MORE THAN FITMENT. IT'S A LIFESTYLE.").toUpperCase(),
    148,
    TEX_H - 142,
    6,
    'left',
  );

  // Bottom-Right: Digital Free Pass Marker
  ctx.fillStyle = 'rgba(15, 18, 24, 0.68)';
  ctx.font = '600 24px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, 'DIGITAL ONLY · NO EXPIRY', TEX_W - 144, TEX_H - 142, 4, 'right');
}

function renderCrewBack(ctx: CanvasRenderingContext2D, copy: MetalCardsCustomCopy) {
  ctx.fillStyle = '#c8ced6';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  if (SUBSTRATES.gold) {
    drawCoverImage(ctx, SUBSTRATES.gold, TEX_W, TEX_H, 0.9);
  }

  ctx.fillStyle = 'rgba(220, 226, 234, 0.24)';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  ctx.strokeStyle = 'rgba(15, 18, 24, 0.24)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(74, 74, TEX_W - 148, TEX_H - 148, 36);
  ctx.stroke();

  const memberDigits = (copy.cvv.trim() || '001247').replace(/\D/g, '').padStart(6, '0').slice(-6);

  // Header
  ctx.fillStyle = '#0f1217';
  ctx.font = '700 42px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedText(
    ctx,
    `${(copy.brandName.trim() || 'KHALAS').toUpperCase()}  ·  CREW`,
    144,
    182,
    10,
    'left',
  );

  ctx.fillStyle = 'rgba(15, 18, 24, 0.72)';
  ctx.font = '600 28px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, `MEMBER ${memberDigits}`, TEX_W - 144, 182, 5, 'right');

  ctx.strokeStyle = 'rgba(15, 18, 24, 0.26)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(144, 242);
  ctx.lineTo(TEX_W - 144, 242);
  ctx.stroke();

  // Left: Crisp Bay Scan QR Code
  drawBayQrCode(ctx, 172, 344, 460, 1247, '#ffffff', '#0b0d11', '#11141a');

  ctx.fillStyle = '#11141a';
  ctx.font = '700 26px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(ctx, 'SCAN IN BAY · VEHICLE PROFILE', 402, 876, 5, 'center');

  // Right: Digital Pass Specifications
  const rx = 768;
  const rows: [string, string][] = [
    ['MEMBERSHIP TIER', 'KHALAS CREW · OFFICIAL DIGITAL PASS'],
    ['MEMBER NUMBER', `MEMBER ${memberDigits}`],
    ['VEHICLE PROFILE', 'MAKE · MODEL · TYRE SIZE LINKED'],
    ['COMMUNITY ACCESS', 'CAR OF THE MONTH · DREAM BUILD VOTING'],
    ['DROPS & MEDIA', 'MEMBER DROPS · APPLY TO BE FILMED'],
  ];

  rows.forEach(([label, value], i) => {
    const ry = 382 + i * 116;
    ctx.fillStyle = 'rgba(15, 18, 24, 0.56)';
    ctx.font = '700 22px "Inter", "Helvetica Neue", Arial, sans-serif';
    drawTrackedText(ctx, label, rx, ry, 6, 'left');

    ctx.fillStyle = '#0c0f14';
    ctx.font =
      i === 1
        ? '700 40px "JetBrains Mono", "SF Mono", monospace'
        : '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
    drawTrackedText(ctx, value, rx, ry + 46, i === 1 ? 6 : 2, 'left');
  });

  // Footer
  ctx.strokeStyle = 'rgba(15, 18, 24, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(144, TEX_H - 216);
  ctx.lineTo(TEX_W - 144, TEX_H - 216);
  ctx.stroke();

  ctx.fillStyle = '#0f1217';
  ctx.font = '700 30px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(
    ctx,
    (copy.serviceLine.trim() || "MORE THAN FITMENT. IT'S A LIFESTYLE.").toUpperCase(),
    144,
    TEX_H - 138,
    5.5,
    'left',
  );

  ctx.fillStyle = 'rgba(15, 18, 24, 0.72)';
  ctx.font = '600 26px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, 'JOIN THE CREW · KHALAS.CO.ZA', TEX_W - 144, TEX_H - 138, 4, 'right');
}

// ============================================================================
// 3. KHALAS BLACK CARD (Stealth Forged Carbon Black + Motorsport Signal Yellow)
//    Explicitly YELLOW branding (NOT gold) so Founders and Black Card never confuse!
// ============================================================================
function renderBlackCardFront(ctx: CanvasRenderingContext2D, copy: MetalCardsCustomCopy) {
  ctx.fillStyle = '#0a0b0e';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Subtle stealth forged carbon fiber substrate
  if (SUBSTRATES.crimson) {
    drawCoverImage(ctx, SUBSTRATES.crimson, TEX_W, TEX_H, 0.62);
  }

  // Deep brooding stealth matte obsidian vignette so carbon flakes stay understated & ultra-luxury
  const glaze = ctx.createRadialGradient(
    TEX_W * 0.54,
    TEX_H * 0.48,
    80,
    TEX_W * 0.54,
    TEX_H * 0.48,
    TEX_W * 0.74,
  );
  glaze.addColorStop(0, 'rgba(10, 11, 14, 0.42)');
  glaze.addColorStop(0.65, 'rgba(7, 8, 11, 0.68)');
  glaze.addColorStop(1, 'rgba(3, 4, 6, 0.88)');
  ctx.fillStyle = glaze;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Subtle recessed architectural K-hub watermark on right
  drawMachinedKWatermark(
    ctx,
    TEX_W * 0.78,
    TEX_H * 0.54,
    600,
    'rgba(250, 204, 21, 0.085)',
    'rgba(255, 255, 255, 0.045)',
  );

  // Precision dark metallic border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(74, 74, TEX_W - 148, TEX_H - 148, 36);
  ctx.stroke();

  // Signature razor-sharp Motorsport Signal Yellow vertical accent blade along left inset
  const yellowGrad = makeYellowAccentGradient(ctx, 112, 130, 128, TEX_H - 130);
  ctx.fillStyle = yellowGrad;
  ctx.beginPath();
  ctx.roundRect(112, 140, 14, TEX_H - 280, 7);
  ctx.fill();

  drawCornerTicks(ctx, 98, 40, 'rgba(250, 204, 21, 0.55)', 3.5);

  // Top-Left: Signal Yellow KHALAS Crest + Pure Crisp White Wordmark
  const yellowTop = makeYellowAccentGradient(ctx, 160, 140, 300, 260);
  drawKhalasCrest(ctx, 224, 204, 108, yellowTop, yellowTop);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 84px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, (copy.brandName.trim() || 'KHALAS').toUpperCase(), 310, 206, 22, 'left');
  ctx.restore();

  // Top-Right: BLACK CARD in Crisp Motorsport Signal Yellow (NOT gold!)
  ctx.fillStyle = '#facc15';
  ctx.font = '700 44px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, 'BLACK CARD', TEX_W - 144, 184, 13, 'right');

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(TEX_W - 492, 224);
  ctx.lineTo(TEX_W - 144, 224);
  ctx.stroke();

  ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
  ctx.font = '500 24px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(ctx, 'ANNUAL MEMBER · R299 / YR', TEX_W - 144, 262, 4.5, 'right');

  // Center-Left: Crisp Pure White Member Number
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 104px "JetBrains Mono", "SF Mono", monospace';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(ctx, 'BC · 04821', 176, 706, 12, 'left');
  ctx.restore();

  ctx.fillStyle = 'rgba(241, 245, 249, 0.84)';
  ctx.font = '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(ctx, 'WORKSHOP BENEFITS & MEMBER ACCESS', 180, 774, 8, 'left');

  // Crisp Signal Yellow micro-accent rule
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(180, 822);
  ctx.lineTo(540, 822);
  ctx.stroke();

  // Bottom-Left: Paid Membership Line in Crisp Signal Yellow
  ctx.fillStyle = '#facc15';
  ctx.font = '700 35px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(
    ctx,
    (copy.networkLabel.trim() || 'IT PAYS TO BELONG.').toUpperCase(),
    180,
    TEX_H - 142,
    9,
    'left',
  );

  // Bottom-Right: Expiry & Annual Edition
  ctx.fillStyle = 'rgba(241, 245, 249, 0.76)';
  ctx.font = '500 25px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(
    ctx,
    `VALID THRU ${copy.validThru.trim() || '09/27'} · RENEWING`,
    TEX_W - 144,
    TEX_H - 142,
    4,
    'right',
  );
}

function renderBlackCardBack(ctx: CanvasRenderingContext2D, copy: MetalCardsCustomCopy) {
  ctx.fillStyle = '#090a0d';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  if (SUBSTRATES.crimson) {
    drawCoverImage(ctx, SUBSTRATES.crimson, TEX_W, TEX_H, 0.52);
  }

  ctx.fillStyle = 'rgba(7, 8, 11, 0.72)';
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Outer stealth border + crisp Signal Yellow top racing bar
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(74, 74, TEX_W - 148, TEX_H - 148, 36);
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.fillRect(144, 74, 420, 8);

  // Header
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 42px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedText(
    ctx,
    `${(copy.brandName.trim() || 'KHALAS').toUpperCase()}  ·  `,
    144,
    182,
    10,
    'left',
  );
  ctx.fillStyle = '#facc15';
  drawTrackedText(ctx, 'BLACK CARD', 540, 182, 10, 'left');

  ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
  ctx.font = '500 28px "JetBrains Mono", "SF Mono", monospace';
  drawTrackedText(
    ctx,
    `VALID THRU ${copy.validThru.trim() || '09/27'}`,
    TEX_W - 144,
    182,
    5,
    'right',
  );

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(144, 242);
  ctx.lineTo(TEX_W - 144, 242);
  ctx.stroke();

  // Left: High-Contrast Yellow-Framed Bay QR Code
  drawBayQrCode(ctx, 172, 344, 460, 4821, '#ffffff', '#090a0d', '#facc15');

  ctx.fillStyle = '#facc15';
  ctx.font = '700 26px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  drawTrackedText(ctx, 'SCAN IN BAY · BENEFITS WALLET', 402, 876, 5, 'center');

  // Right: Renewing Annual Black Card Ledger
  const rx = 768;
  const rows: [string, string][] = [
    ['CARD NUMBER', 'BC · 04821'],
    ['ANNUAL PLAN', 'R299 / YEAR · 12-MONTH BENEFITS'],
    ['BENEFITS WALLET', 'LIVE VALUE TRACKER · SCAN IN BAY'],
    ['MEMBER PERKS', 'SELECTED PRICING · PRIORITY BOOKING'],
    ['COLLECTOR EDITION', 'ANNUAL BLACK CARD STICKER INCLUDED'],
  ];

  rows.forEach(([label, value], i) => {
    const ry = 382 + i * 116;
    ctx.fillStyle = 'rgba(250, 204, 21, 0.78)';
    ctx.font = '700 22px "Inter", "Helvetica Neue", Arial, sans-serif';
    drawTrackedText(ctx, label, rx, ry, 6, 'left');

    ctx.fillStyle = '#f8fafc';
    ctx.font =
      i === 0
        ? '600 40px "JetBrains Mono", "SF Mono", monospace'
        : '500 32px "Inter", "Helvetica Neue", Arial, sans-serif';
    drawTrackedText(ctx, value, rx, ry + 46, i === 0 ? 6 : 2.2, 'left');
  });

  // Footer
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(144, TEX_H - 216);
  ctx.lineTo(TEX_W - 144, TEX_H - 216);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 30px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(
    ctx,
    (copy.serviceLine.trim() || "MORE THAN FITMENT. IT'S A LIFESTYLE.").toUpperCase(),
    144,
    TEX_H - 138,
    5.5,
    'left',
  );

  ctx.fillStyle = '#facc15';
  ctx.font = '700 28px "Inter", "Helvetica Neue", Arial, sans-serif';
  drawTrackedText(
    ctx,
    (copy.networkLabel.trim() || 'IT PAYS TO BELONG.').toUpperCase(),
    TEX_W - 144,
    TEX_H - 138,
    6,
    'right',
  );
}

export function createDefaultFrontCanvas(
  variant: MetalCardVariant,
  copy: MetalCardsCustomCopy,
): HTMLCanvasElement {
  ensureSubstratesLoaded();
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'obsidian') {
    renderFoundersFront(ctx, copy);
  } else if (variant === 'gold') {
    renderCrewFront(ctx, copy);
  } else {
    renderBlackCardFront(ctx, copy);
  }

  return canvas;
}

export function createDefaultBackCanvas(
  variant: MetalCardVariant,
  copy: MetalCardsCustomCopy,
): HTMLCanvasElement {
  ensureSubstratesLoaded();
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'obsidian') {
    renderFoundersBack(ctx, copy);
  } else if (variant === 'gold') {
    renderCrewBack(ctx, copy);
  } else {
    renderBlackCardBack(ctx, copy);
  }

  return canvas;
}

/**
 * Builds a crisp cover-fit CanvasTexture from a user-uploaded Front or Back JPEG/PNG.
 * Maps 1:1 edge-to-edge onto the rounded 3D card face with zero stretching.
 */
export function createCustomCardTexture(
  img: HTMLImageElement,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const imgW = img.naturalWidth || img.width || TEX_W;
  const imgH = img.naturalHeight || img.height || TEX_H;
  const scale = Math.max(TEX_W / imgW, TEX_H / imgH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const dx = (TEX_W - drawW) * 0.5;
  const dy = (TEX_H - drawH) * 0.5;

  ctx.fillStyle = '#0a0b0e';
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  ctx.drawImage(img, dx, dy, drawW, drawH);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createCanvasColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural Radial/Conic Tangent Map for Three.js MeshPhysicalMaterial.anisotropyMap.
 */
export function createRadialAnisotropyMap(): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const cx = 0.54;
  const cy = 0.46;

  for (let y = 0; y < size; y++) {
    const v = y / (size - 1);
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      const dx = (u - cx) * 1.5858;
      const dy = v - cy;
      const len = Math.hypot(dx, dy) || 1e-5;
      const tx = -dy / len;
      const ty = dx / len;
      const hubFade = Math.min(1, len / 0.045);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((tx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ty * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((0.88 * hubFade + 0.12) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Linear grayscale brushed-metal roughness map (clean — zero logo imprints).
 */
export function createBrushedMetalRoughnessMap(): THREE.CanvasTexture {
  const w = 512;
  const h = 323;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4c4c4c';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.54;
  const cy = h * 0.54;
  const maxR = Math.hypot(w, h);
  for (let r = 3; r < maxR; r += 1.6) {
    const v = Math.floor(64 + Math.sin(r * 1.15) * 18 + Math.cos(r * 0.37) * 10);
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
