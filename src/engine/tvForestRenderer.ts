import forestCorridorAUrl from '../assets/images/tvforest_corridor_a_1797012734545.jpg';
import forestCorridorBUrl from '../assets/images/tvforest_corridor_b_1797012737453.jpg';
import treeAUrl from '../assets/images/tvforest_tree_a_1797013242739.jpg';
import treeBUrl from '../assets/images/tvforest_tree_b_1797013241671.jpg';
import crtLeftUrl from '../assets/images/tvforest_crt_left_1797012736210.jpg';
import crtRightUrl from '../assets/images/tvforest_crt_right_1797012738434.jpg';
import crtHeroUrl from '../assets/images/tvforest_crt_hero_1797012739467.jpg';
import {
  DEFAULT_TV_FOREST_COPY,
  DEFAULT_TV_FOREST_LAYERS,
  TV_FOREST_DURATION,
  TV_FOREST_PRODUCT_IMAGE_URL,
  TvForestCustomCopy,
  TvForestLayerFlags,
} from './tvForestTimeline';

type ForestBgKey = 'corridorA' | 'corridorB' | 'product';
type TreeSpriteKey = 'treeA' | 'treeB';
type CrtSpriteKey = 'crtLeft' | 'crtRight' | 'crtHero';

const FOREST_BG_URLS: Record<ForestBgKey, string> = {
  corridorA: forestCorridorAUrl,
  corridorB: forestCorridorBUrl,
  product: TV_FOREST_PRODUCT_IMAGE_URL,
};

const TREE_SPRITE_URLS: Record<TreeSpriteKey, string> = {
  treeA: treeAUrl,
  treeB: treeBUrl,
};

const CRT_SPRITE_URLS: Record<CrtSpriteKey, string> = {
  crtLeft: crtLeftUrl,
  crtRight: crtRightUrl,
  crtHero: crtHeroUrl,
};

// Exact normalized convex CRT glass screen bounds inside each 4:3 CRT housing sprite
interface CrtScreenRect {
  x: number;
  y: number;
  w: number;
  h: number;
  skewY: number;
  topAttachY: number; // normalized Y of top center of plastic TV roof (for woody fruit-stem clasp!)
}

const CRT_SCREEN_RECTS: Record<CrtSpriteKey, CrtScreenRect> = {
  crtLeft: { x: 0.222, y: 0.344, w: 0.306, h: 0.388, skewY: 0.025, topAttachY: 0.24 },
  crtRight: { x: 0.352, y: 0.312, w: 0.376, h: 0.444, skewY: -0.042, topAttachY: 0.23 },
  crtHero: { x: 0.254, y: 0.368, w: 0.398, h: 0.408, skewY: 0.0, topAttachY: 0.24 },
};

// ---------------------------------------------------------------------------
// EXACT MEASURED BRANCH SOCKETS ON PHOTOREALISTIC TREES (TVs GROW LIKE FRUIT!)
// Coordinates are normalized (0..1) inside each isolated 3:4 tree photograph!
// ---------------------------------------------------------------------------
interface BranchSocket {
  ax: number; // exact photographed branch/root X (0..1)
  ay: number; // exact photographed branch/root Y (0..1)
  stemRatio: number; // woody fruit-stem length relative to TV height (0 for root-nestled)
  sizeRatio: number; // TV width relative to tree draw width
  isRoot: boolean;
  baseRot: number;
  preferSprite: CrtSpriteKey;
  behindCanopy?: boolean;
}

const TREE_BRANCH_SOCKETS: Record<TreeSpriteKey, BranchSocket[]> = {
  // treeA: wide ancient gnarled oak with sweeping left/right limbs & flared mossy roots
  treeA: [
    { ax: 0.21, ay: 0.44, stemRatio: 0.22, sizeRatio: 0.21, isRoot: false, baseRot: -0.08, preferSprite: 'crtRight' },
    { ax: 0.31, ay: 0.33, stemRatio: 0.18, sizeRatio: 0.19, isRoot: false, baseRot: 0.06, preferSprite: 'crtLeft' },
    { ax: 0.41, ay: 0.22, stemRatio: 0.24, sizeRatio: 0.17, isRoot: false, baseRot: -0.05, preferSprite: 'crtRight', behindCanopy: true },
    { ax: 0.63, ay: 0.24, stemRatio: 0.23, sizeRatio: 0.18, isRoot: false, baseRot: 0.07, preferSprite: 'crtLeft', behindCanopy: true },
    { ax: 0.74, ay: 0.38, stemRatio: 0.21, sizeRatio: 0.21, isRoot: false, baseRot: 0.09, preferSprite: 'crtLeft' },
    { ax: 0.81, ay: 0.51, stemRatio: 0.24, sizeRatio: 0.20, isRoot: false, baseRot: -0.06, preferSprite: 'crtLeft' },
    { ax: 0.27, ay: 0.58, stemRatio: 0.19, sizeRatio: 0.22, isRoot: false, baseRot: 0.05, preferSprite: 'crtRight' },
    { ax: 0.33, ay: 0.84, stemRatio: 0, sizeRatio: 0.23, isRoot: true, baseRot: -0.17, preferSprite: 'crtRight' },
    { ax: 0.66, ay: 0.85, stemRatio: 0, sizeRatio: 0.22, isRoot: true, baseRot: 0.20, preferSprite: 'crtLeft' },
  ],
  // treeB: leaning ancient mossy tree arching overhead across the forest path!
  treeB: [
    { ax: 0.17, ay: 0.43, stemRatio: 0.26, sizeRatio: 0.21, isRoot: false, baseRot: -0.09, preferSprite: 'crtRight' },
    { ax: 0.31, ay: 0.46, stemRatio: 0.22, sizeRatio: 0.22, isRoot: false, baseRot: 0.06, preferSprite: 'crtRight' },
    { ax: 0.28, ay: 0.27, stemRatio: 0.21, sizeRatio: 0.18, isRoot: false, baseRot: -0.05, preferSprite: 'crtLeft', behindCanopy: true },
    { ax: 0.48, ay: 0.21, stemRatio: 0.24, sizeRatio: 0.18, isRoot: false, baseRot: 0.04, preferSprite: 'crtRight', behindCanopy: true },
    { ax: 0.54, ay: 0.38, stemRatio: 0.20, sizeRatio: 0.21, isRoot: false, baseRot: -0.07, preferSprite: 'crtLeft' },
    { ax: 0.80, ay: 0.45, stemRatio: 0.23, sizeRatio: 0.20, isRoot: false, baseRot: 0.08, preferSprite: 'crtLeft' },
    { ax: 0.72, ay: 0.55, stemRatio: 0.18, sizeRatio: 0.19, isRoot: false, baseRot: -0.04, preferSprite: 'crtLeft' },
    { ax: 0.29, ay: 0.84, stemRatio: 0, sizeRatio: 0.23, isRoot: true, baseRot: -0.19, preferSprite: 'crtRight' },
    { ax: 0.65, ay: 0.86, stemRatio: 0, sizeRatio: 0.22, isRoot: true, baseRot: 0.16, preferSprite: 'crtLeft' },
  ],
};

// ---------------------------------------------------------------------------
// ASSET LOADING + ZERO-HALO KEYING (WHITE-FOG LUMINANCE KEY FOR TREES, GREEN FOR TVS)
// ---------------------------------------------------------------------------
const bgCache: Partial<Record<ForestBgKey, HTMLImageElement>> = {};
const rawTreeCache: Partial<Record<TreeSpriteKey, HTMLImageElement>> = {};
const keyedTreeCache: Partial<Record<TreeSpriteKey, HTMLCanvasElement>> = {};
const rawCrtCache: Partial<Record<CrtSpriteKey, HTMLImageElement>> = {};
const keyedCrtCache: Partial<Record<CrtSpriteKey, HTMLCanvasElement>> = {};

function keyWhiteTreeSprite(img: HTMLImageElement): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const targetW = Math.min(720, img.naturalWidth);
  const targetH = Math.round((img.naturalHeight / img.naturalWidth) * targetW);
  const off = document.createElement('canvas');
  off.width = targetW;
  off.height = targetH;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;

  octx.drawImage(img, 0, 0, targetW, targetH);
  const imgData = octx.getImageData(0, 0, targetW, targetH);
  const d = imgData.data;

  // Photorealistic dark gnarled bark & leaves isolated on pure #FFFFFF white background:
  // Remove pure white seamlessly and un-premultiply twig edge anti-aliasing so ZERO white fringe exists!
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = r * 0.299 + g * 0.587 + b * 0.114;

    if (lum >= 238) {
      d[i + 3] = 0;
    } else if (lum > 168) {
      const aNorm = 1 - (lum - 168) / 70;
      const alpha = Math.max(0, Math.min(255, Math.round(aNorm * aNorm * 255)));
      d[i + 3] = alpha;
      // Darken white-blended anti-aliased edge pixels back to natural charcoal-moss bark
      const darkScale = 0.22 + aNorm * 0.55;
      d[i] = Math.round(r * darkScale);
      d[i + 1] = Math.round(g * darkScale * 1.04);
      d[i + 2] = Math.round(b * darkScale);
    } else {
      // Deep moody twilight forest grade on solid bark & moss
      d[i] = Math.round(r * 0.86);
      d[i + 1] = Math.round(g * 0.90);
      d[i + 2] = Math.round(b * 0.88);
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}

