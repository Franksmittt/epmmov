import {
  ClientBrandKit,
  MixSceneInstance,
  TransitionId,
  TRANSITION_LIBRARY,
  getTotalRecipeDuration,
} from './wardrobeRegistry';
import { renderCatalogBridgeModule } from './fullCatalogBridge';

import roofHeroWideUrl from '../assets/images/kdp_roof_hero_wide_1796385439523.jpg';
import roofSprayMacroUrl from '../assets/images/kdp_roof_spray_macro_1796385439183.jpg';
import roofPressureWashUrl from '../assets/images/kdp_roof_pressure_wash_1796385440243.jpg';
import roofRollerCraftUrl from '../assets/images/kdp_roof_roller_craft_1796385440842.jpg';
import roofFinishedHomeUrl from '../assets/images/kdp_roof_finished_home_1796385442309.jpg';
import roofBeforeWeatheredUrl from '../assets/images/kdp_roof_before_weathered_1796386496319.jpg';
import roofPainterPortraitUrl from '../assets/images/kdp_roof_painter_portrait_1796386496682.jpg';
import roofTileMacroSheenUrl from '../assets/images/kdp_roof_tile_macro_sheen_1796386497002.jpg';
import roofIbrSprayUrl from '../assets/images/kdp_roof_ibr_sheeting_spray_1796386497606.jpg';

const DEFAULT_FALLBACK_URLS = [
  roofHeroWideUrl,
  roofBeforeWeatheredUrl,
  roofTileMacroSheenUrl,
  roofPressureWashUrl,
  roofIbrSprayUrl,
  roofRollerCraftUrl,
  roofPainterPortraitUrl,
  roofFinishedHomeUrl,
  roofSprayMacroUrl,
];

let fallbackImgs: HTMLImageElement[] | null = null;
const logoCache = new Map<string, HTMLImageElement>();
let grainCanvas: HTMLCanvasElement | null = null;
let offscreenPrev: HTMLCanvasElement | null = null;
let offscreenNext: HTMLCanvasElement | null = null;
let knockoutCanvas: HTMLCanvasElement | null = null;

function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.src = src;
  return img;
}

function getFallbackPhotos(): HTMLImageElement[] {
  if (!fallbackImgs) {
    fallbackImgs = DEFAULT_FALLBACK_URLS.map(loadImage);
  }
  return fallbackImgs;
}

function getLogoImage(url: string | null): HTMLImageElement | null {
  if (!url) return null;
  let img = logoCache.get(url);
  if (!img) {
    img = loadImage(url);
    logoCache.set(url, img);
  }
  return img;
}

function isReady(img: HTMLImageElement | null | undefined): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
}

function getGrainTile(): HTMLCanvasElement {
  if (grainCanvas) return grainCanvas;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (gctx) {
    const img = gctx.createImageData(size, size);
    const d = img.data;
    let seed = 6131;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const cloud =
          Math.sin(x * 0.05) * Math.cos(y * 0.05) * 0.5 +
          Math.sin((x + y) * 0.03) * 0.35;
        const v = Math.max(0, Math.min(255, Math.round(14 + cloud * 7 + (rand() - 0.5) * 14)));
        d[idx] = v;
        d[idx + 1] = v;
        d[idx + 2] = Math.min(255, v + 1);
        d[idx + 3] = 255;
      }
    }
    gctx.putImageData(img, 0, 0);
  }
  grainCanvas = c;
  return c;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function seg(p: number, s: number, e: number): number {
  if (e <= s) return p >= e ? 1 : 0;
  return clamp01((p - s) / (e - s));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutExpo(x: number): number {
  return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x);
}

function easeInExpo(x: number): number {
  return x <= 0 ? 0 : Math.pow(2, 9 * (x - 1));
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

function drawDarkGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  hex: string,
  t: number
): void {
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, w, h);
  const pat = ctx.createPattern(getGrainTile(), 'repeat');
  if (pat) {
    ctx.save();
    const step = Math.floor(t * 12);
    const ox = (step * 41) % 256;
    const oy = (step * 59) % 256;
    ctx.globalAlpha = 0.36;
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pat;
    ctx.fillRect(ox, oy, w + 256, h + 256);
    ctx.restore();
  }
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  fallbackHex: string,
  zoom = 1.0,
  fx = 0.5,
  fy = 0.5
): void {
  if (rw <= 0.5 || rh <= 0.5) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rx, ry, rw, rh);
  ctx.clip();
  if (!isReady(img)) {
    ctx.fillStyle = fallbackHex;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.restore();
    return;
  }
  const scale = Math.max(rw / img.naturalWidth, rh / img.naturalHeight) * zoom;
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, rx + (rw - dw) * fx, ry + (rh - dh) * fy, dw, dh);
  ctx.restore();
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  basePx: number,
  weight: number,
  family = '"Inter", "Helvetica Neue", Arial, sans-serif',
  italic = false
): number {
  const clean = text.trim();
  if (!clean) return basePx;
  const style = italic ? 'italic ' : '';
  ctx.font = `${style}${weight} ${Math.round(basePx)}px ${family}`;
  const m = ctx.measureText(clean).width;
  const finalPx = m > maxWidth ? basePx * (maxWidth / m) : basePx;
  ctx.font = `${style}${weight} ${Math.round(finalPx)}px ${family}`;
  ctx.fillText(clean, x, y);
  return finalPx;
}

function drawAsterisk(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeW: number,
  color: string,
  rot = 0,
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeW;
  ctx.lineCap = 'butt';
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(a) * radius, -Math.sin(a) * radius);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  cy: number,
  dir: 1 | -1,
  size: number,
  strokeW: number,
  color: string,
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  const head = size * 0.44;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeW;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(tipX - dir * size, cy);
  ctx.lineTo(tipX - dir * strokeW * 0.3, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(tipX - dir * head, cy - head);
  ctx.lineTo(tipX, cy);
  ctx.lineTo(tipX - dir * head, cy + head);
  ctx.stroke();
  ctx.restore();
}

