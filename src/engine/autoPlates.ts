import { clamp, lerp } from './timeline';
import { AUTO_PALETTE } from './autoTimeline';
import { cubicBezier, drawTrackedText, FONT_DISPLAY, FONT_MONO, roundedRectPath } from './skyMotionSystem';

/**
 * ============================================================================
 * REUSABLE AUTOSTORE MOTION SYSTEM & PROCEDURAL PLATES
 * Reverse-engineered from AutoStore "Moving things forward." (Kurppa Hosk)
 *
 * Reusable primitives included here:
 * - autoEase: crisp Kurppa Hosk mechanical-fluid bezier (0.22, 1.00, 0.36, 1.00)
 * - autoEaseInOut: silky conveyor S-curve (0.65, 0.00, 0.25, 1.00)
 * - drawAutoStoreLogo: exact 6-dot isometric robot-grid mark with animated step dance
 * - drawEarbud3D / drawSneakerCard: studio-lit sculptural product objects
 * - drawAutoPlate: clean architectural robotics, warehouse, packing, portrait & UI plates
 * ============================================================================
 */

export const autoEaseOutRaw = cubicBezier(0.22, 1.0, 0.36, 1.0);
export const autoEaseInOutRaw = cubicBezier(0.65, 0.0, 0.25, 1.0);

export function autoEase(t: number, fluid = true): number {
  const c = clamp(t, 0, 1);
  return fluid ? autoEaseOutRaw(c) : c;
}

export function autoInOut(t: number, fluid = true): number {
  const c = clamp(t, 0, 1);
  return fluid ? autoEaseInOutRaw(c) : c * c * (3 - 2 * c);
}

// ----------------------------------------------------------------------------
// 1. EXACT AUTOSTORE 6-DOT STAGGERED ROBOT-GRID LOGO MARK
// ----------------------------------------------------------------------------

/**
 * Draws the exact AutoStore 6-dot staggered isometric grid mark + wordmark.
 * `dancePhase` in [0, 1] animates the dots stepping cleanly into position like cube robots.
 */
export function drawAutoStoreLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  brandName = 'AutoStore',
  wordColor: string = AUTO_PALETTE.ink,
  dotColor: string = AUTO_PALETTE.red,
  dancePhase = 1,
  showWordmark = true
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Measure wordmark to center the combined lockup accurately
  ctx.font = `600 32px ${FONT_DISPLAY}`;
  const wordW = showWordmark ? ctx.measureText(brandName).width * 0.96 : 0;
  const markW = 36;
  const gap = showWordmark ? 14 : 0;
  const totalW = markW + gap + wordW;
  const markCx = -totalW * 0.5 + markW * 0.5;

  // Exact 6-dot staggered hexagonal/cube-grid geometry measured from f_bento.png
  const dots: { x: number; y: number; fromX: number; fromY: number }[] = [
    { x: 0, y: -14.5, fromX: 0, fromY: -26 },
    { x: -10.5, y: -5.5, fromX: -20, fromY: -5.5 },
    { x: 10.5, y: -5.5, fromX: 20, fromY: -5.5 },
    { x: 0, y: 3.5, fromX: 0, fromY: -5.5 },
    { x: -10.5, y: 12.5, fromX: -10.5, fromY: 22 },
    { x: 10.5, y: 12.5, fromX: 10.5, fromY: 22 },
  ];

  ctx.fillStyle = dotColor;
  for (let i = 0; i < dots.length; i++) {
    const localP = clamp((dancePhase * 1.45 - i * 0.08), 0, 1);
    const e = autoEaseOutRaw(localP);
    if (e <= 0.01) continue;
    const dx = markCx + lerp(dots[i].fromX, dots[i].x, e);
    const dy = lerp(dots[i].fromY, dots[i].y, e);
    ctx.beginPath();
    ctx.arc(dx, dy, 3.6 * lerp(0.4, 1.0, e), 0, Math.PI * 2);
    ctx.fill();
  }

  if (showWordmark) {
    const wordAlpha = clamp((dancePhase - 0.12) / 0.4, 0, 1);
    ctx.save();
    ctx.globalAlpha *= wordAlpha;
    ctx.fillStyle = wordColor;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, brandName, markCx + markW * 0.5 + gap, 1, -0.035, 'left');
    ctx.restore();
  }

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 2. SCULPTURAL 3D-SHADED WIRELESS EARBUDS & ATHLETIC SNEAKER (ACT 06)
// ----------------------------------------------------------------------------

