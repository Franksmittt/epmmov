import {
  AS_BROKERS_DURATION,
  AsBrokersCustomCopy,
  AsBrokersLayerFlags,
  DEFAULT_AS_BROKERS_COPY,
  DEFAULT_AS_BROKERS_LAYERS,
} from './asBrokersTimeline';

// ============================================================================
// AS BROKERS CC · HIGH-IMPACT 60FPS 3D MOTION COMMERCIAL RENDERER (18.60s)
// Engineered frame-for-frame from forensic analysis of Download_b05f5636.mp4:
//   - Act 1 (0.00–2.65s): Extreme 2.9× macro rocket-out + TRUE scanline
//     trapezoid 3D perspective smartphone + per-letter 3D wave headline +
//     directional floor shadow + overhead whip-pitch blur.
//   - Act 2 (2.65–5.55s): 18-card true 3D Z-depth camera fly-through with
//     signature neon emerald-mint outer halo glow, DOF blur, rapid Z-pullback,
//     two-tone "Are you covered?" slam & expanding shockwave radial zoom blast.
//   - Act 3 (5.55–9.10s): Icy cyan star-dot radar mist + random-order letter
//     flicker reveal + "Not" lock + electric cyan-blue blur-to-black slam on
//     "Anymore." → 1-frame hard void snap.
//   - Act 4 (9.10–14.95s): Velvet obsidian nebula void + pinpoint-ignited
//     white-hot plasma orb with S-curve comet trail + live audio waveform
//     morphing into staggered glowing "Market Survey" + character-typing
//     "Since 1998" dark-glass chat bubble + chromatic motion-streaked whip-pan
//     "Zero Blind Spots" + sliding double-layered metallic-bar glass window.
//   - Act 5 (14.95–18.60s): 2-frame silver shutter flash → pure white
//     chromatic de-blur punchline ("Before a claim does.") → 10× hyper-zoom
//     camera fly-through → kinetic AS Brokers CC (FSP 17273) CTA finale.
// ============================================================================

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function easeInExpo(t: number): number {
  const x = clamp01(t);
  return x <= 0 ? 0 : Math.pow(2, 10 * (x - 1));
}

function easeOutQuart(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
}

