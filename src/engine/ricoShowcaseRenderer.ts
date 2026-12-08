import {
  DEFAULT_RICO_SHOWCASE_COPY,
  DEFAULT_RICO_SHOWCASE_LAYERS,
  RICO_SHOWCASE_DURATION,
  RicoShowcaseCustomCopy,
  RicoShowcaseLayerFlags,
} from './ricoShowcaseTimeline';

const DESIGN_W = 720;
const DESIGN_H = 900;
const CX = 360;
const CY = 450;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function easeInOutQuint(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 16 * u * u * u * u * u : 1 - Math.pow(-2 * u + 2, 5) / 2;
}

/**
 * Helper: draw user-uploaded photo with clean center-cover crop inside (x, y, w, h)
 */
function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (!img.complete || img.naturalWidth === 0) return;
  const ir = img.naturalWidth / img.naturalHeight;
  const br = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (ir > br) {
    sw = img.naturalHeight * br;
    sx = (img.naturalWidth - sw) * 0.5;
  } else {
    sh = img.naturalWidth / br;
    sy = (img.naturalHeight - sh) * 0.5;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

// ============================================================================
// HERO & GALLERY CARD PLATE RENDERERS
// ============================================================================

/**
 * Hero Card #1: Pure White Kinetic Swiss Glyph Card (Ä -> Å -> Ā -> A. -> Û)
 */
function drawGlyphCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  variant: 'A-umlaut' | 'A-dot' | 'U-circumflex' | 'A-macron' | 'A-ring'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#0B0B0B';
  const cx = w * 0.5;
  const cy = h * 0.5;

  if (variant === 'A-dot') {
    // Signature bold geometric 'A' with crisp square block dot below (exact match to 00:01)
    const fs = w * 0.68;
    ctx.font = `700 ${fs}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A', cx, cy - h * 0.04);

    // Bold square dot directly underneath center of A
    const dotSize = w * 0.088;
    ctx.fillRect(cx - dotSize * 0.5, cy + h * 0.215, dotSize, dotSize);
  } else if (variant === 'A-umlaut') {
    // Stark 'Ä' (exact match to 00:00)
    const fs = w * 0.62;
    ctx.font = `700 ${fs}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A', cx, cy + h * 0.08);

    // Crisp twin rectangular Swiss umlaut blocks
    const dw = w * 0.072;
    const dh = w * 0.072;
    ctx.fillRect(cx - w * 0.12 - dw * 0.5, cy - h * 0.24, dw, dh);
    ctx.fillRect(cx + w * 0.12 - dw * 0.5, cy - h * 0.24, dw, dh);
  } else if (variant === 'U-circumflex') {
    // Stark 'Û' (exact match to 00:07)
    const fs = w * 0.62;
    ctx.font = `700 ${fs}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('U', cx, cy + h * 0.08);

    // Bold geometric circumflex accent
    ctx.lineWidth = w * 0.062;
    ctx.strokeStyle = '#0B0B0B';
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.14, cy - h * 0.18);
    ctx.lineTo(cx, cy - h * 0.27);
    ctx.lineTo(cx + w * 0.14, cy - h * 0.18);
    ctx.stroke();
  } else {
    const fs = w * 0.62;
    ctx.font = `700 ${fs}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(variant === 'A-ring' ? 'Å' : 'Ā', cx, cy + h * 0.04);
  }

  ctx.restore();
}

/**
 * Hero Plate #2: Sculptural 3D Glossy Ivory Porcelain Hand + Floating "Hello! 17:47" Chat Bubble
 * Rendered with NO background card rectangle so "SHOWCASE 08" passes directly behind the sculpture!
 */
