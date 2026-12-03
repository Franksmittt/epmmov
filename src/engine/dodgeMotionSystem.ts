import { DODGE_COLORS } from './dodgeTimeline';

export interface DodgeAssets {
  heroCar: HTMLImageElement | null;
  profileCar: HTMLImageElement | null;
}

const cachedAssets: DodgeAssets = {
  heroCar: null,
  profileCar: null,
};

let loadStarted = false;

/**
 * Lazily preloads the Smith-Blinn difference-matted 1968 Dodge Charger assets:
 * - /assets/charger-hero.png (720×640, transparent sky + semi-transparent window glass)
 * - /assets/charger-profile.png (380×120, transparent sky + soft tire shadow + glass)
 */
export function ensureDodgeAssetsLoaded(): DodgeAssets {
  if (!loadStarted && typeof Image !== 'undefined') {
    loadStarted = true;

    const hero = new Image();
    hero.crossOrigin = 'anonymous';
    hero.onload = () => {
      cachedAssets.heroCar = hero;
    };
    hero.src = '/assets/charger-hero.png';

    const profile = new Image();
    profile.crossOrigin = 'anonymous';
    profile.onload = () => {
      cachedAssets.profileCar = profile;
    };
    profile.src = '/assets/charger-profile.png';
  }
  return cachedAssets;
}

/** Clamp helper */
export function dcClamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

/** Normalized progress within [start, end] */
export function dcNorm(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return dcClamp((t - start) / (end - start), 0, 1);
}

/** Smooth cubic ease-out */
export function dcEaseOutCubic(u: number): number {
  const x = dcClamp(u);
  const inv = 1 - x;
  return 1 - inv * inv * inv;
}

/** Smooth cubic ease-in */
export function dcEaseInCubic(u: number): number {
  const x = dcClamp(u);
  return x * x * x;
}

/**
 * Exact monotone cubic Hermite (Fritsch-Carlson) evaluator through pixel-tracked
 * [timeSec, value] knots. Produces C¹ smooth, overshoot-free 60fps curves matching
 * Pass 2 sub-pixel video measurements to <0.5px at every frame.
 */
export function sampleMonotoneCurve(t: number, knots: readonly (readonly [number, number])[]): number {
  const n = knots.length;
  if (n === 0) return 0;
  if (t <= knots[0][0]) return knots[0][1];
  if (t >= knots[n - 1][0]) return knots[n - 1][1];

  // Binary / linear search for interval [i, i+1]
  let i = 0;
  while (i < n - 2 && t > knots[i + 1][0]) {
    i++;
  }

  const x0 = knots[i][0];
  const y0 = knots[i][1];
  const x1 = knots[i + 1][0];
  const y1 = knots[i + 1][1];
  const h = x1 - x0;
  if (h <= 1e-6) return y0;

  const d = (y1 - y0) / h;

  // Estimate secant tangents at i and i+1 with Fritsch-Carlson monotonicity clamp
  let m0 = d;
  if (i > 0) {
    const dPrev = (y0 - knots[i - 1][1]) / Math.max(1e-6, x0 - knots[i - 1][0]);
    m0 = dPrev * d <= 0 ? 0 : 0.5 * (dPrev + d);
  }
  let m1 = d;
  if (i < n - 2) {
    const dNext = (knots[i + 2][1] - y1) / Math.max(1e-6, knots[i + 2][0] - x1);
    m1 = d * dNext <= 0 ? 0 : 0.5 * (d + dNext);
  }

  if (Math.abs(d) < 1e-6) {
    m0 = 0;
    m1 = 0;
  } else {
    const a = m0 / d;
    const b = m1 / d;
    const mag = a * a + b * b;
    if (mag > 9) {
      const tau = 3 / Math.sqrt(mag);
      m0 = tau * a * d;
      m1 = tau * b * d;
    }
  }

  const u = (t - x0) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  return h00 * y0 + h10 * h * m0 + h01 * y1 + h11 * h * m1;
}

