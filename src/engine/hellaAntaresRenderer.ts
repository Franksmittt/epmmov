import {
  DEFAULT_HELLA_ANTARES_COPY,
  DEFAULT_HELLA_ANTARES_LAYERS,
  HELLA_ANTARES_ASSET_PATHS,
  HELLA_ANTARES_DURATION,
  HellaAntaresCustomCopy,
  HellaAntaresImages,
  HellaAntaresLayerFlags,
} from './hellaAntaresTimeline';
import { renderAntaresSilkParticleIntro } from './antaresParticleIntro';

// ── Math & Easing Helpers ──
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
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

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// Deterministic Mulberry32 PRNG
function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Internal Lazy Fallback Asset Cache ──
// Guarantees images load seamlessly even if caller doesn't pass preloaded HTMLImageElements
const fallbackImages: Partial<Record<keyof typeof HELLA_ANTARES_ASSET_PATHS, HTMLImageElement>> = {};
let fallbackInit = false;

function ensureFallbackImages(): void {
  if (fallbackInit || typeof Image === 'undefined') return;
  fallbackInit = true;
  (Object.keys(HELLA_ANTARES_ASSET_PATHS) as Array<keyof typeof HELLA_ANTARES_ASSET_PATHS>).forEach(
    (key) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = HELLA_ANTARES_ASSET_PATHS[key];
      fallbackImages[key] = img;
    }
  );
}

function pickImage(
  images: HellaAntaresImages | undefined,
  key: keyof typeof HELLA_ANTARES_ASSET_PATHS
): HTMLImageElement | null {
  const passed = images?.[key];
  if (passed && passed.complete && passed.naturalWidth > 0) return passed;
  ensureFallbackImages();
  const fb = fallbackImages[key];
  if (fb && fb.complete && fb.naturalWidth > 0) return fb;
  return null;
}

// ── Pre-rendered Crisp Pure-White 5,700K Halo Sprite ──
let haloSpriteCache: HTMLCanvasElement | null = null;
function getWhiteHaloSprite(): HTMLCanvasElement | null {
  if (haloSpriteCache) return haloSpriteCache;
  if (typeof document === 'undefined') return null;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return null;
  const half = size * 0.5;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.14, 'rgba(255,255,255,0.92)');
  grad.addColorStop(0.32, 'rgba(242,248,255,0.48)');
  grad.addColorStop(0.58, 'rgba(220,235,255,0.14)');
  grad.addColorStop(0.82, 'rgba(200,222,250,0.03)');
  grad.addColorStop(1.0, 'rgba(200,222,250,0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  haloSpriteCache = c;
  return c;
}

// ── Act 01: Full-Screen Pure-Newtonian Supernova Intro Simulation ──
// Mirrors the weightless pure-white edge-to-edge explosion + smooth auto-framing collapse
interface SupernovaBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  m: number;
}

interface SupernovaCamera {
  camX: number;
  camY: number;
  camZoom: number;
}

interface SupernovaSim {
  key: string;
  fps: number;
  frames: SupernovaBody[][];
  cameras: SupernovaCamera[];
}

let cachedSupernovaSim: SupernovaSim | null = null;

const INTRO_DETONATE_SEC = 0.85;
const INTRO_COLLAPSE_END_SEC = 3.62;
const R_ORB_ARENA = 0.138;

function orbRadiusFromMass(m: number): number {
  return R_ORB_ARENA * Math.pow(Math.max(0.0004, m), 0.46);
}

