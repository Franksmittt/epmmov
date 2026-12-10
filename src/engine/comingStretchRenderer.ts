import {
  COMING_STRETCH_CYCLE_SEC,
  ComingStretchCustomCopy,
  ComingStretchLayerFlags,
  DEFAULT_COMING_STRETCH_COPY,
  DEFAULT_COMING_STRETCH_LAYERS,
} from './comingStretchTimeline';

// ── Study 44 · Elastic COMING SOON Variable-Width Stretch ──
// Pure parametric geometric vector typography:
//   • Exact zero-sum line-width conservation (outer edges NEVER budge by even 0.1px!)
//   • Constant-stroke-thickness stadium capsule O's (semicircular ends never squish/distort)
//   • Solid-block slab expansion on I (top row) and solid left-stem slab expansion on N (bottom row)
//   • Tight 2px inter-line Swiss brutalist lockup matching the 720×720 reference 1:1

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Steep Swiss kinetic S-curve (matches measured 0.4 -> 4.4 -> 0.1 frame-delta snap!)
function easeSnap(t: number, sharpness = 1.0): number {
  const x = clamp(t, 0, 1);
  const p = clamp(3.6 * sharpness, 2.0, 5.8);
  if (x < 0.5) {
    return 0.5 * Math.pow(2 * x, p);
  }
  return 1 - 0.5 * Math.pow(2 * (1 - x), p);
}

// Exact 2.000s hold-snap-hold-snap cycle matching measured frame deltas:
//   0.00–0.40s: Hold State A (m = 0)
//   0.40–0.98s: Snap A → B (m: 0 → 1)
//   0.98–1.40s: Hold State B (m = 1)
//   1.40–1.98s: Snap B → A (m: 1 → 0)
function evalMorphFactor(timeSec: number, sharpness: number): number {
  const local =
    ((timeSec % COMING_STRETCH_CYCLE_SEC) + COMING_STRETCH_CYCLE_SEC) %
    COMING_STRETCH_CYCLE_SEC;
  if (local < 0.40) return 0;
  if (local < 0.98) return easeSnap((local - 0.40) / 0.58, sharpness);
  if (local < 1.40) return 1;
  if (local < 1.98) return 1 - easeSnap((local - 1.40) / 0.58, sharpness);
  return 0;
}

// ── Parametric Constant-Stroke Geometric Vector Glyphs ──
// Every glyph draws crisply inside [x, x+w] × [y, y+h] with exact constant stroke thickness `st`

function drawParametricO(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  st: number
): void {
  // Stadium capsule with constant stroke weight: outer pill minus inner pill!
  const outerR = Math.min(h * 0.5, w * 0.48);
  const innerW = Math.max(st * 0.42, w - st * 2);
  const innerH = Math.max(st * 0.42, h - st * 2);
  const innerR = Math.min(innerH * 0.5, innerW * 0.48);

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, outerR);
  // Counter-clockwise inner hole using evenodd fill rule
  ctx.roundRect(x + (w - innerW) * 0.5, y + (h - innerH) * 0.5, innerW, innerH, innerR);
  ctx.fill('evenodd');
}

function drawParametricI(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  // Pure Swiss solid vertical / horizontal expanding white rectangle slab!
  ctx.fillRect(x, y, w, h);
}

function drawParametricC(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  st: number
): void {
  // Geometric heavy C matching reference (open right mouth ~42% height, crisp horizontal cuts)
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const outerR = Math.min(h * 0.5, w * 0.54);
  const innerW = Math.max(st * 0.4, w - st * 1.92);
  const innerH = Math.max(st * 0.4, h - st * 1.96);
  const innerR = Math.min(innerH * 0.5, innerW * 0.52);

  // Draw full stadium ring minus right mouth cutout using off-path polygon
  const cx = x + w * 0.52;
  const cy = y + h * 0.5;
  const mouthHalf = h * 0.165;

  // Use clip exclusion by building outer pill + inner pill and clearing mouth via clip region
  ctx.beginPath();
  ctx.rect(x - 1, y - 1, w + 2, cy - mouthHalf - (y - 1));
  ctx.rect(x - 1, cy + mouthHalf, w + 2, y + h + 1 - (cy + mouthHalf));
  ctx.rect(x - 1, y - 1, cx - (x - 1) + w * 0.04, h + 2);
  ctx.clip();

  ctx.beginPath();
  ctx.roundRect(x, y, w * 1.04, h, outerR);
  ctx.roundRect(
    x + (w * 1.04 - innerW) * 0.5,
    y + (h - innerH) * 0.5,
    innerW,
    innerH,
    innerR
  );
  ctx.fill('evenodd');
  ctx.restore();
}

