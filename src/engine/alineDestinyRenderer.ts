import {
  ALINE_DESTINY_CAR_URL,
  ALINE_DESTINY_DURATION,
  ALINE_DESTINY_INK_URL,
  ALINE_DESTINY_PHOTO_URL,
  AlineDestinyCustomCopy,
  AlineDestinyImages,
  AlineDestinyLayerFlags,
} from './alineDestinyTimeline';

// ── Easing & Math Helpers ──
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutQuart(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 4);
}

function easeOutQuint(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 5);
}

function easeInOutQuart(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function easeInOutQuint(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
}

function easeInCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * x;
}

function progress(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp((t - start) / (end - start), 0, 1);
}

// ── Default Asset Loader Cache ──
const defaultImageCache: Record<string, HTMLImageElement | null> = {};
const defaultImageLoading: Record<string, boolean> = {};

function getOrLoadDefaultImage(url: string): HTMLImageElement | null {
  if (defaultImageCache[url]) return defaultImageCache[url];
  if (!defaultImageLoading[url] && typeof window !== 'undefined') {
    defaultImageLoading[url] = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      defaultImageCache[url] = img;
    };
    img.onerror = () => {
      defaultImageLoading[url] = false;
    };
    img.src = url;
  }
  return null;
}

// ── Pixel-Perfect Registered Sprite Pack ──
// Registers BOTH the 2K real photo and the 2K ink illustration to the EXACT same
// normalized 1024x1024 bounding box and silhouette alpha mask so the live laser morph
// and X-ray pulse align 1:1 down to every spoke bevel, lug hole, and valve stem!
interface RegisteredWheelSprites {
  key: string;
  realPhoto: HTMLCanvasElement;
  inkOnWhite: HTMLCanvasElement;
  inkOnBlack: HTMLCanvasElement;
}

let cachedSpritePack: RegisteredWheelSprites | null = null;

interface TightBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

function detectTightContentBox(
  img: HTMLImageElement,
  mode: 'photo' | 'ink'
): TightBox {
  const probe = 256;
  const c = document.createElement('canvas');
  c.width = probe;
  c.height = probe;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { minX: 0, minY: 0, maxX: 1, maxY: 1, width: 1, height: 1 };
  }
  ctx.clearRect(0, 0, probe, probe);
  ctx.drawImage(img, 0, 0, probe, probe);
  const { data } = ctx.getImageData(0, 0, probe, probe);

  const cornerA = data[3];
  const cornerLum = (data[0] + data[1] + data[2]) / 3;
  const hasTransparency = cornerA < 30;

  let minX = probe;
  let minY = probe;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < probe; y++) {
    for (let x = 0; x < probe; x++) {
      const i = (y * probe + x) * 4;
      const a = data[i + 3];
      const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
      let isContent = false;
      if (mode === 'photo') {
        if (hasTransparency) {
          isContent = a > 24;
        } else {
          isContent = a > 24 && Math.abs(lum - cornerLum) > 16;
        }
      } else {
        // Ink illustration: white strokes are bright (lum > 38) on black/transparent bg
        isContent = a > 24 && lum > 38;
      }
      if (isContent) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { minX: 0, minY: 0, maxX: 1, maxY: 1, width: 1, height: 1 };
  }
  const nx0 = minX / probe;
  const ny0 = minY / probe;
  const nx1 = (maxX + 1) / probe;
  const ny1 = (maxY + 1) / probe;
  return {
    minX: nx0,
    minY: ny0,
    maxX: nx1,
    maxY: ny1,
    width: Math.max(0.05, nx1 - nx0),
    height: Math.max(0.05, ny1 - ny0),
  };
}

