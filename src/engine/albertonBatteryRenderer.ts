import {
  ALBERTON_BATTERY_DURATION,
  AlbertonBatteryCustomCopy,
  AlbertonBatteryLayerFlags,
  DEFAULT_ALBERTON_BATTERY_COPY,
  DEFAULT_ALBERTON_BATTERY_LAYERS,
} from './albertonBatteryTimeline';

// ============================================================================
// ALBERTON BATTERY MART · 14.00s REVERSE-ENGINEERED MINIMALIST DELIVERY COMMERCIAL
// Reverse-engineered frame-by-frame from the iconic Uber minimalist motion spot:
//   Act 1 (0.00–2.65s): Soft studio cyclorama · Elastic black ABM squircle launch ·
//                       "Need a battery delivered in Alberton?" · Hand cursor click squish
//   Act 2 (2.65–7.10s): Squircle morphs into rounded black map viewport · Studio road shoots
//                       upward · Top-down sculpted white service bakkie drives in · Electric-blue
//                       GPS pin sweeps & locks radar cone onto bakkie · Smooth 14° road tilt ·
//                       "Battery's here!" speech bubble pop · Window shrinks cleanly away
//   Act 3 (7.10–11.00s): 3 calm 1.30s minimalist statements with subtle chromatic RGB
//                        velocity-morph snaps ("Delivered in Alberton." → "Fitted on the spot."
//                        → "Battery & alternator tested.")
//   Act 4 (11.00–14.00s): Full-bleed white studio collapses inward on pure #000000 with soft
//                         motion-blur bloom into white ABM squircle → slides aside to reveal
//                         "Alberton Battery Mart · We come to you." + New Redruth address
// ============================================================================

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, start: number, end: number) =>
  clamp01((t - start) / Math.max(0.0001, end - start));

const smoothstep = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutQuart = (x: number) => 1 - Math.pow(1 - clamp01(x), 4);
const easeOutQuint = (x: number) => 1 - Math.pow(1 - clamp01(x), 5);
const easeInOutCubic = (x: number) => {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const easeInOutQuart = (x: number) => {
  const c = clamp01(x);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
};
const easeOutBack = (x: number, s = 1.55) => {
  const c = clamp01(x) - 1;
  return 1 + (s + 1) * c * c * c + s * c * c;
};

export function preloadAlbertonBatteryAssets(): void {
  // Pure procedural high-craft Apple/Uber vector & soft-3D studio motion graphics
}

// Parse #RRGGBB safely into [r,g,b] for volumetric radar beam alpha stops
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 6) {
    const n = parseInt(clean, 16);
    if (!Number.isNaN(n)) {
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  return [225, 29, 46];
}

// ============================================================================
// STUDIO BACKDROP & TYPOGRAPHY HELPERS
// ============================================================================
function drawLightStudioCyclorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w * 0.5;
  const cy = h * 0.48;
  const r = Math.max(10, Math.hypot(w, h) * 0.68);
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
  g.addColorStop(0, '#FAFAFA');
  g.addColorStop(0.58, '#EFEFEF');
  g.addColorStop(1, '#D3D4D7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  fontFamily: string,
  weight: number | string = 600,
  align: CanvasTextAlign = 'center',
  italic = false
): { width: number; size: number } {
  const style = italic ? 'italic ' : '';
  let size = baseSize;
  ctx.font = `${style}${weight} ${size}px ${fontFamily}`;
  let measured = ctx.measureText(text).width;
  if (measured > maxWidth && measured > 0) {
    size = Math.max(10, (baseSize * maxWidth) / measured);
    ctx.font = `${style}${weight} ${size}px ${fontFamily}`;
    measured = ctx.measureText(text).width;
  }
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  return { width: measured, size };
}

/**
 * Clean ABM App-Icon Wordmark inside the iconic rounded squircle
 * (Minimalist geometric "ABM" + ultra-subtle battery terminal "+  −" cue above)
 */
function drawAbmSquircleMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  inverted: boolean,
  alpha = 1
) {
  if (alpha <= 0.01) return;
  const fg = inverted ? '#0A0A0C' : '#FFFFFF';
  const mutedFg = inverted ? 'rgba(10, 10, 12, 0.42)' : 'rgba(255, 255, 255, 0.45)';

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);

  // Crisp subtle battery terminal caps right above the wordmark (2 clean mini blocks, zero clipart)
  const capW = size * 0.105;
  const capH = Math.max(2.5, size * 0.026);
  const capY = -size * 0.23;
  ctx.fillStyle = mutedFg;
  ctx.beginPath();
  ctx.roundRect(-size * 0.24 - capW * 0.5, capY, capW, capH, capH * 0.4);
  ctx.roundRect(size * 0.24 - capW * 0.5, capY, capW, capH, capH * 0.4);
  ctx.fill();

  // Ultra-clean geometric "ABM" brand mark (same weight & calm confidence as Uber's squircle wordmark)
  ctx.fillStyle = fg;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const fontSize = Math.round(size * 0.315);
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText('ABM', 0, size * 0.03);

  // Subtle quiet micro-caption "BATTERY" tightly spaced beneath
  ctx.fillStyle = mutedFg;
  ctx.font = `600 ${Math.round(size * 0.088)}px "Archivo", sans-serif`;
  ctx.fillText('ALBERTON', 0, size * 0.26);

  ctx.restore();
}

/**
 * Classic crisp white Mac/Apple pointing hand cursor (exact match to reference Frames 5–8!)
 */
function drawPointingHandCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft cursor drop shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  // Classic crisp outlined hand silhouette (tip of index finger at origin 0,0)
  ctx.beginPath();
  // Index finger tip & left edge
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-3.2, 0, -4.4, 2.2, -4.4, 5.2);
  ctx.lineTo(-4.4, 20.5);
  // Thumb extending left
  ctx.lineTo(-8.8, 16.2);
  ctx.bezierCurveTo(-11.4, 13.8, -15.2, 15.6, -14.2, 19.2);
  ctx.bezierCurveTo(-13.4, 22.0, -7.8, 28.5, -4.8, 32.8);
  // Bottom wrist left → right
  ctx.bezierCurveTo(-3.0, 35.4, -1.6, 37.5, -0.5, 39.0);
  ctx.lineTo(15.8, 39.0);
  ctx.bezierCurveTo(17.8, 35.2, 20.4, 29.8, 20.4, 23.0);
  // Curled pinky, ring, middle fingers along top-right
  ctx.lineTo(20.4, 16.5);
  ctx.bezierCurveTo(20.4, 13.4, 16.0, 13.0, 15.2, 15.4);
  ctx.lineTo(15.2, 14.0);
  ctx.bezierCurveTo(15.2, 10.9, 10.6, 10.6, 9.8, 13.4);
  ctx.lineTo(9.8, 12.2);
  ctx.bezierCurveTo(9.8, 9.2, 5.2, 9.0, 4.4, 12.0);
  // Back up right edge of index finger
  ctx.lineTo(4.4, 5.2);
  ctx.bezierCurveTo(4.4, 2.2, 3.2, 0, 0, 0);
  ctx.closePath();

  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#111114';
  ctx.lineWidth = 2.3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  // Iconic 3 tiny vertical palm lines inside the hand (seen in reference Frames 6–8!)
  ctx.strokeStyle = '#111114';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(4.2, 24.5);
  ctx.lineTo(4.2, 32.5);
  ctx.moveTo(8.8, 24.5);
  ctx.lineTo(8.8, 32.5);
  ctx.moveTo(13.4, 24.5);
  ctx.lineTo(13.4, 32.5);
  ctx.stroke();

  ctx.restore();
}

/**
 * Sculpted Top-Down White Alberton Battery Mart Service Bakkie / SUV
 * Clean Apple/Uber studio vehicle shading: pearlescent white metallic shell,
 * curved dark panoramic glass, side mirrors, crisp subtle red taillights on brake,
 * and realistic soft ground contact shadow.
 */
