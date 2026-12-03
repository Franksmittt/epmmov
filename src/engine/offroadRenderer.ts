import {
  AspectMode,
  STAGE_H,
  STAGE_W,
  clamp,
  easeInExpo,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  easeOutQuart,
  invLerp,
  lerp,
  lerpColor,
  smoothstep,
} from './timeline';
import {
  OFFROAD_BEATS,
  OFFROAD_DURATION,
  OFFROAD_ENDCARD_START,
  OFFROAD_SLIDE_START,
  OffroadCustomCopy,
  OffroadCustomPhotos,
  OffroadLayerFlags,
  OffroadShowcaseBeat,
} from './offroadTimeline';

const FONT_DISPLAY = '"Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';

function easeOutExpo(x: number): number {
  const t = clamp(x, 0, 1);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function progress(t: number, t0: number, t1: number): number {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp((t - t0) / (t1 - t0), 0, 1);
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// ============================================================================
// OFFICIAL ABSOLUTE OFFROAD LOGO ALPHA EXTRACTOR (/assets/ao-logo.jpg)
// Converts crisp black-on-white logo into razor-sharp transparent white cutouts
// ============================================================================

let logoFullWhite: HTMLCanvasElement | null = null;
let logoMarkWhite: HTMLCanvasElement | null = null;
let logoLoadStarted = false;

function ensureBrandLogoLoaded() {
  if (logoLoadStarted || typeof Image === 'undefined') return;
  logoLoadStarted = true;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const w = img.naturalWidth || 900;
    const h = img.naturalHeight || 378;

    // Full logo (AOR + ABSOLUTE OFFROAD) converted to transparent pure white
    const full = document.createElement('canvas');
    full.width = w;
    full.height = h;
    const fctx = full.getContext('2d');
    if (fctx) {
      fctx.drawImage(img, 0, 0, w, h);
      const data = fctx.getImageData(0, 0, w, h);
      const px = data.data;
      for (let i = 0; i < px.length; i += 4) {
        const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        const alpha = clamp((242 - lum) * 1.18, 0, 255);
        px[i] = 255;
        px[i + 1] = 255;
        px[i + 2] = 255;
        px[i + 3] = alpha;
      }
      fctx.putImageData(data, 0, 0);
      logoFullWhite = full;

      // Top monogram only ("AOR" mark cleanly cropped at 76% height)
      const markH = Math.round(h * 0.76);
      const mark = document.createElement('canvas');
      mark.width = w;
      mark.height = markH;
      const mctx = mark.getContext('2d');
      if (mctx) {
        mctx.drawImage(full, 0, 0, w, markH, 0, 0, w, markH);
        logoMarkWhite = mark;
      }
    }
  };
  img.src = '/assets/ao-logo.jpg';
}

// ============================================================================
// VECTOR PRIMITIVES: 6-LUG LC79 LOCKING-HUB & OVERLAND COMPASS RETICLE
// (Replaces Google Gemini 4-pointed star!)
// ============================================================================

function drawSixLugHubCompass(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotationRad: number,
  color: string,
  solidBurst = false,
  strokeScale = 1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationRad);

  const lw = Math.max(1.4, radius * 0.085 * strokeScale);

  // Outer machined locking-hub / compass bezel ring
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.76, 0, Math.PI * 2);
  ctx.stroke();

  // 4 sharp overland cardinal compass ticks extending outside the ring
  ctx.lineCap = 'round';
  ctx.lineWidth = lw * 1.15;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.6, Math.sin(a) * radius * 0.6);
    ctx.lineTo(Math.cos(a) * radius * 1.06, Math.sin(a) * radius * 1.06);
    ctx.stroke();
  }

  // 6 Toyota Land Cruiser wheel-lug stud dots around the hub perimeter
  ctx.fillStyle = color;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius * 0.44, Math.sin(a) * radius * 0.44, Math.max(1.4, radius * 0.095), 0, Math.PI * 2);
    ctx.fill();
  }

  // Center locking-hub core (solid fill during burst flash, precision ring when hollow)
  if (solidBurst) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Precision tactical crosshair reticle spark (replaces Gemini star at typing head)
 */
function drawTacticalSpark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotRad: number,
  color = '#FFFFFF'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.4, radius * 0.18);
  ctx.lineCap = 'round';

  // Crisp precision + reticle ticks
  ctx.beginPath();
  ctx.moveTo(-radius, 0);
  ctx.lineTo(-radius * 0.35, 0);
  ctx.moveTo(radius * 0.35, 0);
  ctx.lineTo(radius, 0);
  ctx.moveTo(0, -radius);
  ctx.lineTo(0, -radius * 0.35);
  ctx.moveTo(0, radius * 0.35);
  ctx.lineTo(0, radius);
  ctx.stroke();

  // Hot weld dot center
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

interface Point2D {
  x: number;
  y: number;
}

const BOX_W = 592;
const BOX_H = 264;
const BOX_R = 46;
const BOX_X = (STAGE_W - BOX_W) / 2;
const BOX_Y = (STAGE_H - BOX_H) / 2;
const BOX_CX = STAGE_W / 2;
const BOX_CY = STAGE_H / 2;

function buildRoundedRectPerimeter(x: number, y: number, w: number, h: number, r: number): Point2D[] {
  const pts: Point2D[] = [];
  const pushArc = (cx: number, cy: number, a0: number, a1: number) => {
    for (let i = 0; i <= 24; i++) {
      const a = lerp(a0, a1, i / 24);
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  };
  const pushLine = (x1: number, y1: number, x2: number, y2: number, steps: number) => {
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      pts.push({ x: lerp(x1, x2, u), y: lerp(y1, y2, u) });
    }
  };
  pushLine(x + r + 130, y + h, x + r, y + h, 18);
  pushArc(x + r, y + h - r, Math.PI / 2, Math.PI);
  pushLine(x, y + h - r, x, y + r, 24);
  pushArc(x + r, y + r, Math.PI, Math.PI * 1.5);
  pushLine(x + r, y, x + w - r, y, 56);
  pushArc(x + w - r, y + r, Math.PI * 1.5, Math.PI * 2);
  pushLine(x + w, y + r, x + w, y + h - r, 24);
  pushArc(x + w - r, y + h - r, 0, Math.PI / 2);
  pushLine(x + w - r, y + h, x + r + 130, y + h, 42);
  return pts;
}

const PERIMETER_POINTS = buildRoundedRectPerimeter(BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
const PERIMETER_CUM_LEN: number[] = [0];
for (let i = 1; i < PERIMETER_POINTS.length; i++) {
  PERIMETER_CUM_LEN.push(
    PERIMETER_CUM_LEN[i - 1] +
      Math.hypot(PERIMETER_POINTS[i].x - PERIMETER_POINTS[i - 1].x, PERIMETER_POINTS[i].y - PERIMETER_POINTS[i - 1].y)
  );
}
const TOTAL_PERIMETER_LEN = PERIMETER_CUM_LEN[PERIMETER_CUM_LEN.length - 1];

function samplePerimeter(sNorm: number): Point2D {
  const target = (((sNorm % 1) + 1) % 1) * TOTAL_PERIMETER_LEN;
  let lo = 0;
  let hi = PERIMETER_CUM_LEN.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (PERIMETER_CUM_LEN[mid] <= target) lo = mid;
    else hi = mid;
  }
  const segLen = PERIMETER_CUM_LEN[hi] - PERIMETER_CUM_LEN[lo];
  const frac = segLen > 1e-5 ? (target - PERIMETER_CUM_LEN[lo]) / segLen : 0;
  return {
    x: lerp(PERIMETER_POINTS[lo].x, PERIMETER_POINTS[hi].x, frac),
    y: lerp(PERIMETER_POINTS[lo].y, PERIMETER_POINTS[hi].y, frac),
  };
}

function drawPerimeterSubpath(ctx: CanvasRenderingContext2D, sStart: number, sEnd: number, steps = 84) {
  if (sEnd <= sStart) return;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = samplePerimeter(lerp(sStart, sEnd, i / steps));
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
}

// Reusable half-res glow + slit buffers
const GLOW_SCALE = 0.5;
let offGlowCanvas: HTMLCanvasElement | null = null;
let offGlowCtx: CanvasRenderingContext2D | null = null;
let slitBufA: HTMLCanvasElement | null = null;
let slitBufB: HTMLCanvasElement | null = null;
let sheenBuf: HTMLCanvasElement | null = null;

function getOffGlow(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (!offGlowCanvas) {
    offGlowCanvas = document.createElement('canvas');
    offGlowCanvas.width = Math.round(STAGE_W * GLOW_SCALE);
    offGlowCanvas.height = Math.round(STAGE_H * GLOW_SCALE);
    offGlowCtx = offGlowCanvas.getContext('2d')!;
  }
  return { canvas: offGlowCanvas, ctx: offGlowCtx! };
}

function ensureBuf(existing: HTMLCanvasElement | null, w: number, h: number): HTMLCanvasElement {
  const c = existing ?? document.createElement('canvas');
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return c;
}

// ============================================================================
// PART A (0.00s–7.45s): AESTHETIC THERAPY MOTION ENGINE ADAPTED FOR LC79
// ============================================================================