function drawParametricM(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  st: number
): void {
  // Heavy geometric grotesque M (vertical outer legs, bold center V dipping near baseline)
  const legW = Math.min(st * 0.96, w * 0.28);
  const midX = x + w * 0.5;
  const apexY = y + h * 0.72;
  const innerApexY = y + h * 0.44;

  // Left vertical leg
  ctx.fillRect(x, y, legW, h);
  // Right vertical leg
  ctx.fillRect(x + w - legW, y, legW, h);
  // Center V diagonals
  ctx.beginPath();
  ctx.moveTo(x + legW * 0.35, y);
  ctx.lineTo(x + legW * 1.18, y);
  ctx.lineTo(midX, innerApexY);
  ctx.lineTo(x + w - legW * 1.18, y);
  ctx.lineTo(x + w - legW * 0.35, y);
  ctx.lineTo(x + w - legW * 0.35, y + st * 0.75);
  ctx.lineTo(midX + st * 0.24, apexY);
  ctx.lineTo(midX - st * 0.24, apexY);
  ctx.lineTo(x + legW * 0.35, y + st * 0.75);
  ctx.closePath();
  ctx.fill();
}

function drawParametricN(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  st: number,
  leftSlabExtra = 0
): void {
  // Exact match to Video B's genius State B 'N':
  // Left vertical stem widens into a bold solid white architectural slab (`st + leftSlabExtra`),
  // while the diagonal stroke & right vertical stem stay razor-sharp normal weight!
  const leftW = Math.min(w * 0.58, st * 0.98 + leftSlabExtra);
  const rightW = Math.min(w * 0.32, st * 0.98);
  const innerLeft = x + leftW;
  const innerRight = x + w - rightW;

  // Left vertical stem (expands into solid slab in State B!)
  ctx.fillRect(x, y, leftW, h);
  // Right vertical stem
  ctx.fillRect(innerRight, y, rightW, h);
  // Bold diagonal crossbar connecting top-left inner corner to bottom-right inner corner
  ctx.beginPath();
  ctx.moveTo(innerLeft - st * 0.35, y);
  ctx.lineTo(innerLeft + st * 0.16, y);
  ctx.lineTo(innerRight + rightW * 0.28, y + h);
  ctx.lineTo(innerRight - st * 0.18, y + h);
  ctx.closePath();
  ctx.fill();
}

function drawParametricG(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  st: number
): void {
  // Heavy geometric G: open upper-right mouth + crisp horizontal crossbar + lower-right spur
  const outerR = Math.min(h * 0.5, w * 0.5);
  const innerW = Math.max(st * 0.4, w - st * 1.92);
  const innerH = Math.max(st * 0.4, h - st * 1.96);
  const innerR = Math.min(innerH * 0.5, innerW * 0.5);

  ctx.save();
  ctx.beginPath();
  // Exclude upper-right mouth wedge above the crossbar
  const barY = y + h * 0.47;
  ctx.rect(x - 1, y - 1, w * 0.54 + 1, h + 2);
  ctx.rect(x - 1, barY, w + 2, y + h + 1 - barY);
  ctx.rect(x - 1, y - 1, w + 2, st * 1.25);
  ctx.clip();

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, outerR);
  ctx.roundRect(x + (w - innerW) * 0.5, y + (h - innerH) * 0.5, innerW, innerH, innerR);
  ctx.fill('evenodd');
  ctx.restore();

  // Horizontal spur bar & vertical right stem of G
  const barH = st * 0.88;
  ctx.fillRect(x + w * 0.50, y + h * 0.47, w * 0.50, barH);
  ctx.fillRect(x + w - st * 0.96, y + h * 0.47, st * 0.96, h * 0.53);
}

