import cliffsBgUrl from '../assets/images/doc_mossel_cliffs_1797018759783.jpg';
import caravelCutoutUrl from '../assets/images/doc_dias_caravel_1797018761368.jpg';
import postalBootUrl from '../assets/images/doc_postal_boot_1797018761578.jpg';
import musselShellsUrl from '../assets/images/doc_mussel_shells_1797018762958.jpg';
import lighthouseBgUrl from '../assets/images/doc_stblaize_lighthouse_1797018763341.jpg';
import milkwoodTreeUrl from '../assets/images/doc_milkwood_tree_1797018785092.jpg';
import {
  DEFAULT_MOSSEL_BAY_COPY,
  DEFAULT_MOSSEL_BAY_LAYERS,
  MOSSEL_BAY_DURATION,
  MosselBayCustomCopy,
  MosselBayLayerFlags,
} from './mosselBayTimeline';

type MbImgKey = 'cliffs' | 'lighthouse' | 'milkwood';
type MbSpriteKey = 'caravel' | 'boot' | 'mussels';

const MB_IMG_URLS: Record<MbImgKey, string> = {
  cliffs: cliffsBgUrl,
  lighthouse: lighthouseBgUrl,
  milkwood: milkwoodTreeUrl,
};

const MB_SPRITE_URLS: Record<MbSpriteKey, string> = {
  caravel: caravelCutoutUrl,
  boot: postalBootUrl,
  mussels: musselShellsUrl,
};

const imgCache: Partial<Record<MbImgKey, HTMLImageElement>> = {};
const rawSpriteCache: Partial<Record<MbSpriteKey, HTMLImageElement>> = {};
const keyedSpriteCache: Partial<Record<MbSpriteKey, HTMLCanvasElement>> = {};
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
  // Seed interior neon-green rigging pockets (e.g. between caravel ropes & sails)
  for (let py = 4; py < h - 4; py += 5) {
    for (let px = 4; px < w - 4; px += 5) {
      const p = py * w + px;
      if (visited[p]) continue;
      const i4 = p * 4;
      const r = d[i4];
      const g = d[i4 + 1];
      const b = d[i4 + 2];
      if (g > 180 && g - Math.max(r, b) > 90) {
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

function getMbImg(key: MbImgKey): HTMLImageElement | null {
  let img = imgCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = MB_IMG_URLS[key];
    imgCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

function getKeyedMbSprite(key: MbSpriteKey): HTMLCanvasElement | null {
  const ready = keyedSpriteCache[key];
  if (ready) return ready;

  let img = rawSpriteCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = MB_SPRITE_URLS[key];
    rawSpriteCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) {
    const keyed = keyExteriorGreenSprite(img, 540);
    if (keyed) {
      keyedSpriteCache[key] = keyed;
      return keyed;
    }
  }
  return null;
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
  let s = 314159;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const n = (s >>> 24) & 255;
    d[i] = n;
    d[i + 1] = n;
    d[i + 2] = Math.max(0, n - 8);
    d[i + 3] = 28;
  }
  octx.putImageData(imgData, 0, 0);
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
  (Object.keys(MB_IMG_URLS) as MbImgKey[]).forEach((k) => getMbImg(k));
  (Object.keys(MB_SPRITE_URLS) as MbSpriteKey[]).forEach((k) => getKeyedMbSprite(k));
}

// ---------------------------------------------------------------------------
// MATH & STOP-MOTION HELPERS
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
// SHARED ARCHIVAL EDITORIAL MOTIFS
// ---------------------------------------------------------------------------
function drawArchivalPaperBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseHex: string,
  withBroadsheetCols: boolean,
  withReverseBleed: boolean,
  t: number,
  masthead = 'QUICK POLITICS SA',
  dateline = 'SOUTH AFRICAN HISTORY · 11 DECEMBER 2026'
): void {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  const pg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, h * 0.68);
  pg.addColorStop(0, 'rgba(255,252,244,0.18)');
  pg.addColorStop(1, 'rgba(30,26,20,0.24)');
  ctx.fillStyle = pg;
  ctx.fillRect(0, 0, w, h);

  if (withReverseBleed) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(-1, 1);
    ctx.translate(-w * 0.5, -h * 0.5);
    ctx.fillStyle = 'rgba(38, 34, 28, 0.065)';
    ctx.font = `700 ${Math.round(w * 0.072)}px "Playfair Display", Georgia, serif`;
    ctx.fillText('CAPE CHRONICLE', w * 0.08, h * 0.22);
    ctx.fillText('MOSSEL BAY ARCHIVE', w * 0.1, h * 0.78);
    for (let row = 0; row < 16; row++) {
      ctx.fillRect(w * 0.08, h * 0.27 + row * 24, w * (0.34 + hash(row * 7.3) * 0.48), 4);
    }
    ctx.restore();
  }

  if (withBroadsheetCols) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.16);
    ctx.translate(-w * 0.72, -h * 0.62);

    ctx.fillStyle = 'rgba(26, 23, 19, 0.21)';
    ctx.font = `900 ${Math.round(w * 0.064)}px "Playfair Display", Georgia, serif`;
    ctx.fillText(masthead.toUpperCase(), 40, 114);
    ctx.font = `700 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
    ctx.fillText(dateline.toUpperCase(), 42, 146);
    ctx.font = `900 ${Math.round(w * 0.062)}px "Playfair Display", Georgia, serif`;
    ctx.fillText('MARITIME LOG · 1601', 50, 480);
    ctx.fillText('CAPE COLONY GAZETTE', 30, 880);

    ctx.strokeStyle = 'rgba(26, 23, 19, 0.15)';
    ctx.lineWidth = 2;
    for (let col = 0; col < 4; col++) {
      const cx = 40 + col * 240;
      ctx.beginPath();
      ctx.moveTo(cx - 16, 158);
      ctx.lineTo(cx - 16, h * 1.25);
      ctx.stroke();

      ctx.fillStyle = 'rgba(28, 25, 21, 0.14)';
      for (let line = 0; line < 44; line++) {
        const ly = 166 + line * 22;
        if (Math.abs(ly - 465) < 35 || Math.abs(ly - 865) < 35) continue;
        const lw = 175 + hash(col * 53 + line * 13) * 42;
        ctx.fillRect(cx, ly, lw, 4.5);
      }
    }
    ctx.restore();
  }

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

function drawChromaticText(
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

  ctx.fillStyle = 'rgba(210, 40, 40, 0.34)';
  ctx.fillText(text, x - 1.6, y, maxW);
  ctx.fillStyle = 'rgba(30, 150, 185, 0.34)';
  ctx.fillText(text, x + 1.6, y, maxW);

  ctx.fillStyle = fill;
  ctx.fillText(text, x, y, maxW);
  ctx.restore();
}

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

  ctx.fillStyle = 'rgba(15,14,12,0.85)';
  drawRoundedRect(ctx, x + 7, y + 7, boxW, boxH, 14);
  ctx.fill();

  ctx.fillStyle = '#EAE9DA';
  drawRoundedRect(ctx, x, y, boxW, boxH, 14);
  ctx.fill();

  ctx.save();
  drawRoundedRect(ctx, x, y, boxW, boxH, 14);
  ctx.clip();
  ctx.strokeStyle = 'rgba(65, 86, 78, 0.14)';
  ctx.lineWidth = 2;
  for (let gx = x - boxH; gx < x + boxW + boxH; gx += 16) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx + boxH * 0.45, y + boxH);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = '#121110';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, x, y, boxW, boxH, 14);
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
  const scale = lerp(2.55, 1.0, p) * scaleMult;
  const alpha = clamp01(slamP * 4.5);

  ctx.save();
  ctx.globalAlpha = alpha * 0.92;
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  const fontSize = 46;
  ctx.font = `900 ${fontSize}px "Archivo", "Oswald", sans-serif`;
  const tw = ctx.measureText(label).width;
  const padX = 24;
  const padY = 12;
  const bw = tw + padX * 2;
  const bh = fontSize + padY * 2;

  ctx.fillStyle = 'rgba(185, 28, 28, 0.10)';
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

  ctx.fillStyle = 'rgba(205, 198, 184, 0.28)';
  for (let i = 0; i < 24; i++) {
    const sx = (hash(i * 19.7) - 0.5) * bw;
    const sy = (hash(i * 37.3) - 0.5) * bh;
    ctx.fillRect(sx, sy, 2 + hash(i * 7.1) * 5, 2);
  }
  ctx.restore();
}

// Vintage circular postal cancellation stamp for the 1500 Post Office Tree scene!
function drawCircularPostalStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  slamP: number,
  stampHex: string
): void {
  if (slamP <= 0.01) return;
  const p = easeOutExpo(slamP);
  const scale = lerp(2.3, 1.0, p);
  ctx.save();
  ctx.globalAlpha = clamp01(slamP * 4) * 0.88;
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  ctx.scale(scale, scale);

  const r = 74;
  ctx.strokeStyle = stampHex;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r - 9, 0, Math.PI * 2);
  ctx.stroke();

  // Wavy postal cancellation lines trailing to the right
  ctx.lineWidth = 2.4;
  for (let row = -2; row <= 2; row++) {
    ctx.beginPath();
    for (let x = r + 6; x <= r + 96; x += 6) {
      const y = row * 12 + Math.sin(x * 0.2) * 3.5;
      if (x === r + 6) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.fillStyle = stampHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 13px "JetBrains Mono", monospace`;
  ctx.fillText('MOSSEL BAY', 0, -28);
  ctx.font = `900 28px "Archivo", "Oswald", sans-serif`;
  ctx.fillText('1501', 0, 2);
  ctx.font = `800 11px "JetBrains Mono", monospace`;
  ctx.fillText('POST OFFICE TREE', 0, 29);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 60.00s VOICEOVER-SYNCED DOCUMENTARY SUBTITLE CUES
