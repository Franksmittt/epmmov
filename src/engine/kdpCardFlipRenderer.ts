import {
  DEFAULT_KDP_CARDFLIP_COPY,
  DEFAULT_KDP_CARDFLIP_LAYERS,
  KDP_CARDFLIP_CARD_COUNT,
  KDP_CARDFLIP_DURATION,
  KDP_CARDFLIP_SLIDE_DUR,
  KdpCardFlipCustomCopy,
  KdpCardFlipLayerFlags,
} from './kdpCardFlipTimeline';

// 5 Ultra-Realistic Documentary Krugersdorp Painting Jobsite Photographs (0–2 faceless workers max)
import exteriorHeroUrl from '../assets/images/kdp_real_exterior_home_1797105657186.jpg';
import roofRidgeUrl from '../assets/images/kdp_real_roof_split_1797105659168.jpg';
import estateAerialUrl from '../assets/images/kdp_real_townhouse_crew_1797105657720.jpg';
import vacantArchUrl from '../assets/images/kdp_real_vacant_interior_1797105662712.jpg';
import ricoPortraitUrl from '../assets/images/kdp_real_ladder_cutin_1797105664854.jpg';

interface SlideAsset {
  url: string;
  fx: number;
  fy: number;
  bgZoom: number;
  innerZoom: number;
}

const SLIDE_ASSETS: SlideAsset[] = [
  // Card 01: Exterior Painting — Authentic Noordheuwel, Krugersdorp suburban home & boundary wall
  { url: exteriorHeroUrl, fx: 0.5, fy: 0.45, bgZoom: 1.03, innerZoom: 1.08 },
  // Card 02: Roof Coating — Two faceless painters from behind spraying charcoal split-line on Double Roman tiles
  { url: roofRidgeUrl, fx: 0.48, fy: 0.46, bgZoom: 1.03, innerZoom: 1.09 },
  // Card 03: Estates & Complexes — West Rand townhouse complex with compact 2-storey mobile aluminium scaffold tower
  { url: estateAerialUrl, fx: 0.5, fy: 0.46, bgZoom: 1.04, innerZoom: 1.08 },
  // Card 04: Vacant & New Builds — Empty sunlit Krugersdorp room with faceless painter rolling velvet sheen
  { url: vacantArchUrl, fx: 0.5, fy: 0.46, bgZoom: 1.03, innerZoom: 1.08 },
  // Card 05: Krugersdorp Painting — Faceless painter on paint-speckled A-frame ladder cutting in veranda fascia
  { url: ricoPortraitUrl, fx: 0.52, fy: 0.4, bgZoom: 1.03, innerZoom: 1.08 },
];

const imgCache: Array<HTMLImageElement | null> = new Array(SLIDE_ASSETS.length).fill(null);

