import { AspectMode } from './timeline';
import {
  DEFAULT_FIT15_COPY,
  DEFAULT_FIT15_LAYERS,
  FIT15_DURATION,
  FitOneFiveCustomCopy,
  FitOneFiveLayerFlags,
} from './fitOneFiveTimeline';
import {
  drawFit1FiveLogo,
  drawGeoWord,
  DrawGeoWordOpts,
  measureGeoWord,
} from './fitOneFiveFont';

// ============================================================================
// STUDY 49: FIT ONE FIVE NASHVILLE — 16.00s HIGH-IMPACT KINETIC OPENER
// Frame-for-frame reverse-engineered recreation @ 60fps (1280×720 16:9 native)
// ============================================================================

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, t0: number, t1: number) =>
  t1 <= t0 ? (t >= t1 ? 1 : 0) : clamp01((t - t0) / (t1 - t0));

const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutQuart = (x: number) => 1 - Math.pow(1 - clamp01(x), 4);
const easeOutExpo = (x: number) => (clamp01(x) >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
const easeInOutCubic = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

// Deterministic hash for glitch slice offsets, film dust, and jumping × coordinates
function hash1(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// ============================================================================
// SIGNATURE MOTIF PRIMITIVES
// ============================================================================

/**
 * Draws the crisp 6×6 dot-grid matrix seen pulsing in alternating quadrants.
 */
function drawDotMatrix(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cols: number,
  rows: number,
  spacing: number,
  dotSize: number,
  alpha: number,
  color = '#ffffff'
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillRect(
        Math.round(x0 + c * spacing),
        Math.round(y0 + r * spacing),
        dotSize,
        dotSize
      );
    }
  }
  ctx.restore();
}

/**
 * Draws the staccato jumping white '×' crosshair mark synced to 8th-note beats.
 */
function drawCrossMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  alpha: number,
  color = '#ffffff'
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.28);
  ctx.lineCap = 'butt';
  const r = size * 0.5;
  ctx.beginPath();
  ctx.moveTo(-r, -r);
  ctx.lineTo(r, r);
  ctx.moveTo(r, -r);
  ctx.lineTo(-r, r);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders a word sliced into horizontal raster strips that zip-converge from wide
 * horizontal offsets straight into razor-sharp alignment (0.04–0.34s, 0.86–1.02s,
 * 2.18–2.36s, 3.46–3.74s, 12.72–13.24s).
 */
function drawHorizontalGlitchWord(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  heightPx: number,
  intensity: number, // 0 = clean, 1 = maximum horizontal strip scatter
  seed: number,
  w: number,
  opts: DrawGeoWordOpts = {}
) {
  if (intensity <= 0.01) {
    drawGeoWord(ctx, text, cx, cy, heightPx, opts);
    return;
  }

  const strips = 8;
  const bandTop = cy - heightPx * 0.65;
  const bandH = (heightPx * 1.30) / strips;
  const maxShift = w * 0.42 * intensity;

  for (let i = 0; i < strips; i++) {
    const sy = bandTop + i * bandH;
    const dir = i % 2 === 0 ? 1 : -1;
    const hVal = hash1(seed * 19.3 + i * 7.13);
    const shift = dir * (0.25 + hVal * 0.85) * maxShift;
    const skip = intensity > 0.65 && hash1(seed * 41.7 + i * 3.1) < 0.16;
    if (skip) continue;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, sy, w, bandH + 0.6);
    ctx.clip();

    // Subtle secondary grey echo strip during peak glitch (matching k1_glitch.png)
    if (intensity > 0.25) {
      drawGeoWord(ctx, text, cx + shift * 1.28, cy, heightPx, {
        ...opts,
        fill: opts.fill ? 'rgba(130, 134, 140, 0.48)' : null,
      });
    }
    drawGeoWord(ctx, text, cx + shift, cy, heightPx, opts);
    ctx.restore();
  }
}

/**
 * Renders the vertical motion-blur slam used on FIT (5.52s) and FIT ONE FIVE (11.90s).
 */
function drawVerticalBlurWord(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  heightPx: number,
  blurPx: number,
  opts: DrawGeoWordOpts = {}
) {
  if (blurPx < 2) {
    drawGeoWord(ctx, text, cx, cy, heightPx, opts);
    return;
  }
  const taps = 9;
  ctx.save();
  const baseAlpha = ctx.globalAlpha;
  for (let i = 0; i < taps; i++) {
    const f = i / (taps - 1) - 0.5;
    const weight = 1 - Math.abs(f) * 1.1;
    ctx.globalAlpha = baseAlpha * (weight / 4.2);
    drawGeoWord(ctx, text, cx, cy + f * blurPx * 2, heightPx, opts);
  }
  ctx.restore();
}