function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  kit: ClientBrandKit,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  lightMode = false
): { w: number; h: number } {
  const logo = getLogoImage(kit.logoUrl);
  if (isReady(logo)) {
    const aspect = logo.naturalWidth / logo.naturalHeight;
    let dw = maxW;
    let dh = dw / aspect;
    if (dh > maxH) {
      dh = maxH;
      dw = dh * aspect;
    }
    ctx.drawImage(logo, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
    return { w: dw, h: dh };
  }
  // Clean geometric typographic monogram fallback when no custom logo PNG is uploaded
  const initials = kit.brandName
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase() || 'BRD';
  const boxH = Math.min(maxH * 0.85, maxW * 0.45);
  const boxW = Math.min(maxW, boxH * 2.1);
  ctx.save();
  ctx.strokeStyle = lightMode ? kit.darkHex : kit.lightHex;
  ctx.lineWidth = Math.max(2, boxH * 0.06);
  ctx.strokeRect(cx - boxW * 0.5, cy - boxH * 0.5, boxW, boxH);
  ctx.fillStyle = lightMode ? kit.darkHex : kit.lightHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawFittedText(ctx, initials, cx, cy + 1, boxW * 0.8, boxH * 0.56, 900);
  ctx.restore();
  return { w: boxW, h: boxH };
}

/**
 * Renders ANY single Wardrobe Module at local normalized progress p (0..1) and localTime (seconds).
 */
export function renderWardrobeModule(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: MixSceneInstance,
  kit: ClientBrandKit,
  customPhotos: HTMLImageElement[],
  localTime: number,
  p: number
): void {
  const unit = Math.min(w, h);
  const cx = w * 0.5;
  const cy = h * 0.5;
  const readyCustom = customPhotos.filter(isReady);
  const fallbacks = getFallbackPhotos();
  const pool = readyCustom.length > 0 ? readyCustom : fallbacks;
  const photo = (slot: number) => pool[(scene.photoOffset + slot) % pool.length];

  const headline = (scene.headline || kit.brandName).trim().toUpperCase();
  const subline = (scene.subline || kit.productOrService).trim().toUpperCase();
  const tag = (scene.tag || kit.ctaText).trim().toUpperCase();

  switch (scene.moduleId) {
    // 1. PAINT-ROLLER CURTAIN WIPE OPENER
    case 'roller-curtain-intro': {
      drawDarkGrain(ctx, w, h, kit.darkHex, localTime);
      const wipe = cubicBezier(0.76, 0, 0.16, 1, seg(p, 0.06, 0.52));
      const wipeX = w * wipe;
      ctx.fillStyle = kit.bgHex;
      ctx.fillRect(0, 0, wipeX, h);

      // Leading accent seam + brand mark gliding along curtain edge
      if (wipe > 0.01 && wipe < 0.99) {
        ctx.fillStyle = kit.accentHex;
        ctx.fillRect(wipeX - 3, 0, 6, h);
        ctx.save();
        ctx.translate(wipeX + unit * 0.02, cy);
        drawBrandMark(ctx, kit, 0, 0, unit * 0.18, unit * 0.14, false);
        ctx.restore();
      }

      // Clipped masked typography unveiled on the painted linen field
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, wipeX, h);
      ctx.clip();
      const textP = easeOutCubic(seg(p, 0.34, 0.68));
      const slideY = (1 - textP) * unit * 0.06;
      ctx.fillStyle = kit.darkHex;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const titlePx = drawFittedText(ctx, headline, cx, cy - unit * 0.03 + slideY, w * 0.84, unit * 0.11, 900);
      const ruleW = unit * 0.22 * easeOutCubic(seg(p, 0.45, 0.78));
      ctx.fillStyle = kit.accentHex;
      ctx.fillRect(cx - ruleW * 0.5, cy + titlePx * 0.48, ruleW, Math.max(2, unit * 0.005));
      ctx.fillStyle = kit.darkHex;
      ctx.globalAlpha = 0.75 * textP;
      drawFittedText(ctx, subline, cx, cy + titlePx * 0.84 + slideY * 0.5, w * 0.78, unit * 0.032, 700);
      ctx.restore();
      return;
    }

    // 2. 2.5D PROMPT SEARCH & SEND LAUNCH
    case 'prompt-search-launch': {
      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, w, h);
      const boxW = Math.min(w * 0.86, unit * 0.92);
      const boxH = unit * 0.175;
      const enterP = easeOutExpo(seg(p, 0.04, 0.28));
      const clickP = seg(p, 0.78, 0.92);
      const scale = lerp(0.84, 1.0, enterP) * (1 - Math.sin(clickP * Math.PI) * 0.05);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Orbiting radial accent aura
      const grad = ctx.createRadialGradient(0, 0, boxH * 0.2, 0, 0, boxW * 0.72);
      grad.addColorStop(0, `${kit.accentHex}55`);
      grad.addColorStop(0.55, `${kit.accentHex}18`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-boxW, -boxH * 2.5, boxW * 2, boxH * 5);

      // Prompt pill box with sharp rim
      const r = boxH * 0.5;
      ctx.beginPath();
      ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, r);
      ctx.fillStyle = '#0D0F13';
      ctx.fill();
      ctx.strokeStyle = kit.accentHex;
      ctx.lineWidth = Math.max(2, unit * 0.004);
      ctx.stroke();

      // Typed text progression
      const promptStr = headline;
      const typedLen = Math.floor(seg(p, 0.18, 0.7) * promptStr.length);
      const shown = promptStr.slice(0, typedLen);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const fSize = Math.round(boxH * 0.34);
      ctx.font = `700 ${fSize}px "Inter", sans-serif`;
      const tx = -boxW * 0.5 + boxH * 0.42;
      ctx.fillText(shown, tx, 0);

      // Blinking plasma cursor
      if (Math.floor(localTime * 6) % 2 === 0 && p < 0.82) {
        const tw = ctx.measureText(shown).width;
        ctx.fillStyle = kit.accentHex;
        ctx.fillRect(tx + tw + 4, -fSize * 0.55, 3, fSize * 1.1);
      }

      // Send (↑) button
      const btnR = boxH * 0.34;
      const btnX = boxW * 0.5 - boxH * 0.5;
      ctx.beginPath();
      ctx.arc(btnX, 0, btnR, 0, Math.PI * 2);
      ctx.fillStyle = clickP > 0.2 ? '#FFFFFF' : kit.accentHex;
      ctx.fill();
      ctx.strokeStyle = clickP > 0.2 ? '#050608' : '#FFFFFF';
      ctx.lineWidth = Math.max(2, btnR * 0.14);
      ctx.beginPath();
      ctx.moveTo(btnX, btnR * 0.35);
      ctx.lineTo(btnX, -btnR * 0.35);
      ctx.moveTo(btnX - btnR * 0.3, -btnR * 0.08);
      ctx.lineTo(btnX, -btnR * 0.38);
      ctx.lineTo(btnX + btnR * 0.3, -btnR * 0.08);
      ctx.stroke();

      // Hollow delta cursor gliding onto Send button
      const curP = easeInOutCubic(seg(p, 0.52, 0.8));
      const curX = lerp(boxW * 0.18, btnX + 4, curP);
      const curY = lerp(boxH * 1.1, 4, curP);
      if (curP > 0.01) {
        ctx.save();
        ctx.translate(curX, curY);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, unit * 0.055);
        ctx.lineTo(unit * 0.016, unit * 0.042);
        ctx.lineTo(unit * 0.04, unit * 0.042);
        ctx.closePath();
        ctx.fillStyle = '#050608';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // 3. 125 BPM KINETIC STOMP WORD HOOK
    case 'stomp-word-hook': {
      const words = headline.split(/\s+/).filter(Boolean);
      const count = Math.max(1, words.length);
      const idx = Math.min(count - 1, Math.floor(p * count));
      const localStep = (p * count) % 1;
      const isAccent = idx % 2 === 1;
      ctx.fillStyle = isAccent ? kit.accentHex : kit.darkHex;
      ctx.fillRect(0, 0, w, h);

      const slam = lerp(1.38, 1.0, easeOutExpo(clamp01(localStep * 3.2)));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(slam, slam);
      ctx.fillStyle = isAccent ? '#FFFFFF' : kit.lightHex;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      drawFittedText(ctx, words[idx], 0, 0, w * 0.86, unit * 0.2, 900);
      ctx.restore();

      if (subline) {
        ctx.fillStyle = isAccent ? 'rgba(255,255,255,0.8)' : kit.accentHex;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        drawFittedText(ctx, subline, cx, h * 0.84, w * 0.82, unit * 0.032, 700);
      }
      return;
    }

    // 4. 4-COLUMN MODULAR GRID OPENER (NUPTSE)
    case 'four-col-grid-opener': {
      drawDarkGrain(ctx, w, h, kit.darkHex, localTime);
      const cw = w / 4;
      const rh = h / 4;
      if (p >= 0.08 && p < 0.3) {
        drawCover(ctx, photo(0), cw, rh, cw, rh * 2, '#3A322C', 1.05);
      } else if (p >= 0.3 && p < 0.54) {
        drawCover(ctx, photo(0), cw, rh, cw, rh * 2, '#3A322C', 1.05);
        drawCover(ctx, photo(1), cw * 2, rh, cw, rh * 2, '#242A32', 1.05);
      } else if (p >= 0.54 && p < 0.78) {
        drawCover(ctx, photo(0), cw, 0, cw, h, '#3A322C', 1.06);
        drawCover(ctx, photo(1), cw * 2, 0, cw, h, '#242A32', 1.06);
        drawCover(ctx, photo(2), cw * 3, 0, cw + 1, h, '#1D232A', 1.06);
      } else if (p >= 0.78) {
        for (let c = 0; c < 4; c++) {
          drawCover(ctx, photo(c), cw * c, 0, cw + 1, h, '#20262E', 1.08);
        }
      }
      return;
    }

    // 5. 8-RAY ASTERISK -> OPPOSING CORNER ARROWS OPENER
    case 'asterisk-split-opener': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
      const ref = Math.min(w, h * 0.8);
      const sq = ref * 0.74;
      const aSize = ref * 0.068;
      const aStroke = Math.max(2.5, ref * 0.0115);
      const aGap = ref * 0.014;
      const astR = ref * 0.066;

      if (p < 0.22) {
        drawAsterisk(ctx, cx, cy, astR, aStroke, '#FFFFFF', 0, 1);
      } else if (p < 0.38) {
        const m = easeInOutCubic(seg(p, 0.22, 0.38));
        drawAsterisk(ctx, cx, cy, lerp(astR, astR * 0.75, m), aStroke, '#FFFFFF', m * (Math.PI / 4), clamp01(1 - m * 1.6));
        const sep = lerp(ref * 0.01, ref * 0.06, m);
        drawArrow(ctx, cx - sep, cy - sep * 0.7, 1, aSize, aStroke, '#FFFFFF', clamp01(m * 1.5));
        drawArrow(ctx, cx + sep, cy + sep * 0.7, -1, aSize, aStroke, '#FFFFFF', clamp01(m * 1.5));
      } else {
        const open = easeOutExpo(seg(p, 0.38, 0.62));
        const bw = lerp(ref * 0.08, sq, open);
        const bh = lerp(ref * 0.08, sq, open);
        const l = cx - bw * 0.5;
        const tp = cy - bh * 0.5;
        drawCover(ctx, photo(0), l, tp, bw, bh, '#232930', 1.02 + p * 0.05);
        drawArrow(ctx, l - aGap, tp + aSize * 0.08, 1, aSize, aStroke, '#FFFFFF', 1);
        drawArrow(ctx, l + bw + aGap, tp + bh - aSize * 0.08, -1, aSize, aStroke, '#FFFFFF', 1);
      }
      return;
    }

    // 6. SWISS CHARCOAL GRAIN STATEMENT CARD
    case 'swiss-statement-card': {
      drawDarkGrain(ctx, w, h, kit.darkHex, localTime);
      ctx.fillStyle = '#F7F7F7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      drawFittedText(ctx, headline, cx, cy, w * 0.84, Math.min(w * 0.14, h * 0.085), 900);
      return;
    }

    // 7. EDITORIAL SERIF KINETIC SLAM (COMING SOON)
    case 'coming-soon-kinetic': {
      drawCover(ctx, photo(0), 0, 0, w, h, kit.darkHex, 1.04 + p * 0.06);
      ctx.fillStyle = 'rgba(8, 10, 14, 0.58)';
      ctx.fillRect(0, 0, w, h);

      const slam = easeOutExpo(seg(p, 0.02, 0.34));
      const fadeOut = 1 - easeInCubicSafe(seg(p, 0.78, 1.0));
      const sc = lerp(1.5, 1.0, slam);
      ctx.save();
      ctx.globalAlpha = fadeOut;
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const px = drawFittedText(
        ctx,
        headline,
        0,
        -unit * 0.02,
        w * 0.86,
        unit * 0.135,
        800,
        '"Playfair Display", Georgia, serif',
        true
      );
      if (subline) {
        ctx.fillStyle = kit.accentHex;
        drawFittedText(ctx, subline, 0, px * 0.78, w * 0.78, unit * 0.032, 700);
      }
      ctx.restore();
      return;
    }

    // 8. ACCENT POLARITY WIPE & COUNTER-MARQUEE
    case 'polarity-wipe-marquee': {
      ctx.fillStyle = kit.darkHex;
      ctx.fillRect(0, 0, w, h);
      const wipeH = h * easeOutExpo(seg(p, 0, 0.25));
      ctx.fillStyle = kit.accentHex;
      ctx.fillRect(0, cy - wipeH * 0.5, w, wipeH);

      const rows = [headline, subline || headline, headline];
      const fPx = Math.round(unit * 0.125);
      ctx.font = `900 ${fPx}px "Inter", sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      rows.forEach((word, i) => {
        const y = cy + (i - 1) * (fPx * 1.18);
        const dir = i % 2 === 0 ? -1 : 1;
        const txt = `${word}  ·  `.repeat(6);
        const tw = ctx.measureText(`${word}  ·  `).width;
        const shift = ((p * 1.4 * tw) % tw) * dir;
        ctx.fillStyle = i === 1 ? '#FFFFFF' : 'rgba(255,255,255,0.28)';
        ctx.fillText(txt, -tw + shift, y);
      });
      return;
    }

    // 9. LIVE PHOTO-INSIDE-TEXT KNOCKOUT
    case 'photo-knockout-headline': {
      ctx.fillStyle = kit.darkHex;
      ctx.fillRect(0, 0, w, h);
      if (!knockoutCanvas) knockoutCanvas = document.createElement('canvas');
      if (knockoutCanvas.width !== w || knockoutCanvas.height !== h) {
        knockoutCanvas.width = w;
        knockoutCanvas.height = h;
      }
      const kctx = knockoutCanvas.getContext('2d');
      if (kctx) {
        kctx.clearRect(0, 0, w, h);
        drawCover(kctx, photo(0), 0, 0, w, h, kit.accentHex, 1.08 + p * 0.12);
        kctx.globalCompositeOperation = 'destination-in';
        kctx.fillStyle = '#FFFFFF';
        kctx.textAlign = 'center';
        kctx.textBaseline = 'middle';
        drawFittedText(kctx, headline, cx, cy, w * 0.9, unit * 0.28, 900);
        kctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(knockoutCanvas, 0, 0);
      }
      if (subline) {
        ctx.fillStyle = kit.accentHex;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        drawFittedText(ctx, subline, cx, h * 0.84, w * 0.8, unit * 0.032, 700);
      }
      return;
    }

    // 10. DUAL-ARROW 50/50 BEFORE/AFTER SPLIT
    case 'dual-arrow-before-after': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
      const ref = Math.min(w, h * 0.8);
      const side = ref * 0.74;
      const open = easeOutExpo(seg(p, 0.0, 0.24));
      const bh = side * open;
      const bw = side;
      const l = cx - bw * 0.5;
      const tp = cy - bh * 0.5;
      const drift = 1.02 + p * 0.05;

      drawCover(ctx, photo(0), l, tp, bw, bh * 0.5, '#4A362B', drift, 0.5, 0.5);
      drawCover(ctx, photo(1), l, tp + bh * 0.5, bw, bh * 0.5 + 0.5, '#1F242C', drift, 0.5, 0.5);

      // Opposing TR (←) and BL (→) corner arrows
      const aSize = ref * 0.068;
      const aStroke = Math.max(2.5, ref * 0.0115);
      const aGap = ref * 0.014;
      drawArrow(ctx, l + bw + aGap, tp + aSize * 0.08, -1, aSize, aStroke, '#FFFFFF', 1);
      drawArrow(ctx, l - aGap, tp + bh - aSize * 0.08, 1, aSize, aStroke, '#FFFFFF', 1);

      if (headline && p > 0.22) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        drawFittedText(ctx, headline, cx, tp + bh + ref * 0.045, bw, ref * 0.022, 700);
      }
      return;
    }

    // 11. HORIZONTAL 50% CENTER-BAND PUNCH-IN
    case 'horizontal-band-slice': {
      drawDarkGrain(ctx, w, h, kit.darkHex, localTime);
      const rh = h / 4;
      if (p < 0.34) {
        drawCover(ctx, photo(0), 0, 0, w, h, '#222830', 1.0 + p * 0.05);
      } else if (p < 0.78) {
        drawCover(ctx, photo(0), 0, 0, w, h, '#222830', 1.04);
        drawCover(ctx, photo(1), 0, rh, w, rh * 2, '#1C2229', 1.08 + p * 0.05);
      } else {
        // Isolated center strip punctuation beat
        drawCover(ctx, photo(1), 0, rh, w, rh * 2, '#1C2229', 1.14);
      }
      return;
    }

    // 12. COLOR-BLOCK FLANKED VERTICAL PILLAR
    case 'color-pillar-hero': {
      drawDarkGrain(ctx, w, h, kit.darkHex, localTime);
      const cw = w / 4;
      if (p < 0.55) {
        ctx.fillStyle = kit.accentHex;
        ctx.fillRect(0, 0, cw, h * 0.5);
        ctx.fillRect(cw * 3, 0, cw + 1, h * 0.5);
        drawCover(ctx, photo(0), cw, 0, cw * 2, h, '#252B33', 1.02 + p * 0.04);
      } else {
        // Polarity flip!
        ctx.fillStyle = kit.accentHex;
        ctx.fillRect(cw * 3, 0, cw + 1, h);
        drawCover(ctx, photo(1), cw, 0, cw * 2, h, '#1F252D', 1.04 + (p - 0.55) * 0.04);
      }
      return;
    }

    // 13. CENTER-OUT H/V SPLIT EDITORIAL CARD
    case 'hv-split-editorial-card': {
      ctx.fillStyle = kit.darkHex;
      ctx.fillRect(0, 0, w, h);
      const open = easeOutExpo(seg(p, 0.0, 0.28));
      const pad = unit * 0.045;
      const cw = w - pad * 2;
      const ch = (h - pad * 2) * open;
      const y = cy - ch * 0.5;
      drawCover(ctx, photo(0), pad, y, cw, ch, '#222830', 1.02 + p * 0.07);

      // Subtle architectural bottom legibility scrim
      const scrim = ctx.createLinearGradient(0, y + ch * 0.55, 0, y + ch);
      scrim.addColorStop(0, 'rgba(0,0,0,0)');
      scrim.addColorStop(1, 'rgba(0,0,0,0.78)');
      ctx.fillStyle = scrim;
      ctx.fillRect(pad, y + ch * 0.55, cw, ch * 0.45);

      const textA = easeOutCubic(seg(p, 0.2, 0.45));
      ctx.save();
      ctx.globalAlpha = textA;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = kit.accentHex;
      drawFittedText(ctx, tag, pad + unit * 0.04, y + ch - unit * 0.145, cw * 0.8, unit * 0.026, 700);
      ctx.fillStyle = '#FFFFFF';
      drawFittedText(ctx, headline, pad + unit * 0.04, y + ch - unit * 0.075, cw * 0.85, unit * 0.068, 900);
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      drawFittedText(ctx, subline, pad + unit * 0.04, y + ch - unit * 0.036, cw * 0.85, unit * 0.028, 600);
      ctx.restore();
      return;
    }

    // 14. PAC ■ NYC 4-TILE ASYMMETRIC ACCORDION
    case 'pac-four-tile-accordion': {
      ctx.fillStyle = kit.bgHex;
      ctx.fillRect(0, 0, w, h);
      const ratios = [
        { wr: 90, hr: 91 },
        { wr: 174, hr: 215 },
        { wr: 55, hr: 53 },
        { wr: 138, hr: 171 },
      ];
      const scaleK = Math.min((w * 0.56) / 457, (h * 0.54) / 215);
      const gap = Math.max(5, Math.round(unit * 0.011));

      const opens = ratios.map((_, i) => {
        const openIn = cubicBezier(0.76, 0, 0.16, 1, seg(p, 0.05 + i * 0.07, 0.34 + i * 0.07));
        const closeOut = cubicBezier(0.76, 0, 0.16, 1, seg(p, 0.72 + (3 - i) * 0.05, 0.88 + (3 - i) * 0.03));
        return clamp01(openIn - closeOut);
      });

      const widths = ratios.map((r, i) => r.wr * scaleK * opens[i]);
      const heights = ratios.map((r, i) => r.hr * scaleK * opens[i]);
      const totalTilesW = widths.reduce((a, b) => a + b, 0) + gap * 3;
      const startX = cx - totalTilesW * 0.5;

      let cursorX = startX;
      for (let i = 0; i < 4; i++) {
        const tw = widths[i];
        const th = heights[i];
        if (tw > 1.5 && th > 1.5) {
          drawCover(ctx, photo(i), cursorX, cy - th * 0.5, tw, th, kit.darkHex, 1.06);
        }
        cursorX += tw + gap;
      }

      // Flanking wide architectural caliper words
      const flankSize = Math.round(Math.min(w * 0.055, unit * 0.068));
      ctx.font = `900 ${flankSize}px "Inter", sans-serif`;
      ctx.fillStyle = kit.darkHex;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.fillText(headline.slice(0, 8), startX - gap * 1.4, cy);
      ctx.textAlign = 'left';
      ctx.fillText((subline || 'ROOF').slice(0, 8), startX + totalTilesW + gap * 1.4, cy);
      return;
    }

    // 15. 3-PANEL CINEMA FILMSTRIP TRIPTYCH
    case 'three-panel-triptych': {
      ctx.fillStyle = '#07080A';
      ctx.fillRect(0, 0, w, h);
      const barH = Math.max(6, Math.round(h * 0.012));
      const panelH = (h - barH * 2) / 3;
      for (let i = 0; i < 3; i++) {
        const y = i * (panelH + barH);
        const fx = i === 1 ? lerp(0.38, 0.62, p) : lerp(0.62, 0.38, p);
        drawCover(ctx, photo(i), 0, y, w, panelH, '#1F242B', 1.12, fx, 0.45);
      }
      return;
    }

    // 16. ELASTIC 3-TILE PROOF BENTO WALL
    case 'elastic-bento-proof': {
      ctx.fillStyle = kit.darkHex;
      ctx.fillRect(0, 0, w, h);
      const pad = unit * 0.04;
      const gap = unit * 0.02;
      const innerW = w - pad * 2;
      const innerH = h - pad * 2;
      const labels = (subline || 'PREP | SEAL | COAT').split(/[|·]/).map((s) => s.trim()).filter(Boolean);
      const focusIdx = p < 0.35 ? 0 : p < 0.7 ? 1 : 2;

      const weights = [0, 1, 2].map((i) => {
        const target = i === focusIdx ? 1.85 : 0.72;
        return target;
      });
      const wSum = weights.reduce((a, b) => a + b, 0);
      const isVertical = h > w;

      let cursor = isVertical ? pad : pad;
      for (let i = 0; i < 3; i++) {
        const frac = weights[i] / wSum;
        const rx = isVertical ? pad : cursor;
        const ry = isVertical ? cursor : pad;
        const rw = isVertical ? innerW : (innerW - gap * 2) * frac;
        const rh = isVertical ? (innerH - gap * 2) * frac : innerH;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(rx, ry, rw, rh, 10);
        ctx.clip();
        drawCover(ctx, photo(i), rx, ry, rw, rh, '#242A32', i === focusIdx ? 1.06 : 1.0);
        ctx.fillStyle = i === focusIdx ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.58)';
        ctx.fillRect(rx, ry, rw, rh);

        ctx.fillStyle = i === focusIdx ? kit.accentHex : 'rgba(255,255,255,0.6)';
        ctx.fillRect(rx, ry, rw, 4);

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        drawFittedText(
          ctx,
          `0${i + 1} · ${labels[i] ?? `PILLAR ${i + 1}`}`,
          rx + unit * 0.03,
          ry + rh - unit * 0.03,
          rw - unit * 0.06,
          unit * 0.042,
          800
        );
        ctx.restore();
        cursor += (isVertical ? rh : rw) + gap;
      }
      return;
    }

    // 17. 6-LAYER CONCENTRIC OPTICAL TUNNEL
    case 'concentric-mood-tunnel': {
      ctx.fillStyle = kit.darkHex;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) {
        const shellScale = Math.pow(0.76, i) * (1 + p * 0.28);
        const sw = w * shellScale;
        const sh = h * shellScale;
        if (sw < 12 || sh < 12) continue;
        drawCover(ctx, photo(i), cx - sw * 0.5, cy - sh * 0.5, sw, sh, '#242A32', 1.05);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - sw * 0.5, cy - sh * 0.5, sw, sh);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      drawFittedText(ctx, headline, cx, cy, w * 0.78, unit * 0.145, 900);
      return;
    }

    // 18. 3.6× MACRO BLUR-SLAM PRODUCT HERO
    case 'macro-slam-product': {
      const slamP = easeOutExpo(seg(p, 0, 0.34));
      const zoom = lerp(2.8, 1.04, slamP) + p * 0.05;
      drawCover(ctx, photo(0), 0, 0, w, h, kit.darkHex, zoom);
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, unit * 0.65);
      glow.addColorStop(0, `${kit.accentHex}38`);
      glow.addColorStop(1, 'rgba(0,0,0,0.68)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const textIn = easeOutCubic(seg(p, 0.22, 0.52));
      ctx.save();
      ctx.globalAlpha = textIn;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = kit.accentHex;
      drawFittedText(ctx, tag, cx, h * 0.72, w * 0.82, unit * 0.03, 800);
      ctx.fillStyle = '#FFFFFF';
      drawFittedText(ctx, headline, cx, h * 0.79, w * 0.86, unit * 0.088, 900);
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      drawFittedText(ctx, subline, cx, h * 0.86, w * 0.82, unit * 0.032, 600);
      ctx.restore();
      return;
    }

    // 19. 180° BARBELL WIPE & ROLLING OFFER / PRICE DROP
    case 'barbell-price-drop': {
      ctx.fillStyle = kit.bgHex;
      ctx.fillRect(0, 0, w, h);
      const revealP = easeOutExpo(seg(p, 0.12, 0.5));
      ctx.fillStyle = kit.darkHex;
      ctx.fillRect(0, 0, w, h * 0.14);
      ctx.fillStyle = kit.accentHex;
      ctx.fillRect(0, h * 0.14, w * revealP, 5);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = kit.accentHex;
      drawFittedText(ctx, tag, cx, cy - unit * 0.16, w * 0.82, unit * 0.036, 800);

      ctx.save();
      const pop = lerp(0.78, 1.0, revealP);
      ctx.translate(cx, cy);
      ctx.scale(pop, pop);
      ctx.fillStyle = kit.darkHex;
      drawFittedText(ctx, headline, 0, 0, w * 0.88, unit * 0.145, 900);
      ctx.restore();

      if (subline) {
        ctx.fillStyle = kit.darkHex;
        ctx.globalAlpha = 0.78;
        drawFittedText(ctx, subline, cx, cy + unit * 0.15, w * 0.84, unit * 0.036, 700);
        ctx.globalAlpha = 1;
      }
      return;
    }

    // 20. CLOCKWISE 4-SPOKE SHOWCASE WHEEL
    case 'four-spoke-turntable': {
      ctx.fillStyle = kit.bgHex;
      ctx.fillRect(0, 0, w, h);
      const discX = w * 0.12;
      const discY = cy;
      const discR = unit * 0.44;
      ctx.fillStyle = 'rgba(20, 23, 26, 0.08)';
      ctx.beginPath();
      ctx.arc(discX, discY, discR, 0, Math.PI * 2);
      ctx.fill();

      const stepIdx = Math.min(3, Math.floor(p * 4));
      const localS = (p * 4) % 1;
      const rot = (stepIdx + cubicBezier(0.61, 0, 0.39, 1, seg(localS, 0.65, 1.0))) * (Math.PI / 2);

      for (let i = 0; i < 4; i++) {
        const ang = i * (Math.PI / 2) - rot;
        const px = discX + Math.cos(ang) * (unit * 0.42);
        const py = discY + Math.sin(ang) * (unit * 0.42);
        const cardS = unit * 0.34;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px - cardS * 0.5, py - cardS * 0.5, cardS, cardS, 12);
        ctx.clip();
        drawCover(ctx, photo(i), px - cardS * 0.5, py - cardS * 0.5, cardS, cardS, kit.darkHex, 1.05);
        ctx.restore();
      }

      // Header & 4-dot swatch indicator
      ctx.fillStyle = kit.darkHex;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      drawFittedText(ctx, headline, cx, h * 0.12, w * 0.84, unit * 0.052, 900);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(cx + (i - 1.5) * 24, h * 0.88, i === stepIdx ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = i === stepIdx ? kit.accentHex : 'rgba(20,23,26,0.28)';
        ctx.fill();
      }
      return;
    }

    // 21. CHARCOAL CURTAIN & OFFICIAL LOGO OUTRO
    case 'charcoal-curtain-outro': {
      ctx.fillStyle = kit.bgHex;
      ctx.fillRect(0, 0, w, h);
      const exp = easeOutCubic(seg(p, 0.0, 0.3));
      const pw = w * exp;
      const ph = h * exp;
      ctx.fillStyle = kit.darkHex;
      ctx.fillRect(cx - pw * 0.5, cy - ph * 0.5, pw, ph);

      const contentA = easeOutCubic(seg(p, 0.22, 0.48));
      ctx.save();
      ctx.globalAlpha = contentA;
      const mark = drawBrandMark(ctx, kit, cx, cy - unit * 0.1, unit * 0.46, unit * 0.24, false);
      const ruleW = unit * 0.24 * easeOutCubic(seg(p, 0.32, 0.6));
      const ruleY = cy - unit * 0.1 + mark.h * 0.5 + unit * 0.04;
      ctx.fillStyle = kit.accentHex;
      ctx.fillRect(cx - ruleW * 0.5, ruleY, ruleW, 3);

      ctx.fillStyle = kit.lightHex;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const bPx = drawFittedText(ctx, headline, cx, ruleY + unit * 0.036, w * 0.84, unit * 0.056, 800);
      ctx.fillStyle = 'rgba(225, 213, 206, 0.78)';
      drawFittedText(ctx, subline, cx, ruleY + unit * 0.036 + bPx * 1.35, w * 0.82, unit * 0.026, 600);
      ctx.fillStyle = kit.accentHex;
      drawFittedText(ctx, tag, cx, ruleY + unit * 0.036 + bPx * 2.15, w * 0.82, unit * 0.025, 700);
      ctx.restore();
      return;
    }

    // 22. DUAL-COLUMN MANIFESTO + LOGO END CARD
    case 'dual-column-endcard': {
      drawDarkGrain(ctx, w, h, kit.darkHex, localTime);
      const alpha = easeOutCubic(seg(p, 0.08, 0.24)) * (1 - easeInCubicSafe(seg(p, 0.84, 1.0)));
      ctx.save();
      ctx.globalAlpha = alpha;
      const lockW = Math.min(w * 0.82, h * 0.9);
      const leftEdge = cx - lockW * 0.5;
      const rightCx = cx + lockW * 0.25;
      const words = headline.split(/\s+/).filter(Boolean);
      const lines =
        words.length >= 3
          ? [words[0], words[1], words.slice(2).join(' ')]
          : words.length === 2
          ? [words[0], words[1], tag]
          : [headline, subline, tag].filter(Boolean);

      const sPx = Math.round(Math.min(lockW * 0.072, h * 0.036));
      const step = sPx * 1.18;
      ctx.fillStyle = kit.lightHex;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const startY = cy - ((lines.length - 1) * step) / 2;
      lines.forEach((ln, i) => {
        drawFittedText(ctx, ln, leftEdge, startY + i * step, lockW * 0.45, sPx, 800);
      });

      const divH = Math.max(step * lines.length * 0.95, sPx * 3);
      ctx.fillStyle = kit.accentHex;
      ctx.fillRect(cx - 1, cy - divH * 0.5, 2, divH);

      const m = drawBrandMark(ctx, kit, rightCx, cy - sPx * 0.25, lockW * 0.42, divH * 0.85, false);
      ctx.fillStyle = 'rgba(225, 213, 206, 0.82)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      drawFittedText(ctx, kit.brandName.toUpperCase(), rightCx, cy + m.h * 0.42, lockW * 0.44, Math.max(9, sPx * 0.44), 700);
      ctx.restore();
      return;
    }

    // 23. OPPOSING ARROW-BRACKET LOGO LOCKUP
    case 'arrow-bracket-outro': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
      const ref = Math.min(w, h * 0.8);
      const aSize = ref * 0.066;
      const aStroke = Math.max(2.5, ref * 0.011);
      const aGap = ref * 0.014;
      const openP = easeOutExpo(seg(p, 0.08, 0.34));
      const closeP = easeInExpo(seg(p, 0.82, 0.96));
      const span = clamp01(openP - closeP);
      const halfSpan = lerp(ref * 0.02, ref * 0.375, span);

      if (p < 0.14 || p > 0.9) {
        drawAsterisk(ctx, cx, cy, ref * 0.064, aStroke, '#FFFFFF', p * Math.PI, 1);
      } else {
        drawArrow(ctx, cx - halfSpan - aGap, cy, 1, aSize, aStroke, '#FFFFFF', 1);
        drawArrow(ctx, cx + halfSpan + aGap, cy, -1, aSize, aStroke, '#FFFFFF', 1);
      }

      if (halfSpan > 6) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - halfSpan, 0, halfSpan * 2, h);
        ctx.clip();
        const m = drawBrandMark(ctx, kit, cx, cy - ref * 0.08, halfSpan * 1.15, ref * 0.22, false);
        const ruleY = cy - ref * 0.08 + m.h * 0.5 + ref * 0.032;
        ctx.fillStyle = kit.accentHex;
        ctx.fillRect(cx - halfSpan * 0.3, ruleY, halfSpan * 0.6, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const bp = drawFittedText(ctx, headline, cx, ruleY + ref * 0.028, halfSpan * 1.85, ref * 0.044, 800);
        ctx.fillStyle = 'rgba(225,213,206,0.8)';
        drawFittedText(ctx, subline, cx, ruleY + ref * 0.028 + bp * 1.32, halfSpan * 1.85, ref * 0.02, 600);
        ctx.fillStyle = kit.accentHex;
        drawFittedText(ctx, tag, cx, ruleY + ref * 0.028 + bp * 2.05, halfSpan * 1.85, ref * 0.019, 700);
        ctx.restore();
      }
      return;
    }

    // 24. 4×4 CHECKERBOARD EXTINCTION -> LOGO OUTRO
    case 'checkerboard-to-logo-outro': {
      drawDarkGrain(ctx, w, h, kit.darkHex, localTime);
      if (p < 0.38) {
        const wave = Math.floor(seg(p, 0, 0.38) * 5);
        const cw = w / 4;
        const rh = h / 4;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const offAt = ((c * 3 + r * 2) % 5) + 1;
            if (wave >= offAt) continue;
            if ((r + c) % 5 === 0) {
              ctx.fillStyle = kit.accentHex;
              ctx.fillRect(c * cw, r * rh, cw + 0.5, rh + 0.5);
            } else if ((r + c) % 4 === 1) {
              ctx.fillStyle = kit.lightHex;
              ctx.fillRect(c * cw, r * rh, cw + 0.5, rh + 0.5);
            } else {
              drawCover(ctx, photo(r * 4 + c), c * cw, r * rh, cw + 0.5, rh + 0.5, '#262C34', 1.1);
            }
          }
        }
        return;
      }

      // Polarity strobe flash at 0.38–0.44 -> official logo lockup
      if (p < 0.44) {
        ctx.fillStyle = kit.lightHex;
        ctx.fillRect(0, 0, w, h);
        return;
      }

      const inP = easeOutExpo(seg(p, 0.44, 0.65));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(lerp(0.9, 1.0, inP), lerp(0.9, 1.0, inP));
      const m = drawBrandMark(ctx, kit, 0, -unit * 0.09, unit * 0.5, unit * 0.25, false);
      ctx.fillStyle = kit.accentHex;
      ctx.fillRect(-unit * 0.14 * inP, m.h * 0.5 - unit * 0.05, unit * 0.28 * inP, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const bp = drawFittedText(ctx, headline, 0, m.h * 0.5 - unit * 0.015, w * 0.85, unit * 0.056, 900);
      ctx.fillStyle = 'rgba(225,213,206,0.82)';
      drawFittedText(ctx, subline, 0, m.h * 0.5 - unit * 0.015 + bp * 1.35, w * 0.82, unit * 0.028, 600);
      ctx.restore();
      return;
    }

    // 25. STEPPED EDITORIAL PRODUCT CAROUSEL (Extracted from Project 25 · Cambridge Audio)
    case 'modular-editorial-carousel': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      const stepPeriod = 1.5;
      const dwellSec = 0.48;
      const glideSec = 0.97;
      const stepIdx = Math.floor(localTime / stepPeriod);
      const stepT = localTime - stepIdx * stepPeriod;
      let moveEased = 0;
      if (stepT > dwellSec) {
        moveEased = cubicBezier(0.16, 1, 0.3, 1, clamp01((stepT - dwellSec) / glideSec));
      }
      const scrollIndex = stepIdx + moveEased;

      const isLandscape = w >= h * 1.15;
      const cardH = isLandscape ? h * 0.54 : h * 0.48;
      const cardW = isLandscape ? cardH * 0.796 : Math.min(w * 0.76, cardH * 0.8);
      const gapX = cardW * 0.0765;
      const stride = cardW + gapX;
      const radius = cardW * 0.039;
      const cardTop = (h - cardH) * 0.5;
      const deckCount = 6;
      const brandUpper = (kit.brandName || 'BRAND').trim().toUpperCase();
      const ctaPillLabel = (kit.ctaText || tag || 'Shop now').trim();
      const shortCta = ctaPillLabel.length > 16 ? 'Shop now' : ctaPillLabel;

      const roundedClip = (rx: number, ry: number, rw: number, rh: number, rr: number) => {
        const r = Math.min(rr, rw * 0.5, rh * 0.5);
        ctx.beginPath();
        ctx.moveTo(rx + r, ry);
        ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
        ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
        ctx.arcTo(rx, ry + rh, rx, ry, r);
        ctx.arcTo(rx, ry, rx + rw, ry, r);
        ctx.closePath();
      };

      const startK = Math.floor(scrollIndex) - 3;
      const endK = Math.floor(scrollIndex) + 3;

      for (let k = startK; k <= endK; k++) {
        const slotCx = cx + (k - scrollIndex) * stride;
        const rx = slotCx - cardW * 0.5;
        if (rx + cardW < -8 || rx > w + 8) continue;

        const cardType = ((k % deckCount) + deckCount) % deckCount;

        ctx.save();
        roundedClip(rx, cardTop, cardW, cardH, radius);
        ctx.clip();

        if (cardType === 0) {
          // Dark editorial serif manifesto card
          ctx.fillStyle = '#131313';
          ctx.fillRect(rx, cardTop, cardW, cardH);

          ctx.fillStyle = '#F5F5F5';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          const words = headline.split(/\s+/).filter(Boolean);
          const lines: string[] = [];
          let lineBuf = '';
          for (const word of words) {
            const candidate = lineBuf ? `${lineBuf} ${word}` : word;
            if (candidate.length > 11 && lineBuf) {
              lines.push(lineBuf);
              lineBuf = word;
            } else {
              lineBuf = candidate;
            }
          }
          if (lineBuf) lines.push(lineBuf);
          const displayLines = lines.slice(0, 4);
          const fontPx = Math.round(cardW * 0.145);
          displayLines.forEach((ln, li) => {
            drawFittedText(
              ctx,
              ln,
              rx + cardW * 0.085,
              cardTop + cardH * 0.085 + li * fontPx * 1.12,
              cardW * 0.82,
              fontPx,
              400,
              'Georgia, "Times New Roman", serif'
            );
          });

          // Bottom-left emblem dot
          ctx.fillStyle = kit.accentHex;
          ctx.beginPath();
          ctx.arc(rx + cardW * 0.15, cardTop + cardH * 0.885, cardW * 0.068, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#131313';
          ctx.beginPath();
          ctx.arc(rx + cardW * 0.15, cardTop + cardH * 0.903, cardW * 0.025, 0, Math.PI * 2);
          ctx.fill();
        } else if (cardType === 1) {
          // Live full-bleed photography card with subtle editorial push-in
          const zoom = 1.03 + 0.05 * Math.sin(localTime * 0.7);
          drawCover(ctx, photo(0), rx, cardTop, cardW, cardH, kit.darkHex, zoom);
          const vig = ctx.createLinearGradient(rx, cardTop, rx, cardTop + cardH);
          vig.addColorStop(0, 'rgba(0,0,0,0.08)');
          vig.addColorStop(1, 'rgba(0,0,0,0.35)');
          ctx.fillStyle = vig;
          ctx.fillRect(rx, cardTop, cardW, cardH);
        } else if (cardType === 2) {
          // Pure white vertical-type gallery poster card
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(rx, cardTop, cardW, cardH);

          ctx.save();
          ctx.translate(rx + cardW * 0.5, cardTop + cardH * 0.5);
          ctx.rotate(Math.PI * 0.5);
          ctx.fillStyle = '#0A0A0A';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          drawFittedText(ctx, brandUpper, 0, 0, cardH * 0.88, cardW * 0.34, 800);
          ctx.restore();

          // Inset clean product/photo strip slicing through the middle
          const insetW = cardW * 0.84;
          const insetH = cardH * 0.3;
          const ix = rx + (cardW - insetW) * 0.5;
          const iy = cardTop + (cardH - insetH) * 0.5;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(ix - 4, iy - 4, insetW + 8, insetH + 8);
          drawCover(ctx, photo(1), ix, iy, insetW, insetH, kit.darkHex, 1.08);
        } else if (cardType === 3) {
          // Monochrome high-contrast brand banner card
          ctx.save();
          ctx.filter = 'grayscale(100%) contrast(1.22) brightness(0.75)';
          drawCover(ctx, photo(2), rx, cardTop, cardW, cardH, '#111111', 1.12);
          ctx.restore();

          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(rx, cardTop, cardW, cardH);
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          drawFittedText(ctx, brandUpper, rx + cardW * 0.5, cardTop + cardH * 0.5, cardW * 0.86, cardW * 0.14, 900);
        } else if (cardType === 4) {
          // White gallery studio product + Shop now pill card
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(rx, cardTop, cardW, cardH);

          const padX = cardW * 0.08;
          const imgY = cardTop + cardH * 0.14;
          const imgH = cardH * 0.56;
          drawCover(ctx, photo(1), rx + padX, imgY, cardW - padX * 2, imgH, kit.bgHex, 1.04);

          ctx.fillStyle = '#111111';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          drawFittedText(
            ctx,
            subline,
            rx + padX,
            cardTop + cardH * 0.84,
            cardW * 0.48,
            cardW * 0.056,
            600
          );
          ctx.fillStyle = '#666666';
          drawFittedText(
            ctx,
            kit.offerText || brandUpper,
            rx + padX,
            cardTop + cardH * 0.895,
            cardW * 0.48,
            cardW * 0.044,
            400
          );

          // Crisp dark CTA pill
          const pillW = cardW * 0.34;
          const pillH = cardH * 0.072;
          const pillX = rx + cardW - padX - pillW;
          const pillY = cardTop + cardH * 0.855;
          ctx.fillStyle = '#0A0A0A';
          roundedClip(pillX, pillY, pillW, pillH, pillH * 0.5);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          drawFittedText(
            ctx,
            shortCta,
            pillX + pillW * 0.5,
            pillY + pillH * 0.5 + 0.5,
            pillW * 0.82,
            pillH * 0.46,
            500
          );
        } else {
          // Framed white-mat lookbook card with accent tag
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(rx, cardTop, cardW, cardH);
          const matX = cardW * 0.12;
          const matY = cardH * 0.12;
          drawCover(
            ctx,
            photo(2),
            rx + matX,
            cardTop + matY,
            cardW - matX * 2,
            cardH - matY * 2,
            kit.darkHex,
            1.06
          );
          drawBrandMark(ctx, kit, rx + cardW * 0.5, cardTop + cardH * 0.935, cardW * 0.36, cardH * 0.055, true);
        }

        ctx.restore();
      }
      return;
    }

    // 26. VERTICAL DEPTH-ACCORDION INDEX (Extracted from Project 26 · Editorial Index)
    case 'vertical-accordion-index': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      const stepPeriod = 1.8;
      const stepIdx = Math.floor(localTime / stepPeriod);
      const uRaw = (localTime - stepIdx * stepPeriod) / stepPeriod;
      const frac = cubicBezier(0.68, 0.0, 0.08, 1.0, clamp01(uRaw));
      const scrollIdx = stepIdx + frac;

      const isLandscape = w > h * 1.1;
      const heroSize = isLandscape ? h * 0.42 : Math.min(w * 0.56, h * 0.3125);
      const cardW = heroSize;
      const gapY = heroSize * 0.135;
      const cardLeft = (w - cardW) * 0.5;
      const cardRight = cardLeft + cardW;
      const heightForDist = (d: number) => heroSize * Math.pow(0.5, Math.abs(d));

      const brandClean = (kit.brandName || 'STUDIO').trim();
      const prodClean = (kit.productOrService || headline).trim();
      const slideTitles = [
        headline,
        `${brandClean} Craft`,
        prodClean,
        kit.offerText || `${brandClean} Index`,
      ];
      const slideTags = [tag, kit.industry || 'Editorial', '03 / Archive', kit.ctaText || 'Featured'];

      // Behind-card giant title at dead center (bright outer wings + dimmed center revealed through 54px gap)
      const activeTitleIdx = (((frac < 0.68 ? stepIdx : stepIdx + 1) % slideTitles.length) + slideTitles.length) % slideTitles.length;
      const titleStr = slideTitles[activeTitleIdx];
      const maxTitleW = isLandscape ? Math.min(w * 0.64, cardW * 2.15) : w * 0.92;
      const basePx = isLandscape ? heroSize * 0.26 : w * 0.142;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.save();
      ctx.beginPath();
      ctx.rect(cardLeft, 0, cardW, h);
      ctx.clip();
      ctx.fillStyle = '#5E5E5E';
      drawFittedText(ctx, titleStr, cx, cy, maxTitleW, basePx, 400);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, cardLeft, h);
      ctx.rect(cardRight, 0, w - cardRight, h);
      ctx.clip();
      ctx.fillStyle = kit.lightHex || '#ECECEC';
      drawFittedText(ctx, titleStr, cx, cy, maxTitleW, basePx, 400);
      ctx.restore();
      ctx.restore();

      // Continuous power-of-2 depth stack
      const hA = heightForDist(frac);
      const hB = heightForDist(1 - frac);
      const distAB = hA * 0.5 + gapY + hB * 0.5;
      const cyA = cy - frac * distAB;
      const topA = cyA - hA * 0.5;
      const botA = cyA + hA * 0.5;

      const rows: { k: number; top: number; rh: number }[] = [{ k: stepIdx, top: topA, rh: hA }];
      let cTop = topA;
      for (let off = 1; off <= 3; off++) {
        const k = stepIdx - off;
        const rh = heightForDist(k - scrollIdx);
        const top = cTop - gapY - rh;
        rows.push({ k, top, rh });
        cTop = top;
      }
      let cBot = botA;
      for (let off = 1; off <= 4; off++) {
        const k = stepIdx + off;
        const rh = heightForDist(k - scrollIdx);
        const top = cBot + gapY;
        rows.push({ k, top, rh });
        cBot = top + rh;
      }

      const metaPadX = Math.max(14, w * 0.024);
      const metaPx = Math.max(9, Math.round(heroSize * 0.028));
      for (const r of rows) {
        if (r.top + r.rh < -gapY - 12 || r.top > h + gapY + 12) continue;
        const idx = ((r.k % slideTitles.length) + slideTitles.length) % slideTitles.length;

        const lineY = Math.round(r.top - gapY * 0.34) + 0.5;
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, lineY);
        ctx.lineTo(w, lineY);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.62)';
        ctx.font = `500 ${metaPx}px ui-monospace, SFMono-Regular, monospace`;
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillText(brandClean, metaPadX, lineY + 4);
        ctx.textAlign = 'right';
        ctx.fillText(slideTags[idx], w - metaPadX, lineY + 4);

        if (r.rh > 1) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(cardLeft, r.top, cardW, r.rh);
          ctx.clip();
          const innerTop = r.top + (r.rh - heroSize) * 0.5;
          drawCover(ctx, photo(idx), cardLeft, innerTop, cardW, heroSize, kit.darkHex, 1.05);
          const dist = Math.abs(r.k - scrollIdx);
          if (dist > 0.35) {
            ctx.fillStyle = `rgba(0,0,0,${Math.min(0.42, (dist - 0.35) * 0.22).toFixed(3)})`;
            ctx.fillRect(cardLeft, r.top, cardW, r.rh);
          }
          ctx.restore();
        }
      }
      return;
    }

    // 27. Z-DEPTH SPATIAL COLLAGE & HORIZONTAL EXHIBITION WHIP (Extracted from Project 27 · General Condition)
    case 'spatial-exhibition-reel': {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      const isLandscape = w > h * 1.1;
      const stageW = isLandscape ? h * (9 / 16) : w;
      const stageX = (w - stageW) * 0.5;
      const stripTop = h * 0.135;
      const stripH = h * 0.73;
      const stripCardW = isLandscape ? h * 0.44 : stageW * 0.745;
      const baseGutter = isLandscape ? h * 0.026 : stageW * 0.036;

      const brandTxt = (kit.brandName || headline || 'STUDIO').trim();
      const accentHex = kit.accentHex || '#B92622';
      const lightHex = kit.lightHex || '#F3F3F1';

      // Helper to render either a client photo plate or a bespoke studio graphic plate
      const drawSpatialPlate = (px: number, py: number, pw: number, ph: number, idx: number) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(px, py, pw, ph);
        ctx.clip();
        const img = photo(idx);
        if (img) {
          drawCover(ctx, img, px, py, pw, ph, '#111214', 1.03);
          const vig = ctx.createLinearGradient(px, py, px, py + ph);
          vig.addColorStop(0, 'rgba(0,0,0,0.14)');
          vig.addColorStop(0.55, 'rgba(0,0,0,0.0)');
          vig.addColorStop(1, 'rgba(0,0,0,0.44)');
          ctx.fillStyle = vig;
          ctx.fillRect(px, py, pw, ph);
        } else {
          // Architectural dark brand plate fallback
          const bg = ctx.createLinearGradient(px, py, px + pw, py + ph);
          bg.addColorStop(0, idx % 2 === 0 ? '#18191D' : '#101114');
          bg.addColorStop(1, '#09090B');
          ctx.fillStyle = bg;
          ctx.fillRect(px, py, pw, ph);

          if (idx % 3 === 1) {
            ctx.fillStyle = accentHex;
            ctx.fillRect(px + pw * 0.16, py + ph * 0.56, pw * 0.68, ph * 0.28);
          } else {
            ctx.fillStyle = lightHex;
            ctx.beginPath();
            ctx.arc(px + pw * 0.5, py + ph * 0.46, pw * 0.24, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(px + pw * 0.5, py + ph * 0.68, pw * 0.22, 0, Math.PI, false);
            ctx.closePath();
            ctx.fill();
          }
        }
        // Subtle editorial brand caption on focal plates
        ctx.fillStyle = 'rgba(244,244,240,0.86)';
        ctx.font = `600 ${Math.max(10, Math.round(pw * 0.048))}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(idx === 0 ? brandTxt.toLowerCase() : idx === 3 ? subline : tag, px + pw * 0.5, py + ph * 0.93);
        ctx.restore();
      };

      // Phase 1 (0.00–0.28): 3-Plane Z-Depth Parallax Collage Drift → Strip Convergence
      if (p < 0.28) {
        const drift = cubicBezier(0.16, 1, 0.3, 1, clamp01(p / 0.24));
        const conv = cubicBezier(0.76, 0, 0.24, 1, clamp01((p - 0.2) / 0.08));
        const collageAlpha = 1 - conv;

        if (collageAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = collageAlpha;
          const zScale = 1 + conv * 0.22;
          ctx.translate(cx, cy);
          ctx.scale(zScale, zScale);
          ctx.translate(-cx, -cy);

          const collage = [
            { depth: 0, x: -0.05, y: -0.32, cw: 0.54, ch: 0.44, rot: -0.06, idx: 0 },
            { depth: 0, x: 0.48, y: -0.38, cw: 0.56, ch: 0.42, rot: 0.08, idx: 1 },
            { depth: 1, x: -0.18, y: 0.08, cw: 0.46, ch: 0.46, rot: 0.0, idx: 2 },
            { depth: 1, x: 0.66, y: 0.06, cw: 0.48, ch: 0.42, rot: 0.04, idx: 3 },
            { depth: 2, x: 0.16, y: -0.08, cw: 0.64, ch: 0.62, rot: 0.0, idx: 4 },
            { depth: 2, x: -0.06, y: 0.42, cw: 0.54, ch: 0.46, rot: -0.08, idx: 0 },
            { depth: 2, x: 0.48, y: 0.36, cw: 0.62, ch: 0.44, rot: 0.28, idx: 1 },
          ];

          for (const c of collage) {
            const speed = c.depth === 0 ? 0.38 : c.depth === 1 ? 0.68 : 1.0;
            const cw = c.cw * stageW;
            const ch = c.ch * h;
            const px = stageX + c.x * stageW;
            const py = (c.y + drift * 0.64 * speed) * h;

            ctx.save();
            ctx.translate(px + cw * 0.5, py + ch * 0.5);
            ctx.rotate(c.rot);
            if (c.depth >= 1) {
              ctx.shadowColor = 'rgba(0,0,0,0.82)';
              ctx.shadowBlur = c.depth === 2 ? 36 : 20;
              ctx.shadowOffsetY = 14;
            }
            drawSpatialPlate(-cw * 0.5, -ch * 0.5, cw, ch, c.idx);
            if (c.depth < 2) {
              ctx.fillStyle = c.depth === 0 ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.22)';
              ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch);
            }
            ctx.restore();
          }
          ctx.restore();
        }

        if (conv > 0.01) {
          ctx.save();
          ctx.globalAlpha = conv;
          const sc = 0.86 + conv * 0.14;
          ctx.translate(cx, cy);
          ctx.scale(sc, sc);
          ctx.translate(-cx, -cy);
          const stride = stripCardW + baseGutter;
          for (let i = -1; i <= 1; i++) {
            drawSpatialPlate(cx - stripCardW * 0.5 + i * stride, stripTop, stripCardW, stripH, i + 1);
          }
          ctx.restore();
        }
        return;
      }

      // Phase 2 (0.28–0.80): Dual-Wave High-Speed Horizontal Exhibition Carousel
      if (p < 0.8) {
        const u = (p - 0.28) / 0.52;
        let scrollIdx = 0;
        let vel = 0;
        if (u < 0.14) {
          scrollIdx = 0;
        } else if (u < 0.58) {
          const w1 = (u - 0.14) / 0.44;
          const e1 = cubicBezier(0.16, 1, 0.3, 1, clamp01(w1));
          scrollIdx = 2.0 * e1;
          vel = Math.sin(w1 * Math.PI) * 1.4;
        } else {
          const w2 = (u - 0.58) / 0.42;
          const e2 = cubicBezier(0.16, 1, 0.3, 1, clamp01(w2));
          scrollIdx = 2.0 + 2.0 * e2;
          vel = Math.sin(w2 * Math.PI) * 1.6;
        }

        const dynGutter = baseGutter * (1 + vel * 0.32);
        const stride = stripCardW + dynGutter;
        for (let i = 0; i < 6; i++) {
          const x = cx - stripCardW * 0.5 + (i - scrollIdx) * stride;
          if (x + stripCardW < -20 || x > w + 20) continue;
          drawSpatialPlate(x, stripTop, stripCardW, stripH, i);
        }
        return;
      }

      // Phase 3 (0.80–1.00): Reverse Z-Depth Collage Fan-Out & Hold
      const fan = cubicBezier(0.16, 1, 0.3, 1, clamp01((p - 0.8) / 0.13));
      const heroW = stripCardW * (1 - fan * 0.15);
      const heroH = stripH * (1 - fan * 0.15);
      const heroX = cx - heroW * 0.5;
      const heroY = stripTop + (h * 0.31 - stripTop) * fan;

      const fans = [
        { ex: -0.24, ey: -0.4, cw: 0.44, ch: 0.24, depth: 0, idx: 0 },
        { ex: 0.24, ey: -0.4, cw: 0.44, ch: 0.24, depth: 0, idx: 1 },
        { ex: -0.44, ey: 0.15, cw: 0.46, ch: 0.52, depth: 1, idx: 2 },
        { ex: 0.46, ey: 0.18, cw: 0.44, ch: 0.48, depth: 1, idx: 3 },
        { ex: -0.2, ey: -0.2, cw: 0.56, ch: 0.22, depth: 1, idx: 1 },
        { ex: 0.42, ey: -0.18, cw: 0.38, ch: 0.32, depth: 1, idx: 0 },
      ];
      for (const f of fans) {
        const cw = f.cw * stageW;
        const ch = f.ch * h;
        const fx = cx + f.ex * stageW * fan - cw * 0.5;
        const fy = cy + f.ey * h * fan - ch * 0.5;
        ctx.save();
        ctx.globalAlpha = clamp01(fan * 1.35) * (f.depth === 0 ? 0.4 : 0.88);
        drawSpatialPlate(fx, fy, cw, ch, f.idx);
        if (f.depth === 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.48)';
          ctx.fillRect(fx, fy, cw, ch);
        }
        ctx.restore();
      }

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 42 * fan;
      ctx.shadowOffsetY = 16 * fan;
      drawSpatialPlate(heroX, heroY, heroW, heroH, 4);
      ctx.restore();
      return;
    }

    default: {
      if (renderCatalogBridgeModule(ctx, w, h, scene, kit, customPhotos, localTime, p)) {
        return;
      }
      drawDarkGrain(ctx, w, h, kit.darkHex, localTime);
      drawCover(ctx, photo(0), 0, 0, w, h, kit.darkHex, 1.04);
    }
  }
}

