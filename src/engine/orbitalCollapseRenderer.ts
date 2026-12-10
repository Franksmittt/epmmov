import {
  LunarToneMode,
  ORBITAL_COLLAPSE_DURATION,
  ORBITAL_COLLAPSE_SEEDS,
  OrbitalCollapseCustomCopy,
  OrbitalCollapseLayerFlags,
} from './orbitalCollapseTimeline';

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

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 4);
}

function easeInQuad(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x;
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

// ── Physics Snapshot Types ──
interface BodySnapshot {
  x: number; // arena normalized [-1, 1]
  y: number;
  vx: number; // arena units / sec
  vy: number;
  r: number; // arena normalized core radius
  m: number; // normalized mass in [0, 1]
}

interface SimCameraFrame {
  camX: number;
  camY: number;
  camZoom: number;
}

interface SimCache {
  key: string;
  fps: number;
  explosionStartSec: number;
  frames: BodySnapshot[][];
  cameras: SimCameraFrame[];
}

let cachedSim: SimCache | null = null;

// Key timing & geometry constants
const EXPLOSION_SEC = 2.68;
const IMPACT_SEC = 1.54;
const EXPLOSION_OX = 0.03;
const EXPLOSION_OY = -0.02;
const R_FULL_ARENA = 0.146; // Bold heroic bright-white orb in center screen

// Exact loop seam coordinates (t = 0.00s === t = 8.67s)
const SEAM_HERO_X = -0.14;
const SEAM_HERO_Y = 0.06;
const SEAM_STRAGGLER_X = 0.36;
const SEAM_STRAGGLER_Y_BASE = -0.44;

function radiusFromMass(m: number): number {
  return R_FULL_ARENA * Math.pow(Math.max(0.0004, m), 0.47);
}

// Pre-simulate the full 2.68s → 8.67s full-screen PURE Newtonian N-body gravity + smooth auto-framing camera
function getOrBuildSimulation(
  seed: number,
  particleCount: number,
  includeOrbitalMoons: boolean,
  limitX: number,
  limitY: number
): SimCache {
  const lxKey = limitX.toFixed(2);
  const lyKey = limitY.toFixed(2);
  const key = `${seed}|${particleCount}|${includeOrbitalMoons ? 1 : 0}|${lxKey}|${lyKey}`;
  if (cachedSim && cachedSim.key === key) {
    return cachedSim;
  }

  const fps = 60;
  const simDuration = ORBITAL_COLLAPSE_DURATION - EXPLOSION_SEC; // 5.99s
  const totalSimFrames = Math.ceil(simDuration * fps) + 2;

  const rng = makeRng(seed);
  const N = clamp(Math.round(particleCount), 60, 220);
  const orbiterCount = includeOrbitalMoons ? Math.min(26, Math.round(N * 0.16)) : 4;

  // Elliptical reach multipliers so the explosion fills the ENTIRE viewport (top-to-bottom AND left-to-right!)
  const reachScaleX = Math.max(1.0, limitX * 0.94);
  const reachScaleY = Math.max(1.0, limitY * 0.92);

  interface BodyState {
    x: number;
    y: number;
    vx: number;
    vy: number;
    m: number;
    orbitKick: number;
    kicked: boolean;
  }

  let bodies: BodyState[] = [];
  let totalMass = 0;

  for (let i = 0; i < N; i++) {
    const angle = rng() * Math.PI * 2;
    const isOrbiter = i >= N - orbiterCount;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    // Directional reach scales velocity along vertical/horizontal viewport axes so particles blast to all 4 edges & corners
    const radialReach = Math.hypot(ux * reachScaleX, uy * reachScaleY);
    const speed = isOrbiter
      ? 6.35 * radialReach * (0.42 + 0.58 * rng())
      : 6.75 * radialReach * (0.14 + 0.9 * Math.pow(rng(), 0.7));
    const mass = isOrbiter
      ? 0.03 + 0.09 * rng()
      : 0.35 + 2.3 * Math.pow(rng(), 2.4);
    totalMass += mass;
    bodies.push({
      x: EXPLOSION_OX + ux * (0.005 + rng() * 0.016),
      y: EXPLOSION_OY + uy * (0.005 + rng() * 0.016),
      vx: ux * speed,
      vy: uy * speed,
      m: mass,
      orbitKick: isOrbiter
        ? (rng() < 0.5 ? 1 : -1) * (0.85 + 1.05 * rng())
        : (rng() - 0.5) * 0.52,
      kicked: false,
    });
  }

  for (const b of bodies) b.m /= totalMass;
  // Remove only 65% of net linear momentum so the coalescing system retains a subtle, natural floating drift!
  let px = 0;
  let py = 0;
  for (const b of bodies) {
    px += b.vx * b.m;
    py += b.vy * b.m;
  }
  for (const b of bodies) {
    b.vx -= px * 0.65;
    b.vy -= py * 0.65;
  }

  const dt = 1 / fps;
  const sub = 5;
  const h = dt / sub;
  const eps2 = 0.0028;
  const G = 2.85;

  const frames: BodySnapshot[][] = [];
  const cameras: SimCameraFrame[] = [];

  let camX = 0;
  let camY = 0;
  let camZoom = 1.0;

  for (let f = 0; f < totalSimFrames; f++) {
    const elapsed = f * dt;

    // Authentic critically-damped bounding-box auto-framing camera (matching the original video's graceful sway!)
    let targetX = 0;
    let targetY = 0;
    let targetZ = 1.0;
    if (elapsed > 1.4 && bodies.length > 0) {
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
      const ramp = clamp((elapsed - 1.4) / 0.8, 0, 1);
      targetX = (minX + maxX) * 0.5 * ramp;
      targetY = (minY + maxY) * 0.5 * ramp;
      const span = Math.max(
        (maxX - minX) / (limitX * 1.6),
        (maxY - minY) / (limitY * 1.52),
        0.55
      );
      targetZ = 1.0 + (clamp(1.08 / Math.max(0.85, span), 0.78, 1.06) - 1.0) * ramp;
    }
    const camAlpha = 1 - Math.exp(-dt / 0.28);
    camX += (targetX - camX) * camAlpha;
    camY += (targetY - camY) * camAlpha;
    camZoom += (targetZ - camZoom) * camAlpha;
    cameras.push({ camX, camY, camZoom });

    // Snapshot current frame
    const snap: BodySnapshot[] = bodies.map((b) => ({
      x: b.x,
      y: b.y,
      vx: b.vx,
      vy: b.vy,
      r: radiusFromMass(b.m),
      m: b.m,
    }));
    frames.push(snap);

    // Advance PURE Newtonian gravity by 1/60s via 5 symplectic substeps (zero artificial chasing!)
    for (let s = 0; s < sub; s++) {
      const subElapsed = elapsed + (s / sub) * dt;

      // Apply tangential orbital impulse right after initial full-screen radial blast expands
      if (subElapsed >= 0.34) {
        for (const b of bodies) {
          if (!b.kicked) {
            b.kicked = true;
            const d = Math.hypot(b.x - EXPLOSION_OX, b.y - EXPLOSION_OY) + 1e-4;
            const tx = -(b.y - EXPLOSION_OY) / d;
            const ty = (b.x - EXPLOSION_OX) / d;
            b.vx += tx * b.orbitKick;
            b.vy += ty * b.orbitKick;
          }
        }
      }

      const effG = G * clamp((subElapsed - 0.16) / 0.26, 0, 1);
      const n = bodies.length;
      const ax = new Float64Array(n);
      const ay = new Float64Array(n);

      if (effG > 0.0001) {
        const softEdgeWell =
          subElapsed > 2.4
            ? 0.16 * clamp((subElapsed - 2.4) / 2.8, 0, 1)
            : 0.03;
        for (let i = 0; i < n; i++) {
          const bi = bodies[i];
          ax[i] -= bi.x * softEdgeWell;
          ay[i] -= bi.y * softEdgeWell;
          for (let j = i + 1; j < n; j++) {
            const bj = bodies[j];
            const dx = bj.x - bi.x;
            const dy = bj.y - bi.y;
            const d2 = dx * dx + dy * dy + eps2;
            const invDist = 1 / Math.sqrt(d2);
            const force = (effG * invDist) / d2;
            ax[i] += dx * force * bj.m;
            ay[i] += dy * force * bj.m;
            ax[j] -= dx * force * bi.m;
            ay[j] -= dy * force * bi.m;
          }
        }
      }

      // Weightless space orbital drag (only brief burst brake 0.11..0.34s, then super light decay)
      const isBrake = subElapsed > 0.11 && subElapsed < 0.34;
      const postDrag =
        subElapsed > 2.6
          ? 0.06 + 0.28 * clamp((subElapsed - 2.6) / 3.2, 0, 1)
          : 0.02;
      const damp = Math.exp(-(isBrake ? 6.2 : postDrag) * h);

      for (let i = 0; i < n; i++) {
        const b = bodies[i];
        b.vx = (b.vx + ax[i] * h) * damp;
        b.vy = (b.vy + ay[i] * h) * damp;
        b.x += b.vx * h;
        b.y += b.vy * h;

        // Soft full-viewport boundary confinement keeping big ball + halo cleanly on screen
        const pad = b.m > 0.2 ? radiusFromMass(b.m) * 1.15 : radiusFromMass(b.m) * 0.45;
        if (b.x < -limitX + pad) {
          b.x = -limitX + pad;
          b.vx = Math.abs(b.vx) * 0.55;
        } else if (b.x > limitX - pad) {
          b.x = limitX - pad;
          b.vx = -Math.abs(b.vx) * 0.55;
        }
        if (b.y < -limitY + pad) {
          b.y = -limitY + pad;
          b.vy = Math.abs(b.vy) * 0.55;
        } else if (b.y > limitY - pad) {
          b.y = limitY - pad;
          b.vy = -Math.abs(b.vy) * 0.55;
        }
      }

      // Momentum-conserving inelastic collisions & mergers (after 0.35s)
      if (subElapsed > 0.35) {
        const merged = new Uint8Array(n);
        const next: BodyState[] = [];
        for (let i = 0; i < n; i++) {
          if (merged[i]) continue;
          let bi = bodies[i];
          let ri = radiusFromMass(bi.m);
          for (let j = i + 1; j < n; j++) {
            if (merged[j]) continue;
            const bj = bodies[j];
            const rj = radiusFromMass(bj.m);
            const dx = bj.x - bi.x;
            const dy = bj.y - bi.y;
            const thresh = (ri + rj) * 0.88;
            if (dx * dx + dy * dy < thresh * thresh) {
              const nm = bi.m + bj.m;
              bi = {
                x: (bi.x * bi.m + bj.x * bj.m) / nm,
                y: (bi.y * bi.m + bj.y * bj.m) / nm,
                vx: (bi.vx * bi.m + bj.vx * bj.m) / nm,
                vy: (bi.vy * bi.m + bj.vy * bj.m) / nm,
                m: nm,
                orbitKick: 0,
                kicked: true,
              };
              ri = radiusFromMass(nm);
              merged[j] = 1;
            }
          }
          next.push(bi);
        }
        bodies = next;
      }
    }
  }

  cachedSim = {
    key,
    fps,
    explosionStartSec: EXPLOSION_SEC,
    frames,
    cameras,
  };
  return cachedSim;
}

// ── Pre-Rendered Luminous Orb Glow Sprite ──
interface LunarSpriteSet {
  key: string;
  coreSprite: HTMLCanvasElement;
  haloSprite: HTMLCanvasElement;
}

let cachedLunarSprites: LunarSpriteSet | null = null;

function getLunarColor(tone: LunarToneMode): [number, number, number] {
  if (tone === 'pure-white') return [255, 255, 255];
  if (tone === 'cold-silver') return [214, 224, 240];
  return [176, 178, 182]; // Soft matte grey option
}

function getOrBuildLunarSprites(
  tone: LunarToneMode,
  haloIntensity: number
): LunarSpriteSet {
  const key = `${tone}|${haloIntensity.toFixed(2)}`;
  if (cachedLunarSprites && cachedLunarSprites.key === key) {
    return cachedLunarSprites;
  }

  const [cr, cg, cb] = getLunarColor(tone);
  const isPureWhite = tone === 'pure-white';

  // 1. Crisp bright core disc (blazing pure #FFFFFF interior with clean feathered rim)
  const coreSize = 192;
  const coreCanvas = document.createElement('canvas');
  coreCanvas.width = coreSize;
  coreCanvas.height = coreSize;
  const cCtx = coreCanvas.getContext('2d');
  if (cCtx) {
    const half = coreSize * 0.5;
    const grad = cCtx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, `rgba(${cr}, ${cg}, ${cb}, 1.0)`);
    grad.addColorStop(isPureWhite ? 0.84 : 0.76, `rgba(${cr}, ${cg}, ${cb}, 1.0)`);
    grad.addColorStop(isPureWhite ? 0.91 : 0.86, `rgba(${cr}, ${cg}, ${cb}, 0.95)`);
    grad.addColorStop(isPureWhite ? 0.96 : 0.93, `rgba(${cr}, ${cg}, ${cb}, 0.52)`);
    grad.addColorStop(1.0, `rgba(${cr}, ${cg}, ${cb}, 0.0)`);
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, coreSize, coreSize);
  }

  // 2. Wide exponential radiant atmospheric bloom halo (spans 2.55x core radius)
  const haloSize = 256;
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = haloSize;
  haloCanvas.height = haloSize;
  const hCtx = haloCanvas.getContext('2d');
  if (hCtx) {
    const half = haloSize * 0.5;
    const hi = clamp(haloIntensity, 0, 1.8);
    const boost = isPureWhite ? 1.18 : 1.0;
    const grad = hCtx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, `rgba(${cr}, ${cg}, ${cb}, ${clamp(0.84 * hi * boost, 0, 1).toFixed(3)})`);
    grad.addColorStop(0.36, `rgba(${cr}, ${cg}, ${cb}, ${clamp(0.72 * hi * boost, 0, 1).toFixed(3)})`);
    grad.addColorStop(0.48, `rgba(${cr}, ${cg}, ${cb}, ${clamp(0.48 * hi * boost, 0, 1).toFixed(3)})`);
    grad.addColorStop(0.62, `rgba(${cr}, ${cg}, ${cb}, ${clamp(0.25 * hi * boost, 0, 1).toFixed(3)})`);
    grad.addColorStop(0.78, `rgba(${cr}, ${cg}, ${cb}, ${clamp(0.09 * hi * boost, 0, 1).toFixed(3)})`);
    grad.addColorStop(0.92, `rgba(${cr}, ${cg}, ${cb}, ${clamp(0.025 * hi * boost, 0, 1).toFixed(3)})`);
    grad.addColorStop(1.0, `rgba(${cr}, ${cg}, ${cb}, 0.0)`);
    hCtx.fillStyle = grad;
    hCtx.fillRect(0, 0, haloSize, haloSize);
  }

  cachedLunarSprites = {
    key,
    coreSprite: coreCanvas,
    haloSprite: haloCanvas,
  };
  return cachedLunarSprites;
}

