import { clamp, lerp } from './timeline';
import { cubicBezier } from './skyMotionSystem';
import { MIN_COLORS } from './minimalTimeline';

export const MIN_FONT_LIGHT = '"Quicksand", "Plus Jakarta Sans", "DM Sans", -apple-system, sans-serif';
export const MIN_FONT_SLAB = '"Arvo", Georgia, serif';

const _minEaseOut = cubicBezier(0.16, 1.0, 0.3, 1.0);
const _minEaseInOut = cubicBezier(0.65, 0.0, 0.35, 1.0);
const _minEaseIn = cubicBezier(0.7, 0.0, 0.84, 0.0);

export function minEaseOut(t: number): number {
  return _minEaseOut(clamp(t, 0, 1));
}

export function minEaseInOut(t: number): number {
  return _minEaseInOut(clamp(t, 0, 1));
}

export function minEaseIn(t: number): number {
  return _minEaseIn(clamp(t, 0, 1));
}

export function minEaseOutBack(t: number, overshoot = 1.45): number {
  const x = clamp(t, 0, 1) - 1;
  return 1 + (overshoot + 1) * x * x * x + overshoot * x * x;
}

/** Deterministic PRNG for 100% scrub-safe & export-identical procedural physics */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ============================================================================
 * PRIMITIVE 1: MAGNETIC BUBBLE WREATH (Act 02 — Exact Inverted Size Packing!)
 * Forensic finding from hd_wreath.png:
 * - TINY bubbles pack tightly directly against the core disc (1.02R .. 1.14R)
 * - MEDIUM bubbles pack in the middle annulus (1.14R .. 1.32R)
 * - BIG chunky circles form the jagged outer rim (1.30R .. 1.54R)
 * - 6 late-arriving outer straggler bubbles glide in with subtle soft motion blur
 * ============================================================================ */
export interface CommunityBubble {
  angle: number;
  targetDist: number; // multiples of coreR
  radius: number; // multiples of coreR
  startDist: number;
  startAngleOffset: number;
  delay: number;
  blastSpeed: number;
  blastDelay: number;
  isStraggler: boolean;
}

let cachedBubbles: CommunityBubble[] | null = null;

export function getCommunityBubbles(): CommunityBubble[] {
  if (cachedBubbles) return cachedBubbles;
  const rng = createRng(70241);
  const placed: { x: number; y: number; r: number; tier: number; isStraggler: boolean }[] = [];

  const tryPlace = (
    count: number,
    attempts: number,
    distMin: number,
    distMax: number,
    rMin: number,
    rMax: number,
    tier: number
  ) => {
    let added = 0;
    for (let i = 0; i < attempts && added < count; i++) {
      const u = rng();
      const dist = lerp(distMin, distMax, u);
      const ang = rng() * Math.PI * 2;
      const r = lerp(rMin, rMax, u * 0.7 + rng() * 0.3);
      if (dist - r < 1.012) continue;

      const x = Math.cos(ang) * dist;
      const y = Math.sin(ang) * dist;
      let overlaps = false;
      for (let j = 0; j < placed.length; j++) {
        const p = placed[j];
        const dx = x - p.x;
        const dy = y - p.y;
        const minD = r + p.r + 0.011;
        if (dx * dx + dy * dy < minD * minD) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) {
        placed.push({ x, y, r, tier, isStraggler: false });
        added++;
      }
    }
  };

  // Tier 0 (outermost): Large chunky circles ringing the perimeter
  tryPlace(44, 1400, 1.32, 1.52, 0.072, 0.105, 1.0);
  // Tier 1 (middle): Medium packed bubbles
  tryPlace(68, 1800, 1.15, 1.34, 0.044, 0.072, 0.55);
  // Tier 2 (innermost): Tiny tight bubbles kissing the core circle!
  tryPlace(105, 2400, 1.028, 1.17, 0.022, 0.045, 0.12);

  // Add 6 deliberate outer stragglers matching hd_wreath.png at 4.9s
  const stragglerAngles = [-2.58, -0.58, 2.52, 2.38, 0.76, 0.54];
  const stragglerDists = [1.56, 1.52, 1.54, 1.48, 1.58, 1.55];
  for (let i = 0; i < stragglerAngles.length; i++) {
    const a = stragglerAngles[i];
    const d = stragglerDists[i];
    placed.push({
      x: Math.cos(a) * d,
      y: Math.sin(a) * d,
      r: 0.088,
      tier: 1.0,
      isStraggler: true,
    });
  }

  cachedBubbles = placed.map((p) => {
    const angle = Math.atan2(p.y, p.x);
    const targetDist = Math.hypot(p.x, p.y);
    return {
      angle,
      targetDist,
      radius: p.r,
      startDist: p.isStraggler ? 3.55 : 2.9 + rng() * 2.6,
      startAngleOffset: (rng() - 0.5) * 0.28,
      delay: p.isStraggler ? 0.42 + rng() * 0.14 : p.tier * 0.28 + rng() * 0.14,
      blastSpeed: 0.95 + p.tier * 0.48 + rng() * 0.28,
      blastDelay: (1 - p.tier) * 0.14 + rng() * 0.06,
      isStraggler: p.isStraggler,
    };
  });
  return cachedBubbles;
}

