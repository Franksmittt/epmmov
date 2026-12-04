import {
  DEFAULT_KDP_ARROWS_COPY,
  DEFAULT_KDP_ARROWS_LAYERS,
  KDP_ARROWS_DURATION,
  KdpArrowsCustomCopy,
  KdpArrowsLayerFlags,
} from './kdpArrowsTimeline';

import roofHeroWideUrl from '../assets/images/kdp_roof_hero_wide_1796385439523.jpg';
import roofPressureWashUrl from '../assets/images/kdp_roof_pressure_wash_1796385440243.jpg';
import roofFinishedHomeUrl from '../assets/images/kdp_roof_finished_home_1796385442309.jpg';
import roofBeforeWeatheredUrl from '../assets/images/kdp_roof_before_weathered_1796386496319.jpg';
import roofPainterPortraitUrl from '../assets/images/kdp_roof_painter_portrait_1796386496682.jpg';
import roofTileMacroSheenUrl from '../assets/images/kdp_roof_tile_macro_sheen_1796386497002.jpg';
import roofIbrSprayUrl from '../assets/images/kdp_roof_ibr_sheeting_spray_1796386497606.jpg';

const KDP_OFFICIAL_LOGO_URL = '/assets/aistudio/kdp_of_b0158fb0.png';

export interface KdpArrowsRenderOptions {
  layers?: Partial<KdpArrowsLayerFlags>;
  customCopy?: Partial<KdpArrowsCustomCopy>;
  customImages?: HTMLImageElement[];
}

interface ArrowPlateBank {
  heroWide: HTMLImageElement;
  beforeWeathered: HTMLImageElement;
  tileMacroSheen: HTMLImageElement;
  pressureWash: HTMLImageElement;
  ibrSpray: HTMLImageElement;
  painterPortrait: HTMLImageElement;
  finishedHome: HTMLImageElement;
  logo: HTMLImageElement;
}

let cachedBank: ArrowPlateBank | null = null;

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.src = src;
  return img;
}

function getBank(): ArrowPlateBank {
  if (!cachedBank) {
    cachedBank = {
      heroWide: loadImage(roofHeroWideUrl),
      beforeWeathered: loadImage(roofBeforeWeatheredUrl),
      tileMacroSheen: loadImage(roofTileMacroSheenUrl),
      pressureWash: loadImage(roofPressureWashUrl),
      ibrSpray: loadImage(roofIbrSprayUrl),
      painterPortrait: loadImage(roofPainterPortraitUrl),
      finishedHome: loadImage(roofFinishedHomeUrl),
      logo: loadImage(KDP_OFFICIAL_LOGO_URL),
    };
  }
  return cachedBank;
}