function drawPorcelainHand(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  rotation: number,
  bubbleOffsetX: number,
  bubbleAlpha: number,
  copy: RicoShowcaseCustomCopy
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  // Subtle ceramic ambient shadow on gallery backdrop
  ctx.save();
  ctx.shadowColor = 'rgba(20, 20, 18, 0.14)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 12;

  // Helper for porcelain glossy cylinder finger
  const drawFinger = (
    fx: number,
    fy: number,
    fw: number,
    fh: number,
    angle: number
  ) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle);
    const r = fw * 0.5;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(-r, -fh + r);
    ctx.arc(0, -fh + r, r, Math.PI, 0, false);
    ctx.lineTo(r, 0);
    ctx.closePath();

    const fg = ctx.createLinearGradient(-r, 0, r, 0);
    fg.addColorStop(0.0, '#C7C6BC');
    fg.addColorStop(0.28, '#F6F5F0');
    fg.addColorStop(0.62, '#DFDED5');
    fg.addColorStop(0.88, '#A9A89E');
    fg.addColorStop(1.0, '#C4C3B9');
    ctx.fillStyle = fg;
    ctx.fill();

    // Specular glossy ceramic highlight stripe
    ctx.fillStyle = 'rgba(255, 255, 252, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -fh * 0.52, r * 0.22, fh * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle joint creases
    ctx.strokeStyle = 'rgba(130, 128, 118, 0.25)';
    ctx.lineWidth = 2;
    [-fh * 0.34, -fh * 0.64].forEach((jy) => {
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, jy);
      ctx.quadraticCurveTo(0, jy + 3, r * 0.6, jy);
      ctx.stroke();
    });
    ctx.restore();
  };

  // Draw 4 main upright fingers (Index, Middle, Ring, Pinky)
  drawFinger(-56, -42, 37, 178, -0.06); // Index
  drawFinger(-13, -52, 39, 206, 0.0); // Middle
  drawFinger(33, -44, 37, 186, 0.08); // Ring
  drawFinger(74, -22, 32, 134, 0.22); // Pinky

  // Draw Thumb angled up-left
  ctx.save();
  ctx.translate(-86, 62);
  ctx.rotate(-0.58);
  ctx.beginPath();
  ctx.moveTo(-22, 20);
  ctx.bezierCurveTo(-28, -32, -24, -108, -2, -138);
  ctx.bezierCurveTo(14, -152, 26, -132, 24, -95);
  ctx.bezierCurveTo(22, -48, 28, 0, 24, 30);
  ctx.closePath();
  const tg = ctx.createLinearGradient(-24, -60, 26, -40);
  tg.addColorStop(0.0, '#D4D3CA');
  tg.addColorStop(0.32, '#F7F6F1');
  tg.addColorStop(0.75, '#BEBDB3');
  tg.addColorStop(1.0, '#9F9E94');
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.restore();

  // Wrist & Palm sculpted porcelain body
  ctx.beginPath();
  ctx.moveTo(-70, 232);
  ctx.bezierCurveTo(-74, 175, -76, 130, -96, 84);
  ctx.bezierCurveTo(-110, 40, -92, -32, -74, -46);
  ctx.bezierCurveTo(-30, -64, 52, -58, 92, -26);
  ctx.bezierCurveTo(106, 20, 94, 96, 76, 152);
  ctx.bezierCurveTo(68, 182, 66, 208, 66, 232);
  ctx.quadraticCurveTo(0, 244, -70, 232);
  ctx.closePath();

  const pg = ctx.createLinearGradient(-105, -20, 102, 130);
  pg.addColorStop(0.0, '#CECDC4');
  pg.addColorStop(0.24, '#F5F4EE');
  pg.addColorStop(0.55, '#E4E3DA');
  pg.addColorStop(0.84, '#B2B1A7');
  pg.addColorStop(1.0, '#D4D3CA');
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.restore(); // end drop shadow

  // Sculptural inner palm hollows & glossy porcelain highlights
  // 1. Center palm hollow shadow
  const hollow = ctx.createRadialGradient(-6, 44, 8, -4, 48, 72);
  hollow.addColorStop(0, 'rgba(138, 136, 126, 0.56)');
  hollow.addColorStop(0.55, 'rgba(162, 160, 150, 0.24)');
  hollow.addColorStop(1, 'rgba(220, 219, 210, 0)');
  ctx.fillStyle = hollow;
  ctx.beginPath();
  ctx.ellipse(-4, 48, 66, 56, -0.18, 0, Math.PI * 2);
  ctx.fill();

  // 2. Sculpted Thenar (thumb-base) porcelain mound highlight
  const thenar = ctx.createRadialGradient(-44, 114, 6, -42, 118, 62);
  thenar.addColorStop(0, 'rgba(255, 255, 252, 0.92)');
  thenar.addColorStop(0.55, 'rgba(240, 239, 232, 0.42)');
  thenar.addColorStop(1, 'rgba(240, 239, 232, 0)');
  ctx.fillStyle = thenar;
  ctx.beginPath();
  ctx.ellipse(-42, 118, 48, 66, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // 3. Hypothenar (right outer palm ridge) porcelain highlight
  const hypo = ctx.createRadialGradient(54, 84, 4, 52, 86, 54);
  hypo.addColorStop(0, 'rgba(255, 255, 252, 0.85)');
  hypo.addColorStop(0.6, 'rgba(235, 234, 226, 0.28)');
  hypo.addColorStop(1, 'rgba(235, 234, 226, 0)');
  ctx.fillStyle = hypo;
  ctx.beginPath();
  ctx.ellipse(52, 86, 30, 68, 0.16, 0, Math.PI * 2);
  ctx.fill();

  // 4. Anatomical lifeline & headline ceramic creases
  ctx.strokeStyle = 'rgba(128, 126, 116, 0.36)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-64, 26);
  ctx.quadraticCurveTo(-8, 66, -2, 152);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-58, 18);
  ctx.quadraticCurveTo(10, 26, 72, 46);
  ctx.stroke();

  // Wrist base bevel shading
  const wg = ctx.createLinearGradient(-70, 190, 66, 232);
  wg.addColorStop(0, 'rgba(130, 129, 120, 0.32)');
  wg.addColorStop(0.42, 'rgba(255, 255, 252, 0.4)');
  wg.addColorStop(1, 'rgba(115, 114, 105, 0.35)');
  ctx.fillStyle = wg;
  ctx.fillRect(-68, 178, 134, 56);

  // Floating pastel-green WhatsApp/iMessage bubble ("Hello! 17:47")
  if (bubbleAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp01(bubbleAlpha);
    const bx = -148 + bubbleOffsetX;
    const by = -142;
    const bw = 158;
    const bh = 44;
    const br = 12;

    ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = '#DDF7C8';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, br);
    ctx.fill();

    // Small right-side speech bubble tail pointing toward the hand
    ctx.beginPath();
    ctx.moveTo(bx + bw - 3, by + bh * 0.56);
    ctx.lineTo(bx + bw + 11, by + bh * 0.72);
    ctx.lineTo(bx + bw - 4, by + bh * 0.84);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#141414';
    ctx.font = '500 22px "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(copy.chatText || 'Hello!', bx + 16, by + bh * 0.52);

    ctx.fillStyle = '#738569';
    ctx.font = '400 11.5px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(copy.chatTime || '17:47', bx + bw - 12, by + bh * 0.62);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Hero Card #3: Deep Klein Cobalt "Outter AI" Kinetic Wireframe Globe Poster (exact match to 00:04)
 */
