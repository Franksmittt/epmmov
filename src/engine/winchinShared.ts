import { AspectMode } from './timeline';
import { WINCHIN_COLORS, WINCHIN_LOGO_URL } from './winchinTimeline';

// =============================================================================
// OFFICIAL WINCH-IN STEEL BADGE LOGO PRELOADER
// =============================================================================
let cachedWinchInLogo: HTMLImageElement | null = null;
let logoLoadStarted = false;

export function ensureWinchInLogoLoaded(): HTMLImageElement | null {
  if (!logoLoadStarted && typeof Image !== 'undefined') {
    logoLoadStarted = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedWinchInLogo = img;
    };
    img.src = WINCHIN_LOGO_URL;
  }
  return cachedWinchInLogo;
}

// =============================================================================
// REUSABLE EASING & MOTION PRIMITIVES (FROM SKYSCANNER / AUTOSTORE / DODGE)
// =============================================================================
export function wiClamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function wiNorm(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return wiClamp((t - start) / (end - start), 0, 1);
}

/** Exact Skyscanner Emphasised Easing cubic-bezier(0.38, 0.00, 0.04, 1.00) via Newton-Raphson */
export function wiEmphasised(u: number): number {
  const x = wiClamp(u);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const x1 = 0.38;
  const x2 = 0.04;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const mt = 1 - t;
    const cx = 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t;
    const dx = 3 * mt * mt * x1 + 6 * mt * t * (x2 - x1) + 3 * t * t * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    t = wiClamp(t - (cx - x) / dx);
  }
  const mt = 1 - t;
  return 3 * mt * t * t * 1.0 + t * t * t;
}

/** AutoStore Fluid Mechanical cubic-bezier(0.22, 1, 0.36, 1) */
export function wiFluidOut(u: number): number {
  const x = wiClamp(u);
  return 1 - Math.pow(1 - x, 3.6);
}

export function wiEaseInOutExpo(u: number): number {
  const x = wiClamp(u);
  if (x === 0) return 0;
  if (x === 1) return 1;
  return x < 0.5 ? Math.pow(2, 16 * x - 8) / 2 : (2 - Math.pow(2, -16 * x + 8)) / 2;
}

export function wiSpringPop(u: number): number {
  const x = wiClamp(u);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.exp(-7.5 * x) * Math.cos(x * Math.PI * 2.1);
}

/**
 * Sets up a clean 720×1280 logical 9:16 stage (centering nicely with dark studio flanks in 16:9).
 */
export function beginWinchInStage(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  aspectMode: AspectMode
): void {
  const W = 720;
  const H = 1280;
  ctx.save();

  if (aspectMode === '16:9' || canvasW / canvasH > W / H + 0.05) {
    ctx.fillStyle = '#070709';
    ctx.fillRect(0, 0, canvasW, canvasH);
    const scale = canvasH / H;
    const drawW = W * scale;
    const ox = (canvasW - drawW) * 0.5;

    const glow = ctx.createRadialGradient(
      canvasW * 0.5,
      canvasH * 0.5,
      drawW * 0.2,
      canvasW * 0.5,
      canvasH * 0.5,
      canvasW * 0.52
    );
    glow.addColorStop(0, 'rgba(245, 230, 0, 0.08)');
    glow.addColorStop(1, 'rgba(7, 7, 9, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvasW, canvasH);

    ctx.beginPath();
    ctx.rect(ox, 0, drawW, canvasH);
    ctx.clip();
    ctx.translate(ox, 0);
    ctx.scale(scale, scale);
  } else {
    const scale = Math.max(canvasW / W, canvasH / H);
    const ox = (canvasW - W * scale) * 0.5;
    const oy = (canvasH - H * scale) * 0.5;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
  }
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/** Draws an uploaded user image neatly fitted (contain) inside a studio frame */
export function drawUploadedProductContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  roundRadius = 0
): void {
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  const x = cx - w * 0.5;
  const y = cy - h * 0.5;
  ctx.save();
  if (roundRadius > 0) {
    drawRoundedRect(ctx, x, y, w, h, roundRadius);
    ctx.clip();
  }
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

/** Draws an uploaded user image cover-cropped cleanly into a target rect */
export function drawUploadedPhotoCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
  panX = 0,
  panY = 0
): void {
  const targetAspect = w / Math.max(1, h);
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  let dw = w * zoom;
  let dh = h * zoom;
  if (imgAspect > targetAspect) {
    dh = h * zoom;
    dw = dh * imgAspect;
  } else {
    dw = w * zoom;
    dh = dw / imgAspect;
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) * 0.5 + panX, y + (h - dh) * 0.5 + panY, dw, dh);
  ctx.restore();
}

// =============================================================================
// SHARED SIGNATURE TRANSITIONS (PROJECTS 06 & 07)
// =============================================================================