function renderAct1HubCompass(ctx: CanvasRenderingContext2D, t: number, layers: OffroadLayerFlags) {
  if (t < 0 || t > 1.62) return;

  if (t < 0.62) {
    const u = invLerp(0.0, 0.62, t);
    const alpha = smoothstep(invLerp(0.0, 0.08, t));
    const x = lerp(608, 536, easeInOutCubic(u));
    const y = lerp(612, 608, u);
    const growth = 10 + 14 * u + 36 * easeInExpo(u);
    const rot = lerp(-0.4, 0.55, u);

    ctx.save();
    ctx.globalAlpha = alpha;
    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = layers.forgePalette ? 'rgba(255, 138, 48, 0.95)' : 'rgba(255,255,255,0.9)';
      ctx.shadowBlur = lerp(8, 24, easeInExpo(u));
      drawSixLugHubCompass(
        ctx,
        x,
        y,
        growth,
        rot,
        layers.forgePalette ? 'rgba(255, 224, 178, 0.8)' : 'rgba(255,255,255,0.6)',
        false,
        1.25
      );
      ctx.restore();
    }
    drawSixLugHubCompass(ctx, x, y, growth, rot, '#FFFFFF', false, 1.0);
    ctx.restore();
    return;
  }

  if (t < 1.12) {
    const u = invLerp(0.62, 1.12, t);
    const flight = easeOutCubic(u);
    const inv = 1 - flight;
    const x = inv * inv * 536 + 2 * inv * flight * 340 + flight * flight * 118;
    const y = inv * inv * 608 + 2 * inv * flight * 516 + flight * flight * 512;
    const burstPop =
      t < 0.65
        ? lerp(52, 70, invLerp(0.62, 0.65, t))
        : lerp(70, 14, Math.pow(invLerp(0.65, 1.12, t), 0.52));
    const rot = lerp(0.55, 2.4, flight);

    let fillColor = '#FF5A1F';
    if (layers.forgePalette) {
      if (u < 0.2) fillColor = lerpColor('#FFF7ED', '#FF5A1F', invLerp(0.0, 0.2, u));
      else if (u < 0.45) fillColor = lerpColor('#FF5A1F', '#FACC15', invLerp(0.2, 0.45, u));
      else if (u < 0.7) fillColor = lerpColor('#FACC15', '#EF4444', invLerp(0.45, 0.7, u));
      else fillColor = lerpColor('#EF4444', '#38BDF8', invLerp(0.7, 0.94, u));
    } else {
      if (u < 0.25) fillColor = lerpColor('#FF1230', '#C81CFF', invLerp(0, 0.25, u));
      else if (u < 0.6) fillColor = lerpColor('#C81CFF', '#1E5BFF', invLerp(0.25, 0.6, u));
      else fillColor = lerpColor('#1E5BFF', '#24F260', invLerp(0.6, 0.94, u));
    }

    ctx.save();
    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = fillColor;
      ctx.shadowBlur = lerp(40, 14, u);
      ctx.globalAlpha = 0.75;
      drawSixLugHubCompass(ctx, x, y, burstPop * 1.05, rot, fillColor, true, 1.2);
      ctx.restore();
    }
    drawSixLugHubCompass(ctx, x, y, burstPop, rot, fillColor, true, 1.0);
    ctx.restore();
    return;
  }

  const u = invLerp(1.12, 1.62, t);
  const fadeOut = 1 - smoothstep(invLerp(1.42, 1.62, t));
  ctx.save();
  ctx.globalAlpha = fadeOut * 0.85;
  drawSixLugHubCompass(ctx, lerp(118, 134, u), lerp(512, 504, u), lerp(14, 11, u), 2.4 + u * 0.6, '#FFFFFF', false, 0.9);
  ctx.restore();
}

