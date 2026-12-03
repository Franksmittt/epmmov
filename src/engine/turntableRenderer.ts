import { AspectMode } from './timeline';
import {
  TURNTABLE_DURATION,
  TURNTABLE_SLOTS,
  TurntableCustomCopy,
  TurntableLayerFlags,
  TurntablePhotos,
} from './turntableTimeline';
import { ensureWinchInLogoLoaded } from './winchinShared';

const W = 720;
const H = 1280;

// Exact measured Oxygo geometry (Pass 2 sub-pixel circle fit & rigid template match)
const DISC_CX = 69.2;
const DISC_CY = 644.1;
const DISC_R = 343.0;
const DISC_HEX = '#CCCCC9';

const PIVOT_X = 71;
const PIVOT_Y = 639;

// Hero product mount center relative to turntable pivot (71, 639)
// Measured Oxygo hero center = (349, 610) -> dx = +278, dy = -29
const MOUNT_DX = 278;
const MOUNT_DY = -29;
const MOUNT_W = 436;
const MOUNT_H = 310;

// Exact measured bottom-right color swatch positions (d = 48px, cy = 1187)
const SWATCH_CX = [446, 504, 564, 623];
const SWATCH_CY = 1187;
const SWATCH_R = 24;

const ACCENT_YELLOW = '#F5E600';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function norm(t: number, a: number, b: number): number {
  return b <= a ? (t >= b ? 1 : 0) : clamp01((t - a) / (b - a));
}

