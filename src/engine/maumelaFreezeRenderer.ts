import courtBgUrl from '../assets/images/doc_court_bg_1797016610285.jpg';
import gavelCutoutUrl from '../assets/images/doc_gavel_cutout_1797016608799.jpg';
import mansionCutoutUrl from '../assets/images/doc_luxury_mansion_1797016611304.jpg';
import supercarCutoutUrl from '../assets/images/doc_luxury_supercar_1797016611749.jpg';
import scalesArchivalUrl from '../assets/images/doc_scales_archival_1797016613588.jpg';
import {
  DEFAULT_MAUMELA_FREEZE_COPY,
  DEFAULT_MAUMELA_FREEZE_LAYERS,
  MAUMELA_FREEZE_DURATION,
  MaumelaFreezeCustomCopy,
  MaumelaFreezeLayerFlags,
} from './maumelaFreezeTimeline';

type CourtImgKey = 'courtBg' | 'scalesArchival';
type CourtSpriteKey = 'gavel' | 'mansion' | 'supercar';

const COURT_IMG_URLS: Record<CourtImgKey, string> = {
  courtBg: courtBgUrl,
  scalesArchival: scalesArchivalUrl,
};

const COURT_SPRITE_URLS: Record<CourtSpriteKey, string> = {
  gavel: gavelCutoutUrl,
  mansion: mansionCutoutUrl,
  supercar: supercarCutoutUrl,
};

const imgCache: Partial<Record<CourtImgKey, HTMLImageElement>> = {};
const rawSpriteCache: Partial<Record<CourtSpriteKey, HTMLImageElement>> = {};
const keyedSpriteCache: Partial<Record<CourtSpriteKey, HTMLCanvasElement>> = {};
let paperTextureCache: HTMLCanvasElement | null = null;

// Exterior BFS flood-fill green-screen keyer (preserves muted interior hues cleanly with zero green halo)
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
  // Seed interior bright neon green pockets (e.g. gap under gavel handle)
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

function getCourtImg(key: CourtImgKey): HTMLImageElement | null {
  let img = imgCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = COURT_IMG_URLS[key];
    imgCache[key] = img;
  }
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

function getKeyedCourtSprite(key: CourtSpriteKey): HTMLCanvasElement | null {
  const ready = keyedSpriteCache[key];
  if (ready) return ready;

  let img = rawSpriteCache[key];
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = COURT_SPRITE_URLS[key];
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
  let s = 482719;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const n = (s >>> 24) & 255;
    d[i] = n;
    d[i + 1] = n;
    d[i + 2] = Math.max(0, n - 6);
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
  (Object.keys(COURT_IMG_URLS) as CourtImgKey[]).forEach((k) => getCourtImg(k));
  (Object.keys(COURT_SPRITE_URLS) as CourtSpriteKey[]).forEach((k) => getKeyedCourtSprite(k));
}