function buildRegisteredSprites(
  photoImg: HTMLImageElement,
  inkImg: HTMLImageElement | null,
  cacheKey: string
): RegisteredWheelSprites {
  if (cachedSpritePack && cachedSpritePack.key === cacheKey) {
    return cachedSpritePack;
  }

  const size = 1024;
  const pad = 18;
  const targetMax = size - pad * 2;

  // 1. Build normalized realPhoto sprite (preserving aspect ratio, centered in 1024x1024)
  const photoBox = detectTightContentBox(photoImg, 'photo');
  const pSrcX = photoBox.minX * photoImg.naturalWidth;
  const pSrcY = photoBox.minY * photoImg.naturalHeight;
  const pSrcW = photoBox.width * photoImg.naturalWidth;
  const pSrcH = photoBox.height * photoImg.naturalHeight;
  const pAspect = pSrcW / Math.max(1, pSrcH);

  let dstW = targetMax;
  let dstH = targetMax;
  if (pAspect >= 1) {
    dstH = targetMax / pAspect;
  } else {
    dstW = targetMax * pAspect;
  }
  const dstX = (size - dstW) * 0.5;
  const dstY = (size - dstH) * 0.5;

  const realCanvas = document.createElement('canvas');
  realCanvas.width = size;
  realCanvas.height = size;
  const rCtx = realCanvas.getContext('2d', { willReadFrequently: true });
  if (rCtx) {
    rCtx.imageSmoothingEnabled = true;
    rCtx.imageSmoothingQuality = 'high';
    rCtx.clearRect(0, 0, size, size);
    rCtx.drawImage(photoImg, pSrcX, pSrcY, pSrcW, pSrcH, dstX, dstY, dstW, dstH);

    // If user uploads a non-transparent white-bg JPG, automatically strip exterior white
    const imgData = rCtx.getImageData(0, 0, size, size);
    const d = imgData.data;
    const cornerOpaqueWhite =
      d[3] > 220 && d[0] > 235 && d[1] > 235 && d[2] > 235;
    if (cornerOpaqueWhite) {
      const visited = new Uint8Array(size * size);
      const queue = new Int32Array(size * size);
      let head = 0;
      let tail = 0;
      const seed = (x: number, y: number) => {
        const idx = y * size + x;
        if (!visited[idx]) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };
      for (let x = 0; x < size; x += 2) {
        seed(x, 0);
        seed(x, size - 1);
      }
      for (let y = 0; y < size; y += 2) {
        seed(0, y);
        seed(size - 1, y);
      }
      while (head < tail) {
        const idx = queue[head++];
        const p = idx * 4;
        const lum = (d[p] + d[p + 1] + d[p + 2]) / 3;
        if (lum >= 224) {
          d[p + 3] = 0;
          const x = idx % size;
          const y = (idx - x) / size;
          if (x > 0) seed(x - 1, y);
          if (x < size - 1) seed(x + 1, y);
          if (y > 0) seed(x, y - 1);
          if (y < size - 1) seed(x, y + 1);
        }
      }
      rCtx.putImageData(imgData, 0, 0);
    }
  }

  const realPixels = rCtx ? rCtx.getImageData(0, 0, size, size).data : null;

  // 2. Build pixel-registered inkOnWhite & inkOnBlack sprites
  const inkWhiteCanvas = document.createElement('canvas');
  inkWhiteCanvas.width = size;
  inkWhiteCanvas.height = size;
  const iwCtx = inkWhiteCanvas.getContext('2d', { willReadFrequently: true });

  const inkBlackCanvas = document.createElement('canvas');
  inkBlackCanvas.width = size;
  inkBlackCanvas.height = size;
  const ibCtx = inkBlackCanvas.getContext('2d', { willReadFrequently: true });

  const inkSource = inkImg ?? photoImg;
  const inkBox = inkImg
    ? detectTightContentBox(inkImg, 'ink')
    : photoBox;
  const iSrcX = inkBox.minX * inkSource.naturalWidth;
  const iSrcY = inkBox.minY * inkSource.naturalHeight;
  const iSrcW = inkBox.width * inkSource.naturalWidth;
  const iSrcH = inkBox.height * inkSource.naturalHeight;

  if (iwCtx && ibCtx && realPixels) {
    // Draw ink illustration into the EXACT same dstX/dstY/dstW/dstH as realPhoto!
    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width = size;
    tmpCanvas.height = size;
    const tCtx = tmpCanvas.getContext('2d', { willReadFrequently: true });
    if (tCtx) {
      tCtx.imageSmoothingEnabled = true;
      tCtx.imageSmoothingQuality = 'high';
      tCtx.clearRect(0, 0, size, size);
      tCtx.drawImage(inkSource, iSrcX, iSrcY, iSrcW, iSrcH, dstX, dstY, dstW, dstH);
      const srcData = tCtx.getImageData(0, 0, size, size).data;

      // Precompute luminance grid for crisp hairline ink edge outlines on white
      const lumGrid = new Float32Array(size * size);
      for (let i = 0; i < size * size; i++) {
        const p = i * 4;
        const a = srcData[p + 3] / 255;
        lumGrid[i] = ((srcData[p] + srcData[p + 1] + srcData[p + 2]) / 3) * a;
      }

      const whiteBgOut = iwCtx.createImageData(size, size);
      const wD = whiteBgOut.data;
      const blackBgOut = ibCtx.createImageData(size, size);
      const bD = blackBgOut.data;

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = y * size + x;
          const p = idx * 4;
          const maskA = realPixels[p + 3];
          const L = lumGrid[idx];

          // A) White-on-Black Blueprint Sprite (for Obsidian Intro & Street Match-Cut):
          // Bright ink strokes glow crisp titanium-white (#F6F8FC); black dissolves into pure alpha=0!
          const inkAlpha = clamp((L - 16) / 185, 0, 1);
          const boosted = Math.pow(inkAlpha, 0.78);
          bD[p] = 246;
          bD[p + 1] = 249;
          bD[p + 2] = 254;
          // Combine ink stroke visibility with silhouette mask so exterior stays spotless
          bD[p + 3] = Math.round(boosted * Math.max(maskA, boosted > 0.35 ? 255 : 0));

          // B) Charcoal Architectural Pen-and-Ink Sprite (for Gallery-White Scene 1 & X-Ray):
          // Uses realPhoto's exact silhouette mask so exterior + 5 spoke windows are 100% transparent!
          if (maskA < 6) {
            wD[p + 3] = 0;
            continue;
          }

          // Detect outer rim contour & internal ink transitions for crisp hand-inked outlines
          let edgeStrength = 0;
          if (x > 1 && x < size - 2 && y > 1 && y < size - 2) {
            const gx = Math.abs(lumGrid[idx + 1] - lumGrid[idx - 1]);
            const gy = Math.abs(lumGrid[idx + size] - lumGrid[idx - size]);
            edgeStrength = clamp((gx + gy) / 195, 0, 1);
            // Outer silhouette rim stroke so white machined lip reads cleanly on pure white paper!
            const aRight = realPixels[(idx + 2) * 4 + 3];
            const aLeft = realPixels[(idx - 2) * 4 + 3];
            const aDown = realPixels[(idx + size * 2) * 4 + 3];
            const aUp = realPixels[(idx - size * 2) * 4 + 3];
            const minNeighborA = Math.min(aRight, aLeft, aDown, aUp);
            if (minNeighborA < 40) {
              edgeStrength = Math.max(edgeStrength, 0.92);
            }
          }

          // Graphic ink tones: crisp graphic white/paper highlights + velvety charcoal #12141A shadows
          const inkTone = clamp(L / 255, 0, 1);
          // Push contrast into authentic high-fashion editorial ink illustration
          const graphicVal = inkTone < 0.35
            ? lerp(16, 42, inkTone / 0.35)
            : lerp(218, 252, (inkTone - 0.35) / 0.65);

          // Apply razor-sharp dark charcoal outline along outer rim & spoke borders
          const finalV = Math.round(lerp(graphicVal, 18, edgeStrength * 0.92));
          wD[p] = finalV;
          wD[p + 1] = Math.min(255, finalV + 1);
          wD[p + 2] = Math.min(255, finalV + 4);
          wD[p + 3] = maskA;
        }
      }

      iwCtx.putImageData(whiteBgOut, 0, 0);
      ibCtx.putImageData(blackBgOut, 0, 0);
    }
  }

  cachedSpritePack = {
    key: cacheKey,
    realPhoto: realCanvas,
    inkOnWhite: inkWhiteCanvas,
    inkOnBlack: inkBlackCanvas,
  };
  return cachedSpritePack;
}

// ── Typography Helper ──
function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
  align: 'left' | 'center' | 'right' = 'center'
): void {
  if (!text) return;
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW =
    widths.reduce((acc, w) => acc + w, 0) + trackingPx * Math.max(0, chars.length - 1);

  let cursorX = x;
  if (align === 'center') cursorX = x - totalW * 0.5;
  else if (align === 'right') cursorX = x - totalW;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + trackingPx;
  }
  ctx.textAlign = prevAlign;
}