function drawParametricS(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  st: number
): void {
  // Bold geometric S aligned flush to exact ink bounding box [x, x+w] × [y, y+h]
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const fontPx = h * 1.42;
  ctx.font = `900 ${fontPx}px 'Montserrat', 'Outfit', 'Plus Jakarta Sans', 'Arial Black', sans-serif`;
  const m = ctx.measureText('S');
  const left = m.actualBoundingBoxLeft ?? m.width * 0.5;
  const right = m.actualBoundingBoxRight ?? m.width * 0.5;
  const inkW = Math.max(1, left + right > 1 ? left + right : m.width);
  const asc = m.actualBoundingBoxAscent || fontPx * 0.72;
  const desc = m.actualBoundingBoxDescent || 0;
  const inkH = Math.max(1, asc + desc);
  const inkCenterX = (right - left) * 0.5;
  const inkCenterY = (desc - asc) * 0.5;

  ctx.translate(x + w * 0.5, y + h * 0.5);
  ctx.scale(w / inkW, h / inkH);
  ctx.fillText('S', -inkCenterX, -inkCenterY);
  ctx.restore();
  void st;
}

// Generic bold glyph drawer for any user-customized letter outside COMING SOON
function drawFittedBoldLetter(
  ctx: CanvasRenderingContext2D,
  ch: string,
  x: number,
  y: number,
  w: number,
  h: number,
  st: number,
  useParametric: boolean,
  leftSlabExtra = 0
): void {
  const upper = ch.toUpperCase();
  if (useParametric) {
    if (upper === 'O' || upper === '0') {
      drawParametricO(ctx, x, y, w, h, st);
      return;
    }
    if (upper === 'I') {
      drawParametricI(ctx, x, y, w, h);
      return;
    }
    if (upper === 'C') {
      drawParametricC(ctx, x, y, w, h, st);
      return;
    }
    if (upper === 'M') {
      drawParametricM(ctx, x, y, w, h, st);
      return;
    }
    if (upper === 'N') {
      drawParametricN(ctx, x, y, w, h, st, leftSlabExtra);
      return;
    }
    if (upper === 'G') {
      drawParametricG(ctx, x, y, w, h, st);
      return;
    }
    if (upper === 'S') {
      drawParametricS(ctx, x, y, w, h, st);
      return;
    }
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const fontPx = h * 1.42;
  ctx.font = `900 ${fontPx}px 'Montserrat', 'Outfit', 'Plus Jakarta Sans', 'Arial Black', sans-serif`;
  const m = ctx.measureText(upper);
  const left = m.actualBoundingBoxLeft ?? m.width * 0.5;
  const right = m.actualBoundingBoxRight ?? m.width * 0.5;
  const inkW = Math.max(1, left + right > 1 ? left + right : m.width);
  const asc = m.actualBoundingBoxAscent || fontPx * 0.72;
  const desc = m.actualBoundingBoxDescent || 0;
  const inkH = Math.max(1, asc + desc);
  const inkCenterX = (right - left) * 0.5;
  const inkCenterY = (desc - asc) * 0.5;

  ctx.translate(x + w * 0.5, y + h * 0.5);
  ctx.scale(w / inkW, h / inkH);
  ctx.fillText(upper, -inkCenterX, -inkCenterY);
  ctx.restore();
}

// Generic zero-sum layout solver for custom user-edited lines (automatically picks 2 opposing stretch glyphs!)
function drawCustomVariableRow(
  ctx: CanvasRenderingContext2D,
  text: string,
  x0: number,
  y0: number,
  totalW: number,
  rowH: number,
  st: number,
  gap: number,
  morph: number,
  rowIndex: number,
  useParametric: boolean
): void {
  const chars = Array.from(text.trim().toUpperCase()).filter((c) => c !== ' ');
  if (chars.length === 0) return;

  // Pick 2 opposing stretch indices (preferring O, I, N, H, E, L)
  const preferred = ['O', 'I', 'N', 'H', 'E', 'L', 'A', 'U'];
  const stretchIdxs: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    if (preferred.includes(chars[i])) stretchIdxs.push(i);
  }
  let idxA = stretchIdxs[0] ?? Math.min(1, chars.length - 1);
  let idxB = stretchIdxs[stretchIdxs.length - 1] ?? Math.max(0, chars.length - 2);
  if (idxA === idxB && chars.length > 1) {
    idxB = (idxA + 1) % chars.length;
  }
  if (rowIndex === 1) {
    const tmp = idxA;
    idxA = idxB;
    idxB = tmp;
  }

  const availW = Math.max(40, totalW - gap * Math.max(0, chars.length - 1));
  const weightsA = chars.map((ch, i) => {
    const base = ch === 'I' ? 0.42 : ch === 'M' || ch === 'W' ? 1.15 : 0.9;
    if (i === idxA) return base + 1.55;
    if (i === idxB) return base * 0.85;
    return base;
  });
  const weightsB = chars.map((ch, i) => {
    const base = ch === 'I' ? 0.42 : ch === 'M' || ch === 'W' ? 1.15 : 0.9;
    if (i === idxB) return base + 1.55;
    if (i === idxA) return base * 0.85;
    return base;
  });

  const sumA = weightsA.reduce((a, b) => a + b, 0);
  const sumB = weightsB.reduce((a, b) => a + b, 0);

  let cursor = x0;
  for (let i = 0; i < chars.length; i++) {
    const wA = (weightsA[i] / sumA) * availW;
    const wB = (weightsB[i] / sumB) * availW;
    const w = lerp(wA, wB, morph);
    const extraN = chars[i] === 'N' && i === idxB ? Math.max(0, w - wA) : 0;
    drawFittedBoldLetter(ctx, chars[i], cursor, y0, w, rowH, st, useParametric, extraN);
    cursor += w + gap;
  }
}