// ---------------------------------------------------------------------------
interface CaptionCue {
  start: number;
  end: number;
  text: string;
  onLightPaper?: boolean;
}

const MOSSEL_CAPTIONS: CaptionCue[] = [
  { start: 0.15, end: 3.4, text: '164,000 years ago, on a rugged South African cliffside,' },
  { start: 3.45, end: 7.3, text: 'early modern humans fought to survive the Ice Age.' },
  // 7.40 - 10.30 is Breather 1 ("Today, we call that place Mossel Bay.")
  { start: 10.45, end: 14.7, text: 'Long before Europe arrived, Khoikhoi herders lived along these shores.', onLightPaper: true },
  { start: 14.85, end: 17.8, text: 'Then on 3 February 1488, Bartolomeu Dias dropped anchor—', onLightPaper: true },
  { start: 17.85, end: 20.8, text: 'the first recorded European landing in South Africa.', onLightPaper: true },
  // 20.90 - 23.00 is Breather 2 ("1501. An old sailor's boot.")
  { start: 23.1, end: 27.6, text: 'Captain Pêro de Ataíde hid a warning letter in a boot', onLightPaper: true },
  { start: 27.65, end: 32.4, text: 'hanging from a giant milkwood—SA’s first post office.', onLightPaper: true },
  { start: 32.75, end: 37.2, text: 'In 1601, Dutch navigator Paulus van Caerden sailed in', onLightPaper: true },
  { start: 37.25, end: 42.1, text: 'finding mostly shellfish—naming it Mosselbaai.', onLightPaper: true },
  // 42.30 - 45.20 is Breather 3 (Aliwal South strikethrough gag)
  { start: 45.3, end: 51.7, text: 'In 1864, Cape St Blaize Lighthouse lit the Indian Ocean.' },
  { start: 52.0, end: 54.5, text: '164,000 years on one coastline.' },
  { start: 54.65, end: 57.6, text: 'Have you ever walked Mossel Bay?' },
];