function getSupernovaSim(limitX: number, limitY: number): SupernovaSim {
  const key = `${limitX.toFixed(2)}|${limitY.toFixed(2)}`;
  if (cachedSupernovaSim && cachedSupernovaSim.key === key) {
    return cachedSupernovaSim;
  }

  const fps = 60;
  const simDur = INTRO_COLLAPSE_END_SEC - INTRO_DETONATE_SEC; // 2.77s
  const totalFrames = Math.ceil(simDur * fps) + 4;
  const rng = makeRng(90525700); // Antares 9" 52-LED 5700K seed
  const N = 128;
  const orbiterCount = 20;

  const reachScaleX = Math.max(1.0, limitX * 0.96);
  const reachScaleY = Math.max(1.0, limitY * 0.94);

  interface State {
    x: number;
    y: number;
    vx: number;
    vy: number;
    m: number;
    orbitKick: number;
    kicked: boolean;
  }

  let bodies: State[] = [];
  let totalMass = 0;

  for (let i = 0; i < N; i++) {
    const angle = rng() * Math.PI * 2;
    const isOrbiter = i >= N - orbiterCount;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const radialReach = Math.hypot(ux * reachScaleX, uy * reachScaleY);
    const speed = isOrbiter
      ? 6.1 * radialReach * (0.45 + 0.55 * rng())
      : 6.5 * radialReach * (0.16 + 0.88 * Math.pow(rng(), 0.72));
    const mass = isOrbiter
      ? 0.04 + 0.1 * rng()
      : 0.35 + 2.2 * Math.pow(rng(), 2.3);
    totalMass += mass;
    bodies.push({
      x: ux * (0.006 + rng() * 0.015),
      y: uy * (0.006 + rng() * 0.015),
      vx: ux * speed,
      vy: uy * speed,
      m: mass,
      orbitKick: isOrbiter
        ? (rng() < 0.5 ? 1 : -1) * (0.75 + 0.95 * rng())
        : (rng() - 0.5) * 0.48,
      kicked: false,
    });
  }

  for (const b of bodies) b.m /= totalMass;
  // Remove net momentum so system naturally re-centers on the lamp axis
  let px = 0;
  let py = 0;
  for (const b of bodies) {
    px += b.vx * b.m;
    py += b.vy * b.m;
  }
  for (const b of bodies) {
    b.vx -= px * 0.88;
    b.vy -= py * 0.88;
  }

  const dt = 1 / fps;
  const sub = 5;
  const h = dt / sub;
  const eps2 = 0.0032;
  const G = 4.65; // Slightly tighter gravity so full collapse completes gracefully by 3.55s

  const frames: SupernovaBody[][] = [];
  const cameras: SupernovaCamera[] = [];

  let camX = 0;
  let camY = 0;
  let camZoom = 1.0;

  for (let f = 0; f < totalFrames; f++) {
    const elapsed = f * dt;

    // Critically-damped smooth bounding-box framing (weightless feel, zero aggressive chasing)
    let targetX = 0;
    let targetY = 0;
    let targetZ = 1.0;
    if (elapsed > 0.85 && bodies.length > 0) {
      let minX = 9;
      let maxX = -9;
      let minY = 9;
      let maxY = -9;
      for (const b of bodies) {
        if (b.x < minX) minX = b.x;
        if (b.x > maxX) maxX = b.x;
        if (b.y < minY) minY = b.y;
        if (b.y > maxY) maxY = b.y;
      }
      const ramp = clamp((elapsed - 0.85) / 0.55, 0, 1);
      // Taper framing back cleanly to center (0, 0) in final 0.55s so it locks 1:1 with the Antares lamp!
      const lockCenter = 1 - smoothstep(simDur - 0.65, simDur - 0.08, elapsed);
      targetX = (minX + maxX) * 0.5 * ramp * lockCenter;
      targetY = (minY + maxY) * 0.5 * ramp * lockCenter;
      const span = Math.max(
        (maxX - minX) / (limitX * 1.58),
        (maxY - minY) / (limitY * 1.5),
        0.58
      );
      targetZ = 1.0 + (clamp(1.06 / Math.max(0.85, span), 0.82, 1.05) - 1.0) * ramp * lockCenter;
    }
    const camAlpha = 1 - Math.exp(-dt / 0.24);
    camX += (targetX - camX) * camAlpha;
    camY += (targetY - camY) * camAlpha;
    camZoom += (targetZ - camZoom) * camAlpha;
    cameras.push({ camX, camY, camZoom });

    frames.push(
      bodies.map((b) => ({
        x: b.x,
        y: b.y,
        vx: b.vx,
        vy: b.vy,
        r: orbRadiusFromMass(b.m),
        m: b.m,
      }))
    );

    for (let s = 0; s < sub; s++) {
      const subElapsed = elapsed + (s / sub) * dt;

      if (subElapsed >= 0.28) {
        for (const b of bodies) {
          if (!b.kicked) {
            b.kicked = true;
            const d = Math.hypot(b.x, b.y) + 1e-4;
            const tx = -b.y / d;
            const ty = b.x / d;
            b.vx += tx * b.orbitKick;
            b.vy += ty * b.orbitKick;
          }
        }
      }

      const effG = G * clamp((subElapsed - 0.14) / 0.22, 0, 1);
      const n = bodies.length;
      const ax = new Float64Array(n);
      const ay = new Float64Array(n);

      // Gentle central convergence well in the final second so all luminous mass coalesces cleanly for the match-cut
      const finalWell =
        subElapsed > 1.55
          ? 2.8 * Math.pow(clamp((subElapsed - 1.55) / 1.15, 0, 1), 1.65)
          : 0.08;

      if (effG > 0.0001) {
        for (let i = 0; i < n; i++) {
          const bi = bodies[i];
          ax[i] -= bi.x * finalWell;
          ay[i] -= bi.y * finalWell;
          for (let j = i + 1; j < n; j++) {
            const bj = bodies[j];
            const dx = bj.x - bi.x;
            const dy = bj.y - bi.y;
            const d2 = dx * dx + dy * dy + eps2;
            const invD3 = effG / (d2 * Math.sqrt(d2));
            ax[i] += dx * invD3 * bj.m;
            ay[i] += dy * invD3 * bj.m;
            ax[j] -= dx * invD3 * bi.m;
            ay[j] -= dy * invD3 * bi.m;
          }
        }
      }

      // Soft aerodynamic drag ramp after peak outward expansion + crisp end convergence damping
      const drag =
        subElapsed < 0.32
          ? 0.992
          : subElapsed < 1.7
          ? 0.9945
          : 0.986;

      for (let i = 0; i < n; i++) {
        const b = bodies[i];
        b.vx = (b.vx + ax[i] * h) * drag;
        b.vy = (b.vy + ay[i] * h) * drag;
        b.x += b.vx * h;
        b.y += b.vy * h;

        // Soft full-screen elastic boundary cushion
        if (b.x > limitX) {
          b.x = limitX;
          b.vx = -Math.abs(b.vx) * 0.52;
        } else if (b.x < -limitX) {
          b.x = -limitX;
          b.vx = Math.abs(b.vx) * 0.52;
        }
        if (b.y > limitY) {
          b.y = limitY;
          b.vy = -Math.abs(b.vy) * 0.52;
        } else if (b.y < -limitY) {
          b.y = -limitY;
          b.vy = Math.abs(b.vy) * 0.52;
        }
      }

      // Inelastic gravitational accretion merges
      if (subElapsed >= 0.42 && bodies.length > 1) {
        const mergePad =
          subElapsed > 1.85 ? 1.38 : 1.04;
        const alive = new Uint8Array(bodies.length);
        alive.fill(1);
        let mergedAny = false;
        for (let i = 0; i < bodies.length; i++) {
          if (!alive[i]) continue;
          const bi = bodies[i];
          const ri = orbRadiusFromMass(bi.m);
          for (let j = i + 1; j < bodies.length; j++) {
            if (!alive[j]) continue;
            const bj = bodies[j];
            const rj = orbRadiusFromMass(bj.m);
            const dx = bj.x - bi.x;
            const dy = bj.y - bi.y;
            const thresh = (ri + rj) * mergePad;
            if (dx * dx + dy * dy <= thresh * thresh) {
              const nm = bi.m + bj.m;
              bi.x = (bi.x * bi.m + bj.x * bj.m) / nm;
              bi.y = (bi.y * bi.m + bj.y * bj.m) / nm;
              bi.vx = (bi.vx * bi.m + bj.vx * bj.m) / nm;
              bi.vy = (bi.vy * bi.m + bj.vy * bj.m) / nm;
              bi.m = nm;
              alive[j] = 0;
              mergedAny = true;
            }
          }
        }
        if (mergedAny) {
          bodies = bodies.filter((_, idx) => alive[idx] === 1);
        }
      }
    }
  }

  cachedSupernovaSim = { key, fps, frames, cameras };
  return cachedSupernovaSim;
}

// ── Exact Normalized Optical Coordinates on the 1024×1024 Dead-On Front PNGs ──
// Verified visually against /public/assets/antares/antares-front-lit.png & antares-front-clean.png
interface LedPod {
  nx: number; // 0..1 on the 1024×1024 image
  ny: number;
  radius: number; // relative to drawn lamp size
  stage: number; // ignition stage index (0..3)
  isProjector: boolean;
}

const ANTARES_OPTICAL_PODS: LedPod[] = [
  // Top 2 diamond-faceted umbrella reflectors
  { nx: 0.385, ny: 0.225, radius: 0.088, stage: 0, isProjector: false },
  { nx: 0.615, ny: 0.225, radius: 0.088, stage: 0, isProjector: false },
  // Mid 2 umbrella reflectors
  { nx: 0.320, ny: 0.375, radius: 0.086, stage: 1, isProjector: false },
  { nx: 0.680, ny: 0.375, radius: 0.086, stage: 1, isProjector: false },
  // Lower 3 umbrella reflectors (left, center inside ^, right)
  { nx: 0.260, ny: 0.525, radius: 0.084, stage: 2, isProjector: false },
  { nx: 0.500, ny: 0.525, radius: 0.086, stage: 2, isProjector: false },
  { nx: 0.740, ny: 0.525, radius: 0.084, stage: 2, isProjector: false },
  // Twin bottom round spot projector domes
  { nx: 0.425, ny: 0.665, radius: 0.068, stage: 3, isProjector: true },
  { nx: 0.575, ny: 0.665, radius: 0.068, stage: 3, isProjector: true },
];