export function renderComingStretchFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layersInput?: Partial<ComingStretchLayerFlags>,
  copyInput?: Partial<ComingStretchCustomCopy>
): void {
  const layers: ComingStretchLayerFlags = {
    ...DEFAULT_COMING_STRETCH_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: ComingStretchCustomCopy = {
    ...DEFAULT_COMING_STRETCH_COPY,
    ...(copyInput ?? {}),
  };

  // Pure #000000 Swiss void
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  const minDim = Math.min(width, height);
  const cx = width * 0.5;
  const cy = height * 0.5;

  // Exact measured proportions from 720×720 reference:
  //   Row 1 (COMING): y=262..340 (h=79px = 10.97%), x=72..647 (w=576px = 80.0%)
  //   Inter-row gap:  9px (1.25%)
  //   Row 2 (SOON):   y=349..457 (h=109px = 15.14%), x=76..643 (w=568px = 78.89%)
  const blockW = minDim * 0.80;
  const x0 = cx - blockW * 0.5;
  const h1 = minDim * (79 / 720);
  const h2 = minDim * (109 / 720);
  const rowGap = Math.max(2, minDim * (9 / 720));
  const totalBlockH = h1 + rowGap + h2;
  const y1 = cy - totalBlockH * 0.5;
  const y2 = y1 + h1 + rowGap;

  const st1 = h1 * 0.245;
  const st2 = h2 * 0.238;
  const morph = evalMorphFactor(timeSec, copy.snapSharpness || 1.0);

  ctx.fillStyle = '#FFFFFF';

  const topClean = (copy.topLine || 'COMING').trim().toUpperCase();
  const botClean = (copy.bottomLine || 'SOON').trim().toUpperCase();
  const isDefaultTop = topClean === 'COMING';
  const isDefaultBot = botClean === 'SOON';

  // ── ROW 1: Exact Forensic COMING Pixel-Conserved Layout ──
  if (isDefaultTop) {
    const gap1 = blockW * (9.0 / 576);
    const unit = blockW / 576; // 1:1 scale factor relative to measured 576px reference width
    const wC = 68 * unit;
    const wM = 84 * unit;
    const wN = 68 * unit;
    const wG = 72 * unit;

    // Zero-sum trade: O (207 -> 85) + I (32 -> 154) === 239 units ALWAYS!
    const wO = lerp(207, 85, morph) * unit;
    const wI = lerp(32, layers.solidStemSlabExpansion ? 154 : 32, morph) * unit;
    // If solidStemSlabExpansion is toggled off, compensate O so total width stays locked
    const adjO = layers.solidStemSlabExpansion ? wO : 207 * unit;

    let x = x0;
    drawFittedBoldLetter(ctx, 'C', x, y1, wC, h1, st1, layers.constantStrokeVectors);
    x += wC + gap1;
    drawFittedBoldLetter(ctx, 'O', x, y1, adjO, h1, st1, layers.constantStrokeVectors);
    x += adjO + gap1;
    drawFittedBoldLetter(ctx, 'M', x, y1, wM, h1, st1, layers.constantStrokeVectors);
    x += wM + gap1;
    drawFittedBoldLetter(ctx, 'I', x, y1, wI, h1, st1, layers.constantStrokeVectors);
    x += wI + gap1;
    drawFittedBoldLetter(ctx, 'N', x, y1, wN, h1, st1, layers.constantStrokeVectors);
    x += wN + gap1;
    drawFittedBoldLetter(ctx, 'G', x, y1, wG, h1, st1, layers.constantStrokeVectors);
  } else {
    drawCustomVariableRow(
      ctx,
      topClean,
      x0,
      y1,
      blockW,
      h1,
      st1,
      blockW * 0.015,
      morph,
      0,
      layers.constantStrokeVectors
    );
  }

  // ── ROW 2: Exact Forensic SOON Pixel-Conserved Layout ──
  if (isDefaultBot) {
    const gap2 = blockW * (10.5 / 576);
    const avail2 = blockW - gap2 * 3;
    // Reference ratios sum to 540:
    //   State A: S=83, O1=109, O2=251, N=97   (sum = 540)
    //   State B: S=83, O1=253, O2=67,  N=137  (sum = 540, N left stem gains +40 solid slab!)
    const u2 = avail2 / 540;
    const wS = 83 * u2;
    const wO1 = lerp(109, 253, morph) * u2;
    const wO2 = lerp(251, layers.solidStemSlabExpansion ? 67 : 107, morph) * u2;
    const wN = lerp(97, layers.solidStemSlabExpansion ? 137 : 97, morph) * u2;
    const nExtraSlab = (wN - 97 * u2);

    let x = x0;
    drawFittedBoldLetter(ctx, 'S', x, y2, wS, h2, st2, layers.constantStrokeVectors);
    x += wS + gap2;
    drawFittedBoldLetter(ctx, 'O', x, y2, wO1, h2, st2, layers.constantStrokeVectors);
    x += wO1 + gap2;
    drawFittedBoldLetter(ctx, 'O', x, y2, wO2, h2, st2, layers.constantStrokeVectors);
    x += wO2 + gap2;
    drawFittedBoldLetter(
      ctx,
      'N',
      x,
      y2,
      wN,
      h2,
      st2,
      layers.constantStrokeVectors,
      layers.solidStemSlabExpansion ? nExtraSlab : 0
    );
  } else {
    drawCustomVariableRow(
      ctx,
      botClean,
      x0,
      y2,
      blockW,
      h2,
      st2,
      blockW * 0.018,
      morph,
      1,
      layers.constantStrokeVectors
    );
  }

  // Optional Zero-Sum Lock Alignment Guides (visual proof that outer left/right rails never move!)
  if (layers.zeroSumLockGuides) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y1 - minDim * 0.06);
    ctx.lineTo(x0, y2 + h2 + minDim * 0.06);
    ctx.moveTo(x0 + blockW, y1 - minDim * 0.06);
    ctx.lineTo(x0 + blockW, y2 + h2 + minDim * 0.06);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle muted ochre footer tag matching reference vertical placement (y = 87.5%)
  if (layers.footerCreditLine && copy.footerTag.trim()) {
    ctx.save();
    ctx.fillStyle = '#A4942C';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `500 ${Math.max(10, Math.round(minDim * 0.022))}px 'Plus Jakarta Sans', 'DM Sans', sans-serif`;
    ctx.fillText(copy.footerTag.trim(), cx, height * 0.875);
    ctx.restore();
  }
}
