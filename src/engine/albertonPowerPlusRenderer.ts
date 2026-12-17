import {
  ALBERTON_POWERPLUS_BATTERY_CUTOUT_URL,
  ALBERTON_POWERPLUS_DURATION,
  AlbertonPowerPlusCustomCopy,
  AlbertonPowerPlusLayerFlags,
  DEFAULT_ALBERTON_POWERPLUS_COPY,
  DEFAULT_ALBERTON_POWERPLUS_LAYERS,
} from './albertonPowerPlusTimeline';

// ============================================================================
// ALBERTON BATTERY MART × POWER PLUS 652 · 21.50s MOTION UI COMMERCIAL
// Reverse-engineered frame-by-frame from the 5-act Motion UI reference:
//   Act 1 (0.00–2.25s):  Atmospheric dark slate gradient + glowing "Need a Battery?"
//                        focus-pull stagger → obsidian center portal dot
//   Act 2 (2.25–5.25s):  Floating 3D-tilted rim-lit Power Plus 652 glass card swooping
//                        back from 1.52x close-up with dual breathing concentric rings
//                        + real transparent cutout of Power Plus 652 (12V 75Ah 680 CCA)
//   Act 3 (5.25–14.35s): Matte-obsidian studio + top-left spotlight · 3 glowing neon
//                        telemetry rings (680 CCA Power / 24-Mo Warranty / Free Fitment)
//                        + glossy emergency-red Midtronics Battery Test bar with diagonal
//                        glass reflection sweep + smooth 2.5D virtual camera pan!
//   Act 4 (14.35–18.85s): Circular iris expansion into dark Alberton / New Redruth street
//                         map + volumetric red GPS radar cone + thick 3D refracting
//                         liquid-glass "Slide-to-Call" capsule morphing Red → Gold → Green
//   Act 5 (18.85–21.50s): Reverse circular iris collapse onto bright luminous white-sky
//                         studio + Power Plus 652 cutout + bold red 010 109 6211 pill!
// ============================================================================

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, start: number, end: number) =>
  clamp01((t - start) / Math.max(0.0001, end - start));

const smoothstep = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutQuart = (x: number) => 1 - Math.pow(1 - clamp01(x), 4);
const easeOutQuint = (x: number) => 1 - Math.pow(1 - clamp01(x), 5);
const easeInOutCubic = (x: number) => {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const easeInOutQuart = (x: number) => {
  const c = clamp01(x);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
};
const easeOutBack = (x: number, s = 1.48) => {
  const c = clamp01(x) - 1;
  return 1 + (s + 1) * c * c * c + s * c * c;
};

// Cached transparent Power Plus 652 studio cutout image
let batteryCutoutImg: HTMLImageElement | null = null;
let batteryCutoutLoaded = false;

export function preloadAlbertonPowerPlusAssets(): void {
  if (typeof window === 'undefined' || batteryCutoutImg) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    batteryCutoutLoaded = true;
  };
  img.src = ALBERTON_POWERPLUS_BATTERY_CUTOUT_URL;
  batteryCutoutImg = img;
}