/**
 * Organic rough-edge white hand-painted brush-blob silhouette seen at 10.12s–10.50s.
 */
function drawInkBrushBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  blobW: number,
  blobH: number,
  seed: number,
  alpha = 1
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';

  // Composite dense overlapping rough organic blotches along a horizontal brush spine
  const count = 46;
  for (let i = 0; i < count; i++) {
    const p = i / (count - 1);
    const bx = cx + (p - 0.5) * blobW + (hash1(seed + i * 3.1) - 0.5) * blobH * 0.32;
    const by =
      cy +
      Math.sin(p * Math.PI * 2.2 + seed) * blobH * 0.14 +
      (hash1(seed + i * 9.7) - 0.5) * blobH * 0.42;
    const rx = blobH * (0.24 + hash1(seed + i * 5.3) * 0.34);
    const ry = blobH * (0.20 + hash1(seed + i * 11.9) * 0.34);
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, hash1(seed + i) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine rough paint-edge bristle speckles around the perimeter
  for (let i = 0; i < 120; i++) {
    const ang = hash1(seed * 7 + i * 1.7) * Math.PI * 2;
    const p = hash1(seed * 13 + i * 2.9);
    const sx = cx + (p - 0.5) * blobW * 1.12 + Math.cos(ang) * blobH * 0.35;
    const sy = cy + Math.sin(ang) * blobH * (0.45 + hash1(seed + i * 4.3) * 0.25);
    const r = 1.1 + hash1(seed + i * 8.1) * 3.2;
    ctx.fillRect(sx, sy, r, r);
  }
  ctx.restore();
}

/**
 * Vintage 16mm dust speckles & fine vertical scratches (seen on COMMUNITY / DRIVEN 8.08–10.78s).
 */
function drawFilmDustOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity = 1.0
) {
  const frameStep = Math.floor(t * 25); // exact 25fps vintage cadence
  ctx.save();

  // Warm charcoal dusty film base lift
  ctx.fillStyle = `rgba(18, 22, 20, ${(0.42 * intensity).toFixed(3)})`;
  ctx.fillRect(0, 0, w, h);

  // Crisp floating white film dust motes
  const dustCount = 26;
  for (let i = 0; i < dustCount; i++) {
    const dx = hash1(frameStep * 3.7 + i * 17.3) * w;
    const dy = hash1(frameStep * 5.1 + i * 29.1) * h;
    const sz = 1.2 + hash1(frameStep + i * 11.7) * 2.6;
    const a = (0.28 + hash1(frameStep * 2 + i) * 0.58) * intensity;
    ctx.fillStyle = `rgba(240, 244, 240, ${a.toFixed(3)})`;
    ctx.fillRect(dx, dy, sz, sz);
  }

  // Occasional subtle 1px vertical film scratch
  if (hash1(frameStep * 7.3) > 0.55) {
    const sx = hash1(frameStep * 13.7) * w;
    ctx.strokeStyle = `rgba(220, 226, 222, ${(0.14 * intensity).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + (hash1(frameStep) - 0.5) * 4, h);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Auto-scales heightPx so `text` never exceeds `maxW`.
 */
function fitGeoHeight(text: string, desiredH: number, maxW: number, tracking = 0.14): number {
  const wAt1 = measureGeoWord(text, 1, tracking);
  if (wAt1 <= 0) return desiredH;
  return Math.min(desiredH, maxW / wAt1);
}

// ============================================================================
// MAIN FRAME RENDERER (60FPS DETERMINISTIC · EXACT 16.00s TIMELINE)
// ============================================================================

export function renderFitOneFiveFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  _aspect: AspectMode,
  layers: FitOneFiveLayerFlags = DEFAULT_FIT15_LAYERS,
  copy: FitOneFiveCustomCopy = DEFAULT_FIT15_COPY
): void {
  const t = ((timeSec % FIT15_DURATION) + FIT15_DURATION) % FIT15_DURATION;

  // Virtual 16:9 stage centered inside canvas (1280×720 reference coordinate system)
  const stageW = Math.min(width, (height * 16) / 9);
  const stageH = (stageW * 9) / 16;
  const ox = (width - stageW) * 0.5;
  const oy = (height - stageH) * 0.5;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const u = stageW / 1280; // exact 1280×720 unit scale

  // Base pitch black
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  // Rhythmic staccato jumping white '×' helper (8th-note cadence ~0.22s jumps)
  const drawBeatCross = (active: boolean, inverted = false) => {
    if (!active || !layers.dotGridsAndCrosses) return;
    const slot = Math.floor(t / 0.24);
    const localP = (t % 0.24) / 0.24;
    // Appears crisply for ~65% of each beat slot, skips occasionally for authentic syncopation
    if (localP > 0.68 || hash1(slot * 3.17) < 0.22) return;
    const px = ox + stageW * (0.08 + hash1(slot * 11.3) * 0.84);
    const py = oy + stageH * (0.12 + hash1(slot * 23.7) * 0.76);
    drawCrossMark(ctx, px, py, 16 * u, 0.92, inverted ? '#000000' : '#ffffff');
  };

  // ==========================================================================
  // ACT 1A (0.00s – 0.78s): NASHVILLE — Horizontal Slice Zip + 3-Row Echoes
  // ==========================================================================
  if (t < 0.78) {
    const word = copy.cityWord || 'NASHVILLE';
    const zipP = seg(t, 0.0, 0.34);
    const echoP = easeOutQuart(seg(t, 0.34, 0.56));
    const scalePull = lerp(1.06, 0.88, seg(t, 0.32, 0.78));
    const hPx = fitGeoHeight(word, 118 * u * scalePull, stageW * 0.92);

    // Quadrant dot grids (top-left & bottom-right matching k1_glitch.png)
    if (layers.dotGridsAndCrosses) {
      drawDotMatrix(ctx, ox + 86 * u, oy + 52 * u, 6, 4, 94 * u, 3 * u, 0.34);
      drawDotMatrix(ctx, ox + 960 * u, oy + 420 * u, 5, 5, 66 * u, 2.5 * u, 0.26);
    }

    // Upper & lower thin outline echoes expanding cleanly from center
    if (layers.echoOutlines && echoP > 0.01) {
      const gapY = hPx * lerp(0.55, 1.48, echoP);
      const echoH = hPx * lerp(1.0, 1.06, echoP);
      const strokeColor = `rgba(255, 255, 255, ${(0.38 * echoP).toFixed(3)})`;
      drawGeoWord(ctx, word, cx, cy - gapY, echoH, {
        fill: null,
        stroke: strokeColor,
        lineWidth: 1.5 * u,
      });
      drawGeoWord(ctx, word, cx, cy + gapY, echoH, {
        fill: null,
        stroke: strokeColor,
        lineWidth: 1.5 * u,
      });
    }

    // Solid white hero word with horizontal multi-strip zip-converge
    const glitchAmt = layers.horizontalGlitchSlices ? Math.pow(1 - zipP, 1.35) : 0;
    const frameSeed = Math.floor(t * 25);
    if (t > 0.02) {
      drawHorizontalGlitchWord(ctx, word, cx, cy, hPx, glitchAmt, frameSeed, width, {
        fill: '#ffffff',
      });
    }
    drawBeatCross(t > 0.14);
  }

  // ==========================================================================
  // ACT 1B (0.78s – 2.08s): WE'RE COMING — Glitch Burst + 3-Row Stack + Punch Shrink
  // ==========================================================================
  else if (t < 2.08) {
    const word = copy.comingWord || "WE'RE COMING";
    const localT = t - 0.78;
    const shrinkEnd = easeInOutCubic(seg(t, 1.92, 2.05));
    const scalePull = lerp(1.02, 0.86, seg(localT, 0.10, 1.14)) * lerp(1.0, 0.44, shrinkEnd);
    const hPx = fitGeoHeight(word, 96 * u * scalePull, stageW * 0.86);

    // Subtle horizontal slice glitch burst at 0.86s–1.05s
    const glitchAmt =
      layers.horizontalGlitchSlices && t >= 0.84 && t < 1.08
        ? Math.sin(seg(t, 0.84, 1.08) * Math.PI) * 0.78
        : 0;

    // Upper & lower crisp outline echoes
    if (layers.echoOutlines) {
      const gapY = hPx * lerp(1.58, 1.48, seg(localT, 0.1, 1.1));
      const echoAlpha = (t < 0.96 ? 0.22 : 0.44) * (1 - shrinkEnd * 0.65);
      const strokeCol = `rgba(255, 255, 255, ${echoAlpha.toFixed(3)})`;
      if (shrinkEnd < 0.7) {
        drawGeoWord(ctx, word, cx, cy - gapY, hPx, {
          fill: null,
          stroke: strokeCol,
          lineWidth: 1.5 * u,
        });
      }
      drawGeoWord(ctx, word, cx, cy + gapY, hPx, {
        fill: null,
        stroke: strokeCol,
        lineWidth: 1.5 * u,
      });
    }

    drawHorizontalGlitchWord(ctx, word, cx, cy, hPx, glitchAmt, Math.floor(t * 25), width, {
      fill: '#ffffff',
    });
    drawBeatCross(true);
  }

  // ==========================================================================
  // ACT 2A (2.08s – 3.36s): OPENING — Glitch Burst + 3-Row Echoes -> Solo Hold
  // ==========================================================================
  else if (t < 3.36) {
    const word = copy.openingWord || 'OPENING';
    const localT = t - 2.08;
    const scalePull = lerp(1.12, 0.68, easeOutCubic(seg(localT, 0.0, 1.28)));
    const hPx = fitGeoHeight(word, 114 * u * scalePull, stageW * 0.84);

    const glitchAmt =
      layers.horizontalGlitchSlices && t >= 2.16 && t < 2.38
        ? Math.sin(seg(t, 2.16, 2.38) * Math.PI) * 0.82
        : 0;

    // Outline echoes present 2.08–3.05s, stripped clean for final solo OPENING (3.05–3.36s)
    if (layers.echoOutlines && t < 3.08) {
      const echoFade = 1 - seg(t, 2.78, 3.08);
      const gapY = hPx * 1.46;
      const strokeCol = `rgba(255, 255, 255, ${(0.42 * echoFade).toFixed(3)})`;
      if (t > 2.16) {
        drawGeoWord(ctx, word, cx, cy - gapY, hPx, {
          fill: null,
          stroke: strokeCol,
          lineWidth: 1.5 * u,
        });
      }
      if (t < 2.84 || t > 2.88) {
        drawGeoWord(ctx, word, cx, cy + gapY, hPx, {
          fill: null,
          stroke: strokeCol,
          lineWidth: 1.5 * u,
        });
      }
    }

    drawHorizontalGlitchWord(ctx, word, cx, cy, hPx, glitchAmt, Math.floor(t * 25), width, {
      fill: '#ffffff',
    });
    drawBeatCross(t < 2.95);
  }

  // ==========================================================================
  // ACT 2B (3.36s – 5.52s): 2020 -> 12.5Hz POLARITY STROBE -> 3×3 TILED GRID
  // ==========================================================================
  else if (t < 5.52) {
    const word = copy.yearWord || '2020';

    // 5.40s – 5.52s: Exact 120ms pure black beat-drop breath!
    if (t >= 5.40) {
      // pure black silence before drop
    }
    // 5.00s – 5.40s: 3×3 TILED 2020 MATRIX WITH 12.5Hz POLARITY STROBE!!
    else if (t >= 5.00) {
      const gridT = t - 5.00;
      // Exact 40ms frame alternating polarity strobe at 5.04, 5.12, 5.20, 5.28
      const frameIdx = Math.floor(gridT * 25); // 0..9
      const isInverted =
        layers.polarityStrobeGrid && (frameIdx === 1 || frameIdx === 3 || frameIdx === 5 || frameIdx === 7);

      ctx.fillStyle = isInverted ? '#ffffff' : '#000000';
      ctx.fillRect(0, 0, width, height);

      const fg = isInverted ? '#000000' : '#ffffff';
      const pullP = easeOutCubic(seg(gridT, 0.0, 0.38));
      const spreadX = stageW * lerp(0.46, 0.345, pullP);
      const spreadY = stageH * lerp(0.45, 0.34, pullP);
      const cellH = fitGeoHeight(word, 54 * u * lerp(1.18, 0.90, pullP), stageW * 0.24);

      for (let r = -1; r <= 1; r++) {
        for (let c = -1; c <= 1; c++) {
          drawGeoWord(ctx, word, cx + c * spreadX, cy + r * spreadY, cellH, {
            fill: fg,
          });
        }
      }
    }
    // 3.36s – 5.00s: SOLO 2020 -> GLITCH -> 12.5Hz POLARITY STROBE (4.72–4.99s)
    else {
      const strobeFrame = Math.floor((t - 4.72) * 25);
      const isInverted =
        layers.polarityStrobeGrid &&
        t >= 4.72 &&
        (strobeFrame === 0 || strobeFrame === 2 || strobeFrame === 4 || strobeFrame === 6);

      if (isInverted) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      }

      const fg = isInverted ? '#000000' : '#ffffff';
      const scaleShrink =
        t >= 4.94
          ? lerp(0.84, 0.56, seg(t, 4.94, 5.00))
          : lerp(1.0, 0.84, seg(t, 3.36, 4.94));
      const hPx = fitGeoHeight(word, 110 * u * scaleShrink, stageW * 0.65);

      // Right-side dot matrix visible during 2020 intro (3.36–4.70s)
      if (layers.dotGridsAndCrosses && !isInverted && t < 4.70) {
        drawDotMatrix(ctx, ox + 1005 * u, oy + 205 * u, 5, 7, 54 * u, 3 * u, 0.42);
      }

      const glitchAmt =
        layers.horizontalGlitchSlices && t >= 3.45 && t < 3.74
          ? Math.sin(seg(t, 3.45, 3.74) * Math.PI) * 0.72
          : 0;

      drawHorizontalGlitchWord(ctx, word, cx, cy, hPx, glitchAmt, Math.floor(t * 25), width, {
        fill: fg,
      });
      drawBeatCross(!isInverted && t > 3.55 && t < 4.70);
    }
  }

  // ==========================================================================
  // ACT 3A (5.52s – 6.40s): FIT — Vertical Motion-Blur Drop Slam + Outline Echoes
  // ==========================================================================
  else if (t < 6.40) {
    const word = copy.beatWord1 || 'FIT';
    const localT = t - 5.52;
    const dropP = easeOutQuart(seg(localT, 0.0, 0.15));
    const stutterBlur =
      localT >= 0.44 && localT < 0.58
        ? Math.sin(seg(localT, 0.44, 0.58) * Math.PI) * 58 * u
        : 0;
    const blurAmt = (1 - dropP) * 95 * u + stutterBlur;

    const dropY = lerp(oy + stageH * 0.04, cy + 28 * u, dropP);
    const bounceY =
      localT > 0.15 && localT < 0.44
        ? Math.sin(seg(localT, 0.15, 0.44) * Math.PI) * 20 * u
        : 0;
    const finalY = localT >= 0.58 ? cy : dropY + bounceY;
    const hPx = fitGeoHeight(word, 88 * u * lerp(1.06, 0.96, seg(localT, 0.1, 0.88)), stageW * 0.50);

    // Top-left dot matrix
    if (layers.dotGridsAndCrosses) {
      drawDotMatrix(ctx, ox + 45 * u, oy + 40 * u, 6, 7, 74 * u, 2.6 * u, 0.28);
    }

    // Dark outline echoes appear after the vertical stutter at 6.10s–6.38s
    if (layers.echoOutlines && localT >= 0.56) {
      const ep = easeOutCubic(seg(localT, 0.56, 0.72));
      const gapY = hPx * lerp(0.95, 1.38, ep);
      const stCol = `rgba(255, 255, 255, ${(0.28 * ep).toFixed(3)})`;
      drawGeoWord(ctx, word, cx, finalY - gapY, hPx, {
        fill: null,
        stroke: stCol,
        lineWidth: 1.5 * u,
      });
      if (localT >= 0.64) {
        drawGeoWord(ctx, word, cx, finalY + gapY, hPx, {
          fill: null,
          stroke: stCol,
          lineWidth: 1.5 * u,
        });
      }
    }

    drawVerticalBlurWord(ctx, word, cx, finalY, hPx, blurAmt, { fill: '#ffffff' });
    drawBeatCross(true);
  }

  // ==========================================================================
  // ACT 3B (6.40s – 7.40s): ONE — Zoom Pulse + Solid-Grey 3-Row Ghost Stack
  // ==========================================================================
  else if (t < 7.40) {
    const word = copy.beatWord2 || 'ONE';
    const localT = t - 6.40;
    const fadeTail = 1 - seg(localT, 0.76, 0.98);
    const hPx = fitGeoHeight(word, 114 * u, stageW * 0.52);

    // Alternating left & right dot matrices (matching k4_one & frame 6.0 / 7.0)
    if (layers.dotGridsAndCrosses && fadeTail > 0.05) {
      if (localT < 0.42) {
        drawDotMatrix(ctx, ox + 48 * u, oy + 44 * u, 6, 7, 74 * u, 2.8 * u, 0.42 * fadeTail);
      } else {
        drawDotMatrix(ctx, ox + 1090 * u, oy + 38 * u, 3, 9, 54 * u, 2.8 * u, 0.36 * fadeTail);
      }
    }

    // Tight vertical ghost bloom at 6.66–6.78s, then full crisp 3-row solid-grey ghost stack 6.86–7.38s!
    if (layers.echoOutlines && localT >= 0.24 && localT < 0.40) {
      const bp = Math.sin(seg(localT, 0.24, 0.40) * Math.PI);
      const gap = hPx * 0.46 * bp;
      ctx.save();
      ctx.globalAlpha = 0.48 * bp;
      drawGeoWord(ctx, word, cx, cy - gap, hPx, { fill: '#7c8085' });
      drawGeoWord(ctx, word, cx, cy + gap, hPx, { fill: '#7c8085' });
      ctx.restore();
    } else if (layers.echoOutlines && localT >= 0.46) {
      const ep = easeOutCubic(seg(localT, 0.46, 0.62));
      const gapY = hPx * lerp(1.15, 1.48, ep);
      ctx.save();
      ctx.globalAlpha = 0.34 * ep * fadeTail;
      drawGeoWord(ctx, word, cx, cy - gapY, hPx, { fill: '#ffffff' });
      drawGeoWord(ctx, word, cx, cy + gapY, hPx, { fill: '#ffffff' });
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = fadeTail;
    drawGeoWord(ctx, word, cx, cy, hPx, { fill: '#ffffff' });
    ctx.restore();
    drawBeatCross(fadeTail > 0.3);
  }

  // ==========================================================================
  // ACT 3C (7.40s – 8.08s): FIVE — Center Punch + Vertical 8-Row Left Outline Column
  // ==========================================================================
  else if (t < 8.08) {
    const word = copy.beatWord3 || 'FIVE';
    const localT = t - 7.40;
    const enterAlpha = easeOutCubic(seg(localT, 0.0, 0.22));
    const hPx = fitGeoHeight(word, 94 * u, stageW * 0.56);

    // Scrolling 8-row dark-outline vertical column behind left side (7.68s–8.08s)
    if (layers.echoOutlines && localT >= 0.26) {
      const colIn = easeOutCubic(seg(localT, 0.26, 0.38));
      const scrollY = (localT - 0.26) * 260 * u;
      const colH = 54 * u;
      const stepY = colH * 1.38;
      const colX = ox + stageW * 0.36;
      ctx.save();
      ctx.globalAlpha = 0.24 * colIn;
      for (let i = -2; i < 10; i++) {
        const yy = ((i * stepY + scrollY) % (stageH + stepY * 2)) - stepY;
        drawGeoWord(ctx, word, colX, oy + yy, colH, {
          fill: null,
          stroke: '#ffffff',
          lineWidth: 1.3 * u,
        });
      }
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = enterAlpha;
    drawGeoWord(ctx, word, cx, cy, hPx, { fill: '#ffffff' });
    ctx.restore();
    drawBeatCross(true);
  }

  // ==========================================================================
  // ACT 4A (8.08s – 9.08s): COMMUNITY — 7-Row Full-Height Zoom Stack + Film Dust
  // ==========================================================================
  else if (t < 9.08) {
    const word = copy.stackWord1 || 'COMMUNITY';
    const localT = t - 8.08;

    if (layers.filmDustOverlay) {
      drawFilmDustOverlay(ctx, width, height, t, 1.0);
    }

    const zoomP = easeOutExpo(seg(localT, 0.0, 0.85));
    const scale = lerp(0.42, 1.08, zoomP);
    const hPx = fitGeoHeight(word, 98 * u * scale, stageW * 0.86);

    // 7-row monumental outline stack filling entire frame height (matching k5_community.png!)
    if (layers.echoOutlines && localT >= 0.08) {
      const stackIn = easeOutCubic(seg(localT, 0.08, 0.30));
      const rowStep = hPx * 1.48;
      for (let r = -3; r <= 3; r++) {
        if (r === 0) continue;
        const distFade = 1 - Math.abs(r) * 0.16;
        drawGeoWord(ctx, word, cx, cy + r * rowStep, hPx, {
          fill: null,
          stroke: `rgba(255, 255, 255, ${(0.44 * distFade * stackIn).toFixed(3)})`,
          lineWidth: 1.5 * u,
        });
      }
    }

    drawGeoWord(ctx, word, cx, cy, hPx, { fill: '#ffffff' });
  }

  // ==========================================================================
  // ACT 4B (9.08s – 10.12s): DRIVEN — 7-Row Full-Height Zoom Stack + Film Dust
  // ==========================================================================
  else if (t < 10.12) {
    const word = copy.stackWord2 || 'DRIVEN';
    const localT = t - 9.08;

    if (layers.filmDustOverlay) {
      drawFilmDustOverlay(ctx, width, height, t, 1.0);
    }

    const zoomP = easeOutExpo(seg(localT, 0.0, 0.85));
    const scale = lerp(0.45, 1.08, zoomP);
    const hPx = fitGeoHeight(word, 102 * u * scale, stageW * 0.72);

    if (layers.echoOutlines && localT >= 0.08) {
      const stackIn = easeOutCubic(seg(localT, 0.08, 0.30));
      const rowStep = hPx * 1.48;
      for (let r = -3; r <= 3; r++) {
        if (r === 0) continue;
        const distFade = 1 - Math.abs(r) * 0.16;
        drawGeoWord(ctx, word, cx, cy + r * rowStep, hPx, {
          fill: null,
          stroke: `rgba(255, 255, 255, ${(0.44 * distFade * stackIn).toFixed(3)})`,
          lineWidth: 1.5 * u,
        });
      }
    }

    drawGeoWord(ctx, word, cx, cy, hPx, { fill: '#ffffff' });
  }

  // ==========================================================================
  // ACT 4C (10.12s – 10.80s): ORGANIC WHITE INK-BLOB STUTTER + FLASHBACK CUTS
  // Exact 25fps forensic sequence from burst_100_108.jpg!
  // ==========================================================================
  else if (t < 10.80) {
    const commWord = copy.stackWord1 || 'COMMUNITY';
    const drivWord = copy.stackWord2 || 'DRIVEN';

    if (t < 10.35) {
      // Rough white hand-painted brush blob expanding horizontally on pure black
      if (layers.inkSplatterTransition) {
        const bp = seg(t, 10.12, 10.35);
        drawInkBrushBlob(
          ctx,
          cx,
          cy,
          stageW * lerp(0.18, 0.29, bp),
          stageH * lerp(0.13, 0.16, bp),
          Math.floor(t * 25) * 1.7 + 3
        );
      }
    } else if (t < 10.43) {
      // 2-frame COMMUNITY stack flashback!
      if (layers.filmDustOverlay) drawFilmDustOverlay(ctx, width, height, t, 1.0);
      const hPx = fitGeoHeight(commWord, 96 * u, stageW * 0.84);
      if (layers.echoOutlines) {
        for (let r = -2; r <= 2; r++) {
          if (r === 0) continue;
          drawGeoWord(ctx, commWord, cx, cy + r * hPx * 1.48, hPx, {
            fill: null,
            stroke: 'rgba(255,255,255,0.40)',
            lineWidth: 1.5 * u,
          });
        }
      }
      drawGeoWord(ctx, commWord, cx, cy, hPx, { fill: '#ffffff' });
    } else if (t < 10.52) {
      // Ink speck -> split grey glitch + white brush blob flash (10.44–10.51s)
      if (layers.inkSplatterTransition) {
        const isFirst = t < 10.47;
        drawInkBrushBlob(
          ctx,
          cx + (isFirst ? 12 * u : 24 * u),
          cy,
          isFirst ? stageW * 0.04 : stageW * 0.25,
          isFirst ? stageH * 0.05 : stageH * 0.14,
          Math.floor(t * 25) * 4.3 + 9
        );
      }
    } else if (t < 10.64) {
      // 3-frame COMMUNITY smaller zoom-out stack flash!
      if (layers.filmDustOverlay) drawFilmDustOverlay(ctx, width, height, t, 0.9);
      const hPx = fitGeoHeight(commWord, 66 * u, stageW * 0.68);
      if (layers.echoOutlines) {
        for (let r = -3; r <= 3; r++) {
          if (r === 0) continue;
          drawGeoWord(ctx, commWord, cx, cy + r * hPx * 1.44, hPx, {
            fill: null,
            stroke: 'rgba(255,255,255,0.28)',
            lineWidth: 1.3 * u,
          });
        }
      }
      drawGeoWord(ctx, commWord, cx, cy, hPx, { fill: '#ffffff' });
    } else {
      // Final rapid DRIVEN 5-row stack punch right before FITNESS (10.64–10.80s)
      if (layers.filmDustOverlay) drawFilmDustOverlay(ctx, width, height, t, 1.0);
      const hPx = fitGeoHeight(drivWord, 96 * u, stageW * 0.68);
      if (layers.echoOutlines) {
        for (let r = -2; r <= 2; r++) {
          if (r === 0) continue;
          drawGeoWord(ctx, drivWord, cx, cy + r * hPx * 1.48, hPx, {
            fill: null,
            stroke: 'rgba(255,255,255,0.38)',
            lineWidth: 1.5 * u,
          });
        }
      }
      drawGeoWord(ctx, drivWord, cx, cy, hPx, { fill: '#ffffff' });
    }
  }

  // ==========================================================================
  // ACT 4D (10.80s – 11.90s): FITNESS — Outer Outline Echoes First -> Center Drop!
  // ==========================================================================
  else if (t < 11.90) {
    const word = copy.categoryWord || 'FITNESS';
    const localT = t - 10.80;
    const dropP = easeOutQuart(seg(localT, 0.28, 0.62));
    const fadeOut = 1 - seg(localT, 0.95, 1.08);
    const hPx = fitGeoHeight(word, 108 * u, stageW * 0.72);
    const gapY = hPx * lerp(1.92, 1.48, easeOutCubic(seg(localT, 0.20, 0.65)));

    ctx.save();
    ctx.globalAlpha = fadeOut;

    // Upper & lower outlines appear FIRST (10.80–11.10s) with empty dramatic void in center!
    if (layers.echoOutlines) {
      drawGeoWord(ctx, word, cx, cy - gapY, hPx, {
        fill: null,
        stroke: 'rgba(255, 255, 255, 0.42)',
        lineWidth: 1.5 * u,
      });
      drawGeoWord(ctx, word, cx, cy + gapY, hPx, {
        fill: null,
        stroke: 'rgba(255, 255, 255, 0.42)',
        lineWidth: 1.5 * u,
      });
    }

    // Center solid FITNESS drops cleanly from the upper outline slot into dead center!
    if (localT >= 0.28) {
      const yPos = lerp(cy - gapY * 0.85, cy, dropP);
      const colBright = lerp(0.55, 1.0, dropP);
      drawGeoWord(ctx, word, cx, yPos, hPx, {
        fill: `rgba(255, 255, 255, ${colBright.toFixed(3)})`,
      });
    }

    ctx.restore();
  }

  // ==========================================================================
  // ACT 5A (11.90s – 12.72s): FIT ONE FIVE + COUNTER-SCROLLING MARQUEE BARS
  // ==========================================================================
  else if (t < 12.72) {
    const word = copy.brandFullWord || 'FIT ONE FIVE';
    const localT = t - 11.90;
    const riseP = easeOutQuart(seg(localT, 0.0, 0.28));
    const hPx = fitGeoHeight(word, 104 * u, stageW * 0.84);
    const yPos = lerp(oy + stageH * 0.92, cy, riseP);
    const blurAmt = (1 - riseP) * 52 * u;

    // Top & bottom counter-scrolling dark-outline ticker marquee rows (matching k7_marquee.png!)
    if (layers.echoOutlines) {
      const mH = 38 * u;
      const unitW = measureGeoWord(word, mH, 0.14) + 64 * u;
      const scrollTop = (localT * 220 * u) % unitW;
      const scrollBot = (-localT * 220 * u) % unitW;
      const mStroke = 'rgba(255, 255, 255, 0.22)';

      for (let i = -2; i <= 5; i++) {
        drawGeoWord(ctx, word, ox + i * unitW + scrollTop, oy + stageH * 0.072, mH, {
          fill: null,
          stroke: mStroke,
          lineWidth: 1.2 * u,
          align: 'left',
        });
        drawGeoWord(ctx, word, ox + i * unitW + scrollBot, oy + stageH * 0.928, mH, {
          fill: null,
          stroke: mStroke,
          lineWidth: 1.2 * u,
          align: 'left',
        });
      }
    }

    drawVerticalBlurWord(ctx, word, cx, yPos, hPx, blurAmt, { fill: '#ffffff' });
    drawBeatCross(localT > 0.18);
  }

  // ==========================================================================
  // ACT 5B (12.72s – 14.00s): WWW.FITONEFIVETN.COM — 8-Strip Horizontal Zip-Converge
  // ==========================================================================
  else if (t < 14.00) {
    const word = copy.websiteUrl || 'WWW.FITONEFIVETN.COM';
    const localT = t - 12.72;
    const zipP = easeOutCubic(seg(localT, 0.0, 0.52));
    const hPx = fitGeoHeight(word, 54 * u, stageW * 0.72, 0.11);

    // Subtle top-left dot matrix during URL hold
    if (layers.dotGridsAndCrosses && localT > 0.45) {
      drawDotMatrix(ctx, ox + 70 * u, oy + 55 * u, 6, 4, 86 * u, 2.5 * u, 0.24);
    }

    const glitchAmt = layers.horizontalGlitchSlices ? Math.pow(1 - zipP, 1.15) : 0;
    drawHorizontalGlitchWord(ctx, word, cx, cy, hPx, glitchAmt, Math.floor(t * 25), width, {
      fill: '#ffffff',
      tracking: 0.11,
    });
    drawBeatCross(true);
  }

  // ==========================================================================
  // ACT 5C (14.00s – 16.00s): FIT1FIVE TENNESSEE TRI-STAR LOGO LOCKUP
  // ==========================================================================
  else {
    const localT = t - 14.00;
    const scalePull = lerp(1.14, 0.88, easeOutCubic(seg(localT, 0.0, 1.65)));
    const fadeOut = 1 - easeInOutCubic(seg(localT, 1.62, 1.88));

    if (fadeOut > 0.005) {
      ctx.save();
      ctx.globalAlpha = fadeOut;
      drawFit1FiveLogo(
        ctx,
        cx,
        cy,
        132 * u * scalePull,
        copy.logoLeft || 'FIT',
        copy.logoRight || 'FIVE',
        '#ffffff'
      );
      ctx.restore();
    }

    drawBeatCross(localT > 0.30 && localT < 1.52);
  }
}
