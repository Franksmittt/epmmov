// Real Illustrated Seinen Manga Empty-Street Backgrounds (Zero Cars!)
import bgCanyonDayUrl from '../assets/images/manga_bg_canyon_day_1797012186678.jpg';
import bgNeonStreetUrl from '../assets/images/manga_bg_neon_street_1797012187612.jpg';
import bgNightChaseUrl from '../assets/images/manga_bg_night_chase_1797012188820.jpg';
// Isolated Multi-Angle Seinen Manga Vehicle Sprites (All Sides!)
import carHiluxDriftUrl from '../assets/images/manga_car_hilux_drift_1797011710163.jpg';
import carHiluxSideUrl from '../assets/images/manga_car_hilux_side_1797012189243.jpg';
import carHiluxHeadonUrl from '../assets/images/manga_car_hilux_headon_1797011711725.jpg';
import carHiluxRearUrl from '../assets/images/manga_car_hilux_rear_1797011713426.jpg';
import carRangerSideUrl from '../assets/images/manga_car_ranger_side_1797011710241.jpg';
import carRangerChaseUrl from '../assets/images/manga_car_ranger_chase_1797012189792.jpg';
import carOutlineClimaxUrl from '../assets/images/manga_car_outline_climax_1797011714822.jpg';
// Under-Bonnet 652 Engine Bay Plate
import batteryBayUrl from '../assets/images/manga_battery_bay_1797010254549.jpg';
import {
  DEFAULT_MANGA_BATTERY_COPY,
  DEFAULT_MANGA_BATTERY_LAYERS,
  MANGA_BATTERY_DURATION,
  MANGA_BATTERY_PRODUCT_IMAGE_URL,
  MangaBatteryCustomCopy,
  MangaBatteryLayerFlags,
} from './mangaBatteryTimeline';

type CarSpriteKey =
  | 'hiluxDrift'
  | 'hiluxSide'
  | 'hiluxHeadon'
  | 'hiluxRear'
  | 'rangerSide'
  | 'rangerChase'
  | 'outlineClimax';

type BgPlateKey = 'canyonDay' | 'neonStreet' | 'nightChase' | 'batteryBay' | 'product';

const CAR_SPRITE_URLS: Record<CarSpriteKey, string> = {
  hiluxDrift: carHiluxDriftUrl,
  hiluxSide: carHiluxSideUrl,
  hiluxHeadon: carHiluxHeadonUrl,
  hiluxRear: carHiluxRearUrl,
  rangerSide: carRangerSideUrl,
  rangerChase: carRangerChaseUrl,
  outlineClimax: carOutlineClimaxUrl,
};

const BG_PLATE_URLS: Record<BgPlateKey, string> = {
  canyonDay: bgCanyonDayUrl,
  neonStreet: bgNeonStreetUrl,
  nightChase: bgNightChaseUrl,
  batteryBay: batteryBayUrl,
  product: MANGA_BATTERY_PRODUCT_IMAGE_URL,
};

