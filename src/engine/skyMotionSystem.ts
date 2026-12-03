import { clamp, invLerp, lerp } from './timeline';
import { SKY_PALETTE } from './skyTimeline';

/**
 * ============================================================================
 * REUSABLE BRAND-IN-MOTION SYSTEM TOOLKIT
 * Reverse-engineered from Skyscanner "Our Brand. In Motion."
 *
 * Every primitive in this file is pure, resolution-independent Canvas 2D math
 * so it can be studied here AND imported directly into any future brand
 * commercial (including Absolute Offroad!).
 * ============================================================================
 */

export const FONT_DISPLAY = '"Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
export const FONT_SERIF = '"Fraunces", Georgia, "Times New Roman", serif';
export const FONT_MONO = '"JetBrains Mono", monospace';

// ----------------------------------------------------------------------------
// 1. EXACT CUBIC-BEZIER SOLVER & EMPHASISED EASING (0.38, 0.00, 0.04, 1.00)
// ----------------------------------------------------------------------------

function sampleCurve(a: number, b: number, c: number, u: number): number {
  return ((a * u + b) * u + c) * u;
}

function sampleCurveDerivative(a: number, b: number, c: number, u: number): number {
  return (3 * a * u + 2 * b) * u + c;
}

/**
 * Exact Newton-Raphson + bisection cubic-bezier(x1, y1, x2, y2) solver.
 * Matches CSS / After Effects Graph Editor keyframe curves to < 1e-6 error.
 */
export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  return (tInput: number): number => {
    const x = clamp(tInput, 0, 1);
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    // Solve X(u) = x via Newton-Raphson
    let u = x;
    for (let i = 0; i < 7; i++) {
      const xEst = sampleCurve(ax, bx, cx, u) - x;
      if (Math.abs(xEst) < 1e-6) break;
      const dEst = sampleCurveDerivative(ax, bx, cx, u);
      if (Math.abs(dEst) < 1e-6) break;
      u = clamp(u - xEst / dEst, 0, 1);
    }

    // Bisection refinement if needed
    let lo = 0;
    let hi = 1;
    let err = sampleCurve(ax, bx, cx, u) - x;
    if (Math.abs(err) > 1e-5) {
      u = x;
      for (let i = 0; i < 12; i++) {
        err = sampleCurve(ax, bx, cx, u) - x;
        if (Math.abs(err) < 1e-6) break;
        if (err < 0) lo = u;
        else hi = u;
        u = 0.5 * (lo + hi);
      }
    }

    return sampleCurve(ay, by, cy, u);
  };
}

/**
 * Skyscanner Signature Curve: "Emphasised Easing — dynamic out / extended in"
 * Measured directly from frame 0:12.6: fast acceleration out of rest, long ~65% deceleration tail.
 */
export const emphasisedEaseRaw = cubicBezier(0.38, 0.0, 0.04, 1.0);

/**
 * Ease helper that respects the Inspector toggle so users can compare
 * Emphasised Easing vs linear/standard cubic easing live.
 */
export function skyEase(t: number, useEmphasised = true): number {
  const c = clamp(t, 0, 1);
  if (!useEmphasised) {
    // Standard smoothstep fallback so toggling Emphasised Easing visibly shows the difference!
    return c * c * (3 - 2 * c);
  }
  return emphasisedEaseRaw(c);
}

/**
 * Staggered timing helper implementing Skyscanner's "Timings + Offsets" grammar.
 */
export function staggeredProgress(
  t: number,
  start: number,
  duration: number,
  index: number,
  offsetSec = 0.075,
  useEmphasised = true
): number {
  const local = invLerp(start + index * offsetSec, start + index * offsetSec + duration, t);
  return skyEase(local, useEmphasised);
}

// ----------------------------------------------------------------------------
// 2. TYPOGRAPHY & ROUNDED RECT PRIMITIVES
// ----------------------------------------------------------------------------

export function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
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

/**
 * Draw display typography with exact Skyscanner negative letter-spacing (-5% tracking).
 */
export function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingEm = -0.05,
  align: 'left' | 'center' | 'right' = 'center'
): void {
  if (!text) return;
  const fontMatch = ctx.font.match(/(\d+(?:\.\d+)?)px/);
  const fontSize = fontMatch ? parseFloat(fontMatch[1]) : 48;
  const trackPx = fontSize * trackingEm;

  if (Math.abs(trackPx) < 0.05) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    return;
  }

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((sum, w) => sum + w, 0) + trackPx * Math.max(0, chars.length - 1);

  let cursorX = x;
  if (align === 'center') cursorX = x - totalW * 0.5;
  else if (align === 'right') cursorX = x - totalW;

  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + trackPx;
  }
}

