import { COKE_SCRIPT_SVG_PATH } from './cokeBottleLogoData';
import {
  COKE_NOIR_DURATION,
  CokeNoirCustomCopy,
  CokeNoirLayerFlags,
  DEFAULT_COKE_NOIR_COPY,
  DEFAULT_COKE_NOIR_LAYERS,
} from './cokeNoirTimeline';

const REF_W = 720;
const REF_H = 1280;

// Cached Path2D for the exact 13-loop Coca-Cola Spencerian script
let cachedScriptPath: Path2D | null = null;
function getScriptPath(): Path2D | null {
  if (typeof Path2D === 'undefined') return null;
  if (!cachedScriptPath) {
    cachedScriptPath = new Path2D(COKE_SCRIPT_SVG_PATH);
  }
  return cachedScriptPath;
}

// Cached analog risograph film-grain tile (128x128)
let cachedGrainCanvas: HTMLCanvasElement | null = null;
function getGrainTile(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (cachedGrainCanvas) return cachedGrainCanvas;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(128, 128);
  let seed = 133791;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 255;
    img.data[i] = v;
    img.data[i + 1] = Math.max(0, v - 6);
    img.data[i + 2] = Math.max(0, v - 10);
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  cachedGrainCanvas = c;
  return c;
}

// Deterministic pseudo-random helper for 12fps hand-drawn line boil
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(t: number, overshoot = 1.70158): number {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

function easeInQuad(t: number): number {
  const x = clamp01(t);
  return x * x;
}

function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

/**
 * Draw hand-drawn slightly wobbly line (12fps cel-animation ink boil).
 */
function drawWobbleLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  boil: number,
  seed: number,
  amp = 2.2,
  segs = 8
) {
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const bx = lerp(x1, x2, f);
    const by = lerp(y1, y2, f);
    const edge = Math.sin(f * Math.PI);
    const dx = (hash(seed + i * 7 + boil * 13) - 0.5) * 2 * amp * edge;
    const dy = (hash(seed + i * 19 + boil * 29 + 50) - 0.5) * 2 * amp * edge;
    if (i === 0) ctx.moveTo(bx + dx, by + dy);
    else ctx.lineTo(bx + dx, by + dy);
  }
  ctx.stroke();
}

/**
 * Draw hand-drawn wobbly ellipse outline.
 */
function drawWobbleEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  boil: number,
  seed: number,
  amp = 2.6,
  steps = 36
) {
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const j = (hash(seed + (i % steps) * 11 + boil * 17) - 0.5) * 2 * amp;
    const px = cx + Math.cos(a) * (rx + j);
    const py = cy + Math.sin(a) * (ry + j * 0.7);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
}

/**
 * Draw crisp 4-point comic star sparkle (✦).
 */