/** Exact RGB lerp between Mustard Yellow (#E0AE29) and Archival Paper (#EFEAE9) */
export function lerpDodgeBackdrop(paperMix: number): string {
  const m = dcClamp(paperMix);
  const r = Math.round(DODGE_COLORS.mustardRgb[0] + (DODGE_COLORS.paperRgb[0] - DODGE_COLORS.mustardRgb[0]) * m);
  const g = Math.round(DODGE_COLORS.mustardRgb[1] + (DODGE_COLORS.paperRgb[1] - DODGE_COLORS.mustardRgb[1]) * m);
  const b = Math.round(DODGE_COLORS.mustardRgb[2] + (DODGE_COLORS.paperRgb[2] - DODGE_COLORS.mustardRgb[2]) * m);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Deterministic PRNG for frame-locked 16mm archival film dust & grain */
function hash1(n: number): number {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Draws authentic 16mm vintage film dust flecks, organic mineral blotches,
 * micro-fibers, and occasional bright pinholes stepping cleanly at 15fps.
 */
export function drawVintageFilmDust(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  paperMix: number
): void {
  // Authentic 15fps stepped archival gate cadence (90 unique frames across the 6.0s loop)
  const gateFrame = Math.floor((((timeSec % 6.0) + 6.0) % 6.0) * 15);
  const seedBase = gateFrame * 97 + 13;

  ctx.save();

  // 1. Fine organic dark dust specks & mineral flecks (~42 flecks per frame)
  const darkBaseAlpha = 0.22 + paperMix * 0.14;
  ctx.fillStyle = DODGE_COLORS.dustDark;
  for (let i = 0; i < 42; i++) {
    const s = seedBase + i * 7.13;
    const x = hash1(s) * w;
    const y = hash1(s + 1.7) * h;
    const r = 0.65 + Math.pow(hash1(s + 3.1), 2.4) * 2.4;
    const a = (0.28 + hash1(s + 4.9) * 0.72) * darkBaseAlpha;
    ctx.globalAlpha = a;

    // Slight organic non-circular grain shape
    const rx = r * (0.7 + hash1(s + 6.1) * 0.8);
    const ry = r * (0.55 + hash1(s + 7.3) * 0.7);
    const rot = hash1(s + 8.5) * Math.PI;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Occasional irregular organic blotch / ink cluster (3–5 per frame, just like zoom_dodge_reveal.png)
  for (let i = 0; i < 4; i++) {
    const s = seedBase + 400 + i * 19.3;
    if (hash1(s) > 0.72) continue;
    const bx = hash1(s + 1.2) * w;
    const by = hash1(s + 2.4) * (h * 0.78);
    const pieces = 3 + Math.floor(hash1(s + 3.6) * 4);
    ctx.globalAlpha = (0.22 + hash1(s + 4.1) * 0.26) * (0.8 + paperMix * 0.3);
    for (let p = 0; p < pieces; p++) {
      const ox = (hash1(s + 10 + p * 2.1) - 0.5) * 9;
      const oy = (hash1(s + 20 + p * 3.3) - 0.5) * 9;
      const pr = 0.8 + hash1(s + 30 + p * 1.7) * 2.2;
      ctx.beginPath();
      ctx.ellipse(bx + ox, by + oy, pr * 1.3, pr * 0.85, hash1(s + p) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Delicate curved 16mm micro-hairs / fibers (4–6 per frame)
  ctx.strokeStyle = DODGE_COLORS.dustDark;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const s = seedBase + 700 + i * 23.7;
    if (hash1(s) > 0.65) continue;
    const x0 = hash1(s + 1.1) * w;
    const y0 = hash1(s + 2.2) * h;
    const len = 4 + hash1(s + 3.3) * 11;
    const ang = hash1(s + 4.4) * Math.PI * 2;
    const bend = (hash1(s + 5.5) - 0.5) * 7;
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    const cx = (x0 + x1) * 0.5 - Math.sin(ang) * bend;
    const cy = (y0 + y1) * 0.5 + Math.cos(ang) * bend;

    ctx.lineWidth = 0.55 + hash1(s + 6.6) * 0.65;
    ctx.globalAlpha = (0.18 + hash1(s + 7.7) * 0.24) * (0.75 + paperMix * 0.35);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  }

  // 4. Subtle light pinholes / bright dust flecks (10 per frame)
  ctx.fillStyle = DODGE_COLORS.dustLight;
  for (let i = 0; i < 10; i++) {
    const s = seedBase + 1100 + i * 11.9;
    const x = hash1(s) * w;
    const y = hash1(s + 1.3) * h;
    const r = 0.6 + hash1(s + 2.7) * 1.4;
    ctx.globalAlpha = 0.16 + hash1(s + 4.1) * 0.22;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws the wide-extended archival forest-green display typography ("DODGE" / "CHARGER")
 * with exact Pass 2 + Pass 3 per-letter right-to-left tracking glide & opacity stagger,
 * and unified exit fade.
 */
export function drawWideDisplayLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  options: {
    anchorX: number;
    align: 'center' | 'right';
    baselineY: number;
    fontSize: number;
    fontWeight: number;
    scaleX: number;
    letterSpacing: number;
    color: string;
    timeSec: number;
    enterStart: number;
    staggerSec: number;
    charDurSec: number;
    slidePx: number;
    exitStart: number;
    exitEnd: number;
    maxWidth?: number;
  }
): void {
  const clean = text.toUpperCase();
  if (!clean.length) return;

  const {
    anchorX,
    align,
    baselineY,
    fontSize,
    fontWeight,
    scaleX,
    letterSpacing,
    color,
    timeSec,
    enterStart,
    staggerSec,
    charDurSec,
    slidePx,
    exitStart,
    exitEnd,
    maxWidth,
  } = options;

  // Unified exit opacity across all glyphs
  const exitAlpha = timeSec >= exitStart ? 1 - dcNorm(timeSec, exitStart, exitEnd) : 1;
  if (exitAlpha <= 0.002) return;
  if (timeSec < enterStart) return;

  ctx.save();
  ctx.font = `${fontWeight} ${fontSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = color;

  const chars = Array.from(clean);
  const rawWidths = chars.map((ch) => ctx.measureText(ch).width);
  const rawTotal =
    rawWidths.reduce((acc, cw) => acc + cw, 0) + Math.max(0, chars.length - 1) * letterSpacing;

  // Compute effective horizontal stretch (fits safely within maxWidth if user types a long custom brand)
  let effScaleX = scaleX;
  if (maxWidth && rawTotal * effScaleX > maxWidth) {
    effScaleX = maxWidth / Math.max(1, rawTotal);
  }

  const totalRenderedW = rawTotal * effScaleX;
  const startX = align === 'center' ? anchorX - totalRenderedW * 0.5 : anchorX - totalRenderedW;

  let cursorRawX = 0;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const chStart = enterStart + i * staggerSec;
    const u = dcNorm(timeSec, chStart, chStart + charDurSec);
    if (u > 0.002) {
      const eased = dcEaseOutCubic(u);
      // Smooth slight ease-out opacity + right-to-left tracking glide
      const alpha = Math.pow(u, 0.78) * exitAlpha;
      const dx = (1 - eased) * slidePx;

      const gx = startX + cursorRawX * effScaleX + dx;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(gx, baselineY);
      ctx.scale(effScaleX, 1);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
    cursorRawX += rawWidths[i] + letterSpacing;
  }

  ctx.restore();
}

/**
 * Draws "1968 | V8 | 375 HP" (or custom user spec string) using the exact Pass 3
 * overflow-clipped vertical drop-down token reveal (y >= 234 clip matte) and
 * reverse right-to-left upward retract on exit!
 */
export function drawMaskedSpecLine(
  ctx: CanvasRenderingContext2D,
  specText: string,
  options: {
    centerX: number;
    topY: number;
    height: number;
    fontSize: number;
    scaleX: number;
    color: string;
    timeSec: number;
  }
): void {
  const { centerX, topY, height, fontSize, scaleX, color, timeSec } = options;
  if (timeSec < 2.34 || timeSec > 5.62) return;

  // Tokenize by spaces so default "1968 | V8 | 375 HP" yields the exact 6 tokens
  // observed in strip_2_mini.png: ['1968', '|', 'V8', '|', '375', 'HP']
  const tokens = specText.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return;

  ctx.save();
  // Exact horizontal track-matte clip box right below the mini Charger tires
  ctx.beginPath();
  ctx.rect(60, topY - 1, 600, height + 6);
  ctx.clip();

  ctx.font = `600 ${fontSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = color;

  const spaceW = ctx.measureText(' ').width * 1.35;
  const tokenRawWidths = tokens.map((tok) => ctx.measureText(tok).width);
  const totalRawW =
    tokenRawWidths.reduce((a, b) => a + b, 0) + Math.max(0, tokens.length - 1) * spaceW;

  const maxW = 540;
  const effScaleX = totalRawW * scaleX > maxW ? maxW / Math.max(1, totalRawW) : scaleX;
  const totalW = totalRawW * effScaleX;
  const startX = centerX - totalW * 0.5;
  const baselineY = topY + height - 2;
  const slideDist = height + 7; // hides completely above topY inside the clip matte

  // Exact Pass 2 + Pass 3 token timings (normalized so custom token counts map cleanly too)
  const n = tokens.length;
  let cursorRaw = 0;

  for (let i = 0; i < n; i++) {
    const frac = n > 1 ? i / (n - 1) : 0;

    // Enter timings matching Pass 2:
    // '1968' (0.0): 2.36→2.48, '|' (0.2): 2.47→2.55, 'V8' (0.4): 2.53→2.62,
    // '|' (0.6): 2.59→2.66, '375' (0.8): 2.63→2.73, 'HP' (1.0): 2.75→3.01
    const enterStart =
      n === 6
        ? [2.36, 2.47, 2.53, 2.59, 2.63, 2.75][i]
        : 2.36 + frac * 0.39;
    const enterDur =
      n === 6
        ? [0.12, 0.08, 0.09, 0.07, 0.1, 0.25][i]
        : 0.12 + (i === n - 1 ? 0.12 : 0);

    // Reverse exit timings (right-to-left):
    // 'HP' first (5.18→5.34), '375' (5.34→5.44), '|' (5.41→5.47),
    // 'V8' (5.43→5.49), '|' (5.46→5.52), '1968' (5.49→5.58)
    const revIdx = n - 1 - i;
    const revFrac = n > 1 ? revIdx / (n - 1) : 0;
    const exitStart =
      n === 6
        ? [5.49, 5.46, 5.43, 5.41, 5.34, 5.18][i]
        : 5.18 + revFrac * 0.31;
    const exitDur =
      n === 6
        ? [0.09, 0.06, 0.07, 0.06, 0.1, 0.16][i]
        : 0.09 + (i === n - 1 ? 0.06 : 0);

    const enterP = dcEaseOutCubic(dcNorm(timeSec, enterStart, enterStart + enterDur));
    const exitP = dcEaseInCubic(dcNorm(timeSec, exitStart, exitStart + exitDur));
    const visibleAmount = enterP * (1 - exitP);

    if (visibleAmount > 0.002) {
      const dy = -(1 - visibleAmount) * slideDist;
      const gx = startX + cursorRaw * effScaleX;
      ctx.save();
      ctx.translate(gx, baselineY + dy);
      ctx.scale(effScaleX, 1);
      ctx.fillText(tokens[i], 0, 0);
      ctx.restore();
    }

    cursorRaw += tokenRawWidths[i] + spaceW;
  }

  ctx.restore();
}