function renderAct2And3(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: OffroadLayerFlags,
  copy: OffroadCustomCopy
) {
  if (t < 1.02 || t > 4.2) return;

  let camScale = 1.0;
  let camRotDeg = 0;
  let camTx = 0;

  if (layers.cameraMotion) {
    if (t < 1.62) {
      camScale = 1.0;
    } else if (t < 2.52) {
      const u = easeInOutCubic(invLerp(1.62, 2.3, t));
      camRotDeg = lerp(0, -4.3, u);
      camScale = lerp(1.0, 1.14, u);
      camTx = lerp(0, -12, u);
    } else if (t < 2.86) {
      const u = easeInOutCubic(invLerp(2.52, 2.86, t));
      camRotDeg = lerp(-4.3, 5.4, u);
      camScale = lerp(1.14, 1.11, u);
      camTx = lerp(-12, 4, u);
    } else if (t < 3.55) {
      const u = easeOutCubic(invLerp(2.86, 3.55, t));
      camRotDeg = lerp(5.4, 0, u);
      camScale = lerp(1.11, 1.16, u);
      camTx = lerp(4, 0, u);
    } else {
      const u = invLerp(3.55, 4.18, t);
      camScale = lerp(1.16, 1.24, easeInExpo(u * 0.8));
      camTx = lerp(0, -14, easeInExpo(u * 0.7));
    }
  }

  ctx.save();
  ctx.translate(STAGE_W / 2 + camTx, STAGE_H / 2);
  ctx.rotate((camRotDeg * Math.PI) / 180);
  ctx.scale(camScale, camScale);
  ctx.translate(-STAGE_W / 2, -STAGE_H / 2);

  const lineY = 668;
  const lineLeft = 128;
  const lineRight = 592;
  const lineW = lineRight - lineLeft;

  if (t >= 1.02 && t <= 2.62) {
    const lineAlpha = smoothstep(invLerp(1.02, 1.26, t)) * (1 - smoothstep(invLerp(2.38, 2.6, t)));
    ctx.save();
    ctx.globalAlpha = lineAlpha * 0.75;
    ctx.strokeStyle = layers.forgePalette ? '#5A2B18' : '#232B7A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lineLeft, lineY);
    ctx.lineTo(lineRight, lineY);
    ctx.stroke();
    ctx.restore();

    if (t >= 1.06 && t < 1.64) {
      const blink = 0.25 + 0.55 * Math.pow(Math.sin((t - 1.06) * Math.PI * 3.4), 2);
      ctx.save();
      ctx.globalAlpha = blink * smoothstep(invLerp(1.02, 1.24, t));
      ctx.strokeStyle = layers.forgePalette ? 'rgba(255,220,175,0.9)' : 'rgba(225,232,255,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(166, lineY - 38);
      ctx.lineTo(166, lineY - 12);
      ctx.stroke();
      ctx.restore();
    }

    if (t >= 1.62 && t <= 2.58) {
      const beamAlpha = smoothstep(invLerp(1.62, 1.76, t)) * (1 - smoothstep(invLerp(2.26, 2.56, t)));
      const typeProg = clamp(invLerp(1.62, 2.24, t), 0, 1);
      const headX = lerp(195, 480, easeOutCubic(typeProg));
      const warmX = lerp(175, 315, typeProg);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (layers.outerBloom) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(lineLeft - 40, lineY - 6, lineW + 80, 130);
        ctx.clip();

        const g1 = ctx.createRadialGradient(warmX, lineY + 4, 2, warmX, lineY + 14, 120);
        g1.addColorStop(0, layers.forgePalette ? `rgba(255, 90, 31, ${0.72 * beamAlpha})` : `rgba(255, 58, 42, ${0.65 * beamAlpha})`);
        g1.addColorStop(0.5, layers.forgePalette ? `rgba(234, 88, 12, ${0.28 * beamAlpha})` : `rgba(220, 38, 38, ${0.28 * beamAlpha})`);
        g1.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(lineLeft - 40, lineY - 10, lineW + 80, 140);

        const g2 = ctx.createRadialGradient(headX, lineY + 2, 4, headX, lineY + 22, 150);
        g2.addColorStop(0, layers.forgePalette ? `rgba(254, 240, 138, ${0.76 * beamAlpha})` : `rgba(110, 225, 255, ${0.72 * beamAlpha})`);
        g2.addColorStop(0.35, layers.forgePalette ? `rgba(255, 110, 36, ${0.52 * beamAlpha})` : `rgba(37, 99, 235, ${0.58 * beamAlpha})`);
        g2.addColorStop(1, 'rgba(29, 78, 216, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(lineLeft - 40, lineY - 10, lineW + 80, 150);
        ctx.restore();
      }

      const lineGrad = ctx.createLinearGradient(lineLeft, lineY, lineRight, lineY);
      const s1 = clamp((warmX - lineLeft) / lineW, 0.08, 0.65);
      const s2 = clamp((headX - lineLeft) / lineW, s1 + 0.08, 0.92);
      lineGrad.addColorStop(0, 'rgba(255,90,31,0)');
      lineGrad.addColorStop(s1, layers.forgePalette ? `rgba(255,107,38,${0.9 * beamAlpha})` : `rgba(255,92,68,${0.88 * beamAlpha})`);
      lineGrad.addColorStop(s2, layers.forgePalette ? `rgba(255,248,215,${beamAlpha})` : `rgba(195,244,255,${beamAlpha})`);
      lineGrad.addColorStop(1, 'rgba(37,99,235,0)');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(lineLeft, lineY);
      ctx.lineTo(lineRight, lineY);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Kinetic Hook Phrase ("Built for LC79.")
  const phrase = copy.hookPhrase.trim() || 'Built for LC79.';
  const typeStart = 1.62;
  const typeEnd = 2.22;
  const textFadeOut = 1 - smoothstep(invLerp(3.96, 4.16, t));

  ctx.save();
  ctx.font = `500 35px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const totalTextW = ctx.measureText(phrase).width;
  const startX = lerp(176, 158, smoothstep(invLerp(2.5, 2.85, t)));
  const textY = 648;
  let activeTipX = startX;
  const charDur = (typeEnd - typeStart) / Math.max(1, phrase.length);

  if (t >= typeStart && textFadeOut > 0.001) {
    let cursorX = startX;
    for (let i = 0; i < phrase.length; i++) {
      const ch = phrase[i];
      const charAppear = typeStart + i * charDur;
      const cw = ctx.measureText(ch).width;
      if (t >= charAppear) {
        const age = t - charAppear;
        const fresh = 1 - clamp(age / 0.16, 0, 1);
        if (fresh > 0 && layers.typingSpark && ch.trim() !== '') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fresh * textFadeOut;
          ctx.fillStyle = layers.forgePalette ? '#FDE047' : '#7DD3FC';
          ctx.shadowColor = layers.forgePalette ? '#FF5A1F' : '#00D4FF';
          ctx.shadowBlur = 18 * fresh;
          ctx.fillText(ch, cursorX, textY);

          const tick = Math.floor(t * 45);
          ctx.strokeStyle = layers.forgePalette ? `rgba(255,190,95,${0.88 * fresh})` : `rgba(125,226,255,${0.85 * fresh})`;
          ctx.lineWidth = 1.35;
          for (let s = 0; s < 3; s++) {
            const jx = (hash01(tick * 13 + i * 7 + s * 3) - 0.5) * 15 * fresh;
            const jy = (hash01(tick * 19 + i * 11 + s * 5) - 0.5) * 18 * fresh;
            const len = 8 + hash01(tick + s * 17) * 12;
            ctx.beginPath();
            ctx.moveTo(cursorX + cw * 0.5 + jx, textY - 12 + jy);
            ctx.lineTo(cursorX + cw * 0.5 + jx + (s - 1) * 7, textY - 12 + jy - len);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = smoothstep(clamp(age / 0.05, 0, 1)) * textFadeOut;
        ctx.fillStyle =
          fresh > 0.45 && layers.typingSpark
            ? lerpColor('#F8FAFC', layers.forgePalette ? '#FEF08A' : '#BAE6FD', fresh * 0.65)
            : '#F8FAFC';
        ctx.fillText(ch, cursorX, textY);
        ctx.restore();
        activeTipX = cursorX + cw;
      }
      cursorX += cw;
    }
  }
  ctx.restore();

  // Dancing Tactical Reticle Spark diving into the orbiting LC79 Pill
  const pillCX = Math.min(566, Math.max(496, startX + totalTextW + 80));
  const pillCY = 638;

  if (t >= 1.62 && t <= 2.59 && layers.typingSpark) {
    let sx = activeTipX + 4;
    let sy = textY - 38;
    let sr = 9;
    let sAlpha = 1;
    if (t < 2.22) {
      sy = textY - 38 + Math.sin(t * 28) * 3;
      sr = 8.5 + Math.sin(t * 35) * 1.4;
      sAlpha = smoothstep(invLerp(1.62, 1.72, t));
    } else if (t < 2.48) {
      const u = easeOutCubic(invLerp(2.22, 2.48, t));
      sx = lerp(activeTipX + 4, pillCX - 22, u);
      sy = lerp(textY - 38, 560, u);
      sr = lerp(9, 12.5, u);
    } else {
      const u = easeInExpo(invLerp(2.48, 2.58, t));
      sx = lerp(pillCX - 22, pillCX, u);
      sy = lerp(560, pillCY, u);
      sr = lerp(12.5, 10, u);
      sAlpha = 1 - invLerp(2.55, 2.59, t);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(sAlpha, 0, 1);
    if (layers.outerBloom) {
      const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, sr * 3.8);
      halo.addColorStop(0, 'rgba(255,250,235,0.98)');
      halo.addColorStop(0.35, layers.forgePalette ? 'rgba(255,115,36,0.82)' : 'rgba(56,189,248,0.72)');
      halo.addColorStop(1, 'rgba(255,90,31,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, sr * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    drawTacticalSpark(ctx, sx, sy, sr, t * 2.1, '#FFFFFF');
    ctx.restore();
  }

  // Orbiting LC79 Selector Pill (2.55s–4.18s)
  if (t >= 2.55 && t <= 4.18) {
    const popT = invLerp(2.55, 2.78, t);
    const pillScale = t < 2.78 ? easeOutBack(popT) : 1.0;
    const pillExitAlpha = 1 - smoothstep(invLerp(4.06, 4.18, t));
    const pillW = 108;
    const pillH = 44;
    const pillR = 22;
    const orbitAngle = (t - 2.55) * 4.4;

    ctx.save();
    ctx.translate(pillCX, pillCY);
    ctx.scale(pillScale, pillScale);
    ctx.globalAlpha = pillExitAlpha;

    if (t < 3.08 && layers.typingSpark) {
      const impU = invLerp(2.56, 3.05, t);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = layers.forgePalette ? `rgba(255,154,68,${(1 - impU) * 0.65})` : `rgba(96,185,255,${(1 - impU) * 0.55})`;
      ctx.lineWidth = 1.5;
      traceRoundedRect(ctx, -pillW / 2 - impU * 14, -pillH / 2 - impU * 14, pillW + impU * 28, pillH + impU * 28, pillR + impU * 14);
      ctx.stroke();

      for (let m = 0; m < 10; m++) {
        const ang = -0.95 + (m - 5) * 0.25 + hash01(m * 11) * 0.15;
        const dist = 26 + impU * (30 + hash01(m * 23) * 28);
        ctx.fillStyle = m % 2 === 0 ? `rgba(254,240,138,${1 - impU})` : `rgba(255,95,40,${1 - impU})`;
        ctx.fillRect(Math.cos(ang) * dist * 1.45 - 1.3, Math.sin(ang) * dist - 1.3, 2.6, 2.6);
      }
      ctx.restore();
    }

    const makePillConic = (a = 1) => {
      const grad = ctx.createConicGradient(orbitAngle, 0, 0);
      if (layers.forgePalette) {
        grad.addColorStop(0.0, `rgba(255, 82, 24, ${a})`);
        grad.addColorStop(0.18, `rgba(250, 204, 21, ${a})`);
        grad.addColorStop(0.34, `rgba(18, 16, 24, ${0.25 * a})`);
        grad.addColorStop(0.5, `rgba(56, 189, 248, ${a})`);
        grad.addColorStop(0.66, `rgba(224, 242, 254, ${a})`);
        grad.addColorStop(0.84, `rgba(18, 16, 24, ${0.25 * a})`);
        grad.addColorStop(1.0, `rgba(255, 82, 24, ${a})`);
      } else {
        grad.addColorStop(0.0, `rgba(255, 28, 48, ${a})`);
        grad.addColorStop(0.18, `rgba(255, 78, 88, ${a})`);
        grad.addColorStop(0.34, `rgba(16, 14, 28, ${0.25 * a})`);
        grad.addColorStop(0.5, `rgba(29, 98, 255, ${a})`);
        grad.addColorStop(0.66, `rgba(56, 189, 248, ${a})`);
        grad.addColorStop(0.84, `rgba(16, 14, 28, ${0.25 * a})`);
        grad.addColorStop(1.0, `rgba(255, 28, 48, ${a})`);
      }
      return grad;
    };

    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(16px)';
      ctx.strokeStyle = makePillConic(0.95);
      ctx.lineWidth = 14;
      traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
      ctx.stroke();

      ctx.filter = 'blur(5px)';
      ctx.strokeStyle = makePillConic(1.0);
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#040407';
    traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
    ctx.fill();

    ctx.strokeStyle = makePillConic(1.0);
    ctx.lineWidth = 2.1;
    traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
    ctx.stroke();

    // Crisp glowing "LC79" emblem inside the pill
    ctx.font = `800 17px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LC79', 0, 1);

    ctx.restore();
  }

  ctx.restore();
}

function renderAct4PromptBox(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: OffroadLayerFlags,
  copy: OffroadCustomCopy,
  aspectMode: AspectMode
) {
  if (t < 4.14) return;

  if (aspectMode === '9:16' && t >= 4.55) {
    const bandAlpha = smoothstep(invLerp(4.55, 5.4, t));
    const shift = (t - 4.55) * 0.4;
    ctx.save();
    ctx.globalAlpha = bandAlpha * 0.72;
    const topGrad = ctx.createLinearGradient(0, 0, STAGE_W, 335);
    if (layers.forgePalette) {
      topGrad.addColorStop(0, `rgba(92, 32, 12, ${0.44 + 0.1 * Math.sin(shift)})`);
      topGrad.addColorStop(0.5, `rgba(54, 34, 16, ${0.38 + 0.08 * Math.cos(shift)})`);
      topGrad.addColorStop(1, `rgba(18, 42, 74, ${0.42 + 0.08 * Math.sin(shift + 1)})`);
    } else {
      topGrad.addColorStop(0, `rgba(18, 24, 68, ${0.42 + 0.12 * Math.sin(shift)})`);
      topGrad.addColorStop(0.5, `rgba(48, 16, 78, ${0.46 + 0.1 * Math.cos(shift)})`);
      topGrad.addColorStop(1, `rgba(16, 36, 98, ${0.44 + 0.1 * Math.sin(shift + 1)})`);
    }
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, STAGE_W, 335);

    const topFade = ctx.createLinearGradient(0, 0, 0, 335);
    topFade.addColorStop(0, 'rgba(0,0,0,0.88)');
    topFade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, STAGE_W, 335);

    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 945, STAGE_W, STAGE_H - 945);
    const botFade = ctx.createLinearGradient(0, 945, 0, STAGE_H);
    botFade.addColorStop(0, 'rgba(0,0,0,0)');
    botFade.addColorStop(1, 'rgba(0,0,0,0.92)');
    ctx.fillStyle = botFade;
    ctx.fillRect(0, 945, STAGE_W, STAGE_H - 945);

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 335, STAGE_W, 610);
    ctx.restore();
  }

  let zoom = 1.0;
  let focusX = BOX_CX;
  let focusY = BOX_CY;
  let camRot = 0;

  if (layers.cameraMotion) {
    if (t < 4.46) {
      const u = smoothstep(invLerp(4.15, 4.46, t));
      zoom = lerp(2.38, 2.08, u);
      focusX = lerp(128, 178, u);
      focusY = lerp(698, 594, u);
      camRot = lerp(0.012, 0.004, u);
    } else if (t < 5.48) {
      const u = easeOutQuart(invLerp(4.46, 5.48, t));
      zoom = lerp(2.08, 1.0, u);
      focusX = lerp(178, BOX_CX, u);
      focusY = lerp(594, BOX_CY, u);
      camRot = lerp(0.004, 0, u);
    } else {
      zoom = 1.0 + Math.sin((t - 5.48) * 1.5) * 0.006;
    }
  }

  ctx.save();
  if (aspectMode === '9:16') {
    ctx.beginPath();
    ctx.rect(0, 335, STAGE_W, 610);
    ctx.clip();
  }

  ctx.translate(STAGE_W / 2, STAGE_H / 2);
  ctx.rotate(camRot);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);

  const auraAlpha = smoothstep(invLerp(4.65, 5.42, t));
  const auraTheta = 1.45 + (t - 5.1) * 0.62;

  if (auraAlpha > 0.002 && layers.outerBloom) {
    const { canvas: gCanvas, ctx: gCtx } = getOffGlow();
    gCtx.setTransform(1, 0, 0, 1, 0, 0);
    gCtx.clearRect(0, 0, gCanvas.width, gCanvas.height);

    const buildAura = (targetCtx: CanvasRenderingContext2D, alpha: number, bright = false) => {
      const grad = targetCtx.createConicGradient(auraTheta, BOX_CX, BOX_CY);
      if (layers.forgePalette) {
        if (bright) {
          grad.addColorStop(0.0, `rgba(254, 240, 138, ${alpha})`);
          grad.addColorStop(0.2, `rgba(255, 138, 60, ${alpha})`);
          grad.addColorStop(0.42, `rgba(239, 68, 68, ${alpha})`);
          grad.addColorStop(0.62, `rgba(56, 189, 248, ${alpha})`);
          grad.addColorStop(0.82, `rgba(251, 191, 36, ${alpha})`);
          grad.addColorStop(1.0, `rgba(254, 240, 138, ${alpha})`);
        } else {
          grad.addColorStop(0.0, `rgba(250, 204, 21, ${alpha})`);
          grad.addColorStop(0.2, `rgba(255, 90, 31, ${alpha})`);
          grad.addColorStop(0.42, `rgba(220, 38, 38, ${alpha})`);
          grad.addColorStop(0.62, `rgba(37, 99, 235, ${alpha})`);
          grad.addColorStop(0.82, `rgba(245, 158, 11, ${alpha})`);
          grad.addColorStop(1.0, `rgba(250, 204, 21, ${alpha})`);
        }
      } else {
        grad.addColorStop(0.0, `rgba(250, 204, 21, ${alpha})`);
        grad.addColorStop(0.16, `rgba(56, 189, 248, ${alpha})`);
        grad.addColorStop(0.36, `rgba(37, 99, 235, ${alpha})`);
        grad.addColorStop(0.56, `rgba(147, 51, 234, ${alpha})`);
        grad.addColorStop(0.74, `rgba(217, 70, 239, ${alpha})`);
        grad.addColorStop(0.9, `rgba(249, 115, 22, ${alpha})`);
        grad.addColorStop(1.0, `rgba(250, 204, 21, ${alpha})`);
      }
      return grad;
    };

    gCtx.save();
    gCtx.scale(GLOW_SCALE, GLOW_SCALE);
    gCtx.filter = 'blur(27px)';
    gCtx.strokeStyle = layers.forgePalette
      ? `rgba(234, 88, 12, ${0.78 * auraAlpha})`
      : `rgba(29, 78, 216, ${0.82 * auraAlpha})`;
    gCtx.lineWidth = 74;
    traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    gCtx.stroke();

    gCtx.globalCompositeOperation = 'lighter';
    gCtx.filter = 'blur(19px)';
    gCtx.strokeStyle = buildAura(gCtx, 0.78 * auraAlpha, false);
    gCtx.lineWidth = 42;
    traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    gCtx.stroke();

    gCtx.filter = 'blur(7px)';
    gCtx.strokeStyle = buildAura(gCtx, 0.96 * auraAlpha, true);
    gCtx.lineWidth = 14;
    traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    gCtx.stroke();
    gCtx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(gCanvas, 0, 0, STAGE_W, STAGE_H);
    ctx.restore();
  }

  ctx.fillStyle = '#030305';
  traceRoundedRect(ctx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
  ctx.fill();

  // Macro corner perimeter light trace (4.15s–5.32s)
  if (t >= 4.15 && t <= 5.35) {
    const traceProg = invLerp(4.15, 5.2, t);
    const traceFadeOut = 1 - smoothstep(invLerp(4.85, 5.32, t));
    const sHead = lerp(0.02, 1.08, easeOutCubic(traceProg));
    const sTail = Math.max(0, sHead - lerp(0.14, 0.55, traceProg));
    const pTail = samplePerimeter(sTail);
    const pHead = samplePerimeter(Math.min(1, sHead));

    const sweepGrad = ctx.createLinearGradient(pTail.x, pTail.y, pHead.x, pHead.y);
    if (layers.forgePalette) {
      sweepGrad.addColorStop(0, 'rgba(234,88,12,0)');
      sweepGrad.addColorStop(0.4, `rgba(255,107,38,${0.9 * traceFadeOut})`);
      sweepGrad.addColorStop(0.84, `rgba(255,248,220,${traceFadeOut})`);
      sweepGrad.addColorStop(1, `rgba(250,204,21,${0.95 * traceFadeOut})`);
    } else {
      sweepGrad.addColorStop(0, 'rgba(217,70,239,0)');
      sweepGrad.addColorStop(0.4, `rgba(240,171,252,${0.9 * traceFadeOut})`);
      sweepGrad.addColorStop(0.84, `rgba(255,245,255,${traceFadeOut})`);
      sweepGrad.addColorStop(1, `rgba(255,138,101,${0.95 * traceFadeOut})`);
    }

    ctx.save();
    ctx.lineCap = 'round';
    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(20px)';
      ctx.strokeStyle = sweepGrad;
      ctx.lineWidth = 20;
      drawPerimeterSubpath(ctx, sTail, Math.min(1, sHead), 84);
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = sweepGrad;
    ctx.lineWidth = 2.8;
    drawPerimeterSubpath(ctx, sTail, Math.min(1, sHead), 84);
    ctx.stroke();
    ctx.restore();
  }

  // Crisp glowing perimeter rim
  if (auraAlpha > 0.005) {
    const rimGrad = ctx.createConicGradient(auraTheta, BOX_CX, BOX_CY);
    if (layers.forgePalette) {
      rimGrad.addColorStop(0.0, `rgba(254, 249, 195, ${auraAlpha})`);
      rimGrad.addColorStop(0.22, `rgba(255, 162, 92, ${auraAlpha})`);
      rimGrad.addColorStop(0.45, `rgba(252, 165, 165, ${0.9 * auraAlpha})`);
      rimGrad.addColorStop(0.65, `rgba(186, 230, 253, ${auraAlpha})`);
      rimGrad.addColorStop(0.85, `rgba(253, 224, 71, ${auraAlpha})`);
      rimGrad.addColorStop(1.0, `rgba(254, 249, 195, ${auraAlpha})`);
    } else {
      rimGrad.addColorStop(0.0, `rgba(254, 249, 195, ${auraAlpha})`);
      rimGrad.addColorStop(0.25, `rgba(147, 197, 253, ${auraAlpha})`);
      rimGrad.addColorStop(0.55, `rgba(216, 180, 254, ${auraAlpha})`);
      rimGrad.addColorStop(0.8, `rgba(254, 215, 170, ${auraAlpha})`);
      rimGrad.addColorStop(1.0, `rgba(254, 249, 195, ${auraAlpha})`);
    }
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 2.4;
    traceRoundedRect(ctx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    ctx.stroke();
  }

  // Subtle official AOR monogram badge in top-left of configurator card
  if (layers.uiChrome && logoMarkWhite && t >= 4.9) {
    const badgeA = smoothstep(invLerp(4.9, 5.4, t)) * 0.52;
    ctx.save();
    ctx.globalAlpha = badgeA;
    const mw = 54;
    const mh = mw * (logoMarkWhite.height / logoMarkWhite.width);
    ctx.drawImage(logoMarkWhite, BOX_X + 34, BOX_Y + 26, mw, mh);
    ctx.restore();
  }

  // Custom LC79 Double Cab & Extreme LDX-GEN2 Configurator Chrome + Circular Send (↑) Button
  const sendX = BOX_X + BOX_W - 46;
  const chromeY = BOX_Y + BOX_H - 58;
  const pillH = 34;
  const sendY = chromeY + pillH / 2;
  const clickPress = progress(t, 7.24, 7.43);

  if (layers.uiChrome && t >= 4.82) {
    const p1A = smoothstep(invLerp(4.82, 5.18, t));
    const p2A = smoothstep(invLerp(5.16, 5.56, t));
    const sendA = smoothstep(invLerp(5.54, 5.9, t));

    if (p1A > 0.005) {
      ctx.save();
      ctx.globalAlpha = p1A;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.25;
      traceRoundedRect(ctx, BOX_X + 34, chromeY, 138, pillH, pillH / 2);
      ctx.stroke();
      ctx.font = `600 12.5px ${FONT_DISPLAY}`;
      ctx.fillStyle = 'rgba(255,255,255,0.84)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LC79 Double Cab', BOX_X + 34 + 69, sendY + 0.5);
      ctx.restore();
    }

    if (p2A > 0.005) {
      ctx.save();
      ctx.globalAlpha = p2A;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.25;
      traceRoundedRect(ctx, BOX_X + 184, chromeY, 120, pillH, pillH / 2);
      ctx.stroke();
      ctx.font = `600 12.5px ${FONT_DISPLAY}`;
      ctx.fillStyle = 'rgba(255,255,255,0.84)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LDX-GEN2 ▾', BOX_X + 184 + 60, sendY + 0.5);
      ctx.restore();
    }

    if (sendA > 0.005) {
      ctx.save();
      ctx.globalAlpha = sendA;
      const btnScale = clickPress > 0 ? 1 - Math.sin(clickPress * Math.PI) * 0.18 : 1;
      ctx.translate(sendX, sendY);
      ctx.scale(btnScale, btnScale);

      // Expanding launch shockwave ring on Send click
      if (clickPress > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = layers.forgePalette
          ? `rgba(255, 138, 48, ${(1 - clickPress) * 0.95})`
          : `rgba(56, 189, 248, ${(1 - clickPress) * 0.95})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 17 + clickPress * 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Crisp circular Send button (solid chalk white -> flashes forge amber on press!)
      const pressed = clickPress > 0.06;
      ctx.fillStyle = pressed
        ? layers.forgePalette
          ? '#FF5A1F'
          : '#3B82F6'
        : '#F4F3EF';
      ctx.beginPath();
      ctx.arc(0, 0, 17.5, 0, Math.PI * 2);
      ctx.fill();

      // Clean upward Send arrow (↑) inside the button
      ctx.strokeStyle = pressed ? '#FFFFFF' : '#0B0B0E';
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 6.5);
      ctx.lineTo(0, -6.5);
      ctx.moveTo(-5.2, -1.5);
      ctx.lineTo(0, -6.8);
      ctx.lineTo(5.2, -1.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  // "Absolute Offroad" Kinetic Typing with Tactical Reticle Spark
  const brandPhrase = copy.brandName.trim() || 'Absolute Offroad';
  const pTypeStart = 4.94;
  const pTypeEnd = 5.95;

  ctx.save();
  ctx.font = `600 28px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const promptW = ctx.measureText(brandPhrase).width;
  const promptStartX = BOX_CX - promptW / 2;
  const promptY = BOX_CY - 8;
  let sparkX = promptStartX;
  const pCharDur = (pTypeEnd - pTypeStart) / Math.max(1, brandPhrase.length);

  if (t >= pTypeStart) {
    let cx = promptStartX;
    for (let i = 0; i < brandPhrase.length; i++) {
      const ch = brandPhrase[i];
      const appear = pTypeStart + i * pCharDur;
      const cw = ctx.measureText(ch).width;
      if (t >= appear) {
        const age = t - appear;
        const fresh = 1 - clamp(age / 0.15, 0, 1);
        if (fresh > 0 && layers.typingSpark && ch.trim() !== '') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = layers.forgePalette ? '#FDE047' : '#67E8F9';
          ctx.shadowColor = layers.forgePalette ? '#FF5A1F' : '#06B6D4';
          ctx.shadowBlur = 16 * fresh;
          ctx.globalAlpha = fresh;
          ctx.fillText(ch, cx, promptY);
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = smoothstep(clamp(age / 0.045, 0, 1));
        ctx.fillStyle =
          fresh > 0.4 && layers.typingSpark
            ? lerpColor('#FFFFFF', layers.forgePalette ? '#FEF08A' : '#CFFAFE', fresh * 0.65)
            : '#FFFFFF';
        ctx.fillText(ch, cx, promptY);
        ctx.restore();
        sparkX = cx + cw;
      }
      cx += cw;
    }

    if (layers.typingSpark && t <= 6.2) {
      const sAlpha = smoothstep(invLerp(4.94, 5.02, t)) * (1 - smoothstep(invLerp(5.95, 6.18, t)));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = sAlpha;
      const flare = ctx.createRadialGradient(sparkX, promptY, 1, sparkX, promptY, 30);
      flare.addColorStop(0, 'rgba(255,253,240,1)');
      flare.addColorStop(0.32, layers.forgePalette ? 'rgba(255,115,36,0.88)' : 'rgba(34,211,238,0.85)');
      flare.addColorStop(1, 'rgba(255,90,31,0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(sparkX, promptY, 30, 0, Math.PI * 2);
      ctx.fill();
      drawTacticalSpark(ctx, sparkX, promptY, 9.5 + Math.sin(t * 32) * 1.4, t * 2.2, '#FFFFFF');
      ctx.restore();
    }
  }
  ctx.restore();

  // Hollow Wireframe Cursor gliding smoothly across the box and clicking "+" at 7.26s
  if (t >= 4.74) {
    const cAlpha = smoothstep(invLerp(4.74, 4.95, t));
    let curX = 240;
    let curY = 668;
    let curRot = -0.22;

    if (t < 5.05) {
      const u = easeOutCubic(invLerp(4.74, 5.05, t));
      curX = lerp(230, 290, u);
      curY = lerp(672, 660, u);
    } else if (t < 6.1) {
      const u = easeInOutCubic(invLerp(5.05, 6.1, t));
      curX = lerp(290, 495, u);
      curY = lerp(660, 668, u) + Math.sin(u * Math.PI) * 8;
      curRot = lerp(-0.22, -0.14, u);
    } else {
      const u = easeInOutCubic(invLerp(6.1, 7.24, t));
      curX = lerp(495, sendX - 1, u);
      curY = lerp(668, sendY + 1, u);
      curRot = lerp(-0.14, -0.05, u);
    }

    ctx.save();
    ctx.globalAlpha = cAlpha;
    ctx.translate(curX, curY);
    ctx.rotate(curRot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 22);
    ctx.lineTo(6.6, 16.2);
    ctx.lineTo(15, 17);
    ctx.closePath();
    ctx.fillStyle = '#030305';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 1.65;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function renderAestheticPhaseToCanvas(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  t: number,
  layers: OffroadLayerFlags,
  copy: OffroadCustomCopy,
  aspectMode: AspectMode
) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  if (aspectMode === '9:16') {
    const scale = Math.min(canvasWidth / STAGE_W, canvasHeight / STAGE_H);
    const ox = (canvasWidth - STAGE_W * scale) / 2;
    const oy = (canvasHeight - STAGE_H * scale) / 2;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
  } else {
    const cropW = 720;
    const cropH = 405;
    const scale = Math.min(canvasWidth / cropW, canvasHeight / cropH);
    const ox = (canvasWidth - cropW * scale) / 2;
    const oy = (canvasHeight - cropH * scale) / 2;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.translate(0, -(STAGE_H - cropH) / 2);
  }

  renderAct1HubCompass(ctx, t, layers);
  renderAct2And3(ctx, t, layers, copy);
  renderAct4PromptBox(ctx, t, layers, copy, aspectMode);
  ctx.restore();
}

// ============================================================================
// PART B (7.45s–22.45s): BOESMAN × EXTREME LDX-GEN2 6-SHOT SPLIT REEL
// Plain Editorial Typography Cards -> Physical H/V Split -> 100% Pure Still Photos
// ============================================================================

/**
 * Draws tight-tracked Swiss/grotesk display text using manual glyph spacing
 * so Canvas 2D matches After Effects / Helvetica Neue optical tracking.
 */
function drawTrackedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  trackingPx: number
) {
  if (!text) return;
  let totalW = 0;
  const widths: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const cw = ctx.measureText(text[i]).width;
    widths.push(cw);
    totalW += cw + (i < text.length - 1 ? trackingPx : 0);
  }
  let x = cx - totalW * 0.5;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], x, cy);
    x += widths[i] + trackingPx;
  }
}