function keyCrtSprite(img: HTMLImageElement): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const targetW = Math.min(540, img.naturalWidth);
  const targetH = Math.round((img.naturalHeight / img.naturalWidth) * targetW);
  const off = document.createElement('canvas');
  off.width = targetW;
  off.height = targetH;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;

  octx.drawImage(img, 0, 0, targetW, targetH);
  const imgData = octx.getImageData(0, 0, targetW, targetH);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const maxRB = r > b ? r : b;
    const greenExcess = g - maxRB;

    if (greenExcess >= 36) {
      d[i + 3] = 0;
    } else if (greenExcess > 8) {
      d[i + 3] = Math.round(255 * (1 - (greenExcess - 8) / 28));
      d[i + 1] = maxRB;
    } else if (greenExcess > 0) {
      d[i + 1] = maxRB;
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}

function getForestBg(key: ForestBgKey): HTMLImageElement | null {
  let img = bgCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = FOREST_BG_URLS[key];
    bgCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

function getKeyedTree(key: TreeSpriteKey): HTMLCanvasElement | null {
  const ready = keyedTreeCache[key];
  if (ready) return ready;

  let img = rawTreeCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = TREE_SPRITE_URLS[key];
    rawTreeCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) {
    const keyed = keyWhiteTreeSprite(img);
    if (keyed) {
      keyedTreeCache[key] = keyed;
      return keyed;
    }
  }
  return null;
}

function getKeyedCrt(key: CrtSpriteKey): HTMLCanvasElement | null {
  const ready = keyedCrtCache[key];
  if (ready) return ready;

  let img = rawCrtCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = CRT_SPRITE_URLS[key];
    rawCrtCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) {
    const keyed = keyCrtSprite(img);
    if (keyed) {
      keyedCrtCache[key] = keyed;
      return keyed;
    }
  }
  return null;
}

if (typeof Image !== 'undefined') {
  (Object.keys(FOREST_BG_URLS) as ForestBgKey[]).forEach((k) => getForestBg(k));
  (Object.keys(TREE_SPRITE_URLS) as TreeSpriteKey[]).forEach((k) => getKeyedTree(k));
  (Object.keys(CRT_SPRITE_URLS) as CrtSpriteKey[]).forEach((k) => getKeyedCrt(k));
}