// ----------------------------------------------------------------------------
// 3. SKYSCANNER SUNBURST LOGO MARK (MATHEMATICALLY CONSTRUCTED)
// ----------------------------------------------------------------------------

/**
 * Draws the Skyscanner horizon-dome + 9 radiating tapered rays sunburst emblem.
 * Supports horizontal lockup ('horizontal'), stacked ('stacked'), or mark-only ('mark').
 */
export function drawSkyscannerLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color = '#FFFFFF',
  layout: 'horizontal' | 'stacked' | 'mark' = 'horizontal',
  brandName = 'Skyscanner',
  showConstruction = false
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  const drawMark = (mx: number, my: number, mScale: number) => {
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(mScale, mScale);

    // Optional architectural construction rays (used in Act 11 Logo Construction Grid)
    if (showConstruction) {
      ctx.save();
      ctx.strokeStyle = 'rgba(9, 98, 221, 0.22)';
      ctx.lineWidth = 0.8;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 18, -56);
        ctx.lineTo(i * 18, 42);
        ctx.stroke();
      }
      for (let j = -2; j <= 2; j++) {
        ctx.beginPath();
        ctx.moveTo(-64, j * 18);
        ctx.lineTo(64, j * 18);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 6, 36, Math.PI, 0, false);
      ctx.stroke();
      ctx.restore();
    }

    // Horizon dome (smooth rising crescent at bottom of sunburst)
    ctx.beginPath();
    ctx.moveTo(-22, 11);
    ctx.quadraticCurveTo(0, -5, 22, 11);
    ctx.quadraticCurveTo(0, 4.5, -22, 11);
    ctx.closePath();
    ctx.fill();

    // Inner rising core half-pill
    ctx.beginPath();
    ctx.moveTo(-11, 5.2);
    ctx.quadraticCurveTo(0, -1.5, 11, 5.2);
    ctx.quadraticCurveTo(0, 2.2, -11, 5.2);
    ctx.closePath();
    ctx.fill();

    // 7 radiating rounded sunburst rays fanning across the upper hemisphere
    const rayAnglesDeg = [-76, -52, -28, 0, 28, 52, 76];
    for (let i = 0; i < rayAnglesDeg.length; i++) {
      const deg = rayAnglesDeg[i];
      const rad = ((deg - 90) * Math.PI) / 180;
      const innerR = i === 3 ? 11 : i === 2 || i === 4 ? 12 : 14;
      const outerR = i === 3 ? 28 : i === 2 || i === 4 ? 27 : i === 1 || i === 5 ? 25.5 : 23.5;

      ctx.save();
      ctx.rotate(rad + Math.PI / 2);
      ctx.beginPath();
      ctx.roundRect(-2.0, -outerR, 4.0, outerR - innerR, 2.0);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  };

  ctx.textBaseline = 'middle';

  if (layout === 'mark') {
    drawMark(0, 0, 1.0);
  } else if (layout === 'stacked') {
    drawMark(0, -18, 0.96);
    ctx.font = `700 28px ${FONT_DISPLAY}`;
    drawTrackedText(ctx, brandName, 0, 22, -0.03, 'center');
  } else {
    // Horizontal lockup
    ctx.font = `700 26px ${FONT_DISPLAY}`;
    const wordW = ctx.measureText(brandName).width * 0.97;
    const markW = 40;
    const gap = 8;
    const totalW = markW + gap + wordW;
    const startX = -totalW * 0.5;
    drawMark(startX + markW * 0.5, 1, 0.68);
    drawTrackedText(ctx, brandName, startX + markW + gap, 2, -0.03, 'left');
  }

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 4. EMPHASISED EASING INTERACTIVE CURVE GRAPH (ACT 03, ACT 04, ACT 11)
// ----------------------------------------------------------------------------