/**
 * Draws a sleek studio-lit matte-black wireless earbud with smooth 3D shading
 * (used on the "Scale up. Speed up." billboard and "Bigger & Bolder" hero).
 */
export function drawMatteEarbud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  angleRad: number,
  flipX = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(flipX ? -scale : scale, scale);

  // Soft studio drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 18;

  // Stem cylinder with brushed metallic shading
  const stemGrad = ctx.createLinearGradient(-14, 0, 16, 0);
  stemGrad.addColorStop(0.0, '#101012');
  stemGrad.addColorStop(0.32, '#34353A');
  stemGrad.addColorStop(0.65, '#191A1D');
  stemGrad.addColorStop(1.0, '#09090B');
  ctx.fillStyle = stemGrad;
  roundedRectPath(ctx, -11, 2, 22, 108, 11);
  ctx.fill();

  // Outer acoustic housing bulb
  const headGrad = ctx.createRadialGradient(-16, -24, 6, 0, -8, 48);
  headGrad.addColorStop(0.0, '#4E5058');
  headGrad.addColorStop(0.38, '#232429');
  headGrad.addColorStop(0.8, '#101013');
  headGrad.addColorStop(1.0, '#050507');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(-4, -10, 34, 30, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Silicone ear tip angled outward-left
  const tipGrad = ctx.createRadialGradient(-34, -20, 3, -30, -14, 24);
  tipGrad.addColorStop(0, '#44464E');
  tipGrad.addColorStop(0.55, '#1B1C20');
  tipGrad.addColorStop(1, '#09090B');
  ctx.fillStyle = tipGrad;
  ctx.beginPath();
  ctx.ellipse(-34, -14, 15, 22, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Subtle recessed sensor grille & stem specular line
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  roundedRectPath(ctx, -5, 16, 3.2, 68, 1.6);
  ctx.fill();

  ctx.fillStyle = '#070709';
  ctx.beginPath();
  ctx.ellipse(6, -12, 4.5, 9, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the crisp white & AutoStore-red athletic sneaker inside the coral-backed
 * billboard card in Act 06 ("Scale up. Speed up.").
 */
export function drawRedHeelSneaker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.54);
  const s = Math.min(w, h) / 240;
  ctx.scale(s, s);
  ctx.rotate(-0.22);

  // Crisp studio shadow
  ctx.save();
  ctx.shadowColor = 'rgba(80, 10, 15, 0.25)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 14;

  // Sculpted white knit upper
  const upperGrad = ctx.createLinearGradient(-110, -50, 100, 30);
  upperGrad.addColorStop(0, '#FFFFFF');
  upperGrad.addColorStop(0.65, '#ECEAE6');
  upperGrad.addColorStop(1, '#D6D3CE');
  ctx.fillStyle = upperGrad;
  ctx.beginPath();
  ctx.moveTo(-105, 18);
  ctx.quadraticCurveTo(-96, -34, -46, -42);
  ctx.quadraticCurveTo(-18, -44, 6, -24);
  ctx.quadraticCurveTo(46, -8, 102, 4);
  ctx.quadraticCurveTo(118, 12, 106, 26);
  ctx.lineTo(-98, 28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Signature vibrant AutoStore Red air-cushion heel sole
  ctx.fillStyle = AUTO_PALETTE.red;
  ctx.beginPath();
  ctx.moveTo(-104, 18);
  ctx.lineTo(-10, 22);
  ctx.lineTo(-22, 46);
  ctx.quadraticCurveTo(-88, 48, -108, 30);
  ctx.closePath();
  ctx.fill();

  // Forefoot white sculpted midsole
  ctx.fillStyle = '#F7F6F4';
  ctx.beginPath();
  ctx.moveTo(-12, 22);
  ctx.lineTo(110, 20);
  ctx.quadraticCurveTo(114, 34, 96, 38);
  ctx.lineTo(-22, 46);
  ctx.closePath();
  ctx.fill();

  // Subtle knit texture ribs
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 14, -22 + Math.abs(i) * 3);
    ctx.lineTo(i * 14 + 12, 14);
    ctx.stroke();
  }

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 3. PROCEDURAL ARCHITECTURAL & EDITORIAL PLATES (ZERO NEON SLOP)
// ----------------------------------------------------------------------------

export type AutoPlateId =
  | 'robot-grid-close'
  | 'robot-grid-overhead'
  | 'warehouse-conveyor'
  | 'warehouse-grid-wide'
  | 'rooftop-city'
  | 'engineer-calibrating'
  | 'belt-closeup'
  | 'packing-boxes'
  | 'laptop-red'
  | 'robot-dark-led'
  | 'portrait-smile'
  | 'tablet-hands'
  | 'van-delivery'
  | 'circuit-hands'
  | 'lifestyle-red'
  | 'retail-shelf';

export function drawAutoPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  plate: AutoPlateId,
  t: number,
  enabled = true,
  zoom = 1.0
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (!enabled) {
    ctx.fillStyle = '#242326';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return;
  }

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);

  if (plate === 'robot-grid-close') {
    // Iconic close-up of AutoStore R5 red/black cube robot gliding on brushed aluminum grid!
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#DCDAD7');
    bg.addColorStop(0.5, '#C4C2BE');
    bg.addColorStop(1, '#9A9895');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Perspective brushed aluminum cube grid cells
    const scrollX = (t * 48) % 64;
    ctx.strokeStyle = '#6E6D6B';
    ctx.lineWidth = Math.max(1.5, h * 0.008);
    for (let row = 0; row < 7; row++) {
      const ry = y + h * (0.48 + row * 0.088);
      ctx.fillStyle = row % 2 === 0 ? 'rgba(60,60,65,0.22)' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(x, ry, w, h * 0.045);
      ctx.beginPath();
      ctx.moveTo(x, ry);
      ctx.lineTo(x + w, ry);
      ctx.stroke();
    }
    for (let col = -2; col < 10; col++) {
      const cx0 = x + col * (w * 0.16) - scrollX;
      ctx.beginPath();
      ctx.moveTo(cx0 + w * 0.08, y + h * 0.45);
      ctx.lineTo(cx0 - w * 0.08, y + h);
      ctx.stroke();
    }

    // Hero AutoStore Red R5 Cube Robot with "888" crisp LED display
    const rx = x + w * 0.34;
    const ry = y + h * 0.22;
    const rw = w * 0.38;
    const rh = h * 0.48;
    // Top black housing
    ctx.fillStyle = '#18181A';
    roundedRectPath(ctx, rx, ry, rw, rh * 0.3, 6);
    ctx.fill();
    // Signature vibrant red body
    ctx.fillStyle = AUTO_PALETTE.red;
    roundedRectPath(ctx, rx, ry + rh * 0.24, rw, rh * 0.72, 6);
    ctx.fill();
    // Side dark recess panel
    ctx.fillStyle = '#141416';
    ctx.fillRect(rx + rw * 0.08, ry + rh * 0.34, rw * 0.44, rh * 0.42);
    // Crisp glowing "888" LED readout on right face
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = `600 ${Math.max(12, Math.round(rh * 0.24))}px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('888', rx + rw * 0.76, ry + rh * 0.58);
  } else if (plate === 'robot-grid-overhead') {
    // High-contrast architectural isometric overhead AutoStore cube grid (Bento top-right tile!)
    ctx.fillStyle = '#121215';
    ctx.fillRect(x, y, w, h);

    ctx.save();
    ctx.translate(x + w * 0.5, y + h * 0.36);
    ctx.transform(1, -0.32, 0.85, 0.55, 0, 0);

    // Dense aluminum storage cube lattice
    const step = Math.max(10, w * 0.036);
    ctx.strokeStyle = 'rgba(225, 228, 234, 0.26)';
    ctx.lineWidth = 1.2;
    for (let i = -14; i <= 14; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, -14 * step);
      ctx.lineTo(i * step, 14 * step);
      ctx.moveTo(-14 * step, i * step);
      ctx.lineTo(14 * step, i * step);
      ctx.stroke();
    }

    // Scattered vibrant red AutoStore R5 robots gliding along the grid axes!
    const botCoords = [
      [-6, -3], [-3, 1], [-1, -5], [2, -2], [4, 2], [-5, 4], [1, 4], [6, -1], [-2, -1], [3, -5],
    ];
    for (let i = 0; i < botCoords.length; i++) {
      const move = Math.sin(t * 1.2 + i * 1.7) * 1.4;
      const bx = (botCoords[i][0] + (i % 2 === 0 ? move : 0)) * step;
      const by = (botCoords[i][1] + (i % 2 === 1 ? move : 0)) * step;
      ctx.fillStyle = '#111114';
      ctx.fillRect(bx + 2, by + 2, step * 0.9, step * 0.9);
      ctx.fillStyle = AUTO_PALETTE.red;
      ctx.fillRect(bx, by, step * 0.88, step * 0.62);
    }
    ctx.restore();

    // Lower fluted white architectural wall base (bottom-right corner of f_bento.png!)
    ctx.fillStyle = '#D8D6D3';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.52, y + h);
    ctx.lineTo(x + w, y + h * 0.56);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (plate === 'warehouse-conveyor') {
    // Clean modern fulfillment hall with roller conveyor & moving cardboard parcel ("supply can move")
    const hall = ctx.createLinearGradient(x, y, x, y + h);
    hall.addColorStop(0, '#5C5F66');
    hall.addColorStop(0.26, '#8B8E94');
    hall.addColorStop(0.56, '#484B52');
    hall.addColorStop(1, '#2D3035');
    ctx.fillStyle = hall;
    ctx.fillRect(x, y, w, h);

    // Corrugated steel ceiling ribs
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const rx = x + (w * i) / 24;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y - 40);
      ctx.lineTo(rx, y + h * 0.25);
      ctx.stroke();
    }

    // Back white workstations bay
    for (let b = 0; b < 6; b++) {
      const bx = x + w * (0.04 + b * 0.16);
      ctx.fillStyle = '#D9DADB';
      ctx.fillRect(bx, y + h * 0.26, w * 0.135, h * 0.28);
      ctx.fillStyle = '#33363C';
      ctx.fillRect(bx + w * 0.015, y + h * 0.42, w * 0.105, h * 0.12);
    }

    // Horizontal brushed-steel roller conveyor rail
    ctx.fillStyle = '#9EA2A8';
    ctx.fillRect(x, y + h * 0.62, w * 0.62, h * 0.04);
    ctx.fillStyle = '#4B4E54';
    ctx.fillRect(x + w * 0.08, y + h * 0.66, 10, h * 0.34);
    ctx.fillRect(x + w * 0.42, y + h * 0.66, 10, h * 0.34);

    // Foreground diagonal conveyor track with gliding kraft shipping box!
    ctx.fillStyle = '#6B6E75';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.26, y + h);
    ctx.lineTo(x + w * 0.52, y + h * 0.68);
    ctx.lineTo(x + w * 0.66, y + h * 0.68);
    ctx.lineTo(x + w * 0.54, y + h);
    ctx.closePath();
    ctx.fill();

    // Moving kraft cardboard parcel
    const boxP = ((t - 4.9) * 0.32) % 1;
    const boxX = x + w * lerp(0.46, 0.4, clamp(boxP, 0, 1));
    const boxY = y + h * lerp(0.62, 0.78, clamp(boxP, 0, 1));
    const bs = lerp(52, 92, clamp(boxP, 0, 1));
    ctx.fillStyle = '#B89572';
    ctx.fillRect(boxX - bs * 0.5, boxY - bs * 0.5, bs, bs * 0.78);
    ctx.fillStyle = '#9C7B59';
    ctx.fillRect(boxX + bs * 0.15, boxY - bs * 0.5, bs * 0.35, bs * 0.78);
    ctx.fillStyle = '#D2B391';
    ctx.fillRect(boxX - bs * 0.5, boxY - bs * 0.5, bs, bs * 0.16);
  } else if (plate === 'warehouse-grid-wide') {
    // Massive wide-angle AutoStore robotic grid warehouse ("at the speed of")
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#44464C');
    bg.addColorStop(0.32, '#6A6C72');
    bg.addColorStop(0.48, '#3B3D42');
    bg.addColorStop(1, '#202226');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Crisp LED overhead light strips in perspective
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(x + w * (0.06 + i * 0.16), y + h * 0.24, w * 0.08, 4);
    }

    // Vast foreground cube lattice spanning lower 52% of frame
    const gy0 = y + h * 0.5;
    ctx.fillStyle = '#33363C';
    ctx.fillRect(x, gy0, w, h * 0.5);
    ctx.strokeStyle = 'rgba(210,214,220,0.34)';
    ctx.lineWidth = 1.5;
    const pan = (t * 36) % 40;
    for (let r = 0; r < 10; r++) {
      const ry = gy0 + Math.pow(r / 9, 1.45) * h * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, ry);
      ctx.lineTo(x + w, ry);
      ctx.stroke();
    }
    for (let c = -8; c < 18; c++) {
      const topX = x + w * 0.5 + (c * 42 - pan) * 0.45;
      const botX = x + w * 0.5 + (c * 42 - pan) * 2.1;
      ctx.beginPath();
      ctx.moveTo(topX, gy0);
      ctx.lineTo(botX, y + h);
      ctx.stroke();
    }

    // Multiple red R5 robots zipping across the vast grid!
    const bots = [
      { bx: 0.22, by: 0.72, s: 44, vx: 0.04 },
      { bx: 0.48, by: 0.65, s: 32, vx: -0.05 },
      { bx: 0.72, by: 0.78, s: 52, vx: 0.035 },
      { bx: 0.36, by: 0.58, s: 22, vx: 0.06 },
      { bx: 0.62, by: 0.6, s: 26, vx: -0.04 },
    ];
    for (const b of bots) {
      const px = x + w * ((b.bx + (t - 6.0) * b.vx + 2) % 1);
      const py = y + h * b.by;
      ctx.fillStyle = '#151518';
      ctx.fillRect(px - b.s * 0.5, py - b.s * 0.55, b.s, b.s * 0.68);
      ctx.fillStyle = AUTO_PALETTE.red;
      ctx.fillRect(px - b.s * 0.5, py - b.s * 0.2, b.s, b.s * 0.34);
    }
  } else if (plate === 'rooftop-city') {
    // Golden-hour architectural warehouse rooftop overlooking city skyline ("demand.")
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0.0, '#D9D2CB');
    sky.addColorStop(0.32, '#E9DDD2');
    sky.addColorStop(0.36, '#84888E');
    sky.addColorStop(1.0, '#5A5C60');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Distant modern skyline towers along horizon
    ctx.fillStyle = 'rgba(120, 126, 136, 0.55)';
    for (let i = 0; i < 18; i++) {
      const tx = x + w * (0.28 + i * 0.028);
      const th = h * (0.04 + ((i * 29) % 10) * 0.008);
      ctx.fillRect(tx, y + h * 0.34 - th, w * 0.018, th);
    }

    // Modern concrete & glass clerestory rooftop monitor stretching diagonally
    ctx.fillStyle = '#B8B3AC';
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.62);
    ctx.lineTo(x + w * 0.72, y + h * 0.42);
    ctx.lineTo(x + w, y + h * 0.48);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();

    // Long architectural glass skylight strip
    ctx.fillStyle = '#3C464F';
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.68);
    ctx.lineTo(x + w * 0.72, y + h * 0.48);
    ctx.lineTo(x + w * 0.72, y + h * 0.62);
    ctx.lineTo(x, y + h * 0.86);
    ctx.closePath();
    ctx.fill();
  } else if (plate === 'engineer-calibrating' || plate === 'belt-closeup') {
    // Clean industrial assembly studio: precision aluminum robot chassis & timing belt pulley
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, '#D5D8DC');
    bg.addColorStop(0.55, '#9DA3AC');
    bg.addColorStop(1, '#585C64');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Subtle red shelving blur in far left workshop background (authentic to Act 03!)
    if (plate === 'engineer-calibrating') {
      ctx.fillStyle = 'rgba(210, 48, 36, 0.42)';
      ctx.fillRect(x + w * 0.04, y + h * 0.14, w * 0.14, h * 0.72);
    }

    // Precision brushed-aluminum mechanical assembly frame on right side
    const mx = plate === 'belt-closeup' ? x + w * 0.25 : x + w * 0.54;
    const my = y + h * 0.08;
    const mw = plate === 'belt-closeup' ? w * 0.58 : w * 0.4;
    const mh = h * 0.84;
    ctx.fillStyle = '#E6E8EB';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#25272C';
    ctx.lineWidth = Math.max(4, w * 0.014);
    ctx.strokeRect(mx, my, mw, mh);

    // Precision rotating toothed gears & timing belt
    const g1x = mx + mw * 0.38;
    const g1y = my + mh * 0.42;
    const g2x = mx + mw * 0.72;
    const g2y = my + mh * 0.24;
    const r1 = Math.min(mw, mh) * 0.18;
    const r2 = r1 * 0.62;

    ctx.strokeStyle = '#1E2024';
    ctx.lineWidth = Math.max(3, r1 * 0.14);
    ctx.beginPath();
    ctx.moveTo(g1x, g1y - r1);
    ctx.lineTo(g2x, g2y - r2);
    ctx.moveTo(g1x, g1y + r1);
    ctx.lineTo(g2x, g2y + r2);
    ctx.stroke();

    for (const [gx, gy, gr] of [
      [g1x, g1y, r1],
      [g2x, g2y, r2],
    ]) {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(t * 1.4);
      ctx.fillStyle = '#B8BDC4';
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#383B42';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#24262B';
      ctx.beginPath();
      ctx.arc(0, 0, gr * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Technician silhouette in crisp black work tee (left of chassis)
    if (plate === 'engineer-calibrating') {
      ctx.fillStyle = '#1C1D22';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.43, y + h * 0.82, w * 0.13, h * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D5A98C';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.48, y + h * 0.36, w * 0.06, h * 0.15, -0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plate === 'packing-boxes') {
    // Editorial warm studio packing scene (center card in Act 04 "We're [3 cards] reimagining")
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#E8E3DC');
    bg.addColorStop(1, '#CFC7BC');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Stacked kraft cardboard boxes
    ctx.fillStyle = '#C7A683';
    ctx.fillRect(x + w * 0.12, y + h * 0.48, w * 0.76, h * 0.32);
    ctx.fillStyle = '#B08F6C';
    ctx.fillRect(x + w * 0.18, y + h * 0.24, w * 0.68, h * 0.26);
    // Warm crimson sleeve accent reaching in from top-left
    ctx.fillStyle = '#9C3B44';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.34, y);
    ctx.lineTo(x + w * 0.46, y + h * 0.32);
    ctx.lineTo(x + w * 0.18, y + h * 0.36);
    ctx.closePath();
    ctx.fill();
  } else if (plate === 'laptop-red') {
    // Sleek open laptop displaying AutoStore Red headline card ("Supply at the speed of demand.")
    ctx.fillStyle = '#D7D4D0';
    ctx.fillRect(x, y, w, h);
    // Dark laptop bezel
    const lx = x + w * 0.12;
    const ly = y + h * 0.18;
    const lw = w * 0.76;
    const lh = h * 0.56;
    ctx.fillStyle = '#18181B';
    roundedRectPath(ctx, lx, ly, lw, lh, 6);
    ctx.fill();
    // Red hero block on screen
    ctx.fillStyle = AUTO_PALETTE.red;
    ctx.fillRect(lx + 6, ly + lh * 0.36, lw - 12, lh * 0.54);
    ctx.fillStyle = '#B8B8BC';
    ctx.fillRect(lx + 6, ly + 6, lw - 12, lh * 0.3);
    // Laptop aluminum base
    ctx.fillStyle = '#8C8E94';
    ctx.fillRect(x + w * 0.06, ly + lh + 2, w * 0.88, h * 0.08);
  } else if (plate === 'robot-dark-led') {
    // Sleek dark architectural robot cube with glowing red "888" LED
    ctx.fillStyle = '#DCDAD7';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#121214';
    ctx.fillRect(x + w * 0.14, y + h * 0.26, w * 0.72, h * 0.32);
    ctx.fillStyle = AUTO_PALETTE.red;
    ctx.font = `600 ${Math.max(11, Math.round(h * 0.13))}px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText('888', x + w * 0.72, y + h * 0.46);
    // Aluminum lattice below
    ctx.strokeStyle = '#202124';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.strokeRect(x + w * (0.1 + i * 0.22), y + h * 0.62, w * 0.18, h * 0.34);
    }
  } else if (plate === 'portrait-smile') {
    // Warm sunlit editorial portrait (Bento bottom-left)
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, '#2B2220');
    bg.addColorStop(0.6, '#483834');
    bg.addColorStop(1, '#1A1414');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Soft warm studio rim light
    const glow = ctx.createRadialGradient(x + w * 0.45, y + h * 0.42, 10, x + w * 0.45, y + h * 0.42, w * 0.55);
    glow.addColorStop(0, 'rgba(255, 218, 190, 0.34)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);

    // Cream linen collar / shoulders
    ctx.fillStyle = '#E5DDD4';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.46, y + h * 0.92, w * 0.36, h * 0.34, 0, Math.PI, 0);
    ctx.fill();
    // Head silhouette
    ctx.fillStyle = '#D9A78B';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.48, y + h * 0.42, w * 0.15, h * 0.19, 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Foreground out-of-focus AutoStore Red shoulder accent bottom-right (exact detail from f_bento.png!)
    ctx.fillStyle = '#D91A22';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.88, y + h * 0.96, w * 0.32, h * 0.22, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (plate === 'tablet-hands') {
    // Overhead editorial shot of hands holding sleek tablet showing AutoStore web layout (Bento center!)
    const desk = ctx.createLinearGradient(x, y, x + w, y + h);
    desk.addColorStop(0, '#5E5B59');
    desk.addColorStop(0.55, '#C4B9B1');
    desk.addColorStop(1, '#D8CFC8');
    ctx.fillStyle = desk;
    ctx.fillRect(x, y, w, h);

    ctx.save();
    ctx.translate(x + w * 0.48, y + h * 0.52);
    ctx.rotate(-0.28);
    const tw = w * 0.56;
    const th = h * 0.68;
    ctx.fillStyle = '#121215';
    roundedRectPath(ctx, -tw * 0.5, -th * 0.5, tw, th, 10);
    ctx.fill();
    ctx.fillStyle = '#F7F5F2';
    roundedRectPath(ctx, -tw * 0.46, -th * 0.44, tw * 0.92, th * 0.88, 6);
    ctx.fill();
    // Red accent stripe & card inside tablet UI
    ctx.fillStyle = AUTO_PALETTE.red;
    ctx.fillRect(tw * 0.26, -th * 0.34, tw * 0.14, th * 0.68);
    ctx.fillStyle = '#B89572';
    ctx.fillRect(-tw * 0.4, -th * 0.16, tw * 0.42, th * 0.46);
    ctx.restore();
  } else if (plate === 'van-delivery') {
    // Delivery courier inside clean van organizing boxes
    ctx.fillStyle = '#2B2B30';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#C9B298';
    ctx.fillRect(x + w * 0.08, y + h * 0.42, w * 0.44, h * 0.52);
    ctx.fillStyle = '#B8333A';
    ctx.fillRect(x + w * 0.56, y + h * 0.36, w * 0.3, h * 0.54);
  } else if (plate === 'circuit-hands') {
    // Robotics engineer testing green PCB board
    ctx.fillStyle = '#D9D6D2';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1F5C45';
    roundedRectPath(ctx, x + w * 0.28, y + h * 0.34, w * 0.44, h * 0.36, 4);
    ctx.fill();
    ctx.strokeStyle = '#E6C677';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + w * 0.34, y + h * 0.42, w * 0.32, h * 0.2);
  } else if (plate === 'lifestyle-red') {
    // Bright studio editorial portrait in crimson jacket (Act 07 masonry)
    ctx.fillStyle = '#EFECE8';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#C92832';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.52, y + h * 0.78, w * 0.34, h * 0.36, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C99A7E';
    ctx.beginPath();
    ctx.arc(x + w * 0.48, y + h * 0.36, Math.min(w, h) * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // retail-shelf: minimal sunlit luxury product display shelf
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#EBE6E0');
    bg.addColorStop(1, '#D3C9C0');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + w * 0.1, y + h * 0.58, w * 0.8, h * 0.06);
    ctx.fillStyle = AUTO_PALETTE.coral;
    ctx.fillRect(x + w * 0.24, y + h * 0.36, w * 0.2, h * 0.22);
    ctx.fillStyle = '#33343A';
    ctx.fillRect(x + w * 0.56, y + h * 0.42, w * 0.16, h * 0.16);
  }

  ctx.restore();
}