// ---------------------------------------------------------------------------
// MATH HELPERS
// ---------------------------------------------------------------------------
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeInOutSine(x: number): number {
  const t = clamp01(x);
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

// ---------------------------------------------------------------------------
// 3D ANCIENT GROVE: 18 PHOTOREALISTIC TREES LINING A WINDING MOSSY WALKING TRAIL
// EVERY SINGLE CRT TV IS RIGIDLY ATTACHED TO A REAL BRANCH OR ROOT OF ITS TREE!
// ---------------------------------------------------------------------------
interface TreeFruitAttachment {
  id: number;
  socketIdx: number;
  sprite: CrtSpriteKey;
  flipX: boolean;
  channel: number;
  sloganIdx: number;
  shutdownOrder: number;
  swayPhase: number;
  sizeJitter: number;
}

interface ForestTreeInstance {
  id: number;
  treeKey: TreeSpriteKey;
  wx: number; // world X along left/right of the mossy walking trail
  wz: number; // world Z depth along infinite looping forest corridor (0..18)
  worldH: number; // towering ancient tree height in world units
  flipX: boolean;
  groundOffsetY: number; // subtle mossy terrain height variation
  fruits: TreeFruitAttachment[];
}

const NOISY_SHOP_SLOGANS: Array<[string, string]> = [
  ["WE'RE #1!!", 'BEST BATTERY'],
  ['CHEAPEST!!', 'MEGA SALE'],
  ['CLAIMING THIS', 'CLAIMING THAT'],
  ['TRUST US!!', '#1 IN TOWN'],
  ['BLAH BLAH', 'BEST PRICE!!'],
  ['UNBEATABLE!!', 'BUY NOW!!'],
  ['TOP RATED!!', 'HUGE DEAL'],
  ['NO.1 SHOP!!', 'LOWEST EVER'],
  ['SUPER POWER!', 'BIG CLAIM!!'],
  ['LIMITED TIME', 'CALL TODAY!!'],
  ['BEST DEAL!!', 'GUARANTEED!!'],
  ['WE CLAIM #1', 'BLAH BLAH'],
];

const GROVE_LOOP_DEPTH = 18.0;

const FOREST_TREES: ForestTreeInstance[] = (() => {
  const trees: ForestTreeInstance[] = [];
  const totalTrees = 18;
  let fruitId = 0;

  for (let i = 0; i < totalTrees; i++) {
    const h1 = hash(i * 19.3 + 2.7);
    const h2 = hash(i * 37.1 + 6.3);
    const h3 = hash(i * 61.7 + 1.4);
    const h4 = hash(i * 83.9 + 5.1);

    const side = i % 2 === 0 ? -1 : 1;
    // Alternate wide gnarled oak (treeA) and leaning overarching bough tree (treeB)
    const treeKey: TreeSpriteKey = i % 3 === 1 ? 'treeB' : 'treeA';
    // Make treeB lean INWARD over the walking path from whichever side it stands on!
    const flipX = treeKey === 'treeB' ? side < 0 : h3 > 0.5;

    // Inner corridor trees stand right along the walking trail edge; outer grove trees thicken the woods
    const isOuterGrove = i % 3 === 2;
    const wx = side * (isOuterGrove ? 1.55 + h1 * 0.95 : 0.88 + h1 * 0.44);
    const wz = 1.35 + (i / totalTrees) * (GROVE_LOOP_DEPTH - 1.2) + (h2 - 0.5) * 0.45;
    const worldH = isOuterGrove ? 3.55 + h4 * 0.65 : 3.25 + h4 * 0.55;
    const groundOffsetY = (h2 - 0.5) * 0.08;

    // Pick 5 to 6 rich branch & root sockets on this specific tree so it's heavily laden with TV-fruit!
    const allSockets = TREE_BRANCH_SOCKETS[treeKey];
    const fruits: TreeFruitAttachment[] = [];
    for (let s = 0; s < allSockets.length; s++) {
      const pick = hash(i * 41.3 + s * 17.9);
      const sock = allSockets[s];
      // Keep ~68% of branch sockets & ~70% of root cradles filled (average ~6 TV-fruits per tree!)
      if (pick > (sock.isRoot ? 0.30 : 0.32)) {
        const fid = fruitId++;
        const hf = hash(fid * 23.7 + 3.1);
        const sprite: CrtSpriteKey = flipX
          ? sock.preferSprite === 'crtLeft'
            ? 'crtRight'
            : 'crtLeft'
          : sock.preferSprite;

        fruits.push({
          id: fid,
          socketIdx: s,
          sprite,
          flipX: hf > 0.78,
          channel: fid % 6,
          sloganIdx: fid % NOISY_SHOP_SLOGANS.length,
          shutdownOrder: clamp01((1 - wz / GROVE_LOOP_DEPTH) * 0.58 + hf * 0.42),
          swayPhase: hf * Math.PI * 2,
          sizeJitter: 0.9 + hash(fid * 59.1) * 0.24,
        });
      }
    }

    trees.push({
      id: i,
      treeKey,
      wx,
      wz,
      worldH,
      flipX,
      groundOffsetY,
      fruits,
    });
  }

  return trees;
})();

// ---------------------------------------------------------------------------
// AUTHENTIC FIRST-PERSON HUMAN WALKING-THROUGH-THE-FOREST KINEMATICS
// Smooth heel-strike vertical gait bob, natural hip sway & gentle deceleration to stop in Act 3!
// ---------------------------------------------------------------------------
interface WalkCameraState {
  walkDist: number; // total forward world units walked
  walkSpeed: number; // current speed (0 when stopped before hero tree)
  stepBobY: number; // authentic human footfall vertical bounce
  hipSwayX: number; // natural left-right weight transfer + gentle trail curve
  headRoll: number; // subtle walking head roll
  strideImpulse: number; // subtle sway energy passed to nearby hanging branches
}

function getWalkCameraState(t: number, w: number, h: number): WalkCameraState {
  const baseSpeed = 1.48; // steady natural forest walk pace
  const slowStart = 6.2;
  const stopEnd = 7.45;

  // Exact analytical integral of walking velocity so position never jumps or stutters
  let walkDist: number;
  let walkSpeed: number;
  if (t <= slowStart) {
    walkDist = t * baseSpeed;
    walkSpeed = baseSpeed;
  } else if (t < stopEnd) {
    const d = stopEnd - slowStart;
    const u = (t - slowStart) / d;
    // v(u) = baseSpeed * 0.5 * (1 + cos(pi * u))
    // integral = baseSpeed * d * 0.5 * (u + sin(pi * u) / pi)
    walkDist = slowStart * baseSpeed + baseSpeed * d * 0.5 * (u + Math.sin(Math.PI * u) / Math.PI);
    walkSpeed = baseSpeed * 0.5 * (1 + Math.cos(Math.PI * u));
  } else {
    const d = stopEnd - slowStart;
    walkDist = slowStart * baseSpeed + baseSpeed * d * 0.5;
    walkSpeed = 0;
  }

  const speedFactor = walkSpeed / baseSpeed;
  // ~1.62 footsteps per second at full walking speed!
  const stepPhase = walkDist * 1.09 * Math.PI;

  // Real human gait: cushioned heel-strike dip + smooth mid-stance rise (abs(sin) shaped)
  const gaitBob = (Math.pow(Math.abs(Math.sin(stepPhase)), 0.85) - 0.55) * h * 0.026 * speedFactor;
  // Calm natural chest breathing once the walker stops in front of the Hero CRT
  const idleBreathY = Math.sin(t * 1.55) * h * 0.004 * (1 - speedFactor * 0.5);

  // Subtle left-right weight transfer on alternate steps + gentle winding forest trail weave
  const weightShiftX = Math.sin(stepPhase) * w * 0.017 * speedFactor;
  const trailCurveX = Math.sin(walkDist * 0.42) * w * 0.032;

  // Natural slight head roll per step + subtle peering left/right at the noisy TV trees
  const headRoll =
    Math.sin(stepPhase) * 0.009 * speedFactor + Math.sin(t * 0.62) * 0.008 * (0.35 + speedFactor * 0.65);

  return {
    walkDist,
    walkSpeed,
    stepBobY: gaitBob + idleBreathY,
    hipSwayX: weightShiftX + trailCurveX,
    headRoll,
    strideImpulse: Math.cos(stepPhase) * 0.012 * speedFactor,
  };
}

// ---------------------------------------------------------------------------
// LIVE MONOCHROME 1980s CRT BROADCAST SCREEN GENERATOR (6 Noisy Advert Channels!)
// ---------------------------------------------------------------------------
function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rw: number,
  rh: number,
  r: number
): void {
  const rad = Math.min(r, rw * 0.5, rh * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
  ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
  ctx.arcTo(x, y + rh, x, y, rad);
  ctx.arcTo(x, y, x + rw, y, rad);
  ctx.closePath();
}

function drawLiveCrtBroadcastContent(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  channel: number,
  sloganIdx: number,
  timeSec: number,
  nodeId: number,
  intensity: number,
  powerState: number
): void {
  if (sw < 4 || sh < 4) return;

  ctx.save();
  drawRoundedRectPath(ctx, sx, sy, sw, sh, Math.min(sw, sh) * 0.14);
  ctx.clip();

  ctx.fillStyle = '#070A0D';
  ctx.fillRect(sx, sy, sw, sh);

  if (powerState <= 0.01) {
    const deadG = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    deadG.addColorStop(0, 'rgba(190,210,220,0.12)');
    deadG.addColorStop(0.5, 'rgba(20,28,32,0)');
    ctx.fillStyle = deadG;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();
    return;
  }

  // CRT Power-Off Horizontal White-Line Collapse
  if (powerState < 0.98) {
    const collapseH = Math.max(1.8, sh * powerState * powerState);
    const collapseW = powerState < 0.35 ? Math.max(4, sw * (powerState / 0.35)) : sw;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(
      sx + (sw - collapseW) * 0.5,
      sy + (sh - collapseH) * 0.5,
      collapseW,
      collapseH
    );
    ctx.restore();
    return;
  }

  const flicker = 0.88 + 0.12 * Math.sin(timeSec * (28 + (nodeId % 7) * 5) + nodeId);
  const bgLum = Math.round(lerp(205, 244, flicker * intensity));
  ctx.fillStyle = `rgb(${bgLum - 8},${bgLum},${bgLum + 6})`;
  ctx.fillRect(sx, sy, sw, sh);

  if (sw >= 22) {
    const frame12 = Math.floor(timeSec * 12 + nodeId * 3.1);
    const isFlashInvert = hash(frame12 * 13.7 + nodeId) > (intensity > 0.7 ? 0.72 : 0.86);
    const [line1, line2] =
      NOISY_SHOP_SLOGANS[(sloganIdx + Math.floor(timeSec * 0.65)) % NOISY_SHOP_SLOGANS.length];

    if (channel === 0 || channel === 3) {
      ctx.fillStyle = isFlashInvert ? '#F4F8FB' : '#101418';
      ctx.fillRect(sx, sy, sw, sh);

      const bob = Math.sin(timeSec * 14 + nodeId) * sh * 0.04;
      const fg = isFlashInvert ? '#111519' : '#EBF2F7';
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(sx + sw * 0.5, sy + sh * 0.88 + bob, sw * 0.34, sh * 0.26, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(sx + sw * 0.5, sy + sh * 0.42 + bob, sw * 0.16, sh * 0.21, 0, 0, Math.PI * 2);
      ctx.fill();
      if (Math.sin(timeSec * 22 + nodeId) > 0) {
        ctx.fillStyle = isFlashInvert ? '#EFF5F9' : '#111519';
        ctx.beginPath();
        ctx.ellipse(sx + sw * 0.5, sy + sh * 0.49 + bob, sw * 0.045, sh * 0.04, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isFlashInvert ? '#0B0E11' : '#FFFFFF';
      ctx.fillRect(sx, sy + sh * 0.68, sw, sh * 0.32);
      if (sw >= 34) {
        ctx.fillStyle = isFlashInvert ? '#FFFFFF' : '#090C0F';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${Math.max(7, Math.round(sh * 0.2))}px "Archivo", "Oswald", sans-serif`;
        ctx.fillText(line1, sx + sw * 0.5, sy + sh * 0.84, sw * 0.9);
      }
    } else if (channel === 1 || channel === 5) {
      ctx.fillStyle = isFlashInvert ? '#0D1014' : '#E9F1F6';
      ctx.fillRect(sx, sy, sw, sh);

      ctx.save();
      ctx.translate(sx + sw * 0.5, sy + sh * 0.5);
      ctx.rotate(timeSec * (channel === 1 ? 1.8 : -2.2) + nodeId);
      const rays = 12;
      ctx.fillStyle = isFlashInvert ? 'rgba(255,255,255,0.22)' : 'rgba(12,16,20,0.18)';
      for (let r = 0; r < rays; r++) {
        const a0 = (r / rays) * Math.PI * 2;
        const a1 = a0 + Math.PI / rays;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a0) * sw, Math.sin(a0) * sw);
        ctx.lineTo(Math.cos(a1) * sw, Math.sin(a1) * sw);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (sw >= 32) {
        ctx.fillStyle = isFlashInvert ? '#FFFFFF' : '#090C0F';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${Math.max(7, Math.round(sh * 0.25))}px "Archivo", "Oswald", sans-serif`;
        ctx.fillText(line1, sx + sw * 0.5, sy + sh * 0.4, sw * 0.9);
        ctx.font = `800 ${Math.max(6, Math.round(sh * 0.16))}px "JetBrains Mono", monospace`;
        ctx.fillText(line2, sx + sw * 0.5, sy + sh * 0.68, sw * 0.88);
      }
    } else if (channel === 2) {
      ctx.fillStyle = '#0C0F13';
      ctx.fillRect(sx, sy, sw, sh);
      const rows = 4;
      const scrollY = (timeSec * sh * 0.75 + nodeId * 11) % (sh * 0.5);
      for (let r = -1; r < rows + 1; r++) {
        const ry = sy + r * (sh * 0.28) - scrollY;
        const barWhite = (r + nodeId) % 2 === 0;
        ctx.fillStyle = barWhite ? '#EEF5FA' : '#192026';
        ctx.fillRect(sx, ry, sw, sh * 0.24);
        if (sw >= 34) {
          ctx.fillStyle = barWhite ? '#0A0D10' : '#EBF3F8';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `900 ${Math.max(6, Math.round(sh * 0.15))}px "Archivo", sans-serif`;
          ctx.fillText(r % 2 === 0 ? line1 : line2, sx + sw * 0.5, ry + sh * 0.12, sw * 0.9);
        }
      }
    } else {
      const strips = 10;
      for (let k = 0; k < strips; k++) {
        const v = Math.round(130 + hash(frame12 * 19 + k * 7 + nodeId) * 125);
        ctx.fillStyle = `rgb(${v - 6},${v},${v + 5})`;
        ctx.fillRect(sx, sy + (k / strips) * sh, sw, sh / strips + 1);
      }
      if (sw >= 34 && hash(frame12 * 7 + nodeId) > 0.35) {
        ctx.fillStyle = '#07090C';
        ctx.fillRect(sx + sw * 0.06, sy + sh * 0.34, sw * 0.88, sh * 0.32);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${Math.max(7, Math.round(sh * 0.2))}px "Archivo", sans-serif`;
        ctx.fillText(line1, sx + sw * 0.5, sy + sh * 0.5, sw * 0.82);
      }
    }
  }

  // Rolling 60Hz CRT dark hum scan-bar
  const humY = sy + (((timeSec * 0.85 + nodeId * 0.23) % 1) * sh * 1.3 - sh * 0.15);
  const humGrad = ctx.createLinearGradient(sx, humY - sh * 0.14, sx, humY + sh * 0.14);
  humGrad.addColorStop(0, 'rgba(0,0,0,0)');
  humGrad.addColorStop(0.5, 'rgba(10,16,22,0.34)');
  humGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = humGrad;
  ctx.fillRect(sx, humY - sh * 0.14, sw, sh * 0.28);

  if (sw >= 34) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    const step = Math.max(2, Math.round(sh / 24));
    for (let y = sy; y < sy + sh; y += step * 2) {
      ctx.fillRect(sx, y, sw, Math.max(1, step * 0.65));
    }
  }

  // Convex glass dome vignette
  const tubeVig = ctx.createRadialGradient(
    sx + sw * 0.48,
    sy + sh * 0.45,
    sw * 0.18,
    sx + sw * 0.5,
    sy + sh * 0.5,
    Math.max(sw, sh) * 0.68
  );
  tubeVig.addColorStop(0, 'rgba(255,255,255,0.12)');
  tubeVig.addColorStop(0.75, 'rgba(0,0,0,0.08)');
  tubeVig.addColorStop(1, 'rgba(0,0,0,0.58)');
  ctx.fillStyle = tubeVig;
  ctx.fillRect(sx, sy, sw, sh);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// DEEP ATMOSPHERIC MISTY WOODS BACKDROP + WET MOSSY WALKING TRAIL FLOOR
// ---------------------------------------------------------------------------
function drawDeepMistyBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  walk: WalkCameraState,
  darkenRatio: number
): void {
  const imgA = getForestBg('corridorA');
  const imgB = getForestBg('corridorB');

  ctx.save();
  // Pale cool A24 misty twilight sky-fog gradient (matches reference video's pale grey-blue horizon mist!)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  const topDark = lerp(18, 7, darkenRatio);
  const midMist = lerp(118, 38, darkenRatio);
  skyGrad.addColorStop(0, `rgb(${Math.round(topDark)},${Math.round(topDark + 6)},${Math.round(topDark + 8)})`);
  skyGrad.addColorStop(0.42, `rgb(${Math.round(midMist * 0.78)},${Math.round(midMist * 0.90)},${Math.round(midMist * 0.95)})`);
  skyGrad.addColorStop(0.64, `rgb(${Math.round(midMist * 0.90)},${Math.round(midMist * 1.02)},${Math.round(midMist * 1.06)})`);
  skyGrad.addColorStop(0.78, '#161F17');
  skyGrad.addColorStop(1, '#080C09');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft distant forest depth plates moving slowly with the walker's stride
  const vpX = w * 0.5;
  const vpY = h * 0.56;
  const dollyP = walk.walkDist * 0.22;
  const cycle = dollyP % 2;
  const phases: Array<{ img: HTMLImageElement | null; p: number }> = [
    { img: imgA, p: cycle < 1 ? cycle : cycle - 1 },
    { img: imgB, p: (cycle + 0.5) % 1 },
  ];

  phases.forEach(({ img, p }) => {
    if (!img) return;
    const alpha = Math.pow(Math.sin(p * Math.PI), 1.05) * 0.62;
    if (alpha < 0.02) return;

    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    const bw = ir > cr ? h * ir : w;
    const bh = ir > cr ? h : w / ir;
    const scale = 1.04 + p * 0.42;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(vpX + walk.hipSwayX * 0.45, vpY + walk.stepBobY * 0.45);
    ctx.rotate(walk.headRoll * 0.5);
    ctx.scale(scale, scale);
    ctx.filter = `brightness(${(lerp(0.95, 0.36, darkenRatio)).toFixed(2)}) contrast(0.92)`;
    ctx.drawImage(img, -bw * 0.5, -bh * 0.56, bw, bh);
    ctx.restore();
  });

  // Cool pale twilight volumetric mist bloom at the deep forest vanishing point
  const mistG = ctx.createRadialGradient(
    w * 0.5 + walk.hipSwayX * 0.3,
    h * 0.54 + walk.stepBobY * 0.3,
    w * 0.04,
    w * 0.5,
    h * 0.54,
    h * 0.56
  );
  const mA = lerp(0.56, 0.14, darkenRatio);
  mistG.addColorStop(0, `rgba(176, 196, 206, ${mA.toFixed(2)})`);
  mistG.addColorStop(0.45, `rgba(122, 144, 154, ${(mA * 0.52).toFixed(2)})`);
  mistG.addColorStop(1, 'rgba(10, 14, 15, 0)');
  ctx.fillStyle = mistG;
  ctx.fillRect(0, 0, w, h);

  // Perspective wet mossy forest floor plane scrolling directly beneath the walker's boots!
  const horizonY = h * 0.62 + walk.stepBobY * 0.65;
  const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h);
  floorGrad.addColorStop(0, 'rgba(22, 30, 24, 0)');
  floorGrad.addColorStop(0.24, `rgba(18, 26, 18, ${lerp(0.84, 0.94, darkenRatio).toFixed(2)})`);
  floorGrad.addColorStop(0.65, '#0D130E');
  floorGrad.addColorStop(1, '#060907');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // Subtle scrolling wet mossy ruts, damp puddles & fallen dark twigs along the walking trail!
  const floorFocal = w * 1.05;
  const groundWorldY = 1.16;
  const floorLoop = 12.0;
  for (let i = 0; i < 24; i++) {
    const zBase = (i / 24) * floorLoop;
    let z = ((zBase - walk.walkDist) % floorLoop + floorLoop) % floorLoop;
    if (z < 0.7) z += floorLoop;
    if (z > 10.5) continue;

    const sc = floorFocal / z;
    const py = h * 0.55 + walk.stepBobY + groundWorldY * sc * 0.85;
    if (py < horizonY + 8 || py > h + 30) continue;

    const px = w * 0.5 + walk.hipSwayX * 0.75 + (hash(i * 41.2) - 0.5) * 1.8 * sc;
    const rw = (0.28 + hash(i * 19.7) * 0.45) * sc;
    const rh = rw * 0.16;
    const fogFade = clamp01(1 - (z - 1.5) / 9.0);

    // Subtle damp puddle reflection catching twilight mist & CRT glow
    ctx.fillStyle =
      i % 3 === 0
        ? `rgba(130, 152, 162, ${(0.11 * fogFade * (1 - darkenRatio * 0.7)).toFixed(3)})`
        : `rgba(26, 40, 22, ${(0.34 * fogFade).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(px, py, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// DRAW ONE TREE-ATTACHED TV-FRUIT (WITH REAL WOODY STEM, TOP-PIVOT SWAY & LEAVES!)
// ---------------------------------------------------------------------------
function drawTreeAttachedTvFruit(
  ctx: CanvasRenderingContext2D,
  fruit: TreeFruitAttachment,
  socket: BranchSocket,
  anchorX: number,
  anchorY: number,
  drawW: number,
  zDepth: number,
  timeSec: number,
  walk: WalkCameraState,
  noiseIntensity: number,
  powerState: number,
  layers: TvForestLayerFlags
): void {
  const sprite = getKeyedCrt(fruit.sprite);
  if (!sprite || drawW < 8) return;

  const drawH = drawW * (sprite.height / sprite.width);
  const rect = CRT_SCREEN_RECTS[fruit.sprite];
  const fogAmount = clamp01((zDepth - 2.4) / 11.2);
  const stemLen = socket.isRoot ? 0 : drawH * socket.stemRatio;

  // Pendulum fruit sway around the EXACT branch attachment point (anchorX, anchorY)!
  const swayAngle = socket.isRoot
    ? socket.baseRot
    : socket.baseRot +
      Math.sin(timeSec * 1.38 + fruit.swayPhase) * 0.052 +
      walk.strideImpulse * 0.85;

  // Compute live screen-space center of the TV housing after top-pivot pendulum swing
  const topToCenterDist = stemLen + drawH * (0.5 - rect.topAttachY);
  const tvCenterX = socket.isRoot ? anchorX : anchorX - Math.sin(swayAngle) * topToCenterDist;
  const tvCenterY = socket.isRoot ? anchorY - drawH * 0.14 : anchorY + Math.cos(swayAngle) * topToCenterDist;

  // 1. Soft cool-white CRT phosphor glow casting light onto the parent tree's branches & bark!
  if (layers.phosphorGlowAndFog && powerState > 0.18) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glowR = drawW * (0.72 + (1 - fogAmount) * 0.25);
    const glowAlpha = (0.16 + 0.11 * noiseIntensity) * powerState * (1 - fogAmount * 0.55);
    const g = ctx.createRadialGradient(tvCenterX, tvCenterY, drawW * 0.08, tvCenterX, tvCenterY, glowR);
    g.addColorStop(0, `rgba(222, 240, 250, ${glowAlpha.toFixed(3)})`);
    g.addColorStop(0.52, `rgba(148, 174, 188, ${(glowAlpha * 0.36).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(tvCenterX - glowR, tvCenterY - glowR, glowR * 2, glowR * 2);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.rotate(swayAngle);

  // 2. PHYSICAL WOODY FRUIT-STEM & BRANCH CALYX CONNECTING TV DIRECTLY TO THE TREE BRANCH!
  if (!socket.isRoot) {
    const stemTopY = -drawH * 0.06; // tucks slightly up into the photographed tree branch
    const stemBotY = stemLen + drawH * 0.07; // embeds firmly into the top plastic bezel!
    const stemThick = Math.max(1.8, drawW * 0.046);

    // Gnarled curved woody twig stem (dark charcoal bark + subtle mossy green highlight)
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0B0E0C';
    ctx.lineWidth = stemThick * 1.35;
    ctx.beginPath();
    ctx.moveTo(0, stemTopY);
    ctx.quadraticCurveTo(drawW * 0.045, (stemTopY + stemBotY) * 0.5, 0, stemBotY);
    ctx.stroke();

    ctx.strokeStyle = '#243120';
    ctx.lineWidth = stemThick * 0.55;
    ctx.beginPath();
    ctx.moveTo(-stemThick * 0.18, stemTopY + 1);
    ctx.quadraticCurveTo(drawW * 0.03, (stemTopY + stemBotY) * 0.5, -stemThick * 0.12, stemBotY - 1);
    ctx.stroke();

    // Small thickened branch knot where stem sprouts off the main tree limb
    ctx.fillStyle = '#0D120D';
    ctx.beginPath();
    ctx.ellipse(0, 0, stemThick * 1.45, stemThick * 0.95, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Position origin at TV center inside the branch-pivoted coordinate frame
  ctx.translate(0, socket.isRoot ? -drawH * 0.14 : topToCenterDist);
  if (fruit.flipX) ctx.scale(-1, 1);

  // Grounded mossy root contact shadow (for fallen root-cradled TVs) or dark canopy shadow
  ctx.save();
  ctx.fillStyle = `rgba(3, 5, 4, ${(socket.isRoot ? 0.72 : 0.42) * (1 - fogAmount * 0.65)})`;
  ctx.beginPath();
  ctx.ellipse(0, drawH * (socket.isRoot ? 0.36 : 0.2), drawW * 0.45, drawH * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Photorealistic 1980s CRT Plastic Casing + Antennas
  ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

  // 4. Live Monochrome Noisy Advert Screen inside the exact CRT glass bezel!
  if (layers.noisyBroadcasts) {
    ctx.save();
    const sx = -drawW * 0.5 + rect.x * drawW;
    const sy = -drawH * 0.5 + rect.y * drawH;
    const sw = rect.w * drawW;
    const sh = rect.h * drawH;
    if (rect.skewY !== 0) {
      ctx.transform(1, rect.skewY, 0, 1, 0, -rect.skewY * (sx + sw * 0.5));
    }
    drawLiveCrtBroadcastContent(
      ctx,
      sx,
      sy,
      sw,
      sh,
      fruit.channel,
      fruit.sloganIdx,
      timeSec,
      fruit.id,
      noiseIntensity,
      powerState
    );
    ctx.restore();
  }

  // 5. ORGANIC NESTLING OVERLAP: Woody calyx knot / tiny oak leaves gripping top of hanging TVs,
  // OR curled dark mossy roots & fern tufts tucking around bottom of root-cradled TVs!
  if (drawW >= 24) {
    if (!socket.isRoot) {
      const topY = -drawH * (0.5 - rect.topAttachY);
      // Dark woody stem clasp gripping the top roof of the CRT like a fruit calyx!
      ctx.fillStyle = '#0D120D';
      ctx.beginPath();
      ctx.ellipse(0, topY + drawH * 0.02, drawW * 0.11, drawH * 0.042, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2-3 silhouetted dark forest leaves sprouting right beside the stem & overlapping top edge!
      ctx.fillStyle = '#121C13';
      const leafR = drawW * 0.075;
      ctx.beginPath();
      ctx.ellipse(-drawW * 0.1, topY + drawH * 0.015, leafR, leafR * 0.45, -0.45, 0, Math.PI * 2);
      ctx.ellipse(drawW * 0.11, topY + drawH * 0.025, leafR * 0.9, leafR * 0.42, 0.42, 0, Math.PI * 2);
      ctx.ellipse(-drawW * 0.03, topY - drawH * 0.03, leafR * 0.72, leafR * 0.36, -0.18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Curled wet mossy roots & grass blades overlapping the bottom rim of root-cradled TVs!
      const botY = drawH * 0.34;
      ctx.strokeStyle = '#131C12';
      ctx.lineWidth = Math.max(2, drawW * 0.04);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-drawW * 0.42, botY + drawH * 0.05);
      ctx.quadraticCurveTo(-drawW * 0.12, botY - drawH * 0.05, drawW * 0.16, botY + drawH * 0.07);
      ctx.stroke();

      ctx.strokeStyle = '#1D2B1B';
      ctx.lineWidth = Math.max(1.5, drawW * 0.028);
      ctx.beginPath();
      ctx.moveTo(drawW * 0.36, botY + drawH * 0.03);
      ctx.quadraticCurveTo(drawW * 0.15, botY - drawH * 0.04, -drawW * 0.06, botY + drawH * 0.06);
      ctx.stroke();
    }
  }

  // 6. Volumetric blue-grey mist attenuation on far TV-fruits
  if (layers.phosphorGlowAndFog && fogAmount > 0.12) {
    ctx.fillStyle = `rgba(130, 152, 162, ${(fogAmount * 0.46).toFixed(3)})`;
    drawRoundedRectPath(ctx, -drawW * 0.42, -drawH * 0.36, drawW * 0.84, drawH * 0.76, drawW * 0.08);
    ctx.fill();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// DRAW ONE COMPLETE 3D ANCIENT TREE + ITS RIGIDLY ATTACHED TV-FRUIT CLUSTER
// ---------------------------------------------------------------------------
function drawForestTreeWithTvFruits(
  ctx: CanvasRenderingContext2D,
  tree: ForestTreeInstance,
  screenX: number,
  groundScreenY: number,
  treeDrawH: number,
  zDepth: number,
  timeSec: number,
  walk: WalkCameraState,
  noiseIntensity: number,
  layers: TvForestLayerFlags
): void {
  const treeCanvas = getKeyedTree(tree.treeKey);
  if (!treeCanvas || treeDrawH < 36) return;

  const treeDrawW = treeDrawH * (treeCanvas.width / treeCanvas.height);
  // Plant the tree's flared roots (y = 0.88 of the tree image) directly on the 3D ground plane!
  const treeLeft = screenX - treeDrawW * 0.5;
  const treeTop = groundScreenY - treeDrawH * 0.88;
  const sockets = TREE_BRANCH_SOCKETS[tree.treeKey];

  const computeFruitPower = (fruit: TreeFruitAttachment): number => {
    if (timeSec < 6.8) return 1;
    const shutStart = 6.8 + fruit.shutdownOrder * 1.75;
    if (timeSec >= shutStart) {
      return clamp01(1 - (timeSec - shutStart) / 0.16);
    }
    return 1;
  };

  const renderFruitList = (behindPass: boolean) => {
    if (!layers.crtForestSets) return;
    for (const fruit of tree.fruits) {
      const sock = sockets[fruit.socketIdx];
      if (!sock) continue;
      if (Boolean(sock.behindCanopy) !== behindPass) continue;

      const normX = tree.flipX ? 1 - sock.ax : sock.ax;
      const anchorX = treeLeft + normX * treeDrawW;
      const anchorY = treeTop + sock.ay * treeDrawH;
      const tvDrawW = treeDrawW * sock.sizeRatio * fruit.sizeJitter;
      if (tvDrawW < 9) continue;

      drawTreeAttachedTvFruit(
        ctx,
        fruit,
        sock,
        anchorX,
        anchorY,
        tvDrawW,
        zDepth,
        timeSec,
        walk,
        noiseIntensity,
        computeFruitPower(fruit),
        layers
      );
    }
  };

  // PASS 1: Rear canopy TV-fruits partially tucked BEHIND foreground tree limbs & leaves!
  renderFruitList(true);

  // PASS 2: Photorealistic Gnarled Mossy Tree Trunk, Spreading Branches, Foliage & Roots!
  const fogFade = clamp01(1 - (zDepth - 9.5) / 6.2);
  ctx.save();
  ctx.globalAlpha = clamp01(fogFade * 1.05);
  // Subtle mossy root contact shadow anchoring the tree firmly into the wet forest floor
  ctx.fillStyle = `rgba(3, 5, 4, ${(0.55 * fogFade).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(screenX, groundScreenY + treeDrawH * 0.015, treeDrawW * 0.36, treeDrawH * 0.036, 0, 0, Math.PI * 2);
  ctx.fill();

  if (tree.flipX) {
    ctx.translate(screenX, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(treeCanvas, -treeDrawW * 0.5, treeTop, treeDrawW, treeDrawH);
  } else {
    ctx.drawImage(treeCanvas, treeLeft, treeTop, treeDrawW, treeDrawH);
  }
  ctx.restore();

  // PASS 3: Front & Outer-Bough TV-Fruits hanging visibly from woody stems + Root-Cradled TVs!
  renderFruitList(false);
}

// ---------------------------------------------------------------------------
// ACT 3 & ACT 4: HERO CRT HANGING FROM AN OVERHANGING GNARLED BOUGH + COLLAPSE
// ---------------------------------------------------------------------------
function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: number,
  accentHex: string
): void {
  const segments = 9;
  const pts: Array<[number, number]> = [[x0, y0]];
  for (let i = 1; i < segments; i++) {
    const u = i / segments;
    const bx = lerp(x0, x1, u);
    const by = lerp(y0, y1, u);
    const px = -(y1 - y0);
    const py = x1 - x0;
    const len = Math.max(1, Math.hypot(px, py));
    const offset = (hash(seed + i * 29.3) - 0.5) * len * 0.25;
    pts.push([bx + (px / len) * offset, by + (py / len) * offset]);
  }
  pts.push([x1, y1]);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = accentHex;
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 26;
  ctx.lineWidth = 9;
  ctx.beginPath();
  pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.shadowBlur = 8;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawHeroHangingCrt(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  walk: WalkCameraState,
  copy: TvForestCustomCopy,
  layers: TvForestLayerFlags
): void {
  const sprite = getKeyedCrt('crtHero');
  if (!sprite) return;

  const enterP = easeOutCubic((timeSec - 6.6) / 1.55);
  const pushP = easeInOutSine((timeSec - 6.8) / 2.4);
  const drawW = w * lerp(0.48, 0.94, pushP);
  const drawH = drawW * (sprite.height / sprite.width);

  // Overhanging branch anchor high above the Hero CRT so it hangs like the single clear fruit!
  const boughY = h * lerp(0.24, 0.14, pushP) + walk.stepBobY * 0.4;
  const cx = w * 0.5 + walk.hipSwayX * 0.25;
  const cy = h * lerp(0.56, 0.53, pushP) + walk.stepBobY * 0.45;
  const rect = CRT_SCREEN_RECTS.crtHero;

  // Gentle damped pendulum settling as the walker stops in front of the tree
  const heroSway = Math.sin(timeSec * 1.35) * 0.022 * (1 - pushP * 0.72);

  const collapseT = Math.max(0, timeSec - 9.2);
  const isCollapsing = timeSec >= 9.2;
  const tubeOpen = isCollapsing ? clamp01(1 - collapseT / 0.24) : 1;

  // Warm-white / Power-Yellow halo behind the solitary hero TV-fruit
  if (layers.phosphorGlowAndFog && !isCollapsing) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = drawW * 0.72;
    const g = ctx.createRadialGradient(cx, cy, drawW * 0.1, cx, cy, r);
    g.addColorStop(0, `rgba(245, 208, 22, ${(0.18 * enterP).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(220, 238, 248, ${(0.14 * enterP).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = clamp01(enterP * 1.45);

  // 1. REAL OVERHANGING ANCIENT GNARLED TREE BOUGH ARCHING OVER THE TOP OF THE HERO CRT!
  const heroBoughTree = getKeyedTree('treeB');
  if (heroBoughTree) {
    const bw = w * lerp(1.35, 1.85, pushP);
    const bh = bw * (heroBoughTree.height / heroBoughTree.width);
    ctx.save();
    ctx.drawImage(heroBoughTree, cx - bw * 0.34, boughY - bh * 0.35, bw, bh);
    ctx.restore();
  }

  // 2. THICK GNARLED WOODY FRUIT-STEM SUSPENDING THE HERO CRT FROM THE OVERHANGING BOUGH!
  const pivotX = cx;
  const pivotY = boughY;
  const topRoofDist = cy - boughY - drawH * (0.5 - rect.topAttachY);

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(heroSway);

  // Thick dark bark stem + mossy highlight
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#090C0A';
  ctx.lineWidth = Math.max(8, drawW * 0.042);
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.quadraticCurveTo(drawW * 0.04, topRoofDist * 0.5, 0, topRoofDist + 16);
  ctx.stroke();

  ctx.strokeStyle = '#253320';
  ctx.lineWidth = Math.max(3, drawW * 0.016);
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.quadraticCurveTo(drawW * 0.025, topRoofDist * 0.5, -3, topRoofDist + 12);
  ctx.stroke();

  // Move to Hero CRT center
  ctx.translate(0, cy - pivotY);
  ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

  // Woody calyx knot + mossy leaves gripping the top roof of the Hero CRT!
  const heroTopY = -drawH * (0.5 - rect.topAttachY);
  ctx.fillStyle = '#0B100B';
  ctx.beginPath();
  ctx.ellipse(0, heroTopY + drawH * 0.015, drawW * 0.10, drawH * 0.036, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#152216';
  ctx.beginPath();
  ctx.ellipse(-drawW * 0.09, heroTopY + drawH * 0.01, drawW * 0.068, drawH * 0.026, -0.38, 0, Math.PI * 2);
  ctx.ellipse(drawW * 0.10, heroTopY + drawH * 0.018, drawW * 0.062, drawH * 0.024, 0.36, 0, Math.PI * 2);
  ctx.fill();

  // 3. Hero Screen Interior
  const sx = -drawW * 0.5 + rect.x * drawW;
  const sy = -drawH * 0.5 + rect.y * drawH;
  const sw = rect.w * drawW;
  const sh = rect.h * drawH;

  ctx.save();
  drawRoundedRectPath(ctx, sx, sy, sw, sh, Math.min(sw, sh) * 0.14);
  ctx.clip();

  ctx.fillStyle = '#07090C';
  ctx.fillRect(sx, sy, sw, sh);

  if (!isCollapsing) {
    const staticClear = clamp01((timeSec - 7.1) / 0.55);
    const screenBg = ctx.createRadialGradient(
      sx + sw * 0.5,
      sy + sh * 0.45,
      sw * 0.08,
      sx + sw * 0.5,
      sy + sh * 0.5,
      sw * 0.72
    );
    screenBg.addColorStop(0, '#1B2128');
    screenBg.addColorStop(1, '#090C10');
    ctx.fillStyle = screenBg;
    ctx.fillRect(sx, sy, sw, sh);

    if (staticClear < 1) {
      const f = Math.floor(timeSec * 24);
      ctx.fillStyle = `rgba(235,245,255,${((1 - staticClear) * 0.35).toFixed(2)})`;
      for (let i = 0; i < 16; i++) {
        ctx.fillRect(sx, sy + hash(f + i * 11) * sh, sw, 2 + hash(f + i) * 4);
      }
    }

    ctx.globalAlpha = staticClear;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = copy.accentHex || '#F5D016';
    ctx.font = `800 ${Math.max(10, Math.round(sw * 0.068))}px "JetBrains Mono", monospace`;
    ctx.fillText(copy.act3Subline, sx + sw * 0.5, sy + sh * 0.34, sw * 0.88);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.max(14, Math.round(sw * 0.15))}px "Archivo", "Oswald", sans-serif`;
    ctx.fillText(`${copy.brandName} ${copy.skuCode}`, sx + sw * 0.5, sy + sh * 0.54, sw * 0.88);

    ctx.fillStyle = 'rgba(244,244,245,0.78)';
    ctx.font = `700 ${Math.max(10, Math.round(sw * 0.064))}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${copy.capacity} · ${copy.cca} · ${copy.warranty}`, sx + sw * 0.5, sy + sh * 0.72, sw * 0.88);

    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = sy; y < sy + sh; y += 4) {
      ctx.fillRect(sx, y, sw, 1.5);
    }
  } else {
    if (collapseT < 0.24) {
      const lineH = Math.max(2.5, sh * tubeOpen * tubeOpen);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx, sy + (sh - lineH) * 0.5, sw, lineH);
    } else if (collapseT < 0.58) {
      const dotP = clamp01((collapseT - 0.24) / 0.18);
      const lineW = Math.max(7, sw * (1 - easeOutExpo(dotP)));
      const fade = clamp01(1 - (collapseT - 0.38) / 0.22);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,255,255,${fade.toFixed(2)})`;
      ctx.fillRect(sx + (sw - lineW) * 0.5, sy + sh * 0.5 - 2, lineW, 4);
      const dg = ctx.createRadialGradient(
        sx + sw * 0.5,
        sy + sh * 0.5,
        1,
        sx + sw * 0.5,
        sy + sh * 0.5,
        36 * fade + 4
      );
      dg.addColorStop(0, `rgba(255,255,255,${fade.toFixed(2)})`);
      dg.addColorStop(0.45, `rgba(245,208,22,${(fade * 0.6).toFixed(2)})`);
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = dg;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.restore();
    }
  }

  ctx.restore();
  ctx.restore();
  ctx.restore();

  // 9.85s - 10.30s: HIGH-VOLTAGE 600 CCA YELLOW ARC BURSTING INTO REAL PRODUCT REVEAL!
  if (timeSec >= 9.82) {
    const arcP = clamp01((timeSec - 9.82) / 0.48);
    const frame24 = Math.floor(timeSec * 24);
    const accent = copy.accentHex || '#F5D016';
    drawLightningBolt(ctx, w * 0.12, h * 0.46, w * 0.88, h * 0.56, frame24 * 37, accent);
    drawLightningBolt(ctx, w * 0.2, h * 0.62, w * 0.82, h * 0.42, frame24 * 61, accent);

    ctx.save();
    ctx.fillStyle = arcP > 0.62 ? '#FFFFFF' : accent;
    ctx.globalAlpha = Math.pow(arcP, 1.8) * 0.96;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// CLEAN EDITORIAL CINEMA SUBTITLES OVER THE SURREAL TV FOREST
// ---------------------------------------------------------------------------
function drawCinemaNarrativeCaption(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  headline: string,
  subline: string,
  vis: number,
  accentHex: string,
  centeredHero: boolean
): void {
  if (vis <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = vis;

  const yBase = centeredHero ? h * 0.82 : h * 0.84;

  const scrimH = h * 0.22;
  const g = ctx.createLinearGradient(0, yBase - scrimH * 0.5, 0, yBase + scrimH * 0.65);
  g.addColorStop(0, 'rgba(4,6,8,0)');
  g.addColorStop(0.5, 'rgba(4,6,8,0.82)');
  g.addColorStop(1, 'rgba(4,6,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, yBase - scrimH * 0.5, w, scrimH * 1.15);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = accentHex;
  ctx.fillRect(w * 0.5 - 26, yBase - 46, 52, 3.5);

  const maxW = w * 0.86;
  const fontSize = headline.length > 22 ? Math.round(w * 0.068) : Math.round(w * 0.084);
  ctx.font = `900 ${fontSize}px "Archivo", "Oswald", "Inter", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.88)';
  ctx.shadowBlur = 18;

  const words = headline.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const word of words) {
    const test = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const lineStep = fontSize * 1.06;
  const startY = yBase - ((lines.length - 1) * lineStep) * 0.5;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, w * 0.5, startY + idx * lineStep);
  });

  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(226, 232, 240, 0.86)';
  ctx.font = `500 ${Math.round(w * 0.032)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(subline, w * 0.5, startY + lines.length * lineStep + 14);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// ACT 5 (10.30s - 14.00s): CLEAN REAL-COLOR POWER PLUS 652 PRODUCT REVEAL
// ---------------------------------------------------------------------------
function drawTvForestProductReveal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  copy: TvForestCustomCopy
): void {
  const revT = Math.max(0, timeSec - 10.3);
  const accent = copy.accentHex || '#F5D016';
  const snapP = easeOutExpo(revT / 0.45);
  const specP = easeOutCubic((revT - 0.24) / 0.42);
  const ctaP = easeOutCubic((revT - 0.48) / 0.42);

  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.38, w * 0.05, w * 0.5, h * 0.44, h * 0.72);
  bgGrad.addColorStop(0, '#1B1E24');
  bgGrad.addColorStop(0.48, '#0D0E12');
  bgGrad.addColorStop(1, '#060709');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const padX = w * 0.075;

  // Top Brand Lockup
  ctx.save();
  ctx.globalAlpha = snapP;
  ctx.translate(0, (1 - snapP) * -16);

  ctx.fillStyle = accent;
  ctx.fillRect(padX, h * 0.056, w * 0.12, 5);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(w * 0.068)}px "Archivo", "Oswald", "Inter", sans-serif`;
  ctx.fillText(copy.brandName.toUpperCase(), padX, h * 0.072);

  ctx.fillStyle = 'rgba(244,244,245,0.68)';
  ctx.font = `600 ${Math.round(w * 0.028)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(
    `${copy.categoryLine.toUpperCase()}  ·  SKU ${copy.skuCode.toUpperCase()}`,
    padX,
    h * 0.124
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.font = `900 ${Math.round(w * 0.056)}px "Archivo", "Oswald", sans-serif`;
  ctx.fillText(copy.skuCode.toUpperCase(), w - padX, h * 0.068);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = `700 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
  ctx.fillText(`${copy.warranty.toUpperCase()} WARRANTY`, w - padX, h * 0.114);
  ctx.restore();

  // Real-Color Power Plus 652 Product Studio Card
  const cardX = padX;
  const cardY = h * 0.168;
  const cardW = w - padX * 2;
  const cardH = h * 0.425;

  ctx.save();
  const cardScale = 0.9 + 0.1 * snapP + Math.sin(revT * 1.4) * 0.006;
  ctx.translate(cardX + cardW * 0.5, cardY + cardH * 0.5);
  ctx.scale(cardScale, cardScale);
  ctx.translate(-(cardX + cardW * 0.5), -(cardY + cardH * 0.5));

  ctx.save();
  ctx.shadowColor = 'rgba(245, 208, 22, 0.22)';
  ctx.shadowBlur = 46;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(245, 208, 22, 0.58)';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.stroke();

  const prodImg = getForestBg('product');
  if (prodImg) {
    ctx.save();
    drawRoundedRectPath(ctx, cardX + 2, cardY + 2, cardW - 4, cardH - 4, 18);
    ctx.clip();

    const innerPad = cardW * 0.045;
    const availW = cardW - innerPad * 2;
    const availH = cardH - innerPad * 2;
    const ir = prodImg.naturalWidth / prodImg.naturalHeight;
    let dw = availW;
    let dh = availW / ir;
    if (dh > availH) {
      dh = availH;
      dw = availH * ir;
    }
    ctx.drawImage(
      prodImg,
      cardX + (cardW - dw) * 0.5,
      cardY + (cardH - dh) * 0.5,
      dw,
      dh
    );

    if (revT < 1.15) {
      const sweepX = cardX - cardW * 0.4 + (revT / 1.15) * cardW * 1.9;
      const sGrad = ctx.createLinearGradient(sweepX - 90, cardY, sweepX + 90, cardY + cardH);
      sGrad.addColorStop(0, 'rgba(255,255,255,0)');
      sGrad.addColorStop(0.5, 'rgba(245,208,22,0.22)');
      sGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sGrad;
      ctx.fillRect(cardX, cardY, cardW, cardH);
    }
    ctx.restore();
  }
  ctx.restore();

  // Spec Strip & Fitment
  ctx.save();
  ctx.globalAlpha = specP;
  ctx.translate(0, (1 - specP) * 20);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(w * 0.044)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(copy.productTitle, padX, h * 0.622);

  ctx.fillStyle = 'rgba(228, 228, 231, 0.85)';
  ctx.font = `500 ${Math.round(w * 0.031)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(copy.fitsLine, padX, h * 0.662);

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, h * 0.704, w - padX * 2, 1.5);

  const specs = [
    { label: 'SKU / CODE', value: copy.skuCode },
    { label: 'CAPACITY', value: copy.capacity },
    { label: 'COLD CRANK', value: copy.cca },
    { label: 'WARRANTY', value: copy.warranty },
  ];
  const colW = (w - padX * 2) / 4;
  specs.forEach((sp, idx) => {
    const sx = padX + idx * colW;
    ctx.fillStyle = 'rgba(161,161,170,0.88)';
    ctx.font = `600 ${Math.round(w * 0.022)}px "JetBrains Mono", monospace`;
    ctx.fillText(sp.label, sx, h * 0.72);

    ctx.fillStyle = idx === 2 ? accent : '#FFFFFF';
    ctx.font = `800 ${Math.round(w * 0.04)}px "Archivo", "Inter", sans-serif`;
    ctx.fillText(sp.value, sx, h * 0.742);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(padX, h * 0.794, w - padX * 2, 1.5);
  ctx.restore();

  // Price & Call / WhatsApp CTA
  ctx.save();
  ctx.globalAlpha = ctaP;
  ctx.translate(0, (1 - ctaP) * 22);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = accent;
  ctx.font = `900 ${Math.round(w * 0.112)}px "Archivo", "Oswald", sans-serif`;
  ctx.fillText(copy.priceText, padX, h * 0.812);

  const btnY = h * 0.902;
  const btnH = h * 0.056;
  const gap = w * 0.03;
  const primaryW = (w - padX * 2 - gap) * 0.56;
  const secondaryW = w - padX * 2 - gap - primaryW;

  ctx.fillStyle = accent;
  drawRoundedRectPath(ctx, padX, btnY, primaryW, btnH, 10);
  ctx.fill();
  ctx.fillStyle = '#09090B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(w * 0.034)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(copy.phoneText, padX + primaryW * 0.5, btnY + btnH * 0.5 + 1);

  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, padX + primaryW + gap, btnY, secondaryW, btnH, 10);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(w * 0.032)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  ctx.fillText(copy.whatsappText, padX + primaryW + gap + secondaryW * 0.5, btnY + btnH * 0.5 + 1);
  ctx.restore();

  if (revT < 0.28) {
    const fAlpha = Math.pow(1 - revT / 0.28, 2.2);
    ctx.save();
    ctx.fillStyle = revT < 0.09 ? '#FFFFFF' : accent;
    ctx.globalAlpha = fAlpha * 0.92;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// MAIN STUDY 57 RENDERER — WALKING THROUGH ANCIENT TV-FRUIT FOREST -> POWER PLUS 652
// ---------------------------------------------------------------------------
export function renderTvForestFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: TvForestLayerFlags = DEFAULT_TV_FOREST_LAYERS,
  copy: TvForestCustomCopy = DEFAULT_TV_FOREST_COPY
): void {
  const t = ((timeSec % TV_FOREST_DURATION) + TV_FOREST_DURATION) % TV_FOREST_DURATION;
  const accent = copy.accentHex || '#F5D016';

  ctx.save();
  ctx.fillStyle = '#070A0D';
  ctx.fillRect(0, 0, w, h);

  // ACT 5 (10.30s - 14.00s): Clean Real-Color Power Plus 652 Reveal
  if (t >= 10.3) {
    if (layers.productReveal) {
      drawTvForestProductReveal(ctx, w, h, t, copy);
    }
    ctx.restore();
    return;
  }

  const walk = getWalkCameraState(t, w, h);
  const darkenForHero = clamp01((t - 6.8) / 2.2);

  // 1. DEEP MISTY FOREST SKY, DISTANT WOODS & SCROLLING WET MOSSY WALKING TRAIL
  if (layers.forestCorridor) {
    drawDeepMistyBackdrop(ctx, w, h, walk, darkenForHero);
  }

  // 2. 3D WALKING CORRIDOR OF 18 PHOTOREALISTIC GNARLED TREES WITH TVs GROWING LIKE FRUIT ON EVERY BRANCH & ROOT!
  if (layers.forestCorridor || layers.crtForestSets) {
    const focal = w * 1.04;
    const vpX = w * 0.5 + walk.hipSwayX * 0.65;
    const vpY = h * 0.55 + walk.stepBobY;
    const groundWorldY = 1.15;
    const noiseIntensity = clamp01(0.45 + (t / 6.8) * 0.55);

    const projectedTrees: Array<{
      tree: ForestTreeInstance;
      z: number;
      sx: number;
      groundY: number;
      drawH: number;
    }> = [];

    for (const tree of FOREST_TREES) {
      let z = ((tree.wz - walk.walkDist) % GROVE_LOOP_DEPTH + GROVE_LOOP_DEPTH) % GROVE_LOOP_DEPTH;
      if (z < 0.72) z += GROVE_LOOP_DEPTH;
      if (z > 15.6) continue;

      const scale = focal / z;
      const sx = vpX + tree.wx * scale;
      const groundY = vpY + (groundWorldY + tree.groundOffsetY) * scale * 0.85;
      const drawH = tree.worldH * scale;

      if (sx + drawH * 0.65 < -140 || sx - drawH * 0.65 > w + 140) continue;

      projectedTrees.push({ tree, z, sx, groundY, drawH });
    }

    projectedTrees.sort((a, b) => b.z - a.z);

    // Subtle camera roll for authentic human walking POV!
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(walk.headRoll);
    ctx.translate(-w * 0.5, -h * 0.5);

    let drewFarFogCurtain = false;
    let drewMidFogCurtain = false;

    for (const item of projectedTrees) {
      // Interleaved volumetric A24 forest mist curtains between depth layers!
      if (layers.phosphorGlowAndFog && !drewFarFogCurtain && item.z < 9.2) {
        drewFarFogCurtain = true;
        ctx.fillStyle = `rgba(128, 148, 158, ${lerp(0.24, 0.06, darkenForHero).toFixed(3)})`;
        ctx.fillRect(-40, -40, w + 80, h + 80);
      }
      if (layers.phosphorGlowAndFog && !drewMidFogCurtain && item.z < 4.6) {
        drewMidFogCurtain = true;
        ctx.fillStyle = `rgba(112, 132, 142, ${lerp(0.14, 0.04, darkenForHero).toFixed(3)})`;
        ctx.fillRect(-40, -40, w + 80, h + 80);
      }

      drawForestTreeWithTvFruits(
        ctx,
        item.tree,
        item.sx,
        item.groundY,
        item.drawH,
        item.z,
        t,
        walk,
        noiseIntensity,
        layers
      );
    }

    ctx.restore();
  }

  // Darken background grove slightly when walker stops at the Hero Tree in Act 3
  if (darkenForHero > 0.01) {
    ctx.fillStyle = `rgba(5, 8, 10, ${(darkenForHero * 0.52).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // 3. ACT 3 & ACT 4: HERO CRT HANGING FROM AN OVERHANGING GNARLED BOUGH + COLLAPSE + 600 CCA IGNITION!
  if (t >= 6.6) {
    drawHeroHangingCrt(ctx, w, h, t, walk, copy, layers);
  }

  // 4. EDITORIAL CINEMA NARRATIVE CAPTIONS
  if (layers.narrativeTitles && t < 9.15) {
    if (t >= 0.3 && t < 3.35) {
      const vis = Math.min(easeOutCubic((t - 0.3) / 0.45), clamp01((3.35 - t) / 0.35));
      drawCinemaNarrativeCaption(ctx, w, h, copy.act1Headline, copy.act1Subline, vis, accent, false);
    } else if (t >= 3.5 && t < 6.65) {
      const vis = Math.min(easeOutCubic((t - 3.5) / 0.45), clamp01((6.65 - t) / 0.35));
      drawCinemaNarrativeCaption(ctx, w, h, copy.act2Headline, copy.act2Subline, vis, accent, false);
    } else if (t >= 6.95 && t < 9.15) {
      const vis = Math.min(easeOutCubic((t - 6.95) / 0.42), clamp01((9.15 - t) / 0.25));
      drawCinemaNarrativeCaption(ctx, w, h, copy.act3Headline, copy.act3Subline, vis, accent, true);
    }
  }

  // Subtle A24 dark forest cinema vignette
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.3, w * 0.5, h * 0.5, h * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(3,5,7,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}
