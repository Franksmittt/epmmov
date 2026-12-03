import {
  AspectMode,
  CustomCopy,
  LayerFlags,
  LOOP_DURATION,
  STAGE_H,
  STAGE_W,
  clamp,
  easeInExpo,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  easeOutQuart,
  invLerp,
  lerp,
  lerpColor,
  smoothstep,
} from './timeline';

// --- Vector Primitive Helpers ---

function traceFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotationRad: number,
  concavity = 0.13
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationRad);
  const c = radius * concavity;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(c, -c, radius, 0);
  ctx.quadraticCurveTo(c, c, 0, radius);
  ctx.quadraticCurveTo(-c, c, -radius, 0);
  ctx.quadraticCurveTo(-c, -c, 0, -radius);
  ctx.closePath();
  ctx.restore();
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

/**
 * Generates an arc-length-sampled closed polyline for a rounded rectangle,
 * starting at the bottom-left horizontal tangent, traveling CLOCKWISE:
 * bottom-left arc -> left edge UP -> top-left arc -> top edge RIGHT ->
 * top-right arc -> right edge DOWN -> bottom-right arc -> bottom edge LEFT.
 */
interface Point2D {
  x: number;
  y: number;
}

function buildRoundedRectPerimeter(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  samplesPerCorner = 24
): Point2D[] {
  const pts: Point2D[] = [];
  const pushArc = (cx: number, cy: number, startAng: number, endAng: number) => {
    for (let i = 0; i <= samplesPerCorner; i++) {
      const a = lerp(startAng, endAng, i / samplesPerCorner);
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  };
  const pushLine = (x1: number, y1: number, x2: number, y2: number, steps: number) => {
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      pts.push({ x: lerp(x1, x2, u), y: lerp(y1, y2, u) });
    }
  };

  // Start slightly on bottom edge near bottom-left, curve up around bottom-left corner
  pushLine(x + r + 130, y + h, x + r, y + h, 18);
  pushArc(x + r, y + h - r, Math.PI / 2, Math.PI);
  // Left edge going UP
  pushLine(x, y + h - r, x, y + r, 24);
  // Top-left corner
  pushArc(x + r, y + r, Math.PI, Math.PI * 1.5);
  // Top edge going RIGHT
  pushLine(x + r, y, x + w - r, y, 56);
  // Top-right corner
  pushArc(x + w - r, y + r, Math.PI * 1.5, Math.PI * 2);
  // Right edge going DOWN
  pushLine(x + w, y + r, x + w, y + h - r, 24);
  // Bottom-right corner
  pushArc(x + w - r, y + h - r, 0, Math.PI / 2);
  // Bottom edge going LEFT back to start
  pushLine(x + w - r, y + h, x + r + 130, y + h, 42);

  return pts;
}

// Precompute canonical prompt box geometry
const BOX_W = 592;
const BOX_H = 264;
const BOX_R = 46;
const BOX_X = (STAGE_W - BOX_W) / 2; // 64
const BOX_Y = (STAGE_H - BOX_H) / 2; // 508
const BOX_CX = STAGE_W / 2; // 360
const BOX_CY = STAGE_H / 2; // 640

const PERIMETER_POINTS = buildRoundedRectPerimeter(BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);

// Compute cumulative arc length along perimeter
const PERIMETER_CUM_LEN: number[] = [0];
for (let i = 1; i < PERIMETER_POINTS.length; i++) {
  const dx = PERIMETER_POINTS[i].x - PERIMETER_POINTS[i - 1].x;
  const dy = PERIMETER_POINTS[i].y - PERIMETER_POINTS[i - 1].y;
  PERIMETER_CUM_LEN.push(PERIMETER_CUM_LEN[i - 1] + Math.hypot(dx, dy));
}
const TOTAL_PERIMETER_LEN = PERIMETER_CUM_LEN[PERIMETER_CUM_LEN.length - 1];

function samplePerimeter(sNorm: number): Point2D {
  const target = (((sNorm % 1) + 1) % 1) * TOTAL_PERIMETER_LEN;
  let lo = 0;
  let hi = PERIMETER_CUM_LEN.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (PERIMETER_CUM_LEN[mid] <= target) lo = mid;
    else hi = mid;
  }
  const segLen = PERIMETER_CUM_LEN[hi] - PERIMETER_CUM_LEN[lo];
  const frac = segLen > 1e-5 ? (target - PERIMETER_CUM_LEN[lo]) / segLen : 0;
  return {
    x: lerp(PERIMETER_POINTS[lo].x, PERIMETER_POINTS[hi].x, frac),
    y: lerp(PERIMETER_POINTS[lo].y, PERIMETER_POINTS[hi].y, frac),
  };
}

function drawPerimeterSubpath(
  ctx: CanvasRenderingContext2D,
  sStart: number,
  sEnd: number,
  steps = 80
) {
  if (sEnd <= sStart) return;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const s = lerp(sStart, sEnd, i / steps);
    const p = samplePerimeter(s);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
}

// Deterministic pseudo-random helper for jittering electric glyph echoes
function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// --- Offscreen Glow Buffer Cache (half-res 360x640 for 4x faster velvety Gaussian bloom) ---
const GLOW_SCALE = 0.5;
let glowCanvas: HTMLCanvasElement | null = null;
let glowCtx: CanvasRenderingContext2D | null = null;

function getGlowBuffer(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (!glowCanvas) {
    glowCanvas = document.createElement('canvas');
    glowCanvas.width = Math.round(STAGE_W * GLOW_SCALE);
    glowCanvas.height = Math.round(STAGE_H * GLOW_SCALE);
    glowCtx = glowCanvas.getContext('2d')!;
  }
  return { canvas: glowCanvas, ctx: glowCtx! };
}

// --- ACT 1: 4-Pointed Sparkle Prism Intro (0.00s - 1.62s) ---

