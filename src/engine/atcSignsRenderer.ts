import {
  ATC_SIGNS_DURATION,
  ATC_SIGN_ASSETS,
  AtcSignsCustomCopy,
  AtcSignsLayerFlags,
} from './atcSignsTimeline';
import { clamp, invLerp, lerp } from './timeline';

/**
 * Project 32 — "Alberton Tyre Clinic: 6 Signs You Need To Visit Us"
 * Clean dark-studio 4:5 commercial (15.00s / 900 frames @ 60fps):
 * - Solid almost-black (#0B0B0D) background with zero behind-card text
 * - Opens on a tight, balanced 3×2 grid of all 6 unique tyre photos (no center card, no blank voids)
 * - All 6 rounded photo cards glide together & merge into the white "6 SIGNS TO VISIT US" hero card
 * - Bold 548px-wide hero whip-slide carousel with clean headings seated directly below each photo
 * - Resolves onto the crisp white Alberton Tyre Clinic Visit Card, then fans back out to the 3×2 grid
 */

const REF_W = 720;
const REF_H = 900;
const BG_ALMOST_BLACK = '#0B0B0D';

function easeInOutQuint(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 16 * c * c * c * c * c : 1 - Math.pow(-2 * c + 2, 5) / 2;
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

// --- Real 6-Photo Preloader Cache ---
const loadedSignImages: (HTMLImageElement | null)[] = ATC_SIGN_ASSETS.map(() => null);
let preloadStarted = false;

function ensureSignPhotosLoaded(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;
  ATC_SIGN_ASSETS.forEach((asset, idx) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      loadedSignImages[idx] = img;
    };
    img.src = asset.src;
  });
}