function easeInCubicSafe(x: number): number {
  const c = clamp01(x);
  return c * c * c;
}

function getTransitionDuration(id: TransitionId): number {
  return TRANSITION_LIBRARY.find((t) => t.id === id)?.duration ?? 0;
}

function ensureOffscreen(canvas: HTMLCanvasElement | null, w: number, h: number): HTMLCanvasElement {
  const c = canvas ?? document.createElement('canvas');
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return c;
}

/**
 * Master Mix-and-Match Sequence Renderer:
 * Evaluates the user's ordered MixSceneInstance[] timeline at `rawTime`,
 * rendering active scenes AND any plug-and-play transition overlay between scenes at 60fps.
 */
export function renderMixSequenceFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rawTime: number,
  scenes: MixSceneInstance[],
  kit: ClientBrandKit,
  customPhotos: HTMLImageElement[]
): { activeSceneIndex: number; activeSceneId: string | null } {
  if (scenes.length === 0) {
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#71717A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(Math.min(w, h) * 0.036)}px "Inter", sans-serif`;
    ctx.fillText('Add scenes from the Motion Wardrobe below', w * 0.5, h * 0.5);
    return { activeSceneIndex: -1, activeSceneId: null };
  }

  const totalDur = getTotalRecipeDuration(scenes);
  const t = ((rawTime % totalDur) + totalDur) % totalDur;

  let acc = 0;
  let activeIdx = scenes.length - 1;
  let sceneStart = 0;
  for (let i = 0; i < scenes.length; i++) {
    const d = Math.max(0.6, scenes[i].duration);
    if (t >= acc && t < acc + d) {
      activeIdx = i;
      sceneStart = acc;
      break;
    }
    acc += d;
  }

  const curScene = scenes[activeIdx];
  const curDur = Math.max(0.6, curScene.duration);
  const localT = t - sceneStart;
  const localP = clamp01(localT / curDur);

  const transId = activeIdx === 0 ? 'cut' : curScene.transitionIn;
  const transDur = Math.min(getTransitionDuration(transId), curDur * 0.45);

  if (transId === 'cut' || transDur <= 0.001 || localT >= transDur) {
    renderWardrobeModule(ctx, w, h, curScene, kit, customPhotos, localT, localP);
    return { activeSceneIndex: activeIdx, activeSceneId: curScene.instanceId };
  }

  // Render outgoing previous scene + incoming current scene through the chosen Transition!
  const prevScene = scenes[activeIdx - 1];
  const prevDur = Math.max(0.6, prevScene.duration);
  const tp = clamp01(localT / transDur);

  offscreenPrev = ensureOffscreen(offscreenPrev, w, h);
  offscreenNext = ensureOffscreen(offscreenNext, w, h);
  const pCtx = offscreenPrev.getContext('2d');
  const nCtx = offscreenNext.getContext('2d');
  if (!pCtx || !nCtx) {
    renderWardrobeModule(ctx, w, h, curScene, kit, customPhotos, localT, localP);
    return { activeSceneIndex: activeIdx, activeSceneId: curScene.instanceId };
  }

  renderWardrobeModule(pCtx, w, h, prevScene, kit, customPhotos, prevDur, 0.999);
  renderWardrobeModule(nCtx, w, h, curScene, kit, customPhotos, localT, localP);

  if (transId === 'flash') {
    ctx.drawImage(tp < 0.5 ? offscreenPrev : offscreenNext, 0, 0);
    const flashA = Math.sin(tp * Math.PI);
    ctx.fillStyle = `rgba(255, 255, 255, ${(flashA * 0.92).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  } else if (transId === 'shutter-pinch') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    if (tp < 0.5) {
      const k = 1 - easeInExpo(tp * 2);
      const sh = h * k;
      ctx.drawImage(offscreenPrev, 0, (h - sh) * 0.5, w, sh);
    } else {
      const k = easeOutExpo((tp - 0.5) * 2);
      const sh = h * k;
      ctx.drawImage(offscreenNext, 0, (h - sh) * 0.5, w, sh);
    }
  } else if (transId === 'center-slit') {
    ctx.drawImage(offscreenNext, 0, 0);
    const split = easeInOutCubic(tp) * (h * 0.5);
    // Outgoing top half slides up, bottom half slides down
    ctx.drawImage(offscreenPrev, 0, 0, w, h * 0.5, 0, -split, w, h * 0.5);
    ctx.drawImage(offscreenPrev, 0, h * 0.5, w, h * 0.5, 0, h * 0.5 + split, w, h * 0.5);
  } else if (transId === 'seven-blade') {
    ctx.drawImage(offscreenPrev, 0, 0);
    const blades = 7;
    const bw = w / blades;
    for (let i = 0; i < blades; i++) {
      const dist = Math.abs(i - 3) / 3;
      const bp = easeOutCubic(seg(tp, dist * 0.25, 0.65 + dist * 0.35));
      const clipW = bw * bp;
      const bx = i * bw + (bw - clipW) * 0.5;
      if (clipW > 0.5) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(bx, 0, clipW + 0.5, h);
        ctx.clip();
        ctx.drawImage(offscreenNext, 0, 0);
        ctx.restore();
      }
    }
  } else if (transId === 'barbell-wipe') {
    ctx.drawImage(tp < 0.5 ? offscreenPrev : offscreenNext, 0, 0);
    const ang = easeInOutCubic(tp) * Math.PI;
    const alpha = Math.sin(tp * Math.PI);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(ang);
    ctx.globalAlpha = alpha;
    const len = Math.hypot(w, h) * 0.55;
    ctx.strokeStyle = kit.lightHex;
    ctx.lineWidth = Math.max(12, Math.min(w, h) * 0.04);
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    ctx.lineTo(len * 0.5, 0);
    ctx.stroke();
    ctx.fillStyle = kit.accentHex;
    const r = Math.min(w, h) * 0.065;
    ctx.beginPath();
    ctx.arc(-len * 0.5, 0, r, 0, Math.PI * 2);
    ctx.arc(len * 0.5, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (transId === 'horizontal-zip') {
    ctx.drawImage(offscreenNext, 0, 0);
    const strips = 8;
    const stripH = h / strips;
    const e = easeInOutCubic(tp);
    for (let i = 0; i < strips; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const offsetX = dir * w * e * (1 + (i % 3) * 0.08);
      const sy = i * stripH;
      ctx.drawImage(offscreenPrev, 0, sy, w, stripH + 1, offsetX, sy, w, stripH + 1);
    }
  } else if (transId === 'ink-blob-cut') {
    const firstHalf = tp < 0.5;
    ctx.drawImage(firstHalf ? offscreenPrev : offscreenNext, 0, 0);
    const blobP = firstHalf ? easeInExpo(tp * 2) : 1 - easeOutExpo((tp - 0.5) * 2);
    const maxR = Math.hypot(w, h) * 0.78;
    ctx.save();
    ctx.fillStyle = firstHalf ? '#000000' : '#FFFFFF';
    const blobs = [
      { ox: 0, oy: 0, s: 1.0 },
      { ox: -0.18, oy: -0.06, s: 0.74 },
      { ox: 0.2, oy: 0.07, s: 0.76 },
      { ox: -0.08, oy: 0.14, s: 0.65 },
      { ox: 0.11, oy: -0.13, s: 0.68 },
    ];
    for (const b of blobs) {
      const r = maxR * blobP * b.s;
      if (r > 1) {
        ctx.beginPath();
        ctx.arc(w * (0.5 + b.ox * (1 - blobP * 0.4)), h * (0.5 + b.oy * (1 - blobP * 0.4)), r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (transId === 'shutter-blur-wipe') {
    const e = easeInOutCubic(tp);
    const shift = w * e;
    const vel = Math.sin(tp * Math.PI);
    ctx.drawImage(offscreenPrev, -shift, 0);
    ctx.drawImage(offscreenNext, w - shift, 0);
    if (vel > 0.04) {
      ctx.save();
      const passes = 5;
      for (let i = 1; i <= passes; i++) {
        ctx.globalAlpha = (0.16 * vel) / i;
        const dx = i * vel * w * 0.025;
        ctx.drawImage(offscreenNext, w - shift - dx, 0);
        ctx.drawImage(offscreenPrev, -shift + dx, 0);
      }
      ctx.restore();
    }
  } else if (transId === 'chromatic-slit') {
    ctx.drawImage(offscreenNext, 0, 0);
    const open = easeInOutCubic(tp) * (w * 0.52);
    // Outgoing frame parts horizontally left & right
    ctx.drawImage(offscreenPrev, 0, 0, w * 0.5, h, -open, 0, w * 0.5, h);
    ctx.drawImage(offscreenPrev, w * 0.5, 0, w * 0.5, h, w * 0.5 + open, 0, w * 0.5, h);
    // Volumetric RGB chromatic slit flare along center seam
    const flare = Math.sin(tp * Math.PI);
    if (flare > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const slitW = Math.max(4, w * 0.08 * flare);
      const colors = [
        { dx: -slitW * 0.35, color: `rgba(255, 64, 96, ${(0.45 * flare).toFixed(3)})` },
        { dx: 0, color: `rgba(255, 255, 255, ${(0.85 * flare).toFixed(3)})` },
        { dx: slitW * 0.35, color: `rgba(56, 189, 248, ${(0.45 * flare).toFixed(3)})` },
      ];
      for (const c of colors) {
        const g = ctx.createLinearGradient(w * 0.5 + c.dx - slitW, 0, w * 0.5 + c.dx + slitW, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.5, c.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(w * 0.5 + c.dx - slitW, 0, slitW * 2, h);
      }
      ctx.restore();
    }
  }

  return { activeSceneIndex: activeIdx, activeSceneId: curScene.instanceId };
}
