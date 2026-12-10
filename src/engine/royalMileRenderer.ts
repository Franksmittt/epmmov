import {
  DEFAULT_ROYAL_MILE_COPY,
  DEFAULT_ROYAL_MILE_LAYERS,
  ROYAL_MILE_DURATION,
  ROYAL_MILE_SLOTS,
  RoyalMileCustomCopy,
  RoyalMileLayerFlags,
  RoyalMileSlotKey,
} from './royalMileTimeline';

// ── Study 47 · Royal Black Royal Mile — 15s Pure Editorial Kinetic Commercial ──
// Designed with strict agency discipline:
//   • Zero prices, zero SaaS borders/badges, zero clip-art icons
//   • 100% full-bleed edge-to-edge product photography (direct bar-wipe Plate 01 -> Plate 02, full-bleed Plate 03)
//   • Oversized, tight-leaded monochrome Swiss typography eliminating dead negative space
//   • Authentic 180° shutter directional motion blur on every swipe, backspace & slot-roll

const FONT_SANS = `'Plus Jakarta Sans', 'Inter', 'Helvetica Neue', Arial, sans-serif`;
const FONT_COND = `'Oswald', 'Barlow Condensed', 'Montserrat', 'Arial Narrow', sans-serif`;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function invLerp(a: number, b: number, v: number): number {
  if (Math.abs(b - a) < 1e-6) return v >= b ? 1 : 0;
  return clamp((v - a) / (b - a), 0, 1);
}

function easeOutExpo(t: number): number {
  const x = clamp(t, 0, 1);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function easeInOutQuart(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

// ── Product Photo Cache (defaults + instant custom overrides) ──
const defaultImageCache: Partial<Record<RoyalMileSlotKey, HTMLImageElement>> = {};
const defaultImageReady: Partial<Record<RoyalMileSlotKey, boolean>> = {};

function getSlotImage(
  key: RoyalMileSlotKey,
  customImages?: Partial<Record<RoyalMileSlotKey, HTMLImageElement>>
): HTMLImageElement | null {
  const custom = customImages?.[key];
  if (custom && custom.complete && custom.naturalWidth > 0) {
    return custom;
  }
  if (!defaultImageCache[key] && typeof Image !== 'undefined') {
    const slot = ROYAL_MILE_SLOTS.find((s) => s.key === key);
    if (slot) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        defaultImageReady[key] = true;
      };
      img.src = slot.defaultUrl;
      defaultImageCache[key] = img;
    }
  }
  const def = defaultImageCache[key];
  if (def && (defaultImageReady[key] || (def.complete && def.naturalWidth > 0))) {
    return def;
  }
  return null;
}