// Exact measured Oxygo Easy-Ease curve: cubic-bezier(0.61, 0.00, 0.39, 1.00) (RMSE = 0.17 deg)
function oxygoWheelEase(x: number): number {
  const u = clamp01(x);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const x1 = 0.61;
  const x2 = 0.39;
  let lo = 0;
  let hi = 1;
  let s = u;
  for (let i = 0; i < 18; i++) {
    const ms = 1 - s;
    const cx = 3 * ms * ms * s * x1 + 3 * ms * s * s * x2 + s * s * s;
    if (cx < u) lo = s;
    else hi = s;
    s = 0.5 * (lo + hi);
  }
  const ms = 1 - s;
  // y1 = 0, y2 = 1 -> y(s) = 3*(1-s)*s^2 + s^3
  return 3 * ms * s * s + s * s * s;
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  u: number
): string {
  const k = clamp01(u);
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

function drawRoundedRectPath(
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
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/**
 * Computes exact background color at time t (40-frame = 1.333s linear RGB crossfades)
 */
function getBackgroundColor(t: number): string {
  const s = TURNTABLE_SLOTS;
  if (t < 1.333) return s[0].bgHex;
  if (t < 2.667) return lerpRgb(s[0].bgRgb, s[1].bgRgb, (t - 1.333) / 1.334);
  if (t < 3.333) return s[1].bgHex;
  if (t < 4.667) return lerpRgb(s[1].bgRgb, s[2].bgRgb, (t - 3.333) / 1.334);
  if (t < 5.333) return s[2].bgHex;
  if (t < 6.667) return lerpRgb(s[2].bgRgb, s[3].bgRgb, (t - 5.333) / 1.334);
  return s[3].bgHex;
}

/**
 * Computes exact clockwise turntable rotation in degrees (36-frame = 1.200s cubic-bezier(0.61,0,0.39,1))
 * Spin 1: 1.400s..2.600s (0 -> 90, 45 deg @ 2.000s)
 * Spin 2: 3.400s..4.600s (90 -> 180, 135 deg @ 4.000s)
 * Spin 3: 5.400s..6.600s (180 -> 270, 225 deg @ 6.000s)
 */
function getWheelAngleDeg(t: number): number {
  let deg = 0;
  if (t > 1.4) deg += 90 * oxygoWheelEase(norm(t, 1.4, 2.6));
  if (t > 3.4) deg += 90 * oxygoWheelEase(norm(t, 3.4, 4.6));
  if (t > 5.4) deg += 90 * oxygoWheelEase(norm(t, 5.4, 6.6));
  return deg;
}

/**
 * Minimal architectural silhouette wireframe inside each bumper placeholder
 * (four subtly distinct bullbar profiles so each spoke reads cleanly before PNG upload)
 */
function drawMinimalBumperSilhouette(
  ctx: CanvasRenderingContext2D,
  slotIdx: number
): void {
  ctx.save();
  ctx.translate(0, -14);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Main bumper beam (shared structural chassis silhouette)
  ctx.beginPath();
  ctx.moveTo(-142, 4);
  ctx.lineTo(-116, -8);
  ctx.lineTo(116, -8);
  ctx.lineTo(142, 4);
  ctx.lineTo(132, 34);
  ctx.lineTo(74, 46);
  ctx.lineTo(-74, 46);
  ctx.lineTo(-132, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Winch fairlead slot & recovery points
  ctx.strokeStyle = ACCENT_YELLOW;
  ctx.lineWidth = 2.4;
  drawRoundedRectPath(ctx, -38, 10, 76, 14, 5);
  ctx.stroke();

  // Twin fog lamps
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-96, 17, 9, 0, Math.PI * 2);
  ctx.arc(96, 17, 9, 0, Math.PI * 2);
  ctx.stroke();

  // Distinct upper hoop geometry per bumper model
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 4;
  if (slotIdx === 0) {
    // 01: Post Type — classic tall triple hoop
    ctx.beginPath();
    ctx.moveTo(-64, -8);
    ctx.lineTo(-56, -62);
    ctx.quadraticCurveTo(-54, -72, -42, -72);
    ctx.lineTo(42, -72);
    ctx.quadraticCurveTo(54, -72, 56, -62);
    ctx.lineTo(64, -8);
    ctx.stroke();
    // Side headlamp loops
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-124, -4);
    ctx.quadraticCurveTo(-126, -54, -84, -56);
    ctx.lineTo(-58, -56);
    ctx.moveTo(124, -4);
    ctx.quadraticCurveTo(126, -54, 84, -56);
    ctx.lineTo(58, -56);
    ctx.stroke();
  } else if (slotIdx === 1) {
    // 02: Rocker Bar — aggressive single center A-frame hoop
    ctx.beginPath();
    ctx.moveTo(-76, -8);
    ctx.lineTo(-52, -64);
    ctx.lineTo(52, -64);
    ctx.lineTo(76, -8);
    ctx.stroke();
    // Side wing chamfers
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.moveTo(-132, 34);
    ctx.lineTo(-90, 60);
    ctx.lineTo(90, 60);
    ctx.lineTo(132, 34);
    ctx.stroke();
  } else if (slotIdx === 2) {
    // 03: Phoenix Bar — sculpted angular triple loop + light bar slot
    ctx.beginPath();
    ctx.moveTo(-128, -2);
    ctx.lineTo(-114, -44);
    ctx.lineTo(-66, -44);
    ctx.lineTo(-50, -68);
    ctx.lineTo(50, -68);
    ctx.lineTo(66, -44);
    ctx.lineTo(114, -44);
    ctx.lineTo(128, -2);
    ctx.stroke();
    // Center twin LED spot circles
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = ACCENT_YELLOW;
    ctx.beginPath();
    ctx.arc(-28, -32, 13, 0, Math.PI * 2);
    ctx.arc(28, -32, 13, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // 04: Falcon Bar — sleek low-profile stinger / hoop-less desert bar
    ctx.beginPath();
    ctx.moveTo(-58, -8);
    ctx.lineTo(-44, -36);
    ctx.lineTo(44, -36);
    ctx.lineTo(58, -8);
    ctx.stroke();
    // Bash plate ribs
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    for (let x = -48; x <= 48; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 46);
      ctx.lineTo(x, 62);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draws one bumper slot (either the uploaded transparent PNG or the clean architectural placeholder)
 * at its rotated spoke position around the concentric pivot (71, 639).
 */
function drawTurntableSlot(
  ctx: CanvasRenderingContext2D,
  slotIdx: number,
  wheelDeg: number,
  photo: HTMLImageElement | null,
  label: string,
  subtitle: string,
  showGuides: boolean
): void {
  const spokeDeg = wheelDeg - slotIdx * 90;
  const rad = (spokeDeg * Math.PI) / 180;

  ctx.save();
  ctx.translate(PIVOT_X, PIVOT_Y);
  ctx.rotate(rad);
  ctx.translate(MOUNT_DX, MOUNT_DY);

  if (photo && photo.complete && photo.naturalWidth > 0) {
    // Uploaded transparent PNG — 100% clean photographic cutout with rotated studio drop shadow
    const pad = 8;
    const maxW = MOUNT_W - pad * 2;
    const maxH = MOUNT_H - pad * 2;
    const scale = Math.min(maxW / photo.naturalWidth, maxH / photo.naturalHeight);
    const dw = photo.naturalWidth * scale;
    const dh = photo.naturalHeight * scale;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 16;
    ctx.drawImage(photo, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  } else {
    // Clean minimalist architectural placeholder card with subtle shadow rotating rigidly with the wheel
    const cardW = 416;
    const cardH = 264;
    const x0 = -cardW * 0.5;
    const y0 = -cardH * 0.5;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.30)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#141518';
    drawRoundedRectPath(ctx, x0, y0, cardW, cardH, 22);
    ctx.fill();
    ctx.restore();

    // Subtle crisp border + architectural corner ticks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    drawRoundedRectPath(ctx, x0, y0, cardW, cardH, 22);
    ctx.stroke();

    if (showGuides) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1.2;
      drawRoundedRectPath(ctx, x0 + 14, y0 + 14, cardW - 28, cardH - 28, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Minimalist bullbar vector outline centered inside placeholder
    drawMinimalBumperSilhouette(ctx, slotIdx);

    // Clean typographic slot caption at bottom of placeholder
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 20px "Space Grotesk", "Inter", sans-serif';
    ctx.fillText(label.toUpperCase(), 0, 74);

    if (showGuides) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(
        `SLOT 0${slotIdx + 1} · ${subtitle} · DROP PNG`,
        0,
        102
      );
    }

    // Top-left minimal slot index badge
    ctx.textAlign = 'left';
    ctx.fillStyle = ACCENT_YELLOW;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(`0${slotIdx + 1}`, x0 + 26, y0 + 30);
  }

  ctx.restore();
}

/**
 * Persistent bottom-right minimal brand lockup (matching exact Oxygo logo footprint x=446..647, y=1065..1138)
 */
function drawCornerBrandMark(
  ctx: CanvasRenderingContext2D,
  copy: TurntableCustomCopy
): void {
  ctx.save();
  const cx = 535;
  const baseY = 1098;

  // Compact safety-yellow winch/hook emblem bar above left letter (echoing Oxygo's lime handlebar accent)
  ctx.fillStyle = ACCENT_YELLOW;
  drawRoundedRectPath(ctx, 448, baseY - 38, 34, 6, 3);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 38px "Archivo", "Space Grotesk", sans-serif';
  ctx.fillText((copy.brandWord || 'WINCH-IN').toUpperCase(), cx, baseY);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '500 12px "Inter", sans-serif';
  ctx.fillText((copy.tagline || 'MCC 4X4 · RUNVA SA').toUpperCase(), cx, baseY + 30);
  ctx.restore();
}

/**
 * Exact 4 static bottom-right color swatches (d=48px, cy=1187, cx=[446, 504, 564, 623]).
 * Zero animation on the dots — as the background crossfades to match the active bumper's color,
 * the matching dot optically sinks into the backdrop leaving only its subtle drop shadow!
 */
function drawBottomSwatches(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = TURNTABLE_SLOTS[i].bgHex;
    ctx.beginPath();
    ctx.arc(SWATCH_CX[i], SWATCH_CY, SWATCH_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Computes Y along the centered horizontal QRS heartbeat pulse path at y = 640
 * Path spans x = 160..560, with Q-dip -> R-spike -> S-return centered at x = 360.
 */
function ecgPathY(x: number): number {
  const cy = 640;
  // Flat left until 338, Q-dip (338..350 down +18), R-spike (350..364 up -34), S-return (364..376 back to 0)
  if (x <= 338 || x >= 378) return cy;
  if (x < 350) {
    const u = (x - 338) / 12;
    return cy + u * 20;
  }
  if (x < 364) {
    const u = (x - 350) / 14;
    return cy + 20 - u * 56; // +20 -> -36
  }
  const u = (x - 364) / 14;
  return cy - 36 + u * 36; // -36 -> 0
}

/**
 * Draws one traveling horizontal QRS pulse beam left-to-right across x = 150..570
 */
function drawEcgSweep(
  ctx: CanvasRenderingContext2D,
  progress: number,
  color: string,
  glow: boolean,
  lineWidth: number
): void {
  if (progress <= 0 || progress >= 1) return;
  const xMin = 150;
  const xMax = 570;
  const span = xMax - xMin;
  const segLen = 155;
  const head = xMin + progress * (span + segLen);
  const tail = head - segLen;
  const drawStart = Math.max(xMin, tail);
  const drawEnd = Math.min(xMax, head);
  if (drawEnd <= drawStart + 1) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;

  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
  }

  // Sample densely across [drawStart..drawEnd] including exact QRS vertices
  const sampleXs: number[] = [drawStart];
  for (const vx of [338, 350, 364, 378]) {
    if (vx > drawStart && vx < drawEnd) sampleXs.push(vx);
  }
  sampleXs.push(drawEnd);

  // Soft tapered gradient on glowing passes, crisp flat white on pass 4
  if (glow) {
    const grad = ctx.createLinearGradient(drawStart, 640, drawEnd, 640);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.28, color);
    grad.addColorStop(0.85, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = grad;
  }

  ctx.beginPath();
  sampleXs.forEach((x, idx) => {
    const y = ecgPathY(x);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the 25fps-paced Oxygo-style dual-pass trim-path Winch-In Endcard (8.833s..12.067s)
 */
function drawEndcard(
  ctx: CanvasRenderingContext2D,
  rawT: number,
  copy: TurntableCustomCopy
): void {
  // Match original 25 fps European pre-comp cadence inside 30/60 fps container
  const t = Math.floor(rawT * 25) / 25;
  const logoImg = ensureWinchInLogoLoaded();

  ctx.save();

  // Phase 1 (8.83s..9.35s): 3 staggered crisp white baseline dashes expand horizontally
  if (t >= 8.83 && t < 9.75) {
    const dashAlpha = t < 9.45 ? 1 : 1 - norm(t, 9.45, 9.75);
    ctx.globalAlpha = dashAlpha;
    ctx.fillStyle = '#FFFFFF';
    const dashes = [
      { x: 205, y: 678, maxW: 78, t0: 8.85, t1: 9.25 },
      { x: 318, y: 678, maxW: 112, t0: 8.92, t1: 9.32 },
      { x: 458, y: 656, maxW: 54, t0: 8.98, t1: 9.36 },
    ];
    for (const d of dashes) {
      const u = oxygoWheelEase(norm(t, d.t0, d.t1));
      if (u > 0.01) {
        const w = d.maxW * u;
        ctx.fillRect(d.x, d.y, w, 6);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Phase 2 (9.20s..10.10s): Dual-pass Safety Yellow -> White reveal of WINCH-IN (or official badge)
  if (t >= 9.18) {
    if (copy.useBadgeOnEndcard && logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      const u = oxygoWheelEase(norm(t, 9.22, 10.05));
      const bw = 420;
      const bh = (bw * logoImg.naturalHeight) / logoImg.naturalWidth;
      const bx = (W - bw) * 0.5;
      const by = 640 - bh * 0.5;

      // Leading yellow flash border sweep
      if (u < 0.98) {
        ctx.save();
        ctx.fillStyle = ACCENT_YELLOW;
        ctx.globalAlpha = (1 - u) * 0.7;
        ctx.fillRect(bx + bw * u - 10, by, 14, bh);
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(bx, by - 4, bw * u, bh + 8);
      ctx.clip();
      ctx.drawImage(logoImg, bx, by, bw, bh);
      ctx.restore();
    } else {
      const brand = (copy.brandWord || 'WINCH-IN').toUpperCase();
      const yellowU = oxygoWheelEase(norm(t, 9.20, 9.92));
      const whiteU = oxygoWheelEase(norm(t, 9.34, 10.06));

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 82px "Archivo", "Space Grotesk", sans-serif';
      const tw = ctx.measureText(brand).width;
      const leftX = W * 0.5 - tw * 0.5 - 12;
      const totalW = tw + 24;

      // Yellow leading handlebar/accent bar popping above the first letter
      const barU = oxygoWheelEase(norm(t, 9.18, 9.48));
      if (barU > 0.01) {
        ctx.fillStyle = ACCENT_YELLOW;
        drawRoundedRectPath(ctx, leftX + 12, 574, 58 * barU, 9, 4.5);
        ctx.fill();
      }

      // Pass A: Leading Safety Yellow trim-path stroke/fill band
      if (yellowU > 0.005) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(leftX, 582, totalW * yellowU, 106);
        ctx.clip();
        ctx.fillStyle = ACCENT_YELLOW;
        ctx.fillText(brand, W * 0.5, 636);
        ctx.restore();
      }

      // Pass B: Crisp White final typography chasing immediately behind the yellow leading edge
      if (whiteU > 0.005) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(leftX, 582, totalW * whiteU, 106);
        ctx.clip();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(brand, W * 0.5, 636);
        ctx.restore();
      }
    }
  }

  // Phase 3 (9.48s..10.12s): Left-to-right reveal of tagline underneath (matching MOBILITÉ VERTE)
  if (t >= 9.48) {
    const subU = oxygoWheelEase(norm(t, 9.48, 10.12));
    const tagline = (copy.tagline || 'MCC 4X4 · RUNVA SA').toUpperCase();
    ctx.save();
    ctx.font = '500 20px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const subW = ctx.measureText(tagline).width + 40;
    const subLeft = W * 0.5 - subW * 0.5;
    ctx.beginPath();
    ctx.rect(subLeft, 684, subW * subU, 36);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillText(tagline, W * 0.5, 702);
    ctx.restore();
  }

  // Phase 4 (9.80s..10.35s): Single yellow circle pops in & expands rightward into exact 188×35 pill
  if (t >= 9.80) {
    const pillH = 35;
    const pillR = pillH * 0.5;
    const fullW = 216;
    const pillLeft = W * 0.5 - fullW * 0.5;
    const pillTop = 832;
    const pillCy = pillTop + pillR;

    const popU = clamp01(norm(t, 9.80, 9.90));
    const expandU = oxygoWheelEase(norm(t, 9.88, 10.34));
    const curW = pillH + (fullW - pillH) * expandU;

    ctx.save();
    ctx.globalAlpha = popU;
    ctx.fillStyle = ACCENT_YELLOW;
    drawRoundedRectPath(ctx, pillLeft, pillTop, curW, pillH, pillR);
    ctx.fill();

    // Clip black domain text inside expanding pill (left-to-right reveal identical to OXYGO.FR)
    ctx.beginPath();
    drawRoundedRectPath(ctx, pillLeft, pillTop, curW, pillH, pillR);
    ctx.clip();
    ctx.fillStyle = '#0A0A0C';
    ctx.font = '700 15px "Space Grotesk", "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      (copy.websitePill || 'WINCH-IN.CO.ZA').toUpperCase(),
      W * 0.5,
      pillCy + 0.5
    );
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renders Project 13 — Winch-In Bumper Turntable (12.067s, 9:16)
 * Exact Oxygo turntable choreography adapted for Winch-In 4x4 steel bumpers.
 */
export function renderTurntableFrame(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  rawTimeSec: number,
  layers: TurntableLayerFlags,
  copy: TurntableCustomCopy,
  aspectMode: AspectMode,
  photos: TurntablePhotos
): void {
  const t = ((rawTimeSec % TURNTABLE_DURATION) + TURNTABLE_DURATION) % TURNTABLE_DURATION;

  // Stage setup (native 720×1280 9:16 or clean centered pillarbox on 16:9)
  ctx.save();
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (aspectMode === '16:9' || canvasW / canvasH > W / H + 0.05) {
    const scale = canvasH / H;
    const drawW = W * scale;
    const ox = (canvasW - drawW) * 0.5;
    ctx.beginPath();
    ctx.rect(ox, 0, drawW, canvasH);
    ctx.clip();
    ctx.translate(ox, 0);
    ctx.scale(scale, scale);
  } else {
    const scale = Math.max(canvasW / W, canvasH / H);
    const ox = (canvasW - W * scale) * 0.5;
    const oy = (canvasH - H * scale) * 0.5;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
  }

  // ===========================================================================
  // ACTS 01 – 04 (0.000s – 8.033s): TURNTABLE SHOWCASE + 16-FRAME LINEAR FADE
  // ===========================================================================
  if (t < 8.04) {
    const sceneAlpha = t < 7.5 ? 1 : clamp01(1 - (t - 7.5) / 0.533);

    ctx.save();
    ctx.globalAlpha = sceneAlpha;

    // 1. Flat matte editorial color backdrop (40-frame linear RGB crossfade)
    ctx.fillStyle = getBackgroundColor(t);
    ctx.fillRect(0, 0, W, H);

    // 2. Fixed off-center #CCCCC9 circular studio disc
    if (layers.greyDisc) {
      ctx.fillStyle = DISC_HEX;
      ctx.beginPath();
      ctx.arc(DISC_CX, DISC_CY, DISC_R, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Concentric 4-spoke clockwise bumper turntable pivoted at (71, 639)
    const wheelDeg = getWheelAngleDeg(t);
    const labels = [
      copy.slot1Label || TURNTABLE_SLOTS[0].defaultName,
      copy.slot2Label || TURNTABLE_SLOTS[1].defaultName,
      copy.slot3Label || TURNTABLE_SLOTS[2].defaultName,
      copy.slot4Label || TURNTABLE_SLOTS[3].defaultName,
    ];

    for (let i = 0; i < 4; i++) {
      drawTurntableSlot(
        ctx,
        i,
        wheelDeg,
        photos[i],
        labels[i],
        TURNTABLE_SLOTS[i].defaultSubtitle,
        layers.placeholderGuides
      );
    }

    // 4. Persistent bottom-right minimal brand mark
    if (layers.cornerBrandMark) {
      drawCornerBrandMark(ctx, copy);
    }

    // 5. Four static bottom-right circular color swatches (active dot blends into BG!)
    if (layers.colorSwatches) {
      drawBottomSwatches(ctx);
    }

    ctx.restore();
  }

  // ===========================================================================
  // ACT 04B (7.667s – 8.800s): 4 STAGGERED QRS ECG PULSE LASER SWEEPS
  // ===========================================================================
  if (layers.ecgPulseSweeps && t >= 7.65 && t <= 8.85) {
    // 1. Safety Yellow (glowing, fires over fading Bumper 04)
    drawEcgSweep(ctx, norm(t, 7.667, 7.93), ACCENT_YELLOW, true, 5);
    // 2. MCC Crimson (glowing, fires across fade to black)
    drawEcgSweep(ctx, norm(t, 7.80, 8.15), '#E04855', true, 5);
    // 3. Steel Mint/Cyan (glowing, fires on pure black)
    drawEcgSweep(ctx, norm(t, 8.00, 8.42), '#76C2B6', true, 5);
    // 4. Pure White (flat, razor-sharp, no glow)
    drawEcgSweep(ctx, norm(t, 8.40, 8.82), '#FFFFFF', false, 5.5);
  }

  // ===========================================================================
  // ACT 05 (8.833s – 12.067s): DUAL-PASS TRIM-PATH ENDCARD & EXPANDING PILL
  // ===========================================================================
  if (layers.endcardLogoPill && t >= 8.83) {
    drawEndcard(ctx, t, copy);
  }

  ctx.restore();
}