function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  rot = 0
) {
  if (r <= 0.5) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  const ir = r * 0.24;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : ir;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draw 5-point comic impact star (★) with optional black stroke.
 */
function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke?: string,
  rot = 0
) {
  if (r <= 0.5) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.44;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw exact Coca-Cola Spencerian script centered at (cx, cy) with desired target width.
 */
function drawCokeScript(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  targetWidth: number,
  fill: string,
  rot = 0
) {
  const path = getScriptPath();
  ctx.save();
  ctx.translate(cx, cy);
  if (rot !== 0) ctx.rotate(rot);
  ctx.fillStyle = fill;
  if (path) {
    // Source script bounds: x=[359..959] (w=600), y=[269..454] (h=185), center=(659, 361.5)
    const s = targetWidth / 600;
    ctx.scale(s, s);
    ctx.translate(-659, -361.5);
    ctx.fill(path, 'evenodd');
  } else {
    ctx.font = `italic 700 ${Math.round(targetWidth * 0.28)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Coca-Cola', 0, 0);
  }
  ctx.restore();
}

/**
 * Draw persistent white `Coca-Cola` + `ZERO SUGAR` lockup.
 */
function drawCokeZeroWatermark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  whiteHex: string,
  subBrand: string,
  alpha = 1
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  drawCokeScript(ctx, cx, cy, width, whiteHex, 0);
  ctx.fillStyle = whiteHex;
  ctx.font = `700 ${Math.round(width * 0.088)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  // Spaced tracking for ZERO SUGAR
  const text = (subBrand || 'ZERO SUGAR').toUpperCase();
  const track = width * 0.017;
  const chars = text.split('');
  const totalW =
    chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
    track * Math.max(0, chars.length - 1);
  let curX = cx - totalW / 2;
  const ty = cy + width * 0.168;
  for (const ch of chars) {
    const cw = ctx.measureText(ch).width;
    ctx.fillText(ch, curX + cw / 2, ty);
    curX += cw + track;
  }
  ctx.restore();
}

/**
 * Draw iconic Coca-Cola contour bottle silhouette (for Act 2 foreground row).
 */
function drawBottleSilhouette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number,
  fill: string
) {
  const w = h * 0.28;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, -h);
  ctx.lineTo(w * 0.2, -h);
  ctx.bezierCurveTo(w * 0.22, -h * 0.85, w * 0.34, -h * 0.72, w * 0.44, -h * 0.56);
  ctx.bezierCurveTo(w * 0.49, -h * 0.46, w * 0.42, -h * 0.34, w * 0.42, -h * 0.26);
  ctx.bezierCurveTo(w * 0.48, -h * 0.16, w * 0.5, -h * 0.06, w * 0.46, 0);
  ctx.lineTo(-w * 0.46, 0);
  ctx.bezierCurveTo(-w * 0.5, -h * 0.06, -w * 0.48, -h * 0.16, -w * 0.42, -h * 0.26);
  ctx.bezierCurveTo(-w * 0.42, -h * 0.34, -w * 0.49, -h * 0.46, -w * 0.44, -h * 0.56);
  ctx.bezierCurveTo(-w * 0.34, -h * 0.72, -w * 0.22, -h * 0.85, -w * 0.2, -h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draw the colossal worm's-eye Coca-Cola Zero Sugar hero can with black script,
 * condensation arcs, fizzy bubbles, and animated 4-point sparkles.
 */
function drawHeroCokeCan(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  canH: number,
  redHex: string,
  blackHex: string,
  whiteHex: string,
  subBrand: string,
  time: number,
  boil: number,
  showSparkles = true,
  perspectiveTaper = 0.26
) {
  const botW = canH * 0.66;
  const topW = botW * (1 - perspectiveTaper);

  ctx.save();
  ctx.translate(cx, baseY);

  // Can silhouette path (domed rounded top shoulder, flared sturdy bottom rim)
  const buildCanPath = () => {
    ctx.beginPath();
    ctx.moveTo(-topW * 0.42, -canH);
    ctx.quadraticCurveTo(0, -canH * 1.045, topW * 0.42, -canH);
    ctx.bezierCurveTo(
      topW * 0.56,
      -canH * 0.94,
      topW * 0.64,
      -canH * 0.82,
      lerp(topW, botW, 0.22) * 0.5,
      -canH * 0.72
    );
    ctx.lineTo(botW * 0.5, -canH * 0.12);
    ctx.bezierCurveTo(
      botW * 0.51,
      -canH * 0.03,
      botW * 0.38,
      canH * 0.02,
      0,
      canH * 0.025
    );
    ctx.bezierCurveTo(
      -botW * 0.38,
      canH * 0.02,
      -botW * 0.51,
      -canH * 0.03,
      -botW * 0.5,
      -canH * 0.12
    );
    ctx.lineTo(-lerp(topW, botW, 0.22) * 0.5, -canH * 0.72);
    ctx.bezierCurveTo(
      -topW * 0.64,
      -canH * 0.82,
      -topW * 0.56,
      -canH * 0.94,
      -topW * 0.42,
      -canH
    );
    ctx.closePath();
  };

  // Fill can crimson red
  buildCanPath();
  ctx.fillStyle = redHex;
  ctx.fill();

  // Clip interior graphics (script + condensation) to can silhouette
  ctx.save();
  buildCanPath();
  ctx.clip();

  // Black Coca-Cola script slightly oversized so edges wrap naturally around can cylinder
  const scriptW = botW * 1.18;
  drawCokeScript(ctx, 4, -canH * 0.74, scriptW, blackHex, -0.04);

  // ZERO SUGAR sub-label in black below script
  ctx.fillStyle = blackHex;
  ctx.font = `800 ${Math.max(8, Math.round(canH * 0.044))}px "Inter", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((subBrand || 'ZERO SUGAR').toUpperCase(), 0, -canH * 0.585);

  // Condensation bubbles & tiny curved highlight droplets
  if (showSparkles) {
    ctx.strokeStyle = whiteHex;
    ctx.fillStyle = whiteHex;
    ctx.lineWidth = Math.max(1.4, canH * 0.0045);

    const drops: Array<[number, number, number, 'circle' | 'arc']> = [
      [-0.28, -0.48, 0.016, 'circle'],
      [0.24, -0.45, 0.013, 'arc'],
      [-0.36, -0.32, 0.011, 'arc'],
      [-0.14, -0.29, 0.017, 'circle'],
      [0.34, -0.28, 0.022, 'arc'],
      [0.08, -0.21, 0.012, 'arc'],
      [-0.26, -0.17, 0.015, 'arc'],
      [0.22, -0.13, 0.014, 'circle'],
      [-0.04, -0.41, 0.011, 'circle'],
      [0.18, -0.66, 0.012, 'circle'],
    ];
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy, dr, kind] = drops[i];
      const pulse = 0.75 + 0.25 * Math.sin(time * 5.2 + i * 1.9);
      const px = dx * botW + (hash(i * 13 + boil) - 0.5) * 1.5;
      const py = dy * canH + (hash(i * 29 + boil) - 0.5) * 1.5;
      const rad = dr * canH * pulse;
      if (kind === 'circle') {
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, rad * 1.25, -0.3, Math.PI * 0.65);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Crisp subtle black outer outline for cel readability
  buildCanPath();
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = Math.max(2, canH * 0.006);
  ctx.stroke();

  // Twinkling white 4-point sparkles popping around can rim
  if (showSparkles) {
    const sparkles: Array<[number, number, number, number]> = [
      [-0.44, -0.45, 0.045, 0.0],
      [0.36, -0.78, 0.052, 1.3],
      [0.48, -0.30, 0.036, 2.5],
      [-0.32, -0.84, 0.032, 3.8],
      [0.12, -0.98, 0.028, 4.9],
    ];
    for (let i = 0; i < sparkles.length; i++) {
      const [sx, sy, sr, ph] = sparkles[i];
      const twinkle = Math.max(0, Math.sin(time * 6.5 + ph));
      if (twinkle > 0.15) {
        drawFourPointStar(
          ctx,
          sx * botW,
          sy * canH,
          sr * canH * twinkle,
          whiteHex,
          0
        );
      }
    }
  }

  ctx.restore();
}

type SpyPose = 'walk-case' | 'proud-hips' | 'drop-shock' | 'hands-on-head';

/**
 * Draw the noir female spy viewed from behind:
 * white fedora with crimson band, fluffy wavy crimson bob hair,
 * crisp white belted trenchcoat, red high-heeled boots, red gloves.
 */
function drawNoirSpyBack(
  ctx: CanvasRenderingContext2D,
  cx: number,
  footY: number,
  h: number,
  pose: SpyPose,
  redHex: string,
  blackHex: string,
  whiteHex: string,
  boil: number,
  t: number
) {
  const s = h / 260;
  const strokeW = Math.max(2.2, 3.4 * s);
  const headBob = Math.sin(t * 7.5) * 1.8 * s;

  ctx.save();
  ctx.translate(cx, footY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- 1. RED HIGH-HEELED BOOTS ---
  ctx.fillStyle = redHex;
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = strokeW;

  // Left boot (angled out left)
  ctx.beginPath();
  ctx.moveTo(-26 * s, -54 * s);
  ctx.lineTo(-4 * s, -54 * s);
  ctx.lineTo(-6 * s, -4 * s);
  ctx.lineTo(-14 * s, -4 * s);
  ctx.lineTo(-16 * s, -11 * s);
  ctx.lineTo(-27 * s, -4 * s);
  ctx.lineTo(-44 * s, -4 * s);
  ctx.quadraticCurveTo(-45 * s, -12 * s, -29 * s, -20 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right boot (angled out right)
  ctx.beginPath();
  ctx.moveTo(4 * s, -54 * s);
  ctx.lineTo(26 * s, -54 * s);
  ctx.lineTo(29 * s, -20 * s);
  ctx.quadraticCurveTo(45 * s, -12 * s, 44 * s, -4 * s);
  ctx.lineTo(27 * s, -4 * s);
  ctx.lineTo(16 * s, -11 * s);
  ctx.lineTo(14 * s, -4 * s);
  ctx.lineTo(6 * s, -4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // --- 2. ARMS (drawn behind or alongside coat depending on pose) ---
  if (pose === 'walk-case') {
    // Left arm straight down holding small red suitcase
    drawHeistSuitcase(ctx, -45 * s, -18 * s, 0.14 * s, 1, 1, redHex, blackHex, whiteHex, boil);

    // Left white sleeve + red gloved hand
    ctx.fillStyle = whiteHex;
    ctx.beginPath();
    ctx.moveTo(-28 * s, -152 * s);
    ctx.lineTo(-40 * s, -148 * s);
    ctx.lineTo(-44 * s, -72 * s);
    ctx.lineTo(-30 * s, -72 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = redHex;
    ctx.beginPath();
    ctx.ellipse(-37 * s, -62 * s, 9 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Right arm akimbo on hip
    ctx.strokeStyle = blackHex;
    ctx.lineWidth = 22 * s;
    ctx.beginPath();
    ctx.moveTo(26 * s, -145 * s);
    ctx.quadraticCurveTo(72 * s, -138 * s, 60 * s, -106 * s);
    ctx.quadraticCurveTo(50 * s, -88 * s, 26 * s, -94 * s);
    ctx.stroke();

    ctx.strokeStyle = whiteHex;
    ctx.lineWidth = 15.5 * s;
    ctx.stroke();
  } else if (pose === 'proud-hips') {
    // Both arms triumphantly akimbo on hips!
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = 24 * s;
      ctx.beginPath();
      ctx.moveTo(dir * 26 * s, -146 * s);
      ctx.quadraticCurveTo(dir * 86 * s, -142 * s, dir * 70 * s, -104 * s);
      ctx.quadraticCurveTo(dir * 56 * s, -84 * s, dir * 28 * s, -92 * s);
      ctx.stroke();

      ctx.strokeStyle = whiteHex;
      ctx.lineWidth = 17.5 * s;
      ctx.stroke();
    }
  } else if (pose === 'drop-shock') {
    // Both arms drop limp straight down at sides
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = 21 * s;
      ctx.beginPath();
      ctx.moveTo(dir * 28 * s, -146 * s);
      ctx.quadraticCurveTo(dir * 48 * s, -110 * s, dir * 44 * s, -62 * s);
      ctx.stroke();
      ctx.strokeStyle = whiteHex;
      ctx.lineWidth = 15 * s;
      ctx.stroke();

      ctx.fillStyle = redHex;
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.arc(dir * 44 * s, -54 * s, 9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (pose === 'hands-on-head') {
    // Both arms fly UP clutching her head/fedora in comic exasperation!
    const shake = Math.sin(t * 26) * 2.5 * s;
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = 22 * s;
      ctx.beginPath();
      ctx.moveTo(dir * 26 * s, -148 * s);
      ctx.quadraticCurveTo(
        dir * 72 * s,
        -172 * s + shake,
        dir * 38 * s,
        -208 * s + headBob
      );
      ctx.stroke();

      ctx.strokeStyle = whiteHex;
      ctx.lineWidth = 15.5 * s;
      ctx.stroke();

      // Red gloved hand gripping sides of head/hat
      ctx.fillStyle = redHex;
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.ellipse(
        dir * 34 * s,
        -208 * s + headBob,
        11 * s,
        8.5 * s,
        dir * 0.4,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();
    }
  }

  // --- 3. CRISP WHITE BELTED TRENCHCOAT ---
  ctx.fillStyle = whiteHex;
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = strokeW;
  ctx.beginPath();
  ctx.moveTo(-29 * s, -156 * s);
  ctx.quadraticCurveTo(0, -166 * s, 29 * s, -156 * s);
  ctx.lineTo(35 * s, -50 * s);
  ctx.quadraticCurveTo(0, -47 * s, -35 * s, -50 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal waist belt band
  ctx.beginPath();
  ctx.moveTo(-32 * s, -103 * s);
  ctx.lineTo(32 * s, -103 * s);
  ctx.moveTo(-32.5 * s, -91 * s);
  ctx.lineTo(32.5 * s, -91 * s);
  ctx.stroke();

  // --- 4. FLUFFY WAVY CRIMSON BOB HAIR ---
  ctx.save();
  ctx.translate(0, headBob);
  ctx.fillStyle = redHex;
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = strokeW;
  ctx.beginPath();
  // Cloud-like scalloped bob framing back of head
  const puffs: Array<[number, number, number]> = [
    [-35, -184, 17],
    [-42, -168, 15],
    [-22, -162, 16],
    [0, -160, 17],
    [22, -162, 16],
    [42, -168, 15],
    [35, -184, 17],
    [0, -186, 26],
  ];
  for (let i = 0; i < puffs.length; i++) {
    const [px, py, pr] = puffs[i];
    ctx.moveTo((px + pr) * s, py * s);
    ctx.arc(px * s, py * s, pr * s, 0, Math.PI * 2);
  }
  ctx.fill();

  // Clean outer wavy hair silhouette stroke
  ctx.beginPath();
  ctx.moveTo(-42 * s, -196 * s);
  ctx.bezierCurveTo(-60 * s, -184 * s, -58 * s, -160 * s, -36 * s, -154 * s);
  ctx.bezierCurveTo(-18 * s, -148 * s, 18 * s, -148 * s, 36 * s, -154 * s);
  ctx.bezierCurveTo(58 * s, -160 * s, 60 * s, -184 * s, 42 * s, -196 * s);
  ctx.stroke();

  // --- 5. WHITE FEDORA HAT WITH RED RIBBON BAND ---
  const hatTilt = pose === 'proud-hips' ? 0.14 : pose === 'hands-on-head' ? -0.08 : 0.04;
  ctx.save();
  ctx.translate(0, -196 * s);
  ctx.rotate(hatTilt);

  // Fedora brim
  ctx.fillStyle = whiteHex;
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = strokeW;
  ctx.beginPath();
  ctx.ellipse(0, 0, 42 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fedora crown
  ctx.beginPath();
  ctx.moveTo(-25 * s, -2 * s);
  ctx.lineTo(-19 * s, -30 * s);
  ctx.quadraticCurveTo(0, -24 * s, 19 * s, -30 * s);
  ctx.lineTo(25 * s, -2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crimson fedora ribbon band
  ctx.fillStyle = redHex;
  ctx.beginPath();
  ctx.moveTo(-23.5 * s, -11 * s);
  ctx.quadraticCurveTo(0, -7 * s, 23.5 * s, -11 * s);
  ctx.lineTo(25 * s, -1 * s);
  ctx.quadraticCurveTo(0, 3 * s, -25 * s, -1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

/**
 * Draw the red heist doctor's suitcase with white top clasp & sweeping black Coca-Cola ribbon.
 */
function drawHeistSuitcase(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  squashX: number,
  squashY: number,
  redHex: string,
  blackHex: string,
  whiteHex: string,
  boil: number
) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale * squashX, scale * squashY);

  const w = 510;
  const h = 225;
  const j = (hash(boil * 19 + 3) - 0.5) * 2;

  // Main trapezoidal doctor's bag silhouette
  const buildBag = () => {
    ctx.beginPath();
    ctx.moveTo(-w * 0.42 + j, -h);
    ctx.lineTo(w * 0.42 - j, -h);
    ctx.quadraticCurveTo(w * 0.49, -h, w * 0.5, -h * 0.14);
    ctx.quadraticCurveTo(w * 0.5, 0, w * 0.36, 0);
    ctx.lineTo(-w * 0.36, 0);
    ctx.quadraticCurveTo(-w * 0.5, 0, -w * 0.5, -h * 0.14);
    ctx.quadraticCurveTo(-w * 0.49, -h, -w * 0.42 + j, -h);
    ctx.closePath();
  };

  buildBag();
  ctx.fillStyle = redHex;
  ctx.fill();

  // Clip decorative panels inside bag
  ctx.save();
  buildBag();
  ctx.clip();

  // Crisp white upper trim band along top
  ctx.fillStyle = whiteHex;
  ctx.fillRect(-w * 0.55, -h - 4, w * 1.1, 46);

  // Sweeping black Coca-Cola dynamic ribbon across lower front
  ctx.fillStyle = blackHex;
  ctx.beginPath();
  ctx.moveTo(-w * 0.55, -h * 0.36);
  ctx.bezierCurveTo(-w * 0.18, -h * 0.12, w * 0.15, -h * 0.62, w * 0.55, -h * 0.44);
  ctx.lineTo(w * 0.55, -h * 0.28);
  ctx.bezierCurveTo(w * 0.14, -h * 0.45, -w * 0.18, 4, -w * 0.55, -h * 0.22);
  ctx.closePath();
  ctx.fill();

  // Side vertical seam crease lines
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-w * 0.32, -h);
  ctx.lineTo(-w * 0.27, 0);
  ctx.moveTo(w * 0.32, -h);
  ctx.lineTo(w * 0.27, 0);
  ctx.stroke();

  ctx.restore();

  // Bag outer ink stroke
  buildBag();
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = 6;
  ctx.stroke();

  // White folded handle on top center
  ctx.fillStyle = whiteHex;
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-78, -h - 14, 156, 38, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = redHex;
  ctx.beginPath();
  ctx.roundRect(-56, -h - 3, 112, 16, 6);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw a chunky comic-style red iron chain link.
 */
function drawChainLink(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  thick: number,
  angle: number,
  flat: boolean,
  redHex: string,
  blackHex: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = blackHex;
  ctx.fillStyle = redHex;
  ctx.lineWidth = Math.max(2.5, thick * 0.16);

  if (flat) {
    // Full oval chain link with hollow center cutout
    const r = thick * 0.5;
    ctx.beginPath();
    ctx.roundRect(-len / 2, -thick / 2, len, thick, r);
    ctx.fill();
    ctx.stroke();

    // Inner hollow cutout
    const iw = len * 0.52;
    const ih = thick * 0.42;
    ctx.fillStyle = blackHex;
    ctx.beginPath();
    ctx.roundRect(-iw / 2, -ih / 2, iw, ih, ih * 0.45);
    ctx.fill();
  } else {
    // Edge-on connecting link bar
    ctx.beginPath();
    ctx.roundRect(-len * 0.46, -thick * 0.24, len * 0.92, thick * 0.48, thick * 0.22);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw a heavy comic chain strand along a quadratic curve.
 */
function drawCurvedChain(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  count: number,
  linkLen: number,
  linkThick: number,
  redHex: string,
  blackHex: string
) {
  for (let i = 0; i < count; i++) {
    const f = count === 1 ? 0.5 : i / (count - 1);
    const inv = 1 - f;
    const px = inv * inv * x0 + 2 * inv * f * cx + f * f * x1;
    const py = inv * inv * y0 + 2 * inv * f * cy + f * f * y1;
    const tx = 2 * inv * (cx - x0) + 2 * f * (x1 - cx);
    const ty = 2 * inv * (cy - y0) + 2 * f * (y1 - cy);
    const ang = Math.atan2(ty, tx);
    drawChainLink(ctx, px, py, linkLen, linkThick, ang, i % 2 === 0, redHex, blackHex);
  }
}

/**
 * Draw the giant red padlock with the iconic 21-tooth black Coca-Cola bottle-cap keyhole!
 */
function drawBottleCapPadlock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  angle: number,
  shackleLift: number,
  redHex: string,
  blackHex: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Heavy iron U-shackle
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = 42;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-64, -74 - shackleLift);
  ctx.lineTo(-64, -148 - shackleLift);
  ctx.arc(0, -148 - shackleLift, 64, Math.PI, 0, false);
  ctx.lineTo(64, -74);
  ctx.stroke();

  ctx.strokeStyle = redHex;
  ctx.lineWidth = 30;
  ctx.stroke();

  // Padlock 3D beveled side wall
  ctx.fillStyle = '#9E000E';
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-118, -82, 236, 184, 14);
  ctx.fill();
  ctx.stroke();

  // Padlock main front face
  ctx.fillStyle = redHex;
  ctx.beginPath();
  ctx.roundRect(-102, -88, 224, 180, 14);
  ctx.fill();
  ctx.stroke();

  // Iconic 21-tooth serrated black Coca-Cola bottle-cap emblem in center!
  const teeth = 21;
  const capX = 10;
  const capY = 4;
  ctx.fillStyle = blackHex;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 52 : 44;
    const px = capX + Math.cos(a) * r;
    const py = capY + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw giant red-chained decoy can/silo (Act 6 left side).
 */
function drawChainedSiloCan(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  canH: number,
  redHex: string,
  blackHex: string,
  boil: number
) {
  ctx.save();
  ctx.translate(cx, baseY);

  // Subtle tilt left just like reference f13/f14
  ctx.rotate(-0.07);
  const botW = canH * 0.68;
  const topW = botW * 0.64;

  // Big crimson can silhouette
  ctx.fillStyle = redHex;
  ctx.strokeStyle = blackHex;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-topW * 0.46, -canH);
  ctx.quadraticCurveTo(0, -canH * 1.04, topW * 0.46, -canH);
  ctx.lineTo(botW * 0.5, -canH * 0.08);
  ctx.quadraticCurveTo(0, canH * 0.06, -botW * 0.5, -canH * 0.08);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle dark shadow crease on left edge for cylindrical mass
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.moveTo(-topW * 0.46, -canH);
  ctx.lineTo(-topW * 0.16, -canH);
  ctx.lineTo(-botW * 0.22, -canH * 0.03);
  ctx.lineTo(-botW * 0.5, -canH * 0.08);
  ctx.closePath();
  ctx.fill();

  // 5 heavy crisscross iron chain bands wrapped tightly around the can
  const j = (hash(boil * 7) - 0.5) * 1.5;
  const bands: Array<[number, number, number, number]> = [
    [-0.92, -0.84, 8, 22],
    [-0.74, -0.68, 9, 25],
    [-0.56, -0.45, 10, 27],
    [-0.36, -0.28, 11, 29],
    [-0.14, -0.02, 11, 30],
  ];
  for (let b = 0; b < bands.length; b++) {
    const [yL, yR, cnt, thick] = bands[b];
    const wAtY = lerp(botW, topW, clamp01(-yL)) * 0.53;
    drawCurvedChain(
      ctx,
      -wAtY,
      yL * canH + j,
      0,
      ((yL + yR) * 0.5 + 0.07) * canH,
      wAtY,
      yR * canH - j,
      cnt,
      thick * 1.55,
      thick * 0.9,
      redHex,
      blackHex
    );
  }

  // Two mini padlocks hanging off the wrapped chains
  drawBottleCapPadlock(ctx, botW * 0.24, -canH * 0.52, 0.22, 0.15, 0, redHex, blackHex);
  drawBottleCapPadlock(ctx, -botW * 0.14, -canH * 0.22, 0.24, -0.12, 0, redHex, blackHex);

  ctx.restore();
}

/**
 * Draw wireframe industrial bottling factory background (Act 2).
 */
function drawWireframeVaultBg(
  ctx: CanvasRenderingContext2D,
  redHex: string,
  boil: number
) {
  ctx.save();
  ctx.strokeStyle = redHex;
  ctx.lineWidth = 2.4;
  ctx.globalAlpha = 0.68;

  // Two monumental cylindrical factory vats behind the catwalk
  for (const vx of [175, 550]) {
    const vw = 250;
    const vyTop = 340;
    const vyBot = 735;
    // Cylinder side lines
    drawWobbleLine(ctx, vx - vw / 2, vyTop, vx - vw / 2, vyBot, boil, vx + 1, 2.0);
    drawWobbleLine(ctx, vx + vw / 2, vyTop, vx + vw / 2, vyBot, boil, vx + 2, 2.0);
    // Dome top ellipse
    drawWobbleEllipse(ctx, vx, vyTop, vw / 2, 28, boil, vx + 3, 2.0, 24);
    // Mid horizontal vat seam
    drawWobbleLine(ctx, vx - vw / 2, 535, vx + vw / 2, 535, boil, vx + 4, 2.2);
    // Top red vent pipe silhouette
    ctx.fillStyle = redHex;
    ctx.globalAlpha = 0.95;
    ctx.fillRect(vx - 18, 225, 36, 95);
    ctx.globalAlpha = 0.68;
  }

  // Right industrial shelving / scaffolding wireframe
  for (let y = 260; y <= 740; y += 90) {
    drawWobbleLine(ctx, 635, y, 720, y - 35, boil, y, 1.8);
  }
  drawWobbleLine(ctx, 645, 220, 645, 760, boil, 91, 2.0);
  drawWobbleLine(ctx, 685, 200, 685, 760, boil, 92, 2.0);

  // Horizontal catwalk platform beam
  ctx.lineWidth = 3.2;
  ctx.globalAlpha = 0.85;
  drawWobbleLine(ctx, 0, 742, REF_W, 742, boil, 101, 2.2);
  drawWobbleLine(ctx, 0, 810, REF_W, 810, boil, 102, 2.0);
  ctx.restore();
}

// ============================================================================
// MAIN FRAME RENDERER — Study 51: Coca-Cola Zero Sugar Real Magic Noir Heist
// ============================================================================

export function renderCokeNoirFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  layers: CokeNoirLayerFlags = DEFAULT_COKE_NOIR_LAYERS,
  copy: CokeNoirCustomCopy = DEFAULT_COKE_NOIR_COPY
): void {
  const t = ((time % COKE_NOIR_DURATION) + COKE_NOIR_DURATION) % COKE_NOIR_DURATION;
  const boil = Math.floor(t * 12); // Authentic 12fps hand-drawn cel boil!

  const redHex = copy.redHex || '#E20014';
  const blackHex = copy.blackHex || '#080807';
  const whiteHex = copy.whiteHex || '#FAF9F6';

  // Pitch-black full-canvas backdrop (pillarboxes seamlessly in 16:9 / 1:1)
  ctx.save();
  ctx.fillStyle = blackHex;
  ctx.fillRect(0, 0, width, height);

  // Compute uniform scale to fit 720x1280 9:16 stage cleanly
  const scale = Math.min(width / REF_W, height / REF_H);
  const stageW = REF_W * scale;
  const stageH = REF_H * scale;
  const offsetX = (width - stageW) * 0.5;
  const offsetY = (height - stageH) * 0.5;

  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Clip strictly to the 720x1280 stage frame
  ctx.beginPath();
  ctx.rect(0, 0, REF_W, REF_H);
  ctx.clip();

  // ==========================================================================
  // ACT 1 (0.000s – 1.125s): "REAL MAGIC™" Red-Ink Cartouche & Noir Door Wipe
  // ==========================================================================
  if (t < 1.125) {
    const swipeP = easeInOutCubic((t - 0.62) / 0.48);
    const doorShiftX = swipeP * 540;

    // 1. Hand-drawn red-ink background frame & oval cartouche
    if (layers.bgVaultAndRays) {
      ctx.save();
      ctx.translate(doorShiftX, 0);
      ctx.strokeStyle = redHex;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.82;

      // Top & bottom hand-drawn horizontal framing lines
      drawWobbleLine(ctx, -20, 322, REF_W + 20, 316, boil, 11, 3.0);
      drawWobbleLine(ctx, -20, 978, REF_W + 20, 974, boil, 12, 3.0);

      // Subtle red-ink spy gloved fingers gripping left side of cartouche
      ctx.lineWidth = 2.1;
      ctx.globalAlpha = 0.65;
      for (let f = 0; f < 3; f++) {
        ctx.beginPath();
        ctx.ellipse(24, 650 + f * 38, 75, 22, -0.08, -0.9, 1.1);
        ctx.stroke();
      }

      // Iconic hand-drawn red oval cartouche
      ctx.lineWidth = 3.0;
      ctx.globalAlpha = 0.92;
      drawWobbleEllipse(ctx, 370, 648, 295, 165, boil, 21, 3.4, 42);
      ctx.restore();
    }

    // 2. Bold slightly tilted "REAL MAGIC™" white typography inside oval
    if (layers.brandWatermarkAndType) {
      ctx.save();
      ctx.translate(366 + doorShiftX, 648);
      ctx.rotate(-0.028);
      ctx.fillStyle = whiteHex;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const line1 = (copy.openerLine1 || 'REAL').toUpperCase();
      const line2 = (copy.openerLine2 || 'MAGIC').toUpperCase();
      ctx.font = '900 84px "Inter", "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(line1, 0, -40);
      ctx.fillText(line2, -4, 42);

      // Crisp small TM mark right of MAGIC
      ctx.font = '800 18px "Inter", Arial, sans-serif';
      ctx.fillText('TM', 176, 18);
      ctx.restore();
    }

    // 3. Heavy dark silhouetted vault door swinging in from left (0.68s–1.125s)
    if (t > 0.64 && layers.bgVaultAndRays) {
      const doorEnter = easeOutCubic((t - 0.64) / 0.44);
      const panelRight = lerp(-80, 620, doorEnter);
      ctx.save();
      ctx.fillStyle = blackHex;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(panelRight, 0);
      ctx.bezierCurveTo(
        panelRight + 65,
        360,
        panelRight - 55,
        740,
        panelRight + 20,
        REF_H
      );
      ctx.lineTo(0, REF_H);
      ctx.closePath();
      ctx.fill();

      // Red architectural outline & glowing red recessed door handle on top-left
      ctx.strokeStyle = redHex;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Recessed rounded-rect red door handle on left edge
      ctx.strokeStyle = redHex;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.roundRect(panelRight - 590, 290, 64, 155, 22);
      ctx.stroke();

      // Vertical inner door rib line
      ctx.lineWidth = 2.6;
      drawWobbleLine(ctx, panelRight - 220, 0, panelRight - 220, REF_H, boil, 33, 2.5);
      ctx.restore();
    }
  }

  // ==========================================================================
  // ACT 2A (1.125s – 2.000s): Twin Vault Doors Part & Rapid Zoom to Spy
  // ==========================================================================
  else if (t < 2.0) {
    const localT = t - 1.125;
    // Camera zooms rapidly straight toward the spy standing on the catwalk at (360, 678)
    const zoomP = easeInQuad((localT - 0.18) / 0.695);
    const camScale = lerp(1.0, 4.35, zoomP);
    const focusX = 360;
    const focusY = 660;

    ctx.save();
    ctx.translate(REF_W * 0.5, REF_H * 0.5);
    ctx.scale(camScale, camScale);
    ctx.translate(-focusX, -focusY);

    // Subtle deep crimson vault vignette
    if (layers.bgVaultAndRays) {
      const vg = ctx.createRadialGradient(360, 560, 40, 360, 560, 580);
      vg.addColorStop(0, 'rgba(95, 0, 12, 0.34)');
      vg.addColorStop(1, 'rgba(8, 8, 7, 0)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, REF_W, REF_H);

      drawWireframeVaultBg(ctx, redHex, boil);
    }

    // Our noir spy standing centered on the catwalk facing the dark factory!
    if (layers.spyCharacter) {
      drawNoirSpyBack(
        ctx,
        360,
        742,
        120,
        'walk-case',
        redHex,
        blackHex,
        whiteHex,
        boil,
        t
      );
    }

    // 4 Dramatic Crimson Bottle Silhouettes standing in bottom foreground
    if (layers.heroCansAndProps) {
      const botDrop = zoomP * 140;
      drawBottleSilhouette(ctx, 185, 1275 + botDrop, 265, redHex);
      drawBottleSilhouette(ctx, 290, 1275 + botDrop, 295, redHex);
      drawBottleSilhouette(ctx, 362, 1275 + botDrop, 235, redHex);
      drawBottleSilhouette(ctx, 468, 1275 + botDrop, 275, redHex);
    }

    ctx.restore();

    // Twin massive red-edged blast/vault doors sliding smoothly apart (1.125s -> 1.44s)
    if (localT < 0.36 && layers.bgVaultAndRays) {
      const openP = easeOutCubic(localT / 0.32);
      const gapHalf = lerp(18, 390, openP);

      // Left blast door
      ctx.fillStyle = blackHex;
      ctx.fillRect(0, 0, REF_W * 0.5 - gapHalf, REF_H);
      ctx.fillStyle = redHex;
      ctx.fillRect(REF_W * 0.5 - gapHalf - 24, 0, 24, REF_H);
      ctx.strokeStyle = redHex;
      ctx.lineWidth = 3;
      drawWobbleLine(ctx, REF_W * 0.5 - gapHalf - 54, 0, REF_W * 0.5 - gapHalf - 54, REF_H, boil, 41, 2);

      // Right blast door
      ctx.fillStyle = blackHex;
      ctx.fillRect(REF_W * 0.5 + gapHalf, 0, REF_W * 0.5 - gapHalf, REF_H);
      ctx.fillStyle = redHex;
      ctx.fillRect(REF_W * 0.5 + gapHalf, 0, 24, REF_H);
      ctx.strokeStyle = redHex;
      drawWobbleLine(ctx, REF_W * 0.5 + gapHalf + 54, 0, REF_W * 0.5 + gapHalf + 54, REF_H, boil, 42, 2);
    }
  }

  // ==========================================================================
  // ACT 2B (2.000s – 3.250s): Low-Angle Dolly Between Spy's Boots → Hero Can
  // ==========================================================================
  else if (t < 3.25) {
    const localT = t - 2.0;
    const p = clamp01(localT / 1.25);
    // Steady dramatic spaghetti-western dolly-in between her red boots!
    const zoom = lerp(1.0, 2.38, easeInOutCubic(p));

    ctx.save();
    // Zoom center locked dead onto the tiny glowing can between her boots
    const targetX = 360;
    const targetY = 768;
    ctx.translate(REF_W * 0.5, REF_H * 0.58);
    ctx.scale(zoom, zoom);
    ctx.translate(-targetX, -targetY);

    // Dark warehouse red-line floor & background machinery
    if (layers.bgVaultAndRays) {
      ctx.strokeStyle = redHex;
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.55;
      drawWobbleLine(ctx, -100, 812, REF_W + 100, 812, boil, 51, 2);
      // Background red wireframe canisters on right
      ctx.strokeRect(585, 650, 74, 155);
      ctx.strokeRect(665, 695, 58, 110);
      ctx.strokeRect(60, 670, 85, 138);
      ctx.globalAlpha = 1;
    }

    // Tiny Coca-Cola Zero Sugar hero can sitting in the distance between her boots!
    if (layers.heroCansAndProps) {
      drawHeroCokeCan(
        ctx,
        360,
        808,
        106,
        redHex,
        blackHex,
        whiteHex,
        copy.subBrand,
        t,
        boil,
        false,
        0.14
      );
    }

    // Monumental low-angle foreground spy legs, red boots, white trenchcoat hem & suitcase!
    if (layers.spyCharacter) {
      const spread = lerp(0, 42, easeInQuad(p)); // Boots part outward slightly as camera passes through
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Left suitcase gripped by left red gloved hand
      drawHeistSuitcase(
        ctx,
        38 - spread * 0.6,
        792,
        0.54,
        1,
        1,
        redHex,
        blackHex,
        whiteHex,
        boil
      );

      // Left white sleeve & red glove
      ctx.fillStyle = whiteHex;
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(46 - spread * 0.5, 220);
      ctx.lineTo(126 - spread * 0.5, 220);
      ctx.lineTo(116 - spread * 0.5, 608);
      ctx.lineTo(52 - spread * 0.5, 608);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = redHex;
      ctx.beginPath();
      ctx.ellipse(84 - spread * 0.5, 650, 34, 46, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Right reaching white sleeve & red glove
      ctx.fillStyle = whiteHex;
      ctx.beginPath();
      ctx.moveTo(575 + spread * 0.5, 515);
      ctx.lineTo(790 + spread * 0.5, 385);
      ctx.lineTo(825 + spread * 0.5, 455);
      ctx.lineTo(612 + spread * 0.5, 585);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = redHex;
      ctx.beginPath();
      ctx.ellipse(585 + spread * 0.5, 558, 36, 48, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Left giant red high-heeled boot
      ctx.fillStyle = redHex;
      ctx.beginPath();
      ctx.moveTo(158 - spread, 610);
      ctx.lineTo(298 - spread, 610);
      ctx.lineTo(278 - spread, 845);
      ctx.lineTo(232 - spread, 845);
      ctx.lineTo(214 - spread, 804);
      ctx.lineTo(148 - spread, 845);
      ctx.lineTo(44 - spread, 845);
      ctx.quadraticCurveTo(38 - spread, 802, 134 - spread, 752);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right giant red high-heeled boot
      ctx.beginPath();
      ctx.moveTo(422 + spread, 610);
      ctx.lineTo(562 + spread, 610);
      ctx.lineTo(586 + spread, 752);
      ctx.quadraticCurveTo(682 + spread, 802, 676 + spread, 845);
      ctx.lineTo(572 + spread, 845);
      ctx.lineTo(506 + spread, 804);
      ctx.lineTo(488 + spread, 845);
      ctx.lineTo(442 + spread, 845);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Giant white trenchcoat torso & belt
      ctx.fillStyle = whiteHex;
      ctx.beginPath();
      ctx.moveTo(142, 120);
      ctx.lineTo(578, 120);
      ctx.lineTo(604, 668);
      ctx.quadraticCurveTo(360, 682, 116, 668);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Coat horizontal belt seams
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(132, 412);
      ctx.lineTo(588, 412);
      ctx.moveTo(129, 452);
      ctx.lineTo(591, 452);
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  // ==========================================================================
  // ACT 3 (3.250s – 5.083s): Explosive 9-Ray Sunburst & Colossal Hero Can Push
  // ==========================================================================
  else if (t < 5.083) {
    const localT = t - 3.25;
    const p = clamp01(localT / 1.833);
    const burstIn = easeOutExpo(localT / 0.28);
    // Continuous majestic slow push-in toward the monolithic hero can
    const canH = lerp(315, 515, easeOutCubic(p));
    const canBaseY = lerp(868, 922, easeOutCubic(p));
    const rayOriginY = canBaseY - canH * 0.45;

    // 1. Subtle red-wireframe warehouse skyline behind sunburst
    if (layers.bgVaultAndRays) {
      ctx.save();
      ctx.strokeStyle = redHex;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.45;
      drawWobbleLine(ctx, 0, 816, REF_W, 816, boil, 61, 2);
      ctx.strokeRect(42, 595, 118, 220);
      ctx.strokeRect(560, 625, 132, 190);
      ctx.restore();

      // 2. Dramatic asymmetrical 9-wedge crimson sunburst + white accent rays!
      ctx.save();
      ctx.translate(360, rayOriginY);
      const breathe = Math.sin(localT * 3.1) * 0.025;
      // Exact upper-hemisphere wedge pairs matching f5/f6
      const wedges: Array<[number, number]> = [
        [-3.04, -2.84],
        [-2.73, -2.51],
        [-2.39, -2.02],
        [-1.88, -1.72],
        [-1.62, -1.49],
        [-1.34, -1.04],
        [-0.91, -0.66],
        [-0.54, -0.35],
        [-0.22, -0.07],
      ];
      const rayLen = 1180 * burstIn;

      for (let i = 0; i < wedges.length; i++) {
        const [a0, a1] = wedges[i];
        const j = (hash(i * 17 + boil) - 0.5) * 0.006;
        ctx.fillStyle = redHex;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a0 + breathe + j) * rayLen, Math.sin(a0 + breathe + j) * rayLen);
        ctx.lineTo(Math.cos(a1 + breathe - j) * rayLen, Math.sin(a1 + breathe - j) * rayLen);
        ctx.closePath();
        ctx.fill();
      }

      // Crisp thin white graphic speed-ray highlights cutting through the black gaps
      if (layers.comicFxAndSparkles) {
        const whiteRays = [-2.78, -1.94, -1.41, -0.97, -0.59];
        ctx.strokeStyle = whiteHex;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.85;
        for (let i = 0; i < whiteRays.length; i++) {
          const a = whiteRays[i] + breathe * 1.1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 140, Math.sin(a) * 140);
          ctx.lineTo(Math.cos(a) * rayLen, Math.sin(a) * rayLen);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3. Colossal worm's-eye Coca-Cola Zero Sugar Hero Can!
    if (layers.heroCansAndProps) {
      drawHeroCokeCan(
        ctx,
        360,
        canBaseY,
        canH,
        redHex,
        blackHex,
        whiteHex,
        copy.subBrand,
        t,
        boil,
        layers.comicFxAndSparkles,
        lerp(0.18, 0.34, easeOutCubic(p))
      );
    }
  }

  // ==========================================================================
  // ACT 4A (5.083s – 5.750s): Conical Crimson Spotlight & Heist Suitcase Slam
  // ==========================================================================
  else if (t < 5.75) {
    const localT = t - 5.083;

    // 1. Conical deep-crimson overhead spotlight beam
    if (layers.bgVaultAndRays) {
      const beamGrad = ctx.createLinearGradient(360, 0, 360, 880);
      beamGrad.addColorStop(0, '#A80010');
      beamGrad.addColorStop(0.55, '#590009');
      beamGrad.addColorStop(1, 'rgba(20, 0, 3, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(270, 0);
      ctx.lineTo(450, 0);
      ctx.lineTo(595, 870);
      ctx.lineTo(125, 870);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Suitcase slam drop + squash-and-stretch bounce!
    const dropP = clamp01(localT / 0.14);
    const impactT = Math.max(0, localT - 0.14);
    const bagY = localT < 0.14 ? lerp(590, 882, easeInQuad(dropP)) : 882;
    let sqX = 1;
    let sqY = 1;
    if (impactT > 0 && impactT < 0.35) {
      const damp = Math.exp(-impactT * 10) * Math.sin(impactT * 28);
      sqX = 1 + damp * 0.18;
      sqY = 1 - damp * 0.16;
    }

    if (layers.heroCansAndProps) {
      drawHeistSuitcase(ctx, 360, bagY, 1.02, sqX, sqY, redHex, blackHex, whiteHex, boil);
    }

    // 3. Spy's white-sleeved arm & red gloved hand releasing handle & pulling up!
    if (layers.spyCharacter && localT < 0.42) {
      const pullP = easeInQuad(clamp01((localT - 0.12) / 0.28));
      const handY = lerp(635, -140, pullP);
      ctx.save();
      ctx.fillStyle = whiteHex;
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = 5;
      ctx.fillRect(326, handY - 560, 68, 430);
      ctx.strokeRect(326, handY - 560, 68, 430);

      // Red glove fingers
      ctx.fillStyle = redHex;
      ctx.beginPath();
      ctx.roundRect(322, handY - 135, 76, 84, 24);
      ctx.fill();
      ctx.stroke();
      for (let f = 0; f < 4; f++) {
        ctx.beginPath();
        ctx.roundRect(324 + f * 18, handY - 72, 16, 56, 8);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Comic white impact motion lines & red/white stars bursting beside bag!
    if (layers.comicFxAndSparkles && impactT > 0) {
      const starPop = easeOutBack(clamp01(impactT / 0.18));
      const fade = clamp01(1 - (impactT - 0.32) / 0.28);
      ctx.save();
      ctx.globalAlpha = fade;
      drawFivePointStar(ctx, 64, 792, 24 * starPop, whiteHex, undefined, -0.2);
      drawFivePointStar(ctx, 88, 844, 18 * starPop, redHex, undefined, 0.3);
      drawFivePointStar(ctx, 658, 782, 26 * starPop, redHex, undefined, 0.25);
      drawFivePointStar(ctx, 636, 838, 17 * starPop, whiteHex, undefined, -0.3);

      // Vertical comic impact shock-lines near top corners of bag
      if (impactT < 0.22) {
        ctx.strokeStyle = whiteHex;
        ctx.lineWidth = 3.5;
        drawWobbleLine(ctx, 130, 610, 130, 665, boil, 71, 2);
        drawWobbleLine(ctx, 595, 615, 595, 672, boil, 72, 2);
      }
      ctx.restore();
    }
  }

  // ==========================================================================
  // ACT 4B (5.750s – 6.750s): Diagonal Zipper Peeks Eyes → Giant Red Hand Slap!
  // ==========================================================================
  else if (t < 6.75) {
    const localT = t - 5.75;
    const unzipP = easeOutCubic(clamp01(localT / 0.38));
    const slapP = easeInQuad(clamp01((localT - 0.44) / 0.38));

    // Diagonal extreme close-up of the jagged crimson zipper opening!
    if (layers.heroCansAndProps) {
      ctx.save();
      ctx.translate(360, 610);
      ctx.rotate(0.36); // Exact diagonal tilt matching f8/f9

      const gapH = lerp(62, 255, unzipP);

      // Glowing red interior of the heist bag
      ctx.fillStyle = redHex;
      ctx.fillRect(-520, -gapH / 2, 1040, gapH);

      // Top crisp white rim highlight inside bag mouth
      ctx.fillStyle = whiteHex;
      ctx.fillRect(-440, -gapH / 2 + 12, 880, 34 * unzipP);

      // Mischievous sneaky red gremlin face inside the zipper!
      ctx.save();
      ctx.beginPath();
      ctx.rect(-520, -gapH / 2, 1040, gapH);
      ctx.clip();

      const eyeY = lerp(8, 2, unzipP);
      // Two narrow sly almond eyes (white sclera + dark iris + crimson glare)
      for (const ex of [-92, 74]) {
        ctx.fillStyle = whiteHex;
        ctx.strokeStyle = blackHex;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ex - 62, eyeY);
        ctx.quadraticCurveTo(ex, eyeY - 38, ex + 62, eyeY);
        ctx.quadraticCurveTo(ex, eyeY + 34, ex - 62, eyeY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Dark mischievous iris + tiny white catchlight
        ctx.fillStyle = blackHex;
        ctx.beginPath();
        ctx.arc(ex + 6, eyeY + 2, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = whiteHex;
        ctx.beginPath();
        ctx.arc(ex + 12, eyeY - 5, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cheeky toothy black-and-white grin appearing as zipper widens!
      if (unzipP > 0.35) {
        const grinY = 74;
        ctx.fillStyle = blackHex;
        ctx.beginPath();
        ctx.roundRect(-62, grinY - 18, 124, 48, 22);
        ctx.fill();

        // 4 chunky white cartoon teeth
        ctx.fillStyle = whiteHex;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.roundRect(-48 + k * 25, grinY - 14, 21, 18, 5);
          ctx.fill();
        }
      }
      ctx.restore();

      // Top & bottom jagged red zipper tracks + black zipper teeth
      for (const dir of [-1, 1]) {
        const ty = (dir * gapH) / 2;
        ctx.fillStyle = '#9E000E';
        ctx.fillRect(-540, dir < 0 ? ty - 48 : ty, 1080, 48);
        ctx.strokeStyle = blackHex;
        ctx.lineWidth = 5;
        ctx.strokeRect(-540, dir < 0 ? ty - 48 : ty, 1080, 48);

        // Individual zipper teeth
        ctx.fillStyle = blackHex;
        for (let x = -500; x <= 500; x += 34) {
          ctx.fillRect(x, dir < 0 ? ty - 18 : ty - 2, 18, 20);
        }
      }

      ctx.restore();
    }

    // WHAM! Giant 5-fingered open red hand lunging right into the camera lens!
    if (localT > 0.36 && layers.spyCharacter) {
      const handScale = lerp(0.28, 3.6, easeInQuad(slapP));
      const handX = lerp(640, 390, easeOutCubic(slapP));
      const handY = lerp(890, 560, easeOutCubic(slapP));

      ctx.save();
      ctx.translate(handX, handY);
      ctx.scale(handScale, handScale);
      ctx.fillStyle = redHex;
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = 6 / Math.max(1, handScale * 0.45);

      // Palm + 5 spread fingers silhouette
      ctx.beginPath();
      ctx.ellipse(0, 120, 185, 165, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 4 upright fingers + left thumb
      const fingers: Array<[number, number, number, number, number]> = [
        [-215, 70, 58, 175, -0.78], // thumb
        [-115, -135, 58, 250, -0.14], // index
        [-25, -168, 62, 285, -0.02], // middle
        [68, -145, 58, 260, 0.1], // ring
        [152, -88, 52, 210, 0.24], // pinky
      ];
      for (const [fx, fy, fw, fh, rot] of fingers) {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.roundRect(-fw / 2, -fh / 2, fw, fh, fw * 0.48);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Smooth seamless palm cover over finger bases + cartoon palm crease
      ctx.beginPath();
      ctx.ellipse(0, 118, 180, 158, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-140, 68);
      ctx.quadraticCurveTo(-20, 95, 58, 215);
      ctx.stroke();

      ctx.restore();
    }
  }

  // ==========================================================================
  // ACT 5A (6.750s – 7.917s): 3-Cut Heavy Red Iron Chain Whip & Haul Montage
  // ==========================================================================
  else if (t < 7.917) {
    const localT = t - 6.75;

    // SUB-CUT 1 (6.750s – 7.080s): Clenched red fist yanking heavy chain right-to-left
    if (localT < 0.33) {
      const p = clamp01(localT / 0.33);
      if (layers.bgVaultAndRays) {
        ctx.fillStyle = '#380006';
        ctx.fillRect(0, 0, REF_W, REF_H);
        // Diagonal crimson spotlight wash
        ctx.fillStyle = 'rgba(226,0,20,0.22)';
        ctx.beginPath();
        ctx.moveTo(0, 380);
        ctx.lineTo(REF_W, 560);
        ctx.lineTo(REF_W, 920);
        ctx.lineTo(0, 740);
        ctx.closePath();
        ctx.fill();
      }
      if (layers.heroCansAndProps) {
        const yankX = lerp(490, 210, easeOutCubic(p));
        drawCurvedChain(
          ctx,
          -60,
          645,
          360,
          630,
          REF_W + 80,
          665,
          10,
          105,
          64,
          redHex,
          blackHex
        );
        // Giant clenched cartoon red fist gripping the chain!
        ctx.save();
        ctx.translate(yankX, 640);
        ctx.fillStyle = redHex;
        ctx.strokeStyle = blackHex;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(-125, -108, 250, 216, 68);
        ctx.fill();
        ctx.stroke();
        // 4 knuckle ridges
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.roundRect(-95 + k * 48, -118, 46, 98, 22);
          ctx.fill();
          ctx.stroke();
        }
        // Wrapped thumb across knuckles
        ctx.beginPath();
        ctx.roundRect(-118, -22, 162, 66, 30);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // SUB-CUT 2 (7.080s – 7.417s): Extreme-speed taut horizontal chain snapping across screen!
    else if (localT < 0.667) {
      const p = clamp01((localT - 0.33) / 0.337);
      if (layers.bgVaultAndRays) {
        ctx.fillStyle = '#190003';
        ctx.fillRect(0, 0, REF_W, REF_H);
        // Crimson speed-band behind chain
        ctx.fillStyle = '#73000B';
        ctx.fillRect(0, 565, REF_W, 148);
      }
      if (layers.heroCansAndProps) {
        const zipOffset = lerp(-120, 60, easeOutExpo(p));
        const vib = Math.sin(p * Math.PI * 10) * 6 * (1 - p);
        drawCurvedChain(
          ctx,
          -80 + zipOffset,
          640 + vib,
          360,
          640 - vib,
          REF_W + 120 + zipOffset,
          640 + vib,
          12,
          96,
          56,
          redHex,
          blackHex
        );
      }
      if (layers.comicFxAndSparkles) {
        // White comic speed lines & 2 flashing red impact stars along chain!
        ctx.strokeStyle = whiteHex;
        ctx.lineWidth = 3.5;
        drawWobbleLine(ctx, 20, 588, 690, 588, boil, 81, 2);
        drawWobbleLine(ctx, 40, 694, 700, 694, boil, 82, 2);
        const sPop = easeOutBack(clamp01(p * 1.8));
        drawFivePointStar(ctx, 515, 678, 34 * sPop, redHex, blackHex, 0.2);
        drawFivePointStar(ctx, 225, 600, 22 * sPop, whiteHex, undefined, -0.3);
      }
    }

    // SUB-CUT 3 (7.417s – 7.917s): Dynamic upward angle — white-cuffed forearm hauling giant chain down!
    else {
      const p = clamp01((localT - 0.667) / 0.5);
      // Vivid glowing crimson factory wall backdrop (matches f11!)
      if (layers.bgVaultAndRays) {
        const bg = ctx.createLinearGradient(0, 0, 0, REF_H);
        bg.addColorStop(0, '#9B000E');
        bg.addColorStop(0.55, '#660009');
        bg.addColorStop(1, '#120002');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, REF_W, REF_H);
        // Subtle dark foreground vault dome silhouette at bottom
        ctx.fillStyle = blackHex;
        ctx.beginPath();
        ctx.ellipse(360, 1180, 480, 320, 0, Math.PI, Math.PI * 2);
        ctx.fill();
      }

      // Giant swinging iron chain arc hauled downward-right
      const handX = lerp(245, 310, easeOutCubic(p));
      const handY = lerp(475, 765, easeOutCubic(p));
      if (layers.heroCansAndProps) {
        drawCurvedChain(
          ctx,
          lerp(690, 145, easeOutCubic(p)),
          -40,
          lerp(420, 175, easeOutCubic(p)),
          lerp(280, 440, easeOutCubic(p)),
          handX,
          handY,
          7,
          145,
          82,
          redHex,
          blackHex
        );
      }

      // Comic white motion-smear whip arcs (first half of pull)
      if (layers.comicFxAndSparkles && p < 0.55) {
        ctx.save();
        ctx.strokeStyle = whiteHex;
        ctx.lineWidth = 4;
        ctx.globalAlpha = 1 - p / 0.55;
        ctx.beginPath();
        ctx.arc(460, 620, 310, -2.5, -1.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(460, 620, 255, -2.3, -1.35);
        ctx.stroke();
        ctx.restore();
      }

      // Spy's crisp white trenchcoat sleeve, cuff & red gloved hand pulling the chain!
      if (layers.spyCharacter) {
        ctx.save();
        ctx.translate(handX, handY);
        const armAng = lerp(0.72, 0.42, easeOutCubic(p));
        ctx.rotate(armAng);

        // White coat sleeve extending to bottom-right
        ctx.fillStyle = whiteHex;
        ctx.strokeStyle = blackHex;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.roundRect(70, -68, 560, 136, 22);
        ctx.fill();
        ctx.stroke();

        // Crisp folded sleeve cuff
        ctx.beginPath();
        ctx.roundRect(45, -76, 110, 152, 16);
        ctx.fill();
        ctx.stroke();

        // Red gloved fist gripping chain
        ctx.fillStyle = redHex;
        ctx.beginPath();
        ctx.roundRect(-86, -68, 145, 136, 48);
        ctx.fill();
        ctx.stroke();
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.roundRect(-95, -58 + k * 30, 56, 28, 12);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  // ==========================================================================
  // ACT 5B (7.917s – 8.667s): Giant Bottle-Cap Padlock Snaps Shut on Chains!
  // ==========================================================================
  else if (t < 8.667) {
    const localT = t - 7.917;
    const p = clamp01(localT / 0.75);
    const lockSnap = clamp01((localT - 0.14) / 0.12);
    const recoil =
      localT > 0.24 ? Math.sin((localT - 0.24) * 32) * Math.exp(-(localT - 0.24) * 9) * 14 : 0;

    // Dark crimson chiaroscuro backdrop
    if (layers.bgVaultAndRays) {
      const bg = ctx.createRadialGradient(360, 580, 60, 360, 580, 740);
      bg.addColorStop(0, '#540008');
      bg.addColorStop(1, blackHex);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, REF_W, REF_H);
    }

    // Crisscrossing giant red iron chains filling the close-up frame!
    if (layers.heroCansAndProps) {
      drawCurvedChain(ctx, -40, 160, 360, 380, 760, 560, 7, 165, 92, redHex, blackHex);
      drawCurvedChain(ctx, 760, 190, 380, 500, -40, 820, 7, 165, 92, redHex, blackHex);
      drawCurvedChain(ctx, -20, 990, 340, 1080, 740, 920, 6, 155, 86, redHex, blackHex);
    }

    // Left red-gloved spy hand + white cuff positioning the padlock
    if (layers.spyCharacter) {
      ctx.save();
      ctx.translate(155 + recoil * 0.4, 595 - recoil * 0.3);
      ctx.rotate(-0.22);
      ctx.fillStyle = whiteHex;
      ctx.strokeStyle = blackHex;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-360, -72, 260, 144, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = redHex;
      ctx.beginPath();
      ctx.roundRect(-125, -82, 235, 164, 48);
      ctx.fill();
      ctx.stroke();
      for (let f = 0; f < 4; f++) {
        ctx.beginPath();
        ctx.roundRect(45, -72 + f * 38, 128, 34, 16);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // MASSIVE RED PADLOCK WITH 21-TOOTH BLACK BOTTLE-CAP KEYHOLE!
    if (layers.heroCansAndProps) {
      const shackleLift = lerp(52, 0, easeInQuad(lockSnap));
      drawBottleCapPadlock(
        ctx,
        462 + recoil * 0.3,
        695 + recoil * 0.5,
        lerp(1.18, 1.32, easeOutCubic(p)),
        0.16,
        shackleLift,
        redHex,
        blackHex
      );
    }

    // Sharp white metallic *CLANK!* spark bursts when padlock snaps shut!
    if (layers.comicFxAndSparkles && localT > 0.22 && localT < 0.62) {
      const sp = (localT - 0.22) / 0.4;
      ctx.save();
      ctx.strokeStyle = whiteHex;
      ctx.lineWidth = 5;
      ctx.globalAlpha = 1 - sp;
      const sx = 390;
      const sy = 560;
      for (let k = 0; k < 6; k++) {
        const a = -2.4 + k * 0.48;
        const r0 = 26 + sp * 45;
        const r1 = 68 + sp * 95;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0);
        ctx.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
        ctx.stroke();
      }
      drawFivePointStar(ctx, 215, 845, 28 * (1 - sp), whiteHex, blackHex, sp * 2);
      ctx.restore();
    }
  }

  // ==========================================================================
  // ACT 6 (8.667s – 11.167s): Hero Triumph → Pan-Right Plot Twist → Comic Shock!
  // ==========================================================================
  else if (t < 11.167) {
    const localT = t - 8.667;
    // 8.667–9.85s: Spy proudly admires chained-up decoy can on left
    // 9.85–10.50s: Camera pulls back & pans right revealing SECOND UNLOCKED CAN!
    // 10.50–11.167s: Spy drops arms in disbelief then clutches her head/fedora!
    const revealP = easeInOutCubic(clamp01((localT - 1.15) / 0.68));

    // Camera pan & pull-back transform
    const camScale = lerp(1.04, 0.72, revealP);
    const camOffsetX = lerp(95, -88, revealP);
    const camOffsetY = lerp(-20, 70, revealP);

    // Subtle deep red diagonal warehouse light shafts in background
    if (layers.bgVaultAndRays) {
      ctx.save();
      const gradL = ctx.createLinearGradient(160, 0, 160, 960);
      gradL.addColorStop(0, 'rgba(130,0,14,0.34)');
      gradL.addColorStop(1, 'rgba(8,8,7,0)');
      ctx.fillStyle = gradL;
      ctx.beginPath();
      ctx.moveTo(80, 0);
      ctx.lineTo(310, 0);
      ctx.lineTo(420, 920);
      ctx.lineTo(-40, 920);
      ctx.closePath();
      ctx.fill();

      // Second crimson spotlight illuminating the UNLOCKED Coca-Cola Zero Sugar can!
      const spotAlpha = lerp(0.08, 0.44, revealP);
      const gradR = ctx.createLinearGradient(560, 0, 560, 940);
      gradR.addColorStop(0, `rgba(180,0,18,${spotAlpha.toFixed(3)})`);
      gradR.addColorStop(1, 'rgba(8,8,7,0)');
      ctx.fillStyle = gradR;
      ctx.beginPath();
      ctx.moveTo(500, 0);
      ctx.lineTo(740, 0);
      ctx.lineTo(820, 940);
      ctx.lineTo(360, 940);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(REF_W * 0.5 + camOffsetX, REF_H * 0.5 + camOffsetY);
    ctx.scale(camScale, camScale);
    ctx.translate(-REF_W * 0.5, -REF_H * 0.5);

    // 1. Left: Giant heavily chained & padlocked decoy can!
    if (layers.heroCansAndProps) {
      drawChainedSiloCan(ctx, 165, 865, 590, redHex, blackHex, boil);

      // 2. Right: THE PLOT TWIST — Second colossal UNLOCKED, sparkling Coca-Cola Zero Sugar can!
      drawHeroCokeCan(
        ctx,
        745,
        890,
        595,
        redHex,
        blackHex,
        whiteHex,
        copy.subBrand,
        t,
        boil,
        layers.comicFxAndSparkles,
        0.26
      );
    }

    // Dark curved ground hill with thin red horizon line
    ctx.fillStyle = blackHex;
    ctx.beginPath();
    ctx.moveTo(-400, 815);
    ctx.quadraticCurveTo(360, 915, 1280, 815);
    ctx.lineTo(1280, 1550);
    ctx.lineTo(-400, 1550);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = redHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-400, 815);
    ctx.quadraticCurveTo(360, 915, 1280, 815);
    ctx.stroke();

    // 3. Spy foreground silhouette reacting to the reveal!
    if (layers.spyCharacter) {
      let pose: SpyPose = 'proud-hips';
      if (localT >= 1.92 && localT < 2.12) {
        pose = 'drop-shock';
      } else if (localT >= 2.12) {
        pose = 'hands-on-head';
      }
      const spyX = lerp(495, 305, revealP);
      const spyY = lerp(962, 995, revealP);
      drawNoirSpyBack(
        ctx,
        spyX,
        spyY,
        355,
        pose,
        redHex,
        blackHex,
        whiteHex,
        boil,
        t
      );
    }

    ctx.restore();
  }

  // ==========================================================================
  // ACT 7 (11.167s – 12.750s): Crisp Pitch-Black Endcard ("Best Coke Ever?")
  // ==========================================================================
  else {
    const localT = t - 11.167;
    // Exact 3-frame clean black beat before the headline snaps on at 11.29s!
    if (localT >= 0.12 && layers.brandWatermarkAndType) {
      const pop = easeOutCubic(clamp01((localT - 0.12) / 0.12));
      ctx.save();
      ctx.globalAlpha = pop;

      // Center headline: "Best " (white bold sans) + "Coke" (crimson red serif italic) + " Ever?" (white bold sans)
      const headlineY = 602;
      const prefix = `${copy.endPrefix || 'Best'} `;
      const highlight = copy.endHighlight || 'Coke';
      const suffix = ` ${copy.endSuffix || 'Ever?'}`;

      ctx.font = '800 58px "Inter", "Helvetica Neue", Arial, sans-serif';
      const wPre = ctx.measureText(prefix).width;
      const wSuf = ctx.measureText(suffix).width;

      ctx.font = 'italic 700 66px Georgia, "Times New Roman", serif';
      const wMid = ctx.measureText(highlight).width;

      const totalW = wPre + wMid + wSuf;
      let curX = REF_W * 0.5 - totalW * 0.5;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      ctx.font = '800 58px "Inter", "Helvetica Neue", Arial, sans-serif';
      ctx.fillStyle = whiteHex;
      ctx.fillText(prefix, curX, headlineY);
      curX += wPre;

      ctx.font = 'italic 700 66px Georgia, "Times New Roman", serif';
      ctx.fillStyle = redHex;
      ctx.fillText(highlight, curX, headlineY - 2);
      curX += wMid;

      ctx.font = '800 58px "Inter", "Helvetica Neue", Arial, sans-serif';
      ctx.fillStyle = whiteHex;
      ctx.fillText(suffix, curX, headlineY);

      // Hashtag "#TakeATaste" in Coca-Cola Crimson Red below headline
      ctx.textAlign = 'center';
      ctx.font = '700 32px "Inter", "Helvetica Neue", Arial, sans-serif';
      ctx.fillStyle = redHex;
      ctx.fillText(copy.hashtag || '#TakeATaste', REF_W * 0.5, 678);

      // Bottom micro legal line
      ctx.font = '500 16px "Inter", Arial, sans-serif';
      ctx.fillStyle = 'rgba(250, 249, 246, 0.72)';
      ctx.fillText(
        copy.legalLine || '®/TM Coca-Cola Ltd, all used under license.',
        REF_W * 0.5,
        1182
      );

      ctx.restore();
    }
  }

  // ==========================================================================
  // PERSISTENT BOTTOM "Coca-Cola ZERO SUGAR" WATERMARK (Locked at y = 955!)
  // ==========================================================================
  if (layers.brandWatermarkAndType) {
    // Soft fade-in over first 0.25s just like f0→f1, then crisp white throughout!
    const bugAlpha = t < 0.28 ? lerp(0.28, 1.0, easeOutCubic(t / 0.28)) : 1.0;
    drawCokeZeroWatermark(
      ctx,
      REF_W * 0.5,
      952,
      198,
      whiteHex,
      copy.subBrand,
      bugAlpha
    );
  }

  // ==========================================================================
  // SUBTLE 12fps ANALOG RISOGRAPH FILM GRAIN OVERLAY
  // ==========================================================================
  if (layers.bgVaultAndRays) {
    const grain = getGrainTile();
    if (grain) {
      ctx.save();
      ctx.globalAlpha = 0.042;
      ctx.globalCompositeOperation = 'screen';
      const pat = ctx.createPattern(grain, 'repeat');
      if (pat) {
        const gx = Math.floor(hash(boil * 31) * 128);
        const gy = Math.floor(hash(boil * 47 + 9) * 128);
        ctx.translate(-gx, -gy);
        ctx.fillStyle = pat;
        ctx.fillRect(gx, gy, REF_W + 128, REF_H + 128);
      }
      ctx.restore();
    }
  }

  ctx.restore();
}