/* ============================================================================
 * PRIMITIVE 2: APOLLONIAN CIRCLE-PACKED WORLD MAP (Act 04 — hd_worldmap.png!)
 * Forensic finding:
 * - Continents are packed with BIG bold anchor circles surrounded by tightly
 *   kissing medium, small, and micro circles (NOT uniform tiny stipple!).
 * - Scrolls smoothly right-to-left inside the circular globe window like a
 *   spinning planet as the globe opens and glides left!
 * ============================================================================ */
export interface MapDot {
  x: number; // normalized globe coordinate [-1..1]
  y: number;
  r: number; // normalized radius relative to globeR
}

// Hand-composed anchor circles directly matching hd_worldmap.png silhouettes!
const WORLD_ANCHORS: [number, number, number][] = [
  // Greenland (prominent big circle + smaller cluster)
  [-0.17, -0.52, 0.105],
  [-0.12, -0.37, 0.045],
  [-0.22, -0.39, 0.042],
  [-0.19, -0.29, 0.032],
  // North America (big western & eastern hubs + Canada islands + Central America)
  [-0.68, -0.22, 0.11],
  [-0.52, -0.05, 0.092],
  [-0.38, -0.18, 0.068],
  [-0.56, -0.34, 0.055],
  [-0.44, -0.36, 0.046],
  [-0.82, -0.31, 0.052],
  [-0.77, -0.11, 0.044],
  [-0.57, 0.10, 0.048],
  [-0.47, 0.19, 0.035],
  [-0.39, 0.25, 0.028],
  // South America (iconic big Brazil circle + tapering Patagonia)
  [-0.27, 0.37, 0.102],
  [-0.36, 0.31, 0.046],
  [-0.15, 0.32, 0.036],
  [-0.28, 0.52, 0.054],
  [-0.34, 0.62, 0.042],
  [-0.35, 0.72, 0.028],
  // Africa (iconic HUGE West-Africa circle + Southern Africa taper)
  [0.10, 0.18, 0.125],
  [0.24, 0.30, 0.072],
  [0.26, 0.45, 0.064],
  [0.22, 0.56, 0.036],
  [0.36, 0.24, 0.056],
  [0.34, 0.11, 0.048],
  [0.24, 0.05, 0.046],
  // Europe (UK + Western & Northern Europe cluster)
  [0.18, -0.13, 0.044],
  [0.28, -0.22, 0.056],
  [0.36, -0.16, 0.062],
  [0.28, -0.34, 0.042],
  [0.44, -0.26, 0.052],
  // Eurasia / Middle East / India / East Asia (rich Apollonian cluster on right rim)
  [0.58, -0.20, 0.108],
  [0.44, 0.01, 0.074],
  [0.54, 0.08, 0.052],
  [0.64, -0.02, 0.068],
  [0.74, -0.16, 0.064],
  [0.78, -0.32, 0.062],
  [0.68, -0.36, 0.054],
  [0.82, 0.04, 0.058],
  [0.88, -0.08, 0.046],
  [0.86, -0.24, 0.042],
  [0.72, 0.12, 0.046],
  // SE Asia & Australia edge
  [0.82, 0.24, 0.036],
  [0.88, 0.36, 0.034],
];