function getSignPhoto(
  index: number,
  customPhotos?: HTMLImageElement[]
): HTMLImageElement | null {
  ensureSignPhotosLoaded();
  if (customPhotos && customPhotos.length > 0) {
    const custom = customPhotos[index % customPhotos.length];
    if (custom && custom.complete && custom.naturalWidth > 0) return custom;
  }
  const builtIn = loadedSignImages[index % loadedSignImages.length];
  if (builtIn && builtIn.complete && builtIn.naturalWidth > 0) return builtIn;
  return null;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focusY = 0.5,
  extraZoom = 1
): void {
  const imgR = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxR = w / Math.max(1, h);
  let drawW = w;
  let drawH = h;
  if (imgR > boxR) {
    drawH = h * extraZoom;
    drawW = drawH * imgR;
  } else {
    drawW = w * extraZoom;
    drawH = drawW / imgR;
  }
  const dx = x + (w - drawW) * 0.5;
  const dy = y + (h - drawH) * focusY;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function getSignHeading(index: number, copy: AtcSignsCustomCopy): string {
  const headings = [
    copy.sign1Title,
    copy.sign2Title,
    copy.sign3Title,
    copy.sign4Title,
    copy.sign5Title,
    copy.sign6Title,
  ];
  return headings[index % 6];
}

// --- Plate 1: Clean, Unobstructed Real Tyre Photo (Zero Text On Image!) ---
function drawCleanSignPhoto(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  signIndex: number,
  isHeroScale: boolean,
  kenBurnsT: number,
  customPhotos?: HTMLImageElement[]
): void {
  const asset = ATC_SIGN_ASSETS[signIndex % ATC_SIGN_ASSETS.length];
  const img = getSignPhoto(signIndex, customPhotos);

  ctx.fillStyle = '#141518';
  ctx.fillRect(0, 0, w, h);

  const extraZoom = isHeroScale ? lerp(1.01, 1.055, clamp(kenBurnsT, 0, 1)) : 1.015;

  if (img) {
    drawImageCover(ctx, img, 0, 0, w, h, asset.focusY, extraZoom);
  } else {
    ctx.fillStyle = '#1B1C20';
    ctx.fillRect(0, 0, w, h);
  }
}

// --- Below-Image Heading (Rendered Cleanly Beneath Photo Frame on #0B0B0D) ---
function drawBelowPhotoHeading(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  cardW: number,
  signIndex: number,
  copy: AtcSignsCustomCopy,
  isHero: boolean,
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  const asset = ATC_SIGN_ASSETS[signIndex % ATC_SIGN_ASSETS.length];
  const heading = getSignHeading(signIndex, copy).toUpperCase();

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  if (isHero) {
    const numStr = asset.number;
    const titleSize = 31;
    const numSize = 31;
    const gap = 14;

    ctx.font = `700 ${numSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    const numW = ctx.measureText(numStr).width;

    let fittedSize = titleSize;
    ctx.font = `800 ${fittedSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    const maxTitleW = cardW - numW - gap;
    const titleW = ctx.measureText(heading).width;
    if (titleW > maxTitleW && titleW > 0) {
      fittedSize = Math.max(18, fittedSize * (maxTitleW / titleW));
      ctx.font = `800 ${fittedSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    }
    const finalTitleW = ctx.measureText(heading).width;
    const totalW = numW + gap + finalTitleW;
    const startX = cx - totalW * 0.5;
    const baselineY = topY + 26;

    ctx.fillStyle = '#FA120B';
    ctx.font = `700 ${numSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(numStr, startX, baselineY);

    ctx.fillStyle = '#F5F5F7';
    ctx.font = `800 ${fittedSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.fillText(heading, startX + numW + gap, baselineY);
  } else {
    const leftX = cx - cardW * 0.5 + 2;
    const y = topY + 11;

    ctx.fillStyle = '#FA120B';
    ctx.font = '700 11.5px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(asset.number, leftX, y);

    const numW = ctx.measureText(asset.number).width;
    ctx.fillStyle = 'rgba(245, 245, 247, 0.92)';
    let fontSize = 11.5;
    ctx.font = `700 ${fontSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    const maxW = cardW - numW - 8;
    const mW = ctx.measureText(heading).width;
    if (mW > maxW && mW > 0) {
      fontSize = Math.max(8.5, fontSize * (maxW / mW));
      ctx.font = `700 ${fontSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    }
    ctx.fillText(heading, leftX + numW + 6, y);
  }

  ctx.restore();
}

// --- Plate 2: Pure-White Swiss Opener Specimen Card ("6 SIGNS TO VISIT US") ---
function drawOpenerSpecimenCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: AtcSignsCustomCopy
): void {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Numeral ticks rapidly 1 -> 6 as the 6 tyre cards converge into this card
  let displayNum = copy.openerNumber;
  if (t < 1.22) {
    const seq = ['1', '2', '3', '4', '5', copy.openerNumber];
    const idx = clamp(Math.floor(invLerp(0.84, 1.2, t) * seq.length), 0, seq.length - 1);
    displayNum = seq[idx];
  }

  ctx.fillStyle = '#141414';
  ctx.font = `600 ${Math.round(w * 0.036)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('ALBERTON TYRE CLINIC', w * 0.075, h * 0.065);

  ctx.fillStyle = '#FA120B';
  ctx.fillRect(w * 0.875, h * 0.068, w * 0.044, w * 0.044);

  ctx.fillStyle = '#0D0D0D';
  ctx.font = `800 ${Math.round(h * 0.44)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(displayNum, w * 0.5, h * 0.44);

  const dotSize = w * 0.058;
  ctx.fillStyle = '#FA120B';
  ctx.fillRect(w * 0.5 - dotSize * 0.5, h * 0.68, dotSize, dotSize);

  ctx.strokeStyle = 'rgba(15, 15, 15, 0.16)';
  ctx.lineWidth = Math.max(1, w * 0.003);
  ctx.beginPath();
  ctx.moveTo(w * 0.075, h * 0.81);
  ctx.lineTo(w * 0.925, h * 0.81);
  ctx.stroke();

  ctx.fillStyle = '#141414';
  ctx.font = `700 ${Math.round(w * 0.06)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.openerSubtitle.toUpperCase(), w * 0.5, h * 0.885);
}

// --- Plate 3: High-Contrast Crisp White Alberton Tyre Clinic Visit & Contact Card ---
function drawClinicVisitCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  copy: AtcSignsCustomCopy
): void {
  ctx.fillStyle = '#F5F5F5';
  ctx.fillRect(0, 0, w, h);

  // Sharp top crimson rule
  ctx.fillStyle = '#FA120B';
  ctx.fillRect(0, 0, w, Math.max(4, h * 0.018));

  const padX = w * 0.08;
  const maxTextW = w - padX * 2;

  const fitText = (
    text: string,
    weight: number,
    basePx: number,
    x: number,
    y: number,
    color: string
  ) => {
    ctx.fillStyle = color;
    let size = Math.max(6, Math.round(basePx));
    ctx.font = `${weight} ${size}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    const measured = ctx.measureText(text).width;
    if (measured > maxTextW && measured > 0) {
      size = Math.max(5.5, size * (maxTextW / measured));
      ctx.font = `${weight} ${size}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    }
    ctx.fillText(text, x, y);
  };

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  fitText('ALBERTON', 800, w * 0.116, padX, h * 0.085, '#0D0D10');
  fitText('TYRE CLINIC', 800, w * 0.116, padX, h * 0.19, '#0D0D10');
  fitText(copy.ctaLine.toUpperCase(), 700, w * 0.046, padX, h * 0.326, '#FA120B');

  ctx.strokeStyle = 'rgba(13, 13, 16, 0.16)';
  ctx.lineWidth = Math.max(1, w * 0.003);
  ctx.beginPath();
  ctx.moveTo(padX, h * 0.41);
  ctx.lineTo(w - padX, h * 0.41);
  ctx.stroke();

  fitText('VISIT US', 600, w * 0.035, padX, h * 0.448, 'rgba(13, 13, 16, 0.5)');
  fitText(copy.addressLine, 700, w * 0.055, padX, h * 0.498, '#0D0D10');

  fitText('CALL / WHATSAPP', 600, w * 0.035, padX, h * 0.6, 'rgba(13, 13, 16, 0.5)');
  const phoneParts = copy.phoneLine.split('·').map((s) => s.trim()).filter(Boolean);
  if (phoneParts.length >= 2) {
    fitText(phoneParts[0], 800, w * 0.058, padX, h * 0.65, '#0D0D10');
    fitText(phoneParts[1], 600, w * 0.052, padX, h * 0.722, '#222328');
  } else {
    fitText(copy.phoneLine, 800, w * 0.055, padX, h * 0.656, '#0D0D10');
  }

  ctx.strokeStyle = 'rgba(13, 13, 16, 0.16)';
  ctx.beginPath();
  ctx.moveTo(padX, h * 0.824);
  ctx.lineTo(w - padX, h * 0.824);
  ctx.stroke();

  fitText(copy.websiteLine, 600, w * 0.046, padX, h * 0.866, '#0D0D10');
}

// --- Persistent 4-Corner Swiss Chrome (Light-on-Dark) ---
function drawCornerChrome(
  ctx: CanvasRenderingContext2D,
  copy: AtcSignsCustomCopy
): void {
  ctx.save();
  ctx.fillStyle = '#F5F5F7';
  ctx.font = '900 18px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.brandWordmark.toUpperCase(), 26, 24);

  const wmW = ctx.measureText(copy.brandWordmark.toUpperCase()).width;
  ctx.fillStyle = '#FA120B';
  ctx.fillRect(26 + wmW + 5, 29, 5, 5);

  ctx.fillStyle = 'rgba(245, 245, 247, 0.78)';
  ctx.font = '500 11px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.topRightTag.toUpperCase(), REF_W - 26, 28);

  ctx.fillStyle = 'rgba(245, 245, 247, 0.65)';
  ctx.font = '500 10.5px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'left';
  ctx.fillText(copy.footerLeft.toUpperCase(), 26, REF_H - 22);

  ctx.textAlign = 'center';
  ctx.fillText(copy.footerCenter.toUpperCase(), REF_W * 0.5, REF_H - 22);

  ctx.textAlign = 'right';
  ctx.fillText(copy.footerRight.toUpperCase(), REF_W - 26, REF_H - 22);
  ctx.restore();
}

// --- Helper: Draw a Slightly Rounded Card with Optional Rotation, Alpha & Depth Shadow ---
function drawRoundedClippedCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  radius: number,
  subtleBorder: boolean,
  drawFn: (w: number, h: number) => void,
  options?: {
    alpha?: number;
    rotationDeg?: number;
    shadowStrength?: number;
    borderAlpha?: number;
  }
): void {
  const alpha = options?.alpha ?? 1;
  if (alpha <= 0.005) return;
  if (cx + w * 0.6 < -60 || cx - w * 0.6 > REF_W + 60) return;
  if (cy + h * 0.6 < -60 || cy - h * 0.6 > REF_H + 60) return;

  const rotRad = ((options?.rotationDeg ?? 0) * Math.PI) / 180;
  const shadow = options?.shadowStrength ?? 0;

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  if (rotRad !== 0) ctx.rotate(rotRad);
  ctx.translate(-w * 0.5, -h * 0.5);

  // Subtle depth shadow while cards glide over each other during merge/fan-out
  if (shadow > 0.01) {
    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${(0.55 * shadow).toFixed(3)})`;
    ctx.shadowBlur = 28 * shadow;
    ctx.shadowOffsetY = 10 * shadow;
    traceRoundedRect(ctx, 0, 0, w, h, radius);
    ctx.fillStyle = '#0B0B0D';
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  traceRoundedRect(ctx, 0, 0, w, h, radius);
  ctx.clip();
  drawFn(w, h);
  ctx.restore();

  if (subtleBorder) {
    traceRoundedRect(ctx, 0.5, 0.5, w - 1, h - 1, Math.max(1, radius - 0.5));
    ctx.strokeStyle = `rgba(255, 255, 255, ${(options?.borderAlpha ?? 0.14).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.restore();
}

// --- 3×2 Grid Slot Geometry (Zero Center Card, Flush 26px Side Margins, Balanced Vertical Rhythm) ---
interface GridSlot {
  photoIndex: number;
  col: number; // -1, 0, 1
  row: number; // 0, 1
  cx: number;
  cy: number;
  stagger: number; // seconds delay during converge/fan-out
  tiltSign: number;
}

const GRID_CARD_W = 212;
const GRID_CARD_H = 290;
const GRID_RADIUS = 13;
const GRID_PITCH_X = 228; // 212px card + 16px clean gutter -> 26px flush side margins
const GRID_ROW_Y = [271, 613]; // symmetrical 82px margins below top chrome & above bottom chrome

const HERO_W = 548; // generous hero card width (86px clean margin left & right)
const HERO_CARD_H = 672; // Opener & Clinic Visit Card height
const HERO_CARD_CY = 452;
const HERO_PHOTO_H = 640; // Tyre photo height with breathing space for bold heading directly beneath
const HERO_PHOTO_CY = 414;
const HERO_RADIUS = 20;

const SIX_GRID_SLOTS: GridSlot[] = [
  { photoIndex: 0, col: -1, row: 0, cx: REF_W * 0.5 - GRID_PITCH_X, cy: GRID_ROW_Y[0], stagger: 0.0, tiltSign: -1 },
  { photoIndex: 1, col: 0, row: 0, cx: REF_W * 0.5, cy: GRID_ROW_Y[0], stagger: 0.05, tiltSign: 0.35 },
  { photoIndex: 2, col: 1, row: 0, cx: REF_W * 0.5 + GRID_PITCH_X, cy: GRID_ROW_Y[0], stagger: 0.02, tiltSign: 1 },
  { photoIndex: 3, col: -1, row: 1, cx: REF_W * 0.5 - GRID_PITCH_X, cy: GRID_ROW_Y[1], stagger: 0.02, tiltSign: 1 },
  { photoIndex: 4, col: 0, row: 1, cx: REF_W * 0.5, cy: GRID_ROW_Y[1], stagger: 0.06, tiltSign: -0.35 },
  { photoIndex: 5, col: 1, row: 1, cx: REF_W * 0.5 + GRID_PITCH_X, cy: GRID_ROW_Y[1], stagger: 0.0, tiltSign: -1 },
];

// --- Master 60fps Renderer ---
export function renderAtcSignsFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSeconds: number,
  layers: AtcSignsLayerFlags,
  copy: AtcSignsCustomCopy,
  customPhotos?: HTMLImageElement[]
): void {
  ensureSignPhotosLoaded();

  const t = ((timeSeconds % ATC_SIGNS_DURATION) + ATC_SIGNS_DURATION) % ATC_SIGNS_DURATION;

  // 1. Solid Almost-Black Background (#0B0B0D) edge-to-edge
  ctx.save();
  ctx.fillStyle = BG_ALMOST_BLACK;
  ctx.fillRect(0, 0, width, height);

  // Fit 720×900 Swiss logical stage proportionally into any aspect ratio
  const scale = Math.min(width / REF_W, height / REF_H);
  const offsetX = (width - REF_W * scale) * 0.5;
  const offsetY = (height - REF_H * scale) * 0.5;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  const isIntroConvergePhase = t < 1.25;
  const isHeroCarouselPhase = t >= 1.25 && t < 13.68;
  const isOutroFanOutPhase = t >= 13.68;

  // 2. Stage A (0.00s – 1.25s): Tight 3×2 Grid of All 6 Tyre Cards -> Converge Together into the "6 SIGNS" Card
  if (isIntroConvergePhase) {
    const convergeStart = 0.42;
    const convergeDur = 0.68;
    const headingAlpha = 1 - easeOutCubic(invLerp(convergeStart, convergeStart + 0.22, t));

    if (layers.galleryGridRows) {
      // Draw outer cards first, inner cards on top as they merge cleanly into a stack
      const drawOrder = [0, 2, 3, 5, 1, 4];
      for (const idx of drawOrder) {
        const slot = SIX_GRID_SLOTS[idx];
        const rawP = invLerp(convergeStart + slot.stagger, convergeStart + slot.stagger + convergeDur, t);
        const p = easeInOutQuint(rawP);

        const cx = lerp(slot.cx, REF_W * 0.5, p);
        const cy = lerp(slot.cy, HERO_CARD_CY, p);
        const w = lerp(GRID_CARD_W, HERO_W, p);
        const h = lerp(GRID_CARD_H, HERO_CARD_H, p);
        const rad = lerp(GRID_RADIUS, HERO_RADIUS, p);

        const flightArc = Math.sin(p * Math.PI);
        const rotDeg = slot.tiltSign * 3.0 * flightArc;

        // Cards fade smoothly behind the white "6 SIGNS" card once fully stacked
        const cardAlpha = 1 - easeInOutQuint(invLerp(0.96, 1.18, t));

        drawRoundedClippedCard(
          ctx,
          cx,
          cy,
          w,
          h,
          rad,
          layers.subtleCardBorder,
          (cw, ch) => drawCleanSignPhoto(ctx, cw, ch, slot.photoIndex, false, 0, customPhotos),
          {
            alpha: cardAlpha,
            rotationDeg: rotDeg,
            shadowStrength: flightArc * 0.9,
          }
        );

        if (layers.signHeadings && headingAlpha > 0.01) {
          drawBelowPhotoHeading(
            ctx,
            slot.cx,
            slot.cy + GRID_CARD_H * 0.5,
            GRID_CARD_W,
            slot.photoIndex,
            copy,
            false,
            headingAlpha
          );
        }
      }
    }

    // White "6 SIGNS TO VISIT US" card materializes seamlessly right as the 6 cards lock together at center
    const openerReveal = easeInOutQuint(invLerp(0.86, 1.18, t));
    if (openerReveal > 0.005) {
      const popScale = lerp(0.94, 1.0, easeOutCubic(invLerp(0.86, 1.24, t)));
      const flashBorder = 0.14 + 0.35 * Math.sin(invLerp(0.92, 1.24, t) * Math.PI);
      drawRoundedClippedCard(
        ctx,
        REF_W * 0.5,
        HERO_CARD_CY,
        HERO_W * popScale,
        HERO_CARD_H * popScale,
        HERO_RADIUS,
        layers.subtleCardBorder,
        (cw, ch) => drawOpenerSpecimenCard(ctx, cw, ch, t, copy),
        {
          alpha: openerReveal,
          borderAlpha: clamp(flashBorder, 0.14, 0.5),
          shadowStrength: openerReveal * 0.5,
        }
      );
    }
  }

  // 3. Stage B (1.25s – 13.68s): Bold Hero Whip-Slide Carousel (Opener -> 6 Real Tyre Photos -> Clinic Visit Card)
  if (isHeroCarouselPhase) {
    const heroStride = REF_W + 56;

    interface HeroSlide {
      start: number;
      photoIndex?: number;
      render: (w: number, h: number, localT: number) => void;
    }

    const slides: HeroSlide[] = [
      {
        start: 1.25,
        render: (w, h) => drawOpenerSpecimenCard(ctx, w, h, t, copy),
      },
      {
        start: 2.08,
        photoIndex: 0,
        render: (w, h, lt) => drawCleanSignPhoto(ctx, w, h, 0, true, lt / 1.62, customPhotos),
      },
      {
        start: 3.7,
        photoIndex: 1,
        render: (w, h, lt) => drawCleanSignPhoto(ctx, w, h, 1, true, lt / 1.62, customPhotos),
      },
      {
        start: 5.32,
        photoIndex: 2,
        render: (w, h, lt) => drawCleanSignPhoto(ctx, w, h, 2, true, lt / 1.62, customPhotos),
      },
      {
        start: 6.94,
        photoIndex: 3,
        render: (w, h, lt) => drawCleanSignPhoto(ctx, w, h, 3, true, lt / 1.62, customPhotos),
      },
      {
        start: 8.56,
        photoIndex: 4,
        render: (w, h, lt) => drawCleanSignPhoto(ctx, w, h, 4, true, lt / 1.62, customPhotos),
      },
      {
        start: 10.18,
        photoIndex: 5,
        render: (w, h, lt) => drawCleanSignPhoto(ctx, w, h, 5, true, lt / 1.62, customPhotos),
      },
      {
        start: 11.8,
        render: (w, h) => drawClinicVisitCard(ctx, w, h, copy),
      },
    ];

    const whipDur = 0.36;
    let activeSlideFloat = 0;
    for (let i = 1; i < slides.length; i++) {
      const sStart = slides[i].start;
      if (t >= sStart) {
        activeSlideFloat += easeInOutQuint(invLerp(sStart, sStart + whipDur, t));
      }
    }

    for (let i = 0; i < slides.length; i++) {
      const delta = i - activeSlideFloat;
      if (Math.abs(delta) > 1.25) continue;
      const photoIdx = slides[i].photoIndex;
      const isPhotoSlide = photoIdx !== undefined;
      const cardH = isPhotoSlide ? HERO_PHOTO_H : HERO_CARD_H;
      const cardCy = isPhotoSlide ? HERO_PHOTO_CY : HERO_CARD_CY;
      const cx = REF_W * 0.5 + delta * heroStride;
      const localT = Math.max(0, t - slides[i].start);

      drawRoundedClippedCard(
        ctx,
        cx,
        cardCy,
        HERO_W,
        cardH,
        HERO_RADIUS,
        layers.subtleCardBorder,
        (w, h) => slides[i].render(w, h, localT)
      );

      // Bold numbered heading seated directly BELOW each photo (zero subtext, zero text on image!)
      if (layers.signHeadings && photoIdx !== undefined) {
        const headingAlpha = clamp(1 - Math.abs(delta) * 1.15, 0, 1);
        drawBelowPhotoHeading(
          ctx,
          cx,
          cardCy + cardH * 0.5 + 14,
          HERO_W,
          photoIdx,
          copy,
          true,
          headingAlpha
        );
      }
    }
  }

  // 4. Stage C (13.68s – 15.00s): Visit Card Fans Cleanly Outward Back into the 3×2 Grid (Seamless Loop!)
  if (isOutroFanOutPhase) {
    const fanStart = 13.68;
    const fanDur = 0.72;

    // White Clinic Visit Card gently recedes behind the parting photo cards
    const visitFade = 1 - easeInOutQuint(invLerp(fanStart, fanStart + 0.38, t));
    if (visitFade > 0.005) {
      const visitScale = lerp(1.0, 0.9, easeInOutQuint(invLerp(fanStart, fanStart + 0.42, t)));
      drawRoundedClippedCard(
        ctx,
        REF_W * 0.5,
        HERO_CARD_CY,
        HERO_W * visitScale,
        HERO_CARD_H * visitScale,
        HERO_RADIUS,
        layers.subtleCardBorder,
        (cw, ch) => drawClinicVisitCard(ctx, cw, ch, copy),
        { alpha: visitFade }
      );
    }

    if (layers.galleryGridRows) {
      const headingAlpha = easeOutCubic(invLerp(14.22, 14.54, t));
      const drawOrder = [0, 2, 3, 5, 1, 4];

      for (const idx of drawOrder) {
        const slot = SIX_GRID_SLOTS[idx];
        const rawP = invLerp(fanStart + slot.stagger * 0.85, fanStart + slot.stagger * 0.85 + fanDur, t);
        const p = easeInOutQuint(rawP);

        const cx = lerp(REF_W * 0.5, slot.cx, p);
        const cy = lerp(HERO_CARD_CY, slot.cy, p);
        const w = lerp(HERO_W, GRID_CARD_W, p);
        const h = lerp(HERO_CARD_H, GRID_CARD_H, p);
        const rad = lerp(HERO_RADIUS, GRID_RADIUS, p);

        const flightArc = Math.sin(p * Math.PI);
        const rotDeg = -slot.tiltSign * 2.8 * flightArc;
        const cardAlpha = easeOutCubic(invLerp(fanStart + 0.04, fanStart + 0.24, t));

        drawRoundedClippedCard(
          ctx,
          cx,
          cy,
          w,
          h,
          rad,
          layers.subtleCardBorder,
          (cw, ch) => drawCleanSignPhoto(ctx, cw, ch, slot.photoIndex, false, 0, customPhotos),
          {
            alpha: cardAlpha,
            rotationDeg: rotDeg,
            shadowStrength: flightArc * 0.85,
          }
        );

        if (layers.signHeadings && headingAlpha > 0.01) {
          drawBelowPhotoHeading(
            ctx,
            slot.cx,
            slot.cy + GRID_CARD_H * 0.5,
            GRID_CARD_W,
            slot.photoIndex,
            copy,
            false,
            headingAlpha
          );
        }
      }
    }
  }

  // 5. Persistent 4-Corner Swiss Chrome
  if (layers.cornerChrome) {
    drawCornerChrome(ctx, copy);
  }

  ctx.restore();
}