// Full-bleed edge-to-edge cover-crop photography drawer (zero borders, zero boxes)
function drawFullBleedPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  width: number,
  height: number,
  zoom = 1.06,
  panX = 0,
  panY = 0
): void {
  if (!img || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(0, 0, width, height);
    return;
  }
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = width / Math.max(1, height);
  let drawW = width;
  let drawH = height;
  if (imgAspect > boxAspect) {
    drawH = height * zoom;
    drawW = drawH * imgAspect;
  } else {
    drawW = width * zoom;
    drawH = drawW / imgAspect;
  }
  const dx = (width - drawW) * 0.5 + panX * width;
  const dy = (height - drawH) * 0.5 + panY * height;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

// Natural bottom photographic dark scrim so crisp white editorial type reads effortlessly
function drawEditorialScrim(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  startFrac = 0.42,
  maxOpacity = 0.88
): void {
  const grad = ctx.createLinearGradient(0, height * startFrac, 0, height);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.55, `rgba(0,0,0,${(maxOpacity * 0.55).toFixed(2)})`);
  grad.addColorStop(1, `rgba(0,0,0,${maxOpacity.toFixed(2)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, height * startFrac, width, height * (1 - startFrac));
}

// Directional 180°-shutter motion blur wrapper (multi-tap smear strictly along vx, vy)
function drawWithDirectionalBlur(
  ctx: CanvasRenderingContext2D,
  vx: number,
  vy: number,
  enabled: boolean,
  drawFn: () => void
): void {
  const mag = Math.hypot(vx, vy);
  if (!enabled || mag < 0.8) {
    drawFn();
    return;
  }
  const taps = 5;
  const baseAlpha = ctx.globalAlpha;
  ctx.save();
  for (let i = 0; i < taps; i++) {
    const f = i / (taps - 1) - 0.5;
    const w = 1 - Math.abs(f) * 1.1;
    ctx.save();
    ctx.globalAlpha = baseAlpha * (w / 3.1);
    ctx.translate(vx * f, vy * f);
    drawFn();
    ctx.restore();
  }
  ctx.restore();
}

function cursorBlinkOn(timeSec: number, forceSolid = false): boolean {
  if (forceSolid) return true;
  return Math.floor(timeSec / 0.42) % 2 === 0;
}

// Fit a font size so `text` never overflows `maxW`
function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  desiredPx: number,
  maxW: number,
  weight: number,
  family = FONT_SANS
): number {
  ctx.font = `${weight} ${desiredPx}px ${family}`;
  const measured = ctx.measureText(text).width;
  if (measured <= maxW || measured <= 1) return desiredPx;
  return Math.max(14, Math.floor(desiredPx * (maxW / measured)));
}

// Subtle monochrome film grain overlay
let grainCanvas: HTMLCanvasElement | null = null;
function drawSubtleGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number
): void {
  if (typeof document === 'undefined') return;
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 160;
    grainCanvas.height = 160;
    const gctx = grainCanvas.getContext('2d')!;
    const imgData = gctx.createImageData(160, 160);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0;
      imgData.data[i] = v;
      imgData.data[i + 1] = v;
      imgData.data[i + 2] = v;
      imgData.data[i + 3] = Math.floor(Math.random() * 14);
    }
    gctx.putImageData(imgData, 0, 0);
  }
  const ox = Math.floor((timeSec * 24 * 37) % 160);
  const oy = Math.floor((timeSec * 24 * 61) % 160);
  ctx.save();
  ctx.globalAlpha = 0.5;
  const pat = ctx.createPattern(grainCanvas, 'repeat');
  if (pat) {
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pat;
    ctx.fillRect(ox, oy, w, h);
  }
  ctx.restore();
}

// ── MAIN FRAME RENDERER (15.00s · 5 Tight Acts) ──
export function renderRoyalMileFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layersInput?: Partial<RoyalMileLayerFlags>,
  copyInput?: Partial<RoyalMileCustomCopy>,
  customImages?: Partial<Record<RoyalMileSlotKey, HTMLImageElement>>
): void {
  const layers: RoyalMileLayerFlags = {
    ...DEFAULT_ROYAL_MILE_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: RoyalMileCustomCopy = {
    ...DEFAULT_ROYAL_MILE_COPY,
    ...(copyInput ?? {}),
  };

  const t =
    ((timeSec % ROYAL_MILE_DURATION) + ROYAL_MILE_DURATION) % ROYAL_MILE_DURATION;
  const minDim = Math.min(width, height);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const blurOn = layers.directionalMotionBlur;

  // Pitch #000000 canvas
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  // =========================================================================
  // ACT 1 (0.00s – 2.60s): Oversized 2-Line Centered Typewriter Hook
  // Bold scale filling ~84% width so there's zero timid negative space!
  // =========================================================================
  if (t < 2.60) {
    const topStr = (copy.hookTop || "It's not just").trim();
    const botA = (copy.hookBoldA || 'a touring tyre.').trim();
    const botB = (copy.hookBoldB || 'built to last.').trim();
    const maxW = width * 0.86;
    const baseSize = Math.round(minDim * 0.112);
    const fontSize = Math.min(
      fitFontSize(ctx, topStr, baseSize, maxW, 400),
      fitFontSize(ctx, botA, baseSize, maxW, 800),
      fitFontSize(ctx, botB, baseSize, maxW, 800)
    );
    const lineGap = fontSize * 1.14;
    const yTop = cy - lineGap * 0.5;
    const yBot = cy + lineGap * 0.5;
    const cursorW = Math.max(3, minDim * 0.0055);
    const cursorH = fontSize * 1.06;

    // Cursor stretches into full-height vertical wipe bar (2.36s..2.60s)
    if (t >= 2.36) {
      const p = easeInOutQuart(invLerp(2.36, 2.60, t));
      const barH = lerp(cursorH, height, p);
      const barX = lerp(cx, width + cursorW, p);
      const barBlur = Math.sin(p * Math.PI) * minDim * 0.055;
      drawWithDirectionalBlur(ctx, barBlur, 0, blurOn, () => {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(barX - cursorW * 0.5, cy - barH * 0.5, cursorW, barH);
      });
      if (layers.subtleFilmGrain) drawSubtleGrain(ctx, width, height, t);
      return;
    }

    let visTop = '';
    let visBot = '';
    let blurX = 0;
    let isTyping = false;
    let cursorOnTop = false;

    const totalA = topStr.length + botA.length;

    if (t < 0.12) {
      cursorOnTop = true;
      isTyping = true;
    } else if (t < 0.68) {
      const p = easeOutCubic(invLerp(0.12, 0.68, t));
      const count = Math.ceil(p * totalA);
      visTop = topStr.slice(0, Math.min(count, topStr.length));
      visBot = count > topStr.length ? botA.slice(0, count - topStr.length) : '';
      cursorOnTop = count <= topStr.length;
      blurX = (1 - p) * minDim * 0.025;
      isTyping = true;
    } else if (t < 1.08) {
      visTop = topStr;
      visBot = botA;
    } else if (t < 1.34) {
      // Blurred backspace strictly on Line 2 back to empty Line 2!
      const p = easeInOutQuart(invLerp(1.08, 1.34, t));
      visTop = topStr;
      visBot = botA.slice(0, Math.round(lerp(botA.length, 0, p)));
      blurX = Math.sin(p * Math.PI) * minDim * 0.036;
      isTyping = true;
    } else if (t < 1.74) {
      // Punchy type-in of Line 2 Swap ("built to last.")
      const p = easeOutCubic(invLerp(1.34, 1.74, t));
      visTop = topStr;
      visBot = botB.slice(0, Math.ceil(p * botB.length));
      blurX = Math.sin(p * Math.PI) * minDim * 0.024;
      isTyping = true;
    } else if (t < 2.12) {
      visTop = topStr;
      visBot = botB;
    } else {
      // Fast blurred collapse of both lines straight into center cursor |
      const p = easeInOutQuart(invLerp(2.12, 2.36, t));
      const totalB = topStr.length + botB.length;
      const count = Math.round(lerp(totalB, 0, p));
      visTop = topStr.slice(0, Math.min(count, topStr.length));
      visBot = count > topStr.length ? botB.slice(0, count - topStr.length) : '';
      cursorOnTop = count <= topStr.length;
      blurX = Math.sin(p * Math.PI) * minDim * 0.042;
      isTyping = true;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';

    // Top line (Regular 400)
    if (visTop) {
      drawWithDirectionalBlur(ctx, cursorOnTop ? blurX : 0, 0, blurOn, () => {
        ctx.font = `400 ${fontSize}px ${FONT_SANS}`;
        ctx.fillText(visTop, cx, yTop);
      });
    }

    // Bottom line (Bold 800)
    if (visBot) {
      drawWithDirectionalBlur(ctx, !cursorOnTop ? blurX : 0, 0, blurOn, () => {
        ctx.font = `800 ${fontSize}px ${FONT_SANS}`;
        ctx.fillText(visBot, cx, yBot);
      });
    }

    // Live trailing cursor |
    if (cursorBlinkOn(t, isTyping)) {
      let caretX = cx;
      let caretY = yTop;
      if (cursorOnTop) {
        ctx.font = `400 ${fontSize}px ${FONT_SANS}`;
        caretX = cx + ctx.measureText(visTop).width * 0.5 + minDim * 0.009;
        caretY = yTop;
      } else {
        ctx.font = `800 ${fontSize}px ${FONT_SANS}`;
        caretX = cx + ctx.measureText(visBot).width * 0.5 + minDim * 0.009;
        caretY = yBot;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(caretX, caretY - cursorH * 0.5, cursorW, cursorH);
    }
  }

  // =========================================================================
  // ACT 2 (2.60s – 6.00s): Full-Bleed Edge-to-Edge Vertical Bar-Wipe
  //   Sweep 1 (R->L): Opens Plate 01 (Hero 3/4 Tyre) 100% full-bleed + ROYAL BLACK / ROYAL MILE
  //   Sweep 2 (L->R): Directly wipes Plate 01 -> Plate 02 (4-Groove Tread Macro) 100% full-bleed!
  //   Sweep 3 (R->L): Cleanly wipes into pitch black for Act 3!
  // =========================================================================
  else if (t < 6.00) {
    const barW = Math.max(3, minDim * 0.0055);
    const padX = width * 0.075;

    let barX = 0;
    let barVel = 0;
    let p1Left = width;
    let p1Right = width;
    let p2Left = 0;
    let p2Right = 0;
    let showBar = true;

    if (t < 3.06) {
      // Sweep 1: Right -> Left unveiling FULL-BLEED Hero Tyre!
      const p = easeOutExpo(invLerp(2.60, 3.06, t));
      barX = lerp(width, padX, p);
      barVel = -(1 - p) * minDim * 0.075;
      p1Left = barX;
      p1Right = width;
    } else if (t < 4.18) {
      // Hold 1: Full-bleed Hero Tyre (Plate 01) with subtle push-in
      barX = padX;
      p1Left = 0;
      p1Right = width;
      showBar = false; // clean parked hairline only beside the text block, not splitting the tyre!
    } else if (t < 4.64) {
      // Sweep 2: Left -> Right simultaneous FULL-BLEED squeegee wipe: Plate 01 -> Plate 02!!
      const p = easeInOutQuart(invLerp(4.18, 4.64, t));
      barX = lerp(0, width, p);
      barVel = Math.sin(p * Math.PI) * minDim * 0.085;
      p1Left = barX;
      p1Right = width;
      p2Left = 0;
      p2Right = barX;
    } else if (t < 5.66) {
      // Hold 2: Full-bleed 4-Groove Wet Tread Macro (Plate 02)
      barX = width - padX;
      p2Left = 0;
      p2Right = width;
      showBar = false;
    } else {
      // Sweep 3: Right -> Left wiping Plate 02 cleanly to pitch black for Act 3!
      const p = easeInOutQuart(invLerp(5.66, 6.00, t));
      barX = lerp(width, 0, p);
      barVel = -Math.sin(p * Math.PI) * minDim * 0.085;
      p2Left = 0;
      p2Right = barX;
    }

    // ── SCENE 2A: FULL-BLEED Plate 01 (Hero 3/4 Tyre) + Oversized Lower Typography ──
    if (p1Right > p1Left + 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(p1Left, 0, p1Right - p1Left, height);
      ctx.clip();

      if (layers.fullBleedPhotography) {
        const heroImg = getSlotImage('heroTyre', customImages);
        const zoom1 = lerp(1.00, 1.07, invLerp(2.60, 4.64, t));
        drawFullBleedPhoto(ctx, heroImg, width, height, zoom1, 0, -0.055);
        drawEditorialScrim(ctx, width, height, 0.56, 0.90);
      }

      const titleSize = fitFontSize(
        ctx,
        copy.brandName.toUpperCase(),
        Math.round(minDim * 0.118),
        width * 0.80,
        800
      );
      const subSize = Math.round(titleSize * 0.56);
      const textX = padX + minDim * 0.036;
      const baseY = height * 0.785;

      // Crisp docked vertical editorial bar strictly framing the 2-line title lockup
      const accentH = titleSize * 1.65;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(padX, baseY - accentH * 0.5, barW, accentH);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${titleSize}px ${FONT_SANS}`;
      ctx.fillText(copy.brandName.toUpperCase(), textX, baseY - titleSize * 0.30);

      // Masked upward reveal of ROYAL MILE subtitle
      const subP = easeOutExpo(invLerp(3.04, 3.44, t));
      const subY = baseY + titleSize * 0.44;
      ctx.save();
      ctx.beginPath();
      ctx.rect(textX, subY - subSize * 0.72, width, subSize * 1.44);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = `400 ${subSize}px ${FONT_SANS}`;
      ctx.fillText(copy.modelName.toUpperCase(), textX, subY + (1 - subP) * subSize * 1.25);
      ctx.restore();

      ctx.restore();
    }

    // ── SCENE 2B: FULL-BLEED Plate 02 (4-Groove Wet Tread Macro) + Oversized Right-Docked Copy ──
    if (p2Right > p2Left + 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(p2Left, 0, p2Right - p2Left, height);
      ctx.clip();

      if (layers.fullBleedPhotography) {
        const treadImg = getSlotImage('treadMacro', customImages);
        const zoom2 = lerp(1.01, 1.09, invLerp(4.18, 6.00, t));
        const panY = lerp(-0.02, 0.02, invLerp(4.18, 6.00, t));
        drawFullBleedPhoto(ctx, treadImg, width, height, zoom2, 0, panY);
        drawEditorialScrim(ctx, width, height, 0.52, 0.88);
      }

      const lineSize = Math.round(minDim * 0.098);
      const lineStep = lineSize * 1.12;
      const baseY = height * 0.775;
      const rightEdge = width - padX - minDim * 0.036;

      // Docked vertical bar on RIGHT framing the 2-line punchline (exact Bombay Act 3 alternation!)
      const accentH = lineSize * 2.08;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(width - padX - barW, baseY - accentH * 0.5, barW, accentH);

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${lineSize}px ${FONT_SANS}`;
      ctx.fillText('Four wide', rightEdge, baseY - lineStep * 0.48);

      // Line 2 drops smoothly from tight clip mask right underneath Line 1!
      const dropP = easeOutExpo(invLerp(4.62, 5.02, t));
      const y2 = baseY + lineStep * 0.52;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y2 - lineSize * 0.65, width, lineSize * 1.3);
      ctx.clip();
      drawWithDirectionalBlur(ctx, 0, (1 - dropP) * 18, blurOn, () => {
        ctx.font = `400 ${lineSize}px ${FONT_SANS}`;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillText('water grooves.', rightEdge, y2 + (1 - dropP) * lineSize * 1.15);
      });
      ctx.restore();

      ctx.restore();
    }

    // ── Sweeping Full-Height Vertical Bar | During Active Wipes ──
    if (showBar) {
      drawWithDirectionalBlur(ctx, barVel, 0, blurOn, () => {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(barX - barW * 0.5, 0, barW, height);
      });
    }
  }

  // =========================================================================
  // ACT 3 (6.00s – 9.60s): Monumental Full-Frame 4-Row Staggered Stairstep
  // + Bombay Per-Line Masked Slot-Roll Cascade (Dominates entire canvas!)
  // =========================================================================
  else if (t < 9.60) {
    const fadeOut = 1 - easeInOutQuart(invLerp(9.28, 9.58, t));
    ctx.save();
    ctx.globalAlpha = fadeOut;

    const isWide = width > height * 1.15;
    // Huge monumental type filling the canvas boldly with tight leading!
    const desiredHero = Math.round(minDim * (isWide ? 0.148 : 0.136));
    const heroSize = Math.min(
      fitFontSize(ctx, 'for quiet miles.', desiredHero, width * 0.78, 800),
      fitFontSize(ctx, 'wide grooves.', desiredHero, width * 0.78, 800)
    );
    const rowStep = heroSize * 1.24;
    const baseTopY = cy - rowStep * 1.5;

    interface StairRow {
      xFrac: number;
      enterT: number;
      swapT: number;
      mode: 'vertical' | 'horizontal';
      a: { text: string; bold: boolean };
      b: { text: string; bold: boolean };
    }

    const rows: StairRow[] = [
      {
        xFrac: 0.08,
        enterT: 6.10,
        swapT: 7.72,
        mode: 'vertical',
        a: { text: 'Four', bold: false },
        b: { text: 'Built', bold: false },
      },
      {
        xFrac: 0.18,
        enterT: 6.34,
        swapT: 7.98,
        mode: 'vertical',
        a: { text: 'wide grooves.', bold: true },
        b: { text: 'for wet roads.', bold: true },
      },
      {
        xFrac: 0.10,
        enterT: 6.60,
        swapT: 8.24,
        mode: 'horizontal',
        a: { text: 'Five', bold: false },
        b: { text: 'Built', bold: false },
      },
      {
        xFrac: 0.17,
        enterT: 6.84,
        swapT: 8.50,
        mode: 'vertical',
        a: { text: 'quiet pitches.', bold: true },
        b: { text: 'for quiet miles.', bold: true },
      },
    ];

    rows.forEach((row, idx) => {
      if (t < row.enterT) return;
      const yRow = baseTopY + idx * rowStep;
      const xRow = width * row.xFrac;
      const clipH = heroSize * 1.16;

      const enterP = easeOutExpo(invLerp(row.enterT, row.enterT + 0.28, t));
      const swapP = easeInOutQuart(invLerp(row.swapT, row.swapT + 0.32, t));

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, yRow - clipH * 0.52, width, clipH);
      ctx.clip();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';

      if (swapP <= 0.001) {
        const slideX = (1 - enterP) * minDim * 0.055;
        const bVx = (1 - enterP) * minDim * 0.04;
        ctx.globalAlpha = fadeOut * clamp(enterP * 1.6, 0, 1);
        drawWithDirectionalBlur(ctx, bVx, 0, blurOn, () => {
          ctx.font = `${row.a.bold ? 800 : 400} ${heroSize}px ${FONT_SANS}`;
          ctx.fillText(row.a.text, xRow + slideX, yRow);
        });
      } else if (swapP < 0.999) {
        const speed = Math.sin(swapP * Math.PI);
        if (row.mode === 'vertical') {
          const travel = clipH * 1.04;
          const bVy = speed * heroSize * 0.30;
          drawWithDirectionalBlur(ctx, 0, bVy, blurOn, () => {
            ctx.font = `${row.a.bold ? 800 : 400} ${heroSize}px ${FONT_SANS}`;
            ctx.fillText(row.a.text, xRow, yRow + swapP * travel);

            ctx.font = `${row.b.bold ? 800 : 400} ${heroSize}px ${FONT_SANS}`;
            ctx.fillText(row.b.text, xRow, yRow - (1 - swapP) * travel);
          });
        } else {
          const travelX = minDim * 0.30;
          const bVx = speed * minDim * 0.06;
          drawWithDirectionalBlur(ctx, bVx, 0, blurOn, () => {
            ctx.globalAlpha = fadeOut * (1 - swapP);
            ctx.font = `${row.a.bold ? 800 : 400} ${heroSize}px ${FONT_SANS}`;
            ctx.fillText(row.a.text, xRow + swapP * travelX, yRow);

            ctx.globalAlpha = fadeOut * swapP;
            ctx.font = `${row.b.bold ? 800 : 400} ${heroSize}px ${FONT_SANS}`;
            ctx.fillText(row.b.text, xRow - (1 - swapP) * travelX, yRow);
          });
        }
      } else {
        ctx.font = `${row.b.bold ? 800 : 400} ${heroSize}px ${FONT_SANS}`;
        ctx.fillText(row.b.text, xRow, yRow);
      }

      ctx.restore();
    });

    ctx.restore();
  }

  // =========================================================================
  // ACT 4 (9.60s – 12.50s): Full-Bleed Wet Road Action (Plate 03)
  // + Oversized 2-Line Locked-Prefix Vertical Slot-Roll Overlay (Zero Boxes!)
  // =========================================================================
  else if (t < 12.50) {
    const enterFade = easeOutCubic(invLerp(9.60, 9.86, t));
    const exitFade = 1 - easeInOutQuart(invLerp(12.22, 12.50, t));
    const alpha = enterFade * exitFade;

    ctx.save();
    ctx.globalAlpha = alpha;

    // 100% Full-Bleed Wet Road Action Photography
    if (layers.fullBleedPhotography) {
      const roadImg = getSlotImage('wetRoad', customImages);
      const zoom = lerp(1.01, 1.09, invLerp(9.60, 12.50, t));
      drawFullBleedPhoto(ctx, roadImg, width, height, zoom, 0, -0.015);
      drawEditorialScrim(ctx, width, height, 0.50, 0.88);
    }

    // Oversized 2-Line Editorial Lockup anchored cleanly on lower third
    const padX = width * 0.08;
    const prefixText = 'Engineered for';
    const suffixes = ['wet grip.', 'even wear.', 'quiet miles.'];
    const baseSize = Math.round(minDim * 0.118);
    const fontSize = Math.min(
      fitFontSize(ctx, prefixText, baseSize, width * 0.84, 400),
      fitFontSize(ctx, 'quiet miles.', baseSize, width * 0.84, 800)
    );
    const lineStep = fontSize * 1.12;
    const yPrefix = height * 0.725;
    const ySuffix = yPrefix + lineStep;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = `400 ${fontSize}px ${FONT_SANS}`;
    ctx.fillText(prefixText, padX, yPrefix);

    // Tight 1-line clip mask for vertical slot-roll cycling suffixes
    const clipH = fontSize * 1.20;
    ctx.save();
    ctx.beginPath();
    ctx.rect(padX - 4, ySuffix - clipH * 0.5, width - padX + 4, clipH);
    ctx.clip();

    const roll1 = easeInOutQuart(invLerp(10.46, 10.74, t));
    const roll2 = easeInOutQuart(invLerp(11.34, 11.62, t));

    ctx.font = `800 ${fontSize}px ${FONT_SANS}`;
    ctx.fillStyle = '#FFFFFF';
    if (t < 10.46) {
      ctx.fillText(suffixes[0], padX, ySuffix);
    } else if (t < 10.74) {
      const vy = Math.sin(roll1 * Math.PI) * fontSize * 0.34;
      drawWithDirectionalBlur(ctx, 0, vy, blurOn, () => {
        ctx.fillText(suffixes[0], padX, ySuffix - roll1 * clipH);
        ctx.fillText(suffixes[1], padX, ySuffix + (1 - roll1) * clipH);
      });
    } else if (t < 11.34) {
      ctx.fillText(suffixes[1], padX, ySuffix);
    } else if (t < 11.62) {
      const vy = Math.sin(roll2 * Math.PI) * fontSize * 0.34;
      drawWithDirectionalBlur(ctx, 0, vy, blurOn, () => {
        ctx.fillText(suffixes[1], padX, ySuffix - roll2 * clipH);
        ctx.fillText(suffixes[2], padX, ySuffix + (1 - roll2) * clipH);
      });
    } else {
      ctx.fillText(suffixes[2], padX, ySuffix);
    }
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // ACT 5 (12.50s – 15.00s): Bold Typewriter Callback + Pure Typographic Outro
  // (Zero clip-art crown, zero prices — pure confident Swiss brand lockup!)
  // =========================================================================
  else {
    if (t < 13.68) {
      const raw = (copy.payoffLine || 'Everyday touring.').trim();
      const fontSize = fitFontSize(ctx, raw, Math.round(minDim * 0.105), width * 0.84, 800);
      const cursorW = Math.max(3, minDim * 0.0052);
      const cursorH = fontSize * 1.06;

      let vis = raw;
      let blurX = 0;
      let isTyping = false;

      if (t < 13.02) {
        const p = easeOutCubic(invLerp(12.52, 13.02, t));
        vis = raw.slice(0, Math.ceil(p * raw.length));
        blurX = (1 - p) * minDim * 0.025;
        isTyping = true;
      } else if (t < 13.40) {
        vis = raw;
      } else {
        const p = easeInOutQuart(invLerp(13.40, 13.68, t));
        vis = raw.slice(0, Math.round(lerp(raw.length, 0, p)));
        blurX = Math.sin(p * Math.PI) * minDim * 0.036;
        isTyping = true;
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${fontSize}px ${FONT_SANS}`;
      const tw = ctx.measureText(vis).width;

      drawWithDirectionalBlur(ctx, blurX, 0, blurOn, () => {
        ctx.fillText(vis, cx, cy);
      });

      if (cursorBlinkOn(t, isTyping)) {
        ctx.fillRect(cx + tw * 0.5 + minDim * 0.009, cy - cursorH * 0.5, cursorW, cursorH);
      }
    } else {
      // Pure confident monochrome brand lockup (Bombay Act 7 restraint!)
      const wordP = easeOutCubic(invLerp(13.72, 14.12, t));
      const subP = easeOutCubic(invLerp(13.98, 14.38, t));

      // 1. Massive condensed tracked brand wordmark: ROYAL BLACK
      ctx.save();
      ctx.globalAlpha = wordP;
      const brandStr = (copy.brandName || 'ROYAL BLACK').toUpperCase();
      const brandSize = fitFontSize(ctx, brandStr, Math.round(minDim * 0.145), width * 0.84, 700, FONT_COND);
      ctx.font = `700 ${brandSize}px ${FONT_COND}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(brandStr, cx, cy - brandSize * 0.24);
      ctx.restore();

      // 2. Wide-tracked clean model name: ROYAL MILE
      ctx.save();
      ctx.globalAlpha = subP;
      const modelStr = (copy.modelName || 'ROYAL MILE').toUpperCase();
      const modelSize = Math.round(minDim * 0.048);
      ctx.font = `500 ${modelSize}px ${FONT_SANS}`;
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      const chars = Array.from(modelStr);
      const track = minDim * 0.018;
      let totalW = 0;
      const widths = chars.map((ch) => {
        const w = ctx.measureText(ch).width;
        totalW += w;
        return w;
      });
      totalW += track * Math.max(0, chars.length - 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      let mx = cx - totalW * 0.5;
      const my = cy + brandSize * 0.44;
      for (let i = 0; i < chars.length; i++) {
        ctx.fillText(chars[i], mx, my);
        mx += widths[i] + track;
      }

      // 3. Restrained minimal spec line (no prices!)
      if (copy.specFooter.trim()) {
        ctx.textAlign = 'center';
        ctx.font = `400 ${Math.round(minDim * 0.024)}px ${FONT_SANS}`;
        ctx.fillStyle = 'rgba(255,255,255,0.48)';
        ctx.fillText(copy.specFooter.toUpperCase(), cx, cy + brandSize * 0.94);
      }
      ctx.restore();
    }
  }

  if (layers.subtleFilmGrain) {
    drawSubtleGrain(ctx, width, height, t);
  }
}