function measureTrackedWidth(ctx: CanvasRenderingContext2D, text: string, trackingPx: number): number {
  if (!text) return 0;
  let totalW = 0;
  for (let i = 0; i < text.length; i++) {
    totalW += ctx.measureText(text[i]).width + (i < text.length - 1 ? trackingPx : 0);
  }
  return totalW;
}

/**
 * Clean editorial line stacker so multi-word titles (e.g. "EXTREME LDX-GEN2",
 * "LASER CUT CNC", "WINCH & RECOVERY") stack into balanced bold typography
 * on both 9:16 portrait reels and 16:9 widescreen cinema.
 */
function buildEditorialLines(rawTitle: string, isPortrait: boolean): string[] {
  const clean = (rawTitle.trim() || 'BOESMAN').toUpperCase();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [clean];
  if (!isPortrait && clean.length <= 13) return [clean];
  if (words.length === 2) return [words[0], words[1]];
  if (words.length === 3 && words[1] === '&') {
    return [`${words[0]} &`, words[2]];
  }
  if (words.length === 3) {
    return [`${words[0]} ${words[1]}`, words[2]];
  }
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

/**
 * Plain high-contrast editorial title card:
 * - Light card: warm architectural chalk (#F4F3EF) with deep obsidian ink (#0B0B0E)
 * - Dark card: matte obsidian (#0A0A0D) with crisp studio chalk ink (#F4F3EF)
 */
function drawEditorialTitleCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  beat: OffroadShowcaseBeat,
  title: string,
  spec: string,
  cardT: number,
  layers: OffroadLayerFlags
) {
  const unit = Math.min(w, h);
  const isPortrait = h > w;
  const isDark = beat.cardTheme === 'dark';

  const bgColor = isDark ? '#0A0A0D' : '#F4F3EF';
  const inkColor = isDark ? '#F4F3EF' : '#0B0B0E';
  const mutedColor = isDark ? '#A1A1AA' : '#3F3F46';

  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  const lines = buildEditorialLines(title, isPortrait);
  const maxAllowedW = w * 0.84;

  // Pick bold editorial display font size and auto-fit cleanly inside generous margins
  let baseFs = isPortrait
    ? lines.length > 1
      ? w * 0.195
      : w * 0.18
    : lines.length > 1
    ? h * 0.24
    : h * 0.25;

  ctx.font = `800 ${baseFs}px ${FONT_DISPLAY}`;
  let tracking = -baseFs * 0.032;
  let widest = 0;
  for (const line of lines) {
    widest = Math.max(widest, measureTrackedWidth(ctx, line, tracking));
  }
  if (widest > maxAllowedW && widest > 0) {
    baseFs = baseFs * (maxAllowedW / widest);
    tracking = -baseFs * 0.032;
  }

  const lineH = baseFs * 0.94;
  const totalBlockH = lineH * lines.length;
  const blockCenterY = h * 0.5;
  const firstLineCenterY = blockCenterY - totalBlockH * 0.5 + lineH * 0.5;

  const enterP = easeOutExpo(progress(cardT, 0.08, 0.5));
  const settleScale = layers.cameraMotion ? lerp(1.045, 1.0, enterP) : 1;

  // Quiet architectural kicker well above headline (e.g., "LC79 DOUBLE CAB", "ONCA 4×4 · 70 SERIES")
  const kickA = smoothstep(progress(cardT, 0.12, 0.42));
  const kickFs = Math.max(11, unit * 0.02);
  ctx.save();
  ctx.globalAlpha = kickA * (isDark ? 0.6 : 0.5);
  ctx.font = `600 ${kickFs}px ${FONT_MONO}`;
  ctx.fillStyle = mutedColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTrackedCenteredText(
    ctx,
    beat.kicker.toUpperCase(),
    w * 0.5,
    firstLineCenterY - lineH * 0.5 - unit * 0.068,
    kickFs * 0.14
  );
  ctx.restore();

  // Main tight-tracked display headline emerging cleanly from per-line baseline clip masks
  ctx.save();
  ctx.translate(w * 0.5, blockCenterY);
  ctx.scale(settleScale, settleScale);
  ctx.translate(-w * 0.5, -blockCenterY);
  ctx.font = `800 ${baseFs}px ${FONT_DISPLAY}`;
  ctx.fillStyle = inkColor;

  for (let li = 0; li < lines.length; li++) {
    const lineDelay = li * 0.06;
    const lp = easeOutExpo(progress(cardT, 0.08 + lineDelay, 0.48 + lineDelay));
    const cy = firstLineCenterY + li * lineH;
    const clipTop = cy - lineH * 0.58;
    const clipH = lineH * 1.16;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, clipTop, w, clipH);
    ctx.clip();
    ctx.globalAlpha = clamp(lp * 1.4, 0, 1);
    const yOffset = (1 - lp) * lineH * 0.92;
    drawTrackedCenteredText(ctx, lines[li], w * 0.5, cy + yOffset, tracking);
    ctx.restore();
  }
  ctx.restore();

  // Optional clean understated subtitle below (ONLY on plain title card, never on photos!)
  const cleanSpec = spec.trim();
  if (cleanSpec.length > 0) {
    const sp = easeOutCubic(progress(cardT, 0.24, 0.58));
    let specFs = Math.max(12.5, Math.min(unit * 0.026, w * 0.034));
    ctx.font = `500 ${specFs}px ${FONT_DISPLAY}`;
    const specW = ctx.measureText(cleanSpec).width;
    if (specW > w * 0.84 && specW > 0) {
      specFs = specFs * ((w * 0.84) / specW);
    }
    const specY = firstLineCenterY + (lines.length - 1) * lineH + lineH * 0.5 + unit * 0.065;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, specY - specFs * 0.95, w, specFs * 2.0);
    ctx.clip();
    ctx.globalAlpha = sp * (isDark ? 0.68 : 0.62);
    ctx.font = `500 ${specFs}px ${FONT_DISPLAY}`;
    ctx.fillStyle = mutedColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanSpec, w * 0.5, specY + (1 - sp) * specFs * 1.1);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renders 100% PURE, UNOBSTRUCTED full-bleed still photography with tailored cinema
 * dolly / slider camera motion so still phone shots look like filmed commercial B-roll!
 * Zero text, zero scrims, zero progress bars, zero watermarks on any photo.
 */