/** Project 07: 180° Motion-Blurred Barbell Propeller Wipe */
export function drawBarbellPropellerWipe(
  ctx: CanvasRenderingContext2D,
  progress: number,
  color = WINCHIN_COLORS.safetyYellow
): void {
  if (progress <= 0.002 || progress >= 0.998) return;
  const p = wiEmphasised(progress);
  const angle = -Math.PI * 0.5 + p * Math.PI;
  const cx = 360;
  const cy = 640;
  const halfLen = 780;
  const ballR = 44;

  ctx.save();
  // 5-tap directional rotational motion blur trails
  for (let tap = 4; tap >= 0; tap--) {
    const trailAng = angle - tap * 0.045 * Math.sin(p * Math.PI);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(trailAng);
    ctx.globalAlpha = tap === 0 ? 1 : 0.14 * (5 - tap) * 0.25;
    ctx.strokeStyle = color;
    ctx.lineWidth = tap === 0 ? 14 : 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-halfLen, 0);
    ctx.lineTo(halfLen, 0);
    ctx.stroke();

    // End barbell weights
    ctx.fillStyle = tap === 0 ? WINCHIN_COLORS.crimson : color;
    ctx.beginPath();
    ctx.arc(-280, 0, ballR * (1 - Math.abs(p - 0.5) * 0.5), 0, Math.PI * 2);
    ctx.arc(280, 0, ballR * (1 - Math.abs(p - 0.5) * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Project 06: 10-Bar Yellow & Crimson Accordion Spectrum Wipe */
export function drawTenBarSpectrumWipe(
  ctx: CanvasRenderingContext2D,
  progress: number,
  bgColor = WINCHIN_COLORS.matteBlack
): void {
  if (progress <= 0.002 || progress >= 0.998) return;
  const bars = 10;
  const barW = 720 / bars;

  ctx.save();
  for (let i = 0; i < bars; i++) {
    const distFromCenter = Math.abs(i - 4.5) / 4.5;
    const localStart = distFromCenter * 0.24;
    const u = wiNorm(progress, localStart, localStart + 0.76);
    if (u <= 0) continue;

    // Expand up from center then snap into matteBlack
    const grow = wiEmphasised(wiNorm(u, 0, 0.58));
    const settle = wiEmphasised(wiNorm(u, 0.48, 1.0));
    const h = 1280 * grow;
    const y = (1280 - h) * 0.5;

    const paletteColor =
      i % 3 === 0
        ? WINCHIN_COLORS.safetyYellow
        : i % 3 === 1
        ? WINCHIN_COLORS.crimson
        : '#1E2026';

    ctx.fillStyle = settle > 0.55 ? bgColor : paletteColor;
    drawRoundedRect(ctx, i * barW - 1, y, barW + 2, h, (1 - grow) * 32);
    ctx.fill();
  }
  ctx.restore();
}

/** Official Winch-In / MCC / Runva Steel Badge Endcard Lockup (Shared Across All 3 Ads) */
export function drawWinchInBadgeEndcard(
  ctx: CanvasRenderingContext2D,
  localT: number,
  options: {
    kicker: string;
    headline: string;
    subline: string;
    ctaText: string;
    accentColor?: string;
  }
): void {
  const logo = ensureWinchInLogoLoaded();
  const enter = wiEmphasised(wiNorm(localT, 0, 0.55));
  const ctaEnter = wiEmphasised(wiNorm(localT, 0.35, 0.85));
  const sheenP = wiNorm(localT, 0.65, 1.55);

  ctx.save();
  ctx.fillStyle = WINCHIN_COLORS.matteBlack;
  ctx.fillRect(0, 0, 720, 1280);

  // Subtle architectural studio radial backlight behind badge
  const halo = ctx.createRadialGradient(360, 520, 40, 360, 520, 440);
  halo.addColorStop(0, 'rgba(245, 230, 0, 0.16)');
  halo.addColorStop(0.55, 'rgba(217, 30, 36, 0.08)');
  halo.addColorStop(1, 'rgba(10, 10, 12, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 720, 1280);

  // Subtle top & bottom hazard hairline bars
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  ctx.fillRect(0, 0, 720 * enter, 8);
  ctx.fillStyle = WINCHIN_COLORS.crimson;
  ctx.fillRect(720 * (1 - enter), 1272, 720 * enter, 8);

  // Top kicker
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  ctx.font = '700 22px "Archivo", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(options.kicker.toUpperCase(), 360, 290 + (1 - enter) * 18);
  ctx.restore();

  // Official Winch-In Steel Badge PNG
  const badgeScale = 0.86 + enter * 0.14;
  ctx.save();
  ctx.translate(360, 490);
  ctx.scale(badgeScale, badgeScale);
  ctx.globalAlpha = enter;

  if (logo && logo.complete && logo.naturalWidth > 0) {
    const bw = 540;
    const bh = bw * (logo.naturalHeight / Math.max(1, logo.naturalWidth));
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 18;
    ctx.drawImage(logo, -bw * 0.5, -bh * 0.5, bw, bh);
    ctx.shadowColor = 'transparent';

    // Specular metallic sheen sweep across the steel badge
    if (sheenP > 0 && sheenP < 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-bw * 0.5, -bh * 0.5, bw, bh);
      ctx.clip();
      const sx = -bw * 0.8 + sheenP * (bw * 1.6);
      const grad = ctx.createLinearGradient(sx - 60, -bh * 0.5, sx + 60, bh * 0.5);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.28)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
      ctx.restore();
    }
  } else {
    // Crisp fallback steel plaque while PNG decodes
    drawRoundedRect(ctx, -260, -110, 520, 220, 20);
    ctx.fillStyle = '#0A0A0C';
    ctx.fill();
    ctx.strokeStyle = WINCHIN_COLORS.brushedSilver;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
    ctx.font = '800 76px "Archivo", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WINCH-IN', 0, 24);
  }
  ctx.restore();

  // Headline + subline
  ctx.save();
  ctx.globalAlpha = ctaEnter;
  ctx.textAlign = 'center';
  ctx.fillStyle = WINCHIN_COLORS.pureWhite;
  ctx.font = '800 42px "Archivo", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(options.headline.toUpperCase(), 360, 745 + (1 - ctaEnter) * 22);

  ctx.fillStyle = '#A1A6B0';
  ctx.font = '500 23px "DM Sans", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(options.subline, 360, 792 + (1 - ctaEnter) * 22);

  // High-contrast CTA button
  const btnW = 540;
  const btnH = 78;
  const btnX = 360 - btnW * 0.5;
  const btnY = 868 + (1 - ctaEnter) * 28;
  drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 12);
  ctx.fillStyle = options.accentColor ?? WINCHIN_COLORS.safetyYellow;
  ctx.fill();

  ctx.fillStyle = WINCHIN_COLORS.matteBlack;
  ctx.font = '800 25px "Archivo", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(options.ctaText.toUpperCase(), 360, btnY + 48);

  // Alrode address & URL trust footer
  ctx.fillStyle = '#737882';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('4 COMBRINCK ST, ALRODE  ·  WINCH-IN.CO.ZA', 360, 1020);
  ctx.fillStyle = '#525760';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('WHATSAPP: +27 82 375 6051  ·  NATIONWIDE FITMENT', 360, 1052);
  ctx.restore();

  ctx.restore();
}