function drawOutterAiPoster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  copy: RicoShowcaseCustomCopy
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  // Saturated Klein / Ultramarine Blue background (#092194)
  ctx.fillStyle = '#092194';
  ctx.fillRect(0, 0, w, h);

  // Top-left micro date stamp ("13.01.2025")
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = `500 ${Math.max(8, w * 0.025)}px "Inter", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.bluePosterDate || '13.01.2025', w * 0.055, h * 0.032);

  // Centerpiece Kinetic Optical-Illusion Wireframe Globe / Torus
  const gcx = w * 0.5;
  const gcy = h * 0.5;
  const R = w * 0.36;
  const lw = w * 0.036;
  const phase = t * 1.15;

  ctx.save();
  ctx.translate(gcx, gcy);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = lw;

  // Outer circle ring
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();

  // 3 horizontal latitude ellipses (center equator + upper/lower bands)
  const latBands = [
    { ry: R * 0.24, yOff: 0, rx: R * 1.12 },
    { ry: R * 0.44, yOff: 0, rx: R * 1.06 },
  ];
  for (const band of latBands) {
    ctx.beginPath();
    ctx.ellipse(0, band.yOff, band.rx, band.ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Central horizontal equator bar
  ctx.beginPath();
  ctx.moveTo(-R * 1.12, 0);
  ctx.lineTo(R * 1.12, 0);
  ctx.stroke();

  // Rotating vertical longitude arcs creating the optical weave
  const lonCount = 2;
  for (let i = 0; i < lonCount; i++) {
    const a = ((phase + i * Math.PI * 0.5) % Math.PI) - Math.PI * 0.5;
    const rx = Math.max(lw * 0.5, Math.abs(Math.sin(a)) * R * 0.78);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, R, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Optical-illusion checkerboard blue-knockout quadrants on left & right crescent overlaps
  // (matches the iconic alternating checkerboard weave on the flanks in 00:04!)
  const pulse = Math.sin(phase * 1.2) * (R * 0.04);
  ctx.fillStyle = '#092194';
  const knockPoints: Array<[number, number, number, number]> = [
    [-R * 0.94, -R * 0.12 + pulse, R * 0.14, R * 0.12],
    [R * 0.8, 0.02 * R - pulse, R * 0.14, R * 0.12],
    [-R * 0.76, R * 0.14 - pulse, R * 0.14, R * 0.11],
    [R * 0.62, -R * 0.24 + pulse, R * 0.14, R * 0.11],
  ];
  for (const [kx, ky, kw, kh] of knockPoints) {
    ctx.fillRect(kx, ky, kw, kh);
  }
  ctx.restore();

  // Bottom fine horizontal white hairline rule
  const ruleY = h * 0.922;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.lineWidth = Math.max(1, w * 0.0025);
  ctx.beginPath();
  ctx.moveTo(w * 0.055, ruleY);
  ctx.lineTo(w * 0.945, ruleY);
  ctx.stroke();

  // Bottom-left crisp "Outter AI" label
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 ${Math.max(11, w * 0.048)}px "Inter", "Helvetica Neue", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.bluePosterBrand || 'Outter AI', w * 0.055, ruleY + h * 0.015);

  ctx.restore();
}

/**
 * Hero Card #4: Fiery Scarlet "I WANT TO ___ JAKE PAUL" Kinetic Boxing Poster (00:00, 00:05, 00:06, 00:08, 00:09)
 */
function drawRedBoxingPoster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  copy: RicoShowcaseCustomCopy
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  // Saturated scarlet red (#FA120B)
  ctx.fillStyle = '#FA120B';
  ctx.fillRect(0, 0, w, h);

  // Subtle fine translucent horizontal Swiss typographic grid hairlines (6 bands)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = Math.max(0.8, w * 0.0024);
  for (let i = 1; i <= 6; i++) {
    const ry = (h / 7) * i;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(w, ry);
    ctx.stroke();
  }

  // Top-right outlined crossed boxing gloves icon + italic "Mike" script
  ctx.save();
  const iconX = w * 0.72;
  const iconY = h * 0.072;
  const gr = w * 0.036;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1.2, w * 0.0055);
  // Left glove
  ctx.beginPath();
  ctx.ellipse(iconX - gr * 0.65, iconY, gr * 0.82, gr * 0.65, -0.45, 0, Math.PI * 2);
  ctx.stroke();
  // Right glove
  ctx.beginPath();
  ctx.ellipse(iconX + gr * 0.45, iconY + gr * 0.12, gr * 0.82, gr * 0.65, 0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `italic 600 ${Math.max(10, w * 0.068)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.redPosterScript || 'Mike', iconX + gr * 1.55, iconY + gr * 0.08);
  ctx.restore();

  // Giant bold stacked white uppercase display typography
  const padX = w * 0.055;
  const displaySize = w * 0.235;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${displaySize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Row 1: "I WANT"
  ctx.fillText(copy.redPosterTop || 'I WANT', padX, h * 0.305, w - padX * 2);

  // Row 2: "TO" + bold white blank underscore bar + kinetic slot-machine micro words above!
  ctx.fillText('TO', padX, h * 0.515);

  const barX = w * 0.44;
  const barW = w * 0.505;
  const barH = Math.max(3, h * 0.02);
  const barY = h * 0.494;
  ctx.fillRect(barX, barY, barW, barH);

  // Kinetic slot-machine micro-words cycling cleanly above the blank bar (matches 00:05 & 00:06!)
  const slotWords = ['WHATEVER', 'FIGHT', 'BEAT', 'DROP'];
  const slotIdx = Math.floor(t * 3.6) % slotWords.length;
  const prevIdx = (slotIdx + slotWords.length - 1) % slotWords.length;
  const microX = barX + barW * 0.5;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.font = `600 ${Math.max(6, w * 0.022)}px "Inter", sans-serif`;
  ctx.fillText(slotWords[prevIdx], microX, barY - h * 0.058);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.max(7, w * 0.032)}px "Inter", sans-serif`;
  ctx.fillText(slotWords[slotIdx], microX, barY - h * 0.028);

  // Row 3 & Row 4: "JAKE" / "PAUL"
  const bottomWords = (copy.redPosterBottom || 'JAKE PAUL').trim().split(/\s+/);
  const line3 = bottomWords[0] || 'JAKE';
  const line4 = bottomWords.slice(1).join(' ') || 'PAUL';
  ctx.textAlign = 'left';
  ctx.font = `700 ${displaySize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.fillText(line3, padX, h * 0.725, w - padX * 2);
  ctx.fillText(line4, padX, h * 0.935, w - padX * 2);

  ctx.restore();
}

/**
 * Gallery Plate: "GROW / GROW / GROW / GROW" Swiss Black Poster (00:08, 00:09)
 */
