import { AspectMode } from './timeline';
import {
  DEFAULT_VERTICAL_INDEX_COPY,
  DEFAULT_VERTICAL_INDEX_LAYERS,
  VERTICAL_INDEX_DURATION,
  VerticalIndexCustomCopy,
  VerticalIndexLayerFlags,
} from './verticalIndexTimeline';

const ITEM_COUNT = 5;
const STEP_PERIOD = 1.8; // Exact Trio-measured 9.000s / 5 items = 1.800s per vertical step

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Exact Trio-fitted asymmetric whip-settle motion curve measured directly from the 30fps reference:
 *  u=0.00 -> 0.000 | u=0.074 -> 0.013 | u=0.148 -> 0.079 | u=0.204 -> 0.216
 *  u=0.241 -> 0.370 | u=0.278 -> 0.537 | u=0.370 -> 0.714 | u=0.463 -> 0.824
 *  u=0.556 -> 0.894 | u=0.667 -> 0.947 | u=0.778 -> 0.978 | u=0.889 -> 0.996 | u=1.000 -> 1.000
 */
const MOTION_KEYS: [number, number][] = [
  [0.0, 0.0],
  [0.074, 0.013],
  [0.148, 0.079],
  [0.204, 0.216],
  [0.241, 0.37],
  [0.278, 0.537],
  [0.37, 0.714],
  [0.463, 0.824],
  [0.556, 0.894],
  [0.667, 0.947],
  [0.778, 0.978],
  [0.889, 0.996],
  [1.0, 1.0],
];

function evalWhipSettle(uRaw: number): number {
  const u = clamp01(uRaw);
  for (let i = 0; i < MOTION_KEYS.length - 1; i++) {
    const [x0, y0] = MOTION_KEYS[i];
    const [x1, y1] = MOTION_KEYS[i + 1];
    if (u <= x1) {
      const local = (u - x0) / Math.max(1e-6, x1 - x0);
      // Smooth Hermite blend inside segment for buttery 60fps derivatives
      const s = local * local * (3 - 2 * local);
      return y0 + (y1 - y0) * (local * 0.65 + s * 0.35);
    }
  }
  return 1;
}

function isImgReady(img: HTMLImageElement | null | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1.0,
  fx = 0.5,
  fy = 0.5
): void {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
}

/**
 * Card 0: Lummi Video — Cinematic burnt-orange backlit human profile silhouette
 */
function drawLummiVideoCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  accentOrange: string
): void {
  // Deep vermilion-orange cyclorama with warm central hotspot
  const cx = x + w * 0.44;
  const cy = y + h * 0.48;
  const bg = ctx.createRadialGradient(cx, cy, w * 0.05, cx, cy, Math.max(w, h) * 0.82);
  bg.addColorStop(0, '#EA4204');
  bg.addColorStop(0.48, accentOrange || '#C43100');
  bg.addColorStop(0.85, '#781400');
  bg.addColorStop(1, '#260400');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Subtle slow-motion silhouette drift (breathing & slight head turn)
  const driftX = Math.sin(t * 0.85) * w * 0.032;
  const driftY = Math.cos(t * 0.65) * h * 0.015;
  const scale = Math.min(w, h) / 400;

  ctx.save();
  ctx.translate(x + w * 0.5 + driftX, y + h * 0.5 + driftY);

  // Foreground out-of-focus soft dark figure passing on left edge
  const fgShift = Math.sin(t * 0.72 + 1.1) * 16 * scale;
  const fgGrad = ctx.createLinearGradient(-210 * scale, 0, -60 * scale, 0);
  fgGrad.addColorStop(0, 'rgba(10, 2, 0, 0.92)');
  fgGrad.addColorStop(0.65, 'rgba(28, 5, 0, 0.58)');
  fgGrad.addColorStop(1, 'rgba(180, 42, 0, 0)');
  ctx.fillStyle = fgGrad;
  ctx.beginPath();
  ctx.ellipse(-155 * scale + fgShift, 75 * scale, 95 * scale, 220 * scale, -0.14, 0, Math.PI * 2);
  ctx.fill();

  // Sharp backlit human profile silhouette facing left on right half
  ctx.save();
  ctx.shadowColor = 'rgba(255, 86, 18, 0.45)';
  ctx.shadowBlur = 18 * scale;
  ctx.fillStyle = '#090200';
  ctx.beginPath();
  // Start at bottom-right shoulder
  ctx.moveTo(220 * scale, 230 * scale);
  ctx.lineTo(220 * scale, -220 * scale);
  ctx.lineTo(75 * scale, -220 * scale);
  // Crown & forehead facing left
  ctx.bezierCurveTo(25 * scale, -185 * scale, 8 * scale, -142 * scale, 12 * scale, -104 * scale);
  // Brow & bridge of nose
  ctx.bezierCurveTo(10 * scale, -88 * scale, -2 * scale, -72 * scale, -16 * scale, -54 * scale);
  // Nose tip
  ctx.quadraticCurveTo(-24 * scale, -44 * scale, -10 * scale, -37 * scale);
  // Upper & lower lips
  ctx.bezierCurveTo(-18 * scale, -28 * scale, -16 * scale, -18 * scale, -11 * scale, -12 * scale);
  ctx.bezierCurveTo(-17 * scale, -5 * scale, -14 * scale, 4 * scale, -6 * scale, 12 * scale);
  // Chin & jawline
  ctx.bezierCurveTo(-12 * scale, 24 * scale, -6 * scale, 36 * scale, 14 * scale, 40 * scale);
  ctx.quadraticCurveTo(36 * scale, 44 * scale, 44 * scale, 68 * scale);
  // Throat & front neck down to shoulder
  ctx.bezierCurveTo(46 * scale, 108 * scale, 22 * scale, 145 * scale, -22 * scale, 178 * scale);
  ctx.lineTo(-42 * scale, 230 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtle warm subsurface rim edge along profile contour
  ctx.strokeStyle = 'rgba(255, 118, 42, 0.28)';
  ctx.lineWidth = Math.max(1.5, 3 * scale);
  ctx.beginPath();
  ctx.moveTo(12 * scale, -104 * scale);
  ctx.quadraticCurveTo(-20 * scale, -48 * scale, -10 * scale, -37 * scale);
  ctx.quadraticCurveTo(-15 * scale, -8 * scale, -6 * scale, 12 * scale);
  ctx.stroke();

  ctx.restore();
}

/**
 * Card 1: Hunter® Icon — Precision matte-white 3D cylindrical turbine/hub sculpture
 */
function drawHunterIconCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  animateHardware: boolean
): void {
  // Neutral studio cyclorama silver-grey
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#F1F2F6');
  bg.addColorStop(0.55, '#E4E7EE');
  bg.addColorStop(1, '#CFD4DE');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const s = Math.min(w, h) / 400;
  const sway = animateHardware ? Math.sin(t * 1.15) * 0.08 : 0;
  const spin = animateHardware ? t * 0.55 : 0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sway);

  // Soft studio contact ambient shadow behind arms
  const shadow = ctx.createRadialGradient(12 * s, 26 * s, 20 * s, 12 * s, 26 * s, 190 * s);
  shadow.addColorStop(0, 'rgba(30, 38, 56, 0.22)');
  shadow.addColorStop(1, 'rgba(30, 38, 56, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(12 * s, 26 * s, 190 * s, 0, Math.PI * 2);
  ctx.fill();

  // Draw 3 sculpted radial matte-white cylindrical arms (top, bottom-left, bottom-right)
  const armAngles = [-Math.PI * 0.52, Math.PI * 0.72, Math.PI * 0.44];
  armAngles.forEach((ang, idx) => {
    ctx.save();
    ctx.rotate(ang);
    const armLen = idx === 0 ? 225 * s : 230 * s;
    const armR = idx === 0 ? 52 * s : 48 * s;
    const cylGrad = ctx.createLinearGradient(0, -armR, 0, armR);
    cylGrad.addColorStop(0, '#F7F8FB');
    cylGrad.addColorStop(0.35, '#E3E6EE');
    cylGrad.addColorStop(0.75, '#B3BAC8');
    cylGrad.addColorStop(1, '#8F98AA');
    ctx.fillStyle = cylGrad;
    ctx.beginPath();
    ctx.roundRect(12 * s, -armR, armLen, armR * 2, 10 * s);
    ctx.fill();

    // Precision seam ring near hub collar
    ctx.strokeStyle = 'rgba(42, 48, 64, 0.32)';
    ctx.lineWidth = Math.max(1.2, 2.2 * s);
    ctx.beginPath();
    ctx.moveTo(74 * s, -armR + 2 * s);
    ctx.lineTo(74 * s, armR - 2 * s);
    ctx.stroke();
    ctx.restore();
  });

  // Main horizontal central cylindrical hub barrel
  const hubW = 216 * s;
  const hubH = 148 * s;
  const hubGrad = ctx.createLinearGradient(0, -hubH * 0.5, 0, hubH * 0.5);
  hubGrad.addColorStop(0, '#FAFBFE');
  hubGrad.addColorStop(0.28, '#E9ECF3');
  hubGrad.addColorStop(0.68, '#B6BDCB');
  hubGrad.addColorStop(1, '#848C9D');
  ctx.fillStyle = hubGrad;
  ctx.beginPath();
  ctx.roundRect(-hubW * 0.54, -hubH * 0.5, hubW, hubH, 58 * s);
  ctx.fill();

  // Subtle machined panel groove around barrel
  ctx.strokeStyle = 'rgba(48, 54, 68, 0.28)';
  ctx.lineWidth = Math.max(1, 1.8 * s);
  ctx.beginPath();
  ctx.ellipse(-18 * s, 0, 26 * s, hubH * 0.49, 0, -Math.PI * 0.48, Math.PI * 0.48);
  ctx.stroke();

  // Recessed dark mechanical inner bay on right face of the hub
  const bayX = 46 * s;
  const bayRx = 46 * s;
  const bayRy = 62 * s;
  const bayGrad = ctx.createRadialGradient(bayX - 8 * s, -8 * s, 4 * s, bayX, 0, bayRy);
  bayGrad.addColorStop(0, '#363D4A');
  bayGrad.addColorStop(0.6, '#14171D');
  bayGrad.addColorStop(1, '#090B0F');
  ctx.fillStyle = bayGrad;
  ctx.beginPath();
  ctx.ellipse(bayX, 0, bayRx, bayRy, 0, 0, Math.PI * 2);
  ctx.fill();

  // Inner metallic gear & turbine precision details inside the recessed bay
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(bayX, 0, bayRx - 3 * s, bayRy - 3 * s, 0, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 8; i++) {
    const a = spin + (i * Math.PI) / 4;
    const gx = bayX + Math.cos(a) * 24 * s;
    const gy = Math.sin(a) * 34 * s;
    ctx.strokeStyle = i % 2 === 0 ? '#9DA6B8' : '#586173';
    ctx.lineWidth = Math.max(1.5, 3 * s);
    ctx.beginPath();
    ctx.moveTo(bayX, 0);
    ctx.lineTo(gx, gy);
    ctx.stroke();
  }
  // Tiny crimson mechanical accent wire inside the bay
  ctx.strokeStyle = '#C9382E';
  ctx.lineWidth = Math.max(1.2, 2.4 * s);
  ctx.beginPath();
  ctx.arc(bayX - 10 * s, 12 * s, 14 * s, 0.2, 2.2);
  ctx.stroke();
  ctx.restore();

  // Floating white nose cap right in front of the mechanical bay
  const capX = 72 * s;
  const capGrad = ctx.createLinearGradient(capX - 24 * s, -42 * s, capX + 34 * s, 42 * s);
  capGrad.addColorStop(0, '#FFFFFF');
  capGrad.addColorStop(0.55, '#DCE1EC');
  capGrad.addColorStop(1, '#9BA3B4');
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.ellipse(capX, 0, 32 * s, 46 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Micro-fastener screws along collar
  const bolts: [number, number][] = [
    [-26, -34],
    [-22, 28],
    [8, -48],
    [10, 44],
  ];
  ctx.fillStyle = '#383F4E';
  for (const [bx, by] of bolts) {
    ctx.beginPath();
    ctx.arc(bx * s, by * s, 2.6 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Card 2: Rico® Supply — Rapid-fire 6.7fps stop-motion design archive reel (14 curated plates)
 */
function drawRicoSupplyStopMotion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  animateReel: boolean,
  customImages?: HTMLImageElement[]
): void {
  const plateIndex = animateReel ? Math.floor(t / 0.15) : 0;

  // If user uploaded multiple photos, cycle them at stop-motion speed!
  const ready = customImages ? customImages.filter(isImgReady) : [];
  if (ready.length >= 2) {
    const img = ready[plateIndex % ready.length];
    drawCoverImage(ctx, img, x, y, w, h, 1.04);
    return;
  }

  const plate = plateIndex % 14;
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const s = Math.min(w, h) / 400;

  if (plate === 0) {
    // Pixel-art orange silhouette on cream
    ctx.fillStyle = '#FFE8D2';
    ctx.fillRect(x, y, w, h);
    const cell = 18 * s;
    const rows = [
      '000011111000',
      '000111111100',
      '000111111110',
      '000111111100',
      '000011111000',
      '000111110000',
      '001111111000',
      '011111111100',
      '111111111110',
      '111111111111',
    ];
    ctx.fillStyle = '#FF4D00';
    const ox = cx - (12 * cell) * 0.5;
    const oy = cy - (rows.length * cell) * 0.5 + 10 * s;
    rows.forEach((r, ri) => {
      for (let ci = 0; ci < r.length; ci++) {
        if (r[ci] === '1') ctx.fillRect(ox + ci * cell, oy + ri * cell, cell + 0.5, cell + 0.5);
      }
    });
  } else if (plate === 1) {
    // Fluted crystal whiskey tumbler on dark slate
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#101C26');
    bg.addColorStop(1, '#05080C');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    const gw = 190 * s;
    const gh = 250 * s;
    const gx = cx - gw * 0.5;
    const gy = cy - gh * 0.45;
    const liq = ctx.createLinearGradient(gx, gy + gh * 0.42, gx, gy + gh);
    liq.addColorStop(0, '#C97B2A');
    liq.addColorStop(0.55, '#7F3809');
    liq.addColorStop(1, '#2D1003');
    ctx.fillStyle = liq;
    ctx.fillRect(gx + 6 * s, gy + gh * 0.44, gw - 12 * s, gh * 0.54);
    for (let i = 0; i < 12; i++) {
      const rx = gx + (i / 12) * gw;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(rx, gy, gw / 24, gh);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = Math.max(1.5, 2.5 * s);
    ctx.strokeRect(gx, gy, gw, gh);
  } else if (plate === 2) {
    // 5x5 Swiss Monochrome Icon Matrix on crisp white
    ctx.fillStyle = '#F7F7F7';
    ctx.fillRect(x, y, w, h);
    const cols = 5;
    const pad = 42 * s;
    const cw = (w - pad * 2) / cols;
    const ch = (h - pad * 2) / cols;
    ctx.fillStyle = '#0A0A0D';
    ctx.strokeStyle = '#0A0A0D';
    ctx.lineWidth = Math.max(1.8, 3.2 * s);
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        const icx = x + pad + (c + 0.5) * cw;
        const icy = y + pad + (r + 0.5) * ch;
        const rad = Math.min(cw, ch) * 0.3;
        const kind = (r * 5 + c) % 4;
        if (kind === 0) {
          ctx.beginPath();
          ctx.arc(icx, icy, rad, 0, Math.PI * 2);
          ctx.stroke();
        } else if (kind === 1) {
          ctx.fillRect(icx - rad * 0.85, icy - rad * 0.85, rad * 1.7, rad * 1.7);
        } else if (kind === 2) {
          for (let a = 0; a < 4; a++) {
            const ang = (a * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(icx - Math.cos(ang) * rad, icy - Math.sin(ang) * rad);
            ctx.lineTo(icx + Math.cos(ang) * rad, icy + Math.sin(ang) * rad);
            ctx.stroke();
          }
        } else {
          ctx.beginPath();
          ctx.moveTo(icx, icy - rad);
          ctx.lineTo(icx + rad, icy + rad * 0.85);
          ctx.lineTo(icx - rad, icy + rad * 0.85);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  } else if (plate === 3) {
    // Glowing red neon "LATE N / EAT" on pitch black
    ctx.fillStyle = '#090304';
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.shadowColor = '#FF2A00';
    ctx.shadowBlur = 22 * s;
    ctx.strokeStyle = '#FF5522';
    ctx.lineWidth = Math.max(2, 4 * s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `300 ${Math.round(84 * s)}px "Inter", "Helvetica Neue", sans-serif`;
    ctx.strokeText('LATE N', cx, cy - 58 * s);
    ctx.font = `300 ${Math.round(138 * s)}px "Inter", "Helvetica Neue", sans-serif`;
    ctx.strokeText('EAT', cx, cy + 56 * s);
    ctx.restore();
  } else if (plate === 4) {
    // Golden botanical ginkgo leaf fan on obsidian
    ctx.fillStyle = '#0B0A08';
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.translate(cx, cy + 70 * s);
    const fanGrad = ctx.createRadialGradient(0, -110 * s, 10 * s, 0, -110 * s, 185 * s);
    fanGrad.addColorStop(0, '#E8C55A');
    fanGrad.addColorStop(0.55, '#9F741D');
    fanGrad.addColorStop(1, '#3D2907');
    ctx.fillStyle = fanGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 195 * s, -Math.PI * 0.86, -Math.PI * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.35)';
    ctx.lineWidth = Math.max(1, 1.5 * s);
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI * 0.84 + (i / 17) * Math.PI * 0.68;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 190 * s, Math.sin(a) * 190 * s);
      ctx.stroke();
    }
    ctx.restore();
  } else if (plate === 5) {
    // Glossy obsidian 3D sphere & rim reflection
    ctx.fillStyle = '#08080A';
    ctx.fillRect(x, y, w, h);
    const sph = ctx.createRadialGradient(cx - 58 * s, cy - 68 * s, 12 * s, cx, cy, 175 * s);
    sph.addColorStop(0, '#8A8D96');
    sph.addColorStop(0.22, '#2B2D33');
    sph.addColorStop(0.65, '#0A0B0E');
    sph.addColorStop(1, '#262930');
    ctx.fillStyle = sph;
    ctx.beginPath();
    ctx.arc(cx, cy, 165 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (plate === 6) {
    // Bold stacked Swiss numerals "66 / 48" on black
    ctx.fillStyle = '#070709';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#F3F3F5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(168 * s)}px "Inter", "Helvetica Neue", sans-serif`;
    ctx.fillText('66', cx, cy - 72 * s);
    ctx.fillText('48', cx, cy + 78 * s);
  } else if (plate === 7) {
    // Minimalist matte chrome monolith cube with pinhole aperture
    ctx.fillStyle = '#121316';
    ctx.fillRect(x, y, w, h);
    const topG = ctx.createLinearGradient(cx - 120 * s, cy - 130 * s, cx + 120 * s, cy - 40 * s);
    topG.addColorStop(0, '#E2E4EA');
    topG.addColorStop(1, '#757882');
    ctx.fillStyle = topG;
    ctx.beginPath();
    ctx.moveTo(cx - 120 * s, cy - 70 * s);
    ctx.lineTo(cx + 15 * s, cy - 135 * s);
    ctx.lineTo(cx + 145 * s, cy - 75 * s);
    ctx.lineTo(cx + 10 * s, cy - 15 * s);
    ctx.closePath();
    ctx.fill();
    const faceG = ctx.createLinearGradient(cx - 120 * s, cy - 70 * s, cx + 10 * s, cy + 140 * s);
    faceG.addColorStop(0, '#5A5E66');
    faceG.addColorStop(1, '#1A1C20');
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.moveTo(cx - 120 * s, cy - 70 * s);
    ctx.lineTo(cx + 10 * s, cy - 15 * s);
    ctx.lineTo(cx + 10 * s, cy + 140 * s);
    ctx.lineTo(cx - 120 * s, cy + 80 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#060608';
    ctx.beginPath();
    ctx.arc(cx - 42 * s, cy + 22 * s, 16 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (plate === 8) {
    // "Karte" angled monochrome apparel graphic
    ctx.fillStyle = '#F2F1EE';
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.translate(cx + 15 * s, cy + 10 * s);
    ctx.rotate(0.28);
    ctx.fillStyle = '#111214';
    ctx.fillRect(-165 * s, -155 * s, 330 * s, 360 * s);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(78 * s)}px "Inter", sans-serif`;
    ctx.fillText('Karte', 0, -58 * s);
    ctx.restore();
  } else if (plate === 9) {
    // Red Swiss Bauhaus "POWER GENERATION" spec sheet
    ctx.fillStyle = '#F9F9F9';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#EB281A';
    ctx.lineWidth = Math.max(4, 10 * s);
    ctx.strokeRect(x + 28 * s, y + 28 * s, w - 56 * s, h - 56 * s);
    ctx.fillStyle = '#EB281A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `700 ${Math.round(16 * s)}px monospace`;
    ctx.fillText('POWER GENERATION', x + 52 * s, y + 58 * s);
    ctx.fillText('MODULAR [01] [02]', x + 52 * s, y + h - 88 * s);
    ctx.fillRect(x + 52 * s, cy - 16 * s, w - 104 * s, 3 * s);
  } else if (plate === 10) {
    // Cobalt Blue Typographic Poster ("VOIR / REKL")
    ctx.fillStyle = '#06080E';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#4B9CFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(132 * s)}px "Inter", sans-serif`;
    ctx.fillText('VOIR', cx, cy - 62 * s);
    ctx.fillText('REKL', cx, cy + 66 * s);
  } else if (plate === 11) {
    // Warm Peach Horizon Gradient
    const pg = ctx.createLinearGradient(x, y, x, y + h);
    pg.addColorStop(0, '#FFF8EE');
    pg.addColorStop(0.58, '#F6D3A6');
    pg.addColorStop(1, '#E09B64');
    ctx.fillStyle = pg;
    ctx.fillRect(x, y, w, h);
  } else if (plate === 12) {
    // Silver Metallic 3D Architectural Wave
    ctx.fillStyle = '#121318';
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 9; i++) {
      const rx = x + (i / 9) * w;
      const rw = w / 9 + 1;
      const g = ctx.createLinearGradient(rx, y, rx + rw, y);
      g.addColorStop(0, '#22242C');
      g.addColorStop(0.5, '#E4E7F0');
      g.addColorStop(1, '#1A1C22');
      ctx.fillStyle = g;
      const topY = y + h * 0.24 + Math.sin(i * 0.9) * 32 * s;
      ctx.fillRect(rx, topY, rw, h - topY);
    }
  } else {
    // Golden Yellow Studio Globe Wireframe Mark
    ctx.fillStyle = '#F7C616';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = Math.max(2.5, 5 * s);
    const r = 110 * s;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.52, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
  }
}

/**
 * Card 3: Visual Electric — Moody editorial portrait over deep petrol-teal cyclorama
 */
function drawVisualElectricCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number
): void {
  // Deep petrol-teal studio cyclorama
  const bg = ctx.createRadialGradient(x + w * 0.48, y + h * 0.34, w * 0.08, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.85);
  bg.addColorStop(0, '#1B5561');
  bg.addColorStop(0.5, '#0D353E');
  bg.addColorStop(1, '#061B21');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const s = Math.min(w, h) / 400;
  const breathe = Math.sin(t * 1.05) * 3 * s;

  ctx.save();
  ctx.translate(cx, cy + breathe);

  // Tailored black structured blazer shoulders
  ctx.fillStyle = '#0A0B0D';
  ctx.beginPath();
  ctx.moveTo(-210 * s, 230 * s);
  ctx.lineTo(-165 * s, 96 * s);
  ctx.quadraticCurveTo(-110 * s, 66 * s, -48 * s, 58 * s);
  ctx.lineTo(48 * s, 58 * s);
  ctx.quadraticCurveTo(110 * s, 66 * s, 165 * s, 96 * s);
  ctx.lineTo(210 * s, 230 * s);
  ctx.closePath();
  ctx.fill();

  // Warm sculpted studio neck & collarbone V-opening
  const skinGrad = ctx.createLinearGradient(-44 * s, -120 * s, 52 * s, 130 * s);
  skinGrad.addColorStop(0, '#E3B690');
  skinGrad.addColorStop(0.48, '#BA8660');
  skinGrad.addColorStop(1, '#58341E');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.moveTo(-46 * s, 58 * s);
  ctx.lineTo(0, 185 * s);
  ctx.lineTo(46 * s, 58 * s);
  ctx.closePath();
  ctx.fill();

  // Neck cylinder
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.roundRect(-34 * s, -8 * s, 68 * s, 86 * s, 16 * s);
  ctx.fill();

  // Sculpted jawline & face oval with warm side key-light
  ctx.save();
  const faceGrad = ctx.createRadialGradient(-24 * s, -95 * s, 10 * s, 0, -82 * s, 118 * s);
  faceGrad.addColorStop(0, '#F0C7A1');
  faceGrad.addColorStop(0.55, '#BC865F');
  faceGrad.addColorStop(1, '#4C2D1A');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(0, -88 * s, 72 * s, 96 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sleek dark hair crown
  ctx.fillStyle = '#0D0B0B';
  ctx.beginPath();
  ctx.ellipse(0, -148 * s, 76 * s, 56 * s, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Subtle editorial shadow features (brows, nose bridge, lips)
  ctx.fillStyle = 'rgba(32, 16, 10, 0.45)';
  ctx.fillRect(-44 * s, -112 * s, 30 * s, 4.5 * s);
  ctx.fillRect(14 * s, -112 * s, 30 * s, 4.5 * s);
  ctx.fillStyle = 'rgba(20, 10, 8, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-28 * s, -96 * s, 9 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(28 * s, -96 * s, 9 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Soft editorial lips
  ctx.fillStyle = 'rgba(116, 56, 42, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, -40 * s, 21 * s, 7.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp satin lapel highlights on blazer
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = Math.max(1.5, 2.5 * s);
  ctx.beginPath();
  ctx.moveTo(-48 * s, 58 * s);
  ctx.lineTo(0, 185 * s);
  ctx.lineTo(48 * s, 58 * s);
  ctx.stroke();

  ctx.restore();
}

/**
 * Card 4: JIDU Sticker — Isometric 3D floating mechanical hardware plates & screws
 */
function drawJiduHardwareCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  animateHardware: boolean
): void {
  // Cool titanium-lavender studio floor
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#D4D6E4');
  bg.addColorStop(0.5, '#B3B6C9');
  bg.addColorStop(1, '#7D8198');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const s = Math.min(w, h) / 400;
  const hover = animateHardware ? Math.sin(t * 1.8) * 14 * s : 0;

  // Isometric helper: draw a 3D slab in isometric projection
  const drawIsoSlab = (
    ox: number,
    oy: number,
    sw: number,
    sd: number,
    sh: number,
    topColor: string,
    leftColor: string,
    rightColor: string,
    label?: string
  ) => {
    const ux = 0.86;
    const uy = 0.42;
    const vx = -0.84;
    const vy = 0.44;
    const p0x = ox;
    const p0y = oy;
    const p1x = p0x + sw * ux;
    const p1y = p0y + sw * uy;
    const p2x = p1x + sd * vx;
    const p2y = p1y + sd * vy;
    const p3x = p0x + sd * vx;
    const p3y = p0y + sd * vy;

    // Left vertical thickness face
    ctx.fillStyle = leftColor;
    ctx.beginPath();
    ctx.moveTo(p3x, p3y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(p2x, p2y + sh);
    ctx.lineTo(p3x, p3y + sh);
    ctx.closePath();
    ctx.fill();

    // Right vertical thickness face
    ctx.fillStyle = rightColor;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(p2x, p2y + sh);
    ctx.lineTo(p1x, p1y + sh);
    ctx.closePath();
    ctx.fill();

    // Top face
    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.lineTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(p3x, p3y);
    ctx.closePath();
    ctx.fill();

    // Precision chamfer edge highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = Math.max(1, 1.3 * s);
    ctx.stroke();

    if (label) {
      ctx.save();
      ctx.translate((p0x + p2x) * 0.5, (p0y + p2y) * 0.5);
      ctx.transform(ux, uy, vx * 0.9, vy * 0.9, 0, 0);
      ctx.fillStyle = 'rgba(240, 242, 250, 0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.round(24 * s)}px "Inter", sans-serif`;
      ctx.fillText(label, 0, 0);
      ctx.restore();
    }
  };

  // Lower right dark hardware bay ("AC")
  drawIsoSlab(cx + 72 * s, cy + 28 * s, 118 * s, 108 * s, 18 * s, '#20222A', '#111218', '#0A0B0F', 'AC');

  // Lower center-left dark module ("32 X")
  drawIsoSlab(cx - 28 * s, cy + 84 * s, 130 * s, 112 * s, 16 * s, '#1B1D24', '#0F1015', '#090A0D', '32 X');

  // Brushed silver base chassis plate on left
  drawIsoSlab(cx - 120 * s, cy - 34 * s, 132 * s, 150 * s, 20 * s, '#DCE0EC', '#9BA0B4', '#7C8196');

  // Soft cast shadow under levitating hero obsidian plate
  ctx.fillStyle = 'rgba(18, 20, 30, 0.34)';
  ctx.beginPath();
  ctx.ellipse(cx - 8 * s, cy + 16 * s, 112 * s, 54 * s, 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Main levitating matte-obsidian control slab ("JIDU")
  drawIsoSlab(
    cx - 24 * s,
    cy - 118 * s + hover,
    165 * s,
    140 * s,
    14 * s,
    '#272A32',
    '#14161B',
    '#0C0D11',
    'JIDU'
  );

  // Floating precision micro-screws bobbing gently above the corners
  const screws: [number, number][] = [
    [-22, -138],
    [114, -72],
    [-132, -76],
    [4, -8],
  ];
  screws.forEach(([sx, sy], idx) => {
    const bob = animateHardware ? Math.sin(t * 2.4 + idx * 1.1) * 7 * s : 0;
    const px = cx + sx * s;
    const py = cy + sy * s + hover * 0.6 + bob;
    ctx.fillStyle = '#4B5060';
    ctx.fillRect(px - 1.8 * s, py, 3.6 * s, 14 * s);
    ctx.fillStyle = '#E8EBF5';
    ctx.beginPath();
    ctx.ellipse(px, py, 5.5 * s, 2.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCardArtwork(
  ctx: CanvasRenderingContext2D,
  itemIndex: number,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  layers: VerticalIndexLayerFlags,
  copy: VerticalIndexCustomCopy,
  customImages?: HTMLImageElement[]
): void {
  const ready = customImages ? customImages.filter(isImgReady) : [];
  // For non-stop-motion slots, override with uploaded photo if available
  if (ready.length > 0 && itemIndex !== 2) {
    const img = ready[itemIndex % ready.length];
    const zoom = 1.03 + 0.04 * Math.sin(t * 0.7 + itemIndex);
    drawCoverImage(ctx, img, x, y, w, h, zoom);
    return;
  }

  switch (itemIndex) {
    case 0:
      drawLummiVideoCard(ctx, x, y, w, h, t, copy.accentOrangeHex);
      break;
    case 1:
      drawHunterIconCard(ctx, x, y, w, h, t, layers.hardwareMotion);
      break;
    case 2:
      drawRicoSupplyStopMotion(ctx, x, y, w, h, t, layers.stopMotionReel, customImages);
      break;
    case 3:
      drawVisualElectricCard(ctx, x, y, w, h, t);
      break;
    default:
      drawJiduHardwareCard(ctx, x, y, w, h, t, layers.hardwareMotion);
      break;
  }
}

export function renderVerticalIndexFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTime: number,
  aspect: AspectMode = '9:16',
  layers: VerticalIndexLayerFlags = DEFAULT_VERTICAL_INDEX_LAYERS,
  copy: VerticalIndexCustomCopy = DEFAULT_VERTICAL_INDEX_COPY,
  customImages?: HTMLImageElement[]
): void {
  const t = ((rawTime % VERTICAL_INDEX_DURATION) + VERTICAL_INDEX_DURATION) % VERTICAL_INDEX_DURATION;

  // 1. Pure pitch-black studio canvas
  ctx.fillStyle = copy.canvasHex || '#000000';
  ctx.fillRect(0, 0, width, height);

  const items = [
    { title: copy.item1Title, left: copy.item1LeftMeta, right: copy.item1RightMeta },
    { title: copy.item2Title, left: copy.item2LeftMeta, right: copy.item2RightMeta },
    { title: copy.item3Title, left: copy.item3LeftMeta, right: copy.item3RightMeta },
    { title: copy.item4Title, left: copy.item4LeftMeta, right: copy.item4RightMeta },
    { title: copy.item5Title, left: copy.item5LeftMeta, right: copy.item5RightMeta },
  ];

  // 2. Exact Trio-measured stepped vertical scroll position
  const stepIdx = Math.floor(t / STEP_PERIOD);
  const stepFracRaw = (t - stepIdx * STEP_PERIOD) / STEP_PERIOD;
  const frac = evalWhipSettle(stepFracRaw);
  const scrollIndex = stepIdx + frac;

  // Responsive reference scale: native 720x1280 (square=400px, gap=54px)
  const isWide = aspect === '16:9' || width > height * 1.1;
  const isSquare = Math.abs(width - height) < 40;
  const heroSize = isWide
    ? height * 0.42
    : isSquare
    ? height * 0.4
    : Math.min(width * (400 / 720), height * (400 / 1280));
  const cardW = heroSize;
  const gapY = heroSize * (54 / 400);
  const cardLeft = (width - cardW) * 0.5;
  const cardRight = cardLeft + cardW;
  const cy = height * 0.5;

  // Power-of-2 depth falloff: 400 -> 200 -> 100 -> 50px
  const heightForDist = (d: number) => heroSize * Math.pow(0.5, Math.abs(d));

  // 3. GIANT CENTER TITLE (DRAWN BEHIND ALL MEDIA CARDS AT DEAD CENTER y = cy!)
  // Right when frac crosses 0.68 (gap has cleared the center equator), snap cleanly to next item
  if (layers.centerTitle) {
    const activeTitleIdx = (((frac < 0.68 ? stepIdx : stepIdx + 1) % ITEM_COUNT) + ITEM_COUNT) % ITEM_COUNT;
    const titleText = items[activeTitleIdx].title;

    // Fit across ~92% of stage width (in 16:9 fit cleanly across central editorial column ~62% width)
    const maxTitleW = isWide ? Math.min(width * 0.64, cardW * 2.15) : width * 0.92;
    const basePx = isWide ? heroSize * 0.27 : width * (106 / 720);
    ctx.font = `400 ${Math.round(basePx)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    const measuredW = ctx.measureText(titleText).width;
    const finalPx = measuredW > maxTitleW ? basePx * (maxTitleW / measuredW) : basePx;

    ctx.save();
    ctx.font = `400 ${Math.round(finalPx)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Dimmed middle band (x in [cardLeft..cardRight]) revealed softly through the 54px parting gap
    ctx.save();
    ctx.beginPath();
    ctx.rect(cardLeft, 0, cardW, height);
    ctx.clip();
    ctx.fillStyle = '#5E5E5E';
    ctx.fillText(titleText, width * 0.5, cy);
    ctx.restore();

    // Bright pure off-white wings outside the 400px card column (Lu...eo, Hu...on, Ri...ply...)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, cardLeft, height);
    ctx.rect(cardRight, 0, width - cardRight, height);
    ctx.clip();
    ctx.fillStyle = '#ECECEC';
    ctx.fillText(titleText, width * 0.5, cy);
    ctx.restore();

    ctx.restore();
  }

  // 4. Compute exact continuous vertical coordinates for 7 visible accordion rows around `stepIdx`
  const hA = heightForDist(frac);
  const hB = heightForDist(1 - frac);
  const distAB = hA * 0.5 + gapY + hB * 0.5;
  const cyA = cy - frac * distAB;
  const topA = cyA - hA * 0.5;
  const botA = cyA + hA * 0.5;

  interface RowLayout {
    k: number;
    itemIdx: number;
    top: number;
    h: number;
  }
  const rows: RowLayout[] = [];
  rows.push({
    k: stepIdx,
    itemIdx: ((stepIdx % ITEM_COUNT) + ITEM_COUNT) % ITEM_COUNT,
    top: topA,
    h: hA,
  });

  // Stack upward above stepIdx
  let curTop = topA;
  for (let offset = 1; offset <= 3; offset++) {
    const k = stepIdx - offset;
    const rkH = heightForDist(k - scrollIndex);
    const bot = curTop - gapY;
    const top = bot - rkH;
    rows.push({
      k,
      itemIdx: ((k % ITEM_COUNT) + ITEM_COUNT) % ITEM_COUNT,
      top,
      h: rkH,
    });
    curTop = top;
  }

  // Stack downward below stepIdx
  let curBot = botA;
  for (let offset = 1; offset <= 4; offset++) {
    const k = stepIdx + offset;
    const rkH = heightForDist(k - scrollIndex);
    const top = curBot + gapY;
    rows.push({
      k,
      itemIdx: ((k % ITEM_COUNT) + ITEM_COUNT) % ITEM_COUNT,
      top,
      h: rkH,
    });
    curBot = top + rkH;
  }

  // 5. Render hairline dividers, flush left/right micro-labels, and clipped media cards
  const metaPadX = isWide ? Math.max(24, width * 0.04) : Math.max(12, width * 0.02);
  const metaFontPx = Math.max(9, Math.round(heroSize * (10.5 / 400)));

  for (const row of rows) {
    if (row.top + row.h < -gapY - 20 || row.top > height + gapY + 20) continue;

    // 1px full-width hairline + flush left/right technical monospace captions inside the 54px top gap
    if (layers.hairlinesAndMeta) {
      const lineY = Math.round(row.top - gapY * 0.34) + 0.5;
      if (lineY > -10 && lineY < height + 10) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, lineY);
        ctx.lineTo(width, lineY);
        ctx.stroke();

        const meta = items[row.itemIdx];
        ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.font = `500 ${metaFontPx}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillText(meta.left, metaPadX, lineY + Math.max(4, gapY * 0.1));
        ctx.textAlign = 'right';
        ctx.fillText(meta.right, width - metaPadX, lineY + Math.max(4, gapY * 0.1));
      }
    }

    // Clipped 400px-wide media frame (naturally occludes center of the giant title!)
    if (layers.mediaCards && row.h > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cardLeft, row.top, cardW, row.h);
      ctx.clip();

      // Always render the square 400×400 composition centered vertically inside the dynamic accordion aperture!
      const innerTop = row.top + (row.h - heroSize) * 0.5;
      drawCardArtwork(
        ctx,
        row.itemIdx,
        cardLeft,
        innerTop,
        cardW,
        heroSize,
        t,
        layers,
        copy,
        customImages
      );

      // Subtle vignette darkening on far collapsed rows (depth cue matching original)
      const dist = Math.abs(row.k - scrollIndex);
      if (dist > 0.35) {
        const shade = Math.min(0.42, (dist - 0.35) * 0.22);
        ctx.fillStyle = `rgba(0, 0, 0, ${shade.toFixed(3)})`;
        ctx.fillRect(cardLeft, row.top, cardW, row.h);
      }

      ctx.restore();
    }
  }

  // 6. Subtle editorial analog sheen / dark vignette polish
  if (layers.filmGrain) {
    const vig = ctx.createLinearGradient(0, 0, 0, height);
    vig.addColorStop(0, 'rgba(0,0,0,0.32)');
    vig.addColorStop(0.08, 'rgba(0,0,0,0)');
    vig.addColorStop(0.92, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }
}