let cachedMapDots: MapDot[] | null = null;

export function getWorldMapDots(): MapDot[] {
  if (cachedMapDots) return cachedMapDots;
  const rng = createRng(40812);
  const dots: MapDot[] = WORLD_ANCHORS.map(([x, y, r]) => ({ x, y, r }));

  // Apollonian gap-filling: pack ~155 smaller kissing circles around the anchor silhouettes!
  for (let pass = 0; pass < 3; pass++) {
    const rMin = pass === 0 ? 0.032 : pass === 1 ? 0.02 : 0.011;
    const rMax = pass === 0 ? 0.052 : pass === 1 ? 0.032 : 0.02;
    const attempts = pass === 0 ? 900 : pass === 1 ? 1400 : 1800;

    for (let i = 0; i < attempts && dots.length < 225; i++) {
      // Pick an existing continent circle and sprout a kissing satellite circle nearby
      const parent = dots[Math.floor(rng() * Math.min(dots.length, WORLD_ANCHORS.length + 55))];
      const ang = rng() * Math.PI * 2;
      const r = lerp(rMin, rMax, rng());
      const dist = parent.r + r + 0.008 + rng() * 0.024;
      const nx = parent.x + Math.cos(ang) * dist;
      const ny = parent.y + Math.sin(ang) * dist;

      // Stay well inside the circular globe rim and avoid bridging across the Atlantic ocean gap!
      if (Math.hypot(nx, ny) + r > 0.96) continue;
      if (nx > -0.14 && nx < 0.03 && ny > -0.25 && ny < 0.65) continue; // Keep Atlantic Ocean crisp!

      let overlaps = false;
      for (let j = 0; j < dots.length; j++) {
        const d = dots[j];
        const dx = nx - d.x;
        const dy = ny - d.y;
        const minD = r + d.r + 0.007;
        if (dx * dx + dy * dy < minD * minD) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) {
        dots.push({ x: nx, y: ny, r });
      }
    }
  }

  cachedMapDots = dots;
  return cachedMapDots;
}

/* ============================================================================
 * PRIMITIVE 3: GOOEY METABALL LIQUID BRIDGE (Act 05 — hd_sunburst.png!)
 * Draws a true concave liquid meniscus bridge between two separating circles
 * (reproducing After Effects Simple Choker + Fast Blur gooey detachment!).
 * ============================================================================ */
export function drawMetaballBridge(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number,
  maxGapRatio = 1.55
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy);
  if (d <= Math.abs(r1 - r2) || d > (r1 + r2) * maxGapRatio) return;

  const ang = Math.atan2(dy, dx);
  const closeness = clamp(1 - (d - (r1 + r2) * 0.6) / ((r1 + r2) * (maxGapRatio - 0.6)), 0, 1);
  if (closeness <= 0.02) return;

  const spread1 = lerp(0.28, 0.72, closeness);
  const spread2 = lerp(0.28, 0.72, closeness);

  const p1aX = x1 + Math.cos(ang + spread1) * r1;
  const p1aY = y1 + Math.sin(ang + spread1) * r1;
  const p1bX = x1 + Math.cos(ang - spread1) * r1;
  const p1bY = y1 + Math.sin(ang - spread1) * r1;

  const p2aX = x2 + Math.cos(ang + Math.PI - spread2) * r2;
  const p2aY = y2 + Math.sin(ang + Math.PI - spread2) * r2;
  const p2bX = x2 + Math.cos(ang + Math.PI + spread2) * r2;
  const p2bY = y2 + Math.sin(ang + Math.PI + spread2) * r2;

  // Control point pinched inward toward the chord midpoint
  const midX = lerp(x1, x2, r1 / (r1 + r2));
  const midY = lerp(y1, y2, r1 / (r1 + r2));
  const pinch = lerp(0.15, 0.55, closeness);
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);
  const halfNeck = Math.min(r1, r2) * pinch;

  ctx.beginPath();
  ctx.moveTo(p1aX, p1aY);
  ctx.quadraticCurveTo(midX + nx * halfNeck, midY + ny * halfNeck, p2aX, p2aY);
  ctx.lineTo(p2bX, p2bY);
  ctx.quadraticCurveTo(midX - nx * halfNeck, midY - ny * halfNeck, p1bX, p1bY);
  ctx.closePath();
  ctx.fill();
}

