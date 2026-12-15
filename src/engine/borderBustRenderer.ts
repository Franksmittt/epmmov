import borderBgUrl from '../assets/images/doc_border_bg_1797014555378.jpg';
import suspectCutoutUrl from '../assets/images/doc_suspect_cutout_1797014557779.jpg';
import passportBookletUrl from '../assets/images/doc_passport_booklet_1797014557989.jpg';
import randBanknoteUrl from '../assets/images/doc_rand_banknote_1797014557361.jpg';
import handsOverheadUrl from '../assets/images/doc_hands_overhead_1797014558144.jpg';
import {
  BORDER_BUST_DURATION,
  BorderBustCustomCopy,
  BorderBustLayerFlags,
  DEFAULT_BORDER_BUST_COPY,
  DEFAULT_BORDER_BUST_LAYERS,
} from './borderBustTimeline';

type DocImgKey = 'borderBg' | 'handsOverhead';
type DocSpriteKey = 'suspect' | 'passport' | 'randStack';

const DOC_IMG_URLS: Record<DocImgKey, string> = {
  borderBg: borderBgUrl,
  handsOverhead: handsOverheadUrl,
};

const DOC_SPRITE_URLS: Record<DocSpriteKey, string> = {
  suspect: suspectCutoutUrl,
  passport: passportBookletUrl,
  randStack: randBanknoteUrl,
};

// ---------------------------------------------------------------------------
// ASSET LOADING + EXTERIOR FLOOD-FILL GREEN-SCREEN KEYER
// Preserves dark emerald-green passport covers & olive duffel bags 100% opaque!
// ---------------------------------------------------------------------------
const imgCache: Partial<Record<DocImgKey, HTMLImageElement>> = {};
const rawSpriteCache: Partial<Record<DocSpriteKey, HTMLImageElement>> = {};
const keyedSpriteCache: Partial<Record<DocSpriteKey, HTMLCanvasElement>> = {};
let silhouetteSuspectCache: HTMLCanvasElement | null = null;
let paperTextureCache: HTMLCanvasElement | null = null;

function keyExteriorGreenSprite(img: HTMLImageElement, maxDim: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;

  octx.drawImage(img, 0, 0, w, h);
  const imgData = octx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Exterior BFS flood-fill removes ONLY connected neon green-screen background (even between legs/arms via border seeds),
  // leaving dark emerald passport covers & olive bags completely intact!
  const visited = new Uint8Array(w * h);
  const isBgGreen = (idx4: number): boolean => {
    const r = d[idx4];
    const g = d[idx4 + 1];
    const b = d[idx4 + 2];
    const maxRB = r > b ? r : b;
    return g > 118 && g - maxRB > 34;
  };

  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (px: number, py: number) => {
    const p = py * w + px;
    if (visited[p]) return;
    if (isBgGreen(p * 4)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }
  // Seed interior bright neon green pockets (like gap between suspect's legs or arm loop)
  for (let py = 4; py < h - 4; py += 6) {
    for (let px = 4; px < w - 4; px += 6) {
      const p = py * w + px;
      if (visited[p]) continue;
      const i4 = p * 4;
      const r = d[i4];
      const g = d[i4 + 1];
      const b = d[i4 + 2];
      if (g > 185 && g - Math.max(r, b) > 95) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    }
  }

  while (head < tail) {
    const p = queue[head++];
    d[p * 4 + 3] = 0;
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) tryPush(x - 1, y);
    if (x + 1 < w) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y + 1 < h) tryPush(x, y + 1);
  }

  // 1-2px edge feather + green-spill neutralization around cleared exterior border
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (visited[p]) continue;
      const touchesBg =
        visited[p - 1] || visited[p + 1] || visited[p - w] || visited[p + w];
      if (!touchesBg) continue;
      const i4 = p * 4;
      const r = d[i4];
      const g = d[i4 + 1];
      const b = d[i4 + 2];
      const maxRB = r > b ? r : b;
      const excess = g - maxRB;
      if (excess > 24) {
        d[i4 + 3] = Math.round(255 * Math.max(0, 1 - (excess - 24) / 36));
        d[i4 + 1] = maxRB;
      } else if (excess > 0) {
        d[i4 + 1] = maxRB;
      }
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}

function getDocImg(key: DocImgKey): HTMLImageElement | null {
  let img = imgCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = DOC_IMG_URLS[key];
    imgCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

function getKeyedDocSprite(key: DocSpriteKey): HTMLCanvasElement | null {
  const ready = keyedSpriteCache[key];
  if (ready) return ready;

  let img = rawSpriteCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = DOC_SPRITE_URLS[key];
    rawSpriteCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) {
    const keyed = keyExteriorGreenSprite(img, key === 'suspect' ? 620 : 480);
    if (keyed) {
      keyedSpriteCache[key] = keyed;
      return keyed;
    }
  }
  return null;
}

function getSuspectSilhouette(): HTMLCanvasElement | null {
  if (silhouetteSuspectCache) return silhouetteSuspectCache;
  const src = getKeyedDocSprite('suspect');
  if (!src || typeof document === 'undefined') return null;
  const off = document.createElement('canvas');
  off.width = src.width;
  off.height = src.height;
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.drawImage(src, 0, 0);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = '#0D0C0B';
  octx.fillRect(0, 0, off.width, off.height);
  silhouetteSuspectCache = off;
  return off;
}

function getArchivalPaperTexture(): HTMLCanvasElement | null {
  if (paperTextureCache || typeof document === 'undefined') return paperTextureCache;
  const off = document.createElement('canvas');
  off.width = 256;
  off.height = 256;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const imgData = octx.createImageData(256, 256);
  const d = imgData.data;
  let s = 918273;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const n = (s >>> 24) & 255;
    d[i] = n;
    d[i + 1] = n;
    d[i + 2] = Math.max(0, n - 8);
    d[i + 3] = 28;
  }
  octx.putImageData(imgData, 0, 0);
  // Subtle paper fibers
  octx.strokeStyle = 'rgba(40,36,30,0.08)';
  octx.lineWidth = 1;
  for (let k = 0; k < 42; k++) {
    const fx = hash(k * 17.1) * 256;
    const fy = hash(k * 31.9) * 256;
    octx.beginPath();
    octx.moveTo(fx, fy);
    octx.lineTo(fx + (hash(k * 53.3) - 0.5) * 26, fy + (hash(k * 71.7) - 0.5) * 14);
    octx.stroke();
  }
  paperTextureCache = off;
  return off;
}

