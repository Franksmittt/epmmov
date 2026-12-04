import { AspectMode } from './timeline';
import {
  CAMBRIDGE_AUDIO_DURATION,
  CambridgeAudioCustomCopy,
  CambridgeAudioLayerFlags,
  DEFAULT_CAMBRIDGE_AUDIO_COPY,
  DEFAULT_CAMBRIDGE_AUDIO_LAYERS,
} from './cambridgeAudioTimeline';

const CARD_COUNT = 11;
const STEP_PERIOD = 1.5; // Exact Trio-measured 16.500s / 11 cards = 1.500s per card
const DWELL_SEC = 0.48; // Exact 0.48s dead-still hold before launch
const GLIDE_SEC = 0.97; // Exact 0.97s explosive-launch long-settle glide

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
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

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1.0,
  grayscale = false
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  ctx.save();
  if (grayscale) {
    ctx.filter = 'grayscale(100%) contrast(1.22) brightness(0.76)';
  }
  const boxRatio = w / Math.max(1, h);
  const imgRatio = iw / ih;
  let dw = w;
  let dh = h;
  if (imgRatio > boxRatio) {
    dh = h * zoom;
    dw = dh * imgRatio;
  } else {
    dw = w * zoom;
    dh = dw / imgRatio;
  }
  ctx.drawImage(img, x + (w - dw) * 0.5, y + (h - dh) * 0.5, dw, dh);
  ctx.restore();
}

function drawCambridgeEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  outerColor: string,
  dotColor: string
): void {
  ctx.save();
  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Signature off-center bottom circular cutout (concentric speaker / stylus motif)
  ctx.fillStyle = dotColor;
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.42, r * 0.44, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShopFooter(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  title: string,
  subtitle: string,
  ctaLabel: string,
  showText: boolean,
  showPill: boolean
): void {
  const padX = w * 0.068;
  const footY = h * 0.918;

  if (showText) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const titleSz = Math.max(7, w * 0.042);
    ctx.font = `600 ${titleSz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
    ctx.fillStyle = '#18181B';
    ctx.fillText(title, padX, footY - titleSz * 0.48);

    const subSz = Math.max(6, w * 0.036);
    ctx.font = `400 ${subSz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
    ctx.fillStyle = '#71717A';
    ctx.fillText(subtitle, padX, footY + subSz * 0.72);
    ctx.restore();
  }

  if (showPill) {
    ctx.save();
    const pillH = Math.max(12, h * 0.058);
    const pillW = Math.max(36, w * 0.27);
    const px = w - padX - pillW;
    const py = footY - pillH * 0.45;
    roundRectPath(ctx, px, py, pillW, pillH, pillH * 0.5);
    ctx.fillStyle = '#0A0A0A';
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ctaSz = Math.max(6, w * 0.033);
    ctx.font = `500 ${ctaSz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
    ctx.fillText(ctaLabel || 'Shop now', px + pillW * 0.5, py + pillH * 0.52);
    ctx.restore();
  }
}

function drawFittedSans(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  baseSize: number,
  weight: number | string = 700
): void {
  const clean = text.trim();
  if (!clean) return;
  let sz = baseSize;
  ctx.font = `${weight} ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
  const m = ctx.measureText(clean).width;
  if (m > maxW && m > 0) {
    sz = Math.max(8, (baseSize * maxW) / m);
    ctx.font = `${weight} ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
  }
  ctx.fillText(clean, x, y);
}

// ===========================================================================
// INDIVIDUAL CARD RENDERERS (11 MODULAR CARDS IN EXACT REFERENCE SEQUENCE)
// ===========================================================================

function drawDarkQuoteCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  quote: string,
  darkHex: string,
  layers: CambridgeAudioLayerFlags
): void {
  ctx.fillStyle = darkHex || '#131313';
  ctx.fillRect(0, 0, w, h);

  if (layers.typography) {
    const lines = quote.split('\n').filter((l) => l.trim().length > 0);
    const padX = w * 0.075;
    const padY = h * 0.088;
    const fontSize = w * 0.142;
    const lineH = fontSize * 1.07;

    ctx.save();
    ctx.fillStyle = '#F4F4F5';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `400 ${fontSize}px Georgia, "Times New Roman", "Playfair Display", serif`;
    lines.forEach((ln, idx) => {
      // Fit each line cleanly inside card width
      let sz = fontSize;
      ctx.font = `400 ${sz}px Georgia, "Times New Roman", "Playfair Display", serif`;
      const mw = ctx.measureText(ln).width;
      if (mw > w * 0.84 && mw > 0) {
        sz = (fontSize * w * 0.84) / mw;
        ctx.font = `400 ${sz}px Georgia, "Times New Roman", "Playfair Display", serif`;
      }
      ctx.fillText(ln, padX, padY + idx * lineH);
    });
    ctx.restore();
  }

  if (layers.brandEmblem) {
    drawCambridgeEmblem(ctx, w * 0.132, h * 0.89, w * 0.054, '#FFFFFF', darkHex || '#131313');
  }
}

function drawHeadphoneMotionCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  photo: HTMLImageElement | null,
  layers: CambridgeAudioLayerFlags
): void {
  if (!layers.motionPortraits) {
    ctx.fillStyle = '#191715';
    ctx.fillRect(0, 0, w, h);
    return;
  }

  // Matches Step 1 & Step 10 live beat-synced cut between close-up headphone earcup & front studio portrait!
  const phase = Math.floor(t / 1.5) % 2;
  const localP = (t % 1.5) / 1.5;

  if (photo) {
    drawCoverImage(ctx, photo, 0, 0, w, h, 1.02 + localP * 0.04);
    return;
  }

  if (phase === 0) {
    // Warm studio close-up of matte-black over-ear Melomania headphone cup
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#3C2D22');
    bg.addColorStop(0.55, '#8A6B52');
    bg.addColorStop(1, '#221A14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm skin-tone jawline contour bottom-left
    const jaw = ctx.createRadialGradient(w * 0.25, h * 0.72, w * 0.05, w * 0.28, h * 0.72, w * 0.62);
    jaw.addColorStop(0, '#C89E7E');
    jaw.addColorStop(0.65, '#8C664A');
    jaw.addColorStop(1, 'rgba(34,26,20,0)');
    ctx.fillStyle = jaw;
    ctx.fillRect(0, 0, w, h);

    // Sculpted matte-black headband & earcup centered
    ctx.save();
    ctx.translate(w * 0.48, h * 0.44 + Math.sin(t * 2.2) * h * 0.008);
    ctx.rotate(-0.14);

    // Headband arm
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = w * 0.14;
    ctx.beginPath();
    ctx.moveTo(w * 0.04, -h * 0.55);
    ctx.quadraticCurveTo(w * 0.18, -h * 0.2, 0, 0);
    ctx.stroke();

    // Soft padded leather ear cushion
    ctx.fillStyle = '#0F0F12';
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.34, w * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brushed metallic outer cup shell with studio specular rim
    const cup = ctx.createLinearGradient(-w * 0.28, -w * 0.3, w * 0.28, w * 0.32);
    cup.addColorStop(0, '#3F3F46');
    cup.addColorStop(0.42, '#1C1C20');
    cup.addColorStop(1, '#09090B');
    ctx.fillStyle = cup;
    ctx.beginPath();
    ctx.ellipse(-w * 0.02, -w * 0.02, w * 0.26, w * 0.33, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = Math.max(1.2, w * 0.008);
    ctx.beginPath();
    ctx.arc(-w * 0.02, -w * 0.02, w * 0.22, -2.2, -0.5);
    ctx.stroke();
    ctx.restore();
  } else {
    // Front editorial portrait wearing matte-black headphones on warm neutral studio backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#DFD4C5');
    bg.addColorStop(1, '#BFB19E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Dark minimalist sweater torso
    ctx.fillStyle = '#1B2222';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.96, w * 0.48, h * 0.32, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Neck & head silhouette
    ctx.fillStyle = '#B88C71';
    ctx.fillRect(w * 0.41, h * 0.54, w * 0.18, h * 0.16);
    const face = ctx.createRadialGradient(w * 0.48, h * 0.38, w * 0.04, w * 0.5, h * 0.4, w * 0.28);
    face.addColorStop(0, '#D9B195');
    face.addColorStop(1, '#9E7358');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.4, w * 0.19, h * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair crown
    ctx.fillStyle = '#33241B';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.33, w * 0.21, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();

    // Over-ear headband & left/right cups
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = w * 0.048;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.38, w * 0.24, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();

    ctx.fillStyle = '#111114';
    roundRectPath(ctx, w * 0.22, h * 0.33, w * 0.085, h * 0.16, w * 0.04);
    ctx.fill();
    roundRectPath(ctx, w * 0.695, h * 0.33, w * 0.085, h * 0.16, w * 0.04);
    ctx.fill();
  }
}

function drawAlvaPosterCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  verticalWord: string,
  layers: CambridgeAudioLayerFlags
): void {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Oversized vertical 90°-rotated geometric word ("ALVA") running top-to-bottom dead center
  if (layers.typography) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(Math.PI * 0.5);
    ctx.fillStyle = '#0A0A0A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedSans(ctx, (verticalWord || 'ALVA').toUpperCase(), 0, 0, h * 0.92, h * 0.29, 600);
    ctx.restore();
  }

  // Sleek side-profile Alva Direct-Drive Turntable bisecting the typography cleanly across dead center
  if (layers.productHardware) {
    const deckW = w * 0.86;
    const deckH = h * 0.088;
    const dx = (w - deckW) * 0.5;
    const dy = h * 0.478;

    // Soft floating studio shadow beneath chassis
    ctx.save();
    const sh = ctx.createRadialGradient(w * 0.5, dy + deckH + h * 0.032, deckW * 0.05, w * 0.5, dy + deckH + h * 0.032, deckW * 0.55);
    sh.addColorStop(0, 'rgba(0,0,0,0.35)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh;
    ctx.fillRect(dx - 8, dy + deckH, deckW + 16, h * 0.08);
    ctx.restore();

    // Recessed feet
    ctx.fillStyle = '#18181B';
    ctx.fillRect(dx + deckW * 0.08, dy + deckH - 1, deckW * 0.08, h * 0.018);
    ctx.fillRect(dx + deckW * 0.84, dy + deckH - 1, deckW * 0.08, h * 0.018);

    // Matte-black floating platter resting on top
    const platW = deckW * 0.68;
    const platH = h * 0.028;
    const px = (w - platW) * 0.5;
    const py = dy - platH - h * 0.008;
    const pg = ctx.createLinearGradient(px, py, px + platW, py);
    pg.addColorStop(0, '#18181B');
    pg.addColorStop(0.5, '#3F3F46');
    pg.addColorStop(1, '#111114');
    ctx.fillStyle = pg;
    roundRectPath(ctx, px, py, platW, platH, 2);
    ctx.fill();

    // Horizontal tonearm silhouette hovering above platter
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = Math.max(1.5, h * 0.009);
    ctx.beginPath();
    ctx.moveTo(dx + deckW * 0.14, py - h * 0.022);
    ctx.lineTo(dx + deckW * 0.66, py - h * 0.018);
    ctx.stroke();
    ctx.fillStyle = '#18181B';
    ctx.fillRect(dx + deckW * 0.12, py - h * 0.036, deckW * 0.11, h * 0.028);

    // Main brushed lunar-grey plinth fascia
    const plinth = ctx.createLinearGradient(dx, dy, dx, dy + deckH);
    plinth.addColorStop(0, '#71717A');
    plinth.addColorStop(0.32, '#3F3F46');
    plinth.addColorStop(1, '#18181B');
    ctx.fillStyle = plinth;
    roundRectPath(ctx, dx, dy, deckW, deckH, 3);
    ctx.fill();

    // Precision top specular edge line
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.fillRect(dx + 2, dy + 1, deckW - 4, Math.max(1, h * 0.004));
  }
}

function drawGalleryLifestyleCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  photo: HTMLImageElement | null,
  layers: CambridgeAudioLayerFlags
): void {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Crisp symmetrical white gallery matte border (16% padding) matching reference Card 3
  const padX = w * 0.165;
  const padY = h * 0.165;
  const iw = w - padX * 2;
  const ih = h - padY * 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(padX, padY, iw, ih);
  ctx.clip();

  if (photo) {
    drawCoverImage(ctx, photo, padX, padY, iw, ih, 1.03);
    ctx.restore();
    return;
  }

  if (!layers.motionPortraits) {
    ctx.fillStyle = '#EAE3D7';
    ctx.fillRect(padX, padY, iw, ih);
    ctx.restore();
    return;
  }

  // Beat-synced 2-shot lifestyle edit: vinyl crate browsing <-> white-headphone studio portrait
  const shot = Math.floor(t / 1.5) % 2;
  const bg = ctx.createLinearGradient(padX, padY, padX, padY + ih);
  bg.addColorStop(0, '#EFE8DD');
  bg.addColorStop(1, '#DDD2C1');
  ctx.fillStyle = bg;
  ctx.fillRect(padX, padY, iw, ih);

  if (shot === 0) {
    // Listener seated with white headphones & vinyl sleeve
    ctx.fillStyle = '#C9B7A2';
    ctx.beginPath();
    ctx.ellipse(padX + iw * 0.5, padY + ih * 0.88, iw * 0.42, ih * 0.34, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7C533D';
    ctx.beginPath();
    ctx.ellipse(padX + iw * 0.5, padY + ih * 0.38, iw * 0.18, ih * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Matte-white over-ear headphones
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = Math.max(2, iw * 0.048);
    ctx.beginPath();
    ctx.arc(padX + iw * 0.5, padY + ih * 0.37, iw * 0.24, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    roundRectPath(ctx, padX + iw * 0.22, padY + ih * 0.32, iw * 0.085, ih * 0.15, 5);
    ctx.fill();
    roundRectPath(ctx, padX + iw * 0.695, padY + ih * 0.32, iw * 0.085, ih * 0.15, 5);
    ctx.fill();

    // Turquoise vinyl record sleeve held in lower foreground
    ctx.save();
    ctx.translate(padX + iw * 0.32, padY + ih * 0.72);
    ctx.rotate(-0.34);
    ctx.fillStyle = '#73B9BE';
    ctx.fillRect(-iw * 0.18, -ih * 0.16, iw * 0.36, ih * 0.32);
    ctx.restore();
  } else {
    // Wide studio shot: listener leaning over aluminum vinyl flight crate
    ctx.fillStyle = '#B8A895';
    ctx.fillRect(padX, padY + ih * 0.78, iw, ih * 0.22);

    // Aluminum flight crate filled with colorful record spines
    const cx0 = padX + iw * 0.18;
    const cy0 = padY + ih * 0.6;
    const cw = iw * 0.44;
    const ch = ih * 0.28;
    ctx.fillStyle = '#52525B';
    ctx.fillRect(cx0, cy0, cw, ch);
    ctx.strokeStyle = '#E4E4E7';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx0, cy0, cw, ch);
    for (let s = 0; s < 6; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#18181B' : '#D6D3D1';
      ctx.fillRect(cx0 + 4 + s * (cw * 0.14), cy0 - ih * 0.06, cw * 0.09, ih * 0.12);
    }

    // Stylized figure in cream monochrome loungewear reaching into crate
    ctx.fillStyle = '#C7B69F';
    roundRectPath(ctx, padX + iw * 0.5, padY + ih * 0.32, iw * 0.22, ih * 0.48, 8);
    ctx.fill();
    ctx.fillStyle = '#27272A';
    ctx.beginPath();
    ctx.arc(padX + iw * 0.56, padY + ih * 0.24, iw * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCambridgeBlurCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  wordmark: string,
  photo: HTMLImageElement | null,
  layers: CambridgeAudioLayerFlags
): void {
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, w, h);

  if (photo) {
    drawCoverImage(ctx, photo, 0, 0, w, h, 1.05, true);
  } else if (layers.motionPortraits) {
    // High-contrast monochrome blurred live-drummer / studio motion streaks
    ctx.save();
    const drift = Math.sin(t * 1.4) * w * 0.06;
    const streaks = [
      { x: 0.22, y: 0.18, rx: 0.58, ry: 0.14, rot: -0.52, a: 0.62 },
      { x: 0.72, y: 0.32, rx: 0.62, ry: 0.16, rot: 0.48, a: 0.58 },
      { x: 0.48, y: 0.68, rx: 0.68, ry: 0.17, rot: -0.22, a: 0.66 },
      { x: 0.78, y: 0.85, rx: 0.42, ry: 0.12, rot: -0.78, a: 0.48 },
    ];
    streaks.forEach((st, idx) => {
      ctx.save();
      ctx.translate(w * st.x + drift * (idx % 2 === 0 ? 1 : -1), h * st.y);
      ctx.rotate(st.rot);
      const rg = ctx.createRadialGradient(0, 0, w * 0.02, 0, 0, w * st.rx);
      rg.addColorStop(0, `rgba(255,255,255,${st.a})`);
      rg.addColorStop(0.52, `rgba(180,180,188,${st.a * 0.45})`);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.scale(1, st.ry / st.rx);
      ctx.beginPath();
      ctx.arc(0, 0, w * st.rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  // Subtle horizontal center contrast band so wordmark reads razor-sharp
  const band = ctx.createLinearGradient(0, h * 0.34, 0, h * 0.66);
  band.addColorStop(0, 'rgba(0,0,0,0)');
  band.addColorStop(0.5, 'rgba(0,0,0,0.48)');
  band.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, h * 0.34, w, h * 0.32);

  if (layers.typography) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedSans(ctx, (wordmark || 'CAMBRIDGE').toUpperCase(), w * 0.5, h * 0.5, w * 0.86, w * 0.135, 800);
    ctx.restore();
  }
}

function drawEdgeAAmpCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  copy: CambridgeAudioCustomCopy,
  layers: CambridgeAudioLayerFlags
): void {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  if (layers.productHardware) {
    const aw = w * 0.84;
    const ah = h * 0.205;
    const ax = (w - aw) * 0.5;
    const ay = h * 0.365;

    // Ground reflection shadow
    const sh = ctx.createRadialGradient(w * 0.5, ay + ah + h * 0.032, aw * 0.08, w * 0.5, ay + ah + h * 0.032, aw * 0.54);
    sh.addColorStop(0, 'rgba(0,0,0,0.28)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh;
    ctx.fillRect(ax - 8, ay + ah - 2, aw + 16, h * 0.09);

    // Dark recessed underside base
    ctx.fillStyle = '#18181B';
    roundRectPath(ctx, ax + aw * 0.06, ay + ah - 2, aw * 0.88, h * 0.022, 3);
    ctx.fill();

    // Anodized lunar-silver front panel with machined bevel
    const panel = ctx.createLinearGradient(ax, ay, ax, ay + ah);
    panel.addColorStop(0, '#E4E4E7');
    panel.addColorStop(0.18, '#D4D4D8');
    panel.addColorStop(0.84, '#B8B9BF');
    panel.addColorStop(1, '#9CA0A8');
    ctx.fillStyle = panel;
    roundRectPath(ctx, ax, ay, aw, ah, Math.min(10, ah * 0.18));
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left power micro-dot & right headphone jack dot
    ctx.fillStyle = '#52525B';
    ctx.beginPath();
    ctx.arc(ax + aw * 0.12, ay + ah * 0.52, Math.max(1.5, aw * 0.012), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ax + aw * 0.88, ay + ah * 0.52, Math.max(1.8, aw * 0.014), 0, Math.PI * 2);
    ctx.fill();

    // Signature Edge A twin-concentric floating volume/source dial dead center
    const dcx = w * 0.5;
    const dcy = ay + ah * 0.5;
    const dr = ah * 0.34;
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.arc(dcx, dcy + 2.5, dr * 1.05, 0, Math.PI * 2);
    ctx.fill();

    const dial = ctx.createLinearGradient(dcx - dr, dcy - dr, dcx + dr, dcy + dr);
    dial.addColorStop(0, '#F4F4F5');
    dial.addColorStop(0.55, '#D4D4D8');
    dial.addColorStop(1, '#A1A1AA');
    ctx.fillStyle = dial;
    ctx.beginPath();
    ctx.arc(dcx, dcy, dr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,24,27,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  drawShopFooter(
    ctx,
    w,
    h,
    copy.product1Title,
    copy.product1Sub,
    copy.ctaLabel,
    layers.typography,
    layers.ctaPills
  );
}

function drawCreamPortraitCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  photo: HTMLImageElement | null,
  layers: CambridgeAudioLayerFlags
): void {
  if (photo) {
    const zoom = 1.02 + Math.sin(t * 0.7) * 0.025;
    drawCoverImage(ctx, photo, 0, 0, w, h, zoom);
    return;
  }

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#EEE7DC');
  bg.addColorStop(1, '#DDD3C4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (!layers.motionPortraits) return;

  // Editorial 3/4 portrait silhouette wearing matte-black headphones on warm cream background
  ctx.save();
  ctx.translate(w * 0.54, h * 0.52);

  // Dark jacket shoulder sweep bottom-right
  ctx.fillStyle = '#141416';
  ctx.beginPath();
  ctx.moveTo(-w * 0.14, h * 0.48);
  ctx.quadraticCurveTo(w * 0.08, h * 0.12, w * 0.48, h * 0.24);
  ctx.lineTo(w * 0.48, h * 0.48);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#C79B80';
  ctx.fillRect(-w * 0.06, h * 0.05, w * 0.18, h * 0.2);

  // Sculpted 3/4 head profile facing slightly left
  const skin = ctx.createRadialGradient(-w * 0.08, -h * 0.1, w * 0.04, -w * 0.04, -h * 0.08, w * 0.34);
  skin.addColorStop(0, '#E7C1A6');
  skin.addColorStop(0.68, '#C8997B');
  skin.addColorStop(1, '#9E7155');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(-w * 0.05, -h * 0.08, w * 0.24, h * 0.22, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Textured dark-chestnut hair volume
  ctx.fillStyle = '#312119';
  ctx.beginPath();
  ctx.arc(-w * 0.02, -h * 0.18, w * 0.27, Math.PI * 0.92, Math.PI * 2.15);
  ctx.fill();

  // Matte-black over-ear headphones resting over ear
  ctx.strokeStyle = '#121215';
  ctx.lineWidth = w * 0.065;
  ctx.beginPath();
  ctx.arc(0, -h * 0.1, w * 0.28, Math.PI * 1.15, Math.PI * 1.98);
  ctx.stroke();

  const cup = ctx.createLinearGradient(w * 0.08, -h * 0.14, w * 0.28, h * 0.06);
  cup.addColorStop(0, '#3F3F46');
  cup.addColorStop(0.5, '#18181B');
  cup.addColorStop(1, '#09090B');
  ctx.fillStyle = cup;
  ctx.beginPath();
  ctx.ellipse(w * 0.17, -h * 0.06, w * 0.1, h * 0.11, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMkiiCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  copy: CambridgeAudioCustomCopy,
  layers: CambridgeAudioLayerFlags
): void {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  if (layers.brandEmblem) {
    drawCambridgeEmblem(ctx, w * 0.115, h * 0.092, w * 0.054, '#0A0A0A', '#FFFFFF');
  }

  if (layers.typography) {
    ctx.save();
    ctx.fillStyle = '#0A0A0A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedSans(ctx, (copy.heroSpecWord || 'MKII').toUpperCase(), w * 0.5, h * 0.485, w * 0.88, w * 0.36, 500);
    ctx.restore();
  }

  drawShopFooter(
    ctx,
    w,
    h,
    copy.product2Title,
    copy.product2Sub,
    copy.ctaLabel,
    layers.typography,
    layers.ctaPills
  );
}

function drawChassisMacroCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  photo: HTMLImageElement | null,
  layers: CambridgeAudioLayerFlags
): void {
  if (photo) {
    drawCoverImage(ctx, photo, 0, 0, w, h, 1.03);
    return;
  }

  ctx.fillStyle = '#0B0B0D';
  ctx.fillRect(0, 0, w, h);
  if (!layers.productHardware) return;

  const sheen = Math.sin(t * 1.1) * w * 0.08;

  // Rear curved anodized dark-silver amplifier chassis (right side)
  ctx.save();
  const c2 = ctx.createLinearGradient(w * 0.45 + sheen, 0, w, h * 0.85);
  c2.addColorStop(0, '#52525B');
  c2.addColorStop(0.28, '#D4D4D8');
  c2.addColorStop(0.52, '#3F3F46');
  c2.addColorStop(1, '#18181B');
  roundRectPath(ctx, w * 0.44, -h * 0.06, w * 0.72, h * 0.82, w * 0.18);
  ctx.fillStyle = c2;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top cooling vent slot recess on rear unit
  roundRectPath(ctx, w * 0.56, -h * 0.02, w * 0.52, h * 0.24, w * 0.08);
  ctx.fillStyle = '#18181B';
  ctx.fill();
  ctx.strokeStyle = '#71717A';
  ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.6 + i * w * 0.045, 0);
    ctx.lineTo(w * 0.6 + i * w * 0.045, h * 0.2);
    ctx.stroke();
  }

  // Foreground curved chamfered silver chassis (left-bottom)
  const c1 = ctx.createLinearGradient(-w * 0.1, h * 0.12, w * 0.58 + sheen, h * 0.96);
  c1.addColorStop(0, '#27272A');
  c1.addColorStop(0.32, '#A1A1AA');
  c1.addColorStop(0.48, '#F4F4F5');
  c1.addColorStop(0.68, '#52525B');
  c1.addColorStop(1, '#18181B');
  roundRectPath(ctx, -w * 0.22, h * 0.16, w * 0.68, h * 0.92, w * 0.18);
  ctx.fillStyle = c1;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Subtle recessed metallic badge dot on front unit
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.64, Math.max(2.2, w * 0.016), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAlvaTopDownCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: CambridgeAudioCustomCopy,
  layers: CambridgeAudioLayerFlags
): void {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  if (layers.productHardware) {
    const bw = w * 0.82;
    const bh = bw * 0.81;
    const bx = (w - bw) * 0.5;
    const by = h * 0.2;

    // Ground drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.18)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    roundRectPath(ctx, bx, by, bw, bh, 5);
    const body = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    body.addColorStop(0, '#E4E4E7');
    body.addColorStop(0.55, '#D4D4D8');
    body.addColorStop(1, '#C4C5CB');
    ctx.fillStyle = body;
    ctx.fill();
    ctx.restore();

    // Matte-black vinyl platter (subtle 33⅓ RPM specular sheen rotation!)
    const pcx = bx + bw * 0.42;
    const pcy = by + bh * 0.5;
    const pr = bh * 0.42;

    ctx.save();
    ctx.translate(pcx, pcy);
    ctx.rotate(t * 1.15);
    const plat = ctx.createLinearGradient(-pr, -pr, pr, pr);
    plat.addColorStop(0, '#18181B');
    plat.addColorStop(0.35, '#2E2E34');
    plat.addColorStop(0.5, '#111114');
    plat.addColorStop(0.75, '#27272A');
    plat.addColorStop(1, '#09090B');
    ctx.fillStyle = plat;
    ctx.beginPath();
    ctx.arc(0, 0, pr, 0, Math.PI * 2);
    ctx.fill();

    // Micro vinyl groove rings
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.8;
    for (let r = 0.42; r <= 0.88; r += 0.14) {
      ctx.beginPath();
      ctx.arc(0, 0, pr * r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center brushed-silver spindle hub
    ctx.fillStyle = '#E4E4E7';
    ctx.beginPath();
    ctx.arc(0, 0, pr * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#52525B';
    ctx.beginPath();
    ctx.arc(0, 0, pr * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Precision tonearm gimbal, arm tube & headshell on right side
    const gx = bx + bw * 0.86;
    const gy = by + bh * 0.24;
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.arc(gx, gy, bw * 0.072, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#A1A1AA';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Tonearm tube
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = Math.max(1.8, bw * 0.02);
    ctx.beginPath();
    ctx.moveTo(gx, gy - bh * 0.1);
    ctx.lineTo(gx, gy + bh * 0.56);
    ctx.stroke();

    // Headshell + stylus lift
    ctx.fillStyle = '#09090B';
    roundRectPath(ctx, gx - bw * 0.028, gy + bh * 0.52, bw * 0.056, bh * 0.14, 2);
    ctx.fill();
  }

  drawShopFooter(
    ctx,
    w,
    h,
    copy.product3Title,
    copy.product3Sub,
    copy.ctaLabel,
    layers.typography,
    layers.ctaPills
  );
}

// ===========================================================================
// MAIN EXPORTED 60 FPS RENDERER
// ===========================================================================
export function renderCambridgeAudioFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTime: number,
  aspect: AspectMode = '16:9',
  layers: CambridgeAudioLayerFlags = DEFAULT_CAMBRIDGE_AUDIO_LAYERS,
  copy: CambridgeAudioCustomCopy = DEFAULT_CAMBRIDGE_AUDIO_COPY,
  customImages?: HTMLImageElement[]
): void {
  const t = ((rawTime % CAMBRIDGE_AUDIO_DURATION) + CAMBRIDGE_AUDIO_DURATION) % CAMBRIDGE_AUDIO_DURATION;
  const w = width;
  const h = height;
  const validPhotos = (customImages ?? []).filter((img) => img && img.complete && img.naturalWidth > 0);

  const pickPhoto = (slot: number): HTMLImageElement | null =>
    validPhotos.length > 0 ? validPhotos[((slot % validPhotos.length) + validPhotos.length) % validPhotos.length] : null;

  // 1. Pure obsidian studio stage (#000000)
  ctx.fillStyle = copy.canvasHex || '#000000';
  ctx.fillRect(0, 0, w, h);
  if (!layers.cards) return;

  // 2. Exact Trio-measured 4:5 modular card geometry adapted cleanly to 16:9, 1:1, and 9:16
  // Reference 720x480: cardW = 183 (0.254w), cardH = 230 (0.479h, ratio 0.796), gapX = 14 (0.076*cardW), r = 7 (0.038*cardW)
  const isPortrait = aspect === '9:16' || h > w * 1.15;
  const isSquare = !isPortrait && Math.abs(w - h) < Math.min(w, h) * 0.15;

  let cardW: number;
  let cardH: number;
  if (isPortrait) {
    // 9:16 Reel view: prominent centered hero 4:5 card (~68% width) with symmetrical edge peeks of adjacent cards
    cardW = w * 0.68;
    cardH = cardW * 1.256;
  } else if (isSquare) {
    // 1:1 Feed view: centered hero 4:5 card (~50% width) with generous twin side peeks
    cardW = w * 0.5;
    cardH = cardW * 1.256;
  } else {
    // 16:9 / 3:2 Wide view: exact 3 full centered cards + 2 symmetrical ~30% side peeks!
    cardW = Math.min(w * 0.254, h * 0.495);
    cardH = cardW * 1.256;
  }

  const gapX = cardW * 0.0765;
  const stepX = cardW + gapX;
  const cardR = Math.max(4, cardW * 0.039);
  const cardY = (h - cardH) * 0.5;

  // 3. Exact Trio-measured stepped carousel kinematics (1.500s period: 0.48s dwell + 0.97s whip-settle glide)
  const stepIdx = Math.floor(t / STEP_PERIOD);
  const localT = t - stepIdx * STEP_PERIOD;
  const glideP =
    localT <= DWELL_SEC
      ? 0
      : cubicBezier(0.16, 1, 0.3, 1, clamp01((localT - DWELL_SEC) / GLIDE_SEC));
  const continuousIndex = stepIdx + glideP;

  // At t=0.00s (stepIdx=0, glideP=0):
  // Card 1 (Headphone portrait) is DEAD CENTER, Card 0 ("Great sound") is left-center, Card 2 ("ALVA") is right-center,
  // Card 10 (Alva TT V2) peeks on far left, Card 3 (Gallery lifestyle) peeks on far right — exact match to frame 0!
  const centerCardPos = 1 + continuousIndex;
  const centerX = w * 0.5;

  // Render enough slots to cover full horizontal span plus safe bleed margin
  const visibleHalfSlots = Math.ceil((w * 0.6) / stepX) + 2;
  const baseSlot = Math.floor(centerCardPos);

  for (let offset = -visibleHalfSlots; offset <= visibleHalfSlots; offset++) {
    const slot = baseSlot + offset;
    const cardCx = centerX + (slot - centerCardPos) * stepX;
    const x = cardCx - cardW * 0.5;

    if (x + cardW < -8 || x > w + 8) continue;

    const cardId = ((slot % CARD_COUNT) + CARD_COUNT) % CARD_COUNT;

    ctx.save();
    ctx.translate(x, cardY);
    roundRectPath(ctx, 0, 0, cardW, cardH, cardR);
    ctx.clip();

    switch (cardId) {
      case 0:
        drawDarkQuoteCard(ctx, cardW, cardH, copy.quote1, copy.darkCardHex, layers);
        break;
      case 1:
        drawHeadphoneMotionCard(ctx, cardW, cardH, t, pickPhoto(0), layers);
        break;
      case 2:
        drawAlvaPosterCard(ctx, cardW, cardH, copy.posterVerticalWord, layers);
        break;
      case 3:
        drawGalleryLifestyleCard(ctx, cardW, cardH, t, pickPhoto(1), layers);
        break;
      case 4:
        drawCambridgeBlurCard(ctx, cardW, cardH, t, copy.brandWordmark, pickPhoto(2), layers);
        break;
      case 5:
        drawEdgeAAmpCard(ctx, cardW, cardH, copy, layers);
        break;
      case 6:
        drawDarkQuoteCard(ctx, cardW, cardH, copy.quote2, copy.darkCardHex, layers);
        break;
      case 7:
        drawCreamPortraitCard(ctx, cardW, cardH, t, pickPhoto(3), layers);
        break;
      case 8:
        drawMkiiCard(ctx, cardW, cardH, copy, layers);
        break;
      case 9:
        drawChassisMacroCard(ctx, cardW, cardH, t, pickPhoto(4), layers);
        break;
      case 10:
      default:
        drawAlvaTopDownCard(ctx, cardW, cardH, t, copy, layers);
        break;
    }

    ctx.restore();
  }
}
