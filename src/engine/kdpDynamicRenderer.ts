import {
  DEFAULT_KDP_DYNAMIC_COPY,
  DEFAULT_KDP_DYNAMIC_LAYERS,
  KDP_DYNAMIC_DURATION,
  KdpDynamicCustomCopy,
  KdpDynamicLayerFlags,
} from './kdpDynamicTimeline';

// 6 Exclusive Phase-2 & Phase-3 Logic-Proof Smartphone Photos for Krugersdorp Painting (Zero overlap with other videos)
import roofSplitUrl from '../assets/images/kdp_dyn_roof_split_1797174015879.jpg';
import boundaryFenceUrl from '../assets/images/kdp_dyn_boundary_fence_1797174018644.jpg';
import wallPrepUrl from '../assets/images/kdp_dyn_wall_prep_1797174017777.jpg';
import courtyardGateUrl from '../assets/images/kdp_dyn_courtyard_gate_1797174018309.jpg';
import parapetWaterproofUrl from '../assets/images/kdp_dyn_parapet_waterproof_1797174021230.jpg';
import vacantBedroomUrl from '../assets/images/kdp_dyn_vacant_bedroom_1797174020506.jpg';

const PHOTO_URLS = [
  roofSplitUrl, // 0: Half-coated Double Roman concrete tile roof split
  boundaryFenceUrl, // 1: Freshly painted boundary wall + facebrick pillars + 8-line electric fence
  wallPrepUrl, // 2: Exterior side-passage crack-fill & first-coat progress + drop sheet
  courtyardGateUrl, // 3: Townhouse courtyard wall + black steel palisade gate + bucket & hose
  parapetWaterproofUrl, // 4: Flat concrete parapet roof deck fiber waterproofing
  vacantBedroomUrl, // 5: Freshly painted empty Krugersdorp bedroom + 75mm coved cornice
];

const photoCache = new Map<string, HTMLImageElement>();

