import {
  ANY_CASE_DURATION,
  ANY_CASE_FPS,
  AnyCaseCustomCopy,
  AnyCaseLayerFlags,
  DEFAULT_ANY_CASE_COPY,
  DEFAULT_ANY_CASE_LAYERS,
} from './anyCaseTimeline';

const DESIGN_W = 720;
const DESIGN_H = 1280;
const CX = 360;
const CY = 640;

type CoolIconKind = 'photo' | 'eye' | 'magnifier' | 'wave' | 'sparkle' | 'music';
type WarmIconKind = 'flower' | 'flame' | 'heart' | 'speech' | 'dots' | 'diamond';
type AnyIconKind = CoolIconKind | WarmIconKind | 'arrow';

const COOL_RING_ICONS: CoolIconKind[] = [
  'photo',
  'eye',
  'magnifier',
  'wave',
  'sparkle',
  'music',
];

const WARM_RING_ICONS: WarmIconKind[] = [
  'flower',
  'flame',
  'heart',
  'speech',
  'dots',
  'diamond',
];

// Reusable offscreen buffers for crisp zero-allocation 60fps shading
let tileCanvas: HTMLCanvasElement | null = null;
let tileCtx: CanvasRenderingContext2D | null = null;
let glowCanvas: HTMLCanvasElement | null = null;
let glowCtx: CanvasRenderingContext2D | null = null;
let ghostCanvas: HTMLCanvasElement | null = null;
let ghostCtx: CanvasRenderingContext2D | null = null;
let cachedGhostPhrase = '';