function easeInOutExpo(t: number): number {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(t: number, overshoot = 1.5): number {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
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

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [0, 107, 107];
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbaHex(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp01(alpha).toFixed(3)})`;
}

// ============================================================================
// OFFSCREEN HIGH-RES IPHONE TEXTURE + TRUE 3D TRAPEZOID SCANLINE PROJECTOR
// ============================================================================
let phoneBufferCanvas: HTMLCanvasElement | null = null;
let phoneBufferCtx: CanvasRenderingContext2D | null = null;

function getPhoneBuffer(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  if (!phoneBufferCanvas) {
    phoneBufferCanvas = document.createElement('canvas');
    phoneBufferCanvas.width = 440;
    phoneBufferCanvas.height = 900;
    phoneBufferCtx = phoneBufferCanvas.getContext('2d');
  }
  if (!phoneBufferCtx) return null;
  return { canvas: phoneBufferCanvas, ctx: phoneBufferCtx };
}

function renderFlatPhoneTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: AsBrokersCustomCopy,
  dimAmount: number
) {
  ctx.clearRect(0, 0, w, h);
  const r = w * 0.145;

  // Outer titanium body bezel
  const bodyGrad = ctx.createLinearGradient(0, 0, w, h);
  bodyGrad.addColorStop(0, '#30343D');
  bodyGrad.addColorStop(0.25, '#13161B');
  bodyGrad.addColorStop(0.75, '#0F1116');
  bodyGrad.addColorStop(1, '#2C313B');
  ctx.fillStyle = bodyGrad;
  roundedRect(ctx, 0, 0, w, h, r);
  ctx.fill();

  // Metallic rim highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.38)';
  ctx.lineWidth = 3;
  roundedRect(ctx, 2, 2, w - 4, h - 4, r - 2);
  ctx.stroke();

  // Inner OLED Screen
  const bezel = 16;
  const sx = bezel;
  const sy = bezel;
  const sw = w - bezel * 2;
  const sh = h - bezel * 2;
  const sr = r - bezel * 0.85;

  ctx.save();
  roundedRect(ctx, sx, sy, sw, sh, sr);
  ctx.clip();

  // Signature warm peach-copper to deep ocean-obsidian iOS call screen wallpaper (exact reference mood!)
  const wallGrad = ctx.createLinearGradient(sx, sy, sx + sw * 0.15, sy + sh);
  wallGrad.addColorStop(0.0, '#E3CFC4');
  wallGrad.addColorStop(0.18, '#BA8E7A');
  wallGrad.addColorStop(0.36, '#435863');
  wallGrad.addColorStop(0.58, '#172731');
  wallGrad.addColorStop(0.84, '#0B1218');
  wallGrad.addColorStop(1.0, '#070A0F');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(sx, sy, sw, sh);

  // Soft warm glow orb behind caller name
  const topGlow = ctx.createRadialGradient(
    sx + sw * 0.45,
    sy + sh * 0.16,
    12,
    sx + sw * 0.45,
    sy + sh * 0.16,
    sw * 0.72
  );
  topGlow.addColorStop(0, 'rgba(255, 224, 200, 0.55)');
  topGlow.addColorStop(0.5, 'rgba(180, 130, 108, 0.18)');
  topGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(sx, sy, sw, sh);

  // Status bar + Dynamic Island
  const islandW = sw * 0.31;
  const islandH = 28;
  ctx.fillStyle = '#040507';
  roundedRect(ctx, w * 0.5 - islandW * 0.5, sy + 16, islandW, islandH, 14);
  ctx.fill();

  // Subtle green camera dot inside island
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(w * 0.5 + islandW * 0.32, sy + 30, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('08:14', sx + 28, sy + 30);

  // Signal + Battery
  const bx = sx + sw - 54;
  const by = sy + 24;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  roundedRect(ctx, bx, by, 26, 13, 3.5);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx + 3, by + 3, 17, 7);

  // Caller Avatar + Name + Ringing status
  const avX = sx + 74;
  const avY = sy + 144;
  const avR = 34;

  // Pulsing red alert ring
  const ringPulse = 0.5 + 0.5 * Math.sin(t * 10);
  ctx.fillStyle = `rgba(239, 68, 68, ${(0.24 + ringPulse * 0.2).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(avX, avY, avR * (1.16 + ringPulse * 0.12), 0, Math.PI * 2);
  ctx.fill();

  const avGrad = ctx.createLinearGradient(avX - avR, avY - avR, avX + avR, avY + avR);
  avGrad.addColorStop(0, '#EF4444');
  avGrad.addColorStop(1, '#991B1B');
  ctx.fillStyle = avGrad;
  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 34px "Archivo", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', avX, avY + 2);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'bottom';
  ctx.fillText(copy.callerName, avX + avR + 18, avY + 2);

  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.callerSubtitle, avX + avR + 18, avY + 8);

  // Utility icons (Remind Me / Message)
  const utilY = sy + sh * 0.65;
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(sx + sw * 0.26, utilY - 12, 12, 0, Math.PI * 2);
  ctx.moveTo(sx + sw * 0.26, utilY - 19);
  ctx.lineTo(sx + sw * 0.26, utilY - 12);
  ctx.lineTo(sx + sw * 0.26 + 5, utilY - 8);
  ctx.stroke();

  roundedRect(ctx, sx + sw * 0.74 - 13, utilY - 22, 26, 18, 5);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = '500 16px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('Policy Docs', sx + sw * 0.26, utilY + 10);
  ctx.fillText('Broker Desk', sx + sw * 0.74, utilY + 10);

  // Decline & Accept Buttons
  const btnY = sy + sh * 0.805;
  const btnR = 46;

  // Decline (Red)
  ctx.fillStyle = '#EF3E36';
  ctx.beginPath();
  ctx.arc(sx + sw * 0.26, btnY, btnR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(sx + sw * 0.26, btnY + 12, 20, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '500 17px "DM Sans", sans-serif';
  ctx.fillText('Decline', sx + sw * 0.26, btnY + btnR + 14);

  // Accept (Vibrant Green with live pulse)
  ctx.fillStyle = `rgba(48, 209, 88, ${(0.22 + ringPulse * 0.24).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(sx + sw * 0.74, btnY, btnR * (1.16 + ringPulse * 0.14), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#28CD41';
  ctx.beginPath();
  ctx.arc(sx + sw * 0.74, btnY, btnR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(sx + sw * 0.74, btnY - 3, 18, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('Accept', sx + sw * 0.74, btnY + btnR + 14);

  // Glass diagonal specular reflection sweeping gently across screen
  const specX = sx + sw * (0.2 + 0.5 * Math.sin(t * 1.2));
  const specGrad = ctx.createLinearGradient(specX - 120, sy, specX + 120, sy + sh);
  specGrad.addColorStop(0, 'rgba(255,255,255,0)');
  specGrad.addColorStop(0.48, 'rgba(255,255,255,0.09)');
  specGrad.addColorStop(0.52, 'rgba(255,255,255,0.03)');
  specGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = specGrad;
  ctx.fillRect(sx, sy, sw, sh);

  // Home indicator
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  roundedRect(ctx, w * 0.5 - 70, sy + sh - 16, 140, 6, 3);
  ctx.fill();

  if (dimAmount > 0.01) {
    ctx.fillStyle = `rgba(6, 10, 14, ${(dimAmount * 0.55).toFixed(3)})`;
    ctx.fillRect(sx, sy, sw, sh);
  }
  ctx.restore();
}

/**
 * Draws the smartphone in TRUE 3D PROJECTIVE PERSPECTIVE (scanline trapezoid warp)
 * so top edge narrows sharply and bottom edge widens dramatically when pitched back,
 * complete with a sculpted metallic 3D bottom lip & deep studio cast floor shadow!
 */
function drawTrue3DPhone(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  baseW: number,
  baseH: number,
  tilt01: number, // 1 = steep 58° 3D tabletop pitch, 0 = upright flat
  t: number,
  copy: AsBrokersCustomCopy,
  dimAmount = 0
) {
  const buf = getPhoneBuffer();
  if (!buf) return;
  renderFlatPhoneTexture(buf.ctx, buf.canvas.width, buf.canvas.height, t, copy, dimAmount);

  const topScale = lerp(1.0, 0.62, tilt01);
  const botScale = lerp(1.0, 1.28, tilt01);
  const drawH = baseH * lerp(1.0, 0.72, tilt01);
  const topY = cy - drawH * 0.5;
  const botY = cy + drawH * 0.5;
  const topW = baseW * topScale;
  const botW = baseW * botScale;
  const lipH = baseH * 0.042 * (0.18 + tilt01 * 0.92);

  // 1. Deep realistic grounded studio shadow cast behind/under the 3D trapezoid
  ctx.save();
  const shGrad = ctx.createRadialGradient(
    cx,
    botY + lipH * 0.4,
    botW * 0.14,
    cx,
    cy + drawH * 0.15,
    Math.max(botW, drawH) * 0.78
  );
  shGrad.addColorStop(0, `rgba(10, 14, 18, ${(0.42 + tilt01 * 0.16).toFixed(3)})`);
  shGrad.addColorStop(0.5, `rgba(10, 14, 18, ${(0.18 + tilt01 * 0.08).toFixed(3)})`);
  shGrad.addColorStop(1, 'rgba(10, 14, 18, 0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.56, topY + drawH * 0.12);
  ctx.lineTo(cx + topW * 0.56, topY + drawH * 0.12);
  ctx.lineTo(cx + botW * 0.64, botY + lipH * 2.2);
  ctx.lineTo(cx - botW * 0.64, botY + lipH * 2.2);
  ctx.closePath();
  ctx.filter = `blur(${Math.round(16 + tilt01 * 14)}px)`;
  ctx.fill();
  ctx.filter = 'none';
  ctx.restore();

  // 2. Sculpted 3D metallic bottom chassis lip (trapezoid extrusion under phone!)
  if (lipH > 2) {
    ctx.save();
    const lipGrad = ctx.createLinearGradient(cx - botW * 0.5, 0, cx + botW * 0.5, 0);
    lipGrad.addColorStop(0, '#1D2128');
    lipGrad.addColorStop(0.14, '#565E6E');
    lipGrad.addColorStop(0.32, '#282D36');
    lipGrad.addColorStop(0.5, '#3E4552');
    lipGrad.addColorStop(0.7, '#22262E');
    lipGrad.addColorStop(0.86, '#5D6575');
    lipGrad.addColorStop(1, '#1A1D24');

    const cornerR = botW * 0.11;
    ctx.fillStyle = lipGrad;
    roundedRect(
      ctx,
      cx - botW * 0.498,
      botY - cornerR * 0.85,
      botW * 0.996,
      cornerR * 0.85 + lipH,
      cornerR * 0.9
    );
    ctx.fill();

    // USB-C port & machined speaker dots on bottom rim
    if (tilt01 > 0.15) {
      ctx.globalAlpha = clamp01((tilt01 - 0.15) / 0.35) * 0.85;
      const py = botY + lipH * 0.48;
      ctx.fillStyle = '#07080B';
      roundedRect(ctx, cx - botW * 0.065, py - 3, botW * 0.13, 6, 3);
      ctx.fill();
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const dx = i < 0 ? -botW * 0.14 + i * (botW * 0.028) : botW * 0.14 + i * (botW * 0.028);
        ctx.beginPath();
        ctx.arc(cx + dx, py, Math.max(1.5, botW * 0.006), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 3. True Perspective-Warped Scanline Rendering (72 horizontal strips with perspective Z correction!)
  if (tilt01 < 0.015) {
    ctx.drawImage(buf.canvas, cx - baseW * 0.5, cy - baseH * 0.5, baseW, baseH);
  } else {
    const slices = 76;
    const srcW = buf.canvas.width;
    const srcH = buf.canvas.height;
    const pFactor = lerp(1.0, 1.72, tilt01); // non-linear perspective foreshortening

    for (let i = 0; i < slices; i++) {
      const u0 = i / slices;
      const u1 = (i + 1) / slices;
      // Perspective-correct vertical interpolation (denser near top, stretched near bottom!)
      const v0 = (u0 * pFactor) / (1 + u0 * (pFactor - 1));
      const v1 = (u1 * pFactor) / (1 + u1 * (pFactor - 1));
      const sy0 = v0 * srcH;
      const shSlice = Math.max(1, (v1 - v0) * srcH + 0.6);

      const dy0 = topY + u0 * drawH;
      const dhSlice = (u1 - u0) * drawH + 1.1;
      const wHere = lerp(topW, botW, (u0 + u1) * 0.5);

      ctx.drawImage(buf.canvas, 0, sy0, srcW, shSlice, cx - wHere * 0.5, dy0, wHere, dhSlice);
    }
  }
}

// ============================================================================
// ACT 2: 3 READABLE HERO ALERTS + 7 DEPTH-BURST CARDS WITH LUMINOUS MINT HALOS
// ============================================================================
interface ZNotificationCard {
  sender: string;
  body: string;
  time: string;
  badge: string;
  urgent: boolean;
  hero?: boolean;
  delay: number;
  x3d: number;
  y3d: number;
  zStart: number;
  zBase: number;
  avatarHue: string;
}

const Z_CARDS: ZNotificationCard[] = [
  // 3 CRYSTAL-CLEAR HERO CARDS (staggered 0.35s apart, zero overlap, 3-4 word punches!)
  { sender: 'Claims Desk', body: 'Underinsured by 38%', time: '08:14', badge: '2', urgent: true, hero: true, delay: 0.00, x3d: -0.05, y3d: -0.44, zStart: 0.72, zBase: 0.96, avatarHue: '#DC2626' },
  { sender: 'Fleet Exclusion', body: 'Driver not covered', time: '08:15', badge: '1', urgent: false, hero: true, delay: 0.35, x3d: 0.06, y3d: 0.01, zStart: 0.70, zBase: 0.94, avatarHue: '#006B6B' },
  { sender: 'Cyber & Crime', body: 'No EFT fraud cover', time: '08:16', badge: '3', urgent: true, hero: true, delay: 0.70, x3d: -0.04, y3d: 0.46, zStart: 0.72, zBase: 0.96, avatarHue: '#7C3AED' },
  // 7 SUPPORTING DEPTH CARDS bursting wide around the edges as camera dollies back!
  { sender: 'Public Liability', body: 'R2M site cap exceeded', time: '08:17', badge: '2', urgent: true, delay: 1.04, x3d: -0.82, y3d: -0.76, zStart: 0.95, zBase: 1.32, avatarHue: '#D97706' },
  { sender: 'Indemnity Gap', body: 'Cover stops at 3 months', time: '08:18', badge: '1', urgent: false, delay: 1.13, x3d: 0.84, y3d: -0.68, zStart: 0.92, zBase: 1.30, avatarHue: '#0057B8' },
  { sender: 'Key Person', body: 'Buy-and-sell unfunded', time: '08:19', badge: '1', urgent: false, delay: 1.22, x3d: -0.88, y3d: 0.06, zStart: 0.98, zBase: 1.36, avatarHue: '#0F766E' },
  { sender: 'Renewal Alert', body: 'Premium up 22%', time: '08:20', badge: '2', urgent: true, delay: 1.30, x3d: 0.88, y3d: 0.14, zStart: 0.96, zBase: 1.34, avatarHue: '#E11D48' },
  { sender: 'Plant & Tools', body: 'Unscheduled gear excluded', time: '08:21', badge: '2', urgent: true, delay: 1.38, x3d: -0.76, y3d: 0.82, zStart: 1.00, zBase: 1.38, avatarHue: '#DC2626' },
  { sender: 'Building Value', body: 'Outdated by R1.8M', time: '08:22', badge: '1', urgent: false, delay: 1.46, x3d: 0.78, y3d: 0.80, zStart: 0.98, zBase: 1.36, avatarHue: '#0284C7' },
  { sender: 'Call Centre', body: 'No direct broker support', time: '08:23', badge: '4', urgent: true, delay: 1.54, x3d: 0.04, y3d: -0.98, zStart: 1.05, zBase: 1.46, avatarHue: '#EA580C' },
];

function draw3DNotificationCard(
  ctx: CanvasRenderingContext2D,
  card: ZNotificationCard,
  w: number,
  h: number,
  minDim: number,
  stormT: number,
  camDollyZ: number,
  shockBlast: number
) {
  const localT = stormT - card.delay;
  if (localT <= 0) return;

  const pop = easeOutBack(clamp01(localT / 0.28), 1.25);
  // True 3D perspective division: hero cards hold crystal-clear before camera pulls back!
  const zWorld = lerp(card.zStart, card.zBase, clamp01(localT / 0.28)) + camDollyZ;
  const focal = 1.46;
  const persp = focal / Math.max(0.32, zWorld);

  const blastSpread = 1 + easeInExpo(shockBlast) * 2.25;
  // Slightly wider spread once camera dollies back so center clears for "Are you covered?"
  const dollySpread = 1 + camDollyZ * (card.hero ? 0.42 : 0.22);
  const sx = w * 0.5 + card.x3d * minDim * 0.56 * persp * dollySpread * blastSpread;
  const sy = h * 0.5 + card.y3d * h * 0.34 * persp * dollySpread * blastSpread;

  const widthMult = card.hero ? 0.54 : 0.62;
  const cardW = minDim * widthMult * persp * lerp(0.58, 1.0, clamp01(pop));
  const cardH = Math.max(26, cardW * (card.hero ? 0.255 : 0.23));
  const alpha = clamp01(localT / 0.1) * (1 - clamp01((shockBlast - 0.35) / 0.65));
  if (alpha <= 0.015 || cardW < 26) return;

  const x = sx - cardW * 0.5;
  const y = sy - cardH * 0.5;
  const r = cardH * 0.27;

  ctx.save();
  ctx.globalAlpha = alpha;

  // SIGNATURE REFERENCE LOOK: Luminous Neon Emerald-Mint Outer Halo Glow behind EVERY card!
  ctx.save();
  ctx.shadowColor = card.urgent
    ? 'rgba(34, 242, 178, 0.62)'
    : 'rgba(56, 232, 198, 0.56)';
  ctx.shadowBlur = Math.max(12, 32 * persp);
  ctx.shadowOffsetY = 6 * persp;
  ctx.fillStyle = card.hero ? 'rgba(255, 255, 255, 0.97)' : 'rgba(255, 255, 255, 0.92)';
  roundedRect(ctx, x, y, cardW, cardH, r);
  ctx.fill();
  ctx.restore();

  // Crisp luminous glass rim
  ctx.strokeStyle = card.hero ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = Math.max(0.9, 1.5 * persp);
  roundedRect(ctx, x, y, cardW, cardH, r);
  ctx.stroke();

  // Circular Avatar Badge
  const avR = cardH * 0.29;
  const avX = x + cardH * 0.45;
  const avY = y + cardH * 0.5;
  ctx.fillStyle = card.avatarHue;
  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.fill();

  if (cardH > 30) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.max(8, Math.round(avR * 1.15))}px "Archivo", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.urgent ? '!' : 'i', avX, avY + 0.5);

    const tx = avX + avR + cardH * 0.2;
    ctx.fillStyle = '#64748B';
    ctx.font = `600 ${Math.max(8, Math.round(cardH * (card.hero ? 0.2 : 0.22)))}px "DM Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(card.sender, tx, y + cardH * 0.43);

    // Bold high-contrast body message so the 3 hero punches read in a split second!
    ctx.save();
    ctx.beginPath();
    ctx.rect(tx, y, Math.max(10, cardW - (tx - x) - cardH * 0.8), cardH);
    ctx.clip();
    ctx.fillStyle = card.hero ? '#0F1115' : '#334155';
    ctx.font = `${card.hero ? '800' : '600'} ${Math.max(8, Math.round(cardH * (card.hero ? 0.275 : 0.21)))}px "Plus Jakarta Sans", sans-serif`;
    ctx.textBaseline = 'top';
    ctx.fillText(card.body, tx, y + cardH * 0.49);
    ctx.restore();

    // Right timestamp + glowing emerald unread counter badge
    const rx = x + cardW - cardH * 0.28;
    ctx.fillStyle = '#10B981';
    ctx.font = `700 ${Math.max(7, Math.round(cardH * 0.175))}px "DM Sans", sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(card.time, rx, y + cardH * 0.44);

    const br = cardH * 0.17;
    ctx.fillStyle = card.urgent ? '#10B981' : '#006B6B';
    ctx.beginPath();
    ctx.arc(rx - br, y + cardH * 0.68, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.max(7, Math.round(br * 1.18))}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.badge, rx - br, y + cardH * 0.69);
  }

  ctx.restore();
}

// ============================================================================
// ACT 4: ELECTRIC WHITE-HOT CRESCENT PLASMA ORB WITH COMET TRAIL & RINGS
// ============================================================================
function getOrbPosition(
  darkT: number,
  w: number,
  h: number,
  minDim: number
): { x: number; y: number; r: number; intensity: number } {
  // Exact S-curve choreography verified from sheet_2 & sheet_3!
  const ignite = Math.max(0, easeOutBack(clamp01(darkT / 0.42), 1.2));
  let x = w * 0.5;
  let y = h * 0.58;
  let r = Math.max(0, minDim * 0.068 * ignite);
  let intensity = clamp01(darkT / 0.12);

  if (darkT < 1.85) {
    // Beat 4A (9.10–10.95): centered pulsing under waveform & "Market Survey"
    y = lerp(h * 0.52, h * 0.6, easeOutQuart(clamp01((darkT - 0.55) / 0.85)));
  } else if (darkT < 3.45) {
    // Beat 4B (10.95–12.55): dramatic S-curve swoop! Up-right → Up-left → Dive bottom-right!
    const s = clamp01((darkT - 1.85) / 1.6);
    const angle = s * Math.PI * 1.65;
    x = w * 0.5 + Math.sin(angle) * w * 0.28;
    y = h * 0.52 - Math.sin(s * Math.PI) * h * 0.14 + s * h * 0.14;
    r = minDim * lerp(0.068, 0.056, s);
  } else if (darkT < 4.55) {
    // Beat 4C (12.55–13.65): whips left behind "Zero Blind Spots" as dramatic white-cyan backlight
    const wT = clamp01((darkT - 3.45) / 1.1);
    x = lerp(w * 0.72, w * 0.32, easeInOutExpo(wT));
    y = lerp(h * 0.64, h * 0.48, easeInOutCubic(wT));
    r = minDim * lerp(0.056, 0.11, Math.sin(wT * Math.PI));
    intensity *= lerp(1.0, 0.55, wT);
  } else {
    // Beat 4D (13.65–14.95): soft deep cyan-teal glow illuminating behind the Business Risk Review window
    const cT = clamp01((darkT - 4.55) / 1.3);
    x = lerp(w * 0.32, w * 0.5, easeOutCubic(cT));
    y = lerp(h * 0.48, h * 0.48, cT);
    r = minDim * 0.105;
    intensity *= 0.42;
  }
  return { x, y, r: Math.max(0, r), intensity };
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function drawReferencePlasmaOrb(
  ctx: CanvasRenderingContext2D,
  darkT: number,
  w: number,
  h: number,
  minDim: number,
  t: number,
  accentHex: string,
  mintHex: string
) {
  const pos = getOrbPosition(darkT, w, h, minDim);
  if (pos.intensity <= 0.01 || pos.r <= 1) return;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // 1. Subtle luminous comet motion trail when orb swoops!
  for (let k = 4; k >= 1; k--) {
    const pastT = Math.max(0, darkT - k * 0.045);
    const prev = getOrbPosition(pastT, w, h, minDim);
    const outerR = prev.r * 2.2;
    if (prev.intensity <= 0.01 || outerR <= 2) continue;
    const trailAlpha = (1 - k / 5) * 0.22 * pos.intensity;
    const tg = ctx.createRadialGradient(prev.x, prev.y, 1, prev.x, prev.y, outerR);
    tg.addColorStop(0, `rgba(14, 165, 233, ${trailAlpha.toFixed(3)})`);
    tg.addColorStop(0.5, rgbaHex(accentHex, trailAlpha * 0.5));
    tg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(prev.x, prev.y, outerR, 0, Math.PI * 2);
    ctx.fill();
  }

  const { x: cx, y: cy, r: baseR, intensity } = pos;
  const pulse = 1 + 0.075 * Math.sin(t * 7.8);
  const r = Math.max(1, baseR * pulse);

  // 2. Massive wide atmospheric indigo-teal nebula glow
  const wide = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 6.2);
  wide.addColorStop(0.0, `rgba(94, 234, 212, ${(0.45 * intensity).toFixed(3)})`);
  wide.addColorStop(0.22, `rgba(14, 165, 233, ${(0.34 * intensity).toFixed(3)})`);
  wide.addColorStop(0.52, `rgba(48, 32, 168, ${(0.18 * intensity).toFixed(3)})`);
  wide.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = wide;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 6.2, 0, Math.PI * 2);
  ctx.fill();

  // 3. Signature double concentric energy halo rings (EXACT visual from sheet_2 0:09.50–0:11.50!)
  for (let i = 0; i < 2; i++) {
    const ringR = r * (i === 0 ? 1.85 : 2.65) * (1 + 0.04 * Math.sin(t * 4.5 + i * 1.4));
    const ringGrad = ctx.createRadialGradient(cx, cy, ringR * 0.78, cx, cy, ringR * 1.06);
    ringGrad.addColorStop(0, 'rgba(14, 165, 233, 0)');
    ringGrad.addColorStop(0.75, `rgba(56, 189, 248, ${(intensity * (i === 0 ? 0.36 : 0.2)).toFixed(3)})`);
    ringGrad.addColorStop(0.92, `rgba(124, 58, 237, ${(intensity * (i === 0 ? 0.28 : 0.16)).toFixed(3)})`);
    ringGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ringGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 1.06, 0, Math.PI * 2);
    ctx.fill();

    // Fine luminous perimeter stroke
    ctx.strokeStyle = i === 0 ? rgbaHex(mintHex, 0.34 * intensity) : `rgba(56, 189, 248, ${(0.22 * intensity).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, r * 0.04);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 0.96, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 4. Liquid swirling plasma sphere
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 1.6);

  const sphereGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.22, r * 0.05, 0, 0, r * 1.15);
  sphereGrad.addColorStop(0.0, '#FFFFFF');
  sphereGrad.addColorStop(0.26, mintHex);
  sphereGrad.addColorStop(0.56, '#0EA5E9');
  sphereGrad.addColorStop(0.84, '#1D4ED8');
  sphereGrad.addColorStop(1.0, 'rgba(29, 78, 216, 0)');

  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  const pts = 40;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wob = 1 + 0.08 * Math.sin(a * 3 + t * 6.2) + 0.045 * Math.cos(a * 5 - t * 4.4);
    const px = Math.cos(a) * r * wob;
    const py = Math.sin(a) * r * wob;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Blinding white-hot upper crescent specular (signature glassy-plasma look!)
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.88 * intensity).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, -r * 0.24, r * 0.42, r * 0.22, -0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawPillarIcon(
  ctx: CanvasRenderingContext2D,
  idx: number,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.46;

  if (idx === 0) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.84, cy - r * 0.54);
    ctx.lineTo(cx + r * 0.84, cy + r * 0.1);
    ctx.quadraticCurveTo(cx + r * 0.72, cy + r * 0.82, cx, cy + r * 1.05);
    ctx.quadraticCurveTo(cx - r * 0.72, cy + r * 0.82, cx - r * 0.84, cy + r * 0.1);
    ctx.lineTo(cx - r * 0.84, cy - r * 0.54);
    ctx.closePath();
    ctx.stroke();
  } else if (idx === 1) {
    roundedRect(ctx, cx - r * 0.74, cy - r * 0.12, r * 1.48, r * 1.08, r * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.18, r * 0.46, Math.PI, 0);
    ctx.stroke();
  } else if (idx === 2) {
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.42, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.96, r * 0.82, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.4, cy + r * 0.04);
    ctx.lineTo(cx - r * 0.08, cy + r * 0.36);
    ctx.lineTo(cx + r * 0.46, cy - r * 0.28);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// MAIN 60FPS FRAME RENDERER
// ============================================================================
export function renderAsBrokersFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: AsBrokersLayerFlags = DEFAULT_AS_BROKERS_LAYERS,
  copy: AsBrokersCustomCopy = DEFAULT_AS_BROKERS_COPY
): void {
  const t = ((timeSec % AS_BROKERS_DURATION) + AS_BROKERS_DURATION) % AS_BROKERS_DURATION;
  const w = width;
  const h = height;
  const minDim = Math.min(w, h);
  const accent = copy.accentHex || '#006B6B';
  const mint = copy.mintHex || '#5EEAD4';

  // ==========================================================================
  // ACT 1 & ACT 2 (0.00s → 5.55s): MACRO ROCKET-OUT 3D PHONE + Z-DEPTH STORM
  // ==========================================================================
  if (t < 5.55) {
    // Crisp high-key studio white sweep
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, minDim * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.82);
    bgGrad.addColorStop(0, '#FFFFFF');
    bgGrad.addColorStop(0.7, '#F7F7F5');
    bgGrad.addColorStop(1, '#E8ECEF');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Phase timings matched to reference sheet_1!
    // 0.00–0.32s: brief bright anticipation flash
    // 0.32–1.35s: EXTREME MACRO ROCKET-OUT (phone sweeps up from bottom at 2.6× zoom and snaps back!)
    // 1.35–2.10s: Hero 55° 3D tilted pose with waving "Claim Incoming" + cast shadow
    // 2.10–2.65s: Fast overhead whip-pitch upright (tilt 1 → 0) as headline whips off top
    // 2.65–4.85s: 18 Z-depth glowing mint-haloed alerts fly past camera as camera dollies BACK!
    // 4.85–5.55s: Expanding shockwave rings + heavy radial zoom blur into white-out!
    const macroOut = easeOutExpo(clamp01((t - 0.28) / 1.12));
    const whipOverhead = easeInOutExpo(clamp01((t - 2.02) / 0.68));
    const tilt01 = lerp(1.0, 0.0, whipOverhead);
    const stormT = Math.max(0, t - 2.65);
    // Give the 3 hero cards a crisp readable hold (2.65s–3.72s) before the fast 3D pullback kicks in!
    const camDollyZ = easeInOutCubic(clamp01((t - 3.72) / 1.25)) * 2.35;
    const shockBlast = clamp01((t - 4.92) / 0.63);

    // Optional radial shockwave zoom-blur across entire stage during the final 0.7s blast!
    const stageZoom = 1 + easeInExpo(shockBlast) * 0.52;
    const stageBlur = shockBlast > 0.05 ? Math.round(easeInExpo(shockBlast) * 18) : 0;

    ctx.save();
    if (stageZoom > 1.001) {
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(stageZoom, stageZoom);
      ctx.translate(-w * 0.5, -h * 0.5);
    }
    if (stageBlur > 0) {
      ctx.filter = `blur(${stageBlur}px)`;
    }

    // 1. Per-Character 3D Wave Headline ("Claim Incoming") with dramatic studio floor shadow
    const headAlpha = clamp01((t - 0.55) / 0.22) * (1 - clamp01((t - 2.38) / 0.34));
    if (headAlpha > 0.01) {
      ctx.save();
      const headSize = Math.round(minDim * lerp(0.185, 0.112, macroOut) * lerp(1, 1.28, whipOverhead));
      ctx.font = `800 ${headSize}px "Plus Jakarta Sans", "Archivo", sans-serif`;
      const baseHeadY = lerp(h * 0.38, h * 0.335, macroOut) - whipOverhead * h * 0.24;
      const blurOut = whipOverhead > 0.25 ? Math.round((whipOverhead - 0.25) * 14) : 0;
      if (blurOut > 0) ctx.filter = `blur(${blurOut}px)`;

      const chars = Array.from(copy.hookHeadline);
      const widths = chars.map((c) => ctx.measureText(c).width);
      const track = -headSize * 0.032;
      const totalW = widths.reduce((a, b) => a + b, 0) + track * Math.max(0, chars.length - 1);
      const fit = Math.min(1, (w * 0.9) / Math.max(1, totalW));

      ctx.translate(w * 0.5, baseHeadY);
      ctx.scale(fit, fit);

      // Long directional studio floor shadow behind headline (exact detail from sheet_1 0:01.25–0:02.25!)
      let cursor = -totalW * 0.5;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < chars.length; i++) {
        const cDelay = 0.62 + i * 0.032;
        const cEnter = easeOutBack(clamp01((t - cDelay) / 0.42), 1.4);
        const cAlpha = clamp01((t - cDelay) / 0.16) * headAlpha;
        if (cAlpha > 0.01) {
          const cyOff = lerp(26, 0, cEnter) + Math.sin(t * 4 + i * 0.5) * 2.5 * (1 - whipOverhead);
          ctx.save();
          ctx.globalAlpha = cAlpha;
          // Deep soft directional cast shadow
          ctx.shadowColor = 'rgba(15, 22, 30, 0.26)';
          ctx.shadowBlur = 16;
          ctx.shadowOffsetX = 4;
          ctx.shadowOffsetY = 18;
          ctx.fillStyle = '#111216';
          ctx.fillText(chars[i], cursor, cyOff);
          ctx.restore();
        }
        cursor += widths[i] + track;
      }
      ctx.restore();
    }

    // 2. TRUE 3D PROJECTIVE SMARTPHONE
    if (layers.phone3D && t > 0.24) {
      const basePhoneW = Math.min(w * 0.58, h * 0.325);
      const basePhoneH = basePhoneW * 2.04;
      // Macro pull-back from 2.65× → 1.0×, then Z-dolly shrink into deep distance (1.0 → 0.22×)!
      const phoneScale = lerp(2.55, 1.0, macroOut) * (1 / (1 + camDollyZ * 1.45));
      const phoneY =
        lerp(h * 1.28, h * 0.56, macroOut) -
        whipOverhead * h * 0.06 +
        Math.sin(t * 2.8) * 3.5 * (1 - clamp01(camDollyZ));

      drawTrue3DPhone(
        ctx,
        w * 0.5,
        phoneY,
        basePhoneW * phoneScale,
        basePhoneH * phoneScale,
        tilt01,
        t,
        copy,
        clamp01(stormT / 0.45)
      );
    }

    // 3. Expanding circular shockwave ripple rings around shrinking phone
    if (t > 4.62) {
      const ripT = clamp01((t - 4.62) / 0.85);
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const p = clamp01((ripT - i * 0.14) / 0.72);
        if (p <= 0) continue;
        const rad = minDim * (0.08 + easeOutQuart(p) * 0.92);
        ctx.strokeStyle = `rgba(18, 28, 36, ${((1 - p) * 0.18).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, (1 - p) * 12);
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. 3 HERO READABLE CARDS + 7 VOLUMETRIC DEPTH CARDS
    if (layers.notificationStorm && stormT > 0) {
      // Render far cards first, hero foreground cards last for crisp readability!
      const ordered = [...Z_CARDS].sort((a, b) => b.zBase - a.zBase);
      for (const card of ordered) {
        draw3DNotificationCard(ctx, card, w, h, minDim, stormT, camDollyZ, shockBlast);
      }
    }

    // 5. Two-Tone Punchline Slam over the 3D Storm ("Are you covered?")
    if (t >= 4.35) {
      const qEnter = easeOutBack(clamp01((t - 4.35) / 0.34), 1.3);
      const qAlpha = clamp01((t - 4.35) / 0.12) * (1 - clamp01((shockBlast - 0.25) / 0.55));
      if (qAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = qAlpha;

        // Clean bright halo pill behind text so it pops razor-sharp over the phone & cards
        const halo = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, minDim * 0.44);
        halo.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        halo.addColorStop(0.55, 'rgba(255, 255, 255, 0.68)');
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, h * 0.36, w, h * 0.28);

        const qSize = Math.round(minDim * 0.112 * lerp(0.75, 1.0, clamp01(qEnter)));
        ctx.font = `800 ${qSize}px "Plus Jakarta Sans", "Archivo", sans-serif`;
        ctx.textBaseline = 'middle';

        const words = copy.stormQuestion.trim().split(' ');
        const lastWord = words.length > 1 ? words.pop()! : '';
        const leadWords = words.length > 0 ? words.join(' ') + ' ' : '';

        const wLead = ctx.measureText(leadWords).width;
        const wLast = ctx.measureText(lastWord).width;
        const totalW = wLead + wLast;
        const fit = Math.min(1, (w * 0.88) / Math.max(1, totalW));

        ctx.translate(w * 0.5, h * 0.5);
        ctx.scale(fit, fit);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#111216';
        ctx.fillText(leadWords, -totalW * 0.5, 0);

        // Second word in electric brand cyan-teal with soft glow (reference: "Picking up?"!)
        ctx.fillStyle = '#007C89';
        ctx.shadowColor = 'rgba(14, 165, 233, 0.38)';
        ctx.shadowBlur = 14;
        ctx.fillText(lastWord, -totalW * 0.5 + wLead, 0);
        ctx.restore();
      }
    }

    ctx.restore();

    // Blinding luminous ice-white blast bridging into Act 3 (5.12s → 5.55s)
    if (t > 5.12) {
      const flash = easeInOutCubic(clamp01((t - 5.12) / 0.43));
      ctx.fillStyle = `rgba(242, 250, 255, ${flash.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  // ==========================================================================
  // ACT 3 (5.55s → 9.10s): LUMINOUS ICE RADAR + SCRAMBLED LETTER REVEAL +
  //                        ELECTRIC CYAN BLUR-TO-BLACK SLAM ("Not Anymore.")
  // ==========================================================================
  if (t < 9.1) {
    const actT = t - 5.55; // 0.00s → 3.55s

    // Icy luminous cyan-white atmosphere (exact tint from sheet_2 0:06–0:09!)
    const iceBg = ctx.createRadialGradient(w * 0.5, h * 0.5, minDim * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    iceBg.addColorStop(0.0, '#FFFFFF');
    iceBg.addColorStop(0.5, '#F0F9FF');
    iceBg.addColorStop(1.0, '#DDF1FC');
    ctx.fillStyle = iceBg;
    ctx.fillRect(0, 0, w, h);

    if (layers.radarGrid) {
      ctx.save();
      // Subtle luminous drifting micro-star dots (visible in sheet_2 0:07.75–0:09.00!)
      const gridStep = Math.max(44, Math.round(minDim * 0.1));
      const driftY = actT * 14;
      for (let gx = (w % gridStep) * 0.5; gx < w; gx += gridStep) {
        for (let gy = ((h % gridStep) * 0.5 + driftY) % gridStep; gy < h; gy += gridStep) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.beginPath();
          ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(14, 165, 233, 0.18)';
          ctx.beginPath();
          ctx.arc(gx, gy, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Whisper-fine expanding concentric radar arcs
      const rcx = w * 0.34;
      const rcy = h * 0.52;
      ctx.strokeStyle = 'rgba(0, 107, 107, 0.11)';
      ctx.lineWidth = 1.25;
      for (let i = 1; i <= 5; i++) {
        const rr = minDim * (0.15 + i * 0.145) * (1 + actT * 0.025);
        const startA = -Math.PI * 0.65 + actT * 0.22 * (i % 2 === 0 ? 1 : -1);
        ctx.beginPath();
        ctx.arc(rcx, rcy, rr, startA, startA + Math.PI * 1.48);
        ctx.stroke();
      }
      ctx.restore();
    }

    // BEAT 3A (5.55s → 7.30s): RANDOM-ORDER LETTER FLICKER-IN ("Hidden Gaps")
    if (actT < 1.75) {
      const exitP = clamp01((actT - 1.46) / 0.29);
      const scaleDrift = lerp(0.96, 1.05, clamp01(actT / 1.75));
      const headSize = Math.round(minDim * 0.112 * scaleDrift);
      ctx.save();
      ctx.font = `800 ${headSize}px "Plus Jakarta Sans", "Archivo", sans-serif`;
      const chars = Array.from(copy.problemLine);
      const widths = chars.map((c) => ctx.measureText(c).width);
      const track = -headSize * 0.03;
      const totalW = widths.reduce((a, b) => a + b, 0) + track * Math.max(0, chars.length - 1);
      const fit = Math.min(1, (w * 0.88) / Math.max(1, totalW));

      ctx.translate(w * 0.5, h * 0.49 - exitP * 14);
      ctx.scale(fit, fit);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      // Deterministic pseudo-random reveal order matching sheet_1 0:06.00 (`s   t m` -> full)!
      let cursor = -totalW * 0.5;
      for (let i = 0; i < chars.length; i++) {
        const hash = ((i * 7 + 3) % Math.max(1, chars.length)) / Math.max(1, chars.length);
        const cStart = 0.08 + hash * 0.48;
        const cP = clamp01((actT - cStart) / 0.2);
        const cAlpha = cP * (1 - exitP);
        if (cAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = cAlpha;
          if (cP < 0.85) {
            ctx.filter = `blur(${Math.round((1 - cP) * 8)}px)`;
          }
          ctx.fillStyle = '#111216';
          ctx.fillText(chars[i], cursor, 0);
          ctx.restore();
        }
        cursor += widths[i] + track;
      }

      // Quiet editorial subline fading in cleanly below
      const subAlpha = clamp01((actT - 0.55) / 0.28) * (1 - exitP);
      if (subAlpha > 0.01) {
        ctx.globalAlpha = subAlpha * 0.68;
        const subSize = Math.max(13, Math.round(minDim * 0.033));
        ctx.font = `500 ${subSize}px "DM Sans", sans-serif`;
        ctx.fillStyle = '#2A3B42';
        ctx.textAlign = 'center';
        ctx.fillText(copy.problemSubline, 0, headSize * 0.86);
      }
      ctx.restore();
    } else {
      // BEAT 3B (7.30s → 9.10s): "Not" locks in → "Anymore." SLAMS IN FROM ELECTRIC CYAN BLUR!
      const pT = actT - 1.75; // 0.00s → 1.80s
      const parts = copy.pivotLine.trim().split(' ');
      const firstWord = parts[0] || 'Not';
      const restWords = parts.slice(1).join(' ') || 'Anymore.';

      // Camera slowly pulls back across the pivot for tension before the dark void drop!
      const camScale = lerp(1.12, 0.86, easeOutCubic(clamp01((pT - 0.55) / 1.25)));
      const headSize = Math.round(minDim * 0.122 * camScale);

      ctx.save();
      ctx.font = `800 ${headSize}px "Plus Jakarta Sans", "Archivo", sans-serif`;
      const wFirst = ctx.measureText(firstWord + ' ').width;
      const wRest = ctx.measureText(restWords).width;
      const fullW = wFirst + wRest;
      const fit = Math.min(1, (w * 0.9) / Math.max(1, fullW));

      const restAppear = clamp01((pT - 0.44) / 0.45);
      const shiftLeft = easeOutExpo(restAppear);

      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(fit, fit);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      // "Not" pops crisp black in center, then slides smoothly left to make room for "Anymore."
      const firstAlpha = clamp01(pT / 0.14);
      const firstX = lerp(-wFirst * 0.46, -fullW * 0.5, shiftLeft);
      ctx.save();
      ctx.globalAlpha = firstAlpha;
      ctx.fillStyle = '#111216';
      ctx.fillText(firstWord, firstX, 0);
      ctx.restore();

      // "Anymore." SLAMS IN WITH HEAVY ELECTRIC CYAN BLOOM & BLUR, COOLING TO RAZOR BLACK!
      if (pT >= 0.42) {
        const slamP = clamp01((pT - 0.42) / 0.34);
        const coolToBlack = easeOutQuart(clamp01((pT - 0.58) / 0.52));
        const blurPx = Math.round((1 - easeOutQuart(slamP)) * 16);
        const slideX = lerp(42, 0, easeOutExpo(slamP));

        ctx.save();
        ctx.globalAlpha = clamp01(slamP * 1.4);
        if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;

        // Color transitions Electric Cyan-Blue (#0EA5E9 / #0092A8) → Jet Black (#111216)!
        const rC = Math.round(lerp(14, 17, coolToBlack));
        const gC = Math.round(lerp(165, 18, coolToBlack));
        const bC = Math.round(lerp(233, 22, coolToBlack));
        ctx.fillStyle = `rgb(${rC}, ${gC}, ${bC})`;
        if (coolToBlack < 0.92) {
          ctx.shadowColor = `rgba(14, 165, 233, ${((1 - coolToBlack) * 0.72).toFixed(3)})`;
          ctx.shadowBlur = Math.round((1 - coolToBlack) * 28);
        }
        ctx.fillText(restWords, -fullW * 0.5 + wFirst + slideX, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    // Incoming flash decay from Act 2 white-out
    if (actT < 0.25) {
      const f = 1 - actT / 0.25;
      ctx.fillStyle = `rgba(255, 255, 255, ${(f * 0.9).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  // ==========================================================================
  // ACT 4 (9.10s → 14.95s): HARD 1-FRAME SNAP TO VELVET OBSIDIAN VOID
  //   Plasma Orb Ignition + Live Audio Waveform + Staggered Neon Type +
  //   S-Curve Swoop + Typing Chat Bubble + Chromatic Blur Whip-Pan +
  //   Double-Framed Metallic-Bar Business Risk Review Window!
  // ==========================================================================
  if (t < 14.95) {
    const darkT = t - 9.1; // 0.00s → 5.85s

    // Deep velvet obsidian void with volumetric indigo-teal atmospheric nebula clouds (never flat black!)
    ctx.fillStyle = '#040509';
    ctx.fillRect(0, 0, w, h);

    const neb1X = w * (0.28 + 0.14 * Math.sin(t * 0.6));
    const neb1Y = h * (0.34 + 0.08 * Math.cos(t * 0.5));
    const neb1 = ctx.createRadialGradient(neb1X, neb1Y, 10, neb1X, neb1Y, Math.max(w, h) * 0.65);
    neb1.addColorStop(0, 'rgba(34, 18, 72, 0.42)');
    neb1.addColorStop(0.55, 'rgba(0, 56, 68, 0.18)');
    neb1.addColorStop(1, 'rgba(4, 5, 9, 0)');
    ctx.fillStyle = neb1;
    ctx.fillRect(0, 0, w, h);

    const neb2X = w * (0.76 - 0.12 * Math.cos(t * 0.5));
    const neb2Y = h * (0.68 + 0.07 * Math.sin(t * 0.7));
    const neb2 = ctx.createRadialGradient(neb2X, neb2Y, 10, neb2X, neb2Y, Math.max(w, h) * 0.58);
    neb2.addColorStop(0, 'rgba(0, 92, 104, 0.28)');
    neb2.addColorStop(0.6, 'rgba(18, 22, 58, 0.14)');
    neb2.addColorStop(1, 'rgba(4, 5, 9, 0)');
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, w, h);

    // Volumetric Plasma Orb with S-curve trajectory & comet trail!
    if (layers.plasmaOrb) {
      drawReferencePlasmaOrb(ctx, darkT, w, h, minDim, t, accent, mint);
    }

    // --- BEAT 4A (9.95s → 11.15s): LIVE AUDIO WAVEFORM → STAGGERED GLOWING "Market Survey" ---
    if (darkT >= 0.85 && darkT < 2.15) {
      const aT = darkT - 0.85; // 0.00s → 1.30s
      const yBase = h * 0.345;

      // 0.00 → 0.34s: Live pulsing audio waveform scanner (exact detail from sheet_2 0:10.25!)
      if (aT < 0.42) {
        const wfAlpha = clamp01(aT / 0.1) * (1 - clamp01((aT - 0.24) / 0.18));
        ctx.save();
        ctx.globalAlpha = wfAlpha;
        const barCount = 42;
        const spanW = w * 0.68;
        const startX = w * 0.5 - spanW * 0.5;
        ctx.strokeStyle = 'rgba(220, 245, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, yBase);
        ctx.lineTo(startX + spanW, yBase);
        ctx.stroke();

        for (let i = 0; i < barCount; i++) {
          const u = i / (barCount - 1);
          const env = Math.sin(u * Math.PI) * Math.exp(-Math.pow((u - 0.28) * 4.5, 2));
          const amp = (4 + 34 * env) * (0.45 + 0.55 * Math.abs(Math.sin(t * 24 + i * 1.1)));
          const bx = startX + u * spanW;
          ctx.strokeStyle = env > 0.35 ? mint : 'rgba(255,255,255,0.55)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(bx, yBase - amp);
          ctx.lineTo(bx, yBase + amp);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 0.22 → 1.30s: Staggered 2-Tier Glowing Type ("Market" crisp white + raised glowing "Survey"!)
      if (aT >= 0.22) {
        const tIn = clamp01((aT - 0.22) / 0.34);
        const tOut = clamp01((aT - 1.02) / 0.28);
        const alpha = clamp01(tIn * 1.5) * (1 - tOut);
        if (alpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = alpha;
          const blurIn = Math.round((1 - easeOutQuart(tIn)) * 14);
          if (blurIn > 0) ctx.filter = `blur(${blurIn}px)`;

          const fSize = Math.round(minDim * 0.106);
          ctx.font = `600 ${fSize}px "Plus Jakarta Sans", sans-serif`;
          const wLeft = ctx.measureText(copy.darkFeatureLeft + ' ').width;
          ctx.font = `800 ${fSize * 1.08}px "Plus Jakarta Sans", "Archivo", sans-serif`;
          const wRight = ctx.measureText(copy.darkFeatureAccent).width;
          const fullW = wLeft + wRight;
          const fit = Math.min(1, (w * 0.88) / Math.max(1, fullW));

          const yDrift = lerp(18, 0, easeOutExpo(tIn)) - tOut * 22;
          ctx.translate(w * 0.5, yBase + yDrift);
          ctx.scale(fit, fit);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';

          // Left word crisp white
          ctx.font = `600 ${fSize}px "Plus Jakarta Sans", sans-serif`;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(copy.darkFeatureLeft + ' ', -fullW * 0.5, 4);

          // Right word RAISED slightly like reference "Instant / Replies", blazing electric cyan-mint!
          ctx.font = `800 ${fSize * 1.08}px "Plus Jakarta Sans", "Archivo", sans-serif`;
          ctx.fillStyle = '#38BDF8';
          ctx.shadowColor = mint;
          ctx.shadowBlur = 26;
          ctx.fillText(copy.darkFeatureAccent, -fullW * 0.5 + wLeft, -10);
          ctx.shadowBlur = 0;

          // Dotted architectural rule beneath
          const lineW = fullW * easeOutExpo(clamp01((aT - 0.3) / 0.4));
          ctx.strokeStyle = 'rgba(255,255,255,0.42)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([2.5, 5]);
          ctx.beginPath();
          ctx.moveTo(-lineW * 0.5, fSize * 0.68);
          ctx.lineTo(lineW * 0.5, fSize * 0.68);
          ctx.stroke();
          ctx.setLineDash([]);

          // Independent panel strip cleanly underneath
          const stripSize = Math.max(11, Math.round(minDim * 0.029));
          ctx.font = `500 ${stripSize}px "DM Sans", sans-serif`;
          ctx.fillStyle = 'rgba(216, 240, 245, 0.78)';
          ctx.textAlign = 'center';
          ctx.fillText(copy.insurerStrip, 0, fSize * 1.08);
          ctx.restore();
        }
      }
    }

    // --- BEAT 4B (11.55s → 12.68s): CHARACTER-TYPING DARK-GLASS CHAT BUBBLE ("Since 1998") ---
    if (darkT >= 2.45 && darkT < 3.68) {
      const bT = darkT - 2.45; // 0.00s → 1.23s
      const enter = easeOutBack(clamp01(bT / 0.32), 1.2);
      const whipOut = easeInExpo(clamp01((bT - 0.92) / 0.3));
      const shiftX = lerp(0, -w * 1.15, whipOut);
      const alpha = clamp01(bT / 0.14) * (1 - whipOut);

      if (alpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = alpha;
        if (whipOut > 0.08) ctx.filter = `blur(${Math.round(whipOut * 16)}px)`;

        const cw = Math.min(w * 0.64, 420) * lerp(0.82, 1.0, clamp01(enter));
        const ch = cw * 0.3;
        const cx = w * 0.5 + shiftX;
        const cy = h * 0.5;
        const x = cx - cw * 0.5;
        const y = cy - ch * 0.5;

        // Small circular AS Broker badge to the left (exact chat-bubble composition from sheet_3 0:12.25!)
        const avR = ch * 0.2;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(x - avR * 1.55, cy + ch * 0.18, avR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgbaHex(mint, 0.65);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(avR * 0.92)}px "Archivo", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AS', x - avR * 1.55, cy + ch * 0.19);

        // Micro broker label above bubble
        ctx.fillStyle = 'rgba(205, 225, 232, 0.72)';
        ctx.font = `500 ${Math.max(11, Math.round(minDim * 0.029))}px "DM Sans", sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(copy.glassLabel, x + 6, y - 9);

        // Dark frosted glass bubble
        const gGrad = ctx.createLinearGradient(x, y, x + cw, y + ch);
        gGrad.addColorStop(0, 'rgba(62, 72, 82, 0.72)');
        gGrad.addColorStop(1, 'rgba(28, 34, 42, 0.84)');
        ctx.fillStyle = gGrad;
        roundedRect(ctx, x, y, cw, ch, ch * 0.24);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.25;
        roundedRect(ctx, x, y, cw, ch, ch * 0.24);
        ctx.stroke();

        // Live character-by-character typing ("S" -> "Si" -> "Since 1998") + underline!
        const fullMetric = copy.glassMetric;
        const typedCount = Math.max(1, Math.ceil(clamp01((bT - 0.08) / 0.52) * fullMetric.length));
        const shown = fullMetric.slice(0, typedCount);

        const mSize = Math.round(ch * 0.48);
        ctx.font = `700 ${mSize}px "Plus Jakarta Sans", "Archivo", sans-serif`;
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(shown, cx, cy - ch * 0.03);

        const ulW = Math.min(cw * 0.74, ctx.measureText(shown).width * 1.05);
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.fillRect(cx - ulW * 0.5, cy + mSize * 0.44, ulW, 2.2);

        ctx.restore();
      }
    }

    // --- BEAT 4C (12.60s → 13.65s): CHROMATIC BLUR WHIP-PAN ("Zero Blind Spots") ---
    if (darkT >= 3.5 && darkT < 4.58) {
      const wT = darkT - 3.5; // 0.00s → 1.08s
      const whipIn = easeOutExpo(clamp01(wT / 0.34));
      const whipOut = easeInExpo(clamp01((wT - 0.78) / 0.3));
      const xPos = lerp(w * 1.25, w * 0.5, whipIn) - whipOut * w * 1.15;
      const cyanCool = easeOutQuart(clamp01((wT - 0.12) / 0.38));
      const motionBlur = Math.round((1 - whipIn) * 18 + whipOut * 16);

      ctx.save();
      // Intense glowing backlight bloom behind the word (exact look from sheet_3 0:12.75–0:13.00!)
      const glow = ctx.createRadialGradient(xPos, h * 0.5, 10, xPos, h * 0.5, minDim * 0.58);
      glow.addColorStop(0, `rgba(56, 189, 248, ${(0.42 * (1 - cyanCool * 0.45) * (1 - whipOut)).toFixed(3)})`);
      glow.addColorStop(0.5, `rgba(255, 255, 255, ${(0.18 * (1 - whipOut)).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, h * 0.22, w, h * 0.56);

      if (motionBlur > 0) ctx.filter = `blur(${motionBlur}px)`;
      const wSize = Math.round(minDim * 0.105);
      ctx.font = `800 ${wSize}px "Plus Jakarta Sans", "Archivo", sans-serif`;
      const tw = ctx.measureText(copy.whipWord).width;
      const fit = Math.min(1, (w * 0.88) / Math.max(1, tw));

      ctx.translate(xPos, h * 0.5);
      ctx.scale(fit, fit);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Chromatic cyan-to-white flash!
      if (cyanCool < 0.92) {
        ctx.fillStyle = `rgba(14, 165, 233, ${((1 - cyanCool) * 0.85).toFixed(3)})`;
        ctx.fillText(copy.whipWord, 8 * (1 - cyanCool), 0);
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = cyanCool < 0.7 ? '#38BDF8' : 'rgba(255,255,255,0.65)';
      ctx.shadowBlur = 24;
      ctx.fillText(copy.whipWord, 0, 0);
      ctx.restore();
    }

    // --- BEAT 4D (13.62s → 14.95s): SLIDING DOUBLE-LAYERED METALLIC-BAR GLASS WINDOW ---
    if (darkT >= 4.52 && layers.glassWindow) {
      const cT = darkT - 4.52; // 0.00s → 1.33s
      const slideIn = easeOutExpo(clamp01(cT / 0.54));
      const camPush = lerp(0.92, 1.06, clamp01(cT / 1.33));
      const winX = lerp(w * 1.12, w * 0.5, slideIn);

      ctx.save();
      ctx.translate(winX, h * 0.5);
      ctx.scale(camPush, camPush);

      const winW = Math.min(w * 0.72, 430);
      const headerH = Math.max(58, winW * 0.185);
      const rowH = Math.max(42, winW * 0.13);
      const pillars = [copy.pillar1, copy.pillar2, copy.pillar3, copy.pillar4];
      const winH = headerH + pillars.length * rowH + 26;
      const x = -winW * 0.5;
      const y = -winH * 0.5;
      const r = Math.max(24, winW * 0.095);

      // 1. SIGNATURE OUTER DOUBLE-GLASS CONTAINMENT SHELL (exact detail from sheet_3 0:14.75!)
      const shellPad = 14;
      ctx.save();
      ctx.strokeStyle = 'rgba(200, 224, 244, 0.36)';
      ctx.lineWidth = 1.4;
      ctx.fillStyle = 'rgba(18, 22, 34, 0.42)';
      roundedRect(ctx, x - shellPad, y - shellPad * 1.4, winW + shellPad * 2, winH + shellPad * 2.8, r + 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 2. Inner dark glass card with brushed-metallic glossy top bar
      ctx.save();
      ctx.shadowColor = 'rgba(14, 165, 233, 0.22)';
      ctx.shadowBlur = 36;
      ctx.fillStyle = 'rgba(10, 13, 20, 0.92)';
      roundedRect(ctx, x, y, winW, winH, r);
      ctx.fill();
      ctx.restore();

      ctx.save();
      roundedRect(ctx, x, y, winW, winH, r);
      ctx.clip();

      // Brushed slate-silver-teal metallic glossy header bar (exact visual match to sheet_3 0:14.25–0:14.75!)
      const barGrad = ctx.createLinearGradient(x, y, x + winW, y + headerH);
      barGrad.addColorStop(0.0, '#364A5E');
      barGrad.addColorStop(0.45, '#5D7B95');
      barGrad.addColorStop(0.82, '#8CA7BE');
      barGrad.addColorStop(1.0, '#5E7C94');
      ctx.fillStyle = barGrad;
      ctx.fillRect(x, y, winW, headerH);

      // Crisp specular highlight along top lip of bar
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(x, y, winW, 1.5);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.max(15, Math.round(winW * 0.064))}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(copy.windowTitle, x + winW * 0.075, y + headerH * 0.54);

      // 4 Checklist rows sliding right into crisp alignment with sequential mint highlight!
      pillars.forEach((label, idx) => {
        const rowT = cT - (0.14 + idx * 0.13);
        const rowP = easeOutExpo(clamp01(rowT / 0.34));
        const activePulse = clamp01(rowT / 0.2) * (1 - clamp01((rowT - 0.42) / 0.4));
        const ry = y + headerH + 12 + idx * rowH;

        if (activePulse > 0.02) {
          ctx.fillStyle = `rgba(94, 234, 212, ${(activePulse * 0.14).toFixed(3)})`;
          ctx.fillRect(x, ry, winW, rowH);
        }

        ctx.save();
        ctx.globalAlpha = clamp01(rowP * 1.4);
        const slideOffset = lerp(-24, 0, rowP);
        const iconSize = Math.max(15, Math.round(rowH * 0.44));
        const ix = x + winW * 0.105 + slideOffset;
        const iy = ry + rowH * 0.5;
        drawPillarIcon(ctx, idx, ix, iy, iconSize, activePulse > 0.2 ? mint : '#B4DCE0');

        ctx.fillStyle = '#F1F5F9';
        ctx.font = `600 ${Math.max(12, Math.round(winW * 0.044))}px "DM Sans", sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, ix + iconSize * 1.15, iy);

        if (idx < pillars.length - 1) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(x + winW * 0.07, ry + rowH - 1, winW * 0.86, 1);
        }
        ctx.restore();
      });
      ctx.restore();

      // Inner luminous rim border
      ctx.strokeStyle = 'rgba(210, 232, 248, 0.42)';
      ctx.lineWidth = 1.4;
      roundedRect(ctx, x, y, winW, winH, r);
      ctx.stroke();

      ctx.restore();
    }

    return;
  }

  // ==========================================================================
  // ACT 5 (14.95s → 18.60s): 2-FRAME SHUTTER FLASH → CHROMATIC DE-BLUR SNAP →
  //                          10× HYPER-ZOOM THROUGH → KINETIC AS BROKERS FINALE
  // ==========================================================================
  const endT = t - 14.95; // 0.00s → 3.65s

  // 14.95s → 15.03s: Exact 2-frame metallic silver shutter flash (sheet_3 0:15.00!)
  if (endT < 0.08) {
    ctx.fillStyle = '#CBD2D9';
    ctx.fillRect(0, 0, w, h);
    return;
  }

  // Pure luminous studio white surface
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Beat 5A (15.03s → 16.52s): CHROMATIC BLUR-TO-SHARP SNAP → 10× HYPER-ZOOM THROUGH!
  if (endT < 1.57) {
    const pT = endT - 0.08; // 0.00s → 1.49s
    const zoomThru = easeInExpo(clamp01((pT - 1.02) / 0.46));
    const camScale = 1.0 + zoomThru * 10.5; // EXACT 10× camera fly-through from sheet_3 0:16.25!
    const blurReveal = Math.round((1 - easeOutQuart(clamp01((pT - 0.06) / 0.42))) * 24);
    const zoomBlur = zoomThru > 0.15 ? Math.round(zoomThru * 14) : 0;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(camScale, camScale);

    // Subtle lead-in above ("We find your risks")
    const leadAlpha = clamp01(pT / 0.22) * (1 - clamp01(zoomThru * 2.2));
    if (leadAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = leadAlpha;
      const leadSize = Math.max(13, Math.round(minDim * 0.036));
      ctx.font = `600 ${leadSize}px "DM Sans", sans-serif`;
      ctx.fillStyle = '#525C68';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('We find your risks', 0, -minDim * 0.085);
      ctx.restore();
    }

    const fSize = Math.round(minDim * 0.118);
    ctx.font = `800 ${fSize}px "Plus Jakarta Sans", "Archivo", sans-serif`;
    const darkStr = copy.punchlineDark + ' ';
    const accStr = copy.punchlineAccent;
    const wDark = ctx.measureText(darkStr).width;
    const wAcc = ctx.measureText(accStr).width;
    const fullW = wDark + wAcc;
    const fit = Math.min(1, (w * 0.88) / Math.max(1, fullW));

    ctx.scale(fit, fit);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Left word ("Before a ") locks crisp jet black immediately
    ctx.save();
    if (zoomBlur > 0) ctx.filter = `blur(${zoomBlur}px)`;
    ctx.fillStyle = '#111216';
    ctx.fillText(darkStr, -fullW * 0.5, 0);
    ctx.restore();

    // Right word ("claim does.") DE-BLURS OUT OF HEAVY ELECTRIC TEAL-BLUE BLOOM!
    ctx.save();
    const totalBlur = blurReveal + zoomBlur;
    if (totalBlur > 0) ctx.filter = `blur(${totalBlur}px)`;
    ctx.fillStyle = accent;
    if (blurReveal > 2) {
      ctx.shadowColor = 'rgba(14, 165, 233, 0.72)';
      ctx.shadowBlur = blurReveal * 1.4;
    }
    ctx.fillText(accStr, -fullW * 0.5 + wDark, 0);
    ctx.restore();

    ctx.restore();

    // Clean 4-frame peak white flash at exact moment of 10× lens punch-through!
    if (zoomThru > 0.78) {
      const f = clamp01((zoomThru - 0.78) / 0.22);
      ctx.fillStyle = `rgba(247, 246, 243, ${f.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  // Beat 5B (16.52s → 18.60s): KINETIC AS BROKERS CC ARCHITECTURAL FINALE (2.08s hold with live micro-dolly!)
  const ctaT = endT - 1.57; // 0.00s → 2.08s
  const slam = easeOutBack(clamp01(ctaT / 0.42), 1.25);
  const wipe = easeOutExpo(clamp01((ctaT - 0.12) / 0.44));
  const microDolly = lerp(0.96, 1.02, clamp01(ctaT / 2.08));

  ctx.fillStyle = '#F7F6F3';
  ctx.fillRect(0, 0, w, h);

  // Subtle luminous studio teal corner wash so end-card feels editorial & alive
  const wash = ctx.createRadialGradient(w * 0.5, h * 0.34, 10, w * 0.5, h * 0.44, Math.max(w, h) * 0.65);
  wash.addColorStop(0, rgbaHex(mint, 0.12));
  wash.addColorStop(0.55, 'rgba(247, 246, 243, 0)');
  wash.addColorStop(1, 'rgba(0, 107, 107, 0.05)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(microDolly, microDolly);
  ctx.translate(-w * 0.5, -h * 0.5);

  const centerY = h * 0.465;
  const padX = w * 0.095;

  // 1. Sculpted AS Monogram Emblem snapping in cleanly
  const boxS = Math.max(46, Math.round(minDim * 0.105));
  const markY = centerY - h * 0.145;
  ctx.save();
  ctx.translate(w * 0.5, markY);
  ctx.scale(slam, slam);
  ctx.shadowColor = 'rgba(0, 107, 107, 0.24)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#111216';
  roundedRect(ctx, -boxS * 0.5, -boxS * 0.5, boxS, boxS, boxS * 0.2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.fillStyle = accent;
  ctx.fillRect(-boxS * 0.5, boxS * 0.33, boxS, Math.max(5, boxS * 0.17));

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(boxS * 0.48)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AS', 0, -boxS * 0.04);
  ctx.restore();

  // 2. Bold Wide-Tracked AS BROKERS Wordmark + FSP 17273
  const brandSize = Math.round(minDim * 0.096);
  ctx.save();
  ctx.globalAlpha = clamp01(ctaT / 0.2);
  ctx.font = `900 ${brandSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = '#111216';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.brandName.toUpperCase(), w * 0.5, markY + boxS * 0.72 + lerp(12, 0, wipe));

  const fspSize = Math.max(12, Math.round(minDim * 0.031));
  ctx.font = `600 ${fspSize}px "DM Sans", sans-serif`;
  ctx.fillStyle = '#525C68';
  ctx.fillText(copy.fspLine, w * 0.5, markY + boxS * 0.72 + brandSize * 1.16);
  ctx.restore();

  // 3. Razor Teal Center-Out Laser Divider
  const ruleY = centerY + h * 0.045;
  const ruleW = (w - padX * 2) * wipe;
  const ruleGrad = ctx.createLinearGradient(w * 0.5 - ruleW * 0.5, 0, w * 0.5 + ruleW * 0.5, 0);
  ruleGrad.addColorStop(0, rgbaHex(accent, 0));
  ruleGrad.addColorStop(0.5, accent);
  ruleGrad.addColorStop(1, rgbaHex(accent, 0));
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(w * 0.5 - ruleW * 0.5, ruleY, ruleW, 2.2);

  // 4. Oversized Mobile-Readable CTA Offer + Phone + WhatsApp + Website
  if (layers.ctaFooter) {
    ctx.save();
    ctx.globalAlpha = clamp01((ctaT - 0.1) / 0.24);
    const yBase = ruleY + h * 0.046 + lerp(14, 0, wipe);

    const offerSize = Math.max(13, Math.round(minDim * 0.037));
    ctx.font = `800 ${offerSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(copy.ctaOffer.toUpperCase(), w * 0.5, yBase);

    const phoneSize = Math.round(minDim * 0.104);
    ctx.font = `900 ${phoneSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = '#111216';
    ctx.fillText(copy.phoneNumber, w * 0.5, yBase + offerSize * 1.48);

    const metaSize = Math.max(12, Math.round(minDim * 0.033));
    ctx.font = `600 ${metaSize}px "DM Sans", sans-serif`;
    ctx.fillStyle = '#4A5560';
    ctx.fillText(
      `${copy.whatsappNumber}  ·  ${copy.website}`,
      w * 0.5,
      yBase + offerSize * 1.48 + phoneSize * 1.24
    );
    ctx.restore();
  }

  ctx.restore();

  // Incoming 3-frame white flash decay after 10× zoom punch-through
  if (ctaT < 0.16) {
    ctx.fillStyle = `rgba(255, 255, 255, ${((1 - ctaT / 0.16) * 0.92).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
}