function getSlideImg(idx: number): HTMLImageElement | null {
  const i = ((idx % SLIDE_ASSETS.length) + SLIDE_ASSETS.length) % SLIDE_ASSETS.length;
  let img = imgCache[i];
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = SLIDE_ASSETS[i].url;
    imgCache[i] = img;
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function warmUpKdpCardFlipAssets(): void {
  for (let i = 0; i < SLIDE_ASSETS.length; i++) {
    getSlideImg(i);
  }
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

// Smooth silk cubic-bezier-like S-curve (0.76, 0, 0.24, 1) matching reference swipe physics
function easeInOutQuart(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}

function roundRectPath(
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
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom: number,
  fx: number,
  fy: number
): void {
  if (!img) {
    ctx.fillStyle = '#181C22';
    ctx.fillRect(x, y, w, h);
    return;
  }
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const scale = Math.max(w / iw, h / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (w - dw) * fx;
  const dy = y + (h - dh) * fy;
  ctx.drawImage(img, dx, dy, dw, dh);
}

// Reusable high-DPI offscreen canvas for rendering the crisp flat postcard face before 3D projection
let offCardCanvas: HTMLCanvasElement | null = null;
function getOffscreenCardCanvas(pw: number, ph: number): HTMLCanvasElement {
  if (!offCardCanvas) {
    offCardCanvas = document.createElement('canvas');
  }
  if (offCardCanvas.width !== pw || offCardCanvas.height !== ph) {
    offCardCanvas.width = pw;
    offCardCanvas.height = ph;
  }
  return offCardCanvas;
}

function getCardLines(copy: KdpCardFlipCustomCopy, idx: number): [string, string] {
  const i = ((idx % KDP_CARDFLIP_CARD_COUNT) + KDP_CARDFLIP_CARD_COUNT) % KDP_CARDFLIP_CARD_COUNT;
  switch (i) {
    case 0:
      return [copy.card1Line1, copy.card1Line2];
    case 1:
      return [copy.card2Line1, copy.card2Line2];
    case 2:
      return [copy.card3Line1, copy.card3Line2];
    case 3:
      return [copy.card4Line1, copy.card4Line2];
    default:
      return [copy.card5Line1, copy.card5Line2];
  }
}

/**
 * Renders the crisp flat warm-cream postcard face into the offscreen buffer:
 * - Zero subtext and zero icons on service cards (per user brief)
 * - Giant oversized rounded photo window (~69% of card height) eliminating blank white space
 * - Optical magnifying-lens crop aligned with the full-bleed background slide
 * - Heavyweight Fraunces 900 soft-serif 2-line display title in deep forest-obsidian ink
 */
function renderCardFaceBuffer(
  cardW: number,
  cardH: number,
  stageW: number,
  stageH: number,
  cardCenterX: number,
  cardCenterY: number,
  slideIdx: number,
  is4x5: boolean,
  copy: KdpCardFlipCustomCopy,
  layers: KdpCardFlipLayerFlags
): HTMLCanvasElement {
  const ss = 2; // 2× supersampling for razor-sharp serif edges during 3D perspective tilt
  const pw = Math.max(2, Math.round(cardW * ss));
  const ph = Math.max(2, Math.round(cardH * ss));
  const canvas = getOffscreenCardCanvas(pw, ph);
  const g = canvas.getContext('2d');
  if (!g) return canvas;

  g.save();
  g.clearRect(0, 0, pw, ph);
  g.scale(ss, ss);

  const outerR = Math.round(cardW * 0.052);
  const pad = Math.round(cardW * 0.052);
  const innerR = Math.round(cardW * 0.03);

  // 1. Warm cream matte paper card shell (#F5F3EC)
  roundRectPath(g, 0, 0, cardW, cardH, outerR);
  g.fillStyle = copy.cardBgHex || '#F5F3EC';
  g.fill();

  // Subtle top highlight rim along warm paper edge
  g.strokeStyle = 'rgba(255,255,255,0.65)';
  g.lineWidth = 1.25;
  g.stroke();

  // 2. OVERSIZED Rounded Hero Photo Window (~69% of card height -> zero wasted white space!)
  const isOutroCard = slideIdx === KDP_CARDFLIP_CARD_COUNT - 1;
  const showOutroContact = isOutroCard && layers.outroContactLine && copy.contactLine.trim().length > 0;
  const photoX = pad;
  const photoY = pad;
  const photoW = cardW - pad * 2;
  const photoH = cardH * (showOutroContact ? 0.655 : 0.695);

  const asset = SLIDE_ASSETS[slideIdx];
  const img = getSlideImg(slideIdx);

  g.save();
  roundRectPath(g, photoX, photoY, photoW, photoH, innerR);
  g.clip();

  if (img) {
    if (layers.opticalLensPop) {
      // Optical magnifying-lens alignment: compute where this card window sits over the full-bleed
      // background image and magnify subtly (1.06×) so the photo inside the card aligns seamlessly
      // with the full-bleed background behind it (the signature look of the reference video!).
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const bgScale = Math.max(stageW / iw, stageH / ih) * asset.bgZoom;
      const lensScale = bgScale * 1.045;
      const dw = iw * lensScale;
      const dh = ih * lensScale;
      const stageImgX = (stageW - dw) * asset.fx;
      const stageImgY = (stageH - dh) * asset.fy;

      // Convert stage coordinates into card-local coordinates
      const cardLeftStage = cardCenterX - cardW * 0.5;
      const cardTopStage = cardCenterY - cardH * 0.5;
      g.drawImage(img, stageImgX - cardLeftStage, stageImgY - cardTopStage, dw, dh);
    } else {
      drawCoverImage(g, img, photoX, photoY, photoW, photoH, asset.innerZoom, asset.fx, asset.fy);
    }
  } else {
    g.fillStyle = '#1E242D';
    g.fillRect(photoX, photoY, photoW, photoH);
  }

  // Crisp subtle inner bevel border around photo aperture
  roundRectPath(g, photoX, photoY, photoW, photoH, innerR);
  g.strokeStyle = 'rgba(0,0,0,0.08)';
  g.lineWidth = 1;
  g.stroke();
  g.restore();

  // 3. Heavyweight Display Serif 2-Line Title snugly positioned directly below photo window
  const [line1, line2] = getCardLines(copy, slideIdx);
  const titleAreaTop = photoY + photoH;
  const titleAreaBottom = showOutroContact ? cardH - pad * 1.75 : cardH - pad * 0.7;
  const titleCenterY = (titleAreaTop + titleAreaBottom) * 0.5;

  const maxTextW = photoW * 0.98;
  let fontSize = Math.round(cardW * (is4x5 ? 0.145 : 0.148));
  g.font = `900 ${fontSize}px "Fraunces", "Arvo", Georgia, serif`;
  const longestW = Math.max(g.measureText(line1).width, g.measureText(line2).width);
  if (longestW > maxTextW) {
    fontSize = Math.floor(fontSize * (maxTextW / longestW));
    g.font = `900 ${fontSize}px "Fraunces", "Arvo", Georgia, serif`;
  }

  const lineH = fontSize * 0.98;
  g.fillStyle = copy.inkHex || '#0E1A15';
  g.textAlign = 'left';
  g.textBaseline = 'middle';

  g.fillText(line1, photoX, titleCenterY - lineH * 0.48);
  g.fillText(line2, photoX, titleCenterY + lineH * 0.52);

  // Clean unobtrusive single-line contact bar ONLY on Card 05 (Krugersdorp Painting brand card)
  if (showOutroContact) {
    const contactY = cardH - pad * 0.92;
    const contactSize = Math.max(10, Math.round(cardW * 0.036));
    g.font = `700 ${contactSize}px "DM Sans", "Inter", sans-serif`;
    g.fillStyle = 'rgba(14, 26, 21, 0.72)';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(copy.contactLine, photoX, contactY);
  }

  g.restore();
  return canvas;
}

/**
 * Projects the flat supersampled card canvas through exact 3D Y-axis perspective rotation (rotateY),
 * including keystone foreshortening, realistic thin warm-paper edge thickness, dynamic lighting sheen,
 * and soft perspective-coupled drop shadow.
 */
function drawProjected3DCard(
  ctx: CanvasRenderingContext2D,
  cardCanvas: HTMLCanvasElement,
  centerX: number,
  centerY: number,
  cardW: number,
  cardH: number,
  angleRad: number,
  focalDist: number,
  cardBgHex: string
): void {
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  const pw = cardCanvas.width;
  const ph = cardCanvas.height;

  // 1. Soft architectural backdrop shadow shifting subtly with 3D lean
  const shadowOffsetX = -sinA * cardW * 0.12;
  const shadowScaleX = Math.max(0.06, Math.abs(cosA));
  ctx.save();
  ctx.translate(centerX + shadowOffsetX, centerY + cardH * 0.024);
  ctx.scale(shadowScaleX, 1.0);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
  ctx.shadowBlur = cardW * 0.14;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = cardH * 0.025;
  roundRectPath(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, cardW * 0.052);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fill();
  ctx.restore();

  // If nearly edge-on, draw crisp vertical paper spine edge
  if (Math.abs(cosA) < 0.015) {
    ctx.save();
    ctx.fillStyle = cardBgHex || '#F5F3EC';
    ctx.fillRect(centerX - 2.5, centerY - cardH * 0.49, 5, cardH * 0.98);
    ctx.restore();
    return;
  }

  // 2. Subtle 3D paper thickness edge on the trailing side during tilt
  const edgeSign = sinA >= 0 ? -1 : 1;
  const edgeThick = Math.abs(sinA) * Math.max(4, cardW * 0.016);
  const halfW = cardW * 0.5;
  const edgeX3d = edgeSign * halfW * cosA;
  const edgeZ3d = -edgeSign * halfW * sinA;
  const edgeScale = focalDist / (focalDist + edgeZ3d);
  const edgeScreenX = centerX + edgeX3d * edgeScale;
  const edgeScreenH = cardH * edgeScale;

  if (edgeThick > 0.6) {
    ctx.save();
    ctx.fillStyle = '#D7D3C7';
    const ex = edgeSign < 0 ? edgeScreenX - edgeThick : edgeScreenX;
    roundRectPath(ctx, ex, centerY - edgeScreenH * 0.492, edgeThick + 1.5, edgeScreenH * 0.984, 3);
    ctx.fill();
    ctx.restore();
  }

  // 3. Projective vertical-slice 3D perspective scanlines (exact keystone trapezoid!)
  const strips = Math.max(80, Math.round(cardW * 0.65));
  const srcStep = pw / strips;

  ctx.save();
  for (let i = 0; i < strips; i++) {
    const u0 = i / strips - 0.5;
    const u1 = (i + 1) / strips - 0.5;

    const x0_3d = u0 * cardW * cosA;
    const z0_3d = -u0 * cardW * sinA;
    const s0 = focalDist / (focalDist + z0_3d);

    const x1_3d = u1 * cardW * cosA;
    const z1_3d = -u1 * cardW * sinA;
    const s1 = focalDist / (focalDist + z1_3d);

    const sx0 = centerX + x0_3d * s0;
    const sx1 = centerX + x1_3d * s1;
    const dstX = Math.min(sx0, sx1);
    const dstW = Math.abs(sx1 - sx0) + 0.85; // +0.85px seam overlap prevents hairline gaps

    const sMid = (s0 + s1) * 0.5;
    const dstH = cardH * sMid;
    const dstY = centerY - dstH * 0.5;

    ctx.drawImage(cardCanvas, i * srcStep, 0, srcStep, ph, dstX, dstY, dstW, dstH);
  }

  // 4. Subtle directional lighting & ambient shading proportional to 3D tilt angle
  const shadeStrength = Math.abs(sinA) * 0.14;
  if (shadeStrength > 0.004) {
    const leftX = centerX - halfW * cosA * (focalDist / (focalDist + halfW * sinA));
    const rightX = centerX + halfW * cosA * (focalDist / (focalDist - halfW * sinA));
    const minX = Math.min(leftX, rightX);
    const maxX = Math.max(leftX, rightX);
    const grad = ctx.createLinearGradient(minX, centerY, maxX, centerY);
    if (sinA > 0) {
      // Left closer (lit), right receding (gently shaded)
      grad.addColorStop(0, `rgba(255,255,255,${(shadeStrength * 0.45).toFixed(3)})`);
      grad.addColorStop(0.55, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${shadeStrength.toFixed(3)})`);
    } else {
      // Right closer (lit), left receding (gently shaded)
      grad.addColorStop(0, `rgba(0,0,0,${shadeStrength.toFixed(3)})`);
      grad.addColorStop(0.45, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(255,255,255,${(shadeStrength * 0.45).toFixed(3)})`);
    }

    // Clip light pass to the projected card trapezoid
    const hLeft = cardH * (focalDist / (focalDist + halfW * sinA));
    const hRight = cardH * (focalDist / (focalDist - halfW * sinA));
    ctx.beginPath();
    ctx.moveTo(leftX, centerY - hLeft * 0.5);
    ctx.lineTo(rightX, centerY - hRight * 0.5);
    ctx.lineTo(rightX, centerY + hRight * 0.5);
    ctx.lineTo(leftX, centerY + hLeft * 0.5);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// CORE CAROUSEL ENGINE — Native 9:16 (720×1280) & Native 4:5 (1080×1350)
// ============================================================================
function renderKdpCardFlipCore(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  is4x5: boolean,
  layers: KdpCardFlipLayerFlags = DEFAULT_KDP_CARDFLIP_LAYERS,
  copy: KdpCardFlipCustomCopy = DEFAULT_KDP_CARDFLIP_COPY
): void {
  warmUpKdpCardFlipAssets();
  const t = ((timeSec % KDP_CARDFLIP_DURATION) + KDP_CARDFLIP_DURATION) % KDP_CARDFLIP_DURATION;

  // Each slide lasts 2.50s:
  //   0.00s → 1.46s: Calm, crisp readable dwell (background stationary, card dead-flat 0°)
  //   1.46s → 2.50s (1.04s): Silky horizontal right-to-left background swipe + synchronized 3D 180° card flip!
  const rawIdx = Math.floor(t / KDP_CARDFLIP_SLIDE_DUR);
  const currIdx = rawIdx % KDP_CARDFLIP_CARD_COUNT;
  const nextIdx = (currIdx + 1) % KDP_CARDFLIP_CARD_COUNT;
  const localT = t - rawIdx * KDP_CARDFLIP_SLIDE_DUR;

  const dwellEnd = 1.46;
  const transDur = KDP_CARDFLIP_SLIDE_DUR - dwellEnd; // 1.04s
  const rawTrans = localT > dwellEnd ? clamp01((localT - dwellEnd) / transDur) : 0;
  const swipeP = easeInOutQuart(rawTrans);

  // 1. FULL-BLEED HORIZONTAL SLIDING BACKGROUND STRIP
  ctx.fillStyle = '#0D1014';
  ctx.fillRect(0, 0, w, h);

  if (layers.backgroundSlide) {
    const offsetX = -swipeP * w;

    // Outgoing / active background slide
    const currAsset = SLIDE_ASSETS[currIdx];
    const currImg = getSlideImg(currIdx);
    ctx.save();
    ctx.beginPath();
    ctx.rect(offsetX, 0, w, h);
    ctx.clip();
    drawCoverImage(ctx, currImg, offsetX, 0, w, h, currAsset.bgZoom, currAsset.fx, currAsset.fy);
    ctx.restore();

    // Incoming next background slide seamlessly stitched to right edge
    if (swipeP > 0.0005) {
      const nextAsset = SLIDE_ASSETS[nextIdx];
      const nextImg = getSlideImg(nextIdx);
      const nextX = offsetX + w;
      ctx.save();
      ctx.beginPath();
      ctx.rect(nextX, 0, w, h);
      ctx.clip();
      drawCoverImage(ctx, nextImg, nextX, 0, w, h, nextAsset.bgZoom, nextAsset.fx, nextAsset.fy);
      ctx.restore();
    }

    // Subtle atmospheric vignette so the floating cream card pops crisply like the reference
    const veil = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.2,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.78
    );
    veil.addColorStop(0, 'rgba(0,0,0,0.03)');
    veil.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);
  }

  // 2. FLOATING 3D PERSPECTIVE WARM-CREAM POSTCARD
  if (!layers.floating3dCard) return;

  // Native aspect-aware card proportions (zero cropping!)
  // 4:5 (1080×1350): 52% width × 62% height — exact postcard balance matching reference
  // 9:16 (720×1280): 70% width × 54% height — bold mobile presence with generous vertical sky/ground
  const cardW = w * (is4x5 ? 0.52 : 0.70);
  const cardH = h * (is4x5 ? 0.62 : 0.54);

  // Subtle living breath float during dwell, zero vertical wobble during flip
  const floatY = Math.sin(t * 1.8) * h * 0.003;
  // Subtle horizontal momentum lag matching reference inertia
  const inertiaX = -Math.sin(swipeP * Math.PI) * w * 0.018;
  const centerX = w * 0.5 + inertiaX;
  const centerY = h * 0.5 + floatY;

  // Exact 180° double-sided 3D Y-axis flip synchronized with the horizontal background seam:
  //   swipeP ∈ [0, 0.5): Outgoing card rotates 0° → +90° (left edge forward/taller, right edge receding)
  //   swipeP ∈ [0.5, 1]: Incoming card swaps cleanly at edge-on 90° and rotates -90° → 0° (right edge forward/taller)
  const showingNext = swipeP >= 0.5;
  const displayedSlideIdx = showingNext ? nextIdx : currIdx;
  const angleRad = showingNext
    ? -(1 - (swipeP - 0.5) * 2) * (Math.PI * 0.5) // -90° → 0°
    : swipeP * 2 * (Math.PI * 0.5); // 0° → +90°

  // Render crisp supersampled flat face for displayed card
  const cardBuffer = renderCardFaceBuffer(
    cardW,
    cardH,
    w,
    h,
    w * 0.5,
    h * 0.5,
    displayedSlideIdx,
    is4x5,
    copy,
    layers
  );

  // Perspective focal distance calibrated to produce identical dramatic keystone tilt in 9:16 & 4:5
  const focalDist = cardW * (is4x5 ? 2.15 : 2.05);

  drawProjected3DCard(
    ctx,
    cardBuffer,
    centerX,
    centerY,
    cardW,
    cardH,
    angleRad,
    focalDist,
    copy.cardBgHex
  );
}

export function renderKdpCardFlip9x16Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpCardFlipLayerFlags = DEFAULT_KDP_CARDFLIP_LAYERS,
  copy: KdpCardFlipCustomCopy = DEFAULT_KDP_CARDFLIP_COPY
): void {
  renderKdpCardFlipCore(ctx, w, h, timeSec, false, layers, copy);
}

export function renderKdpCardFlip4x5Frame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: KdpCardFlipLayerFlags = DEFAULT_KDP_CARDFLIP_LAYERS,
  copy: KdpCardFlipCustomCopy = DEFAULT_KDP_CARDFLIP_COPY
): void {
  renderKdpCardFlipCore(ctx, w, h, timeSec, true, layers, copy);
}
