import {
  DEFAULT_KDP_NUPTSE_COPY,
  DEFAULT_KDP_NUPTSE_LAYERS,
  KDP_NUPTSE_DURATION,
  KdpNuptseCustomCopy,
  KdpNuptseLayerFlags,
} from './kdpNuptseTimeline';

import roofHeroWideUrl from '../assets/images/kdp_roof_hero_wide_1796385439523.jpg';
import roofSprayMacroUrl from '../assets/images/kdp_roof_spray_macro_1796385439183.jpg';
import roofPressureWashUrl from '../assets/images/kdp_roof_pressure_wash_1796385440243.jpg';
import roofRollerCraftUrl from '../assets/images/kdp_roof_roller_craft_1796385440842.jpg';
import roofFinishedHomeUrl from '../assets/images/kdp_roof_finished_home_1796385442309.jpg';
import roofBeforeWeatheredUrl from '../assets/images/kdp_roof_before_weathered_1796386496319.jpg';
import roofPainterPortraitUrl from '../assets/images/kdp_roof_painter_portrait_1796386496682.jpg';
import roofTileMacroSheenUrl from '../assets/images/kdp_roof_tile_macro_sheen_1796386497002.jpg';
import roofIbrSprayUrl from '../assets/images/kdp_roof_ibr_sheeting_spray_1796386497606.jpg';

const KDP_OFFICIAL_LOGO_URL = '/assets/aistudio/kdp_of_b0158fb0.png';

export interface KdpNuptseRenderOptions {
  layers?: Partial<KdpNuptseLayerFlags>;
  customCopy?: Partial<KdpNuptseCustomCopy>;
  customImages?: HTMLImageElement[];
}

interface PlateBank {
  beforeWeathered: HTMLImageElement;
  heroWide: HTMLImageElement;
  painterPortrait: HTMLImageElement;
  rollerCraft: HTMLImageElement;
  pressureWash: HTMLImageElement;
  tileMacroSheen: HTMLImageElement;
  ibrSpray: HTMLImageElement;
  sprayMacro: HTMLImageElement;
  finishedHome: HTMLImageElement;
  logo: HTMLImageElement;
}

let cachedBank: PlateBank | null = null;
let grainPatternCanvas: HTMLCanvasElement | null = null;

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.src = src;
  return img;
}

function getBank(): PlateBank {
  if (!cachedBank) {
    cachedBank = {
      beforeWeathered: loadImage(roofBeforeWeatheredUrl),
      heroWide: loadImage(roofHeroWideUrl),
      painterPortrait: loadImage(roofPainterPortraitUrl),
      rollerCraft: loadImage(roofRollerCraftUrl),
      pressureWash: loadImage(roofPressureWashUrl),
      tileMacroSheen: loadImage(roofTileMacroSheenUrl),
      ibrSpray: loadImage(roofIbrSprayUrl),
      sprayMacro: loadImage(roofSprayMacroUrl),
      finishedHome: loadImage(roofFinishedHomeUrl),
      logo: loadImage(KDP_OFFICIAL_LOGO_URL),
    };
  }
  return cachedBank;
}

function isReady(img: HTMLImageElement | null | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
}

function getMottledGrainTile(): HTMLCanvasElement {
  if (grainPatternCanvas) return grainPatternCanvas;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (gctx) {
    const imgData = gctx.createImageData(size, size);
    const data = imgData.data;
    // Organic mottled charcoal paper texture matching The North Face Nuptse dark cards
    let seed = 7919;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const cloud =
          Math.sin(x * 0.055) * Math.cos(y * 0.055) * 0.5 +
          Math.sin((x + y) * 0.03) * 0.35 +
          Math.cos((x - y * 1.4) * 0.08) * 0.15;
        const fine = (rand() - 0.5) * 14;
        const v = Math.max(0, Math.min(255, Math.round(14 + cloud * 7 + fine)));
        data[idx] = v;
        data[idx + 1] = v;
        data[idx + 2] = Math.min(255, v + 1);
        data[idx + 3] = 255;
      }
    }
    gctx.putImageData(imgData, 0, 0);
  }
  grainPatternCanvas = c;
  return c;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function drawCharcoalCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  darkHex: string,
  showGrain: boolean,
  t: number
): void {
  ctx.fillStyle = darkHex;
  ctx.fillRect(0, 0, w, h);
  if (!showGrain) return;
  const tile = getMottledGrainTile();
  const pat = ctx.createPattern(tile, 'repeat');
  if (pat) {
    ctx.save();
    // Subtle 12fps analog texture jitter matching video reference
    const step = Math.floor(t * 12);
    const ox = (step * 37) % 256;
    const oy = (step * 61) % 256;
    ctx.globalAlpha = 0.42;
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pat;
    ctx.fillRect(ox, oy, w + 256, h + 256);
    ctx.restore();
  }
}