// ── Helper: Draw Pure-White Optical Star Flare ──
function drawOpticalGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  intensity: number,
  anamorphicStretch = 0
): void {
  if (intensity <= 0.01) return;
  const sprite = getWhiteHaloSprite();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Soft 5,700K radial bloom
  if (sprite) {
    ctx.globalAlpha = clamp(intensity * 0.92, 0, 1);
    const s = radius * 3.1;
    ctx.drawImage(sprite, x - s, y - s, s * 2, s * 2);
  }

  // Hot white optical core
  const core = ctx.createRadialGradient(x, y, 0, x, y, radius * 0.9);
  core.addColorStop(0, `rgba(255,255,255,${clamp(intensity, 0, 1)})`);
  core.addColorStop(0.45, `rgba(245,250,255,${clamp(intensity * 0.65, 0, 1)})`);
  core.addColorStop(1, 'rgba(220,235,255,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 4-point optical diffraction spikes
  ctx.globalAlpha = clamp(intensity * 0.85, 0, 1);
  const spikeH = radius * (1.85 + anamorphicStretch * 3.4);
  const spikeV = radius * 1.15;

  const hGrad = ctx.createLinearGradient(x - spikeH, y, x + spikeH, y);
  hGrad.addColorStop(0, 'rgba(255,255,255,0)');
  hGrad.addColorStop(0.42, 'rgba(235,245,255,0.45)');
  hGrad.addColorStop(0.5, 'rgba(255,255,255,0.95)');
  hGrad.addColorStop(0.58, 'rgba(235,245,255,0.45)');
  hGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(x - spikeH, y - Math.max(1.2, radius * 0.055), spikeH * 2, Math.max(2.4, radius * 0.11));

  const vGrad = ctx.createLinearGradient(x, y - spikeV, x, y + spikeV);
  vGrad.addColorStop(0, 'rgba(255,255,255,0)');
  vGrad.addColorStop(0.45, 'rgba(235,245,255,0.35)');
  vGrad.addColorStop(0.5, 'rgba(255,255,255,0.82)');
  vGrad.addColorStop(0.55, 'rgba(235,245,255,0.35)');
  vGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(x - Math.max(1.0, radius * 0.04), y - spikeV, Math.max(2.0, radius * 0.08), spikeV * 2);

  ctx.restore();
}

// ── Helper: Draw Centered Square Product PNG ──
function drawProductPng(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  size: number,
  alpha = 1,
  rotationRad = 0
): void {
  if (!img || alpha <= 0.002) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  if (rotationRad !== 0) ctx.rotate(rotationRad);
  ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
  ctx.restore();
}

// Reusable offscreen buffer for soft feathered radial product materialization
let wipeMaskCanvas: HTMLCanvasElement | null = null;
function drawRadialWipeProductPng(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  size: number,
  progress: number, // 0..1 radial sweep expanding outward from the ^ chevron apex
  overallAlpha = 1
): void {
  if (!img || progress <= 0.002 || overallAlpha <= 0.002) return;
  if (progress >= 0.995) {
    drawProductPng(ctx, img, cx, cy, size, overallAlpha);
    return;
  }
  if (typeof document === 'undefined') {
    drawProductPng(ctx, img, cx, cy, size, progress * overallAlpha);
    return;
  }
  const bufSize = clamp(Math.ceil(size), 64, 1024);
  if (!wipeMaskCanvas) {
    wipeMaskCanvas = document.createElement('canvas');
  }
  if (wipeMaskCanvas.width !== bufSize || wipeMaskCanvas.height !== bufSize) {
    wipeMaskCanvas.width = bufSize;
    wipeMaskCanvas.height = bufSize;
  }
  const mctx = wipeMaskCanvas.getContext('2d');
  if (!mctx) {
    drawProductPng(ctx, img, cx, cy, size, progress * overallAlpha);
    return;
  }

  mctx.clearRect(0, 0, bufSize, bufSize);
  mctx.globalCompositeOperation = 'source-over';
  mctx.drawImage(img, 0, 0, bufSize, bufSize);

  // Soft feathered radial mask originating directly from the ^ DRL chevron apex (0.50, 0.335)
  const apexX = bufSize * 0.5;
  const apexY = bufSize * 0.335;
  const maxR = bufSize * 0.92;
  const outerR = Math.max(2, progress * maxR * 1.18);
  const innerR = Math.max(0, outerR - bufSize * 0.24);

  mctx.globalCompositeOperation = 'destination-in';
  const radGrad = mctx.createRadialGradient(apexX, apexY, innerR, apexX, apexY, outerR);
  radGrad.addColorStop(0, 'rgba(255,255,255,1)');
  radGrad.addColorStop(0.7, 'rgba(255,255,255,0.92)');
  radGrad.addColorStop(1, 'rgba(255,255,255,0)');
  mctx.fillStyle = radGrad;
  mctx.fillRect(0, 0, bufSize, bufSize);
  mctx.globalCompositeOperation = 'source-over';

  ctx.save();
  ctx.globalAlpha = clamp(overallAlpha, 0, 1);
  ctx.drawImage(wipeMaskCanvas, cx - size * 0.5, cy - size * 0.5, size, size);
  ctx.restore();
}

// ── Helper: Tracked Uppercase Typography (Zero Pills, Pure Swiss Precision) ──
function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  letterSpacing: number
): void {
  if (!text) return;
  const chars = Array.from(text);
  let totalW = 0;
  const widths = chars.map((ch) => {
    const w = ctx.measureText(ch).width;
    totalW += w;
    return w;
  });
  totalW += letterSpacing * Math.max(0, chars.length - 1);
  let cursor = cx - totalW * 0.5;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + letterSpacing;
  }
}

// ── Helper: Glowing ^ Chevron Highlight Path on Lamp ──
function drawChevronGlow(
  ctx: CanvasRenderingContext2D,
  lampCx: number,
  lampCy: number,
  lampSize: number,
  intensity: number
): void {
  if (intensity <= 0.01) return;
  const x0 = lampCx - lampSize * 0.5;
  const y0 = lampCy - lampSize * 0.5;
  const ax = x0 + lampSize * 0.500;
  const ay = y0 + lampSize * 0.308;
  const lx = x0 + lampSize * 0.382;
  const ly = y0 + lampSize * 0.506;
  const rx = x0 + lampSize * 0.618;
  const ry = y0 + lampSize * 0.506;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Wide soft outer bloom along the ^ signature
  ctx.strokeStyle = `rgba(226, 240, 255, ${clamp(intensity * 0.28, 0, 1)})`;
  ctx.lineWidth = lampSize * 0.042;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(ax, ay);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  // Mid bright halo
  ctx.strokeStyle = `rgba(245, 251, 255, ${clamp(intensity * 0.52, 0, 1)})`;
  ctx.lineWidth = lampSize * 0.018;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(ax, ay);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  // Crisp pure white core
  ctx.strokeStyle = `rgba(255, 255, 255, ${clamp(intensity * 0.85, 0, 1)})`;
  ctx.lineWidth = lampSize * 0.0065;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(ax, ay);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  ctx.restore();
}

// ── Helper: Subtle Floating Dust Motes Inside Volumetric Beams ──
interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

const NIGHT_DUST: DustMote[] = (() => {
  const rng = makeRng(57008500);
  const list: DustMote[] = [];
  for (let i = 0; i < 64; i++) {
    list.push({
      x: rng(),
      y: rng(),
      vx: (rng() - 0.5) * 0.018,
      vy: -0.012 - rng() * 0.025,
      size: 0.9 + rng() * 2.1,
      phase: rng() * Math.PI * 2,
    });
  }
  return list;
})();

const FONT_STACK = `'Plus Jakarta Sans', 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif`;