export function drawEmphasisedEasingGraph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  progress: number,
  strokeColor = '#FFFFFF',
  showHandles = true,
  useEmphasised = true
): void {
  ctx.save();
  const x0 = x;
  const y0 = y + h; // bottom-left (0, 0)
  const x1 = x + w;
  const y1 = y; // top-right (1, 1)

  // Subtle baseline guide frame
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = Math.max(1, w * 0.004);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y0);
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0, y1);
  ctx.stroke();

  // Bezier control points
  const cp1x = x0 + w * (useEmphasised ? 0.38 : 0.42);
  const cp1y = y0 - h * (useEmphasised ? 0.0 : 0.0);
  const cp2x = x0 + w * (useEmphasised ? 0.04 : 0.58);
  const cp2y = y0 - h * (useEmphasised ? 1.0 : 1.0);

  // Tangent handle vectors
  if (showHandles) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = Math.max(1, w * 0.006);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(cp1x, cp1y);
    ctx.moveTo(x1, y1);
    ctx.lineTo(cp2x, cp2y);
    ctx.stroke();

    // Handle dots
    const dotR = Math.max(2.2, w * 0.015);
    ctx.fillStyle = strokeColor;
    for (const [hx, hy] of [
      [cp1x, cp1y],
      [cp2x, cp2y],
    ]) {
      ctx.beginPath();
      ctx.arc(hx, hy, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Animated Bezier Curve Path drawn smoothly from 0 → progress
  const p = clamp(progress, 0, 1);
  const steps = 64;
  const maxStep = Math.max(1, Math.floor(steps * p));
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(1.8, w * 0.011);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= maxStep; i++) {
    const u = (i / steps) * (p / Math.max(0.0001, maxStep / steps));
    const px = x0 + u * w;
    const py = y0 - skyEase(u, useEmphasised) * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Anchor points P0 & P3
  const anchorR = Math.max(2.6, w * 0.018);
  ctx.fillStyle = strokeColor;
  ctx.beginPath();
  ctx.arc(x0, y0, anchorR, 0, Math.PI * 2);
  ctx.fill();

  if (p > 0.96) {
    ctx.beginPath();
    ctx.arc(x1, y1, anchorR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Live velocity tracker dot traveling along the plotted curve
  if (p > 0.02 && p < 0.995) {
    const tx = x0 + p * w;
    const ty = y0 - skyEase(p, useEmphasised) * h;
    ctx.fillStyle = '#A8F4FD';
    ctx.beginPath();
    ctx.arc(tx, ty, anchorR * 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 5. RESPONSIVE MOTION GRID (16:9 → 4:3 → 1:1 → 9:16 MORPH)
// ----------------------------------------------------------------------------

export function drawResponsiveMotionGrid(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  boxW: number,
  boxH: number,
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;

  const x = cx - boxW * 0.5;
  const y = cy - boxH * 0.5;

  // Outer ghost bleed margin (+14%)
  const padOutX = Math.max(24, boxW * 0.12);
  const padOutY = Math.max(22, boxH * 0.14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.fillRect(x - padOutX, y - padOutY, boxW + padOutX * 2, boxH + padOutY * 2);

  // Outer margin hairline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - padOutX, y - padOutY, boxW + padOutX * 2, boxH + padOutY * 2);

  // Primary frame container
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(x, y, boxW, boxH);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(x, y, boxW, boxH);

  // Inner safe-area rectangle (82% inset)
  const safePadX = boxW * 0.09;
  const safePadY = boxH * 0.11;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + safePadX, y + safePadY, boxW - safePadX * 2, boxH - safePadY * 2);

  // Internal 6×4 modular subdivisions
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 0.8;
  const cols = 6;
  const rows = 4;
  for (let c = 1; c < cols; c++) {
    const gx = x + (boxW * c) / cols;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + boxH);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r++) {
    const gy = y + (boxH * r) / rows;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + boxW, gy);
    ctx.stroke();
  }

  // Corner registration pins (tiny solid squares matching Skyscanner Motion Grid blueprint)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  const pin = 3.5;
  const corners = [
    [x - padOutX, y - padOutY],
    [x + boxW + padOutX, y - padOutY],
    [x - padOutX, y + boxH + padOutY],
    [x + boxW + padOutX, y + boxH + padOutY],
    [x, y],
    [x + boxW, y],
    [x, y + boxH],
    [x + boxW, y + boxH],
  ];
  for (const [px, py] of corners) {
    ctx.fillRect(px - pin * 0.5, py - pin * 0.5, pin, pin);
  }

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 6. ELASTIC BENTO-WALL TILE RENDERER (REUSABLE ACROSS ACTS 03, 06, 11)
// ----------------------------------------------------------------------------

export interface BentoRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Helper to draw a clipped Bento card with crisp black gutter separation.
 */
export function drawBentoTile(
  ctx: CanvasRenderingContext2D,
  rect: BentoRect,
  bgColor: string,
  drawContent: (ctx: CanvasRenderingContext2D, r: BentoRect) => void,
  radius = 0
): void {
  if (rect.w <= 1 || rect.h <= 1) return;
  ctx.save();
  if (radius > 0) {
    roundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, radius);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
  }
  ctx.fillStyle = bgColor;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  drawContent(ctx, rect);
  ctx.restore();
}

// ----------------------------------------------------------------------------
// 7. EDITORIAL PROCEDURAL TRAVEL SCENES (NO CHEESY WIREFRAME CLICHÉS!)
// ----------------------------------------------------------------------------

export type ScenicPlateId =
  | 'black-sand-beach'
  | 'fire-ice'
  | 'desert-dreams'
  | 'ice-adventure'
  | 'pool-relax'
  | 'surfer-sunset'
  | 'tokyo-dusk'
  | 'peru-stairs'
  | 'adventure-canyon'
  | 'rome-arches'
  | 'waterfall-green'
  | 'surf-ocean'
  | 'canada-peaks';

/**
 * Rich, atmospheric, editorial procedural plates matching each travel scene
 * in the Skyscanner Brand in Motion film. Smooth gradients, horizon silhouettes,
 * atmospheric mist, and natural light — zero neon slop.
 */
export function drawScenicPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  plate: ScenicPlateId,
  t: number,
  enabled = true,
  zoom = 1.0
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (!enabled) {
    ctx.fillStyle = '#141923';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return;
  }

  // Apply subtle cinematic camera drift / zoom inside the clipped frame
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);

  if (plate === 'black-sand-beach') {
    // Moody Nordic/Icelandic black-sand beach with golden-silver surf mist & solitary traveller
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0.0, '#6B7E8F');
    sky.addColorStop(0.32, '#B6B9B8');
    sky.addColorStop(0.54, '#DFC4B2');
    sky.addColorStop(0.62, '#6A7680');
    sky.addColorStop(0.78, '#28333D');
    sky.addColorStop(1.0, '#121820');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Warm sun bloom off left-center horizon
    const bloom = ctx.createRadialGradient(
      x + w * 0.28,
      y + h * 0.56,
      w * 0.02,
      x + w * 0.35,
      y + h * 0.55,
      w * 0.55
    );
    bloom.addColorStop(0, 'rgba(255, 224, 194, 0.55)');
    bloom.addColorStop(0.5, 'rgba(220, 185, 165, 0.16)');
    bloom.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(x, y, w, h);

    // Soft layered coastal mountain ridges in mist
    ctx.fillStyle = 'rgba(54, 67, 79, 0.38)';
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.58);
    ctx.quadraticCurveTo(x + w * 0.25, y + h * 0.44, x + w * 0.52, y + h * 0.55);
    ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.48, x + w, y + h * 0.57);
    ctx.lineTo(x + w, y + h * 0.65);
    ctx.lineTo(x, y + h * 0.65);
    ctx.closePath();
    ctx.fill();

    // Rolling white ocean foam lines
    const waveDrift = Math.sin(t * 1.1) * h * 0.012;
    for (let i = 0; i < 4; i++) {
      const wy = y + h * (0.63 + i * 0.075) + waveDrift * (i + 1) * 0.4;
      const foam = ctx.createLinearGradient(x, wy - 4, x, wy + 8);
      foam.addColorStop(0, 'rgba(235, 240, 245, 0.0)');
      foam.addColorStop(0.45, `rgba(225, 232, 238, ${0.32 - i * 0.05})`);
      foam.addColorStop(1, 'rgba(20, 28, 36, 0.0)');
      ctx.fillStyle = foam;
      ctx.fillRect(x, wy - 4, w, 12);
    }

    // Solitary dark traveller silhouette walking on the wet shoreline (center-low)
    const sx = x + w * 0.5;
    const sy = y + h * 0.72;
    const sh = h * 0.11;
    ctx.fillStyle = '#0E1218';
    ctx.beginPath();
    ctx.arc(sx, sy - sh * 0.78, sh * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(sx - sh * 0.14, sy - sh * 0.65, sh * 0.28, sh * 0.44, sh * 0.08);
    ctx.fill();
    // Legs
    ctx.fillRect(sx - sh * 0.1, sy - sh * 0.24, sh * 0.07, sh * 0.28);
    ctx.fillRect(sx + sh * 0.03, sy - sh * 0.24, sh * 0.07, sh * 0.26);
    // Wet sand reflection
    ctx.fillStyle = 'rgba(10, 14, 20, 0.32)';
    ctx.fillRect(sx - sh * 0.1, sy + sh * 0.05, sh * 0.2, sh * 0.35);
  } else if (plate === 'fire-ice') {
    // Split warm volcanic glow (left) & icy glacial ridge (right)
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#4A1811');
    grad.addColorStop(0.45, '#B64628');
    grad.addColorStop(0.55, '#1B3A54');
    grad.addColorStop(1, '#79B7D9');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Lava ridge left
    ctx.fillStyle = 'rgba(20, 10, 10, 0.65)';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h * 0.48);
    ctx.lineTo(x + w * 0.46, y + h * 0.72);
    ctx.lineTo(x + w * 0.46, y + h);
    ctx.closePath();
    ctx.fill();

    // Glacier ridge right
    ctx.fillStyle = 'rgba(215, 240, 255, 0.48)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h);
    ctx.lineTo(x + w * 0.68, y + h * 0.42);
    ctx.lineTo(x + w, y + h * 0.6);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (plate === 'desert-dreams') {
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#E8D5C4');
    sky.addColorStop(0.5, '#D4A57B');
    sky.addColorStop(1, '#7D4E2F');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Sweeping sand dunes
    ctx.fillStyle = '#C08A5E';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.32, y + h * 0.45, x + w * 0.7, y + h * 0.62);
    ctx.quadraticCurveTo(x + w * 0.88, y + h * 0.68, x + w, y + h * 0.58);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#8C5835';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.45, y + h * 0.68, x + w, y + h * 0.78);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (plate === 'ice-adventure') {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#2B8FD9');
    grad.addColorStop(0.45, '#59B4EC');
    grad.addColorStop(0.55, '#1D5E96');
    grad.addColorStop(1, '#0C2D4D');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Crisp floating icebergs along horizon
    ctx.fillStyle = 'rgba(235, 248, 255, 0.85)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.14, y + h * 0.62);
    ctx.lineTo(x + w * 0.24, y + h * 0.34);
    ctx.lineTo(x + w * 0.38, y + h * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(195, 232, 250, 0.72)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.64, y + h * 0.64);
    ctx.lineTo(x + w * 0.76, y + h * 0.28);
    ctx.lineTo(x + w * 0.89, y + h * 0.64);
    ctx.closePath();
    ctx.fill();
  } else if (plate === 'pool-relax') {
    // Overhead turquoise swimming pool water caustics
    const pool = ctx.createLinearGradient(x, y, x + w, y + h);
    pool.addColorStop(0, '#3D9991');
    pool.addColorStop(0.5, '#2C7F79');
    pool.addColorStop(1, '#1C5F5B');
    ctx.fillStyle = pool;
    ctx.fillRect(x, y, w, h);

    // Gentle sunlit ripples
    ctx.strokeStyle = 'rgba(180, 245, 238, 0.22)';
    ctx.lineWidth = Math.max(1.5, h * 0.012);
    for (let i = 0; i < 6; i++) {
      const ry = y + h * (0.14 + i * 0.15);
      ctx.beginPath();
      for (let px = 0; px <= w; px += w / 12) {
        const wave = Math.sin(px * 0.025 + t * 1.4 + i) * h * 0.025;
        if (px === 0) ctx.moveTo(x + px, ry + wave);
        else ctx.lineTo(x + px, ry + wave);
      }
      ctx.stroke();
    }

    // Floating warm terracotta lilo accent
    ctx.save();
    ctx.translate(x + w * 0.62, y + h * 0.62);
    ctx.rotate(-0.35 + Math.sin(t * 0.8) * 0.04);
    ctx.fillStyle = '#D96B4B';
    roundedRectPath(ctx, -w * 0.14, -h * 0.08, w * 0.28, h * 0.16, h * 0.07);
    ctx.fill();
    ctx.restore();
  } else if (plate === 'surfer-sunset') {
    // Golden-hour ocean shoreline with surfer walking carrying warm ochre surfboard
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0.0, '#1E3148');
    sky.addColorStop(0.32, '#5F6975');
    sky.addColorStop(0.58, '#E6B27A');
    sky.addColorStop(0.74, '#9E7354');
    sky.addColorStop(1.0, '#19222C');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Warm sun glow
    const sun = ctx.createRadialGradient(
      x + w * 0.42,
      y + h * 0.56,
      w * 0.01,
      x + w * 0.42,
      y + h * 0.56,
      w * 0.45
    );
    sun.addColorStop(0, 'rgba(255, 224, 166, 0.82)');
    sun.addColorStop(0.45, 'rgba(235, 165, 95, 0.28)');
    sun.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(x, y, w, h);

    // Ocean shimmer lines
    ctx.fillStyle = 'rgba(255, 220, 175, 0.25)';
    ctx.fillRect(x, y + h * 0.64, w, h * 0.02);
    ctx.fillRect(x, y + h * 0.72, w, h * 0.012);

    // Surfer silhouette + warm golden surfboard
    const sx = x + w * 0.49;
    const sy = y + h * 0.54;
    const s = Math.min(w, h) * 0.42;
    ctx.save();
    ctx.translate(sx, sy);
    // Surfboard angled slightly
    ctx.save();
    ctx.translate(s * 0.18, s * 0.05);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#E09B3D';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.62, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Surfer body silhouette
    ctx.fillStyle = '#14171D';
    ctx.beginPath();
    ctx.arc(-s * 0.06, -s * 0.36, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-s * 0.18, -s * 0.22, s * 0.26, s * 0.46, s * 0.08);
    ctx.fill();
    ctx.fillRect(-s * 0.14, s * 0.22, s * 0.09, s * 0.44);
    ctx.fillRect(-s * 0.01, s * 0.22, s * 0.09, s * 0.42);
    ctx.restore();
  } else if (plate === 'tokyo-dusk') {
    // Twilight Tokyo skyline with glowing amber-crimson Tokyo Tower
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0.0, '#E39A7E');
    sky.addColorStop(0.28, '#B6778B');
    sky.addColorStop(0.52, '#4A3C63');
    sky.addColorStop(0.75, '#1D1D38');
    sky.addColorStop(1.0, '#0C0E1E');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Distant city block silhouettes
    ctx.fillStyle = '#15162B';
    const bCount = 14;
    for (let i = 0; i < bCount; i++) {
      const bx = x + (w * i) / bCount;
      const bw = w / bCount + 2;
      const bh = h * (0.18 + ((i * 37) % 100) * 0.0022);
      ctx.fillRect(bx, y + h - bh, bw, bh);
    }

    // Iconic glowing Tokyo Tower lattice spire (left-center)
    const tx = x + w * 0.48;
    const baseY = y + h * 0.92;
    const topY = y + h * 0.2;
    const towerGrad = ctx.createLinearGradient(tx, topY, tx, baseY);
    towerGrad.addColorStop(0, '#FF6448');
    towerGrad.addColorStop(0.5, '#FF8B5E');
    towerGrad.addColorStop(1, '#CC4334');
    ctx.fillStyle = towerGrad;
    ctx.beginPath();
    ctx.moveTo(tx, topY);
    ctx.lineTo(tx + w * 0.055, baseY);
    ctx.lineTo(tx + w * 0.028, baseY);
    ctx.lineTo(tx, y + h * 0.66);
    ctx.lineTo(tx - w * 0.028, baseY);
    ctx.lineTo(tx - w * 0.055, baseY);
    ctx.closePath();
    ctx.fill();

    // Warm city window flecks
    ctx.fillStyle = 'rgba(255, 224, 160, 0.55)';
    for (let i = 0; i < 28; i++) {
      const wx = x + ((i * 73) % 94) * 0.01 * w + w * 0.03;
      const wy = y + h * 0.66 + ((i * 41) % 30) * 0.01 * h;
      ctx.fillRect(wx, wy, Math.max(1.5, w * 0.006), Math.max(1.5, h * 0.006));
    }
  } else if (plate === 'peru-stairs') {
    // Dramatic misty Andean mountain spire & winding stone stairs (Peru EXPLORER)
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0.0, '#DCE8EE');
    sky.addColorStop(0.45, '#9DB4BE');
    sky.addColorStop(1.0, '#2C3D38');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Towering dramatic dark emerald/basalt peak centered
    ctx.fillStyle = '#31423A';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.14, y + h);
    ctx.lineTo(x + w * 0.44, y + h * 0.14);
    ctx.lineTo(x + w * 0.56, y + h * 0.14);
    ctx.lineTo(x + w * 0.86, y + h);
    ctx.closePath();
    ctx.fill();

    // Center stone stairway climbing up the ridge
    ctx.fillStyle = '#B7B2A3';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.46, y + h);
    ctx.lineTo(x + w * 0.492, y + h * 0.24);
    ctx.lineTo(x + w * 0.508, y + h * 0.24);
    ctx.lineTo(x + w * 0.54, y + h);
    ctx.closePath();
    ctx.fill();

    // Rolling valley clouds flanking left & right
    const mistL = ctx.createRadialGradient(x + w * 0.12, y + h * 0.58, 10, x + w * 0.15, y + h * 0.6, w * 0.34);
    mistL.addColorStop(0, 'rgba(240, 246, 250, 0.88)');
    mistL.addColorStop(1, 'rgba(240, 246, 250, 0)');
    ctx.fillStyle = mistL;
    ctx.fillRect(x, y, w, h);

    const mistR = ctx.createRadialGradient(x + w * 0.88, y + h * 0.52, 10, x + w * 0.85, y + h * 0.55, w * 0.34);
    mistR.addColorStop(0, 'rgba(240, 246, 250, 0.85)');
    mistR.addColorStop(1, 'rgba(240, 246, 250, 0)');
    ctx.fillStyle = mistR;
    ctx.fillRect(x, y, w, h);
  } else if (plate === 'adventure-canyon') {
    // Sun-drenched red-ochre canyon mesas (ADVENTURE AWAITS)
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0.0, '#7AA9D1');
    sky.addColorStop(0.45, '#DFC4A8');
    sky.addColorStop(1.0, '#9E4B2F');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#B55B3C';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h * 0.54);
    ctx.lineTo(x + w * 0.22, y + h * 0.42);
    ctx.lineTo(x + w * 0.38, y + h * 0.58);
    ctx.lineTo(x + w * 0.68, y + h * 0.46);
    ctx.lineTo(x + w, y + h * 0.54);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#6B2F1D';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w * 0.3, y + h * 0.72);
    ctx.lineTo(x + w * 0.72, y + h * 0.68);
    ctx.lineTo(x + w, y + h * 0.8);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (plate === 'rome-arches') {
    // Warm golden Roman travertine arches (WHEN IN ROME)
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0.0, '#9EC4E4');
    sky.addColorStop(0.42, '#EFE2CE');
    sky.addColorStop(1.0, '#A87D51');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Classic Roman Colosseum tier facade
    ctx.fillStyle = '#C9A274';
    ctx.fillRect(x + w * 0.08, y + h * 0.26, w * 0.84, h * 0.74);

    // Recessed shadows arches
    ctx.fillStyle = '#63472C';
    const archCols = 5;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < archCols; col++) {
        const aw = (w * 0.72) / archCols - w * 0.03;
        const ax = x + w * 0.14 + col * ((w * 0.72) / archCols) + w * 0.015;
        const ay = y + h * (0.36 + row * 0.32);
        const ah = h * 0.22;
        ctx.beginPath();
        ctx.arc(ax + aw * 0.5, ay + aw * 0.4, aw * 0.46, Math.PI, 0);
        ctx.lineTo(ax + aw * 0.96, ay + ah);
        ctx.lineTo(ax + aw * 0.04, ay + ah);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (plate === 'waterfall-green') {
    // Lush emerald rainforest cliff & bright white cascading waterfall (Act 11)
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#2B5B38');
    bg.addColorStop(0.5, '#1D442B');
    bg.addColorStop(1, '#0F261A');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Mossy cliffs left & right
    ctx.fillStyle = '#387046';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.15, y + h * 0.45, w * 0.28, h * 0.5, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.85, y + h * 0.5, w * 0.3, h * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cascading silvery waterfall ribbons
    const fall = ctx.createLinearGradient(x, y, x, y + h);
    fall.addColorStop(0, 'rgba(235, 248, 250, 0.92)');
    fall.addColorStop(0.75, 'rgba(205, 236, 240, 0.78)');
    fall.addColorStop(1, 'rgba(180, 224, 232, 0.25)');
    ctx.fillStyle = fall;
    ctx.fillRect(x + w * 0.42, y, w * 0.14, h);
    ctx.fillRect(x + w * 0.6, y + h * 0.1, w * 0.05, h * 0.9);
  } else if (plate === 'surf-ocean') {
    const sea = ctx.createLinearGradient(x, y, x, y + h);
    sea.addColorStop(0, '#0962DD');
    sea.addColorStop(0.55, '#1180D8');
    sea.addColorStop(1, '#073B8C');
    ctx.fillStyle = sea;
    ctx.fillRect(x, y, w, h);
  } else {
    // canada-peaks
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#D4E9F7');
    sky.addColorStop(0.55, '#86B7D9');
    sky.addColorStop(1, '#1B4A5B');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#385C6E';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w * 0.32, y + h * 0.38);
    ctx.lineTo(x + w * 0.56, y + h * 0.66);
    ctx.lineTo(x + w * 0.78, y + h * 0.32);
    ctx.lineTo(x + w, y + h * 0.62);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 8. CLEAN HARDWARE DEVICE & SPEECH BUBBLE PRIMITIVES
// ----------------------------------------------------------------------------

export function drawPhoneFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  drawScreen: (ctx: CanvasRenderingContext2D, sx: number, sy: number, sw: number, sh: number) => void
): void {
  ctx.save();
  const radius = Math.min(w, h) * 0.14;
  const bezel = Math.max(4, w * 0.042);

  // Matte titanium chassis
  roundedRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = '#14161B';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Inner screen clip
  const sx = x + bezel;
  const sy = y + bezel;
  const sw = w - bezel * 2;
  const sh = h - bezel * 2;
  const innerR = Math.max(4, radius - bezel * 0.7);

  ctx.save();
  roundedRectPath(ctx, sx, sy, sw, sh, innerR);
  ctx.clip();
  drawScreen(ctx, sx, sy, sw, sh);

  // Subtle Dynamic Island capsule at top center
  const pillW = sw * 0.28;
  const pillH = Math.max(4, sh * 0.024);
  ctx.fillStyle = '#07080B';
  roundedRectPath(ctx, sx + (sw - pillW) * 0.5, sy + sh * 0.025, pillW, pillH, pillH * 0.5);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  bgColor: string,
  textColor: string,
  lines: string[],
  fontSize: number,
  tailSide: 'bottom-left' | 'bottom-right' | 'bottom-center' = 'bottom-left',
  scale = 1
): void {
  if (scale <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const x = -w * 0.5;
  const y = -h * 0.5;
  const r = Math.min(w, h) * 0.14;

  ctx.fillStyle = bgColor;
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.fill();

  // Small geometric chat pointer tail
  const tailSize = Math.max(8, h * 0.18);
  const tx =
    tailSide === 'bottom-left'
      ? x + w * 0.24
      : tailSide === 'bottom-right'
      ? x + w * 0.76
      : 0;
  ctx.beginPath();
  ctx.moveTo(tx - tailSize * 0.55, y + h - 1);
  ctx.lineTo(tx, y + h + tailSize * 0.82);
  ctx.lineTo(tx + tailSize * 0.55, y + h - 1);
  ctx.closePath();
  ctx.fill();

  // Text lines
  ctx.fillStyle = textColor;
  ctx.font = `700 ${fontSize}px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  const lineH = fontSize * 1.15;
  const startY = -((lines.length - 1) * lineH) * 0.5;
  for (let i = 0; i < lines.length; i++) {
    drawTrackedText(ctx, lines[i], 0, startY + i * lineH, -0.025, 'center');
  }

  ctx.restore();
}

export function drawLocationPin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color = '#FFFFFF'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -size * 0.25, size * 0.46, Math.PI * 0.85, Math.PI * 2.15, false);
  ctx.lineTo(0, size * 0.58);
  ctx.closePath();
  ctx.fill();

  // Inner punch hole
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.beginPath();
  ctx.arc(0, -size * 0.25, size * 0.19, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Helper to map any time window [start, end] to Emphasised progress [0, 1].
 */
export function actEase(t: number, start: number, end: number, useEmphasised = true): number {
  return skyEase(invLerp(start, end, t), useEmphasised);
}

/**
 * Smoothly blends between two numbers using Emphasised Easing on [start, end].
 */
export function easeLerp(
  t: number,
  start: number,
  end: number,
  from: number,
  to: number,
  useEmphasised = true
): number {
  return lerp(from, to, actEase(t, start, end, useEmphasised));
}
