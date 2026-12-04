import { AspectMode } from './timeline';
import {
  COKE_ZERO_DURATION,
  CokeZeroCustomCopy,
  CokeZeroLayerFlags,
  DEFAULT_COKE_ZERO_COPY,
  DEFAULT_COKE_ZERO_LAYERS,
} from './cokeZeroTimeline';

import plateTabPop from '../assets/images/coke_zero_tab_pop_1796391446158.jpg';
import plateFizzSplash from '../assets/images/coke_zero_fizz_splash_1796391446887.jpg';
import plateMidnightGlass from '../assets/images/coke_zero_midnight_glass_1796391448739.jpg';
import plateMacroIce from '../assets/images/coke_zero_macro_ice_1796391451296.jpg';
import plateHeroCan from '../assets/images/coke_zero_hero_can_1796391449265.jpg';

const PLATE_URLS = [
  plateTabPop,
  plateFizzSplash,
  plateMidnightGlass,
  plateMacroIce,
  plateHeroCan,
];

let cachedPlates: HTMLImageElement[] | null = null;
function getPlates(): HTMLImageElement[] {
  if (!cachedPlates) {
    cachedPlates = PLATE_URLS.map((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      return img;
    });
  }
  return cachedPlates;
}

// Brand-authentic Coca-Cola Zero Sugar Zero Caffeine palette
const C_OBSIDIAN = '#09090B';
const C_CHARCOAL = '#131317';
const C_GOLD = '#D8B25C';
const C_GOLD_BRIGHT = '#F3D689';
const C_CRIMSON = '#E61D2B';
const C_WHITE = '#FAF8F4';

let cachedGrainCanvas: HTMLCanvasElement | null = null;
function getGrainTile(): HTMLCanvasElement {
  if (cachedGrainCanvas) return cachedGrainCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const img = g.createImageData(256, 256);
    let seed = 88421;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = (seed >>> 24) & 0xff;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 18;
    }
    g.putImageData(img, 0, 0);
  }
  cachedGrainCanvas = c;
  return c;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function seg(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeOutExpo(x: number): number {
  return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x);
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number, t: number): number {
  const x = clamp01(t);
  let u = x;
  for (let i = 0; i < 6; i++) {
    const bx = 3 * (1 - u) * (1 - u) * u * p1x + 3 * (1 - u) * u * u * p2x + u * u * u;
    const dbx =
      3 * (1 - u) * (1 - u) * p1x +
      6 * (1 - u) * u * (p2x - p1x) +
      3 * u * u * (1 - p2x);
    if (Math.abs(dbx) < 1e-5) break;
    u = clamp01(u - (bx - x) / dbx);
  }
  return 3 * (1 - u) * (1 - u) * u * p1y + 3 * (1 - u) * u * u * p2y + u * u * u;
}

function isReady(img?: HTMLImageElement | null): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  scale = 1,
  panX = 0,
  panY = 0
): void {
  if (!isReady(img)) {
    ctx.fillStyle = C_CHARCOAL;
    ctx.fillRect(x, y, w, h);
    return;
  }
  const ir = img.naturalWidth / img.naturalHeight;
  const br = w / Math.max(1, h);
  let dw: number;
  let dh: number;
  if (ir > br) {
    dh = h * scale;
    dw = dh * ir;
  } else {
    dw = w * scale;
    dh = dw / ir;
  }
  const dx = x + (w - dw) * 0.5 + panX * w;
  const dy = y + (h - dh) * 0.5 + panY * h;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  weight: number | string = 800,
  family = '"Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif',
  italic = false
): void {
  const clean = text.trim();
  if (!clean) return;
  const stylePrefix = italic ? 'italic ' : '';
  let size = baseSize;
  ctx.font = `${stylePrefix}${weight} ${size}px ${family}`;
  const measured = ctx.measureText(clean).width;
  if (measured > maxWidth && measured > 0) {
    size = Math.max(10, Math.floor((baseSize * maxWidth) / measured));
    ctx.font = `${stylePrefix}${weight} ${size}px ${family}`;
  }
  ctx.fillText(clean, x, y);
}

