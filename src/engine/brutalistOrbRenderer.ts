import {
  BRUTALIST_ORB_DURATION,
  BrutalistOrbCustomCopy,
  BrutalistOrbLayerFlags,
  DEFAULT_BRUTALIST_ORB_COPY,
  DEFAULT_BRUTALIST_ORB_LAYERS,
} from './brutalistOrbTimeline';

const REF_W = 720;
const REF_H = 1280;

// Exact forensic cut timestamps (30fps frames: 0, 87, 171*, 198, 287, 367, 468, 507)
const T_SHOT2 = 2.9; // f=87
const T_ORB_TRANSFER = 5.7; // f=171 (exact 1-frame orb -> 4 lamps ignition!)
const T_SHOT3 = 6.6; // f=198
const T_SHOT4 = 9.567; // f=287
const T_SHOT5 = 12.233; // f=367
const T_SHOT6 = 15.6; // f=468

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [0, 59, 68];
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbStr(r: number, g: number, b: number, a = 1): string {
  const cr = Math.max(0, Math.min(255, Math.round(r)));
  const cg = Math.max(0, Math.min(255, Math.round(g)));
  const cb = Math.max(0, Math.min(255, Math.round(b)));
  return a >= 0.999 ? `rgb(${cr},${cg},${cb})` : `rgba(${cr},${cg},${cb},${a.toFixed(3)})`;
}

function shadeHex(hex: string, factor: number, alpha = 1): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbStr(r * factor, g * factor, b * factor, alpha);
}

interface BrutalistPalette {
  sky: string;
  orb: string;
  orbRgb: [number, number, number];
  concrete: string;
  concreteRgb: [number, number, number];
  glass: string;
  glassRgb: [number, number, number];
}

// ============================================================================
// CACHED PROCEDURAL PHOTOGRAPHIC CONCRETE & FILM GRAIN TEXTURES (LOCKED 60FPS)
// ============================================================================
let concretePatternCanvas: HTMLCanvasElement | null = null;
let pebbledWallCanvas: HTMLCanvasElement | null = null;
let filmGrainCanvas: HTMLCanvasElement | null = null;

function getConcreteTextureCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (concretePatternCanvas) return concretePatternCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const idx = (y * 256 + x) * 4;
      const n1 = hash2(x * 0.7, y * 0.7);
      const n2 = hash2(Math.floor(x / 4), Math.floor(y / 4));
      const streak = Math.sin(x * 0.11 + n2 * 1.4) * 0.5 + 0.5;
      const v = Math.floor(110 + (n1 - 0.5) * 65 + (n2 - 0.5) * 45 + (streak - 0.5) * 28);
      img.data[idx] = v;
      img.data[idx + 1] = Math.min(255, v + 8);
      img.data[idx + 2] = Math.min(255, v + 12);
      img.data[idx + 3] = 56;
    }
  }
  g.putImageData(img, 0, 0);
  // Subtle rain-stain weathering streaks
  for (let i = 0; i < 38; i++) {
    const sx = hash2(i, 1.3) * 256;
    const sy = hash2(i, 2.7) * 256;
    const sh = 24 + hash2(i, 4.1) * 70;
    g.fillStyle = `rgba(3, 12, 14, ${(0.08 + hash2(i, 6.2) * 0.14).toFixed(2)})`;
    g.fillRect(sx, sy, 2 + hash2(i, 8.9) * 5, sh);
  }
  concretePatternCanvas = c;
  return c;
}

function getPebbledWallCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (pebbledWallCanvas) return pebbledWallCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const idx = (y * 256 + x) * 4;
      // Coarse pebbled Soviet precast aggregate wall texture (Shot 6!)
      const fine = hash2(x, y);
      const pebble = hash2(Math.floor(x / 3), Math.floor(y / 3));
      const macro = hash2(Math.floor(x / 18), Math.floor(y / 14));
      const ridge = Math.sin((y + x * 0.08) * 0.28 + macro * 2.5) * 0.5 + 0.5;
      const lum = fine * 0.38 + pebble * 0.44 + macro * 0.18;
      const baseR = 30 + lum * 42 + ridge * 10;
      const baseG = 64 + lum * 54 + ridge * 14;
      const baseB = 71 + lum * 58 + ridge * 14;
      img.data[idx] = Math.min(255, Math.round(baseR));
      img.data[idx + 1] = Math.min(255, Math.round(baseG));
      img.data[idx + 2] = Math.min(255, Math.round(baseB));
      img.data[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // Subtle horizontal & diagonal concrete panel formwork lines
  g.strokeStyle = 'rgba(7, 22, 26, 0.32)';
  g.lineWidth = 2;
  for (let y = 32; y < 256; y += 64) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y + 6);
    g.stroke();
  }
  pebbledWallCanvas = c;
  return c;
}

function getFilmGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (filmGrainCanvas) return filmGrainCanvas;
  const c = document.createElement('canvas');
  c.width = 180;
  c.height = 180;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(180, 180);
  for (let i = 0; i < 180 * 180; i++) {
    const v = hash2(i % 180, Math.floor(i / 180)) > 0.5 ? 255 : 0;
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 16;
  }
  g.putImageData(img, 0, 0);
  filmGrainCanvas = c;
  return c;
}

function fillTexturedQuad(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  fill: string | CanvasGradient,
  textureAlpha = 0.42
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  const tex = getConcreteTextureCanvas();
  if (tex && textureAlpha > 0) {
    ctx.clip();
    const pat = ctx.createPattern(tex, 'repeat');
    if (pat) {
      ctx.globalAlpha = textureAlpha;
      ctx.fillStyle = pat;
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draw the glowing supernatural Vermilion Red Sun Orb with soft atmospheric corona halation.
 */
function drawCrimsonSunOrb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  pal: BrutalistPalette,
  haloScale = 1.24
) {
  const [or, og, ob] = pal.orbRgb;
  ctx.save();
  // Soft atmospheric crimson-coral outer halation glow bleeding gently into the teal sky
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.92, cx, cy, radius * haloScale);
  halo.addColorStop(0, rgbStr(or, Math.min(255, og + 45), Math.min(255, ob + 35), 0.72));
  halo.addColorStop(0.45, rgbStr(or, og + 16, ob + 12, 0.28));
  halo.addColorStop(1, rgbStr(or, og, ob, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * haloScale, 0, Math.PI * 2);
  ctx.fill();

  // Crisp vivid vermilion-red sun disc with very subtle hot center lift
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  core.addColorStop(0, rgbStr(Math.min(255, or + 12), Math.min(255, og + 26), Math.min(255, ob + 6), 1));
  core.addColorStop(0.86, pal.orb);
  core.addColorStop(1, rgbStr(Math.max(0, or - 12), og, ob, 0.98));
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draw a sagging catenary power cable between two points.
 */
function drawCatenaryCable(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  sag: number,
  width = 2.0,
  color = '#040C0E'
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 + sag, x1, y1);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a glowing red interior apartment window pane (with crisp dark muntin mullions + crimson sill bounce).
 */
function drawLitRedWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  intensity: number,
  pal: BrutalistPalette,
  skewY = 0,
  panesX = 2,
  curtainFold = true
) {
  if (intensity <= 0.02) return;
  const [or, og, ob] = pal.orbRgb;
  const a = clamp01(intensity);

  ctx.save();
  // Subtle crimson light spill around window frame / sill
  const cx = x + w * 0.5;
  const cy = y + h * 0.5 + skewY * 0.5;
  const glowR = Math.max(w, h) * 1.15;
  const g = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.2, cx, cy, glowR);
  g.addColorStop(0, rgbStr(or, og + 20, ob + 10, 0.42 * a));
  g.addColorStop(1, rgbStr(or, og, ob, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2);

  // Perspective window polygon
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + skewY);
  ctx.lineTo(x + w, y + h + skewY);
  ctx.lineTo(x, y + h);
  ctx.closePath();

  const paneGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  paneGrad.addColorStop(0, rgbStr(Math.min(255, or + 15), Math.min(255, og + 72), Math.min(255, ob + 55), a));
  paneGrad.addColorStop(0.5, rgbStr(or, og + 26, ob + 12, a));
  paneGrad.addColorStop(1, rgbStr(or * 0.82, og + 8, ob + 4, a));
  ctx.fillStyle = paneGrad;
  ctx.fill();

  ctx.clip();
  // Subtle vertical backlit curtain folds inside lit room!
  if (curtainFold) {
    ctx.fillStyle = `rgba(90, 4, 2, ${(0.22 * a).toFixed(2)})`;
    const strips = 3;
    for (let i = 0; i < strips; i++) {
      const sx = x + ((i + 0.35) / strips) * w;
      ctx.fillRect(sx, y - Math.abs(skewY), w * 0.08, h + Math.abs(skewY) * 2);
    }
  }

  // Dark silhouetted window mullions
  ctx.strokeStyle = 'rgba(8, 16, 18, 0.88)';
  ctx.lineWidth = Math.max(1.8, w * 0.055);
  for (let i = 1; i < panesX; i++) {
    const fx = i / panesX;
    const mx = x + w * fx;
    const my = y + skewY * fx;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx, my + h);
    ctx.stroke();
  }
  // Upper transom bar
  ctx.lineWidth = Math.max(1.5, h * 0.035);
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.28);
  ctx.lineTo(x + w, y + skewY + h * 0.28);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw a cold dark-teal / sky-reflective unlit brutalist window.
 */
function drawColdWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: BrutalistPalette,
  skewY = 0,
  skyReflect = 0.22,
  panesX = 2,
  frameBright = false
) {
  const [gr, gg, gb] = pal.glassRgb;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + skewY);
  ctx.lineTo(x + w, y + h + skewY);
  ctx.lineTo(x, y + h);
  ctx.closePath();

  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, rgbStr(gr * (0.28 + skyReflect * 0.9), gg * (0.34 + skyReflect * 0.9), gb * (0.36 + skyReflect * 0.9), 1));
  grad.addColorStop(0.65, rgbStr(gr * (0.14 + skyReflect * 0.45), gg * (0.18 + skyReflect * 0.48), gb * (0.20 + skyReflect * 0.5), 1));
  grad.addColorStop(1, '#040E11');
  ctx.fillStyle = grad;
  ctx.fill();

  // Outer recessed sill / light PVC frame highlight
  ctx.strokeStyle = frameBright ? rgbStr(gr * 0.9, gg * 0.98, gb * 1.0, 0.72) : 'rgba(5, 16, 19, 0.85)';
  ctx.lineWidth = frameBright ? Math.max(2.0, w * 0.06) : Math.max(1.4, w * 0.045);
  ctx.stroke();

  ctx.clip();
  ctx.strokeStyle = frameBright ? rgbStr(gr * 0.78, gg * 0.85, gb * 0.9, 0.7) : 'rgba(5, 14, 16, 0.82)';
  ctx.lineWidth = Math.max(1.5, w * 0.045);
  for (let i = 1; i < panesX; i++) {
    const fx = i / panesX;
    ctx.beginPath();
    ctx.moveTo(x + w * fx, y + skewY * fx);
    ctx.lineTo(x + w * fx, y + skewY * fx + h);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// SHOT 1 (0.000s – 2.900s): RISING RED SUN BETWEEN 4 CONVERGING BRUTALIST TOWERS
// ============================================================================
function renderShot1RisingSunCanyon(
  ctx: CanvasRenderingContext2D,
  localT: number,
  pal: BrutalistPalette,
  layers: BrutalistOrbLayerFlags
) {
  const p = clamp01(localT / T_SHOT2);

  // 1. Deep uniform cyan-teal twilight sky (#003B44)
  if (layers.twilightSkyAndGrain) {
    const sky = ctx.createLinearGradient(0, 0, 0, REF_H);
    sky.addColorStop(0, shadeHex(pal.sky, 0.94));
    sky.addColorStop(0.55, pal.sky);
    sky.addColorStop(1, shadeHex(pal.sky, 1.06));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, REF_W, REF_H);
  }

  // 2. Massive Glowing Red Sun Orb RISING smoothly upward behind the concrete canyon!
  // Verified from f0 -> f86: rises from cy=718 up to cy=488, swelling slightly r=312 -> 338
  if (layers.redOrbAndSignals) {
    const orbX = lerp(372, 354, p);
    const orbY = lerp(722, 486, p);
    const orbR = lerp(312, 338, p);
    drawCrimsonSunOrb(ctx, orbX, orbY, orbR, pal, 1.16);
  }

  // Subtle worm's-eye camera micro-drift (+1.4% scale)
  ctx.save();
  const camS = lerp(1.0, 1.018, p);
  ctx.translate(REF_W * 0.5, REF_H * 0.5);
  ctx.scale(camS, camS);
  ctx.translate(-REF_W * 0.5 + lerp(0, -6, p), -REF_H * 0.5 + lerp(0, 8, p));

  // 3. Silhouette power cables crossing between towers in front of the red sun!
  if (layers.cablesAndHardware) {
    drawCatenaryCable(ctx, 290, 412, 465, 575, 8, 1.8, '#050E10');
    drawCatenaryCable(ctx, 278, 434, 488, 540, 14, 1.4, '#050E10');
    drawCatenaryCable(ctx, 330, 320, 520, 490, 12, 1.5, '#050E10');
  }

  if (layers.brutalistConcrete) {
    // --- TOWER A (Far Top-Left Overhanging Brutalist Block) ---
    fillTexturedQuad(
      ctx,
      [
        [-20, -20],
        [145, -20],
        [20, 295],
        [-20, 260],
      ],
      '#091A1E',
      0.45
    );
    fillTexturedQuad(
      ctx,
      [
        [145, -20],
        [182, 38],
        [52, 328],
        [20, 295],
      ],
      '#132B30',
      0.5
    );
    // Crisp dark balcony notches on Top-Left Tower
    for (let i = 0; i < 6; i++) {
      const f = (i + 0.4) / 6;
      const bx = lerp(128, 30, f);
      const by = lerp(18, 280, f);
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-1.05);
      ctx.fillStyle = '#040C0E';
      ctx.fillRect(-16, -6, 32, 14);
      ctx.fillStyle = shadeHex(pal.glass, 0.52);
      ctx.fillRect(-12, -3, 18, 6);
      ctx.restore();
    }

    // --- TOWER B (Hero Lower-Left Diagonal Brutalist Slab Tower) ---
    // Right sunlit-cyan edge face + dark shadowed main body converging toward (395, 520)
    fillTexturedQuad(
      ctx,
      [
        [-30, 412],
        [140, 410],
        [392, 560],
        [12, 1310],
        [-30, 1310],
      ],
      '#08181B',
      0.5
    );
    // Steep angled upper-right facade with repeating deep concrete balconies & cyan sky glass!
    fillTexturedQuad(
      ctx,
      [
        [140, 410],
        [392, 560],
        [105, 1310],
        [-10, 1310],
      ],
      '#11282D',
      0.52
    );
    // Deep bevel edge strip catching faint sky cyan
    fillTexturedQuad(
      ctx,
      [
        [140, 410],
        [392, 560],
        [374, 586],
        [126, 434],
      ],
      '#1E4148',
      0.35
    );

    // Repeating floor slabs, recessed dark balcony bays & cold reflective windows on Tower B
    const floorsB = 13;
    for (let i = 0; i < floorsB; i++) {
      const u0 = i / floorsB;
      const u1 = (i + 0.72) / floorsB;
      const xL0 = lerp(126, -15, u0);
      const yL0 = lerp(432, 1270, u0);
      const xR0 = lerp(374, 108, u0);
      const yR0 = lerp(586, 1295, u0);

      const xL1 = lerp(126, -15, u1);
      const yL1 = lerp(432, 1270, u1);
      const xR1 = lerp(374, 108, u1);
      const yR1 = lerp(586, 1295, u1);

      // Floor balcony ledge shadow
      ctx.strokeStyle = '#040C0E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(xL0, yL0);
      ctx.lineTo(xR0, yR0);
      ctx.stroke();

      // 4 balcony windows across the tilted facade
      for (let col = 0; col < 4; col++) {
        const c0 = 0.08 + col * 0.22;
        const c1 = c0 + 0.16;
        const p0x = lerp(xL0, xR0, c0);
        const p0y = lerp(yL0, yR0, c0);
        const p1x = lerp(xL0, xR0, c1);
        const p1y = lerp(yL0, yR0, c1);
        const p2x = lerp(xL1, xR1, c1);
        const p2y = lerp(yL1, yR1, c1);
        const p3x = lerp(xL1, xR1, c0);
        const p3y = lerp(yL1, yR1, c0);

        const reflect = hash2(i * 3.1, col * 7.3) > 0.42 ? 0.62 : 0.12;
        ctx.fillStyle =
          reflect > 0.4
            ? rgbStr(pal.glassRgb[0] * 0.72, pal.glassRgb[1] * 0.82, pal.glassRgb[2] * 0.88, 0.85)
            : '#040D10';
        ctx.beginPath();
        ctx.moveTo(p0x, p0y);
        ctx.lineTo(p1x, p1y);
        ctx.lineTo(p2x, p2y);
        ctx.lineTo(p3x, p3y);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Rooftop railing + antenna mast on Tower B corner
    ctx.strokeStyle = '#051012';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(222, 458);
    ctx.lineTo(248, 398);
    ctx.moveTo(234, 418);
    ctx.lineTo(256, 424);
    ctx.moveTo(318, 514);
    ctx.lineTo(342, 476);
    ctx.stroke();

    // --- TOWER C (Massive Upper-Right Monolith Leaning Diagonally Into Canyon) ---
    fillTexturedQuad(
      ctx,
      [
        [330, 175],
        [635, -30],
        [750, -30],
        [750, 745],
        [296, 316],
      ],
      '#0A1A1D',
      0.52
    );
    // Steep underside shadow wall facing left toward the red orb
    fillTexturedQuad(
      ctx,
      [
        [296, 316],
        [750, 745],
        [750, 910],
        [456, 510],
      ],
      '#051013',
      0.4
    );
    // Vertical architectural concrete ribs & recessed narrow horizontal windows on Tower C
    for (let r = 0; r < 11; r++) {
      const f = (r + 0.5) / 11;
      const rx0 = lerp(338, 725, f);
      const ry0 = lerp(195, 585, f);
      const rx1 = rx0 + 220;
      const ry1 = ry0 - 155;
      ctx.strokeStyle = r % 2 === 0 ? '#18343A' : '#040B0D';
      ctx.lineWidth = r % 2 === 0 ? 3 : 6;
      ctx.beginPath();
      ctx.moveTo(rx0, ry0);
      ctx.lineTo(rx1, ry1);
      ctx.stroke();
    }
    // Hanging rooftop crane / vent fin silhouette sticking into the red orb
    ctx.fillStyle = '#040B0D';
    ctx.beginPath();
    ctx.moveTo(418, 464);
    ctx.lineTo(448, 505);
    ctx.lineTo(430, 522);
    ctx.lineTo(402, 480);
    ctx.closePath();
    ctx.fill();

    // --- TOWER D (Lower-Right Angled Slab Tower) ---
    fillTexturedQuad(
      ctx,
      [
        [446, 628],
        [562, 578],
        [750, 815],
        [750, 1310],
        [662, 1310],
      ],
      '#10252A',
      0.5
    );
    fillTexturedQuad(
      ctx,
      [
        [446, 628],
        [662, 1310],
        [610, 1310],
        [418, 695],
      ],
      '#061215',
      0.45
    );
    // Lit cyan-reflective balcony slits along Tower D
    for (let i = 0; i < 10; i++) {
      const f = (i + 0.4) / 10;
      const ax = lerp(468, 682, f);
      const ay = lerp(652, 1265, f);
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(-0.42);
      ctx.fillStyle = '#040B0D';
      ctx.fillRect(0, -10, 88, 22);
      if (hash2(i, 9.4) > 0.35) {
        ctx.fillStyle = rgbStr(pal.glassRgb[0] * 0.55, pal.glassRgb[1] * 0.65, pal.glassRgb[2] * 0.72, 0.72);
        ctx.fillRect(10, -6, 26, 12);
        ctx.fillRect(46, -6, 24, 12);
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

// ============================================================================
// SHOT 2 (2.900s – 6.600s): 4-ARM SOVIET STREETLAMP & 5.70s ORB ENERGY TRANSFER!
// ============================================================================
function drawPanelkaBlock(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  cols: number,
  rows: number,
  pal: BrutalistPalette,
  seed: number
) {
  fillTexturedQuad(
    ctx,
    [
      [bx, by],
      [bx + bw, by],
      [bx + bw, by + bh],
      [bx, by + bh],
    ],
    shadeHex(pal.concrete, 0.85),
    0.58
  );
  // Roof parapet trim
  ctx.fillStyle = shadeHex(pal.concrete, 1.18);
  ctx.fillRect(bx - 4, by, bw + 8, 12);
  ctx.fillStyle = '#051012';
  ctx.fillRect(bx, by + 12, bw, 8);

  // Horizontal & vertical precast concrete panel seams
  ctx.strokeStyle = 'rgba(4, 12, 14, 0.55)';
  ctx.lineWidth = 2;
  const cw = bw / cols;
  const rh = (bh - 28) / rows;
  for (let c = 1; c < cols; c++) {
    ctx.beginPath();
    ctx.moveTo(bx + c * cw, by + 16);
    ctx.lineTo(bx + c * cw, by + bh);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r++) {
    ctx.beginPath();
    ctx.moveTo(bx, by + 22 + r * rh);
    ctx.lineTo(bx + bw, by + 22 + r * rh);
    ctx.stroke();
  }

  // Windows & recessed Soviet balconies
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = bx + c * cw + cw * 0.14;
      const wy = by + 28 + r * rh + rh * 0.16;
      const ww = cw * 0.72;
      const wh = rh * 0.58;
      const isBalcony = (c + seed) % 2 === 0;
      if (isBalcony) {
        ctx.fillStyle = '#040C0E';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 10);
        // Balcony concrete parapet lower half
        ctx.fillStyle = shadeHex(pal.concrete, 0.68);
        ctx.fillRect(wx - 4, wy + wh * 0.52, ww + 8, wh * 0.52);
        // Upper window glass behind balcony
        drawColdWindow(ctx, wx + 2, wy, ww - 4, wh * 0.5, pal, 0, 0.16 + hash2(r + seed, c) * 0.25, 2, false);
      } else {
        drawColdWindow(ctx, wx, wy, ww, wh, pal, 0, 0.18 + hash2(c + seed, r) * 0.28, 2, hash2(r, c + seed) > 0.6);
      }
    }
  }
}

function renderShot2StreetlampTransfer(
  ctx: CanvasRenderingContext2D,
  localT: number,
  globalT: number,
  pal: BrutalistPalette,
  layers: BrutalistOrbLayerFlags
) {
  const dur = T_SHOT3 - T_SHOT2; // 3.70s
  const p = clamp01(localT / dur);
  // EXACT 1-frame snap at t = 5.700s (frame 171): orb disappears & all 4 streetlamps ignite!
  const transferred = globalT >= T_ORB_TRANSFER;

  // 1. Deep cyan-teal twilight sky
  if (layers.twilightSkyAndGrain) {
    const sky = ctx.createLinearGradient(0, 0, 0, REF_H);
    sky.addColorStop(0, shadeHex(pal.sky, 0.96));
    sky.addColorStop(0.65, pal.sky);
    sky.addColorStop(1, shadeHex(pal.sky, 0.82));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, REF_W, REF_H);
  }

  // Smooth crane motion matching f87 -> f197 (slight upward tilt + slow rightward pan)
  const bgShiftX = lerp(0, -18, p);
  const bgShiftY = lerp(0, 26, p);

  // 2. Massive Glowing Red Sun Orb BEHIND the top cobra-head lamp (UNTIL exact t=5.700s!)
  if (layers.redOrbAndSignals && !transferred) {
    const orbP = clamp01(localT / (T_ORB_TRANSFER - T_SHOT2));
    const orbX = lerp(356, 368, orbP);
    const orbY = lerp(338, 268, orbP);
    const orbR = lerp(192, 198, orbP);
    drawCrimsonSunOrb(ctx, orbX, orbY, orbR, pal, 1.24);
  }

  // 3. Background Twin Weathered Soviet Panelka Apartment Blocks
  if (layers.brutalistConcrete) {
    ctx.save();
    ctx.translate(bgShiftX, bgShiftY);
    drawPanelkaBlock(ctx, -35, 622, 295, 680, 4, 8, pal, 1);
    drawPanelkaBlock(ctx, 476, 650, 285, 660, 4, 7, pal, 2);
    // Subtle secondary recessed tower edge on far left
    fillTexturedQuad(
      ctx,
      [
        [260, 650],
        [292, 664],
        [292, 1300],
        [260, 1300],
      ],
      '#061215',
      0.3
    );
    ctx.restore();
  }

  // 4. Foreground Concrete 4-Arm Soviet Streetlamp Pole & Crossing Overhead Cables!
  if (layers.cablesAndHardware) {
    ctx.save();
    // Pole foreground parallax moves slightly faster rightward as camera drifts
    const poleXTop = lerp(360, 430, p);
    const poleYTop = lerp(552, 578, p);
    const poleXBot = lerp(455, 502, p);
    const poleYBot = REF_H + 30;

    // Crossing black overhead power lines radiating from the pole hub
    drawCatenaryCable(ctx, -40, 326, poleXTop - 6, poleYTop - 4, 18, 2.2, '#040C0E');
    drawCatenaryCable(ctx, -40, 420, poleXTop - 12, poleYTop + 26, 22, 1.8, '#040C0E');
    drawCatenaryCable(ctx, poleXTop + 8, poleYTop - 6, REF_W + 40, 405, 16, 2.2, '#040C0E');
    drawCatenaryCable(ctx, poleXTop + 10, poleYTop + 18, REF_W + 40, 488, 24, 1.8, '#040C0E');
    drawCatenaryCable(ctx, -40, 560, REF_W + 40, 442, 30, 1.4, '#051012');

    // Bolt-on diagonal dark metal transformer/junction box halfway down left side of pole
    const boxT = 0.42;
    const bx = lerp(poleXTop, poleXBot, boxT);
    const by = lerp(poleYTop, poleYBot, boxT);
    ctx.save();
    ctx.translate(bx - 16, by);
    ctx.rotate(-0.26);
    ctx.fillStyle = '#071417';
    ctx.fillRect(-46, -42, 46, 108);
    ctx.fillStyle = '#152E34';
    ctx.fillRect(-10, -40, 10, 104);
    ctx.restore();

    // Weathered tapered concrete pole shaft with realistic left-to-right cylindrical shading
    const poleGrad = ctx.createLinearGradient(poleXTop - 22, 0, poleXTop + 44, 0);
    poleGrad.addColorStop(0, '#09191C');
    poleGrad.addColorStop(0.45, '#2E4C52');
    poleGrad.addColorStop(0.75, '#1D373C');
    poleGrad.addColorStop(1, '#071316');
    fillTexturedQuad(
      ctx,
      [
        [poleXTop - 12, poleYTop],
        [poleXTop + 13, poleYTop],
        [poleXBot + 28, poleYBot],
        [poleXBot - 24, poleYBot],
      ],
      poleGrad,
      0.65
    );

    // Metal wire mounting collar bands around pole neck
    ctx.strokeStyle = '#040B0D';
    ctx.lineWidth = 6;
    for (const dy of [18, 138, 152]) {
      const f = dy / (poleYBot - poleYTop);
      const cx = lerp(poleXTop, poleXBot, f);
      const cy = poleYTop + dy;
      const hw = lerp(14, 24, f);
      ctx.beginPath();
      ctx.moveTo(cx - hw - 3, cy);
      ctx.lineTo(cx + hw + 3, cy + 3);
      ctx.stroke();
    }

    // Define the 4 curved tubular steel streetlamp arms & cobra heads!
    // [tipX, tipY, ctrlX, ctrlY, headAngle, headW, headH]
    const arms: Array<[number, number, number, number, number, number, number]> = [
      // TOP hero lamp (directly centered over the red orb!)
      [poleXTop - 22 + p * 36, poleYTop - 248, poleXTop - 10, poleYTop - 120, -0.05, 36, 92],
      // LEFT sweeping arm
      [poleXTop - 270, poleYTop - 18 - p * 42, poleXTop - 135, poleYTop - 10, -1.32, 34, 72],
      // RIGHT sweeping arm
      [poleXTop + 236, poleYTop - 32 + p * 12, poleXTop + 115, poleYTop - 18, 1.38, 34, 68],
      // BOTTOM-REAR foreshortened arm pointing down-left toward camera
      [poleXTop - 38, poleYTop + 165, poleXTop - 18, poleYTop + 82, 3.05, 26, 46],
    ];

    // Draw arms
    ctx.strokeStyle = '#071215';
    ctx.lineCap = 'round';
    for (const [tx, ty, cx, cy] of arms) {
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(poleXTop, poleYTop + 4);
      ctx.quadraticCurveTo(cx, cy, tx, ty);
      ctx.stroke();
      // Faint top metallic sky rim on arm
      ctx.strokeStyle = 'rgba(72, 128, 138, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#071215';
    }

    // Draw the 4 cobra-head lamp fixtures — SILHOUETTE when orb is up, FIERY GLOWING RED after t=5.700s!
    for (let i = 0; i < arms.length; i++) {
      const [tx, ty, , , ang, hw, hh] = arms[i];
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(ang);

      if (transferred && layers.redOrbAndSignals) {
        // Intense crimson lantern bloom bleeding into the twilight sky!
        const [or, og, ob] = pal.orbRgb;
        const bloomR = hh * 1.45;
        const glow = ctx.createRadialGradient(0, -hh * 0.22, 4, 0, -hh * 0.22, bloomR);
        glow.addColorStop(0, rgbStr(Math.min(255, or + 20), Math.min(255, og + 85), Math.min(255, ob + 45), 0.95));
        glow.addColorStop(0.32, rgbStr(or, og + 22, ob + 10, 0.55));
        glow.addColorStop(1, rgbStr(or, og, ob, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -hh * 0.22, bloomR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cobra-head outer dark shell
      ctx.fillStyle = '#071214';
      ctx.beginPath();
      ctx.moveTo(-hw * 0.24, hh * 0.25);
      ctx.bezierCurveTo(-hw * 0.62, -hh * 0.12, -hw * 0.54, -hh * 0.72, 0, -hh * 0.84);
      ctx.bezierCurveTo(hw * 0.54, -hh * 0.72, hw * 0.62, -hh * 0.12, hw * 0.24, hh * 0.25);
      ctx.closePath();
      ctx.fill();

      // Inner luminous red diffuser glass bulb (ignites instantaneously at 5.700s!)
      if (transferred && layers.redOrbAndSignals) {
        const [or, og, ob] = pal.orbRgb;
        // Subtle 60Hz AC flicker warmth
        const flicker = 0.94 + Math.sin(globalT * 42 + i * 2.1) * 0.06;
        const bulb = ctx.createRadialGradient(0, -hh * 0.34, 2, 0, -hh * 0.34, hh * 0.48);
        bulb.addColorStop(0, rgbStr(255, Math.round(118 * flicker), 66, 1));
        bulb.addColorStop(0.45, rgbStr(or, Math.round((og + 28) * flicker), ob + 8, 1));
        bulb.addColorStop(1, rgbStr(or * 0.65, 6, 4, 0.95));
        ctx.fillStyle = bulb;
        ctx.beginPath();
        ctx.ellipse(0, -hh * 0.34, hw * 0.38, hh * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Dark unlit glass bowl reflection
        ctx.fillStyle = '#13282C';
        ctx.beginPath();
        ctx.ellipse(0, -hh * 0.34, hw * 0.28, hh * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    ctx.restore();
  }
}

// ============================================================================
// SHOT 3 (6.600s – 9.567s): CYLINDRICAL BRUTALIST TOWER — BEAT-SYNCED RED SIGNAL!
// ============================================================================
interface WindowFlashEvent {
  start: number;
  end: number;
  ids: number[];
}

// Exact forensic beat-synced red window burst choreography measured from frames 198..286!
const SHOT3_FLASHES: WindowFlashEvent[] = [
  { start: 6.66, end: 7.14, ids: [2, 11, 16] },
  { start: 7.33, end: 7.47, ids: [3, 18] },
  { start: 7.56, end: 7.62, ids: [10, 17] },
  { start: 7.66, end: 7.78, ids: [1, 14] },
  { start: 7.89, end: 8.04, ids: [3, 12] },
  { start: 8.13, end: 8.21, ids: [11, 18] },
  { start: 8.26, end: 8.34, ids: [2, 15] },
  // Big signature multi-window red crescendo (f=254..270: 8.47s..9.00s)!
  { start: 8.46, end: 8.61, ids: [0, 3, 4, 10, 12, 17] },
  { start: 8.70, end: 8.75, ids: [1, 3, 11, 16, 18] },
  { start: 8.83, end: 9.01, ids: [0, 2, 4, 10, 13, 17] },
];

function getWindowGlowIntensity(t: number, id: number, events: WindowFlashEvent[]): number {
  let maxI = 0;
  for (const ev of events) {
    if (t >= ev.start - 0.025 && t <= ev.end + 0.04 && ev.ids.includes(id)) {
      const fadeIn = clamp01((t - (ev.start - 0.025)) / 0.03);
      const fadeOut = clamp01((ev.end + 0.04 - t) / 0.045);
      maxI = Math.max(maxI, Math.min(fadeIn, fadeOut));
    }
  }
  return maxI;
}

function renderShot3CylindricalPulse(
  ctx: CanvasRenderingContext2D,
  localT: number,
  globalT: number,
  pal: BrutalistPalette,
  layers: BrutalistOrbLayerFlags
) {
  const dur = T_SHOT4 - T_SHOT3;
  const p = clamp01(localT / dur);

  ctx.fillStyle = '#061316';
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.save();
  // Smooth crane drift downward-left matching f198 -> f286
  ctx.translate(lerp(8, -22, p), lerp(-22, 48, p));

  if (layers.brutalistConcrete) {
    // 1. Far-left dark brutalist wing
    fillTexturedQuad(
      ctx,
      [
        [-40, -80],
        [105, -80],
        [105, 1360],
        [-40, 1360],
      ],
      '#0B1C20',
      0.55
    );

    // 2. Hero Curved Cylindrical Concrete Drum Tower (x = 96 .. 356)
    const cylGrad = ctx.createLinearGradient(96, 0, 356, 0);
    cylGrad.addColorStop(0, '#08171A');
    cylGrad.addColorStop(0.28, '#234248');
    cylGrad.addColorStop(0.58, '#193338');
    cylGrad.addColorStop(0.85, '#0D2125');
    cylGrad.addColorStop(1, '#040E10');
    fillTexturedQuad(
      ctx,
      [
        [96, -80],
        [356, -80],
        [356, 1360],
        [96, 1360],
      ],
      cylGrad,
      0.6
    );
    // Horizontal cylindrical concrete floor bands
    ctx.strokeStyle = 'rgba(4, 13, 15, 0.45)';
    ctx.lineWidth = 3;
    for (let y = 40; y < 1340; y += 176) {
      ctx.beginPath();
      ctx.moveTo(96, y);
      ctx.quadraticCurveTo(226, y - 10, 356, y + 6);
      ctx.stroke();
    }

    // 3. Deep Recessed Courtyard Corner Shadow & Right Angled Block (x = 356 .. 760)
    fillTexturedQuad(
      ctx,
      [
        [356, -80],
        [595, -80],
        [595, 1360],
        [356, 1360],
      ],
      '#0F2429',
      0.55
    );
    // Deep corner ambient occlusion strip
    const ao = ctx.createLinearGradient(356, 0, 425, 0);
    ao.addColorStop(0, 'rgba(3, 10, 12, 0.85)');
    ao.addColorStop(1, 'rgba(3, 10, 12, 0)');
    ctx.fillStyle = ao;
    ctx.fillRect(356, -80, 70, 1440);

    // 4. Protruding Far-Right Curved Balcony Wing (x = 595 .. 760)
    const rightGrad = ctx.createLinearGradient(595, 0, 760, 0);
    rightGrad.addColorStop(0, '#071417');
    rightGrad.addColorStop(0.32, '#1C393F');
    rightGrad.addColorStop(1, '#0A1C20');
    fillTexturedQuad(
      ctx,
      [
        [595, -80],
        [760, -80],
        [760, 1360],
        [595, 1360],
      ],
      rightGrad,
      0.55
    );
    // Upper curved sweeping balcony cornice on far-right wing
    ctx.fillStyle = '#061316';
    ctx.beginPath();
    ctx.moveTo(595, 145);
    ctx.quadraticCurveTo(660, 225, 760, 235);
    ctx.lineTo(760, 290);
    ctx.quadraticCurveTo(655, 280, 595, 198);
    ctx.closePath();
    ctx.fill();
    // Curved cyan railing glazing above upper-right cornice
    for (let k = 0; k < 5; k++) {
      const rx = 612 + k * 28;
      const ry = 82 + k * 22;
      drawColdWindow(ctx, rx, ry, 22, 85, pal, 18, 0.58, 1, true);
    }

    // Satellite dish mounted at top of recessed block (exact detail from reference!)
    ctx.fillStyle = '#7AA9B3';
    ctx.beginPath();
    ctx.ellipse(454, 24, 24, 30, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#071417';
    ctx.beginPath();
    ctx.ellipse(459, 26, 17, 22, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // AC box mounted near bottom of cylinder tower
    ctx.fillStyle = '#132B30';
    ctx.fillRect(262, 1185, 58, 42);
    ctx.fillStyle = '#051012';
    ctx.beginPath();
    ctx.arc(282, 1206, 14, 0, Math.PI * 2);
    ctx.fill();

    // 5. VERTICAL SPINE OF 6 HERO WINDOWS ON CYLINDRICAL TOWER (IDs 0..5)
    for (let row = 0; row < 6; row++) {
      const wx = 216;
      const wy = 48 + row * 184;
      const ww = 66;
      const wh = 104;
      // Recessed concrete window reveal
      ctx.fillStyle = '#051012';
      ctx.fillRect(wx - 7, wy - 7, ww + 14, wh + 14);
      const glow = layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, row, SHOT3_FLASHES) : 0;
      if (glow > 0.02) {
        drawLitRedWindow(ctx, wx, wy, ww, wh, glow, pal, 0, 2, true);
      } else {
        drawColdWindow(ctx, wx, wy, ww, wh, pal, 0, 0.35 + (row % 2) * 0.25, 2, row >= 2);
      }
    }

    // 6. RIGHT COURTYARD BLOCK ANGLED MULTI-PANE WINDOWS (IDs 10..15)
    for (let row = 0; row < 6; row++) {
      const wx = 432;
      const wy = 110 + row * 195;
      const ww = 108;
      const wh = 98;
      const skew = -26;
      const glow = layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, 10 + row, SHOT3_FLASHES) : 0;
      if (glow > 0.02) {
        drawLitRedWindow(ctx, wx, wy, ww, wh, glow, pal, skew, 3, true);
      } else {
        drawColdWindow(ctx, wx, wy, ww, wh, pal, skew, 0.16 + hash2(row, 4.2) * 0.24, 3, false);
      }
      // Small narrow corner slit windows (IDs 16..18) on far-right recess & inner left seam
      if (row >= 1 && row <= 3) {
        const sid = 16 + (row - 1);
        const sglow = layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, sid, SHOT3_FLASHES) : 0;
        const sx = row === 2 ? 626 : 362;
        const sy = row === 2 ? 730 : 470 + (row - 1) * 195;
        if (sglow > 0.02) {
          drawLitRedWindow(ctx, sx, sy, 34, 86, sglow, pal, -12, 1, false);
        } else {
          drawColdWindow(ctx, sx, sy, 34, 86, pal, -12, 0.12, 1, false);
        }
      }
    }
  }

  ctx.restore();
}

// ============================================================================
// SHOT 4 (9.567s – 12.233s): TWIN CURVED MONOLITH TOWERS & SKY SLIT
// ============================================================================
const SHOT4_FLASHES: WindowFlashEvent[] = [
  // Opening scattered burst right on cut (f=287..289)
  { start: 9.56, end: 9.65, ids: [1, 3, 6, 8, 12, 15] },
  { start: 10.15, end: 10.25, ids: [2, 11] },
  { start: 10.72, end: 10.82, ids: [4, 14] },
  // Prolonged atmospheric single-room red flicker along left cylinder (11.55s..12.22s)
  { start: 11.55, end: 11.88, ids: [5, 13] },
  { start: 11.90, end: 12.22, ids: [3, 5] },
];

function renderShot4TwinRotunda(
  ctx: CanvasRenderingContext2D,
  localT: number,
  globalT: number,
  pal: BrutalistPalette,
  layers: BrutalistOrbLayerFlags
) {
  const dur = T_SHOT5 - T_SHOT4;
  const p = clamp01(localT / dur);

  // 1. Narrow deep-teal twilight sky slit visible at top between curved towers
  if (layers.twilightSkyAndGrain) {
    ctx.fillStyle = pal.sky;
    ctx.fillRect(0, 0, REF_W, REF_H);
  }

  ctx.save();
  // Smooth upward crane & gentle rightward shift matching f287 -> f366!
  ctx.translate(lerp(-35, 38, p), lerp(15, -18, p));
  ctx.rotate(lerp(-0.02, 0.015, p));

  if (layers.brutalistConcrete) {
    // --- CENTRAL RECESSED FLAT CONCRETE SPINE TOWER (between the two curved towers) ---
    fillTexturedQuad(
      ctx,
      [
        [240, 265],
        [445, 225],
        [445, 1340],
        [220, 1340],
      ],
      '#11272C',
      0.55
    );
    // Top sky-reflecting parapet ribbon on central tower
    fillTexturedQuad(
      ctx,
      [
        [242, 272],
        [442, 232],
        [442, 264],
        [242, 304],
      ],
      rgbStr(pal.glassRgb[0] * 0.72, pal.glassRgb[1] * 0.85, pal.glassRgb[2] * 0.92, 0.9),
      0.15
    );
    // Recessed central tower windows (IDs 8..13)
    for (let r = 0; r < 6; r++) {
      const wy = 340 + r * 148;
      for (let c = 0; c < 2; c++) {
        const wx = 278 + c * 56;
        const id = 8 + r;
        const glow = c === 0 && layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, id, SHOT4_FLASHES) : 0;
        if (glow > 0.02) {
          drawLitRedWindow(ctx, wx, wy, 36, 74, glow, pal, -6, 1, false);
        } else {
          drawColdWindow(ctx, wx, wy, 36, 74, pal, -6, 0.22 + (c * 0.14), 1, false);
        }
      }
    }

    // --- LEFT SLENDER CYLINDRICAL TOWER SOARING INTO TWILIGHT SKY ---
    const leftGrad = ctx.createLinearGradient(80, 0, 275, 0);
    leftGrad.addColorStop(0, '#071417');
    leftGrad.addColorStop(0.55, '#1D393F');
    leftGrad.addColorStop(0.88, '#2B4E55');
    leftGrad.addColorStop(1, '#0A1C20');
    fillTexturedQuad(
      ctx,
      [
        [128, 35],
        [262, 62],
        [185, 1340],
        [20, 1340],
      ],
      leftGrad,
      0.58
    );
    // Curved cylindrical dome crown cap catching sky cyan
    ctx.fillStyle = '#3B6E78';
    ctx.beginPath();
    ctx.ellipse(196, 52, 68, 22, 0.18, Math.PI, Math.PI * 2);
    ctx.fill();

    // Vertical spine of square/rectangular windows climbing the left cylinder (IDs 0..7)
    for (let r = 0; r < 8; r++) {
      const f = r / 8;
      const wx = lerp(188, 108, f);
      const wy = lerp(150, 1170, f);
      const ww = lerp(34, 52, f);
      const wh = lerp(52, 92, f);
      const glow = layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, r, SHOT4_FLASHES) : 0;
      if (glow > 0.02) {
        drawLitRedWindow(ctx, wx, wy, ww, wh, glow, pal, 6, 2, true);
      } else {
        drawColdWindow(ctx, wx, wy, ww, wh, pal, 6, 0.34 + (r % 2) * 0.24, 2, true);
      }
    }

    // Far-left dark framing concrete pier
    fillTexturedQuad(
      ctx,
      [
        [-80, -40],
        [92, -40],
        [36, 1340],
        [-80, 1340],
      ],
      '#09181B',
      0.5
    );

    // --- MASSIVE RIGHT CURVED SEMICIRCULAR ROTUNDA APARTMENT TOWER ---
    const rotGrad = ctx.createLinearGradient(378, 0, 780, 0);
    rotGrad.addColorStop(0, '#071417');
    rotGrad.addColorStop(0.24, '#224147');
    rotGrad.addColorStop(0.58, '#1A3439');
    rotGrad.addColorStop(1, '#091A1E');
    fillTexturedQuad(
      ctx,
      [
        [392, 165],
        [780, 95],
        [780, 1340],
        [378, 1340],
      ],
      rotGrad,
      0.6
    );
    // Sweeping stepped semicircular rotunda crown & continuous cyan ribbon clerestory windows!
    for (let ring = 0; ring < 3; ring++) {
      const ry = 175 + ring * 54;
      ctx.strokeStyle = ring === 1 ? '#040C0E' : '#2C525A';
      ctx.lineWidth = ring === 1 ? 14 : 9;
      ctx.beginPath();
      ctx.moveTo(390, ry + 55);
      ctx.quadraticCurveTo(545, ry - 48, 785, ry - 18);
      ctx.stroke();
    }
    // Iconic continuous cyan ribbon clerestory windows wrapping the curved rotunda!
    const segs = 9;
    for (let s = 0; s < segs; s++) {
      const u = s / segs;
      const sx = lerp(418, 765, u);
      const sy = 258 - Math.sin(u * Math.PI * 0.85) * 64;
      drawColdWindow(ctx, sx, sy, 32, 62, pal, -12 * (1 - u * 1.3), 0.72, 1, true);
    }

    // Stacked curved balcony/window bays down the monumental rotunda (IDs 14..17)
    for (let row = 0; row < 5; row++) {
      const baseY = 395 + row * 172;
      // Curved horizontal floor slab stringcourse
      ctx.strokeStyle = 'rgba(5, 16, 19, 0.72)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(382, baseY + 34);
      ctx.quadraticCurveTo(548, baseY - 22, 780, baseY + 6);
      ctx.stroke();

      for (let col = 0; col < 3; col++) {
        const u = (col + 0.35) / 3;
        const wx = lerp(422, 710, u);
        const wy = baseY + 38 - Math.sin(u * Math.PI * 0.9) * 38;
        const id = 14 + (row % 4);
        const glow = col === 0 && layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, id, SHOT4_FLASHES) : 0;
        if (glow > 0.02) {
          drawLitRedWindow(ctx, wx, wy, 72, 92, glow, pal, -14, 2, true);
        } else {
          drawColdWindow(ctx, wx, wy, 72, 92, pal, -14, 0.25 + (col === 2 ? 0.38 : 0), 2, col === 2);
        }
      }
    }
  }

  ctx.restore();
}

// ============================================================================
// SHOT 5 (12.233s – 15.600s): DIAGONAL PANELKA FACADE — BALCONIES & BLACKOUT!
// ============================================================================
// Exact forensic red window burst timing measured from frames 367..467 (plus tense 14.62s..15.60s blackout!)
const SHOT5_FLASHES: WindowFlashEvent[] = [
  { start: 12.42, end: 12.61, ids: [0, 2, 11, 20] },
  { start: 12.79, end: 13.04, ids: [1, 10, 12, 21] },
  { start: 13.32, end: 13.42, ids: [0, 3, 12, 20, 22] },
  // Strong climax pulse (13.86s..14.21s)
  { start: 13.86, end: 14.21, ids: [1, 2, 10, 11, 13, 21, 22] },
  { start: 14.35, end: 14.40, ids: [0, 12, 20] },
  { start: 14.46, end: 14.61, ids: [1, 3, 11, 21] },
  // Deliberate 1.0s blackout (14.62s .. 15.60s) before Traffic Light Finale!
];

function renderShot5DiagonalPanelka(
  ctx: CanvasRenderingContext2D,
  localT: number,
  globalT: number,
  pal: BrutalistPalette,
  layers: BrutalistOrbLayerFlags
) {
  const dur = T_SHOT6 - T_SHOT5; // 3.367s
  const p = clamp01(localT / dur);

  ctx.fillStyle = '#071417';
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.save();
  // Smooth slow diagonal camera drift + 4% push-in matching f367 -> f467!
  const sc = lerp(1.0, 1.045, p);
  ctx.translate(REF_W * 0.5 + lerp(24, -26, p), REF_H * 0.5 + lerp(-22, 28, p));
  ctx.scale(sc, sc);
  ctx.translate(-REF_W * 0.5, -REF_H * 0.5);

  if (layers.brutalistConcrete) {
    // --- 1. LEFT BACKGROUND WING (x = -40 .. 195) ---
    fillTexturedQuad(
      ctx,
      [
        [-50, -60],
        [205, -60],
        [205, 1340],
        [-50, 1340],
      ],
      '#10262B',
      0.6
    );
    // Left wing windows (IDs 0..3)
    for (let r = 0; r < 5; r++) {
      const wy = 65 + r * 238;
      const glow = layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, r % 4, SHOT5_FLASHES) : 0;
      if (glow > 0.02) {
        drawLitRedWindow(ctx, 2, wy, 124, 96, glow, pal, 10, 3, true);
      } else {
        drawColdWindow(ctx, 2, wy, 124, 96, pal, 10, 0.2, 3, false);
      }
      // Subtle concrete seam
      ctx.strokeStyle = 'rgba(4, 12, 14, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-50, wy + 150);
      ctx.lineTo(205, wy + 162);
      ctx.stroke();
    }

    // --- 2. HERO PROTRUDING PRECAST CONCRETE PANELKA CORNER TOWER (x = 185 .. 575) ---
    // Left angled loggia-balcony face (x = 185 .. 405, angling sharply upward-right!)
    fillTexturedQuad(
      ctx,
      [
        [185, -80],
        [408, -80],
        [408, 1340],
        [185, 1340],
      ],
      '#1A363C',
      0.66
    );
    // Right shaded side precast panel wall (x = 408 .. 575, covered in distinctive square concrete grid seams!)
    fillTexturedQuad(
      ctx,
      [
        [408, -80],
        [580, -80],
        [580, 1340],
        [408, 1340],
      ],
      '#12292E',
      0.68
    );
    // Crisp dark architectural shadow edge separating left & right walls of the protruding corner
    ctx.strokeStyle = '#040C0E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(408, -80);
    ctx.lineTo(408, 1340);
    ctx.stroke();

    // Precast concrete slab joint grid lines on the hero right wall (authentic Soviet panelka signature!)
    ctx.strokeStyle = 'rgba(4, 13, 15, 0.72)';
    ctx.lineWidth = 2.6;
    for (let y = -40; y < 1340; y += 220) {
      ctx.beginPath();
      ctx.moveTo(185, y + 72);
      ctx.lineTo(408, y);
      ctx.lineTo(580, y + 66);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(494, -80);
    ctx.lineTo(494, 1340);
    ctx.stroke();

    // 5 stacked balconies + cold glazed loggias + hanging laundry + AC units on Hero Face (IDs 10..14)
    for (let r = 0; r < 5; r++) {
      const baseY = 38 + r * 226;
      const skew = -66;
      const isOpenDarkBalcony = r === 1 || r === 3;

      // Deep balcony alcove recess
      ctx.fillStyle = '#050F12';
      ctx.beginPath();
      ctx.moveTo(212, baseY + 56);
      ctx.lineTo(392, baseY + 56 + skew);
      ctx.lineTo(392, baseY + 184 + skew);
      ctx.lineTo(212, baseY + 184);
      ctx.closePath();
      ctx.fill();

      // Side vertical narrow stair window on left edge of balcony (ID 10+r)
      const glow = layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, 10 + (r % 4), SHOT5_FLASHES) : 0;
      if (isOpenDarkBalcony) {
        // Open dark balcony with hanging clothes silhouettes!
        if (glow > 0.02) {
          drawLitRedWindow(ctx, 224, baseY + 64, 52, 86, glow, pal, -18, 1, false);
        }
        // Hanging laundry clothes silhouettes on balcony clothesline
        ctx.fillStyle = r === 1 ? '#5E8A94' : '#09171A';
        ctx.beginPath();
        ctx.moveTo(250, baseY + 46);
        ctx.lineTo(286, baseY + 34);
        ctx.lineTo(292, baseY + 98);
        ctx.lineTo(246, baseY + 106);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = r === 1 ? '#365861' : '#12292E';
        ctx.beginPath();
        ctx.moveTo(294, baseY + 32);
        ctx.lineTo(324, baseY + 22);
        ctx.lineTo(328, baseY + 84);
        ctx.lineTo(290, baseY + 92);
        ctx.closePath();
        ctx.fill();
      } else {
        // Glazed balcony windows catching bright cold sky cyan OR glowing crimson-red interior!
        if (glow > 0.02) {
          drawLitRedWindow(ctx, 256, baseY + 42, 130, 108, glow, pal, -48, 3, true);
        } else {
          drawColdWindow(ctx, 256, baseY + 42, 130, 108, pal, -48, 0.72, 3, true);
        }
      }

      // Small adjacent room window on far-left of hero tower
      if (glow > 0.02 && r % 2 === 0) {
        drawLitRedWindow(ctx, 198, baseY + 86, 40, 82, glow, pal, -14, 1, false);
      } else {
        drawColdWindow(ctx, 198, baseY + 86, 40, 82, pal, -14, 0.45, 1, true);
      }

      // White-teal AC compressor box bolted under balcony parapet
      if (r === 1 || r === 3 || r === 4) {
        ctx.fillStyle = '#4B7D87';
        ctx.fillRect(210, baseY + 186, 34, 24);
        ctx.fillStyle = '#071417';
        ctx.beginPath();
        ctx.arc(222, baseY + 198, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // --- 3. RIGHT RECESSED WING (x = 580 .. 760, glowing red windows IDs 20..22!) ---
    fillTexturedQuad(
      ctx,
      [
        [580, -80],
        [760, -80],
        [760, 1340],
        [580, 1340],
      ],
      '#0B1E22',
      0.55
    );
    for (let r = 0; r < 5; r++) {
      const wy = 48 + r * 238;
      const glow = layers.redOrbAndSignals ? getWindowGlowIntensity(globalT, 20 + (r % 3), SHOT5_FLASHES) : 0;
      if (glow > 0.02) {
        drawLitRedWindow(ctx, 608, wy, 74, 106, glow, pal, -26, 2, true);
      } else {
        drawColdWindow(ctx, 608, wy, 74, 106, pal, -26, 0.14, 2, false);
      }
    }
  }

  ctx.restore();
}

// ============================================================================
// SHOT 6 (15.600s – 16.900s): HANGING TRAFFIC LIGHT & WAYWELL "W" MONOGRAM FINALE!
// ============================================================================
/**
 * Draw the crisp black double-chevron Waywell "W" monogram inside a glowing red traffic lens
 * (or any custom monogram letter from Inspector!).
 */
function drawTrafficMonogram(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  letter: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.12);

  const ch = (letter || 'W').trim().toUpperCase();
  if (ch === 'W') {
    // Exact double-line nested geometric "W" emblem matching traffic_seq.png!
    ctx.strokeStyle = '#190302';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer W path
    ctx.lineWidth = r * 0.12;
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, -r * 0.24);
    ctx.lineTo(-r * 0.28, r * 0.36);
    ctx.lineTo(0, -r * 0.14);
    ctx.lineTo(r * 0.28, r * 0.36);
    ctx.lineTo(r * 0.56, -r * 0.24);
    ctx.stroke();

    // Inner nested parallel W path (creating the unmistakable double-stroke Waywell icon!)
    ctx.lineWidth = r * 0.085;
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, -r * 0.28);
    ctx.lineTo(-r * 0.24, r * 0.08);
    ctx.lineTo(0, -r * 0.34);
    ctx.lineTo(r * 0.24, r * 0.08);
    ctx.lineTo(r * 0.38, -r * 0.28);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#190302';
    ctx.font = `900 ${Math.round(r * 1.15)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch.slice(0, 2), 0, 2);
  }
  ctx.restore();
}

function renderShot6TrafficLightFinale(
  ctx: CanvasRenderingContext2D,
  localT: number,
  globalT: number,
  pal: BrutalistPalette,
  layers: BrutalistOrbLayerFlags,
  monogramLetter: string
) {
  const dur = BRUTALIST_ORB_DURATION - T_SHOT6; // 1.30s
  const p = clamp01(localT / dur);

  // Exact forensic 4-state signal cadence verified from traffic_seq.png:
  //   15.600s – 16.167s -> TOP ON                 [1, 0, 0]
  //   16.167s – 16.533s -> TOP + MID ON           [1, 1, 0]
  //   16.533s – 16.700s -> ALL THREE ON           [1, 1, 1]
  //   16.700s – 16.900s -> TOP + BOT ON (MID OFF) [1, 0, 1]
  const topOn = true;
  const midOn = globalT >= 16.167 && globalT < 16.7;
  const botOn = globalT >= 16.533;
  const lensStates = [topOn, midOn, botOn];

  ctx.save();
  // Subtle handheld push-in (+3.5%) & slight drift matching f468 -> f506
  const sc = lerp(1.0, 1.036, p);
  ctx.translate(REF_W * 0.5 + lerp(-6, 8, p), REF_H * 0.5 + lerp(4, -6, p));
  ctx.scale(sc, sc);
  ctx.translate(-REF_W * 0.5, -REF_H * 0.5);

  // 1. Coarse Pebbled Teal-Grey Brutalist Concrete Backdrop Wall (#275057 / #234A4F)
  if (layers.brutalistConcrete) {
    const wallTex = getPebbledWallCanvas();
    if (wallTex) {
      const pat = ctx.createPattern(wallTex, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(-40, -40, REF_W + 80, REF_H + 80);
      }
    } else {
      ctx.fillStyle = '#275057';
      ctx.fillRect(-40, -40, REF_W + 80, REF_H + 80);
    }
    // Subtle dark-teal concrete tonal gradient (lighter upper-left, deeper lower-right)
    const wallShade = ctx.createLinearGradient(0, 0, REF_W, REF_H);
    wallShade.addColorStop(0, 'rgba(38, 86, 94, 0.22)');
    wallShade.addColorStop(0.55, 'rgba(18, 44, 48, 0.16)');
    wallShade.addColorStop(1, 'rgba(5, 18, 22, 0.42)');
    ctx.fillStyle = wallShade;
    ctx.fillRect(-40, -40, REF_W + 80, REF_H + 80);

    // Subtle diagonal precast concrete panel joint seams across backdrop
    ctx.strokeStyle = 'rgba(7, 22, 26, 0.44)';
    ctx.lineWidth = 3.5;
    for (let y = 140; y < 1200; y += 360) {
      ctx.beginPath();
      ctx.moveTo(-40, y);
      ctx.lineTo(REF_W + 40, y - 48);
      ctx.stroke();
    }
  }

  // 2. Background Sagging Overhead Power Cables (behind traffic light)
  const wind = Math.sin(globalT * 2.4) * 3.5;
  if (layers.cablesAndHardware) {
    const backCables: Array<[number, number, number, number, number, number]> = [
      [-30, 505, 750, 440, 14 + wind, 3.2],
      [-30, 560, 750, 492, 22 - wind, 2.4],
      [-30, 622, 750, 568, 18 + wind, 3.5],
      [-30, 675, 750, 640, 26 + wind, 2.0],
      [-30, 756, 750, 885, 24 - wind, 3.4],
      [-30, 792, 750, 962, 32 + wind, 2.2],
    ];
    for (const [x0, y0, x1, y1, sag, w] of backCables) {
      drawCatenaryCable(ctx, x0, y0, x1, y1, sag, w, '#051012');
    }

    // 3. Horizontal Steel Mounting Bracket Arm & Back Signal Plate (from left edge)
    ctx.strokeStyle = '#071215';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-30, 755);
    ctx.lineTo(372, 684);
    ctx.stroke();
    ctx.strokeStyle = '#1E3C42';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-30, 749);
    ctx.lineTo(372, 678);
    ctx.stroke();

    // Small rectangular steel directional sign backplate mounted on arm
    ctx.save();
    ctx.translate(226, 706);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#122A2F';
    ctx.fillRect(-44, -68, 88, 136);
    ctx.strokeStyle = '#050F12';
    ctx.lineWidth = 4;
    ctx.strokeRect(-44, -68, 88, 136);
    // Mounting bolt dots
    ctx.fillStyle = '#050F12';
    for (const bx of [-22, 0, 22]) {
      ctx.beginPath();
      ctx.arc(bx, -36, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. TWO-SIDED BLACK URBAN TRAFFIC LIGHT HOUSING (Centered around x=356, y=628)
    const tx = 354;
    const ty = 486;

    // Right-hand perpendicular side traffic head (3 dark side visors in silhouette)
    ctx.save();
    ctx.translate(tx + 96, ty + 18);
    ctx.rotate(0.03);
    ctx.fillStyle = '#050E10';
    ctx.fillRect(0, 0, 62, 266);
    for (let i = 0; i < 3; i++) {
      const vy = 22 + i * 82;
      ctx.beginPath();
      ctx.moveTo(60, vy);
      ctx.lineTo(106, vy + 10);
      ctx.lineTo(86, vy + 46);
      ctx.lineTo(60, vy + 58);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Vertical dark steel pole spine behind main housing
    ctx.fillStyle = '#0B1D21';
    ctx.fillRect(tx + 54, ty - 6, 22, 306);
    ctx.fillStyle = '#1E3C42';
    ctx.fillRect(tx + 56, ty - 6, 5, 306);

    // Main Front Traffic Light Box (angled slightly with perspective)
    ctx.save();
    ctx.fillStyle = '#061113';
    ctx.beginPath();
    ctx.roundRect(tx - 58, ty - 8, 118, 296, 10);
    ctx.fill();
    ctx.strokeStyle = '#163137';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 5. THREE HOODED CIRCULAR LENSES (TOP, MIDDLE, BOTTOM)
    const [or, og, ob] = pal.orbRgb;
    for (let i = 0; i < 3; i++) {
      const lx = tx - 2;
      const ly = ty + 48 + i * 92;
      const lr = 36;
      const isLit = lensStates[i] && layers.redOrbAndSignals;

      // Ambient red light spill onto concrete wall & housing when lit!
      if (isLit) {
        const spill = ctx.createRadialGradient(lx, ly, lr * 0.4, lx, ly, lr * 2.5);
        spill.addColorStop(0, rgbStr(or, og + 26, ob + 14, 0.42));
        spill.addColorStop(0.5, rgbStr(or, og + 10, ob + 4, 0.14));
        spill.addColorStop(1, rgbStr(or, og, ob, 0));
        ctx.fillStyle = spill;
        ctx.beginPath();
        ctx.arc(lx, ly, lr * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hooded visor outer shadow cup (protruding left-upward over lens!)
      ctx.save();
      ctx.fillStyle = '#03090A';
      ctx.beginPath();
      ctx.ellipse(lx - 14, ly - 10, lr * 1.18, lr * 1.08, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Inner underside of visor hood catching fiery crimson bounce light when lens is ON!
      if (isLit) {
        const hoodBounce = ctx.createRadialGradient(lx - 6, ly - 6, lr * 0.6, lx - 16, ly - 14, lr * 1.25);
        hoodBounce.addColorStop(0, rgbStr(or, og + 20, ob + 10, 0.92));
        hoodBounce.addColorStop(0.65, rgbStr(or * 0.58, 6, 4, 0.85));
        hoodBounce.addColorStop(1, '#040B0D');
        ctx.fillStyle = hoodBounce;
        ctx.beginPath();
        ctx.ellipse(lx - 12, ly - 8, lr * 1.06, lr * 0.98, -0.35, Math.PI * 0.85, Math.PI * 2.15);
        ctx.fill();
      }
      ctx.restore();

      // Circular Fresnel Lens Disc
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.clip();

      if (isLit) {
        // Luminous coral-red fresnel lens with bright frosted incandescent core!
        const lensGrad = ctx.createRadialGradient(lx + 4, ly + 4, 3, lx, ly, lr);
        lensGrad.addColorStop(0, rgbStr(255, 168, 134, 1));
        lensGrad.addColorStop(0.45, rgbStr(255, 68, 44, 1));
        lensGrad.addColorStop(0.82, rgbStr(or, og + 14, ob + 8, 1));
        lensGrad.addColorStop(1, rgbStr(or * 0.55, 8, 6, 1));
        ctx.fillStyle = lensGrad;
        ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);

        // Subtle circular fresnel glass texture rings
        ctx.strokeStyle = 'rgba(255, 220, 200, 0.22)';
        ctx.lineWidth = 1.4;
        for (const rr of [11, 20, 29]) {
          ctx.beginPath();
          ctx.arc(lx, ly, rr, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Crisp etched double-chevron "W" monogram inside glowing lens!
        drawTrafficMonogram(ctx, lx + 2, ly + 2, lr, monogramLetter);
      } else {
        // Dark unlit glass lens
        const darkGrad = ctx.createRadialGradient(lx + 6, ly + 6, 4, lx, ly, lr);
        darkGrad.addColorStop(0, '#102024');
        darkGrad.addColorStop(1, '#03090B');
        ctx.fillStyle = darkGrad;
        ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      }

      // Subtle dark crescent visor shadow cast across upper-left arc of lens
      ctx.strokeStyle = 'rgba(4, 9, 11, 0.72)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(lx - 4, ly - 5, lr + 1, Math.PI * 0.9, Math.PI * 1.95);
      ctx.stroke();

      ctx.restore();
    }
    ctx.restore();

    // 6. Foreground Heavy Power Cable Bundle Crossing Bottom & Directly Across Top Lens!
    drawCatenaryCable(ctx, -30, 588, 750, 524, 12 + wind * 0.5, 2.2, '#040B0D');
    // Dense iconic cable bundle sweeping horizontally across the bottom 18% of Shot 6!
    const bottomBundle: Array<[number, number, number, number, number, number]> = [
      [-30, 1082, 750, 1094, 10, 4.2],
      [-30, 1102, 750, 1110, 8, 3.0],
      [-30, 1126, 750, 1138, 12, 5.0],
      [-30, 1148, 750, 1152, 6, 2.4],
      [-30, 1172, 750, 1184, 14, 3.8],
      [-30, 1196, 750, 1192, 9, 2.6],
      [-30, 1222, 750, 1236, 11, 4.4],
      [-30, 1248, 750, 1244, 7, 3.0],
    ];
    for (const [x0, y0, x1, y1, sag, w] of bottomBundle) {
      drawCatenaryCable(ctx, x0, y0, x1, y1, sag, w, '#040C0E');
    }
  }

  ctx.restore();
}

// ============================================================================
// MAIN FRAME RENDERER — Study 53: Waywell Brutalist Red Orb / Urban Signal
// ============================================================================
export function renderBrutalistOrbFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  layers: BrutalistOrbLayerFlags = DEFAULT_BRUTALIST_ORB_LAYERS,
  copy: BrutalistOrbCustomCopy = DEFAULT_BRUTALIST_ORB_COPY
): void {
  const t =
    ((time % BRUTALIST_ORB_DURATION) + BRUTALIST_ORB_DURATION) %
    BRUTALIST_ORB_DURATION;

  const pal: BrutalistPalette = {
    sky: copy.skyTealHex || '#003B44',
    orb: copy.crimsonOrbHex || '#FA0800',
    orbRgb: hexToRgb(copy.crimsonOrbHex || '#FA0800'),
    concrete: copy.concreteHex || '#183439',
    concreteRgb: hexToRgb(copy.concreteHex || '#183439'),
    glass: copy.glassCyanHex || '#4F9AA8',
    glassRgb: hexToRgb(copy.glassCyanHex || '#4F9AA8'),
  };

  // Letterbox/pillarbox in deep twilight noir
  ctx.save();
  ctx.fillStyle = '#030B0D';
  ctx.fillRect(0, 0, width, height);

  // Uniform 9:16 fit (720×1280 native)
  const fitScale = Math.min(width / REF_W, height / REF_H);
  const stageW = REF_W * fitScale;
  const stageH = REF_H * fitScale;
  const offX = (width - stageW) * 0.5;
  const offY = (height - stageH) * 0.5;

  ctx.translate(offX, offY);
  ctx.scale(fitScale, fitScale);

  // Strict 9:16 cinema frame clip
  ctx.beginPath();
  ctx.rect(0, 0, REF_W, REF_H);
  ctx.clip();

  // Dispatch exact 6-shot edit (zero dissolves — razor-sharp beat-synced film cuts!)
  if (t < T_SHOT2) {
    renderShot1RisingSunCanyon(ctx, t, pal, layers);
  } else if (t < T_SHOT3) {
    renderShot2StreetlampTransfer(ctx, t - T_SHOT2, t, pal, layers);
  } else if (t < T_SHOT4) {
    renderShot3CylindricalPulse(ctx, t - T_SHOT3, t, pal, layers);
  } else if (t < T_SHOT5) {
    renderShot4TwinRotunda(ctx, t - T_SHOT4, t, pal, layers);
  } else if (t < T_SHOT6) {
    renderShot5DiagonalPanelka(ctx, t - T_SHOT5, t, pal, layers);
  } else {
    renderShot6TrafficLightFinale(
      ctx,
      t - T_SHOT6,
      t,
      pal,
      layers,
      copy.monogramLetter || 'W'
    );
  }

  // Subtle photographic film grain + cool cyan-noir cinematic vignette
  if (layers.twilightSkyAndGrain) {
    const grain = getFilmGrainCanvas();
    if (grain) {
      ctx.save();
      const pat = ctx.createPattern(grain, 'repeat');
      if (pat) {
        const jx = Math.floor(hash2(Math.floor(t * 24), 1.7) * 90);
        const jy = Math.floor(hash2(Math.floor(t * 24), 5.3) * 90);
        ctx.translate(-jx, -jy);
        ctx.fillStyle = pat;
        ctx.fillRect(jx, jy, REF_W, REF_H);
      }
      ctx.restore();
    }

    const vig = ctx.createRadialGradient(
      REF_W * 0.5,
      REF_H * 0.48,
      REF_W * 0.32,
      REF_W * 0.5,
      REF_H * 0.5,
      REF_H * 0.68
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 10, 12, 0.44)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, REF_W, REF_H);
  }

  // Persistent subtle bottom-left condensed editorial credit watermark ("Waywell / Nina Nayko")
  if (layers.creditWatermark) {
    const l1 = copy.creditLine1 ?? 'Waywell';
    const l2 = copy.creditLine2 ?? 'Nina Nayko';
    if (l1 || l2) {
      ctx.save();
      ctx.fillStyle = 'rgba(72, 128, 138, 0.44)';
      ctx.font = '600 32px "Oswald", "Arial Narrow", "Inter", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.scale(0.76, 1.0);
      if (l1) ctx.fillText(l1, 42, 1184);
      if (l2) ctx.fillText(l2, 42, 1226);
      ctx.restore();
    }
  }

  ctx.restore();
}