// ── Main 60fps Frame Renderer ──
export function renderHellaAntaresFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layersInput?: Partial<HellaAntaresLayerFlags>,
  copyInput?: Partial<HellaAntaresCustomCopy>,
  images?: HellaAntaresImages
): void {
  const layers: HellaAntaresLayerFlags = {
    ...DEFAULT_HELLA_ANTARES_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: HellaAntaresCustomCopy = {
    ...DEFAULT_HELLA_ANTARES_COPY,
    ...(copyInput ?? {}),
  };

  const t = ((timeSec % HELLA_ANTARES_DURATION) + HELLA_ANTARES_DURATION) % HELLA_ANTARES_DURATION;

  const imgCover = pickImage(images, 'coverFront');
  const imgLit = pickImage(images, 'frontLit');
  const imgClean = pickImage(images, 'frontClean');
  const imgThreeQ = pickImage(images, 'threeQuarter');
  const imgSide = pickImage(images, 'sideProfile');

  const sprite = getWhiteHaloSprite();
  const minDim = Math.min(width, height);
  const cx = width * 0.5;
  const lampY = height * 0.485;

  // =========================================================================
  // ACT 01 (0.00–4.35s): INTRO · 3-IN-1 SILK PARTICLE MORPH (OR SUPERNOVA)
  // =========================================================================
  if (t < 4.35) {
    // Pitch-black void
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    const lampSize = minDim * 0.72;

    if (layers.silkParticleIntro) {
      // Phase 4 (3.64–4.30s): Real HD covered HELLA Antares materializes outward
      // right behind the particle optical ignition wave, locked pixel-for-pixel at scale 1.0!
      const materializeP = smoothstep(3.64, 4.26, t);
      if (materializeP > 0.001) {
        const settle = easeOutQuart(materializeP);
        if (layers.studioRimLighting) {
          const backR = lampSize * 0.78;
          const bgGrad = ctx.createRadialGradient(cx, lampY, lampSize * 0.16, cx, lampY, backR);
          bgGrad.addColorStop(0, `rgba(225,238,255,${0.18 * settle})`);
          bgGrad.addColorStop(0.55, `rgba(148,163,184,${0.06 * settle})`);
          bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, width, height);
        }
        drawRadialWipeProductPng(ctx, imgCover, cx, lampY, lampSize, settle, clamp(settle * 1.12, 0, 1));
      }

      // 51,984-point WebGL 3-in-1 Silk Particle Morph Engine rendered ON TOP so
      // caustic folds, optical sweep crest & trailing Video-3 wisps bridge seamlessly into the photo!
      const particleFadeOut = 1 - smoothstep(4.12, 4.34, t);
      if (particleFadeOut > 0.004) {
        ctx.save();
        ctx.globalAlpha = particleFadeOut;
        renderAntaresSilkParticleIntro(ctx, width, height, t, imgCover, 1.0);
        ctx.restore();
      }

      // ^ DRL Chevron optical ignition surge bridging particles -> covered spotlight (3.64–4.35s)
      const chevPulseIn = smoothstep(3.62, 3.86, t);
      const chevPeak = Math.exp(-Math.pow((t - 3.78) * 6.5, 2));
      if (chevPulseIn > 0.004) {
        drawChevronGlow(ctx, cx, lampY, lampSize, chevPulseIn * 0.75 + chevPeak * 0.55);
      }
      if (chevPeak > 0.02) {
        drawOpticalGlint(
          ctx,
          cx,
          lampY - lampSize * 0.165,
          minDim * 0.16 * (0.7 + 0.45 * chevPeak),
          chevPeak * 0.85,
          chevPeak * 0.95
        );
      }
    } else {
      // Legacy Supernova Intro mode (still toggleable via Inspector / Quick Action Bar)
      const matchCutStart = 3.45;
      const matchCutPeak = 3.68;

      if (layers.supernovaIntro && t < 3.85) {
        const halfSpan = minDim * 0.48;
        const limitX = (width * 0.5) / halfSpan;
        const limitY = (height * 0.5) / halfSpan;
        const simFadeOut = 1 - smoothstep(3.56, 3.82, t);

        if (t < INTRO_DETONATE_SEC) {
          const charge = smoothstep(0.0, INTRO_DETONATE_SEC, t);
          const pulse = 1 + Math.sin(t * Math.PI * 5.2) * 0.035 * (0.4 + 0.6 * charge);
          const squeeze = 1 - smoothstep(0.68, INTRO_DETONATE_SEC, t) * 0.24;
          const orbR = halfSpan * R_ORB_ARENA * pulse * squeeze * (0.78 + 0.28 * easeOutCubic(charge));

          ctx.save();
          if (sprite) {
            ctx.globalCompositeOperation = 'lighter';
            const haloR = orbR * (3.6 + charge * 1.4);
            ctx.globalAlpha = 0.82 + charge * 0.18;
            ctx.drawImage(sprite, cx - haloR, lampY - haloR, haloR * 2, haloR * 2);
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx, lampY, orbR, 0, Math.PI * 2);
          ctx.fill();

          if (t > 0.45) {
            const ringP = smoothstep(0.45, INTRO_DETONATE_SEC, t);
            ctx.strokeStyle = `rgba(255,255,255,${(1 - ringP) * 0.35})`;
            ctx.lineWidth = Math.max(1.2, minDim * 0.0025);
            ctx.beginPath();
            ctx.arc(cx, lampY, orbR * (2.6 - ringP * 1.45), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          const sim = getSupernovaSim(limitX, limitY);
          const elapsed = clamp(t - INTRO_DETONATE_SEC, 0, INTRO_COLLAPSE_END_SEC - INTRO_DETONATE_SEC);
          const frameFloat = elapsed * sim.fps;
          const idx0 = clamp(Math.floor(frameFloat), 0, sim.frames.length - 1);
          const idx1 = clamp(idx0 + 1, 0, sim.frames.length - 1);
          const frac = frameFloat - idx0;

          const bodies = sim.frames[idx0];
          const cam0 = sim.cameras[idx0];
          const cam1 = sim.cameras[idx1];
          const camX = lerp(cam0.camX, cam1.camX, frac);
          const camY = lerp(cam0.camY, cam1.camY, frac);
          const camZoom = lerp(cam0.camZoom, cam1.camZoom, frac);

          if (elapsed < 0.38) {
            const flashP = elapsed / 0.38;
            const flashAlpha = Math.pow(1 - flashP, 2.4) * 0.72;
            const flashR = minDim * (0.35 + easeOutQuart(flashP) * 1.35);
            const fg = ctx.createRadialGradient(cx, lampY, 0, cx, lampY, flashR);
            fg.addColorStop(0, `rgba(255,255,255,${flashAlpha})`);
            fg.addColorStop(0.45, `rgba(242,248,255,${flashAlpha * 0.42})`);
            fg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = fg;
            ctx.fillRect(0, 0, width, height);
          }

          ctx.save();
          ctx.globalAlpha = simFadeOut;
          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            const sx = cx + (b.x - camX) * halfSpan * camZoom;
            const sy = lampY + (b.y - camY) * halfSpan * camZoom;
            const sr = Math.max(1.35, b.r * halfSpan * camZoom);
            const speed = Math.hypot(b.vx, b.vy);
            const stretch = clamp(speed * 0.0115 * halfSpan * camZoom, 0, sr * 5.2);

            if (sprite && (sr > 2.2 || i % 2 === 0)) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const hRad = sr * (b.m > 0.15 ? 3.8 : 2.6);
              ctx.globalAlpha = simFadeOut * (b.m > 0.15 ? 0.78 : 0.46);
              ctx.drawImage(sprite, sx - hRad, sy - hRad, hRad * 2, hRad * 2);
              ctx.restore();
            }

            ctx.fillStyle = '#FFFFFF';
            if (stretch > sr * 0.35) {
              const ang = Math.atan2(b.vy, b.vx);
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(ang);
              ctx.beginPath();
              ctx.roundRect(-sr - stretch * 0.5, -sr, sr * 2 + stretch, sr * 2, sr);
              ctx.fill();
              ctx.restore();
            } else {
              ctx.beginPath();
              ctx.arc(sx, sy, sr, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }

      const revealP = smoothstep(3.52, 4.18, t);
      if (revealP > 0.001) {
        const settle = easeOutQuart(revealP);
        const scale = lerp(0.86, 1.0, settle);
        if (layers.studioRimLighting) {
          const backR = lampSize * 0.76 * scale;
          const bgGrad = ctx.createRadialGradient(cx, lampY, lampSize * 0.18, cx, lampY, backR);
          bgGrad.addColorStop(0, `rgba(225,238,255,${0.18 * settle})`);
          bgGrad.addColorStop(0.55, `rgba(148,163,184,${0.06 * settle})`);
          bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, width, height);
        }
        drawProductPng(ctx, imgCover, cx, lampY, lampSize * scale, settle);
        drawChevronGlow(ctx, cx, lampY, lampSize * scale, settle * 0.75);
      }

      if (t >= matchCutStart && t <= 4.18) {
        const up = smoothstep(matchCutStart, matchCutPeak, t);
        const down = 1 - smoothstep(matchCutPeak, 4.16, t);
        const flare = up * down;
        if (flare > 0.01) {
          drawOpticalGlint(ctx, cx, lampY - lampSize * 0.04, minDim * 0.24 * (0.7 + 0.5 * flare), flare * 1.15, 1.35 * flare);
          ctx.fillStyle = `rgba(255,255,255,${Math.pow(flare, 2.2) * 0.58})`;
          ctx.fillRect(0, 0, width, height);
        }
      }
    }

    // 4. Clean Swiss Editorial Intro Title (3.76–4.35s)
    if (layers.specTypography && t > 3.74) {
      const titleIn = easeOutCubic(smoothstep(3.74, 4.22, t));
      const yShift = (1 - titleIn) * minDim * 0.018;

      ctx.save();
      ctx.globalAlpha = titleIn;
      ctx.fillStyle = '#FFFFFF';

      // Top Brand Lockup: HELLA
      const topY = height * 0.125 - yShift;
      ctx.font = `700 ${Math.round(minDim * 0.036)}px ${FONT_STACK}`;
      drawTrackedText(ctx, copy.brandName.toUpperCase(), cx, topY, minDim * 0.018);

      // Hairline rule under brand
      const ruleW = minDim * 0.12 * titleIn;
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(cx - ruleW * 0.5, topY + minDim * 0.022, ruleW, 1);

      // Bottom Model Lockup: ANTARES / 9 INCH LED
      const botY = height * 0.855 + yShift;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(minDim * 0.072)}px ${FONT_STACK}`;
      drawTrackedText(ctx, copy.modelName.toUpperCase(), cx, botY, minDim * 0.024);

      ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
      ctx.font = `600 ${Math.round(minDim * 0.024)}px ${FONT_STACK}`;
      drawTrackedText(ctx, copy.sizeTag.toUpperCase(), cx, botY + minDim * 0.044, minDim * 0.016);
      ctx.restore();
    }

    return;
  }

  // =========================================================================
  // ACT 02 (4.35–7.85s): SCENE 1 · COVER OFF & 52-LED STAGED IGNITION
  // =========================================================================
  if (t < 7.85) {
    const localT = t - 4.35; // 0.00 -> 3.50s

    // Deep obsidian studio backdrop (#040507)
    const bgGrad = ctx.createRadialGradient(cx, lampY * 0.92, 0, cx, lampY, height * 0.78);
    bgGrad.addColorStop(0, '#0E1218');
    bgGrad.addColorStop(0.45, '#06080B');
    bgGrad.addColorStop(1, '#020203');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle slow macro push-in locked on the ^ apex
    const pushIn = lerp(1.0, 1.075, easeInOutCubic(localT / 3.5));
    const lampSize = minDim * 0.72 * pushIn;

    // 1. Overhead studio rim glow behind housing
    if (layers.studioRimLighting) {
      const igniteBoost = smoothstep(0.95, 2.25, localT);
      const rimR = lampSize * (0.72 + igniteBoost * 0.25);
      const rim = ctx.createRadialGradient(cx, lampY, lampSize * 0.16, cx, lampY, rimR);
      rim.addColorStop(0, `rgba(232,242,255,${0.18 + igniteBoost * 0.24})`);
      rim.addColorStop(0.55, `rgba(148,163,184,${0.06 + igniteBoost * 0.07})`);
      rim.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Base uncovered lamp: transitions cleanly from dark-lit DRL (frontLit) into bright 52-LED full optical array (frontClean)
    const fullArrayBlend = layers.stagedLedIgnition
      ? smoothstep(1.12, 2.18, localT)
      : 0.75;

    drawProductPng(ctx, imgLit, cx, lampY, lampSize, 1.0);
    if (fullArrayBlend > 0.005) {
      drawProductPng(ctx, imgClean, cx, lampY, lampSize, fullArrayBlend * 0.92);
    }

    // 3. Protective hard cover gliding cleanly up & off (localT 0.10s -> 1.05s)
    if (layers.coverLiftReveal && localT < 1.15) {
      const liftP = smoothstep(0.08, 1.02, localT);
      const liftEase = easeOutCubic(liftP);
      const coverOffsetY = -liftEase * height * 0.28;
      const coverScale = 1.0 + liftEase * 0.045;
      const coverAlpha = 1 - smoothstep(0.52, 0.98, liftP);
      drawProductPng(
        ctx,
        imgCover,
        cx,
        lampY + coverOffsetY,
        lampSize * coverScale,
        coverAlpha
      );
    }

    // 4. Staged 52-LED Optical Ignition Sequence (exact coordinates on 1024×1024 PNG)
    if (layers.stagedLedIgnition) {
      // Stage 0: ^ DRL chevron & outer bars wake brightly as cover clears
      const drlWake = smoothstep(0.35, 0.98, localT);
      const drlPulse = 0.68 + 0.32 * Math.sin(localT * 4.0) * 0.15;
      drawChevronGlow(ctx, cx, lampY, lampSize, drlWake * 0.92 * drlPulse);

      // Subtle vertical rim highlight on the twin outer side accent strips as cover clears
      if (drlWake > 0.05) {
        const x0 = cx - lampSize * 0.5;
        const y0 = lampY - lampSize * 0.5;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(238,247,255,${drlWake * 0.42})`;
        ctx.lineWidth = lampSize * 0.012;
        ctx.lineCap = 'round';
        // Left outer accent bar
        ctx.beginPath();
        ctx.moveTo(x0 + lampSize * 0.205, y0 + lampSize * 0.255);
        ctx.lineTo(x0 + lampSize * 0.160, y0 + lampSize * 0.455);
        ctx.stroke();
        // Right outer accent bar
        ctx.beginPath();
        ctx.moveTo(x0 + lampSize * 0.795, y0 + lampSize * 0.255);
        ctx.lineTo(x0 + lampSize * 0.840, y0 + lampSize * 0.455);
        ctx.stroke();
        ctx.restore();
      }

      // Staged pod ignitions: Top 2 -> Mid 2 -> Lower 3 -> Bottom 2 Projector Domes
      const stageTimes = [1.05, 1.28, 1.52, 1.82];
      const imgLeft = cx - lampSize * 0.5;
      const imgTop = lampY - lampSize * 0.5;

      for (const pod of ANTARES_OPTICAL_PODS) {
        const start = stageTimes[pod.stage];
        if (localT < start) continue;
        const age = localT - start;
        // Crisp ignition flash transient settling into sustained high-output radiance
        const snap = easeOutExpo(clamp(age / 0.18, 0, 1));
        const peakFlash = Math.exp(-age * 5.2) * 0.55;
        const sustained = pod.isProjector ? 0.92 : 0.66;
        const intensity = clamp(snap * sustained + peakFlash, 0, 1.25);

        const px = imgLeft + pod.nx * lampSize;
        const py = imgTop + pod.ny * lampSize;
        const pr = pod.radius * lampSize * (0.82 + 0.22 * snap);
        const anamorphic = pod.isProjector ? 0.95 + peakFlash * 1.4 : peakFlash * 0.45;
        drawOpticalGlint(ctx, px, py, pr, intensity, anamorphic);
      }

      // Dramatic full-bezel horizontal anamorphic streak right when twin projector domes ignite (localT ~1.82s)
      if (localT >= 1.80) {
        const streakAge = localT - 1.80;
        const streakPower = clamp(easeOutCubic(streakAge / 0.14), 0, 1) * (0.42 + 0.58 * Math.exp(-streakAge * 2.6));
        const sy = imgTop + 0.665 * lampSize;
        const halfW = width * (0.38 + 0.12 * streakPower);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sg = ctx.createLinearGradient(cx - halfW, sy, cx + halfW, sy);
        sg.addColorStop(0, 'rgba(220,238,255,0)');
        sg.addColorStop(0.28, `rgba(228,242,255,${0.26 * streakPower})`);
        sg.addColorStop(0.5, `rgba(255,255,255,${0.82 * streakPower})`);
        sg.addColorStop(0.72, `rgba(228,242,255,${0.26 * streakPower})`);
        sg.addColorStop(1, 'rgba(220,238,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(cx - halfW, sy - minDim * 0.0045, halfW * 2, minDim * 0.009);
        ctx.restore();
      }
    }

    // 5. Crisp Unboxed Swiss Spec Typography (Zero Pill Clutter)
    if (layers.specTypography) {
      // Top minimal anchor
      const headerAlpha = smoothstep(0.0, 0.35, localT);
      ctx.save();
      ctx.globalAlpha = headerAlpha * 0.85;
      ctx.fillStyle = '#CBD5E1';
      ctx.font = `600 ${Math.round(minDim * 0.022)}px ${FONT_STACK}`;
      drawTrackedText(
        ctx,
        `${copy.brandName.toUpperCase()}  ·  ${copy.modelName.toUpperCase()} ${copy.sizeTag.toUpperCase()}`,
        cx,
        height * 0.105,
        minDim * 0.011
      );
      ctx.restore();

      // Bottom 4-column unboxed tabular spec row timed with the LED ignition!
      const specs = [
        { val: copy.lumensValue, lbl: 'OUTPUT', delay: 1.08 },
        { val: copy.ledCountValue, lbl: 'ARRAY', delay: 1.28 },
        { val: copy.kelvinValue, lbl: 'DAYLIGHT', delay: 1.50 },
        { val: copy.wattsValue, lbl: 'POWER', delay: 1.74 },
      ];

      const rowY = height * 0.865;
      const marginX = width * 0.065;
      const usableW = width - marginX * 2;
      const colW = usableW / specs.length;

      // Subtle architectural hairline spanning above the spec row
      const lineP = easeOutQuart(smoothstep(1.0, 1.85, localT));
      if (lineP > 0.01) {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        const lw = usableW * lineP;
        ctx.fillRect(cx - lw * 0.5, rowY - minDim * 0.056, lw, 1);
      }

      specs.forEach((item, idx) => {
        const p = easeOutCubic(smoothstep(item.delay, item.delay + 0.38, localT));
        if (p <= 0.01) return;
        const colCx = marginX + colW * (idx + 0.5);
        const yOff = (1 - p) * minDim * 0.022;

        ctx.save();
        ctx.globalAlpha = p;
        ctx.textAlign = 'center';

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${Math.round(minDim * 0.036)}px ${FONT_STACK}`;
        ctx.fillText(item.val, colCx, rowY + yOff);

        ctx.fillStyle = 'rgba(148, 163, 184, 0.78)';
        ctx.font = `600 ${Math.round(minDim * 0.0165)}px ${FONT_STACK}`;
        drawTrackedText(ctx, item.lbl, colCx, rowY + minDim * 0.030 + yOff, minDim * 0.006);

        // Subtle vertical divider between columns
        if (idx > 0) {
          ctx.fillStyle = `rgba(255,255,255,${0.12 * p})`;
          ctx.fillRect(marginX + colW * idx, rowY - minDim * 0.030, 1, minDim * 0.055);
        }
        ctx.restore();
      });
    }

    // Subtle crisp dark cut-out fade in the final 0.14s into Act 03
    if (localT > 3.36) {
      const fade = smoothstep(3.36, 3.50, localT);
      ctx.fillStyle = `rgba(8, 10, 14, ${fade * 0.88})`;
      ctx.fillRect(0, 0, width, height);
    }

    return;
  }

  // =========================================================================
  // ACT 03 (7.85–10.95s): SCENE 2 · 3/4 OPTICS & DIE-CAST HEATSINK
  // =========================================================================
  if (t < 10.95) {
    const localT = t - 7.85; // 0.00 -> 3.10s
    const splitT = 1.52; // Crisp whip-cut between 3/4 front-left optics & 3/4 side heatsink profile

    // Architectural dark slate studio (#080A0E)
    const slateGrad = ctx.createLinearGradient(0, 0, 0, height);
    slateGrad.addColorStop(0, '#0D1017');
    slateGrad.addColorStop(0.5, '#080A0E');
    slateGrad.addColorStop(1, '#040507');
    ctx.fillStyle = slateGrad;
    ctx.fillRect(0, 0, width, height);

    // Monumental low-opacity architectural "09" backdrop watermark (pure editorial framing)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const driftX = localT < splitT
      ? lerp(width * 0.05, -width * 0.03, localT / splitT)
      : lerp(-width * 0.05, width * 0.03, (localT - splitT) / (3.1 - splitT));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.028)';
    ctx.font = `800 ${Math.round(minDim * 0.64)}px ${FONT_STACK}`;
    ctx.fillText('09"', cx + driftX, height * 0.455);
    ctx.restore();

    // Sweeping overhead studio softbox rim light
    if (layers.studioRimLighting) {
      const phase = localT < splitT ? localT / splitT : (localT - splitT) / (3.1 - splitT);
      const sweepX = lerp(width * 0.18, width * 0.82, phase);
      const studioGlow = ctx.createRadialGradient(
        sweepX,
        height * 0.34,
        0,
        cx,
        height * 0.48,
        minDim * 0.72
      );
      studioGlow.addColorStop(0, 'rgba(226, 238, 255, 0.16)');
      studioGlow.addColorStop(0.5, 'rgba(148, 163, 184, 0.06)');
      studioGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = studioGlow;
      ctx.fillRect(0, 0, width, height);
    }

    if (localT < splitT) {
      // Sub-scene A (7.85–9.37s): 3/4 Front-Left Sculpted Hero Optics
      const p = clamp(localT / splitT, 0, 1);
      const enter = easeOutQuart(smoothstep(0.0, 0.36, p));
      const exitWhip = smoothstep(0.86, 1.0, p);
      const px = cx + lerp(width * 0.12, -width * 0.02, enter) - exitWhip * width * 0.24;
      const py = height * 0.485;
      const scale = lerp(0.95, 1.035, p);
      const size = minDim * 0.78 * scale;

      // Grounded soft studio contact shadow below bracket
      const shGrad = ctx.createRadialGradient(px, py + size * 0.44, 0, px, py + size * 0.44, size * 0.34);
      shGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
      shGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(px, py + size * 0.44, size * 0.32, size * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();

      drawProductPng(ctx, imgThreeQ, px, py, size, 1 - exitWhip * 0.85);

      // Subtle pinpoint specular glints dancing across the faceted chrome reflectors
      if (layers.studioRimLighting) {
        const glintX = px + size * lerp(-0.18, 0.14, p);
        const glintY = py - size * 0.06;
        drawOpticalGlint(ctx, glintX, glintY, minDim * 0.055, 0.36 * (1 - exitWhip), 0.35);
      }

      if (layers.specTypography) {
        const txtAlpha = smoothstep(0.08, 0.32, p) * (1 - exitWhip);
        const yOff = (1 - smoothstep(0.08, 0.32, p)) * minDim * 0.02;
        ctx.save();
        ctx.globalAlpha = txtAlpha;

        // Top eyebrow
        ctx.fillStyle = 'rgba(148, 163, 184, 0.82)';
        ctx.font = `600 ${Math.round(minDim * 0.021)}px ${FONT_STACK}`;
        drawTrackedText(ctx, '01  ·  OPTICAL ARCHITECTURE', cx, height * 0.115 - yOff, minDim * 0.011);

        // Bottom clean unboxed architectural callout
        const botY = height * 0.845 + yOff;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${Math.round(minDim * 0.036)}px ${FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.fillText('7× UMBRELLA REFLECTORS', cx, botY);

        ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
        ctx.font = `500 ${Math.round(minDim * 0.023)}px ${FONT_STACK}`;
        drawTrackedText(ctx, '2× SPOT PROJECTOR DOMES  ·  DIAMOND FACETED', cx, botY + minDim * 0.042, minDim * 0.007);
        ctx.restore();
      }
    } else {
      // Sub-scene B (9.37–10.95s): 3/4 Side Profile — Die-Cast Aluminum Heatsink & Stainless Pivot
      const p = clamp((localT - splitT) / (3.1 - splitT), 0, 1);
      const enter = easeOutQuart(smoothstep(0.0, 0.34, p));
      const exitFade = smoothstep(0.88, 1.0, p);
      const px = cx + lerp(width * 0.18, -width * 0.01, enter);
      const py = height * 0.485;
      const scale = lerp(0.96, 1.045, p);
      const size = minDim * 0.78 * scale;

      // Grounded studio floor shadow
      const shGrad = ctx.createRadialGradient(px, py + size * 0.43, 0, px, py + size * 0.43, size * 0.34);
      shGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
      shGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(px, py + size * 0.43, size * 0.31, size * 0.052, 0, 0, Math.PI * 2);
      ctx.fill();

      drawProductPng(ctx, imgSide, px, py, size, 1 - exitFade * 0.5);

      // Subtle kinetic light wipe right across the 9.37s whip transition
      if (p < 0.16) {
        const wipeA = (1 - p / 0.16) * 0.24;
        const wx = lerp(width * 0.85, width * 0.15, p / 0.16);
        const wg = ctx.createLinearGradient(wx - width * 0.22, 0, wx + width * 0.22, 0);
        wg.addColorStop(0, 'rgba(255,255,255,0)');
        wg.addColorStop(0.5, `rgba(240,248,255,${wipeA})`);
        wg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, width, height);
      }

      if (layers.specTypography) {
        const txtAlpha = smoothstep(0.06, 0.30, p) * (1 - exitFade);
        const yOff = (1 - smoothstep(0.06, 0.30, p)) * minDim * 0.02;
        ctx.save();
        ctx.globalAlpha = txtAlpha;

        ctx.fillStyle = 'rgba(148, 163, 184, 0.82)';
        ctx.font = `600 ${Math.round(minDim * 0.021)}px ${FONT_STACK}`;
        drawTrackedText(ctx, '02  ·  THERMAL & CHASSIS ENGINEERING', cx, height * 0.115 - yOff, minDim * 0.010);

        const botY = height * 0.845 + yOff;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${Math.round(minDim * 0.036)}px ${FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.fillText('DIE-CAST ALUMINUM HEATSINK', cx, botY);

        ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
        ctx.font = `500 ${Math.round(minDim * 0.023)}px ${FONT_STACK}`;
        drawTrackedText(ctx, 'IP67 / IP69K SEALED  ·  STAINLESS U-BRACKET', cx, botY + minDim * 0.042, minDim * 0.007);
        ctx.restore();
      }
    }

    return;
  }

  // =========================================================================
  // ACT 04 (10.95–14.00s): SCENE 3 · TWIN PAIR 800m+ BEAM PUNCH (OUTRO HANDOFF)
  // =========================================================================
  const localT = t - 10.95; // 0.00 -> 3.05s

  // Hard snap back to pure pitch-black night (#000000)
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  // Symmetric twin-pair split (0.00s -> 0.58s) + subtle heroic camera pullback
  const splitEase = easeOutExpo(clamp(localT / 0.62, 0, 1));
  const pullback = lerp(1.04, 0.96, easeInOutCubic(clamp(localT / 3.05, 0, 1)));
  const pairOffsetX = width * 0.238 * splitEase;
  const pairLampSize = minDim * lerp(0.68, 0.455, splitEase) * pullback;
  const pairY = height * 0.515;

  // High-output 5,700K beam intensity curve: surges on split, roars through 2.35s, then dims cleanly for the user's outro!
  const beamSurge = smoothstep(0.28, 0.82, localT);
  const outroDim = 1 - smoothstep(2.28, 2.92, localT); // 13.23s -> 13.87s smooth dim-down to twin glowing ^ DRLs
  const beamPower = beamSurge * outroDim;

  const leftCx = cx - pairOffsetX;
  const rightCx = cx + pairOffsetX;

  // 1. Additive Dual Volumetric 5,700K Beam Cones cutting through pitch black
  if (layers.volumetricBeams && beamPower > 0.005) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const centers = [
      { x: leftCx, tilt: -0.11 },
      { x: rightCx, tilt: 0.11 },
    ];

    for (const lamp of centers) {
      // Wide upward atmospheric wash cone (800m+ throw)
      const coneTopY = -height * 0.06;
      const coneBotY = pairY + pairLampSize * 0.14;
      const coneTopHalfW = width * (0.44 + 0.08 * beamPower);
      const coneBotHalfW = pairLampSize * 0.34;

      const coneGrad = ctx.createLinearGradient(lamp.x, pairY, lamp.x + lamp.tilt * width, coneTopY);
      coneGrad.addColorStop(0, `rgba(255, 255, 255, ${0.42 * beamPower})`);
      coneGrad.addColorStop(0.28, `rgba(225, 240, 255, ${0.22 * beamPower})`);
      coneGrad.addColorStop(0.68, `rgba(195, 222, 255, ${0.07 * beamPower})`);
      coneGrad.addColorStop(1, 'rgba(180, 210, 255, 0)');

      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(lamp.x - coneBotHalfW, coneBotY);
      ctx.lineTo(lamp.x + coneBotHalfW, coneBotY);
      ctx.lineTo(lamp.x + lamp.tilt * width + coneTopHalfW, coneTopY);
      ctx.lineTo(lamp.x + lamp.tilt * width - coneTopHalfW, coneTopY);
      ctx.closePath();
      ctx.fill();

      // Tight intense central spot pencil cone
      const tightGrad = ctx.createLinearGradient(lamp.x, pairY, lamp.x + lamp.tilt * width * 0.6, coneTopY);
      tightGrad.addColorStop(0, `rgba(255, 255, 255, ${0.52 * beamPower})`);
      tightGrad.addColorStop(0.35, `rgba(240, 248, 255, ${0.24 * beamPower})`);
      tightGrad.addColorStop(1, 'rgba(220, 238, 255, 0)');

      ctx.fillStyle = tightGrad;
      ctx.beginPath();
      ctx.moveTo(lamp.x - pairLampSize * 0.15, pairY);
      ctx.lineTo(lamp.x + pairLampSize * 0.15, pairY);
      ctx.lineTo(lamp.x + lamp.tilt * width * 0.6 + width * 0.18, coneTopY);
      ctx.lineTo(lamp.x + lamp.tilt * width * 0.6 - width * 0.18, coneTopY);
      ctx.closePath();
      ctx.fill();

      // Ground flood reflection spill below each spotlight (80m wide spread)
      const floorGrad = ctx.createRadialGradient(
        lamp.x,
        pairY + pairLampSize * 0.56,
        0,
        lamp.x,
        pairY + pairLampSize * 0.56,
        width * 0.42
      );
      floorGrad.addColorStop(0, `rgba(226, 240, 255, ${0.18 * beamPower})`);
      floorGrad.addColorStop(0.5, `rgba(180, 210, 245, ${0.05 * beamPower})`);
      floorGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.ellipse(lamp.x, pairY + pairLampSize * 0.56, width * 0.42, height * 0.085, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting illuminated night dust motes suspended in the 5,700K cones
    for (const m of NIGHT_DUST) {
      const mx = ((m.x + m.vx * localT + 1) % 1) * width;
      const my = ((m.y + m.vy * localT + 1) % 1) * height;
      if (my > pairY + pairLampSize * 0.35) continue;
      const beamProx = Math.max(
        0,
        1 - Math.abs(mx - leftCx) / (width * 0.38),
        1 - Math.abs(mx - rightCx) / (width * 0.38)
      );
      const twinkle = 0.5 + 0.5 * Math.sin(localT * 4.2 + m.phase);
      const alpha = beamProx * beamPower * twinkle * 0.42;
      if (alpha <= 0.015) continue;
      ctx.fillStyle = `rgba(245, 250, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 2. Render Matched Twin Pair of HELLA Antares 9" Spotlights
  const lampXs = splitEase < 0.01 ? [cx] : [leftCx, rightCx];
  const litHousingAlpha = lerp(0.72, 1.0, beamPower);

  for (const lx of lampXs) {
    // Dark-lit DRL base stays crisp even after beams dim down for the clean outro handoff
    drawProductPng(ctx, imgLit, lx, pairY, pairLampSize, litHousingAlpha);
    // Blend bright clean 52-LED optical reflectors proportional to active beam power
    if (beamPower > 0.01) {
      drawProductPng(ctx, imgClean, lx, pairY, pairLampSize, beamPower * 0.88);
    }

    // Twin glowing ^ DRL chevrons remain luminous all the way to 14.00s for a clean outro handoff
    const drlKeep = lerp(0.82, 1.0, beamPower);
    drawChevronGlow(ctx, lx, pairY, pairLampSize, drlKeep);

    // Blazing optical flares across the 2 projector domes & center umbrella pods while firing
    if (beamPower > 0.015) {
      const x0 = lx - pairLampSize * 0.5;
      const y0 = pairY - pairLampSize * 0.5;
      // Twin projector domes
      drawOpticalGlint(
        ctx,
        x0 + 0.425 * pairLampSize,
        y0 + 0.665 * pairLampSize,
        pairLampSize * 0.095,
        beamPower * 1.12,
        1.15 * beamPower
      );
      drawOpticalGlint(
        ctx,
        x0 + 0.575 * pairLampSize,
        y0 + 0.665 * pairLampSize,
        pairLampSize * 0.095,
        beamPower * 1.12,
        1.15 * beamPower
      );
      // Center umbrella pod halo
      drawOpticalGlint(
        ctx,
        x0 + 0.500 * pairLampSize,
        y0 + 0.525 * pairLampSize,
        pairLampSize * 0.11,
        beamPower * 0.78,
        0.55 * beamPower
      );
    }
  }

  // Unified razor-thin anamorphic flare linking the twin spotlights at full blast
  if (layers.volumetricBeams && beamPower > 0.08 && splitEase > 0.25) {
    const sy = pairY + pairLampSize * 0.165;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const streakG = ctx.createLinearGradient(0, sy, width, sy);
    streakG.addColorStop(0, 'rgba(220,238,255,0)');
    streakG.addColorStop(0.24, `rgba(245,252,255,${0.62 * beamPower})`);
    streakG.addColorStop(0.5, `rgba(255,255,255,${0.32 * beamPower})`);
    streakG.addColorStop(0.76, `rgba(245,252,255,${0.62 * beamPower})`);
    streakG.addColorStop(1, 'rgba(220,238,255,0)');
    ctx.fillStyle = streakG;
    ctx.fillRect(0, sy - minDim * 0.004, width, minDim * 0.008);
    ctx.restore();
  }

  // 3. Heroic 800m+ Reach & 80m Spread Spec Figures (clean fade-down with beams for open outro)
  if (layers.specTypography) {
    const metricsIn = easeOutCubic(smoothstep(0.45, 0.92, localT));
    const metricsAlpha = metricsIn * outroDim;

    if (metricsAlpha > 0.01) {
      const ySlide = (1 - metricsIn) * minDim * 0.025;
      const topY = height * 0.225 + ySlide;
      const leftCol = cx - width * 0.21;
      const rightCol = cx + width * 0.21;

      ctx.save();
      ctx.globalAlpha = metricsAlpha;
      ctx.textAlign = 'center';

      // Left Hero Stat: 800m+ / BEAM REACH
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(minDim * 0.092)}px ${FONT_STACK}`;
      ctx.fillText(copy.reachValue, leftCol, topY);

      ctx.fillStyle = 'rgba(203, 213, 225, 0.80)';
      ctx.font = `600 ${Math.round(minDim * 0.021)}px ${FONT_STACK}`;
      drawTrackedText(ctx, 'BEAM REACH', leftCol, topY + minDim * 0.042, minDim * 0.010);

      // Center vertical silver hairline
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(cx - 0.5, topY - minDim * 0.068, 1, minDim * 0.115);

      // Right Hero Stat: 80m / WIDE SPREAD
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(minDim * 0.092)}px ${FONT_STACK}`;
      ctx.fillText(copy.spreadValue, rightCol, topY);

      ctx.fillStyle = 'rgba(203, 213, 225, 0.80)';
      ctx.font = `600 ${Math.round(minDim * 0.021)}px ${FONT_STACK}`;
      drawTrackedText(ctx, 'WIDE SPREAD', rightCol, topY + minDim * 0.042, minDim * 0.010);

      // Bottom clean durability & certification line
      const botY = height * 0.845;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(minDim * 0.030)}px ${FONT_STACK}`;
      drawTrackedText(
        ctx,
        `${copy.brandName.toUpperCase()}  ${copy.modelName.toUpperCase()}  ${copy.sizeTag.toUpperCase()}`,
        cx,
        botY,
        minDim * 0.013
      );

      ctx.fillStyle = 'rgba(148, 163, 184, 0.82)';
      ctx.font = `600 ${Math.round(minDim * 0.019)}px ${FONT_STACK}`;
      drawTrackedText(ctx, copy.ratingLine.toUpperCase(), cx, botY + minDim * 0.038, minDim * 0.008);
      ctx.restore();
    }
  }
}