function renderAct1Star(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: LayerFlags
) {
  if (t < 0 || t > 1.64) return;

  if (t < 0.62) {
    // Hollow white growing star right-of-center
    const u = invLerp(0.0, 0.62, t);
    const alpha = smoothstep(invLerp(0.0, 0.08, t));
    const x = lerp(608, 536, easeInOutCubic(u));
    const y = lerp(612, 608, u);
    const growth = 9 + 14 * u + 36 * easeInExpo(u);
    const rot = lerp(-0.14, 0.14, u);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowBlur = lerp(6, 22, easeInExpo(u));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = lerp(2.2, 4.2, u);
      traceFourPointStar(ctx, x, y, growth, rot, 0.14);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = lerp(1.6, 2.8, u);
    traceFourPointStar(ctx, x, y, growth, rot, 0.14);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (t < 1.12) {
    // Solid RGB prism burst + shrinking upward-left arc flight
    const u = invLerp(0.62, 1.12, t);
    const flight = easeOutCubic(u);

    // Quadratic bezier arc from (536, 608) through (350, 520) to (118, 512)
    const p0x = 536, p0y = 608;
    const p1x = 340, p1y = 516;
    const p2x = 118, p2y = 512;
    const inv = 1 - flight;
    const x = inv * inv * p0x + 2 * inv * flight * p1x + flight * flight * p2x;
    const y = inv * inv * p0y + 2 * inv * flight * p1y + flight * flight * p2y;

    // Dramatic burst peak right at 0.64s then rapid shrink
    const burstPop = t < 0.65 ? lerp(52, 74, invLerp(0.62, 0.65, t)) : lerp(74, 12, Math.pow(invLerp(0.65, 1.12, t), 0.52));
    const rot = lerp(0.14, 0.78, flight);

    // Exact spectral stops observed in 20fps strip:
    // Crimson -> Hot Magenta -> Royal Blue -> Cyan -> Emerald Green
    let fillColor = '#FF1230';
    if (u < 0.14) {
      fillColor = lerpColor('#FF1230', '#FF1464', invLerp(0.0, 0.14, u));
    } else if (u < 0.30) {
      fillColor = lerpColor('#FF1464', '#C81CFF', invLerp(0.14, 0.30, u));
    } else if (u < 0.52) {
      fillColor = lerpColor('#C81CFF', '#1E5BFF', invLerp(0.30, 0.52, u));
    } else if (u < 0.68) {
      fillColor = lerpColor('#1E5BFF', '#28C8FF', invLerp(0.52, 0.68, u));
    } else {
      fillColor = lerpColor('#28C8FF', '#24F260', invLerp(0.68, 0.92, u));
    }

    ctx.save();
    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = fillColor;
      ctx.shadowBlur = lerp(42, 14, u);
      ctx.fillStyle = fillColor;
      ctx.globalAlpha = 0.65;
      traceFourPointStar(ctx, x, y, burstPop * 1.06, rot, 0.15);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = fillColor;
    traceFourPointStar(ctx, x, y, burstPop, rot, 0.15);
    ctx.fill();
    ctx.restore();
    return;
  }

  // 1.12s - 1.62s: Tiny hollow resting white outline star at upper-left
  const u = invLerp(1.12, 1.62, t);
  const fadeOut = 1 - smoothstep(invLerp(1.42, 1.62, t));
  const x = lerp(118, 134, u);
  const y = lerp(512, 504, u);
  const r = lerp(12, 9.5, u);

  ctx.save();
  ctx.globalAlpha = fadeOut * 0.85;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  traceFourPointStar(ctx, x, y, r, 0.08, 0.14);
  ctx.stroke();
  ctx.restore();
}

// --- ACT 2 & 3: Horizon Line, "Don't Skip" Kinetic Typing & Orbiting Pill (1.02s - 4.18s) ---

function renderAct2And3(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: LayerFlags,
  copy: CustomCopy
) {
  if (t < 1.02 || t > 4.20) return;

  // Compute 2.5D camera transform matching exact roll & push-in from the video
  let camScale = 1.0;
  let camRotDeg = 0;
  let camTx = 0;
  let camTy = 0;

  if (layers.cameraMotion) {
    if (t < 1.62) {
      camScale = 1.0;
      camRotDeg = 0;
    } else if (t < 2.52) {
      // Tilts upward-right (-4.3 deg) & gently zooms in during typing
      const u = easeInOutCubic(invLerp(1.62, 2.30, t));
      camRotDeg = lerp(0, -4.3, u);
      camScale = lerp(1.0, 1.13, u);
      camTx = lerp(0, -12, u);
    } else if (t < 2.86) {
      // Dynamic sweep from -4.3 deg through 0 to +5.4 deg as pill pops in!
      const u = easeInOutCubic(invLerp(2.52, 2.86, t));
      camRotDeg = lerp(-4.3, 5.4, u);
      camScale = lerp(1.13, 1.11, u);
      camTx = lerp(-12, 4, u);
    } else if (t < 3.55) {
      // Smoothly settles back to 0 deg level horizon
      const u = easeOutCubic(invLerp(2.86, 3.55, t));
      camRotDeg = lerp(5.4, 0.0, u);
      camScale = lerp(1.11, 1.16, u);
      camTx = lerp(4, 0, u);
    } else {
      // Gentle slow creep forward before punch transition
      const u = invLerp(3.55, 4.18, t);
      camRotDeg = 0;
      camScale = lerp(1.16, 1.24, easeInExpo(u * 0.8));
      camTx = lerp(0, -14, easeInExpo(u * 0.7));
    }
  }

  ctx.save();
  ctx.translate(STAGE_W / 2 + camTx, STAGE_H / 2 + camTy);
  ctx.rotate((camRotDeg * Math.PI) / 180);
  ctx.scale(camScale, camScale);
  ctx.translate(-STAGE_W / 2, -STAGE_H / 2);

  // 1. Minimalist Horizon Line & Plasma Beam (1.02s - 2.60s)
  const lineY = 668;
  const lineLeft = 140;
  const lineRight = 580;
  const lineW = lineRight - lineLeft;

  if (t >= 1.02 && t <= 2.62) {
    const baseFadeIn = smoothstep(invLerp(1.02, 1.26, t));
    const baseFadeOut = 1 - smoothstep(invLerp(2.38, 2.60, t));
    const lineAlpha = baseFadeIn * baseFadeOut;

    // Subtle dark indigo base underline
    ctx.save();
    ctx.globalAlpha = lineAlpha * 0.75;
    ctx.strokeStyle = '#232B7A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lineLeft, lineY);
    ctx.lineTo(lineRight, lineY);
    ctx.stroke();
    ctx.restore();

    // Blinking vertical caret before typing starts (1.06s - 1.66s)
    if (t >= 1.06 && t < 1.66) {
      const blink = 0.25 + 0.55 * Math.pow(Math.sin((t - 1.06) * Math.PI * 3.4), 2);
      ctx.save();
      ctx.globalAlpha = blink * baseFadeIn;
      ctx.strokeStyle = 'rgba(225, 232, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(192, lineY - 38);
      ctx.lineTo(192, lineY - 12);
      ctx.stroke();
      ctx.restore();
    }

    // Luminous Red/Cyan/Blue Plasma Horizon Beam during typing (1.64s - 2.58s)
    if (t >= 1.64 && t <= 2.58) {
      const beamIn = smoothstep(invLerp(1.64, 1.78, t));
      const beamOut = 1 - smoothstep(invLerp(2.26, 2.56, t));
      const beamAlpha = beamIn * beamOut;
      const typeProg = clamp(invLerp(1.65, 2.24, t), 0, 1);
      const headX = lerp(215, 470, easeOutCubic(typeProg));
      const redX = lerp(195, 315, typeProg);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (layers.outerBloom) {
        // Warm crimson/scarlet spill under left side of the line
        ctx.save();
        ctx.beginPath();
        ctx.rect(lineLeft - 40, lineY - 6, lineW + 80, 130);
        ctx.clip();

        const redGlow = ctx.createRadialGradient(redX, lineY + 4, 2, redX, lineY + 14, 115);
        redGlow.addColorStop(0, `rgba(255, 58, 42, ${0.65 * beamAlpha})`);
        redGlow.addColorStop(0.45, `rgba(220, 38, 38, ${0.28 * beamAlpha})`);
        redGlow.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = redGlow;
        ctx.fillRect(lineLeft - 40, lineY - 10, lineW + 80, 140);

        // Deep electric blue / cyan spill beneath active typing head
        const blueGlow = ctx.createRadialGradient(headX, lineY + 2, 4, headX, lineY + 24, 155);
        blueGlow.addColorStop(0, `rgba(110, 225, 255, ${0.72 * beamAlpha})`);
        blueGlow.addColorStop(0.32, `rgba(37, 99, 235, ${0.58 * beamAlpha})`);
        blueGlow.addColorStop(0.7, `rgba(29, 78, 216, ${0.18 * beamAlpha})`);
        blueGlow.addColorStop(1, 'rgba(29, 78, 216, 0)');
        ctx.fillStyle = blueGlow;
        ctx.fillRect(lineLeft - 40, lineY - 10, lineW + 80, 150);
        ctx.restore();
      }

      // Razor-bright horizontal filament right along y = lineY
      const lineGrad = ctx.createLinearGradient(lineLeft, lineY, lineRight, lineY);
      const redStop = clamp((redX - lineLeft) / lineW, 0.08, 0.65);
      const headStop = clamp((headX - lineLeft) / lineW, redStop + 0.08, 0.92);
      lineGrad.addColorStop(0, 'rgba(255, 60, 40, 0)');
      lineGrad.addColorStop(redStop, `rgba(255, 92, 68, ${0.88 * beamAlpha})`);
      lineGrad.addColorStop(headStop, `rgba(195, 244, 255, ${1.0 * beamAlpha})`);
      lineGrad.addColorStop(Math.min(1, headStop + 0.18), `rgba(56, 189, 248, ${0.42 * beamAlpha})`);
      lineGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');

      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lineLeft, lineY);
      ctx.lineTo(lineRight, lineY);
      ctx.stroke();

      // Secondary soft glow on the filament
      if (layers.outerBloom) {
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. "Don't Skip" Kinetic Typography with Electric Cyan Sparkle Echoes (1.65s - 4.16s)
  const phrase = copy.introPhrase || "Don't Skip";
  const typeStart = 1.65;
  const typeEnd = 2.22;
  const textFadeOut = 1 - smoothstep(invLerp(3.96, 4.16, t));

  ctx.save();
  ctx.font = '400 37px "DM Sans", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const totalTextW = ctx.measureText(phrase).width;
  // Optical center balance: shifts subtly right when pill appears, matching hero frame
  const startX = lerp(218, 206, smoothstep(invLerp(2.50, 2.85, t)));
  const textY = 648;

  let activeTipX = startX;
  const charDur = (typeEnd - typeStart) / Math.max(1, phrase.length);

  if (t >= typeStart && textFadeOut > 0.001) {
    let cursorX = startX;
    for (let i = 0; i < phrase.length; i++) {
      const ch = phrase[i];
      const charAppear = typeStart + i * charDur;
      const w = ctx.measureText(ch).width;
      if (t >= charAppear) {
        const age = t - charAppear;
        const fresh = 1 - clamp(age / 0.16, 0, 1);

        // Fresh character electric cyan glow & jittering micro-stroke echoes
        if (fresh > 0 && layers.typingSpark && ch.trim() !== '') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fresh * textFadeOut;

          // Electric cyan halo on freshly revealed letter
          ctx.fillStyle = '#7DD3FC';
          ctx.shadowColor = '#00D4FF';
          ctx.shadowBlur = 18 * fresh;
          ctx.fillText(ch, cursorX, textY);

          // Kinetic electric scribble strokes dancing around the incoming glyph
          const frameTick = Math.floor(t * 45);
          ctx.strokeStyle = `rgba(125, 226, 255, ${0.85 * fresh})`;
          ctx.lineWidth = 1.3;
          for (let s = 0; s < 3; s++) {
            const jx = (hash01(frameTick * 13 + i * 7 + s * 3) - 0.5) * 14 * fresh;
            const jy = (hash01(frameTick * 19 + i * 11 + s * 5) - 0.5) * 18 * fresh;
            const len = 8 + hash01(frameTick + s * 17) * 12;
            ctx.beginPath();
            ctx.moveTo(cursorX + w * 0.5 + jx, textY - 12 + jy);
            ctx.quadraticCurveTo(
              cursorX + w * 0.5 + jx * 1.4,
              textY - 16 + jy - len * 0.5,
              cursorX + w * 0.5 + jx * 0.6 + (s - 1) * 7,
              textY - 12 + jy - len
            );
            ctx.stroke();
          }
          ctx.restore();
        }

        // Crisp main white glyph
        ctx.save();
        ctx.globalAlpha = smoothstep(clamp(age / 0.05, 0, 1)) * textFadeOut;
        ctx.fillStyle = fresh > 0.45 && layers.typingSpark ? lerpColor('#F5F7FF', '#BAE6FD', fresh * 0.6) : '#F5F7FF';
        ctx.fillText(ch, cursorX, textY);
        ctx.restore();

        activeTipX = cursorX + w;
      }
      cursorX += w;
    }
  }
  ctx.restore();

  // 3. Dancing Blue-White Star Spark (1.65s - 2.57s)
  const pillCX = Math.max(498, startX + totalTextW + 108);
  const pillCY = 638;

  if (t >= 1.65 && t <= 2.59 && layers.typingSpark) {
    let sx: number;
    let sy: number;
    let sr: number;
    let sAlpha = 1;

    if (t < 2.22) {
      // Rides right above the typing head
      sx = activeTipX + 4;
      sy = textY - 38 + Math.sin(t * 28) * 3;
      sr = 8.5 + Math.sin(t * 35) * 1.6;
      sAlpha = smoothstep(invLerp(1.65, 1.72, t));
    } else if (t < 2.48) {
      // Floats gracefully up-right above the end of "Don't Skip"
      const u = easeOutCubic(invLerp(2.22, 2.48, t));
      sx = lerp(activeTipX + 4, pillCX - 22, u);
      sy = lerp(textY - 38, 560, u);
      sr = lerp(9, 12.5, u);
    } else {
      // Dives sharply into the pill center to ignite it!
      const u = easeInExpo(invLerp(2.48, 2.58, t));
      sx = lerp(pillCX - 22, pillCX, u);
      sy = lerp(560, pillCY, u);
      sr = lerp(12.5, 10, u);
      sAlpha = 1 - invLerp(2.55, 2.59, t);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(sAlpha, 0, 1);

    if (layers.outerBloom) {
      const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, sr * 3.8);
      halo.addColorStop(0, 'rgba(224, 247, 255, 0.95)');
      halo.addColorStop(0.32, 'rgba(56, 189, 248, 0.72)');
      halo.addColorStop(0.68, 'rgba(37, 99, 235, 0.25)');
      halo.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, sr * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FFFFFF';
    traceFourPointStar(ctx, sx, sy, sr, t * 1.4, 0.18);
    ctx.fill();
    ctx.restore();
  }

  // 4. Orbiting Crimson & Electric Blue Pill Button (2.55s - 4.18s)
  if (t >= 2.55 && t <= 4.18) {
    const popT = invLerp(2.55, 2.78, t);
    const pillScale = t < 2.78 ? easeOutBack(popT) : 1.0;
    const pillExitAlpha = 1 - smoothstep(invLerp(4.06, 4.18, t));
    const pillW = 96;
    const pillH = 42;
    const pillR = 21;
    const orbitAngle = (t - 2.55) * 4.35;

    ctx.save();
    ctx.translate(pillCX, pillCY);
    ctx.scale(pillScale, pillScale);
    ctx.globalAlpha = pillExitAlpha;

    // Impact micro-sparkles & brief ripple ring (2.56s - 3.05s)
    if (t < 3.08 && layers.typingSpark) {
      const impU = invLerp(2.56, 3.05, t);
      const ringAlpha = (1 - impU) * 0.55;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(96, 185, 255, ${ringAlpha})`;
      ctx.lineWidth = 1.4;
      traceRoundedRect(
        ctx,
        -pillW / 2 - impU * 14,
        -pillH / 2 - impU * 14,
        pillW + impU * 28,
        pillH + impU * 28,
        pillR + impU * 14
      );
      ctx.stroke();

      // Tiny cyan/white sparkle dust motes near upper-right of pill
      for (let m = 0; m < 10; m++) {
        const ang = -0.95 + (m - 5) * 0.22 + hash01(m * 11) * 0.15;
        const dist = 24 + impU * (28 + hash01(m * 23) * 26);
        const mx = Math.cos(ang) * dist * 1.5;
        const my = Math.sin(ang) * dist;
        const mAlpha = (1 - impU) * (0.4 + 0.6 * hash01(m * 31));
        ctx.fillStyle = m % 2 === 0 ? `rgba(186, 230, 253, ${mAlpha})` : `rgba(255, 130, 145, ${mAlpha})`;
        ctx.fillRect(mx - 1.2, my - 1.2, 2.4, 2.4);
      }
      ctx.restore();
    }

    // Dual-hemisphere rotating conic gradient (Crimson Red <-> Electric Blue)
    const makePillConic = (alphaBoost = 1) => {
      const grad = ctx.createConicGradient(orbitAngle, 0, 0);
      grad.addColorStop(0.0, `rgba(255, 28, 48, ${alphaBoost})`);
      grad.addColorStop(0.16, `rgba(255, 78, 88, ${alphaBoost})`);
      grad.addColorStop(0.32, `rgba(16, 14, 28, ${0.25 * alphaBoost})`);
      grad.addColorStop(0.5, `rgba(29, 98, 255, ${alphaBoost})`);
      grad.addColorStop(0.66, `rgba(56, 189, 248, ${alphaBoost})`);
      grad.addColorStop(0.84, `rgba(16, 14, 28, ${0.25 * alphaBoost})`);
      grad.addColorStop(1.0, `rgba(255, 28, 48, ${alphaBoost})`);
      return grad;
    };

    // Pass 1: Wide diffused outer glow
    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(16px)';
      ctx.strokeStyle = makePillConic(0.95);
      ctx.lineWidth = 14;
      traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
      ctx.stroke();

      // Pass 2: Tight intense rim bloom
      ctx.filter = 'blur(5px)';
      ctx.strokeStyle = makePillConic(1.0);
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.restore();
    }

    // Solid jet-black interior masking
    ctx.fillStyle = '#040407';
    traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
    ctx.fill();

    // Pass 3: Crisp glowing border stroke
    if (layers.coreRim) {
      const crispGrad = ctx.createConicGradient(orbitAngle, 0, 0);
      crispGrad.addColorStop(0.0, '#FF4D5E');
      crispGrad.addColorStop(0.14, '#FFA4AD');
      crispGrad.addColorStop(0.32, 'rgba(180, 185, 210, 0.22)');
      crispGrad.addColorStop(0.5, '#60A5FA');
      crispGrad.addColorStop(0.65, '#BAE6FD');
      crispGrad.addColorStop(0.84, 'rgba(180, 185, 210, 0.22)');
      crispGrad.addColorStop(1.0, '#FF4D5E');

      ctx.strokeStyle = crispGrad;
      ctx.lineWidth = 2.0;
      traceRoundedRect(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillR);
      ctx.stroke();
    }

    // Crisp solid white 4-pointed star inside the pill
    const starPulse = 9.5 + Math.sin((t - 2.55) * 4.5) * 0.9;
    const starRot = Math.sin((t - 2.55) * 2.2) * 0.15;
    ctx.fillStyle = '#FFFFFF';
    traceFourPointStar(ctx, 0, 0, starPulse, starRot, 0.2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

// --- ACT 4 & 5: Macro Corner Sweep, Pull-Back, Iridescent Prompt Box, Chrome & Cursor (4.15s - 7.17s) ---

function renderAct4And5(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: LayerFlags,
  copy: CustomCopy,
  aspectMode: AspectMode
) {
  if (t < 4.14) return;

  // 1. Subtle Ambient Top/Bottom Letterbox Reflection Bands (in 9:16 mode, matching video frames 4.7s-7.17s)
  if (layers.ambientLetterbox && aspectMode === '9:16' && t >= 4.55) {
    const bandAlpha = smoothstep(invLerp(4.55, 5.40, t));
    const shift = (t - 4.55) * 0.35;

    ctx.save();
    ctx.globalAlpha = bandAlpha * 0.72;

    // Top subtle deep-indigo / violet letterbox ambient strip (y: 0..335)
    const topGrad = ctx.createLinearGradient(0, 0, STAGE_W, 335);
    topGrad.addColorStop(0, `rgba(18, 24, 68, ${0.42 + 0.12 * Math.sin(shift)})`);
    topGrad.addColorStop(0.5, `rgba(48, 16, 78, ${0.46 + 0.1 * Math.cos(shift)})`);
    topGrad.addColorStop(1, `rgba(16, 36, 98, ${0.44 + 0.1 * Math.sin(shift + 1)})`);
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, STAGE_W, 335);

    // Soft feathered dark scrim fading top letterbox edge
    const topFade = ctx.createLinearGradient(0, 0, 0, 335);
    topFade.addColorStop(0, 'rgba(0,0,0,0.85)');
    topFade.addColorStop(0.65, 'rgba(0,0,0,0.18)');
    topFade.addColorStop(1, 'rgba(0,0,0,0.0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, STAGE_W, 335);

    // Crisp letterbox seam line at y = 335 and y = 945 (matching the 16:9-ish embedded stage in the reel)
    const botGrad = ctx.createLinearGradient(0, 945, STAGE_W, STAGE_H);
    botGrad.addColorStop(0, `rgba(14, 34, 88, ${0.48 + 0.1 * Math.cos(shift)})`);
    botGrad.addColorStop(0.55, `rgba(30, 22, 86, ${0.44 + 0.1 * Math.sin(shift)})`);
    botGrad.addColorStop(1, `rgba(12, 20, 62, ${0.38})`);
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, 945, STAGE_W, STAGE_H - 945);

    const botFade = ctx.createLinearGradient(0, 945, 0, STAGE_H);
    botFade.addColorStop(0, 'rgba(0,0,0,0.0)');
    botFade.addColorStop(0.45, 'rgba(0,0,0,0.55)');
    botFade.addColorStop(1, 'rgba(0,0,0,0.92)');
    ctx.fillStyle = botFade;
    ctx.fillRect(0, 945, STAGE_W, STAGE_H - 945);

    // Ensure the central 16:9 stage (y: 335..945) starts pure black behind the aura
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 335, STAGE_W, 610);
    ctx.restore();
  }

  // 2. Cinema Camera Transform: Macro Zoom-In on Top-Left Corner -> Smooth Pull-Back to Center
  let zoom = 1.0;
  let focusX = BOX_CX;
  let focusY = BOX_CY;
  let camRot = 0;

  if (layers.cameraMotion) {
    if (t < 4.46) {
      // Locked macro close-up tracking up the left edge into the top-left corner
      const u = smoothstep(invLerp(4.15, 4.46, t));
      zoom = lerp(2.38, 2.08, u);
      focusX = lerp(128, 178, u);
      focusY = lerp(698, 594, u);
      camRot = lerp(0.012, 0.004, u);
    } else if (t < 5.48) {
      // Buttery exponential pull-back & pan to dead center
      const u = easeOutQuart(invLerp(4.46, 5.48, t));
      zoom = lerp(2.08, 1.0, u);
      focusX = lerp(178, BOX_CX, u);
      focusY = lerp(594, BOX_CY, u);
      camRot = lerp(0.004, 0, u);
    } else {
      // Micro living camera breathe
      const b = Math.sin((t - 5.48) * 1.4);
      zoom = 1.0 + b * 0.006;
      focusX = BOX_CX;
      focusY = BOX_CY;
      camRot = 0;
    }
  }

  ctx.save();
  // Clip to central stage band in 9:16 mode so wide aura stays cleanly inside the widescreen cinema frame
  if (aspectMode === '9:16') {
    ctx.beginPath();
    ctx.rect(0, 335, STAGE_W, 610);
    ctx.clip();
  }

  ctx.translate(STAGE_W / 2, STAGE_H / 2);
  ctx.rotate(camRot);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);

  // 3. Full Orbiting Iridescent Aura (blooms in smoothly from 4.65s -> 5.40s and orbits continuously!)
  const auraAlpha = smoothstep(invLerp(4.65, 5.42, t));
  // Calibrate rotation angle so yellow-gold hugs bottom-left at 5.10s and orbits clockwise to top-left by 6.50s!
  const auraTheta = 1.65 + (t - 5.10) * 0.56;

  if (auraAlpha > 0.002) {
    const { canvas: gCanvas, ctx: gCtx } = getGlowBuffer();
    gCtx.setTransform(1, 0, 0, 1, 0, 0);
    gCtx.clearRect(0, 0, gCanvas.width, gCanvas.height);

    // Helper: spectral conic gradient tuned to exact reference hues
    // (Cobalt Blue -> Cyan -> Lemon Gold -> Orchid/Magenta -> Warm Coral/Peach -> Cobalt Blue)
    const buildSpectralGradient = (targetCtx: CanvasRenderingContext2D, alpha: number, bright = false) => {
      const grad = targetCtx.createConicGradient(auraTheta, BOX_CX, BOX_CY);
      if (bright) {
        grad.addColorStop(0.0, `rgba(254, 240, 138, ${alpha})`); // White-hot Lemon Gold
        grad.addColorStop(0.14, `rgba(125, 211, 252, ${alpha})`); // Ice Cyan
        grad.addColorStop(0.32, `rgba(96, 165, 250, ${alpha})`); // Bright Royal Blue
        grad.addColorStop(0.50, `rgba(192, 132, 252, ${alpha})`); // Luminous Violet
        grad.addColorStop(0.66, `rgba(244, 114, 182, ${alpha})`); // Hot Pink / Magenta
        grad.addColorStop(0.80, `rgba(253, 186, 116, ${alpha})`); // Warm Coral-Peach
        grad.addColorStop(0.92, `rgba(253, 224, 71, ${alpha})`); // Golden Yellow
        grad.addColorStop(1.0, `rgba(254, 240, 138, ${alpha})`);
      } else {
        grad.addColorStop(0.0, `rgba(250, 204, 21, ${alpha})`); // Lemon Gold
        grad.addColorStop(0.14, `rgba(56, 189, 248, ${alpha})`); // Aqua Cyan
        grad.addColorStop(0.34, `rgba(37, 99, 235, ${alpha})`); // Deep Electric Cobalt
        grad.addColorStop(0.52, `rgba(147, 51, 234, ${alpha})`); // Electric Violet
        grad.addColorStop(0.66, `rgba(217, 70, 239, ${alpha})`); // Hot Magenta
        grad.addColorStop(0.80, `rgba(249, 115, 22, ${alpha})`); // Coral Orange
        grad.addColorStop(0.92, `rgba(234, 179, 8, ${alpha})`); // Warm Yellow
        grad.addColorStop(1.0, `rgba(250, 204, 21, ${alpha})`);
      }
      return grad;
    };

    if (layers.outerBloom) {
      // Render glow at half resolution (0.5x) with halved blur radii for 4x speed & identical smoothness
      gCtx.save();
      gCtx.scale(GLOW_SCALE, GLOW_SCALE);

      // Pass 1: Wide lush cobalt-blue atmospheric cloud behind entire prompt box
      gCtx.filter = 'blur(27px)';
      gCtx.strokeStyle = `rgba(29, 78, 216, ${0.82 * auraAlpha})`;
      gCtx.lineWidth = 74;
      traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
      gCtx.stroke();

      // Pass 2: Spectral wide atmospheric spill (Yellow / Cyan / Magenta / Coral)
      gCtx.globalCompositeOperation = 'lighter';
      gCtx.filter = 'blur(19px)';
      gCtx.strokeStyle = buildSpectralGradient(gCtx, 0.78 * auraAlpha, false);
      gCtx.lineWidth = 42;
      traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
      gCtx.stroke();

      // Pass 3: Tight vivid hugging neon halo
      gCtx.filter = 'blur(7px)';
      gCtx.strokeStyle = buildSpectralGradient(gCtx, 0.95 * auraAlpha, true);
      gCtx.lineWidth = 14;
      traceRoundedRect(gCtx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
      gCtx.stroke();
      gCtx.restore();

      // Composite offscreen glow buffer smoothly scaled back onto canonical 720x1280 stage
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(gCanvas, 0, 0, STAGE_W, STAGE_H);
      ctx.restore();
    }
  }

  // 4. Jet-Black Interior Masking Card (keeps the interior pure velvety black!)
  ctx.save();
  ctx.fillStyle = '#020204';
  traceRoundedRect(ctx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
  ctx.fill();
  ctx.restore();

  // 5. ACT 4 Macro Perimeter Light-Trace Sweep (4.15s - 5.30s)
  if (t >= 4.15 && t <= 5.35) {
    const traceProg = invLerp(4.15, 5.20, t);
    const traceFadeOut = 1 - smoothstep(invLerp(4.85, 5.32, t));
    // Head sweeps around the entire rounded rectangle from bottom-left (0.0) -> left -> top-left -> top -> full loop
    const sHead = lerp(0.02, 1.08, easeOutCubic(traceProg));
    const tailLen = lerp(0.14, 0.55, traceProg);
    const sTail = Math.max(0, sHead - tailLen);

    const pTail = samplePerimeter(sTail);
    const pHead = samplePerimeter(Math.min(1, sHead));

    const makeSweepGrad = (alpha: number, core = false) => {
      const g = ctx.createLinearGradient(pTail.x, pTail.y, pHead.x, pHead.y);
      if (core) {
        g.addColorStop(0, `rgba(217, 70, 239, 0)`);
        g.addColorStop(0.35, `rgba(240, 171, 252, ${0.85 * alpha})`);
        g.addColorStop(0.82, `rgba(255, 245, 255, ${alpha})`);
        g.addColorStop(1, `rgba(255, 138, 101, ${0.95 * alpha})`);
      } else {
        g.addColorStop(0, `rgba(192, 38, 211, 0)`);
        g.addColorStop(0.35, `rgba(232, 121, 249, ${0.85 * alpha})`);
        g.addColorStop(0.78, `rgba(255, 92, 198, ${0.95 * alpha})`);
        g.addColorStop(1, `rgba(255, 102, 66, ${0.9 * alpha})`);
      }
      return g;
    };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (layers.outerBloom) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = 'blur(22px)';
      ctx.strokeStyle = makeSweepGrad(traceFadeOut * 0.95, false);
      ctx.lineWidth = 22;
      drawPerimeterSubpath(ctx, sTail, Math.min(1, sHead), 90);
      ctx.stroke();

      ctx.filter = 'blur(7px)';
      ctx.strokeStyle = makeSweepGrad(traceFadeOut, true);
      ctx.lineWidth = 7;
      drawPerimeterSubpath(ctx, sTail, Math.min(1, sHead), 90);
      ctx.stroke();
      ctx.restore();
    }

    if (layers.coreRim) {
      ctx.strokeStyle = makeSweepGrad(traceFadeOut, true);
      ctx.lineWidth = 2.6;
      drawPerimeterSubpath(ctx, sTail, Math.min(1, sHead), 90);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Crisp White-Hot Iridescent Rim Stroke (4.70s - 7.17s)
  if (layers.coreRim && auraAlpha > 0.005) {
    ctx.save();
    const rimGrad = ctx.createConicGradient(auraTheta, BOX_CX, BOX_CY);
    rimGrad.addColorStop(0.0, `rgba(254, 249, 195, ${auraAlpha})`); // Bright Warm Yellow
    rimGrad.addColorStop(0.14, `rgba(186, 230, 253, ${auraAlpha})`); // Bright Cyan
    rimGrad.addColorStop(0.32, `rgba(147, 197, 253, ${0.88 * auraAlpha})`); // Bright Blue
    rimGrad.addColorStop(0.50, `rgba(216, 180, 254, ${0.95 * auraAlpha})`); // Bright Violet
    rimGrad.addColorStop(0.66, `rgba(245, 208, 254, ${auraAlpha})`); // White-Hot Pink
    rimGrad.addColorStop(0.80, `rgba(254, 215, 170, ${auraAlpha})`); // Warm Peach
    rimGrad.addColorStop(1.0, `rgba(254, 249, 195, ${auraAlpha})`);

    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 2.4;
    traceRoundedRect(ctx, BOX_X, BOX_Y, BOX_W, BOX_H, BOX_R);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Inner Prompt UI Chrome (Bottom-Left Paperclip Pill, Dropdown Pill, Bottom-Right "+")
  if (layers.uiChrome && t >= 4.82) {
    const pill1Alpha = smoothstep(invLerp(4.82, 5.18, t));
    const pill2Alpha = smoothstep(invLerp(5.16, 5.56, t));
    const plusAlpha = smoothstep(invLerp(5.54, 5.90, t));

    const chromeY = BOX_Y + BOX_H - 58; // 714
    const pillH = 34;

    // Pill 1: Attachment Paperclip capsule
    if (pill1Alpha > 0.005) {
      const p1X = BOX_X + 34; // 98
      const p1W = 114;
      ctx.save();
      ctx.globalAlpha = pill1Alpha;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.25;
      traceRoundedRect(ctx, p1X, chromeY, p1W, pillH, pillH / 2);
      ctx.stroke();

      // Crisp vector tilted paperclip icon near right end of Pill 1
      ctx.save();
      ctx.translate(p1X + p1W - 22, chromeY + pillH / 2);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.35;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-3.2, -5.5);
      ctx.lineTo(-3.2, 4.0);
      ctx.arc(0, 4.0, 3.2, Math.PI, 0, true);
      ctx.lineTo(3.2, -5.0);
      ctx.arc(1.1, -5.0, 2.1, 0, Math.PI, true);
      ctx.lineTo(-1.0, 2.5);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    // Pill 2: Selector Dropdown capsule with filled downward chevron
    if (pill2Alpha > 0.005) {
      const p2X = BOX_X + 162; // 226
      const p2W = 122;
      ctx.save();
      ctx.globalAlpha = pill2Alpha;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.25;
      traceRoundedRect(ctx, p2X, chromeY, p2W, pillH, pillH / 2);
      ctx.stroke();

      // Downward chevron triangle
      const cx = p2X + p2W - 20;
      const cy = chromeY + pillH / 2 + 1;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
      ctx.beginPath();
      ctx.moveTo(cx - 4.5, cy - 2.5);
      ctx.lineTo(cx + 4.5, cy - 2.5);
      ctx.lineTo(cx, cy + 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Bottom-right minimalist Plus (+) button
    if (plusAlpha > 0.005) {
      const plusX = BOX_X + BOX_W - 44; // 612
      const plusY = chromeY + pillH / 2;
      ctx.save();
      ctx.globalAlpha = plusAlpha;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(plusX - 7.5, plusY);
      ctx.lineTo(plusX + 7.5, plusY);
      ctx.moveTo(plusX, plusY - 7.5);
      ctx.lineTo(plusX, plusY + 7.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 8. "Aesthetic Therapy" Kinetic Typing with Cyan Plasma Spark (4.94s - 7.17s)
  const promptPhrase = copy.promptPhrase || 'Aesthetic Therapy';
  const pTypeStart = 4.94;
  const pTypeEnd = 5.92;

  ctx.save();
  ctx.font = '400 24.5px "DM Sans", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const promptW = ctx.measureText(promptPhrase).width;
  const promptStartX = BOX_CX - promptW / 2;
  const promptY = BOX_CY - 12; // 628

  let sparkX = promptStartX;
  const pCharDur = (pTypeEnd - pTypeStart) / Math.max(1, promptPhrase.length);

  if (t >= pTypeStart) {
    let cx = promptStartX;
    for (let i = 0; i < promptPhrase.length; i++) {
      const ch = promptPhrase[i];
      const appear = pTypeStart + i * pCharDur;
      const cw = ctx.measureText(ch).width;

      if (t >= appear) {
        const age = t - appear;
        const fresh = 1 - clamp(age / 0.15, 0, 1);

        if (fresh > 0 && layers.typingSpark && ch.trim() !== '') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = '#67E8F9';
          ctx.shadowColor = '#06B6D4';
          ctx.shadowBlur = 16 * fresh;
          ctx.globalAlpha = fresh;
          ctx.fillText(ch, cx, promptY);

          // Tiny vertical electric plasma glints around newest letter
          const tick = Math.floor(t * 42);
          ctx.strokeStyle = `rgba(165, 243, 252, ${0.85 * fresh})`;
          ctx.lineWidth = 1.2;
          for (let s = 0; s < 2; s++) {
            const jx = (hash01(tick * 11 + i * 5 + s * 9) - 0.5) * 10 * fresh;
            const jy = (hash01(tick * 17 + i * 3 + s * 7) - 0.5) * 14 * fresh;
            ctx.beginPath();
            ctx.moveTo(cx + cw * 0.5 + jx, promptY - 9 + jy);
            ctx.lineTo(cx + cw * 0.5 + jx + (s === 0 ? 4 : -4), promptY + 9 + jy);
            ctx.stroke();
          }
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = smoothstep(clamp(age / 0.045, 0, 1));
        ctx.fillStyle = fresh > 0.4 && layers.typingSpark ? lerpColor('#F8FAFC', '#CFFAFE', fresh * 0.65) : '#F8FAFC';
        ctx.fillText(ch, cx, promptY);
        ctx.restore();

        sparkX = cx + cw;
      }
      cx += cw;
    }

    // Active Cyan Plasma Spark Flare right at the typing tip (4.94s - 6.12s)
    if (layers.typingSpark && t <= 6.14) {
      const sparkIn = smoothstep(invLerp(4.94, 5.02, t));
      const sparkOut = 1 - smoothstep(invLerp(5.90, 6.12, t));
      const sAlpha = sparkIn * sparkOut;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = sAlpha;

      const flare = ctx.createRadialGradient(sparkX, promptY, 1, sparkX, promptY, 30);
      flare.addColorStop(0, 'rgba(236, 254, 255, 1)');
      flare.addColorStop(0.28, 'rgba(34, 211, 238, 0.85)');
      flare.addColorStop(0.62, 'rgba(59, 130, 246, 0.3)');
      flare.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(sparkX, promptY, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      traceFourPointStar(ctx, sparkX, promptY, 9.5 + Math.sin(t * 32) * 1.5, t * 2.1, 0.16);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();

  // 9. Custom Hollow Wireframe Arrowhead Mouse Cursor (4.74s - 7.17s)
  if (layers.wireframeCursor && t >= 4.74) {
    const cAlpha = smoothstep(invLerp(4.74, 4.95, t));

    // Exact multi-waypoint spline observed across frames 4.75s -> 7.16s
    let curX = 285;
    let curY = 660;
    let curRot = -0.22;

    if (t < 5.05) {
      const u = easeOutCubic(invLerp(4.74, 5.05, t));
      curX = lerp(240, 290, u);
      curY = lerp(668, 660, u);
      curRot = -0.24;
    } else if (t < 6.00) {
      // Smoothly follows beneath typing text from left-center to right-of-center
      const u = easeInOutCubic(invLerp(5.05, 6.00, t));
      curX = lerp(290, 494, u);
      curY = lerp(660, 666, u) + Math.sin(u * Math.PI) * 8;
      curRot = lerp(-0.24, -0.18, u);
    } else if (t < 6.75) {
      // Glides gently down-right toward bottom-right interior
      const u = easeInOutCubic(invLerp(6.00, 6.75, t));
      curX = lerp(494, 514, u);
      curY = lerp(666, 706, u);
      curRot = lerp(-0.18, 0.08, u);
    } else {
      // Dips smoothly down toward the bottom edge near loop seam (matching loop_seam.png!)
      const u = easeInOutCubic(invLerp(6.75, LOOP_DURATION, t));
      curX = lerp(514, 496, u);
      curY = lerp(706, 766, u);
      curRot = lerp(0.08, 0.28, u);
    }

    ctx.save();
    ctx.globalAlpha = cAlpha;
    ctx.translate(curX, curY);
    ctx.rotate(curRot);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Sleek stealth hollow arrowhead pointer (exact silhouette from hero keyframes)
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 21);
    ctx.lineTo(6.4, 15.6);
    ctx.lineTo(14.5, 16.4);
    ctx.closePath();

    ctx.fillStyle = '#020204';
    ctx.fill();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.92)';
    ctx.lineWidth = 1.55;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// --- Optional Reference Caption Overlay ("Download Link Below") ---

function renderCaptionOverlay(ctx: CanvasRenderingContext2D, copy: CustomCopy) {
  const text = copy.captionText || 'Download Link Below';
  ctx.save();
  ctx.font = '500 32px "Plus Jakarta Sans", "DM Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, STAGE_W / 2, 1134);
  ctx.restore();
}

// --- Master Frame Renderer ---

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  rawTime: number,
  layers: LayerFlags,
  copy: CustomCopy,
  aspectMode: AspectMode
) {
  const t = ((rawTime % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  if (aspectMode === '9:16') {
    // Map full 720x1280 stage cleanly into canvas
    const scale = Math.min(canvasWidth / STAGE_W, canvasHeight / STAGE_H);
    const offsetX = (canvasWidth - STAGE_W * scale) / 2;
    const offsetY = (canvasHeight - STAGE_H * scale) / 2;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
  } else {
    // 16:9 Cinema crop centered directly around the 720x405 core action stage (y: 437.5 .. 842.5)
    const cropW = 720;
    const cropH = 405;
    const scale = Math.min(canvasWidth / cropW, canvasHeight / cropH);
    const offsetX = (canvasWidth - cropW * scale) / 2;
    const offsetY = (canvasHeight - cropH * scale) / 2;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    ctx.translate(0, -(STAGE_H - cropH) / 2);
  }

  // Render all 5 acts seamlessly across the continuous timeline
  renderAct1Star(ctx, t, layers);
  renderAct2And3(ctx, t, layers, copy);
  renderAct4And5(ctx, t, layers, copy, aspectMode);

  if (layers.captionOverlay && aspectMode === '9:16') {
    renderCaptionOverlay(ctx, copy);
  }

  ctx.restore();
}