function drawCarbonationBubbles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity = 1
): void {
  const count = 42;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = (i * 9301 + 49297) % 233280;
    const nx = (seed / 233280);
    const speed = 0.08 + ((i * 37) % 100) / 420;
    const ny = 1.08 - ((t * speed + ((i * 71) % 100) / 100) % 1.16);
    const wobble = Math.sin(t * 2.6 + i * 1.9) * w * 0.012;
    const r = (1.1 + ((i * 19) % 10) * 0.34) * (Math.min(w, h) / 720);
    const x = nx * w + wobble;
    const y = ny * h;
    const alpha = clamp01(Math.sin(clamp01(ny) * Math.PI)) * 0.42 * intensity;

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 5 === 0 ? `rgba(243, 214, 137, ${alpha})` : `rgba(216, 178, 92, ${alpha * 0.72})`;
    ctx.fill();
  }
  ctx.restore();
}

function drawGoldRibbonWave(
  ctx: CanvasRenderingContext2D,
  w: number,
  yCenter: number,
  amp: number,
  progress: number,
  phase: number,
  strokeColor = C_GOLD,
  lineWidth = 3
): void {
  if (progress <= 0.005) return;
  const endX = w * clamp01(progress);
  ctx.save();
  ctx.beginPath();
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = u * endX;
    const env = Math.sin(u * Math.PI);
    const y = yCenter + Math.sin(u * Math.PI * 2.1 + phase) * amp * (0.45 + 0.55 * env);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawCornerArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  angleRad: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2.5, size * 0.14);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(-size * 0.5, 0);
  ctx.lineTo(size * 0.44, 0);
  ctx.moveTo(size * 0.08, -size * 0.36);
  ctx.lineTo(size * 0.48, 0);
  ctx.lineTo(size * 0.08, size * 0.36);
  ctx.stroke();
  ctx.restore();
}

function drawGrainOverlay(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const pat = ctx.createPattern(getGrainTile(), 'repeat');
  if (!pat) return;
  ctx.save();
  const step = Math.floor(t * 14);
  const ox = (step * 37) % 256;
  const oy = (step * 53) % 256;
  ctx.globalAlpha = 0.28;
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pat;
  ctx.fillRect(ox, oy, w + 256, h + 256);
  ctx.restore();
}

