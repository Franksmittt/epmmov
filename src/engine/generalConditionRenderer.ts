import { AspectMode } from './timeline';
import {
  DEFAULT_GENERAL_CONDITION_COPY,
  DEFAULT_GENERAL_CONDITION_LAYERS,
  GENERAL_CONDITION_DURATION,
  GeneralConditionCustomCopy,
  GeneralConditionLayerFlags,
} from './generalConditionTimeline';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -9.2 * x);
}

function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function easeOutQuint(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
}

function whipGlide(t: number): number {
  // Asymmetric fast launch → velvety long-tail settle matching Trio MAD curves
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const accel = 1 - Math.pow(1 - x, 3.8);
  const smooth = x * x * (3 - 2 * x);
  return lerp(smooth, accel, 0.72);
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, x + (w - dw) * 0.5, y + (h - dh) * 0.5, dw, dh);
}

/**
 * Draws the signature General Condition geometric emblem:
 * Large white circle + small upper-right satellite dot + bottom semicircle bowl.
 */
function drawGcLogoMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color = '#F3F3F1'
): void {
  ctx.save();
  ctx.fillStyle = color;

  // Main upper-center circle
  const rMain = size * 0.34;
  ctx.beginPath();
  ctx.arc(cx - size * 0.03, cy - size * 0.1, rMain, 0, Math.PI * 2);
  ctx.fill();

  // Small upper-right satellite circle
  ctx.beginPath();
  ctx.arc(cx + size * 0.34, cy - size * 0.38, size * 0.095, 0, Math.PI * 2);
  ctx.fill();

  // Lower semicircle bowl
  ctx.beginPath();
  ctx.arc(cx - size * 0.01, cy + size * 0.28, size * 0.31, 0, Math.PI, false);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the intricate vintage etched kangaroo silhouette used on the poster,
 * crimson envelope, and dark titanium iPhone screen.
 */
function drawEtchedKangaroo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  strokeColor: string,
  density = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = strokeColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stylized kangaroo silhouette path
  const drawBodyPath = () => {
    ctx.beginPath();
    // Ears & head
    ctx.moveTo(-42, -138);
    ctx.lineTo(-49, -162);
    ctx.lineTo(-36, -146);
    ctx.lineTo(-30, -165);
    ctx.lineTo(-24, -142);
    // Snout
    ctx.quadraticCurveTo(-56, -132, -62, -118);
    ctx.quadraticCurveTo(-52, -110, -34, -112);
    // Neck & chest
    ctx.quadraticCurveTo(-24, -85, -36, -54);
    // Forearms
    ctx.lineTo(-56, -42);
    ctx.lineTo(-48, -34);
    ctx.lineTo(-30, -40);
    // Belly & haunch
    ctx.quadraticCurveTo(-48, 8, -32, 66);
    // Hind foot
    ctx.lineTo(-62, 108);
    ctx.lineTo(-22, 112);
    ctx.lineTo(-4, 86);
    // Long curving tail extending right
    ctx.quadraticCurveTo(44, 104, 112, 112);
    ctx.quadraticCurveTo(106, 98, 66, 84);
    ctx.quadraticCurveTo(28, 66, 22, 26);
    // Back spine
    ctx.quadraticCurveTo(16, -44, -8, -98);
    ctx.quadraticCurveTo(-16, -124, -42, -138);
    ctx.closePath();
  };

  drawBodyPath();
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Clip inside silhouette to draw fine vintage engraving hatch lines
  ctx.save();
  drawBodyPath();
  ctx.clip();
  ctx.lineWidth = 1.0;
  const step = Math.max(4, Math.round(5.5 / density));
  for (let y = -170; y <= 120; y += step) {
    ctx.beginPath();
    ctx.moveTo(-75, y);
    ctx.bezierCurveTo(-20, y - 6, 35, y + 8, 120, y - 3);
    ctx.stroke();
  }
  ctx.globalAlpha *= 0.55;
  for (let x = -70; x <= 115; x += step * 1.4) {
    ctx.beginPath();
    ctx.moveTo(x, -170);
    ctx.lineTo(x + 18, 120);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Draws the cobalt-blue wireframe etched elephant used on the right iPhone mockup.
 */
function drawEtchedElephant(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  strokeColor: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.45;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head dome + sweeping ear
  ctx.beginPath();
  ctx.moveTo(-20, -120);
  ctx.bezierCurveTo(48, -125, 76, -65, 58, -8);
  ctx.bezierCurveTo(42, 34, 8, 22, -4, 4);
  ctx.stroke();

  // Long trunk curving down and curling at tip
  ctx.beginPath();
  ctx.moveTo(-20, -120);
  ctx.bezierCurveTo(-62, -108, -74, -42, -62, 32);
  ctx.bezierCurveTo(-56, 78, -34, 114, -12, 104);
  ctx.bezierCurveTo(4, 96, -8, 76, -22, 82);
  ctx.stroke();

  // Inner trunk & tusks
  ctx.beginPath();
  ctx.moveTo(-26, -34);
  ctx.bezierCurveTo(-40, 12, -34, 58, -18, 86);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.quadraticCurveTo(-52, 22, -76, 8);
  ctx.stroke();

  // Contour engraving rings along trunk & ear
  ctx.lineWidth = 0.9;
  ctx.globalAlpha *= 0.72;
  for (let i = 0; i < 16; i++) {
    const yy = -86 + i * 11;
    ctx.beginPath();
    ctx.moveTo(-64 + i * 0.8, yy);
    ctx.quadraticCurveTo(-44, yy + 4, -26 + i * 0.4, yy - 2);
    ctx.stroke();
  }
  for (let i = 0; i < 11; i++) {
    ctx.beginPath();
    ctx.arc(18, -56, 16 + i * 5.2, -0.9, 1.15);
    ctx.stroke();
  }
  ctx.restore();
}

// ─── INDIVIDUAL COLLAGE & EXHIBITION CARDS ──────────────────────────────────

function drawCardKangarooPoster(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  copy: GeneralConditionCustomCopy,
  showType: boolean
): void {
  ctx.fillStyle = '#0D0D0F';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical matte paper lighting
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, 'rgba(255,255,255,0.06)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.0)');
  g.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Top decorative botanical engraving blocks
  ctx.strokeStyle = 'rgba(232,232,228,0.52)';
  ctx.lineWidth = Math.max(0.8, w * 0.0025);
  for (let i = 0; i < 14; i++) {
    const x0 = w * 0.22 + i * (w * 0.015);
    ctx.beginPath();
    ctx.moveTo(x0, h * 0.04);
    ctx.lineTo(x0 - w * 0.03, h * 0.26);
    ctx.stroke();
  }
  // Right botanical patch
  for (let i = 0; i < 18; i++) {
    const yy = h * 0.08 + i * (h * 0.014);
    ctx.beginPath();
    ctx.moveTo(w * 0.68, yy);
    ctx.quadraticCurveTo(w * 0.82, yy - 6, w * 0.94, yy + 4);
    ctx.stroke();
  }
  // Lower right circle halftone patch
  ctx.save();
  ctx.beginPath();
  ctx.arc(w * 0.86, h * 0.72, w * 0.14, 0, Math.PI * 2);
  ctx.clip();
  for (let y = h * 0.56; y < h * 0.88; y += Math.max(4, h * 0.008)) {
    ctx.beginPath();
    ctx.moveTo(w * 0.7, y);
    ctx.lineTo(w, y + 6);
    ctx.stroke();
  }
  ctx.restore();

  // Hero white-on-black etched kangaroo
  drawEtchedKangaroo(ctx, w * 0.42, h * 0.54, (w / 320) * 1.15, 'rgba(238,238,234,0.82)', 1.1);

  if (showType) {
    ctx.fillStyle = 'rgba(235,235,232,0.85)';
    ctx.font = `600 ${Math.round(w * 0.036)}px "Inter", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('BE', w * 0.58, h * 0.25);
    ctx.fillText('TRUE', w * 0.58, h * 0.285);
    ctx.fillText('HERE.', w * 0.58, h * 0.32);

    ctx.fillStyle = 'rgba(215,215,212,0.72)';
    ctx.font = `500 ${Math.round(w * 0.028)}px "Inter", sans-serif`;
    ctx.fillText('BECOME A', w * 0.58, h * 0.41);
    ctx.fillText('FREE-SPIRITED', w * 0.58, h * 0.44);
    ctx.fillText('HERO TODAY', w * 0.58, h * 0.47);

    // Bottom signature wordmark
    ctx.fillStyle = '#EFEFED';
    ctx.font = `600 ${Math.round(w * 0.112)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(copy.brandName, w * 0.5, h * 0.935);
  }
}

function drawCardSculpturalPoster(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  copy: GeneralConditionCustomCopy,
  showType: boolean
): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1D1E21');
  bg.addColorStop(0.5, '#131417');
  bg.addColorStop(1, '#09090B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft 3D sculptural monochrome mitten/blob silhouette (Act 1 bottom-left hero)
  ctx.save();
  ctx.translate(w * 0.46, h * 0.52);
  const blobG = ctx.createRadialGradient(
    -w * 0.08,
    -h * 0.08,
    w * 0.04,
    0,
    0,
    w * 0.44
  );
  blobG.addColorStop(0, '#72757C');
  blobG.addColorStop(0.55, '#42444A');
  blobG.addColorStop(1, '#1A1B1F');
  ctx.fillStyle = blobG;
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, -h * 0.16);
  ctx.bezierCurveTo(-w * 0.34, -h * 0.3, -w * 0.04, -h * 0.32, w * 0.05, -h * 0.12);
  ctx.bezierCurveTo(w * 0.18, -h * 0.22, w * 0.34, -h * 0.14, w * 0.28, h * 0.02);
  ctx.bezierCurveTo(w * 0.24, h * 0.18, w * 0.06, h * 0.28, -w * 0.12, h * 0.24);
  ctx.bezierCurveTo(-w * 0.28, h * 0.2, -w * 0.26, -h * 0.02, -w * 0.28, -h * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (showType) {
    ctx.fillStyle = 'rgba(225,225,222,0.52)';
    ctx.font = `500 ${Math.round(w * 0.036)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('A decade of creative', w * 0.5, h * 0.15);
    ctx.fillText('journey and design', w * 0.5, h * 0.195);
    ctx.fillText('empowerment.', w * 0.5, h * 0.24);

    ctx.fillStyle = '#EAEAE7';
    ctx.font = `600 ${Math.round(w * 0.125)}px "Inter", sans-serif`;
    ctx.fillText(copy.brandName, w * 0.5, h * 0.91);
  }
}

function drawCardAboutUs(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  copy: GeneralConditionCustomCopy,
  showType: boolean
): void {
  // Sleek dark titanium tablet bezel
  ctx.fillStyle = '#0A0B0D';
  roundedRect(ctx, 0, 0, w, h, w * 0.075);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = Math.max(1.5, w * 0.008);
  ctx.stroke();

  ctx.save();
  roundedRect(ctx, w * 0.03, h * 0.03, w * 0.94, h * 0.94, w * 0.055);
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1C1D20');
  bg.addColorStop(1, '#09090B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (showType) {
    const parts = copy.aboutHeading.includes('—')
      ? copy.aboutHeading.split('—')
      : [copy.aboutHeading.slice(0, 3), copy.aboutHeading.slice(3)];
    const topTxt = (parts[0] || 'ABOUT').slice(0, 3);
    const botTxt = `${(parts[0] || 'ABOUT').slice(3)}—${parts[1] || 'US'}`;

    ctx.fillStyle = '#F2F2EF';
    ctx.font = `500 ${Math.round(w * 0.29)}px "Inter", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(topTxt, w * 0.07, h * 0.34);
    ctx.fillText(botTxt, w * 0.07, h * 0.58);

    ctx.fillStyle = 'rgba(230,230,226,0.78)';
    ctx.font = `400 ${Math.round(w * 0.045)}px "Inter", sans-serif`;
    ctx.fillText('This is solely about us and', w * 0.16, h * 0.75);
    ctx.fillText("no one else. We're the main", w * 0.16, h * 0.815);
    ctx.fillText('focus here—our story and', w * 0.16, h * 0.88);
  }
  ctx.restore();
}

function drawCardServicesPhone(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  copy: GeneralConditionCustomCopy,
  showType: boolean
): void {
  ctx.fillStyle = '#09090B';
  roundedRect(ctx, 0, 0, w, h, w * 0.12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = Math.max(1.5, w * 0.01);
  ctx.stroke();

  // Dynamic Island pill
  ctx.fillStyle = '#000000';
  roundedRect(ctx, w * 0.36, h * 0.045, w * 0.28, h * 0.032, h * 0.016);
  ctx.fill();

  if (showType) {
    ctx.fillStyle = 'rgba(235,235,232,0.74)';
    ctx.font = `400 ${Math.round(w * 0.068)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Discover', w * 0.5, h * 0.33);
    ctx.fillText('more about', w * 0.5, h * 0.4);

    ctx.fillStyle = '#F5F5F3';
    ctx.font = `600 ${Math.round(w * 0.165)}px "Inter", sans-serif`;
    ctx.fillText(copy.servicesTitle, w * 0.5, h * 0.54);
  }

  // Soft reflective metallic sphere at bottom of phone UI
  const orb = ctx.createRadialGradient(w * 0.35, h * 0.72, w * 0.04, w * 0.4, h * 0.78, w * 0.36);
  orb.addColorStop(0, '#E8E9EC');
  orb.addColorStop(0.55, '#6C6E75');
  orb.addColorStop(1, '#151618');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(w * 0.42, h * 0.8, w * 0.26, 0, Math.PI * 2);
  ctx.fill();
}

function drawCardMakeItSimple(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  showType: boolean
): void {
  ctx.fillStyle = '#151618';
  ctx.fillRect(0, 0, w, h);

  // 8-ray geometric asterisk left
  ctx.save();
  ctx.translate(w * 0.28, h * 0.46);
  ctx.strokeStyle = '#E4E4E1';
  ctx.lineWidth = Math.max(3, w * 0.055);
  ctx.lineCap = 'butt';
  const r = w * 0.17;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  if (showType) {
    ctx.fillStyle = '#E8E8E4';
    ctx.font = `500 ${Math.round(w * 0.13)}px "Inter", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('make it', w * 0.52, h * 0.43);
    ctx.fillText('simple', w * 0.52, h * 0.57);

    ctx.fillStyle = 'rgba(210,210,206,0.5)';
    ctx.font = `400 ${Math.round(w * 0.045)}px "Inter", sans-serif`;
    ctx.fillText('Make It Simple', w * 0.12, h * 0.82);
  }
}

// ─── THE 7 HERO EXHIBITION CARDS (ACT 03 HORIZONTAL REEL) ───────────────────

function drawExhibitionCard(
  ctx: CanvasRenderingContext2D,
  cardIndex: number,
  w: number,
  h: number,
  copy: GeneralConditionCustomCopy,
  showType: boolean,
  customImages?: HTMLImageElement[]
): void {
  const customImg =
    customImages && customImages.length > 0
      ? customImages[cardIndex % customImages.length]
      : undefined;

  if (customImg && customImg.complete && customImg.naturalWidth > 0) {
    drawCoverImage(ctx, customImg, 0, 0, w, h);
    // Subtle architectural vignette so it matches the dark luxury studio aesthetic
    const vig = ctx.createLinearGradient(0, 0, 0, h);
    vig.addColorStop(0, 'rgba(0,0,0,0.16)');
    vig.addColorStop(0.5, 'rgba(0,0,0,0.0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    if (showType && (cardIndex === 0 || cardIndex === 6)) {
      ctx.fillStyle = 'rgba(245,245,243,0.92)';
      ctx.font = `600 ${Math.round(w * 0.042)}px "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(copy.brandName, w * 0.5, h * 0.93);
    }
    return;
  }

  switch (cardIndex) {
    case 0: {
      // CARD 1: Matte-Black Canvas Tote Bag on Dark Architectural Stone Plinth
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0C0C0E');
      bg.addColorStop(0.55, '#191A1D');
      bg.addColorStop(1, '#313236');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Architectural dark concrete plinth corner bottom-left
      ctx.fillStyle = '#0D0E10';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.64);
      ctx.lineTo(w * 0.36, h * 0.54);
      ctx.lineTo(w * 0.56, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Highlighted stone top plane
      ctx.fillStyle = '#2B2C30';
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.54);
      ctx.lineTo(w, h * 0.72);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.56, h);
      ctx.closePath();
      ctx.fill();

      // Cantilevered matte black canvas tote rotated -24deg
      ctx.save();
      ctx.translate(w * 0.52, h * 0.56);
      ctx.rotate(-0.41);

      // Woven canvas handles
      ctx.strokeStyle = '#333438';
      ctx.lineWidth = w * 0.075;
      ctx.beginPath();
      ctx.moveTo(-w * 0.24, -h * 0.32);
      ctx.quadraticCurveTo(-w * 0.14, -h * 0.54, w * 0.06, -h * 0.32);
      ctx.stroke();

      ctx.strokeStyle = '#1E1F22';
      ctx.lineWidth = w * 0.065;
      ctx.beginPath();
      ctx.moveTo(-w * 0.12, -h * 0.33);
      ctx.quadraticCurveTo(w * 0.02, -h * 0.52, w * 0.2, -h * 0.32);
      ctx.stroke();

      // Tote cast shadow
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.fillRect(-w * 0.44, -h * 0.29, w * 0.96, h * 0.8);

      // Tote matte black fabric body
      const bagG = ctx.createLinearGradient(-w * 0.46, -h * 0.32, w * 0.5, h * 0.48);
      bagG.addColorStop(0, '#222326');
      bagG.addColorStop(0.55, '#191A1C');
      bagG.addColorStop(1, '#2B2C2F');
      ctx.fillStyle = bagG;
      ctx.fillRect(-w * 0.46, -h * 0.33, w * 0.95, h * 0.78);

      // Subtle diagonal canvas crease shadows
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = w * 0.06;
      ctx.beginPath();
      ctx.moveTo(-w * 0.38, -h * 0.28);
      ctx.lineTo(w * 0.28, h * 0.34);
      ctx.stroke();

      // Giant crisp off-white geometric split-circle & semicircle screenprint
      ctx.fillStyle = '#EAEAE7';
      ctx.beginPath();
      ctx.arc(w * 0.19, h * 0.23, w * 0.33, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(-w * 0.25, h * 0.26, w * 0.29, -Math.PI * 0.5, Math.PI * 0.5, false);
      ctx.closePath();
      ctx.fill();

      if (showType) {
        ctx.fillStyle = '#EAEAE7';
        ctx.font = `500 ${Math.round(w * 0.044)}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(copy.brandName, 0, -h * 0.15);
      }
      ctx.restore();
      break;
    }

    case 1: {
      // CARD 2: Angled Dark Ribbon Banner with Diagonal White Wordmark
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#141517');
      bg.addColorStop(0.5, '#0B0B0D');
      bg.addColorStop(1, '#232428');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Glossy diagonal studio panel
      ctx.save();
      ctx.translate(w * 0.5, h * 0.52);
      ctx.rotate(-0.48);
      ctx.fillStyle = '#0D0E10';
      ctx.fillRect(-w * 0.85, -h * 0.2, w * 1.7, h * 0.38);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-w * 0.85, -h * 0.2, w * 1.7, h * 0.38);

      if (showType) {
        ctx.fillStyle = '#F5F5F3';
        ctx.font = `600 ${Math.round(w * 0.25)}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(copy.brandName, 0, 0);
      }
      ctx.restore();
      break;
    }

    case 2: {
      // CARD 3: Dual Dark Titanium iPhone 15 Pro Mockups (Red Kangaroo + Blue Elephant)
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#111114');
      bg.addColorStop(0.75, '#0A0A0C');
      bg.addColorStop(1, '#16171B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const drawPhone = (
        px: number,
        py: number,
        pw: number,
        ph: number,
        variant: 'kangaroo' | 'elephant'
      ) => {
        ctx.save();
        ctx.translate(px, py);

        // Phone outer titanium body
        ctx.fillStyle = '#1D1E22';
        roundedRect(ctx, 0, 0, pw, ph, pw * 0.13);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = Math.max(1.5, w * 0.005);
        ctx.stroke();

        // Inner OLED screen
        const pad = pw * 0.04;
        ctx.save();
        roundedRect(ctx, pad, pad, pw - pad * 2, ph - pad * 2, pw * 0.1);
        ctx.clip();

        ctx.fillStyle = '#09090B';
        ctx.fillRect(pad, pad, pw - pad * 2, ph - pad * 2);

        if (variant === 'kangaroo') {
          // Warm dark crimson ambient tint
          const glow = ctx.createRadialGradient(pw * 0.46, ph * 0.5, 10, pw * 0.46, ph * 0.5, pw * 0.85);
          glow.addColorStop(0, 'rgba(185,38,34,0.34)');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, pw, ph);

          drawEtchedKangaroo(
            ctx,
            pw * 0.45,
            ph * 0.52,
            (pw / 210) * 1.15,
            copy.accentRedHex || '#B92622',
            1.1
          );
        } else {
          // Deep cobalt ambient tint
          const glow = ctx.createRadialGradient(pw * 0.5, ph * 0.46, 10, pw * 0.5, ph * 0.46, pw * 0.85);
          glow.addColorStop(0, 'rgba(44,87,184,0.32)');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, pw, ph);

          drawEtchedElephant(ctx, pw * 0.52, ph * 0.5, (pw / 210) * 1.15, '#3D78DB');
        }

        if (showType) {
          ctx.fillStyle = 'rgba(242,242,238,0.88)';
          ctx.font = `500 ${Math.round(pw * 0.068)}px "Inter", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(copy.brandName, pw * 0.5, ph * 0.085);

          ctx.fillStyle = 'rgba(242,242,238,0.85)';
          ctx.font = `400 ${Math.round(pw * 0.078)}px "Inter", sans-serif`;
          ctx.textAlign = variant === 'kangaroo' ? 'left' : 'right';
          const tx = variant === 'kangaroo' ? pw * 0.1 : pw * 0.9;
          const ty = variant === 'kangaroo' ? ph * 0.72 : ph * 0.48;
          ctx.fillText('A decade of', tx, ty);
          ctx.fillText('creative journey', tx, ty + pw * 0.095);
          ctx.fillText('and design', tx, ty + pw * 0.19);
          ctx.fillText('empowerment.', tx, ty + pw * 0.285);
        }

        // Tiny white bottom geometric icon mark
        drawGcLogoMark(ctx, pw * 0.5, ph * 0.91, pw * 0.13, '#F0F0ED');

        ctx.restore();
        ctx.restore();
      };

      drawPhone(-w * 0.06, h * 0.2, w * 0.55, h * 0.7, 'kangaroo');
      drawPhone(w * 0.55, h * 0.14, w * 0.52, h * 0.66, 'elephant');
      break;
    }

    case 3: {
      // CARD 4: Iconic Overhead Swiss Stationery Flatlay ("Invoice" + Red Kangaroo Envelope + Violet Pouch + Cobalt Box)
      ctx.fillStyle = '#0D0E10';
      ctx.fillRect(0, 0, w, h);

      // Corrugated kraft cardboard strip top-right
      ctx.fillStyle = '#82492A';
      ctx.fillRect(w * 0.68, h * 0.18, w * 0.24, h * 0.16);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      for (let rx = w * 0.69; rx < w * 0.92; rx += w * 0.022) {
        ctx.fillRect(rx, h * 0.18, w * 0.01, h * 0.16);
      }

      // Dimpled metallic bubble sheet bottom-right
      ctx.fillStyle = '#4A4E52';
      ctx.fillRect(w * 0.55, h * 0.64, w * 0.42, h * 0.26);
      ctx.fillStyle = 'rgba(235,238,240,0.22)';
      for (let gy = h * 0.66; gy < h * 0.89; gy += w * 0.04) {
        for (let gx = w * 0.57; gx < w * 0.95; gx += w * 0.04) {
          ctx.beginPath();
          ctx.arc(gx, gy, w * 0.013, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Main folded cream-white Invoice sheet
      const sheetX = w * 0.11;
      const sheetY = h * 0.11;
      const sheetW = w * 0.64;
      const sheetH = h * 0.54;
      const paperG = ctx.createLinearGradient(sheetX, sheetY, sheetX + sheetW, sheetY + sheetH);
      paperG.addColorStop(0, '#EBE6DF');
      paperG.addColorStop(0.5, '#DFD9D0');
      paperG.addColorStop(1, '#CFC9BF');
      ctx.fillStyle = paperG;
      ctx.fillRect(sheetX, sheetY, sheetW, sheetH);

      // Subtle 4-quadrant paper fold creases
      ctx.strokeStyle = 'rgba(0,0,0,0.09)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sheetX + sheetW * 0.5, sheetY);
      ctx.lineTo(sheetX + sheetW * 0.5, sheetY + sheetH);
      ctx.moveTo(sheetX, sheetY + sheetH * 0.44);
      ctx.lineTo(sheetX + sheetW, sheetY + sheetH * 0.44);
      ctx.stroke();

      if (showType) {
        ctx.fillStyle = '#141416';
        ctx.font = `500 ${Math.round(w * 0.155)}px "Inter", sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(copy.invoiceTitle, sheetX + w * 0.04, sheetY + h * 0.18);

        ctx.fillStyle = 'rgba(20,20,22,0.72)';
        ctx.font = `500 ${Math.round(w * 0.032)}px "Inter", sans-serif`;
        ctx.fillText('General Condition Studio', sheetX + w * 0.04, sheetY + h * 0.24);
        ctx.fillStyle = 'rgba(20,20,22,0.42)';
        ctx.font = `400 ${Math.round(w * 0.021)}px "Inter", sans-serif`;
        ctx.fillText('REF #0491  ·  STUDIO IDENTITY SYSTEM', sheetX + w * 0.04, sheetY + h * 0.29);

        ctx.fillStyle = '#141416';
        ctx.font = `600 ${Math.round(w * 0.088)}px "Inter", sans-serif`;
        ctx.fillText(copy.brandName, sheetX + w * 0.04, sheetY + sheetH * 0.91);
      }

      // Translucent violet pouch left edge
      ctx.save();
      const pouchG = ctx.createLinearGradient(0, h * 0.26, w * 0.25, h * 0.56);
      pouchG.addColorStop(0, 'rgba(182, 118, 198, 0.88)');
      pouchG.addColorStop(0.5, 'rgba(130, 74, 152, 0.84)');
      pouchG.addColorStop(1, 'rgba(92, 46, 112, 0.9)');
      ctx.fillStyle = pouchG;
      roundedRect(ctx, -w * 0.02, h * 0.27, w * 0.26, h * 0.29, w * 0.025);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Olive green ridged interior tray
      ctx.fillStyle = '#2F461E';
      ctx.fillRect(w * 0.5, h * 0.45, w * 0.28, h * 0.24);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let gx = w * 0.53; gx < w * 0.76; gx += w * 0.036) {
        ctx.fillRect(gx, h * 0.48, w * 0.012, h * 0.18);
      }

      // Glossy cobalt blue packaging box right
      const cobG = ctx.createLinearGradient(w * 0.68, h * 0.34, w * 0.96, h * 0.66);
      cobG.addColorStop(0, '#3C6CD6');
      cobG.addColorStop(0.65, '#254AA6');
      cobG.addColorStop(1, '#1A367D');
      ctx.fillStyle = cobG;
      roundedRect(ctx, w * 0.69, h * 0.34, w * 0.28, h * 0.33, w * 0.015);
      ctx.fill();

      // White shipping label peeking beneath crimson envelope
      ctx.fillStyle = '#ECECE8';
      ctx.fillRect(w * 0.54, h * 0.71, w * 0.24, h * 0.19);
      ctx.fillStyle = '#1A1A1C';
      for (let bx = w * 0.57; bx < w * 0.75; bx += w * 0.014) {
        ctx.fillRect(bx, h * 0.83, (bx % 3 === 0 ? 2 : 1) * (w * 0.004), h * 0.04);
      }

      // Hero Crimson Red Embossed Kangaroo Envelope bottom-center
      const envX = w * 0.24;
      const envY = h * 0.62;
      const envW = w * 0.43;
      const envH = h * 0.3;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      const redG = ctx.createLinearGradient(envX, envY, envX + envW, envY + envH);
      redG.addColorStop(0, copy.accentRedHex || '#C42824');
      redG.addColorStop(1, '#8E1A17');
      ctx.fillStyle = redG;
      roundedRect(ctx, envX, envY, envW, envH, w * 0.012);
      ctx.fill();
      ctx.restore();

      // Crisp white kangaroo engraving on red envelope
      drawEtchedKangaroo(
        ctx,
        envX + envW * 0.48,
        envY + envH * 0.46,
        (envW / 245) * 0.82,
        'rgba(248,244,240,0.88)',
        1.0
      );

      // Tiny white string-button rivets
      ctx.fillStyle = '#F2EFEA';
      ctx.beginPath();
      ctx.arc(envX + envW * 0.14, envY + envH * 0.88, w * 0.011, 0, Math.PI * 2);
      ctx.arc(envX + envW * 0.86, envY + envH * 0.88, w * 0.011, 0, Math.PI * 2);
      ctx.fill();

      if (showType) {
        ctx.fillStyle = '#F4F1EC';
        ctx.font = `500 ${Math.round(w * 0.03)}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(copy.brandName, envX + envW * 0.5, envY + envH * 0.89);
      }
      break;
    }

    case 4: {
      // CARD 5: Matte Black Sculptural Wall Lightbox ("WELL, IT'S ABOUT TIME..." + Halftone Footprints)
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#1C1D20');
      bg.addColorStop(0.55, '#09090B');
      bg.addColorStop(1, '#141518');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Recessed dark lightbox face
      ctx.fillStyle = '#060608';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.24);
      ctx.lineTo(w, h * 0.29);
      ctx.lineTo(w, h * 0.72);
      ctx.lineTo(0, h * 0.69);
      ctx.closePath();
      ctx.fill();

      // Bright horizontal LED slit diffuser bar at top of lightbox
      const ledG = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.44);
      ledG.addColorStop(0, 'rgba(255,255,255,0.92)');
      ledG.addColorStop(0.18, 'rgba(220,225,235,0.28)');
      ledG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ledG;
      ctx.fillRect(w * 0.18, h * 0.26, w * 0.78, h * 0.18);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(w * 0.18, h * 0.265, w * 0.78, h * 0.015);

      // Two stylized white halftone typographic footprints inside the lightbox
      const drawFootprint = (fx: number, fy: number, flipX: number) => {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(flipX, 1);
        ctx.strokeStyle = 'rgba(244,244,240,0.84)';
        ctx.lineWidth = Math.max(1, w * 0.003);

        // Foot sole silhouette
        const drawSole = () => {
          ctx.beginPath();
          ctx.moveTo(-w * 0.05, -h * 0.12);
          ctx.bezierCurveTo(-w * 0.12, -h * 0.06, -w * 0.11, h * 0.05, -w * 0.07, h * 0.11);
          ctx.bezierCurveTo(-w * 0.02, h * 0.14, w * 0.06, h * 0.12, w * 0.07, h * 0.04);
          ctx.bezierCurveTo(w * 0.09, -h * 0.03, w * 0.11, -h * 0.08, w * 0.05, -h * 0.12);
          ctx.closePath();
        };
        drawSole();
        ctx.stroke();

        // Fill with micro-typographic rows inside footprint clip
        ctx.save();
        drawSole();
        ctx.clip();
        ctx.fillStyle = 'rgba(240,240,236,0.78)';
        ctx.font = `700 ${Math.round(w * 0.024)}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        const lines = [
          'TIME MOVES',
          'CRAFT BOLD',
          'DESIGN NOW',
          'GENERAL COND',
          'BE TRUE HERE',
          'STUDIO FORM',
          'PURE MOTION',
          'DECADE WORK',
          'MAKE SIMPLE',
        ];
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, 0, -h * 0.095 + idx * (h * 0.025));
        });
        ctx.restore();

        // Five halftone toes above sole
        for (let t = 0; t < 5; t++) {
          ctx.beginPath();
          ctx.ellipse(
            -w * 0.075 + t * (w * 0.038),
            -h * 0.145 + Math.abs(t - 1.5) * h * 0.008,
            w * (t === 0 ? 0.021 : 0.015),
            h * (t === 0 ? 0.016 : 0.012),
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
        ctx.restore();
      };

      drawFootprint(w * 0.36, h * 0.45, 1);
      drawFootprint(w * 0.72, h * 0.47, -1);

      if (showType) {
        ctx.fillStyle = '#F2F2EF';
        ctx.font = `500 ${Math.round(w * 0.088)}px "Inter", sans-serif`;
        ctx.textAlign = 'left';
        const words = copy.lightboxQuote.split(' ');
        const line1 = words.slice(0, 3).join(' ');
        const line2 = words.slice(3).join(' ') || 'TIME...';
        ctx.fillText(line1, w * 0.22, h * 0.64);
        ctx.fillText(line2, w * 0.22, h * 0.695);
      }

      // Lower matte cantilevered shelf catching shadow
      ctx.fillStyle = '#18191C';
      ctx.fillRect(0, h * 0.71, w, h * 0.29);
      break;
    }

    case 5: {
      // CARD 6: Bold High-Contrast B&W "W—ORK / 40+" Geometric Poster
      ctx.fillStyle = '#070709';
      ctx.fillRect(0, 0, w, h);

      // Massive white geometric circle + satellite peeking across top-right
      drawGcLogoMark(ctx, w * 0.62, h * 0.28, w * 0.82, '#F4F4F1');

      if (showType) {
        ctx.fillStyle = '#F4F4F1';
        ctx.font = `600 ${Math.round(w * 0.27)}px "Inter", sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText('W—', w * 0.08, h * 0.68);
        ctx.fillText('ORK', w * 0.08, h * 0.86);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${Math.round(w * 0.16)}px "Inter", sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText(copy.workCount, w * 0.92, h * 0.68);
      }
      break;
    }

    case 6:
    default: {
      // CARD 7: Street-Style Geometric Tote Bag Held on Dark Concrete Stairs (Act 3 Finale & Act 4 Hero)
      // Concrete architectural stairs background
      const stairCount = 14;
      for (let s = 0; s < stairCount; s++) {
        const y0 = (s / stairCount) * h;
        const sh = h / stairCount;
        // Tread top (lit cool concrete)
        ctx.fillStyle = s % 2 === 0 ? '#4B4C50' : '#3C3D41';
        ctx.fillRect(0, y0, w, sh * 0.34);
        // Riser shadow
        const riserG = ctx.createLinearGradient(0, y0 + sh * 0.34, 0, y0 + sh);
        riserG.addColorStop(0, '#1B1C1F');
        riserG.addColorStop(1, '#2B2C30');
        ctx.fillStyle = riserG;
        ctx.fillRect(0, y0 + sh * 0.34, w, sh * 0.66);
      }

      // Soft moody diagonal sunlight falloff
      const sunG = ctx.createLinearGradient(0, 0, w, h);
      sunG.addColorStop(0, 'rgba(0,0,0,0.38)');
      sunG.addColorStop(0.5, 'rgba(255,255,255,0.06)');
      sunG.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = sunG;
      ctx.fillRect(0, 0, w, h);

      // Navy canvas sneaker peeking bottom-right
      ctx.save();
      ctx.translate(w * 0.84, h * 0.88);
      ctx.fillStyle = '#1E2D3B';
      roundedRect(ctx, -w * 0.12, -h * 0.06, w * 0.28, h * 0.12, w * 0.04);
      ctx.fill();
      ctx.fillStyle = '#E4E4DF';
      ctx.fillRect(-w * 0.12, h * 0.032, w * 0.28, h * 0.028);
      ctx.restore();

      // Hand gripping black canvas handles top-center
      ctx.save();
      const handG = ctx.createLinearGradient(w * 0.36, 0, w * 0.56, h * 0.14);
      handG.addColorStop(0, '#D4B09B');
      handG.addColorStop(1, '#A9816D');
      ctx.fillStyle = handG;
      roundedRect(ctx, w * 0.38, -h * 0.02, w * 0.18, h * 0.12, w * 0.055);
      ctx.fill();
      // Subtle silver signet ring on finger
      ctx.fillStyle = '#2B2C30';
      ctx.strokeStyle = '#D8DADF';
      ctx.lineWidth = Math.max(1.5, w * 0.007);
      roundedRect(ctx, w * 0.425, h * 0.042, w * 0.036, h * 0.025, w * 0.008);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Hanging black webbing tote straps
      ctx.strokeStyle = '#121315';
      ctx.lineWidth = w * 0.042;
      ctx.beginPath();
      ctx.moveTo(w * 0.43, h * 0.08);
      ctx.lineTo(w * 0.32, h * 0.34);
      ctx.moveTo(w * 0.52, h * 0.08);
      ctx.lineTo(w * 0.65, h * 0.35);
      ctx.stroke();

      // Soft dark tote drop shadow onto stairs
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath();
      ctx.moveTo(w * 0.17, h * 0.35);
      ctx.lineTo(w * 0.87, h * 0.38);
      ctx.lineTo(w * 0.81, h * 0.91);
      ctx.lineTo(w * 0.13, h * 0.87);
      ctx.closePath();
      ctx.fill();

      // Matte black canvas tote bag hanging with slight perspective tilt
      ctx.save();
      ctx.translate(w * 0.48, h * 0.61);
      ctx.rotate(0.055);

      const bagG = ctx.createLinearGradient(-w * 0.36, -h * 0.28, w * 0.36, h * 0.28);
      bagG.addColorStop(0, '#1B1C1E');
      bagG.addColorStop(0.55, '#0F1012');
      bagG.addColorStop(1, '#222326');
      ctx.fillStyle = bagG;
      ctx.beginPath();
      ctx.moveTo(-w * 0.35, -h * 0.28);
      ctx.lineTo(w * 0.37, -h * 0.27);
      ctx.lineTo(w * 0.33, h * 0.28);
      ctx.lineTo(-w * 0.33, h * 0.26);
      ctx.closePath();
      ctx.fill();

      // Subtle light fabric grain reflection across top of bag
      const sheen = ctx.createLinearGradient(-w * 0.35, -h * 0.28, -w * 0.05, h * 0.05);
      sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
      sheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fill();

      // Iconic bold white geometric Circle + Satellite Dot + Semicircle Bowl
      drawGcLogoMark(ctx, 0, -h * 0.02, w * 0.66, '#F2F2EF');

      if (showType) {
        ctx.fillStyle = 'rgba(235,235,232,0.82)';
        ctx.font = `500 ${Math.round(w * 0.04)}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(copy.brandName, -w * 0.01, h * 0.22);
      }
      ctx.restore();
      break;
    }
  }
}

// ─── ACT 04 SURROUNDING FAN-OUT UI CARDS ────────────────────────────────────

function drawLandscapePhoneCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  showType: boolean
): void {
  ctx.fillStyle = '#0D0E10';
  roundedRect(ctx, 0, 0, w, h, h * 0.16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(1.5, h * 0.015);
  ctx.stroke();

  ctx.fillStyle = '#18191D';
  roundedRect(ctx, w * 0.03, h * 0.06, w * 0.94, h * 0.88, h * 0.12);
  ctx.fill();

  if (showType) {
    ctx.fillStyle = 'rgba(240,240,238,0.88)';
    ctx.font = `600 ${Math.round(h * 0.095)}px "Inter", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('14:07', w * 0.08, h * 0.22);

    ctx.fillStyle = 'rgba(210,210,206,0.68)';
    ctx.font = `400 ${Math.round(h * 0.085)}px "Inter", sans-serif`;
    ctx.fillText('of learning', w * 0.08, h * 0.36);

    ctx.fillStyle = '#EFEFED';
    ctx.font = `500 ${Math.round(h * 0.082)}px "Inter", sans-serif`;
    ctx.fillText('IMMERSE YOURSELF IN THE JOURNEY OF OUR', w * 0.08, h * 0.56);
    ctx.fillText('RECENT ARTISTIC PURSUITS', w * 0.08, h * 0.67);

    // Filter tags
    const tags = ['ALL', 'ILLUSTRATION', 'BRANDING'];
    let tx = w * 0.08;
    ctx.font = `500 ${Math.round(h * 0.065)}px "Inter", sans-serif`;
    tags.forEach((tag, i) => {
      const tw = ctx.measureText(tag).width + w * 0.05;
      ctx.fillStyle = i === 0 ? '#EAEAE7' : 'rgba(255,255,255,0.08)';
      roundedRect(ctx, tx, h * 0.75, tw, h * 0.12, h * 0.06);
      ctx.fill();
      ctx.fillStyle = i === 0 ? '#111' : 'rgba(240,240,236,0.75)';
      ctx.fillText(tag, tx + w * 0.025, h * 0.835);
      tx += tw + w * 0.025;
    });
  }
}

function drawIridescentTilesCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, w, h);

  const tiles = [
    { x: 0.06, y: 0.05, c1: '#8D54D8', c2: '#502685' },
    { x: 0.54, y: 0.05, c1: '#A257D6', c2: '#642A91' },
    { x: 0.06, y: 0.38, c1: '#7E45B8', c2: '#3B1E66' },
    { x: 0.54, y: 0.38, c1: '#3C7A68', c2: '#1D443A' },
    { x: 0.06, y: 0.71, c1: '#4C8B74', c2: '#234C3E' },
    { x: 0.54, y: 0.71, c1: '#6D4EA6', c2: '#2F1F52' },
  ];
  tiles.forEach((tile) => {
    const tx = tile.x * w;
    const ty = tile.y * h;
    const tw = w * 0.42;
    const th = h * 0.28;
    const g = ctx.createLinearGradient(tx, ty, tx + tw, ty + th);
    g.addColorStop(0, tile.c1);
    g.addColorStop(1, tile.c2);
    ctx.fillStyle = g;
    roundedRect(ctx, tx, ty, tw, th, w * 0.08);
    ctx.fill();
    drawGcLogoMark(ctx, tx + tw * 0.5, ty + th * 0.5, Math.min(tw, th) * 0.45, 'rgba(255,255,255,0.68)');
  });
}

// ─── MAIN FRAME RENDERER ────────────────────────────────────────────────────

export function renderGeneralConditionFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTime: number,
  aspect: AspectMode,
  layers: GeneralConditionLayerFlags = DEFAULT_GENERAL_CONDITION_LAYERS,
  copy: GeneralConditionCustomCopy = DEFAULT_GENERAL_CONDITION_COPY,
  customImages?: HTMLImageElement[]
): void {
  const t =
    ((rawTime % GENERAL_CONDITION_DURATION) + GENERAL_CONDITION_DURATION) %
    GENERAL_CONDITION_DURATION;

  ctx.save();
  ctx.fillStyle = copy.canvasHex || '#000000';
  ctx.fillRect(0, 0, width, height);

  // Reference coordinate normalization: native 9:16 portrait stage centered on 16:9 or full-bleed on 9:16
  const isWide = aspect === '16:9';
  const stageW = isWide ? height * (9 / 16) : width;
  const stageH = height;
  const stageX = (width - stageW) * 0.5;

  // Exhibition strip geometry: exact Trio-measured Y ∈ [13.5%, 86.5%] (73% tall)
  const stripTop = stageH * 0.135;
  const stripH = stageH * 0.73;
  const stripCardW = isWide ? stageH * 0.44 : stageW * 0.745;
  const baseGutter = isWide ? stageH * 0.026 : stageW * 0.036;

  // ── ACT 01 & ACT 02 (0.00s – 2.85s): Z-DEPTH SCATTERED COLLAGE → STRIP CONVERGENCE ──
  if (t < 2.85 && layers.zDepthCollage) {
    // Two calibrated downward parallax waves matching MAD peaks at 0.33s & 1.60s
    const wave1 = easeOutExpo(clamp01((t - 0.14) / 1.05));
    const wave2 = easeOutExpo(clamp01((t - 1.32) / 1.05));
    const totalDrift = wave1 * 0.52 + wave2 * 0.62; // total vertical parallax travel

    // Convergence zoom at 2.42s → 2.85s smoothly blending into Act 03 Card 1
    const convP = easeInOutQuart(clamp01((t - 2.42) / 0.43));
    const collageAlpha = 1 - convP;

    if (collageAlpha > 0.005) {
      ctx.save();
      ctx.globalAlpha = collageAlpha;
      // Subtle Z-pull scale during convergence
      const zScale = 1 + convP * 0.24;
      ctx.translate(width * 0.5, height * 0.5);
      ctx.scale(zScale, zScale);
      ctx.translate(-width * 0.5, -height * 0.5);

      interface CollageCardSpec {
        depth: number; // 0 = deep dim bg, 1 = mid, 2 = bright fg
        x: number; // normalized to stageW
        y: number; // normalized to stageH at t=0
        w: number; // normalized to stageW
        h: number; // normalized to stageH
        rot: number;
        kind:
          | 'tote'
          | 'banner'
          | 'phones'
          | 'services'
          | 'kangaroo'
          | 'simple'
          | 'sculptural'
          | 'about'
          | 'work';
        photoIdx: number;
      }

      const cards: CollageCardSpec[] = [
        // Deep plane (depth 0 — slowest drift, dimmed 42%)
        { depth: 0, x: -0.04, y: -0.42, w: 0.54, h: 0.44, rot: -0.05, kind: 'tote', photoIdx: 0 },
        { depth: 0, x: 0.44, y: -0.5, w: 0.62, h: 0.42, rot: -0.18, kind: 'banner', photoIdx: 1 },
        { depth: 0, x: 0.56, y: -0.08, w: 0.48, h: 0.38, rot: 0.02, kind: 'phones', photoIdx: 2 },
        { depth: 0, x: -0.16, y: 0.48, w: 0.52, h: 0.4, rot: 0.08, kind: 'work', photoIdx: 5 },

        // Mid plane (depth 1 — medium drift, 76% brightness)
        { depth: 1, x: -0.22, y: 0.08, w: 0.46, h: 0.44, rot: 0.0, kind: 'services', photoIdx: 3 },
        { depth: 1, x: 0.68, y: 0.06, w: 0.5, h: 0.36, rot: 0.04, kind: 'simple', photoIdx: 4 },
        { depth: 1, x: 0.16, y: -0.1, w: 0.64, h: 0.62, rot: 0.0, kind: 'kangaroo', photoIdx: 6 },

        // Foreground plane (depth 2 — fastest parallax, full contrast + deep drop shadow)
        { depth: 2, x: -0.08, y: 0.38, w: 0.54, h: 0.48, rot: -0.09, kind: 'sculptural', photoIdx: 0 },
        { depth: 2, x: 0.48, y: 0.32, w: 0.64, h: 0.46, rot: 0.38, kind: 'about', photoIdx: 1 },
      ];

      // On 16:9 widescreen, add symmetric flanking wing cards so the full canvas breathes
      const drawCollageInstance = (c: CollageCardSpec, offsetX: number) => {
        const speed = c.depth === 0 ? 0.44 : c.depth === 1 ? 0.72 : 1.08;
        const cw = c.w * stageW;
        const ch = c.h * stageH;
        const cx = stageX + offsetX + c.x * stageW + cw * 0.5;
        const cy = (c.y + totalDrift * speed) * stageH + ch * 0.5;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c.rot);

        if (layers.depthShadows && c.depth >= 1) {
          ctx.shadowColor = 'rgba(0,0,0,0.82)';
          ctx.shadowBlur = c.depth === 2 ? 42 : 24;
          ctx.shadowOffsetY = c.depth === 2 ? 18 : 10;
        }

        ctx.translate(-cw * 0.5, -ch * 0.5);
        ctx.beginPath();
        roundedRect(ctx, 0, 0, cw, ch, c.kind === 'services' || c.kind === 'about' ? cw * 0.09 : 4);
        ctx.clip();

        const hasCustom = customImages && customImages.length > 0;
        if (hasCustom && c.kind !== 'about' && c.kind !== 'services') {
          drawExhibitionCard(
            ctx,
            c.photoIdx,
            cw,
            ch,
            copy,
            layers.brandTypography,
            customImages
          );
        } else if (c.kind === 'kangaroo') {
          drawCardKangarooPoster(ctx, cw, ch, copy, layers.brandTypography);
        } else if (c.kind === 'sculptural') {
          drawCardSculpturalPoster(ctx, cw, ch, copy, layers.brandTypography);
        } else if (c.kind === 'about') {
          drawCardAboutUs(ctx, cw, ch, copy, layers.brandTypography);
        } else if (c.kind === 'services') {
          drawCardServicesPhone(ctx, cw, ch, copy, layers.brandTypography);
        } else if (c.kind === 'simple') {
          drawCardMakeItSimple(ctx, cw, ch, layers.brandTypography);
        } else if (c.kind === 'tote') {
          drawExhibitionCard(ctx, 0, cw, ch, copy, layers.brandTypography, customImages);
        } else if (c.kind === 'banner') {
          drawExhibitionCard(ctx, 1, cw, ch, copy, layers.brandTypography, customImages);
        } else if (c.kind === 'phones') {
          drawExhibitionCard(ctx, 2, cw, ch, copy, layers.brandTypography, customImages);
        } else {
          drawExhibitionCard(ctx, 5, cw, ch, copy, layers.brandTypography, customImages);
        }

        // Depth atmospheric dimming (deep layers sit darker in Z-space)
        if (c.depth < 2) {
          ctx.fillStyle = c.depth === 0 ? 'rgba(0,0,0,0.62)' : 'rgba(0,0,0,0.22)';
          ctx.fillRect(0, 0, cw, ch);
        }

        ctx.restore();
      };

      for (const c of cards) {
        drawCollageInstance(c, 0);
        if (isWide && c.depth <= 1) {
          drawCollageInstance(c, -stageW * 0.92);
          drawCollageInstance(c, stageW * 0.92);
        }
      }

      ctx.restore();
    }

    // Incoming horizontal strip fade/zoom lock at 2.42s → 2.85s
    if (convP > 0.005 && layers.horizontalExhibition) {
      ctx.save();
      ctx.globalAlpha = convP;
      const enterScale = lerp(0.84, 1.0, convP);
      ctx.translate(width * 0.5, height * 0.5);
      ctx.scale(enterScale, enterScale);
      ctx.translate(-width * 0.5, -height * 0.5);

      const stride = stripCardW + baseGutter;
      for (let i = -1; i <= 2; i++) {
        const cardIdx = ((i % 7) + 7) % 7;
        const x = width * 0.5 - stripCardW * 0.5 + i * stride;
        ctx.save();
        ctx.translate(x, stripTop);
        ctx.beginPath();
        ctx.rect(0, 0, stripCardW, stripH);
        ctx.clip();
        drawExhibitionCard(
          ctx,
          cardIdx,
          stripCardW,
          stripH,
          copy,
          layers.brandTypography,
          customImages
        );
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // ── ACT 03 (2.85s – 8.10s): DUAL-WAVE HIGH-SPEED HORIZONTAL EXHIBITION CAROUSEL ──
  if (t >= 2.85 && t < 8.1 && layers.horizontalExhibition) {
    // Card index trajectory matching Trio forensic dwells & velocity peaks:
    // 2.85s–3.55s: Dwell on Card 0 (Plinth Tote)
    // 3.55s–5.95s: Whip-Glide 1 across Cards 1, 2 → settle cleanly on Card 3 (Invoice Flatlay)
    // 5.95s–8.10s: Whip-Glide 2 across Cards 4, 5 → settle cleanly on Card 6 (Stairs Tote)
    let scrollIndex = 0;
    let velocity = 0;

    if (t < 3.55) {
      scrollIndex = 0;
      velocity = 0;
    } else if (t < 5.95) {
      const p = (t - 3.55) / (5.95 - 3.55);
      scrollIndex = 3.0 * whipGlide(p);
      // Instantaneous speed proxy for subtle dynamic gutter breathing
      const p2 = clamp01(p + 0.01);
      velocity = (whipGlide(p2) - whipGlide(p)) * 300;
    } else {
      const p = (t - 5.95) / (8.1 - 5.95);
      scrollIndex = 3.0 + 3.0 * whipGlide(p);
      const p2 = clamp01(p + 0.01);
      velocity = (whipGlide(p2) - whipGlide(p)) * 320;
    }

    // Subtle momentum-driven gutter stretch during peak horizontal whip (observed in Trio frames!)
    const dynamicGutter = baseGutter * (1 + Math.min(0.65, velocity * 0.14));
    const stride = stripCardW + dynamicGutter;

    for (let i = 0; i < 7; i++) {
      const rel = i - scrollIndex;
      const x = width * 0.5 - stripCardW * 0.5 + rel * stride;
      if (x + stripCardW < -40 || x > width + 40) continue;

      ctx.save();
      ctx.translate(x, stripTop);
      ctx.beginPath();
      ctx.rect(0, 0, stripCardW, stripH);
      ctx.clip();

      if (layers.editorialCards) {
        drawExhibitionCard(
          ctx,
          i,
          stripCardW,
          stripH,
          copy,
          layers.brandTypography,
          customImages
        );
      } else {
        ctx.fillStyle = '#151618';
        ctx.fillRect(0, 0, stripCardW, stripH);
      }

      ctx.restore();
    }
  }

  // ── ACT 04 (8.10s – 10.00s): REVERSE Z-DEPTH COLLAGE FAN-OUT & ARCHITECTURAL HOLD ──
  if (t >= 8.1) {
    // Quintic ease-out fan from 8.10s to 9.18s, then dead-still 0.0px gallery hold 9.18s–10.00s
    const fanP = easeOutQuint(clamp01((t - 8.1) / 1.08));

    // Hero foreground Stairs Tote card scales smoothly from 73% → 62% height & drops slightly lower-center
    const heroW = lerp(stripCardW, stripCardW * 0.85, fanP);
    const heroH = lerp(stripH, stripH * 0.85, fanP);
    const heroX = width * 0.5 - heroW * 0.5;
    const heroY = lerp(stripTop, stageH * 0.31, fanP);

    // 1. Background & mid-depth surrounding UI/portfolio cards fanning radially outward from behind the hero card
    if (layers.zDepthCollage && fanP > 0.004) {
      interface FanCardSpec {
        depth: number;
        endX: number; // relative to width*0.5 in stageW units
        endY: number; // relative to height*0.5 in stageH units
        w: number;
        h: number;
        kind: 'deepTopL' | 'deepTopR' | 'landscapePhone' | 'servicesPhone' | 'workPoster' | 'tiles';
      }

      const fanCards: FanCardSpec[] = [
        // Deep top-layer dimmed architectural cards
        { depth: 0, endX: -0.22, endY: -0.44, w: 0.44, h: 0.22, kind: 'deepTopL' },
        { depth: 0, endX: 0.24, endY: -0.44, w: 0.42, h: 0.22, kind: 'deepTopR' },
        // Mid-layer bold flanking cards
        { depth: 1, endX: -0.44, endY: 0.16, w: 0.48, h: 0.56, kind: 'workPoster' },
        { depth: 1, endX: 0.46, endY: 0.22, w: 0.44, h: 0.48, kind: 'tiles' },
        { depth: 1, endX: -0.22, endY: -0.22, w: 0.62, h: 0.22, kind: 'landscapePhone' },
        { depth: 1, endX: 0.44, endY: -0.18, w: 0.38, h: 0.34, kind: 'servicesPhone' },
      ];

      for (const fc of fanCards) {
        const cw = fc.w * stageW;
        const ch = fc.h * stageH;
        const cx = width * 0.5 + fc.endX * stageW * fanP;
        const cy = height * 0.5 + fc.endY * stageH * fanP;
        const scale = lerp(0.76, 1.0, fanP);

        ctx.save();
        ctx.globalAlpha = clamp01(fanP * 1.4) * (fc.depth === 0 ? 0.42 : 0.92);
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.translate(-cw * 0.5, -ch * 0.5);

        ctx.beginPath();
        roundedRect(
          ctx,
          0,
          0,
          cw,
          ch,
          fc.kind === 'landscapePhone' || fc.kind === 'servicesPhone' ? cw * 0.08 : 6
        );
        ctx.clip();

        if (fc.kind === 'landscapePhone') {
          drawLandscapePhoneCard(ctx, cw, ch, layers.brandTypography);
        } else if (fc.kind === 'servicesPhone') {
          drawCardServicesPhone(ctx, cw, ch, copy, layers.brandTypography);
        } else if (fc.kind === 'workPoster') {
          drawExhibitionCard(ctx, 5, cw, ch, copy, layers.brandTypography, customImages);
        } else if (fc.kind === 'tiles') {
          drawIridescentTilesCard(ctx, cw, ch);
        } else if (fc.kind === 'deepTopL') {
          drawCardKangarooPoster(ctx, cw, ch, copy, false);
        } else {
          drawExhibitionCard(ctx, 0, cw, ch, copy, false, customImages);
        }

        if (fc.depth === 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.fillRect(0, 0, cw, ch);
        }
        ctx.restore();
      }
    }

    // 2. Anchored Hero Foreground Tote Bag Card with crisp elevation shadow
    ctx.save();
    if (layers.depthShadows) {
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 46 * fanP;
      ctx.shadowOffsetY = 18 * fanP;
    }
    ctx.translate(heroX, heroY);
    ctx.beginPath();
    ctx.rect(0, 0, heroW, heroH);
    ctx.clip();
    drawExhibitionCard(
      ctx,
      6,
      heroW,
      heroH,
      copy,
      layers.brandTypography,
      customImages
    );
    ctx.restore();
  }

  // Subtle architectural studio micro-grain overlay
  if (layers.studioGrain) {
    ctx.save();
    ctx.globalAlpha = 0.032;
    const seed = Math.floor(t * 24);
    for (let i = 0; i < 90; i++) {
      const rx = ((Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(seed * 93.9898 + i * 37.719) * 24634.6345) % 1 + 1) % 1;
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#888888';
      ctx.fillRect(rx * width, ry * height, 1.5, 1.5);
    }
    ctx.restore();
  }

  ctx.restore();
}