/* ============================================================================
 * PRIMITIVE 4: REAL 2D RIGID-BODY GRAVITY TANK WITH BOTTOM-LEFT FUNNEL DRAIN
 * Forensic findings from hd_tank.png & d2_tank_matrix.jpg:
 * - Balls are BIGGER and UNIFORM RADIUS (r ≈ 14.5px = 0.064 * tankHalf on 1280×720)
 * - Column is ~14 balls wide × ~14 balls tall reaching ALL the way up to y=0!
 * - Floor opens starting at the BOTTOM-LEFT corner (small opening expanding right)
 *   so balls genuinely funnel diagonally down-left through the caption!
 * ============================================================================ */
interface TankBallFrame {
  x: number;
  y: number;
}

interface TankSimulation {
  radius: number;
  frames: TankBallFrame[][]; // 265 frames @ 60fps (~4.4s)
  fps: number;
}

let cachedTankSim: TankSimulation | null = null;

export function getTankSimulation(): TankSimulation {
  if (cachedTankSim) return cachedTankSim;
  const rng = createRng(77419);
  const count = 205;
  const totalSteps = 265;
  const dt = 1 / 60;
  const gravity = 8.4;
  const r = 0.066; // Uniform crisp marble radius matching hd_tank.png!

  const balls = Array.from({ length: count }, (_, idx) => {
    const col = idx % 13;
    const row = Math.floor(idx / 13);
    // Start pouring directly from above the top edge inside the column [-0.92..0.92]
    return {
      x: lerp(-0.88, 0.88, col / 12) + (rng() - 0.5) * 0.08,
      y: -1.12 - row * 0.155 - rng() * 0.09,
      vx: (rng() - 0.5) * 0.45,
      vy: 0.7 + rng() * 0.5,
    };
  });

  const frames: TankBallFrame[][] = [];

  for (let step = 0; step < totalSteps; step++) {
    // Bottom-left corner funnel opening starts at step 152 (25.23s) and expands smoothly rightward!
    const drainP = clamp((step - 152) / 56, 0, 1);
    const openEdgeX = lerp(-1.05, 1.12, Math.pow(drainP, 1.15));

    for (let i = 0; i < count; i++) {
      const b = balls[i];
      b.vy += gravity * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.992;
      b.vy *= 0.996;
    }

    // 6-pass rigid circle-circle + wall constraint solver for tight square walls
    for (let iter = 0; iter < 6; iter++) {
      for (let i = 0; i < count; i++) {
        const a = balls[i];
        // Strict vertical column walls while above floor
        if (a.y < 1.18) {
          if (a.x - r < -1.0) {
            a.x = -1.0 + r;
            if (a.vx < 0) a.vx *= -0.16;
          } else if (a.x + r > 1.0) {
            a.x = 1.0 - r;
            if (a.vx > 0) a.vx *= -0.16;
          }
        }
        // Floor solid only to the right of the expanding bottom-left opening!
        if (a.x > openEdgeX && a.y + r > 1.0 && a.y < 1.24) {
          a.y = 1.0 - r;
          if (a.vy > 0) a.vy *= -0.1;
          a.vx *= 0.9;
          // Gentle gravity nudge toward the open drain on the left once trapdoor opens
          if (drainP > 0.01) {
            a.vx -= 0.035;
          }
        }
      }

      const minDist = r * 2.02;
      const minDistSq = minDist * minDist;
      for (let i = 0; i < count; i++) {
        const a = balls[i];
        for (let j = i + 1; j < count; j++) {
          const b = balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < minDistSq && distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              const imp = -0.56 * vn;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
            }
          }
        }
      }
    }

    frames.push(balls.map((b) => ({ x: b.x, y: b.y })));
  }

  cachedTankSim = {
    radius: r,
    frames,
    fps: 60,
  };
  return cachedTankSim;
}