function drawTopDownServiceVehicle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vehicleW: number,
  vehicleH: number,
  brakingAmt: number
) {
  ctx.save();
  ctx.translate(x, y);

  const hw = vehicleW * 0.5;
  const hh = vehicleH * 0.5;

  // Soft realistic road contact shadow beneath vehicle
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
  ctx.shadowBlur = vehicleW * 0.32;
  ctx.shadowOffsetX = vehicleW * 0.04;
  ctx.shadowOffsetY = vehicleW * 0.08;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.roundRect(-hw * 0.92, -hh * 0.94, vehicleW * 0.92, vehicleH * 0.94, vehicleW * 0.34);
  ctx.fill();
  ctx.restore();

  // Subtle side mirrors (left & right near windshield base)
  ctx.fillStyle = '#E2E5EB';
  ctx.strokeStyle = 'rgba(20, 24, 30, 0.22)';
  ctx.lineWidth = 1;
  // Left mirror
  ctx.beginPath();
  ctx.roundRect(-hw * 1.13, -hh * 0.34, hw * 0.22, hh * 0.12, 3);
  ctx.fill();
  ctx.stroke();
  // Right mirror
  ctx.beginPath();
  ctx.roundRect(hw * 0.91, -hh * 0.34, hw * 0.22, hh * 0.12, 3);
  ctx.fill();
  ctx.stroke();

  // Outer sculpted pearlescent white body shell
  const bodyGrad = ctx.createLinearGradient(-hw, 0, hw, 0);
  bodyGrad.addColorStop(0, '#D4D7DE');
  bodyGrad.addColorStop(0.18, '#F8F9FB');
  bodyGrad.addColorStop(0.5, '#FFFFFF');
  bodyGrad.addColorStop(0.82, '#F4F5F8');
  bodyGrad.addColorStop(1, '#CFD3DB');

  ctx.beginPath();
  ctx.moveTo(0, -hh);
  // Front right hood curve
  ctx.bezierCurveTo(hw * 0.72, -hh, hw, -hh * 0.76, hw, -hh * 0.42);
  // Right side flank
  ctx.lineTo(hw * 0.98, hh * 0.68);
  // Rear right corner
  ctx.bezierCurveTo(hw * 0.98, hh * 0.92, hw * 0.75, hh, hw * 0.42, hh);
  // Rear bumper
  ctx.lineTo(-hw * 0.42, hh);
  // Rear left corner
  ctx.bezierCurveTo(-hw * 0.75, hh, -hw * 0.98, hh * 0.92, -hw * 0.98, hh * 0.68);
  // Left side flank
  ctx.lineTo(-hw, -hh * 0.42);
  // Front left hood curve
  ctx.bezierCurveTo(-hw, -hh * 0.76, -hw * 0.72, -hh, 0, -hh);
  ctx.closePath();

  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 24, 32, 0.14)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Subtle hood character crease lines
  ctx.strokeStyle = 'rgba(140, 148, 162, 0.28)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.48, -hh * 0.84);
  ctx.lineTo(-hw * 0.6, -hh * 0.4);
  ctx.moveTo(hw * 0.48, -hh * 0.84);
  ctx.lineTo(hw * 0.6, -hh * 0.4);
  ctx.stroke();

  // Crisp subtle LED headlights at front nose
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.beginPath();
  ctx.ellipse(-hw * 0.62, -hh * 0.86, hw * 0.16, hh * 0.04, -0.45, 0, Math.PI * 2);
  ctx.ellipse(hw * 0.62, -hh * 0.86, hw * 0.16, hh * 0.04, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Dark panoramic curved front windshield + rear greenhouse cabin
  const glassGrad = ctx.createLinearGradient(0, -hh * 0.48, 0, hh * 0.42);
  glassGrad.addColorStop(0, '#2B313C');
  glassGrad.addColorStop(0.28, '#14171D');
  glassGrad.addColorStop(0.65, '#1D2129');
  glassGrad.addColorStop(1, '#0F1116');

  ctx.beginPath();
  ctx.moveTo(-hw * 0.74, -hh * 0.36);
  ctx.quadraticCurveTo(0, -hh * 0.52, hw * 0.74, -hh * 0.36);
  ctx.lineTo(hw * 0.68, hh * 0.54);
  ctx.quadraticCurveTo(0, hh * 0.64, -hw * 0.68, hh * 0.54);
  ctx.closePath();
  ctx.fillStyle = glassGrad;
  ctx.fill();

  // Clean sculpted white cab roof inset (leaving panoramic windshield & sleek side windows!)
  const roofGrad = ctx.createLinearGradient(-hw * 0.55, 0, hw * 0.55, 0);
  roofGrad.addColorStop(0, '#E8EAEE');
  roofGrad.addColorStop(0.5, '#FFFFFF');
  roofGrad.addColorStop(1, '#E4E7EC');
  ctx.beginPath();
  ctx.roundRect(-hw * 0.56, -hh * 0.14, hw * 1.12, hh * 0.56, hw * 0.18);
  ctx.fillStyle = roofGrad;
  ctx.fill();

  // Subtle windshield sky reflection curve
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = Math.max(1.5, vehicleW * 0.028);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-hw * 0.52, -hh * 0.35);
  ctx.quadraticCurveTo(0, -hh * 0.44, hw * 0.52, -hh * 0.35);
  ctx.stroke();

  // Subtle rear service-bed / hatchback seam + braking red taillight glow when pulling up!
  ctx.fillStyle =
    brakingAmt > 0.1
      ? `rgba(239, 68, 68, ${lerp(0.35, 0.95, brakingAmt)})`
      : 'rgba(180, 40, 40, 0.35)';
  ctx.beginPath();
  ctx.roundRect(-hw * 0.84, hh * 0.88, hw * 0.32, hh * 0.065, 2);
  ctx.roundRect(hw * 0.52, hh * 0.88, hw * 0.32, hh * 0.065, 2);
  ctx.fill();

  if (brakingAmt > 0.15) {
    ctx.save();
    ctx.shadowColor = 'rgba(239, 68, 68, 0.85)';
    ctx.shadowBlur = 12 * brakingAmt;
    ctx.fillStyle = `rgba(255, 90, 90, ${0.75 * brakingAmt})`;
    ctx.beginPath();
    ctx.roundRect(-hw * 0.82, hh * 0.9, hw * 0.28, hh * 0.045, 2);
    ctx.roundRect(hw * 0.54, hh * 0.9, hw * 0.28, hh * 0.045, 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 1 & ACT 2 (0.00 → 7.10s):
// ELASTIC BLACK SQUIRCLE → HAND CURSOR CLICK → MORPH INTO ROUNDED BLACK MAP
// WITH STUDIO ROAD, WHITE DELIVERY BAKKIE, ELECTRIC-BLUE GPS RADAR & 14° TILT!
// ============================================================================
function renderAct1And2SquircleToMap(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layers: AlbertonBatteryLayerFlags,
  copy: AlbertonBatteryCustomCopy
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const isPortrait = h >= w * 0.92;
  const minDim = Math.min(w, h);

  // Base light studio cyclorama
  drawLightStudioCyclorama(ctx, w, h);

  // Dimensions: Squircle → Rounded Map Viewport
  const sqSize = Math.round(isPortrait ? w * 0.3 : minDim * 0.34);
  const mapW = Math.round(isPortrait ? w * 0.86 : w * 0.72);
  const mapH = Math.round(isPortrait ? h * 0.56 : h * 0.72);

  // Timeline curves
  // 0.00 → 0.62s: Elastic launch from bottom (with vertical motion blur!)
  const dropP = seg(t, 0.0, 0.62);
  const dropY = (1 - easeOutBack(dropP, 1.45)) * (h * 0.42);
  const dropBlur = Math.sin(clamp01(dropP * 1.4) * Math.PI) * (dropP < 0.52 ? 5.5 : 0);

  // 2.15 → 2.52s: Tactile cursor click press squish
  const clickSquish =
    t >= 2.12 && t <= 2.56
      ? Math.sin(seg(t, 2.12, 2.54) * Math.PI) * 0.115
      : 0;

  // 2.65 → 3.25s: Squircle physically expands into rounded black map viewport!
  const morphP = easeInOutQuart(seg(t, 2.65, 3.28));

  // 6.55 → 7.08s: Rounded black map viewport shrinks smoothly away!
  const collapseP = easeInOutQuart(seg(t, 6.55, 7.08));
  const collapseScale = 1 - collapseP;

  if (collapseScale <= 0.005) return;

  // Opening clean hook text above the squircle (0.20 → 2.68s)
  const hookIn = easeOutQuart(seg(t, 0.22, 0.78));
  const hookOut = 1 - smoothstep(seg(t, 2.42, 2.8));
  const hookAlpha = hookIn * hookOut;
  if (hookAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = hookAlpha;
    const fSize = Math.round(isPortrait ? w * 0.068 : minDim * 0.056);
    const yBase = isPortrait ? h * 0.21 : h * 0.145;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111316';
    drawFittedText(
      ctx,
      copy.hookLeft,
      cx,
      yBase + (1 - hookIn) * 18,
      w * 0.86,
      fSize,
      '"Plus Jakarta Sans", sans-serif',
      600,
      'center'
    );
    ctx.fillStyle = '#525866';
    drawFittedText(
      ctx,
      copy.hookRight,
      cx,
      yBase + fSize * 1.24 + (1 - hookIn) * 18,
      w * 0.86,
      fSize,
      '"Plus Jakarta Sans", sans-serif',
      600,
      'center'
    );
    ctx.restore();
  }

  // Current morphing black box geometry
  const curW = lerp(sqSize, mapW, morphP) * (1 - clickSquish) * collapseScale;
  const curH = lerp(sqSize, mapH, morphP) * (1 - clickSquish) * collapseScale;
  const curR = lerp(sqSize * 0.22, Math.round(minDim * 0.072), morphP) * (1 - clickSquish) * collapseScale;
  const boxCx = cx;
  const boxCy = cy + (morphP < 0.01 ? dropY : 0);

  // Subtle expansion/collapse velocity blur matching reference Frame 9 & 16!
  const morphVelocityBlur =
    Math.sin(morphP * Math.PI) * 3.8 + Math.sin(collapseP * Math.PI) * 5.0 + dropBlur;

  ctx.save();
  if (morphVelocityBlur > 0.4) {
    ctx.filter = `blur(${morphVelocityBlur.toFixed(1)}px)`;
  }

  // Realistic soft studio elevation shadow under the black squircle / map viewport
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = lerp(34, 54, morphP) * collapseScale;
  ctx.shadowOffsetY = lerp(14, 22, morphP) * collapseScale;
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.roundRect(boxCx - curW * 0.5, boxCy - curH * 0.5, curW, curH, Math.max(0, curR));
  ctx.fill();
  ctx.restore();

  // Clip inside the morphing rounded black viewport
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(boxCx - curW * 0.5, boxCy - curH * 0.5, curW, curH, Math.max(0, curR));
  ctx.clip();

  // Pure matte obsidian map background
  ctx.fillStyle = '#050608';
  ctx.fillRect(boxCx - curW * 0.5, boxCy - curH * 0.5, curW, curH);

  // Subtle deep emergency-red atmospheric vignette inside map corners
  const [gr, gg, gb] = hexToRgb(copy.primaryAccentHex);
  const innerGlow = ctx.createRadialGradient(
    boxCx + curW * 0.18,
    boxCy + curH * 0.05,
    1,
    boxCx,
    boxCy,
    Math.max(10, Math.max(curW, curH) * 0.72)
  );
  innerGlow.addColorStop(0, `rgba(${gr}, ${gg}, ${gb}, 0.11)`);
  innerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = innerGlow;
  ctx.fillRect(boxCx - curW * 0.5, boxCy - curH * 0.5, curW, curH);

  // 1) ABM Wordmark inside squircle (fades cleanly as squircle expands into map!)
  const markAlpha = 1 - smoothstep(seg(t, 2.66, 2.95));
  if (markAlpha > 0.01) {
    drawAbmSquircleMark(ctx, boxCx, boxCy, sqSize * (1 - clickSquish), false, markAlpha);
  }

  // 2) TOP-DOWN ROAD, SERVICE BAKKIE, ELECTRIC-BLUE GPS RADAR & SPEECH BUBBLE (2.82 → 7.08s)
  if (t >= 2.82) {
    const roadShootP = easeOutQuart(seg(t, 2.86, 3.55)); // road shoots upward from bottom!
    const tiltP = easeInOutCubic(seg(t, 4.55, 5.38)); // exact reference ~14° clockwise road swing!
    const roadAngle = lerp(0, (14.5 * Math.PI) / 180, tiltP);

    // Vehicle drives smoothly up from bottom of map to stop dead-center beside blue GPS pin
    const driveP = easeOutQuart(seg(t, 3.22, 5.18));
    const brakingAmt = smoothstep(seg(t, 4.55, 5.25));

    // Scale internal map world proportionally to current viewport (so collapse shrinks smoothly!)
    ctx.save();
    ctx.translate(boxCx, boxCy);
    ctx.scale(collapseScale, collapseScale);

    const roadW = Math.round(isPortrait ? mapW * 0.28 : mapW * 0.22);
    const roadFullH = Math.hypot(mapW, mapH) * 1.15;

    // Customer GPS Pin position (right of the road, calm floating anchor)
    const pinX = isPortrait ? mapW * 0.26 : mapW * 0.24;
    const pinY = isPortrait ? mapH * 0.03 : mapH * 0.04;
    const pinPop = easeOutBack(seg(t, 2.95, 3.42), 1.4);

    // Calculate vehicle position in world space (after road rotation!) so the radar beam
    // locks onto the EXACT live coordinates of the moving & tilting bakkie!
    const vehLocalY = lerp(mapH * 0.62, mapH * 0.04, driveP);
    const vehLocalX = 0;
    const cosA = Math.cos(roadAngle);
    const sinA = Math.sin(roadAngle);
    const vehWorldX = vehLocalX * cosA - vehLocalY * sinA;
    const vehWorldY = vehLocalX * sinA + vehLocalY * cosA;

    // --------------------------------------------------------------
    // STUDIO ASPHALT ROAD & DASHED CENTER LANE STRIPES (Rotates +14.5°!)
    // --------------------------------------------------------------
    ctx.save();
    ctx.rotate(roadAngle);

    // Road shoots upward from bottom edge (yStart = mapH * 0.65 → -roadFullH * 0.5)
    const roadTopY = lerp(mapH * 0.58, -roadFullH * 0.5, roadShootP);
    const roadH = mapH * 0.68 - roadTopY + roadFullH * 0.35;

    // Soft studio asphalt tone
    const roadGrad = ctx.createLinearGradient(-roadW * 0.5, 0, roadW * 0.5, 0);
    roadGrad.addColorStop(0, '#B5B7BC');
    roadGrad.addColorStop(0.15, '#CACBCE');
    roadGrad.addColorStop(0.85, '#CACBCE');
    roadGrad.addColorStop(1, '#B5B7BC');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(-roadW * 0.5, roadTopY, roadW, roadH);

    // Crisp dashed dark charcoal lane markings
    const dashW = Math.max(5, roadW * 0.068);
    const dashH = Math.round(roadW * 0.26);
    const dashGap = Math.round(roadW * 0.24);
    const dashStep = dashH + dashGap;
    ctx.fillStyle = '#36383E';
    for (let dy = roadTopY + 14; dy < roadTopY + roadH; dy += dashStep) {
      ctx.fillRect(-dashW * 0.5, dy, dashW, dashH);
    }

    // --------------------------------------------------------------
    // SCULPTED TOP-DOWN WHITE ALBERTON BATTERY MART SERVICE BAKKIE
    // --------------------------------------------------------------
    const vehW = Math.round(roadW * 0.48);
    const vehH = Math.round(vehW * 2.02);
    if (layers.studioPhotos) {
      drawTopDownServiceVehicle(ctx, vehLocalX, vehLocalY, vehW, vehH, brakingAmt);
    }

    ctx.restore(); // end road rotation

    // --------------------------------------------------------------
    // ELECTRIC-BLUE GPS PIN & LIVE TRACKING VOLUMETRIC RADAR CONE!
    // (Sweeps searching first, then locks straight onto the bakkie!)
    // --------------------------------------------------------------
    if (pinPop > 0.01 && layers.liveWaveforms) {
      const [br, bg, bb] = hexToRgb(copy.primaryAccentHex);
      const targetAngle = Math.atan2(vehWorldY - pinY, vehWorldX - pinX);

      // Search sweep (2.95 → 4.15s) smoothly blending into live lock-on onto the bakkie!
      const lockP = easeInOutCubic(seg(t, 3.65, 4.45));
      const searchAngle =
        -Math.PI * 0.65 +
        Math.sin(seg(t, 2.95, 4.15) * Math.PI * 1.45) * 1.35 +
        seg(t, 2.95, 4.2) * 1.1;

      // Shortest angular blend from searchAngle → targetAngle
      let deltaA = targetAngle - searchAngle;
      while (deltaA > Math.PI) deltaA -= Math.PI * 2;
      while (deltaA < -Math.PI) deltaA += Math.PI * 2;
      const beamAngle = searchAngle + deltaA * lockP;

      const distToVeh = Math.hypot(vehWorldX - pinX, vehWorldY - pinY);
      const beamLen = lerp(mapW * 0.34, distToVeh * 1.12, lockP);
      const halfSpread = lerp(0.32, 0.25, lockP);

      // Volumetric translucent blue radar cone
      ctx.save();
      ctx.translate(pinX, pinY);
      ctx.rotate(beamAngle);
      const coneGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(10, beamLen));
      coneGrad.addColorStop(0, `rgba(${br},${bg},${bb}, 0.72)`);
      coneGrad.addColorStop(0.58, `rgba(${br},${bg},${bb}, 0.30)`);
      coneGrad.addColorStop(1, `rgba(${br},${bg},${bb}, 0.0)`);

      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, beamLen, -halfSpread, halfSpread);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Subtle living GPS sonar ripple ring around customer pin
      const ripple = ((t - 3.0) * 0.85) % 1;
      if (ripple > 0) {
        const ripR = Math.max(1, minDim * 0.025 + ripple * minDim * 0.052);
        ctx.strokeStyle = `rgba(${br},${bg},${bb}, ${(1 - ripple) * 0.42})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pinX, pinY, ripR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Luminous solid electric-blue GPS customer dot
      const pinR = Math.max(8, minDim * 0.029) * clamp01(pinPop);
      ctx.save();
      ctx.shadowColor = `rgba(${br},${bg},${bb}, 0.65)`;
      ctx.shadowBlur = 18;
      ctx.fillStyle = copy.primaryAccentHex;
      ctx.beginPath();
      ctx.arc(pinX, pinY, pinR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // --------------------------------------------------------------
    // CRISP BLACK SPEECH BUBBLE POP: "Battery’s here!" (4.95 → 6.55s)
    // --------------------------------------------------------------
    const bubblePop = easeOutBack(seg(t, 4.95, 5.42), 1.6);
    if (bubblePop > 0.02) {
      const bScale = clamp01(bubblePop * 1.02);
      const bubbleX = vehWorldX + roadW * 0.06;
      const bubbleY = vehWorldY - roadW * 0.78;
      const bFontSize = Math.round(minDim * (isPortrait ? 0.036 : 0.032));

      ctx.save();
      ctx.translate(bubbleX, bubbleY);
      ctx.scale(bScale, bScale);
      ctx.font = `700 ${bFontSize}px "Plus Jakarta Sans", sans-serif`;
      const textW = ctx.measureText(copy.selectionLeft).width;
      const bw = Math.max(minDim * 0.16, textW + bFontSize * 1.4);
      const bh = bFontSize * 2.05;
      const br = bh * 0.36;

      ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;

      ctx.fillStyle = '#090A0D';
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, br);
      ctx.fill();

      // Tiny crisp pointer triangle pointing down toward the bakkie
      ctx.shadowColor = 'transparent';
      ctx.beginPath();
      ctx.moveTo(-8, bh * 0.48);
      ctx.lineTo(8, bh * 0.48);
      ctx.lineTo(0, bh * 0.48 + 9);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(copy.selectionLeft, 0, 1);
      ctx.restore();
    }

    ctx.restore(); // end map world scale
  }

  ctx.restore(); // end rounded viewport clip
  ctx.restore(); // end velocity blur

  // ------------------------------------------------------------------
  // CLASSIC WHITE HAND POINTER CURSOR GLIDING IN & CLICKING SQUIRCLE (1.15 → 2.68s)
  // ------------------------------------------------------------------
  if (t >= 1.15 && t <= 2.75) {
    const glideP = easeOutQuart(seg(t, 1.18, 2.04));
    const cursorOut = 1 - smoothstep(seg(t, 2.52, 2.72));
    const curStartX = cx + sqSize * 0.55;
    const curStartY = cy + sqSize * 1.25;
    const curEndX = cx + sqSize * 0.04;
    const curEndY = cy + sqSize * 0.24;

    // Gentle curved approach arc
    const cxPos = lerp(curStartX, curEndX, glideP) + Math.sin(glideP * Math.PI) * (sqSize * 0.12);
    const cyPos = lerp(curStartY, curEndY, glideP) + clickSquish * 42;
    const cScale = (minDim / 900) * 1.48 * (1 - clickSquish * 0.65);

    ctx.save();
    ctx.globalAlpha = smoothstep(seg(t, 1.15, 1.38)) * cursorOut;
    drawPointingHandCursor(ctx, cxPos, cyPos, cScale);
    ctx.restore();
  }
}

// ============================================================================
// ACT 3 (7.10 → 11.00s): MINIMALIST KINETIC STATEMENTS + RGB VELOCITY MORPH!
// Exact reference Frames 18–25 aesthetic: pure bright studio whitespace,
// crisp black grotesque type, calm 1.30s holds, & subtle 0.14s RGB chromatic
// split velocity-morph transitions!
// ============================================================================
function renderAct3KineticStatements(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: AlbertonBatteryCustomCopy
) {
  const localT = t - 7.1; // 0 → 3.90s
  const cx = w * 0.5;
  const cy = h * 0.5;
  const isPortrait = h >= w * 0.92;
  const minDim = Math.min(w, h);

  drawLightStudioCyclorama(ctx, w, h);

  const statements = [
    { text: copy.selectionRight, start: 0.0, end: 1.3 }, // "Delivered in Alberton."
    { text: copy.punchLine1, start: 1.3, end: 2.6 },     // "Fitted on the spot."
    { text: copy.punchLine2, start: 2.6, end: 3.95 },    // "Battery & alternator tested."
  ];

  const fSize = Math.round(isPortrait ? w * 0.072 : minDim * 0.068);
  const maxW = w * 0.84;

  statements.forEach((st, idx) => {
    const enterWindow = idx === 0 ? 0.28 : 0.18;
    const exitWindow = 0.16;

    // Only draw around active window
    if (localT < st.start - 0.06 || localT > st.end + 0.08) return;

    const inP = easeOutQuart(seg(localT, st.start, st.start + enterWindow));
    const outP = idx < 2 ? easeInOutCubic(seg(localT, st.end - exitWindow, st.end + 0.02)) : 0;

    const alpha = smoothstep(seg(localT, st.start, st.start + 0.12)) * (1 - outP);
    if (alpha <= 0.01) return;

    // Exact reference Frames 20 & 23: subtle RGB chromatic split + horizontal blur right on flip!
    const snapIn = idx > 0 ? (1 - inP) : 0;
    const snapOut = outP;
    const chromaticAmt = Math.max(snapIn, snapOut);
    const scaleX = lerp(1.0, 0.92, snapOut) * lerp(1.06, 1.0, inP);
    const scaleY = lerp(1.0, 0.96, chromaticAmt);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);
    ctx.textBaseline = 'middle';

    // Chromatic emergency-red fringe ONLY during the fast 0.14s transition snap!
    if (chromaticAmt > 0.06) {
      const splitPx = chromaticAmt * 7.5;
      ctx.save();
      ctx.filter = `blur(${(chromaticAmt * 3.2).toFixed(1)}px)`;
      ctx.globalAlpha = alpha * chromaticAmt * 0.55;
      ctx.fillStyle = copy.primaryAccentHex || '#E11D2E';
      drawFittedText(
        ctx,
        st.text,
        -splitPx,
        0,
        maxW,
        fSize,
        '"Plus Jakarta Sans", sans-serif',
        600,
        'center'
      );
      ctx.fillStyle = '#FF4D5E';
      drawFittedText(
        ctx,
        st.text,
        splitPx,
        0,
        maxW,
        fSize,
        '"Plus Jakarta Sans", sans-serif',
        600,
        'center'
      );
      ctx.restore();
    }

    // Main razor-crisp pure jet-black text
    ctx.save();
    ctx.globalAlpha = alpha;
    if (chromaticAmt > 0.08) {
      ctx.filter = `blur(${(chromaticAmt * 2.2).toFixed(1)}px)`;
    }
    ctx.fillStyle = '#0A0B0E';
    drawFittedText(
      ctx,
      st.text,
      0,
      0,
      maxW,
      fSize,
      '"Plus Jakarta Sans", sans-serif',
      600,
      'center'
    );
    ctx.restore();

    ctx.restore();
  });
}

// ============================================================================
// ACT 4 (11.00 → 14.00s): ICONIC POLARITY-INVERSION WHITE-SQUIRCLE COLLAPSE
// Exact reference Frames 26–32:
//   • Pure #000000 obsidian fills behind
//   • Full-bleed white studio shrinks inward with dreamy edge blur bloom
//     directly into a crisp white ABM rounded squircle
//   • White ABM squircle glides smoothly aside with velocity blur, revealing
//     "Alberton Battery Mart" + "We come to you." (regular + italic pairing!)
//     and 28 St Columb Rd, New Redruth held rock-solid for the final 1.75s!
// ============================================================================
function renderAct4PolarityFlipEndcard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  layers: AlbertonBatteryLayerFlags,
  copy: AlbertonBatteryCustomCopy
) {
  const localT = t - 11.0; // 0 → 3.00s
  const cx = w * 0.5;
  const cy = h * 0.5;
  const isPortrait = h >= w * 0.92;
  const minDim = Math.min(w, h);

  // Pure pitch black canvas (exact reference Frames 26–32!)
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  // Phase 1 (0.00 → 0.62s): Full white studio collapses into centered white squircle!
  const collapseP = easeInOutQuart(seg(localT, 0.0, 0.62));
  // Phase 2 (0.72 → 1.24s): White squircle glides aside to unmask brand & tagline!
  const slideP = easeInOutQuart(seg(localT, 0.72, 1.24));

  const sqSize = Math.round(isPortrait ? w * 0.265 : minDim * 0.34);

  // Morphing white box dimensions
  const curW = lerp(w, sqSize, collapseP);
  const curH = lerp(h, sqSize, collapseP);
  const curR = lerp(0, sqSize * 0.22, collapseP);

  // Target settled squircle position after slide
  const sqTargetX = isPortrait ? cx : cx - w * 0.21;
  const sqTargetY = isPortrait ? h * 0.275 : cy;
  const sqX = lerp(cx, sqTargetX, slideP);
  const sqY = lerp(cy, sqTargetY, slideP);

  // Dreamy Frame-26 collapse bloom + Frame-28 directional slide blur!
  const bloomBlur =
    Math.sin(collapseP * Math.PI) * 9.5 + Math.sin(slideP * Math.PI) * 3.8;

  // Minimalist phone handset vector icon drawn cleanly inside the contact pill
  const drawPhoneIcon = (ix: number, iy: number, r: number, color: string) => {
    ctx.save();
    ctx.translate(ix, iy);
    const s = r / 12;
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-7.2, -9.2);
    ctx.bezierCurveTo(-9.2, -8.8, -10.5, -6.5, -10.0, -3.5);
    ctx.bezierCurveTo(-9.0, 2.2, -2.2, 9.0, 3.5, 10.0);
    ctx.bezierCurveTo(6.5, 10.5, 8.8, 9.2, 9.2, 7.2);
    ctx.lineTo(9.8, 4.2);
    ctx.bezierCurveTo(10.0, 3.0, 9.2, 2.0, 8.0, 1.6);
    ctx.lineTo(4.6, 0.5);
    ctx.bezierCurveTo(3.5, 0.2, 2.4, 0.6, 1.8, 1.5);
    ctx.lineTo(0.4, 3.4);
    ctx.bezierCurveTo(-1.8, 2.2, -2.2, 1.8, -3.4, -0.4);
    ctx.lineTo(-1.5, -1.8);
    ctx.bezierCurveTo(-0.6, -2.4, -0.2, -3.5, -0.5, -4.6);
    ctx.lineTo(-1.6, -8.0);
    ctx.bezierCurveTo(-2.0, -9.2, -3.0, -10.0, -4.2, -9.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // High-contrast white stadium pill with big bold phone number ("010 109 6211")
  const drawPhonePill = (
    anchorX: number,
    anchorY: number,
    maxPillW: number,
    fontSize: number,
    align: 'center' | 'left',
    revealP: number
  ) => {
    const phone = (copy.phoneNumber || '010 109 6211').trim();
    if (!phone || revealP <= 0.01) return;

    const popScale = lerp(0.86, 1.0, easeOutBack(revealP, 1.35));
    const liftY = (1 - easeOutQuart(revealP)) * 18;

    ctx.save();
    ctx.globalAlpha *= smoothstep(revealP);

    // Measure text and fit comfortably inside maxPillW
    let drawSize = fontSize;
    ctx.font = `800 ${drawSize}px "Plus Jakarta Sans", sans-serif`;
    let textW = ctx.measureText(phone).width;
    let iconR = drawSize * 0.42;
    let iconGap = drawSize * 0.42;
    let padX = drawSize * 0.85;
    let pillW = padX * 2 + iconR * 2 + iconGap + textW;

    if (pillW > maxPillW && pillW > 0) {
      const k = maxPillW / pillW;
      drawSize = Math.max(18, drawSize * k);
      ctx.font = `800 ${drawSize}px "Plus Jakarta Sans", sans-serif`;
      textW = ctx.measureText(phone).width;
      iconR = drawSize * 0.42;
      iconGap = drawSize * 0.42;
      padX = drawSize * 0.85;
      pillW = padX * 2 + iconR * 2 + iconGap + textW;
    }

    const pillH = Math.round(drawSize * 1.98);
    const pillR = pillH * 0.5;
    const centerX = align === 'center' ? anchorX : anchorX + pillW * 0.5;
    const centerY = anchorY + liftY;

    ctx.translate(centerX, centerY);
    ctx.scale(popScale, popScale);

    // Subtle crisp elevation glow on pure black
    ctx.save();
    ctx.shadowColor = 'rgba(255, 255, 255, 0.22)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillR);
    ctx.fill();
    ctx.restore();

    // Inner layout: crisp emergency-red handset icon + razor-sharp jet-black number
    const contentW = iconR * 2 + iconGap + textW;
    const startX = -contentW * 0.5;
    drawPhoneIcon(startX + iconR, 0, iconR, copy.primaryAccentHex || '#E11D2E');

    ctx.fillStyle = '#08080A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${drawSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(phone, startX + iconR * 2 + iconGap, drawSize * 0.03);

    ctx.restore();
  };

  // ------------------------------------------------------------------
  // WHITE TEXT LOCKUP UNMASKING CLEANLY BEHIND THE GLIDING SQUIRCLE
  // ------------------------------------------------------------------
  if (slideP > 0.02) {
    const textReveal = easeOutQuint(seg(localT, 0.8, 1.38));
    const pillReveal = seg(localT, 0.94, 1.48);
    const subReveal = easeOutQuart(seg(localT, 1.08, 1.62));

    // Split tagline into regular + italic word (exact Uber "Move smarter." elegance!)
    const tagWords = copy.addressLine.trim().split(/\s+/);
    const italicLast = tagWords.length > 1 ? tagWords[tagWords.length - 1] : '';
    const regularLead =
      tagWords.length > 1 ? `${tagWords.slice(0, -1).join(' ')} ` : copy.addressLine;

    if (isPortrait) {
      const padX = Math.round(w * 0.075);
      const maxW = w - padX * 2;
      const brandY = h * 0.468;
      const tagY = h * 0.538;
      const pillY = h * 0.678;
      const addrY = h * 0.816;
      const footY = h * 0.882;

      // Brand Name
      ctx.save();
      ctx.globalAlpha = textReveal;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      drawFittedText(
        ctx,
        copy.brandName,
        cx,
        brandY + (1 - textReveal) * 20,
        maxW,
        Math.round(w * 0.066),
        '"Plus Jakarta Sans", sans-serif',
        700,
        'center'
      );

      // Iconic Regular + Italic Tagline ("We come to you.")
      const tagSize = Math.round(w * 0.056);
      ctx.font = `400 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
      const leadW = ctx.measureText(regularLead).width;
      ctx.font = `italic 300 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
      const italW = ctx.measureText(italicLast).width;
      const totalW = leadW + italW;
      const scaleFix = totalW > maxW ? maxW / totalW : 1;
      const drawTagSize = tagSize * scaleFix;

      ctx.font = `400 ${drawTagSize}px "Plus Jakarta Sans", sans-serif`;
      const dLeadW = ctx.measureText(regularLead).width;
      ctx.font = `italic 300 ${drawTagSize}px "Plus Jakarta Sans", sans-serif`;
      const dItalW = ctx.measureText(italicLast).width;
      const startX = cx - (dLeadW + dItalW) * 0.5;
      const drawY = tagY + (1 - textReveal) * 20;

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.font = `400 ${drawTagSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(regularLead, startX, drawY);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.76)';
      ctx.font = `italic 300 ${drawTagSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(italicLast, startX + dLeadW, drawY);
      ctx.restore();

      // Big, high-contrast contact number pill ("010 109 6211")
      drawPhonePill(cx, pillY, maxW * 0.96, Math.round(w * 0.072), 'center', pillReveal);

      // Quiet address & brands strip
      ctx.save();
      ctx.globalAlpha = subReveal;
      ctx.textBaseline = 'middle';

      ctx.fillStyle = '#D1D5DB';
      drawFittedText(
        ctx,
        copy.directionNote,
        cx,
        addrY + (1 - subReveal) * 12,
        maxW,
        Math.round(w * 0.035),
        '"DM Sans", sans-serif',
        500,
        'center'
      );

      if (layers.brandStripFooter) {
        ctx.fillStyle = '#7C8492';
        drawFittedText(
          ctx,
          `${copy.brandsLine}  ·  ${copy.warrantyNote}`,
          cx,
          footY + (1 - subReveal) * 10,
          maxW,
          Math.round(w * 0.028),
          '"DM Sans", sans-serif',
          500,
          'center'
        );
      }
      ctx.restore();
    } else {
      // 16:9 WIDESCREEN: Exact Uber left-squircle + right-aligned unmask layout + big contact pill
      const textLeft = sqTargetX + sqSize * 0.5 + w * 0.05;
      const maxW = w - textLeft - w * 0.06;

      ctx.save();
      ctx.beginPath();
      ctx.rect(sqX + sqSize * 0.45, 0, w, h);
      ctx.clip();

      ctx.globalAlpha = textReveal;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      drawFittedText(
        ctx,
        copy.brandName,
        textLeft - (1 - textReveal) * 32,
        cy - minDim * 0.165,
        maxW,
        Math.round(minDim * 0.062),
        '"Plus Jakarta Sans", sans-serif',
        700,
        'left'
      );

      // Regular + Italic tagline ("We come to you.")
      const tagSize = Math.round(minDim * 0.052);
      const tx = textLeft - (1 - textReveal) * 28;
      const ty = cy - minDim * 0.08;
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.font = `400 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(regularLead, tx, ty);
      const leadW = ctx.measureText(regularLead).width;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
      ctx.font = `italic 300 ${tagSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(italicLast, tx + leadW, ty);

      // Big, high-contrast contact number pill ("010 109 6211")
      drawPhonePill(
        textLeft,
        cy + minDim * 0.065,
        maxW,
        Math.round(minDim * 0.062),
        'left',
        pillReveal
      );

      ctx.globalAlpha = subReveal;
      ctx.fillStyle = '#9CA3AF';
      drawFittedText(
        ctx,
        copy.directionNote,
        textLeft,
        cy + minDim * 0.195,
        maxW,
        Math.round(minDim * 0.03),
        '"DM Sans", sans-serif',
        500,
        'left'
      );
      if (layers.brandStripFooter) {
        ctx.fillStyle = '#6B7280';
        drawFittedText(
          ctx,
          `${copy.brandsLine}  ·  ${copy.warrantyNote}`,
          textLeft,
          cy + minDim * 0.252,
          maxW,
          Math.round(minDim * 0.024),
          '"DM Sans", sans-serif',
          500,
          'left'
        );
      }

      ctx.restore();
    }
  }

  // ------------------------------------------------------------------
  // MORPHING PURE-WHITE SQUIRCLE (Collapses from full screen → crisp ABM icon!)
  // ------------------------------------------------------------------
  ctx.save();
  if (bloomBlur > 0.35) {
    ctx.filter = `blur(${bloomBlur.toFixed(1)}px)`;
  }

  // White studio surface morphing into the inverted white squircle
  ctx.fillStyle = '#F5F5F6';
  ctx.beginPath();
  ctx.roundRect(sqX - curW * 0.5, sqY - curH * 0.5, curW, curH, curR);
  ctx.fill();

  // Last statement from Act 3 rapidly dissolves inside the collapsing white box (0.00 → 0.16s)
  const lingerTextAlpha = 1 - smoothstep(seg(localT, 0.0, 0.16));
  if (lingerTextAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = lingerTextAlpha;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0A0B0E';
    drawFittedText(
      ctx,
      copy.punchLine2,
      cx,
      cy,
      w * 0.84,
      Math.round(isPortrait ? w * 0.072 : minDim * 0.068),
      '"Plus Jakarta Sans", sans-serif',
      600,
      'center'
    );
    ctx.restore();
  }

  // Crisp black ABM monogram fades cleanly onto the white squircle as it locks!
  const abmReveal = smoothstep(seg(localT, 0.42, 0.66));
  if (abmReveal > 0.01) {
    drawAbmSquircleMark(ctx, sqX, sqY, sqSize, true, abmReveal);
  }

  ctx.restore();
}

/**
 * Continuous restrained bottom brand heading ("Alberton Battery Mart")
 * Runs rock-steady from 0.00s all the way until the pure-black outro (11.00s)
 * in the clean bottom studio margin without disturbing any Act 1–3 choreography.
 */
function renderContinuousBottomBrandHeading(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: AlbertonBatteryCustomCopy
) {
  if (t >= 11.0) return;

  const fadeIn = smoothstep(seg(t, 0.0, 0.28));
  const fadeOut = 1 - smoothstep(seg(t, 10.78, 11.0));
  const alpha = fadeIn * fadeOut;
  if (alpha <= 0.01) return;

  const isPortrait = h >= w * 0.92;
  const minDim = Math.min(w, h);
  const cx = w * 0.5;
  const y = isPortrait ? h * 0.916 : h * 0.932;
  const fSize = Math.round(isPortrait ? w * 0.036 : minDim * 0.03);
  const accentColor = copy.primaryAccentHex || '#E11D2E';

  ctx.save();
  ctx.globalAlpha = alpha;

  // Crisp tiny emergency-red accent bar centered cleanly above the brand heading
  const barW = Math.round(fSize * 0.78);
  const barH = Math.max(2.5, Math.round(fSize * 0.085));
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(cx - barW * 0.5, y - fSize * 0.95, barW, barH, barH * 0.5);
  ctx.fill();

  // Clean, bold, phone-readable "Alberton Battery Mart" heading in deep studio obsidian
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111316';
  drawFittedText(
    ctx,
    copy.brandName || 'Alberton Battery Mart',
    cx,
    y,
    w * 0.84,
    fSize,
    '"Plus Jakarta Sans", sans-serif',
    700,
    'center'
  );

  ctx.restore();
}

// ============================================================================
// MASTER COMPOSITOR — 14.00s REVERSE-ENGINEERED MINIMALIST DELIVERY FILM
// ============================================================================
export function renderAlbertonBatteryFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: AlbertonBatteryLayerFlags = DEFAULT_ALBERTON_BATTERY_LAYERS,
  copy: AlbertonBatteryCustomCopy = DEFAULT_ALBERTON_BATTERY_COPY
): void {
  const t =
    ((timeSec % ALBERTON_BATTERY_DURATION) + ALBERTON_BATTERY_DURATION) %
    ALBERTON_BATTERY_DURATION;

  ctx.save();

  if (t < 7.1) {
    // Acts 1 & 2: Elastic black squircle → hand cursor tap → road map, white bakkie,
    // emergency-red radar cone, 14° tilt, "Battery's here!" & smooth contraction
    renderAct1And2SquircleToMap(ctx, width, height, t, layers, copy);
  } else if (t < 11.0) {
    // Act 3: 3 calm 1.30s minimalist statements with RGB chromatic velocity-morph flips
    renderAct3KineticStatements(ctx, width, height, t, copy);
  } else {
    // Act 4: Full-screen white studio collapses into white ABM squircle on pure black!
    renderAct4PolarityFlipEndcard(ctx, width, height, t, layers, copy);
  }

  // Persistent bottom "Alberton Battery Mart" heading from 0.00s until the outro (11.00s)
  if (t < 11.0) {
    renderContinuousBottomBrandHeading(ctx, width, height, t, copy);
  }

  ctx.restore();
}
