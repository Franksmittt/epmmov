import {
  DEFAULT_FUEL_COVERT_COPY,
  DEFAULT_FUEL_COVERT_LAYERS,
  FUEL_COVERT_ANGLED_IMG_URL,
  FUEL_COVERT_DURATION,
  FUEL_COVERT_FRONT_IMG_URL,
  FuelCovertCustomCopy,
  FuelCovertImages,
  FuelCovertLayerFlags,
} from './fuelCovertTimeline';

/**
 * Study 37: Fuel Off-Road COVERT D694 — Two-Scene Editorial Mag Drop + Half-Moon Macro Showcase
 *
 * 100% REAL STUDIO PHOTOGRAPHY + PIXEL-EXACT 1024px HD FULL-FRONT MASTER:
 *   Scene 1 (0.00–5.65s):
 *     - Pure architectural gallery white canvas (#FFFFFF)
 *     - Giant 90°-rotated silver-grey D694 spine watermark
 *     - Left 3/4 deep-dish mag drops from the top with weighty inertia & dynamic grounded contact shadow
 *     - Right 1024px HD straight-front mag rises from the bottom rolling smoothly into upright lock
 *     - Rotated FUEL + COVERT SERIES / BY FUEL OFF-ROAD WHEELS typography locks along the flanks
 *   Scene 2 (5.65–13.50s):
 *     - Left 3/4 mag drops cleanly down off the bottom of the frame & Scene 1 typography wipes away
 *     - Right HD straight-front mag NEVER leaves: seamlessly zooms all the way up until its outer
 *       beadlock ring literally kisses the top AND bottom of the 9:16 frame while gliding half-way
 *       past the right border — leaving a colossal, razor-sharp HALF-MOON arc that slowly spins so
 *       every beadlock pocket, hex bolt, debossed FUEL mark, spoke bevel, chrome lug nut, silver F
 *       center cap, and 5:30 valve stem glides past in macro detail!
 */

const FONT_DISPLAY = '"Archivo", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const FONT_SANS = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutQuint(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 5);
}

function easeOutExpo(t: number): number {
  const c = clamp01(t);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function easeInCubic(t: number): number {
  const c = clamp01(t);
  return c * c * c;
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeInOutQuint(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 16 * c * c * c * c * c : 1 - Math.pow(-2 * c + 2, 5) / 2;
}

interface ProcessedWheelSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  contactBottomFrac: number;
  contactCenterXFrac: number;
}

/**
 * Cleanly extracts the tilted 3/4 matte-black Fuel Covert D694 wheel from its white studio BG
 * and baked exterior floor shadow via 4-connected border BFS flood-fill + anti-aliased edge feather.
 */
function buildCleanAngledWheelSprite(img: HTMLImageElement): ProcessedWheelSprite {
  const maxDim = 900;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.max(64, Math.round(img.naturalWidth * scale));
  const H = Math.max(64, Math.round(img.naturalHeight * scale));

  const work = document.createElement('canvas');
  work.width = W;
  work.height = H;
  const wCtx = work.getContext('2d')!;
  wCtx.imageSmoothingEnabled = true;
  wCtx.imageSmoothingQuality = 'high';
  wCtx.drawImage(img, 0, 0, W, H);

  const imgData = wCtx.getImageData(0, 0, W, H);
  const d = imgData.data;

  let borderTrans = 0;
  for (let x = 0; x < W; x++) {
    if (d[x * 4 + 3] < 32) borderTrans++;
    if (d[((H - 1) * W + x) * 4 + 3] < 32) borderTrans++;
  }
  const hasTransparentBg = borderTrans > W * 1.1;

  if (!hasTransparentBg) {
    const lum = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const p = i * 4;
      lum[i] = Math.round(0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]);
    }

    const THRESH = 166;
    const isBg = new Uint8Array(W * H);
    const queue = new Int32Array(W * H);
    let head = 0;
    let tail = 0;

    const push = (idx: number) => {
      if (!isBg[idx] && lum[idx] >= THRESH) {
        isBg[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < W; x++) {
      push(x);
      push((H - 1) * W + x);
    }
    for (let y = 0; y < H; y++) {
      push(y * W);
      push(y * W + (W - 1));
    }

    while (head < tail) {
      const cur = queue[head++];
      const x = cur % W;
      const y = (cur - x) / W;
      if (x > 0) push(cur - 1);
      if (x < W - 1) push(cur + 1);
      if (y > 0) push(cur - W);
      if (y < H - 1) push(cur + W);
    }

    const alpha = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      alpha[i] = isBg[i] ? 0 : 255;
    }

    const smoothAlpha = new Uint8Array(alpha);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (alpha[i] === 255) {
          let bgNeighbors = 0;
          if (isBg[i - 1]) bgNeighbors++;
          if (isBg[i + 1]) bgNeighbors++;
          if (isBg[i - W]) bgNeighbors++;
          if (isBg[i + W]) bgNeighbors++;
          if (isBg[i - W - 1]) bgNeighbors++;
          if (isBg[i - W + 1]) bgNeighbors++;
          if (isBg[i + W - 1]) bgNeighbors++;
          if (isBg[i + W + 1]) bgNeighbors++;

          if (bgNeighbors > 0) {
            const l = lum[i];
            const lumFade = l > 125 ? clamp01((THRESH - l) / (THRESH - 125)) : 1;
            const edgeCoverage = clamp01(1 - bgNeighbors * 0.09);
            smoothAlpha[i] = Math.round(255 * Math.min(lumFade, edgeCoverage));
            const p = i * 4;
            if (l > 115) {
              d[p] = Math.round(d[p] * 0.72);
              d[p + 1] = Math.round(d[p + 1] * 0.72);
              d[p + 2] = Math.round(d[p + 2] * 0.74);
            }
          }
        }
      }
    }

    for (let i = 0; i < W * H; i++) {
      d[i * 4 + 3] = smoothAlpha[i];
    }
    wCtx.putImageData(imgData, 0, 0);
  }

  const cropped = wCtx.getImageData(0, 0, W, H).data;
  let minX = W;
  let maxX = 0;
  let minY = H;
  let maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (cropped[(y * W + x) * 4 + 3] > 32) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX + 12 || maxY <= minY + 12) {
    minX = 0;
    maxX = W - 1;
    minY = 0;
    maxY = H - 1;
  }

  const bottomBandTop = maxY - Math.max(4, Math.round((maxY - minY) * 0.035));
  let sumX = 0;
  let countX = 0;
  for (let y = bottomBandTop; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (cropped[(y * W + x) * 4 + 3] > 80) {
        sumX += x;
        countX++;
      }
    }
  }
  const contactX = countX > 0 ? sumX / countX : (minX + maxX) * 0.5;

  const pad = 4;
  const cw = maxX - minX + 1 + pad * 2;
  const ch = maxY - minY + 1 + pad * 2;
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const oCtx = out.getContext('2d')!;
  oCtx.drawImage(
    work,
    minX,
    minY,
    maxX - minX + 1,
    maxY - minY + 1,
    pad,
    pad,
    cw - pad * 2,
    ch - pad * 2,
  );

  return {
    canvas: out,
    width: cw,
    height: ch,
    contactBottomFrac: (ch - pad) / ch,
    contactCenterXFrac: (contactX - minX + pad) / cw,
  };
}