// =============================================================================
// PROCEDURAL STUDIO 4X4 PRODUCT ILLUSTRATORS (SHARP OUT-OF-THE-BOX VISUALS)
// =============================================================================

/**
 * Architectural studio-lit MCC 4x4 Post-Type Triple-Hoop Steel Bullbar
 * with sand-black powder coat, glowing LED fog/DRL pods, winch fairlead slot,
 * red recovery points & 3-piece under-protection bash plates.
 */
export function drawMccBullbarStudio(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  lightPulse = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft studio ground shadow
  const sh = ctx.createRadialGradient(0, 125, 20, 0, 125, 255);
  sh.addColorStop(0, 'rgba(0,0,0,0.42)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 128, 250, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3-piece under-protection steel bash plates
  const plateGrad = ctx.createLinearGradient(0, 58, 0, 122);
  plateGrad.addColorStop(0, '#363A42');
  plateGrad.addColorStop(1, '#1B1E24');
  ctx.fillStyle = plateGrad;
  ctx.beginPath();
  ctx.moveTo(-165, 62);
  ctx.lineTo(165, 62);
  ctx.lineTo(140, 118);
  ctx.lineTo(-140, 118);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#525864';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Bash plate ventilation louvers
  ctx.fillStyle = '#0D0E12';
  for (let i = -2; i <= 2; i++) {
    drawRoundedRect(ctx, i * 44 - 14, 78, 28, 8, 3);
    ctx.fill();
    drawRoundedRect(ctx, i * 44 - 14, 94, 28, 8, 3);
    ctx.fill();
  }

  // Triple steel hoops (outer headlight loops + thick center 76mm A-frame post loop)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Left & right headlight hoops
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = '#1B1E23';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(dir * 96, -12);
    ctx.lineTo(dir * 116, -78);
    ctx.quadraticCurveTo(dir * 124, -92, dir * 145, -92);
    ctx.lineTo(dir * 222, -84);
    ctx.quadraticCurveTo(dir * 246, -80, dir * 248, -56);
    ctx.lineTo(dir * 252, 8);
    ctx.stroke();

    // Brushed metallic upper rim highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(dir * 124, -88);
    ctx.lineTo(dir * 224, -81);
    ctx.stroke();
  }

  // Center heavy 76mm Post-Type hoop
  ctx.strokeStyle = '#16181D';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(-102, -4);
  ctx.lineTo(-88, -112);
  ctx.quadraticCurveTo(-84, -128, -64, -128);
  ctx.lineTo(64, -128);
  ctx.quadraticCurveTo(84, -128, 88, -112);
  ctx.lineTo(102, -4);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.26)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-68, -124);
  ctx.lineTo(68, -124);
  ctx.stroke();

  // Twin vertical polyurethane overriders
  for (const ox of [-92, 92]) {
    const ovGrad = ctx.createLinearGradient(ox - 14, -70, ox + 14, 65);
    ovGrad.addColorStop(0, '#2A2D35');
    ovGrad.addColorStop(0.5, '#13151A');
    ovGrad.addColorStop(1, '#23262E');
    ctx.fillStyle = ovGrad;
    drawRoundedRect(ctx, ox - 14, -66, 28, 134, 6);
    ctx.fill();
    ctx.strokeStyle = '#434854';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Main 3mm CNC-folded steel bumper wing body
  const bodyGrad = ctx.createLinearGradient(0, -18, 0, 74);
  bodyGrad.addColorStop(0, '#2F333C');
  bodyGrad.addColorStop(0.35, '#1B1D23');
  bodyGrad.addColorStop(1, '#101216');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-266, -12);
  ctx.lineTo(266, -12);
  ctx.lineTo(274, 34);
  ctx.lineTo(234, 66);
  ctx.lineTo(-234, 66);
  ctx.lineTo(-274, 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4B505D';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Upper crisp bevel crease line
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-260, -8);
  ctx.lineTo(260, -8);
  ctx.stroke();

  // Center 12,000 lb Winch Cradle recess + Hawse Fairlead slot
  drawRoundedRect(ctx, -74, 4, 148, 44, 6);
  ctx.fillStyle = '#090A0D';
  ctx.fill();
  ctx.strokeStyle = '#383C46';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Silver aluminium hawse fairlead + yellow synthetic hook accent
  drawRoundedRect(ctx, -46, 16, 92, 20, 5);
  ctx.fillStyle = '#B8BEC6';
  ctx.fill();
  drawRoundedRect(ctx, -32, 22, 64, 8, 3);
  ctx.fillStyle = '#0D0E12';
  ctx.fill();
  // Red MCC centre badge micro-tag
  drawRoundedRect(ctx, -22, -6, 44, 11, 2);
  ctx.fillStyle = WINCHIN_COLORS.crimson;
  ctx.fill();

  // Twin crimson high-lift recovery points
  for (const rx of [-128, 128]) {
    drawRoundedRect(ctx, rx - 10, 48, 20, 26, 5);
    ctx.fillStyle = WINCHIN_COLORS.crimson;
    ctx.fill();
    ctx.fillStyle = '#121316';
    ctx.beginPath();
    ctx.arc(rx, 62, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Included Bumper LED Fog + DRL Indicator Light Pods (Left & Right)
  for (const dir of [-1, 1]) {
    const lx = dir * 192;
    drawRoundedRect(ctx, lx - 38, 4, 76, 36, 7);
    ctx.fillStyle = '#0B0C10';
    ctx.fill();
    ctx.strokeStyle = '#484D59';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glowing warm-white LED fog lens
    const fogX = lx - dir * 16;
    const fogHalo = ctx.createRadialGradient(fogX, 22, 2, fogX, 22, 24);
    fogHalo.addColorStop(0, `rgba(255, 252, 232, ${0.95 * lightPulse})`);
    fogHalo.addColorStop(0.45, `rgba(245, 230, 0, ${0.42 * lightPulse})`);
    fogHalo.addColorStop(1, 'rgba(245, 230, 0, 0)');
    ctx.fillStyle = fogHalo;
    ctx.beginPath();
    ctx.arc(fogX, 22, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFCE8';
    ctx.beginPath();
    ctx.arc(fogX, 22, 10, 0, Math.PI * 2);
    ctx.fill();

    // Amber DRL / indicator strip
    const drlX = lx + dir * 14;
    ctx.fillStyle = `rgba(255, 178, 24, ${0.92 * lightPulse})`;
    drawRoundedRect(ctx, drlX - 14, 15, 28, 14, 4);
    ctx.fill();
  }

  // Twin 9" W-Spotties mounted on center bar
  for (const sx of [-42, 42]) {
    ctx.fillStyle = '#15171C';
    ctx.beginPath();
    ctx.arc(sx, -42, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5B616E';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const sGlow = ctx.createRadialGradient(sx, -42, 4, sx, -42, 34);
    sGlow.addColorStop(0, `rgba(255, 255, 244, ${0.9 * lightPulse})`);
    sGlow.addColorStop(0.6, `rgba(245, 230, 0, ${0.22 * lightPulse})`);
    sGlow.addColorStop(1, 'rgba(245, 230, 0, 0)');
    ctx.fillStyle = sGlow;
    ctx.beginPath();
    ctx.arc(sx, -42, 34, 0, Math.PI * 2);
    ctx.fill();

    // White DRL ring inside spotty
    ctx.strokeStyle = '#FFFCE0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, -42, 20, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Studio-lit Runva Adventure Series 11XPS IP67 Synthetic Winch
 * featuring heavy cast motor housing, wound synthetic rope drum, 3-stage gearbox,
 * crimson free-spool clutch lever, and red heavy-duty recovery hook.
 */
export function drawRunvaWinchStudio(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  drumSpin = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Ground shadow
  const sh = ctx.createRadialGradient(0, 108, 24, 0, 108, 230);
  sh.addColorStop(0, 'rgba(0,0,0,0.48)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 110, 225, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top IP67 Control Solenoid Box
  const boxGrad = ctx.createLinearGradient(-72, -120, 72, -55);
  boxGrad.addColorStop(0, '#2B2E36');
  boxGrad.addColorStop(1, '#121418');
  ctx.fillStyle = boxGrad;
  drawRoundedRect(ctx, -78, -118, 156, 62, 12);
  ctx.fill();
  ctx.strokeStyle = '#4B505C';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Red Runva nameplate on control box
  drawRoundedRect(ctx, -56, -102, 112, 28, 5);
  ctx.fillStyle = WINCHIN_COLORS.crimson;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 17px "Archivo", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RUNVA 11XPS', 0, -82);

  // Left IP67 Electric Motor Cylinder
  const motGrad = ctx.createLinearGradient(0, -56, 0, 74);
  motGrad.addColorStop(0, '#3D424D');
  motGrad.addColorStop(0.28, '#23262E');
  motGrad.addColorStop(0.75, '#111317');
  motGrad.addColorStop(1, '#262A33');
  ctx.fillStyle = motGrad;
  drawRoundedRect(ctx, -238, -52, 122, 122, 18);
  ctx.fill();
  ctx.strokeStyle = '#545A68';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cooling ribs on motor casing
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2.5;
  for (let ry = -34; ry <= 54; ry += 14) {
    ctx.beginPath();
    ctx.moveTo(-228, ry);
    ctx.lineTo(-128, ry);
    ctx.stroke();
  }

  // IP67 waterproof seal yellow band on motor
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  ctx.fillRect(-132, -50, 9, 118);

  // Right 3-Stage Planetary Gearbox Housing
  ctx.fillStyle = motGrad;
  drawRoundedRect(ctx, 116, -52, 122, 122, 18);
  ctx.fill();
  ctx.strokeStyle = '#545A68';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crimson T-Handle Free-Spool Clutch Lever on top right
  ctx.fillStyle = WINCHIN_COLORS.crimson;
  drawRoundedRect(ctx, 148, -82, 58, 18, 6);
  ctx.fill();
  drawRoundedRect(ctx, 170, -66, 14, 18, 3);
  ctx.fill();

  // Tie-bars connecting left & right stanchions
  const barGrad = ctx.createLinearGradient(0, -64, 0, -48);
  barGrad.addColorStop(0, '#C6CBD2');
  barGrad.addColorStop(1, '#585D66');
  ctx.fillStyle = barGrad;
  ctx.fillRect(-118, -58, 236, 12);
  ctx.fillRect(-118, 58, 236, 12);

  // Center Synthetic Rope Drum (braided warm-grey / hi-vis synthetic coils)
  const drumW = 204;
  const drumX = -drumW * 0.5;
  ctx.save();
  drawRoundedRect(ctx, drumX, -42, drumW, 98, 6);
  ctx.clip();

  const ropeGrad = ctx.createLinearGradient(0, -42, 0, 56);
  ropeGrad.addColorStop(0, '#4E5663');
  ropeGrad.addColorStop(0.25, '#8A94A3');
  ropeGrad.addColorStop(0.65, '#383E48');
  ropeGrad.addColorStop(1, '#1E2228');
  ctx.fillStyle = ropeGrad;
  ctx.fillRect(drumX, -42, drumW, 98);

  // Individual wound synthetic rope coils
  const coilCount = 15;
  const coilW = drumW / coilCount;
  for (let i = 0; i < coilCount; i++) {
    const cxCoil = drumX + i * coilW;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(15,18,22,0.58)' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cxCoil, -44);
    ctx.lineTo(cxCoil + 4, 58);
    ctx.stroke();

    // Subtle braid diamond weave shimmer moving with drumSpin
    const vy = -34 + (((i * 19 + drumSpin * 90) % 80) + 80) % 80;
    ctx.fillStyle = 'rgba(245, 230, 0, 0.25)';
    ctx.fillRect(cxCoil + 2, vy, coilW - 4, 4);
  }
  ctx.restore();

  // Drum side steel flanges
  for (const fx of [-114, 102]) {
    ctx.fillStyle = '#20232B';
    drawRoundedRect(ctx, fx, -52, 12, 120, 4);
    ctx.fill();
    ctx.strokeStyle = '#606675';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Heavy mounting feet
  ctx.fillStyle = '#181A20';
  drawRoundedRect(ctx, -206, 68, 96, 18, 4);
  ctx.fill();
  drawRoundedRect(ctx, 110, 68, 96, 18, 4);
  ctx.fill();

  // Front Red Clevis Recovery Hook + Yellow Strap Tag
  ctx.save();
  ctx.translate(0, 68);
  ctx.strokeStyle = WINCHIN_COLORS.crimson;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 18, 22, -Math.PI * 0.45, Math.PI * 1.15);
  ctx.stroke();
  // Safety yellow pull-strap ribbon
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  drawRoundedRect(ctx, 18, 12, 48, 14, 4);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Animated Wild Land Desert Cruiser 140 Hard-Shell Gas-Strut Rooftop Tent
 * (openProgress 0 -> 1 pops the aluminium roof shell open smoothly on twin gas struts!)
 */
export function drawWildLandRttStudio(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  openProgress: number,
  scale = 1
): void {
  const open = wiEmphasised(openProgress);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft studio shadow
  const sh = ctx.createRadialGradient(0, 120, 20, 0, 120, 240);
  sh.addColorStop(0, 'rgba(0,0,0,0.45)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 122, 235, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  const liftH = 155 * open;
  const baseY = 58;
  const roofY = baseY - 22 - liftH;

  // Rip-stop poly-cotton dark olive/charcoal tent walls
  if (open > 0.04) {
    const wallGrad = ctx.createLinearGradient(0, roofY, 0, baseY);
    wallGrad.addColorStop(0, '#4E5448');
    wallGrad.addColorStop(1, '#31362D');
    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    ctx.moveTo(-188, baseY);
    ctx.lineTo(-172, roofY + 10);
    ctx.lineTo(172, roofY + 10);
    ctx.lineTo(188, baseY);
    ctx.closePath();
    ctx.fill();

    // Panoramic mesh window with warm amber interior camp LED glow!
    const winH = Math.max(12, liftH * 0.56);
    const winY = roofY + 28 + (liftH - winH) * 0.35;
    const warm = ctx.createLinearGradient(0, winY, 0, winY + winH);
    warm.addColorStop(0, '#FFE48C');
    warm.addColorStop(1, '#E89B2E');
    ctx.fillStyle = warm;
    drawRoundedRect(ctx, -108, winY, 216, winH, 10);
    ctx.fill();

    // Crisp mosquito-mesh window frame & zipper split
    ctx.strokeStyle = '#1E211C';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, winY);
    ctx.lineTo(0, winY + winH);
    ctx.stroke();

    // Twin chrome gas struts inside corners
    ctx.strokeStyle = '#D2D6DC';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-178, baseY - 4);
    ctx.lineTo(-162, roofY + 14);
    ctx.moveTo(178, baseY - 4);
    ctx.lineTo(162, roofY + 14);
    ctx.stroke();
  }

  // Lower aluminium deck base
  const deckGrad = ctx.createLinearGradient(0, baseY, 0, baseY + 24);
  deckGrad.addColorStop(0, '#383C44');
  deckGrad.addColorStop(1, '#14161A');
  ctx.fillStyle = deckGrad;
  drawRoundedRect(ctx, -206, baseY, 412, 24, 6);
  ctx.fill();
  ctx.strokeStyle = '#5A606D';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Upper aerodynamic aluminium hard-shell lid
  const lidGrad = ctx.createLinearGradient(0, roofY - 12, 0, roofY + 16);
  lidGrad.addColorStop(0, '#464B55');
  lidGrad.addColorStop(0.5, '#22252C');
  lidGrad.addColorStop(1, '#121418');
  ctx.fillStyle = lidGrad;
  ctx.beginPath();
  ctx.moveTo(-210, roofY + 16);
  ctx.lineTo(-190, roofY - 10);
  ctx.lineTo(190, roofY - 10);
  ctx.lineTo(210, roofY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6A7180';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Safety-yellow Wild Land accent badge on lid side
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  drawRoundedRect(ctx, -38, roofY - 1, 76, 8, 3);
  ctx.fill();

  // Telescopic alloy ladder angling down right side
  if (open > 0.25) {
    const ladAlpha = wiNorm(open, 0.25, 0.75);
    ctx.save();
    ctx.globalAlpha = ladAlpha;
    ctx.strokeStyle = '#C4C9D2';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, baseY + 20);
    ctx.lineTo(96, baseY + 128);
    ctx.moveTo(118, baseY + 20);
    ctx.lineTo(150, baseY + 128);
    ctx.stroke();
    ctx.lineWidth = 3.5;
    for (let r = 1; r <= 4; r++) {
      const f = r / 5;
      ctx.beginPath();
      ctx.moveTo(64 + f * 32, baseY + 20 + f * 108);
      ctx.lineTo(118 + f * 32, baseY + 20 + f * 108);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Studio-lit Flex KID75 Dual-Zone Bluetooth Camping Fridge-Freezer
 * with live glowing -20°C / +4°C digital display!
 */
export function drawFlexFridgeStudio(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  coolProgress: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Ground shadow
  const sh = ctx.createRadialGradient(0, 118, 20, 0, 118, 220);
  sh.addColorStop(0, 'rgba(0,0,0,0.45)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 120, 210, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rugged dark metallic fridge body
  const bodyGrad = ctx.createLinearGradient(-185, -80, 185, 105);
  bodyGrad.addColorStop(0, '#343942');
  bodyGrad.addColorStop(0.5, '#1D2027');
  bodyGrad.addColorStop(1, '#121419');
  ctx.fillStyle = bodyGrad;
  drawRoundedRect(ctx, -185, -76, 370, 182, 16);
  ctx.fill();
  ctx.strokeStyle = '#535A68';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Split dual-zone lids (47.4L + 28.6L)
  ctx.fillStyle = '#252932';
  drawRoundedRect(ctx, -176, -94, 210, 26, 8);
  ctx.fill();
  ctx.strokeStyle = '#606878';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, 42, -94, 134, 26, 8);
  ctx.fill();
  ctx.stroke();

  // Heavy side carry handles
  ctx.strokeStyle = '#9EA5B2';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-188, -42);
  ctx.lineTo(-204, -36);
  ctx.lineTo(-204, 10);
  ctx.lineTo(-188, 16);
  ctx.moveTo(188, -42);
  ctx.lineTo(204, -36);
  ctx.lineTo(204, 10);
  ctx.lineTo(188, 16);
  ctx.stroke();

  // Compressor vent grille on right
  ctx.fillStyle = '#0D0E12';
  for (let i = 0; i < 5; i++) {
    drawRoundedRect(ctx, 72, -32 + i * 18, 86, 9, 4);
    ctx.fill();
  }

  // Digital Bluetooth Dual-Zone Control Panel (left face)
  drawRoundedRect(ctx, -148, -42, 188, 92, 10);
  ctx.fillStyle = '#08090C';
  ctx.fill();
  ctx.strokeStyle = WINCHIN_COLORS.ip67Cyan;
  ctx.lineWidth = 2;
  ctx.stroke();

  const tempLeft = Math.round(18 - 38 * wiEmphasised(coolProgress)); // rolls +18°C -> -20°C
  const tempRight = Math.round(18 - 14 * wiEmphasised(coolProgress)); // rolls +18°C -> +4°C

  ctx.textAlign = 'center';
  ctx.fillStyle = WINCHIN_COLORS.ip67Cyan;
  ctx.font = '800 32px "JetBrains Mono", monospace';
  ctx.fillText(`${tempLeft}°C`, -98, 8);
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  ctx.fillText(`+${tempRight}°C`, -8, 8);

  ctx.fillStyle = '#8F96A3';
  ctx.font = '600 12px "Archivo", sans-serif';
  ctx.fillText('FREEZER', -98, 32);
  ctx.fillText('FRIDGE · BT', -8, 32);

  // Bottom Flex stripe accent
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  ctx.fillRect(-165, 86, 330, 5);

  ctx.restore();
}

/**
 * Clean studio-lit Predator Flat Roof Rack (modular aluminium deck)
 */
export function drawPredatorRackStudio(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Ground shadow
  const sh = ctx.createRadialGradient(0, 92, 20, 0, 92, 235);
  sh.addColorStop(0, 'rgba(0,0,0,0.42)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 94, 230, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Isometric perspective flat roof rack slats
  ctx.save();
  ctx.transform(1, -0.14, -0.32, 0.85, 0, 0);

  // Outer extruded perimeter rail
  drawRoundedRect(ctx, -210, -86, 420, 172, 12);
  ctx.fillStyle = '#181A20';
  ctx.fill();
  ctx.strokeStyle = '#5B6270';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Cross slats with T-slot channels
  for (let x = -170; x <= 170; x += 48) {
    ctx.fillStyle = '#2B2F38';
    ctx.fillRect(x - 13, -78, 26, 156);
    ctx.fillStyle = '#0D0E12';
    ctx.fillRect(x - 2, -74, 4, 148);
  }

  // Front wind deflector strip + yellow Winch-In accent badge
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  drawRoundedRect(ctx, -214, -36, 12, 72, 4);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

/**
 * High-impact Hero Overland 4x4 Bakkie (3/4 front studio angle on wet dark concrete)
 * outfitted with MCC Bullbar, amber DRLs, snorkel, Predator Rack & Wild Land RTT.
 * Used in Project 12 Finale when no custom bakkie photo is uploaded!
 */
export function drawOverlandBakkieHero(
  ctx: CanvasRenderingContext2D,
  heroY: number,
  lightPulse = 1
): void {
  ctx.save();
  ctx.translate(0, heroY);

  // Reflective Wet Concrete Studio Floor (y = 148..640)
  const floorGrad = ctx.createLinearGradient(0, 148, 0, 640);
  floorGrad.addColorStop(0, '#5A5D62');
  floorGrad.addColorStop(0.22, '#404349');
  floorGrad.addColorStop(0.55, '#686C73');
  floorGrad.addColorStop(1, '#3E4147');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 148, 720, 500);

  // Subtle wet floor light puddle sheen & under-chassis dark reflection
  const puddle = ctx.createRadialGradient(420, 390, 20, 420, 390, 260);
  puddle.addColorStop(0, 'rgba(235, 238, 244, 0.24)');
  puddle.addColorStop(1, 'rgba(235, 238, 244, 0)');
  ctx.fillStyle = puddle;
  ctx.fillRect(0, 148, 720, 500);

  const shadow = ctx.createRadialGradient(356, 286, 40, 356, 286, 330);
  shadow.addColorStop(0, 'rgba(8, 10, 12, 0.85)');
  shadow.addColorStop(0.65, 'rgba(12, 14, 18, 0.36)');
  shadow.addColorStop(1, 'rgba(12, 14, 18, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(356, 290, 340, 58, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rear & Front Tires (heavy mud-terrain 33" tread)
  const drawWheel = (wx: number, wy: number, rx: number, ry: number) => {
    ctx.fillStyle = '#0D0E11';
    ctx.beginPath();
    ctx.ellipse(wx, wy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2B2E35';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Matte gunmetal 6-spoke alloy rim
    ctx.fillStyle = '#3B404A';
    ctx.beginPath();
    ctx.ellipse(wx + 3, wy, rx * 0.56, ry * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#181A20';
    ctx.beginPath();
    ctx.ellipse(wx + 4, wy, rx * 0.26, ry * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  drawWheel(122, 236, 44, 62);
  drawWheel(560, 260, 48, 56);
  drawWheel(302, 258, 56, 76);

  // Dark Charcoal 79-Series / Hilux Overland Body Silhouette
  // Semi-transparent cabin glass cutout lets the rising 61° yellow sun shine through!
  const bodyGrad = ctx.createLinearGradient(0, 30, 0, 250);
  bodyGrad.addColorStop(0, '#363C42');
  bodyGrad.addColorStop(0.45, '#202428');
  bodyGrad.addColorStop(1, '#101215');

  // Roof + Wild Land RTT low-profile shell on top
  ctx.fillStyle = '#1A1D22';
  ctx.beginPath();
  ctx.moveTo(126, 36);
  ctx.lineTo(392, 36);
  ctx.lineTo(408, 58);
  ctx.lineTo(112, 58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#555B66';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Safety-yellow accent stripe on roof rack
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  ctx.fillRect(142, 46, 86, 5);

  // Cabin pillars (leaving semi-transparent glass so yellow sun shows behind!)
  ctx.fillStyle = '#1C2026';
  // Rear canopy / C-pillar
  ctx.beginPath();
  ctx.moveTo(64, 128);
  ctx.lineTo(118, 56);
  ctx.lineTo(246, 56);
  ctx.lineTo(240, 128);
  ctx.closePath();
  ctx.fill();

  // Semi-transparent cabin side window & windshield tint (alpha = 0.28 so sun shines cleanly through!)
  ctx.fillStyle = 'rgba(20, 28, 34, 0.30)';
  ctx.beginPath();
  ctx.moveTo(246, 58);
  ctx.lineTo(390, 58);
  ctx.lineTo(438, 122);
  ctx.lineTo(242, 124);
  ctx.closePath();
  ctx.fill();

  // A-pillar + B-pillar + roof rail frames
  ctx.strokeStyle = '#252A30';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(244, 58);
  ctx.lineTo(392, 58);
  ctx.lineTo(440, 124);
  ctx.moveTo(314, 58);
  ctx.lineTo(318, 124);
  ctx.stroke();

  // Lower sculpted bakkie body, bonnet & flared wheel arches
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(46, 134);
  ctx.lineTo(66, 122);
  ctx.lineTo(444, 118);
  ctx.lineTo(656, 138);
  ctx.lineTo(676, 174);
  ctx.lineTo(668, 226);
  ctx.lineTo(366, 246);
  ctx.lineTo(244, 246);
  ctx.lineTo(160, 224);
  ctx.lineTo(54, 206);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4B525E';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crisp metallic shoulder highlight along doors & hood
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(74, 138);
  ctx.lineTo(440, 132);
  ctx.lineTo(648, 148);
  ctx.stroke();

  // Fitted MCC Post-Type Bullbar across front nose (x=420..688, y=145..245)
  ctx.save();
  ctx.translate(556, 198);
  ctx.scale(0.48, 0.48);
  drawMccBullbarStudio(ctx, 0, 0, 1, lightPulse);
  ctx.restore();

  // Glowing LED headlights
  for (const hx of [468, 636]) {
    const hGlow = ctx.createRadialGradient(hx, 166, 2, hx, 166, 24);
    hGlow.addColorStop(0, `rgba(255, 252, 232, ${0.95 * lightPulse})`);
    hGlow.addColorStop(0.5, `rgba(245, 230, 0, ${0.32 * lightPulse})`);
    hGlow.addColorStop(1, 'rgba(245, 230, 0, 0)');
    ctx.fillStyle = hGlow;
    ctx.beginPath();
    ctx.arc(hx, 166, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Re-stroke front wheel arch lip cleanly over fender
  drawWheel(302, 258, 56, 76);

  ctx.restore();
}

/**
 * Side-Profile Kitted Overland Bakkie (for tire-anchored top header pop-up in Project 12)
 * Anchor point at (0, 0) = center of tire ground contact line!
 */
export function drawOverlandBakkieProfile(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  // Soft ground shadow
  const sh = ctx.createRadialGradient(0, 2, 16, 0, 2, 176);
  sh.addColorStop(0, 'rgba(18, 20, 24, 0.36)');
  sh.addColorStop(1, 'rgba(18, 20, 24, 0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 4, 178, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main silhouette facing left (matches 1968 Charger profile composition!)
  ctx.fillStyle = '#20242A';
  ctx.beginPath();
  ctx.moveTo(-162, -24);
  ctx.lineTo(-156, -54);
  ctx.lineTo(-86, -58);
  ctx.lineTo(-56, -92);
  ctx.lineTo(156, -92);
  ctx.lineTo(164, -24);
  ctx.closePath();
  ctx.fill();

  // Low-profile Wild Land RTT + Yellow stripe on roof
  ctx.fillStyle = '#121418';
  drawRoundedRect(ctx, -46, -104, 194, 14, 4);
  ctx.fill();
  ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
  ctx.fillRect(-34, -99, 54, 4);

  // Side windows (semi-transparent so paper or mustard shows cleanly through!)
  ctx.fillStyle = 'rgba(235, 240, 245, 0.42)';
  ctx.beginPath();
  ctx.moveTo(-74, -58);
  ctx.lineTo(-50, -86);
  ctx.lineTo(28, -86);
  ctx.lineTo(28, -58);
  ctx.closePath();
  ctx.fill();

  // Front MCC bullbar silhouette on nose
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-156, -54);
  ctx.lineTo(-174, -56);
  ctx.lineTo(-172, -22);
  ctx.lineTo(-152, -22);
  ctx.stroke();

  // Front & rear wheels resting exactly on y = 0
  for (const wx of [-102, 102]) {
    ctx.fillStyle = '#0B0C0F';
    ctx.beginPath();
    ctx.arc(wx, -24, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8F96A2';
    ctx.beginPath();
    ctx.arc(wx, -24, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#181A20';
    ctx.beginPath();
    ctx.arc(wx, -24, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