function drawSyncedCaption(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const cue = MOSSEL_CAPTIONS.find((c) => t >= c.start && t < c.end);
  if (!cue || !cue.text) return;

  const vis = Math.min(easeOutCubic((t - cue.start) / 0.16), clamp01((cue.end - t) / 0.14));
  ctx.save();
  ctx.globalAlpha = vis;

  const capY = h * 0.89;
  const fontSize = Math.round(w * 0.038);
  const font = `600 ${fontSize}px "Playfair Display", Georgia, serif`;

  if (cue.onLightPaper) {
    drawChromaticText(ctx, cue.text, w * 0.5, capY, font, '#151412', w * 0.88);
  } else {
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.94)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#F7F4EC';
    ctx.fillText(cue.text, w * 0.5, capY, w * 0.88);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 1A (0.00s - 7.40s): PINNACLE POINT CLIFFS + ROLLING 164,000 BCE COUNTER + FIELD TAGS
// ---------------------------------------------------------------------------
function renderScene1PinnaclePoint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layers: MosselBayLayerFlags,
  copy: MosselBayCustomCopy
): void {
  const p = clamp01(t / 7.4);
  const cliffs = getMbImg('cliffs');

  ctx.fillStyle = '#141517';
  ctx.fillRect(0, 0, w, h);

  if (layers.archivalPhotography && cliffs) {
    ctx.save();
    ctx.filter = 'grayscale(1) contrast(1.12) brightness(0.76)';
    drawCoverImage(ctx, cliffs, w, h, 1.04 + p * 0.16, Math.sin(t * 0.5) * 6, -p * 18);
    ctx.restore();
  }

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(10,11,13,0.82)');
  grad.addColorStop(0.42, 'rgba(10,11,13,0.22)');
  grad.addColorStop(1, 'rgba(10,11,13,0.86)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Top Newsroom Dateline: SOUTH AFRICAN HISTORY · 11 DECEMBER 2026
  const datelineText = (copy.dateline || 'SOUTH AFRICAN HISTORY · 11 DECEMBER 2026').toUpperCase();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(w * 0.0235)}px "JetBrains Mono", monospace`;
  const dlW = ctx.measureText(datelineText).width;
  const dlY = h * 0.088;

  ctx.strokeStyle = 'rgba(244, 240, 230, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.06, dlY);
  ctx.lineTo(Math.max(w * 0.06, w * 0.5 - dlW * 0.5 - 20), dlY);
  ctx.moveTo(Math.min(w * 0.94, w * 0.5 + dlW * 0.5 + 14), dlY);
  ctx.lineTo(w * 0.94, dlY);
  ctx.stroke();

  ctx.fillStyle = copy.stampHex || '#B91C1C';
  ctx.beginPath();
  ctx.arc(w * 0.5 - dlW * 0.5 - 10, dlY, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(248, 244, 234, 0.94)';
  ctx.fillText(datelineText, w * 0.5 + 4, dlY);
  ctx.restore();

  // Rolling Reverse-History Counter: 0 -> 164,000 YRS AGO on torn archival cream card!
  const countP = easeOutExpo(t / 2.2);
  const liveYears = Math.round(lerp(0, 164000, countP));
  const yearLabel = t >= 2.25 ? copy.heroYear : `${liveYears.toLocaleString('en-US')} YRS AGO`;

  ctx.save();
  const cardY = h * 0.26;
  const cardW = w * 0.86;
  const cardH = h * 0.145;
  ctx.translate(w * 0.5, cardY);
  ctx.rotate(-0.018);
  ctx.shadowColor = 'rgba(0,0,0,0.52)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#EDE7DA';
  ctx.fillRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH);
  ctx.restore();

  drawChromaticText(
    ctx,
    yearLabel,
    w * 0.5,
    cardY - 2,
    `900 ${Math.round(w * 0.125)}px "Archivo", "Oswald", sans-serif`,
    '#141311',
    w * 0.8
  );

  // Crimson sub-strip underneath
  ctx.fillStyle = copy.stampHex || '#B91C1C';
  ctx.fillRect(w * 0.16, cardY + cardH * 0.5 + 8, w * 0.68, 38);
  ctx.fillStyle = '#FAF7F0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(w * 0.036)}px "Archivo", "Oswald", sans-serif`;
  ctx.fillText('PINNACLE POINT · EARLY HUMANS', w * 0.5, cardY + cardH * 0.5 + 28, w * 0.64);

  // Archival archaeological field pinouts popping over the sea cave (t > 2.8s)
  if (layers.mapsBarsAndStamps && t > 2.6) {
    const tags = [
      { label: 'COASTAL SHELLFISH DIET', x: w * 0.34, y: h * 0.56, at: 2.7 },
      { label: 'RED OCHRE PIGMENTS', x: w * 0.62, y: h * 0.65, at: 3.7 },
      { label: 'HEAT-TREATED STONE TOOLS', x: w * 0.44, y: h * 0.74, at: 4.8 },
    ];
    tags.forEach((tg) => {
      const tp = easeOutBack(clamp01((t - tg.at) / 0.34));
      if (tp <= 0.01) return;
      ctx.save();
      ctx.translate(tg.x, tg.y);
      ctx.scale(tp, tp);
      ctx.font = `800 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
      const tw = ctx.measureText(tg.label).width + 26;
      ctx.fillStyle = 'rgba(20, 19, 17, 0.88)';
      drawRoundedRect(ctx, -tw * 0.5, -18, tw, 36, 4);
      ctx.fill();
      ctx.strokeStyle = '#DFC99B';
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, -tw * 0.5, -18, tw, 36, 4);
      ctx.stroke();
      ctx.fillStyle = '#FAF7F0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tg.label, 0, 1);
      ctx.restore();
    });
  }
}

// ---------------------------------------------------------------------------
// ARCHIVAL PAPER BREATHERS (7.40-10.30s, 20.90-23.00s, 42.30-45.20s Aliwal South gag)
// ---------------------------------------------------------------------------
function renderPaperBreather(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  headline: string,
  mode: 'compass' | 'boot-tease' | 'aliwal-strike',
  t: number,
  stampHex: string
): void {
  drawArchivalPaperBg(ctx, w, h, mode === 'compass' ? '#C9C3B6' : '#D4D0C7', false, mode === 'compass', t);

  if (mode === 'aliwal-strike') {
    // 1848: Aliwal South -> bold crimson marker STRIKETHROUGH -> "Mossel Bay ✓"
    const topStr = '1848: "Aliwal South"';
    const chars = Math.max(1, Math.min(topStr.length, Math.floor((localT / 0.62) * topStr.length) + 1));
    const shown = localT > 0.65 ? topStr : topStr.slice(0, chars);
    const fontSize = Math.round(w * 0.076);

    drawChromaticText(
      ctx,
      shown,
      w * 0.5,
      h * 0.43,
      `600 ${fontSize}px "Playfair Display", Georgia, serif`,
      '#161411',
      w * 0.88
    );

    // Bold crimson archival marker slash across "Aliwal South" (12fps!)
    if (localT > 1.05) {
      const slashP = easeOutExpo((snap12(localT) - 1.0) / 0.35);
      ctx.save();
      ctx.strokeStyle = stampHex || '#B91C1C';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.445);
      ctx.lineTo(lerp(w * 0.14, w * 0.86, slashP), lerp(h * 0.445, h * 0.415, slashP));
      ctx.stroke();
      ctx.restore();
    }

    // Crisp handwritten / editorial replacement: "MOSSEL BAY"
    if (localT > 1.48) {
      const repP = easeOutBack((localT - 1.48) / 0.32);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.56);
      ctx.scale(repP, repP);
      drawChromaticText(
        ctx,
        'MOSSEL BAY',
        0,
        0,
        `900 ${Math.round(w * 0.105)}px "Archivo", "Oswald", sans-serif`,
        stampHex || '#B91C1C'
      );
      ctx.fillStyle = '#332C24';
      ctx.font = `700 ${Math.round(w * 0.028)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('LOCALS REJECTED THE RENAME', 0, 58);
      ctx.restore();
    }
    return;
  }

  const chars = Math.max(1, Math.min(headline.length, Math.floor((localT / 0.55) * headline.length) + 1));
  const shown = localT > 0.58 ? headline : headline.slice(0, chars);
  const fontSize = Math.round(w * 0.08);
  drawChromaticText(
    ctx,
    shown,
    w * 0.5,
    h * 0.45,
    `600 ${fontSize}px "Playfair Display", Georgia, serif`,
    '#141311',
    w * 0.86
  );

  if (mode === 'compass' && localT > 0.45) {
    // Minimalist hand-drawn vintage brass compass rose rotating gently beneath
    const cp = easeOutBack((localT - 0.45) / 0.4);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.65);
    ctx.scale(cp, cp);
    ctx.rotate(Math.sin(t * 1.4) * 0.14);
    ctx.strokeStyle = '#1D1B18';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 2);
      ctx.fillStyle = k === 0 ? stampHex || '#B91C1C' : '#1D1B18';
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, -8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#1D1B18';
    ctx.font = `700 13px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('34°11′S · 22°09′E', 0, 82);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 2A (10.30s - 14.80s): KHOIKHOI COAST & VINTAGE CAPE NAUTICAL CHART
// ---------------------------------------------------------------------------
function renderScene2NauticalChart(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MosselBayLayerFlags,
  copy: MosselBayCustomCopy
): void {
  drawArchivalPaperBg(ctx, w, h, '#D1C8B4', false, false, t);

  const p = clamp01(localT / 4.5);

  // Vintage nautical latitude/longitude rhumb lines
  ctx.save();
  ctx.strokeStyle = 'rgba(32, 28, 22, 0.14)';
  ctx.lineWidth = 1.2;
  for (let x = 0; x < w; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 72) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();

  // Hand-drawn vintage Southern African Cape Coastline vector engraving zooming toward Mossel Bay!
  ctx.save();
  const zoom = 1.0 + p * 0.18;
  ctx.translate(w * 0.5, h * 0.48);
  ctx.scale(zoom, zoom);
  ctx.translate(-w * 0.5, -h * 0.48);

  // Warm parchment landmass silhouette of Western/Southern Cape coast
  ctx.beginPath();
  ctx.moveTo(-40, h * 0.16);
  ctx.lineTo(w * 0.18, h * 0.34);
  ctx.lineTo(w * 0.22, h * 0.52); // Cape Point
  ctx.lineTo(w * 0.36, h * 0.57); // Cape Agulhas
  ctx.lineTo(w * 0.58, h * 0.51); // MOSSEL BAY!
  ctx.lineTo(w * 0.78, h * 0.49); // Knysna / Garden Route
  ctx.lineTo(w * 1.06, h * 0.41);
  ctx.lineTo(w * 1.06, -40);
  ctx.lineTo(-40, -40);
  ctx.closePath();

  ctx.fillStyle = '#C2B59A';
  ctx.fill();
  ctx.strokeStyle = '#25211B';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Coastal engraving hatching lines along ocean shore
  ctx.strokeStyle = 'rgba(37, 33, 27, 0.22)';
  ctx.lineWidth = 1.5;
  for (let k = 0; k < 18; k++) {
    const hx = w * (0.14 + k * 0.048);
    const hy = h * (0.58 - k * 0.006);
    ctx.beginPath();
    ctx.moveTo(hx, hy + 18);
    ctx.lineTo(hx + 24, hy + 18);
    ctx.stroke();
  }

  // Archival map typography
  ctx.fillStyle = 'rgba(35, 30, 24, 0.62)';
  ctx.font = `700 ${Math.round(w * 0.036)}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('SOUTHERN AFRICA', w * 0.54, h * 0.33);
  ctx.font = `700 ${Math.round(w * 0.023)}px "JetBrains Mono", monospace`;
  ctx.fillText('KHOIKHOI COASTAL PASTURES', w * 0.52, h * 0.39);
  ctx.fillStyle = 'rgba(28, 42, 54, 0.45)';
  ctx.font = `italic 600 ${Math.round(w * 0.032)}px "Playfair Display", Georgia, serif`;
  ctx.fillText('INDIAN OCEAN', w * 0.62, h * 0.68);

  // Animated crimson dotted sea route rounding the Cape straight into Mossel Bay!
  if (layers.mapsBarsAndStamps) {
    const routePts = [
      { x: w * 0.08, y: h * 0.46 },
      { x: w * 0.16, y: h * 0.60 },
      { x: w * 0.35, y: h * 0.64 },
      { x: w * 0.56, y: h * 0.56 },
      { x: w * 0.58, y: h * 0.515 },
    ];
    const prog = easeOutCubic(clamp01((localT - 0.5) / 2.6));
    ctx.save();
    ctx.strokeStyle = copy.stampHex || '#B91C1C';
    ctx.lineWidth = 4.5;
    ctx.setLineDash([10, 9]);
    ctx.beginPath();
    const totalSegs = routePts.length - 1;
    const scaled = prog * totalSegs;
    ctx.moveTo(routePts[0].x, routePts[0].y);
    for (let i = 0; i < totalSegs; i++) {
      const segP = clamp01(scaled - i);
      if (segP <= 0) break;
      const nx = lerp(routePts[i].x, routePts[i + 1].x, segP);
      const ny = lerp(routePts[i].y, routePts[i + 1].y, segP);
      ctx.lineTo(nx, ny);
    }
    ctx.stroke();
    ctx.restore();

    // Pulsing Crimson Pin on Mossel Bay!
    if (localT > 1.8) {
      const pinP = easeOutBack((localT - 1.8) / 0.35);
      const pulse = 1 + Math.sin(t * 7) * 0.14;
      ctx.save();
      ctx.translate(w * 0.58, h * 0.51);
      ctx.strokeStyle = copy.stampHex || '#B91C1C';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22 * pulse * pinP, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = copy.stampHex || '#B91C1C';
      ctx.beginPath();
      ctx.arc(0, 0, 9 * pinP, 0, Math.PI * 2);
      ctx.fill();

      // Label tag
      ctx.fillStyle = '#141311';
      ctx.fillRect(-74, -52, 148, 30);
      ctx.fillStyle = '#FAF7F0';
      ctx.font = `900 ${Math.round(w * 0.025)}px "Archivo", "Oswald", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(copy.placeName || 'MOSSEL BAY', 0, -36);
      ctx.restore();
    }
  }
  ctx.restore();

  // Top banner
  if (layers.mapsBarsAndStamps) {
    ctx.fillStyle = '#141311';
    ctx.fillRect(w * 0.1, h * 0.11, w * 0.8, 56);
    ctx.fillStyle = '#FAF7F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(w * 0.048)}px "Archivo", "Oswald", sans-serif`;
    ctx.fillText('PRE-1488 · KHOIKHOI COAST', w * 0.5, h * 0.11 + 29);
  }
}

// ---------------------------------------------------------------------------
// SCENE 2B (14.80s - 20.90s): 3 FEB 1488 · BARTOLOMEU DIAS CARAVEL + FIRST LANDING STAMP!
// ---------------------------------------------------------------------------
function renderScene2DiasCaravel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MosselBayLayerFlags,
  copy: MosselBayCustomCopy
): void {
  const stampT = localT - 3.5;
  let shakeX = 0;
  let shakeY = 0;
  if (stampT >= 0 && stampT < 0.28) {
    const mag = (1 - stampT / 0.28) * 12;
    shakeX = (hash(Math.floor(t * 60) * 19.3) - 0.5) * mag;
    shakeY = (hash(Math.floor(t * 60) * 37.1) - 0.5) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawArchivalPaperBg(ctx, w, h, '#C9C0AF', true, false, t, copy.brandName, copy.dateline);

  const caravel = getKeyedMbSprite('caravel');
  const t12 = snap12(localT);

  // 12fps Ink-engraved ocean swell lines at bottom half
  ctx.save();
  ctx.strokeStyle = 'rgba(26, 38, 48, 0.36)';
  ctx.lineWidth = 2.4;
  for (let row = 0; row < 5; row++) {
    const wy = h * 0.62 + row * 28;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const y = wy + Math.sin(x * 0.025 + t12 * 4 + row) * 7;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Hand-drawn Portuguese Caravel ("São Cristóvão") sailing smoothly across the frame!
  if (layers.handDrawnCutouts && caravel) {
    const sailP = easeOutCubic(clamp01(localT / 3.8));
    const cx = lerp(w * 0.78, w * 0.48, sailP);
    const cy = h * 0.52 + Math.sin(t12 * 3.8) * 10;
    const pitch = Math.sin(t12 * 3.2) * 0.045;
    const cw = w * 0.78;
    const ch = cw * (caravel.height / caravel.width);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(pitch);
    ctx.shadowColor = 'rgba(0,0,0,0.34)';
    ctx.shadowBlur = 20;
    ctx.drawImage(caravel, -cw * 0.5, -ch * 0.5, cw, ch);
    ctx.restore();
  }

  // Retro Notebook Paper Callout Box
  if (layers.mapsBarsAndStamps) {
    const callP = clamp01((localT - 0.3) / 0.36);
    drawRetroPaperCallout(
      ctx,
      w * 0.5,
      h * 0.19,
      w * 0.8,
      h * 0.135,
      '3 FEBRUARY 1488 · BARTOLOMEU DIAS',
      copy.diasLabel || 'BAHIA DOS VAQUEIROS',
      callP,
      copy.stampHex || '#B91C1C'
    );

    if (stampT >= 0) {
      drawRubberStamp(
        ctx,
        w * 0.54,
        h * 0.73,
        'FIRST LANDING',
        clamp01(stampT / 0.22),
        -0.12,
        copy.stampHex || '#B91C1C',
        1.04
      );
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 3 (23.00s - 32.60s): 1500 · THE POST OFFICE TREE + SWINGING SAILOR'S BOOT!
// ---------------------------------------------------------------------------
function renderScene3PostOfficeTree(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MosselBayLayerFlags,
  copy: MosselBayCustomCopy
): void {
  drawArchivalPaperBg(ctx, w, h, '#D7D1C4', false, false, t);

  const milkwood = getMbImg('milkwood');
  const boot = getKeyedMbSprite('boot');
  const p = clamp01(localT / 9.6);

  // Multiply-composited ancient gnarled Milkwood Tree on warm archival stock!
  if (layers.archivalPhotography && milkwood) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.94;
    drawCoverImage(ctx, milkwood, w, h, 1.05 + p * 0.08, -w * 0.06, -h * 0.03);
    ctx.restore();
  }

  // Hand-drawn twine rope tied to right branch + Swinging Sailor's Postal Boot!
  if (layers.handDrawnCutouts && boot) {
    const branchX = w * 0.67;
    const branchY = h * 0.44;
    const dropP = easeOutBack(clamp01(localT / 0.65));
    const swing = Math.sin(t * 2.4) * 0.11;

    ctx.save();
    ctx.translate(branchX, branchY);
    ctx.rotate(swing);

    // Drawn twine rope
    const ropeLen = 115 * dropP;
    ctx.strokeStyle = '#3B2F23';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, ropeLen);
    ctx.stroke();

    // Hanging weathered leather boot with wax-sealed parchment letter!
    const bw = w * 0.44 * dropP;
    const bh = bw * (boot.height / boot.width);
    ctx.shadowColor = 'rgba(0,0,0,0.32)';
    ctx.shadowBlur = 18;
    ctx.drawImage(boot, -bw * 0.46, ropeLen - bh * 0.14, bw, bh);
    ctx.restore();
  }

  // Kinetic Editorial Bar + Vintage 1500 Circular Postal Cancellation Stamp!
  if (layers.mapsBarsAndStamps) {
    const barP = easeOutExpo((localT - 0.8) / 0.42);
    if (barP > 0.01) {
      const bx = lerp(-w, w * 0.08, barP);
      const by = h * 0.13;
      ctx.save();
      ctx.fillStyle = '#141311';
      ctx.fillRect(bx, by, w * 0.84, 66);
      ctx.fillStyle = '#FAF7F0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(w * 0.048)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText(copy.postOfficeLabel || "SA'S FIRST POST OFFICE · 1501", bx + w * 0.42, by + 34, w * 0.78);
      ctx.restore();
    }

    // Secondary story tag ("PÊRO DE ATAÍDE · 1501")
    if (localT > 2.4) {
      const subP = easeOutCubic((localT - 2.4) / 0.35);
      ctx.save();
      ctx.globalAlpha = subP;
      ctx.fillStyle = '#EAE5D6';
      ctx.fillRect(w * 0.08, h * 0.73, w * 0.56, 48);
      ctx.strokeStyle = '#141311';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(w * 0.08, h * 0.73, w * 0.56, 48);
      ctx.fillStyle = '#141311';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${Math.round(w * 0.028)}px "JetBrains Mono", monospace`;
      ctx.fillText('PÊRO DE ATAÍDE · 1501', w * 0.36, h * 0.73 + 25);
      ctx.restore();
    }

    // Vintage Circular Postal Stamp slamming onto left parchment at localT = 5.2s (t = 28.2s)
    if (localT > 5.2) {
      drawCircularPostalStamp(ctx, w * 0.26, h * 0.33, clamp01((localT - 5.2) / 0.25), copy.stampHex || '#B91C1C');
    }
  }
}

// ---------------------------------------------------------------------------
// SCENE 4 (32.60s - 42.30s): 1601 · PAULUS VAN CAERDEN & MOSSELBAAI (MUSSEL SHELLS CASCADE!)
// ---------------------------------------------------------------------------
function renderScene4Mosselbaai(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MosselBayLayerFlags,
  copy: MosselBayCustomCopy
): void {
  const stampT = localT - 5.4;
  let shakeX = 0;
  let shakeY = 0;
  if (stampT >= 0 && stampT < 0.28) {
    const mag = (1 - stampT / 0.28) * 14;
    shakeX = (hash(Math.floor(t * 60) * 17.3) - 0.5) * mag;
    shakeY = (hash(Math.floor(t * 60) * 31.1) - 0.5) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawArchivalPaperBg(ctx, w, h, '#BFB7A7', true, false, t, copy.brandName, copy.dateline);

  // Hand-drawn Engraved Coastal Mussel Shell Clusters Cascading Radially in 12fps Stop-Motion!
  const mussels = getKeyedMbSprite('mussels');
  if (layers.handDrawnCutouts && mussels) {
    const t12 = snap12(localT);
    const fanCount = 7;
    for (let i = 0; i < fanCount; i++) {
      const fp = easeOutCubic((t12 - i * 0.14) / 0.48);
      if (fp <= 0) continue;
      const frac = (i / (fanCount - 1)) * 2 - 1;
      const angle = frac * 1.05 * fp;
      const rad = w * 0.25 * fp;
      const mx = w * 0.5 + Math.sin(angle) * rad;
      const my = h * 0.36 + Math.cos(angle) * rad * 0.32;
      const mw = w * (0.42 + (i === 3 ? 0.14 : 0));
      const mh = mw * (mussels.height / mussels.width);

      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(angle * 0.7);
      ctx.shadowColor = 'rgba(0,0,0,0.34)';
      ctx.shadowBlur = 16;
      ctx.drawImage(mussels, -mw * 0.5, -mh * 0.5, mw, mh);
      ctx.restore();
    }
  }

  if (layers.mapsBarsAndStamps) {
    // Bar 1: 1601 · PAULUS VAN CAERDEN
    const b1 = easeOutExpo((localT - 0.4) / 0.42);
    if (b1 > 0.01) {
      const x1 = lerp(-w, w * 0.08, b1);
      const y1 = h * 0.575;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#141311';
      ctx.fillRect(x1, y1, w * 0.84, 70);
      ctx.fillStyle = '#FAF7F0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(w * 0.056)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText('1601 · PAULUS VAN CAERDEN', x1 + w * 0.42, y1 + 36, w * 0.78);
      ctx.restore();
    }

    // Bar 2: MOSSELBAAI = MUSSEL BAY
    const b2 = easeOutExpo((localT - 2.3) / 0.42);
    if (b2 > 0.01) {
      const x2 = lerp(w, w * 0.08, b2);
      const y2 = h * 0.65;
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
      ctx.font = `900 ${Math.round(w * 0.064)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText(copy.musselBarLabel || 'MOSSELBAAI = MUSSEL BAY', x2 + w * 0.42, y2 + 42, w * 0.78);
      ctx.restore();
    }

    if (stampT >= 0) {
      drawRubberStamp(
        ctx,
        w * 0.52,
        h * 0.44,
        'NAMED 1601',
        clamp01(stampT / 0.22),
        -0.15,
        copy.stampHex || '#B91C1C',
        1.12
      );
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 5 (45.20s - 51.90s): 1864 · CAPE ST BLAIZE LIGHTHOUSE + SWEEPING GOLDEN BEAM!
// ---------------------------------------------------------------------------
function renderScene5Lighthouse(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MosselBayLayerFlags,
  copy: MosselBayCustomCopy
): void {
  const lh = getMbImg('lighthouse');
  const p = clamp01(localT / 6.7);

  ctx.fillStyle = '#121518';
  ctx.fillRect(0, 0, w, h);

  if (layers.archivalPhotography && lh) {
    ctx.save();
    ctx.filter = 'grayscale(1) contrast(1.16) brightness(0.80)';
    drawCoverImage(ctx, lh, w, h, 1.02 + p * 0.12, 0, -p * 12);
    ctx.restore();
  }

  // Moody coastal evening gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(10,14,19,0.68)');
  grad.addColorStop(0.5, 'rgba(10,14,19,0.16)');
  grad.addColorStop(1, 'rgba(10,13,17,0.82)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Volumetric Sweeping Golden Rotating Lighthouse Beam anchored right onto the Cape St Blaize lantern!
  const lampX = w * 0.635;
  const lampY = h * (0.348 - p * 0.012);
  const sweepAngle = Math.sin(t * 1.45) * 0.65 - 2.65;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Warm lantern core glow
  const glow = ctx.createRadialGradient(lampX, lampY, 2, lampX, lampY, 64);
  glow.addColorStop(0, 'rgba(255, 246, 200, 0.98)');
  glow.addColorStop(0.35, 'rgba(245, 202, 105, 0.62)');
  glow.addColorStop(1, 'rgba(245, 202, 105, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lampX, lampY, 64, 0, Math.PI * 2);
  ctx.fill();

  // Dual sweeping volumetric lighthouse light cones
  [sweepAngle, sweepAngle + Math.PI].forEach((ang) => {
    ctx.save();
    ctx.translate(lampX, lampY);
    ctx.rotate(ang);
    const beamLen = w * 1.15;
    const beamGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
    beamGrad.addColorStop(0, 'rgba(255, 238, 178, 0.56)');
    beamGrad.addColorStop(0.45, 'rgba(245, 205, 118, 0.22)');
    beamGrad.addColorStop(1, 'rgba(245, 205, 118, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(beamLen, -140);
    ctx.lineTo(beamLen, 140);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Sliding Editorial Bar
  if (layers.mapsBarsAndStamps) {
    const bp = easeOutExpo((localT - 0.35) / 0.42);
    if (bp > 0.01) {
      const bx = lerp(-w, w * 0.08, bp);
      ctx.save();
      ctx.fillStyle = '#F5F0E4';
      ctx.fillRect(bx, h * 0.125, w * 0.84, 64);
      ctx.fillStyle = '#141311';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(w * 0.044)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText(copy.lighthouseLabel || '1864 · CAPE ST BLAIZE LIGHTHOUSE', bx + w * 0.42, h * 0.125 + 33, w * 0.78);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// SCENE 6A (51.90s - 54.60s): RAPID 5-ERA ARCHIVAL LEDGER TIMELINE MONTAGE
// ---------------------------------------------------------------------------
function renderScene6TimelineFlash(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number
): void {
  ctx.fillStyle = '#10100F';
  ctx.fillRect(0, 0, w, h);

  const eras = [
    { yr: '164,000 YRS', txt: 'PINNACLE POINT CAVES' },
    { yr: '1488', txt: 'BARTOLOMEU DIAS LANDS' },
    { yr: '1501', txt: 'THE POST OFFICE TREE' },
    { yr: '1601', txt: 'NAMED MOSSELBAAI' },
    { yr: '1864', txt: 'CAPE ST BLAIZE LIGHTHOUSE' },
  ];

  ctx.save();
  ctx.textBaseline = 'middle';
  eras.forEach((era, idx) => {
    const ep = easeOutExpo((localT - idx * 0.32) / 0.28);
    if (ep <= 0.01) return;
    const y = h * (0.21 + idx * 0.125);
    const x = lerp(idx % 2 === 0 ? -w * 0.6 : w * 0.6, 0, ep);

    ctx.save();
    ctx.translate(x, 0);
    ctx.fillStyle = idx === 0 ? '#B91C1C' : '#EDE7DA';
    ctx.fillRect(w * 0.08, y - 30, w * 0.28, 60);
    ctx.fillStyle = idx === 0 ? '#FAF7F0' : '#141311';
    ctx.textAlign = 'center';
    ctx.font = `900 ${Math.round(w * 0.036)}px "JetBrains Mono", monospace`;
    ctx.fillText(era.yr, w * 0.22, y + 1, w * 0.25);

    ctx.fillStyle = '#1E1D1A';
    ctx.fillRect(w * 0.37, y - 30, w * 0.55, 60);
    ctx.strokeStyle = 'rgba(237, 231, 218, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w * 0.37, y - 30, w * 0.55, 60);

    ctx.fillStyle = '#FAF7F0';
    ctx.textAlign = 'left';
    ctx.font = `900 ${Math.round(w * 0.038)}px "Archivo", "Oswald", sans-serif`;
    ctx.fillText(era.txt, w * 0.4, y + 1, w * 0.5);
    ctx.restore();
  });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 6B (54.60s - 60.00s): SA HERITAGE MANILA DOSSIER + QUICK POLITICS SA OUTRO!
// ---------------------------------------------------------------------------
function renderScene6HeritageDossier(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MosselBayLayerFlags,
  copy: MosselBayCustomCopy
): void {
  ctx.fillStyle = '#181614';
  ctx.fillRect(0, 0, w, h);
  drawArchivalPaperBg(ctx, w, h, '#24211E', false, false, t);

  const folderCloseP = easeOutExpo(localT / 0.52);
  const stampT = localT - 0.62;

  let shakeX = 0;
  let shakeY = 0;
  if (stampT >= 0 && stampT < 0.24) {
    const mag = (1 - stampT / 0.24) * 11;
    shakeX = (hash(Math.floor(t * 60) * 19.1) - 0.5) * mag;
    shakeY = (hash(Math.floor(t * 60) * 43.7) - 0.5) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Peeking caravel & postal boot scraps behind the closing Heritage Archive folder
  const caravel = getKeyedMbSprite('caravel');
  const boot = getKeyedMbSprite('boot');
  if (layers.handDrawnCutouts) {
    if (caravel) {
      const cw = w * 0.34;
      const ch = cw * (caravel.height / caravel.width);
      ctx.save();
      ctx.translate(w * 0.83, h * 0.20);
      ctx.rotate(0.2);
      ctx.drawImage(caravel, -cw * 0.5, -ch * 0.5, cw, ch);
      ctx.restore();
    }
    if (boot) {
      const bw = w * 0.3;
      const bh = bw * (boot.height / boot.width);
      ctx.save();
      ctx.translate(w * 0.16, h * 0.80);
      ctx.rotate(-0.18);
      ctx.drawImage(boot, -bw * 0.5, -bh * 0.5, bw, bh);
      ctx.restore();
    }
  }

  const fx = lerp(-w * 0.85, w * 0.065, folderCloseP);
  const fy = h * 0.142;
  const fw = w * 0.87;
  const fh = h * 0.688;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 32;

  ctx.fillStyle = '#C7B28A';
  drawRoundedRect(ctx, fx + fw * 0.05, fy - 36, fw * 0.48, 48, 10);
  ctx.fill();

  const manilaGrad = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
  manilaGrad.addColorStop(0, '#DCCAA6');
  manilaGrad.addColorStop(0.5, '#D0BC95');
  manilaGrad.addColorStop(1, '#BFA97E');
  ctx.fillStyle = manilaGrad;
  drawRoundedRect(ctx, fx, fy, fw, fh, 12);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(38, 30, 20, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx + 24, fy);
  ctx.lineTo(fx + 24, fy + fh);
  ctx.stroke();

  ctx.fillStyle = '#241E17';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
  ctx.fillText('SA ARCHIVES · MOSSEL BAY', fx + fw * 0.08, fy - 14);

  ctx.fillStyle = 'rgba(36, 30, 23, 0.84)';
  ctx.font = `700 ${Math.round(w * 0.0215)}px "JetBrains Mono", monospace`;
  ctx.fillText(
    (copy.dateline || 'SOUTH AFRICAN HISTORY · 11 DECEMBER 2026').toUpperCase(),
    fx + 42,
    fy + 44,
    fw - 84
  );

  ctx.fillStyle = 'rgba(36, 30, 23, 0.24)';
  ctx.fillRect(fx + 42, fy + 64, fw - 84, 1.5);

  const qVis = easeOutCubic((localT - 0.3) / 0.34);
  ctx.save();
  ctx.globalAlpha = qVis;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = fw - 92;
  const qFontSize = Math.round(w * 0.08);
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
  const centerY = fy + fh * 0.405;
  const startY = centerY - ((lines.length - 1) * stepY) * 0.5;
  lines.forEach((ln, idx) => {
    drawChromaticText(ctx, ln, fx + fw * 0.5, startY + idx * stepY, qFont, '#161411');
  });

  ctx.fillStyle = 'rgba(22, 20, 17, 0.26)';
  ctx.fillRect(fx + fw * 0.18, fy + fh * 0.655, fw * 0.64, 1.5);

  ctx.fillStyle = '#332C24';
  ctx.font = `600 ${Math.round(w * 0.027)}px "Playfair Display", Georgia, serif`;
  ctx.fillText(copy.finalSubline, fx + fw * 0.5, fy + fh * 0.708, fw - 76);
  ctx.restore();

  // Signature QUICK POLITICS SA · FOLLOW FOR DAILY SA STORIES nameplate (56.0s - 60.0s!)
  if (localT > 1.4) {
    const ctaP = easeOutExpo((localT - 1.4) / 0.42);
    const cardW = fw - 76;
    const cardH = fh * 0.165;
    const cardX = fx + 38;
    const cardY = lerp(fy + fh * 0.84, fy + fh * 0.785, ctaP);

    ctx.save();
    ctx.globalAlpha = clamp01((localT - 1.4) / 0.24);

    ctx.fillStyle = 'rgba(20, 18, 15, 0.34)';
    drawRoundedRect(ctx, cardX + 5, cardY + 5, cardW, cardH, 8);
    ctx.fill();

    ctx.fillStyle = '#141311';
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
    ctx.fill();

    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
    ctx.clip();
    const segW = cardW / 3;
    ctx.fillStyle = '#007749';
    ctx.fillRect(cardX, cardY, segW, 4);
    ctx.fillStyle = '#FFB612';
    ctx.fillRect(cardX + segW, cardY, segW, 4);
    ctx.fillStyle = copy.stampHex || '#B91C1C';
    ctx.fillRect(cardX + segW * 2, cardY, segW + 2, 4);
    ctx.restore();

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
    ctx.font = `700 ${Math.round(w * 0.021)}px "JetBrains Mono", monospace`;
    ctx.fillText(
      (copy.followCta || 'FOLLOW FOR DAILY SA STORIES').toUpperCase(),
      cardX + 20,
      cardY + cardH * 0.72,
      cardW * 0.65
    );

    const badgeW = cardW * 0.275;
    const badgeH = cardH * 0.48;
    const badgeX = cardX + cardW - badgeW - 18;
    const badgeY = cardY + (cardH - badgeH) * 0.5 + 2;
    const badgePulse = localT > 2.0 ? 1 + Math.sin((localT - 2.0) * 7.5) * 0.025 : 1;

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

  if (layers.mapsBarsAndStamps && stampT >= 0) {
    drawRubberStamp(
      ctx,
      fx + fw * 0.70,
      fy + fh * 0.165,
      '164,000 YRS',
      clamp01(stampT / 0.22),
      0.11,
      copy.stampHex || '#B91C1C',
      0.72
    );
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// UNIVERSAL ANALOG CRT SCANLINES, 12FPS PAPER GRAIN & VIGNETTE
// ---------------------------------------------------------------------------
function drawAnalogDocumentaryOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
): void {
  ctx.save();

  ctx.fillStyle = 'rgba(10, 10, 10, 0.075)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1.5);
  }

  const f12 = Math.floor(t * 12);
  ctx.fillStyle = 'rgba(255, 250, 240, 0.12)';
  for (let i = 0; i < 14; i++) {
    const dx = hash(f12 * 19.3 + i * 7.1) * w;
    const dy = hash(f12 * 37.7 + i * 13.9) * h;
    ctx.fillRect(dx, dy, 2, 2);
  }

  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.32, w * 0.5, h * 0.5, h * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,9,8,0.46)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// MAIN STUDY 60 RENDERER — HISTORY OF MOSSEL BAY (60.00s, 9:16)
// ---------------------------------------------------------------------------
export function renderMosselBayFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: MosselBayLayerFlags = DEFAULT_MOSSEL_BAY_LAYERS,
  copy: MosselBayCustomCopy = DEFAULT_MOSSEL_BAY_COPY
): void {
  const t = ((timeSec % MOSSEL_BAY_DURATION) + MOSSEL_BAY_DURATION) % MOSSEL_BAY_DURATION;

  ctx.save();
  ctx.fillStyle = '#141312';
  ctx.fillRect(0, 0, w, h);

  if (t < 7.4) {
    renderScene1PinnaclePoint(ctx, w, h, t, layers, copy);
  } else if (t < 10.3) {
    renderPaperBreather(ctx, w, h, t - 7.4, copy.breatherOne, 'compass', t, copy.stampHex);
  } else if (t < 14.8) {
    renderScene2NauticalChart(ctx, w, h, t - 10.3, t, layers, copy);
  } else if (t < 20.9) {
    renderScene2DiasCaravel(ctx, w, h, t - 14.8, t, layers, copy);
  } else if (t < 23.0) {
    renderPaperBreather(ctx, w, h, t - 20.9, "1501. An old sailor's boot.", 'boot-tease', t, copy.stampHex);
  } else if (t < 32.6) {
    renderScene3PostOfficeTree(ctx, w, h, t - 23.0, t, layers, copy);
  } else if (t < 42.3) {
    renderScene4Mosselbaai(ctx, w, h, t - 32.6, t, layers, copy);
  } else if (t < 45.2) {
    renderPaperBreather(ctx, w, h, t - 42.3, '1848: Aliwal South', 'aliwal-strike', t, copy.stampHex);
  } else if (t < 51.9) {
    renderScene5Lighthouse(ctx, w, h, t - 45.2, t, layers, copy);
  } else if (t < 54.6) {
    renderScene6TimelineFlash(ctx, w, h, t - 51.9);
  } else {
    renderScene6HeritageDossier(ctx, w, h, t - 54.6, t, layers, copy);
  }

  if (layers.voiceoverCaptions) {
    drawSyncedCaption(ctx, w, h, t);
  }

  if (layers.crtScanAndPaperGrain) {
    drawAnalogDocumentaryOverlay(ctx, w, h, t);
  }

  ctx.restore();
}