/**
 * Prepares the full-resolution 1024×1024 straight-front Fuel Covert D694 wheel master
 * (or any custom front wheel photo uploaded by the user):
 *   - Tight-crops to exact circular outer rim bounds at full 1024×1024 native sharpness
 *     so the giant full-height Half-Moon macro zoom looks razor-crisp!
 *   - Cleanly strips pure white studio background outside the rim AND inside the 20 spoke
 *     windows (r = 0.38..0.742) with smooth anti-aliased edges, while keeping the center cap
 *     silver "F" logo (r < 0.12), 6 gleaming chrome lug nuts (0.24..0.34), and chrome valve
 *     stem 100% SOLID!
 */
function buildCleanFrontWheelSprite(
  img: HTMLImageElement,
  isDefaultFuelCovert: boolean,
): ProcessedWheelSprite {
  const SIZE = 1024;
  const pSize = 256;
  const probe = document.createElement('canvas');
  probe.width = pSize;
  probe.height = pSize;
  const pCtx = probe.getContext('2d')!;
  pCtx.drawImage(img, 0, 0, pSize, pSize);
  const pData = pCtx.getImageData(0, 0, pSize, pSize).data;

  let transparentCount = 0;
  for (let i = 3; i < pData.length; i += 4) {
    if (pData[i] < 220) transparentCount++;
  }
  const hasRealAlpha = transparentCount > pSize * pSize * 0.08;

  let minX = pSize;
  let maxX = 0;
  let minY = pSize;
  let maxY = 0;
  for (let y = 0; y < pSize; y++) {
    for (let x = 0; x < pSize; x++) {
      const idx = (y * pSize + x) * 4;
      const lum = 0.299 * pData[idx] + 0.587 * pData[idx + 1] + 0.114 * pData[idx + 2];
      const a = pData[idx + 3];
      const isBg = hasRealAlpha ? a < 28 : lum > 236;
      if (!isBg) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX + 16 || maxY <= minY + 16) {
    minX = 0;
    maxX = pSize - 1;
    minY = 0;
    maxY = pSize - 1;
  }

  const sx = (minX / pSize) * img.naturalWidth;
  const sy = (minY / pSize) * img.naturalHeight;
  const sw = ((maxX - minX + 1) / pSize) * img.naturalWidth;
  const sh = ((maxY - minY + 1) / pSize) * img.naturalHeight;

  const out = document.createElement('canvas');
  out.width = SIZE;
  out.height = SIZE;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const pad = 4;
  ctx.drawImage(img, sx, sy, sw, sh, pad, pad, SIZE - pad * 2, SIZE - pad * 2);

  const imgData = ctx.getImageData(0, 0, SIZE, SIZE);
  const d = imgData.data;
  const half = SIZE * 0.5;
  const maxR = half - pad;
  const invR = 1 / maxR;

  // If the image is a JPG on pure white (like our 1024px HD Fuel Covert master), run
  // clean exterior + spoke-window white extraction with smooth anti-aliased edge feathering
  if (!hasRealAlpha) {
    const lum = new Uint8Array(SIZE * SIZE);
    for (let i = 0; i < SIZE * SIZE; i++) {
      const p = i * 4;
      lum[i] = Math.round(0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]);
    }

    // Exterior BFS flood-fill removes corners outside the outer circular rim cleanly
    const extBg = new Uint8Array(SIZE * SIZE);
    const queue = new Int32Array(SIZE * SIZE);
    let head = 0;
    let tail = 0;
    const pushExt = (idx: number) => {
      if (!extBg[idx] && lum[idx] >= 220) {
        extBg[idx] = 1;
        queue[tail++] = idx;
      }
    };
    for (let x = 0; x < SIZE; x++) {
      pushExt(x);
      pushExt((SIZE - 1) * SIZE + x);
    }
    for (let y = 0; y < SIZE; y++) {
      pushExt(y * SIZE);
      pushExt(y * SIZE + (SIZE - 1));
    }
    while (head < tail) {
      const cur = queue[head++];
      const x = cur % SIZE;
      const y = (cur - x) / SIZE;
      if (x > 0) pushExt(cur - 1);
      if (x < SIZE - 1) pushExt(cur + 1);
      if (y > 0) pushExt(cur - SIZE);
      if (y < SIZE - 1) pushExt(cur + SIZE);
    }

    for (let y = 0; y < SIZE; y++) {
      const dy = y - half;
      for (let x = 0; x < SIZE; x++) {
        const dx = x - half;
        const rNorm = Math.hypot(dx, dy) * invR;
        const i = y * SIZE + x;
        const idx = i * 4;
        const R = d[idx];
        const G = d[idx + 1];
        const B = d[idx + 2];
        const L = lum[i];
        const sat = Math.max(R, G, B) - Math.min(R, G, B);

        if (extBg[i] || rNorm > 1.002) {
          d[idx + 3] = 0;
        } else if (rNorm > 0.992) {
          // Smooth 3-pixel circular rim anti-aliasing
          const fade = clamp01((1.002 - rNorm) / 0.01);
          const lumFade = L > 175 ? clamp01((235 - L) / 60) : 1;
          d[idx + 3] = Math.round(255 * Math.min(fade, lumFade));
        } else if (rNorm > 0.382 && rNorm < 0.742 && L > 205 && sat < 24) {
          // Smooth anti-aliased transparency inside the 20 spoke windows!
          const a = Math.round(255 * clamp01((242 - L) / 37));
          d[idx + 3] = a;
          // Defringe tiny white edge pixels so spokes look razor-clean even in Dark Studio Mode
          if (a < 235 && a > 0) {
            d[idx] = Math.round(R * 0.45);
            d[idx + 1] = Math.round(G * 0.45);
            d[idx + 2] = Math.round(B * 0.48);
          }
        } else {
          // 100% solid hub, silver F-shield center cap, 6 chrome lug nuts, beadlock ring & valve stem
          d[idx + 3] = 255;
        }
      }
    }
  } else if (isDefaultFuelCovert) {
    // If an alpha PNG is used, ensure center cap & 6 chrome lug reflections stay 100% solid
    for (let y = 0; y < SIZE; y++) {
      const dy = y - half;
      for (let x = 0; x < SIZE; x++) {
        const dx = x - half;
        const rNorm = Math.hypot(dx, dy) * invR;
        const idx = (y * SIZE + x) * 4;
        if (rNorm < 0.115 && d[idx + 3] < 252) {
          const blend = d[idx + 3] / 255;
          d[idx] = Math.round(d[idx] * blend + 238 * (1 - blend));
          d[idx + 1] = Math.round(d[idx + 1] * blend + 242 * (1 - blend));
          d[idx + 2] = Math.round(d[idx + 2] * blend + 247 * (1 - blend));
          d[idx + 3] = 255;
        } else if (rNorm >= 0.24 && rNorm <= 0.335 && d[idx + 3] < 252) {
          const blend = d[idx + 3] / 255;
          d[idx] = Math.round(d[idx] * blend + 244 * (1 - blend));
          d[idx + 1] = Math.round(d[idx + 1] * blend + 247 * (1 - blend));
          d[idx + 2] = Math.round(d[idx + 2] * blend + 252 * (1 - blend));
          d[idx + 3] = 255;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  return {
    canvas: out,
    width: SIZE,
    height: SIZE,
    contactBottomFrac: (SIZE - pad) / SIZE,
    contactCenterXFrac: 0.5,
  };
}

class FuelCovertAssetCache {
  private defaultAngledSprite: ProcessedWheelSprite | null = null;
  private defaultFrontSprite: ProcessedWheelSprite | null = null;

  private customAngledSrc = '';
  private customAngledSprite: ProcessedWheelSprite | null = null;

  private customFrontSrc = '';
  private customFrontSprite: ProcessedWheelSprite | null = null;

  constructor() {
    const imgLeft = new Image();
    imgLeft.crossOrigin = 'anonymous';
    imgLeft.onload = () => {
      this.defaultAngledSprite = buildCleanAngledWheelSprite(imgLeft);
    };
    imgLeft.src = FUEL_COVERT_ANGLED_IMG_URL;

    const imgRight = new Image();
    imgRight.crossOrigin = 'anonymous';
    imgRight.onload = () => {
      this.defaultFrontSprite = buildCleanFrontWheelSprite(imgRight, true);
    };
    imgRight.src = FUEL_COVERT_FRONT_IMG_URL;
  }

  public getSprites(customImages?: FuelCovertImages): {
    left: ProcessedWheelSprite | null;
    right: ProcessedWheelSprite | null;
  } {
    let left = this.defaultAngledSprite;
    const customLeft = customImages?.leftAngled ?? null;
    if (customLeft && customLeft.naturalWidth > 0) {
      if (customLeft.src !== this.customAngledSrc) {
        this.customAngledSrc = customLeft.src;
        this.customAngledSprite = buildCleanAngledWheelSprite(customLeft);
      }
      left = this.customAngledSprite;
    }

    let right = this.defaultFrontSprite;
    const customRight = customImages?.rightFront ?? null;
    if (customRight && customRight.naturalWidth > 0) {
      if (customRight.src !== this.customFrontSrc) {
        this.customFrontSrc = customRight.src;
        this.customFrontSprite = buildCleanFrontWheelSprite(customRight, false);
      }
      right = this.customFrontSprite;
    }

    return { left, right };
  }
}

let assetCache: FuelCovertAssetCache | null = null;
function getCache(): FuelCovertAssetCache {
  if (!assetCache) assetCache = new FuelCovertAssetCache();
  return assetCache;
}

function drawGroundedContactShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  floorY: number,
  radiusX: number,
  radiusY: number,
  elevationNorm: number,
  opacityMul: number,
  isDarkMode: boolean,
) {
  const groundProximity = clamp01(1 - elevationNorm * 1.15);
  const alpha = Math.pow(groundProximity, 1.85) * opacityMul;
  if (alpha <= 0.005) return;

  const spread = lerp(1.0, 1.55, 1 - groundProximity);
  const rx = radiusX * spread;
  const ry = radiusY * lerp(1.0, 1.8, 1 - groundProximity);

  ctx.save();
  ctx.translate(x, floorY + ry * 0.15);
  ctx.scale(1, ry / Math.max(1, rx));
  const outer = ctx.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
  const col = isDarkMode ? '0,0,0' : '16,18,22';
  outer.addColorStop(0, `rgba(${col}, ${(0.42 * alpha).toFixed(3)})`);
  outer.addColorStop(0.45, `rgba(${col}, ${(0.22 * alpha).toFixed(3)})`);
  outer.addColorStop(0.78, `rgba(${col}, ${(0.06 * alpha).toFixed(3)})`);
  outer.addColorStop(1, `rgba(${col}, 0)`);
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const coreAlpha = Math.pow(groundProximity, 2.8) * opacityMul;
  if (coreAlpha > 0.01) {
    const crx = radiusX * 0.56;
    const cry = radiusY * 0.44;
    ctx.save();
    ctx.translate(x, floorY + cry * 0.05);
    ctx.scale(1, cry / Math.max(1, crx));
    const core = ctx.createRadialGradient(0, 0, crx * 0.05, 0, 0, crx);
    core.addColorStop(0, `rgba(6,7,9, ${(0.62 * coreAlpha).toFixed(3)})`);
    core.addColorStop(0.55, `rgba(12,14,18, ${(0.28 * coreAlpha).toFixed(3)})`);
    core.addColorStop(1, 'rgba(12,14,18, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, crx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
  align: 'left' | 'center' | 'right',
  maxWidth?: number,
) {
  if (!text) return;
  let totalW = 0;
  for (let i = 0; i < text.length; i++) {
    totalW += ctx.measureText(text[i]).width;
    if (i < text.length - 1) totalW += trackingPx;
  }
  const fitScale = maxWidth && totalW > maxWidth ? maxWidth / totalW : 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(fitScale, fitScale);
  let cursor = 0;
  if (align === 'center') cursor = -totalW * 0.5;
  else if (align === 'right') cursor = -totalW;

  ctx.textAlign = 'left';
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], cursor, 0);
    cursor += ctx.measureText(text[i]).width + trackingPx;
  }
  ctx.restore();
}

function drawSoftboxSheenOnWheel(
  ctx: CanvasRenderingContext2D,
  sprite: ProcessedWheelSprite,
  drawW: number,
  drawH: number,
  sweepProgress: number,
  intensity = 0.22,
) {
  if (sweepProgress <= 0 || sweepProgress >= 1) return;

  const offW = Math.min(1024, Math.max(64, Math.round(drawW)));
  const offH = Math.min(1024, Math.max(64, Math.round(drawH)));
  const off = document.createElement('canvas');
  off.width = offW;
  off.height = offH;
  const oCtx = off.getContext('2d')!;
  oCtx.drawImage(sprite.canvas, 0, 0, offW, offH);
  oCtx.globalCompositeOperation = 'source-atop';

  const bandCenter = lerp(-offW * 0.45, offW * 1.45, sweepProgress);
  const grad = oCtx.createLinearGradient(
    bandCenter - offW * 0.24,
    0,
    bandCenter + offW * 0.24,
    offH * 0.72,
  );
  const bell = Math.sin(sweepProgress * Math.PI);
  const peak = intensity * bell;
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, `rgba(255,255,255,${peak.toFixed(3)})`);
  grad.addColorStop(1, 'rgba(255,255,255,0)');

  oCtx.fillStyle = grad;
  oCtx.fillRect(0, 0, offW, offH);

  ctx.drawImage(off, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
}

export function renderFuelCovertFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: FuelCovertLayerFlags = DEFAULT_FUEL_COVERT_LAYERS,
  copy: FuelCovertCustomCopy = DEFAULT_FUEL_COVERT_COPY,
  customImages?: FuelCovertImages,
) {
  const t = ((timeSec % FUEL_COVERT_DURATION) + FUEL_COVERT_DURATION) % FUEL_COVERT_DURATION;
  const isDark = Boolean(layers.darkStudioMode);
  const allowMacro = layers.macroHalfMoonScene !== false;
  const allowExit = layers.seamlessLoopExit !== false;

  const aspect = width / height;
  const isLandscape = aspect > 1.05;
  const isTall = aspect < 0.72;

  // --------------------------------------------------------------------------
  // 1. PURE ARCHITECTURAL GALLERY WHITE BACKDROP (or Obsidian Dark Mode)
  // --------------------------------------------------------------------------
  ctx.save();
  if (isDark) {
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      width * 0.05,
      width * 0.5,
      height * 0.5,
      height * 0.78,
    );
    bg.addColorStop(0, '#16181d');
    bg.addColorStop(1, '#090a0d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    const paper = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      width * 0.1,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.75,
    );
    paper.addColorStop(0, 'rgba(255,255,255,0)');
    paper.addColorStop(1, 'rgba(232,236,242,0.22)');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
  }

  // Scene 1 optical breath (2.5s -> 5.65s), cleanly neutralized as Scene 2 macro zoom takes over
  const scene2ZoomP = allowMacro ? easeInOutQuint(clamp01((t - 5.65) / 1.65)) : 0;
  const holdPhase = clamp01((t - 2.55) / 3.1);
  const posterScale = lerp(1.0, 1.016, holdPhase * (1 - scene2ZoomP));

  ctx.translate(width * 0.5, height * 0.5);
  ctx.scale(posterScale, posterScale);
  ctx.translate(-width * 0.5, -height * 0.5);

  const wmTopY = isLandscape ? height * 0.08 : isTall ? height * 0.085 : height * 0.065;
  const wmBottomY = isLandscape ? height * 0.92 : isTall ? height * 0.915 : height * 0.935;
  const wmSpanH = wmBottomY - wmTopY;
  const wmCenterY = (wmTopY + wmBottomY) * 0.5;
  const wmCenterX = width * 0.5;

  const wmFontSize = isLandscape ? height * 0.42 : isTall ? width * 0.56 : width * 0.48;
  const wmHalfBandW = wmFontSize * 0.36;
  const floorY = isLandscape ? height * 0.76 : isTall ? height * 0.615 : height * 0.675;

  // Scene 1 elements exit cleanly at 5.65s as Scene 2 launches
  const scene1ClearP = allowMacro
    ? easeInCubic(clamp01((t - 5.6) / 0.85))
    : allowExit
    ? easeInCubic(clamp01((t - 12.1) / 1.05))
    : 0;

  // --------------------------------------------------------------------------
  // 2. SCENE 1: MONUMENTAL VERTICAL WATERMARK SPINE ("D694")
  // --------------------------------------------------------------------------
  const wmReveal = easeOutQuint(clamp01(t / 1.05));
  const wmAlpha = wmReveal * (1 - scene1ClearP);

  if (layers.monumentalWatermark !== false && wmAlpha > 0.005) {
    const wmText = (copy.watermarkCode || 'D694').toUpperCase();
    const wmGlideY = (1 - wmReveal) * 34 - scene1ClearP * 32;

    ctx.save();
    const clipBottom = lerp(wmTopY, wmBottomY + 20, wmReveal);
    const clipTop = lerp(wmTopY - 20, wmBottomY + 20, scene1ClearP);
    ctx.beginPath();
    ctx.rect(0, clipTop, width, Math.max(0, clipBottom - clipTop));
    ctx.clip();

    ctx.translate(wmCenterX, wmCenterY + wmGlideY);
    ctx.rotate(Math.PI / 2);
    ctx.font = `900 ${wmFontSize.toFixed(1)}px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.085)' : '#d5d8dc';
    ctx.globalAlpha = wmAlpha;

    const tracking = -wmFontSize * 0.04;
    drawTrackedText(ctx, wmText, 0, 0, tracking, 'center', wmSpanH * 0.98);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 3. SCENE 1: EDITORIAL VERTICAL TYPOGRAPHY (TOP-RIGHT BRAND + BOTTOM-LEFT CREDIT)
  // --------------------------------------------------------------------------
  const typoIn = easeOutCubic(clamp01((t - 2.0) / 0.78));
  const typoOut = allowMacro
    ? easeInCubic(clamp01((t - 5.55) / 0.65))
    : allowExit
    ? easeInCubic(clamp01((t - 12.0) / 0.85))
    : 0;
  const typoVis = typoIn * (1 - typoOut);
  const unit = isLandscape ? height / 1080 : width / 720;

  if (layers.editorialTypography !== false && typoVis > 0.005) {
    const brandText = (copy.brandName || 'FUEL').toUpperCase();
    const brandX = Math.min(width * 0.91, wmCenterX + wmHalfBandW + 26 * unit);
    const brandY = wmTopY + 4 * unit;
    const brandSlide = (1 - typoIn) * -28 * unit - typoOut * 28 * unit;

    ctx.save();
    ctx.globalAlpha = typoVis;
    ctx.translate(brandX, brandY + brandSlide);
    ctx.rotate(Math.PI / 2);
    ctx.font = `italic 900 ${(32 * unit).toFixed(1)}px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isDark ? '#d4d8df' : '#4a4e56';
    drawTrackedText(ctx, brandText, 0, 0, 2.2 * unit, 'left', wmSpanH * 0.32);
    ctx.restore();

    const colTitle = (copy.collectionTitle || 'COVERT SERIES').toUpperCase();
    const subCredit = (copy.subCredit || 'BY FUEL OFF-ROAD WHEELS').toUpperCase();
    const creditAnchorX = Math.max(width * 0.12, wmCenterX - wmHalfBandW - 22 * unit);
    const creditStartY = floorY + (isTall ? 46 : 36) * unit;
    const creditSlide = (1 - typoIn) * 28 * unit + typoOut * 28 * unit;
    const maxCreditLen = Math.max(120 * unit, wmBottomY - creditStartY);

    ctx.save();
    ctx.globalAlpha = typoVis;
    ctx.translate(creditAnchorX, creditStartY + creditSlide);
    ctx.rotate(Math.PI / 2);

    ctx.font = `700 ${(25 * unit).toFixed(1)}px ${FONT_SANS}`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isDark ? '#d8dce3' : '#4a4e56';
    drawTrackedText(ctx, colTitle, 0, 0, 1.8 * unit, 'left', maxCreditLen);

    ctx.font = `500 ${(13.5 * unit).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = isDark ? '#8e95a2' : '#7e838c';
    drawTrackedText(ctx, subCredit, 0, 22 * unit, 1.4 * unit, 'left', maxCreditLen);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 4. SCENE 2: SUBTLE FAR-LEFT EDITORIAL MARGIN SPEC LABEL DURING HALF-MOON SPIN
  //    (Placed cleanly inside the ~108px white architectural margin so it NEVER touches the mag!)
  // --------------------------------------------------------------------------
  const macroExitP =
    allowMacro && allowExit ? easeInCubic(clamp01((t - 12.25) / 1.15)) : 0;

  if (allowMacro && layers.editorialTypography !== false && t >= 6.9) {
    const macroLabelIn = easeOutCubic(clamp01((t - 7.05) / 0.85));
    const macroLabelVis = macroLabelIn * (1 - macroExitP);
    if (macroLabelVis > 0.005) {
      const marginX = isLandscape ? width * 0.065 : width * 0.062;
      const specBrand = (copy.brandName || 'FUEL').toUpperCase();
      const specCode = (copy.watermarkCode || 'D694').toUpperCase();
      const specSeries = (copy.collectionTitle || 'COVERT SERIES').toUpperCase();

      ctx.save();
      ctx.globalAlpha = macroLabelVis;
      // Rotate -90° (reads cleanly bottom-to-top along the far-left gallery edge!)
      ctx.translate(marginX, height * 0.5 + (1 - macroLabelIn) * 26 * unit);
      ctx.rotate(-Math.PI / 2);

      ctx.font = `800 ${(22 * unit).toFixed(1)}px ${FONT_DISPLAY}`;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isDark ? '#e4e8ef' : '#262a31';
      drawTrackedText(ctx, `${specBrand}  ${specCode}`, 0, -9 * unit, 2.6 * unit, 'center', height * 0.56);

      ctx.font = `600 ${(11.5 * unit).toFixed(1)}px ${FONT_SANS}`;
      ctx.fillStyle = isDark ? '#7f8794' : '#858b95';
      drawTrackedText(
        ctx,
        `${specSeries}  ·  MATTE BLACK  ·  6-LUG`,
        0,
        13 * unit,
        2.0 * unit,
        'center',
        height * 0.62,
      );
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // 5. REAL PHOTOGRAPHIC MAGS: SCENE 1 DROP/RISE -> SCENE 2 FULL-HEIGHT HALF-MOON ZOOM & SPIN
  // --------------------------------------------------------------------------
  const { left: leftSprite, right: rightSprite } = getCache().getSprites(customImages);

  const wheelBoxBase = isLandscape
    ? Math.min(height * 0.56, width * 0.34)
    : isTall
    ? width * 0.438
    : width * 0.442;

  const leftDrawW = wheelBoxBase * 1.07;
  const leftDrawH = leftSprite ? leftDrawW * (leftSprite.height / leftSprite.width) : leftDrawW;
  const rightBaseSize = wheelBoxBase * 0.99;

  const leftRestCenterX = isLandscape ? width * 0.32 : width * 0.278;
  const rightRestCenterX = isLandscape ? width * 0.68 : width * 0.728;

  const leftRestCenterY =
    floorY - (leftSprite ? (leftSprite.contactBottomFrac - 0.5) * leftDrawH : leftDrawH * 0.5);
  const rightRestCenterY =
    floorY -
    (rightSprite ? (rightSprite.contactBottomFrac - 0.5) * rightBaseSize : rightBaseSize * 0.5);

  // ---- LEFT MAG (3/4 Deep-Dish): Drops from Top (0.60s–1.88s) -> Drops to Bottom (5.65s–6.70s) ----
  const leftDropP = clamp01((t - 0.6) / 1.28);
  const leftDropEase = easeOutQuint(leftDropP);
  const leftImpactT = clamp01((t - 1.66) / 0.58);
  const leftSettleBounce =
    leftImpactT > 0 && leftImpactT < 1
      ? Math.sin(leftImpactT * Math.PI * 1.5) * Math.exp(-leftImpactT * 5.2) * (height * 0.008)
      : 0;

  const leftExitStart = allowMacro ? 5.65 : 12.15;
  const leftExitP = allowMacro || allowExit ? easeInCubic(clamp01((t - leftExitStart) / 1.0)) : 0;

  const leftStartY = -leftDrawH * 0.68;
  const leftExitY = height + leftDrawH * 0.75;
  const leftCenterY =
    leftExitP > 0
      ? lerp(leftRestCenterY, leftExitY, leftExitP)
      : lerp(leftStartY, leftRestCenterY, leftDropEase) - leftSettleBounce;

  const leftTiltRad =
    (1 - leftDropEase) * -0.075 +
    leftExitP * 0.07 +
    (leftImpactT > 0 && leftImpactT < 1
      ? Math.sin(leftImpactT * Math.PI * 2) * Math.exp(-leftImpactT * 5.5) * 0.014
      : 0);

  const leftElevation = Math.abs(leftRestCenterY - leftCenterY) / (height * 0.36);

  // ---- RIGHT MAG (1024px HD Straight Front):
  //      Scene 1 (0.90s–2.28s): Rises from bottom rolling upright into poster position
  //      Scene 2 (5.65s–13.50s): DOES NOT LEAVE — zooms straight up until touching top & bottom
  //                              (diameter = 99% height!) & slides half-off the right border
  //                              into a colossal slowly spinning HALF-MOON! ----
  const rightRiseP = clamp01((t - 0.9) / 1.38);
  const rightRiseEase = easeOutExpo(rightRiseP);
  const rightStartY = height + rightBaseSize * 0.72;

  // Scene 2 colossal Half-Moon target geometry:
  //   - Diameter = 99% of canvas height (beadlock ring literally kisses top & bottom!)
  //   - Axle X = right edge + 4% radius -> EXACTLY half-moon inside frame, half outside right!
  const macroDiameter = height * 0.992;
  const macroRadius = macroDiameter * 0.5;
  const macroCenterX = width + macroRadius * 0.035;
  const macroCenterY = height * 0.5;
  const macroExitX = width + macroRadius * 1.16;

  // Non-macro fallback exit if user disables Scene 2
  const nonMacroRightExitP =
    !allowMacro && allowExit ? easeInCubic(clamp01((t - 12.15) / 1.05)) : 0;

  // Compute continuous Right Mag Size, CenterX, CenterY, and Rotation across Scene 1 -> Scene 2!
  const rightCurrentSize = allowMacro
    ? lerp(rightBaseSize, macroDiameter, scene2ZoomP)
    : rightBaseSize;

  const rightScene1Y =
    nonMacroRightExitP > 0
      ? lerp(rightRestCenterY, -rightBaseSize * 0.7, nonMacroRightExitP)
      : lerp(rightStartY, rightRestCenterY, rightRiseEase);

  const rightCurrentX = allowMacro
    ? macroExitP > 0
      ? lerp(macroCenterX, macroExitX, macroExitP)
      : lerp(rightRestCenterX, macroCenterX, scene2ZoomP)
    : rightRestCenterX;

  const rightCurrentY = allowMacro
    ? lerp(rightScene1Y, macroCenterY, scene2ZoomP)
    : rightScene1Y;

  // Rotation:
  //   - Scene 1 entry roll: -47° -> 0° (locks 12 o'clock FUEL straight up during editorial hold)
  //   - Scene 2 slow hypnotic detail spin: begins gliding gently as zoom finishes (t >= 6.45s)
  //     and spins smoothly clockwise at ~24°/sec (~0.42 rad/sec) so every detail is crystal-clear!
  const entrySpinRad =
    layers.rightWheelSpin !== false ? lerp(-0.82, 0, easeOutCubic(rightRiseP)) : 0;
  // Smooth velocity ramp-in from 6.45s -> 7.45s so spin starts seamlessly with zero jerk!
  const macroSpinTime = Math.max(0, t - 6.45);
  const spinRamp = Math.min(1, macroSpinTime / 1.1);
  // Integral of smooth speed ramp -> continuous C1 position & velocity!
  const macroSpinAngle = allowMacro
    ? 0.42 * (macroSpinTime - 0.55 * (1 - Math.cos(spinRamp * Math.PI * 0.5)))
    : nonMacroRightExitP * 0.65;
  const rightSpinRad = entrySpinRad + Math.max(0, macroSpinAngle);

  const rightElevation = Math.abs(rightScene1Y - rightRestCenterY) / (height * 0.36);

  // ---- GROUNDED STUDIO FLOOR CONTACT SHADOWS (SCENE 1 ONLY, CLEANLY RELEASED IN SCENE 2) ----
  if (layers.dynamicFloorShadows !== false) {
    const leftContactX = leftSprite
      ? leftRestCenterX + (leftSprite.contactCenterXFrac - 0.5) * leftDrawW
      : leftRestCenterX;

    if (leftExitP < 0.99) {
      drawGroundedContactShadow(
        ctx,
        leftContactX,
        floorY,
        leftDrawW * 0.44,
        leftDrawH * 0.058,
        leftElevation,
        1 - leftExitP,
        isDark,
      );
    }

    const rightShadowFade = allowMacro
      ? 1 - easeOutCubic(clamp01((t - 5.65) / 0.55))
      : 1 - nonMacroRightExitP;
    if (rightShadowFade > 0.005) {
      drawGroundedContactShadow(
        ctx,
        rightRestCenterX,
        floorY,
        rightBaseSize * 0.41,
        rightBaseSize * 0.052,
        rightElevation,
        rightShadowFade,
        isDark,
      );
    }
  }

  // Softbox studio sheen passes:
  //   - Scene 1 editorial sheen (3.35s–4.80s)
  //   - Scene 2 macro half-moon sheen (9.10s–10.65s)
  const leftSheenP =
    layers.studioSheenSweep !== false ? easeInOutCubic(clamp01((t - 3.35) / 0.9)) : 0;
  const rightSheen1P =
    layers.studioSheenSweep !== false ? easeInOutCubic(clamp01((t - 3.85) / 0.9)) : 0;
  const rightSheen2P =
    allowMacro && layers.studioSheenSweep !== false
      ? easeInOutCubic(clamp01((t - 9.1) / 1.45))
      : 0;

  // ---- DRAW LEFT MAG (3/4 Deep-Dish Fuel Covert D694) ----
  if (leftSprite && t >= 0.58 && leftExitP < 0.995) {
    ctx.save();
    ctx.translate(leftRestCenterX, leftCenterY);
    ctx.rotate(leftTiltRad);
    ctx.drawImage(leftSprite.canvas, -leftDrawW * 0.5, -leftDrawH * 0.5, leftDrawW, leftDrawH);
    if (leftSheenP > 0.01 && leftSheenP < 0.99) {
      drawSoftboxSheenOnWheel(ctx, leftSprite, leftDrawW, leftDrawH, leftSheenP, 0.22);
    }
    ctx.restore();
  }

  // ---- DRAW RIGHT MAG (1024px HD Straight-Front Fuel Covert D694 -> Full-Height Half-Moon!) ----
  if (rightSprite && t >= 0.88 && macroExitP < 0.995) {
    // Subtle studio lift shadow around the giant half-moon in Scene 2 for physical depth on white
    if (allowMacro && scene2ZoomP > 0.05) {
      const haloAlpha = scene2ZoomP * (1 - macroExitP) * (isDark ? 0.35 : 0.12);
      ctx.save();
      ctx.translate(rightCurrentX - 10 * unit, rightCurrentY + 6 * unit);
      const rHalo = rightCurrentSize * 0.54;
      const halo = ctx.createRadialGradient(0, 0, rightCurrentSize * 0.44, 0, 0, rHalo);
      halo.addColorStop(0, `rgba(10,12,16,${haloAlpha.toFixed(3)})`);
      halo.addColorStop(1, 'rgba(10,12,16,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, rHalo, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(rightCurrentX, rightCurrentY);
    ctx.rotate(rightSpinRad);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      rightSprite.canvas,
      -rightCurrentSize * 0.5,
      -rightCurrentSize * 0.5,
      rightCurrentSize,
      rightCurrentSize,
    );
    if (rightSheen1P > 0.01 && rightSheen1P < 0.99) {
      drawSoftboxSheenOnWheel(ctx, rightSprite, rightCurrentSize, rightCurrentSize, rightSheen1P, 0.22);
    } else if (rightSheen2P > 0.01 && rightSheen2P < 0.99) {
      drawSoftboxSheenOnWheel(ctx, rightSprite, rightCurrentSize, rightCurrentSize, rightSheen2P, 0.16);
    }
    ctx.restore();
  }

  ctx.restore();
}