if (typeof Image !== 'undefined') {
  (Object.keys(DOC_IMG_URLS) as DocImgKey[]).forEach((k) => getDocImg(k));
  (Object.keys(DOC_SPRITE_URLS) as DocSpriteKey[]).forEach((k) => getKeyedDocSprite(k));
}

// ---------------------------------------------------------------------------
// MATH & STOP-MOTION HELPERS (12fps signature documentary collage cadence!)
// ---------------------------------------------------------------------------
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeOutBack(x: number): number {
  const t = clamp01(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function snap12(t: number): number {
  return Math.floor(t * 12) / 12;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rw: number,
  rh: number,
  r: number
): void {
  const rad = Math.min(r, rw * 0.5, rh * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
  ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
  ctx.arcTo(x, y + rh, x, y, rad);
  ctx.arcTo(x, y, x + rw, y, rad);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  scale = 1,
  dx = 0,
  dy = 0
): void {
  const ir = img.naturalWidth / img.naturalHeight;
  const cr = w / h;
  const bw = (ir > cr ? h * ir : w) * scale;
  const bh = (ir > cr ? h : w / ir) * scale;
  ctx.drawImage(img, (w - bw) * 0.5 + dx, (h - bh) * 0.5 + dy, bw, bh);
}

// ---------------------------------------------------------------------------
// REUSABLE MIXED-MEDIA DOCUMENTARY MOTIFS (EXACT REFERENCE VISUAL LANGUAGE)
// ---------------------------------------------------------------------------

// Archival paper / newsprint surface with faint reversed print bleed-through (ref 00:03, 00:06, 00:09, 00:18)
function drawArchivalPaperBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseHex: string,
  withBroadsheetCols: boolean,
  withReverseBleed: boolean,
  t: number,
  broadsheetMasthead = 'QUICK POLITICS SA',
  broadsheetDateline = 'SOUTH AFRICA · 11 DECEMBER 2026'
): void {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle warm radial paper aging
  const pg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, h * 0.68);
  pg.addColorStop(0, 'rgba(255,252,244,0.16)');
  pg.addColorStop(1, 'rgba(32,26,20,0.22)');
  ctx.fillStyle = pg;
  ctx.fillRect(0, 0, w, h);

  if (withReverseBleed) {
    // Faint mirrored newspaper print bleeding through from the back of the sheet (exact ref 00:03!)
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(-1, 1);
    ctx.translate(-w * 0.5, -h * 0.5);
    ctx.fillStyle = 'rgba(38, 34, 28, 0.065)';
    ctx.font = `700 ${Math.round(w * 0.075)}px "Playfair Display", Georgia, serif`;
    ctx.fillText('CUSTOMS DISPATCH', w * 0.08, h * 0.22);
    ctx.fillText('BORDER REPORT', w * 0.14, h * 0.78);
    ctx.font = `400 ${Math.round(w * 0.025)}px Georgia, serif`;
    for (let row = 0; row < 16; row++) {
      ctx.fillRect(w * 0.08, h * 0.27 + row * 24, w * (0.34 + hash(row * 7.3) * 0.48), 4);
    }
    ctx.restore();
  }

  if (withBroadsheetCols) {
    // Authentic angled vintage broadsheet newspaper columns (exact ref 00:18!)
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.18);
    ctx.translate(-w * 0.72, -h * 0.62);

    ctx.fillStyle = 'rgba(26, 23, 19, 0.21)';
    ctx.font = `900 ${Math.round(w * 0.064)}px "Playfair Display", Georgia, serif`;
    ctx.fillText(broadsheetMasthead.toUpperCase(), 40, 114);
    ctx.font = `700 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
    ctx.fillText(broadsheetDateline.toUpperCase(), 42, 144);
    ctx.font = `900 ${Math.round(w * 0.064)}px "Playfair Display", Georgia, serif`;
    ctx.fillText('BORDER INTERCEPT FILE', 60, 480);
    ctx.fillText('CUSTOMS SEIZURE REPORT', 30, 880);

    // Printed column rules & justified newsprint lines
    ctx.strokeStyle = 'rgba(26, 23, 19, 0.15)';
    ctx.lineWidth = 2;
    for (let col = 0; col < 4; col++) {
      const cx = 40 + col * 240;
      ctx.beginPath();
      ctx.moveTo(cx - 16, 150);
      ctx.lineTo(cx - 16, h * 1.25);
      ctx.stroke();

      ctx.fillStyle = 'rgba(28, 25, 21, 0.14)';
      for (let line = 0; line < 44; line++) {
        const ly = 160 + line * 22;
        if (Math.abs(ly - 465) < 35 || Math.abs(ly - 865) < 35) continue;
        const lw = 175 + hash(col * 53 + line * 13) * 42;
        ctx.fillRect(cx, ly, lw, 4.5);
      }
    }
    ctx.restore();
  }

  // Subtle shifting paper fiber texture (12fps subtle analog jitter)
  const tex = getArchivalPaperTexture();
  if (tex) {
    const f12 = Math.floor(t * 12);
    const ox = (hash(f12 * 13.7) * 64) | 0;
    const oy = (hash(f12 * 29.1) * 64) | 0;
    ctx.save();
    ctx.globalAlpha = 0.55;
    for (let y = -oy; y < h; y += 256) {
      for (let x = -ox; x < w; x += 256) {
        ctx.drawImage(tex, x, y);
      }
    }
    ctx.restore();
  }
}

// Signature reference-00:07 / 00:11 retro black-outlined paper speech/callout bubble!
function drawRetroPaperCallout(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  boxW: number,
  boxH: number,
  line1: string,
  line2: string,
  popP: number,
  accentHex: string
): void {
  if (popP <= 0.01) return;
  const s = easeOutBack(popP);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  const x = -boxW * 0.5;
  const y = -boxH * 0.5;

  // Hard offset ink drop-shadow
  ctx.fillStyle = 'rgba(15,14,12,0.85)';
  drawRoundedRect(ctx, x + 7, y + 7, boxW, boxH, 16);
  ctx.fill();

  // Warm retro cream-green notebook paper fill (matches ref 00:07 / 00:11!)
  ctx.fillStyle = '#EAE9DA';
  drawRoundedRect(ctx, x, y, boxW, boxH, 16);
  ctx.fill();

  // Subtle wavy diagonal notebook texture inside callout
  ctx.save();
  drawRoundedRect(ctx, x, y, boxW, boxH, 16);
  ctx.clip();
  ctx.strokeStyle = 'rgba(72, 92, 68, 0.14)';
  ctx.lineWidth = 2;
  for (let gx = x - boxH; gx < x + boxW + boxH; gx += 16) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx + boxH * 0.45, y + boxH);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp thick ink-black border
  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, x, y, boxW, boxH, 16);
  ctx.stroke();

  // Speech pointer notch at bottom-left
  ctx.fillStyle = '#EAE9DA';
  ctx.beginPath();
  ctx.moveTo(x + boxW * 0.24, y + boxH - 2);
  ctx.lineTo(x + boxW * 0.16, y + boxH + 18);
  ctx.lineTo(x + boxW * 0.34, y + boxH - 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + boxW * 0.24, y + boxH - 1);
  ctx.lineTo(x + boxW * 0.16, y + boxH + 18);
  ctx.lineTo(x + boxW * 0.34, y + boxH - 1);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accentHex;
  ctx.font = `800 ${Math.round(boxH * 0.24)}px "JetBrains Mono", monospace`;
  ctx.fillText(line1, 0, -boxH * 0.17, boxW * 0.88);

  ctx.fillStyle = '#121110';
  ctx.font = `900 ${Math.round(boxH * 0.34)}px "Archivo", "Oswald", sans-serif`;
  ctx.fillText(line2, 0, boxH * 0.18, boxW * 0.88);

  ctx.restore();
}

// Distressed Crimson Rubber Stamp Slam ("INTERCEPTED") with crisp double border & ink speckle
function drawRubberStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  label: string,
  slamP: number,
  rot: number,
  stampHex: string,
  scaleMult = 1
): void {
  if (slamP <= 0.01) return;
  const p = easeOutExpo(slamP);
  const scale = lerp(2.6, 1.0, p) * scaleMult;
  const alpha = clamp01(slamP * 4.5);

  ctx.save();
  ctx.globalAlpha = alpha * 0.92;
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  const fontSize = 52;
  ctx.font = `900 ${fontSize}px "Archivo", "Oswald", sans-serif`;
  const tw = ctx.measureText(label).width;
  const padX = 28;
  const padY = 14;
  const bw = tw + padX * 2;
  const bh = fontSize + padY * 2;

  ctx.fillStyle = 'rgba(185, 28, 28, 0.09)';
  drawRoundedRect(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 8);
  ctx.fill();

  ctx.strokeStyle = stampHex;
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 8);
  ctx.stroke();

  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -bw * 0.5 + 8, -bh * 0.5 + 8, bw - 16, bh - 16, 4);
  ctx.stroke();

  ctx.fillStyle = stampHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 2);

  // Subtle distressed ink erosion specks across the stamp
  ctx.fillStyle = 'rgba(205, 198, 184, 0.28)';
  for (let i = 0; i < 26; i++) {
    const sx = (hash(i * 19.7) - 0.5) * bw;
    const sy = (hash(i * 37.3) - 0.5) * bh;
    ctx.fillRect(sx, sy, 2 + hash(i * 7.1) * 5, 2);
  }
  ctx.restore();
}

// Signature reference-video crisp serif text with subtle RGB chromatic aberration split!
function drawChromaticSerifText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  fill: string,
  maxW?: number
): void {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Micro red/cyan optical CRT fringe (matches ref 00:03, 00:06, 00:09, 00:14!)
  ctx.fillStyle = 'rgba(210, 40, 40, 0.34)';
  ctx.fillText(text, x - 1.6, y, maxW);
  ctx.fillStyle = 'rgba(30, 150, 175, 0.34)';
  ctx.fillText(text, x + 1.6, y, maxW);

  ctx.fillStyle = fill;
  ctx.fillText(text, x, y, maxW);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// VOICEOVER-SYNCED DOCUMENTARY SUBTITLE CUES (EXACT 0.0s - 18.0s SCRIPT!)
// ---------------------------------------------------------------------------
interface CaptionCue {
  start: number;
  end: number;
  text: string;
  onLightPaper?: boolean;
}

const VOICEOVER_CAPTIONS: CaptionCue[] = [
  { start: 0.05, end: 2.2, text: 'Five hundred and eighty-two passports.' },
  { start: 2.25, end: 3.45, text: '', onLightPaper: true }, // "One suspect." is the hero breather screen!
  { start: 3.55, end: 5.55, text: 'Authorities just intercepted a traveler' },
  { start: 5.58, end: 7.38, text: 'carrying a massive stack of 582 passports—' },
  { start: 7.4, end: 8.32, text: '', onLightPaper: true }, // "and physical cash." is the hero breather!
  { start: 8.35, end: 10.6, text: '—alongside R147,300' },
  { start: 10.62, end: 12.75, text: 'in physical cash.' },
  { start: 12.82, end: 14.5, text: 'The big question now:', onLightPaper: true },
  { start: 14.58, end: 16.55, text: 'who were those passports meant for?', onLightPaper: false },
];

function drawSyncedDocumentaryCaption(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
): void {
  const cue = VOICEOVER_CAPTIONS.find((c) => t >= c.start && t < c.end);
  if (!cue || !cue.text) return;

  const vis = Math.min(easeOutCubic((t - cue.start) / 0.16), clamp01((cue.end - t) / 0.14));
  ctx.save();
  ctx.globalAlpha = vis;

  const capY = h * 0.875;
  const fontSize = Math.round(w * 0.041);
  const font = `600 ${fontSize}px "Playfair Display", Georgia, serif`;

  if (cue.onLightPaper) {
    // Classic documentary dark ink serif directly over pale archival paper (ref 00:03, 00:12!)
    drawChromaticSerifText(ctx, cue.text, w * 0.5, capY, font, '#151412', w * 0.86);
  } else {
    // Crisp white editorial serif with subtle charcoal documentary shadow (ref 00:00-00:02!)
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#F7F4EC';
    ctx.fillText(cue.text, w * 0.5, capY, w * 0.88);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 1A (0.00s - 2.25s): BORDER CORRIDOR + TRAVELER CUTOUT + 0->582 COUNTER + SPILLING PASSPORTS
// ---------------------------------------------------------------------------
function renderScene1Hook(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layers: BorderBustLayerFlags,
  copy: BorderBustCustomCopy
): void {
  const p = clamp01(t / 2.25);
  const bg = getDocImg('borderBg');
  const suspect = getKeyedDocSprite('suspect');
  const passport = getKeyedDocSprite('passport');

  // 1. Archival B&W Border Post Corridor with 2.5D forward parallax push-in
  ctx.fillStyle = '#171614';
  ctx.fillRect(0, 0, w, h);

  if (layers.archivalCollage && bg) {
    ctx.save();
    ctx.filter = 'grayscale(1) contrast(1.08) brightness(0.76)';
    drawCoverImage(ctx, bg, w, h, 1.04 + p * 0.14, Math.sin(t * 0.9) * 8, -p * 18);
    ctx.restore();
  }

  // Subtle dark editorial gradient at top & bottom for clear typographic hierarchy
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(12,11,9,0.72)');
  grad.addColorStop(0.45, 'rgba(12,11,9,0.16)');
  grad.addColorStop(1, 'rgba(12,11,9,0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 2. Spilling illustrated stack of green & navy passport booklets cascading in 12fps stop-motion!
  if (layers.passportAndCash && passport) {
    const t12 = snap12(t);
    const totalBooklets = 14;
    for (let i = 0; i < totalBooklets; i++) {
      const delay = i * 0.11;
      const bp = clamp01((t12 - delay) / 0.42);
      if (bp <= 0) continue;
      const e = easeOutCubic(bp);
      const side = i % 2 === 0 ? -1 : 1;
      const colSpread = (0.14 + hash(i * 19.1) * 0.36) * side;
      const px = w * (0.5 + colSpread * e);
      const py = lerp(h * 0.36, h * (0.20 + hash(i * 37.7) * 0.56), e);
      const rot = (hash(i * 53.3) - 0.5) * 1.15 + side * 0.25 * e;
      const bw = w * (0.21 + hash(i * 71.1) * 0.09);
      const bh = bw * (passport.height / passport.width);

      ctx.save();
      ctx.globalAlpha = clamp01(bp * 2.5) * 0.94;
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.shadowColor = 'rgba(0,0,0,0.48)';
      ctx.shadowBlur = 16;
      ctx.drawImage(passport, -bw * 0.5, -bh * 0.5, bw, bh);
      ctx.restore();
    }
  }

  // 3. Hand-cut warm-tinted Traveler Collage Hero in foreground (2.5D parallax faster than BG!)
  if (layers.archivalCollage && suspect) {
    const sc = 1.0 + p * 0.12;
    const sw = w * 0.78 * sc;
    const sh = sw * (suspect.height / suspect.width);
    const sy = h * 0.94 - sh * 0.86 + Math.sin(t * 2.2) * 4;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.62)';
    ctx.shadowBlur = 24;
    ctx.drawImage(suspect, (w - sw) * 0.5, sy, sw, sh);
    ctx.restore();
  }

  // 4. Oversized Grotesque Rapid-Fire Counter: 0 -> 582!
  const targetNum = Math.max(1, parseInt(copy.passportCount.replace(/[^\d]/g, ''), 10) || 582);
  const countP = easeOutExpo(t / 1.92);
  const liveCount = t >= 1.85 ? targetNum : Math.round(targetNum * countP);

  ctx.save();
  // Opening newsroom dateline: "SOUTH AFRICA · 11 DECEMBER 2026" with live crimson news dot & editorial rules
  const datelineText = (copy.dateline || 'SOUTH AFRICA · 11 DECEMBER 2026').toUpperCase();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(w * 0.026)}px "JetBrains Mono", monospace`;
  const dlWidth = ctx.measureText(datelineText).width;
  const dlY = h * 0.088;

  // Hairline editorial rules framing the dateline
  ctx.strokeStyle = 'rgba(244, 240, 230, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, dlY);
  ctx.lineTo(Math.max(w * 0.08, w * 0.5 - dlWidth * 0.5 - 24), dlY);
  ctx.moveTo(Math.min(w * 0.92, w * 0.5 + dlWidth * 0.5 + 16), dlY);
  ctx.lineTo(w * 0.92, dlY);
  ctx.stroke();

  // Crisp crimson broadcast dateline indicator dot
  ctx.fillStyle = copy.stampHex || '#B91C1C';
  ctx.beginPath();
  ctx.arc(w * 0.5 - dlWidth * 0.5 - 12, dlY, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(248, 244, 234, 0.94)';
  ctx.fillText(datelineText, w * 0.5 + 4, dlY);

  // Oversized grotesque ticking number on crisp torn-paper strip highlight
  const numStr = String(liveCount);
  const numSize = Math.round(w * 0.30);
  const numY = h * 0.22;

  ctx.fillStyle = '#EDE8DC';
  ctx.save();
  ctx.translate(w * 0.5, numY);
  ctx.rotate(-0.022);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.fillRect(-w * 0.38, -numSize * 0.52, w * 0.76, numSize * 0.96);
  ctx.restore();

  drawChromaticSerifText(
    ctx,
    numStr,
    w * 0.5,
    numY - 2,
    `900 ${numSize}px "Archivo", "Oswald", sans-serif`,
    '#141311'
  );

  // Sub-strip "PASSPORTS"
  ctx.fillStyle = copy.stampHex || '#B91C1C';
  ctx.fillRect(w * 0.26, numY + numSize * 0.44, w * 0.48, 36);
  ctx.fillStyle = '#FAF7F0';
  ctx.font = `900 ${Math.round(w * 0.044)}px "Archivo", "Oswald", sans-serif`;
  ctx.fillText('PASSPORTS', w * 0.5, numY + numSize * 0.44 + 19);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// BREATHER CARDS (2.25-3.50s "One suspect." & 7.40-8.35s "and physical cash.")
// Exact match to reference video 00:03, 00:06, 00:09, 00:14!
// ---------------------------------------------------------------------------
function renderPaperBreather(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  headline: string,
  showProp: 'passport' | 'rand',
  t: number
): void {
  drawArchivalPaperBg(ctx, w, h, showProp === 'passport' ? '#C7C1B5' : '#CECAC2', false, showProp === 'passport', t);

  // Typewriter / word-reveal cadence matching ref 00:03 ("but there's a problem")
  const chars = Math.max(1, Math.min(headline.length, Math.floor((localT / 0.42) * headline.length) + 1));
  const shown = localT > 0.45 ? headline : headline.slice(0, chars);

  const fontSize = Math.round(w * 0.088);
  drawChromaticSerifText(
    ctx,
    shown,
    w * 0.5,
    h * 0.46,
    `600 ${fontSize}px "Playfair Display", Georgia, serif`,
    '#141311',
    w * 0.86
  );

  // Tactile 12fps prop drop beneath the breather text
  const prop = getKeyedDocSprite(showProp === 'passport' ? 'passport' : 'randStack');
  if (prop && localT > 0.28) {
    const pp = easeOutBack((snap12(localT) - 0.25) / 0.35);
    const pw = w * (showProp === 'passport' ? 0.27 : 0.42) * clamp01(pp);
    const ph = pw * (prop.height / prop.width);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.65);
    ctx.rotate(showProp === 'passport' ? -0.14 : 0.08);
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 16;
    ctx.drawImage(prop, -pw * 0.5, -ph * 0.5, pw, ph);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 2A (3.50s - 5.65s): OVERHEAD CUSTOMS DESK + FANNING PASSPORTS + RETRO CALLOUT BOX
// ---------------------------------------------------------------------------
function renderScene2PassportFan(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: BorderBustLayerFlags,
  copy: BorderBustCustomCopy
): void {
  const bg = getDocImg('borderBg');
  const passport = getKeyedDocSprite('passport');

  ctx.fillStyle = '#1A1917';
  ctx.fillRect(0, 0, w, h);

  // Blurred archival B&W customs background (exact ref 00:04-00:05 depth-of-field look!)
  if (layers.archivalCollage && bg) {
    ctx.save();
    ctx.filter = 'grayscale(1) blur(4px) brightness(0.58) contrast(1.12)';
    drawCoverImage(ctx, bg, w, h, 1.18 + localT * 0.04, 0, 0);
    ctx.restore();
  }

  // Fanning 12fps stop-motion cascade of green/navy passport booklets opening across the desk!
  if (layers.passportAndCash && passport) {
    const t12 = snap12(localT);
    const count = 11;
    for (let i = 0; i < count; i++) {
      const fanP = easeOutCubic((t12 - i * 0.09) / 0.42);
      if (fanP <= 0) continue;
      const frac = (i / (count - 1)) * 2 - 1; // -1 .. +1
      const angle = frac * 1.12 * fanP;
      const radius = w * 0.28 * fanP;
      const px = w * 0.5 + Math.sin(angle) * radius;
      const py = h * 0.55 - Math.cos(angle) * radius * 0.48 + Math.abs(frac) * 28;
      const pw = w * 0.34;
      const ph = pw * (passport.height / passport.width);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle * 0.85);
      ctx.shadowColor = 'rgba(0,0,0,0.52)';
      ctx.shadowBlur = 18;
      ctx.drawImage(passport, -pw * 0.5, -ph * 0.5, pw, ph);
      ctx.restore();
    }
  }

  // Retro black-bordered notebook paper callout box snapping in (exact ref 00:07 & 00:11!)
  if (layers.kineticBarsAndStamps) {
    const calloutP = clamp01((localT - 0.35) / 0.32);
    drawRetroPaperCallout(
      ctx,
      w * 0.5,
      h * 0.22,
      w * 0.76,
      h * 0.135,
      'BORDER INSPECTION SEIZURE',
      copy.barOneText,
      calloutP,
      copy.stampHex || '#B91C1C'
    );
  }
}

// ---------------------------------------------------------------------------
// SCENE 2B (5.65s - 7.40s): STARK SILHOUETTE BEFORE WALL OF 582 PASSPORT SERIAL CODES (Ref 00:19!)
// ---------------------------------------------------------------------------
function renderScene2SilhouetteWall(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: BorderBustLayerFlags,
  copy: BorderBustCustomCopy
): void {
  ctx.fillStyle = '#0D0C0B';
  ctx.fillRect(0, 0, w, h);

  // Towering curved archival matrix of 582 glowing passport numbers (exact ref 00:19 visual homage!)
  const f12 = Math.floor(t * 12);
  ctx.save();
  ctx.font = `700 ${Math.round(w * 0.029)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const cols = 4;
  const rows = 26;
  const scrollY = (localT * 68) % 44;
  for (let r = -1; r < rows; r++) {
    const y = r * 44 + scrollY;
    const distFromCenter = Math.abs(y - h * 0.45) / (h * 0.55);
    const alpha = clamp01(0.76 - distFromCenter * 0.58);
    for (let c = 0; c < cols; c++) {
      const codeNum = ((r * cols + c + 582) % 582) + 1;
      const isHighlight = hash(f12 * 7 + r * 13 + c * 29) > 0.94;
      ctx.fillStyle = isHighlight
        ? 'rgba(248, 244, 232, 0.95)'
        : `rgba(218, 212, 198, ${(alpha * 0.55).toFixed(2)})`;
      const x = w * 0.05 + c * (w * 0.235);
      ctx.fillText(`PP-${String(codeNum).padStart(3, '0')}`, x, y);
    }
  }
  ctx.restore();

  // Radial spotlight glow behind lone suspect silhouette
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.04, w * 0.5, h * 0.5, w * 0.65);
  glow.addColorStop(0, 'rgba(235, 228, 212, 0.24)');
  glow.addColorStop(1, 'rgba(8, 8, 7, 0.72)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Stark silhouetted suspect carrying duffel bag dead-center
  const sil = getSuspectSilhouette();
  if (layers.archivalCollage && sil) {
    const sc = 0.92 + localT * 0.05;
    const sw = w * 0.72 * sc;
    const sh = sw * (sil.height / sil.width);
    ctx.save();
    ctx.drawImage(sil, (w - sw) * 0.5, h * 0.93 - sh * 0.85, sw, sh);
    ctx.restore();
  }

  // Sliding dark headline strip across upper third
  if (layers.kineticBarsAndStamps) {
    const barP = easeOutExpo(localT / 0.38);
    const bx = lerp(-w, w * 0.1, barP);
    ctx.save();
    ctx.fillStyle = '#F2EDE2';
    ctx.fillRect(bx, h * 0.16, w * 0.8, 62);
    ctx.fillStyle = '#11100E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(w * 0.064)}px "Archivo", "Oswald", sans-serif`;
    ctx.fillText(copy.barOneText, bx + w * 0.4, h * 0.16 + 32);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 3B (8.35s - 12.80s): BROADSHEET NEWSPRINT + FANNING RAND BANKNOTES + SLIDING BARS + INTERCEPTED STAMP!
// ---------------------------------------------------------------------------
function renderScene3CashAndBars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: BorderBustLayerFlags,
  copy: BorderBustCustomCopy
): void {
  // Stamp impact micro-shake at localT = 2.70s (global t = 11.05s)
  const stampLocal = localT - 2.7;
  let shakeX = 0;
  let shakeY = 0;
  if (stampLocal >= 0 && stampLocal < 0.28) {
    const mag = (1 - stampLocal / 0.28) * 14;
    shakeX = (hash(Math.floor(t * 60) * 17.3) - 0.5) * mag;
    shakeY = (hash(Math.floor(t * 60) * 31.1) - 0.5) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // 1. Vintage Broadsheet Newspaper Tabletop with Quick Politics SA masthead & dateline (exact ref 00:18!)
  drawArchivalPaperBg(
    ctx,
    w,
    h,
    '#BFB7A7',
    true,
    false,
    t,
    copy.brandName || 'QUICK POLITICS SA',
    copy.dateline || 'SOUTH AFRICA · 11 DECEMBER 2026'
  );

  // 2. Hand-Drawn South African Rand Banknote Bundles Fanning Out Radially in 12fps Stop-Motion!
  const randSprite = getKeyedDocSprite('randStack');
  if (layers.passportAndCash && randSprite) {
    const t12 = snap12(localT);
    const fanCount = 9;
    for (let i = 0; i < fanCount; i++) {
      const fp = easeOutCubic((t12 - i * 0.1) / 0.45);
      if (fp <= 0) continue;
      const frac = (i / (fanCount - 1)) * 2 - 1;
      const angle = frac * 1.15 * fp;
      const radius = w * 0.26 * fp;
      const rx = w * 0.5 + Math.sin(angle) * radius;
      const ry = h * 0.48 + Math.cos(angle) * radius * 0.35 - 50;
      const rw = w * 0.46;
      const rh = rw * (randSprite.height / randSprite.width);

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(angle * 0.92 - 0.1);
      ctx.shadowColor = 'rgba(0,0,0,0.34)';
      ctx.shadowBlur = 16;
      ctx.drawImage(randSprite, -rw * 0.5, -rh * 0.5, rw, rh);
      ctx.restore();
    }
  }

  // 3. Sliding Kinetic Documentary Headline Bars ("582 PASSPORTS" + live ticking "R147,300 CASH")
  if (layers.kineticBarsAndStamps) {
    // Bar 1: Slides cleanly from left (localT >= 0.20s)
    const b1P = easeOutExpo((localT - 0.2) / 0.42);
    if (b1P > 0.01) {
      const x1 = lerp(-w, w * 0.08, b1P);
      const y1 = h * 0.58;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.38)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#141311';
      ctx.fillRect(x1, y1, w * 0.84, 72);
      ctx.fillStyle = '#F7F3E9';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(w * 0.072)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText(copy.barOneText, x1 + w * 0.42, y1 + 37);
      ctx.restore();
    }

    // Bar 2: Slides cleanly from right with live ticking Rand counter (localT >= 1.05s)
    const b2P = easeOutExpo((localT - 1.05) / 0.42);
    if (b2P > 0.01) {
      const x2 = lerp(w, w * 0.08, b2P);
      const y2 = h * 0.652;
      const cashTarget = parseInt(copy.cashAmount.replace(/[^\d]/g, ''), 10) || 147300;
      const tickP = easeOutExpo((localT - 1.15) / 1.05);
      const liveCash = Math.round(cashTarget * tickP);
      const cashLabel =
        localT >= 2.25
          ? copy.barTwoText
          : `R${liveCash.toLocaleString('en-US')} CASH`;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#D98A2B';
      ctx.fillRect(x2, y2, w * 0.84, 82);
      ctx.strokeStyle = '#141311';
      ctx.lineWidth = 4;
      ctx.strokeRect(x2, y2, w * 0.84, 82);

      ctx.fillStyle = '#141311';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(w * 0.076)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText(cashLabel, x2 + w * 0.42, y2 + 42);
      ctx.restore();
    }

    // 4. Giant Crimson Rubber Stamp Slam: "INTERCEPTED" (localT >= 2.70s / global t = 11.05s!)
    if (stampLocal >= 0) {
      drawRubberStamp(
        ctx,
        w * 0.5,
        h * 0.43,
        copy.stampText,
        clamp01(stampLocal / 0.22),
        -0.16,
        copy.stampHex || '#B91C1C',
        1.14
      );
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 4 (12.80s - 14.55s): ICONIC ARCHIVAL HANDS + DROPPING PASSPORT -> "?" (Ref 00:12-00:13!)
// ---------------------------------------------------------------------------
function renderScene4HandsQuestion(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: BorderBustLayerFlags
): void {
  drawArchivalPaperBg(ctx, w, h, '#D5D2CA', false, false, t);

  // Multiply-composited B&W archival hands (pure #FFFFFF disappears with ZERO halo!)
  const hands = getDocImg('handsOverhead');
  if (layers.archivalCollage && hands) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.94;
    const subtleZoom = 1.0 + localT * 0.035;
    drawCoverImage(ctx, hands, w, h, subtleZoom, 0, 0);
    ctx.restore();
  }

  // 0.0s - 0.85s: Single passport drops between pinched upper hand & open lower palm
  // 0.85s - 1.75s: Snaps instantaneously into huge razor-sharp ink-black serif "?" (exact ref 00:13!)
  const snapMoment = 0.85;
  if (localT < snapMoment) {
    const passport = getKeyedDocSprite('passport');
    if (layers.passportAndCash && passport) {
      const dropP = easeOutCubic(localT / snapMoment);
      const py = lerp(h * 0.40, h * 0.51, dropP);
      const pw = w * 0.22;
      const ph = pw * (passport.height / passport.width);
      ctx.save();
      ctx.translate(w * 0.5, py);
      ctx.rotate(lerp(-0.18, 0.08, dropP));
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 12;
      ctx.drawImage(passport, -pw * 0.5, -ph * 0.5, pw, ph);
      ctx.restore();
    }
  } else {
    const qP = easeOutBack((localT - snapMoment) / 0.22);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.495);
    ctx.scale(qP, qP);
    drawChromaticSerifText(
      ctx,
      '?',
      0,
      0,
      `700 ${Math.round(w * 0.24)}px "Playfair Display", Georgia, serif`,
      '#11100E'
    );
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 5 (14.55s - 18.00s): MANILA CASE FILE SLAMS SHUT + FINAL QUESTION + 1.5s HOLD!
// ---------------------------------------------------------------------------
function renderScene5CaseFileClose(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: BorderBustLayerFlags,
  copy: BorderBustCustomCopy
): void {
  // Base dark investigative evidence desk
  ctx.fillStyle = '#181614';
  ctx.fillRect(0, 0, w, h);

  // Subtle broadsheet underneath folder
  drawArchivalPaperBg(ctx, w, h, '#24211E', false, false, t);

  const folderCloseP = easeOutExpo(localT / 0.52);
  const stampT = localT - 0.58;

  // Stamp micro-shake at localT = 0.58s (global t = 15.13s)
  let shakeX = 0;
  let shakeY = 0;
  if (stampT >= 0 && stampT < 0.24) {
    const mag = (1 - stampT / 0.24) * 11;
    shakeX = (hash(Math.floor(t * 60) * 19.1) - 0.5) * mag;
    shakeY = (hash(Math.floor(t * 60) * 43.7) - 0.5) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Evidence scraps peeking slightly out from behind the closing folder!
  const passport = getKeyedDocSprite('passport');
  const randSprite = getKeyedDocSprite('randStack');
  if (layers.passportAndCash) {
    if (passport) {
      const pw = w * 0.26;
      const ph = pw * (passport.height / passport.width);
      ctx.save();
      ctx.translate(w * 0.82, h * 0.21);
      ctx.rotate(0.24);
      ctx.drawImage(passport, -pw * 0.5, -ph * 0.5, pw, ph);
      ctx.restore();
    }
    if (randSprite) {
      const rw = w * 0.34;
      const rh = rw * (randSprite.height / randSprite.width);
      ctx.save();
      ctx.translate(w * 0.18, h * 0.79);
      ctx.rotate(-0.22);
      ctx.drawImage(randSprite, -rw * 0.5, -rh * 0.5, rw, rh);
      ctx.restore();
    }
  }

  // Heavy Manila Case File Folder swinging cleanly shut across frame!
  const fx = lerp(-w * 0.85, w * 0.065, folderCloseP);
  const fy = h * 0.142;
  const fw = w * 0.87;
  const fh = h * 0.688;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 32;

  // Top folder tab
  ctx.fillStyle = '#C7B28A';
  drawRoundedRect(ctx, fx + fw * 0.05, fy - 36, fw * 0.44, 48, 10);
  ctx.fill();

  // Main Manila Case Folder body
  const manilaGrad = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
  manilaGrad.addColorStop(0, '#DCCAA6');
  manilaGrad.addColorStop(0.5, '#D0BC95');
  manilaGrad.addColorStop(1, '#BFA97E');
  ctx.fillStyle = manilaGrad;
  drawRoundedRect(ctx, fx, fy, fw, fh, 12);
  ctx.fill();
  ctx.restore();

  // Subtle folded spine crease & thin archival dossier ruling lines
  ctx.strokeStyle = 'rgba(38, 30, 20, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx + 24, fy);
  ctx.lineTo(fx + 24, fy + fh);
  ctx.stroke();

  // Folder Tab Text
  ctx.fillStyle = '#241E17';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(w * 0.028)}px "JetBrains Mono", monospace`;
  ctx.fillText('CASE FILE #582', fx + fw * 0.09, fy - 14);

  // Dossier header dateline: "SOUTH AFRICA · 11 DECEMBER 2026" stamped top-left opposite the crimson stamp
  ctx.fillStyle = 'rgba(36, 30, 23, 0.82)';
  ctx.font = `700 ${Math.round(w * 0.0235)}px "JetBrains Mono", monospace`;
  ctx.fillText((copy.dateline || 'SOUTH AFRICA · 11 DECEMBER 2026').toUpperCase(), fx + 42, fy + 44, fw - 84);

  ctx.fillStyle = 'rgba(36, 30, 23, 0.24)';
  ctx.fillRect(fx + 42, fy + 64, fw - 84, 1.5);

  // Final Payoff Question — Bold Balanced Documentary Typography!
  const qVis = easeOutCubic((localT - 0.32) / 0.35);
  ctx.save();
  ctx.globalAlpha = qVis;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = fw - 92;
  const qFontSize = Math.round(w * 0.078);
  const qFont = `900 ${qFontSize}px "Archivo", "Oswald", sans-serif`;
  ctx.font = qFont;

  const words = copy.finalQuestion.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const word of words) {
    const test = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const stepY = qFontSize * 1.1;
  const centerY = fy + fh * 0.395;
  const startY = centerY - ((lines.length - 1) * stepY) * 0.5;
  lines.forEach((ln, idx) => {
    drawChromaticSerifText(ctx, ln, fx + fw * 0.5, startY + idx * stepY, qFont, '#161411');
  });

  // Hairline editorial divider + clean evidence summary line
  ctx.fillStyle = 'rgba(22, 20, 17, 0.26)';
  ctx.fillRect(fx + fw * 0.18, fy + fh * 0.655, fw * 0.64, 1.5);

  ctx.fillStyle = '#332C24';
  ctx.font = `600 ${Math.round(w * 0.029)}px "Playfair Display", Georgia, serif`;
  ctx.fillText(copy.finalSubline, fx + fw * 0.5, fy + fh * 0.708, fw - 76);
  ctx.restore();

  // Closing Editorial Brand Card: QUICK POLITICS SA · FOLLOW FOR DAILY SA NEWS (slides in at 15.70s–18.00s!)
  if (localT > 1.15) {
    const ctaP = easeOutExpo((localT - 1.15) / 0.42);
    const cardW = fw - 76;
    const cardH = fh * 0.165;
    const cardX = fx + 38;
    const cardY = lerp(fy + fh * 0.84, fy + fh * 0.785, ctaP);

    ctx.save();
    ctx.globalAlpha = clamp01((localT - 1.15) / 0.24);

    // Crisp hard ink drop-shadow matching the analog collage style
    ctx.fillStyle = 'rgba(20, 18, 15, 0.34)';
    drawRoundedRect(ctx, cardX + 5, cardY + 5, cardW, cardH, 8);
    ctx.fill();

    // Matte Obsidian Newsroom Nameplate Card
    ctx.fillStyle = '#141311';
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
    ctx.fill();

    // Subtle 3px South African tricolor editorial accent bar along top edge
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
    ctx.clip();
    const segW = cardW / 3;
    ctx.fillStyle = '#007749'; // SA Emerald
    ctx.fillRect(cardX, cardY, segW, 4);
    ctx.fillStyle = '#FFB612'; // SA Gold
    ctx.fillRect(cardX + segW, cardY, segW, 4);
    ctx.fillStyle = copy.stampHex || '#B91C1C'; // SA Crimson
    ctx.fillRect(cardX + segW * 2, cardY, segW + 2, 4);
    ctx.restore();

    // Left: QUICK POLITICS SA + FOLLOW FOR DAILY SA NEWS
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FAF7F0';
    ctx.font = `900 ${Math.round(w * 0.044)}px "Archivo", "Oswald", sans-serif`;
    ctx.fillText(
      (copy.brandName || 'QUICK POLITICS SA').toUpperCase(),
      cardX + 20,
      cardY + cardH * 0.39,
      cardW * 0.64
    );

    ctx.fillStyle = '#DFC99B';
    ctx.font = `700 ${Math.round(w * 0.022)}px "JetBrains Mono", monospace`;
    ctx.fillText(
      (copy.followCta || 'FOLLOW FOR DAILY SA NEWS').toUpperCase(),
      cardX + 20,
      cardY + cardH * 0.72,
      cardW * 0.65
    );

    // Right: Crisp Crimson Editorial "+ FOLLOW" Stamp Tag
    const badgeW = cardW * 0.275;
    const badgeH = cardH * 0.48;
    const badgeX = cardX + cardW - badgeW - 18;
    const badgeY = cardY + (cardH - badgeH) * 0.5 + 2;
    const badgePulse = localT > 1.75 ? 1 + Math.sin((localT - 1.75) * 7.5) * 0.025 : 1;

    ctx.save();
    ctx.translate(badgeX + badgeW * 0.5, badgeY + badgeH * 0.5);
    ctx.scale(badgePulse, badgePulse);
    ctx.fillStyle = copy.stampHex || '#B91C1C';
    drawRoundedRect(ctx, -badgeW * 0.5, -badgeH * 0.5, badgeW, badgeH, 5);
    ctx.fill();

    ctx.fillStyle = '#FAF7F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(w * 0.028)}px "Archivo", "Oswald", sans-serif`;
    ctx.fillText('+ FOLLOW', 0, 1);
    ctx.restore();

    ctx.restore();
  }

  // Crimson rubber stamp slamming onto top-right of closed case file!
  if (layers.kineticBarsAndStamps && stampT >= 0) {
    drawRubberStamp(
      ctx,
      fx + fw * 0.69,
      fy + fh * 0.165,
      copy.stampText,
      clamp01(stampT / 0.22),
      0.11,
      copy.stampHex || '#B91C1C',
      0.72
    );
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// UNIVERSAL ANALOG CRT SCANLINES, PAPER GRAIN & VINTAGE LENS VIGNETTE (Ref 00:00-00:25!)
// ---------------------------------------------------------------------------
function drawAnalogDocumentaryOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
): void {
  ctx.save();

  // Fine 3px CRT horizontal scanlines matching the exact texture across every frame of the reference video!
  ctx.fillStyle = 'rgba(10, 10, 10, 0.075)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1.5);
  }

  // 12fps subtle analog film dust / paper flecks
  const f12 = Math.floor(t * 12);
  ctx.fillStyle = 'rgba(255, 250, 240, 0.12)';
  for (let i = 0; i < 14; i++) {
    const dx = hash(f12 * 19.3 + i * 7.1) * w;
    const dy = hash(f12 * 37.7 + i * 13.9) * h;
    ctx.fillRect(dx, dy, 2, 2);
  }

  // Soft analog 9:16 portrait corner vignette
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.32, w * 0.5, h * 0.5, h * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,9,8,0.46)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// MAIN STUDY 58 RENDERER — BORDER BUST MIXED-MEDIA DOCUMENTARY (18.00s, 9:16)
// ---------------------------------------------------------------------------
export function renderBorderBustFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: BorderBustLayerFlags = DEFAULT_BORDER_BUST_LAYERS,
  copy: BorderBustCustomCopy = DEFAULT_BORDER_BUST_COPY
): void {
  const t = ((timeSec % BORDER_BUST_DURATION) + BORDER_BUST_DURATION) % BORDER_BUST_DURATION;

  ctx.save();
  ctx.fillStyle = '#151412';
  ctx.fillRect(0, 0, w, h);

  if (t < 2.25) {
    renderScene1Hook(ctx, w, h, t, layers, copy);
  } else if (t < 3.5) {
    renderPaperBreather(ctx, w, h, t - 2.25, copy.breatherOne, 'passport', t);
  } else if (t < 5.65) {
    renderScene2PassportFan(ctx, w, h, t - 3.5, t, layers, copy);
  } else if (t < 7.4) {
    renderScene2SilhouetteWall(ctx, w, h, t - 5.65, t, layers, copy);
  } else if (t < 8.35) {
    renderPaperBreather(ctx, w, h, t - 7.4, copy.breatherTwo, 'rand', t);
  } else if (t < 12.8) {
    renderScene3CashAndBars(ctx, w, h, t - 8.35, t, layers, copy);
  } else if (t < 14.55) {
    renderScene4HandsQuestion(ctx, w, h, t - 12.8, t, layers);
  } else {
    renderScene5CaseFileClose(ctx, w, h, t - 14.55, t, layers, copy);
  }

  // Voiceover-Synced Documentary Subtitle Strip
  if (layers.voiceoverCaptions) {
    drawSyncedDocumentaryCaption(ctx, w, h, t);
  }

  // Signature Analog CRT Scanlines, 12fps Paper Dust & Vignette
  if (layers.crtScanAndPaperGrain) {
    drawAnalogDocumentaryOverlay(ctx, w, h, t);
  }

  ctx.restore();
}