function getBatteryCutout(): HTMLImageElement | null {
  if (!batteryCutoutImg && typeof window !== 'undefined') {
    preloadAlbertonPowerPlusAssets();
  }
  return batteryCutoutLoaded && batteryCutoutImg && batteryCutoutImg.naturalWidth > 0
    ? batteryCutoutImg
    : null;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 6) {
    const n = parseInt(clean, 16);
    if (!Number.isNaN(n)) {
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  return [225, 29, 46];
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const c = clamp01(t);
  return [
    Math.round(lerp(a[0], b[0], c)),
    Math.round(lerp(a[1], b[1], c)),
    Math.round(lerp(a[2], b[2], c)),
  ];
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  fontFamily: string,
  weight: number | string = 600,
  align: CanvasTextAlign = 'center'
): { width: number; size: number } {
  let size = baseSize;
  ctx.font = `${weight} ${size}px ${fontFamily}`;
  let measured = ctx.measureText(text).width;
  if (measured > maxWidth && measured > 0) {
    size = Math.max(10, (baseSize * maxWidth) / measured);
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    measured = ctx.measureText(text).width;
  }
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  return { width: measured, size };
}

// ============================================================================
// SHARED VECTOR ICON DRAWING HELPERS
// ============================================================================
function drawLightningIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 16;
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(2.5, -14);
  ctx.lineTo(-9.5, 2);
  ctx.lineTo(-1, 2);
  ctx.lineTo(-3.5, 14);
  ctx.lineTo(9.5, -2);
  ctx.lineTo(1, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShieldCheckIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 16;
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(10.5, -8.5);
  ctx.lineTo(10.5, 0.5);
  ctx.bezierCurveTo(10.5, 7.5, 5.2, 11.8, 0, 14);
  ctx.bezierCurveTo(-5.2, 11.8, -10.5, 7.5, -10.5, 0.5);
  ctx.lineTo(-10.5, -8.5);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.stroke();

  // Crisp inner checkmark
  ctx.beginPath();
  ctx.moveTo(-4.6, 0.2);
  ctx.lineTo(-1.2, 3.8);
  ctx.lineTo(5.2, -3.5);
  ctx.stroke();
  ctx.restore();
}

function drawWrenchFitmentIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 16;
  ctx.scale(s, s);
  ctx.rotate(-0.15);
  ctx.fillStyle = color;
  // Crisp minimalist open-end spanner silhouette
  ctx.beginPath();
  ctx.arc(5.5, -5.5, 6.2, 0.85, Math.PI * 2 - 0.15);
  ctx.lineTo(5.5, -5.5);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.rotate(Math.PI / 4);
  ctx.beginPath();
  ctx.roundRect(-2.4, -4, 4.8, 17, 2.4);
  ctx.fill();
  ctx.restore();

  // Subtle dark center cutout on handle end
  ctx.fillStyle = '#111317';
  ctx.beginPath();
  ctx.arc(-6.4, 6.4, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGaugeDialIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 18;
  ctx.scale(s, s);

  // Outer dial arc
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 2, 13.5, Math.PI * 0.82, Math.PI * 2.18);
  ctx.stroke();

  // Radial tick notches
  for (let i = 0; i <= 4; i++) {
    const a = lerp(Math.PI * 0.88, Math.PI * 2.12, i / 4);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8.5, 2 + Math.sin(a) * 8.5);
    ctx.lineTo(Math.cos(a) * 11.2, 2 + Math.sin(a) * 11.2);
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Needle pointing high healthy voltage (right-upper)
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(7.2, -5.5);
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 2, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPhoneHandsetIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = r / 12;
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-7.2, -9.2);
  ctx.bezierCurveTo(-9.2, -8.8, -10.5, -6.5, -10.0, -3.5);
  ctx.bezierCurveTo(-9.0, 2.2, -2.2, 9.0, 3.5, 10.0);
  ctx.bezierCurveTo(6.5, 10.5, 8.8, 9.2, 9.2, 7.2);
  ctx.lineTo(9.8, 4.2);
  ctx.bezierCurveTo(10.0, 3.0, 9.2, 2.0, 8.0, 1.6);
  ctx.lineTo(4.6, 0.5);
  ctx.bezierCurveTo(3.5, 0.2, 2.4, 0.6, 1.8, 1.5);
  ctx.lineTo(0.4, 3.4);
  ctx.bezierCurveTo(-1.8, 2.2, -2.2, 1.8, -3.4, -0.4);
  ctx.lineTo(-1.5, -1.8);
  ctx.bezierCurveTo(-0.6, -2.4, -0.2, -3.5, -0.5, -4.6);
  ctx.lineTo(-1.6, -8.0);
  ctx.bezierCurveTo(-2.0, -9.2, -3.0, -10.0, -4.2, -9.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// ACT 1 & ACT 2 BACKDROP — ATMOSPHERIC DARK SLATE + SOFT TEAL/AMBER STUDIO PLUMES
// ============================================================================
function drawAct1And2Backdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  accentHex: string
) {
  ctx.fillStyle = '#07090D';
  ctx.fillRect(0, 0, w, h);

  const drift = Math.sin(t * 0.55) * 0.04;

  // Top-left moody deep steel-teal glow (signature reference atmosphere)
  const g1 = ctx.createRadialGradient(
    w * (0.12 + drift),
    h * 0.14,
    1,
    w * 0.18,
    h * 0.22,
    Math.hypot(w, h) * 0.72
  );
  g1.addColorStop(0, 'rgba(20, 74, 96, 0.52)');
  g1.addColorStop(0.5, 'rgba(13, 38, 52, 0.22)');
  g1.addColorStop(1, 'rgba(7, 9, 13, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  // Subtle center-right atmospheric glow
  const [ar, ag, ab] = hexToRgb(accentHex);
  const g2 = ctx.createRadialGradient(
    w * (0.68 - drift),
    h * 0.62,
    1,
    w * 0.62,
    h * 0.62,
    Math.hypot(w, h) * 0.54
  );
  g2.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.18)`);
  g2.addColorStop(0.55, 'rgba(42, 32, 18, 0.16)');
  g2.addColorStop(1, 'rgba(7, 9, 13, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);
}

// ============================================================================
// ACT 1 (0.00 → 2.25s): "Need a Battery?" FOCUS-PULL STAGGER + CENTER PORTAL
// ============================================================================
function renderAct1AtmosphericHook(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: AlbertonPowerPlusCustomCopy
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);
  const isPortrait = h >= w * 0.92;

  drawAct1And2Backdrop(ctx, w, h, t, copy.accentHex);

  const leadText = `${copy.hookLead.trim()} `;
  const accentText = copy.hookAccent.trim();
  const baseSize = Math.round(isPortrait ? w * 0.095 : minDim * 0.095);

  ctx.save();
  ctx.font = `500 ${baseSize}px "Plus Jakarta Sans", sans-serif`;
  const leadW = ctx.measureText(leadText).width;
  ctx.font = `800 ${baseSize}px "Plus Jakarta Sans", sans-serif`;
  const accentW = ctx.measureText(accentText).width;
  const totalW = leadW + accentW;
  const fitScale = totalW > w * 0.84 ? (w * 0.84) / totalW : 1;
  const drawSize = baseSize * fitScale;

  ctx.font = `500 ${drawSize}px "Plus Jakarta Sans", sans-serif`;
  const dLeadW = ctx.measureText(leadText).width;
  ctx.font = `800 ${drawSize}px "Plus Jakarta Sans", sans-serif`;
  const dAccentW = ctx.measureText(accentText).width;
  const startX = cx - (dLeadW + dAccentW) * 0.5;

  // "Need a" enters sharp (0.00–0.42s), then drifts slightly left & dissolves (1.05–1.55s)
  const leadIn = easeOutQuart(seg(t, 0.0, 0.42));
  const leadOut = 1 - smoothstep(seg(t, 1.05, 1.52));
  const leadAlpha = leadIn * leadOut;
  if (leadAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = leadAlpha;
    const driftX = (1 - leadOut) * -22;
    const driftY = (1 - leadOut) * -10 + (1 - leadIn) * 8;
    const blurAmt = (1 - leadIn) * 4.5 + (1 - leadOut) * 3.5;
    if (blurAmt > 0.3) ctx.filter = `blur(${blurAmt.toFixed(1)}px)`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#D6DBE3';
    ctx.font = `500 ${drawSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(leadText, startX + driftX, cy + driftY);
    ctx.restore();
  }

  // "Battery?" blooms in with luminous emergency-red glow (0.14–0.62s) & lingers until 1.85s!
  const accIn = easeOutQuart(seg(t, 0.14, 0.62));
  const accOut = 1 - smoothstep(seg(t, 1.52, 1.9));
  const accAlpha = accIn * accOut;
  if (accAlpha > 0.01) {
    const [ar, ag, ab] = hexToRgb(copy.accentHex);
    ctx.save();
    ctx.globalAlpha = accAlpha;
    const blurAmt = (1 - accIn) * 7.0 + (1 - accOut) * 5.0;
    if (blurAmt > 0.3) ctx.filter = `blur(${blurAmt.toFixed(1)}px)`;
    const offsetY = (1 - accIn) * 14 + (1 - leadOut) * 16;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = `rgba(${ar}, ${ag}, ${ab}, 0.85)`;
    ctx.shadowBlur = 24;
    ctx.fillStyle = copy.accentHex || '#E11D2E';
    ctx.font = `800 ${drawSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(accentText, startX + dLeadW, cy + offsetY);
    ctx.restore();
  }

  // Center obsidian portal circle pops in at 1.82 → 2.25s (exact Frame 02.000s!)
  const portalP = easeOutBack(seg(t, 1.82, 2.24), 1.2);
  if (portalP > 0.01) {
    const pr = Math.max(2, minDim * 0.145 * portalP);
    ctx.save();
    ctx.fillStyle = '#0B1218';
    ctx.beginPath();
    ctx.arc(cx, cy, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 2 (2.25 → 5.25s): FLOATING 3D-TILTED RIM-LIT POWER PLUS 652 SHOWCASE CARD
// WITH DUAL BREATHING CONCENTRIC RINGS (Exact Frames 02.500 → 04.850s!)
// ============================================================================
function renderAct2PowerPlusHeroCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layers: AlbertonPowerPlusLayerFlags,
  copy: AlbertonPowerPlusCustomCopy
) {
  const localT = t - 2.25; // 0 → 3.00s
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);
  const isPortrait = h >= w * 0.92;

  drawAct1And2Backdrop(ctx, w, h, t, copy.accentHex);

  const [ar, ag, ab] = hexToRgb(copy.accentHex);
  const [gr, gg, gb] = hexToRgb(copy.goldAccentHex);

  // Fade cleanly into velvety matte-obsidian black at end of Act 2 (2.55 → 2.98s)
  const exitDim = 1 - smoothstep(seg(localT, 2.55, 2.96));

  // ------------------------------------------------------------------
  // 1) DUAL CONCENTRIC BREATHING HALO RINGS BEHIND CARD (Frames 03.0–04.0s!)
  // ------------------------------------------------------------------
  if (layers.concentricRings && exitDim > 0.01) {
    const ringIn = easeOutQuint(seg(localT, 0.18, 0.95));
    const ringContract = easeInOutCubic(seg(localT, 1.55, 2.45));
    const ringScale = lerp(0.35, 1.0, ringIn) * lerp(1.0, 0.62, ringContract);
    const ringAlpha = ringIn * (1 - smoothstep(seg(localT, 2.1, 2.65))) * exitDim;

    if (ringAlpha > 0.01) {
      const outerR = Math.max(10, minDim * (isPortrait ? 0.44 : 0.43) * ringScale);
      const innerR = outerR * 0.72;

      ctx.save();
      ctx.globalAlpha = ringAlpha;

      // Outer translucent luminous disc
      const gOut = ctx.createRadialGradient(cx, cy, innerR * 0.4, cx, cy, outerR);
      gOut.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.16)`);
      gOut.addColorStop(0.7, `rgba(${ar}, ${ag}, ${ab}, 0.24)`);
      gOut.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0.04)`);
      ctx.fillStyle = gOut;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp inner ring circle with subtle Power Plus gold/crimson tint
      const gIn = ctx.createRadialGradient(cx, cy, 1, cx, cy, innerR);
      gIn.addColorStop(0, `rgba(${gr}, ${gg}, ${gb}, 0.28)`);
      gIn.addColorStop(0.65, `rgba(${ar}, ${ag}, ${ab}, 0.34)`);
      gIn.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0.12)`);
      ctx.fillStyle = gIn;
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------
  // 2) FLOATING 3D-TILTED RIM-LIT GLASS PHONE/PRODUCT SHOWCASE CARD!
  // Swoops back from 1.50x close-up (0.00→0.72s), floats gently (-5.5°→-1°),
  // glides slightly closer at 2.0→2.55s, then dives into Act 3 obsidian!
  // ------------------------------------------------------------------
  const swoopP = easeOutQuint(seg(localT, 0.0, 0.78));
  const settleZoom = easeInOutCubic(seg(localT, 1.72, 2.55));
  const cardScale = lerp(1.52, 0.84, swoopP) * lerp(1.0, 1.12, settleZoom);
  const tiltDeg =
    lerp(-7.2, -4.4, swoopP) +
    lerp(0, 3.8, easeInOutCubic(seg(localT, 1.0, 2.4))) +
    Math.sin(localT * 2.2) * 0.5;
  const floatY = Math.sin(localT * 2.4) * (minDim * 0.008);
  const cardAlpha = smoothstep(seg(localT, 0.0, 0.18)) * exitDim;

  if (cardAlpha > 0.01) {
    const cardW = Math.round(isPortrait ? w * 0.58 : minDim * 0.44);
    const cardH = Math.round(cardW * 1.72);
    const cardR = Math.round(cardW * 0.13);

    ctx.save();
    ctx.globalAlpha = cardAlpha;
    ctx.translate(cx, cy + floatY);
    ctx.rotate((tiltDeg * Math.PI) / 180);
    ctx.scale(cardScale, cardScale);

    // Soft outer rim glow matching the reference glowing glass phone edge!
    ctx.save();
    ctx.shadowColor = `rgba(${ar}, ${ag}, ${ab}, 0.48)`;
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#0D1016';
    ctx.beginPath();
    ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, cardR);
    ctx.fill();
    ctx.restore();

    // Clip inside rounded glass card
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, cardR);
    ctx.clip();

    // Rich vertical studio gradient inside card (deep crimson-obsidian → warm dark steel → Power Plus glow)
    const cardBg = ctx.createLinearGradient(0, -cardH * 0.5, 0, cardH * 0.5);
    cardBg.addColorStop(0, '#2B0910');
    cardBg.addColorStop(0.28, '#12151C');
    cardBg.addColorStop(0.62, '#1A1116');
    cardBg.addColorStop(1, '#2D1418');
    ctx.fillStyle = cardBg;
    ctx.fillRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH);

    // Subtle warm spotlight behind the floating Power Plus 652 battery
    const spotY = -cardH * 0.14;
    const spot = ctx.createRadialGradient(0, spotY, 4, 0, spotY, cardW * 0.62);
    spot.addColorStop(0, `rgba(${gr}, ${gg}, ${gb}, 0.34)`);
    spot.addColorStop(0.55, `rgba(${ar}, ${ag}, ${ab}, 0.22)`);
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH);

    // Top minimal iPhone-style status bar (time + subtle notch pill + full 100% battery!)
    const topY = -cardH * 0.445;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = `600 ${Math.round(cardW * 0.044)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('12.8V', -cardW * 0.39, topY);

    // Sleek black Dynamic Island notch pill
    const islandW = cardW * 0.28;
    const islandH = cardW * 0.056;
    ctx.fillStyle = '#050608';
    ctx.beginPath();
    ctx.roundRect(-islandW * 0.5, topY - islandH * 0.5, islandW, islandH, islandH * 0.5);
    ctx.fill();

    // Tiny green 100% battery status icon top-right
    const bW = cardW * 0.095;
    const bH = cardW * 0.048;
    const bX = cardW * 0.39 - bW;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(bX, topY - bH * 0.5, bW, bH, 3);
    ctx.stroke();
    ctx.fillStyle = '#84CC16';
    ctx.beginPath();
    ctx.roundRect(bX + 2, topY - bH * 0.5 + 2, bW - 4, bH - 4, 2);
    ctx.fill();

    // Upper hero stage box holding the REAL transparent Power Plus 652 cutout!
    const stageX = -cardW * 0.43;
    const stageY = -cardH * 0.39;
    const stageW = cardW * 0.86;
    const stageH = cardH * 0.44;
    const stageR = cardW * 0.075;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(stageX, stageY, stageW, stageH, stageR);
    const stageGrad = ctx.createLinearGradient(stageX, stageY, stageX + stageW, stageY + stageH);
    stageGrad.addColorStop(0, '#1B222C');
    stageGrad.addColorStop(0.5, '#11141A');
    stageGrad.addColorStop(1, '#261418');
    ctx.fillStyle = stageGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.clip();

    // Subtle soft radial studio backlight behind battery
    const bLight = ctx.createRadialGradient(
      0,
      stageY + stageH * 0.52,
      4,
      0,
      stageY + stageH * 0.52,
      stageW * 0.62
    );
    bLight.addColorStop(0, 'rgba(250, 204, 21, 0.28)');
    bLight.addColorStop(0.6, 'rgba(225, 29, 46, 0.14)');
    bLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bLight;
    ctx.fillRect(stageX, stageY, stageW, stageH);

    // Draw real background-removed Power Plus 652 PNG!
    const cutout = getBatteryCutout();
    if (layers.batteryCutout && cutout) {
      const pad = stageW * 0.07;
      const availW = stageW - pad * 2;
      const availH = stageH - pad * 2;
      const aspect = cutout.naturalWidth / cutout.naturalHeight;
      let drawW = availW;
      let drawH = drawW / aspect;
      if (drawH > availH) {
        drawH = availH;
        drawW = drawH * aspect;
      }
      const bob = Math.sin(localT * 3.0) * 4;
      const bx = -drawW * 0.5;
      const by = stageY + (stageH - drawH) * 0.5 + bob;

      // Grounded shadow beneath floating battery
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.filter = 'blur(10px)';
      ctx.beginPath();
      ctx.ellipse(0, stageY + stageH * 0.84, drawW * 0.38, drawH * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.drawImage(cutout, bx, by, drawW, drawH);
    }

    // Diagonal specular glass sweep across the hero stage
    const sweepX = lerp(-stageW * 1.1, stageW * 1.2, easeInOutCubic(seg(localT, 0.55, 1.85)));
    ctx.save();
    ctx.translate(sweepX, stageY + stageH * 0.5);
    ctx.rotate(0.45);
    const sheen = ctx.createLinearGradient(-45, 0, 45, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-45, -stageH, 90, stageH * 2);
    ctx.restore();

    ctx.restore(); // end hero stage clip

    // Bold product title right beneath stage (exact position of "Icon Artist Name"!)
    const titleY = stageY + stageH + cardH * 0.068;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    drawFittedText(
      ctx,
      copy.productTitle,
      -cardW * 0.42,
      titleY,
      cardW * 0.84,
      Math.round(cardW * 0.095),
      '"Plus Jakarta Sans", sans-serif',
      800,
      'left'
    );

    // Subtle thin progress scrubber line right beneath title (exact match to music player bar!)
    const scrubY = titleY + cardH * 0.048;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.roundRect(-cardW * 0.42, scrubY, cardW * 0.84, 4, 2);
    ctx.fill();
    ctx.fillStyle = copy.goldAccentHex || '#FACC15';
    ctx.beginPath();
    ctx.roundRect(
      -cardW * 0.42,
      scrubY,
      cardW * 0.84 * lerp(0.28, 0.88, easeOutCubic(seg(localT, 0.25, 2.3))),
      4,
      2
    );
    ctx.fill();

    // Lower frosted translucent glass spec tray (exact match to lower lyrics card!)
    const trayX = -cardW * 0.43;
    const trayY = scrubY + cardH * 0.036;
    const trayW = cardW * 0.86;
    const trayH = cardH * 0.46 - trayY;
    const trayR = cardW * 0.075;

    const trayGrad = ctx.createLinearGradient(trayX, trayY, trayX + trayW, trayY + trayH);
    trayGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    trayGrad.addColorStop(0.55, `rgba(${ar}, ${ag}, ${ab}, 0.28)`);
    trayGrad.addColorStop(1, 'rgba(250, 204, 21, 0.16)');
    ctx.fillStyle = trayGrad;
    ctx.beginPath();
    ctx.roundRect(trayX, trayY, trayW, trayH, trayR);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.26)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Clean spec lines inside frosted glass tray
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    drawFittedText(
      ctx,
      copy.productSpecsLine1,
      trayX + trayW * 0.07,
      trayY + trayH * 0.3,
      trayW * 0.86,
      Math.round(cardW * 0.056),
      '"Plus Jakarta Sans", sans-serif',
      700,
      'left'
    );
    ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
    drawFittedText(
      ctx,
      copy.productSpecsLine2,
      trayX + trayW * 0.07,
      trayY + trayH * 0.56,
      trayW * 0.86,
      Math.round(cardW * 0.048),
      '"DM Sans", sans-serif',
      500,
      'left'
    );
    ctx.fillStyle = copy.goldAccentHex || '#FACC15';
    drawFittedText(
      ctx,
      `${copy.brandName} · ${copy.phoneNumber}`,
      trayX + trayW * 0.07,
      trayY + trayH * 0.8,
      trayW * 0.86,
      Math.round(cardW * 0.045),
      '"Plus Jakarta Sans", sans-serif',
      700,
      'left'
    );

    ctx.restore(); // end card clip

    // Crisp luminous glass rim outline around outer card bezel (signature look!)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, cardR);
    ctx.stroke();

    ctx.restore();
  }
}

// ============================================================================
// ACT 3 (5.25 → 14.35s): MATTE-OBSIDIAN TELEMETRY RINGS + GLOSSY PROGRESS BAR
// + CONTINUOUS 2.5D VIRTUAL CAMERA PAN (Exact Frames 05.500 → 14.000s!)
// ============================================================================
function drawTelemetryRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colorHex: string,
  label: string,
  iconKind: 'power' | 'warranty' | 'fitment',
  iconPop: number,
  arcProgress: number,
  labelReveal: number,
  globalDim: number
) {
  if (iconPop <= 0.01 && arcProgress <= 0.01) return;
  const [r, g, b] = hexToRgb(colorHex);

  ctx.save();
  ctx.globalAlpha *= globalDim;
  ctx.translate(x, y);

  // Subtle dark frosted ring disc behind icon
  const discAlpha = smoothstep(arcProgress * 1.4);
  if (discAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.055 * discAlpha})`;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Base faint grey track ring
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.14 * discAlpha})`;
    ctx.lineWidth = Math.max(4, radius * 0.115);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Luminous glowing neon progress arc sweeping clockwise from top (-90°)
  if (arcProgress > 0.01) {
    const startA = -Math.PI * 0.5;
    const sweepA = Math.PI * 2 * 0.72 * clamp01(arcProgress);

    // Outer bloom halo
    ctx.save();
    ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.92)`;
    ctx.shadowBlur = radius * 0.42;
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = Math.max(4.5, radius * 0.125);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, radius, startA, startA + sweepA);
    ctx.stroke();
    ctx.restore();

    // Bright hot inner core stroke
    ctx.strokeStyle = '#FFFFFF';
    ctx.globalAlpha *= 0.35;
    ctx.lineWidth = Math.max(1.5, radius * 0.04);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, radius, startA, startA + sweepA);
    ctx.stroke();
    ctx.globalAlpha /= 0.35;
  }

  // Glowing center vector icon popping cleanly
  if (iconPop > 0.01) {
    const sc = easeOutBack(iconPop, 1.35);
    ctx.save();
    ctx.scale(sc, sc);
    ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.65)`;
    ctx.shadowBlur = 16;
    const iconColor = iconKind === 'fitment' ? colorHex : '#FFFFFF';
    if (iconKind === 'power') {
      drawLightningIcon(ctx, 0, 0, radius * 0.46, iconColor);
    } else if (iconKind === 'warranty') {
      drawShieldCheckIcon(ctx, 0, 0, radius * 0.46, '#FFFFFF');
    } else {
      drawWrenchFitmentIcon(ctx, 0, 0, radius * 0.46, colorHex);
    }
    ctx.restore();
  }

  // Crisp letter-by-letter staggered label beneath ring (exact Frame 06.000→06.500s!)
  if (labelReveal > 0.01) {
    const visibleChars = Math.max(1, Math.round(label.length * smoothstep(labelReveal)));
    const shown = label.slice(0, visibleChars);
    ctx.save();
    ctx.globalAlpha *= smoothstep(labelReveal);
    ctx.fillStyle = '#D1D5DB';
    ctx.textBaseline = 'middle';
    drawFittedText(
      ctx,
      shown,
      0,
      radius + radius * 0.52,
      radius * 3.1,
      Math.round(radius * 0.38),
      '"DM Sans", sans-serif',
      500,
      'center'
    );
    ctx.restore();
  }

  ctx.restore();
}

function renderAct3TelemetryCameraStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layers: AlbertonPowerPlusLayerFlags,
  copy: AlbertonPowerPlusCustomCopy
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);
  const isPortrait = h >= w * 0.92;

  // Velvety matte-obsidian backdrop with soft top-left studio spotlight sheen (exact Frames 05.5–14.0s!)
  ctx.fillStyle = '#090A0C';
  ctx.fillRect(0, 0, w, h);

  const spot = ctx.createRadialGradient(
    w * 0.12,
    h * 0.08,
    1,
    w * 0.25,
    h * 0.25,
    Math.hypot(w, h) * 0.82
  );
  spot.addColorStop(0, 'rgba(72, 76, 84, 0.42)');
  spot.addColorStop(0.45, 'rgba(28, 30, 35, 0.22)');
  spot.addColorStop(1, 'rgba(9, 10, 12, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);

  // Smooth fade-out at end of Act 3 (13.82 → 14.32s)
  const actFadeOut = 1 - smoothstep(seg(t, 13.82, 14.32));
  if (actFadeOut <= 0.01) return;

  // ------------------------------------------------------------------
  // CONTINUOUS 2.5D VIRTUAL CAMERA RIG (Exact reference pan sequence!)
  //   5.25 →  9.90s: Centered on Ring 1 + Progress Bar (0, 0)
  //   9.90 → 10.65s: Pans UP-LEFT to spotlight Ring 2 (+0.20w, +0.11h)
  //  11.65 → 12.40s: Pans across RIGHT to spotlight Ring 3 (-0.21w, +0.11h)
  //  13.15 → 13.75s: Pulls smoothly back CENTERED showing full 3-ring triangle!
  // ------------------------------------------------------------------
  const panToLeft = easeInOutQuart(seg(t, 9.9, 10.68));
  const panToRight = easeInOutQuart(seg(t, 11.65, 12.42));
  const panToCenter = easeInOutQuart(seg(t, 13.12, 13.74));

  const shiftXMax = isPortrait ? w * 0.22 : w * 0.16;
  const shiftYMax = isPortrait ? h * 0.08 : h * 0.07;

  let camX = 0;
  let camY = 0;
  let camScale = 1.0;

  camX = lerp(0, shiftXMax, panToLeft);
  camY = lerp(0, shiftYMax, panToLeft);
  camScale = lerp(1.0, 1.04, panToLeft);

  camX = lerp(camX, -shiftXMax, panToRight);
  camY = lerp(camY, shiftYMax, panToRight);

  camX = lerp(camX, 0, panToCenter);
  camY = lerp(camY, 0, panToCenter);
  camScale = lerp(camScale, isPortrait ? 0.96 : 0.94, panToCenter);

  // World-space coordinates for the iconic triangle of 3 rings + progress card below
  const ringR = Math.round(isPortrait ? w * 0.105 : minDim * 0.095);
  const ring1Pos = { x: 0, y: isPortrait ? -h * 0.015 : -h * 0.02 };
  const ring2Pos = {
    x: isPortrait ? -w * 0.255 : -w * 0.21,
    y: isPortrait ? -h * 0.21 : -h * 0.22,
  };
  const ring3Pos = {
    x: isPortrait ? w * 0.255 : w * 0.21,
    y: isPortrait ? -h * 0.21 : -h * 0.22,
  };
  const barPos = { x: 0, y: isPortrait ? h * 0.195 : h * 0.22 };

  ctx.save();
  ctx.translate(cx + camX, cy + camY);
  ctx.scale(camScale, camScale);

  // ------------------------------------------------------------------
  // 1) THREE GLOWING TELEMETRY RINGS
  // ------------------------------------------------------------------
  if (layers.telemetryRings) {
    // Ring 1 (Center): 680 CCA Power — Neon Green (#84CC16)
    drawTelemetryRing(
      ctx,
      ring1Pos.x,
      ring1Pos.y,
      ringR,
      '#84CC16',
      copy.ring1Label,
      'power',
      seg(t, 5.75, 6.25),
      easeOutQuart(seg(t, 6.18, 7.08)),
      seg(t, 5.9, 6.52),
      actFadeOut
    );

    // Ring 2 (Upper-Left): 24-Mo Warranty — Power Plus Gold (#FACC15)
    drawTelemetryRing(
      ctx,
      ring2Pos.x,
      ring2Pos.y,
      ringR,
      copy.goldAccentHex || '#FACC15',
      copy.ring2Label,
      'warranty',
      seg(t, 10.22, 10.68),
      easeOutQuart(seg(t, 10.48, 11.25)),
      seg(t, 10.32, 10.88),
      actFadeOut
    );

    // Ring 3 (Upper-Right): Free Fitment — Emergency Red (#E11D2E)
    drawTelemetryRing(
      ctx,
      ring3Pos.x,
      ring3Pos.y,
      ringR,
      copy.accentHex || '#E11D2E',
      copy.ring3Label,
      'fitment',
      seg(t, 11.88, 12.34),
      easeOutQuart(seg(t, 12.14, 12.9)),
      seg(t, 11.98, 12.55),
      actFadeOut
    );
  }

  // ------------------------------------------------------------------
  // 2) GLOSSY TRANSLUCENT EMERGENCY-RED "MIDTRONICS BATTERY TEST" PROGRESS BAR
  //    Slides smoothly up from bottom (7.50→8.18s) with diagonal glass sheen!
  // ------------------------------------------------------------------
  const barEnter = seg(t, 7.5, 8.22);
  if (layers.progressBarCard && barEnter > 0.01) {
    const slideP = easeOutQuart(barEnter);
    const barW = Math.round(isPortrait ? w * 0.78 : minDim * 0.78);
    const barH = Math.round(barW * 0.255);
    const barR = Math.round(barH * 0.24);
    const yOff = (1 - slideP) * (h * 0.36);
    const fillP = easeOutQuart(seg(t, 7.92, 8.95));
    const [ar, ag, ab] = hexToRgb(copy.accentHex);

    ctx.save();
    ctx.globalAlpha = smoothstep(seg(t, 7.5, 7.75)) * actFadeOut;
    ctx.translate(barPos.x, barPos.y + yOff);

    // Outer ambient red glass glow
    ctx.save();
    ctx.shadowColor = `rgba(${ar}, ${ag}, ${ab}, 0.5)`;
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    const cardG = ctx.createLinearGradient(-barW * 0.5, -barH * 0.5, barW * 0.5, barH * 0.5);
    cardG.addColorStop(0, `rgba(${Math.min(255, ar + 15)}, ${Math.min(255, ag + 22)}, ${Math.min(255, ab + 24)}, 0.94)`);
    cardG.addColorStop(1, `rgba(${Math.max(0, ar - 45)}, ${Math.max(0, ag - 10)}, ${Math.max(0, ab - 10)}, 0.92)`);
    ctx.fillStyle = cardG;
    ctx.beginPath();
    ctx.roundRect(-barW * 0.5, -barH * 0.5, barW, barH, barR);
    ctx.fill();
    ctx.restore();

    // Clip inside rounded glass bar for sheen & inner widgets
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-barW * 0.5, -barH * 0.5, barW, barH, barR);
    ctx.clip();

    // Left dark frosted square badge containing voltmeter gauge dial icon
    const badgePad = barH * 0.14;
    const badgeSize = barH - badgePad * 2;
    const badgeX = -barW * 0.5 + badgePad;
    const badgeY = -barH * 0.5 + badgePad;
    ctx.fillStyle = 'rgba(12, 14, 18, 0.36)';
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeSize, badgeSize, badgeSize * 0.2);
    ctx.fill();
    drawGaugeDialIcon(
      ctx,
      badgeX + badgeSize * 0.5,
      badgeY + badgeSize * 0.5,
      badgeSize * 0.34,
      '#FFFFFF'
    );

    // Right column: Title + glowing Power Plus gold progress bar + live percentage!
    const colLeft = badgeX + badgeSize + barW * 0.045;
    const colRight = barW * 0.5 - barW * 0.055;
    const colW = colRight - colLeft;

    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    drawFittedText(
      ctx,
      copy.progressTitle,
      colLeft,
      -barH * 0.16,
      colW,
      Math.round(barH * 0.22),
      '"Plus Jakarta Sans", sans-serif',
      700,
      'left'
    );

    // Progress track + golden filled bar
    const trackY = barH * 0.15;
    const trackH = Math.max(8, barH * 0.115);
    const valSpace = barW * 0.135;
    const trackW = Math.max(40, colW - valSpace);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.roundRect(colLeft, trackY - trackH * 0.5, trackW, trackH, trackH * 0.5);
    ctx.fill();

    const filledW = Math.max(trackH, trackW * fillP);
    ctx.save();
    ctx.shadowColor = 'rgba(250, 204, 21, 0.85)';
    ctx.shadowBlur = 12;
    const fillG = ctx.createLinearGradient(colLeft, 0, colLeft + trackW, 0);
    fillG.addColorStop(0, '#F59E0B');
    fillG.addColorStop(0.65, '#FACC15');
    fillG.addColorStop(1, '#FEF08A');
    ctx.fillStyle = fillG;
    ctx.beginPath();
    ctx.roundRect(colLeft, trackY - trackH * 0.5, filledW, trackH, trackH * 0.5);
    ctx.fill();
    ctx.restore();

    // Animated readout (0% → 100%)
    const numMatch = copy.progressValue.match(/\d+/);
    const targetPct = numMatch ? parseInt(numMatch[0], 10) : 100;
    const suffix = copy.progressValue.replace(/\d+/, '') || '%';
    const liveLabel = `${Math.round(targetPct * fillP)}${suffix}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(barH * 0.175)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(liveLabel, colRight, trackY + 1);

    // Signature diagonal glossy light sheen sweep across card (8.35 → 9.15s, exact Frame 08.500s!)
    const sheenP = seg(t, 8.32, 9.18);
    if (sheenP > 0 && sheenP < 1) {
      const sx = lerp(-barW * 0.75, barW * 0.75, easeInOutCubic(sheenP));
      ctx.save();
      ctx.translate(sx, 0);
      ctx.rotate(0.42);
      const sg = ctx.createLinearGradient(-48, 0, 48, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, 'rgba(255,255,255,0.34)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(-48, -barH * 1.4, 96, barH * 2.8);
      ctx.restore();
    }

    ctx.restore(); // end glass bar clip

    // Subtle crisp top glass specular border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-barW * 0.5, -barH * 0.5, barW, barH, barR);
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// DARK ALBERTON / NEW REDRUTH STREET MAP RENDERER (Reusable for both the main
// map viewport AND the magnified optical refraction inside the 3D glass pill!)
// ============================================================================
function drawDarkAlbertonStreetMap(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  zoomScale: number,
  accentHex: string,
  drawPinAndCone: boolean,
  coneAngle: number,
  coneAlpha: number
) {
  const span = Math.hypot(w, h) * 1.25;
  const minDim = Math.min(w, h);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(zoomScale, zoomScale);
  ctx.rotate((-12.5 * Math.PI) / 180);

  // Deep obsidian dark-mode map base
  ctx.fillStyle = '#0D0F13';
  ctx.fillRect(-span * 0.5, -span * 0.5, span, span);

  // Subtle dark urban city blocks
  const cell = Math.max(46, Math.round(minDim * 0.115));
  ctx.fillStyle = '#14171D';
  for (let gx = -8; gx <= 8; gx++) {
    for (let gy = -9; gy <= 9; gy++) {
      if ((gx + gy) % 3 === 0) continue;
      ctx.beginPath();
      ctx.roundRect(gx * cell + 7, gy * cell + 7, cell - 14, cell - 14, 5);
      ctx.fill();
    }
  }

  // Secondary neighborhood streets (New Redruth grid)
  ctx.strokeStyle = '#1E232C';
  ctx.lineWidth = Math.max(3, cell * 0.08);
  ctx.beginPath();
  for (let i = -8; i <= 8; i++) {
    ctx.moveTo(i * cell, -span * 0.5);
    ctx.lineTo(i * cell, span * 0.5);
    ctx.moveTo(-span * 0.5, i * cell);
    ctx.lineTo(span * 0.5, i * cell);
  }
  ctx.stroke();

  // Major Alberton arterials (Voortrekker Rd, Ring Rd East, St Columb Rd, Clinton Rd)
  ctx.strokeStyle = '#2B313E';
  ctx.lineWidth = Math.max(7, cell * 0.17);
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Voortrekker Rd (major vertical arterial just left of New Redruth)
  ctx.moveTo(-cell * 1.0, -span * 0.5);
  ctx.lineTo(-cell * 1.0, span * 0.5);
  // St Columb Rd (running right through center!)
  ctx.moveTo(-span * 0.5, 0);
  ctx.lineTo(span * 0.5, 0);
  // Ring Rd East diagonal curve
  ctx.moveTo(-span * 0.5, -cell * 2.2);
  ctx.quadraticCurveTo(cell * 0.8, -cell * 1.6, span * 0.5, -cell * 3.1);
  // Penketh Rd / Clinton Rd
  ctx.moveTo(cell * 1.8, -span * 0.5);
  ctx.lineTo(cell * 2.2, span * 0.5);
  ctx.moveTo(-span * 0.5, cell * 2.0);
  ctx.lineTo(span * 0.5, cell * 1.7);
  ctx.stroke();

  // Crisp subtle street name labels (real Alberton / New Redruth landmarks!)
  const labelSize = Math.max(11, Math.round(minDim * 0.02));
  ctx.fillStyle = 'rgba(203, 213, 225, 0.56)';
  ctx.font = `600 ${labelSize}px "DM Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillText('St Columb Rd', cell * 1.15, -cell * 0.22);
  ctx.fillText('New Redruth', -cell * 2.15, -cell * 0.25);
  ctx.fillText('Ring Rd East', cell * 0.8, -cell * 1.95);
  ctx.fillText('Clinton Rd', -cell * 0.15, cell * 2.18);

  // Vertical Voortrekker Rd label
  ctx.save();
  ctx.translate(-cell * 1.28, -cell * 1.2);
  ctx.rotate(-Math.PI * 0.5);
  ctx.fillText('Voortrekker Rd', 0, 0);
  ctx.restore();

  // Highway shields (R59 / M31) matching the tiny route badges in the reference map!
  const drawShield = (sx: number, sy: number, code: string) => {
    ctx.save();
    ctx.fillStyle = '#242A35';
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(sx - 18, sy - 11, 36, 22, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `700 ${Math.max(10, Math.round(labelSize * 0.82))}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, sx, sy + 0.5);
    ctx.restore();
  };
  drawShield(-cell * 1.0, -cell * 2.5, 'M31');
  drawShield(-cell * 1.0, cell * 1.4, 'R59');

  // Tiny authentic map POI badges around Alberton
  const drawPoi = (px: number, py: number, color: string, name: string) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(6, minDim * 0.011), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.52)';
    ctx.font = `500 ${Math.max(10, Math.round(labelSize * 0.86))}px "DM Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(name, px + 11, py + 1);
    ctx.restore();
  };
  drawPoi(-cell * 1.8, -cell * 1.15, '#F59E0B', 'Alberton City');
  drawPoi(cell * 1.2, cell * 1.25, '#EF4444', '28 St Columb Rd');
  drawPoi(cell * 1.6, -cell * 2.35, '#10B981', 'Voortrekker Turn');

  ctx.restore(); // end map rotation

  // Center pulsing Alberton Battery Mart GPS dot + sweeping emergency-red radar cone
  if (drawPinAndCone) {
    const [ar, ag, ab] = hexToRgb(accentHex);

    if (coneAlpha > 0.01) {
      const coneLen = minDim * 0.28 * zoomScale;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(coneAngle);
      ctx.globalAlpha *= coneAlpha;
      const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, coneLen);
      cg.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.72)`);
      cg.addColorStop(0.55, `rgba(${ar}, ${ag}, ${ab}, 0.24)`);
      cg.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0.0)`);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, coneLen, -0.34, 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Crisp white-ringed emergency-red GPS pin dead-center
    const pinR = Math.max(14, minDim * 0.032) * zoomScale;
    ctx.save();
    ctx.shadowColor = `rgba(${ar}, ${ag}, ${ab}, 0.7)`;
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, pinR, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = accentHex || '#E11D2E';
    ctx.beginPath();
    ctx.arc(cx, cy, pinR * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// ACT 4 & ACT 5 (14.35 → 21.50s):
//   • 14.35 → 15.25s: Circular iris expansion into dark Alberton street map
//   • 15.25 → 16.30s: Live emergency-red GPS directional cone sweep
//   • 16.30 → 18.85s: 3D LIQUID-GLASS REFRACTING "SLIDE-TO-CALL" CAPSULE
//                     (Button glides Right → Left morphing Red → Gold → Green!)
//   • 18.85 → 19.35s: Reverse circular iris collapse onto bright luminous studio
//   • 19.25 → 21.50s: Power Plus 652 cutout + Alberton Battery Mart + BIG RED
//                     010 109 6211 PILL + 28 St Columb Rd, New Redruth Finale!
// ============================================================================
function renderAct4And5MapGlassAndFinale(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layers: AlbertonPowerPlusLayerFlags,
  copy: AlbertonPowerPlusCustomCopy
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);
  const isPortrait = h >= w * 0.92;
  const maxDiagR = Math.hypot(w, h) * 0.62;

  // 1) Base background layer:
  //    Before 18.85s: soft studio slate backdrop for the expanding iris
  //    From 18.85s+: bright airy luminous white-to-ice-sky studio backdrop (exact ref_sheet_end!)
  if (t < 18.75) {
    const bg = ctx.createRadialGradient(w * 0.25, h * 0.2, 1, cx, cy, maxDiagR * 1.4);
    bg.addColorStop(0, '#3C424B');
    bg.addColorStop(1, '#181B20');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  } else {
    const sky = ctx.createRadialGradient(w * 0.28, h * 0.18, 1, cx, cy, maxDiagR * 1.4);
    sky.addColorStop(0, '#FFFFFF');
    sky.addColorStop(0.6, '#F1F7FD');
    sky.addColorStop(1, '#D6EAF8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
  }

  // ------------------------------------------------------------------
  // ACT 5 BRIGHT STUDIO FINALE (Revealed cleanly behind reverse iris at 18.85→21.50s!)
  // ------------------------------------------------------------------
  if (t >= 18.95) {
    const finIn = easeOutQuint(seg(t, 19.15, 19.72));
    const pillIn = seg(t, 19.35, 19.88);
    const subIn = easeOutQuart(seg(t, 19.5, 20.02));
    const accent = copy.accentHex || '#E11D2E';
    const [ar, ag, ab] = hexToRgb(accent);

    // Subtle glowing radial studio floor aura
    const floorGlow = ctx.createRadialGradient(cx, cy * 0.72, 4, cx, cy * 0.72, minDim * 0.65);
    floorGlow.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.08)`);
    floorGlow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, 0, w, h);

    const cutout = getBatteryCutout();
    const padX = Math.round(w * 0.075);
    const maxW = w - padX * 2;

    if (isPortrait) {
      // Top hero transparent Power Plus 652 cutout floating cleanly on bright white!
      if (layers.batteryCutout && cutout && finIn > 0.01) {
        const targetW = w * 0.64;
        const targetH = h * 0.3;
        const asp = cutout.naturalWidth / cutout.naturalHeight;
        let dw = targetW;
        let dh = dw / asp;
        if (dh > targetH) {
          dh = targetH;
          dw = dh * asp;
        }
        const imgCy = h * 0.275 + (1 - finIn) * 28;

        ctx.save();
        ctx.globalAlpha = finIn;
        // Soft realistic studio floor shadow
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.filter = 'blur(16px)';
        ctx.beginPath();
        ctx.ellipse(cx, imgCy + dh * 0.44, dw * 0.38, dh * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.drawImage(cutout, cx - dw * 0.5, imgCy - dh * 0.5, dw, dh);
        ctx.restore();
      }

      // Brand + Product Lockup
      ctx.save();
      ctx.globalAlpha = finIn;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0A0B0F';
      drawFittedText(
        ctx,
        copy.brandName,
        cx,
        h * 0.495 + (1 - finIn) * 18,
        maxW,
        Math.round(w * 0.07),
        '"Plus Jakarta Sans", sans-serif',
        800,
        'center'
      );

      // Subtle emergency-red accent divider bar
      const barW = Math.round(w * 0.14 * finIn);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(cx - barW * 0.5, h * 0.548, barW, 4, 2);
      ctx.fill();

      ctx.fillStyle = '#334155';
      drawFittedText(
        ctx,
        `${copy.productTitle}  ·  ${copy.ring3Label}`,
        cx,
        h * 0.592 + (1 - finIn) * 14,
        maxW,
        Math.round(w * 0.042),
        '"Plus Jakarta Sans", sans-serif',
        600,
        'center'
      );
      ctx.restore();

      // BIG HIGH-CONTRAST EMERGENCY-RED CONTACT PILL ("010 109 6211")
      if (pillIn > 0.01) {
        const pScale = lerp(0.85, 1.0, easeOutBack(pillIn, 1.35));
        const phone = (copy.phoneNumber || '010 109 6211').trim();
        let fSize = Math.round(w * 0.074);
        ctx.font = `800 ${fSize}px "Plus Jakarta Sans", sans-serif`;
        let tw = ctx.measureText(phone).width;
        let iR = fSize * 0.4;
        let iGap = fSize * 0.4;
        let px = fSize * 0.85;
        let pw = px * 2 + iR * 2 + iGap + tw;
        if (pw > maxW * 0.96) {
          const k = (maxW * 0.96) / pw;
          fSize *= k;
          ctx.font = `800 ${fSize}px "Plus Jakarta Sans", sans-serif`;
          tw = ctx.measureText(phone).width;
          iR = fSize * 0.4;
          iGap = fSize * 0.4;
          px = fSize * 0.85;
          pw = px * 2 + iR * 2 + iGap + tw;
        }
        const ph = Math.round(fSize * 1.98);
        const py = h * 0.72 + (1 - easeOutQuart(pillIn)) * 18;

        ctx.save();
        ctx.globalAlpha = smoothstep(pillIn);
        ctx.translate(cx, py);
        ctx.scale(pScale, pScale);
        ctx.shadowColor = `rgba(${ar}, ${ag}, ${ab}, 0.36)`;
        ctx.shadowBlur = 26;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, ph * 0.5);
        ctx.fill();
        ctx.shadowColor = 'transparent';

        const cw = iR * 2 + iGap + tw;
        const sx = -cw * 0.5;
        drawPhoneHandsetIcon(ctx, sx + iR, 0, iR, '#FFFFFF');
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `800 ${fSize}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(phone, sx + iR * 2 + iGap, fSize * 0.03);
        ctx.restore();
      }

      // Clean Alberton address & trust line
      ctx.save();
      ctx.globalAlpha = subIn;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1E293B';
      drawFittedText(
        ctx,
        copy.addressLine,
        cx,
        h * 0.845 + (1 - subIn) * 10,
        maxW,
        Math.round(w * 0.036),
        '"DM Sans", sans-serif',
        600,
        'center'
      );
      ctx.fillStyle = '#64748B';
      drawFittedText(
        ctx,
        'Power Plus · Willard · Exide · Enertec',
        cx,
        h * 0.895 + (1 - subIn) * 10,
        maxW,
        Math.round(w * 0.03),
        '"DM Sans", sans-serif',
        500,
        'center'
      );
      ctx.restore();
    } else {
      // 16:9 WIDESCREEN FINALE: Left Power Plus 652 cutout, right bold lockup + red pill
      const leftCx = w * 0.27;
      const rightX = w * 0.5;
      const rightW = w * 0.44;

      if (layers.batteryCutout && cutout && finIn > 0.01) {
        const maxImgW = w * 0.36;
        const maxImgH = h * 0.58;
        const asp = cutout.naturalWidth / cutout.naturalHeight;
        let dw = maxImgW;
        let dh = dw / asp;
        if (dh > maxImgH) {
          dh = maxImgH;
          dw = dh * asp;
        }
        ctx.save();
        ctx.globalAlpha = finIn;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.filter = 'blur(18px)';
        ctx.beginPath();
        ctx.ellipse(leftCx, cy + dh * 0.44, dw * 0.38, dh * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.drawImage(cutout, leftCx - dw * 0.5, cy - dh * 0.5 + (1 - finIn) * 20, dw, dh);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = finIn;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0A0B0F';
      drawFittedText(
        ctx,
        copy.brandName,
        rightX,
        cy - h * 0.2,
        rightW,
        Math.round(minDim * 0.068),
        '"Plus Jakarta Sans", sans-serif',
        800,
        'left'
      );
      ctx.fillStyle = '#334155';
      drawFittedText(
        ctx,
        `${copy.productTitle}  ·  ${copy.ring3Label}`,
        rightX,
        cy - h * 0.1,
        rightW,
        Math.round(minDim * 0.042),
        '"Plus Jakarta Sans", sans-serif',
        600,
        'left'
      );
      ctx.restore();

      if (pillIn > 0.01) {
        const phone = (copy.phoneNumber || '010 109 6211').trim();
        let fSize = Math.round(minDim * 0.062);
        ctx.font = `800 ${fSize}px "Plus Jakarta Sans", sans-serif`;
        let tw = ctx.measureText(phone).width;
        let iR = fSize * 0.4;
        let iGap = fSize * 0.4;
        let px = fSize * 0.85;
        let pw = px * 2 + iR * 2 + iGap + tw;
        if (pw > rightW) {
          const k = rightW / pw;
          fSize *= k;
          ctx.font = `800 ${fSize}px "Plus Jakarta Sans", sans-serif`;
          tw = ctx.measureText(phone).width;
          iR = fSize * 0.4;
          iGap = fSize * 0.4;
          px = fSize * 0.85;
          pw = px * 2 + iR * 2 + iGap + tw;
        }
        const ph = Math.round(fSize * 1.95);
        const py = cy + h * 0.06;
        const pScale = lerp(0.86, 1.0, easeOutBack(pillIn, 1.35));

        ctx.save();
        ctx.globalAlpha = smoothstep(pillIn);
        ctx.translate(rightX + pw * 0.5, py);
        ctx.scale(pScale, pScale);
        ctx.shadowColor = `rgba(${ar}, ${ag}, ${ab}, 0.36)`;
        ctx.shadowBlur = 24;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, ph * 0.5);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        const cw = iR * 2 + iGap + tw;
        const sx = -cw * 0.5;
        drawPhoneHandsetIcon(ctx, sx + iR, 0, iR, '#FFFFFF');
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = `800 ${fSize}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(phone, sx + iR * 2 + iGap, fSize * 0.03);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = subIn;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1E293B';
      drawFittedText(
        ctx,
        copy.addressLine,
        rightX,
        cy + h * 0.21,
        rightW,
        Math.round(minDim * 0.032),
        '"DM Sans", sans-serif',
        600,
        'left'
      );
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------
  // ACT 4 DARK ALBERTON MAP INSIDE EXPANDING / COLLAPSING CIRCULAR IRIS
  // ------------------------------------------------------------------
  const irisOpenP = easeInOutQuart(seg(t, 14.68, 15.25));
  const irisCloseP = easeInOutQuart(seg(t, 18.82, 19.34));
  const irisR = maxDiagR * irisOpenP * (1 - irisCloseP);

  // GPS cone angle sweeps upward-right smoothly across 15.20 → 16.40s
  const coneAngle = lerp(-Math.PI * 0.65, -Math.PI * 0.36, easeInOutCubic(seg(t, 15.18, 16.3)));
  const coneAlpha = smoothstep(seg(t, 15.18, 15.48)) * (1 - smoothstep(seg(t, 16.2, 16.55)));
  const mapZoom = lerp(1.06, 1.0, easeOutCubic(seg(t, 14.7, 15.8)));

  if (layers.albertonStreetMap && irisR > 2) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
    ctx.clip();

    drawDarkAlbertonStreetMap(
      ctx,
      cx,
      cy,
      w,
      h,
      mapZoom,
      copy.accentHex || '#E11D2E',
      t < 16.45,
      coneAngle,
      coneAlpha
    );

    ctx.restore();
  } else if (t >= 14.35 && t < 14.72) {
    // Lone centered glowing GPS pin right before iris pops open (exact Frame 14.500s!)
    const dotPop = easeOutBack(seg(t, 14.36, 14.62), 1.4);
    const pinR = Math.max(14, minDim * 0.032) * dotPop;
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, pinR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = copy.accentHex || '#E11D2E';
    ctx.beginPath();
    ctx.arc(cx, cy, pinR * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // 3D LIQUID-GLASS REFRACTING "SLIDE-TO-CALL" CAPSULE (16.28 → 19.35s!)
  // Refracts & magnifies the dark street map lines underneath + glowing
  // phone button slides Right → Left morphing Red → Amber-Gold → Green!
  // ------------------------------------------------------------------
  if (layers.glassCallCapsule && t >= 16.28 && t <= 19.55) {
    const capIn = easeOutBack(seg(t, 16.28, 16.75), 1.25);
    const capFadeOut = 1 - smoothstep(seg(t, 18.92, 19.22));
    const capW = Math.round(isPortrait ? w * 0.72 : minDim * 0.66);
    const capH = Math.round(capW * 0.37);
    const capR = capH * 0.5;

    // Phone orb slide progress: enters right (17.15→17.48s), slides Right→Left (17.52→18.48s)
    const btnIn = easeOutQuart(seg(t, 17.12, 17.48));
    const slideP = easeInOutCubic(seg(t, 17.52, 18.48));
    // During reverse iris collapse (18.92→19.52s), the green call orb zips cleanly right!
    const zipRightP = easeInOutQuart(seg(t, 18.92, 19.52));

    const trackInset = capH * 0.52;
    const rightStop = capW * 0.5 - trackInset;
    const leftStop = -capW * 0.5 + trackInset;

    // Smooth color morph: Emergency Red → Warm Gold → Vibrant Green!
    const colRed: [number, number, number] = hexToRgb(copy.accentHex || '#E11D2E');
    const colGold: [number, number, number] = [234, 179, 8];
    const colGreen: [number, number, number] = [34, 197, 94];
    const orbRgb =
      slideP < 0.5
        ? lerpRgb(colRed, colGold, slideP * 2)
        : lerpRgb(colGold, colGreen, (slideP - 0.5) * 2);
    const orbCss = `rgb(${orbRgb[0]}, ${orbRgb[1]}, ${orbRgb[2]})`;

    // 1) Draw the 3D refracting liquid-glass capsule body
    if (capFadeOut > 0.01) {
      ctx.save();
      ctx.globalAlpha = capFadeOut;
      ctx.translate(cx, cy);
      ctx.scale(capIn, capIn);

      // Soft cast shadow on map below glass cylinder
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 14;
      ctx.fillStyle = 'rgba(12, 16, 22, 0.45)';
      ctx.beginPath();
      ctx.roundRect(-capW * 0.5, -capH * 0.5, capW, capH, capR);
      ctx.fill();
      ctx.restore();

      // Clip inside capsule and render MAGNIFIED, REFRACTED dark street map!
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-capW * 0.5, -capH * 0.5, capW, capH, capR);
      ctx.clip();

      // Magnified 1.38x optical lens view of the street map underneath (creates authentic 3D refraction!)
      drawDarkAlbertonStreetMap(
        ctx,
        0,
        0,
        w,
        h,
        mapZoom * 1.42,
        copy.accentHex || '#E11D2E',
        false,
        coneAngle,
        0
      );

      // Cylindrical vertical optical glass shading (bright top specular, dark curved edges)
      const cylGrad = ctx.createLinearGradient(0, -capH * 0.5, 0, capH * 0.5);
      cylGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      cylGrad.addColorStop(0.18, 'rgba(255, 255, 255, 0.05)');
      cylGrad.addColorStop(0.55, 'rgba(8, 12, 18, 0.14)');
      cylGrad.addColorStop(0.86, 'rgba(0, 0, 0, 0.42)');
      cylGrad.addColorStop(1, 'rgba(255, 255, 255, 0.16)');
      ctx.fillStyle = cylGrad;
      ctx.fillRect(-capW * 0.5, -capH * 0.5, capW, capH);

      // Subtle chromatic glass edge band near left/right dome curvature (like reference Frame 17.0s!)
      const edgeL = ctx.createRadialGradient(-capW * 0.38, 0, 2, -capW * 0.38, 0, capH * 0.55);
      edgeL.addColorStop(0, `rgba(${orbRgb[0]}, ${orbRgb[1]}, ${orbRgb[2]}, ${0.22 + slideP * 0.2})`);
      edgeL.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = edgeL;
      ctx.fillRect(-capW * 0.5, -capH * 0.5, capW, capH);

      // Soft glowing illumination bloom trailing the moving call button inside the glass!
      if (btnIn > 0.01) {
        const bx = lerp(rightStop + capH * 0.55, rightStop, btnIn);
        const curBtnX = lerp(bx, leftStop, slideP);
        const trail = ctx.createRadialGradient(curBtnX, 0, 4, curBtnX, 0, capH * 0.9);
        trail.addColorStop(0, `rgba(${orbRgb[0]}, ${orbRgb[1]}, ${orbRgb[2]}, 0.58)`);
        trail.addColorStop(0.55, `rgba(${orbRgb[0]}, ${orbRgb[1]}, ${orbRgb[2]}, 0.16)`);
        trail.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = trail;
        ctx.fillRect(-capW * 0.5, -capH * 0.5, capW, capH);
      }

      // Crisp frosted phone number hint inside glass pill ("010 109 6211")
      ctx.save();
      ctx.globalAlpha = 0.72 * (1 - slideP * 0.45);
      ctx.fillStyle = '#FFFFFF';
      ctx.textBaseline = 'middle';
      drawFittedText(
        ctx,
        copy.phoneNumber || '010 109 6211',
        -capW * 0.08,
        1,
        capW * 0.52,
        Math.round(capH * 0.25),
        '"Plus Jakarta Sans", sans-serif',
        700,
        'center'
      );
      ctx.restore();

      ctx.restore(); // end capsule clip

      // Crisp specular liquid-glass outer rim highlight
      const rimG = ctx.createLinearGradient(0, -capH * 0.5, 0, capH * 0.5);
      rimG.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
      rimG.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
      rimG.addColorStop(1, 'rgba(255, 255, 255, 0.32)');
      ctx.strokeStyle = rimG;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-capW * 0.5, -capH * 0.5, capW, capH, capR);
      ctx.stroke();

      ctx.restore();
    }

    // 2) Glowing circular phone handset orb (stays alive slightly past capsule fade to zip right!)
    if (btnIn > 0.01 && zipRightP < 0.99) {
      const enterX = lerp(rightStop + capH * 0.6, rightStop, btnIn);
      const slideX = lerp(enterX, leftStop, slideP);
      const orbWorldX = cx + lerp(slideX * capIn, w * 0.65, zipRightP);
      const orbR = capH * 0.365 * lerp(1.0, 0.85, zipRightP);

      ctx.save();
      ctx.globalAlpha = smoothstep(btnIn) * (1 - smoothstep(seg(t, 19.28, 19.52)));

      // Soft luminous outer halo around glowing orb
      ctx.shadowColor = `rgba(${orbRgb[0]}, ${orbRgb[1]}, ${orbRgb[2]}, 0.95)`;
      ctx.shadowBlur = 32;
      ctx.fillStyle = orbCss;
      ctx.beginPath();
      ctx.arc(orbWorldX, cy, orbR, 0, Math.PI * 2);
      ctx.fill();

      // Subtle glossy inner top highlight dome
      ctx.shadowBlur = 0;
      const dome = ctx.createRadialGradient(
        orbWorldX - orbR * 0.25,
        cy - orbR * 0.3,
        1,
        orbWorldX,
        cy,
        orbR
      );
      dome.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
      dome.addColorStop(0.55, 'rgba(255, 255, 255, 0.08)');
      dome.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.arc(orbWorldX, cy, orbR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white phone handset icon inside orb
      drawPhoneHandsetIcon(ctx, orbWorldX, cy, orbR * 0.52, '#FFFFFF');
      ctx.restore();
    }
  }
}

// ============================================================================
// CONTINUOUS SUBTLE BOTTOM BRAND WATERMARK ("Alberton Battery Mart", 0→18.85s)
// Sits cleanly in the bottom safe band matching the subtle placement of the
// reference video's bottom text, fading away right as the bright finale enters!
// ============================================================================
function renderSubtleBottomBrandLine(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: AlbertonPowerPlusCustomCopy
) {
  if (t >= 18.85) return;
  const alpha = smoothstep(seg(t, 0.0, 0.3)) * (1 - smoothstep(seg(t, 18.55, 18.85)));
  if (alpha <= 0.01) return;

  const isPortrait = h >= w * 0.92;
  const minDim = Math.min(w, h);
  const cx = w * 0.5;
  const y = isPortrait ? h * 0.935 : h * 0.94;
  const fSize = Math.round(isPortrait ? w * 0.032 : minDim * 0.027);

  ctx.save();
  ctx.globalAlpha = alpha * 0.72;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#E5E7EB';
  drawFittedText(
    ctx,
    copy.brandName || 'Alberton Battery Mart',
    cx,
    y,
    w * 0.84,
    fSize,
    '"Plus Jakarta Sans", sans-serif',
    600,
    'center'
  );
  ctx.restore();
}

// ============================================================================
// MASTER COMPOSITOR — 21.50s ALBERTON BATTERY MART × POWER PLUS 652 MOTION UI
// ============================================================================
export function renderAlbertonPowerPlusFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: AlbertonPowerPlusLayerFlags = DEFAULT_ALBERTON_POWERPLUS_LAYERS,
  copy: AlbertonPowerPlusCustomCopy = DEFAULT_ALBERTON_POWERPLUS_COPY
): void {
  const t =
    ((timeSec % ALBERTON_POWERPLUS_DURATION) + ALBERTON_POWERPLUS_DURATION) %
    ALBERTON_POWERPLUS_DURATION;

  ctx.save();

  if (t < 2.25) {
    renderAct1AtmosphericHook(ctx, width, height, t, copy);
  } else if (t < 5.25) {
    renderAct2PowerPlusHeroCard(ctx, width, height, t, layers, copy);
  } else if (t < 14.35) {
    renderAct3TelemetryCameraStage(ctx, width, height, t, layers, copy);
  } else {
    renderAct4And5MapGlassAndFinale(ctx, width, height, t, layers, copy);
  }

  renderSubtleBottomBrandLine(ctx, width, height, t, copy);

  ctx.restore();
}