export function renderCokeZeroFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTime: number,
  aspect: AspectMode = '9:16',
  layers: CokeZeroLayerFlags = DEFAULT_COKE_ZERO_LAYERS,
  copy: CokeZeroCustomCopy = DEFAULT_COKE_ZERO_COPY
): void {
  const t = ((rawTime % COKE_ZERO_DURATION) + COKE_ZERO_DURATION) % COKE_ZERO_DURATION;
  const w = width;
  const h = height;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const unit = Math.min(w, h);
  const isWide = aspect === '16:9' || w > h;
  const [imgTabPop, imgFizzSplash, imgMidnightGlass, imgMacroIce, imgHeroCan] = getPlates();

  // Base obsidian canvas
  ctx.fillStyle = C_OBSIDIAN;
  ctx.fillRect(0, 0, w, h);

  // =========================================================================
  // ACT 1 (0.00 – 1.88s): MIDNIGHT STOMP HOOK + PULL-TAB MIST POP
  // =========================================================================
  if (t < 1.88) {
    if (t < 1.38) {
      // 3 beat-locked stomp words @ 128 BPM (0.46s each)
      const beatIdx = t < 0.46 ? 0 : t < 0.92 ? 1 : 2;
      const localP = (t - beatIdx * 0.46) / 0.46;
      const punch = easeOutExpo(clamp01(localP * 3.2));

      // Polarity alternating obsidian -> deep crimson -> metallic gold accent
      if (beatIdx === 1 && localP < 0.22) {
        ctx.fillStyle = C_CRIMSON;
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.fillStyle = C_OBSIDIAN;
        ctx.fillRect(0, 0, w, h);
      }

      if (layers.heroGlow) {
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, unit * 0.7);
        g.addColorStop(
          0,
          beatIdx === 2 ? 'rgba(216, 178, 92, 0.24)' : 'rgba(230, 29, 43, 0.18)'
        );
        g.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      if (layers.carbonationBubbles) {
        drawCarbonationBubbles(ctx, w, h, t, 0.85);
      }

      if (layers.accentGraphics) {
        const ruleW = unit * 0.22 * punch;
        ctx.fillStyle = beatIdx === 2 ? C_GOLD : C_CRIMSON;
        ctx.fillRect(cx - ruleW * 0.5, cy - unit * 0.14, ruleW, Math.max(2, unit * 0.004));
        ctx.fillRect(cx - ruleW * 0.5, cy + unit * 0.135, ruleW, Math.max(2, unit * 0.004));
      }

      if (layers.typography) {
        const word =
          beatIdx === 0 ? copy.hookWord1 : beatIdx === 1 ? copy.hookWord2 : copy.hookWord3;
        ctx.save();
        ctx.translate(cx, cy);
        const s = lerp(1.16, 1.0, punch);
        ctx.scale(s, s);
        ctx.fillStyle = beatIdx === 2 ? C_GOLD_BRIGHT : C_WHITE;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        drawFittedText(ctx, word.toUpperCase(), 0, 0, w * 0.86, unit * 0.15, 900);
        ctx.restore();
      }
    } else {
      // High-speed pull-tab mist burst (1.38 – 1.88s)
      const p = seg(t, 1.38, 1.88);
      const slam = easeOutExpo(clamp01(p * 2.6));
      drawCover(ctx, imgTabPop, 0, 0, w, h, lerp(1.24, 1.04, slam), 0, lerp(0.03, -0.01, p));

      // Dark bottom & top subtle vignette
      const vig = ctx.createLinearGradient(0, 0, 0, h);
      vig.addColorStop(0, 'rgba(9,9,11,0.52)');
      vig.addColorStop(0.5, 'rgba(9,9,11,0.06)');
      vig.addColorStop(1, 'rgba(9,9,11,0.68)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      if (layers.carbonationBubbles) {
        drawCarbonationBubbles(ctx, w, h, t * 2.2, 1.35);
      }

      if (layers.typography) {
        ctx.save();
        ctx.fillStyle = C_GOLD_BRIGHT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        drawFittedText(
          ctx,
          'CRACK OPEN THE NIGHT',
          cx,
          h * 0.14,
          w * 0.82,
          unit * 0.044,
          700
        );
        ctx.restore();
      }

      // Crisp golden CO2 flash right on tab snap
      if (p < 0.22) {
        ctx.fillStyle = `rgba(243, 214, 137, ${(1 - p / 0.22) * 0.65})`;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  // =========================================================================
  // ACT 2 (1.88 – 4.22s): DUAL-ZERO 50/50 SPLIT (0g SUGAR / 0mg CAFFEINE)
  // =========================================================================
  else if (t < 4.22) {
    const p = seg(t, 1.88, 4.22);
    const open = cubicBezier(0.16, 1, 0.3, 1, seg(p, 0.0, 0.22));
    const padX = isWide ? w * 0.12 : w * 0.08;
    const padY = isWide ? h * 0.1 : h * 0.13;
    const boxW = w - padX * 2;
    const fullBoxH = h - padY * 2;
    const curH = Math.max(4, fullBoxH * open);
    const boxY = cy - curH * 0.5;
    const halfH = curH * 0.5;

    // Top 50%: Macro Ice (0g SUGAR)
    drawCover(ctx, imgMacroIce, padX, boxY, boxW, halfH - 2, lerp(1.12, 1.03, p), 0, -0.02);
    ctx.fillStyle = 'rgba(9, 9, 11, 0.42)';
    ctx.fillRect(padX, boxY, boxW, halfH - 2);

    // Bottom 50%: Fizz Splash (0mg CAFFEINE)
    drawCover(ctx, imgFizzSplash, padX, boxY + halfH + 2, boxW, halfH - 2, lerp(1.06, 1.15, p), 0, 0.02);
    ctx.fillStyle = 'rgba(9, 9, 11, 0.44)';
    ctx.fillRect(padX, boxY + halfH + 2, boxW, halfH - 2);

    // Center gold-crimson split divider
    if (layers.accentGraphics) {
      ctx.fillStyle = C_GOLD;
      ctx.fillRect(padX, cy - 1.5, boxW * open, 3);
      ctx.fillStyle = C_CRIMSON;
      ctx.fillRect(padX, boxY, boxW, 3);
      ctx.fillRect(padX, boxY + curH - 3, boxW, 3);

      // Opposing diagonal corner arrows framing the split
      const arrSize = unit * 0.068;
      drawCornerArrow(ctx, padX - arrSize * 0.35, boxY + arrSize * 0.2, arrSize, Math.PI * 0.25, C_GOLD_BRIGHT);
      drawCornerArrow(
        ctx,
        padX + boxW + arrSize * 0.35,
        boxY + curH - arrSize * 0.2,
        arrSize,
        -Math.PI * 0.75,
        C_CRIMSON
      );
    }

    // Animated odometer roll down from 39g -> 0g and 34mg -> 0mg
    if (layers.typography && open > 0.45) {
      const rollP = easeOutExpo(seg(p, 0.14, 0.54));
      const sugarVal = Math.round(lerp(39, 0, rollP));
      const cafVal = Math.round(lerp(34, 0, rollP));
      const topText = rollP > 0.92 ? copy.splitTopLabel.toUpperCase() : `${sugarVal}g SUGAR`;
      const botText = rollP > 0.92 ? copy.splitBottomLabel.toUpperCase() : `${cafVal}mg CAFFEINE`;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Top label
      ctx.fillStyle = C_WHITE;
      drawFittedText(ctx, topText, cx, boxY + halfH * 0.48, boxW * 0.84, unit * 0.125, 900);
      ctx.fillStyle = C_CRIMSON;
      drawFittedText(ctx, 'NO COMPROMISE ON TASTE', cx, boxY + halfH * 0.72, boxW * 0.78, unit * 0.032, 700);

      // Bottom label
      ctx.fillStyle = C_GOLD_BRIGHT;
      drawFittedText(ctx, botText, cx, boxY + halfH * 1.48, boxW * 0.84, unit * 0.115, 900);
      ctx.fillStyle = C_WHITE;
      drawFittedText(ctx, 'NO LATE-NIGHT JITTER', cx, boxY + halfH * 1.72, boxW * 0.78, unit * 0.032, 700);
      ctx.restore();
    }

    if (layers.carbonationBubbles) {
      drawCarbonationBubbles(ctx, w, h, t, 0.7);
    }
  }

  // =========================================================================
  // ACT 3 (4.22 – 6.56s): FIZZ SPLASH & HORIZONTAL 50% CENTER-BAND PUNCH-IN
  // =========================================================================
  else if (t < 6.56) {
    const p = seg(t, 4.22, 6.56);

    // Full-bleed fizz splash backdrop
    drawCover(ctx, imgFizzSplash, 0, 0, w, h, lerp(1.03, 1.12, p), 0, lerp(0.02, -0.02, p));
    ctx.fillStyle = 'rgba(9, 9, 11, 0.36)';
    ctx.fillRect(0, 0, w, h);

    // Middle 25%–75% horizontal band punching in with macro golden ice
    const bandP = cubicBezier(0.16, 1, 0.3, 1, seg(p, 0.14, 0.42));
    const bandH = h * 0.46 * bandP;
    const bandY = cy - bandH * 0.5;

    if (bandP > 0.01) {
      drawCover(ctx, imgMacroIce, 0, bandY, w, bandH, lerp(1.18, 1.04, p), lerp(-0.02, 0.02, p), 0);
      ctx.fillStyle = 'rgba(9, 9, 11, 0.32)';
      ctx.fillRect(0, bandY, w, bandH);

      if (layers.accentGraphics) {
        ctx.fillStyle = C_GOLD;
        ctx.fillRect(0, bandY, w, 2.5);
        ctx.fillRect(0, bandY + bandH - 2.5, w, 2.5);
      }
    }

    // Flowing champagne-gold dynamic ribbon
    if (layers.accentGraphics) {
      const waveP = easeOutCubic(seg(p, 0.2, 0.78));
      drawGoldRibbonWave(ctx, w, cy + bandH * 0.35, unit * 0.032, waveP, t * 2.5, C_GOLD_BRIGHT, 3);
    }

    if (layers.carbonationBubbles) {
      drawCarbonationBubbles(ctx, w, h, t * 1.4, 1.2);
    }

    if (layers.typography) {
      const textReveal = easeOutExpo(seg(p, 0.24, 0.55));
      ctx.save();
      ctx.globalAlpha = textReveal;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = C_WHITE;
      drawFittedText(
        ctx,
        copy.bandHeadline.toUpperCase(),
        cx,
        cy - unit * 0.015,
        w * 0.88,
        unit * 0.115,
        900
      );
      ctx.fillStyle = C_GOLD_BRIGHT;
      drawFittedText(
        ctx,
        'CRISP · ICE-COLD · REFRESHING',
        cx,
        cy + unit * 0.078,
        w * 0.8,
        unit * 0.034,
        700
      );
      ctx.restore();
    }
  }

  // =========================================================================
  // ACT 4 (6.56 – 8.91s): 3-PANEL MIDNIGHT TRIPTYCH ("ENJOY THE NIGHT.")
  // =========================================================================
  else if (t < 8.91) {
    const p = seg(t, 6.56, 8.91);
    const barGap = Math.max(4, Math.round(h * 0.008));
    const panelH = (h - barGap * 2) / 3;
    const panelImgs = [imgTabPop, imgMidnightGlass, imgMacroIce];

    for (let i = 0; i < 3; i++) {
      const py = i * (panelH + barGap);
      const slide = cubicBezier(0.16, 1, 0.3, 1, seg(p, i * 0.08, 0.28 + i * 0.08));
      const panDir = i % 2 === 0 ? 1 : -1;
      const panX = lerp(-0.04 * panDir, 0.04 * panDir, p);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, py, w * slide, panelH);
      ctx.clip();
      drawCover(ctx, panelImgs[i], 0, py, w, panelH, 1.14, panX, 0);
      ctx.fillStyle = i === 1 ? 'rgba(9, 9, 11, 0.24)' : 'rgba(9, 9, 11, 0.44)';
      ctx.fillRect(0, py, w, panelH);
      ctx.restore();

      if (layers.accentGraphics && i < 2) {
        ctx.fillStyle = C_GOLD;
        ctx.fillRect(0, py + panelH, w * slide, Math.max(2, barGap * 0.45));
      }
    }

    if (layers.carbonationBubbles) {
      drawCarbonationBubbles(ctx, w, h, t, 0.8);
    }

    if (layers.typography) {
      const tp = easeOutExpo(seg(p, 0.2, 0.52));
      ctx.save();
      ctx.globalAlpha = tp;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Subtle dark scrim behind center headline for guaranteed WCAG contrast
      ctx.fillStyle = 'rgba(9, 9, 11, 0.64)';
      ctx.fillRect(0, cy - unit * 0.11, w, unit * 0.22);

      ctx.fillStyle = C_GOLD_BRIGHT;
      drawFittedText(ctx, 'LATE-NIGHT EDITION', cx, cy - unit * 0.058, w * 0.8, unit * 0.032, 700);
      ctx.fillStyle = C_WHITE;
      drawFittedText(
        ctx,
        copy.triptychHeadline.toUpperCase(),
        cx,
        cy + unit * 0.022,
        w * 0.88,
        unit * 0.11,
        900
      );
      ctx.restore();
    }

    // 2-frame transition strobe at end
    if (p > 0.94) {
      ctx.fillStyle = `rgba(243, 214, 137, ${seg(p, 0.94, 1.0) * 0.55})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // =========================================================================
  // ACT 5 (8.91 – 10.78s): 3.6× MACRO HERO CAN SLAM
  // =========================================================================
  else if (t < 10.78) {
    const p = seg(t, 8.91, 10.78);
    const slam = easeOutExpo(seg(p, 0.0, 0.34));
    const scale = lerp(3.4, 1.02, slam) + p * 0.04;

    drawCover(ctx, imgHeroCan, 0, 0, w, h, scale, 0, lerp(-0.04, 0.01, slam));

    // Radial crimson-gold chill burst behind hero
    if (layers.heroGlow) {
      const g = ctx.createRadialGradient(cx, cy, unit * 0.05, cx, cy, unit * 0.72);
      g.addColorStop(0, `rgba(216, 178, 92, ${0.28 * (1 - p * 0.5)})`);
      g.addColorStop(0.55, 'rgba(230, 29, 43, 0.12)');
      g.addColorStop(1, 'rgba(9, 9, 11, 0.45)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // Specular metallic gold light sweep diagonally across the chilled can
    if (layers.accentGraphics) {
      const sweepX = lerp(-w * 0.4, w * 1.4, easeInOutCubic(seg(p, 0.25, 0.88)));
      const sg = ctx.createLinearGradient(sweepX - w * 0.18, 0, sweepX + w * 0.18, h * 0.3);
      sg.addColorStop(0, 'rgba(243, 214, 137, 0)');
      sg.addColorStop(0.5, 'rgba(243, 214, 137, 0.22)');
      sg.addColorStop(1, 'rgba(243, 214, 137, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);
    }

    if (layers.carbonationBubbles) {
      drawCarbonationBubbles(ctx, w, h, t * 1.3, 1.0);
    }

    // Editorial top & bottom scrim + hero typography
    const scrimTop = ctx.createLinearGradient(0, 0, 0, h * 0.28);
    scrimTop.addColorStop(0, 'rgba(9, 9, 11, 0.85)');
    scrimTop.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = scrimTop;
    ctx.fillRect(0, 0, w, h * 0.28);

    const scrimBot = ctx.createLinearGradient(0, h * 0.72, 0, h);
    scrimBot.addColorStop(0, 'rgba(9, 9, 11, 0)');
    scrimBot.addColorStop(1, 'rgba(9, 9, 11, 0.92)');
    ctx.fillStyle = scrimBot;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    if (layers.typography) {
      const tr = easeOutCubic(seg(p, 0.18, 0.5));
      ctx.save();
      ctx.globalAlpha = tr;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = C_WHITE;
      drawFittedText(ctx, copy.heroTitle.toUpperCase(), cx, h * 0.13, w * 0.86, unit * 0.115, 900);
      ctx.fillStyle = C_GOLD_BRIGHT;
      drawFittedText(
        ctx,
        copy.heroSubtitle.toUpperCase(),
        cx,
        h * 0.87,
        w * 0.86,
        unit * 0.105,
        900
      );
      ctx.restore();
    }
  }

  // =========================================================================
  // ACT 6 (10.78 – 12.66s): 7-BLADE CRIMSON/GOLD WIPE -> 3-PILLAR PROOF BENTO
  // =========================================================================
  else if (t < 12.66) {
    const p = seg(t, 10.78, 12.66);
    const pad = unit * 0.055;
    const gap = unit * 0.025;
    const innerW = w - pad * 2;
    const innerH = h - pad * 2;

    // Spotlight cycles across 3 proof tiles cleanly
    const activeIdx = p < 0.36 ? 0 : p < 0.68 ? 1 : 2;
    const pillars = [
      { metric: '0', unit: 'CALORIES', sub: 'ZERO GUILT REFRESHMENT', accent: C_WHITE, img: imgMacroIce },
      { metric: '0g', unit: 'SUGAR', sub: 'BOLD COCA-COLA TASTE', accent: C_CRIMSON, img: imgFizzSplash },
      { metric: '0mg', unit: 'CAFFEINE', sub: 'UNWIND ANY HOUR', accent: C_GOLD_BRIGHT, img: imgMidnightGlass },
    ];

    const weights = pillars.map((_, idx) => (idx === activeIdx ? 1.55 : 0.82));
    const totalWeight = weights.reduce((a, b) => a + b, 0);

    let cursor = pad;
    pillars.forEach((tile, idx) => {
      const frac = weights[idx] / totalWeight;
      const isFocused = idx === activeIdx;

      if (isWide) {
        const tw = (innerW - gap * 2) * frac;
        drawCover(ctx, tile.img, cursor, pad, tw, innerH, isFocused ? 1.08 : 1.02, 0, 0);
        ctx.fillStyle = isFocused ? 'rgba(9, 9, 11, 0.56)' : 'rgba(9, 9, 11, 0.78)';
        ctx.fillRect(cursor, pad, tw, innerH);

        ctx.strokeStyle = isFocused ? C_GOLD : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = isFocused ? 2.5 : 1;
        ctx.strokeRect(cursor, pad, tw, innerH);

        if (layers.typography) {
          ctx.save();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = tile.accent;
          drawFittedText(ctx, tile.metric, cursor + tw * 0.5, cy - unit * 0.07, tw * 0.82, unit * 0.17, 900);
          ctx.fillStyle = C_WHITE;
          drawFittedText(ctx, tile.unit, cursor + tw * 0.5, cy + unit * 0.045, tw * 0.82, unit * 0.055, 800);
          ctx.fillStyle = 'rgba(250,248,244,0.72)';
          drawFittedText(ctx, tile.sub, cursor + tw * 0.5, cy + unit * 0.11, tw * 0.82, unit * 0.026, 600);
          ctx.restore();
        }
        cursor += tw + gap;
      } else {
        const th = (innerH - gap * 2) * frac;
        drawCover(ctx, tile.img, pad, cursor, innerW, th, isFocused ? 1.08 : 1.02, 0, 0);
        ctx.fillStyle = isFocused ? 'rgba(9, 9, 11, 0.52)' : 'rgba(9, 9, 11, 0.76)';
        ctx.fillRect(pad, cursor, innerW, th);

        ctx.strokeStyle = isFocused ? C_GOLD : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = isFocused ? 2.5 : 1;
        ctx.strokeRect(pad, cursor, innerW, th);

        if (layers.typography) {
          ctx.save();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = tile.accent;
          drawFittedText(
            ctx,
            `${tile.metric} ${tile.unit}`,
            cx,
            cursor + th * 0.44,
            innerW * 0.86,
            isFocused ? unit * 0.125 : unit * 0.088,
            900
          );
          ctx.fillStyle = 'rgba(250,248,244,0.78)';
          drawFittedText(
            ctx,
            tile.sub,
            cx,
            cursor + th * 0.68,
            innerW * 0.84,
            unit * 0.032,
            700
          );
          ctx.restore();
        }
        cursor += th + gap;
      }
    });

    // 7-Blade center-out wipe entrance over first 0.34s
    if (p < 0.22) {
      const wp = 1 - easeOutCubic(p / 0.22);
      const bladeCount = 7;
      const bw = w / bladeCount;
      for (let i = 0; i < bladeCount; i++) {
        const distFromCenter = Math.abs(i - 3);
        const bladeLocal = clamp01(wp * 1.25 - distFromCenter * 0.08);
        const curW = bw * bladeLocal;
        ctx.fillStyle = i === 3 ? C_CRIMSON : i % 2 === 0 ? C_OBSIDIAN : C_GOLD;
        ctx.fillRect(i * bw + (bw - curW) * 0.5, 0, curW + 1, h);
      }
    }
  }

  // =========================================================================
  // ACT 7 (12.66 – 15.00s): OBSIDIAN & GOLD EVENING SIGN-OFF OUTRO
  // =========================================================================
  else {
    const p = seg(t, 12.66, 15.0);
    const open = cubicBezier(0.16, 1, 0.3, 1, seg(p, 0.0, 0.3));

    // Ambient hero can framed softly behind matte obsidian veil
    drawCover(ctx, imgHeroCan, 0, 0, w, h, lerp(1.06, 1.0, p), 0, isWide ? 0 : -0.05);

    // Measured editorial scrim ensuring razor 12:1 text legibility
    const veil = ctx.createLinearGradient(0, 0, 0, h);
    veil.addColorStop(0, 'rgba(9, 9, 11, 0.72)');
    veil.addColorStop(0.45, 'rgba(9, 9, 11, 0.46)');
    veil.addColorStop(0.75, 'rgba(9, 9, 11, 0.88)');
    veil.addColorStop(1, 'rgba(9, 9, 11, 0.96)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);

    if (layers.carbonationBubbles) {
      drawCarbonationBubbles(ctx, w, h, t, 0.75);
    }

    // Center-out metallic gold & crimson Dynamic Ribbon waves
    if (layers.accentGraphics) {
      const waveY = isWide ? h * 0.58 : h * 0.63;
      drawGoldRibbonWave(ctx, w, waveY, unit * 0.024, open, t * 1.6, C_GOLD, 3);
      drawGoldRibbonWave(ctx, w, waveY + 7, unit * 0.018, clamp01(open * 1.08), t * 1.6 + 0.5, C_CRIMSON, 2);
    }

    if (layers.typography) {
      const fadeIn = easeOutCubic(seg(p, 0.14, 0.44));
      const slideY = lerp(18, 0, fadeIn);
      ctx.save();
      ctx.globalAlpha = fadeIn;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Brand Script-inspired Luxury Editorial Serif Wordmark
      ctx.fillStyle = C_WHITE;
      drawFittedText(
        ctx,
        copy.outroBrand,
        cx,
        (isWide ? h * 0.7 : h * 0.725) + slideY,
        w * 0.82,
        unit * 0.135,
        700,
        '"Playfair Display", Georgia, serif',
        true
      );

      // Center-out crimson accent bar
      if (layers.accentGraphics) {
        const barW = unit * 0.24 * fadeIn;
        ctx.fillStyle = C_CRIMSON;
        ctx.fillRect(cx - barW * 0.5, (isWide ? h * 0.79 : h * 0.795) + slideY, barW, 3);
      }

      // Product designation
      ctx.fillStyle = C_GOLD_BRIGHT;
      drawFittedText(
        ctx,
        copy.outroProduct.toUpperCase(),
        cx,
        (isWide ? h * 0.85 : h * 0.84) + slideY,
        w * 0.86,
        unit * 0.044,
        800
      );

      // Evening lifestyle tagline
      ctx.fillStyle = 'rgba(250, 248, 244, 0.82)';
      drawFittedText(
        ctx,
        copy.outroTagline.toUpperCase(),
        cx,
        (isWide ? h * 0.915 : h * 0.895) + slideY,
        w * 0.84,
        unit * 0.032,
        600
      );
      ctx.restore();
    }

    // Soft loop fade-out on final 0.25s for clean loopability
    if (p > 0.9) {
      ctx.fillStyle = `rgba(9, 9, 11, ${seg(p, 0.9, 1.0) * 0.85})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Subtle matte cinema grain overlay across all acts
  if (layers.grainOverlay) {
    drawGrainOverlay(ctx, w, h, t);
  }
}