// ── Helper: Cover-Fit Real Street Photo ──
function drawStreetCarPhoto(
  ctx: CanvasRenderingContext2D,
  carImg: HTMLImageElement | null,
  width: number,
  height: number,
  scale: number,
  anchorXNorm: number,
  anchorYNorm: number,
  shiftX = 0,
  shiftY = 0
): void {
  if (!carImg || !carImg.naturalWidth) {
    ctx.fillStyle = '#14161a';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  const imgRatio = carImg.naturalWidth / carImg.naturalHeight;
  const canvasRatio = width / height;
  let drawW = width;
  let drawH = height;
  if (imgRatio > canvasRatio) {
    drawH = height;
    drawW = height * imgRatio;
  } else {
    drawW = width;
    drawH = width / imgRatio;
  }

  const baseOffsetX = (width - drawW) * 0.5;
  const baseOffsetY = (height - drawH) * 0.5;
  const ax = width * anchorXNorm;
  const ay = height * anchorYNorm;

  ctx.save();
  ctx.translate(ax + shiftX, ay + shiftY);
  ctx.scale(scale, scale);
  ctx.translate(-ax, -ay);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(carImg, baseOffsetX, baseOffsetY, drawW, drawH);
  ctx.restore();
}

// ── Helper: Diagonal Metallic Sheen Sweep ──
function drawDiagonalSheen(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  sweepT: number,
  intensity = 0.24
): void {
  if (sweepT <= 0 || sweepT >= 1) return;
  const alpha = Math.sin(sweepT * Math.PI) * intensity;
  if (alpha <= 0.004) return;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.495, 0, Math.PI * 2);
  ctx.clip();

  const offset = lerp(-size * 0.85, size * 0.85, sweepT);
  ctx.translate(cx + offset, cy);
  ctx.rotate(-0.42);

  const grad = ctx.createLinearGradient(-size * 0.16, 0, size * 0.16, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.45, `rgba(255,255,255,${alpha.toFixed(3)})`);
  grad.addColorStop(0.55, `rgba(240,246,255,${(alpha * 1.15).toFixed(3)})`);
  grad.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.fillStyle = grad;
  ctx.fillRect(-size * 0.18, -size * 0.85, size * 0.36, size * 1.7);
  ctx.restore();
}