function drawGrowPoster(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#F7F7F7';
  const rowH = h * 0.242;
  ctx.font = `800 ${rowH * 1.06}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.13 + i * rowH);
    ctx.scale(0.84, 1.05);
    ctx.fillText('GROW', 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Gallery Plate: Matte Sculptural Lunar Ceramic Sphere (00:00, 00:07)
 */
function drawLunarSphereCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  ctx.fillStyle = '#E6E6E8';
  ctx.fillRect(0, 0, w, h);

  // Subtle floor contact shadow
  const sh = ctx.createRadialGradient(w * 0.5, h * 0.81, 4, w * 0.5, h * 0.81, w * 0.36);
  sh.addColorStop(0, 'rgba(35, 34, 44, 0.26)');
  sh.addColorStop(1, 'rgba(35, 34, 44, 0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.81, w * 0.36, h * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ceramic sphere
  const r = w * 0.39;
  const ox = w * 0.5;
  const oy = h * 0.5;
  const sg = ctx.createRadialGradient(ox - r * 0.38, oy - r * 0.42, r * 0.08, ox, oy, r * 1.08);
  sg.addColorStop(0.0, '#F5F5F7');
  sg.addColorStop(0.32, '#DBDCE2');
  sg.addColorStop(0.65, '#8A8998');
  sg.addColorStop(0.88, '#555365');
  sg.addColorStop(1.0, '#727082');

  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(ox, oy, r, 0, Math.PI * 2);
  ctx.fill();

  // Subtle ceramic mineral speckles near upper terminator
  ctx.fillStyle = 'rgba(72, 70, 88, 0.24)';
  const speckles = [
    [-0.18, -0.35, 2.2],
    [0.1, -0.22, 1.8],
    [-0.08, -0.1, 2.6],
    [0.24, 0.04, 1.7],
    [-0.25, 0.14, 2.0],
    [0.05, 0.28, 2.4],
  ];
  for (const [sx, sy, sr] of speckles) {
    ctx.beginPath();
    ctx.arc(ox + sx * r, oy + sy * r, sr * (w / 180), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Gallery Plate: Overhead Black Porsche 911 on Deep Pine-Slate Floor (00:00, 00:07)
 */
function drawPorscheTopCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#34443F');
  bg.addColorStop(1, '#1A2421');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Ground shadow under car
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.54, w * 0.34, h * 0.39, 0, 0, Math.PI * 2);
  ctx.fill();

  // Overhead Porsche 911 silhouette
  const cx = w * 0.5;
  const cy = h * 0.52;
  const cw = w * 0.29;
  const ch = h * 0.36;

  ctx.beginPath();
  ctx.moveTo(cx, cy - ch);
  ctx.bezierCurveTo(cx + cw * 0.86, cy - ch, cx + cw * 0.96, cy - ch * 0.4, cx + cw * 0.88, cy);
  ctx.bezierCurveTo(cx + cw * 1.06, cy + ch * 0.45, cx + cw * 0.92, cy + ch, cx, cy + ch);
  ctx.bezierCurveTo(cx - cw * 0.92, cy + ch, cx - cw * 1.06, cy + ch * 0.45, cx - cw * 0.88, cy);
  ctx.bezierCurveTo(cx - cw * 0.96, cy - ch * 0.4, cx - cw * 0.86, cy - ch, cx, cy - ch);
  ctx.closePath();

  const cg = ctx.createLinearGradient(cx - cw, cy, cx + cw, cy);
  cg.addColorStop(0, '#070809');
  cg.addColorStop(0.28, '#262A2C');
  cg.addColorStop(0.5, '#090A0C');
  cg.addColorStop(0.78, '#2B3033');
  cg.addColorStop(1, '#060708');
  ctx.fillStyle = cg;
  ctx.fill();

  // Glossy roof glass & windshield reflection
  ctx.fillStyle = '#0D1012';
  ctx.beginPath();
  ctx.ellipse(cx, cy + ch * 0.04, cw * 0.58, ch * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Razor studio specular reflections along left/right fenders & roofline
  ctx.strokeStyle = 'rgba(235, 245, 242, 0.65)';
  ctx.lineWidth = Math.max(1.2, w * 0.01);
  ctx.beginPath();
  ctx.moveTo(cx - cw * 0.68, cy - ch * 0.62);
  ctx.quadraticCurveTo(cx - cw * 0.78, cy + ch * 0.1, cx - cw * 0.64, cy + ch * 0.74);
  ctx.moveTo(cx + cw * 0.68, cy - ch * 0.62);
  ctx.quadraticCurveTo(cx + cw * 0.78, cy + ch * 0.1, cx + cw * 0.64, cy + ch * 0.74);
  ctx.stroke();

  ctx.restore();
}

/**
 * Gallery Plate: Rear 3/4 Porsche with Blazing Crimson LED Taillight Bar (00:08, 00:09)
 */
function drawPorscheRearCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#141518');
  bg.addColorStop(0.68, '#1B1D20');
  bg.addColorStop(1, '#0A0B0D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Rear fastback silhouette entering from left
  ctx.fillStyle = '#090A0C';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.34);
  ctx.quadraticCurveTo(w * 0.45, h * 0.34, w * 0.82, h * 0.48);
  ctx.quadraticCurveTo(w * 0.92, h * 0.56, w * 0.88, h * 0.72);
  ctx.lineTo(0, h * 0.76);
  ctx.closePath();
  ctx.fill();

  // Soft metallic roof highlight
  ctx.strokeStyle = 'rgba(220, 226, 232, 0.38)';
  ctx.lineWidth = Math.max(1.5, w * 0.012);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.35);
  ctx.quadraticCurveTo(w * 0.44, h * 0.35, w * 0.78, h * 0.47);
  ctx.stroke();

  // Iconic razor-sharp glowing crimson LED taillight strip
  ctx.save();
  ctx.shadowColor = '#FF1A1A';
  ctx.shadowBlur = w * 0.11;
  ctx.strokeStyle = '#FF2020';
  ctx.lineWidth = Math.max(2.5, h * 0.016);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.555);
  ctx.lineTo(w * 0.85, h * 0.555);
  ctx.stroke();

  ctx.strokeStyle = '#FFE0DC';
  ctx.lineWidth = Math.max(1.2, h * 0.006);
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.555);
  ctx.lineTo(w * 0.83, h * 0.555);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Editorial Studio Portraits & Minimalist Graphic Cards for the 3-Row Wall
 */
function drawEditorialPlate(
  ctx: CanvasRenderingContext2D,
  kind:
    | 'braid-back'
    | 'obsidian-bust'
    | 'sweatpants'
    | 'warm-bun'
    | 'cornrow-back'
    | 'bald-turtleneck'
    | 'profile-sil'
    | 'chiaroscuro-face'
    | 'eye-closeup'
    | 'swiss-s',
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  if (kind === 'braid-back') {
    ctx.fillStyle = '#F3F3F3';
    ctx.fillRect(0, 0, w, h);
    // Dark wool cloak shoulders
    ctx.fillStyle = '#151517';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.14, h * 0.52, w * 0.46, h * 0.42);
    ctx.quadraticCurveTo(w * 0.84, h * 0.48, w, h);
    ctx.closePath();
    ctx.fill();
    // Head silhouette + thick braided ponytail down center
    ctx.beginPath();
    ctx.ellipse(w * 0.46, h * 0.3, w * 0.14, h * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#111113' : '#242428';
      ctx.beginPath();
      ctx.ellipse(
        w * 0.47 + (i % 2 === 0 ? -3 : 3),
        h * 0.42 + i * (h * 0.06),
        w * 0.055 * (1 - i * 0.08),
        h * 0.042,
        i % 2 === 0 ? 0.35 : -0.35,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  } else if (kind === 'obsidian-bust') {
    ctx.fillStyle = '#070708';
    ctx.fillRect(0, 0, w, h);
    // High-contrast glossy monochrome sculptural head & shoulders
    const hg = ctx.createRadialGradient(w * 0.34, h * 0.32, w * 0.04, w * 0.48, h * 0.42, w * 0.48);
    hg.addColorStop(0, '#DCDCE0');
    hg.addColorStop(0.28, '#55555B');
    hg.addColorStop(0.62, '#1A1A1D');
    hg.addColorStop(1, '#08080A');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.ellipse(w * 0.46, h * 0.34, w * 0.25, h * 0.24, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // Neck & glossy shoulders
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h);
    ctx.quadraticCurveTo(w * 0.18, h * 0.64, w * 0.44, h * 0.56);
    ctx.quadraticCurveTo(w * 0.82, h * 0.62, w * 0.96, h);
    ctx.closePath();
    ctx.fill();
    // Rim highlight on brow & cheekbone
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(w * 0.32, h * 0.24, w * 0.06, h * 0.028, -0.3, 0, Math.PI * 2);
    ctx.ellipse(w * 0.34, h * 0.38, w * 0.05, h * 0.022, 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'sweatpants') {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#D8D8DA');
    bg.addColorStop(1, '#8D8D90');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // Light grey jogger leg + white sneaker
    ctx.fillStyle = '#E5E5E7';
    ctx.beginPath();
    ctx.moveTo(w * 0.22, 0);
    ctx.lineTo(w * 0.58, 0);
    ctx.lineTo(w * 0.54, h * 0.76);
    ctx.lineTo(w * 0.28, h * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F8F8FA';
    ctx.beginPath();
    ctx.roundRect(w * 0.28, h * 0.76, w * 0.44, h * 0.12, h * 0.04);
    ctx.fill();
  } else if (kind === 'warm-bun') {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#D4A574');
    bg.addColorStop(1, '#9E6E42');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0F0A07';
    ctx.beginPath();
    ctx.arc(w * 0.34, h * 0.44, w * 0.28, 0, Math.PI * 2);
    ctx.arc(w * 0.62, h * 0.48, w * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.22, h * 0.66, w * 0.65, h);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'cornrow-back') {
    ctx.fillStyle = '#ECECEE';
    ctx.fillRect(0, 0, w, h);
    // White graphic jacket shoulders
    ctx.fillStyle = '#FAFAFC';
    ctx.beginPath();
    ctx.moveTo(w * 0.02, h);
    ctx.quadraticCurveTo(w * 0.16, h * 0.66, w * 0.5, h * 0.62);
    ctx.quadraticCurveTo(w * 0.84, h * 0.66, w * 0.98, h);
    ctx.closePath();
    ctx.fill();
    // Crisp jacket seam lines
    ctx.strokeStyle = '#333438';
    ctx.lineWidth = Math.max(1.2, w * 0.01);
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.74);
    ctx.lineTo(w * 0.5, h * 0.88);
    ctx.lineTo(w * 0.8, h * 0.74);
    ctx.stroke();
    // Back of head with geometric cornrow braids
    ctx.fillStyle = '#3E3E42';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.38, w * 0.22, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = Math.max(2, w * 0.022);
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * w * 0.055, h * 0.18);
      ctx.quadraticCurveTo(w * 0.5 + i * w * 0.075, h * 0.38, w * 0.5 + i * w * 0.04, h * 0.56);
      ctx.stroke();
    }
  } else if (kind === 'bald-turtleneck') {
    ctx.fillStyle = '#8C9091';
    ctx.fillRect(0, 0, w, h);
    // Matte black turtleneck body
    ctx.fillStyle = '#121315';
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h);
    ctx.quadraticCurveTo(w * 0.24, h * 0.54, w * 0.52, h * 0.48);
    ctx.quadraticCurveTo(w * 0.84, h * 0.54, w * 0.88, h);
    ctx.closePath();
    ctx.fill();
    // Sculpted pale monochrome bald head
    const fg = ctx.createRadialGradient(w * 0.44, h * 0.24, 3, w * 0.48, h * 0.28, w * 0.24);
    fg.addColorStop(0, '#EFEFF0');
    fg.addColorStop(0.58, '#A9ABAD');
    fg.addColorStop(1, '#3A3B3D');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(w * 0.48, h * 0.28, w * 0.19, h * 0.18, -0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'profile-sil') {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#444D57');
    bg.addColorStop(1, '#252A30');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#15171A';
    ctx.beginPath();
    ctx.arc(w * 0.52, h * 0.28, w * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.26, h);
    ctx.quadraticCurveTo(w * 0.3, h * 0.48, w * 0.48, h * 0.42);
    ctx.quadraticCurveTo(w * 0.68, h * 0.48, w * 0.72, h);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'chiaroscuro-face') {
    ctx.fillStyle = '#060607';
    ctx.fillRect(0, 0, w, h);
    const fg = ctx.createRadialGradient(w * 0.62, h * 0.48, 4, w * 0.66, h * 0.48, w * 0.52);
    fg.addColorStop(0, '#E2E2E6');
    fg.addColorStop(0.35, '#76767C');
    fg.addColorStop(0.7, '#18181A');
    fg.addColorStop(1, '#060607');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(w * 0.68, h * 0.5, w * 0.46, h * 0.42, -0.12, 0, Math.PI * 2);
    ctx.fill();
    // Dark eye socket & brow contrast
    ctx.fillStyle = '#0A0A0C';
    ctx.beginPath();
    ctx.ellipse(w * 0.58, h * 0.36, w * 0.12, h * 0.045, 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'eye-closeup') {
    ctx.fillStyle = '#0D0D0F';
    ctx.fillRect(0, 0, w, h);
    const fg = ctx.createRadialGradient(w * 0.55, h * 0.5, 4, w * 0.55, h * 0.5, w * 0.6);
    fg.addColorStop(0, '#F5F5F7');
    fg.addColorStop(0.55, '#8A8A90');
    fg.addColorStop(1, '#121215');
    ctx.fillStyle = fg;
    ctx.fillRect(w * 0.16, h * 0.12, w * 0.84, h * 0.78);
    // Sharp editorial almond eye
    ctx.fillStyle = '#0A0A0C';
    ctx.beginPath();
    ctx.ellipse(w * 0.54, h * 0.48, w * 0.24, h * 0.08, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.46, w * 0.045, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'swiss-s') {
    ctx.fillStyle = '#D6D6D8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0C0C0E';
    ctx.font = `700 ${h * 0.74}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', w * 0.64, h * 0.54);
    // Tiny registration crosshairs
    ctx.fillStyle = '#222224';
    ctx.fillRect(w * 0.08, h * 0.08, w * 0.05, 1.5);
    ctx.fillRect(w * 0.08, h * 0.9, w * 0.05, 1.5);
  }

  ctx.restore();
}

