import {
  DEFAULT_SA_BRIEFING_COPY,
  DEFAULT_SA_BRIEFING_LAYERS,
  SA_BRIEFING_DURATION,
  SaBriefingCustomCopy,
  SaBriefingLayerFlags,
  SaBriefingTheme,
} from './saBriefingTimeline';

const THEMES: Record<
  SaBriefingTheme,
  {
    bg: string;
    ink: string;
    muted: string;
    ghost: string;
    accent: string;
    subtleRule: string;
  }
> = {
  'classic-noir': {
    bg: '#000000',
    ink: '#FFFFFF',
    muted: 'rgba(255, 255, 255, 0.62)',
    ghost: 'rgba(255, 255, 255, 0.08)',
    accent: '#EF4444', // Crisp editorial breaking-news crimson accent
    subtleRule: 'rgba(255, 255, 255, 0.22)',
  },
  'sketch-paper': {
    bg: '#F4F1EA',
    ink: '#121214',
    muted: 'rgba(18, 18, 20, 0.60)',
    ghost: 'rgba(18, 18, 20, 0.07)',
    accent: '#DC2626',
    subtleRule: 'rgba(18, 18, 20, 0.18)',
  },
  'news-slate': {
    bg: '#080B10',
    ink: '#F8FAFC',
    muted: 'rgba(203, 213, 225, 0.65)',
    ghost: 'rgba(248, 250, 252, 0.07)',
    accent: '#F59E0B',
    subtleRule: 'rgba(203, 213, 225, 0.20)',
  },
};

const FONT_DISPLAY = `'Outfit', 'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif`;
const FONT_BODY = `'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif`;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutQuart(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 4);
}