// ---------------------------------------------------------------------------
// MATH & 12FPS STOP-MOTION HELPERS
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
  dateline = 'SOUTH AFRICAN NEWS · 11 DECEMBER 2026'
): void {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  const pg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.08, w * 0.5, h * 0.5, h * 0.68);
  pg.addColorStop(0, 'rgba(255,252,244,0.16)');
  pg.addColorStop(1, 'rgba(30,26,20,0.22)');
  ctx.fillStyle = pg;
  ctx.fillRect(0, 0, w, h);

  if (withReverseBleed) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(-1, 1);
    ctx.translate(-w * 0.5, -h * 0.5);
    ctx.fillStyle = 'rgba(38, 34, 28, 0.065)';
    ctx.font = `700 ${Math.round(w * 0.072)}px "Playfair Display", Georgia, serif`;
    ctx.fillText('HIGH COURT ORDER', w * 0.08, h * 0.22);
    ctx.fillText('SIU FREEZE DOCKET', w * 0.12, h * 0.78);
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

    ctx.fillStyle = 'rgba(26, 23, 19, 0.22)';
    ctx.font = `900 ${Math.round(w * 0.064)}px "Playfair Display", Georgia, serif`;
    ctx.fillText(masthead.toUpperCase(), 40, 114);
    ctx.font = `700 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
    ctx.fillText(dateline.toUpperCase(), 42, 146);
    ctx.font = `900 ${Math.round(w * 0.062)}px "Playfair Display", Georgia, serif`;
    ctx.fillText('SIU R900M PRESERVATION', 50, 480);
    ctx.fillText('HIGH COURT CHALLENGE', 30, 880);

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

  ctx.fillStyle = 'rgba(15,14,12,0.86)';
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

  const fontSize = 48;
  ctx.font = `900 ${fontSize}px "Archivo", "Oswald", sans-serif`;
  const tw = ctx.measureText(label).width;
  const padX = 26;
  const padY = 13;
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

// ---------------------------------------------------------------------------
// VOICEOVER-SYNCED DOCUMENTARY SUBTITLE CUES (0.0s - 18.0s)
// ---------------------------------------------------------------------------
interface CaptionCue {
  start: number;
  end: number;
  text: string;
  onLightPaper?: boolean;
}

const MAUMELA_CAPTIONS: CaptionCue[] = [
  { start: 0.08, end: 1.85, text: 'Nine hundred million rand—frozen.' },
  { start: 1.88, end: 3.85, text: 'Hangwani Morgan Maumela went to court.', onLightPaper: false },
  { start: 4.02, end: 6.45, text: 'His family trust is fighting the SIU' },
  { start: 6.48, end: 8.85, text: 'to overturn the R900M preservation order—' },
  { start: 8.88, end: 11.35, text: 'and remove the court-appointed curator.' },
  { start: 11.45, end: 12.6, text: '', onLightPaper: true }, // Breather screen is the hero text!
  { start: 12.75, end: 14.58, text: 'Now the High Court decides:', onLightPaper: true },
  { start: 14.65, end: 16.45, text: 'will the curator stay, or go?', onLightPaper: false },
];

function drawSyncedCaption(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const cue = MAUMELA_CAPTIONS.find((c) => t >= c.start && t < c.end);
  if (!cue || !cue.text) return;
  // Don't draw caption over breather 1 (2.55s - 3.95s) — let breather text shine solo
  if (t >= 2.55 && t < 3.95) return;

  const vis = Math.min(easeOutCubic((t - cue.start) / 0.16), clamp01((cue.end - t) / 0.14));
  ctx.save();
  ctx.globalAlpha = vis;

  const capY = h * 0.885;
  const fontSize = Math.round(w * 0.04);
  const font = `600 ${fontSize}px "Playfair Display", Georgia, serif`;

  if (cue.onLightPaper) {
    drawChromaticText(ctx, cue.text, w * 0.5, capY, font, '#151412', w * 0.86);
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
// SCENE 1A (0.00s - 2.55s): HIGH COURT CORRIDOR + CRACKING ICE R900,000,000 + GAVEL SLAM!
// ---------------------------------------------------------------------------
function renderScene1IceGavelHook(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layers: MaumelaFreezeLayerFlags,
  copy: MaumelaFreezeCustomCopy
): void {
  const p = clamp01(t / 2.55);
  const bg = getCourtImg('courtBg');
  const gavel = getKeyedCourtSprite('gavel');

  // Impact happens at t = 1.25s!
  const impactT = t - 1.25;
  let shakeX = 0;
  let shakeY = 0;
  if (impactT >= 0 && impactT < 0.34) {
    const mag = (1 - impactT / 0.34) * 18;
    shakeX = (hash(Math.floor(t * 60) * 19.1) - 0.5) * mag;
    shakeY = (hash(Math.floor(t * 60) * 41.3) - 0.5) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // 1. Archival B&W South African High Court Marble Corridor in slow 2.5D push-in
  ctx.fillStyle = '#121315';
  ctx.fillRect(0, 0, w, h);

  if (layers.archivalCollage && bg) {
    ctx.save();
    ctx.filter = 'grayscale(1) contrast(1.12) brightness(0.76)';
    drawCoverImage(ctx, bg, w, h, 1.05 + p * 0.14, Math.sin(t * 0.7) * 6, -p * 14);
    ctx.restore();
  }

  // Deep cool-charcoal editorial gradient vignette for razor-sharp frost typography contrast
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(10, 12, 16, 0.82)');
  grad.addColorStop(0.42, 'rgba(12, 16, 22, 0.34)');
  grad.addColorStop(1, 'rgba(10, 11, 13, 0.86)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 2. Top Editorial Dateline: SOUTH AFRICAN NEWS · 11 DECEMBER 2026
  const datelineText = (copy.dateline || 'SOUTH AFRICAN NEWS · 11 DECEMBER 2026').toUpperCase();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(w * 0.0245)}px "JetBrains Mono", monospace`;
  const dlWidth = ctx.measureText(datelineText).width;
  const dlY = h * 0.088;

  ctx.strokeStyle = 'rgba(240, 244, 248, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.06, dlY);
  ctx.lineTo(Math.max(w * 0.06, w * 0.5 - dlWidth * 0.5 - 22), dlY);
  ctx.moveTo(Math.min(w * 0.94, w * 0.5 + dlWidth * 0.5 + 14), dlY);
  ctx.lineTo(w * 0.94, dlY);
  ctx.stroke();

  ctx.fillStyle = copy.stampHex || '#B91C1C';
  ctx.beginPath();
  ctx.arc(w * 0.5 - dlWidth * 0.5 - 11, dlY, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(246, 244, 238, 0.95)';
  ctx.fillText(datelineText, w * 0.5 + 4, dlY);
  ctx.restore();

  // 3. MASSIVE FROSTED-ICE R900,000,000 BLOCK THAT CRACKS LIKE ICE ON GAVEL SLAM!
  const blockY = h * 0.36;
  const blockW = w * 0.88;
  const blockH = h * 0.165;
  const blockX = (w - blockW) * 0.5;
  const countP = easeOutExpo(t / 1.05);
  const liveM = t >= 0.98 ? 900 : Math.max(10, Math.round(900 * countP));
  const displayAmount = t >= 0.98 ? copy.freezeAmount : `R${liveM},000,000`;

  if (layers.iceAndLuxuryAssets) {
    ctx.save();
    // Slight split recoil of left/right halves after gavel cracks it at t = 1.25s!
    const crackP = impactT >= 0 ? easeOutExpo(impactT / 0.28) : 0;

    // Frosted crystalline ice slab encasing R900,000,000
    const iceGrad = ctx.createLinearGradient(blockX, blockY - blockH * 0.5, blockX + blockW, blockY + blockH * 0.5);
    iceGrad.addColorStop(0, 'rgba(220, 238, 248, 0.94)');
    iceGrad.addColorStop(0.45, 'rgba(186, 218, 236, 0.92)');
    iceGrad.addColorStop(1, 'rgba(232, 244, 250, 0.95)');

    ctx.shadowColor = 'rgba(130, 200, 240, 0.35)';
    ctx.shadowBlur = 26;
    ctx.fillStyle = iceGrad;
    drawRoundedRect(ctx, blockX, blockY - blockH * 0.5, blockW, blockH, 6);
    ctx.fill();

    // Diagonal frost sheen streaks across the ice slab
    ctx.save();
    drawRoundedRect(ctx, blockX, blockY - blockH * 0.5, blockW, blockH, 6);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    for (let s = 0; s < 5; s++) {
      const sx = blockX + s * (blockW * 0.24) - 20;
      ctx.beginPath();
      ctx.moveTo(sx, blockY - blockH * 0.55);
      ctx.lineTo(sx + 34, blockY - blockH * 0.55);
      ctx.lineTo(sx - 18, blockY + blockH * 0.55);
      ctx.lineTo(sx - 52, blockY + blockH * 0.55);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Crisp frozen edge outline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, blockX, blockY - blockH * 0.5, blockW, blockH, 6);
    ctx.stroke();

    // Oversized Grotesque R900,000,000 Typography
    const amtFont = `900 ${Math.round(w * 0.128)}px "Archivo", "Oswald", sans-serif`;
    drawChromaticText(ctx, displayAmount, w * 0.5, blockY + 2, amtFont, '#0E151B', blockW * 0.92);

    // PROCEDURAL SPIDERWEB ICE FRACTURE CRACKS & FLYING ICE SHARDS (t >= 1.25s!)
    if (crackP > 0.01) {
      const originX = w * 0.56;
      const originY = blockY - blockH * 0.12;
      ctx.save();
      drawRoundedRect(ctx, blockX - 6, blockY - blockH * 0.5 - 6, blockW + 12, blockH + 12, 6);
      ctx.clip();

      // Main jagged ice fracture lightning branches
      const branches = 11;
      for (let b = 0; b < branches; b++) {
        const baseAngle = (b / branches) * Math.PI * 2 + hash(b * 13.7) * 0.4;
        const maxLen = (w * 0.22 + hash(b * 29.3) * w * 0.34) * crackP;
        const segs = 5;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        let cx = originX;
        let cy = originY;
        for (let sg = 1; sg <= segs; sg++) {
          const step = maxLen / segs;
          const jitter = (hash(b * 71 + sg * 19) - 0.5) * 0.55;
          cx += Math.cos(baseAngle + jitter) * step;
          cy += Math.sin(baseAngle + jitter) * step * 0.62;
          ctx.lineTo(cx, cy);
        }
        // Dark fracture shadow
        ctx.strokeStyle = 'rgba(12, 26, 38, 0.85)';
        ctx.lineWidth = 3.2 - (b % 3) * 0.7;
        ctx.stroke();
        // Bright crystal highlight right beside crack
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.restore();

      // Flying 12fps crystalline ice shards bursting outward from gavel strike!
      const shardT = snap12(Math.max(0, impactT));
      for (let i = 0; i < 16; i++) {
        const sp = clamp01(shardT / 0.75);
        if (sp <= 0 || sp >= 1) continue;
        const ang = hash(i * 41.3) * Math.PI * 2;
        const spd = 140 + hash(i * 19.7) * 280;
        const sx = originX + Math.cos(ang) * spd * sp;
        const sy = originY + Math.sin(ang) * spd * sp + sp * sp * 220;
        const sz = (7 + hash(i * 7.9) * 14) * (1 - sp * 0.4);

        ctx.save();
        ctx.globalAlpha = (1 - sp) * 0.92;
        ctx.translate(sx, sy);
        ctx.rotate(ang + sp * 4.5);
        ctx.fillStyle = i % 2 === 0 ? '#EBF7FF' : '#9FD0EA';
        ctx.beginPath();
        ctx.moveTo(-sz, -sz * 0.35);
        ctx.lineTo(sz * 0.8, -sz * 0.6);
        ctx.lineTo(sz * 0.4, sz * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#122230';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Crimson sub-strip under R900,000,000
    const stripY = blockY + blockH * 0.5 + 14;
    ctx.fillStyle = copy.stampHex || '#B91C1C';
    ctx.fillRect(w * 0.16, stripY, w * 0.68, 38);
    ctx.fillStyle = '#FAF7F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(w * 0.036)}px "Archivo", "Oswald", sans-serif`;
    ctx.fillText(copy.subStripLabel, w * 0.5, stripY + 20, w * 0.64);
    ctx.restore();
  }

  // 4. HAND-DRAWN WOODEN GAVEL SWINGING & SLAMMING DOWN ONTO THE ICE BLOCK (12fps stop-motion!)
  if (layers.iceAndLuxuryAssets && gavel) {
    const t12 = snap12(t);
    // Raise back 0.40s -> 1.05s, rapid slam 1.05s -> 1.25s, damped bounce settle 1.25s -> 2.55s
    let gRot = 0.68;
    let gx = w * 0.72;
    let gy = h * 0.22;
    let gAlpha = clamp01((t - 0.35) / 0.25);

    if (t12 < 1.05) {
      const windP = easeOutCubic((t12 - 0.35) / 0.7);
      gRot = lerp(0.35, 0.88, windP);
      gx = lerp(w * 0.86, w * 0.72, windP);
      gy = lerp(h * 0.18, h * 0.23, windP);
    } else if (t12 < 1.26) {
      const slamP = clamp01((t - 1.05) / 0.2);
      const easeIn = slamP * slamP * slamP;
      gRot = lerp(0.88, -0.22, easeIn);
      gx = lerp(w * 0.72, w * 0.64, easeIn);
      gy = lerp(h * 0.23, h * 0.58, easeIn);
    } else {
      const settle = clamp01((t - 1.26) / 0.38);
      const bounce = Math.sin(settle * Math.PI) * 0.11 * (1 - settle);
      gRot = -0.22 + bounce;
      gx = w * 0.64;
      gy = h * 0.58 - bounce * 55;
    }

    const gw = w * 0.56;
    const gh = gw * (gavel.height / gavel.width);

    ctx.save();
    ctx.globalAlpha = gAlpha;
    ctx.translate(gx, gy);
    ctx.rotate(gRot);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
    ctx.shadowBlur = 24;
    ctx.drawImage(gavel, -gw * 0.5, -gh * 0.5, gw, gh);
    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// BREATHER CARDS (2.55-3.95s "Frozen by the SIU." & 11.40-12.65s "Now the court decides.")
// ---------------------------------------------------------------------------
function renderPaperBreather(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  headline: string,
  showGavel: boolean,
  t: number
): void {
  drawArchivalPaperBg(ctx, w, h, showGavel ? '#C9C4B8' : '#D4D0C8', false, showGavel, t);

  const chars = Math.max(1, Math.min(headline.length, Math.floor((localT / 0.44) * headline.length) + 1));
  const shown = localT > 0.48 ? headline : headline.slice(0, chars);

  const fontSize = Math.round(w * 0.084);
  drawChromaticText(
    ctx,
    shown,
    w * 0.5,
    showGavel ? h * 0.43 : h * 0.49,
    `600 ${fontSize}px "Playfair Display", Georgia, serif`,
    '#141311',
    w * 0.86
  );

  if (showGavel && localT > 0.28) {
    const gavel = getKeyedCourtSprite('gavel');
    if (gavel) {
      const pp = easeOutBack((snap12(localT) - 0.25) / 0.34);
      const gw = w * 0.38 * clamp01(pp);
      const gh = gw * (gavel.height / gavel.width);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.64);
      ctx.rotate(-0.1);
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 16;
      ctx.drawImage(gavel, -gw * 0.5, -gh * 0.5, gw, gh);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// SCENE 2A (3.95s - 7.55s): LUXURY MANSIONS & SUPERCARS LOCKED BEHIND GEOMETRIC BARS!
// ---------------------------------------------------------------------------
function renderScene2LuxuryBehindBars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MaumelaFreezeLayerFlags,
  copy: MaumelaFreezeCustomCopy
): void {
  // Micro-shake as geometric bars slam down at localT = 0.72s
  const slamDelta = localT - 0.72;
  let shakeY = 0;
  if (slamDelta >= 0 && slamDelta < 0.38) {
    shakeY = Math.sin(slamDelta * 55) * (1 - slamDelta / 0.38) * 10;
  }

  ctx.save();
  ctx.translate(0, shakeY);

  // 1. Vintage Broadsheet Newspaper Tabletop with QUICK POLITICS SA + SOUTH AFRICAN NEWS dateline
  drawArchivalPaperBg(
    ctx,
    w,
    h,
    '#C1B9A9',
    true,
    false,
    t,
    copy.brandName || 'QUICK POLITICS SA',
    copy.dateline || 'SOUTH AFRICAN NEWS · 11 DECEMBER 2026'
  );

  const mansion = getKeyedCourtSprite('mansion');
  const supercar = getKeyedCourtSprite('supercar');

  // 2. Hand-drawn Luxury Mansion & Supercar Editorial Cutouts Pinned onto Archival Evidence Cards!
  if (layers.iceAndLuxuryAssets) {
    const t12 = snap12(localT);

    // Upper-left Luxury Estate Mansion Polaroid/Cutout Mount
    if (mansion) {
      const mp = easeOutBack(clamp01(t12 / 0.38));
      const mw = w * 0.66 * mp;
      const mh = mw * (mansion.height / mansion.width);
      ctx.save();
      ctx.translate(w * 0.46, h * 0.38);
      ctx.rotate(-0.06);
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 22;
      ctx.drawImage(mansion, -mw * 0.5, -mh * 0.5, mw, mh);

      // Handwritten archival evidence tag
      ctx.fillStyle = '#141311';
      ctx.fillRect(-mw * 0.42, mh * 0.36, 178, 28);
      ctx.fillStyle = '#FAF7F0';
      ctx.font = `700 ${Math.round(w * 0.022)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('ASSET #01 · MANSION', -mw * 0.42 + 10, mh * 0.36 + 15);
      ctx.restore();
    }

    // Lower-right Exotic Supercar Cutout Mount
    if (supercar) {
      const sp = easeOutBack(clamp01((t12 - 0.16) / 0.38));
      if (sp > 0.01) {
        const sw = w * 0.74 * sp;
        const sh = sw * (supercar.height / supercar.width);
        ctx.save();
        ctx.translate(w * 0.54, h * 0.65);
        ctx.rotate(0.05);
        ctx.shadowColor = 'rgba(0,0,0,0.46)';
        ctx.shadowBlur = 22;
        ctx.drawImage(supercar, -sw * 0.5, -sh * 0.5, sw, sh);

        ctx.fillStyle = '#141311';
        ctx.fillRect(sw * 0.04, sh * 0.24, 186, 28);
        ctx.fillStyle = '#FAF7F0';
        ctx.font = `700 ${Math.round(w * 0.022)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('ASSET #02 · SUPERCAR', sw * 0.04 + 10, sh * 0.24 + 15);
        ctx.restore();
      }
    }
  }

  // 3. HEAVY GEOMETRIC IRON PRESERVATION BARS SLAMMING DOWN OVER THE LUXURY ASSETS!
  if (layers.kineticBarsAndStamps && localT > 0.58) {
    const barCount = 7;
    const margin = w * 0.065;
    const span = w - margin * 2;
    const spacing = span / (barCount - 1);

    // Top & bottom horizontal locking crossbeams
    const crossP = easeOutExpo((localT - 0.65) / 0.26);
    if (crossP > 0.01) {
      ctx.save();
      ctx.fillStyle = '#141517';
      ctx.shadowColor = 'rgba(0,0,0,0.52)';
      ctx.shadowBlur = 16;
      ctx.fillRect(0, lerp(-40, h * 0.22, crossP), w, 24);
      ctx.fillRect(0, lerp(h + 40, h * 0.77, crossP), w, 24);
      ctx.restore();
    }

    // 7 Staggered Vertical Geometric Steel Bars slamming downward!
    for (let i = 0; i < barCount; i++) {
      const bp = easeOutExpo((localT - (0.62 + i * 0.055)) / 0.24);
      if (bp <= 0) continue;
      const bx = margin + i * spacing;
      const barTop = lerp(-h * 0.75, h * 0.22, bp);
      const barH = h * 0.57;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 14;
      const steelGrad = ctx.createLinearGradient(bx - 10, 0, bx + 10, 0);
      steelGrad.addColorStop(0, '#0E0F11');
      steelGrad.addColorStop(0.38, '#3B3F46');
      steelGrad.addColorStop(0.65, '#191B1E');
      steelGrad.addColorStop(1, '#090A0B');
      ctx.fillStyle = steelGrad;
      ctx.fillRect(bx - 9, barTop, 18, barH);

      // Geometric industrial rivet bolts on crossbeams
      ctx.fillStyle = '#8F96A0';
      ctx.beginPath();
      ctx.arc(bx, barTop + 12, 3.5, 0, Math.PI * 2);
      ctx.arc(bx, barTop + barH - 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Retro Black-Outlined Notebook Paper Callout Box snapping in above the bars!
    const callP = clamp01((localT - 1.15) / 0.32);
    drawRetroPaperCallout(
      ctx,
      w * 0.5,
      h * 0.14,
      w * 0.8,
      h * 0.125,
      'SIU PRESERVATION ORDER',
      'LUXURY ASSETS LOCKED',
      callP,
      copy.stampHex || '#B91C1C'
    );
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 2B (7.55s - 11.40s): FROZEN REGISTRY WALL + KINETIC BARS "SIU ASSET FREEZE CHALLENGED IN COURT"!
// ---------------------------------------------------------------------------
function renderScene2CourtChallengeBars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MaumelaFreezeLayerFlags,
  copy: MaumelaFreezeCustomCopy
): void {
  // Stamp impact recoil at localT = 2.60s (global t = 10.15s)
  const stampT = localT - 2.6;
  let shakeX = 0;
  let shakeY = 0;
  if (stampT >= 0 && stampT < 0.28) {
    const mag = (1 - stampT / 0.28) * 14;
    shakeX = (hash(Math.floor(t * 60) * 17.3) - 0.5) * mag;
    shakeY = (hash(Math.floor(t * 60) * 31.1) - 0.5) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Dark archival courtroom ledger wall
  ctx.fillStyle = '#0F0E0D';
  ctx.fillRect(0, 0, w, h);

  // Scrolling matrix of SIU frozen asset ledger codes
  const f12 = Math.floor(t * 12);
  const ledgerLabels = [
    'ESTATE-01 · FROZEN',
    'TRUST-R900M · SIU',
    'FLEET-04 · LOCKED',
    'CURATOR · ACTIVE',
    'HIGH-COURT · APPEAL',
    'ASSET-09 · SEALED',
  ];
  ctx.save();
  ctx.font = `700 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const scrollY = (localT * 62) % 46;
  for (let r = -1; r < 27; r++) {
    const y = r * 46 + scrollY;
    const dist = Math.abs(y - h * 0.48) / (h * 0.56);
    const alpha = clamp01(0.66 - dist * 0.52);
    for (let c = 0; c < 2; c++) {
      const label = ledgerLabels[(r * 2 + c + 120) % ledgerLabels.length];
      const lit = hash(f12 * 7 + r * 11 + c * 23) > 0.93;
      ctx.fillStyle = lit
        ? 'rgba(246, 240, 226, 0.88)'
        : `rgba(210, 204, 190, ${(alpha * 0.42).toFixed(2)})`;
      ctx.fillText(label, w * 0.06 + c * (w * 0.47), y);
    }
  }
  ctx.restore();

  // Subtle vertical geometric bars framing the frozen ledger
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let b = 0; b < 6; b++) {
    ctx.fillRect(w * (0.1 + b * 0.16), 0, 8, h);
  }

  // Ghosted luxury mansion + supercar backdrop watermark behind the kinetic bars
  const mansion = getKeyedCourtSprite('mansion');
  const supercar = getKeyedCourtSprite('supercar');
  if (layers.iceAndLuxuryAssets) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    if (mansion) {
      const mw = w * 0.62;
      const mh = mw * (mansion.height / mansion.width);
      ctx.drawImage(mansion, w * 0.05, h * 0.14, mw, mh);
    }
    if (supercar) {
      const sw = w * 0.68;
      const sh = sw * (supercar.height / supercar.width);
      ctx.drawImage(supercar, w * 0.28, h * 0.55, sw, sh);
    }
    ctx.restore();
  }

  // THREE KINETIC EDITORIAL HEADLINE BARS: "SIU ASSET FREEZE" / "CHALLENGED IN COURT" / "REMOVE THE CURATOR?"
  if (layers.kineticBarsAndStamps) {
    // Bar 1 (from left)
    const b1 = easeOutExpo((localT - 0.12) / 0.36);
    if (b1 > 0.01) {
      const x1 = lerp(-w, w * 0.07, b1);
      const y1 = h * 0.31;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#F5F0E4';
      ctx.fillRect(x1, y1, w * 0.86, 78);
      ctx.fillStyle = '#121110';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(w * 0.072)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText(copy.barOneText, x1 + w * 0.43, y1 + 40, w * 0.8);
      ctx.restore();
    }

    // Bar 2 (from right — Court Gold)
    const b2 = easeOutExpo((localT - 0.82) / 0.38);
    if (b2 > 0.01) {
      const x2 = lerp(w, w * 0.07, b2);
      const y2 = h * 0.392;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#D98A2B';
      ctx.fillRect(x2, y2, w * 0.86, 82);
      ctx.strokeStyle = '#121110';
      ctx.lineWidth = 4;
      ctx.strokeRect(x2, y2, w * 0.86, 82);
      ctx.fillStyle = '#121110';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(w * 0.068)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText(copy.barTwoText, x2 + w * 0.43, y2 + 42, w * 0.8);
      ctx.restore();
    }

    // Bar 3 (from left — Crimson Alert)
    const b3 = easeOutExpo((localT - 1.62) / 0.38);
    if (b3 > 0.01) {
      const x3 = lerp(-w, w * 0.07, b3);
      const y3 = h * 0.478;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = copy.stampHex || '#B91C1C';
      ctx.fillRect(x3, y3, w * 0.86, 76);
      ctx.fillStyle = '#FAF7F0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(w * 0.064)}px "Archivo", "Oswald", sans-serif`;
      ctx.fillText(copy.barThreeText, x3 + w * 0.43, y3 + 39, w * 0.8);
      ctx.restore();
    }

    // Crimson Rubber Stamp Slam: "R900M FROZEN"
    if (stampT >= 0) {
      drawRubberStamp(
        ctx,
        w * 0.52,
        h * 0.65,
        copy.stampText,
        clamp01(stampT / 0.22),
        -0.14,
        copy.stampHex || '#B91C1C',
        1.08
      );
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 3B (12.65s - 14.65s): ICONIC ARCHIVAL SCALES OF JUSTICE TIPPING!
// ---------------------------------------------------------------------------
function renderScene3ScalesTipping(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MaumelaFreezeLayerFlags,
  copy: MaumelaFreezeCustomCopy
): void {
  drawArchivalPaperBg(ctx, w, h, '#D5D2CA', false, false, t);

  // Subtle editorial headline kicker at top of gallery paper
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(22, 20, 17, 0.72)';
  ctx.font = `700 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
  ctx.fillText('HIGH COURT RULING · BALANCE OF JUSTICE', w * 0.5, h * 0.14);
  ctx.restore();

  // Dynamic tipping angle: swings decisively left (Assets/Maumela), then tips back right (SIU Curator)!
  const p = clamp01(localT / 2.0);
  const tiltAngle =
    Math.sin(p * Math.PI * 1.65) * 0.135 * (1 - p * 0.22) +
    lerp(-0.07, 0.08, easeOutCubic(p));

  const scales = getCourtImg('scalesArchival');
  if (layers.archivalCollage && scales) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.49);
    ctx.rotate(tiltAngle * 0.55);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.95;
    const sc = 0.96 + p * 0.07;
    const bw = w * sc;
    const bh = bw * (scales.naturalHeight / scales.naturalWidth);
    ctx.drawImage(scales, -bw * 0.5, -bh * 0.5, bw, bh);
    ctx.restore();
  }

  // Weighted editorial tags suspended beside the tipping left & right scale pans!
  const leftDrop = Math.sin(tiltAngle) * 145;
  const rightDrop = -leftDrop;

  // Left Pan Tag: MAUMELA · R900M
  ctx.save();
  ctx.translate(w * 0.23, h * 0.65 + leftDrop);
  ctx.fillStyle = '#141311';
  drawRoundedRect(ctx, -84, -22, 168, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#FAF7F0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(w * 0.026)}px "JetBrains Mono", monospace`;
  ctx.fillText('MAUMELA · R900M', 0, 1);
  ctx.restore();

  // Right Pan Tag: SIU · CURATOR
  ctx.save();
  ctx.translate(w * 0.77, h * 0.65 + rightDrop);
  ctx.fillStyle = copy.stampHex || '#B91C1C';
  drawRoundedRect(ctx, -84, -22, 168, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#FAF7F0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(w * 0.026)}px "JetBrains Mono", monospace`;
  ctx.fillText('SIU · CURATOR', 0, 1);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 4 (14.65s - 18.00s): HIGH COURT MANILA DOCKET + "WILL THE CURATOR STAY OR GO?" + QUICK POLITICS SA!
// ---------------------------------------------------------------------------
function renderScene4CourtDocketClose(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  localT: number,
  t: number,
  layers: MaumelaFreezeLayerFlags,
  copy: MaumelaFreezeCustomCopy
): void {
  ctx.fillStyle = '#181614';
  ctx.fillRect(0, 0, w, h);
  drawArchivalPaperBg(ctx, w, h, '#24211E', false, false, t);

  const folderCloseP = easeOutExpo(localT / 0.5);
  const stampT = localT - 0.55;

  let shakeX = 0;
  let shakeY = 0;
  if (stampT >= 0 && stampT < 0.24) {
    const mag = (1 - stampT / 0.24) * 11;
    shakeX = (hash(Math.floor(t * 60) * 19.1) - 0.5) * mag;
    shakeY = (hash(Math.floor(t * 60) * 43.7) - 0.5) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Peeking mansion & supercar evidence scraps behind the closing High Court docket!
  const mansion = getKeyedCourtSprite('mansion');
  const supercar = getKeyedCourtSprite('supercar');
  if (layers.iceAndLuxuryAssets) {
    if (mansion) {
      const mw = w * 0.34;
      const mh = mw * (mansion.height / mansion.width);
      ctx.save();
      ctx.translate(w * 0.83, h * 0.20);
      ctx.rotate(0.2);
      ctx.drawImage(mansion, -mw * 0.5, -mh * 0.5, mw, mh);
      ctx.restore();
    }
    if (supercar) {
      const sw = w * 0.38;
      const sh = sw * (supercar.height / supercar.width);
      ctx.save();
      ctx.translate(w * 0.17, h * 0.80);
      ctx.rotate(-0.18);
      ctx.drawImage(supercar, -sw * 0.5, -sh * 0.5, sw, sh);
      ctx.restore();
    }
  }

  // Heavy High Court Manila Docket swinging shut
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

  // Folder Tab Text
  ctx.fillStyle = '#241E17';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round(w * 0.026)}px "JetBrains Mono", monospace`;
  ctx.fillText('HIGH COURT · SIU R900M', fx + fw * 0.08, fy - 14);

  // Dossier Header Dateline: SOUTH AFRICAN NEWS · 11 DECEMBER 2026
  ctx.fillStyle = 'rgba(36, 30, 23, 0.84)';
  ctx.font = `700 ${Math.round(w * 0.0225)}px "JetBrains Mono", monospace`;
  ctx.fillText(
    (copy.dateline || 'SOUTH AFRICAN NEWS · 11 DECEMBER 2026').toUpperCase(),
    fx + 42,
    fy + 44,
    fw - 84
  );

  ctx.fillStyle = 'rgba(36, 30, 23, 0.24)';
  ctx.fillRect(fx + 42, fy + 64, fw - 84, 1.5);

  // Final Payoff Question: "WILL THE CURATOR STAY OR GO?"
  const qVis = easeOutCubic((localT - 0.3) / 0.34);
  ctx.save();
  ctx.globalAlpha = qVis;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = fw - 92;
  const qFontSize = Math.round(w * 0.082);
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

  // Divider + Evidence Summary Line
  ctx.fillStyle = 'rgba(22, 20, 17, 0.26)';
  ctx.fillRect(fx + fw * 0.18, fy + fh * 0.655, fw * 0.64, 1.5);

  ctx.fillStyle = '#332C24';
  ctx.font = `600 ${Math.round(w * 0.0285)}px "Playfair Display", Georgia, serif`;
  ctx.fillText(copy.finalSubline, fx + fw * 0.5, fy + fh * 0.708, fw - 76);
  ctx.restore();

  // Closing Editorial Brand Card: QUICK POLITICS SA · FOLLOW FOR DAILY SA NEWS (15.65s - 18.00s!)
  if (localT > 1.0) {
    const ctaP = easeOutExpo((localT - 1.0) / 0.42);
    const cardW = fw - 76;
    const cardH = fh * 0.165;
    const cardX = fx + 38;
    const cardY = lerp(fy + fh * 0.84, fy + fh * 0.785, ctaP);

    ctx.save();
    ctx.globalAlpha = clamp01((localT - 1.0) / 0.24);

    ctx.fillStyle = 'rgba(20, 18, 15, 0.34)';
    drawRoundedRect(ctx, cardX + 5, cardY + 5, cardW, cardH, 8);
    ctx.fill();

    ctx.fillStyle = '#141311';
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
    ctx.fill();

    // Subtle South African tricolor top accent hairline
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
    ctx.font = `700 ${Math.round(w * 0.022)}px "JetBrains Mono", monospace`;
    ctx.fillText(
      (copy.followCta || 'FOLLOW FOR DAILY SA NEWS').toUpperCase(),
      cardX + 20,
      cardY + cardH * 0.72,
      cardW * 0.65
    );

    const badgeW = cardW * 0.275;
    const badgeH = cardH * 0.48;
    const badgeX = cardX + cardW - badgeW - 18;
    const badgeY = cardY + (cardH - badgeH) * 0.5 + 2;
    const badgePulse = localT > 1.65 ? 1 + Math.sin((localT - 1.65) * 7.5) * 0.025 : 1;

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

  // Crimson Rubber Stamp Slam onto top-right of closed High Court docket!
  if (layers.kineticBarsAndStamps && stampT >= 0) {
    drawRubberStamp(
      ctx,
      fx + fw * 0.69,
      fy + fh * 0.165,
      'COURT BATTLE',
      clamp01(stampT / 0.22),
      0.11,
      copy.stampHex || '#B91C1C',
      0.72
    );
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// UNIVERSAL ANALOG CRT SCANLINES, 12FPS PAPER GRAIN & VINTAGE VIGNETTE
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
// MAIN STUDY 59 RENDERER — MAUMELA R900M SIU ASSET FREEZE DOCUMENTARY (18.00s, 9:16)
// ---------------------------------------------------------------------------
export function renderMaumelaFreezeFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  layers: MaumelaFreezeLayerFlags = DEFAULT_MAUMELA_FREEZE_LAYERS,
  copy: MaumelaFreezeCustomCopy = DEFAULT_MAUMELA_FREEZE_COPY
): void {
  const t = ((timeSec % MAUMELA_FREEZE_DURATION) + MAUMELA_FREEZE_DURATION) % MAUMELA_FREEZE_DURATION;

  ctx.save();
  ctx.fillStyle = '#141312';
  ctx.fillRect(0, 0, w, h);

  if (t < 2.55) {
    renderScene1IceGavelHook(ctx, w, h, t, layers, copy);
  } else if (t < 3.95) {
    renderPaperBreather(ctx, w, h, t - 2.55, copy.breatherOne, true, t);
  } else if (t < 7.55) {
    renderScene2LuxuryBehindBars(ctx, w, h, t - 3.95, t, layers, copy);
  } else if (t < 11.4) {
    renderScene2CourtChallengeBars(ctx, w, h, t - 7.55, t, layers, copy);
  } else if (t < 12.65) {
    renderPaperBreather(ctx, w, h, t - 11.4, copy.breatherTwo, false, t);
  } else if (t < 14.65) {
    renderScene3ScalesTipping(ctx, w, h, t - 12.65, t, layers, copy);
  } else {
    renderScene4CourtDocketClose(ctx, w, h, t - 14.65, t, layers, copy);
  }

  if (layers.voiceoverCaptions) {
    drawSyncedCaption(ctx, w, h, t);
  }

  if (layers.crtScanAndPaperGrain) {
    drawAnalogDocumentaryOverlay(ctx, w, h, t);
  }

  ctx.restore();
}