function isReady(img: HTMLImageElement | null | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function seg(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function easeOutExpo(x: number): number {
  return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x);
}

function easeInExpo(x: number): number {
  return x <= 0 ? 0 : Math.pow(2, 9 * (x - 1));
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Draws the exact 8-ray geometric white asterisk (*) measured at 96×96px on 720×900.
 */
function drawAsterisk(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeW: number,
  color: string,
  rotationRad = 0,
  alpha = 1
): void {
  if (alpha <= 0.005 || radius <= 0.5) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationRad);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeW;
  ctx.lineCap = 'butt';
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 4;
    const dx = Math.cos(ang) * radius;
    const dy = Math.sin(ang) * radius;
    ctx.beginPath();
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a razor-crisp minimalist horizontal arrow (→ if dir === 1, ← if dir === -1).
 * Exact reference geometry: horizontal shaft + 45° chevron head, sharp miter join, uniform stroke.
 * Tip sits at (tipX, cy) so it hugs the outer vertical edge of the media rectangle cleanly!
 */
function drawHorizontalArrow(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  cy: number,
  dir: 1 | -1,
  size: number,
  strokeW: number,
  color: string,
  alpha = 1
): void {
  if (alpha <= 0.005 || size <= 1) return;
  const shaftLen = size;
  const headLen = size * 0.44;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeW;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';

  // Horizontal shaft
  ctx.beginPath();
  ctx.moveTo(tipX - dir * shaftLen, cy);
  ctx.lineTo(tipX - dir * (strokeW * 0.3), cy);
  ctx.stroke();

  // 45° Chevron head
  ctx.beginPath();
  ctx.moveTo(tipX - dir * headLen, cy - headLen);
  ctx.lineTo(tipX, cy);
  ctx.lineTo(tipX - dir * headLen, cy + headLen);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws an image with cover framing inside (rx, ry, rw, rh).
 */
function drawCoverInRect(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  fallbackColor: string,
  zoom = 1.0,
  focusX = 0.5,
  focusY = 0.5,
  allowPhotos = true
): void {
  if (rw <= 0.5 || rh <= 0.5) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rx, ry, rw, rh);
  ctx.clip();

  if (!allowPhotos || !isReady(img)) {
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.restore();
    return;
  }

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const scale = Math.max(rw / iw, rh / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = rx + (rw - dw) * focusX;
  const dy = ry + (rh - dh) * focusY;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawMicroTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  align: CanvasTextAlign,
  sizePx: number
): void {
  ctx.save();
  ctx.font = `700 ${sizePx}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function renderKdpArrowsFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rawTime: number,
  options?: KdpArrowsRenderOptions
): void {
  const t = ((rawTime % KDP_ARROWS_DURATION) + KDP_ARROWS_DURATION) % KDP_ARROWS_DURATION;
  const layers: KdpArrowsLayerFlags = { ...DEFAULT_KDP_ARROWS_LAYERS, ...options?.layers };
  const copy: KdpArrowsCustomCopy = { ...DEFAULT_KDP_ARROWS_COPY, ...options?.customCopy };
  const bank = getBank();

  const customImgs = (options?.customImages ?? []).filter(isReady);
  const pick = (slot: number, fallback: HTMLImageElement): HTMLImageElement => {
    if (customImgs.length > 0) return customImgs[slot % customImgs.length];
    return fallback;
  };

  const pHero = pick(0, bank.heroWide);
  const pBefore = pick(1, bank.beforeWeathered);
  const pAfterSheen = pick(2, bank.tileMacroSheen);
  const pHydro = pick(3, bank.pressureWash);
  const pIbrSpray = pick(4, bank.ibrSpray);
  const pPortrait = pick(5, bank.painterPortrait);
  const pHome = pick(6, bank.finishedHome);

  // Pitch black canvas stage (#000000)
  ctx.fillStyle = copy.bgHex;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  // Scale geometry proportionally to fit both 4:5 (720×900 native), 1:1, 9:16, and 16:9 cleanly!
  const refUnit = Math.min(w, h * 0.8); // equals 720 on 720×900
  const squareSide = refUnit * 0.745; // ~536px on 720×900 (matches measured 540px inner media)
  const portraitW = refUnit * 0.505; // ~364px on 720×900 (matches measured 472px total - arrows)
  const portraitH = squareSide * 1.04; // ~558px tall sleek portrait pillar
  const arrowSize = refUnit * 0.068; // ~49px arrow length
  const arrowStroke = Math.max(2.5, refUnit * 0.0115); // ~8.3px crisp architectural stroke
  const arrowGap = refUnit * 0.014; // Tight 10px breathing gap from outer media edge
  const asteriskRadius = refUnit * 0.066; // ~95px total diameter (exact 96×96px measured!)

  // =========================================================================
  // PHASE A (0.00s – 0.83s): Asterisk Hold → Split into Opposing Arrows (→ ←)
  // =========================================================================
  if (t < 0.83) {
    if (t < 0.53) {
      if (layers.asteriskMorph) {
        drawAsterisk(ctx, cx, cy, asteriskRadius, arrowStroke, copy.markHex, 0, 1);
      }
      return;
    }

    // 0.53s – 0.83s: Seamless morph from 8-ray asterisk into opposing diagonal arrows (→ ←)
    const p = easeInOutCubic(seg(t, 0.53, 0.83));
    const astAlpha = clamp01(1 - p * 1.65);
    if (layers.asteriskMorph && astAlpha > 0.01) {
      drawAsterisk(
        ctx,
        cx,
        cy,
        lerp(asteriskRadius, asteriskRadius * 0.78, p),
        arrowStroke,
        copy.markHex,
        p * (Math.PI / 4),
        astAlpha
      );
    }

    if (layers.cornerArrows) {
      const arrowAlpha = clamp01((p - 0.15) / 0.45);
      const sepX = lerp(refUnit * 0.01, refUnit * 0.065, p);
      const sepY = lerp(0, refUnit * 0.045, p);
      // TL points right (→), BR points left (←)
      drawHorizontalArrow(
        ctx,
        cx - sepX,
        cy - sepY,
        1,
        arrowSize,
        arrowStroke,
        copy.markHex,
        arrowAlpha
      );
      drawHorizontalArrow(
        ctx,
        cx + sepX,
        cy + sepY,
        -1,
        arrowSize,
        arrowStroke,
        copy.markHex,
        arrowAlpha
      );
    }
    return;
  }

  // =========================================================================
  // PHASE B (0.83s – 7.67s): The 4 Framed States & Opposing Corner Arrow Mechanics
  // Exact shutter pinches at 2.43s, 4.03s, 5.63s; final implosion 6.93s–7.67s
  // =========================================================================
  if (t < 7.67) {
    let boxW = squareSide;
    let boxH = squareSide;
    // Polarity: 'TL_BR' means Top-Left (→) + Bottom-Right (←); 'TR_BL' means Top-Right (←) + Bottom-Left (→)
    let polarity: 'TL_BR' | 'TR_BL' = 'TL_BR';
    let stateIdx: 1 | 2 | 3 | 4 = 1;

    if (t < 2.43) {
      // STATE 1: Single Square Hero (TL → / BR ←)
      stateIdx = 1;
      polarity = 'TL_BR';
      if (t < 1.24) {
        const p = easeOutExpo(seg(t, 0.83, 1.24));
        boxW = lerp(refUnit * 0.08, squareSide, p);
        boxH = lerp(refUnit * 0.08, squareSide, p);
      } else if (t > 2.1) {
        const p = easeInExpo(seg(t, 2.1, 2.43));
        boxW = squareSide;
        boxH = lerp(squareSide, 0, p);
      } else {
        boxW = squareSide;
        boxH = squareSide;
      }
    } else if (t < 4.03) {
      // STATE 2: 50/50 Before/After Split Square (TR ← / BL →)
      stateIdx = 2;
      polarity = 'TR_BL';
      boxW = squareSide;
      if (t < 2.86) {
        const p = easeOutExpo(seg(t, 2.43, 2.86));
        boxH = lerp(0, squareSide, p);
      } else if (t > 3.7) {
        const p = easeInExpo(seg(t, 3.7, 4.03));
        boxH = lerp(squareSide, 0, p);
      } else {
        boxH = squareSide;
      }
    } else if (t < 5.63) {
      // STATE 3: 50/50 Hydro-Wash / Airless Spray Split (TL → / BR ←)
      // Width narrows smoothly during pinch 3 (5.30s -> 5.63s)!
      stateIdx = 3;
      polarity = 'TL_BR';
      if (t < 4.46) {
        const p = easeOutExpo(seg(t, 4.03, 4.46));
        boxW = squareSide;
        boxH = lerp(0, squareSide, p);
      } else if (t > 5.3) {
        const p = easeInExpo(seg(t, 5.3, 5.63));
        const pw = easeInOutCubic(seg(t, 5.3, 5.75));
        boxW = lerp(squareSide, portraitW, pw);
        boxH = lerp(squareSide, 0, p);
      } else {
        boxW = squareSide;
        boxH = squareSide;
      }
    } else {
      // STATE 4: Sleek Portrait 2:3 Split Pillar (TR ← / BL →) -> 2D Implosion into Asterisk!
      stateIdx = 4;
      polarity = 'TR_BL';
      if (t < 6.07) {
        const p = easeOutExpo(seg(t, 5.63, 6.07));
        const pw = easeInOutCubic(seg(t, 5.3, 5.88));
        boxW = lerp(squareSide, portraitW, pw);
        boxH = lerp(0, portraitH, p);
      } else if (t < 6.93) {
        boxW = portraitW;
        boxH = portraitH;
      } else {
        // 6.93s – 7.40s: Smooth 2D implosion down to center, then arrows fuse back into 8-ray asterisk (7.38s–7.67s)
        const p = easeInExpo(seg(t, 6.93, 7.36));
        boxW = lerp(portraitW, 0, p);
        boxH = lerp(portraitH, 0, p);
      }
    }

    const left = cx - boxW * 0.5;
    const top = cy - boxH * 0.5;
    const right = cx + boxW * 0.5;
    const bottom = cy + boxH * 0.5;

    // 1. Render Framed Roof Media
    if (layers.splitFrames && boxW > 1 && boxH > 1) {
      if (stateIdx === 1) {
        const drift = 1.0 + (t - 0.83) * 0.035;
        drawCoverInRect(
          ctx,
          pHero,
          left,
          top,
          boxW,
          boxH,
          '#252B33',
          drift,
          0.5,
          0.48,
          layers.photoPlates
        );
      } else if (stateIdx === 2) {
        const halfH = boxH * 0.5;
        const drift = 1.02 + (t - 2.43) * 0.03;
        // TOP: Weathered Sun-Faded Roof BEFORE
        drawCoverInRect(
          ctx,
          pBefore,
          left,
          top,
          boxW,
          halfH,
          '#4F3A2F',
          drift,
          0.5,
          0.55,
          layers.photoPlates
        );
        // BOTTOM: Fresh Matte Anthracite Tile Coating Macro AFTER
        drawCoverInRect(
          ctx,
          pAfterSheen,
          left,
          top + halfH,
          boxW,
          halfH + 0.5,
          '#1E232A',
          drift,
          0.5,
          0.5,
          layers.photoPlates
        );
      } else if (stateIdx === 3) {
        const halfH = boxH * 0.5;
        const drift = 1.02 + (t - 4.03) * 0.03;
        // TOP: High-Pressure Roof Hydro-Wash Prep
        drawCoverInRect(
          ctx,
          pHydro,
          left,
          top,
          boxW,
          halfH,
          '#323C46',
          drift,
          0.5,
          0.45,
          layers.photoPlates
        );
        // BOTTOM: Commercial Backlit Airless IBR Spray Coating
        drawCoverInRect(
          ctx,
          pIbrSpray,
          left,
          top + halfH,
          boxW,
          halfH + 0.5,
          '#232930',
          drift,
          0.5,
          0.5,
          layers.photoPlates
        );
      } else if (stateIdx === 4) {
        const halfH = boxH * 0.5;
        const drift = 1.02 + (t - 5.63) * 0.025;
        // TOP: South African Roof Painter Craftsman Portrait
        drawCoverInRect(
          ctx,
          pPortrait,
          left,
          top,
          boxW,
          halfH,
          '#21272E',
          drift,
          0.5,
          0.28,
          layers.photoPlates
        );
        // BOTTOM: Finished Restored Suburban Krugersdorp Home
        drawCoverInRect(
          ctx,
          pHome,
          left,
          top + halfH,
          boxW,
          halfH + 0.5,
          '#1F242B',
          drift,
          0.5,
          0.52,
          layers.photoPlates
        );
      }
    }

    // Optional clean micro-labels (off by default to preserve 100% pure reference minimalism)
    if (layers.microLabels && boxH > squareSide * 0.55) {
      const tagSize = Math.max(10, Math.round(refUnit * 0.017));
      const tagY = bottom + refUnit * 0.036;
      const label =
        stateIdx === 1
          ? 'HIGHVELD ROOF COATING'
          : stateIdx === 2
          ? 'WEATHERED → MATTE CHARCOAL'
          : stateIdx === 3
          ? 'HYDRO-PREP · AIRLESS SPRAY'
          : 'CRAFT · RESTORED HOME';
      drawMicroTag(ctx, cx, tagY, label, 'center', tagSize);
    }

    // 2. Render Opposing Corner Arrows (or Final Re-Fusion into Asterisk at 7.30s–7.67s)
    if (t < 7.3) {
      if (layers.cornerArrows) {
        const cornerInset = Math.min(arrowSize * 0.06, boxH * 0.08);
        if (polarity === 'TL_BR') {
          // Top-Left arrow pointing RIGHT (→), Bottom-Right arrow pointing LEFT (←)
          drawHorizontalArrow(
            ctx,
            left - arrowGap,
            top + cornerInset,
            1,
            arrowSize,
            arrowStroke,
            copy.markHex,
            1
          );
          drawHorizontalArrow(
            ctx,
            right + arrowGap,
            bottom - cornerInset,
            -1,
            arrowSize,
            arrowStroke,
            copy.markHex,
            1
          );
        } else {
          // Top-Right arrow pointing LEFT (←), Bottom-Left arrow pointing RIGHT (→)
          drawHorizontalArrow(
            ctx,
            right + arrowGap,
            top + cornerInset,
            -1,
            arrowSize,
            arrowStroke,
            copy.markHex,
            1
          );
          drawHorizontalArrow(
            ctx,
            left - arrowGap,
            bottom - cornerInset,
            1,
            arrowSize,
            arrowStroke,
            copy.markHex,
            1
          );
        }
      }
    } else {
      // 7.30s – 7.67s: Opposing arrows pull together and fuse cleanly back into 8-ray Asterisk (*)
      const fuse = easeInOutCubic(seg(t, 7.3, 7.67));
      if (layers.cornerArrows) {
        const arrAlpha = clamp01(1 - fuse * 1.45);
        const sepX = lerp(refUnit * 0.045, refUnit * 0.004, fuse);
        const sepY = lerp(refUnit * 0.035, 0, fuse);
        drawHorizontalArrow(
          ctx,
          cx + sepX,
          cy - sepY,
          -1,
          arrowSize,
          arrowStroke,
          copy.markHex,
          arrAlpha
        );
        drawHorizontalArrow(
          ctx,
          cx - sepX,
          cy + sepY,
          1,
          arrowSize,
          arrowStroke,
          copy.markHex,
          arrAlpha
        );
      }
      if (layers.asteriskMorph) {
        const astAlpha = clamp01((fuse - 0.3) / 0.55);
        drawAsterisk(
          ctx,
          cx,
          cy,
          lerp(asteriskRadius * 0.72, asteriskRadius, easeOutCubic(fuse)),
          arrowStroke,
          copy.markHex,
          (1 - fuse) * (Math.PI / 4),
          astAlpha
        );
      }
    }
    return;
  }

  // =========================================================================
  // PHASE C (7.67s – 11.00s): Official Krugersdorp Painting Arrow-Bracket Outro
  // Loops seamlessly back into the exact 8-ray white asterisk at 10.72s!
  // =========================================================================
  if (!layers.outroLockup) {
    if (layers.asteriskMorph) {
      drawAsterisk(ctx, cx, cy, asteriskRadius, arrowStroke, copy.markHex, 0, 1);
    }
    return;
  }

  // 7.67s – 8.05s: Clean Asterisk breath
  if (t < 8.05) {
    if (layers.asteriskMorph) {
      drawAsterisk(ctx, cx, cy, asteriskRadius, arrowStroke, copy.markHex, 0, 1);
    }
    return;
  }

  // 10.75s – 11.00s: Resting Asterisk ready for seamless loop to 0.00s
  if (t >= 10.75) {
    if (layers.asteriskMorph) {
      drawAsterisk(ctx, cx, cy, asteriskRadius, arrowStroke, copy.markHex, 0, 1);
    }
    return;
  }

  // 8.05s – 10.75s: Horizontal Arrow-Bracket Expansion -> Official KDP Logo -> Smooth Close
  const openP = easeOutExpo(seg(t, 8.05, 8.65));
  const closeP = easeInExpo(seg(t, 10.22, 10.75));
  const span = clamp01(openP - closeP);

  const outroHalfSpan = refUnit * 0.375; // Wide horizontal bracket framing logo & typography
  const curHalfSpan = lerp(refUnit * 0.02, outroHalfSpan, span);

  // Brief asterisk spin-out at start (8.05–8.26) & spin-in at close (10.52–10.75)
  if (layers.asteriskMorph) {
    const startAst = clamp01(1 - seg(t, 8.05, 8.26));
    const endAst = seg(t, 10.52, 10.75);
    const astA = Math.max(startAst, endAst);
    if (astA > 0.01) {
      const rot = startAst > 0 ? (1 - startAst) * (Math.PI / 4) : (1 - endAst) * (Math.PI / 4);
      drawAsterisk(ctx, cx, cy, asteriskRadius, arrowStroke, copy.markHex, rot, astA);
    }
  }

  // Opposing horizontal white arrows (→ on left, ← on right) bracketing the brand center
  if (layers.cornerArrows) {
    const arrowVis = clamp01(seg(t, 8.1, 8.28)) * clamp01(1 - seg(t, 10.55, 10.72));
    if (arrowVis > 0.01) {
      drawHorizontalArrow(
        ctx,
        cx - curHalfSpan - arrowGap,
        cy,
        1,
        arrowSize,
        arrowStroke,
        copy.markHex,
        arrowVis
      );
      drawHorizontalArrow(
        ctx,
        cx + curHalfSpan + arrowGap,
        cy,
        -1,
        arrowSize,
        arrowStroke,
        copy.markHex,
        arrowVis
      );
    }
  }

  // Clipped Horizontal Reveal Aperture for Official KDP Logo + Unboxed Typography
  const revealW = Math.max(0, curHalfSpan * 2);
  if (revealW > 4) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - curHalfSpan, 0, revealW, h);
    ctx.clip();

    const contentAlpha = clamp01(seg(t, 8.18, 8.55)) * clamp01(1 - seg(t, 10.25, 10.58));
    ctx.globalAlpha = contentAlpha;

    // 1. Official Krugersdorp Painting Paint-Roller PNG Logo (/assets/aistudio/kdp_of_b0158fb0.png)
    const logoMaxW = outroHalfSpan * 1.18;
    const logoMaxH = refUnit * 0.24;
    let logoBottomY = cy - refUnit * 0.015;

    if (isReady(bank.logo)) {
      const aspect = bank.logo.naturalWidth / bank.logo.naturalHeight;
      let dw = logoMaxW;
      let dh = dw / aspect;
      if (dh > logoMaxH) {
        dh = logoMaxH;
        dw = dh * aspect;
      }
      const logoScale = lerp(0.92, 1.0, easeOutCubic(seg(t, 8.15, 8.7)));
      dw *= logoScale;
      dh *= logoScale;
      const logoTopY = cy - dh * 0.92;
      ctx.drawImage(bank.logo, cx - dw * 0.5, logoTopY, dw, dh);
      logoBottomY = logoTopY + dh;
    }

    // 2. Center-out Highveld Terracotta Accent Rule (#C85A32)
    const ruleP = easeOutCubic(seg(t, 8.35, 8.85));
    const ruleW = outroHalfSpan * 0.56 * ruleP;
    const ruleY = logoBottomY + refUnit * 0.036;
    ctx.fillStyle = copy.accentHex;
    ctx.fillRect(cx - ruleW * 0.5, ruleY, ruleW, Math.max(2, refUnit * 0.004));

    // 3. Brand Wordmark: KRUGERSDORP PAINTING
    const brandText = (copy.outroBrand || 'KRUGERSDORP PAINTING').trim().toUpperCase();
    const brandSize = Math.round(refUnit * 0.044);
    ctx.font = `800 ${brandSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.fillStyle = '#F5F4F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const brandY = ruleY + refUnit * 0.032;
    ctx.fillText(brandText, cx, brandY);

    // 4. Crisp Unboxed Service Metadata (Zero Pills)
    const svcSize = Math.max(10, Math.round(refUnit * 0.02));
    ctx.font = `600 ${svcSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.fillStyle = 'rgba(225, 213, 206, 0.8)';
    const svcText = (copy.outroServices || 'ROOF PAINTING · WATERPROOFING').trim().toUpperCase();
    ctx.fillText(svcText, cx, brandY + brandSize * 1.32);

    const ctaText = (copy.outroCta || 'FREE QUOTES · WEST RAND').trim().toUpperCase();
    if (ctaText) {
      ctx.font = `600 ${Math.max(9, Math.round(svcSize * 0.88))}px "Inter", "Helvetica Neue", Arial, sans-serif`;
      ctx.fillStyle = 'rgba(200, 90, 50, 0.92)';
      ctx.fillText(ctaText, cx, brandY + brandSize * 1.32 + svcSize * 1.65);
    }

    ctx.restore();
  }
}