function ensureOffscreenCanvases() {
  if (typeof document === 'undefined') return;
  if (!tileCanvas) {
    tileCanvas = document.createElement('canvas');
    tileCanvas.width = 420;
    tileCanvas.height = 420;
    tileCtx = tileCanvas.getContext('2d');
  }
  if (!glowCanvas) {
    glowCanvas = document.createElement('canvas');
    glowCanvas.width = 420;
    glowCanvas.height = 420;
    glowCtx = glowCanvas.getContext('2d');
  }
  if (!ghostCanvas) {
    ghostCanvas = document.createElement('canvas');
    ghostCanvas.width = 720;
    ghostCanvas.height = 600;
    ghostCtx = ghostCanvas.getContext('2d');
  }
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeOutExpo(t: number): number {
  const u = clamp01(t);
  return u >= 1 ? 1 : 1 - Math.pow(2, -9 * u);
}

function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function easeInOutQuart(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2;
}

/**
 * Continuous-curvature Apple/AE squircle path centered at (0, 0).
 */
function traceSquircle(ctx: CanvasRenderingContext2D, size: number, radiusRatio = 0.245) {
  const half = size * 0.5;
  const r = size * radiusRatio;
  const k = r * 0.58; // smooth superellipse handle factor
  ctx.beginPath();
  ctx.moveTo(-half + r, -half);
  ctx.lineTo(half - r, -half);
  ctx.bezierCurveTo(half - r + k, -half, half, -half + r - k, half, -half + r);
  ctx.lineTo(half, half - r);
  ctx.bezierCurveTo(half, half - r + k, half - r + k, half, half - r, half);
  ctx.lineTo(-half + r, half);
  ctx.bezierCurveTo(-half + r - k, half, -half, half - r + k, -half, half - r);
  ctx.lineTo(-half, -half + r);
  ctx.bezierCurveTo(-half, -half + r - k, -half + r - k, -half, -half + r, -half);
  ctx.closePath();
}

function createRimConicGradient(
  ctx: CanvasRenderingContext2D,
  palette: 'cool' | 'warm',
  rimAngle: number
): CanvasGradient {
  const g = ctx.createConicGradient(rimAngle, 0, 0);
  if (palette === 'cool') {
    // Lobe A: Electric Cobalt Blue | Dark Gap | Lobe B: Electric Magenta -> Pearl White | Dark Gap
    g.addColorStop(0.0, 'rgba(0, 72, 255, 0.98)');
    g.addColorStop(0.11, 'rgba(22, 128, 255, 1)');
    g.addColorStop(0.22, 'rgba(0, 52, 210, 0.78)');
    g.addColorStop(0.31, 'rgba(0, 0, 0, 0)');
    g.addColorStop(0.41, 'rgba(0, 0, 0, 0)');
    g.addColorStop(0.5, 'rgba(138, 36, 208, 0.94)');
    g.addColorStop(0.62, 'rgba(202, 118, 236, 0.98)');
    g.addColorStop(0.73, 'rgba(255, 248, 255, 1)');
    g.addColorStop(0.83, 'rgba(245, 242, 252, 0.72)');
    g.addColorStop(0.91, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1.0, 'rgba(0, 72, 255, 0.98)');
  } else {
    // Warm Ring: Molten Amber-Gold | Dark Gap | Ice Lilac-Violet -> Pearl | Dark Gap
    g.addColorStop(0.0, 'rgba(255, 108, 12, 0.94)');
    g.addColorStop(0.12, 'rgba(255, 195, 45, 1)');
    g.addColorStop(0.24, 'rgba(210, 88, 18, 0.82)');
    g.addColorStop(0.33, 'rgba(0, 0, 0, 0)');
    g.addColorStop(0.42, 'rgba(0, 0, 0, 0)');
    g.addColorStop(0.52, 'rgba(116, 76, 208, 0.92)');
    g.addColorStop(0.64, 'rgba(191, 151, 255, 1)');
    g.addColorStop(0.75, 'rgba(238, 224, 255, 0.96)');
    g.addColorStop(0.84, 'rgba(118, 86, 178, 0.55)');
    g.addColorStop(0.92, 'rgba(0, 0, 0, 0)');
    g.addColorStop(1.0, 'rgba(255, 108, 12, 0.94)');
  }
  return g;
}

/**
 * Draws the 12 bespoke procedural icons + the 3D liquid-silver glass ↑ arrow
 * inside a local tile coordinate frame centered at (0, 0) with nominal unit size `s`.
 */
function drawIconContent(
  ctx: CanvasRenderingContext2D,
  kind: AnyIconKind,
  s: number,
  t: number,
  frame: number
) {
  ctx.save();

  if (kind === 'photo') {
    // Landscape/Photo Icon: Bright white -> neon mint-green -> cyan -> cobalt diagonal sky
    // with jet-black negative-space cutouts for the sun and two overlapping hills.
    const box = s * 0.52;
    const half = box * 0.5;
    const r = box * 0.22;
    const sunShiftX = Math.sin(t * 2.4) * (box * 0.035);
    const sunShiftY = Math.cos(t * 2.1) * (box * 0.025);

    ctx.save();
    traceSquircle(ctx, box, 0.24);
    ctx.clip();

    // Glowing diagonal multi-stop sky
    const g = ctx.createLinearGradient(-half, -half, half, half);
    g.addColorStop(0.0, '#FDFFFC');
    g.addColorStop(0.28, '#B8FFD4');
    g.addColorStop(0.52, '#3CF88C');
    g.addColorStop(0.76, '#02C4EC');
    g.addColorStop(1.0, '#1B68E8');
    ctx.fillStyle = g;
    ctx.fillRect(-half, -half, box, box);

    // Subtle secondary top-right emerald highlight
    const g2 = ctx.createRadialGradient(half * 0.4, -half * 0.5, 4, half * 0.35, -half * 0.45, box * 0.65);
    g2.addColorStop(0, 'rgba(98, 255, 152, 0.85)');
    g2.addColorStop(1, 'rgba(2, 196, 236, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(-half, -half, box, box);

    // Cutout 1: Dark Sun circle (top-right)
    ctx.fillStyle = '#020408';
    ctx.beginPath();
    ctx.arc(half * 0.34 + sunShiftX, -half * 0.24 + sunShiftY, box * 0.165, 0, Math.PI * 2);
    ctx.fill();

    // Cutout 2: Left large hill & right smaller hill with thin glowing neon gap between them
    const hillLift = Math.sin(t * 2.0 + 0.6) * (box * 0.02);
    // Right smaller hill
    ctx.beginPath();
    ctx.arc(half * 0.42, half * 0.85 + hillLift, box * 0.42, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#020408';
    ctx.fill();

    // Glowing gap stroke around left large hill
    ctx.beginPath();
    ctx.arc(-half * 0.36, half * 0.96 - hillLift, box * 0.56, Math.PI * 1.05, Math.PI * 1.98);
    ctx.lineWidth = box * 0.065;
    ctx.strokeStyle = '#1ED8F0';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-half * 0.36, half * 0.96 - hillLift, box * 0.53, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#020408';
    ctx.fill();

    // Inner bright frame border so the hills stay cleanly framed
    traceSquircle(ctx, box - box * 0.055, 0.22);
    ctx.lineWidth = box * 0.055;
    const fg = ctx.createLinearGradient(-half, -half, half, half);
    fg.addColorStop(0, '#E8FFF6');
    fg.addColorStop(0.5, '#52FA9C');
    fg.addColorStop(1, '#12B8FF');
    ctx.strokeStyle = fg;
    ctx.stroke();

    ctx.restore();
    void r;
  } else if (kind === 'eye') {
    // Pointed almond eye with glowing white -> ice-mint -> electric cyan gradient,
    // jet-black pupil + crisp white specular catchlight dot, gentle blink & look-around.
    const w = s * 0.64;
    const blinkCycle = Math.sin(t * 3.1 + 0.4);
    const blinkSquash = blinkCycle > 0.92 ? 1 - ((blinkCycle - 0.92) / 0.08) * 0.55 : 1;
    const h = s * 0.38 * blinkSquash;
    const lookX = Math.sin(t * 2.2) * (w * 0.08) - w * 0.05;
    const lookY = Math.cos(t * 1.7) * (h * 0.05) + h * 0.06;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.quadraticCurveTo(0, -h * 0.98, w * 0.5, 0);
    ctx.quadraticCurveTo(0, h * 0.98, -w * 0.5, 0);
    ctx.closePath();

    const g = ctx.createLinearGradient(-w * 0.42, -h * 0.3, w * 0.46, h * 0.25);
    g.addColorStop(0.0, '#FCFFFF');
    g.addColorStop(0.32, '#EAF8F4');
    g.addColorStop(0.68, '#5CEEFF');
    g.addColorStop(1.0, '#0BC8FF');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(11, 241, 255, 0.45)';
    ctx.shadowBlur = s * 0.06;
    ctx.fill();

    ctx.clip();
    ctx.shadowBlur = 0;

    // Subtle deep cobalt shadow on far-right tip
    const tipG = ctx.createRadialGradient(w * 0.45, h * 0.1, 2, w * 0.42, h * 0.08, w * 0.34);
    tipG.addColorStop(0, 'rgba(11, 90, 220, 0.35)');
    tipG.addColorStop(1, 'rgba(11, 90, 220, 0)');
    ctx.fillStyle = tipG;
    ctx.fillRect(-w, -h, w * 2, h * 2);

    // Jet-black pupil
    const pupilR = s * 0.145;
    ctx.fillStyle = '#040508';
    ctx.beginPath();
    ctx.arc(lookX, lookY, pupilR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp white specular catchlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(lookX - pupilR * 0.36, lookY - pupilR * 0.22, pupilR * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'magnifier') {
    // Thick circular lens + diagonal 45° rounded handle in white -> neon green -> cyan -> cobalt
    const pulse = 1 + Math.sin(t * 3.0 + 1.2) * 0.04;
    ctx.scale(pulse, pulse);
    const r = s * 0.195;
    const ox = -s * 0.055;
    const oy = -s * 0.055;
    const lw = s * 0.072;

    const g = ctx.createLinearGradient(-s * 0.25, -s * 0.25, s * 0.28, s * 0.28);
    g.addColorStop(0.0, '#FDFCFF');
    g.addColorStop(0.32, '#8CFFAA');
    g.addColorStop(0.56, '#14EB7A');
    g.addColorStop(0.78, '#02C2E8');
    g.addColorStop(1.0, '#0043FB');

    ctx.lineCap = 'round';
    ctx.strokeStyle = g;
    ctx.lineWidth = lw;
    ctx.shadowColor = 'rgba(20, 235, 122, 0.45)';
    ctx.shadowBlur = s * 0.06;

    // Handle
    ctx.beginPath();
    ctx.moveTo(ox + r * 0.72, oy + r * 0.72);
    ctx.lineTo(ox + r * 1.62, oy + r * 1.62);
    ctx.stroke();

    // Lens ring
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'wave') {
    // Organic undulating S/M ribbon colored white -> warm amber-orange -> cobalt blue
    const pts: Array<[number, number]> = [];
    const steps = 40;
    const spanX = s * 0.56;
    const phase = t * 4.4;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = lerp(-spanX * 0.5, spanX * 0.5, u);
      // Characteristic asymmetric S/M wave seen in hero_01 & icon_ref_02
      const env = Math.sin(u * Math.PI);
      const y =
        Math.sin(u * Math.PI * 2.65 - phase * 0.55) * (s * 0.135) * (0.55 + 0.45 * env) +
        Math.cos(u * Math.PI * 1.3 + phase * 0.35) * (s * 0.035);
      pts.push([x, y]);
    }

    const g = ctx.createLinearGradient(-spanX * 0.5, 0, spanX * 0.5, 0);
    g.addColorStop(0.0, '#FFFFFF');
    g.addColorStop(0.24, '#FDE2C4');
    g.addColorStop(0.46, '#FF982A');
    g.addColorStop(0.7, '#7B74AA');
    g.addColorStop(1.0, '#0140FF');

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = g;
    ctx.lineWidth = s * 0.072;
    ctx.shadowColor = 'rgba(255, 152, 42, 0.42)';
    ctx.shadowBlur = s * 0.055;

    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Soft bright bulb cap on left start
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(pts[0][0], pts[0][1], s * 0.04, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'sparkle') {
    // Concave 4-point diamond star: hot white core -> lavender -> magenta -> electric indigo/cyan
    const pulse = 1 + Math.sin(t * 3.6 + 0.7) * 0.06;
    const rot = Math.sin(t * 2.0) * 0.14 - 0.18;
    ctx.rotate(rot);
    ctx.scale(pulse, pulse);

    const outer = s * 0.33;
    const inner = s * 0.082;
    ctx.beginPath();
    ctx.moveTo(0, -outer);
    ctx.quadraticCurveTo(inner, -inner, outer, 0);
    ctx.quadraticCurveTo(inner, inner, 0, outer);
    ctx.quadraticCurveTo(-inner, inner, -outer, 0);
    ctx.quadraticCurveTo(-inner, -inner, 0, -outer);
    ctx.closePath();

    const g = ctx.createLinearGradient(-outer * 0.7, outer * 0.65, outer * 0.65, -outer * 0.65);
    g.addColorStop(0.0, '#0EE0FF');
    g.addColorStop(0.28, '#473FFF');
    g.addColorStop(0.55, '#B638FF');
    g.addColorStop(0.78, '#F0A8FF');
    g.addColorStop(1.0, '#FFFFFF');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(163, 48, 252, 0.55)';
    ctx.shadowBlur = s * 0.08;
    ctx.fill();

    // Bright white star core
    const cg = ctx.createRadialGradient(outer * 0.08, -outer * 0.08, 1, 0, 0, outer * 0.42);
    cg.addColorStop(0, 'rgba(255,255,255,0.95)');
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.fill();
  } else if (kind === 'music') {
    // Eighth note: round notehead + upright stem + bold angled top flag
    // Warm cream-gold bottom -> sky-cobalt top flag
    const sway = Math.sin(t * 3.2) * 0.09;
    const bob = Math.sin(t * 3.2 - 0.8) * (s * 0.025);
    ctx.translate(0, bob);
    ctx.rotate(sway);

    const g = ctx.createLinearGradient(-s * 0.16, s * 0.24, s * 0.2, -s * 0.26);
    g.addColorStop(0.0, '#FFFFFF');
    g.addColorStop(0.32, '#FFD284');
    g.addColorStop(0.55, '#FFBA5A');
    g.addColorStop(0.78, '#82AFFE');
    g.addColorStop(1.0, '#3C7CFF');

    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(130, 175, 254, 0.45)';
    ctx.shadowBlur = s * 0.06;

    // Circular notehead (bottom-left)
    const headR = s * 0.135;
    const hx = -s * 0.095;
    const hy = s * 0.14;
    ctx.beginPath();
    ctx.arc(hx, hy, headR, 0, Math.PI * 2);
    ctx.fill();

    // Stem + bold trapezoid flag
    const stemW = s * 0.056;
    const sx = hx + headR - stemW * 0.9;
    const topY = -s * 0.25;
    ctx.beginPath();
    ctx.moveTo(sx, hy);
    ctx.lineTo(sx, topY);
    ctx.lineTo(sx + s * 0.21, topY + s * 0.075);
    ctx.lineTo(sx + s * 0.21, topY + s * 0.205);
    ctx.lineTo(sx + stemW, topY + s * 0.145);
    ctx.lineTo(sx + stemW, hy);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'flower') {
    // Cute smiling 7-petal puffy flower: glossy white top-left -> lavender -> violet-indigo
    const wobble = Math.sin(t * 2.8) * 0.14;
    const breathe = 1 + Math.sin(t * 2.8 + 0.5) * 0.035;
    ctx.rotate(wobble);
    ctx.scale(breathe, breathe);

    const petals = 7;
    const orbitR = s * 0.165;
    const petalR = s * 0.125;

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * orbitR;
      const py = Math.sin(a) * orbitR;
      ctx.moveTo(px + petalR, py);
      ctx.arc(px, py, petalR, 0, Math.PI * 2);
    }
    ctx.arc(0, 0, orbitR * 0.95, 0, Math.PI * 2);

    const g = ctx.createLinearGradient(-s * 0.18, -s * 0.28, s * 0.12, s * 0.26);
    g.addColorStop(0.0, '#FFFFFF');
    g.addColorStop(0.28, '#EFE9FA');
    g.addColorStop(0.58, '#7A54E8');
    g.addColorStop(0.84, '#A472F5');
    g.addColorStop(1.0, '#F5D6FF');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(130, 84, 240, 0.5)';
    ctx.shadowBlur = s * 0.07;
    ctx.fill();

    // Soft deeper indigo belly shading behind the smile
    const belly = ctx.createRadialGradient(0, s * 0.03, 2, 0, s * 0.04, s * 0.2);
    belly.addColorStop(0, 'rgba(65, 35, 154, 0.55)');
    belly.addColorStop(1, 'rgba(65, 35, 154, 0)');
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.arc(0, s * 0.03, s * 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Crisp dark U-smile in center
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#180B3C';
    ctx.lineWidth = s * 0.028;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -s * 0.005, s * 0.078, Math.PI * 0.14, Math.PI * 0.86);
    ctx.stroke();
    ctx.restore();
  } else if (kind === 'flame') {
    // Swirling liquid purple flame + detached bobbing spark droplet on top
    const flick1 = Math.sin(t * 7.2) * (s * 0.032);
    const flick2 = Math.cos(t * 5.8 + 1.1) * (s * 0.028);
    const dropBob = Math.sin(t * 6.5) * (s * 0.022);

    ctx.save();
    ctx.translate(0, s * 0.04);

    // Main swirling liquid flame silhouette
    const g = ctx.createLinearGradient(0, -s * 0.24, 0, s * 0.26);
    g.addColorStop(0.0, '#F278FF');
    g.addColorStop(0.32, '#9A38FF');
    g.addColorStop(0.68, '#6620F0');
    g.addColorStop(1.0, '#441298');

    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(180, 62, 255, 0.65)';
    ctx.shadowBlur = s * 0.08;

    ctx.beginPath();
    ctx.moveTo(0, s * 0.25);
    ctx.bezierCurveTo(
      -s * 0.19,
      s * 0.24,
      -s * 0.2 + flick2,
      s * 0.05,
      -s * 0.11 + flick1,
      -s * 0.04
    );
    ctx.bezierCurveTo(
      -s * 0.15 + flick1,
      -s * 0.15,
      -s * 0.03 + flick2,
      -s * 0.25,
      s * 0.06 + flick1 * 0.7,
      -s * 0.21
    );
    ctx.bezierCurveTo(
      s * 0.17 + flick2,
      -s * 0.17,
      s * 0.11,
      -s * 0.06,
      s * 0.15 - flick1 * 0.5,
      s * 0.03
    );
    ctx.bezierCurveTo(s * 0.21, s * 0.14, s * 0.14, s * 0.25, 0, s * 0.25);
    ctx.closePath();
    ctx.fill();

    // Inner bright pink-white liquid specular crescents
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(248, 224, 255, 0.88)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.04 + flick1 * 0.5, -s * 0.11, s * 0.055, s * 0.022, -0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(234, 148, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(s * 0.06, s * 0.09, s * 0.042, s * 0.075, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 240, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(-s * 0.07, s * 0.11, s * 0.024, 0, Math.PI * 2);
    ctx.fill();

    // Detached floating spark droplet above flame
    ctx.fillStyle = '#E868FF';
    ctx.shadowColor = 'rgba(232, 104, 255, 0.65)';
    ctx.shadowBlur = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(flick2 * 0.6, -s * 0.36 + dropBob);
    ctx.quadraticCurveTo(s * 0.048 + flick2 * 0.6, -s * 0.29 + dropBob, flick2 * 0.6, -s * 0.265 + dropBob);
    ctx.quadraticCurveTo(-s * 0.048 + flick2 * 0.6, -s * 0.29 + dropBob, flick2 * 0.6, -s * 0.36 + dropBob);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(flick2 * 0.6 - s * 0.01, -s * 0.305 + dropBob, s * 0.012, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'heart') {
    // Plump glowing heart: pure white top-left -> ice cyan -> deep ocean blue
    const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 4.2)), 4) * 0.08;
    ctx.scale(beat, beat);
    const hs = s * 0.27;
    ctx.beginPath();
    ctx.moveTo(0, hs * 0.96);
    ctx.bezierCurveTo(-hs * 1.15, hs * 0.28, -hs * 1.15, -hs * 0.78, -hs * 0.48, -hs * 0.88);
    ctx.bezierCurveTo(-hs * 0.12, -hs * 0.94, 0, -hs * 0.56, 0, -hs * 0.42);
    ctx.bezierCurveTo(0, -hs * 0.56, hs * 0.12, -hs * 0.94, hs * 0.48, -hs * 0.88);
    ctx.bezierCurveTo(hs * 1.15, -hs * 0.78, hs * 1.15, hs * 0.28, 0, hs * 0.96);
    ctx.closePath();

    const g = ctx.createLinearGradient(-hs * 0.75, -hs * 0.7, hs * 0.85, hs * 0.85);
    g.addColorStop(0.0, '#FFFFFF');
    g.addColorStop(0.38, '#E6F5FF');
    g.addColorStop(0.68, '#46C8F0');
    g.addColorStop(1.0, '#1268D4');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(70, 200, 240, 0.55)';
    ctx.shadowBlur = s * 0.07;
    ctx.fill();
  } else if (kind === 'speech') {
    // Pill speech bubble with sharp bottom-left tail + animated white double-loop curl inside
    const bw = s * 0.58;
    const bh = s * 0.44;
    const rx = bw * 0.5;
    const ry = bh * 0.5;

    ctx.save();
    // Bubble body
    ctx.beginPath();
    ctx.moveTo(-rx + ry * 0.85, -ry);
    ctx.lineTo(rx - ry * 0.85, -ry);
    ctx.bezierCurveTo(rx + ry * 0.05, -ry, rx + ry * 0.05, ry, rx - ry * 0.85, ry);
    ctx.lineTo(-rx * 0.25, ry);
    // Sharp bottom-left tail
    ctx.lineTo(-rx * 0.96, ry * 0.94);
    ctx.quadraticCurveTo(-rx * 0.76, ry * 0.52, -rx * 0.84, ry * 0.28);
    ctx.bezierCurveTo(-rx * 1.05, -ry * 0.35, -rx * 0.88, -ry, -rx + ry * 0.85, -ry);
    ctx.closePath();

    const g = ctx.createLinearGradient(-rx * 0.65, -ry * 0.85, rx * 0.65, ry * 0.9);
    g.addColorStop(0.0, '#FFFFFF');
    g.addColorStop(0.32, '#EADBF8');
    g.addColorStop(0.62, '#6A54DC');
    g.addColorStop(0.86, '#A862F2');
    g.addColorStop(1.0, '#E8C2FF');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(140, 96, 240, 0.5)';
    ctx.shadowBlur = s * 0.07;
    ctx.fill();

    // Animated white double-loop curl ("ee" / spring squiggle) inside bubble
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = s * 0.025;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const wig = Math.sin(t * 5.2) * (s * 0.015);
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const theta = u * Math.PI * 4.4;
      const lx = lerp(-bw * 0.34, bw * 0.34, u) - Math.sin(theta) * (bw * 0.085);
      const ly =
        -Math.cos(theta) * (bh * 0.19) +
        Math.sin(u * Math.PI) * (-bh * 0.08 + wig) +
        bh * 0.04;
      if (i === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    ctx.stroke();
    ctx.restore();
  } else if (kind === 'diamond') {
    // Geometric faceted orchid-magenta diamond + twinkling cyan 4-point sparkle on top-left crown
    const pulse = 1 + Math.sin(t * 3.1) * 0.03;
    ctx.scale(pulse, pulse);
    const dw = s * 0.28;
    const dh = s * 0.25;
    const crownY = -dh * 0.32;
    const topW = dw * 0.64;

    ctx.save();
    // Outer diamond silhouette
    ctx.beginPath();
    ctx.moveTo(-topW, -dh);
    ctx.lineTo(topW, -dh);
    ctx.lineTo(dw, crownY);
    ctx.lineTo(0, dh);
    ctx.lineTo(-dw, crownY);
    ctx.closePath();

    const g = ctx.createLinearGradient(-dw, -dh, dw, dh);
    g.addColorStop(0.0, '#F6E8FF');
    g.addColorStop(0.32, '#E282FF');
    g.addColorStop(0.68, '#CE5CFF');
    g.addColorStop(1.0, '#A838EC');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(218, 108, 255, 0.55)';
    ctx.shadowBlur = s * 0.07;
    ctx.fill();

    // Brighter specular facet on right pavilion
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 250, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(topW * 0.45, crownY);
    ctx.lineTo(dw, crownY);
    ctx.lineTo(0, dh);
    ctx.closePath();
    ctx.fill();

    // Crisp dark facet divider lines
    ctx.strokeStyle = '#1E0836';
    ctx.lineWidth = s * 0.017;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Girdle line
    ctx.moveTo(-dw, crownY);
    ctx.lineTo(dw, crownY);
    // Inner crown V's
    ctx.moveTo(-topW * 0.42, -dh);
    ctx.lineTo(-topW * 0.48, crownY);
    ctx.lineTo(0, dh);
    ctx.moveTo(topW * 0.42, -dh);
    ctx.lineTo(topW * 0.48, crownY);
    ctx.lineTo(0, dh);
    ctx.stroke();

    // Twinkling cyan 4-point crown sparkle at top-left vertex
    const tw = 0.78 + 0.34 * Math.sin(t * 7.4);
    const sx = -topW * 0.42;
    const sy = -dh;
    const sr = s * 0.095 * tw;
    const si = sr * 0.28;
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.quadraticCurveTo(sx + si, sy - si, sx + sr * 0.78, sy);
    ctx.quadraticCurveTo(sx + si, sy + si, sx, sy + sr);
    ctx.quadraticCurveTo(sx - si, sy + si, sx - sr * 0.78, sy);
    ctx.quadraticCurveTo(sx - si, sy - si, sx, sy - sr);
    ctx.closePath();
    ctx.fillStyle = '#3CE4FF';
    ctx.shadowColor = '#3CE4FF';
    ctx.shadowBlur = s * 0.04;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx, sy, sr * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'dots') {
    // Three glowing white dots: typing ripple -> f225-f249 inverted triangle center-dot drop (+43.5px @ 330px tile)
    const spacing = s * (75 / 330);
    const dotR = s * (11.5 / 330);

    let yL = 0;
    let yM = 0;
    let yR = 0;

    if (frame < 225) {
      // Gentle horizontal typing indicator wave
      const waveAmp = s * 0.026 * (frame > 195 ? smoothstep(225, 200, frame) : 1);
      yL = Math.sin(t * 6.5) * waveAmp;
      yM = Math.sin(t * 6.5 - 0.85) * waveAmp;
      yR = Math.sin(t * 6.5 - 1.7) * waveAmp;
    } else {
      // f225..f249: Center dot drops cleanly down into inverted triangle • . • anticipation pose
      const dropP = easeInOutCubic((frame - 224) / 20);
      const dropDist = s * (43.5 / 330);
      yL = -s * 0.02 * dropP;
      yM = dropDist * dropP;
      yR = -s * 0.02 * dropP;
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.7)';
    ctx.shadowBlur = s * 0.03;

    [
      [-spacing, yL],
      [0, yM],
      [spacing, yR],
    ].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (kind === 'arrow') {
    // 3D bevelled liquid-silver glass ↑ arrow (f250..f289)
    // Exact geometry: 154x166px inside 330px tile, ~10px stem, igniting dim silver -> icy cyan -> electric violet/white
    const arrowH = s * (162 / 330);
    const wing = s * (74 / 330);
    const stemW = s * (12 / 330);
    const topY = -arrowH * 0.5;
    const botY = arrowH * 0.5;

    // Ignition ramp f250 -> f266
    const ignite = easeOutCubic((frame - 250) / 14);
    const cyanPhase = Math.sin(clamp01((frame - 252) / 14) * Math.PI);
    const violetPhase = smoothstep(256, 268, frame) * (1 - smoothstep(276, 286, frame));
    const voidLift = easeInOutCubic((frame - 285) / 4);
    const liftY = -voidLift * (s * 0.065);

    ctx.save();
    ctx.translate(0, liftY);

    const traceArrow = () => {
      ctx.beginPath();
      // Vertical stem
      ctx.moveTo(0, botY);
      ctx.lineTo(0, topY);
      // Left & right 45° chevron wings
      ctx.moveTo(-wing, topY + wing * 0.94);
      ctx.lineTo(0, topY);
      ctx.lineTo(wing, topY + wing * 0.94);
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Internal electric neon halo behind the arrow inside the dark obsidian card
    if (frame < 286) {
      const glowR = s * 0.44;
      const ag = ctx.createRadialGradient(0, 0, s * 0.03, 0, 0, glowR);
      if (cyanPhase > 0.35 && frame < 261) {
        ag.addColorStop(0, `rgba(74, 214, 255, ${(0.52 * ignite).toFixed(3)})`);
        ag.addColorStop(0.5, `rgba(40, 108, 255, ${(0.24 * ignite).toFixed(3)})`);
        ag.addColorStop(1, 'rgba(20, 40, 140, 0)');
      } else {
        ag.addColorStop(0, `rgba(116, 98, 255, ${(0.62 * violetPhase + 0.16 * ignite).toFixed(3)})`);
        ag.addColorStop(0.5, `rgba(58, 48, 235, ${(0.32 * violetPhase).toFixed(3)})`);
        ag.addColorStop(1, 'rgba(30, 16, 120, 0)');
      }
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Soft outer stroke bloom
    const bloomColor =
      cyanPhase > 0.35 && frame < 261
        ? `rgba(120, 230, 255, ${(0.65 * ignite).toFixed(3)})`
        : `rgba(182, 166, 255, ${(0.72 * ignite * (1 - voidLift * 0.4)).toFixed(3)})`;
    ctx.strokeStyle = bloomColor;
    ctx.lineWidth = stemW * 1.45;
    ctx.shadowColor = bloomColor;
    ctx.shadowBlur = s * (0.06 + voidLift * 0.05);
    traceArrow();
    ctx.stroke();

    // 3. Crisp outer white glass rim
    const baseBrightness = lerp(0.46, 1.0, ignite);
    ctx.shadowBlur = voidLift > 0.1 ? s * 0.045 : s * 0.025;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.85)';
    ctx.strokeStyle = `rgba(250, 250, 255, ${baseBrightness.toFixed(3)})`;
    ctx.lineWidth = stemW;
    traceArrow();
    ctx.stroke();

    // 4. Recessed liquid-silver glass core (visible while inside the lit card f252..f280)
    const glassBevelAlpha = smoothstep(251, 258, frame) * (1 - smoothstep(278, 286, frame));
    if (glassBevelAlpha > 0.02) {
      ctx.shadowBlur = 0;
      const cg = ctx.createLinearGradient(-wing, topY, wing, botY);
      cg.addColorStop(0, `rgba(148, 162, 224, ${(0.78 * glassBevelAlpha).toFixed(3)})`);
      cg.addColorStop(0.5, `rgba(222, 228, 252, ${(0.92 * glassBevelAlpha).toFixed(3)})`);
      cg.addColorStop(1, `rgba(114, 123, 184, ${(0.72 * glassBevelAlpha).toFixed(3)})`);
      ctx.strokeStyle = cg;
      ctx.lineWidth = stemW * 0.62;
      traceArrow();
      ctx.stroke();

      // Razor specular top highlight along the tube edge
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.95 * glassBevelAlpha).toFixed(3)})`;
      ctx.lineWidth = stemW * 0.24;
      ctx.save();
      ctx.translate(-stemW * 0.14, -stemW * 0.14);
      traceArrow();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}

interface DrawTileOptions {
  x: number;
  y: number;
  size: number;
  rotation: number;
  palette: 'cool' | 'warm';
  rimAngle: number;
  icon: AnyIconKind;
  alpha: number;
  cardAlpha?: number;
  blurPx?: number;
  t: number;
  frame: number;
  showCard: boolean;
  showIcon: boolean;
}

/**
 * Renders a complete glossy jet-black obsidian squircle with rotating dual-lobe
 * chromatic bevel rim lighting + its animated icon.
 */
function drawObsidianTile(ctx: CanvasRenderingContext2D, opts: DrawTileOptions) {
  if (opts.alpha <= 0.005 || opts.size <= 4) return;
  ensureOffscreenCanvases();

  const cardAlpha = opts.cardAlpha ?? 1;
  const offSize = 420;
  const localSize = 316;
  const scaleFactor = opts.size / localSize;

  ctx.save();
  ctx.translate(opts.x, opts.y);
  ctx.rotate(opts.rotation);
  ctx.globalAlpha = clamp01(opts.alpha);

  if (opts.blurPx && opts.blurPx > 0.4) {
    ctx.filter = `blur(${opts.blurPx.toFixed(1)}px)`;
  }

  if (opts.showCard && cardAlpha > 0.005 && tileCtx && tileCanvas && glowCtx && glowCanvas) {
    // 1. Render squircle obsidian body + soft inward bevel light onto offscreen tile buffer
    tileCtx.save();
    tileCtx.clearRect(0, 0, offSize, offSize);
    tileCtx.translate(offSize * 0.5, offSize * 0.5);

    // Pure opaque jet-black obsidian fill (cleanly occludes center typography in 3D Z!)
    traceSquircle(tileCtx, localSize);
    tileCtx.fillStyle = '#010104';
    tileCtx.fill();

    // Clip to squircle interior for lush inward bevel bleed
    tileCtx.save();
    traceSquircle(tileCtx, localSize);
    tileCtx.clip();

    const conic = createRimConicGradient(tileCtx, opts.palette, opts.rimAngle);

    // Pass A: Deep soft inward rim bleed (26px)
    tileCtx.save();
    tileCtx.filter = 'blur(16px)';
    traceSquircle(tileCtx, localSize - 4);
    tileCtx.strokeStyle = conic;
    tileCtx.lineWidth = 28;
    tileCtx.globalAlpha = 0.85;
    tileCtx.stroke();
    tileCtx.restore();

    // Pass B: Tighter mid-bevel specular sheen (10px)
    tileCtx.save();
    tileCtx.filter = 'blur(5px)';
    traceSquircle(tileCtx, localSize - 2);
    tileCtx.strokeStyle = conic;
    tileCtx.lineWidth = 10;
    tileCtx.globalAlpha = 0.92;
    tileCtx.stroke();
    tileCtx.restore();

    tileCtx.restore(); // end interior clip

    // Pass C: Razor crisp 2.8px outer specular rim highlight along exact contour
    traceSquircle(tileCtx, localSize);
    tileCtx.strokeStyle = conic;
    tileCtx.lineWidth = 2.8;
    tileCtx.stroke();

    // Subtle outer halo edge kiss
    tileCtx.save();
    tileCtx.filter = 'blur(6px)';
    traceSquircle(tileCtx, localSize + 2);
    tileCtx.strokeStyle = conic;
    tileCtx.lineWidth = 4;
    tileCtx.globalAlpha = 0.42;
    tileCtx.stroke();
    tileCtx.restore();

    tileCtx.restore();

    // Blit obsidian card onto main stage
    ctx.save();
    ctx.globalAlpha = clamp01(opts.alpha * cardAlpha);
    ctx.drawImage(
      tileCanvas,
      (-offSize * 0.5) * scaleFactor,
      (-offSize * 0.5) * scaleFactor,
      offSize * scaleFactor,
      offSize * scaleFactor
    );
    ctx.restore();
  }

  // Draw crisp animated icon directly at destination resolution
  if (opts.showIcon) {
    drawIconContent(ctx, opts.icon, opts.size, opts.t, opts.frame);
  }

  ctx.restore();
}

/**
 * Draws the expanding electric-indigo portal torus ring (f000..f042).
 */
function drawPortalTorus(ctx: CanvasRenderingContext2D, frame: number) {
  if (frame > 42) return;

  const p = easeOutExpo(frame / 36);
  const fadeOut = 1 - smoothstep(26, 41, frame);
  const radius = lerp(148, 695, p);
  const thickness = lerp(130, 215, p);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Inner electric-blue/indigo luminous torus band (hollow dark center!)
  const innerR = Math.max(2, radius - thickness * 0.58);
  const outerR = radius + thickness * 0.68;
  const grad = ctx.createRadialGradient(CX, CY, innerR, CX, CY, outerR);
  grad.addColorStop(0.0, 'rgba(10, 12, 72, 0)');
  grad.addColorStop(0.28, `rgba(28, 32, 185, ${(0.58 * fadeOut).toFixed(3)})`);
  grad.addColorStop(0.48, `rgba(42, 72, 245, ${(0.95 * fadeOut).toFixed(3)})`);
  grad.addColorStop(0.62, `rgba(68, 42, 255, ${(0.78 * fadeOut).toFixed(3)})`);
  grad.addColorStop(0.84, `rgba(24, 16, 130, ${(0.34 * fadeOut).toFixed(3)})`);
  grad.addColorStop(1.0, 'rgba(8, 6, 48, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(-300, -300, DESIGN_W + 600, DESIGN_H + 600);

  // Secondary violet edge bloom when the torus grazes viewport walls (f014..f034)
  const wallKiss = smoothstep(10, 22, frame) * (1 - smoothstep(28, 40, frame));
  if (wallKiss > 0.01) {
    const g2 = ctx.createRadialGradient(CX, CY, radius * 0.72, CX, CY, radius * 1.18);
    g2.addColorStop(0, 'rgba(92, 34, 255, 0)');
    g2.addColorStop(0.5, `rgba(98, 44, 255, ${(0.52 * wallKiss).toFixed(3)})`);
    g2.addColorStop(1, 'rgba(40, 10, 140, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(-300, -300, DESIGN_W + 600, DESIGN_H + 600);
  }

  ctx.restore();
}

/**
 * Draws the subliminal 7.5× Gaussian-blurred ghost "Any case" background echo
 * discovered via 16× contrast stretching of Act 1 & Act 2.
 */
function drawGhostEchoText(ctx: CanvasRenderingContext2D, phrase: string, frame: number) {
  if (frame < 12 || frame > 116) return;
  ensureOffscreenCanvases();
  if (!ghostCanvas || !ghostCtx) return;

  if (cachedGhostPhrase !== phrase) {
    cachedGhostPhrase = phrase;
    ghostCtx.clearRect(0, 0, ghostCanvas.width, ghostCanvas.height);
    ghostCtx.save();
    ghostCtx.filter = 'blur(30px)';
    ghostCtx.fillStyle = '#FFFFFF';
    ghostCtx.font = '600 440px "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    ghostCtx.textAlign = 'center';
    ghostCtx.textBaseline = 'middle';
    ghostCtx.fillText(phrase, ghostCanvas.width * 0.5, ghostCanvas.height * 0.5 + 16);
    ghostCtx.restore();
  }

  const fadeIn = smoothstep(14, 38, frame);
  const fadeOut = 1 - smoothstep(94, 114, frame);
  const opacity = 0.048 * fadeIn * fadeOut;
  if (opacity <= 0.001) return;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.drawImage(ghostCanvas, 0, CY - ghostCanvas.height * 0.5);
  ctx.restore();
}

/**
 * Draws center typography ("Any case" / "Any Need") at Z = 0 with:
 * - Exact randomized per-character fade-in order for "Any case" (f011..f032)
 * - Subtle travelling per-character brightness shimmer (0.68..1.0)
 * - Seamless swap to "Any Need" at f115.5 while 100% occluded by foreground Flower tile
 * - Gentle downward drift + fade-out during Act 5 (f165..f178)
 */
function drawCenterTypography(
  ctx: CanvasRenderingContext2D,
  copy: AnyCaseCustomCopy,
  frame: number,
  t: number
) {
  if (frame < 11 || frame > 180) return;

  const isPhase2 = frame >= 115.5;
  const text = isPhase2 ? copy.phrase2 : copy.phrase1;
  if (!text) return;

  // Drift downward and fade out at f164..f178
  const exitP = smoothstep(163, 178, frame);
  const yOffset = exitP * 26;
  const globalAlpha = 1 - exitP;
  if (globalAlpha <= 0.005) return;

  ctx.save();
  ctx.font = '400 66px "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  // Exact per-character staggered start frames measured from f014..f032 ("Any case")
  // Pattern: A(11), n(20), y(20), space(16), c(21), a(17), s(13), e(13)
  const revealOffsets = [11, 20, 20, 16, 21, 17, 13, 13];

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((acc, w) => acc + w, 0);
  let cursorX = CX - totalW * 0.5;

  // Soft localized drop-glow behind "Any Need"
  if (isPhase2) {
    ctx.shadowColor = 'rgba(255, 255, 255, 0.22)';
    ctx.shadowBlur = 16;
  }

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const startF = revealOffsets[i % revealOffsets.length];
    const charFade = isPhase2 ? 1 : clamp01((frame - startF) / 17);

    // Subtle travelling brightness dip across letters (matches hero_01/02/04)
    const wavePos = ((t * 1.45) % 1.4) * (chars.length + 2) - 1;
    const dist = Math.abs(i - wavePos);
    const shimmerDip = dist < 1.15 ? 0.3 * Math.cos((dist / 1.15) * (Math.PI * 0.5)) : 0;
    const brightness = clamp01(1 - shimmerDip);

    const alpha = charFade * globalAlpha * brightness;
    if (alpha > 0.008) {
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fillText(ch, cursorX, CY + yOffset);
    }
    cursorX += widths[i];
  }

  ctx.restore();
}

/**
 * Draws the multi-stage outer aura behind the centered `...` / `↑` tile (f217..f286):
 * Royal Blue (#0058FF) -> Electric Indigo (#3424FF) -> Vivid Ultraviolet (#5523FF) -> Soft Purple Haze (#320279)
 */
function drawCenterAura(ctx: CanvasRenderingContext2D, frame: number) {
  if (frame < 216 || frame > 286) return;

  const ignite = smoothstep(216, 232, frame);
  const fadeOut = 1 - smoothstep(270, 285, frame);
  const intensity = ignite * fadeOut;
  if (intensity <= 0.005) return;

  // Color progression across f218 -> f245 -> f268
  const toIndigo = smoothstep(224, 238, frame);
  const toViolet = smoothstep(236, 256, frame);
  const toDeepHaze = smoothstep(254, 274, frame);

  const coreR = Math.round(lerp(lerp(0, 74, toIndigo), lerp(92, 58, toDeepHaze), toViolet));
  const coreG = Math.round(lerp(lerp(94, 34, toIndigo), lerp(32, 6, toDeepHaze), toViolet));
  const coreB = Math.round(lerp(lerp(255, 255, toIndigo), lerp(255, 138, toDeepHaze), toViolet));

  const midR = Math.round(lerp(lerp(0, 52, toIndigo), lerp(64, 42, toDeepHaze), toViolet));
  const midG = Math.round(lerp(lerp(60, 22, toIndigo), lerp(16, 2, toDeepHaze), toViolet));
  const midB = Math.round(lerp(lerp(230, 240, toIndigo), lerp(225, 118, toDeepHaze), toViolet));

  const expand = easeOutCubic((frame - 216) / 48);
  const radius = lerp(195, 365, expand);
  const centerY = 688;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Primary soft circular/squircle halo bloom
  const g = ctx.createRadialGradient(CX, centerY, 95, CX, centerY, radius);
  g.addColorStop(0.0, `rgba(${coreR}, ${coreG}, ${coreB}, ${(0.95 * intensity).toFixed(3)})`);
  g.addColorStop(0.38, `rgba(${coreR}, ${coreG}, ${coreB}, ${(0.82 * intensity).toFixed(3)})`);
  g.addColorStop(0.68, `rgba(${midR}, ${midG}, ${midB}, ${(0.38 * intensity).toFixed(3)})`);
  g.addColorStop(1.0, `rgba(${midR}, ${midG}, ${midB}, 0)`);

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(CX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();

  // Tight squircle-hugging electric rim glow during peak charge (f222..f258)
  const tightBoost = smoothstep(220, 234, frame) * (1 - smoothstep(252, 268, frame));
  if (tightBoost > 0.01) {
    ctx.save();
    ctx.translate(CX, centerY);
    ctx.filter = 'blur(26px)';
    traceSquircle(ctx, 344);
    ctx.strokeStyle = `rgba(${coreR}, ${coreG}, ${coreB}, ${(0.92 * tightBoost).toFixed(3)})`;
    ctx.lineWidth = 42;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws the subtle top-right `youmotion` emblem & wordmark watermark (x: 394..650, y: 100..133).
 */
function drawWatermark(ctx: CanvasRenderingContext2D, text: string) {
  if (!text.trim()) return;
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#9EA0A8';

  const wx = 395;
  const wy = 104;

  // Small stylized M / W crown emblem on the left
  ctx.beginPath();
  ctx.moveTo(wx, wy + 26);
  ctx.lineTo(wx, wy + 2);
  ctx.lineTo(wx + 12, wy + 13);
  ctx.lineTo(wx + 24, wy + 2);
  ctx.lineTo(wx + 24, wy + 26);
  ctx.closePath();
  ctx.fill();

  // Clean bold lowercase wordmark
  ctx.font = '700 33px "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(text, wx + 32, wy - 2);
  ctx.restore();
}

interface ProjectedTile {
  x: number;
  y: number;
  z: number;
  size: number;
  rotation: number;
  palette: 'cool' | 'warm';
  rimAngle: number;
  icon: AnyIconKind;
  alpha: number;
  cardAlpha: number;
  blurPx: number;
}

/**
 * Computes all active tiles in 3D space for frame `f ∈ [0, 289)`,
 * then sorts them strictly back-to-front relative to the Z = 0 typography plane.
 */
function computeSceneTiles(frame: number, t: number): ProjectedTile[] {
  const tiles: ProjectedTile[] = [];
  const focal = 920;

  // Base continuous clockwise rim-light orbit (~0.55 rad/s)
  const baseRimOrbit = t * 0.58;

  // ── PHASE A: Portal Launch + Cool Cruise + 3D Yaw Flip + Warm Cruise + Radial Exit (f000..f214) ──
  if (frame < 214) {
    const isWarm = frame >= 104.5;
    const icons: AnyIconKind[] = isWarm ? WARM_RING_ICONS : COOL_RING_ICONS;
    const palette: 'cool' | 'warm' = isWarm ? 'warm' : 'cool';

    // 1. Orbital radius R & base scale
    let ringR = 442;
    let baseSize = 296;
    let ringAngle = 0;
    let yaw = 0;
    let zPush = 0;
    let tiltX = 0;
    let blurPx = 0;

    if (frame < 40) {
      // Act 1: Exponential zoom-out from portal torus (R: 112 -> 442) with clockwise launch spin
      const p = easeOutExpo(frame / 38);
      ringR = lerp(112, 442, p);
      baseSize = lerp(82, 296, p);
      ringAngle = lerp(-1.38, -0.22, p);
      blurPx = (1 - easeOutCubic(frame / 18)) * 7.5;
    } else if (frame < 82) {
      // Act 2: Smooth clockwise cruise around "Any case"
      const p = (frame - 40) / 42;
      ringAngle = lerp(-0.22, 0.3, p);
      ringR = 442;
      baseSize = 296;
    } else if (frame < 124) {
      // Act 3: Full 360° 3D Y-axis carousel flip with bell-curve Z-recession!
      // - f094 (yaw ≈ π/2): Eye sweeps across front (z < 0), occluding "Any case"
      // - f104.5 (yaw = π): Ring recedes compactly behind text (zPush > 0) for 1-frame Cool->Warm swap
      // - f115.5 (yaw ≈ 3π/2): Flower sweeps across front (z < 0), 100% occluding "Any case" -> "Any Need" swap
      const p = easeInOutCubic((frame - 82) / 42);
      yaw = p * Math.PI * 2;
      const midBell = Math.sin(p * Math.PI);
      // Sharper peak at yaw = π (f104.5) so Eye (f093) & Flower (f115) loom large in front (z < 0)
      // while the f104->f105 Cool->Warm swap recedes compactly behind "Any case" (z > 0)
      zPush = Math.pow(midBell, 2.2) * 580;
      tiltX = midBell * 0.1;

      if (!isWarm) {
        // Cool ring drifts so Eye (slot 1, +π/3) crosses slotAngle ≈ +π/2 (y=CY) right at yaw = π/2
        ringAngle = lerp(0.3, 0.56, clamp01(p * 2));
      } else {
        // Warm ring emerges so Flower (slot 0) crosses slotAngle ≈ -π/2 (y=CY) right at yaw = 3π/2 (f115.5),
        // 100% occluding the "Any case" -> "Any Need" swap, then glides up to 10:00 (-1.04 rad) by f124
        ringAngle = lerp(-1.78, -1.04, easeInOutCubic((p - 0.5) * 2));
      }
      ringR = lerp(442, 428, midBell);
      baseSize = 296;
    } else if (frame < 165) {
      // Act 4: Smooth clockwise cruise of Warm Ring around "Any Need"
      const p = (frame - 124) / 41;
      ringAngle = lerp(-1.04, 0.04, p);
      ringR = 438;
      baseSize = 296;
    } else {
      // Act 5: Radial dispersion & clockwise exit while Slot 4 ("...") peels into dead center
      const p = easeInOutQuart((frame - 165) / 42);
      ringAngle = 0.04 + p * 1.48;
      ringR = lerp(438, 720, p);
      zPush = p * 340;
      baseSize = 296;
    }

    for (let i = 0; i < 6; i++) {
      const slotAngle = ringAngle + (i * Math.PI) / 3;
      const x0 = Math.sin(slotAngle) * ringR;
      const y0 = -Math.cos(slotAngle) * ringR;

      // 3D Y-axis yaw + subtle X-tilt around (CX, CY, 0)
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x3 = x0 * cosY;
      const zYaw = -x0 * sinY;
      const y3 = y0 * Math.cos(tiltX) - zYaw * Math.sin(tiltX);
      const z3 = y0 * Math.sin(tiltX) + zYaw * Math.cos(tiltX) + zPush;

      const persp = focal / Math.max(220, focal + z3);
      let sx = CX + x3 * persp;
      let sy = CY + y3 * persp;
      let size = baseSize * persp;
      let rot = Math.sin(slotAngle + t * 0.9) * 0.085;
      let alpha = 1;

      // Rim-light phase: Warm "..." tile has +π offset so its amber rim sits on top when upright
      let rimAngle =
        palette === 'cool'
          ? -Math.PI * 0.42 + baseRimOrbit
          : Math.PI * 0.58 + baseRimOrbit;
      if (isWarm && i === 4) {
        rimAngle = -Math.PI * 0.62 + baseRimOrbit;
      }

      // Portal fade-in on very first 2 frames
      if (frame < 4) {
        alpha *= smoothstep(0, 3.5, frame);
      }

      // Act 5: Special handling for non-dots vs the isolating "..." tile (slot 4)
      if (frame >= 165 && isWarm) {
        if (i !== 4) {
          // Other 5 warm tiles fade out cleanly into Z-darkness as they sweep off-screen
          alpha *= 1 - smoothstep(174, 198, frame);
        } else {
          // Slot 4 ("...") peels from bottom-left tilted -28° and glides smoothly to exact center (360, 688), size 330px!
          const isoP = easeInOutCubic((frame - 172) / 36);
          const arcX = Math.sin(isoP * Math.PI) * -55;
          const arcY = Math.sin(isoP * Math.PI) * 28;
          sx = lerp(sx, CX, isoP) + arcX * (1 - isoP);
          sy = lerp(sy, 688, isoP) + arcY * (1 - isoP);
          size = lerp(size, 330, isoP);
          // Characteristic -28° (-0.49 rad) counter-clockwise lean while gliding in, smoothly leveling to 0°
          const leanEnvelope = Math.sin(clamp01((frame - 168) / 38) * Math.PI);
          rot = lerp(rot, 0, isoP) - 0.44 * leanEnvelope;
          // Push slightly in front so Diamond passes behind it cleanly
          tiles.push({
            x: sx,
            y: sy,
            z: lerp(z3, -120, isoP),
            size,
            rotation: rot,
            palette: 'warm',
            rimAngle: lerp(rimAngle, -Math.PI * 0.68 + (frame - 172) * 0.008, isoP),
            icon: 'dots',
            alpha: 1,
            cardAlpha: 1,
            blurPx: 0,
          });
          continue;
        }
      }

      if (alpha > 0.008) {
        tiles.push({
          x: sx,
          y: sy,
          z: z3,
          size,
          rotation: rot,
          palette,
          rimAngle,
          icon: icons[i],
          alpha,
          cardAlpha: 1,
          blurPx,
        });
      }
    }
  } else {
    // ── PHASE B: Centered "..." Tile -> Dot Drop -> 1-Frame Glass ↑ Arrow -> Void Lift (f214..f289) ──
    const isArrow = frame >= 250;
    const cardAlpha = 1 - smoothstep(274, 286, frame);
    // Rim light keeps smoothly orbiting clockwise across top-left -> top -> top-right!
    const rimAngle = -Math.PI * 0.68 + (frame - 172) * 0.008;

    tiles.push({
      x: CX,
      y: 688,
      z: -120,
      size: 330,
      rotation: 0,
      palette: 'warm',
      rimAngle,
      icon: isArrow ? 'arrow' : 'dots',
      alpha: 1,
      cardAlpha,
      blurPx: 0,
    });
  }

  return tiles;
}

/**
 * Main 60fps Canvas 2D frame renderer for Project 30 ("Any Case / Any Need: 3D Obsidian Ring").
 */
export function renderAnyCaseFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSeconds: number,
  layers: AnyCaseLayerFlags = DEFAULT_ANY_CASE_LAYERS,
  copy: AnyCaseCustomCopy = DEFAULT_ANY_CASE_COPY
) {
  const loopT = ((timeSeconds % ANY_CASE_DURATION) + ANY_CASE_DURATION) % ANY_CASE_DURATION;
  const frame = loopT * ANY_CASE_FPS;

  // 1. Pure obsidian #000000 void backdrop
  ctx.save();
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  // Proportional responsive mapping from 720×1280 master design space
  const scale = Math.min(width / DESIGN_W, height / DESIGN_H);
  const offsetX = (width - DESIGN_W * scale) * 0.5;
  const offsetY = (height - DESIGN_H * scale) * 0.5;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // 2. Hidden 7.5× Gaussian-blurred giant ghost "Any case" background echo
  if (layers.ghostEchoType) {
    drawGhostEchoText(ctx, copy.phrase1, frame);
  }

  // 3. Expanding electric-indigo portal torus ring (f000..f042)
  if (layers.portalTorus) {
    drawPortalTorus(ctx, frame);
  }

  // 4. Multi-stage blue -> indigo -> electric violet outer aura behind centered tile (f216..f286)
  if (layers.auraAndArrow) {
    drawCenterAura(ctx, frame);
  }

  // 5. Compute 3D tiles & split by Z = 0 plane for true occlusion sorting against center typography!
  const allTiles = computeSceneTiles(frame, loopT);
  const backTiles = allTiles.filter((tile) => tile.z > 0).sort((a, b) => b.z - a.z);
  const frontTiles = allTiles.filter((tile) => tile.z <= 0).sort((a, b) => b.z - a.z);

  const renderTile = (tile: ProjectedTile) => {
    const isArrowIcon = tile.icon === 'arrow';
    const showIcon = isArrowIcon ? layers.auraAndArrow : layers.animatedIcons;
    const showCard = layers.obsidianTiles;
    drawObsidianTile(ctx, {
      x: tile.x,
      y: tile.y,
      size: tile.size,
      rotation: tile.rotation,
      palette: tile.palette,
      rimAngle: tile.rimAngle,
      icon: tile.icon,
      alpha: tile.alpha,
      cardAlpha: tile.cardAlpha,
      blurPx: tile.blurPx,
      t: loopT,
      frame,
      showCard,
      showIcon,
    });
  };

  // Draw far-side tiles behind center text (z > 0)
  for (const tile of backTiles) {
    renderTile(tile);
  }

  // Draw center typography at Z = 0
  if (layers.centerTypography) {
    drawCenterTypography(ctx, copy, frame, loopT);
  }

  // Draw near-side tiles in front of center text (z <= 0) — Eye & Flower cleanly occlude center text!
  for (const tile of frontTiles) {
    renderTile(tile);
  }

  // 6. Optional subtle top-right watermark
  if (layers.watermark) {
    drawWatermark(ctx, copy.watermarkText);
  }

  ctx.restore();
}