function easeOutExpo(t: number): number {
  const x = clamp(t, 0, 1);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function easeOutBack(t: number): number {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function boil(step: number, salt: number, enabled: boolean): number {
  if (!enabled) return 0;
  let x = (Math.imul(step + 29, 374761393) ^ Math.imul(salt + 47, 668265263)) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0;
  return (((x ^ (x >>> 16)) >>> 0) / 4294967296 - 0.5) * 1.6;
}

// ── 2.5D Virtual Cinema Camera Transform ──
interface CameraRig {
  x: number; // world X centered in viewport
  y: number; // world Y centered in viewport
  zoom: number; // 1.0 = standard 576×1024 stage
  tiltDeg: number; // Dutch roll / camera angle tilt
  shakeX: number;
  shakeY: number;
}

function applyCamera(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  unit: number,
  cam: CameraRig,
  parallax = 1.0
): void {
  ctx.translate(
    width * 0.5 + cam.shakeX * unit,
    height * 0.5 + cam.shakeY * unit
  );
  if (cam.tiltDeg !== 0) {
    ctx.rotate((cam.tiltDeg * parallax * Math.PI) / 180);
  }
  const z = 1 + (cam.zoom - 1) * parallax;
  ctx.scale(z * unit, z * unit);
  ctx.translate(-cam.x * parallax, -cam.y * parallax);
}

// ── Hand-Drawn Ink Primitives (Study 41 DNA) ──
function drawSketchHead(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  bgFill: string,
  step: number,
  useBoil: boolean,
  lookUp = false
): void {
  const jx = boil(step, 10, useBoil) * 0.5;
  const jy = boil(step, 11, useBoil) * 0.5;
  ctx.beginPath();
  ctx.ellipse(cx + jx, cy + jy, r * 1.03, r * 0.97, lookUp ? -0.22 : -0.05, 0, Math.PI * 2);
  ctx.fillStyle = bgFill;
  ctx.fill();

  ctx.beginPath();
  const segments = 32;
  const a0 = -Math.PI * 0.55;
  const a1 = a0 + Math.PI * 2.09;
  for (let i = 0; i <= segments; i++) {
    const a = a0 + (i / segments) * (a1 - a0);
    const wob = 1 + Math.sin(a * 3 + 0.6) * 0.022 + Math.cos(a * 2) * 0.015;
    const px = cx + jx + Math.cos(a) * r * 1.03 * wob;
    const py = cy + jy + Math.sin(a) * r * 0.97 * wob;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function drawBoxyFist(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angleDeg: number,
  bgFill: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angleDeg * Math.PI) / 180);
  const h = size * 0.5;
  ctx.beginPath();
  ctx.roundRect(-h, -h, size, size, size * 0.25);
  ctx.fillStyle = bgFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawShoe(
  ctx: CanvasRenderingContext2D,
  heelX: number,
  heelY: number,
  dir: 1 | -1,
  len: number,
  dome: number,
  bgFill: string
): void {
  const toeX = heelX + dir * len;
  ctx.beginPath();
  ctx.moveTo(heelX, heelY);
  ctx.lineTo(toeX, heelY);
  ctx.quadraticCurveTo(toeX, heelY - dome, heelX + dir * len * 0.45, heelY - dome);
  ctx.quadraticCurveTo(heelX + dir * len * 0.1, heelY - dome * 0.6, heelX, heelY);
  ctx.closePath();
  ctx.fillStyle = bgFill;
  ctx.fill();
  ctx.stroke();
}

type ActorPose =
  | 'walk'
  | 'speak'
  | 'sprint'
  | 'intercept'
  | 'halted'
  | 'look-up'
  | 'seated';

interface ActorSpec {
  x: number;
  footY: number;
  scale: number;
  dir: 1 | -1;
  pose: ActorPose;
  step: number;
  bgFill: string;
  inkColor: string;
  accentColor: string;
  useBoil: boolean;
  tie?: boolean;
  briefcase?: boolean;
  label?: string;
  showLabel?: boolean;
  mutedColor: string;
  alpha?: number;
}

function drawStickman(ctx: CanvasRenderingContext2D, opt: ActorSpec): void {
  const {
    x,
    footY,
    scale,
    dir,
    pose,
    step,
    bgFill,
    inkColor,
    accentColor,
    useBoil,
    tie,
    briefcase,
    label,
    showLabel,
    mutedColor,
    alpha = 1,
  } = opt;

  const p5 = ((step % 5) + 5) % 5;
  const p4 = ((step % 4) + 4) % 4;
  const p3 = ((step % 3) + 3) % 3;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, footY);
  ctx.scale(dir * scale, scale);
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 2.9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let headTopY = -108;

  if (pose === 'walk') {
    const bob = [0, 4, -4, -9, -4][p5];
    const swing = [1, 0.72, 0.22, -0.15, 0.6][p5];
    const hipY = -33 + bob;
    const neckY = -72 + bob;
    const headY = -91 + bob;
    headTopY = headY - 21;

    ctx.beginPath();
    ctx.moveTo(-1, neckY + 4);
    ctx.quadraticCurveTo(-18 * swing - 6, neckY + 14, -28 * swing - 8, neckY + 26);
    ctx.stroke();
    drawBoxyFist(ctx, -28 * swing - 10, neckY + 28, 10, -20, bgFill);

    const backFootX = [-26, -24, -14, -6, -22][p5];
    const backFootY = [-4, -14, -12, -16, 0][p5];
    ctx.beginPath();
    ctx.moveTo(-4, hipY);
    ctx.quadraticCurveTo(backFootX * 0.55, hipY + 18, backFootX, backFootY);
    ctx.stroke();
    drawShoe(ctx, backFootX - 2, backFootY, 1, 15, 7.5, bgFill);

    ctx.beginPath();
    ctx.moveTo(2, neckY);
    ctx.quadraticCurveTo(1, (neckY + hipY) * 0.5, -4, hipY);
    ctx.stroke();

    const frontFootX = [20, 12, 3, -1, 15][p5];
    const frontFootY = [-1, 0, 0, 0, -10][p5];
    ctx.beginPath();
    ctx.moveTo(-4, hipY);
    ctx.quadraticCurveTo(frontFootX * 0.65 + 8, hipY + 12, frontFootX, frontFootY);
    ctx.stroke();
    drawShoe(ctx, frontFootX - 3, frontFootY, 1, 16, 8, bgFill);

    ctx.beginPath();
    ctx.moveTo(2, neckY + 5);
    ctx.quadraticCurveTo(12 * swing + 6, neckY + 24, 24 * swing + 10, neckY + 16);
    ctx.stroke();
    drawBoxyFist(ctx, 24 * swing + 13, neckY + 14, 10, 10, bgFill);

    if (briefcase) {
      ctx.beginPath();
      ctx.roundRect(-28 * swing - 19, neckY + 32, 20, 14, 2);
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.stroke();
    }

    drawSketchHead(ctx, 3, headY, 19, bgFill, step, useBoil);
  } else if (pose === 'speak') {
    const bob = p3 === 1 ? -2 : 0;
    const hipY = -34 + bob;
    const neckY = -74 + bob;
    const headY = -93 + bob;
    headTopY = headY - 21;

    ctx.beginPath();
    ctx.moveTo(-3, hipY);
    ctx.lineTo(-10, 0);
    ctx.moveTo(-3, hipY);
    ctx.lineTo(10, 0);
    ctx.stroke();
    drawShoe(ctx, -12, 0, 1, 15, 7, bgFill);
    drawShoe(ctx, 8, 0, 1, 16, 7.5, bgFill);

    ctx.beginPath();
    ctx.moveTo(0, neckY);
    ctx.quadraticCurveTo(-2, (neckY + hipY) * 0.5, -3, hipY);
    ctx.stroke();

    if (tie) {
      ctx.beginPath();
      ctx.moveTo(3, neckY + 3);
      ctx.lineTo(8, neckY + 23);
      ctx.lineTo(5, neckY + 29);
      ctx.lineTo(2, neckY + 23);
      ctx.closePath();
      ctx.fillStyle = accentColor;
      ctx.fill();
    }

    // Back arm gesturing firmly
    ctx.beginPath();
    ctx.moveTo(-1, neckY + 5);
    ctx.quadraticCurveTo(-18, neckY + 22, -12, neckY + 34);
    ctx.stroke();
    drawBoxyFist(ctx, -11, neckY + 36, 9.5, 8, bgFill);

    // Front emphatic hand chop/raise
    const handX = [31, 36, 25][p3];
    const handY = [neckY + 4, neckY - 8, neckY + 14][p3];
    ctx.beginPath();
    ctx.moveTo(2, neckY + 6);
    ctx.quadraticCurveTo(15, neckY + 20, handX, handY);
    ctx.stroke();
    drawBoxyFist(ctx, handX + 3, handY - 2, 10, -16, bgFill);

    drawSketchHead(ctx, 1, headY, 19, bgFill, step, useBoil);
  } else if (pose === 'sprint') {
    const bob = [0, -6, 2, -7][p4];
    const hipY = -32 + bob;
    const neckY = -65 + bob;
    const headY = -81 + bob;
    headTopY = headY - 20;
    const stride = [1, 0.35, -0.95, -0.2][p4];

    ctx.beginPath();
    ctx.moveTo(-7, hipY);
    ctx.lineTo(-7 - 20 * stride, hipY + 15);
    ctx.lineTo(-24 - 16 * stride, hipY + 25);
    ctx.stroke();
    drawShoe(ctx, -28 - 16 * stride, hipY + 25, 1, 14, 7, bgFill);

    ctx.beginPath();
    ctx.moveTo(-7, hipY);
    ctx.lineTo(14 + 18 * stride, hipY + 13);
    ctx.lineTo(18 + 16 * stride, Math.min(0, hipY + 30));
    ctx.stroke();
    drawShoe(ctx, 15 + 16 * stride, Math.min(0, hipY + 30), 1, 15, 7.5, bgFill);

    ctx.beginPath();
    ctx.moveTo(14, neckY);
    ctx.quadraticCurveTo(4, (neckY + hipY) * 0.5, -7, hipY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(12, neckY + 4);
    ctx.lineTo(-12 * stride - 6, neckY + 20);
    ctx.moveTo(14, neckY + 5);
    ctx.lineTo(28 + 12 * stride, neckY + 10);
    ctx.stroke();
    drawBoxyFist(ctx, 31 + 12 * stride, neckY + 9, 9.5, 18, bgFill);

    drawSketchHead(ctx, 21, headY, 18, bgFill, step, useBoil);
  } else if (pose === 'intercept') {
    const hipY = -30;
    const neckY = -66;
    const headY = -84;
    headTopY = headY - 20;

    ctx.beginPath();
    ctx.moveTo(-4, hipY);
    ctx.lineTo(-26, 0);
    ctx.moveTo(-4, hipY);
    ctx.lineTo(20, 0);
    ctx.stroke();
    drawShoe(ctx, -28, 0, 1, 16, 7.5, bgFill);
    drawShoe(ctx, 18, 0, 1, 16, 7.5, bgFill);

    ctx.beginPath();
    ctx.moveTo(12, neckY);
    ctx.lineTo(-4, hipY);
    ctx.stroke();

    if (tie) {
      ctx.beginPath();
      ctx.moveTo(13, neckY + 5);
      ctx.lineTo(6, neckY + 22);
      ctx.lineTo(3, neckY + 26);
      ctx.lineTo(1, neckY + 20);
      ctx.closePath();
      ctx.fillStyle = accentColor;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(11, neckY + 4);
    ctx.lineTo(38, neckY + 5);
    ctx.moveTo(10, neckY + 11);
    ctx.lineTo(35, neckY + 19);
    ctx.stroke();
    drawBoxyFist(ctx, 41, neckY + 4, 10, 0, bgFill);
    drawBoxyFist(ctx, 38, neckY + 19, 10, 10, bgFill);

    drawSketchHead(ctx, 18, headY, 18.5, bgFill, step, useBoil);
  } else if (pose === 'halted') {
    const hipY = -32;
    const neckY = -68;
    const headY = -86;
    headTopY = headY - 20;

    ctx.beginPath();
    ctx.moveTo(3, hipY);
    ctx.lineTo(-12, 0);
    ctx.moveTo(3, hipY);
    ctx.lineTo(20, -4);
    ctx.stroke();
    drawShoe(ctx, -14, 0, 1, 15, 7, bgFill);
    drawShoe(ctx, 18, -4, 1, 15, 7, bgFill);

    ctx.beginPath();
    ctx.moveTo(-12, neckY);
    ctx.lineTo(3, hipY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-11, neckY + 4);
    ctx.lineTo(-27, neckY - 12);
    ctx.moveTo(-10, neckY + 6);
    ctx.lineTo(12, neckY - 10);
    ctx.stroke();
    drawBoxyFist(ctx, -29, neckY - 14, 9.5, -22, bgFill);
    drawBoxyFist(ctx, 14, neckY - 12, 9.5, 22, bgFill);

    drawSketchHead(ctx, -16, headY, 18, bgFill, step, useBoil);
  } else if (pose === 'look-up') {
    const hipY = -34;
    const neckY = -74;
    const headY = -94;
    headTopY = headY - 21;

    ctx.beginPath();
    ctx.moveTo(0, hipY);
    ctx.lineTo(-10, 0);
    ctx.moveTo(0, hipY);
    ctx.lineTo(10, 0);
    ctx.stroke();
    drawShoe(ctx, -12, 0, 1, 15, 7, bgFill);
    drawShoe(ctx, 8, 0, 1, 16, 7.5, bgFill);

    // Leaning backward staring way UP!
    ctx.beginPath();
    ctx.moveTo(-6, neckY);
    ctx.quadraticCurveTo(-2, (neckY + hipY) * 0.5, 0, hipY);
    ctx.stroke();

    if (tie) {
      ctx.beginPath();
      ctx.moveTo(-3, neckY + 5);
      ctx.lineTo(2, neckY + 23);
      ctx.lineTo(-1, neckY + 28);
      ctx.lineTo(-5, neckY + 22);
      ctx.closePath();
      ctx.fillStyle = accentColor;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(-5, neckY + 5);
    ctx.lineTo(-16, neckY + 34);
    ctx.moveTo(-4, neckY + 6);
    ctx.lineTo(15, neckY + 22);
    ctx.lineTo(2, hipY - 2);
    ctx.stroke();
    drawBoxyFist(ctx, -17, neckY + 36, 9.5, 0, bgFill);

    if (briefcase) {
      ctx.beginPath();
      ctx.roundRect(-27, neckY + 40, 20, 14, 2);
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.stroke();
    }

    drawSketchHead(ctx, -9, headY, 19, bgFill, step, useBoil, true);
  } else if (pose === 'seated') {
    const neckY = -44;
    const headY = -62;
    headTopY = headY - 18;
    ctx.beginPath();
    ctx.moveTo(0, neckY);
    ctx.lineTo(0, -14);
    ctx.moveTo(0, neckY + 6);
    ctx.lineTo(18, -20);
    ctx.stroke();
    drawSketchHead(ctx, 0, headY, 16, bgFill, step, useBoil);
  }

  ctx.restore();

  if (showLabel && label) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = mutedColor;
    ctx.font = `700 ${Math.round(12 * scale)}px ${FONT_BODY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(label.toUpperCase(), x, footY + headTopY * scale - 12 * scale);
    ctx.restore();
  }
}

// ── Kinetic Stacked Display Stamp (No Pill Boxes — Pure Bold Editorial Typography) ──
function drawKineticWordStamp(
  ctx: CanvasRenderingContext2D,
  lines: Array<{ text: string; accent?: boolean }>,
  x: number,
  y: number,
  fontSize: number,
  progress: number,
  inkColor: string,
  accentColor: string,
  align: CanvasTextAlign = 'center'
): void {
  if (progress <= 0.01) return;
  const lineHeight = fontSize * 1.06;
  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  lines.forEach((line, idx) => {
    const p = clamp((progress - idx * 0.14) / 0.55, 0, 1);
    if (p <= 0.01) return;
    const pop = easeOutBack(p);
    const yOff = (1 - easeOutQuart(p)) * fontSize * 0.45;
    const ly = y + idx * lineHeight + yOff;

    ctx.save();
    ctx.translate(x, ly);
    ctx.scale(lerp(0.86, 1.0, pop), lerp(0.86, 1.0, pop));
    ctx.globalAlpha = clamp(p * 1.4, 0, 1);
    ctx.font = `900 ${Math.round(fontSize)}px ${FONT_DISPLAY}`;
    ctx.fillStyle = line.accent ? accentColor : inkColor;
    ctx.fillText(line.text.toUpperCase(), 0, 0);

    // Subtle crisp accent rule under emphasized word
    if (line.accent) {
      const m = ctx.measureText(line.text.toUpperCase()).width;
      const rx = align === 'center' ? -m * 0.5 : align === 'left' ? 0 : -m;
      ctx.fillStyle = accentColor;
      ctx.fillRect(rx, fontSize * 0.48, m * easeOutQuart(p), Math.max(2.5, fontSize * 0.07));
    }
    ctx.restore();
  });
  ctx.restore();
}

// ── Main 60fps Cinematic 2.5D Renderer (Study 42 — 7 Dynamic Camera Cuts in 10.00s!) ──
export function renderSaBriefingFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layersInput?: Partial<SaBriefingLayerFlags>,
  copyInput?: Partial<SaBriefingCustomCopy>
): void {
  const layers: SaBriefingLayerFlags = {
    ...DEFAULT_SA_BRIEFING_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: SaBriefingCustomCopy = {
    ...DEFAULT_SA_BRIEFING_COPY,
    ...(copyInput ?? {}),
  };

  const baseTheme = THEMES[copy.theme] ?? THEMES['classic-noir'];
  const t = ((timeSec % SA_BRIEFING_DURATION) + SA_BRIEFING_DURATION) % SA_BRIEFING_DURATION;
  const step = Math.floor(t * 10);

  // 2-frame inverted white-on-black impact flash right on the 4.50s commission tackle!
  const isImpactFlash = t >= 4.48 && t < 4.55;
  const theme = isImpactFlash
    ? {
        ...baseTheme,
        bg: baseTheme.ink,
        ink: baseTheme.bg,
        muted: baseTheme.bg,
        ghost: 'rgba(0,0,0,0.12)',
      }
    : baseTheme;

  // 1. Solid Background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, width, height);

  const unit = Math.min(width / 576, height / 1024);
  const cx = width * 0.5;
  const stageTop = (height - 1024 * unit) * 0.5;

  // =========================================================================
  // BEAT 01 (0.00–3.35s): 3 CINEMATIC ANGLES
  //   Shot 1 (0.00–1.05s): Low-angle tight tracking shot on walking Host (-3.5° tilt)
  //   Shot 2 (1.05–2.25s): Macro 2.05× push-in on Podium Speaker + MPs in 2.5D depth
  //   Shot 3 (2.25–3.35s): Vertical CAMERA CRANE-UP into sky -> JAN 1 AGOA shipping route!
  // =========================================================================
  if (t < 3.35) {
    if (t < 1.05) {
      // ── SHOT 1: TIGHT LOW-ANGLE TRACKING OPENER ──
      const p = clamp(t / 1.05, 0, 1);
      const hostWorldX = lerp(-120, 75, p);
      const cam: CameraRig = {
        x: hostWorldX + 20,
        y: -48,
        zoom: lerp(1.85, 1.55, easeOutCubic(p)),
        tiltDeg: lerp(-4.5, -1.5, easeOutCubic(p)),
        shakeX: 0,
        shakeY: 0,
      };

      // Far parallax giant ghost typography rushing behind the walking host!
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 0.42);
      ctx.fillStyle = theme.ghost;
      ctx.font = `900 175px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText('SA', 15, -60);
      ctx.fillText('NEWS', 15, 95);
      ctx.restore();

      // Main 2.5D world plane: angled perspective road + walking stickman
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 1.0);

      // Perspective chalk horizon + moving depth tick marks (creates real 3D forward motion!)
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-420, 20);
      ctx.lineTo(420, 20);
      ctx.stroke();

      // Perspective diagonal receding ticks rushing past beneath the host
      ctx.strokeStyle = theme.subtleRule;
      ctx.lineWidth = 2.0;
      const tickShift = (step * 28) % 90;
      for (let gx = -360; gx <= 450; gx += 90) {
        const tx = gx - tickShift;
        ctx.beginPath();
        ctx.moveTo(tx, 20);
        ctx.lineTo(tx - 48, 88);
        ctx.stroke();
      }

      if (layers.stickmanActors) {
        drawStickman(ctx, {
          x: hostWorldX,
          footY: 20,
          scale: 1.15,
          dir: 1,
          pose: 'walk',
          step,
          bgFill: theme.bg,
          inkColor: theme.ink,
          accentColor: theme.accent,
          useBoil: layers.subtleInkBoil,
          mutedColor: theme.muted,
        });
      }
      ctx.restore();

      // Kinetic opener title slamming cleanly in upper-left editorial column
      if (layers.syncedCaptions) {
        drawKineticWordStamp(
          ctx,
          [
            { text: copy.channelHeader.split(' ')[0] || 'SA' },
            { text: copy.channelHeader.split(' ').slice(1).join(' ') || 'BRIEFING', accent: true },
          ],
          width * 0.5,
          stageTop + 215 * unit,
          56 * unit,
          clamp(t / 0.55, 0, 1),
          theme.ink,
          theme.accent,
          'center'
        );
      }
    } else {
      // ── SHOT 2 (1.05–2.25s) MACRO PODIUM PUSH-IN -> SHOT 3 (2.25–3.35s) VERTICAL CRANE-UP TO AGOA! ──
      const localT = t - 1.05; // 0.00 -> 2.30s
      const craneUp = smoothstep(1.12, 1.72, localT); // Camera literally cranes straight UP into the sky!
      const enterWhip = easeOutQuart(clamp(localT / 0.34, 0, 1));

      const cam: CameraRig = {
        x: lerp(-180, -35, enterWhip) + craneUp * 65,
        y: lerp(-65, -78, clamp(localT / 1.1, 0, 1)) - craneUp * 375, // CRANES UP 375px!
        zoom: lerp(1.55, 1.98, easeOutCubic(clamp(localT / 1.1, 0, 1))) - craneUp * 0.68,
        tiltDeg: lerp(2.8, 1.2, enterWhip) - craneUp * 2.5,
        shakeX: 0,
        shakeY: 0,
      };

      // Far parallax plane (0.45×): Giant architectural typography behind Parliament & sky!
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 0.45);
      ctx.fillStyle = theme.ghost;
      ctx.textAlign = 'center';
      ctx.font = `900 135px ${FONT_DISPLAY}`;
      ctx.fillText('GNU', 25, -40);
      ctx.font = `900 165px ${FONT_DISPLAY}`;
      ctx.fillText('AGOA', 25, -245);
      ctx.restore();

      // Mid-ground world plane (1.0×): National Assembly Podium at y=20 AND Upper Sky AGOA Route at y=-440!
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 1.0);

      // Perspective angled parliamentary floor line
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-420, 20);
      ctx.lineTo(480, 20);
      ctx.stroke();

      // Background seated MPs (slightly recessed & dimmed for cinematic depth of field!)
      if (layers.stickmanActors) {
        [105, 148, 191].forEach((mx, i) => {
          drawStickman(ctx, {
            x: mx,
            footY: 16,
            scale: 0.72,
            dir: -1,
            pose: 'seated',
            step: step + i,
            bgFill: theme.bg,
            inkColor: theme.ink,
            accentColor: theme.accent,
            useBoil: layers.subtleInkBoil,
            mutedColor: theme.muted,
            alpha: 0.42,
          });
        });

        // Curved bench line behind speaker
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.strokeStyle = theme.ink;
        ctx.fillStyle = theme.bg;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(72, -12, 152, 28, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Hero Speaker at Podium (macro-framed on left-center!)
        drawStickman(ctx, {
          x: -72,
          footY: 20,
          scale: 1.12,
          dir: 1,
          pose: 'speak',
          step,
          bgFill: theme.bg,
          inkColor: theme.ink,
          accentColor: theme.accent,
          useBoil: layers.subtleInkBoil,
          tie: true,
          label: copy.beat1SpeakerLabel,
          showLabel: layers.characterLabels,
          mutedColor: theme.muted,
        });
      }

      // Sculpted Podium + Gooseneck Mic in foreground
      ctx.save();
      ctx.strokeStyle = theme.ink;
      ctx.fillStyle = theme.bg;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-54, 20);
      ctx.lineTo(-60, -44);
      ctx.lineTo(-10, -44);
      ctx.lineTo(-18, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-66, -44);
      ctx.lineTo(-4, -52);
      ctx.moveTo(-36, -48);
      ctx.quadraticCurveTo(-38, -68, -50, -70);
      ctx.stroke();
      ctx.restore();

      // ── UPPER SKY STAGE (revealed when camera CRANES UP at 2.25s!) ──
      if (layers.chalkSubtextProps) {
        const skyY = -430;
        const routeP = easeOutCubic(clamp((localT - 1.15) / 0.95, 0, 1));

        ctx.save();
        ctx.strokeStyle = theme.ink;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';

        // Sweeping curved global export arc across the upper sky!
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(-185, skyY + 55);
        ctx.quadraticCurveTo(0, skyY - 120, 155, skyY + 18);
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated hand-drawn shipping container riding ALONG the curved export arc!
        const u = routeP;
        const bx = (1 - u) * (1 - u) * -185 + 2 * (1 - u) * u * 0 + u * u * 105;
        const by = (1 - u) * (1 - u) * (skyY + 55) + 2 * (1 - u) * u * (skyY - 120) + u * u * (skyY + 18);

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(lerp(-0.42, 0.25, u));
        ctx.fillStyle = theme.bg;
        ctx.beginPath();
        ctx.rect(-34, -22, 68, 42);
        ctx.fill();
        ctx.stroke();
        for (let r = -18; r <= 18; r += 18) {
          ctx.beginPath();
          ctx.moveTo(r, -20);
          ctx.lineTo(r, 18);
          ctx.stroke();
        }
        ctx.restore();

        // Bold Calendar Stamp ("JAN 1" with crimson top header bar!)
        const calX = 148;
        const calY = skyY + 12;
        ctx.fillStyle = theme.bg;
        ctx.beginPath();
        ctx.roundRect(calX - 42, calY - 46, 84, 88, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = theme.accent;
        ctx.beginPath();
        ctx.roundRect(calX - 40, calY - 44, 80, 24, [6, 6, 0, 0]);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 14px ${FONT_DISPLAY}`;
        ctx.textAlign = 'center';
        ctx.fillText('DEADLINE', calX, calY - 27);

        ctx.fillStyle = theme.ink;
        ctx.font = `900 34px ${FONT_DISPLAY}`;
        ctx.fillText('JAN 1', calX, calY + 20);

        // Subtext line beneath arc
        ctx.fillStyle = theme.muted;
        ctx.font = `700 15px ${FONT_BODY}`;
        ctx.fillText(copy.beat1PropLabel.toUpperCase(), 0, skyY + 98);
        ctx.restore();
      }

      ctx.restore();

      // Dynamic Kinetic Headline Overlay (swaps cleanly when camera cranes up!)
      if (layers.syncedCaptions) {
        if (craneUp < 0.5) {
          drawKineticWordStamp(
            ctx,
            [
              { text: 'NOT STEPPING', accent: false },
              { text: 'DOWN.', accent: true },
            ],
            width * 0.5,
            stageTop + 220 * unit,
            48 * unit,
            clamp((localT - 0.15) / 0.55, 0, 1),
            theme.ink,
            theme.accent,
            'center'
          );
        } else {
          drawKineticWordStamp(
            ctx,
            [
              { text: 'AGOA TRADE' },
              { text: 'DEADLINE', accent: true },
            ],
            width * 0.5,
            stageTop + 210 * unit,
            46 * unit,
            clamp((localT - 1.38) / 0.55, 0, 1),
            theme.ink,
            theme.accent,
            'center'
          );
        }
      }
    }
  }

  // =========================================================================
  // BEAT 02 (3.35–6.45s): ACTION CAMERA — TRACKING SPRINT -> IMPACT SHAKE -> PADLOCK SLAM
  //   Shot 4 (3.35–5.25s): High-speed 1.85× side-tracking sprint -> -6° Dutch impact cut & shake!
  //   Shot 5 (5.25–6.45s): Snap zoom-out & massive chalk padlock slam overhead!
  // =========================================================================
  else if (t < 6.45) {
    const lt = t - 3.35; // 0.00 -> 3.10s
    const impactT = 1.13; // t = 4.48s exact impact!
    const lockCutT = 1.90; // t = 5.25s hard cut to giant padlock slam!

    if (lt < lockCutT) {
      // ── SHOT 4: TIGHT TRACKING SPRINT -> SUDDEN DUTCH-TILT INTERCEPT + CAMERA SHAKE! ──
      const sprintP = clamp(lt / impactT, 0, 1);
      const runnerX =
        lt < impactT
          ? lerp(-240, -18, sprintP)
          : -18 - easeOutCubic(clamp((lt - impactT) / 0.45, 0, 1)) * 22;

      const blockerX =
        lt < impactT - 0.35
          ? 140
          : lerp(140, 42, easeOutQuart(clamp((lt - (impactT - 0.35)) / 0.38, 0, 1)));

      // Real dampened camera recoil shake right after impact!
      let shakeX = 0;
      let shakeY = 0;
      if (lt >= impactT && lt < impactT + 0.45) {
        const decay = Math.exp(-(lt - impactT) * 9.5);
        shakeX = Math.sin((lt - impactT) * 85) * 14 * decay;
        shakeY = Math.cos((lt - impactT) * 95) * 10 * decay;
      }

      // Camera tracks tightly alongside the sprinter, then SNAPS wider & tilts -6° on impact!
      const cam: CameraRig =
        lt < impactT
          ? {
              x: runnerX + 45,
              y: -42,
              zoom: 1.82,
              tiltDeg: -3.8,
              shakeX: 0,
              shakeY: 0,
            }
          : {
              x: 15,
              y: -52,
              zoom: lerp(1.58, 1.38, easeOutCubic((lt - impactT) / 0.6)),
              tiltDeg: lerp(-7.5, -2.5, easeOutCubic((lt - impactT) / 0.6)),
              shakeX,
              shakeY,
            };

      // Parallax speed-lines / giant PRETORIA backdrop
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 0.42);
      ctx.fillStyle = theme.ghost;
      ctx.font = `900 132px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText('PRETORIA', 0, -50);

      // Horizontal manga speed streaks while charging!
      if (lt < impactT) {
        ctx.strokeStyle = theme.subtleRule;
        ctx.lineWidth = 2.0;
        const streakShift = (step * 75) % 240;
        for (let i = 0; i < 9; i++) {
          const sy = -220 + i * 52;
          const sx = 240 - ((streakShift + i * 67) % 480);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 95, sy);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Main Action Stage
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 1.0);

      // Ground line
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-450, 20);
      ctx.lineTo(450, 20);
      ctx.stroke();

      // Seated Evidence Leaders on far right behind perspective desk
      if (layers.stickmanActors) {
        [175, 222].forEach((ex, i) => {
          drawStickman(ctx, {
            x: ex,
            footY: 20,
            scale: 0.9,
            dir: -1,
            pose: 'seated',
            step: step + i,
            bgFill: theme.bg,
            inkColor: theme.ink,
            accentColor: theme.accent,
            useBoil: layers.subtleInkBoil,
            mutedColor: theme.muted,
          });
        });

        ctx.save();
        ctx.strokeStyle = theme.ink;
        ctx.fillStyle = theme.bg;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(142, -14, 112, 34, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Charging Runner -> Recoiled Halted Figure
        drawStickman(ctx, {
          x: runnerX,
          footY: 20,
          scale: 1.05,
          dir: 1,
          pose: lt < impactT ? 'sprint' : 'halted',
          step,
          bgFill: theme.bg,
          inkColor: theme.ink,
          accentColor: theme.accent,
          useBoil: layers.subtleInkBoil,
          mutedColor: theme.muted,
        });

        // Spokesperson Intercepting!
        drawStickman(ctx, {
          x: blockerX,
          footY: 20,
          scale: 1.08,
          dir: -1,
          pose: lt < impactT - 0.12 ? 'walk' : 'intercept',
          step,
          bgFill: theme.bg,
          inkColor: theme.ink,
          accentColor: theme.accent,
          useBoil: layers.subtleInkBoil,
          tie: true,
          label: copy.beat2LeftLabel,
          showLabel: layers.characterLabels && lt >= impactT - 0.25,
          mutedColor: theme.muted,
        });

        // Dramatic Manga Radial Impact Rays on Collision!
        if (lt >= impactT && lt < impactT + 0.65) {
          const bp = (lt - impactT) / 0.65;
          const bx = 12;
          const by = -45;
          ctx.save();
          ctx.strokeStyle = theme.accent;
          ctx.lineWidth = 3.4;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 1 - bp;
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * Math.PI * 2 + 0.2;
            const r0 = 18 + bp * 16;
            const r1 = 48 + bp * 44;
            ctx.beginPath();
            ctx.moveTo(bx + Math.cos(ang) * r0, by + Math.sin(ang) * r0);
            ctx.lineTo(bx + Math.cos(ang) * r1, by + Math.sin(ang) * r1);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      ctx.restore();

      // Kinetic Punch Text!
      if (layers.syncedCaptions) {
        if (lt < impactT) {
          drawKineticWordStamp(
            ctx,
            [{ text: 'HEARING' }, { text: 'DISRUPTED', accent: true }],
            width * 0.5,
            stageTop + 215 * unit,
            46 * unit,
            clamp(lt / 0.45, 0, 1),
            theme.ink,
            theme.accent,
            'center'
          );
        } else {
          drawKineticWordStamp(
            ctx,
            [{ text: 'INTERCEPTED!', accent: true }],
            width * 0.5,
            stageTop + 215 * unit,
            54 * unit,
            clamp((lt - impactT) / 0.3, 0, 1),
            theme.ink,
            theme.accent,
            'center'
          );
        }
      }
    } else {
      // ── SHOT 5 (5.25–6.45s): HARD GRAPHIC ANGLE CUT — MONUMENTAL PADLOCK SLAM! ──
      const pt = lt - lockCutT; // 0.00 -> 1.20s
      const slamP = easeOutExpo(clamp(pt / 0.28, 0, 1));
      const shakeDecay = pt > 0.16 && pt < 0.5 ? Math.exp(-(pt - 0.16) * 12) : 0;

      const cam: CameraRig = {
        x: 0,
        y: 0,
        zoom: lerp(1.32, 1.04, slamP),
        tiltDeg: lerp(3.5, 0, slamP),
        shakeX: Math.sin(pt * 95) * 9 * shakeDecay,
        shakeY: Math.cos(pt * 110) * 11 * shakeDecay,
      };

      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 1.0);

      if (layers.chalkSubtextProps) {
        const dropY = (1 - slamP) * -280;
        const shackleSnap = easeOutQuart(clamp((pt - 0.14) / 0.22, 0, 1));
        const shackleLift = (1 - shackleSnap) * 44;

        ctx.save();
        ctx.translate(0, -30 + dropY);
        ctx.strokeStyle = theme.ink;
        ctx.fillStyle = theme.bg;
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Huge architectural chalk shackle snapping down!
        ctx.beginPath();
        ctx.arc(0, -58 - shackleLift, 48, Math.PI, 0, false);
        ctx.lineTo(48, -10);
        ctx.moveTo(-48, -58 - shackleLift);
        ctx.lineTo(-48, -10);
        ctx.stroke();

        // Padlock body
        ctx.beginPath();
        ctx.roundRect(-78, -12, 156, 118, 16);
        ctx.fill();
        ctx.stroke();

        // Crimson keyhole accent
        ctx.fillStyle = theme.accent;
        ctx.beginPath();
        ctx.arc(0, 36, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-5, 42, 10, 30);
        ctx.restore();
      }
      ctx.restore();

      if (layers.syncedCaptions) {
        drawKineticWordStamp(
          ctx,
          [{ text: copy.beat2LockLabel, accent: false }],
          width * 0.5,
          stageTop + 690 * unit,
          36 * unit,
          clamp((pt - 0.16) / 0.35, 0, 1),
          theme.ink,
          theme.accent,
          'center'
        );
      }
    }
  }

  // =========================================================================
  // BEAT 03 (6.45–10.00s): DRAMATIC VERTICAL CRANE + WORM'S-EYE PERSPECTIVE!
  //   Shot 6 (6.45–8.35s): Tight 2.25× macro on Mayor -> CRANES UP & PULLS BACK to giant R9.5B cliff!
  //   Shot 7 (8.35–10.00s): Low-angle Worm's-Eye 2-Point Perspective Metro Centre + 3,000 marching in!
  // =========================================================================
  else {
    const lt = t - 6.45; // 0.00 -> 3.55s
    const cutToTowerT = 1.90; // t = 8.35s hard whip-cut to Worm's-Eye Metro Centre!

    if (lt < cutToTowerT) {
      // ── SHOT 6: MACRO MAYOR -> DRAMATIC VERTICAL CRANE-UP & SCALE PULLBACK TO MONOLITHIC R9.5B CLIFF! ──
      const craneP = easeOutCubic(clamp((lt - 0.42) / 1.15, 0, 1));
      const dropShake = lt > 0.35 && lt < 0.72 ? Math.exp(-(lt - 0.35) * 10) : 0;

      // Starts zoomed 2.2× dead-tight on tiny Mayor at (-155, -20), then pulls WAY back & cranes UP to show the sky-scraping R9.5B cliff!
      const cam: CameraRig = {
        x: lerp(-145, 20, craneP),
        y: lerp(-35, -135, craneP),
        zoom: lerp(2.25, 0.86, craneP),
        tiltDeg: lerp(-2.5, 1.8, craneP),
        shakeX: Math.sin(lt * 80) * 6 * dropShake,
        shakeY: Math.cos(lt * 95) * 12 * dropShake,
      };

      // Far parallax plane (0.45×)
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 0.45);
      ctx.fillStyle = theme.ghost;
      ctx.font = `900 130px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText('EMFULENI', 20, -290);
      ctx.restore();

      // World plane (1.0×)
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 1.0);

      // Ground horizon line
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-480, 40);
      ctx.lineTo(520, 40);
      ctx.stroke();

      // Tiny Mayor with Briefcase stepping up & craning neck straight UP!
      if (layers.stickmanActors) {
        const walkIn = easeOutCubic(clamp(lt / 0.42, 0, 1));
        drawStickman(ctx, {
          x: lerp(-235, -155, walkIn),
          footY: 40,
          scale: 0.92,
          dir: 1,
          pose: lt < 0.42 ? 'walk' : 'look-up',
          step,
          bgFill: theme.bg,
          inkColor: theme.ink,
          accentColor: theme.accent,
          useBoil: layers.subtleInkBoil,
          tie: true,
          briefcase: true,
          label: copy.beat3ActorLabel,
          showLabel: layers.characterLabels,
          mutedColor: theme.muted,
        });
      }

      // SKY-SCRAPING MONOLITHIC R9.5B CHALK CLIFF BOULDER (towers 390px tall over the 95px stickman!!)
      if (layers.chalkSubtextProps) {
        const dropP = easeOutQuart(clamp((lt - 0.15) / 0.32, 0, 1));
        const by = 40 - (1 - dropP) * 240;
        const bx = 95;

        ctx.save();
        ctx.strokeStyle = theme.ink;
        ctx.fillStyle = theme.bg;
        ctx.lineWidth = 4.2;
        ctx.lineJoin = 'round';

        ctx.beginPath();
        ctx.moveTo(bx - 165, by);
        ctx.lineTo(bx - 195, by - 145);
        ctx.lineTo(bx - 125, by - 310);
        ctx.lineTo(bx - 10, by - 385);
        ctx.lineTo(bx + 145, by - 325);
        ctx.lineTo(bx + 195, by - 150);
        ctx.lineTo(bx + 175, by);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Architectural chalk rock facets
        ctx.lineWidth = 2.0;
        ctx.strokeStyle = theme.subtleRule;
        ctx.beginPath();
        ctx.moveTo(bx - 125, by - 310);
        ctx.lineTo(bx - 65, by - 190);
        ctx.lineTo(bx - 110, by - 75);
        ctx.moveTo(bx + 145, by - 325);
        ctx.lineTo(bx + 80, by - 210);
        ctx.lineTo(bx + 125, by - 90);
        ctx.stroke();

        // MONUMENTAL R9.5B Carved Straight Across the Cliff Face!
        ctx.fillStyle = theme.ink;
        ctx.font = `900 108px ${FONT_DISPLAY}`;
        ctx.textAlign = 'center';
        ctx.fillText(copy.beat3BoulderStat, bx, by - 165);

        ctx.fillStyle = theme.accent;
        ctx.font = `800 24px ${FONT_DISPLAY}`;
        ctx.fillText('LIABILITIES · 10 NEW MMCS', bx, by - 115);
        ctx.restore();
      }

      ctx.restore();
    } else {
      // ── SHOT 7 (8.35–10.00s): WORM'S-EYE LOW-ANGLE PERSPECTIVE LOOKING UP AT METRO CENTRE! ──
      const wt = lt - cutToTowerT; // 0.00 -> 1.65s
      const whipIn = easeOutQuart(clamp(wt / 0.36, 0, 1));

      // Camera sits low near the sidewalk looking UP & tilted slightly right as the tower looms!
      const cam: CameraRig = {
        x: lerp(180, 10, whipIn),
        y: lerp(-60, -95, clamp(wt / 1.65, 0, 1)),
        zoom: lerp(1.22, 1.06, clamp(wt / 1.65, 0, 1)),
        tiltDeg: lerp(5.5, 2.2, whipIn),
        shakeX: 0,
        shakeY: 0,
      };

      // Far parallax giant "3,000" towering behind the building roofline!
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 0.5);
      ctx.fillStyle = theme.ghost;
      ctx.font = `900 190px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText('3,000', -10, -210);
      ctx.restore();

      // Main 2-Point Perspective Stage!
      ctx.save();
      applyCamera(ctx, width, height, unit, cam, 1.0);

      // Angled receding sidewalk road leading straight toward the Metro Centre doors!
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-360, 165);
      ctx.lineTo(360, 55);
      ctx.stroke();

      // Second receding curb line creating true 3D road depth
      ctx.strokeStyle = theme.subtleRule;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-360, 225);
      ctx.lineTo(360, 82);
      ctx.stroke();

      // 2-Point Perspective Metro Centre Office Tower looming dramatically UPWARD!
      if (layers.chalkSubtextProps) {
        ctx.save();
        ctx.strokeStyle = theme.ink;
        ctx.fillStyle = theme.bg;
        ctx.lineWidth = 3.2;
        ctx.lineJoin = 'round';

        // Front-left lit face (trapezoid tapering upward for dramatic worm's-eye foreshortening!)
        ctx.beginPath();
        ctx.moveTo(-25, 114);
        ctx.lineTo(135, 89);
        ctx.lineTo(118, -285);
        ctx.lineTo(-10, -315);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Right-side receding perspective face
        ctx.beginPath();
        ctx.moveTo(135, 89);
        ctx.lineTo(222, 108);
        ctx.lineTo(192, -248);
        ctx.lineTo(118, -285);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Perspective window rows on front face
        ctx.lineWidth = 1.8;
        for (let r = 0; r < 6; r++) {
          const v0 = r / 6;
          const yL = lerp(-275, 18, v0);
          const yR = lerp(-248, 0, v0);
          for (let c = 0; c < 3; c++) {
            const u0 = 0.14 + c * 0.27;
            const u1 = u0 + 0.17;
            const xA = lerp(-12, 128, u0);
            const xB = lerp(-12, 128, u1);
            const yA = lerp(yL, yR, u0);
            const yB = lerp(yL, yR, u1);
            ctx.beginPath();
            ctx.moveTo(xA, yA);
            ctx.lineTo(xB, yB);
            ctx.lineTo(xB, yB + 22);
            ctx.lineTo(xA, yA + 22);
            ctx.closePath();
            ctx.stroke();
          }
        }

        // Illuminated entrance doorway
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(32, 105);
        ctx.lineTo(32, 46);
        ctx.lineTo(80, 39);
        ctx.lineTo(80, 98);
        ctx.stroke();

        // 3 animated 10fps chalk smoke curls drifting up from the fire-hit roofline!
        ctx.strokeStyle = theme.ink;
        ctx.lineWidth = 2.4;
        for (let s = 0; s < 3; s++) {
          const sx = 24 + s * 46;
          const sy = -302 + s * 10;
          const phase = ((step * 0.45 + s * 1.1) % 3) / 3;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(
            sx + Math.sin(step + s) * 18,
            sy - 42 - phase * 22,
            sx - 12,
            sy - 88 - phase * 26
          );
          ctx.stroke();
        }
        ctx.restore();
      }

      // Stickman staff marching UP the angled perspective sidewalk into the Metro Centre!
      if (layers.stickmanActors) {
        const march = (wt * 68) % 90;
        for (let i = 0; i < 4; i++) {
          const prog = clamp((i * 88 + march) / 330, 0, 1);
          const sx = lerp(-240, 22, prog);
          const sy = lerp(146, 106, prog);
          const sc = lerp(1.08, 0.58, prog); // True 3D perspective shrinking as they approach the doors!
          drawStickman(ctx, {
            x: sx,
            footY: sy,
            scale: sc,
            dir: 1,
            pose: 'walk',
            step: step + i * 2,
            bgFill: theme.bg,
            inkColor: theme.ink,
            accentColor: theme.accent,
            useBoil: layers.subtleInkBoil,
            mutedColor: theme.muted,
          });
        }
      }

      ctx.restore();

      // Bold Kinetic Stat Lockup in Upper-Left Space!
      if (layers.syncedCaptions) {
        drawKineticWordStamp(
          ctx,
          [
            { text: copy.beat3BuildingStat, accent: true },
            { text: 'RETURN TO' },
            { text: 'METRO CENTRE' },
          ],
          width * 0.10,
          stageTop + 215 * unit,
          36 * unit,
          clamp(wt / 0.45, 0, 1),
          theme.ink,
          theme.accent,
          'left'
        );
      }
    }
  }

  // =========================================================================
  // MINIMAL CINEMATIC EDITORIAL CHROME (TOP PROGRESS BAR + CLEAN BOTTOM LINE)
  // =========================================================================
  if (layers.headerKicker) {
    ctx.save();
    // Ultra-thin 3-segment TikTok story bar along top safe area
    const barW = width * 0.78;
    const barX = (width - barW) * 0.5;
    const barY = stageTop + 72 * unit;
    const segs = [
      { s: 0.0, e: 3.35 },
      { s: 3.35, e: 6.45 },
      { s: 6.45, e: 10.0 },
    ];
    const gap = 8 * unit;
    const segW = (barW - gap * 2) / 3;
    segs.forEach((seg, idx) => {
      const sx = barX + idx * (segW + gap);
      ctx.fillStyle = theme.subtleRule;
      ctx.fillRect(sx, barY, segW, Math.max(2, 2.4 * unit));
      const fillP = clamp((t - seg.s) / (seg.e - seg.s), 0, 1);
      if (fillP > 0) {
        ctx.fillStyle = theme.ink;
        ctx.fillRect(sx, barY, segW * fillP, Math.max(2, 2.4 * unit));
      }
    });

    // Crisp editorial beat kicker right beneath story bar
    const beatTag =
      t < 3.35 ? copy.beat1Tag : t < 6.45 ? copy.beat2Tag : copy.beat3Tag;
    ctx.fillStyle = theme.muted;
    ctx.font = `700 ${Math.round(12.5 * unit)}px ${FONT_BODY}`;
    ctx.textAlign = 'left';
    ctx.fillText(copy.channelHeader.toUpperCase(), barX, barY + 24 * unit);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.accent;
    ctx.fillText(beatTag.toUpperCase(), barX + barW, barY + 24 * unit);
    ctx.restore();
  }

  // Clean Lower-Third Narrative Caption (only visible during dialogue beats, crisp 2-line punch!)
  if (layers.syncedCaptions && t >= 1.05) {
    const capTop =
      t < 3.35
        ? copy.beat1CaptionTop
        : t < 6.45
        ? copy.beat2CaptionTop
        : copy.beat3CaptionTop;
    const capBot =
      t < 3.35
        ? copy.beat1CaptionBot
        : t < 6.45
        ? copy.beat2CaptionBot
        : copy.beat3CaptionBot;

    const capY = stageTop + 858 * unit;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.ink;
    ctx.font = `800 ${Math.round(21 * unit)}px ${FONT_BODY}`;
    ctx.fillText(capTop, cx, capY);
    ctx.fillStyle = theme.muted;
    ctx.font = `600 ${Math.round(18 * unit)}px ${FONT_BODY}`;
    ctx.fillText(capBot, cx, capY + 30 * unit);
    ctx.restore();
  }
}