/* ============================================================================
 * PRIMITIVE 5: EXACT 10×6 VARIED-RADIUS FORCEFIELD MATRIX (Act 08 — hd_matrix.png!)
 * Forensic finding:
 * - Exactly 10 columns × 6 rows (60 bold varied-size circles, r = 6.5px .. 13.5px)
 * - Outer columns stay rock-steady until the circular shockwave R(t) reaches them!
 * ============================================================================ */
export interface GridDot {
  gx: number;
  gy: number;
  sx: number;
  sy: number;
  delay: number;
  r: number; // base pixel radius at 1280×720 (unit = 80)
  rimJitter: number; // slight radial offset on the pushed circular ring
}

let cachedGridDots: GridDot[] | null = null;

export function getForcefieldGrid(): GridDot[] {
  if (cachedGridDots) return cachedGridDots;
  const rng = createRng(88429);
  const cols = 10;
  const rows = 6;
  const dots: GridDot[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const gx = lerp(0.036, 0.964, c / (cols - 1));
      const gy = lerp(0.068, 0.932, r / (rows - 1));
      const ang = Math.atan2(gy - 0.5, gx - 0.5) + (rng() - 0.5) * 1.4;
      const dist = 0.58 + rng() * 0.65;
      // Distinct varied sizes matching hd_matrix.png (small 6.5px up to bold 13px)
      const sizePick = rng();
      const radius = sizePick < 0.35 ? 6.5 + rng() * 1.8 : sizePick < 0.75 ? 9.2 + rng() * 2.0 : 11.4 + rng() * 2.2;
      dots.push({
        gx,
        gy,
        sx: 0.5 + Math.cos(ang) * dist,
        sy: 0.5 + Math.sin(ang) * dist,
        delay: rng() * 0.36,
        r: radius,
        rimJitter: (rng() - 0.5) * 0.055,
      });
    }
  }
  cachedGridDots = dots;
  return cachedGridDots;
}

/* ============================================================================
 * PRIMITIVE 6: 3D HYPERSPACE RADIAL WARP LINES (Act 09 — hd_warp.png!)
 * ============================================================================ */
export interface WarpRay {
  angle: number;
  zOffset: number;
  speed: number;
  length: number;
  thickness: number;
  alpha: number;
}

let cachedWarpRays: WarpRay[] | null = null;

export function getWarpRays(): WarpRay[] {
  if (cachedWarpRays) return cachedWarpRays;
  const rng = createRng(99117);
  const rays: WarpRay[] = [];
  const count = 112;
  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.05;
    rays.push({
      angle: baseAngle,
      zOffset: rng(),
      speed: 0.62 + rng() * 0.78,
      length: 0.18 + rng() * 0.34,
      thickness: 0.6 + Math.pow(rng(), 2.2) * 3.2,
      alpha: 0.45 + rng() * 0.52,
    });
  }
  cachedWarpRays = rays;
  return cachedWarpRays;
}

/* ============================================================================
 * PRIMITIVE 7: MICRO-PARTICLE HOURGLASS SAND ENGINE (Act 11 — hd_hourglass.png!)
 * Forensic finding:
 * - Upper reservoir is packed with ~190 visible micro-dots (#3F3E4D, r ≈ 2.2–2.8px)
 *   confined inside the smooth curved funnel walls!
 * - A sinuous micro-grain stream falls through the narrow curved neck!
 * - Lower floor accumulates ~170 visible micro-dots across the FULL flat bottom width
 *   with a gently rising organic central hill!
 * ============================================================================ */