interface CarWheelAnchor {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

interface CarSpriteRig {
  wheels: CarWheelAnchor[];
  headlights?: Array<{ x: number; y: number; cyan?: boolean }>;
  taillights?: Array<{ x: number; y: number }>;
  smokeSources: Array<{ x: number; y: number }>;
  shadowY: number;
  shadowW: number;
  isHeadon?: boolean;
  floodKeyWhite?: boolean; // for rangerChase which has split green/white studio backdrop
}

const CAR_RIGS: Record<CarSpriteKey, CarSpriteRig> = {
  hiluxDrift: {
    wheels: [
      { x: 0.535, y: 0.745, rx: 0.068, ry: 0.128 },
      { x: 0.842, y: 0.625, rx: 0.044, ry: 0.094 },
    ],
    headlights: [
      { x: 0.12, y: 0.522 },
      { x: 0.392, y: 0.545 },
    ],
    smokeSources: [
      { x: 0.84, y: 0.72 },
      { x: 0.53, y: 0.86 },
    ],
    shadowY: 0.845,
    shadowW: 0.78,
  },
  hiluxSide: {
    wheels: [
      { x: 0.228, y: 0.652, rx: 0.072, ry: 0.098 },
      { x: 0.768, y: 0.652, rx: 0.072, ry: 0.098 },
    ],
    headlights: [{ x: 0.092, y: 0.505 }],
    smokeSources: [
      { x: 0.77, y: 0.745 },
      { x: 0.23, y: 0.745 },
    ],
    shadowY: 0.75,
    shadowW: 0.86,
  },
  hiluxHeadon: {
    wheels: [],
    headlights: [
      { x: 0.245, y: 0.422 },
      { x: 0.76, y: 0.415 },
    ],
    smokeSources: [
      { x: 0.21, y: 0.92 },
      { x: 0.8, y: 0.92 },
    ],
    shadowY: 0.925,
    shadowW: 0.74,
    isHeadon: true,
  },
  hiluxRear: {
    wheels: [
      { x: 0.17, y: 0.622, rx: 0.042, ry: 0.084 },
      { x: 0.44, y: 0.66, rx: 0.058, ry: 0.114 },
    ],
    taillights: [
      { x: 0.585, y: 0.425 },
      { x: 0.885, y: 0.42 },
    ],
    smokeSources: [
      { x: 0.44, y: 0.77 },
      { x: 0.76, y: 0.73 },
    ],
    shadowY: 0.755,
    shadowW: 0.78,
  },
  rangerSide: {
    wheels: [
      { x: 0.506, y: 0.656, rx: 0.076, ry: 0.122 },
      { x: 0.855, y: 0.63, rx: 0.048, ry: 0.096 },
    ],
    headlights: [
      { x: 0.098, y: 0.455 },
      { x: 0.402, y: 0.455 },
    ],
    smokeSources: [
      { x: 0.52, y: 0.77 },
      { x: 0.86, y: 0.72 },
    ],
    shadowY: 0.765,
    shadowW: 0.82,
  },
  rangerChase: {
    wheels: [
      { x: 0.618, y: 0.715, rx: 0.088, ry: 0.175 },
      { x: 0.902, y: 0.655, rx: 0.052, ry: 0.125 },
    ],
    headlights: [
      { x: 0.09, y: 0.445, cyan: true },
      { x: 0.47, y: 0.44, cyan: true },
    ],
    smokeSources: [
      { x: 0.62, y: 0.88 },
      { x: 0.9, y: 0.78 },
    ],
    shadowY: 0.885,
    shadowW: 0.82,
    floodKeyWhite: true,
  },
  outlineClimax: {
    wheels: [
      { x: 0.585, y: 0.695, rx: 0.06, ry: 0.116 },
      { x: 0.87, y: 0.635, rx: 0.05, ry: 0.092 },
    ],
    taillights: [
      { x: 0.095, y: 0.485 },
      { x: 0.425, y: 0.475 },
    ],
    smokeSources: [
      { x: 0.58, y: 0.81 },
      { x: 0.26, y: 0.8 },
    ],
    shadowY: 0.805,
    shadowW: 0.8,
  },
};

// ---------------------------------------------------------------------------
// ZERO-HALO CHROMA-KEY + EXTERIOR FLOOD-KEY SPRITE PROCESSOR (Cached once)
// ---------------------------------------------------------------------------
const rawCarCache: Partial<Record<CarSpriteKey, HTMLImageElement>> = {};
const keyedCarCache: Partial<Record<CarSpriteKey, HTMLCanvasElement>> = {};
const bgPlateCache: Partial<Record<BgPlateKey, HTMLImageElement>> = {};

function keyCarSprite(img: HTMLImageElement, floodKeyWhite: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const targetW = Math.min(820, img.naturalWidth);
  const targetH = Math.round((img.naturalHeight / img.naturalWidth) * targetW);
  const off = document.createElement('canvas');
  off.width = targetW;
  off.height = targetH;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;

  octx.drawImage(img, 0, 0, targetW, targetH);
  const imgData = octx.getImageData(0, 0, targetW, targetH);
  const d = imgData.data;

  if (floodKeyWhite) {
    // Border BFS flood-fill removes BOTH upper green & lower pure-white studio background
    // without touching any white metallic highlights sealed inside the truck's bold black ink border!
    const total = targetW * targetH;
    const visited = new Uint8Array(total);
    const isBg = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const matchBackdrop = (idx: number): boolean => {
      const o = idx * 4;
      const r = d[o];
      const g = d[o + 1];
      const b = d[o + 2];
      const maxRB = r > b ? r : b;
      const greenExcess = g - maxRB;
      if (greenExcess > 24) return true;
      if (r > 236 && g > 236 && b > 236) return true;
      return false;
    };

    const push = (idx: number) => {
      if (!visited[idx] && matchBackdrop(idx)) {
        visited[idx] = 1;
        isBg[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < targetW; x++) {
      push(x);
      push((targetH - 1) * targetW + x);
    }
    for (let y = 0; y < targetH; y++) {
      push(y * targetW);
      push(y * targetW + (targetW - 1));
    }

    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % targetW;
      const cy = (cur - cx) / targetW;
      if (cx > 0) push(cur - 1);
      if (cx < targetW - 1) push(cur + 1);
      if (cy > 0) push(cur - targetW);
      if (cy < targetH - 1) push(cur + targetW);
    }

    for (let idx = 0; idx < total; idx++) {
      const o = idx * 4;
      if (isBg[idx]) {
        d[o + 3] = 0;
      } else {
        // Soften 1px border touching background + remove any green fringe
        const cx = idx % targetW;
        const cy = (idx - cx) / targetW;
        const touchesBg =
          (cx > 0 && isBg[idx - 1]) ||
          (cx < targetW - 1 && isBg[idx + 1]) ||
          (cy > 0 && isBg[idx - targetW]) ||
          (cy < targetH - 1 && isBg[idx + targetW]);
        const maxRB = d[o] > d[o + 2] ? d[o] : d[o + 2];
        if (d[o + 1] > maxRB) d[o + 1] = maxRB;
        if (touchesBg && d[o] > 180 && d[o + 2] > 180) {
          d[o + 3] = 90;
        }
      }
    }
  } else {
    // Pure green chroma-key + complete monochrome despill (zero halo!)
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const maxRB = r > b ? r : b;
      const greenExcess = g - maxRB;

      if (greenExcess >= 38) {
        d[i + 3] = 0;
      } else if (greenExcess > 9) {
        d[i + 3] = Math.round(255 * (1 - (greenExcess - 9) / 29));
        d[i + 1] = maxRB;
      } else if (greenExcess > 0) {
        d[i + 1] = maxRB;
      }
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}

function getKeyedCar(key: CarSpriteKey): HTMLCanvasElement | null {
  const ready = keyedCarCache[key];
  if (ready) return ready;

  let img = rawCarCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = CAR_SPRITE_URLS[key];
    rawCarCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) {
    const keyed = keyCarSprite(img, Boolean(CAR_RIGS[key].floodKeyWhite));
    if (keyed) {
      keyedCarCache[key] = keyed;
      return keyed;
    }
  }
  return null;
}

function getBgPlate(key: BgPlateKey): HTMLImageElement | null {
  let img = bgPlateCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = BG_PLATE_URLS[key];
    bgPlateCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

if (typeof Image !== 'undefined') {
  (Object.keys(CAR_SPRITE_URLS) as CarSpriteKey[]).forEach((k) => getKeyedCar(k));
  (Object.keys(BG_PLATE_URLS) as BgPlateKey[]).forEach((k) => getBgPlate(k));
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

function easeInOutQuad(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeInQuad(x: number): number {
  const t = clamp01(x);
  return t * t;
}

// ---------------------------------------------------------------------------
// LAYER 1: ILLUSTRATED SEINEN MANGA BACKGROUND ENGINE
// Real hand-inked manga city streets with seamless Shepard infinite tunnel zoom,
// reverse camera-car recession, lateral pan & live moving perspective road dashes!
// ---------------------------------------------------------------------------
interface BgMotionConfig {
  plate: 'canyonDay' | 'neonStreet' | 'nightChase';
  travelSpeed: number; // positive = driving forward, negative = camera car filming backwards!
  vpX: number; // normalized vanishing point X of the illustration
  vpY: number; // normalized vanishing point Y of the illustration
  panX: number; // camera counter-pan ratio (-0.12 to +0.12)
  panY: number; // vertical camera shift
  roll: number; // camera Dutch roll radians
  baseZoom: number; // dynamic camera zoom in / zoom out!
  darken?: number; // 0..0.85 for Sin City outline climax
  neonTint?: boolean;
}

function drawIllustratedMangaStreetBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  cfg: BgMotionConfig,
  beatKick: number,
  accentHex: string,
  crimsonHex: string
): void {
  const img = getBgPlate(cfg.plate);
  ctx.save();
  ctx.fillStyle = '#06070A';
  ctx.fillRect(0, 0, w, h);

  if (img) {
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    // Cover-fit base size
    const baseW = ir > cr ? h * ir : w;
    const baseH = ir > cr ? h : w / ir;

    const anchorX = w * cfg.vpX;
    const anchorY = h * cfg.vpY;

    // Seamless 2-layer Shepard Perspective Zoom Cycle:
    // Illustrated skyscrapers continuously rush toward (or recede from) the camera!
    const rawPhase = timeSec * cfg.travelSpeed;
    const isReverse = cfg.travelSpeed < 0;
    const absPhase = ((Math.abs(rawPhase) % 1) + 1) % 1;

    const layers = [absPhase, (absPhase + 0.5) % 1];

    // Base solid underlay so crossfade never dips in brightness
    ctx.save();
    ctx.translate(anchorX + cfg.panX * w, anchorY + cfg.panY * h);
    ctx.rotate(cfg.roll);
    const underlayScale = cfg.baseZoom * 1.06 + beatKick * 0.02;
    ctx.scale(underlayScale, underlayScale);
    ctx.filter = `contrast(${(1.12 + beatKick * 0.1).toFixed(2)}) brightness(${(
      1 - (cfg.darken || 0)
    ).toFixed(2)})`;
    ctx.drawImage(img, -baseW * cfg.vpX, -baseH * cfg.vpY, baseW, baseH);
    ctx.restore();

    // Two overlapping infinite-perspective depth passes
    layers.forEach((ph) => {
      const zCurve = isReverse ? 1 - ph : ph; // reverse pulls buildings smoothly away behind oncoming car!
      const scale = cfg.baseZoom * (1.02 + zCurve * 0.66) + beatKick * 0.025;
      const alpha = Math.pow(Math.sin(ph * Math.PI), 1.05) * 0.78;
      if (alpha < 0.03) return;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(anchorX + cfg.panX * w, anchorY + cfg.panY * h);
      ctx.rotate(cfg.roll);
      ctx.scale(scale, scale);
      ctx.filter = `contrast(${(1.16 + beatKick * 0.12).toFixed(2)}) brightness(${(
        1 - (cfg.darken || 0)
      ).toFixed(2)})`;
      ctx.drawImage(img, -baseW * cfg.vpX, -baseH * cfg.vpY, baseW, baseH);
      ctx.restore();
    });
  }

  // LIVE MOVING PERSPECTIVE ROAD DASHES & WET REFLECTIONS OVER THE ILLUSTRATED ASPHALT!
  // Grounds the moving wheels to real rushing tarmac velocity!
  const vpX = w * (cfg.vpX + cfg.panX * 0.85);
  const vpY = h * (cfg.vpY + cfg.panY * 0.85);
  const roadScroll = timeSec * (cfg.travelSpeed >= 0 ? 9.5 : -9.5);
  const groundSpan = h * 0.52;

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(cfg.roll);
  ctx.translate(-w * 0.5, -h * 0.5);

  const numDashes = 12;
  for (let i = 0; i < numDashes; i++) {
    const zN = (((i - roadScroll) % numDashes) + numDashes) % numDashes + 0.36;
    const zF = zN + 0.42;
    const y1 = vpY + groundSpan / zN;
    const y2 = vpY + groundSpan / zF;
    if (y1 < vpY + 6 || y2 > h * 1.12) continue;

    const dw1 = Math.max(2, 15 / zN);
    const dw2 = Math.max(1, 15 / zF);
    ctx.fillStyle =
      cfg.plate === 'neonStreet'
        ? i % 2 === 0
          ? `${accentHex}99`
          : 'rgba(34,211,238,0.65)'
        : cfg.darken
        ? i % 2 === 0
          ? `${crimsonHex}AA`
          : `${accentHex}AA`
        : 'rgba(255,255,255,0.62)';
    ctx.beginPath();
    ctx.moveTo(vpX - dw2 * 0.5, y2);
    ctx.lineTo(vpX + dw2 * 0.5, y2);
    ctx.lineTo(vpX + dw1 * 0.5, y1);
    ctx.lineTo(vpX - dw1 * 0.5, y1);
    ctx.closePath();
    ctx.fill();
  }

  // Wet tarmac rush sheen streaks passing right underneath the tires
  ctx.globalCompositeOperation = 'lighter';
  for (let s = 0; s < 6; s++) {
    const ph = (((timeSec * 3.8 + s * 0.17) % 1) + 1) % 1;
    const zP = cfg.travelSpeed >= 0 ? 1 - ph : ph;
    const y = lerp(vpY + 12, h * 1.05, zP * zP);
    const spread = lerp(w * 0.08, w * 0.58, zP * zP);
    const side = s % 2 === 0 ? -1 : 1;
    ctx.strokeStyle =
      cfg.plate === 'neonStreet'
        ? s % 2 === 0
          ? `${accentHex}44`
          : 'rgba(34,211,238,0.34)'
        : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2 + zP * 5;
    ctx.beginPath();
    ctx.moveTo(vpX + side * spread * 0.55, y - 10);
    ctx.lineTo(vpX + side * spread, y + 18 + zP * 40);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// LAYER 2: SPINNING MANGA WHEELS, SKID MARKS, CONTACT SHADOW & DRIVING RIG
// ---------------------------------------------------------------------------
function drawSpinningWheelOverlay(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  spinAngle: number,
  isOutline: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx / ry, 1);
  const r = ry;

  ctx.save();
  ctx.rotate(spinAngle);

  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2;
    ctx.strokeStyle = isOutline
      ? 'rgba(255,255,255,0.74)'
      : i % 2 === 0
      ? 'rgba(255,255,255,0.8)'
      : 'rgba(10,12,16,0.7)';
    ctx.lineWidth = Math.max(2, r * 0.11);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, a0, a0 + 0.54);
    ctx.stroke();

    ctx.strokeStyle = isOutline ? 'rgba(255,255,255,0.52)' : 'rgba(245,247,252,0.48)';
    ctx.lineWidth = Math.max(1.5, r * 0.065);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a0) * r * 0.18, Math.sin(a0) * r * 0.18);
    ctx.lineTo(Math.cos(a0 + 0.35) * r * 0.66, Math.sin(a0 + 0.35) * r * 0.66);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = Math.max(1.5, r * 0.06);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 0.2, 1.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, Math.PI + 0.4, Math.PI + 1.55);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawHeadonRollingTreads(
  ctx: CanvasRenderingContext2D,
  dw: number,
  dh: number,
  timeSec: number
): void {
  ctx.save();
  const phase = (timeSec * 18) % 1;
  [0.205, 0.805].forEach((tx) => {
    const x0 = -dw * 0.5 + tx * dw - dw * 0.055;
    const tw = dw * 0.11;
    const yTop = -dh * 0.5 + dh * 0.64;
    const yBot = -dh * 0.5 + dh * 0.93;
    const th = yBot - yTop;
    for (let k = 0; k < 5; k++) {
      const y = yTop + ((k / 5 + phase) % 1) * th;
      ctx.fillStyle = k % 2 === 0 ? 'rgba(255,255,255,0.3)' : 'rgba(6,7,10,0.46)';
      ctx.fillRect(x0, y, tw, Math.max(2, th * 0.075));
    }
  });
  ctx.restore();
}

interface DrivingPose {
  x: number;
  y: number;
  scale: number;
  rot: number;
  skewX?: number;
  wheelRpm: number;
  flipX?: boolean;
}

function drawDrivingCarSprite(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spriteKey: CarSpriteKey,
  pose: DrivingPose,
  timeSec: number,
  beatKick: number,
  accentHex: string,
  crimsonHex: string,
  enableGlow: boolean,
  enableSmoke: boolean,
  whipGhostDir: number,
  whipAmount: number
): void {
  const sprite = getKeyedCar(spriteKey);
  const rig = CAR_RIGS[spriteKey];
  if (!sprite) return;

  const dw = w * pose.scale;
  const dh = dw * (sprite.height / sprite.width);

  // Off-road suspension bounce & high-torque engine rumble
  const suspY =
    Math.sin(timeSec * 31) * 2.8 +
    Math.cos(timeSec * 49) * 1.4 -
    beatKick * 6.0;
  const suspRot = Math.sin(timeSec * 21) * 0.008;

  // 1. LIVE ASPHALT CONTACT SHADOW UNDER THE MOVING CAR
  ctx.save();
  ctx.translate(pose.x, pose.y + (rig.shadowY - 0.5) * dh + 6);
  ctx.rotate(pose.rot * 0.35);
  const sw = dw * rig.shadowW * 0.54;
  const sh = dh * 0.088;
  const shGrad = ctx.createRadialGradient(0, 0, sw * 0.1, 0, 0, sw);
  shGrad.addColorStop(0, 'rgba(3,4,6,0.92)');
  shGrad.addColorStop(0.65, 'rgba(5,6,9,0.58)');
  shGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, sw, sh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. WHEEL-ANCHORED BILLOWING MANGA TIRE SMOKE & WATER ROOSTER-TAILS
  if (enableSmoke) {
    ctx.save();
    rig.smokeSources.forEach((src, sIdx) => {
      const worldX = pose.x + (pose.flipX ? -(src.x - 0.5) : src.x - 0.5) * dw;
      const worldY = pose.y + (src.y - 0.5) * dh;
      const puffCount =
        spriteKey === 'hiluxDrift' || spriteKey === 'hiluxSide' || spriteKey === 'hiluxRear'
          ? 9
          : 6;

      for (let i = 0; i < puffCount; i++) {
        const life = (timeSec * 2.25 + i / puffCount + sIdx * 0.37) % 1;
        const dirSign = pose.flipX ? -1 : 1;
        let driftX = 0;
        let driftY = 0;

        if (spriteKey === 'hiluxSide' || spriteKey === 'rangerSide') {
          driftX = dirSign * life * w * 0.44;
          driftY = -life * h * 0.1 + Math.sin(life * 10 + i) * 9;
        } else if (spriteKey === 'hiluxDrift' || spriteKey === 'rangerChase') {
          driftX = dirSign * life * w * 0.34;
          driftY = -life * h * 0.2;
        } else if (spriteKey === 'hiluxRear' || spriteKey === 'outlineClimax') {
          driftX = (sIdx === 0 ? -1 : 1) * life * w * 0.15;
          driftY = life * h * 0.14;
        } else {
          driftX = (sIdx === 0 ? -1 : 1) * life * w * 0.24;
          driftY = -life * h * 0.14;
        }

        const px = worldX + driftX;
        const py = worldY + driftY;
        const rad = dw * (0.048 + life * 0.15);
        const alpha =
          Math.sin(life * Math.PI) *
          (spriteKey === 'hiluxDrift' || spriteKey === 'hiluxSide' ? 0.56 : 0.34);

        const sg = ctx.createRadialGradient(px, py, rad * 0.15, px, py, rad);
        sg.addColorStop(0, `rgba(248,250,252,${alpha.toFixed(3)})`);
        sg.addColorStop(0.7, `rgba(205,210,220,${(alpha * 0.65).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(180,184,194,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();

        if ((spriteKey === 'hiluxDrift' || spriteKey === 'hiluxSide') && life < 0.72) {
          ctx.strokeStyle = `rgba(10,12,16,${(alpha * 0.52).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, rad * 0.76, -0.7 + i, 1.5 + i);
          ctx.stroke();
        }
      }
    });
    ctx.restore();
  }

  // 3. THE DRIVING VEHICLE SPRITE + SWERVE WHIP-BLUR GHOSTS + SPINNING WHEELS
  const drawCarPass = (ox: number, oy: number, alpha: number, extraScale: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pose.x + ox, pose.y + suspY + oy);
    ctx.rotate(pose.rot + suspRot);
    if (pose.skewX) {
      ctx.transform(1, 0, pose.skewX, 1, 0, 0);
    }
    const sx = (pose.flipX ? -1 : 1) * (1 + extraScale);
    const sy = 1 + extraScale;
    ctx.scale(sx, sy);

    ctx.drawImage(sprite, -dw * 0.5, -dh * 0.5, dw, dh);

    if (alpha > 0.7) {
      const spinAngle = timeSec * pose.wheelRpm;
      for (const wh of rig.wheels) {
        drawSpinningWheelOverlay(
          ctx,
          -dw * 0.5 + wh.x * dw,
          -dh * 0.5 + wh.y * dh,
          wh.rx * dw,
          wh.ry * dh,
          spinAngle,
          spriteKey === 'outlineClimax'
        );
      }
      if (rig.isHeadon) {
        drawHeadonRollingTreads(ctx, dw, dh, timeSec);
      }
    }
    ctx.restore();
  };

  if (whipAmount > 0.04) {
    for (let g = 3; g >= 1; g--) {
      const dist = g * whipAmount * w * 0.055;
      if (whipGhostDir === 0) {
        drawCarPass(0, 0, 0.17, g * whipAmount * 0.06);
      } else {
        drawCarPass(whipGhostDir * dist, 0, 0.24 / g, 0);
      }
    }
  }
  drawCarPass(0, 0, 1, 0);

  // 4. HEADLIGHT CONES & SELECTIVE CRIMSON TAILLIGHT TRAILS (Locked to moving lights!)
  if (enableGlow) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(pose.x, pose.y + suspY);
    ctx.rotate(pose.rot + suspRot);
    if (pose.flipX) ctx.scale(-1, 1);

    if (rig.headlights) {
      rig.headlights.forEach((hl) => {
        const lx = -dw * 0.5 + hl.x * dw;
        const ly = -dh * 0.5 + hl.y * dh;
        const r = dw * (rig.isHeadon ? 0.3 + beatKick * 0.14 : 0.19 + beatKick * 0.07);

        const hg = ctx.createRadialGradient(lx, ly, 2, lx, ly, r);
        hg.addColorStop(0, 'rgba(255,255,255,0.94)');
        hg.addColorStop(0.35, hl.cyan ? 'rgba(34,211,238,0.38)' : 'rgba(245,208,22,0.3)');
        hg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = hg;
        ctx.fillRect(lx - r, ly - r, r * 2, r * 2);

        ctx.fillStyle = `rgba(255,255,255,${(0.45 + beatKick * 0.38).toFixed(2)})`;
        ctx.fillRect(lx - dw * 0.28, ly - 2, dw * 0.56, 4);

        if (rig.isHeadon) {
          const coneG = ctx.createLinearGradient(lx, ly, lx, ly + dh * 0.9);
          coneG.addColorStop(0, 'rgba(255,255,255,0.36)');
          coneG.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = coneG;
          ctx.beginPath();
          ctx.moveTo(lx - 14, ly);
          ctx.lineTo(lx + 14, ly);
          ctx.lineTo(lx + dw * 0.26, ly + dh * 0.92);
          ctx.lineTo(lx - dw * 0.26, ly + dh * 0.92);
          ctx.closePath();
          ctx.fill();
        }
      });
    }

    if (rig.taillights) {
      rig.taillights.forEach((tl) => {
        const tx = -dw * 0.5 + tl.x * dw;
        const ty = -dh * 0.5 + tl.y * dh;
        const r = dw * (0.24 + beatKick * 0.12);

        const rg = ctx.createRadialGradient(tx, ty, 3, tx, ty, r);
        rg.addColorStop(0, 'rgba(255,140,140,0.9)');
        rg.addColorStop(0.35, `${crimsonHex}99`);
        rg.addColorStop(1, 'rgba(239,29,43,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(tx - r, ty - r, r * 2, r * 2);

        // Sweeping crimson tail trail
        ctx.strokeStyle = crimsonHex;
        ctx.shadowColor = crimsonHex;
        ctx.shadowBlur = 24;
        ctx.lineWidth = 4.5 + beatKick * 5.5;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(
          tx + (spriteKey === 'outlineClimax' ? -dw * 0.48 : dw * 0.22),
          ty + dh * 0.54
        );
        ctx.stroke();

        // Crimson glow reflected onto wet midnight asphalt below taillights
        const refG = ctx.createLinearGradient(tx, ty + dh * 0.22, tx, ty + dh * 0.8);
        refG.addColorStop(0, `${crimsonHex}72`);
        refG.addColorStop(1, 'rgba(239,29,43,0)');
        ctx.fillStyle = refG;
        ctx.fillRect(tx - dw * 0.085, ty + dh * 0.25, dw * 0.17, dh * 0.55);
      });
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// LIVE CURVED SKID MARKS DRAWN ONTO THE ILLUSTRATED ROAD BEHIND SLIDING TIRES
// ---------------------------------------------------------------------------
function drawDriftSkidMarks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  startX: number,
  startY: number,
  carX: number,
  carY: number,
  carScale: number,
  progress: number
): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(6,7,10,0.72)';
  ctx.lineCap = 'round';
  const tireY = carY + w * carScale * 0.22;
  [-1, 1].forEach((offset) => {
    ctx.lineWidth = (10 + offset * 2) * clamp01(0.45 + progress * 0.7);
    ctx.beginPath();
    ctx.moveTo(startX + offset * 26, startY);
    ctx.quadraticCurveTo(
      lerp(startX, carX, 0.52) + offset * 52,
      lerp(startY, tireY, 0.45) - 16,
      carX + offset * w * carScale * 0.22,
      tireY
    );
    ctx.stroke();
  });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ACT 4 UNDER-BONNET POWER PLUS 652 HIGH-VOLTAGE PLATE + LIVE LIGHTNING ARCS
// ---------------------------------------------------------------------------
function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: number,
  accentHex: string,
  segments = 8
): void {
  const pts: Array<[number, number]> = [[x0, y0]];
  for (let i = 1; i < segments; i++) {
    const u = i / segments;
    const bx = x0 + (x1 - x0) * u;
    const by = y0 + (y1 - y0) * u;
    const perpX = -(y1 - y0);
    const perpY = x1 - x0;
    const len = Math.max(1, Math.hypot(perpX, perpY));
    const offset = (hash(seed + i * 23.7) - 0.5) * len * 0.26;
    pts.push([bx + (perpX / len) * offset, by + (perpY / len) * offset]);
  }
  pts.push([x1, y1]);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = accentHex;
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 24;
  ctx.lineWidth = 8.5;
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.shadowBlur = 8;
  ctx.lineWidth = 2.8;
  ctx.globalAlpha = 0.96;
  ctx.stroke();
  ctx.restore();
}

function drawBatteryBayScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  duration: number,
  beatKick: number,
  frame24: number,
  accentHex: string,
  enableArcs: boolean,
  macroZoom: boolean
): void {
  const img = getBgPlate('batteryBay');
  const p = clamp01(localT / Math.max(0.05, duration));
  const zoom = macroZoom
    ? lerp(1.58, 1.84, easeInOutQuad(p)) + beatKick * 0.06
    : lerp(1.06, 1.32, Math.sin(p * Math.PI * 0.85)) + beatKick * 0.05;
  const rot = lerp(-0.028, 0.032, p);
  const vx = (hash(frame24 * 17.3) - 0.5) * (7 + beatKick * 9);
  const vy = (hash(frame24 * 29.1) - 0.5) * (7 + beatKick * 9);

  if (img) {
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    const dw = ir > cr ? h * ir : w;
    const dh = ir > cr ? h : w / ir;
    ctx.save();
    ctx.translate(w * 0.5 + vx, h * (macroZoom ? 0.62 : 0.52) + vy);
    ctx.rotate(rot);
    ctx.scale(zoom, zoom);
    ctx.filter = `contrast(${(1.18 + beatKick * 0.14).toFixed(2)})`;
    ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }

  if (enableArcs) {
    drawLightningBolt(ctx, w * 0.31, h * 0.55, w * 0.69, h * 0.54, frame24 * 31, accentHex, 9);
    for (let i = 0; i < 3; i++) {
      if (hash(frame24 * 11 + i * 7) > 0.24) {
        const sx = w * (i % 2 === 0 ? 0.31 : 0.69);
        const sy = h * 0.55;
        const ex = sx + (hash(frame24 * 17 + i * 19) - 0.5) * w * 0.72;
        const ey = sy + (hash(frame24 * 29 + i * 31) - 0.5) * h * 0.34;
        drawLightningBolt(ctx, sx, sy, ex, ey, frame24 * 41 + i * 13, accentHex, 8);
      }
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(w * 0.5, h * 0.58, 10, w * 0.5, h * 0.58, w * 0.52);
    g.addColorStop(0, `rgba(245, 208, 22, ${(0.28 + beatKick * 0.24).toFixed(2)})`);
    g.addColorStop(1, 'rgba(245, 208, 22, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * 0.25, w, h * 0.75);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// LIVE 24FPS SEINEN MANGA SPEED-LINES (Radial, Asphalt & Horizontal Streaks)
// ---------------------------------------------------------------------------
function drawMangaSpeedLines(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: 'radial' | 'asphalt' | 'horizontal' | 'intense',
  frame24: number,
  accentHex: string
): void {
  ctx.save();
  if (mode === 'radial' || mode === 'intense') {
    const cx = w * 0.5;
    const cy = h * 0.54;
    const count = mode === 'intense' ? 60 : 40;
    const maxR = Math.hypot(w, h) * 0.76;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (hash(frame24 * 11 + i * 3.7) - 0.5) * 0.08;
      const innerR =
        Math.min(w, h) *
        ((mode === 'intense' ? 0.3 : 0.42) + hash(frame24 * 7.1 + i * 19.3) * 0.2);
      const isWhite = hash(frame24 * 5.3 + i * 13.1) > 0.34;
      const isAccent = mode === 'intense' && hash(frame24 * 17 + i * 23) > 0.87;
      const thick = (mode === 'intense' ? 4.2 : 2.8) * (0.5 + hash(frame24 + i * 7));
      const perpX = -Math.sin(a) * thick;
      const perpY = Math.cos(a) * thick;

      ctx.fillStyle = isAccent
        ? accentHex
        : isWhite
        ? 'rgba(255,255,255,0.68)'
        : 'rgba(6,7,10,0.78)';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
      ctx.lineTo(cx + Math.cos(a) * maxR + perpX, cy + Math.sin(a) * maxR + perpY);
      ctx.lineTo(cx + Math.cos(a) * maxR - perpX, cy + Math.sin(a) * maxR - perpY);
      ctx.closePath();
      ctx.fill();
    }
  } else if (mode === 'horizontal') {
    for (let i = 0; i < 24; i++) {
      const y = hash(frame24 * 13 + i * 9) * h;
      const x0 = hash(frame24 * 7 + i * 17) * w * 0.9;
      const len = w * (0.18 + hash(frame24 * 5 + i * 3) * 0.35);
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(255,255,255,0.52)' : 'rgba(8,9,12,0.5)';
      ctx.lineWidth = 1.6 + hash(frame24 + i) * 2.8;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + len, y);
      ctx.stroke();
    }
  } else if (mode === 'asphalt') {
    const vpX = w * 0.5;
    const vpY = h * 0.58;
    for (let i = 0; i < 24; i++) {
      const a = 0.2 + (i / 24) * 2.75 + (hash(frame24 * 13 + i) - 0.5) * 0.06;
      const r0 = h * (0.22 + hash(frame24 * 7 + i * 5) * 0.14);
      const r1 = h * 0.72;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,0.44)' : 'rgba(8,9,12,0.52)';
      ctx.lineWidth = 1.4 + hash(frame24 + i * 9) * 3.0;
      ctx.beginPath();
      ctx.moveTo(vpX + Math.cos(a) * r0, vpY + Math.sin(a) * r0);
      ctx.lineTo(vpX + Math.cos(a) * r1, vpY + Math.sin(a) * r1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SHARP MANGA IMPACT CALLOUT RIBBONS
// ---------------------------------------------------------------------------
function drawMangaCallout(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topText: string,
  mainText: string,
  side: 'left' | 'right',
  localT: number,
  duration: number,
  accentHex: string
): void {
  const enter = easeOutExpo(localT / 0.18);
  const exit = clamp01((duration - localT) / 0.12);
  const vis = Math.min(enter, exit);
  if (vis <= 0.02) return;

  const isLeft = side === 'left';
  ctx.save();
  ctx.globalAlpha = vis;
  const slideX = (1 - enter) * (isLeft ? -110 : 110);
  ctx.translate(slideX, h * 0.105);
  ctx.rotate(-0.045);

  const boxW = w * 0.62;
  const boxH = h * 0.094;
  const bx = isLeft ? -14 : w - boxW + 14;

  ctx.fillStyle = accentHex;
  ctx.fillRect(bx + (isLeft ? 8 : -8), 8, boxW, boxH);

  ctx.fillStyle = '#07080B';
  ctx.fillRect(bx, 0, boxW, boxH);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(bx, 0, boxW, boxH);

  const tx = isLeft ? bx + 30 : bx + boxW - 30;
  ctx.textAlign = isLeft ? 'left' : 'right';
  ctx.textBaseline = 'top';

  ctx.fillStyle = accentHex;
  ctx.font = `800 ${Math.round(w * 0.028)}px "JetBrains Mono", monospace`;
  ctx.fillText(topText, tx, 14);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(w * 0.072)}px "Archivo", "Oswald", sans-serif`;
  ctx.fillText(mainText, tx, 38);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ACT 6 (14.50s - 18.00s): CLEAN IGNITION TRANSITION INTO ACTUAL POWER PLUS 652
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

function drawMangaProductReveal(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  copy: MangaBatteryCustomCopy
): void {
  const revT = Math.max(0, timeSec - 14.5);
  const accent = copy.accentHex || '#F5D016';
  const snapP = easeOutExpo(revT / 0.42);
  const specP = easeOutCubic((revT - 0.22) / 0.42);
  const ctaP = easeOutCubic((revT - 0.45) / 0.42);

  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.4, w * 0.05, w * 0.5, h * 0.45, h * 0.72);
  bgGrad.addColorStop(0, '#1B1D22');
  bgGrad.addColorStop(0.45, '#0D0E12');
  bgGrad.addColorStop(1, '#060709');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  if (revT < 0.6) {
    ctx.save();
    ctx.globalAlpha = Math.pow(1 - revT / 0.6, 2) * 0.55;
    drawMangaSpeedLines(ctx, w, h, 'radial', Math.floor(timeSec * 24), accent);
    ctx.restore();
  }

  const padX = w * 0.075;

  // Top Brand Lockup
  ctx.save();
  ctx.globalAlpha = snapP;
  ctx.translate(0, (1 - snapP) * -18);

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

  // Real Power Plus 652 Product Studio Card
  const cardX = padX;
  const cardY = h * 0.168;
  const cardW = w - padX * 2;
  const cardH = h * 0.425;

  ctx.save();
  const cardScale = 0.88 + 0.12 * snapP + Math.sin(revT * 1.4) * 0.007;
  ctx.translate(cardX + cardW * 0.5, cardY + cardH * 0.5);
  ctx.scale(cardScale, cardScale);
  ctx.translate(-(cardX + cardW * 0.5), -(cardY + cardH * 0.5));

  ctx.save();
  ctx.shadowColor = 'rgba(245, 208, 22, 0.24)';
  ctx.shadowBlur = 46;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(245, 208, 22, 0.6)';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
  ctx.stroke();

  const prodImg = getBgPlate('product');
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
    const dx = cardX + (cardW - dw) * 0.5;
    const dy = cardY + (cardH - dh) * 0.5;
    ctx.drawImage(prodImg, dx, dy, dw, dh);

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
  ctx.translate(0, (1 - specP) * 22);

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
  ctx.translate(0, (1 - ctaP) * 24);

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

  if (revT < 0.26) {
    const fAlpha = Math.pow(1 - revT / 0.26, 2.1);
    ctx.save();
    ctx.fillStyle = revT < 0.09 ? '#FFFFFF' : accent;
    ctx.globalAlpha = fAlpha * 0.94;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// MAIN STUDY 56 RENDERER — REAL ILLUSTRATED MANGA STREETS + MULTI-ANGLE CHASE CAM
// Camera car drives in front filming backwards as Hilux & Ranger swerve, expose
// left/right/front/rear/90-degree broadside flanks, zoom in/out & drift!
// ---------------------------------------------------------------------------
export function renderMangaBatteryFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: MangaBatteryLayerFlags = DEFAULT_MANGA_BATTERY_LAYERS,
  copy: MangaBatteryCustomCopy = DEFAULT_MANGA_BATTERY_COPY
): void {
  const t = ((timeSec % MANGA_BATTERY_DURATION) + MANGA_BATTERY_DURATION) % MANGA_BATTERY_DURATION;
  const accent = copy.accentHex || '#F5D016';
  const crimson = copy.crimsonHex || '#EF1D2B';

  ctx.save();
  ctx.fillStyle = '#050608';
  ctx.fillRect(0, 0, w, h);

  // ACT 6 (14.50s - 18.00s): Clean Real-Color Power Plus 652 Product Packshot Reveal
  if (t >= 14.5) {
    if (layers.productReveal) {
      drawMangaProductReveal(ctx, w, h, t, copy);
    }
    ctx.restore();
    return;
  }

  const frame24 = Math.floor(t * 24);
  const beatDur = 60 / 132;
  const beatPhase = (t % beatDur) / beatDur;
  const beatKick = Math.pow(Math.max(0, 1 - beatPhase * 4.5), 2);

  let cutLocalT = 0;
  let cutIsRapid = false;
  let invertPop = false;
  let speedMode: 'radial' | 'asphalt' | 'horizontal' | 'intense' = 'asphalt';
  let callout: { top: string; main: string; side: 'left' | 'right'; dur: number } | null = null;

  // =========================================================================
  // ACT 1 (0.00s - 2.47s): CAMERA-CAR REVERSE CHASE — HILUX 4-ANGLE SWERVE & SLIDE!
  // Illustrated Canyon Street (canyonDay) receding behind oncoming Hilux as it
  // swerves Left-3/4 -> Dead-On Zoom-In -> Right-3/4 -> Full 90° Broadside Slide!
  // =========================================================================
  if (t < 2.47) {
    const dur = 2.47;
    const lt = t;
    callout = { top: 'POWER PLUS 652', main: '600 CCA', side: 'left', dur };

    if (lt < 0.78) {
      // 1A: Hilux charges in from right lane showing LEFT FLANK, zooming IN fast!
      const p = clamp01(lt / 0.78);
      cutLocalT = lt;
      const whip = clamp01(1 - lt / 0.13);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'canyonDay',
            travelSpeed: -0.95, // camera car driving ahead filming backwards!
            vpX: 0.5,
            vpY: 0.61,
            panX: lerp(-0.04, 0.04, p),
            panY: 0.0,
            roll: lerp(-0.05, 0.02, p),
            baseZoom: lerp(1.02, 1.18, p),
          },
          beatKick,
          accent,
          crimson
        );
        const carX = lerp(w * 0.72, w * 0.5, easeOutCubic(p));
        const carY = lerp(h * 0.62, h * 0.74, easeOutCubic(p));
        const carScale = lerp(0.56, 1.16, easeOutCubic(p)) + beatKick * 0.03;
        if (layers.driftSmokeAndStreaks) {
          drawDriftSkidMarks(ctx, w, h, w * 0.78, h * 0.62, carX, carY, carScale, p);
        }
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxDrift',
          { x: carX, y: carY, scale: carScale, rot: lerp(-0.07, 0.03, p), skewX: -0.04, wheelRpm: -38 },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          1,
          whip
        );
      }
      speedMode = 'asphalt';
    } else if (lt < 1.24) {
      // 1B: Hilux whips straight HEAD-ON right up to the camera bumper (ZOOM IN -> ZOOM OUT!)
      const st = lt - 0.78;
      const p = clamp01(st / 0.46);
      cutLocalT = st;
      const whip = clamp01(1 - st / 0.11);
      // Zoom rushes IN tight to 1.44x then pulls back to 0.96x!
      const zoomBell = Math.sin(p * Math.PI);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'canyonDay',
            travelSpeed: -1.35,
            vpX: 0.5,
            vpY: 0.61,
            panX: Math.sin(p * Math.PI) * -0.05,
            panY: -0.02,
            roll: lerp(0.035, -0.04, p),
            baseZoom: 1.06 + zoomBell * 0.24,
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxHeadon',
          {
            x: lerp(w * 0.5, w * 0.46, p),
            y: lerp(h * 0.72, h * 0.7, p),
            scale: 0.96 + zoomBell * 0.52 + beatKick * 0.04,
            rot: lerp(0.04, -0.045, p),
            wheelRpm: 48,
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          0,
          whip
        );
      }
      speedMode = 'radial';
    } else if (lt < 1.88) {
      // 1C: Swerves HARD into opposite lane exposing RIGHT FLANK (flipped 3/4 drift!)
      const st = lt - 1.24;
      const p = clamp01(st / 0.64);
      cutLocalT = st;
      const whip = clamp01(1 - st / 0.12);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'canyonDay',
            travelSpeed: -1.1,
            vpX: 0.5,
            vpY: 0.61,
            panX: lerp(0.06, -0.07, p),
            panY: 0.0,
            roll: lerp(-0.04, 0.055, p),
            baseZoom: lerp(1.16, 1.02, p),
          },
          beatKick,
          accent,
          crimson
        );
        const carX = lerp(w * 0.34, w * 0.66, easeOutCubic(p));
        const carY = lerp(h * 0.72, h * 0.75, p);
        const carScale = lerp(0.92, 1.18, p);
        if (layers.driftSmokeAndStreaks) {
          drawDriftSkidMarks(ctx, w, h, w * 0.28, h * 0.65, carX, carY, carScale, p);
        }
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxDrift',
          {
            x: carX,
            y: carY,
            scale: carScale,
            rot: lerp(0.06, -0.05, p),
            skewX: 0.055,
            wheelRpm: 44,
            flipX: true, // EXPOSES THE OPPOSITE SIDE OF THE HILUX!
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          -1,
          whip
        );
      }
      speedMode = 'asphalt';
    } else {
      // 1D: Kicks ALL THE WAY 90° BROADSIDE SLIDE across camera lens!
      const st = lt - 1.88;
      const p = clamp01(st / 0.59);
      cutLocalT = st;
      const whip = clamp01(1 - st / 0.12);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'canyonDay',
            travelSpeed: -1.25,
            vpX: 0.5,
            vpY: 0.61,
            panX: lerp(-0.08, 0.08, p),
            panY: 0.01,
            roll: lerp(0.05, -0.04, p),
            baseZoom: lerp(1.04, 1.24, p),
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxSide', // FULL 90-DEGREE SIDE PROFILE SLIDING BROADSIDE!
          {
            x: lerp(w * 0.76, w * 0.28, easeInOutQuad(p)),
            y: lerp(h * 0.73, h * 0.76, p),
            scale: lerp(1.12, 1.3, p) + beatKick * 0.03,
            rot: lerp(-0.03, 0.04, p),
            skewX: -0.08,
            wheelRpm: -50,
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          1,
          whip
        );
      }
      speedMode = 'horizontal';
    }
  }

  // =========================================================================
  // ACT 2 (2.47s - 5.30s): FORD RANGER WET-NEON MULTI-ANGLE STREET ACTION!
  // Illustrated Selective Yellow/Cyan Neon Street (neonStreet) zooming & panning!
  // =========================================================================
  else if (t < 3.3) {
    // 2A: Low Bumper Chase-Cam (`rangerChase`) charging & swerving under yellow/cyan neon!
    const dur = 0.83;
    const lt = t - 2.47;
    cutLocalT = lt;
    const p = clamp01(lt / dur);
    const whip = clamp01(1 - lt / 0.12);
    if (layers.mangaPlates) {
      drawIllustratedMangaStreetBg(
        ctx,
        w,
        h,
        t,
        {
          plate: 'neonStreet',
          travelSpeed: -1.15,
          vpX: 0.5,
          vpY: 0.64,
          panX: lerp(-0.14, 0.1, easeInOutQuad(p)),
          panY: 0.0,
          roll: lerp(-0.03, 0.04, p),
          baseZoom: lerp(1.04, 1.26, p),
        },
        beatKick,
        accent,
        crimson
      );
      drawDrivingCarSprite(
        ctx,
        w,
        h,
        'rangerChase',
        {
          x: lerp(w * 0.68, w * 0.42, easeOutCubic(p)),
          y: lerp(h * 0.72, h * 0.77, p),
          scale: lerp(0.84, 1.26, easeOutCubic(p)) + beatKick * 0.035,
          rot: lerp(-0.04, 0.03, p),
          wheelRpm: -48,
        },
        t,
        beatKick,
        accent,
        crimson,
        layers.electricArcsAndGlow,
        layers.driftSmokeAndStreaks,
        1,
        whip
      );
    }
    speedMode = 'asphalt';
  } else if (t < 4.03) {
    // 2B: Tight Zoom-In Wheel & Side Fender Macro (`rangerSide` at 1.65x!)
    const dur = 0.73;
    const lt = t - 3.3;
    cutLocalT = lt;
    const p = clamp01(lt / dur);
    const whip = clamp01(1 - lt / 0.11);
    if (layers.mangaPlates) {
      drawIllustratedMangaStreetBg(
        ctx,
        w,
        h,
        t,
        {
          plate: 'neonStreet',
          travelSpeed: 1.45,
          vpX: 0.5,
          vpY: 0.64,
          panX: lerp(0.18, -0.18, p),
          panY: 0.04,
          roll: lerp(0.03, -0.025, p),
          baseZoom: lerp(1.38, 1.22, p),
        },
        beatKick,
        accent,
        crimson
      );
      drawDrivingCarSprite(
        ctx,
        w,
        h,
        'rangerSide',
        {
          x: lerp(w * 0.36, w * 0.58, easeInOutQuad(p)),
          y: h * 0.7 + Math.sin(lt * 26) * 8,
          scale: lerp(1.68, 1.5, p) + beatKick * 0.04,
          rot: lerp(-0.025, 0.02, p),
          wheelRpm: -60,
        },
        t,
        beatKick,
        accent,
        crimson,
        layers.electricArcsAndGlow,
        layers.driftSmokeAndStreaks,
        -1,
        whip
      );
    }
    speedMode = 'horizontal';
    callout = { top: 'FORD RANGER · DIESEL', main: '70AH', side: 'right', dur };
  } else if (t < 5.3) {
    // 2C: Camera ZOOMS OUT WIDE then whips Ranger to OPPOSITE SIDE (`rangerChase` flipped!)
    const dur = 1.27;
    const lt = t - 4.03;
    const split = 0.62;
    if (lt < split) {
      const p = clamp01(lt / split);
      cutLocalT = lt;
      const whip = clamp01(1 - lt / 0.11);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'neonStreet',
            travelSpeed: -1.1,
            vpX: 0.5,
            vpY: 0.64,
            panX: lerp(-0.14, 0.14, p),
            panY: 0.0,
            roll: lerp(-0.03, 0.03, p),
            baseZoom: lerp(1.26, 1.02, p), // CAMERA ZOOMS OUT!
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'rangerChase',
          {
            x: lerp(w * 0.34, w * 0.66, easeOutCubic(p)),
            y: lerp(h * 0.76, h * 0.7, p),
            scale: lerp(1.24, 0.82, p), // ZOOM OUT WIDE!
            rot: lerp(0.04, -0.04, p),
            wheelRpm: 50,
            flipX: true, // EXPOSES OPPOSITE FRONT-LEFT ANGLE!
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          -1,
          whip
        );
      }
      speedMode = 'asphalt';
    } else {
      const st = lt - split;
      const p = clamp01(st / (dur - split));
      cutLocalT = st;
      const whip = clamp01(1 - st / 0.11);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'neonStreet',
            travelSpeed: 1.5,
            vpX: 0.5,
            vpY: 0.64,
            panX: lerp(-0.16, 0.16, p),
            panY: 0.0,
            roll: lerp(0.03, -0.035, p),
            baseZoom: lerp(1.04, 1.24, p), // ROCKET ZOOM BACK IN!
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'rangerSide',
          {
            x: lerp(w * 0.22, w * 0.78, easeInOutQuad(p)),
            y: lerp(h * 0.72, h * 0.77, p),
            scale: lerp(0.94, 1.28, p) + beatKick * 0.03,
            rot: lerp(-0.02, 0.025, p),
            wheelRpm: 54,
            flipX: true,
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          1,
          whip
        );
      }
      speedMode = 'horizontal';
    }
  }

  // =========================================================================
  // ACT 3A (5.30s - 7.17s): MIDNIGHT ALLEY CAMERA-CAR REVERSE CHASE!
  // Illustrated Sin City Midnight Boulevard (`nightChase`) receding as Hilux
  // charges from far away -> swerves exposing flank -> zooms straight into lens!
  // =========================================================================
  else if (t < 7.17) {
    const dur = 1.87;
    const lt = t - 5.3;
    callout = { top: 'TOYOTA HILUX · PETROL', main: 'COLD CRANK', side: 'left', dur };

    if (lt < 0.72) {
      // Far away down the wet midnight alley -> charging straight at camera car!
      const p = clamp01(lt / 0.72);
      cutLocalT = lt;
      const whip = clamp01(1 - lt / 0.12);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'nightChase',
            travelSpeed: -1.1,
            vpX: 0.5,
            vpY: 0.6,
            panX: Math.sin(p * Math.PI) * 0.04,
            panY: 0.0,
            roll: Math.sin(p * Math.PI) * 0.035,
            baseZoom: lerp(1.02, 1.18, p),
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxHeadon',
          {
            x: w * 0.5 + Math.sin(p * Math.PI) * w * 0.08,
            y: lerp(h * 0.62, h * 0.72, easeInQuad(p)),
            scale: lerp(0.32, 0.94, easeInQuad(p)) + beatKick * 0.03,
            rot: Math.sin(p * Math.PI) * 0.04,
            wheelRpm: 46,
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          0,
          whip
        );
      }
      speedMode = 'radial';
    } else if (lt < 1.28) {
      // Hard swerve across midnight boulevard exposing Hilux side flank + smoke!
      const st = lt - 0.72;
      const p = clamp01(st / 0.56);
      cutLocalT = st;
      const whip = clamp01(1 - st / 0.11);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'nightChase',
            travelSpeed: -1.25,
            vpX: 0.5,
            vpY: 0.6,
            panX: lerp(-0.07, 0.07, p),
            panY: 0.0,
            roll: lerp(-0.05, 0.045, p),
            baseZoom: lerp(1.16, 1.06, p),
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxDrift',
          {
            x: lerp(w * 0.66, w * 0.34, easeOutCubic(p)),
            y: lerp(h * 0.72, h * 0.75, p),
            scale: lerp(0.96, 1.24, p) + beatKick * 0.03,
            rot: lerp(-0.06, 0.05, p),
            skewX: -0.05,
            wheelRpm: -48,
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          1,
          whip
        );
      }
      speedMode = 'asphalt';
    } else {
      // Whips back DEAD-ON charging right up to the lens (HUGE ZOOM IN!)
      const st = lt - 1.28;
      const p = clamp01(st / 0.59);
      cutLocalT = st;
      const whip = clamp01(1 - st / 0.11);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'nightChase',
            travelSpeed: -1.5,
            vpX: 0.5,
            vpY: 0.6,
            panX: Math.sin(p * Math.PI * 2) * 0.03,
            panY: -0.02,
            roll: lerp(0.04, -0.04, p),
            baseZoom: lerp(1.06, 1.34, easeInQuad(p)),
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxHeadon',
          {
            x: w * 0.5 + Math.cos(p * Math.PI) * w * 0.05,
            y: lerp(h * 0.71, h * 0.76, p),
            scale: lerp(0.92, 1.54, easeInQuad(p)) + beatKick * 0.045,
            rot: lerp(0.04, -0.03, p),
            wheelRpm: 58,
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          0,
          whip
        );
      }
      speedMode = 'radial';
    }
  }

  // =========================================================================
  // ACT 3B (7.17s - 9.73s): CRIMSON TAILLIGHT MIDNIGHT REAR CHASE S-CURVE!
  // Illustrated Midnight Boulevard rushing FORWARD as Hilux fishtails LEFT
  // (exposing rear-left flank), then whips RIGHT (exposing rear-right flank!)
  // =========================================================================
  else if (t < 9.73) {
    const dur = 2.56;
    const lt = t - 7.17;
    callout = { top: 'STANDARD AUTOMOTIVE', main: 'NEVER STALL', side: 'right', dur };

    if (lt < 1.24) {
      // Rear-left fishtail drift away down wet boulevard (ZOOM OUT -> chase!)
      const p = clamp01(lt / 1.24);
      cutLocalT = lt;
      const whip = clamp01(1 - lt / 0.13);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'nightChase',
            travelSpeed: 1.25, // rushing forward chasing the Hilux!
            vpX: 0.5,
            vpY: 0.6,
            panX: lerp(0.05, -0.07, easeInOutQuad(p)),
            panY: 0.0,
            roll: lerp(-0.04, 0.05, p),
            baseZoom: lerp(1.16, 1.02, p),
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxRear',
          {
            x: lerp(w * 0.58, w * 0.36, easeInOutQuad(p)),
            y: lerp(h * 0.74, h * 0.68, p),
            scale: lerp(1.16, 0.84, p) + beatKick * 0.03,
            rot: lerp(-0.05, 0.06, p),
            skewX: lerp(-0.04, 0.06, p),
            wheelRpm: 46,
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          1,
          whip
        );
      }
      speedMode = 'asphalt';
    } else {
      // Snaps across lane exposing OPPOSITE REAR-RIGHT FLANK & surges back in!
      const st = lt - 1.24;
      const p = clamp01(st / (dur - 1.24));
      cutLocalT = st;
      const whip = clamp01(1 - st / 0.12);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          {
            plate: 'nightChase',
            travelSpeed: 1.4,
            vpX: 0.5,
            vpY: 0.6,
            panX: lerp(-0.07, 0.07, easeInOutQuad(p)),
            panY: 0.0,
            roll: lerp(0.05, -0.045, p),
            baseZoom: lerp(1.02, 1.22, p),
          },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxRear',
          {
            x: lerp(w * 0.36, w * 0.62, easeInOutQuad(p)),
            y: lerp(h * 0.68, h * 0.74, p),
            scale: lerp(0.84, 1.18, p) + beatKick * 0.035,
            rot: lerp(0.06, -0.055, p),
            skewX: lerp(0.05, -0.05, p),
            wheelRpm: -50,
            flipX: true, // EXPOSES OPPOSITE REAR-RIGHT SIDE!
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          -1,
          whip
        );
      }
      speedMode = 'asphalt';
    }
  }

  // =========================================================================
  // ACT 4 (9.73s - 12.53s): UNDER-BONNET POWER PLUS 652 600 CCA VOLTAGE SURGE
  // =========================================================================
  else if (t < 12.53) {
    const dur = 2.8;
    const lt = t - 9.73;
    cutLocalT = lt;
    if (layers.mangaPlates) {
      drawBatteryBayScene(
        ctx,
        w,
        h,
        lt,
        dur,
        beatKick,
        frame24,
        accent,
        layers.electricArcsAndGlow,
        false
      );
    }
    speedMode = 'radial';
    callout = { top: '24 MONTHS WARRANTY', main: 'SKU 652', side: 'left', dur };
  }

  // =========================================================================
  // ACT 5 (12.53s - 14.50s): ULTRA-FAST 360° MULTI-ANGLE BARRAGE & WHITE-OUTLINE CLIMAX!
  // =========================================================================
  else {
    cutIsRapid = true;
    speedMode = 'intense';

    if (t < 12.88) {
      // 5.1: White-outlined Ford Ranger drifting hard over darkened midnight manga street!
      const lt = t - 12.53;
      cutLocalT = lt;
      const p = clamp01(lt / 0.35);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          { plate: 'nightChase', travelSpeed: 2.1, vpX: 0.5, vpY: 0.6, panX: lerp(-0.06, 0.06, p), panY: 0, roll: -0.05, baseZoom: 1.12, darken: 0.72 },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'outlineClimax',
          { x: lerp(w * 0.36, w * 0.6, p), y: h * 0.72, scale: lerp(0.95, 1.18, p), rot: lerp(-0.06, 0.04, p), wheelRpm: 56 },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          -1,
          0.45
        );
      }
    } else if (t < 13.14) {
      // 5.2: Sparking 652 terminals macro + 1-frame invert strobe!
      const lt = t - 12.88;
      cutLocalT = lt;
      invertPop = lt < 0.045;
      if (layers.mangaPlates) {
        drawBatteryBayScene(ctx, w, h, lt, 0.26, beatKick, frame24, accent, layers.electricArcsAndGlow, true);
      }
    } else if (t < 13.4) {
      // 5.3: Low-angle Ranger Chase-Cam zooming straight at lens!
      const lt = t - 13.14;
      cutLocalT = lt;
      const p = clamp01(lt / 0.26);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          { plate: 'neonStreet', travelSpeed: -1.8, vpX: 0.5, vpY: 0.64, panX: 0.04, panY: 0, roll: 0.04, baseZoom: lerp(1.08, 1.32, p) },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'rangerChase',
          { x: lerp(w * 0.56, w * 0.44, p), y: h * 0.74, scale: lerp(0.94, 1.36, p), rot: lerp(-0.04, 0.04, p), wheelRpm: -60 },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          0,
          0.55
        );
      }
    } else if (t < 13.66) {
      // 5.4: Full 90° Hilux broadside slide across canyon + 1-frame invert pop!
      const lt = t - 13.4;
      cutLocalT = lt;
      invertPop = lt < 0.04;
      const p = clamp01(lt / 0.26);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          { plate: 'canyonDay', travelSpeed: -1.8, vpX: 0.5, vpY: 0.61, panX: lerp(-0.08, 0.08, p), panY: 0, roll: -0.04, baseZoom: 1.15 },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxSide',
          { x: lerp(w * 0.3, w * 0.72, p), y: h * 0.74, scale: lerp(1.12, 1.32, p), rot: 0.03, wheelRpm: 62, flipX: true },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          1,
          0.55
        );
      }
    } else if (t < 13.92) {
      // 5.5: Hilux Head-On roaring headlights right in your face!
      const lt = t - 13.66;
      cutLocalT = lt;
      const p = clamp01(lt / 0.26);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          { plate: 'nightChase', travelSpeed: -2.0, vpX: 0.5, vpY: 0.6, panX: 0, panY: 0, roll: 0.05, baseZoom: lerp(1.1, 1.38, p) },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'hiluxHeadon',
          { x: w * 0.5, y: h * 0.74, scale: lerp(1.0, 1.48, p), rot: lerp(-0.04, 0.04, p), wheelRpm: 64 },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          0,
          0.6
        );
      }
    } else {
      // 5.6 (13.92s - 14.50s): WHITE-OUTLINE RANGER OPPOSITE-FLANK CLIMAX + LIGHTNING!
      const dur = 0.58;
      const lt = t - 13.92;
      cutLocalT = lt;
      const p = clamp01(lt / dur);
      if (layers.mangaPlates) {
        drawIllustratedMangaStreetBg(
          ctx,
          w,
          h,
          t,
          { plate: 'nightChase', travelSpeed: 2.3, vpX: 0.5, vpY: 0.6, panX: lerp(0.06, -0.06, p), panY: 0, roll: lerp(-0.04, 0.055, p), baseZoom: lerp(1.06, 1.38, p), darken: 0.76 },
          beatKick,
          accent,
          crimson
        );
        drawDrivingCarSprite(
          ctx,
          w,
          h,
          'outlineClimax',
          {
            x: lerp(w * 0.62, w * 0.44, easeOutCubic(p)),
            y: lerp(h * 0.69, h * 0.76, easeInQuad(p)),
            scale: lerp(0.88, 1.42, easeInQuad(p)),
            rot: lerp(-0.05, 0.055, p),
            skewX: lerp(-0.05, 0.05, p),
            wheelRpm: -64,
            flipX: true,
          },
          t,
          beatKick,
          accent,
          crimson,
          layers.electricArcsAndGlow,
          layers.driftSmokeAndStreaks,
          0,
          0.45 + p * 0.4
        );
      }
      if (layers.electricArcsAndGlow) {
        drawLightningBolt(ctx, w * 0.12, h * 0.44, w * 0.88, h * 0.64, frame24 * 53, accent, 9);
      }
      callout = { top: copy.priceText, main: 'POWER+', side: 'right', dur };
    }
  }

  // Optional 1-frame negative invert strobe pop on rapid barrage hits
  if (invertPop) {
    ctx.save();
    ctx.globalCompositeOperation = 'difference';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Live 24fps Manga Speed-Lines
  if (layers.speedLines) {
    drawMangaSpeedLines(ctx, w, h, speedMode, frame24, accent);
  }

  // Sharp Slanted Manga Action Callout Ribbons
  if (layers.mangaCallouts && callout) {
    drawMangaCallout(
      ctx,
      w,
      h,
      callout.top,
      callout.main,
      callout.side,
      cutLocalT,
      callout.dur,
      accent
    );
  }

  // Cut-impact white rim flash on hard beat cuts
  if (cutLocalT < 0.05 && t > 0.1) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = (1 - cutLocalT / 0.05) * (cutIsRapid ? 0.5 : 0.22);
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Blinding manga white-to-yellow surge flash right into Act 6 real product reveal!
  if (t >= 14.32) {
    const fP = clamp01((t - 14.32) / 0.18);
    ctx.save();
    ctx.fillStyle = fP > 0.55 ? '#FFFFFF' : accent;
    ctx.globalAlpha = fP * fP;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Subtle sumi-ink comic panel vignette
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.34, w * 0.5, h * 0.5, h * 0.74);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.44)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}