/**
 * Draws an image cropped ("cover") inside an arbitrary rectangle (rx, ry, rw, rh).
 * Supports focal shift (focusX, focusY in 0..1) and gentle zoom.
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

/**
 * Draws an image aligned to the FULL viewport (0, 0, w, h), masked only to clipRect (rx, ry, rw, rh).
 * Essential for North Face's signature horizontal band punch-ins and 4-column window reveals!
 */
function drawViewportAlignedInMask(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  w: number,
  h: number,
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
  const scale = Math.max(w / iw, h / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (w - dw) * focusX;
  const dy = (h - dh) * focusY;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawSwissTitleCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  word: string,
  darkHex: string,
  showGrain: boolean,
  t: number
): void {
  drawCharcoalCanvas(ctx, w, h, darkHex, showGrain, t);
  const text = word.trim().toUpperCase();
  if (!text) return;

  ctx.save();
  // Exact NUPTSE. / WHEREVER. / FOREVER. typography proportion (~9.2% of canvas width on 9:16, capped on wide)
  const baseFont = Math.min(w * 0.135, h * 0.072);
  ctx.font = `900 ${Math.round(baseFont)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  // Auto-fit if user types a long custom word
  const measured = ctx.measureText(text).width;
  const maxW = w * 0.84;
  const finalSize = measured > maxW ? baseFont * (maxW / measured) : baseFont;
  ctx.font = `900 ${Math.round(finalSize)}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.fillStyle = '#F7F7F7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w * 0.5, h * 0.5);
  ctx.restore();
}

export function renderKdpNuptseFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rawTime: number,
  options?: KdpNuptseRenderOptions
): void {
  const t = ((rawTime % KDP_NUPTSE_DURATION) + KDP_NUPTSE_DURATION) % KDP_NUPTSE_DURATION;
  const layers: KdpNuptseLayerFlags = { ...DEFAULT_KDP_NUPTSE_LAYERS, ...options?.layers };
  const copy: KdpNuptseCustomCopy = { ...DEFAULT_KDP_NUPTSE_COPY, ...options?.customCopy };
  const bank = getBank();

  const customImgs = (options?.customImages ?? []).filter(isReady);
  const pick = (slot: number, fallback: HTMLImageElement): HTMLImageElement => {
    if (customImgs.length > 0) return customImgs[slot % customImgs.length];
    return fallback;
  };

  const pWeathered = pick(0, bank.beforeWeathered);
  const pHeroWide = pick(1, bank.heroWide);
  const pPortrait = pick(2, bank.painterPortrait);
  const pRoller = pick(3, bank.rollerCraft);
  const pHydro = pick(4, bank.pressureWash);
  const pMacro = pick(5, bank.tileMacroSheen);
  const pIbr = pick(6, bank.ibrSpray);
  const pSpray = pick(7, bank.sprayMacro);
  const pHome = pick(8, bank.finishedHome);

  const cw = w / 4; // Exact 25% column width
  const rh = h / 4; // Exact 25% row height

  // Base mottled roof charcoal background
  drawCharcoalCanvas(ctx, w, h, copy.darkHex, layers.charcoalGrain, t);

  // =========================================================================
  // ACT 01 (0.00s – 1.87s): 4-Column Modular Grid Opener
  // Measured cuts: f=4 (0.13s), f=15 (0.50s), f=26 (0.87s), f=41 (1.37s)
  // =========================================================================
  if (t < 1.87) {
    if (!layers.gridSlices) return;
    if (t >= 0.13 && t < 0.5) {
      // Single vertical slot: col 1 (25%-50%), rows 1-2 (25%-75%)
      drawViewportAlignedInMask(
        ctx,
        pWeathered,
        w,
        h,
        cw * 1,
        rh * 1,
        cw,
        rh * 2,
        '#4A382F',
        1.04,
        0.5,
        0.5,
        layers.photoPlates
      );
    } else if (t >= 0.5 && t < 0.87) {
      // Adjacent pair: col 1 (weathered) + col 2 (fresh matte charcoal roof)
      drawViewportAlignedInMask(
        ctx,
        pWeathered,
        w,
        h,
        cw * 1,
        rh * 1,
        cw,
        rh * 2,
        '#4A382F',
        1.04,
        0.5,
        0.5,
        layers.photoPlates
      );
      drawViewportAlignedInMask(
        ctx,
        pHeroWide,
        w,
        h,
        cw * 2,
        rh * 1,
        cw,
        rh * 2,
        '#252B33',
        1.06,
        0.5,
        0.45,
        layers.photoPlates
      );
    } else if (t >= 0.87 && t < 1.37) {
      // Columns 1, 2, 3 expand full-height (0%..100%)
      drawViewportAlignedInMask(
        ctx,
        pWeathered,
        w,
        h,
        cw * 1,
        0,
        cw,
        h,
        '#4A382F',
        1.05,
        0.45,
        0.5,
        layers.photoPlates
      );
      drawViewportAlignedInMask(
        ctx,
        pHydro,
        w,
        h,
        cw * 2,
        0,
        cw,
        h,
        '#34414D',
        1.08,
        0.5,
        0.5,
        layers.photoPlates
      );
      drawViewportAlignedInMask(
        ctx,
        pHeroWide,
        w,
        h,
        cw * 3,
        0,
        cw,
        h,
        '#252B33',
        1.06,
        0.55,
        0.45,
        layers.photoPlates
      );
    } else if (t >= 1.37) {
      // Full 4-column edge-to-edge architectural roof split (Col 0 & 2 weathered/wash vs Col 1 & 3 fresh charcoal)
      drawViewportAlignedInMask(
        ctx,
        pWeathered,
        w,
        h,
        0,
        0,
        cw,
        h,
        '#4A382F',
        1.08,
        0.3,
        0.5,
        layers.photoPlates
      );
      drawViewportAlignedInMask(
        ctx,
        pHeroWide,
        w,
        h,
        cw,
        0,
        cw,
        h,
        '#252B33',
        1.08,
        0.5,
        0.45,
        layers.photoPlates
      );
      drawViewportAlignedInMask(
        ctx,
        pIbr,
        w,
        h,
        cw * 2,
        0,
        cw,
        h,
        '#313842',
        1.08,
        0.5,
        0.5,
        layers.photoPlates
      );
      drawViewportAlignedInMask(
        ctx,
        pFinishedOrFallback(pHome, pHeroWide),
        w,
        h,
        cw * 3,
        0,
        cw + 1,
        h,
        '#20252C',
        1.06,
        0.55,
        0.5,
        layers.photoPlates
      );
    }
    return;
  }

  // =========================================================================
  // ACT 02 (1.87s – 3.94s): "SEALED." + Portrait Wide + Horizontal Center-Band Slice
  // =========================================================================
  if (t < 2.77) {
    if (layers.titleCards) {
      drawSwissTitleCard(ctx, w, h, copy.cardOne, copy.darkHex, layers.charcoalGrain, t);
    }
    return;
  }

  if (t < 3.17) {
    // Full-bleed craftsman standing on freshly painted charcoal pitched roof
    const drift = 1.0 + (t - 2.77) * 0.04;
    drawCoverInRect(ctx, pPortrait, 0, 0, w, h, '#20262E', drift, 0.5, 0.42, layers.photoPlates);
    return;
  }

  if (t < 3.67) {
    // Top & bottom hold craftsman wide; Horizontal center-band (y: 25%–75%) cuts to bold close-up spray/roller craft!
    drawCoverInRect(ctx, pPortrait, 0, 0, w, h, '#20262E', 1.03, 0.5, 0.42, layers.photoPlates);
    if (layers.gridSlices) {
      const punch = 1.12 + (t - 3.17) * 0.05;
      drawCoverInRect(
        ctx,
        pIbr,
        0,
        rh * 1,
        w,
        rh * 2,
        '#2B3138',
        punch,
        0.5,
        0.48,
        layers.photoPlates
      );
    }
    return;
  }

  if (t < 3.94) {
    // 8-frame punctuation: top & bottom hard-cut to dark charcoal, ONLY center band (25%-75%) stays lit
    if (layers.gridSlices) {
      drawCoverInRect(
        ctx,
        pIbr,
        0,
        rh * 1,
        w,
        rh * 2,
        '#2B3138',
        1.18,
        0.5,
        0.48,
        layers.photoPlates
      );
    }
    return;
  }

  // =========================================================================
  // ACT 03 (3.94s – 7.11s): "PROTECTED." + Color-Block Side Pillars & Polarity Flip
  // =========================================================================
  if (t < 4.87) {
    if (layers.titleCards) {
      drawSwissTitleCard(ctx, w, h, copy.cardTwo, copy.darkHex, layers.charcoalGrain, t);
    }
    return;
  }

  if (t < 5.11) {
    // Bottom half (y: 50%–100%) snaps on: left 50% solid Highveld Terracotta, right 50% hydro-wash photo
    if (layers.colorBlocks) {
      ctx.fillStyle = copy.accentHex;
      ctx.fillRect(0, h * 0.5, w * 0.5, h * 0.5);
    }
    drawCoverInRect(
      ctx,
      pHydro,
      w * 0.5,
      h * 0.5,
      w * 0.5,
      h * 0.5,
      '#2E3842',
      1.05,
      0.5,
      0.5,
      layers.photoPlates
    );
    return;
  }

  if (t < 6.11) {
    // Signature Color-Block Vertical Pillar Framing:
    // Center 50% (x: 25%..75%) full-height vertical roller craft;
    // Left & Right 25% flank columns split horizontally at y=50% (top Terracotta, bottom Charcoal)
    if (layers.colorBlocks) {
      ctx.fillStyle = copy.accentHex;
      ctx.fillRect(0, 0, cw, h * 0.5);
      ctx.fillRect(cw * 3, 0, cw + 1, h * 0.5);
      // bottom flanks remain mottled charcoal
    }
    const zoom = 1.02 + (t - 5.11) * 0.03;
    drawCoverInRect(
      ctx,
      pRoller,
      cw,
      0,
      cw * 2,
      h,
      '#2B3038',
      zoom,
      0.5,
      0.45,
      layers.photoPlates
    );
    return;
  }

  if (t < 6.64) {
    // Polarity Flip! Left 25% full-height Charcoal, Right 25% full-height Terracotta, Center 50% Restored Home!
    if (layers.colorBlocks) {
      ctx.fillStyle = copy.accentHex;
      ctx.fillRect(cw * 3, 0, cw + 1, h);
    }
    drawCoverInRect(
      ctx,
      pHome,
      cw,
      0,
      cw * 2,
      h,
      '#222830',
      1.04,
      0.5,
      0.5,
      layers.photoPlates
    );
    return;
  }

  if (t < 7.11) {
    // Left flank terracotta/charcoal split + full-width horizon split preview
    if (layers.colorBlocks) {
      ctx.fillStyle = copy.accentHex;
      ctx.fillRect(0, 0, cw, h * 0.5);
      ctx.fillRect(cw * 3, h * 0.5, cw + 1, h * 0.5);
    }
    drawCoverInRect(
      ctx,
      pHeroWide,
      cw,
      0,
      cw * 2,
      h * 0.5,
      '#242B33',
      1.06,
      0.5,
      0.4,
      layers.photoPlates
    );
    drawCoverInRect(
      ctx,
      pSpray,
      cw,
      h * 0.5,
      cw * 2,
      h * 0.5,
      '#20252C',
      1.06,
      0.5,
      0.5,
      layers.photoPlates
    );
    return;
  }

  // =========================================================================
  // ACT 04 (7.11s – 9.61s): Extreme Tile Sheen Macro & Rapid Beat Montage
  // =========================================================================
  if (t < 7.51) {
    // Full-width horizon split: top half fresh Highveld roof, bottom half hydro-washed tiles
    drawCoverInRect(ctx, pHeroWide, 0, 0, w, h * 0.5, '#252B33', 1.04, 0.5, 0.45, layers.photoPlates);
    drawCoverInRect(ctx, pHydro, 0, h * 0.5, w, h * 0.5, '#2E3640', 1.06, 0.5, 0.5, layers.photoPlates);
    return;
  }

  if (t < 7.94) {
    // EXTREME FULL-BLEED MACRO: Glistening freshly coated matte anthracite roof tiles
    const zoom = 1.06 + (t - 7.51) * 0.1;
    drawCoverInRect(ctx, pMacro, 0, 0, w, h, '#1C2026', zoom, 0.5, 0.5, layers.photoPlates);
    return;
  }

  if (t < 8.51) {
    // Full-bleed backlit airless spray coating across IBR sheets + crisp bottom band contrast
    drawCoverInRect(ctx, pIbr, 0, 0, w, h, '#222830', 1.04, 0.5, 0.5, layers.photoPlates);
    if (layers.gridSlices) {
      drawCoverInRect(ctx, pSpray, 0, rh * 2.5, w, rh * 1.5, '#1D2228', 1.08, 0.5, 0.5, layers.photoPlates);
    }
    return;
  }

  if (t < 8.78) {
    // Rapid Beat Cut 1: Weathered roof top/bottom + fresh charcoal center band
    drawCoverInRect(ctx, pWeathered, 0, 0, w, h, '#4A382F', 1.05, 0.5, 0.5, layers.photoPlates);
    if (layers.gridSlices) {
      drawCoverInRect(ctx, pMacro, 0, rh, w, rh * 2, '#1F242B', 1.08, 0.5, 0.5, layers.photoPlates);
    }
    return;
  }

  if (t < 9.01) {
    // Rapid Beat Cut 2: Roller craft full bleed
    drawCoverInRect(ctx, pRoller, 0, 0, w, h, '#282E36', 1.07, 0.5, 0.45, layers.photoPlates);
    return;
  }

  if (t < 9.31) {
    // Rapid Beat Cut 3: Craftsman portrait with backlit spray center band
    drawCoverInRect(ctx, pPortrait, 0, 0, w, h, '#1E242B', 1.05, 0.5, 0.35, layers.photoPlates);
    if (layers.gridSlices) {
      drawCoverInRect(ctx, pHeroWide, 0, rh * 1.1, w, rh * 1.8, '#262C34', 1.06, 0.5, 0.5, layers.photoPlates);
    }
    return;
  }

  if (t < 9.61) {
    // Rapid Beat Cut 4: Finished Krugersdorp residence full bleed
    drawCoverInRect(ctx, pHome, 0, 0, w, h, '#21272F', 1.06, 0.5, 0.5, layers.photoPlates);
    return;
  }

  // =========================================================================
  // ACT 05 (9.61s – 11.54s): "FOREVER." + 4×4 Checkerboard Deconstruction Cascade
  // =========================================================================
  if (t < 10.88) {
    if (layers.titleCards) {
      drawSwissTitleCard(ctx, w, h, copy.cardThree, copy.darkHex, layers.charcoalGrain, t);
    }
    return;
  }

  if (t < 11.54) {
    if (!layers.checkerboardCascade) return;
    // Exact 5-wave extinction cadence (10.88, 11.04, 11.18, 11.31, 11.43 -> clear at 11.54)
    const wave =
      t < 11.04 ? 0 : t < 11.18 ? 1 : t < 11.31 ? 2 : t < 11.43 ? 3 : 4;

    // 4x4 architectural mosaic definition: [col, row, disappearAtWave, type, photoSlot]
    // Mirrors The North Face's exact graphic mix of photo tiles, crisp white squares & brand accent blocks!
    type CellKind = 'photo' | 'light' | 'accent';
    const cells: Array<{ c: number; r: number; offWave: number; kind: CellKind; img: HTMLImageElement }> = [
      { c: 1, r: 0, offWave: 4, kind: 'photo', img: pWeathered },
      { c: 2, r: 0, offWave: 2, kind: 'photo', img: pHeroWide },
      { c: 3, r: 0, offWave: 3, kind: 'light', img: pHome },

      { c: 0, r: 1, offWave: 4, kind: 'photo', img: pIbr },
      { c: 1, r: 1, offWave: 1, kind: 'photo', img: pMacro },
      { c: 2, r: 1, offWave: 2, kind: 'photo', img: pRoller },
      { c: 3, r: 1, offWave: 3, kind: 'light', img: pHome },

      { c: 0, r: 2, offWave: 1, kind: 'photo', img: pHydro },
      { c: 1, r: 2, offWave: 2, kind: 'light', img: pHome },
      { c: 2, r: 2, offWave: 4, kind: 'photo', img: pSpray },
      { c: 3, r: 2, offWave: 5, kind: 'accent', img: pHeroWide },

      { c: 0, r: 3, offWave: 1, kind: 'photo', img: pWeathered },
      { c: 1, r: 3, offWave: 5, kind: 'accent', img: pHeroWide },
      { c: 2, r: 3, offWave: 5, kind: 'photo', img: pHome },
      { c: 3, r: 3, offWave: 3, kind: 'light', img: pHome },
    ];

    for (const cell of cells) {
      if (wave >= cell.offWave) continue;
      const x = cell.c * cw;
      const y = cell.r * rh;
      if (cell.kind === 'light') {
        if (layers.colorBlocks) {
          ctx.fillStyle = copy.lightHex;
          ctx.fillRect(x, y, cw + 0.5, rh + 0.5);
        }
      } else if (cell.kind === 'accent') {
        if (layers.colorBlocks) {
          ctx.fillStyle = copy.accentHex;
          ctx.fillRect(x, y, cw + 0.5, rh + 0.5);
        }
      } else {
        drawCoverInRect(
          ctx,
          cell.img,
          x,
          y,
          cw + 0.5,
          rh + 0.5,
          '#262C34',
          1.12,
          0.5,
          0.5,
          layers.photoPlates
        );
      }
    }
    return;
  }

  // =========================================================================
  // ACT 06 (11.54s – 15.00s): Breath of Charcoal + Dual-Column Official KDP Outro
  // =========================================================================
  if (t < 12.18 || !layers.outroLockup) {
    // Dramatic pure dark charcoal breath (0.64s)
    return;
  }

  const fadeIn = clamp01((t - 12.18) / 0.18);
  const fadeOut = 1 - clamp01((t - 13.78) / 0.58);
  const alpha = fadeIn * fadeOut;
  if (alpha <= 0.005) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  const isPortrait = h >= w;
  const lockupW = isPortrait ? w * 0.78 : Math.min(w * 0.56, h * 0.92);
  const leftCenterX = w * 0.5 - lockupW * 0.255;
  const rightCenterX = w * 0.5 + lockupW * 0.245;
  const midY = h * 0.5;

  // Left Column: Stacked Swiss Slogan (mirroring "NEVER / STOP / EXPLORING")
  const sloganLines = [
    copy.outroSloganTop.trim().toUpperCase(),
    copy.outroSloganMid.trim().toUpperCase(),
    copy.outroSloganBot.trim().toUpperCase(),
  ].filter(Boolean);

  const sloganSize = Math.round(Math.min(lockupW * 0.072, h * 0.032));
  const lineStep = sloganSize * 1.14;
  ctx.font = `800 ${sloganSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
  ctx.fillStyle = '#F4F3EE';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const leftEdge = w * 0.5 - lockupW * 0.5;
  const startY = midY - ((sloganLines.length - 1) * lineStep) / 2;
  sloganLines.forEach((line, idx) => {
    ctx.fillText(line, leftEdge, startY + idx * lineStep);
  });

  // Subtle Terracotta Accent Hairline between Left Manifesto & Right Official Logo
  const divH = Math.max(lineStep * sloganLines.length * 0.9, sloganSize * 3.1);
  ctx.fillStyle = copy.accentHex;
  ctx.fillRect(w * 0.5 - 1, midY - divH * 0.5, 2, divH);

  // Right Column: Official Warm-Linen Krugersdorp Painting Paint-Roller PNG Logo + Brand Line
  const logoMaxW = lockupW * 0.44;
  const logoMaxH = divH * 0.88;
  if (isReady(bank.logo)) {
    const aspect = bank.logo.naturalWidth / bank.logo.naturalHeight;
    let dw = logoMaxW;
    let dh = dw / aspect;
    if (dh > logoMaxH) {
      dh = logoMaxH;
      dw = dh * aspect;
    }
    ctx.drawImage(bank.logo, rightCenterX - dw * 0.5, midY - dh * 0.58, dw, dh);

    const subSize = Math.max(9, Math.round(sloganSize * 0.44));
    ctx.font = `700 ${subSize}px "Inter", "Helvetica Neue", Arial, sans-serif`;
    ctx.fillStyle = 'rgba(225, 213, 206, 0.82)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const brandText = (copy.outroBrand || 'KRUGERSDORP PAINTING').trim().toUpperCase();
    ctx.fillText(brandText, rightCenterX, midY + dh * 0.46 + 4);
  } else {
    // Crisp typographic fallback while PNG loads
    ctx.font = `900 ${Math.round(sloganSize * 1.15)}px "Inter", sans-serif`;
    ctx.fillStyle = '#E1D5CE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KDP', rightCenterX, midY - 6);
    ctx.font = `700 ${Math.max(9, Math.round(sloganSize * 0.45))}px "Inter", sans-serif`;
    ctx.fillText(
      (copy.outroBrand || 'KRUGERSDORP PAINTING').trim().toUpperCase(),
      rightCenterX,
      midY + sloganSize * 0.85
    );
  }

  // Keep leftCenterX used for balanced geometric clarity
  void leftCenterX;
  ctx.restore();
}

function pFinishedOrFallback(
  primary: HTMLImageElement,
  fallback: HTMLImageElement
): HTMLImageElement {
  return isReady(primary) ? primary : fallback;
}