export interface HourglassUpperGrain {
  u: number; // horizontal fraction [-1..1] inside curved funnel width at height v
  v: number; // height from neck [0..1]
  r: number;
  jitterX: number;
  jitterY: number;
}

export interface HourglassStreamGrain {
  phase: number;
  swayAmp: number;
  swayFreq: number;
  r: number;
}

export interface HourglassBottomGrain {
  xNorm: number; // [-0.96 .. 0.96] across full bottom cap width
  yOrder: number; // 0..1 appearance order as pile grows
  layer: number; // height stacking offset inside bumpy mound
  r: number;
}

let cachedHourglass: {
  upper: HourglassUpperGrain[];
  stream: HourglassStreamGrain[];
  bottom: HourglassBottomGrain[];
} | null = null;

export function getHourglassParticles() {
  if (cachedHourglass) return cachedHourglass;
  const rng = createRng(11488);

  // 190 packed upper-funnel grains arranged in organic rows
  const upper: HourglassUpperGrain[] = [];
  const rows = 15;
  for (let row = 0; row < rows; row++) {
    const v = (row + 0.4) / rows; // 0 at waist -> 1 at top of sand
    const cols = Math.max(2, Math.round(2 + v * 20));
    for (let c = 0; c < cols; c++) {
      const u = cols === 1 ? 0 : lerp(-0.92, 0.92, c / (cols - 1));
      upper.push({
        u,
        v,
        r: 2.0 + rng() * 0.9,
        jitterX: (rng() - 0.5) * 0.07,
        jitterY: (rng() - 0.5) * 0.035,
      });
    }
  }

  // 42 falling stream micro-dots with subtle sinuous wind sway matching hd_hourglass.png
  const stream: HourglassStreamGrain[] = [];
  for (let i = 0; i < 42; i++) {
    stream.push({
      phase: rng(),
      swayAmp: (rng() - 0.5) * 5.2,
      swayFreq: 3.5 + rng() * 3.0,
      r: 1.7 + rng() * 1.1,
    });
  }

  // 210 bottom-mound grains spread across full floor width with higher density at center!
  const bottom: HourglassBottomGrain[] = [];
  for (let i = 0; i < 210; i++) {
    // Mix of full-width base scatter (35%) and central mound pile (65%)
    const isCenter = rng() < 0.68;
    const xNorm = isCenter ? (rng() + rng() - 1) * 0.88 : (rng() * 2 - 1) * 0.96;
    const radialEnvelope = Math.max(0.12, 1 - Math.abs(xNorm) * 1.05);
    const layer = Math.pow(rng(), 0.75) * radialEnvelope;
    bottom.push({
      xNorm,
      yOrder: clamp(layer * 0.72 + Math.abs(xNorm) * 0.18 + rng() * 0.14, 0, 1),
      layer,
      r: 1.9 + rng() * 1.0,
    });
  }

  cachedHourglass = { upper, stream, bottom };
  return cachedHourglass;
}

/* ============================================================================
 * SHARED DRAWING HELPERS
 * ============================================================================ */