function getPhoto(url: string): HTMLImageElement | null {
  let img = photoCache.get(url);
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    photoCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

if (typeof window !== 'undefined') {
  for (const url of PHOTO_URLS) getPhoto(url);
}

// Reusable offscreen canvas for the Scene 7 white knockout photo-masked typography
let knockoutCanvas: HTMLCanvasElement | null = null;
function getKnockoutCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!knockoutCanvas) {
    knockoutCanvas = document.createElement('canvas');
  }
  if (knockoutCanvas.width !== w || knockoutCanvas.height !== h) {
    knockoutCanvas.width = w;
    knockoutCanvas.height = h;
  }
  return knockoutCanvas;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function drawMidnightBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layers: KdpDynamicLayerFlags,
  copy: KdpDynamicCustomCopy
) {
  if (!layers.midnightBackdrop) {
    ctx.fillStyle = '#07070A';
    ctx.fillRect(0, 0, w, h);
    return;
  }
  const grad = ctx.createLinearGradient(0, 0, w * 0.95, h);
  grad.addColorStop(0, copy.bgTopHex || '#0B0414');
  grad.addColorStop(0.55, '#070B2A');
  grad.addColorStop(1, copy.bgBottomHex || '#00174A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient royal-blue glow bottom-right matching reference gradient
  const glow = ctx.createRadialGradient(w * 0.85, h * 0.86, 0, w * 0.85, h * 0.86, Math.max(w, h) * 0.72);
  glow.addColorStop(0, 'rgba(12, 42, 130, 0.34)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function drawCoverPhoto(
  ctx: CanvasRenderingContext2D,
  photoIdx: number,
  x: number,
  y: number,
  w: number,
  h: number,
  fx = 0.5,
  fy = 0.5,
  zoom = 1.04,
  scrimAlpha = 0.16
) {
  const url = PHOTO_URLS[((photoIdx % PHOTO_URLS.length) + PHOTO_URLS.length) % PHOTO_URLS.length];
  const img = getPhoto(url);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (img) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) * fx;
    const dy = y + (h - dh) * fy;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#181C24';
    ctx.fillRect(x, y, w, h);
  }

  if (scrimAlpha > 0) {
    // Subtle dark readability wash so bold white display typography always pops cleanly
    const wash = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      Math.min(w, h) * 0.08,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.65
    );
    wash.addColorStop(0, `rgba(4, 8, 22, ${scrimAlpha * 1.35})`);
    wash.addColorStop(1, `rgba(4, 8, 22, ${scrimAlpha * 0.55})`);
    ctx.fillStyle = wash;
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  fontPx: number,
  trackingPx: number,
  options: {
    color?: string;
    strokeColor?: string;
    strokeWidth?: number;
    italic?: boolean;
    weight?: number;
    alpha?: number;
    maxWidth?: number;
    shadow?: boolean;
  } = {}
) {
  const {
    color = '#FFFFFF',
    strokeColor,
    strokeWidth = 2,
    italic = false,
    weight = 900,
    alpha = 1,
    maxWidth,
    shadow = false,
  } = options;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  const stylePrefix = italic ? 'italic ' : '';
  let size = fontPx;

  const measureTracked = (sz: number) => {
    ctx.font = `${stylePrefix}${weight} ${sz}px "Montserrat", "Inter", system-ui, sans-serif`;
    const chars = Array.from(text);
    if (chars.length === 0) return 0;
    let total = 0;
    for (let i = 0; i < chars.length; i++) {
      total += ctx.measureText(chars[i]).width;
      if (i < chars.length - 1) total += trackingPx * (sz / fontPx);
    }
    return total;
  };

  let totalW = measureTracked(size);
  if (maxWidth && totalW > maxWidth && totalW > 0) {
    size = size * (maxWidth / totalW);
    totalW = measureTracked(size);
  }

  const effTrack = trackingPx * (size / fontPx);
  ctx.font = `${stylePrefix}${weight} ${size}px "Montserrat", "Inter", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  if (shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = Math.max(8, size * 0.25);
    ctx.shadowOffsetY = 2;
  }

  const chars = Array.from(text);
  let cursorX = cx - totalW / 2;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = 'round';
      ctx.strokeText(ch, cursorX, cy);
    } else {
      ctx.fillStyle = color;
      ctx.fillText(ch, cursorX, cy);
    }
    cursorX += ctx.measureText(ch).width + effTrack;
  }

  ctx.restore();
}

function renderDynamicCore(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  is4x5: boolean,
  layers: KdpDynamicLayerFlags = DEFAULT_KDP_DYNAMIC_LAYERS,
  copy: KdpDynamicCustomCopy = DEFAULT_KDP_DYNAMIC_COPY
) {
  const t = ((timeSec % KDP_DYNAMIC_DURATION) + KDP_DYNAMIC_DURATION) % KDP_DYNAMIC_DURATION;

  // Native portrait frame metrics — zero cropping on 4:5!
  const cardW = is4x5 ? w * 0.72 : w * 0.715;
  const cardH = is4x5 ? h * 0.73 : h * 0.715;
  const cardX = (w - cardW) * 0.5;
  const cardY = (h - cardH) * 0.5;
  const baseFont = is4x5 ? w * 0.082 : w * 0.095;
  const safeMaxW = w * 0.86;

  drawMidnightBackdrop(ctx, w, h, layers, copy);

  // =========================================================================
  // SCENE 1 (0.00s – 1.95s): Full-bleed Roof Split → Zoom-Out into Centered Card ("ROOFING")
  // =========================================================================
  if (t < 1.95) {
    const zoomOutP = t < 0.85 ? 0 : easeInOutCubic((t - 0.85) / 0.32);
    const rx = lerp(0, cardX, zoomOutP);
    const ry = lerp(0, cardY, zoomOutP);
    const rw = lerp(w, cardW, zoomOutP);
    const rh = lerp(h, cardH, zoomOutP);

    // Subtle slow drift inside photo
    const photoZoom = lerp(1.12, 1.03, easeOutCubic(t / 1.95));
    drawCoverPhoto(ctx, 0, rx, ry, rw, rh, 0.5, 0.45, photoZoom, 0.24);

    // Subtle exit wipe starting at 1.72s
    if (t > 1.72) {
      const wipeP = easeInOutCubic((t - 1.72) / 0.23);
      ctx.save();
      ctx.beginPath();
      ctx.rect(cardX + cardW * (1 - wipeP), cardY, cardW * wipeP, cardH);
      ctx.clip();
      drawCoverPhoto(ctx, 1, cardX, cardY, cardW, cardH, 0.5, 0.5, 1.05, 0.22);
      ctx.restore();
    }

    const textScale = lerp(1.06, 0.82, zoomOutP);
    const textFadeOut = t > 1.7 ? 1 - clamp01((t - 1.7) / 0.22) : 1;
    drawTrackedText(ctx, copy.word1.toUpperCase(), w * 0.5, h * 0.5, baseFont * textScale, 3.5, {
      color: '#FFFFFF',
      alpha: textFadeOut,
      maxWidth: rw * 0.86,
      shadow: true,
    });
    return;
  }

  // =========================================================================
  // SCENE 2 (1.95s – 4.55s): Centered Card → Italic to Dual Stacked Echo → Full-Bleed Punch ("EXTERIOR")
  // =========================================================================
  if (t < 4.55) {
    const localT = t - 1.95; // 0..2.60s
    const punchP = localT < 1.65 ? 0 : easeInOutCubic((localT - 1.65) / 0.38);
    const rx = lerp(cardX, 0, punchP);
    const ry = lerp(cardY, 0, punchP);
    const rw = lerp(cardW, w, punchP);
    const rh = lerp(cardH, h, punchP);

    const driftZoom = lerp(1.04, 1.13, easeOutCubic(localT / 2.6));
    drawCoverPhoto(ctx, 1, rx, ry, rw, rh, 0.48, 0.5, driftZoom, 0.24);

    const word = copy.word2.toUpperCase();
    if (localT < 0.62) {
      // Italic slide-in just like reference 00:02 ("INTRO")
      const inP = easeOutExpo(localT / 0.35);
      drawTrackedText(ctx, word, w * 0.5 + (1 - inP) * w * 0.14, h * 0.5, baseFont * 0.84, 3, {
        color: '#FFFFFF',
        italic: true,
        alpha: inP,
        maxWidth: cardW * 0.84,
        shadow: true,
      });
    } else if (localT < 1.68) {
      // Snaps upright & splits into vertical dual stacked echo (like reference 00:03 "INTRO / INTRO")
      const splitP = easeOutCubic((localT - 0.62) / 0.26);
      const sep = (is4x5 ? h * 0.068 : h * 0.056) * splitP;
      const outA = localT > 1.48 ? 1 - clamp01((localT - 1.48) / 0.18) : 1;
      drawTrackedText(ctx, word, w * 0.5, h * 0.5 - sep, baseFont * 0.86, 3.5, {
        color: '#FFFFFF',
        alpha: outA,
        maxWidth: cardW * 0.84,
        shadow: true,
      });
      drawTrackedText(ctx, word, w * 0.5, h * 0.5 + sep, baseFont * 0.86, 3.5, {
        color: '#FFFFFF',
        alpha: outA,
        maxWidth: cardW * 0.84,
        shadow: true,
      });
    } else {
      // Subtle clean full-bleed hold before Scene 3 whip-cut
      const whipIn = localT > 2.38 ? easeInOutCubic((localT - 2.38) / 0.22) : 0;
      if (whipIn > 0) {
        drawCoverPhoto(ctx, 2, 0, h * (1 - whipIn), w, h, 0.5, 0.48, 1.06, 0.22);
      }
    }
    return;
  }

  // =========================================================================
  // SCENE 3 (4.55s – 6.20s): Full-Bleed Side-Passage Crack Prep & First Coat ("WALL PREP")
  // =========================================================================
  if (t < 6.2) {
    const localT = t - 4.55; // 0..1.65s
    const zoom = lerp(1.04, 1.12, easeOutCubic(localT / 1.65));
    const exitSlide = localT > 1.38 ? easeInOutCubic((localT - 1.38) / 0.27) : 0;

    ctx.save();
    ctx.translate(0, -exitSlide * h * 0.16);
    drawCoverPhoto(ctx, 2, 0, 0, w, h, 0.48, 0.48, zoom, 0.26);
    ctx.restore();

    const inP = easeOutExpo(localT / 0.28);
    const track = lerp(1.5, 8.5, easeOutCubic(localT / 1.4));
    drawTrackedText(ctx, copy.word3.toUpperCase(), w * 0.5, h * 0.5, baseFont * 0.96, track, {
      color: '#FFFFFF',
      alpha: inP * (1 - exitSlide),
      maxWidth: safeMaxW,
      shadow: true,
    });
    return;
  }

  // =========================================================================
  // SCENE 4 (6.20s – 9.15s): Diagonally Offset Dual Collage → Full-Bleed Navy Flip → Portrait Card ("ESTATES")
  // =========================================================================
  if (t < 9.15) {
    const localT = t - 6.2; // 0..2.95s
    const word = copy.word4.toUpperCase();

    if (localT < 0.78) {
      // 00:06 signature split diagonally offset dual photo collage!
      const slideP = easeOutCubic(localT / 0.78);
      const tileW = is4x5 ? w * 0.62 : w * 0.66;
      const tileH = is4x5 ? h * 0.42 : h * 0.43;
      const gapY = is4x5 ? h * 0.032 : h * 0.026;

      // Upper-right tile (Boundary wall / roof detail) sliding right-to-left
      const topX = w - tileW - w * 0.04 + (1 - slideP) * w * 0.14;
      const topY = h * 0.5 - gapY - tileH;
      drawCoverPhoto(ctx, 1, topX, topY, tileW, tileH, 0.52, 0.38, 1.08, 0.14);

      // Lower-left tile (Townhouse courtyard wall & palisade gate) sliding left-to-right
      const botX = w * 0.04 - (1 - slideP) * w * 0.14;
      const botY = h * 0.5 + gapY;
      drawCoverPhoto(ctx, 3, botX, botY, tileW, tileH, 0.48, 0.48, 1.06, 0.14);

      // Crisp centered white text sitting cleanly across the seam between both cards
      drawTrackedText(ctx, word, w * 0.5, h * 0.5, baseFont * 1.02, 3.5, {
        color: '#FFFFFF',
        maxWidth: safeMaxW,
        shadow: true,
      });
    } else {
      // 00:07 → 00:08: Full-bleed punch with deep navy ink, then pull-back into portrait card
      const subT = localT - 0.78; // 0..2.17s
      const pullP = subT < 0.92 ? 0 : easeInOutCubic((subT - 0.92) / 0.42);
      const rx = lerp(0, cardX, pullP);
      const ry = lerp(0, cardY, pullP);
      const rw = lerp(w, cardW, pullP);
      const rh = lerp(h, cardH, pullP);

      const pZoom = lerp(1.09, 1.03, easeOutCubic(subT / 2.17));
      // Lighter scrim on sunlit warm plaster so deep midnight navy text reads crisply like reference 00:07-00:08
      drawCoverPhoto(ctx, 3, rx, ry, rw, rh, 0.42, 0.46, pZoom, 0.04);

      // Soft warm highlight ribbon behind navy ink to guarantee high contrast
      ctx.save();
      const bandGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, rw * 0.58);
      bandGrad.addColorStop(0, 'rgba(246, 240, 228, 0.42)');
      bandGrad.addColorStop(1, 'rgba(246, 240, 228, 0)');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.restore();

      const tScale = lerp(1.06, 0.86, pullP);
      drawTrackedText(ctx, word, w * 0.5, h * 0.5, baseFont * tScale, 3.5, {
        color: '#001446',
        maxWidth: rw * 0.84,
        shadow: false,
      });
    }
    return;
  }

  // =========================================================================
  // SCENE 5 (9.15s – 13.85s): Diagonal -13° Slash → Full-Bleed → 3-Layer Offset Echo Trail ("SEALING")
  // =========================================================================
  if (t < 13.85) {
    const localT = t - 9.15; // 0..4.70s
    const word = copy.word5.toUpperCase();

    if (localT < 0.42) {
      // Diagonal -13° slash entry (reference 00:09)
      const p = easeOutExpo(localT / 0.42);
      const angle = lerp(-0.24, 0, p);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(angle);
      const overscan = 1.28;
      drawCoverPhoto(
        ctx,
        4,
        (-w * overscan) * 0.5,
        (-h * overscan) * 0.5,
        w * overscan,
        h * overscan,
        0.5,
        0.5,
        1.04,
        0.24
      );
      drawTrackedText(ctx, word, 0, 0, baseFont * 0.94, 4, {
        color: '#FFFFFF',
        maxWidth: safeMaxW,
        shadow: true,
      });
      ctx.restore();
      return;
    }

    // Pull-back into centered portrait card at 1.10s..1.45s
    const pullP = localT < 1.1 ? 0 : easeInOutCubic((localT - 1.1) / 0.36);
    const rx = lerp(0, cardX, pullP);
    const ry = lerp(0, cardY, pullP);
    const rw = lerp(w, cardW, pullP);
    const rh = lerp(h, cardH, pullP);

    // 3-Layer stepped offset echo card trail blooming out during 1.65s..3.95s (reference 00:11-00:12!)
    let echoAmt = 0;
    if (layers.echoCardTrails && localT >= 1.65 && localT <= 4.15) {
      if (localT < 2.25) {
        echoAmt = easeOutCubic((localT - 1.65) / 0.6);
      } else if (localT < 3.45) {
        // Gentle rhythmic pulse while echoed
        echoAmt = 1 + Math.sin((localT - 2.25) * 4.5) * 0.08;
      } else {
        echoAmt = 1 - easeInOutCubic((localT - 3.45) / 0.7);
      }
    }

    if (echoAmt > 0.01) {
      const stepX = (is4x5 ? w * 0.042 : w * 0.048) * echoAmt;
      const stepY = (is4x5 ? h * 0.036 : h * 0.038) * echoAmt;
      // Layer 3 (furthest back)
      ctx.save();
      ctx.globalAlpha = 0.42 * clamp01(echoAmt);
      drawCoverPhoto(ctx, 4, rx + stepX * 2, ry + stepY * 2, rw, rh, 0.56, 0.56, 1.08, 0.32);
      ctx.restore();

      // Layer 2 (mid trail)
      ctx.save();
      ctx.globalAlpha = 0.72 * clamp01(echoAmt);
      drawCoverPhoto(ctx, 4, rx + stepX, ry + stepY, rw, rh, 0.53, 0.53, 1.06, 0.26);
      ctx.restore();
    }

    // Front card shifts slightly up-left as echoes bloom down-right so stack stays centered
    const frontShiftX = -((is4x5 ? w * 0.022 : w * 0.026) * echoAmt);
    const frontShiftY = -((is4x5 ? h * 0.02 : h * 0.022) * echoAmt);
    const pZoom = lerp(1.08, 1.03, easeOutCubic(localT / 4.7));
    drawCoverPhoto(
      ctx,
      4,
      rx + frontShiftX,
      ry + frontShiftY,
      rw,
      rh,
      0.48,
      0.52,
      pZoom,
      0.24
    );

    const tScale = lerp(0.95, 0.84, pullP);
    drawTrackedText(ctx, word, w * 0.5 + frontShiftX, h * 0.5 + frontShiftY, baseFont * tScale, 4, {
      color: '#FFFFFF',
      maxWidth: rw * 0.84,
      shadow: true,
    });
    return;
  }

  // =========================================================================
  // SCENE 6 (13.85s – 17.65s): Wide-Tracked "INTERIORS" → 3-Col Filmstrip + Hollow "PRECISION" → Punch
  // =========================================================================
  if (t < 17.65) {
    const localT = t - 13.85; // 0..3.80s

    if (localT < 1.0 || !layers.horizontalFilmstrip) {
      // 00:14: Full-bleed freshly painted vacant Krugersdorp bedroom + wide-tracked "I N T E R I O R S"
      const zoom = lerp(1.04, 1.09, easeOutCubic(localT / 1.0));
      drawCoverPhoto(ctx, 5, 0, 0, w, h, 0.52, 0.5, zoom, 0.24);
      const track = lerp(10, 18, easeOutCubic(localT / 1.0));
      drawTrackedText(ctx, copy.word6.toUpperCase(), w * 0.5, h * 0.5, baseFont * 0.88, track, {
        color: '#FFFFFF',
        maxWidth: safeMaxW,
        shadow: true,
      });
      return;
    }

    // 1.00s..3.80s: 3-column panoramic filmstrip sweep (reference 00:15–00:17!)
    const stripT = localT - 1.0; // 0..2.80s
    const bandInP = easeOutCubic(stripT / 0.36);
    const zoomCenterP = stripT < 1.95 ? 0 : easeInOutCubic((stripT - 1.95) / 0.42);

    const bandH = lerp(h, is4x5 ? h * 0.62 : h * 0.58, bandInP * (1 - zoomCenterP));
    const bandY = (h - bandH) * 0.5;

    // Smooth horizontal pan across 5 sequential Krugersdorp panels
    const panelW = lerp(w * 0.46, w, zoomCenterP);
    const panProgress = easeInOutCubic(Math.min(1, stripT / 1.95));
    // Panel index 2 (photo 0 — Roof Split) lands dead-center when zoomCenterP ramps up!
    const centerPanelFloat = lerp(0.55, 2.0, panProgress);

    const stripOrder = [5, 1, 0, 3, 2, 4];

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, bandY, w, bandH);
    ctx.clip();

    for (let i = 0; i < stripOrder.length; i++) {
      const px = w * 0.5 + (i - centerPanelFloat) * panelW - panelW * 0.5;
      if (px + panelW < -4 || px > w + 4) continue;
      drawCoverPhoto(
        ctx,
        stripOrder[i],
        px,
        bandY,
        panelW + 1,
        bandH,
        0.5,
        0.48,
        1.04 + zoomCenterP * 0.05,
        0.22
      );
    }
    ctx.restore();

    // Typography choreography: wide "INTERIORS" swaps to giant hollow white-outlined "PRECISION" mid-sweep, then snaps solid white!
    if (stripT < 0.72) {
      const fade = 1 - clamp01((stripT - 0.45) / 0.25);
      drawTrackedText(ctx, copy.word6.toUpperCase(), w * 0.5, h * 0.5, baseFont * 0.86, 16, {
        color: '#FFFFFF',
        alpha: fade,
        maxWidth: safeMaxW,
        shadow: true,
      });
    } else if (stripT < 2.05) {
      // Giant hollow 2.5px white-stroked outline spanning width (reference 00:16 "AWESOME")
      const inP = easeOutCubic((stripT - 0.72) / 0.25);
      drawTrackedText(ctx, copy.word7.toUpperCase(), w * 0.5, h * 0.5, baseFont * 1.38, 6, {
        strokeColor: '#FFFFFF',
        strokeWidth: Math.max(2, w * 0.0036),
        alpha: inP,
        maxWidth: w * 0.94,
      });
    } else {
      // Snaps solid bold white on full-bleed center frame (reference 00:17 "AWESOME")
      const snapP = easeOutExpo((stripT - 2.05) / 0.22);
      const sz = lerp(baseFont * 1.12, baseFont * 0.96, snapP);
      drawTrackedText(ctx, copy.word7.toUpperCase(), w * 0.5, h * 0.5, sz, 4, {
        color: '#FFFFFF',
        maxWidth: safeMaxW,
        shadow: true,
      });
    }
    return;
  }

  // =========================================================================
  // SCENE 7 (17.65s – 19.85s): -20° Rotating Pure White Sheet + Photo-Masked Knockout Text ("KRUGERSDORP")
  // =========================================================================
  if (t < 19.85) {
    const localT = t - 17.65; // 0..2.20s

    if (!layers.whiteKnockoutSheet) {
      drawCoverPhoto(ctx, 0, 0, 0, w, h, 0.5, 0.48, 1.06, 0.28);
      drawTrackedText(ctx, copy.word8.toUpperCase(), w * 0.5, h * 0.5, baseFont * 0.92, 3, {
        color: '#FFFFFF',
        maxWidth: safeMaxW,
        shadow: true,
      });
      return;
    }

    // Background photo behind rotating white sheet during entry/exit
    drawCoverPhoto(ctx, 0, 0, 0, w, h, 0.5, 0.48, 1.06, 0.22);

    const inRotP = easeOutExpo(localT / 0.58);
    const outSlideP = localT > 1.92 ? easeInOutCubic((localT - 1.92) / 0.28) : 0;
    const angle = lerp(-0.36, 0, inRotP) + outSlideP * 0.14;
    const sheetScale = lerp(0.84, 1.0, inRotP);

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5 - outSlideP * h * 1.05);
    ctx.rotate(angle);
    ctx.scale(sheetScale, sheetScale);

    // Oversized crisp pure-white sheet so rotated corners stay clean
    const sw = w * 1.32;
    const sh = h * 1.32;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);

    // Photo-masked knockout text rendered via reusable offscreen canvas (`source-in`)
    const ko = getKnockoutCanvas(w, h);
    if (ko) {
      const kctx = ko.getContext('2d');
      if (kctx) {
        kctx.clearRect(0, 0, w, h);
        kctx.globalCompositeOperation = 'source-over';
        drawTrackedText(kctx, copy.word8.toUpperCase(), w * 0.5, h * 0.5, baseFont * 1.08, 2.5, {
          color: '#000000',
          maxWidth: w * 0.88,
        });
        kctx.globalCompositeOperation = 'source-in';
        // Cycle vibrant Krugersdorp roof + exterior + courtyard photos moving inside the letters!
        const innerPhotoIdx = Math.floor(localT * 2.4) % PHOTO_URLS.length;
        const innerShiftX = 0.5 + Math.sin(localT * 3.1) * 0.08;
        drawCoverPhoto(kctx, innerPhotoIdx, 0, 0, w, h, innerShiftX, 0.45, 1.25, 0.0);
        kctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(ko, -w * 0.5, -h * 0.5, w, h);
      }
    } else {
      drawTrackedText(ctx, copy.word8.toUpperCase(), 0, 0, baseFont * 1.08, 2.5, {
        color: '#00174A',
        maxWidth: w * 0.88,
      });
    }

    ctx.restore();
    return;
  }

  // =========================================================================
  // SCENE 8 (19.85s – 20.65s): Quick Punch Cut ("PAINTING")
  // =========================================================================
  if (t < 20.65) {
    const localT = t - 19.85; // 0..0.80s
    const zoom = lerp(1.12, 1.04, easeOutCubic(localT / 0.8));
    drawCoverPhoto(ctx, 0, 0, 0, w, h, 0.5, 0.45, zoom, 0.28);

    const popP = easeOutExpo(localT / 0.22);
    drawTrackedText(ctx, copy.word9.toUpperCase(), w * 0.5, h * 0.5, baseFont * lerp(1.14, 0.96, popP), 4, {
      color: '#FFFFFF',
      maxWidth: safeMaxW,
      shadow: true,
    });
    return;
  }

  // =========================================================================
  // SCENE 9 (20.65s – 22.00s): Clean Midnight-Indigo Brand & Phone Lockup
  // =========================================================================
  {
    const localT = t - 20.65; // 0..1.35s
    const dissolveP = easeOutCubic(localT / 0.36);

    // Subtle fading echo of Scene 8 behind the midnight gradient dissolve (reference 00:20–00:21)
    if (dissolveP < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - dissolveP;
      drawCoverPhoto(ctx, 0, 0, 0, w, h, 0.5, 0.45, 1.04, 0.35);
      ctx.restore();
    }

    const revealP = easeOutExpo(clamp01((localT - 0.14) / 0.45));
    const liftY = (1 - revealP) * (h * 0.025);

    // Main brand wordmark
    drawTrackedText(
      ctx,
      copy.brandLine.toUpperCase(),
      w * 0.5,
      h * 0.475 + liftY,
      is4x5 ? w * 0.056 : w * 0.064,
      5.5,
      {
        color: '#FFFFFF',
        alpha: revealP,
        maxWidth: w * 0.86,
        weight: 900,
      }
    );

    // Crisp contact line directly below
    const contactP = easeOutCubic(clamp01((localT - 0.32) / 0.42));
    drawTrackedText(
      ctx,
      copy.contactLine,
      w * 0.5,
      h * 0.545 + (1 - contactP) * (h * 0.014),
      is4x5 ? w * 0.026 : w * 0.031,
      2.2,
      {
        color: '#CBD5E1',
        alpha: contactP * 0.92,
        maxWidth: w * 0.84,
        weight: 600,
      }
    );
  }
}

export function renderKdpDynamic9x16Frame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: KdpDynamicLayerFlags = DEFAULT_KDP_DYNAMIC_LAYERS,
  copy: KdpDynamicCustomCopy = DEFAULT_KDP_DYNAMIC_COPY
) {
  renderDynamicCore(ctx, width, height, timeSec, false, layers, copy);
}

export function renderKdpDynamic4x5Frame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: KdpDynamicLayerFlags = DEFAULT_KDP_DYNAMIC_LAYERS,
  copy: KdpDynamicCustomCopy = DEFAULT_KDP_DYNAMIC_COPY
) {
  renderDynamicCore(ctx, width, height, timeSec, true, layers, copy);
}