// ── Helper: Scene 1 Directional Cast Shadow (SENA // 2P Signature) ──
function drawSenaCastShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  opacity: number
): void {
  if (opacity <= 0.005) return;
  ctx.save();
  // Dramatic elongated shadow cast down-left matching the SENA // 2P editorial poster
  const castX = cx - size * 0.24;
  const castY = cy + size * 0.355;

  ctx.save();
  ctx.translate(castX, castY);
  ctx.rotate(0.11);
  const castGrad = ctx.createRadialGradient(0, 0, size * 0.05, 0, 0, size * 0.56);
  castGrad.addColorStop(0, `rgba(18, 20, 26, ${(0.36 * opacity).toFixed(3)})`);
  castGrad.addColorStop(0.55, `rgba(24, 27, 34, ${(0.20 * opacity).toFixed(3)})`);
  castGrad.addColorStop(1, 'rgba(24, 27, 34, 0)');
  ctx.fillStyle = castGrad;
  ctx.scale(1.18, 0.25);
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.54, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tight grounded contact occlusion directly beneath the wheel base
  const contactY = cy + size * 0.468;
  const aoGrad = ctx.createRadialGradient(cx, contactY, size * 0.02, cx, contactY, size * 0.36);
  aoGrad.addColorStop(0, `rgba(12, 14, 18, ${(0.44 * opacity).toFixed(3)})`);
  aoGrad.addColorStop(0.45, `rgba(18, 20, 26, ${(0.18 * opacity).toFixed(3)})`);
  aoGrad.addColorStop(1, 'rgba(18, 20, 26, 0)');
  ctx.save();
  ctx.translate(cx, contactY);
  ctx.scale(1.0, 0.14);
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

// ── Helper: Scene 2 Soft Studio Contact Shadow (RIAN // 2P Signature) ──
function drawRianFloorShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  opacity: number
): void {
  if (opacity <= 0.005) return;
  const contactY = cy + size * 0.472;
  ctx.save();
  ctx.translate(cx, contactY);
  ctx.scale(1.08, 0.15);
  const grad = ctx.createRadialGradient(0, 0, size * 0.04, 0, 0, size * 0.44);
  grad.addColorStop(0, `rgba(14, 16, 20, ${(0.40 * opacity).toFixed(3)})`);
  grad.addColorStop(0.5, `rgba(22, 25, 32, ${(0.16 * opacity).toFixed(3)})`);
  grad.addColorStop(1, 'rgba(22, 25, 32, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.44, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ── INTRO Renderer (0.00–2.85s): Obsidian Spec Sheet & Rising Ink Blueprint ──
function renderObsidianIntro(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  sprites: RegisteredWheelSprites | null,
  copy: AlineDestinyCustomCopy,
  layers: AlineDestinyLayerFlags
): void {
  const s = width / 720;

  // Pitch-black obsidian studio backdrop with subtle architectural radial falloff
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.36,
    width * 0.05,
    width * 0.5,
    height * 0.5,
    height * 0.78
  );
  bg.addColorStop(0, '#101218');
  bg.addColorStop(0.55, '#07080b');
  bg.addColorStop(1, '#030406');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural corner frame ticks
  const tickAlpha = easeOutCubic(progress(t, 0.08, 0.55)) * 0.24;
  ctx.save();
  ctx.strokeStyle = `rgba(226, 232, 240, ${tickAlpha.toFixed(3)})`;
  ctx.lineWidth = Math.max(1, 1.2 * s);
  const m = 28 * s;
  const tl = 16 * s;
  ctx.beginPath();
  // Top-left & top-right precision ticks
  ctx.moveTo(m, m + tl);
  ctx.lineTo(m, m);
  ctx.lineTo(m + tl, m);
  ctx.moveTo(width - m - tl, m);
  ctx.lineTo(width - m, m);
  ctx.lineTo(width - m, m + tl);
  ctx.stroke();
  ctx.restore();

  // Centered Editorial Spec Hierarchy (inspired by PUR RS44 luxury forged sheet)
  const kReveal = easeOutQuart(progress(t, 0.1, 0.65));
  const titleReveal = easeOutQuint(progress(t, 0.22, 0.92));
  const codeReveal = easeOutQuart(progress(t, 0.44, 1.05));
  const specReveal = easeOutCubic(progress(t, 0.68, 1.28));
  const barReveal = easeOutQuart(progress(t, 0.88, 1.52));

  // Subtle global lift right before shutter wipe
  const preExitLift = easeInCubic(progress(t, 2.38, 2.85)) * -32 * s;

  ctx.save();
  ctx.translate(0, preExitLift);

  // 1. Kicker: TEAM A-LINE WHEELS
  ctx.save();
  ctx.globalAlpha = kReveal;
  ctx.fillStyle = '#9BA3B0';
  ctx.font = `600 ${Math.round(15 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  drawTrackedText(
    ctx,
    `${copy.brandName.toUpperCase()} WHEELS`,
    width * 0.5,
    height * 0.115 + (1 - kReveal) * 14 * s,
    4.6 * s,
    'center'
  );
  ctx.restore();

  // 2. Hero Model Name: DESTINY
  ctx.save();
  const titleY = height * 0.175;
  ctx.beginPath();
  ctx.rect(0, titleY - 62 * s, width, 84 * s);
  ctx.clip();
  ctx.globalAlpha = titleReveal;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(68 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  const titleTracking = lerp(12 * s, 4.5 * s, titleReveal);
  drawTrackedText(
    ctx,
    copy.modelName.toUpperCase(),
    width * 0.5,
    titleY + (1 - titleReveal) * 56 * s,
    titleTracking,
    'center'
  );
  ctx.restore();

  // 3. Model Finish Code: BKMF + A-Line crimson slash accent
  ctx.save();
  ctx.globalAlpha = codeReveal;
  ctx.fillStyle = '#E5E7EB';
  ctx.font = `700 ${Math.round(28 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  drawTrackedText(
    ctx,
    copy.finishCode.toUpperCase(),
    width * 0.5,
    height * 0.222 + (1 - codeReveal) * 16 * s,
    7.5 * s,
    'center'
  );

  // Razor-thin crimson brand hairline (echoing the real red A-LINE center cap)
  const lineW = 54 * s * codeReveal;
  ctx.fillStyle = '#D9262E';
  ctx.fillRect(width * 0.5 - lineW * 0.5, height * 0.241, lineW, Math.max(2, 2.5 * s));
  ctx.restore();

  // 4. Finish & Engineering Spec Lines
  ctx.save();
  ctx.globalAlpha = specReveal;
  ctx.fillStyle = '#E2E8F0';
  ctx.font = `600 ${Math.round(16 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  drawTrackedText(
    ctx,
    copy.finishLabel.toUpperCase(),
    width * 0.5,
    height * 0.278 + (1 - specReveal) * 12 * s,
    3.6 * s,
    'center'
  );

  ctx.fillStyle = '#8C94A3';
  ctx.font = `500 ${Math.round(12.5 * s)}px "Plus Jakarta Sans", sans-serif`;
  drawTrackedText(
    ctx,
    copy.designSpec.toUpperCase(),
    width * 0.5,
    height * 0.308 + (1 - specReveal) * 10 * s,
    2.2 * s,
    'center'
  );
  ctx.restore();

  // 5. Pipe-separated Automotive Fitment Spec Bar (PUR RS44 signature!)
  ctx.save();
  ctx.globalAlpha = barReveal;
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 ${Math.round(16.5 * s)}px "Archivo", "JetBrains Mono", monospace`;
  drawTrackedText(
    ctx,
    copy.fitmentBar.toUpperCase(),
    width * 0.5,
    height * 0.358 + (1 - barReveal) * 14 * s,
    2.4 * s,
    'center'
  );
  ctx.restore();

  ctx.restore();

  // 6. Monumental White-on-Black Ink Illustration Rising from Lower Frame
  if (sprites) {
    const riseT = easeOutQuint(progress(t, 0.14, 1.85));
    const breathScale = 1 + 0.028 * easeOutCubic(progress(t, 0.3, 2.75));
    const wheelSize = width * 1.06 * breathScale;
    const wheelCx = width * 0.505;
    const wheelCy = lerp(height * 1.18, height * 0.805, riseT);

    ctx.save();
    // Subtle studio rim backlight halo behind the white ink strokes
    const halo = ctx.createRadialGradient(
      wheelCx,
      wheelCy,
      wheelSize * 0.1,
      wheelCx,
      wheelCy,
      wheelSize * 0.62
    );
    halo.addColorStop(0, 'rgba(210, 224, 248, 0.12)');
    halo.addColorStop(0.6, 'rgba(148, 163, 184, 0.04)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, height * 0.38, width, height * 0.62);

    ctx.globalAlpha = clamp(riseT * 1.25, 0, 1);
    ctx.drawImage(
      sprites.inkOnBlack,
      wheelCx - wheelSize * 0.5,
      wheelCy - wheelSize * 0.5,
      wheelSize,
      wheelSize
    );

    // Subtle blueprint sweep sheen across the ink spokes
    if (layers.studioSheenSweep) {
      const scanT = progress(t, 0.92, 2.28);
      drawDiagonalSheen(ctx, wheelCx, wheelCy, wheelSize, scanT, 0.32);
    }
    ctx.restore();
  }
}

// ── SCENE 1 Renderer (2.85–6.75s): Gallery White + Live Ink-to-Alloy Laser Morph ──
function renderScene1InkToAlloy(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  sprites: RegisteredWheelSprites | null,
  copy: AlineDestinyCustomCopy,
  layers: AlineDestinyLayerFlags
): void {
  const s = width / 720;

  // Pure gallery-white studio cyclorama with whisper-soft architectural studio gradient
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#F7F8FA');
  bg.addColorStop(0.28, '#FFFFFF');
  bg.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Entry motion (2.85s – 3.50s) + smooth handoff motion into Scene 2 (6.38s – 6.75s)
  const enterT = easeOutQuint(progress(t, 2.75, 3.55));
  const handoffT = easeInOutQuint(progress(t, 6.38, 6.75));

  const baseSize = width * 0.825;
  const wheelSize = lerp(
    lerp(baseSize * 1.08, baseSize, enterT),
    width * 0.87,
    handoffT
  );
  const wheelCx = width * 0.5;
  const wheelCy = lerp(
    lerp(height * 0.48, height * 0.402, enterT),
    height * 0.475,
    handoffT
  );

  // 1. Signature SENA // 2P Dramatic Angled Cast Shadow
  const shadowAlpha = enterT * (1 - handoffT * 0.65);
  drawSenaCastShadow(ctx, wheelCx, wheelCy, wheelSize, shadowAlpha);

  // 2. Hero Wheel: Pixel-Aligned Ink Drawing → Real 2K Photo via Diagonal 24° Laser Wipe!
  if (sprites) {
    const left = wheelCx - wheelSize * 0.5;
    const top = wheelCy - wheelSize * 0.5;

    if (!layers.inkToAlloyLaser) {
      ctx.drawImage(sprites.realPhoto, left, top, wheelSize, wheelSize);
    } else {
      const laserRaw = progress(t, 3.58, 5.22);
      const laserT = easeInOutQuint(laserRaw);

      if (laserT <= 0.001) {
        // Pure graphic charcoal pen-and-ink illustration
        ctx.drawImage(sprites.inkOnWhite, left, top, wheelSize, wheelSize);
      } else if (laserT >= 0.999) {
        // 100% Real 2K Diamond-Cut BKMF Photo
        ctx.drawImage(sprites.realPhoto, left, top, wheelSize, wheelSize);
      } else {
        // Live Diagonal Laser Split (angled 24° from top-left to bottom-right!)
        const angle = 0.42; // ~24 deg
        const sweepSpan = wheelSize * 0.72;
        const beamX = lerp(-sweepSpan, sweepSpan, laserT);

        // A) Already-scanned zone (left of beam): Real 2K Photo
        ctx.save();
        ctx.translate(wheelCx, wheelCy);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.rect(-wheelSize, -wheelSize, wheelSize + beamX, wheelSize * 2);
        ctx.clip();
        ctx.rotate(-angle);
        ctx.translate(-wheelCx, -wheelCy);
        ctx.drawImage(sprites.realPhoto, left, top, wheelSize, wheelSize);
        ctx.restore();

        // B) Unscanned zone (right of beam): Crisp Ink Illustration
        ctx.save();
        ctx.translate(wheelCx, wheelCy);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.rect(beamX, -wheelSize, wheelSize * 1.5, wheelSize * 2);
        ctx.clip();
        ctx.rotate(-angle);
        ctx.translate(-wheelCx, -wheelCy);
        ctx.drawImage(sprites.inkOnWhite, left, top, wheelSize, wheelSize);
        ctx.restore();

        // C) Razor-sharp Diamond-Cut Laser Scanner Beam + Precision Hairline
        const beamGlowAlpha = Math.sin(laserT * Math.PI);
        ctx.save();
        ctx.translate(wheelCx, wheelCy);
        ctx.rotate(angle);

        // Soft luminous metallic flare band
        const flareW = 46 * s;
        const flareGrad = ctx.createLinearGradient(beamX - flareW, 0, beamX + flareW * 0.55, 0);
        flareGrad.addColorStop(0, 'rgba(217, 38, 46, 0)');
        flareGrad.addColorStop(0.55, `rgba(226, 236, 248, ${(0.34 * beamGlowAlpha).toFixed(3)})`);
        flareGrad.addColorStop(0.84, `rgba(255, 255, 255, ${(0.88 * beamGlowAlpha).toFixed(3)})`);
        flareGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = flareGrad;
        ctx.fillRect(beamX - flareW, -wheelSize * 0.56, flareW * 1.6, wheelSize * 1.12);

        // Crisp 2px core scan hairline with subtle crimson caliper tip markers
        ctx.strokeStyle = `rgba(20, 24, 32, ${(0.72 * beamGlowAlpha).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, 2.2 * s);
        ctx.beginPath();
        ctx.moveTo(beamX, -wheelSize * 0.54);
        ctx.lineTo(beamX, wheelSize * 0.54);
        ctx.stroke();

        // Twin crimson precision laser end ticks
        ctx.fillStyle = `rgba(217, 38, 46, ${(0.95 * beamGlowAlpha).toFixed(3)})`;
        ctx.fillRect(beamX - 2.5 * s, -wheelSize * 0.55, 5 * s, 14 * s);
        ctx.fillRect(beamX - 2.5 * s, wheelSize * 0.55 - 14 * s, 5 * s, 14 * s);
        ctx.restore();
      }
    }

    // Subtle post-reveal metallic glint sweep across the diamond-cut face
    if (layers.studioSheenSweep && t > 5.15) {
      const glintT = progress(t, 5.2, 6.25);
      drawDiagonalSheen(ctx, wheelCx, wheelCy, wheelSize, glintT, 0.28);
    }
  }

  // 3. Bottom SENA // 2P Editorial Poster Typography
  const copyIn = easeOutQuart(progress(t, 3.05, 3.85));
  const copyOut = easeInCubic(progress(t, 6.26, 6.66));
  const copyAlpha = copyIn * (1 - copyOut);

  if (copyAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = copyAlpha;
    const copyShiftY = (1 - copyIn) * 26 * s + copyOut * 42 * s;
    ctx.translate(0, copyShiftY);

    // Primary bold title: DESTINY // BKMF
    ctx.fillStyle = '#1B1E23';
    ctx.font = `900 ${Math.round(54 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const headline = `${copy.modelName.toUpperCase()} // ${copy.finishCode.toUpperCase()}`;
    drawTrackedText(ctx, headline, width * 0.5, height * 0.768, 1.5 * s, 'center');

    // Subtitle: BLACK MACHINE FACE
    ctx.fillStyle = '#2E323A';
    ctx.font = `700 ${Math.round(22 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    drawTrackedText(
      ctx,
      copy.finishLabel.toUpperCase(),
      width * 0.5,
      height * 0.812,
      4.2 * s,
      'center'
    );

    // Credit line: BY TEAM A-LINE WHEELS
    ctx.fillStyle = '#7C828E';
    ctx.font = `500 ${Math.round(13.5 * s)}px "Plus Jakarta Sans", sans-serif`;
    drawTrackedText(
      ctx,
      `BY ${copy.brandName.toUpperCase()} WHEELS`,
      width * 0.5,
      height * 0.844,
      2.6 * s,
      'center'
    );

    // Bottom Motorsport Wordmark: TEAM A-LINE with signature crimson accent
    const badgeY = height * 0.908;
    ctx.save();
    ctx.translate(width * 0.5, badgeY);
    ctx.transform(1, 0, -0.18, 1, 0, 0); // crisp motorsport italic slant
    ctx.fillStyle = '#14161A';
    ctx.font = `900 ${Math.round(24 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    drawTrackedText(ctx, copy.brandName.toUpperCase(), 0, 0, 3.2 * s, 'center');
    ctx.fillStyle = '#D9262E';
    ctx.fillRect(-52 * s, 7 * s, 104 * s, Math.max(2, 2.8 * s));
    ctx.restore();

    ctx.restore();
  }
}

// ── SCENE 2 Renderer (6.75–10.65s): Swiss Brutalist Spec Wall & X-Ray Pulse ──
function renderScene2SwissSpec(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  sprites: RegisteredWheelSprites | null,
  copy: AlineDestinyCustomCopy,
  layers: AlineDestinyLayerFlags
): void {
  const s = width / 720;

  // Crisp gallery-white studio backdrop
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  const enterT = easeOutQuint(progress(t, 6.68, 7.42));
  const matchPrepT = layers.streetMatchCut
    ? easeInOutQuint(progress(t, 10.18, 10.68))
    : 0;
  const wallDrift = progress(t, 6.75, 10.65);

  // 1. Giant Cropped Architectural Marquee Typography PHYSICALLY BEHIND THE WHEEL (RIAN // 2P!)
  if (layers.swissKineticBackdrop) {
    const bgTypeAlpha = enterT * (1 - matchPrepT);
    if (bgTypeAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = bgTypeAlpha;

      // Top giant charcoal headline: DESTINY //
      const topX = lerp(-68 * s, 16 * s, enterT) + wallDrift * 28 * s;
      ctx.fillStyle = '#1E2126';
      ctx.font = `900 ${Math.round(154 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`${copy.modelName.toUpperCase()} //`, topX, height * 0.168);

      // Second giant silver-grey layer tucked directly behind upper wheel rim: BKMF
      const silverX = lerp(95 * s, -22 * s, enterT) - wallDrift * 34 * s;
      ctx.fillStyle = '#C7CCD3';
      ctx.font = `900 ${Math.round(166 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(copy.finishCode.toUpperCase(), silverX, height * 0.312);

      // Upper-right clean secondary label: SPLIT 5-SPOKE
      ctx.fillStyle = '#9BA0A9';
      ctx.font = `700 ${Math.round(21 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'right';
      drawTrackedText(
        ctx,
        copy.finishLabel.toUpperCase(),
        width - 26 * s,
        height * 0.254 + (1 - enterT) * 14 * s,
        1.6 * s,
        'right'
      );

      // Subtle architectural left-side hairline spec ticks
      ctx.fillStyle = '#8C929D';
      ctx.font = `600 ${Math.round(11 * s)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText('01 / DIAMOND-CUT FACE', 28 * s, height * 0.805);
      ctx.fillText('02 / GLOSS BLACK BARREL', 28 * s, height * 0.828);
      ctx.fillText('03 / 4H & MULTI-PCD', 28 * s, height * 0.851);

      ctx.restore();
    }
  }

  // 2. Hero Wheel Coordinates — Glides toward exact Street Photo Hub during Match-Cut!
  // On the real street photo (73817e38...webp), wheel hub sits at (0.56 W, 0.595 H), diameter ~0.64 W
  const restCx = width * 0.5;
  const restCy = height * 0.475;
  const restSize = width * 0.87;

  const targetCx = width * 0.56;
  const targetCy = height * 0.595;
  const targetSize = width * 0.67;

  const wheelCx = lerp(restCx, targetCx, matchPrepT);
  const wheelCy = lerp(restCy, targetCy, matchPrepT);
  const wheelSize = lerp(restSize, targetSize, matchPrepT);

  // Grounded studio floor shadow beneath center wheel
  drawRianFloorShadow(ctx, wheelCx, wheelCy, wheelSize, enterT * (1 - matchPrepT));

  // 3. Mirrored Secondary Echo Rim Peeking from Bottom Border (RIAN // 2P Signature!)
  if (sprites && layers.swissKineticBackdrop) {
    const echoIn = easeOutQuint(progress(t, 6.82, 7.65));
    const echoOut = easeInCubic(progress(t, 10.05, 10.55));
    const echoVis = echoIn * (1 - echoOut);
    if (echoVis > 0.01) {
      const echoSize = width * 0.84;
      const echoCy = lerp(height * 1.32, height * 1.075, echoIn) + echoOut * height * 0.25;
      ctx.save();
      ctx.globalAlpha = echoVis;
      ctx.drawImage(
        sprites.realPhoto,
        width * 0.5 - echoSize * 0.5,
        echoCy - echoSize * 0.5,
        echoSize,
        echoSize
      );
      ctx.restore();
    }
  }

  // 4. Foreground Hero Real 2K Photo + Live Blueprint X-Ray Ring Pulse
  if (sprites) {
    const left = wheelCx - wheelSize * 0.5;
    const top = wheelCy - wheelSize * 0.5;

    // Draw pristine real 2K photograph
    ctx.drawImage(sprites.realPhoto, left, top, wheelSize, wheelSize);

    // Live Radial Blueprint X-Ray Pulse (7.85s – 9.35s)
    if (layers.blueprintXrayPulse) {
      const pulseRaw = progress(t, 7.85, 9.35);
      if (pulseRaw > 0.002 && pulseRaw < 0.998) {
        const pulseEased = easeInOutQuart(pulseRaw);
        const maxR = wheelSize * 0.52;
        const ringR = lerp(wheelSize * 0.04, maxR * 1.18, pulseEased);
        const bandW = wheelSize * 0.16;
        const innerR = Math.max(0, ringR - bandW);
        const ringAlpha = Math.sin(pulseRaw * Math.PI);

        // Clip radial ring band to reveal crisp ink blueprint linework inside the wave!
        ctx.save();
        ctx.beginPath();
        ctx.arc(wheelCx, wheelCy, ringR, 0, Math.PI * 2);
        if (innerR > 0) {
          ctx.arc(wheelCx, wheelCy, innerR, 0, Math.PI * 2, true);
        }
        ctx.clip();
        ctx.globalAlpha = clamp(ringAlpha * 1.15, 0, 1);
        ctx.drawImage(sprites.inkOnWhite, left, top, wheelSize, wheelSize);
        ctx.restore();

        // Sleek caliper scan ring outline
        ctx.save();
        ctx.strokeStyle = `rgba(217, 38, 46, ${(0.72 * ringAlpha).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, 2.2 * s);
        ctx.beginPath();
        ctx.arc(wheelCx, wheelCy, Math.min(ringR, maxR), 0, Math.PI * 2);
        ctx.stroke();

        if (innerR > 4 && innerR < maxR) {
          ctx.strokeStyle = `rgba(28, 32, 40, ${(0.35 * ringAlpha).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, 1.3 * s);
          ctx.beginPath();
          ctx.arc(wheelCx, wheelCy, innerR, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Brief Ink-Lock Flash right before bursting onto the Street Car (10.35s – 10.68s)
    if (layers.streetMatchCut && t > 10.32) {
      const inkLock = easeInCubic(progress(t, 10.34, 10.66));
      if (inkLock > 0.01) {
        ctx.save();
        ctx.globalAlpha = inkLock * 0.92;
        ctx.drawImage(sprites.inkOnWhite, left, top, wheelSize, wheelSize);
        ctx.restore();
      }
    }
  }

  // 5. Bottom-Right Vertical Rotated Margin Copy (RIAN // 2P Signature!)
  const vertAlpha = enterT * (1 - matchPrepT);
  if (vertAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = vertAlpha;
    ctx.translate(width - 38 * s, height * 0.945 + (1 - enterT) * 28 * s);
    ctx.rotate(-Math.PI * 0.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#1E2126';
    ctx.font = `700 ${Math.round(18 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${copy.modelName.toUpperCase()} - ${copy.finishCode.toUpperCase()}`, 0, -22 * s);

    ctx.fillStyle = '#3B404A';
    ctx.font = `800 ${Math.round(19 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`[${copy.brandName.toUpperCase()}] `, 0, 2 * s);
    const prefixW = ctx.measureText(`[${copy.brandName.toUpperCase()}] `).width;
    ctx.fillStyle = '#6E7480';
    ctx.font = `600 ${Math.round(17 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('SPLIT 5-SPOKE', prefixW, 2 * s);
    ctx.restore();
  }
}

// ── SCENE 3 Renderer (10.65–14.50s): Fitted on the Street (Clean Hold, No Outro!) ──
function renderScene3StreetReveal(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  carImg: HTMLImageElement | null,
  sprites: RegisteredWheelSprites | null,
  copy: AlineDestinyCustomCopy,
  layers: AlineDestinyLayerFlags
): void {
  const s = width / 720;

  // Weighty low-angle automotive push-out settling cleanly into rock-steady hero hold
  const glideT = easeOutQuart(progress(t, 10.65, 14.25));
  const camScale = lerp(1.125, 1.01, glideT);
  const anchorXNorm = 0.56;
  const anchorYNorm = 0.595;

  // Draw the full-bleed real street photograph of the slammed black Golf
  drawStreetCarPhoto(
    ctx,
    carImg,
    width,
    height,
    camScale,
    anchorXNorm,
    anchorYNorm,
    lerp(-10 * s, 0, glideT),
    lerp(8 * s, 0, glideT)
  );

  // Brief glowing white-ink contour echo locked over the fitted wheel as iris opens (10.65–11.30s)
  if (sprites && layers.streetMatchCut) {
    const echoFade = 1 - easeOutCubic(progress(t, 10.65, 11.28));
    if (echoFade > 0.01) {
      const rimCx = width * anchorXNorm;
      const rimCy = height * anchorYNorm;
      const rimSize = width * 0.67 * lerp(1.0, 1.06, 1 - echoFade);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = echoFade * 0.72;
      ctx.drawImage(
        sprites.inkOnBlack,
        rimCx - rimSize * 0.5,
        rimCy - rimSize * 0.5,
        rimSize,
        rimSize
      );
      ctx.restore();
    }
  }

  // Subtle sunlight / diamond-cut metallic sheen gliding across the fitted wheel rim (12.00–13.15s)
  if (layers.studioSheenSweep) {
    const glintT = progress(t, 12.0, 13.15);
    if (glintT > 0 && glintT < 1) {
      drawDiagonalSheen(
        ctx,
        width * anchorXNorm,
        height * anchorYNorm,
        width * 0.64,
        glintT,
        0.24
      );
    }
  }

  // Minimal Editorial Sky-Zone Header & Bottom Asphalt Spec Line (leaves wheel & car 100% hero!)
  if (layers.streetSpecHud) {
    const hudIn = easeOutQuart(progress(t, 11.15, 11.88));
    if (hudIn > 0.01) {
      ctx.save();
      ctx.globalAlpha = hudIn;

      // Top soft sky readability gradient (blends invisibly into bright overcast sky)
      const topScrim = ctx.createLinearGradient(0, 0, 0, height * 0.17);
      topScrim.addColorStop(0, 'rgba(248, 249, 251, 0.72)');
      topScrim.addColorStop(0.65, 'rgba(248, 249, 251, 0.25)');
      topScrim.addColorStop(1, 'rgba(248, 249, 251, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, width, height * 0.17);

      // Top-left brand & model stamp over overcast sky
      const padX = 30 * s;
      const topY = 52 * s + (1 - hudIn) * -12 * s;
      ctx.fillStyle = '#111318';
      ctx.font = `900 ${Math.round(24 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      drawTrackedText(ctx, copy.brandName.toUpperCase(), padX, topY, 2.2 * s, 'left');

      // Subtle crimson slash + DESTINY // BKMF
      ctx.fillStyle = '#D9262E';
      ctx.fillRect(padX, topY + 11 * s, 26 * s, Math.max(2, 2.5 * s));
      ctx.fillStyle = '#373C45';
      ctx.font = `700 ${Math.round(14.5 * s)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
      drawTrackedText(
        ctx,
        `${copy.modelName.toUpperCase()} // ${copy.finishCode.toUpperCase()}`,
        padX + 36 * s,
        topY + 17 * s,
        2.2 * s,
        'left'
      );

      // Top-right clean street badge (no pill — crisp editorial hairline + crimson dot)
      const rightX = width - padX;
      ctx.fillStyle = '#1F232A';
      ctx.font = `700 ${Math.round(12.5 * s)}px "JetBrains Mono", monospace`;
      drawTrackedText(ctx, copy.streetTag.toUpperCase(), rightX, topY - 2 * s, 1.8 * s, 'right');

      ctx.fillStyle = '#D9262E';
      ctx.beginPath();
      ctx.arc(rightX - 4 * s, topY + 13 * s, 3.6 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#525866';
      ctx.font = `600 ${Math.round(11.5 * s)}px "Plus Jakarta Sans", sans-serif`;
      drawTrackedText(
        ctx,
        copy.finishLabel.toUpperCase(),
        rightX - 16 * s,
        topY + 17 * s,
        1.5 * s,
        'right'
      );

      // Bottom subtle dark asphalt gradient + single-line engineering spec footer
      const botScrim = ctx.createLinearGradient(0, height * 0.87, 0, height);
      botScrim.addColorStop(0, 'rgba(6, 7, 10, 0)');
      botScrim.addColorStop(1, 'rgba(6, 7, 10, 0.72)');
      ctx.fillStyle = botScrim;
      ctx.fillRect(0, height * 0.87, width, height * 0.13);

      ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
      ctx.font = `600 ${Math.round(12.5 * s)}px "Archivo", "JetBrains Mono", monospace`;
      drawTrackedText(
        ctx,
        `${copy.designSpec.toUpperCase()}  ·  ${copy.finishCode.toUpperCase()}`,
        width * 0.5,
        height - 34 * s + (1 - hudIn) * 14 * s,
        2.2 * s,
        'center'
      );

      ctx.restore();
    }
  }
}

// ── Main Frame Entrypoint ──
export function renderAlineDestinyFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: AlineDestinyLayerFlags,
  copy: AlineDestinyCustomCopy,
  customImages?: AlineDestinyImages
): void {
  const t = ((timeSec % ALINE_DESTINY_DURATION) + ALINE_DESTINY_DURATION) % ALINE_DESTINY_DURATION;

  const photoImg =
    customImages?.wheelPhoto ?? getOrLoadDefaultImage(ALINE_DESTINY_PHOTO_URL);
  const inkImg =
    customImages?.wheelInk ?? getOrLoadDefaultImage(ALINE_DESTINY_INK_URL);
  const carImg =
    customImages?.carFitted ?? getOrLoadDefaultImage(ALINE_DESTINY_CAR_URL);

  let sprites: RegisteredWheelSprites | null = null;
  if (photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
    const inkReady = inkImg && inkImg.complete && inkImg.naturalWidth > 0 ? inkImg : null;
    const cacheKey = `${photoImg.src}|${inkReady ? inkReady.src : 'none'}`;
    sprites = buildRegisteredSprites(photoImg, inkReady, cacheKey);
  }

  ctx.save();
  ctx.clearRect(0, 0, width, height);

  // Determine active scene & seamless transition windows
  const introEnd = 2.85;
  const shutterStart = 2.52;
  const shutterEnd = 2.98;
  const scene2Start = 6.75;
  const streetIrisStart = 10.65;
  const streetIrisEnd = 11.35;

  if (!layers.obsidianIntro && t < introEnd) {
    // If Intro is toggled off, hold crisp Scene 1 ink pose
    renderScene1InkToAlloy(ctx, width, height, 3.05, sprites, copy, layers);
    ctx.restore();
    return;
  }

  if (t < shutterStart) {
    // Pure Intro (Obsidian Spec Sheet)
    renderObsidianIntro(ctx, width, height, t, sprites, copy, layers);
  } else if (t < shutterEnd) {
    // Architectural Bottom-to-Top Gallery-White Shutter Wipe (Obsidian → White Studio)
    renderObsidianIntro(ctx, width, height, t, sprites, copy, layers);

    const wipeT = easeInOutQuint(progress(t, shutterStart, shutterEnd));
    const cutY = lerp(height, 0, wipeT);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, cutY, width, height - cutY);
    ctx.clip();
    renderScene1InkToAlloy(ctx, width, height, t, sprites, copy, layers);
    ctx.restore();

    // Crisp leading architectural hairline along the rising shutter seam
    const seamAlpha = Math.sin(wipeT * Math.PI);
    ctx.save();
    ctx.fillStyle = `rgba(217, 38, 46, ${(0.85 * seamAlpha).toFixed(3)})`;
    ctx.fillRect(0, cutY - 2, width, 3);
    ctx.restore();
  } else if (t < scene2Start) {
    // Scene 1: Gallery-White Studio Poster + Live Ink-to-Alloy Laser Morph
    renderScene1InkToAlloy(ctx, width, height, t, sprites, copy, layers);
  } else if (t < streetIrisStart) {
    // Scene 2: Swiss Brutalist Spec Wall + Mirrored Echo Rim + X-Ray Pulse
    renderScene2SwissSpec(ctx, width, height, t, sprites, copy, layers);
  } else if (t < streetIrisEnd && layers.streetMatchCut) {
    // Seamless Hub-Anchored Radial Aperture Match-Cut onto the Fitted Black Golf!
    renderScene2SwissSpec(ctx, width, height, streetIrisStart - 0.001, sprites, copy, layers);

    const irisT = easeOutQuint(progress(t, streetIrisStart, streetIrisEnd));
    const hubX = width * 0.56;
    const hubY = height * 0.595;
    const maxRadius = Math.hypot(width, height) * 0.92;
    const irisRadius = lerp(width * 0.04, maxRadius, irisT);

    ctx.save();
    ctx.beginPath();
    ctx.arc(hubX, hubY, irisRadius, 0, Math.PI * 2);
    ctx.clip();
    renderScene3StreetReveal(ctx, width, height, t, carImg, sprites, copy, layers);
    ctx.restore();

    // Razor-sharp aperture edge flash ring
    const ringAlpha = (1 - irisT) * 0.85;
    if (ringAlpha > 0.02) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${ringAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(2, (width / 720) * 4 * (1 - irisT * 0.6));
      ctx.beginPath();
      ctx.arc(hubX, hubY, irisRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Scene 3: Full-Bleed Fitted Street Reveal holding cleanly at 14.50s (No Outro!)
    renderScene3StreetReveal(ctx, width, height, t, carImg, sprites, copy, layers);
  }

  ctx.restore();
}