// ============================================================================
// CORNER CHROME & GIANT BEHIND-CARD TITLE
// ============================================================================

function drawBehindShowcaseTitle(ctx: CanvasRenderingContext2D, title: string) {
  ctx.save();
  ctx.fillStyle = '#0E0E0E';
  ctx.font = '400 84px "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Exact full-width Swiss proportions so "SH ... 08" peeks cleanly around centered hero cards!
  const text = (title || 'SHOWCASE 08').toUpperCase();
  const measured = ctx.measureText(text).width;
  const targetWidth = 592;
  const scaleX = measured > 10 ? Math.min(1.06, targetWidth / measured) : 1;

  ctx.translate(CX, CY + 2);
  ctx.scale(scaleX, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawCornerChrome(ctx: CanvasRenderingContext2D, copy: RicoShowcaseCustomCopy) {
  ctx.save();
  ctx.fillStyle = '#151515';

  // Top-left stylized RICO wordmark
  ctx.font = '700 14px "Inter", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText((copy.brandWordmark || 'RICO').toUpperCase(), 26, 24);

  // Top-right SHOWCASE 08
  ctx.font = '500 10px "Inter", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText((copy.showcaseTitle || 'SHOWCASE 08').toUpperCase(), DESIGN_W - 26, 26);

  // Bottom row: JITTER · VIDEO · TEMPLATE
  const botY = DESIGN_H - 28;
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'left';
  ctx.fillText((copy.footerLeft || 'JITTER').toUpperCase(), 26, botY);

  ctx.textAlign = 'center';
  ctx.fillText((copy.footerCenter || 'VIDEO').toUpperCase(), CX, botY);

  ctx.textAlign = 'right';
  ctx.fillText((copy.footerRight || 'TEMPLATE').toUpperCase(), DESIGN_W - 26, botY);

  ctx.restore();
}

// ============================================================================
// MAIN 60FPS RENDERER
// ============================================================================

export function renderRicoShowcaseFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSeconds: number,
  layers: RicoShowcaseLayerFlags = DEFAULT_RICO_SHOWCASE_LAYERS,
  copy: RicoShowcaseCustomCopy = DEFAULT_RICO_SHOWCASE_COPY,
  customPhotos: HTMLImageElement[] = []
) {
  const t = ((timeSeconds % RICO_SHOWCASE_DURATION) + RICO_SHOWCASE_DURATION) % RICO_SHOWCASE_DURATION;

  // 1. Edge-to-edge Swiss Gallery Matte (#E2E2E2)
  ctx.save();
  ctx.fillStyle = '#E2E2E2';
  ctx.fillRect(0, 0, width, height);

  if (layers.subtlePaperTone) {
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.25,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.8
    );
    vig.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.035)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  // Responsive uniform scaling from 720×900 (4:5) design stage
  const scale = Math.min(width / DESIGN_W, height / DESIGN_H);
  const offsetX = (width - DESIGN_W * scale) * 0.5;
  const offsetY = (height - DESIGN_H * scale) * 0.5;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // 2. Giant behind-card "SHOWCASE 08" title at center Z=0
  if (layers.behindTitle) {
    drawBehindShowcaseTitle(ctx, copy.showcaseTitle);
  }

  // 3. Master Camera Zoom & Horizontal Wall Conveyor Choreography
  //    - 0.00–0.22s: Full 3-row wall (zoom=1.0, panX=0) -> 00:00
  //    - 0.22–0.98s: Exponential zoom-in (1.0 -> 2.42) onto center white glyph card -> 00:01
  //    - 0.98–6.62s: Hero close-up gallery carousel (A. -> 3D Hand -> Outter AI -> Jake Paul)
  //    - 6.62–7.22s: Smooth pull-back (2.42 -> 1.0) back to full 3-row wall (Û) -> 00:07
  //    - 7.22–7.75s: Brief overview hold on Û wall
  //    - 7.75–9.45s: Silky horizontal wall pan to Editorial Spread #2 (GROW / Porsche LED) -> 00:08–00:09
  //    - 9.45–10.00s: Seamless wrap glide back into 0.00s Spread #1!
  let wallZoom = 1.0;
  let wallPanX = 0;

  if (t < 0.22) {
    wallZoom = 1.0;
  } else if (t < 0.98) {
    wallZoom = lerp(1.0, 2.42, easeInOutQuint((t - 0.22) / 0.76));
  } else if (t < 6.62) {
    wallZoom = 2.42;
  } else if (t < 7.22) {
    wallZoom = lerp(2.42, 1.0, easeInOutQuint((t - 6.62) / 0.6));
  } else if (t < 7.75) {
    wallZoom = 1.0;
  } else if (t < 9.45) {
    // Horizontal glide rightward revealing Spread #2 (negative scroll or positive scroll:
    // Spread #2 cards sit to the LEFT of Spread #1 so sliding rightward brings them across center,
    // placing Red Poster on the right edge at 00:08-00:09!)
    const panP = easeOutCubic((t - 7.75) / 1.7);
    wallPanX = lerp(0, 560, panP);
  } else {
    // Seamless wrap return back into Spread #1 (0.00s)
    const wrapP = easeInOutQuint((t - 9.45) / 0.55);
    wallPanX = lerp(560, 0, wrapP);
  }

  // Helper to optionally use uploaded user photo plate for editorial slots
  const drawSlotOrPhoto = (
    photoIndex: number,
    fallbackDraw: () => void,
    x: number,
    y: number,
    w: number,
    h: number
  ) => {
    const img = customPhotos.length > 0 ? customPhotos[photoIndex % customPhotos.length] : null;
    if (img && img.complete && img.naturalWidth > 0) {
      drawCoverImage(ctx, img, x, y, w, h);
    } else {
      fallbackDraw();
    }
  };

  // Determine current kinetic glyph variant for center white card
  let glyphVariant: 'A-umlaut' | 'A-dot' | 'U-circumflex' | 'A-macron' | 'A-ring' = 'A-umlaut';
  if (t < 0.34) {
    glyphVariant = 'A-umlaut';
  } else if (t < 0.52) {
    glyphVariant = 'A-ring';
  } else if (t < 0.7) {
    glyphVariant = 'A-macron';
  } else if (t < 1.95) {
    glyphVariant = 'A-dot';
  } else {
    glyphVariant = 'U-circumflex';
  }

  // 4. Render 3-Row Swiss Portfolio Grid (visible during 0.00–1.15s & 6.50–10.00s)
  const showWall = t < 1.15 || t > 6.48;
  if (layers.galleryGridRows && showWall) {
    ctx.save();
    ctx.translate(CX, CY);
    ctx.scale(wallZoom, wallZoom);
    ctx.translate(-CX, -CY);

    // Card metrics matching exact 00:00 & 00:08–00:09 layout
    const cardW = 160;
    const cardH = 212;
    const colStep = 266; // generous Swiss white-space column pitch

    const topY = 26;
    const midY = CY - cardH * 0.5;
    const botY = DESIGN_H - 26 - cardH;

    // Slight parallax between rows during horizontal glide (00:08–00:09)
    const topPan = wallPanX * 1.06;
    const midPan = wallPanX * 1.0;
    const botPan = wallPanX * 1.04;

    // ── TOP ROW (Spread #2 on left, Spread #1 around center) ──
    const topItems: Array<{ col: number; draw: (x: number, y: number) => void; idx: number }> = [
      {
        col: -2.4,
        idx: 0,
        draw: (x, y) => drawEditorialPlate(ctx, 'obsidian-bust', x, y, cardW, cardH),
      },
      {
        col: -1.42,
        idx: 1,
        draw: (x, y) => drawEditorialPlate(ctx, 'cornrow-back', x, y, cardW, cardH),
      },
      {
        col: -0.42,
        idx: 2,
        draw: (x, y) => drawGrowPoster(ctx, x, y, cardW, cardH),
      },
      {
        col: 0.58,
        idx: 3,
        draw: (x, y) => drawEditorialPlate(ctx, 'eye-closeup', x, y, cardW, cardH),
      },
      // Spread #1 (visible at 00:00 & 00:07)
      {
        col: -1.5,
        idx: 4,
        draw: (x, y) => drawEditorialPlate(ctx, 'sweatpants', x, y, cardW, cardH),
      },
      {
        col: -0.5,
        idx: 5,
        draw: (x, y) => drawEditorialPlate(ctx, 'braid-back', x, y, cardW, cardH),
      },
      {
        col: 0.5,
        idx: 6,
        draw: (x, y) => drawEditorialPlate(ctx, 'obsidian-bust', x, y, cardW, cardH),
      },
      {
        col: 1.5,
        idx: 7,
        draw: (x, y) => drawEditorialPlate(ctx, 'sweatpants', x, y, cardW, cardH),
      },
    ];

    // Show Spread #1 top items when wallPanX < 280, Spread #2 when wallPanX >= 280 (smoothly offset in X)
    const spread1Top = topItems.slice(4);
    const spread2Top = topItems.slice(0, 4);

    for (const item of spread1Top) {
      const ix = CX + item.col * colStep - cardW * 0.5 + topPan;
      if (ix + cardW > -40 && ix < DESIGN_W + 40) {
        drawSlotOrPhoto(item.idx, () => item.draw(ix, topY), ix, topY, cardW, cardH);
      }
    }
    for (const item of spread2Top) {
      const ix = CX + (item.col - 1.12) * colStep - cardW * 0.5 + topPan;
      if (ix + cardW > -40 && ix < DESIGN_W + 40) {
        if (item.idx === 2) {
          item.draw(ix, topY); // Keep GROW poster always crisp typography
        } else {
          drawSlotOrPhoto(item.idx, () => item.draw(ix, topY), ix, topY, cardW, cardH);
        }
      }
    }

    // ── BOTTOM ROW ──
    const spread1Bot: Array<{ col: number; draw: (x: number, y: number) => void; idx: number }> = [
      {
        col: -1.5,
        idx: 8,
        draw: (x, y) => drawEditorialPlate(ctx, 'warm-bun', x, y, cardW, cardH),
      },
      {
        col: -0.5,
        idx: 9,
        draw: (x, y) => drawLunarSphereCard(ctx, x, y, cardW, cardH),
      },
      {
        col: 0.5,
        idx: 10,
        draw: (x, y) => drawPorscheTopCard(ctx, x, y, cardW, cardH),
      },
      {
        col: 1.5,
        idx: 11,
        draw: (x, y) => drawEditorialPlate(ctx, 'profile-sil', x, y, cardW, cardH),
      },
    ];
    const spread2Bot: Array<{ col: number; draw: (x: number, y: number) => void; idx: number }> = [
      {
        col: -3.52,
        idx: 12,
        draw: (x, y) => drawEditorialPlate(ctx, 'warm-bun', x, y, cardW, cardH),
      },
      {
        col: -2.52,
        idx: 13,
        draw: (x, y) => drawEditorialPlate(ctx, 'profile-sil', x, y, cardW, cardH),
      },
      {
        col: -1.52,
        idx: 14,
        draw: (x, y) => drawEditorialPlate(ctx, 'chiaroscuro-face', x, y, cardW, cardH),
      },
      {
        col: -0.52,
        idx: 15,
        draw: (x, y) => drawEditorialPlate(ctx, 'swiss-s', x, y, cardW, cardH),
      },
    ];

    for (const item of spread1Bot) {
      const ix = CX + item.col * colStep - cardW * 0.5 + botPan;
      if (ix + cardW > -40 && ix < DESIGN_W + 40) {
        drawSlotOrPhoto(item.idx, () => item.draw(ix, botY), ix, botY, cardW, cardH);
      }
    }
    for (const item of spread2Bot) {
      const ix = CX + item.col * colStep - cardW * 0.5 + botPan;
      if (ix + cardW > -40 && ix < DESIGN_W + 40) {
        if (item.idx === 15) {
          item.draw(ix, botY); // Keep Giant S Swiss poster always crisp typography
        } else {
          drawSlotOrPhoto(item.idx, () => item.draw(ix, botY), ix, botY, cardW, cardH);
        }
      }
    }

    // ── MIDDLE ROW (Sits directly over "SHOWCASE 08") ──
    // Spread #2 middle items sitting to the left of Red Poster so rightward glide reveals:
    //   [Porsche Rear LED]  [Bald Turtleneck]  [I WANT TO JAKE PAUL]  [White Glyph]  [3D Hand]
    const midColStep = 268;
    // Col -3: Porsche Rear 3/4 with glowing crimson LED taillight
    const porscheRearX = CX - 3 * midColStep - cardW * 0.5 + midPan;
    if (porscheRearX + cardW > -40 && porscheRearX < DESIGN_W + 40) {
      drawSlotOrPhoto(
        16,
        () => drawPorscheRearCard(ctx, porscheRearX, midY, cardW, cardH),
        porscheRearX,
        midY,
        cardW,
        cardH
      );
    }

    // Col -2: Bald Turtleneck Monochrome Portrait
    const baldX = CX - 2 * midColStep - cardW * 0.5 + midPan;
    if (baldX + cardW > -40 && baldX < DESIGN_W + 40) {
      drawSlotOrPhoto(
        17,
        () => drawEditorialPlate(ctx, 'bald-turtleneck', baldX, midY, cardW, cardH),
        baldX,
        midY,
        cardW,
        cardH
      );
    }

    // Col -1: Fiery Scarlet "I WANT TO ___ JAKE PAUL" Poster (visible left at 00:00, right at 00:08-00:09!)
    const redGridX = CX - 1 * midColStep - cardW * 0.5 + midPan;
    if (layers.kineticPosters && redGridX + cardW > -40 && redGridX < DESIGN_W + 40) {
      drawRedBoxingPoster(ctx, redGridX, midY, cardW, cardH, t, copy);
    }

    // Col 0: Pure-White Kinetic Swiss Glyph Card (Ä at 00:00 -> A. at 00:01 -> Û at 00:07!)
    const centerGridX = CX - cardW * 0.5 + midPan;
    if (layers.heroZoomCards && centerGridX + cardW > -40 && centerGridX < DESIGN_W + 40) {
      drawGlyphCard(ctx, centerGridX, midY, cardW, cardH, glyphVariant);
    }

    // Col +1: 3D Porcelain Hand + "Hello! 17:47" bubble peeking on the right at 00:00 & 00:07
    const handGridCX = CX + 1 * midColStep + midPan;
    if (layers.sculptureHandAndChat && handGridCX + 120 > -40 && handGridCX - 120 < DESIGN_W + 40) {
      drawPorcelainHand(ctx, handGridCX, CY - 4, 0.48, 0.02, 10, 1, copy);
    }

    ctx.restore();
  }

  // 5. HERO CLOSE-UP CAROUSEL STAGE (0.98s – 6.62s)
  //    Smooth horizontal whip-slides between:
  //    - Hero 1: Zoomed White "A." Card (0.98–1.85s)
  //    - Hero 2: 3D Porcelain Hand + "Hello! 17:47" sliding left to reveal "CASE 08" (1.60–3.90s)
  //    - Hero 3: Deep Klein Blue "Outter AI" Wireframe Globe Poster (3.55–5.10s)
  //    - Hero 4: Fiery Scarlet "I WANT TO ___ JAKE PAUL" Kinetic Poster (4.80–6.62s)
  if (t >= 0.98 && t <= 6.62) {
    const heroW = 388; // ~54% of 720px, matching exact 00:01 / 00:04 / 00:05-00:06 proportions!
    const heroH = 514; // ~57% of 900px
    const heroY = CY - heroH * 0.5;

    // Whip transition helpers
    const whip1 = easeInOutQuint((t - 1.56) / 0.38); // A. -> 3D Hand
    const whip2 = easeInOutQuint((t - 3.55) / 0.38); // 3D Hand -> Outter AI
    const whip3 = easeInOutQuint((t - 4.78) / 0.34); // Outter AI -> Red Jake Paul
    const whip4 = easeInOutQuint((t - 6.32) / 0.3); // Red Jake Paul -> White Û card ready for zoom-out

    // Hero 1: Zoomed White "A." Card (0.98–1.95s)
    if (layers.heroZoomCards && t < 1.96) {
      const hx = CX - heroW * 0.5 - whip1 * 760;
      drawGlyphCard(ctx, hx, heroY, heroW, heroH, 'A-dot');
    }

    // Hero 2: 3D Porcelain Hand + "Hello! 17:47" (1.56–3.95s)
    if (layers.sculptureHandAndChat && t >= 1.54 && t <= 3.96) {
      // Drift smoothly from center (x=360 @ 00:02) to left (x=222 @ 00:03) uncovering "CASE 08"!
      const driftLeft = easeInOutCubic((t - 2.18) / 0.92);
      const handCenterX = lerp(CX + 720, CX, whip1) - driftLeft * 138 - whip2 * 760;
      const handRot = lerp(-0.04, 0.03, driftLeft) + Math.sin(t * 2.2) * 0.012;
      const bubbleParallax = -driftLeft * 28 + Math.sin(t * 2.8) * 3;
      const bubbleIn = easeOutCubic((t - 1.72) / 0.28);

      drawPorcelainHand(
        ctx,
        handCenterX,
        CY - 6,
        1.14,
        handRot,
        bubbleParallax,
        bubbleIn,
        copy
      );
    }

    // Hero 3: Royal-Blue "Outter AI" Wireframe Globe Poster (3.55–5.15s)
    if (layers.kineticPosters && t >= 3.53 && t <= 5.16) {
      const bx = lerp(CX + 760, CX, whip2) - heroW * 0.5 - whip3 * 760;
      drawOutterAiPoster(ctx, bx, heroY, heroW, heroH, t, copy);
    }

    // Hero 4: Scarlet "I WANT TO ___ JAKE PAUL" Poster (4.78–6.62s)
    if (layers.kineticPosters && t >= 4.76 && t <= 6.62) {
      // Subtly arrives slightly left-of-center at 00:05 (-24px) then glides to exact center at 00:06!
      const settle = easeInOutCubic((t - 5.12) / 0.85);
      const microShift = lerp(-24, 0, settle);
      const rx = lerp(CX + 760, CX + microShift, whip3) - heroW * 0.5 - whip4 * 760;
      drawRedBoxingPoster(ctx, rx, heroY, heroW, heroH, t, copy);
    }

    // Incoming White "Û" Card sliding into center right before 6.62s pull-back zoom-out!
    if (layers.heroZoomCards && t >= 6.3 && t <= 6.62) {
      const ux = lerp(CX + 760, CX, whip4) - heroW * 0.5;
      drawGlyphCard(ctx, ux, heroY, heroW, heroH, 'U-circumflex');
    }
  }

  // 6. Pinned 4-Corner Swiss Metadata Chrome (RICO · SHOWCASE 08 · JITTER · VIDEO · TEMPLATE)
  if (layers.cornerChrome) {
    drawCornerChrome(ctx, copy);
  }

  ctx.restore();
}