// ── Draw a Single Luminous Body with Authentic Multi-Tap Shutter Motion Blur ──
function drawLuminousBody(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  vxPx: number,
  vyPx: number,
  radiusPx: number,
  sprites: LunarSpriteSet,
  tone: LunarToneMode,
  layers: OrbitalCollapseLayerFlags,
  shutterSec: number,
  alphaScale = 1
): void {
  const speedPx = Math.hypot(vxPx, vyPx);
  const trailLen = layers.shutterMotionBlur ? speedPx * shutterSec : 0;
  const [cr, cg, cb] = getLunarColor(tone);
  const isPureWhite = tone === 'pure-white';

  // Small fast particles during explosion or orbital slingshots -> crisp glowing streak rays!
  if (radiusPx < 6.5 && trailLen > 3.2 && layers.shutterMotionBlur) {
    const x0 = px - vxPx * shutterSec;
    const y0 = py - vyPx * shutterSec;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grad = ctx.createLinearGradient(x0, y0, px, py);
    grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0)`);
    grad.addColorStop(0.4, `rgba(${cr}, ${cg}, ${cb}, ${(0.48 * alphaScale).toFixed(3)})`);
    grad.addColorStop(
      1,
      `rgba(${Math.min(255, cr + 38)}, ${Math.min(255, cg + 38)}, ${Math.min(255, cb + 38)}, ${(
        (isPureWhite ? 1.0 : 0.92) * alphaScale
      ).toFixed(3)})`
    );

    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5, radiusPx * 1.5);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Soft bright halo at the leading head of the streak
    if (layers.atmosphericHalo) {
      const hR = Math.max(7, radiusPx * 3.3);
      ctx.globalAlpha = (isPureWhite ? 0.7 : 0.55) * alphaScale;
      ctx.drawImage(sprites.haloSprite, px - hR, py - hR, hR * 2, hR * 2);
    }
    ctx.restore();
    return;
  }

  // Medium / Large Orbs: Multi-tap capsule shutter blur when whipping at high velocity!
  const taps =
    layers.shutterMotionBlur && trailLen > Math.max(4, radiusPx * 0.28)
      ? Math.min(11, Math.max(4, Math.round(trailLen / Math.max(3, radiusPx * 0.25))))
      : 1;

  // Pass 1: Wide radiant bloom halo (additive optical bloom)
  if (layers.atmosphericHalo) {
    const haloRadius = Math.max(radiusPx * (isPureWhite ? 2.55 : 2.42), radiusPx + 12);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tapHaloAlpha = ((isPureWhite ? 0.96 : 0.86) / Math.pow(taps, 0.72)) * alphaScale;
    ctx.globalAlpha = clamp(tapHaloAlpha, 0.08, 1.0);
    for (let k = 0; k < taps; k++) {
      const frac = taps === 1 ? 0 : k / (taps - 1);
      const tx = px - vxPx * shutterSec * frac;
      const ty = py - vyPx * shutterSec * frac;
      ctx.drawImage(
        sprites.haloSprite,
        tx - haloRadius,
        ty - haloRadius,
        haloRadius * 2,
        haloRadius * 2
      );
    }
    ctx.restore();
  }

  // Pass 2: Blazing crisp core disc
  const coreDrawR = Math.max(1.9, radiusPx * 1.14);
  ctx.save();
  ctx.globalCompositeOperation = isPureWhite ? 'lighter' : 'source-over';
  if (taps === 1) {
    ctx.globalAlpha = clamp(alphaScale, 0, 1);
    ctx.drawImage(
      sprites.coreSprite,
      px - coreDrawR,
      py - coreDrawR,
      coreDrawR * 2,
      coreDrawR * 2
    );
    // Double-stamp solid pure-white center so the orb reads unmistakably bright white (#FFFFFF)
    if (isPureWhite) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = clamp(alphaScale, 0, 1);
      ctx.drawImage(
        sprites.coreSprite,
        px - coreDrawR * 0.96,
        py - coreDrawR * 0.96,
        coreDrawR * 1.92,
        coreDrawR * 1.92
      );
    }
  } else {
    // Draw from tail to head so the capsule smears smoothly along the velocity arc
    for (let k = taps - 1; k >= 0; k--) {
      const frac = k / (taps - 1);
      const tx = px - vxPx * shutterSec * frac;
      const ty = py - vyPx * shutterSec * frac;
      const w = lerp(isPureWhite ? 0.96 : 0.88, 0.24, frac);
      ctx.globalAlpha = clamp(w * alphaScale, 0, 1);
      ctx.drawImage(
        sprites.coreSprite,
        tx - coreDrawR,
        ty - coreDrawR,
        coreDrawR * 2,
        coreDrawR * 2
      );
    }
  }
  ctx.restore();
}

// ── Phase B Helper (0.00s → 2.68s): Exact Original Serene 2-Body Straggler Plunge & Center Settle ──
function getPreExplosionBodies(
  t: number,
  autoDynamicFraming: boolean,
  seamStragglerY: number
): BodySnapshot[] {
  if (t < IMPACT_SEC) {
    const pSwing = smoothstep(0.0, 0.45, t);
    const pPull = easeInQuad(clamp((t - 0.45) / (IMPACT_SEC - 0.45), 0, 1));

    // Matches the original video's serene bounding-box sway: floats left (x=-0.38) while straggler swings out,
    // then drifts gently back right as the straggler plunges inward and merges at 1.54s
    const heroX =
      t < 0.45
        ? lerp(SEAM_HERO_X, -0.38, pSwing)
        : lerp(-0.38, -0.14, pPull);
    const heroY =
      t < 0.45
        ? lerp(SEAM_HERO_Y, -0.01, pSwing)
        : lerp(-0.01, 0.01, pPull);
    const heroR = autoDynamicFraming
      ? lerp(0.128, 0.122, pSwing) + pPull * 0.01
      : 0.138;

    const heroVx = t < 0.45 ? -0.42 * (1 - pSwing) : 0.34 * pPull;
    const heroVy = t < 0.45 ? -0.14 * (1 - pSwing) : 0.04 * pPull;

    const apoY = seamStragglerY * 0.84;
    const strX =
      t < 0.45
        ? lerp(SEAM_STRAGGLER_X, 0.32, pSwing)
        : lerp(0.32, heroX + 0.06, pPull * pPull);
    const strY =
      t < 0.45
        ? lerp(seamStragglerY, apoY, pSwing)
        : lerp(apoY, heroY - 0.02, Math.pow(pPull, 1.6));

    const strVx = t < 0.45 ? -0.14 : -1.05 * pPull;
    const strVy = t < 0.45 ? 0.12 : 0.78 * pPull;

    return [
      { x: heroX, y: heroY, vx: heroVx, vy: heroVy, r: heroR, m: 0.96 },
      { x: strX, y: strY, vx: strVx, vy: strVy, r: 0.014, m: 0.04 },
    ];
  }

  // Post-impact (1.54s → 2.68s): Auto-framing glides completed bright-white orb smoothly into center for detonation
  const settleT = easeOutQuart(clamp((t - IMPACT_SEC) / 0.38, 0, 1));
  const driftT = smoothstep(1.88, EXPLOSION_SEC, t);

  const x = lerp(-0.14, 0.065, settleT) + lerp(0, EXPLOSION_OX - 0.065, driftT);
  const y = lerp(0.01, -0.055, settleT) + lerp(0, EXPLOSION_OY - -0.055, driftT);
  const r = autoDynamicFraming
    ? lerp(0.132, R_FULL_ARENA, settleT)
    : R_FULL_ARENA;

  const vx = (1 - settleT) * 0.46;
  const vy = (1 - settleT) * -0.18;

  return [{ x, y, vx, vy, r, m: 1.0 }];
}

// ── Main 60fps Frame Renderer ──
export function renderOrbitalCollapseFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: OrbitalCollapseLayerFlags,
  copy: OrbitalCollapseCustomCopy
): void {
  const t =
    ((timeSec % ORBITAL_COLLAPSE_DURATION) + ORBITAL_COLLAPSE_DURATION) %
    ORBITAL_COLLAPSE_DURATION;

  // 1. Pure pitch-black cosmic void across the entire canvas
  ctx.save();
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  // 2. Full-screen centered coordinate system (fills 100% of 9:16 portrait or 16:9 landscape with zero clipping!)
  const centerX = width * 0.5;
  const centerY = height * 0.5;
  const unitScale = Math.min(width, height) * 0.5;
  const limitX = (width * 0.5 / unitScale) * 0.97;
  const limitY = (height * 0.5 / unitScale) * 0.97;
  const seamStragglerY = SEAM_STRAGGLER_Y_BASE * Math.min(1.45, limitY);

  const seedObj =
    ORBITAL_COLLAPSE_SEEDS[
      ((copy.seedIndex % ORBITAL_COLLAPSE_SEEDS.length) + ORBITAL_COLLAPSE_SEEDS.length) %
        ORBITAL_COLLAPSE_SEEDS.length
    ] ?? ORBITAL_COLLAPSE_SEEDS[0];

  const sprites = getOrBuildLunarSprites(copy.toneMode, copy.haloIntensity);
  const sim = getOrBuildSimulation(
    seedObj.seed,
    copy.particleCount,
    layers.orbitalAccretionMoons,
    limitX,
    limitY
  );

  // 3. Determine active bodies & shutter duration for exact timestamp t
  let bodies: BodySnapshot[] = [];
  let shutterSec = 0.036;

  if (t < EXPLOSION_SEC) {
    // Phase B: Final straggler plunge (0.00–1.54s) & critical-mass silent hold (1.54–2.68s)
    bodies = getPreExplosionBodies(t, layers.autoDynamicFraming, seamStragglerY);
    shutterSec = 0.026;
  } else {
    // Phase A: Full-Screen PURE Newtonian Supernova & Auto-Framing Gravity Accretion (2.68–8.67s)
    const elapsed = t - EXPLOSION_SEC;
    const fFloat = elapsed * sim.fps;
    const f0 = clamp(Math.floor(fFloat), 0, sim.frames.length - 1);
    const f1 = clamp(f0 + 1, 0, sim.frames.length - 1);
    const frac = fFloat - f0;

    // Interpolate smooth bounding-box auto-framing camera
    const c0 = sim.cameras[f0];
    const c1 = sim.cameras[f1];
    const camX = layers.autoDynamicFraming ? lerp(c0.camX, c1.camX, frac) : 0;
    const camY = layers.autoDynamicFraming ? lerp(c0.camY, c1.camY, frac) : 0;
    const camZoom = layers.autoDynamicFraming ? lerp(c0.camZoom, c1.camZoom, frac) : 1.0;

    // Interpolate bodies smoothly & transform into auto-framed view coordinates
    const arr0 = sim.frames[f0];
    const arr1 = sim.frames[f1];
    if (arr0.length === arr1.length) {
      bodies = arr0.map((b0, i) => {
        const b1 = arr1[i];
        return {
          x: (lerp(b0.x, b1.x, frac) - camX) * camZoom,
          y: (lerp(b0.y, b1.y, frac) - camY) * camZoom,
          vx: lerp(b0.vx, b1.vx, frac) * camZoom,
          vy: lerp(b0.vy, b1.vy, frac) * camZoom,
          r: lerp(b0.r, b1.r, frac) * camZoom,
          m: lerp(b0.m, b1.m, frac),
        };
      });
    } else {
      bodies = arr0.map((b) => ({
        x: (b.x - camX) * camZoom,
        y: (b.y - camY) * camZoom,
        vx: b.vx * camZoom,
        vy: b.vy * camZoom,
        r: b.r * camZoom,
        m: b.m,
      }));
    }

    // Calibrated shutter exposure:
    //   - During full-screen supernova burst (0.00..0.28s): dramatic 360° starburst rays across the screen
    //   - During binary proto-orb dance (0.9..2.8s): lush capsule motion blur
    //   - Late graceful orbital sway: crisp 0.030s shutter
    if (elapsed < 0.28) {
      shutterSec = layers.radialExplosionStreaks
        ? lerp(0.068, 0.036, elapsed / 0.28)
        : 0.015;
    } else if (elapsed < 2.8) {
      shutterSec = 0.044;
    } else {
      shutterSec = 0.03;
    }

    // 4. C²-Continuous Seamless Loop Handoff during final 1.25s (7.42s → 8.67s)
    const handoffStart = ORBITAL_COLLAPSE_DURATION - 1.25;
    if (t >= handoffStart && bodies.length > 0) {
      const hT = easeInOutCubic(
        clamp((t - handoffStart) / (ORBITAL_COLLAPSE_DURATION - handoffStart), 0, 1)
      );
      bodies.sort((a, b) => b.m - a.m);
      const hero = bodies[0];
      hero.x = lerp(hero.x, SEAM_HERO_X, hT);
      hero.y = lerp(hero.y, SEAM_HERO_Y, hT);
      hero.r = lerp(hero.r, layers.autoDynamicFraming ? 0.128 : 0.138, hT);
      hero.vx = lerp(hero.vx, -0.42, hT);
      hero.vy = lerp(hero.vy, -0.14, hT);

      if (bodies.length >= 2) {
        const str = bodies[1];
        str.x = lerp(str.x, SEAM_STRAGGLER_X, hT);
        str.y = lerp(str.y, seamStragglerY, hT);
        str.r = lerp(str.r, 0.014, hT);
        str.vx = lerp(str.vx, -0.14, hT);
        str.vy = lerp(str.vy, 0.12, hT);
        // Smoothly pull any extra trailing specks directly into the hero orb so nothing pops!
        const absorbT = smoothstep(0.0, 0.45, hT);
        if (absorbT < 1 && bodies.length > 2) {
          for (let k = 2; k < bodies.length; k++) {
            const extra = bodies[k];
            extra.x = lerp(extra.x, hero.x, absorbT);
            extra.y = lerp(extra.y, hero.y, absorbT);
            extra.r = extra.r * (1 - absorbT);
          }
        } else if (bodies.length > 2) {
          bodies = bodies.slice(0, 2);
        }
      } else {
        const strAppear = smoothstep(0.05, 0.45, hT);
        const angleArc = lerp(-0.95, 0, hT);
        const sx = SEAM_STRAGGLER_X + Math.sin(angleArc) * 0.18;
        const sy = seamStragglerY - (1 - hT) * 0.15;
        bodies.push({
          x: sx,
          y: sy,
          vx: -0.14,
          vy: 0.12,
          r: 0.014 * strAppear,
          m: 0.04,
        });
      }
    }
  }

  // 5. Full-screen Supernova Flash Core Bloom right at t = 2.68s..2.86s
  if (t >= EXPLOSION_SEC && t < EXPLOSION_SEC + 0.18 && layers.radialExplosionStreaks) {
    const burstAge = (t - EXPLOSION_SEC) / 0.18;
    const flashAlpha = Math.pow(1 - burstAge, 2.0) * 0.75;
    const fx = centerX + EXPLOSION_OX * unitScale;
    const fy = centerY + EXPLOSION_OY * unitScale;
    const fRad = unitScale * lerp(0.18, 0.72, easeOutQuart(burstAge));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = flashAlpha;
    ctx.drawImage(sprites.haloSprite, fx - fRad, fy - fRad, fRad * 2, fRad * 2);
    ctx.restore();
  }

  // 6. Render all bodies edge-to-edge across the ENTIRE screen with zero clipping!
  bodies.sort((a, b) => a.r - b.r);

  const isPureWhite = copy.toneMode === 'pure-white';
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    if (b.r <= 0.0005) continue;
    const px = centerX + b.x * unitScale;
    const py = centerY + b.y * unitScale;
    const vxPx = b.vx * unitScale;
    const vyPx = b.vy * unitScale;
    const radiusPx = Math.max(1.7 * (width / 720), b.r * unitScale);

    // Keep stars crisp and luminous in pure-white mode
    const dimFactor =
      b.r < 0.02
        ? lerp(isPureWhite ? 0.86 : 0.74, 1.0, (i % 7) / 6)
        : 1.0;

    drawLuminousBody(
      ctx,
      px,
      py,
      vxPx,
      vyPx,
      radiusPx,
      sprites,
      copy.toneMode,
      layers,
      shutterSec,
      dimFactor
    );
  }

  // 7. Optional subtle analog darkroom grain (off by default for pristine clean HD!)
  if (layers.subtleFilmGrain) {
    const grainSeed = Math.floor(t * 60) * 1337 + 7;
    const gRng = makeRng(grainSeed);
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    for (let i = 0; i < 120; i++) {
      const gx = gRng() * width;
      const gy = gRng() * height;
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
    ctx.restore();
  }

  ctx.restore();
}