/** Draw crisp bold slab-serif fiverr® wordmark (matching Arvo/Rockwell slab in hd_orbits.png!) */
export function drawMinimalBrandWordmark(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  color: string,
  alpha = 1
): void {
  if (alpha <= 0.004) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = color;
  ctx.font = `700 ${fontSize}px ${MIN_FONT_SLAB}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const clean = text.trim() || 'fiverr';
  const chars = Array.from(clean);
  const track = -fontSize * 0.04;
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((acc, w) => acc + w, 0) + track * Math.max(0, chars.length - 1);

  let cx = x - totalW / 2;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cx + widths[i] / 2, y);
    cx += widths[i] + track;
  }

  // Crisp circled ® top-right
  const regSize = Math.max(8, fontSize * 0.24);
  ctx.font = `500 ${regSize}px ${MIN_FONT_LIGHT}`;
  ctx.fillText('®', x + totalW / 2 + regSize * 0.45, y - fontSize * 0.28);
  ctx.restore();
}

/** Draw ultra-clean rounded geometric sans (Quicksand 300/400) with optional two-tone split & soft linear-wipe mask */
export function drawSoftRevealText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  options: {
    color?: string;
    secondaryColor?: string;
    splitAfterIndex?: number; // character index where color transitions to muted secondary tone
    weight?: number;
    align?: CanvasTextAlign;
    reveal?: number; // 0..1 left-to-right reveal
    fadeOut?: number; // 0..1 left-to-right fade out
    alpha?: number;
    useSoftMask?: boolean;
  } = {}
): void {
  const {
    color = MIN_COLORS.ink,
    secondaryColor,
    splitAfterIndex,
    weight = 400,
    align = 'center',
    reveal = 1,
    fadeOut = 0,
    alpha = 1,
    useSoftMask = true,
  } = options;

  if (alpha <= 0.004 || reveal <= 0.002 || fadeOut >= 0.998) return;

  ctx.save();
  ctx.font = `${weight} ${fontSize}px ${MIN_FONT_LIGHT}`;
  ctx.textBaseline = 'middle';

  const metrics = ctx.measureText(text);
  const totalW = Math.max(20, metrics.width);
  const left = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
  const right = left + totalW;

  const makeStyle = (hex: string) => {
    if (!useSoftMask || (reveal >= 0.999 && fadeOut <= 0.001)) {
      return hexWithAlpha(hex, clamp(alpha * reveal * (1 - fadeOut), 0, 1));
    }
    const grad = ctx.createLinearGradient(left - totalW * 0.12, y, right + totalW * 0.12, y);
    const feather = 0.24;
    const leadCenter = lerp(-feather, 1 + feather, reveal);
    const trailCenter = lerp(-feather, 1 + feather, fadeOut);
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const inFactor = clamp((leadCenter - s) / feather + 0.5, 0, 1);
      const outFactor = fadeOut > 0.001 ? clamp((s - trailCenter) / feather + 0.5, 0, 1) : 1;
      grad.addColorStop(s, hexWithAlpha(hex, alpha * inFactor * outFactor));
    }
    return grad;
  };

  if (secondaryColor && splitAfterIndex !== undefined && splitAfterIndex > 0 && splitAfterIndex < text.length) {
    const partA = text.slice(0, splitAfterIndex);
    const partB = text.slice(splitAfterIndex);
    const wA = ctx.measureText(partA).width;
    ctx.textAlign = 'left';
    ctx.fillStyle = makeStyle(color);
    ctx.fillText(partA, left, y);
    ctx.fillStyle = makeStyle(secondaryColor);
    ctx.fillText(partB, left + wA, y);
  } else {
    ctx.textAlign = align;
    ctx.fillStyle = makeStyle(color);
    ctx.fillText(text, x, y);
  }

  ctx.restore();
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const a = clamp(alpha, 0, 1);
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

/** Draw a circle dot with optional velocity-aligned motion blur stretch */
export function drawKineticDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  vx: number,
  vy: number,
  enableBlur: boolean,
  color: string = MIN_COLORS.ink,
  alpha = 1
): void {
  if (r <= 0.15 || alpha <= 0.005) return;
  const speed = Math.hypot(vx, vy);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.fillStyle = color;

  if (enableBlur && speed > 1.5) {
    const angle = Math.atan2(vy, vx);
    const stretch = 1 + Math.min(2.4, speed * 0.045);
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = clamp(alpha * 0.36, 0, 1);
    ctx.beginPath();
    ctx.ellipse(-r * (stretch - 1) * 0.8, 0, r * stretch, r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * Math.min(1.65, 1 + (stretch - 1) * 0.55), r * 0.94, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