function drawPureBuildImage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  beat: OffroadShowcaseBeat,
  photoT: number,
  photoTotalDur: number,
  layers: OffroadLayerFlags,
  photo: HTMLImageElement | null
) {
  ctx.save();
  ctx.fillStyle = '#0B0B0D';
  ctx.fillRect(0, 0, w, h);

  const driftFrac = clamp(photoT / Math.max(0.1, photoTotalDur), 0, 1);
  const smoothFrac = easeOutCubic(driftFrac);

  let zoom = 1.0;
  let panX = 0;
  let panY = 0;

  if (layers.cameraMotion) {
    if (beat.cameraMove === 'pull-out') {
      zoom = lerp(1.095, 1.0, smoothFrac);
    } else if (beat.cameraMove === 'push-in') {
      zoom = lerp(1.0, 1.08, smoothFrac);
    } else if (beat.cameraMove === 'pan-right') {
      zoom = 1.085;
      panX = lerp(-w * 0.028, w * 0.028, smoothFrac);
    } else {
      zoom = 1.085;
      panX = lerp(w * 0.028, -w * 0.028, smoothFrac);
    }
  }

  if (photo && photo.complete && photo.naturalWidth > 0) {
    const iw = photo.naturalWidth || photo.width;
    const ih = photo.naturalHeight || photo.height;
    const coverScale = Math.max(w / iw, h / ih) * zoom;
    const dw = iw * coverScale;
    const dh = ih * coverScale;
    const dx = (w - dw) * 0.5 + panX;
    const dy = (h - dh) * 0.5 + panY;
    ctx.drawImage(photo, dx, dy, dw, dh);
    ctx.restore();
    return;
  }

  // Ultra-clean minimal dark studio storyboard plate (shown before real phone photo is uploaded)
  const unit = Math.min(w, h);
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, unit * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  bg.addColorStop(0, '#1B1B1F');
  bg.addColorStop(0.65, '#111114');
  bg.addColorStop(1, '#09090B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (layers.blueprintPlates) {
    ctx.save();
    ctx.translate(w * 0.5 + panX * 0.45, h * 0.5 + panY * 0.45);
    ctx.scale(zoom, zoom);
    ctx.translate(-w * 0.5, -h * 0.5);

    // Subtle monochrome viewfinder corner ticks
    const mX = w * 0.1;
    const mY = h * 0.1;
    const tick = Math.max(14, unit * 0.032);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(mX, mY + tick);
    ctx.lineTo(mX, mY);
    ctx.lineTo(mX + tick, mY);
    ctx.moveTo(w - mX - tick, mY);
    ctx.lineTo(w - mX, mY);
    ctx.lineTo(w - mX, mY + tick);
    ctx.moveTo(mX, h - mY - tick);
    ctx.lineTo(mX, h - mY);
    ctx.lineTo(mX + tick, h - mY);
    ctx.moveTo(w - mX - tick, h - mY);
    ctx.lineTo(w - mX, h - mY);
    ctx.lineTo(w - mX, h - mY - tick);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.max(11, unit * 0.02)}px ${FONT_MONO}`;
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.fillText(`SHOT 0${beat.index + 1} · ${beat.shotLabel.toUpperCase()}`, w * 0.5, h * 0.48);

    // Fit shot hint cleanly inside 80% width
    let hintFs = Math.max(11.5, unit * 0.022);
    ctx.font = `400 ${hintFs}px ${FONT_DISPLAY}`;
    const hintW = ctx.measureText(beat.shotHint).width;
    if (hintW > w * 0.78 && hintW > 0) {
      hintFs = hintFs * ((w * 0.78) / hintW);
      ctx.font = `400 ${hintFs}px ${FONT_DISPLAY}`;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillText(beat.shotHint, w * 0.5, h * 0.525);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Physical center-split reveal (supports BOTH Horizontal top/bottom & Vertical left/right splits!):
 * Draws the pure unobstructed photo underneath, then slices the editorial typography card
 * straight through the letters and slides the two halves apart with soft cast shadows.
 */
function renderCardSplitOpen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  splitP: number,
  direction: 'horizontal' | 'vertical',
  drawUnderImage: (c: CanvasRenderingContext2D) => void,
  drawTopCard: (c: CanvasRenderingContext2D) => void,
  enableSplit: boolean
) {
  if (!enableSplit) {
    if (splitP < 0.5) drawTopCard(ctx);
    else drawUnderImage(ctx);
    return;
  }

  const eased = easeInOutCubic(clamp(splitP, 0, 1));
  if (eased <= 0.001) {
    drawTopCard(ctx);
    return;
  }
  if (eased >= 0.999) {
    drawUnderImage(ctx);
    return;
  }

  // 1. Draw the 100% pure unobstructed photo underneath
  drawUnderImage(ctx);

  // 2. Render top card into offscreen buffer so it splits cleanly right through the typography
  slitBufA = ensureBuf(slitBufA, w, h);
  const ctxA = slitBufA.getContext('2d');
  if (!ctxA) return;
  ctxA.clearRect(0, 0, w, h);
  drawTopCard(ctxA);

  const shadowA = 0.36 * (1 - eased * 0.48);

  if (direction === 'horizontal') {
    const halfH = h * 0.5;
    const openDist = eased * (halfH + 4);
    const topEdgeY = halfH - openDist;
    const botEdgeY = halfH + openDist;
    const shadowH = Math.max(16, h * 0.026);

    if (topEdgeY > 0) {
      const topSh = ctx.createLinearGradient(0, topEdgeY, 0, topEdgeY + shadowH);
      topSh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
      topSh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topSh;
      ctx.fillRect(0, topEdgeY, w, shadowH);
    }
    if (botEdgeY < h) {
      const botSh = ctx.createLinearGradient(0, botEdgeY, 0, botEdgeY - shadowH);
      botSh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
      botSh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = botSh;
      ctx.fillRect(0, botEdgeY - shadowH, w, shadowH);
    }

    if (topEdgeY > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, topEdgeY);
      ctx.clip();
      ctx.drawImage(slitBufA, 0, -openDist);
      ctx.restore();
    }
    if (botEdgeY < h) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, botEdgeY, w, h - botEdgeY);
      ctx.clip();
      ctx.drawImage(slitBufA, 0, openDist);
      ctx.restore();
    }
  } else {
    // Vertical split: left half slides LEFT, right half slides RIGHT!
    const halfW = w * 0.5;
    const openDist = eased * (halfW + 4);
    const leftEdgeX = halfW - openDist;
    const rightEdgeX = halfW + openDist;
    const shadowW = Math.max(16, w * 0.032);

    if (leftEdgeX > 0) {
      const lSh = ctx.createLinearGradient(leftEdgeX, 0, leftEdgeX + shadowW, 0);
      lSh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
      lSh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lSh;
      ctx.fillRect(leftEdgeX, 0, shadowW, h);
    }
    if (rightEdgeX < w) {
      const rSh = ctx.createLinearGradient(rightEdgeX, 0, rightEdgeX - shadowW, 0);
      rSh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
      rSh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rSh;
      ctx.fillRect(rightEdgeX - shadowW, 0, shadowW, h);
    }

    if (leftEdgeX > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, leftEdgeX, h);
      ctx.clip();
      ctx.drawImage(slitBufA, -openDist, 0);
      ctx.restore();
    }
    if (rightEdgeX < w) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rightEdgeX, 0, w - rightEdgeX, h);
      ctx.clip();
      ctx.drawImage(slitBufA, openDist, 0);
      ctx.restore();
    }
  }
}

/**
 * Clean editorial shutters closing smoothly over the previous photo to form
 * the seamless light or dark background for the next typography card.
 */
function renderCardShutterClose(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  closeP: number,
  direction: 'horizontal' | 'vertical',
  theme: 'light' | 'dark',
  drawPrevPhoto: (c: CanvasRenderingContext2D) => void,
  enableSplit: boolean
) {
  const panelColor = theme === 'dark' ? '#0A0A0D' : '#F4F3EF';

  if (!enableSplit) {
    if (closeP < 0.5) drawPrevPhoto(ctx);
    else {
      ctx.fillStyle = panelColor;
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  const eased = easeOutCubic(clamp(closeP, 0, 1));
  drawPrevPhoto(ctx);
  const shadowA = 0.28 * (1 - eased * 0.6);

  if (direction === 'horizontal') {
    const halfH = h * 0.5;
    const coverH = eased * (halfH + 1);
    const shadowH = Math.max(14, h * 0.022);

    const topSh = ctx.createLinearGradient(0, coverH, 0, coverH + shadowH);
    topSh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
    topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(0, coverH, w, shadowH);

    const botEdge = h - coverH;
    const botSh = ctx.createLinearGradient(0, botEdge, 0, botEdge - shadowH);
    botSh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
    botSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = botSh;
    ctx.fillRect(0, botEdge - shadowH, w, shadowH);

    ctx.fillStyle = panelColor;
    ctx.fillRect(0, 0, w, coverH);
    ctx.fillRect(0, botEdge, w, coverH + 1);
  } else {
    const halfW = w * 0.5;
    const coverW = eased * (halfW + 1);
    const shadowW = Math.max(14, w * 0.028);

    const lSh = ctx.createLinearGradient(coverW, 0, coverW + shadowW, 0);
    lSh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
    lSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lSh;
    ctx.fillRect(coverW, 0, shadowW, h);

    const rightEdge = w - coverW;
    const rSh = ctx.createLinearGradient(rightEdge, 0, rightEdge - shadowW, 0);
    rSh.addColorStop(0, `rgba(0,0,0,${shadowA})`);
    rSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rSh;
    ctx.fillRect(rightEdge - shadowW, 0, shadowW, h);

    ctx.fillStyle = panelColor;
    ctx.fillRect(0, 0, coverW, h);
    ctx.fillRect(rightEdge, 0, coverW + 1, h);
  }
}

// ============================================================================
// PART C (22.45s–25.00s): "PROFESSIONALLY BUILT AT" + OFFICIAL AOR LOGO ENDCARD
// ============================================================================

function renderEndcardLogoLockup(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  layers: OffroadLayerFlags,
  copy: OffroadCustomCopy
) {
  const unit = Math.min(w, h);
  const cx = w * 0.5;
  const cy = h * 0.5;

  ctx.save();
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, w, h);

  // Subtle refined dark studio vignette glow
  if (layers.outerBloom) {
    const glowA = smoothstep(clamp(localT / 0.45, 0, 1));
    const g = ctx.createRadialGradient(cx, cy, unit * 0.04, cx, cy, unit * 0.7);
    g.addColorStop(0, `rgba(255, 255, 255, ${0.08 * glowA})`);
    g.addColorStop(0.55, layers.forgePalette ? `rgba(255, 90, 31, ${0.045 * glowA})` : `rgba(59, 130, 246, ${0.05 * glowA})`);
    g.addColorStop(1, 'rgba(5,5,7,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  const settle = layers.cameraMotion ? lerp(1.05, 1.0, easeOutExpo(clamp(localT / 0.65, 0, 1))) : 1;
  const enterA = smoothstep(clamp(localT / 0.3, 0, 1));

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(settle, settle);
  ctx.globalAlpha = enterA;

  // Eyebrow: "PROFESSIONALLY BUILT AT" clipped slide-up right above the official logo
  const logoMaxW = Math.min(w * 0.74, unit * 0.78);
  const logoH = logoFullWhite
    ? Math.round(logoMaxW * (logoFullWhite.height / logoFullWhite.width))
    : unit * 0.24;
  const logoTopY = -logoH * 0.52;

  const builtP = easeOutCubic(progress(localT, 0.04, 0.46));
  const builtFs = Math.max(10.5, unit * 0.021);
  const builtY = logoTopY - unit * 0.068;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-w * 0.45, builtY - builtFs, w * 0.9, builtFs * 2.1);
  ctx.clip();
  ctx.globalAlpha = builtP * 0.72 * enterA;
  ctx.font = `600 ${builtFs}px ${FONT_MONO}`;
  ctx.fillStyle = '#E4E4E7';
  drawTrackedCenteredText(ctx, 'PROFESSIONALLY BUILT AT', 0, builtY + (1 - builtP) * builtFs * 1.2, builtFs * 0.2);
  ctx.restore();

  // Official transparent AOR · ABSOLUTE OFFROAD logo with brushed-titanium specular glint
  if (logoFullWhite) {
    const lw = Math.round(logoMaxW);
    const lh = Math.round(lw * (logoFullWhite.height / logoFullWhite.width));
    const lx = -lw * 0.5;
    const ly = logoTopY;

    ctx.drawImage(logoFullWhite, lx, ly, lw, lh);

    const sweepP = progress(localT, 0.34, 1.48);
    if (sweepP > 0.01 && sweepP < 0.99) {
      sheenBuf = ensureBuf(sheenBuf, lw, lh);
      const sctx = sheenBuf.getContext('2d');
      if (sctx) {
        sctx.clearRect(0, 0, lw, lh);
        sctx.globalCompositeOperation = 'source-over';
        sctx.drawImage(logoFullWhite, 0, 0, lw, lh);
        sctx.globalCompositeOperation = 'source-in';
        const sx = lerp(-lw * 0.35, lw * 1.35, sweepP);
        const sg = sctx.createLinearGradient(sx - lw * 0.2, 0, sx + lw * 0.2, lh);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.88)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        sctx.fillStyle = sg;
        sctx.fillRect(0, 0, lw, lh);
        sctx.globalCompositeOperation = 'source-over';

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.58;
        ctx.drawImage(sheenBuf, lx, ly, lw, lh);
        ctx.restore();
      }
    }
  } else {
    const brand = (copy.brandName.trim() || 'Absolute Offroad').toUpperCase();
    ctx.font = `800 ${unit * 0.095}px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brand, 0, -unit * 0.02);
  }

  // Refined hairline rule beneath logo
  const divY = logoTopY + logoH + unit * 0.048;
  const barW = lerp(0, Math.min(w * 0.44, unit * 0.38), easeOutExpo(clamp((localT - 0.14) / 0.45, 0, 1)));
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(-barW * 0.5, divY, barW, 1.25);

  // Subline ("BOESMAN · LC79 DOUBLE CAB · EXTREME LDX-GEN2") auto-fit cleanly inside 86% width
  const subRaw = (copy.subline.trim() || 'BOESMAN · LC79 DOUBLE CAB · EXTREME LDX-GEN2').toUpperCase();
  let subFs = Math.max(9.5, unit * 0.02);
  ctx.font = `500 ${subFs}px ${FONT_MONO}`;
  const subW = ctx.measureText(subRaw).width;
  if (subW > w * 0.86 && subW > 0) {
    subFs = subFs * ((w * 0.86) / subW);
    ctx.font = `500 ${subFs}px ${FONT_MONO}`;
  }
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subRaw, 0, divY + unit * 0.05);

  // Clean solid architectural CTA pill ("BOOK YOUR LC79 BUILD")
  const ctaA = smoothstep(clamp((localT - 0.28) / 0.34, 0, 1));
  if (ctaA > 0.01) {
    const ctaText = (copy.ctaText.trim() || 'BOOK YOUR LC79 BUILD').toUpperCase();
    ctx.save();
    ctx.globalAlpha = ctaA * enterA;
    ctx.font = `700 ${Math.max(11, unit * 0.023)}px ${FONT_DISPLAY}`;
    const pillW = Math.max(unit * 0.42, ctx.measureText(ctaText).width + unit * 0.11);
    const pillH = unit * 0.068;
    const pillY = divY + unit * 0.132;

    ctx.fillStyle = '#F4F3EF';
    traceRoundedRect(ctx, -pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, pillH * 0.5);
    ctx.fill();

    ctx.fillStyle = '#0B0B0E';
    ctx.fillText(ctaText, 0, pillY + 1);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

// ============================================================================
// MASTER 60FPS RENDERER FOR PROJECT 04 ("BOESMAN × EXTREME LDX-GEN2")
// ============================================================================

export function renderOffroadFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTime: number,
  layers: OffroadLayerFlags,
  copy: OffroadCustomCopy,
  aspectMode: AspectMode,
  customPhotos: OffroadCustomPhotos = [null, null, null, null, null, null]
) {
  ensureBrandLogoLoaded();
  const t = ((rawTime % OFFROAD_DURATION) + OFFROAD_DURATION) % OFFROAD_DURATION;

  const parsedTitles = copy.servicesCsv
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const rawSpecs = copy.specsCsv.split(',').map((s) => s.trim());
  const hasAnySpecs = copy.specsCsv.trim().length > 0;

  const titles = OFFROAD_BEATS.map((b, i) => parsedTitles[i] || b.defaultTitle);
  const specs = hasAnySpecs
    ? OFFROAD_BEATS.map((b, i) => rawSpecs[i] ?? b.defaultSpec)
    : OFFROAD_BEATS.map(() => '');

  // Acts 01–04 (0.00s–7.45s): Aesthetic Therapy Kinetic UI -> Send (↑) Click Launch
  if (t < OFFROAD_SLIDE_START) {
    renderAestheticPhaseToCanvas(ctx, width, height, t, layers, copy, aspectMode);
    return;
  }

  // Act 05 (7.45s–22.45s): 6× Boesman & Extreme LDX-GEN2 Editorial Card -> Split Open -> Pure Photo
  if (t < OFFROAD_ENDCARD_START) {
    let beatIdx = OFFROAD_BEATS.length - 1;
    for (let i = 0; i < OFFROAD_BEATS.length; i++) {
      const b = OFFROAD_BEATS[i];
      if (t >= b.start && t < b.start + b.duration) {
        beatIdx = i;
        break;
      }
    }

    const beat = OFFROAD_BEATS[beatIdx];
    const localT = Math.max(0, t - beat.start);
    const shutterDur = 0.26;
    const splitStart = Math.min(1.04, beat.duration * 0.41);
    const splitDur = 0.44;
    const photoVisDur = beat.duration - splitStart;

    // Beat A: Transition into editorial title card
    if (localT < shutterDur) {
      const p = localT / shutterDur;
      if (beatIdx === 0) {
        // Launch cleanly out of Act 04's Send (↑) button click into the light "BOESMAN" card
        renderCardSplitOpen(
          ctx,
          width,
          height,
          p,
          'horizontal',
          (c) => drawEditorialTitleCard(c, width, height, beat, titles[0], specs[0], localT, layers),
          (c) => renderAestheticPhaseToCanvas(c, width, height, OFFROAD_SLIDE_START - 0.01, layers, copy, aspectMode),
          layers.stompSlits
        );
      } else {
        const prevBeat = OFFROAD_BEATS[beatIdx - 1];
        const prevPhotoDur = prevBeat.duration - Math.min(1.04, prevBeat.duration * 0.41);
        renderCardShutterClose(
          ctx,
          width,
          height,
          p,
          beat.splitDir,
          beat.cardTheme,
          (c) =>
            drawPureBuildImage(
              c,
              width,
              height,
              prevBeat,
              prevPhotoDur,
              prevPhotoDur,
              layers,
              customPhotos[prevBeat.index]
            ),
          layers.stompSlits
        );
      }
      return;
    }

    // Beat B: Crisp Editorial Typography Card Hold (plain light or dark background, zero clutter)
    if (localT < splitStart) {
      const cardT = beatIdx === 0 ? localT : localT - shutterDur * 0.65;
      drawEditorialTitleCard(ctx, width, height, beat, titles[beatIdx], specs[beatIdx], cardT, layers);
      return;
    }

    // Beat C: Physical H/V Split Open right through the typography -> Pure Still Photo Underneath!
    if (localT < splitStart + splitDur) {
      const splitP = (localT - splitStart) / splitDur;
      const photoT = localT - splitStart;
      renderCardSplitOpen(
        ctx,
        width,
        height,
        splitP,
        beat.splitDir,
        (c) =>
          drawPureBuildImage(
            c,
            width,
            height,
            beat,
            photoT,
            photoVisDur,
            layers,
            customPhotos[beat.index]
          ),
        (c) =>
          drawEditorialTitleCard(
            c,
            width,
            height,
            beat,
            titles[beatIdx],
            specs[beatIdx],
            splitStart,
            layers
          ),
        layers.stompSlits
      );
      return;
    }

    // Beat D: 100% Pure, Zero-Text Full-Bleed LC79 Build Photo with bespoke cinema camera move!
    const photoT = localT - splitStart;
    drawPureBuildImage(
      ctx,
      width,
      height,
      beat,
      photoT,
      photoVisDur,
      layers,
      customPhotos[beat.index]
    );
    return;
  }

  // Act 06 (22.45s–25.00s): 5-Column Bottom-Up Obsidian Stair-Step Curtain -> "PROFESSIONALLY BUILT AT" + AOR Logo
  const wipeDur = 0.44;
  const endLocalT = t - OFFROAD_ENDCARD_START;
  if (endLocalT < wipeDur && layers.stompSlits) {
    const lastBeat = OFFROAD_BEATS[OFFROAD_BEATS.length - 1];
    const lastPhotoDur = lastBeat.duration - Math.min(1.04, lastBeat.duration * 0.41);
    drawPureBuildImage(
      ctx,
      width,
      height,
      lastBeat,
      lastPhotoDur,
      lastPhotoDur,
      layers,
      customPhotos[lastBeat.index]
    );

    ctx.save();
    const cols = 5;
    const colW = width / cols;
    ctx.beginPath();
    for (let i = 0; i < cols; i++) {
      const rank = cols - 1 - i;
      const delay = (rank / (cols - 1)) * 0.16;
      const cp = easeOutCubic(progress(endLocalT, delay, delay + 0.28));
      if (cp > 0.005) {
        const ch = cp * height;
        ctx.rect(i * colW - 0.5, height - ch, colW + 1.5, ch + 1);
      }
    }
    ctx.clip();
    renderEndcardLogoLockup(ctx, width, height, Math.max(0, endLocalT - 0.1), layers, copy);
    ctx.restore();
    return;
  }

  renderEndcardLogoLockup(ctx, width, height, Math.max(0, endLocalT - 0.1), layers, copy);
}
