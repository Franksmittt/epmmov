import {
  AspectMode,
  clamp,
  easeInExpo,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  invLerp,
  lerp,
  lerpColor,
  smoothstep,
} from './timeline';
import {
  GOOGLE_DURATION,
  GOOGLE_STAGE_H,
  GOOGLE_STAGE_W,
  GoogleCustomCopy,
  GoogleLayerFlags,
} from './googleTimeline';

const CX = GOOGLE_STAGE_W / 2; // 640
const CY = GOOGLE_STAGE_H / 2; // 360
const CAMERA_FOV = 900; // Pinhole 3D perspective focal length

// ============================================================================
// TRUE 3D PERSPECTIVE MATH ENGINE (Pinhole Camera + Euler Rotation Matrix)
// ============================================================================

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Transform3D {
  rx: number; // pitch in degrees (+ tilts top away/back, - tilts top toward camera)
  ry: number; // yaw in degrees
  rz: number; // roll in degrees
  tx: number;
  ty: number;
  tz: number; // + is further into screen, - is closer to camera
  scale?: number;
  pivotX?: number;
  pivotY?: number;
  pivotZ?: number;
}

function rotatePoint3D(p: Vec3, rxDeg: number, ryDeg: number, rzDeg: number): Vec3 {
  let { x, y, z } = p;

  if (rzDeg !== 0) {
    const r = (rzDeg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    const nx = x * c - y * s;
    const ny = x * s + y * c;
    x = nx;
    y = ny;
  }

  if (rxDeg !== 0) {
    const r = (rxDeg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    const ny = y * c - z * s;
    const nz = y * s + z * c;
    y = ny;
    z = nz;
  }

  if (ryDeg !== 0) {
    const r = (ryDeg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    const nx = x * c + z * s;
    const nz = -x * s + z * c;
    x = nx;
    z = nz;
  }

  return { x, y, z };
}

function projectPoint(
  local: Vec3,
  tr: Transform3D,
  camera3D: boolean
): { sx: number; sy: number; z: number; visible: boolean } {
  const sc = tr.scale ?? 1;
  const px = tr.pivotX ?? 0;
  const py = tr.pivotY ?? 0;
  const pz = tr.pivotZ ?? 0;

  const shifted: Vec3 = {
    x: (local.x - px) * sc,
    y: (local.y - py) * sc,
    z: (local.z - pz) * sc,
  };

  const rot = camera3D
    ? rotatePoint3D(shifted, tr.rx, tr.ry, tr.rz)
    : rotatePoint3D(shifted, 0, 0, tr.rz);

  const wx = rot.x + px * sc + tr.tx;
  const wy = rot.y + py * sc + tr.ty;
  const wz = rot.z + pz * sc + tr.tz;

  if (!camera3D) {
    return { sx: CX + wx, sy: CY + wy, z: wz, visible: true };
  }

  const denom = CAMERA_FOV + wz;
  if (denom <= 25) {
    return { sx: CX + wx * 36, sy: CY + wy * 36, z: wz, visible: false };
  }
  const persp = CAMERA_FOV / denom;
  return {
    sx: CX + wx * persp,
    sy: CY + wy * persp,
    z: wz,
    visible: true,
  };
}

function drawPolygon3D(
  ctx: CanvasRenderingContext2D,
  verts: Vec3[],
  tr: Transform3D,
  fill: string | CanvasGradient,
  camera3D: boolean
) {
  const projected = verts.map((v) => projectPoint(v, tr, camera3D));
  if (projected.every((p) => !p.visible)) return;

  ctx.beginPath();
  for (let i = 0; i < projected.length; i++) {
    if (i === 0) ctx.moveTo(projected[i].sx, projected[i].sy);
    else ctx.lineTo(projected[i].sx, projected[i].sy);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// ============================================================================
// 3D PERSPECTIVE-SLICED TEXT SPRITE RENDERER (True Trapezoid Drum-Rolls!)
// ============================================================================

const spriteCache = new Map<string, HTMLCanvasElement>();

function getTextSprite(
  text: string,
  fontSize: number,
  fontWeight: number,
  fillStyle: string,
  gradientMode: 'solid' | 'gemini-diag' | 'gemini-horiz',
  gradShift = 0
): HTMLCanvasElement {
  // Quantize shift slightly when caching solid/static sprites, or reuse single dynamic scratch canvas
  const key =
    gradientMode === 'solid'
      ? `s|${text}|${fontSize}|${fontWeight}|${fillStyle}`
      : `g|${text}|${fontSize}|${fontWeight}|${gradientMode}|${Math.round(gradShift * 20)}`;

  const existing = spriteCache.get(key);
  if (existing) return existing;

  // Keep cache bounded cleanly
  if (spriteCache.size > 60) {
    const firstKey = spriteCache.keys().next().value;
    if (firstKey) spriteCache.delete(firstKey);
  }

  const c = document.createElement('canvas');
  const padX = 40;
  const padY = 28;
  const sctx = c.getContext('2d')!;
  const font = `${fontWeight} ${fontSize}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
  sctx.font = font;
  const metrics = sctx.measureText(text);
  const w = Math.max(4, Math.ceil(metrics.width) + padX * 2);
  const h = Math.ceil(fontSize * 1.35) + padY * 2;
  c.width = w;
  c.height = h;

  sctx.font = font;
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';

  if (gradientMode === 'solid') {
    sctx.fillStyle = fillStyle;
  } else if (gradientMode === 'gemini-diag') {
    const g = sctx.createLinearGradient(padX, h - padY, w - padX, padY);
    const s = clamp(gradShift, -0.45, 0.45);
    g.addColorStop(clamp(0.0 + s * 0.35, 0, 1), '#538BFF');
    g.addColorStop(clamp(0.42 + s * 0.3, 0, 1), '#9B75FF');
    g.addColorStop(clamp(0.75 + s * 0.2, 0, 1), '#DE63A5');
    g.addColorStop(1.0, '#F05B6C');
    sctx.fillStyle = g;
  } else {
    const g = sctx.createLinearGradient(padX, h / 2, w - padX, h / 2);
    const s = clamp(gradShift, -0.45, 0.45);
    g.addColorStop(clamp(0.0 + s * 0.35, 0, 1), '#5B8CFF');
    g.addColorStop(clamp(0.5 + s * 0.25, 0, 1), '#A678FF');
    g.addColorStop(1.0, '#F06478');
    sctx.fillStyle = g;
  }

  sctx.fillText(text, w / 2, h / 2);
  spriteCache.set(key, c);
  return c;
}

/**
 * Draws a cached text sprite with TRUE 3D pinhole perspective foreshortening by slicing
 * into horizontal perspective scanline strips (top edge tapers narrower/wider than bottom!).
 * Supports arbitrary 3D pivot (e.g. cylinder axis for drum rolls or top-edge for hinged unfolds).
 */
function drawText3D(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  tr: Transform3D,
  alpha: number,
  camera3D: boolean
) {
  if (alpha <= 0.003) return;

  const w = sprite.width;
  const h = sprite.height;
  const hw = w / 2;
  const hh = h / 2;

  // Hide face once it flips past 89 deg edge-on (unless flat mode)
  if (camera3D && Math.abs(tr.rx % 360) > 89 && Math.abs(tr.rx % 360) < 271) {
    return;
  }

  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);

  if (!camera3D || (Math.abs(tr.rx) < 0.25 && Math.abs(tr.ry) < 0.25)) {
    const p = projectPoint({ x: 0, y: 0, z: 0 }, tr, camera3D);
    const sc = (tr.scale ?? 1) * (camera3D ? CAMERA_FOV / Math.max(40, CAMERA_FOV + p.z) : 1);
    ctx.translate(p.sx, p.sy);
    ctx.rotate((tr.rz * Math.PI) / 180);
    ctx.scale(sc, sc);
    ctx.drawImage(sprite, -hw, -hh);
    ctx.restore();
    return;
  }

  const slices = 28;
  const sliceH = h / slices;

  for (let i = 0; i < slices; i++) {
    const y0 = -hh + i * sliceH;
    const y1 = y0 + sliceH;
    const yMid = (y0 + y1) / 2;

    const pL = projectPoint({ x: -hw, y: yMid, z: 0 }, tr, true);
    const pR = projectPoint({ x: hw, y: yMid, z: 0 }, tr, true);
    const pTop = projectPoint({ x: 0, y: y0, z: 0 }, tr, true);
    const pBot = projectPoint({ x: 0, y: y1, z: 0 }, tr, true);

    if (!pL.visible && !pR.visible) continue;

    const dx = pR.sx - pL.sx;
    const dy = pR.sy - pL.sy;
    const dstW = Math.hypot(dx, dy);
    const dstH = Math.hypot(pBot.sx - pTop.sx, pBot.sy - pTop.sy);
    if (dstW < 0.5 || dstH < 0.08) continue;

    const angle = Math.atan2(dy, dx);
    const midX = (pL.sx + pR.sx) / 2;
    const midY = (pL.sy + pR.sy) / 2;

    ctx.save();
    ctx.translate(midX, midY);
    ctx.rotate(angle);
    // Slight 0.6px vertical overlap eliminates subpixel seams between scanline strips
    ctx.drawImage(
      sprite,
      0,
      i * sliceH,
      w,
      sliceH,
      -dstW / 2,
      -dstH / 2 - 0.3,
      dstW,
      dstH + 0.6
    );
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// 3D GEOMETRIC ROMAN NUMERAL POLYGON PRIMITIVES (True Perspective Taper!)
// ============================================================================

function getBarIVerts(w: number, h: number, cx = 0, cy = 0, curveAmount = 0): Vec3[] {
  const hw = w / 2;
  const hh = h / 2;
  if (Math.abs(curveAmount) < 0.005) {
    return [
      { x: cx - hw, y: cy - hh, z: 0 },
      { x: cx + hw, y: cy - hh, z: 0 },
      { x: cx + hw, y: cy + hh, z: 0 },
      { x: cx - hw, y: cy + hh, z: 0 },
    ];
  }
  // Multi-segment curved polygon for wide-angle barrel-warped "III"
  const segs = 12;
  const bow = curveAmount * h * 0.17;
  const left: Vec3[] = [];
  const right: Vec3[] = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs; // 0..1 top to bottom
    const y = lerp(cy - hh, cy + hh, u);
    const arch = 4 * u * (1 - u); // 0 at ends, 1 at middle
    const offset = -bow + arch * bow * 1.45;
    left.push({ x: cx - hw + offset, y, z: 0 });
    right.push({ x: cx + hw + offset, y, z: 0 });
  }
  return [...left, ...right.reverse()];
}

function getGlyphVVerts(w: number, h: number, sw: number, cx = 0, cy = 0): Vec3[] {
  const hw = w / 2;
  const hh = h / 2;
  const botHalf = sw * 0.54;
  return [
    { x: cx - hw, y: cy - hh, z: 0 },
    { x: cx - hw + sw, y: cy - hh, z: 0 },
    { x: cx, y: cy + hh - sw * 1.18, z: 0 },
    { x: cx + hw - sw, y: cy - hh, z: 0 },
    { x: cx + hw, y: cy - hh, z: 0 },
    { x: cx + botHalf, y: cy + hh, z: 0 },
    { x: cx - botHalf, y: cy + hh, z: 0 },
  ];
}

function getGlyphXPolys(w: number, h: number, sw: number, cx = 0, cy = 0): Vec3[][] {
  const hw = w / 2;
  const hh = h / 2;
  return [
    [
      { x: cx - hw, y: cy - hh, z: 0 },
      { x: cx - hw + sw, y: cy - hh, z: 0 },
      { x: cx + hw, y: cy + hh, z: 0 },
      { x: cx + hw - sw, y: cy + hh, z: 0 },
    ],
    [
      { x: cx + hw - sw, y: cy - hh, z: 0 },
      { x: cx + hw, y: cy - hh, z: 0 },
      { x: cx - hw + sw, y: cy + hh, z: 0 },
      { x: cx - hw, y: cy + hh, z: 0 },
    ],
  ];
}

// ============================================================================
// WHITE CLOUD BACKDROP
// ============================================================================

function drawWhiteCloudBackdrop(
  ctx: CanvasRenderingContext2D,
  alpha: number,
  phase: number,
  enabled: boolean
) {
  if (alpha <= 0.002) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  if (!enabled) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);
    ctx.restore();
    return;
  }

  ctx.fillStyle = '#FAFAFF';
  ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);

  const blueX = CX + Math.cos(phase) * 370;
  const blueY = CY + Math.sin(phase * 0.85) * 190;
  const gBlue = ctx.createRadialGradient(blueX, blueY, 40, blueX, blueY, 560);
  gBlue.addColorStop(0, 'rgba(178, 212, 255, 0.48)');
  gBlue.addColorStop(0.6, 'rgba(205, 224, 255, 0.16)');
  gBlue.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gBlue;
  ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);

  const roseX = CX - Math.cos(phase * 1.1) * 410;
  const roseY = CY - Math.sin(phase * 0.9) * 175;
  const gRose = ctx.createRadialGradient(roseX, roseY, 30, roseX, roseY, 520);
  gRose.addColorStop(0, 'rgba(255, 202, 222, 0.44)');
  gRose.addColorStop(0.6, 'rgba(255, 220, 232, 0.14)');
  gRose.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gRose;
  ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);

  ctx.restore();
}

// ============================================================================
// ACT 1 & ACT 8: TRUE 3D DRUM-ROLL "Made by" -> "Google" -> HINGED STACK
// Verified from 15fps sheetA (0.00s–3.35s) & sheetD (27.33s–30.86s)
// ============================================================================

function renderMadeByGoogleDrumSequence(
  ctx: CanvasRenderingContext2D,
  localT: number,
  layers: GoogleLayerFlags,
  copy: GoogleCustomCopy,
  isOutro = false
) {
  const madeByText = copy.madeBy || 'Made by';
  const brandText = copy.brand || 'Google';
  const drumRadius = 92; // 3D cylinder radius so adjacent faces roll seamlessly together!

  // 1. "Made by" rolling up from -76° -> flat 0° -> rolling UP & OVER (+90°) at 0.85s–0.98s
  if (localT >= 0.03 && localT <= 1.00) {
    const enterU = easeOutQuart(invLerp(0.03, 0.34, localT));
    const exitU = easeInOutCubic(invLerp(0.84, 0.98, localT));
    const brightU = smoothstep(invLerp(0.03, 0.28, localT));

    let drumAngle = lerp(-76, 0, enterU);
    if (localT >= 0.84) {
      drumAngle = lerp(0, 88, exitU);
    }

    const alpha =
      smoothstep(invLerp(0.03, 0.12, localT)) * (1 - smoothstep(invLerp(0.93, 0.99, localT)));
    const col = lerpColor('#555966', '#FFFFFF', brightU);
    const sprite = getTextSprite(madeByText, 114, 500, col, 'solid');

    // Slight natural clockwise roll at the crest of the flip (visible at 0.933s!)
    const subtleRoll = localT >= 0.84 ? lerp(0, -4.5, exitU) : lerp(-3, 0, enterU);

    drawText3D(
      ctx,
      sprite,
      {
        rx: drumAngle,
        ry: 0,
        rz: subtleRoll,
        tx: 0,
        ty: 0,
        tz: 0,
        pivotX: 0,
        pivotY: 0,
        pivotZ: drumRadius, // Rotate around cylinder center behind the text!
      },
      alpha,
      layers.camera3D
    );
  }

  // 2. "Google" rolling UP from underneath (-88° -> 0°) SIMULTANEOUSLY at 0.88s–1.08s!
  //    Then rolling UP & OVER (+89°) at 1.78s–1.95s!
  if (localT >= 0.87 && localT <= 1.96) {
    const enterU = easeOutQuart(invLerp(0.87, 1.12, localT));
    const exitU = easeInOutCubic(invLerp(1.78, 1.95, localT));

    let drumAngle = lerp(-86, 0, enterU);
    if (localT >= 1.78) {
      drumAngle = lerp(0, 88, exitU);
    }

    const alpha =
      smoothstep(invLerp(0.87, 0.94, localT)) * (1 - smoothstep(invLerp(1.90, 1.96, localT)));
    const sprite = getTextSprite(brandText, 126, 500, '#FFFFFF', 'solid');
    const subtleRoll =
      localT < 1.12 ? lerp(-6, 0, enterU) : localT >= 1.78 ? lerp(0, -6.5, exitU) : 0;

    drawText3D(
      ctx,
      sprite,
      {
        rx: drumAngle,
        ry: 0,
        rz: subtleRoll,
        tx: 0,
        ty: 0,
        tz: 0,
        pivotX: 0,
        pivotY: 0,
        pivotZ: drumRadius,
      },
      alpha,
      layers.camera3D
    );
  }

  // 3. Staggered Hinged 3-Line Stack "Made / by / Google" (1.91s - 3.55s)
  //    Verified at 15fps: 1.933s "Made" flips up; 2.133s "by" hinges down; 2.267s "Google" hinges down!
  if (localT >= 1.91 && localT <= 3.60) {
    const fadeStart = isOutro ? 2.52 : 2.55;
    const fadeEnd = isOutro ? 3.50 : 3.34;
    const masterFade = 1 - smoothstep(invLerp(fadeStart, fadeEnd, localT));
    if (masterFade <= 0.003) return;

    const words = madeByText.trim().split(/\s+/);
    const l1 = words[0] || 'Made';
    const l2 = words.slice(1).join(' ') || 'by';
    const l3 = brandText;

    const gradShift = lerp(0.45, -0.35, smoothstep(invLerp(1.94, 2.85, localT)));
    const mode = layers.geminiGradients ? 'gemini-diag' : 'solid';

    // Line 1: "Made" rolls up from -84° -> 0° (1.91s -> 2.12s)
    const u1 = easeOutQuart(invLerp(1.91, 2.12, localT));
    const yShift1 = lerp(38, -76, easeOutCubic(invLerp(2.08, 2.34, localT)));
    const sp1 = getTextSprite(l1, 82, 500, '#FFFFFF', mode, gradShift);
    drawText3D(
      ctx,
      sp1,
      {
        rx: lerp(-84, 0, u1),
        ry: 0,
        rz: lerp(-6, 0, u1),
        tx: 0,
        ty: yShift1,
        tz: 0,
        pivotX: 0,
        pivotY: 0,
        pivotZ: 45,
      },
      smoothstep(invLerp(1.91, 1.97, localT)) * masterFade,
      layers.camera3D
    );

    // Line 2: "by" hinges downward from its TOP edge (-88° -> 0°) at 2.08s -> 2.24s!
    if (localT >= 2.08) {
      const u2 = easeOutQuart(invLerp(2.08, 2.24, localT));
      const sp2 = getTextSprite(l2, 70, 500, '#FFFFFF', mode, gradShift - 0.06);
      drawText3D(
        ctx,
        sp2,
        {
          rx: lerp(-86, 0, u2),
          ry: 0,
          rz: 0,
          tx: 0,
          ty: lerp(18, 2, easeOutCubic(invLerp(2.18, 2.38, localT))),
          tz: 0,
          pivotX: 0,
          pivotY: -sp2.height * 0.42, // Hinged at TOP edge!
          pivotZ: 0,
        },
        smoothstep(invLerp(2.08, 2.14, localT)) * masterFade,
        layers.camera3D
      );
    }

    // Line 3: "Google" hinges downward from its TOP edge (-88° -> 0°) at 2.21s -> 2.39s!
    if (localT >= 2.21) {
      const u3 = easeOutQuart(invLerp(2.21, 2.39, localT));
      const sp3 = getTextSprite(l3, 82, 500, '#FFFFFF', mode, gradShift - 0.14);
      drawText3D(
        ctx,
        sp3,
        {
          rx: lerp(-86, 0, u3),
          ry: 0,
          rz: 0,
          tx: 0,
          ty: 78,
          tz: 0,
          pivotX: 0,
          pivotY: -sp3.height * 0.42, // Hinged at TOP edge!
          pivotZ: 0,
        },
        smoothstep(invLerp(2.21, 2.27, localT)) * masterFade,
        layers.camera3D
      );
    }
  }
}

// ============================================================================
// ACT 2: "Gemini" -> "Android" -> "Google Pixel" -> "P[IX]el" Optical Spotlight
// ============================================================================

function renderAct2Ecosystem(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: GoogleLayerFlags,
  copy: GoogleCustomCopy
) {
  if (t < 3.34 || t > 9.56) return;
  const fontFamily = '"Plus Jakarta Sans", "DM Sans", sans-serif';

  // 1. "Gemini" (3.36s - 4.70s) with gentle 3D pitch-in & chromatic wash to white
  if (t >= 3.36 && t <= 4.72) {
    const inU = easeOutCubic(invLerp(3.36, 3.84, t));
    const outU = smoothstep(invLerp(4.42, 4.70, t));
    const toWhite = smoothstep(invLerp(3.60, 3.96, t));

    ctx.save();
    ctx.translate(CX, CY + lerp(22, 0, inU) - outU * 30);
    const sc = lerp(0.88, 1.02, invLerp(3.36, 4.65, t));
    ctx.scale(sc, sc);
    ctx.globalAlpha = smoothstep(invLerp(3.36, 3.60, t)) * (1 - outU);
    ctx.font = `500 90px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (layers.geminiGradients && toWhite < 0.99) {
      const g = ctx.createLinearGradient(-150, 0, 150, 0);
      g.addColorStop(0, lerpColor('#5B8CFF', '#FFFFFF', toWhite));
      g.addColorStop(0.55, lerpColor('#A076FF', '#FFFFFF', toWhite));
      g.addColorStop(1, lerpColor('#EC7298', '#FFFFFF', toWhite));
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = '#FFFFFF';
    }
    ctx.fillText(copy.aiName || 'Gemini', 0, 0);
    ctx.restore();
  }

  // 2. "Android" (4.65s - 5.96s) rising cleanly beneath fading Gemini
  if (t >= 4.65 && t <= 5.98) {
    const inU = easeOutCubic(invLerp(4.65, 5.04, t));
    const exitU = smoothstep(invLerp(5.78, 5.96, t));
    const toWhite = smoothstep(invLerp(4.82, 5.26, t));

    ctx.save();
    ctx.translate(CX, CY + lerp(32, 0, inU) - exitU * 54);
    ctx.globalAlpha = smoothstep(invLerp(4.65, 4.86, t)) * (1 - exitU);
    ctx.font = `500 82px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (layers.geminiGradients && toWhite < 0.99) {
      const g = ctx.createLinearGradient(-160, 0, 160, 0);
      g.addColorStop(0, lerpColor('#F59DC4', '#FFFFFF', toWhite));
      g.addColorStop(0.45, lerpColor('#9E96FF', '#FFFFFF', toWhite));
      g.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = '#FFFFFF';
    }
    ctx.fillText(copy.osName || 'Android', 0, 0);
    ctx.restore();
  }

  // 3. "Google Pixel" -> Optical Spotlight Dissolve -> Isolated Centered "IX" (5.84s - 9.55s)
  if (t >= 5.84 && t <= 9.56) {
    const pre = copy.productPrefix || 'Google P';
    const hi = copy.productHighlight || 'ix';
    const suf = copy.productSuffix || 'el';
    const full = pre + hi + suf;

    ctx.save();
    ctx.font = `500 84px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const wPre = ctx.measureText(pre).width;
    const wHi = ctx.measureText(hi).width;
    const wFull = ctx.measureText(full).width;

    const baseStartX = CX - wFull / 2;
    const hiCenterBaseX = baseStartX + wPre + wHi / 2;

    // Smooth recentering of isolated "IX" toward exact screen center (8.52s -> 9.48s)
    const centerShiftU = easeInOutCubic(invLerp(8.54, 9.46, t));
    const currentShiftX = lerp(0, CX - hiCenterBaseX, centerShiftU);
    const startX = baseStartX + currentShiftX;

    // Staggered typing/reveal of "Google" (5.84s) -> "Pixel" (5.96s–6.14s)
    const enterAlpha = smoothstep(invLerp(5.84, 6.02, t));
    const enterY = lerp(34, 0, easeOutCubic(invLerp(5.84, 6.12, t)));

    // Optical spotlight sweep left-to-right dissolving "Google P" and "el" (7.30s -> 8.60s)
    const prefixFade = 1 - smoothstep(invLerp(7.32, 8.36, t));
    const suffixFade = 1 - smoothstep(invLerp(7.96, 8.60, t));
    const mistStrength =
      smoothstep(invLerp(7.28, 7.82, t)) * (1 - smoothstep(invLerp(8.64, 9.25, t)));

    if (layers.opticalBlurGlow && mistStrength > 0.005) {
      const spotX =
        lerp(baseStartX + wPre * 0.4, hiCenterBaseX, smoothstep(invLerp(7.32, 8.54, t))) +
        currentShiftX;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const halo = ctx.createRadialGradient(spotX, CY, 8, spotX, CY, 185);
      halo.addColorStop(0, `rgba(118, 155, 255, ${0.44 * mistStrength})`);
      halo.addColorStop(0.45, `rgba(148, 108, 255, ${0.22 * mistStrength})`);
      halo.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);
      ctx.restore();
    }

    if (prefixFade > 0.005) {
      ctx.save();
      const blurPx = layers.opticalBlurGlow ? lerp(0, 18, 1 - prefixFade) : 0;
      if (blurPx > 0.3) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      ctx.globalAlpha = enterAlpha * prefixFade;
      ctx.fillStyle = lerpColor('#FFFFFF', '#98B2FF', 1 - prefixFade);
      ctx.fillText(pre, startX, CY + enterY);
      ctx.restore();
    }

    const pixelReveal = smoothstep(invLerp(5.96, 6.14, t));
    if (suffixFade > 0.005 && pixelReveal > 0.005) {
      ctx.save();
      const blurPx = layers.opticalBlurGlow ? lerp(0, 16, 1 - suffixFade) : 0;
      if (blurPx > 0.3) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      ctx.globalAlpha = enterAlpha * pixelReveal * suffixFade;
      ctx.fillStyle = lerpColor('#FFFFFF', '#98B2FF', 1 - suffixFade);
      ctx.fillText(suf, startX + wPre + wHi, CY + enterY);
      ctx.restore();
    }

    if (pixelReveal > 0.005) {
      const upperMorph = smoothstep(invLerp(8.34, 8.62, t));
      const hiX = startX + wPre + wHi / 2;
      const hiScale = lerp(1.0, 0.72, smoothstep(invLerp(8.64, 9.45, t)));

      ctx.save();
      ctx.translate(hiX, CY + enterY);
      ctx.scale(hiScale, hiScale);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (upperMorph < 0.99) {
        ctx.globalAlpha = enterAlpha * pixelReveal * (1 - upperMorph);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(hi, 0, 0);
      }
      if (upperMorph > 0.01) {
        ctx.globalAlpha = enterAlpha * pixelReveal * upperMorph;
        if (layers.opticalBlurGlow && mistStrength > 0.05) {
          ctx.shadowColor = 'rgba(130, 175, 255, 0.9)';
          ctx.shadowBlur = 18 * mistStrength;
        }
        ctx.font = `600 84px ${fontFamily}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(hi.toUpperCase(), 0, 0);
      }
      ctx.restore();
    }

    ctx.restore();
  }
}

// ============================================================================
// ACT 3: "IX" ANTICIPATION BACKFLIP -> SUDDEN FORWARD SNAP-WHIP -> "VIII" -> PORTAL
// Verified frame-by-frame on 15fps sheetB (9.55s–12.96s)!
// ============================================================================

function renderAct3IxAndViii(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: GoogleLayerFlags
) {
  if (t < 9.53 || t > 13.02) return;

  // 1. "IX": Grow -> Lean WAY BACK (-68° pitch) -> SUDDEN FORWARD SNAP-UP (+6° at 11.00s!) -> WHIP OVER (+90° at 11.07s!)
  if (t >= 9.53 && t <= 11.09) {
    const growU = easeOutQuart(invLerp(9.53, 10.18, t));
    const leanBackU = easeInOutCubic(invLerp(10.22, 10.78, t));
    const snapForwardU = easeInOutCubic(invLerp(10.80, 11.00, t));
    const whipExitU = easeInExpo(invLerp(11.00, 11.085, t));

    // Exact 3D pitch choreography observed in sheetB rows 7-9!
    let rx = 0;
    let ry = 0;
    let scale = lerp(0.24, 1.0, growU);
    let iDetach = 0; // "I" recedes slightly up-back during the backward lean, then snaps full-height on forward whip!

    if (t < 10.22) {
      rx = 0;
      ry = 0;
    } else if (t < 10.80) {
      // Starts flipping BACKWARD (-68° steep floor tilt!)
      rx = lerp(0, -68, leanBackU);
      ry = lerp(0, -10, leanBackU);
      scale = lerp(1.0, 0.92, leanBackU);
      iDetach = leanBackU;
    } else if (t < 11.00) {
      // SUDDENLY SNAPS FORWARD BACK UPRIGHT (at 11.000s, bold upright blue IX!)
      rx = lerp(-68, 6, snapForwardU);
      ry = lerp(-10, 4, snapForwardU);
      scale = lerp(0.92, 1.12, snapForwardU);
      iDetach = lerp(1, 0, snapForwardU);
    } else {
      // WHIPS OVER FORWARD past +90° in 80ms to launch VIII!
      rx = lerp(6, 92, whipExitU);
      ry = 4;
      scale = lerp(1.12, 0.95, whipExitU);
      iDetach = 0;
    }

    const exitAlpha = 1 - smoothstep(invLerp(11.055, 11.09, t));
    const colorPhase = smoothstep(invLerp(9.72, 10.55, t));
    const whiteToCoral = smoothstep(invLerp(9.58, 9.95, t));

    // Ambient blue halo during the backward lean & snap-forward
    if (layers.opticalBlurGlow && leanBackU > 0.05) {
      const glowA = Math.min(1, leanBackU) * exitAlpha;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(CX, CY, 15, CX, CY, 280);
      g.addColorStop(0, `rgba(74, 128, 255, ${0.46 * glowA})`);
      g.addColorStop(0.55, `rgba(128, 92, 255, ${0.18 * glowA})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);
      ctx.restore();
    }

    const grad = ctx.createLinearGradient(CX - 180, CY - 130, CX + 180, CY + 130);
    if (layers.geminiGradients) {
      const cA = lerpColor('#FFFFFF', lerpColor('#F48894', '#4B8BFF', colorPhase), whiteToCoral);
      const cB = lerpColor('#FFFFFF', lerpColor('#EC5D72', '#7E76FF', colorPhase), whiteToCoral);
      const cC = lerpColor('#FFFFFF', lerpColor('#DC506A', '#4282FF', colorPhase), whiteToCoral);
      grad.addColorStop(0, cA);
      grad.addColorStop(0.5, cB);
      grad.addColorStop(1, cC);
    } else {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(1, '#FFFFFF');
    }

    ctx.save();
    ctx.globalAlpha = exitAlpha;

    // Draw "I" with true 3D perspective (receding slightly upward/back during backward lean!)
    const iVerts = getBarIVerts(44, lerp(240, 145, iDetach), -122, lerp(0, -48, iDetach));
    drawPolygon3D(
      ctx,
      iVerts,
      { rx, ry, rz: 0, tx: 0, ty: 0, tz: iDetach * 75, scale },
      grad,
      layers.camera3D
    );

    // Draw "X" with true 3D perspective trapezoid foreshortening!
    const xPolys = getGlyphXPolys(228, 240, 46, 48, 0);
    xPolys.forEach((poly) => {
      drawPolygon3D(
        ctx,
        poly,
        { rx, ry, rz: 0, tx: 0, ty: 0, tz: 0, scale },
        grad,
        layers.camera3D
      );
    });

    ctx.restore();
  }

  // 2. "VIII" Domino 3D Flip-Up & True Z-Depth Portal Fly-Through (11.08s - 12.98s)
  if (t >= 11.08 && t <= 12.99) {
    const portalU = easeInExpo(invLerp(12.44, 12.94, t));
    const camZ = lerp(0, -760, portalU);
    const camTx = lerp(0, -340, portalU);

    // Portal background color streaks -> white flash at 12.86s
    if (portalU > 0.02) {
      const bgWhite = smoothstep(invLerp(12.78, 12.95, t));
      if (layers.opticalBlurGlow && bgWhite < 1) {
        ctx.save();
        const pg = ctx.createLinearGradient(0, CY, GOOGLE_STAGE_W, CY);
        pg.addColorStop(0, `rgba(22, 46, 120, ${0.55 * portalU})`);
        pg.addColorStop(0.55, `rgba(88, 124, 255, ${0.42 * portalU})`);
        pg.addColorStop(1, `rgba(240, 86, 98, ${0.68 * portalU})`);
        ctx.fillStyle = pg;
        ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);
        ctx.restore();
      }
      if (bgWhite > 0.01) {
        drawWhiteCloudBackdrop(ctx, bgWhite, 0.3, layers.polarityFlashes);
      }
    }

    const fadeOutPortal = 1 - smoothstep(invLerp(12.86, 12.97, t));
    if (fadeOutPortal <= 0.005) return;

    const toFrost = smoothstep(invLerp(11.88, 12.42, t));
    const globalYaw = lerp(16, -24, smoothstep(invLerp(11.15, 12.60, t)));

    const glyphs = [
      { kind: 'V' as const, x: -168, delay: 11.08, c0: '#5C92FF', c1: '#FFFFFF', zOff: -18 },
      { kind: 'I' as const, x: -10, delay: 11.14, c0: '#9A78FF', c1: '#EFF3FF', zOff: 14 },
      { kind: 'I' as const, x: 78, delay: 11.20, c0: '#D866AE', c1: '#DCE6FF', zOff: 14 },
      { kind: 'I' as const, x: 166, delay: 11.26, c0: '#F25A68', c1: '#F7D2DE', zOff: -12 },
    ];

    ctx.save();
    ctx.globalAlpha = fadeOutPortal;

    glyphs.forEach((g) => {
      const u = easeOutQuart(invLerp(g.delay, g.delay + 0.30, t));
      if (u <= 0.005) return;

      // Each glyph flips upright out of a -86° reclined pitch in a domino wave!
      const localRx = lerp(-86, 0, u);
      const localScale = lerp(0.45, 1.0, u);
      const fill = layers.geminiGradients ? lerpColor(g.c0, g.c1, toFrost) : '#FFFFFF';

      const tr: Transform3D = {
        rx: localRx,
        ry: globalYaw,
        rz: 0,
        tx: camTx + g.x * lerp(0.55, 1.0, u),
        ty: lerp(-65, 0, u),
        tz: camZ + g.zOff,
        scale: localScale,
      };

      if (g.kind === 'V') {
        drawPolygon3D(ctx, getGlyphVVerts(198, 240, 42), tr, fill, layers.camera3D);
      } else {
        drawPolygon3D(ctx, getBarIVerts(42, 236), tr, fill, layers.camera3D);
      }
    });

    ctx.restore();
  }
}

// ============================================================================
// ACT 4: WHITE-MODE "VII" -> TRUE 360° BACKFLIP SOMERSAULT INTO "VI" -> SHUTTER
// Verified frame-by-frame on 15fps sheetC rows 1-4 (12.96s–16.28s)!
// ============================================================================

function renderAct4ViiAndVi(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: GoogleLayerFlags
) {
  if (t < 12.95 || t > 16.30) return;

  // White cloud backdrop with abrupt room-dim exposure shutter (16.04s - 16.28s)
  const shutterDim = 1 - smoothstep(invLerp(16.04, 16.28, t));
  drawWhiteCloudBackdrop(ctx, shutterDim, (t - 12.96) * 0.65, layers.polarityFlashes);

  // 1. "VII" Swing-In (12.96s - 14.68s) + TRUE 180° UPSIDE-DOWN V SOMERSAULT!
  if (t >= 12.96 && t <= 14.70) {
    const enterU = easeOutQuart(invLerp(12.96, 13.30, t));
    const colorU = smoothstep(invLerp(13.45, 14.08, t));
    const flipU = easeInOutCubic(invLerp(14.16, 14.68, t));

    const vCol = layers.geminiGradients ? lerpColor('#3B6BFF', '#7E1E36', colorU) : '#14141A';
    const i1Col = layers.geminiGradients ? lerpColor('#141620', '#4A3698', colorU) : '#14141A';
    const i2Col = layers.geminiGradients ? lerpColor('#141620', '#2D4EB8', colorU) : '#14141A';

    // V pitches ALL THE WAY 0° -> +180° (literally upside-down "^" at 14.66s!) while shrinking into sky
    const vRx = lerp(0, 180, flipU);
    const vZ = lerp(0, 1450, easeInExpo(flipU));
    const vY = lerp(0, 75, Math.sin(flipU * Math.PI));

    ctx.save();
    // V glyph
    drawPolygon3D(
      ctx,
      getGlyphVVerts(210, 248, 44),
      {
        rx: vRx,
        ry: lerp(-65, 0, enterU),
        rz: lerp(-10, 0, enterU),
        tx: lerp(-96, 0, flipU),
        ty: vY,
        tz: vZ,
      },
      vCol,
      layers.camera3D
    );

    // Two "I" bars swing out from behind V on entry, then kick UPWARD & backflip away during 14.20s–14.66s!
    const iExitAlpha = 1 - smoothstep(invLerp(14.56, 14.68, t));
    if (iExitAlpha > 0.005) {
      ctx.globalAlpha = iExitAlpha;
      const iKickU = easeInOutCubic(invLerp(14.20, 14.66, t));

      drawPolygon3D(
        ctx,
        getBarIVerts(42, 244),
        {
          rx: lerp(0, -145, iKickU),
          ry: lerp(-78, 0, enterU),
          rz: lerp(-6, 8, iKickU),
          tx: lerp(15, 62, enterU) + lerp(0, 16, iKickU),
          ty: lerp(0, -155, iKickU),
          tz: lerp(80, 0, enterU) + iKickU * 750,
        },
        i1Col,
        layers.camera3D
      );

      drawPolygon3D(
        ctx,
        getBarIVerts(42, 244),
        {
          rx: lerp(0, -110, iKickU),
          ry: lerp(-82, 0, enterU),
          rz: lerp(-8, -6, iKickU),
          tx: lerp(40, 146, enterU) + lerp(0, 34, iKickU),
          ty: lerp(0, -110, iKickU),
          tz: lerp(120, 0, enterU) + iKickU * 820,
        },
        i2Col,
        layers.camera3D
      );
    }

    ctx.restore();
  }

  // 2. "VI" Second Half of Somersault (180° -> 360°!) + Zoom Forward + Room-Dim Shutter (14.68s - 16.29s)
  if (t >= 14.68 && t <= 16.29) {
    const riseU = easeOutQuart(invLerp(14.68, 15.26, t));
    const darkenU = smoothstep(invLerp(15.22, 15.72, t));
    const shrinkOutU = smoothstep(invLerp(16.02, 16.28, t));

    const vCol = layers.geminiGradients ? lerpColor('#A058A8', '#121218', darkenU) : '#121218';
    const iCol = layers.geminiGradients ? lerpColor('#5B72DC', '#32141E', darkenU) : '#121218';

    ctx.save();
    ctx.globalAlpha = 1 - smoothstep(invLerp(16.22, 16.29, t));

    // V completes the 360° backflip (180° -> 360°) while surging forward out of Z-depth!
    const vRx = lerp(180, 360, easeOutCubic(invLerp(14.68, 15.00, t)));
    const vTz = lerp(1450, 0, riseU) + shrinkOutU * 360;

    drawPolygon3D(
      ctx,
      getGlyphVVerts(220, 260, 46),
      {
        rx: vRx,
        ry: lerp(-18, 0, riseU),
        rz: 0,
        tx: lerp(0, -70, riseU),
        ty: lerp(0, 0, riseU),
        tz: vTz,
      },
      vCol,
      layers.camera3D
    );

    // Single slanted "I" rises from bottom-right (+15° -> 0°) to lock beside V
    const iU = easeOutQuart(invLerp(14.74, 15.42, t));
    drawPolygon3D(
      ctx,
      getBarIVerts(44, 256),
      {
        rx: lerp(48, 0, iU),
        ry: 0,
        rz: lerp(15, 0, iU),
        tx: lerp(65, 108, iU),
        ty: lerp(105, 0, iU),
        tz: lerp(1350, 0, iU) + shrinkOutU * 360,
      },
      iCol,
      layers.camera3D
    );

    ctx.restore();
  }
}

// ============================================================================
// ACT 5: SOLO "V" -> TRUE 3D CYLINDRICAL ECHO CAROUSEL -> MONUMENTAL "IV"
// Verified frame-by-frame on 15fps sheetC rows 5-10 (16.28s–19.88s)!
// ============================================================================

function renderAct5VCarouselAndIv(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: GoogleLayerFlags
) {
  if (t < 16.28 || t > 19.90) return;

  // 1. Solo Coral-to-White "V" (16.28s - 17.13s)
  if (t >= 16.28 && t < 17.13) {
    const popU = easeOutQuart(invLerp(16.28, 16.64, t));
    const toWhite = smoothstep(invLerp(16.36, 16.74, t));
    const fill = layers.geminiGradients ? lerpColor('#EE5A6C', '#FFFFFF', toWhite) : '#FFFFFF';

    drawPolygon3D(
      ctx,
      getGlyphVVerts(220, 258, 46),
      {
        rx: lerp(-22, 0, popU),
        ry: lerp(20, 0, popU),
        rz: 0,
        tx: 0,
        ty: 0,
        tz: lerp(380, 0, popU),
      },
      fill,
      layers.camera3D
    );
  }

  // 2. TRUE 3D CYLINDRICAL "V" ECHO CAROUSEL SPINNING INTO "IV" (17.12s - 18.30s)
  //    Each V is a real 3D polygon rotated around the cylinder so edge-on Vs naturally become razor "|" slices!
  if (t >= 17.12 && t <= 18.30) {
    const u = invLerp(17.12, 18.28, t);

    if (layers.opticalBlurGlow) {
      const mistA = Math.sin(u * Math.PI) * 0.78;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g1 = ctx.createRadialGradient(CX - 110, CY + 30, 20, CX - 110, CY + 30, 400);
      g1.addColorStop(0, `rgba(92, 118, 255, ${0.44 * mistA})`);
      g1.addColorStop(0.5, `rgba(175, 92, 170, ${0.24 * mistA})`);
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);
      ctx.restore();
    }

    const fanSpread = smoothstep(invLerp(17.12, 17.42, t));
    const spinDeg = lerp(-12, 162, easeInOutCubic(invLerp(17.18, 18.20, t)));
    const collapseLeft = smoothstep(invLerp(17.90, 18.26, t));
    const fadeOut = 1 - smoothstep(invLerp(18.14, 18.30, t));

    const numEchoes = 8;
    const radius = 420;

    // Build sortable 3D echo items so back echoes draw cleanly behind front echoes
    const items: { idx: number; z: number; x: number; yawDeg: number; col: string }[] = [];
    for (let i = 0; i < numEchoes; i++) {
      const angDeg = spinDeg + (i - 3.5) * 28 * fanSpread;
      const rad = (angDeg * Math.PI) / 180;
      const x = Math.sin(rad) * radius * (1 - collapseLeft * 0.45) - collapseLeft * 120;
      const z = (1 - Math.cos(rad)) * radius + i * 22 * (1 - fanSpread);
      const col = layers.geminiGradients
        ? i % 3 === 0
          ? '#FFFFFF'
          : i % 3 === 1
          ? '#8BA2FF'
          : '#C49BFF'
        : '#FFFFFF';
      items.push({ idx: i, z, x, yawDeg: angDeg, col });
    }
    items.sort((a, b) => b.z - a.z);

    ctx.save();
    for (const it of items) {
      const depthAlpha = clamp(1 - it.z / 1200, 0.15, 1) * fadeOut;
      ctx.globalAlpha = depthAlpha;
      // Draw real 3D V — when yawDeg nears ±90°, it naturally foreshortens into a thin vertical "|" bar!
      drawPolygon3D(
        ctx,
        getGlyphVVerts(205, 250, 42),
        {
          rx: 0,
          ry: it.yawDeg,
          rz: 0,
          tx: it.x,
          ty: 0,
          tz: it.z,
        },
        it.col,
        layers.camera3D
      );
    }
    ctx.restore();
  }

  // 3. Monumental Frosted "IV" & Horizontal Separation Exit (18.16s - 19.86s)
  if (t >= 18.16 && t <= 19.88) {
    const enterU = easeOutQuart(invLerp(18.16, 18.54, t));
    const splitU = easeInExpo(invLerp(19.28, 19.80, t));
    const yaw = lerp(-34, 14, smoothstep(invLerp(18.16, 19.30, t)));

    const ivGrad = ctx.createLinearGradient(CX - 220, CY - 140, CX + 220, CY + 140);
    if (layers.geminiGradients) {
      ivGrad.addColorStop(0, '#FFFFFF');
      ivGrad.addColorStop(0.55, '#DCE5FF');
      ivGrad.addColorStop(1, '#BCC9FF');
    } else {
      ivGrad.addColorStop(0, '#FFFFFF');
      ivGrad.addColorStop(1, '#FFFFFF');
    }

    ctx.save();
    ctx.globalAlpha =
      smoothstep(invLerp(18.16, 18.28, t)) * (1 - smoothstep(invLerp(19.74, 19.86, t)));

    // "I" swings in big from front-right then slides slightly left & centers briefly at 19.73s!
    const iTx = lerp(-124, -124, enterU) + lerp(0, 124, easeInOutCubic(invLerp(19.45, 19.74, t)));
    const iTz = lerp(-340, 0, enterU);

    drawPolygon3D(
      ctx,
      getBarIVerts(48, 268),
      { rx: 0, ry: yaw, rz: 0, tx: iTx, ty: 0, tz: iTz },
      ivGrad,
      layers.camera3D
    );

    // "V" glides right off-screen during exit split (19.33s - 19.68s)
    const vTx = 82 + splitU * 740;
    drawPolygon3D(
      ctx,
      getGlyphVVerts(228, 268, 48),
      { rx: 0, ry: yaw, rz: 0, tx: vTx, ty: 0, tz: lerp(-240, 0, enterU) },
      ivGrad,
      layers.camera3D
    );

    ctx.restore();
  }
}

// ============================================================================
// ACT 6: PORTAL -> BARREL-WARPED WHITE "III" -> 3D LEANING TWIST CUT
// Verified frame-by-frame on 15fps sheetD rows 1-2 (19.84s–21.85s)!
// ============================================================================

function renderAct6IiiWhite(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: GoogleLayerFlags
) {
  if (t < 19.82 || t > 21.86) return;

  // Blue portal streak at 19.82s -> blinding white at 20.00s
  const whiteIn = smoothstep(invLerp(19.90, 20.06, t));
  drawWhiteCloudBackdrop(ctx, whiteIn, (t - 19.82) * 0.85, layers.polarityFlashes);

  if (t < 20.42 && layers.opticalBlurGlow) {
    const streakA = 1 - smoothstep(invLerp(20.16, 20.42, t));
    ctx.save();
    const g = ctx.createLinearGradient(0, CY, GOOGLE_STAGE_W, CY);
    g.addColorStop(0, `rgba(42, 108, 255, ${0.68 * streakA})`);
    g.addColorStop(0.5, `rgba(255, 255, 255, ${0.18 * streakA})`);
    g.addColorStop(1, `rgba(238, 76, 86, ${0.74 * streakA})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);
    ctx.restore();
  }

  const pullBackU = easeOutQuart(invLerp(19.96, 20.68, t));
  const leanPushU = easeInExpo(invLerp(21.14, 21.76, t));
  const twistCutU = smoothstep(invLerp(21.68, 21.85, t));

  const barrelWarp = lerp(0.92, 0.0, smoothstep(invLerp(20.16, 20.72, t)));
  const tiltDeg = lerp(0, -16, smoothstep(invLerp(20.98, 21.66, t)));
  const pitchDeg = lerp(0, -32, leanPushU) * (1 - twistCutU * 0.5);
  const yawDeg = lerp(0, 48, twistCutU); // 3D Y-yaw twist right at 21.73s–21.84s!
  const tz = lerp(-640, 0, pullBackU) + lerp(0, -420, leanPushU);

  const barColor = layers.polarityFlashes ? '#15161D' : '#FFFFFF';
  const spacing = lerp(138, 94, pullBackU) * lerp(1.0, 1.2, leanPushU);
  const outerH = lerp(330, 240, pullBackU);
  const midH = lerp(255, 240, pullBackU);

  const tr: Transform3D = { rx: pitchDeg, ry: yawDeg, rz: tiltDeg, tx: 0, ty: leanPushU * 40, tz };

  drawPolygon3D(ctx, getBarIVerts(44, outerH, -spacing, 0, barrelWarp), tr, barColor, layers.camera3D);
  drawPolygon3D(ctx, getBarIVerts(44, midH, 0, 0, 0), tr, barColor, layers.camera3D);

  // 3rd bar thins/peels away right at 21.73s–21.84s so the hard cut lands seamlessly on "II"!
  ctx.save();
  ctx.globalAlpha = 1 - twistCutU;
  drawPolygon3D(ctx, getBarIVerts(44, outerH, spacing, 0, -barrelWarp), tr, barColor, layers.camera3D);
  ctx.restore();
}

// ============================================================================
// ACT 7: "II" SWING -> BOKEH SWOOP -> "I" + PIXEL BEZEL 90° 3D MONOLITH SPIN!
// Verified frame-by-frame on 15fps sheetD rows 2-9 (21.85s–27.32s)!
// ============================================================================

function renderAct7IiAndPhoneI(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: GoogleLayerFlags
) {
  if (t < 21.85 || t > 27.32) return;

  // 1. "II" Diagonal Entry (matching -15° tilt from III!) -> Upright Gradient Shift (21.85s - 23.76s)
  if (t >= 21.85 && t <= 23.78) {
    const swingU = easeOutQuart(invLerp(21.85, 22.48, t));
    const colorU = smoothstep(invLerp(22.42, 23.45, t));
    const blurOutU = smoothstep(invLerp(23.52, 23.78, t));

    const roll = lerp(-15, 0, swingU);
    const yaw = lerp(-24, 0, swingU);
    const tz = lerp(-160, 80, swingU) + blurOutU * 900;

    const cLeft = layers.geminiGradients
      ? colorU < 0.5
        ? lerpColor('#4D86FF', '#A875F8', colorU * 2)
        : lerpColor('#A875F8', '#EB5C76', (colorU - 0.5) * 2)
      : '#FFFFFF';

    const cRight = layers.geminiGradients
      ? colorU < 0.5
        ? lerpColor('#3B7BFF', '#EE5E72', colorU * 2)
        : lerpColor('#EE5E72', '#E94757', (colorU - 0.5) * 2)
      : '#FFFFFF';

    ctx.save();
    if (layers.opticalBlurGlow && blurOutU > 0.02) {
      ctx.filter = `blur(${(blurOutU * 14).toFixed(1)}px)`;
    }
    ctx.globalAlpha = 1 - blurOutU;

    const gap = lerp(128, 86, swingU);
    const tr: Transform3D = { rx: 0, ry: yaw, rz: roll, tx: 0, ty: 0, tz };
    drawPolygon3D(ctx, getBarIVerts(44, 248, -gap / 2, 0), tr, cLeft, layers.camera3D);
    drawPolygon3D(ctx, getBarIVerts(44, 248, gap / 2, 0), tr, cRight, layers.camera3D);
    ctx.restore();
  }

  // 2. Bokeh Swoop -> Centered "I" -> Glowing Pixel Phone Bezel -> 90° 3D Y-Axis Monolith Spin Exit!
  if (t >= 23.72 && t <= 27.32) {
    const swoopU = easeOutQuart(invLerp(23.82, 24.66, t));
    // THE 90° 3D MONOLITH SPIN EXIT observed in sheetD frames 27.133s -> 27.267s!
    const spinExitU = easeInExpo(invLerp(27.08, 27.30, t));
    const phoneYawDeg = lerp(0, 89, spinExitU);
    const exitAlpha = 1 - smoothstep(invLerp(27.26, 27.31, t));

    if (layers.opticalBlurGlow) {
      const bokehA =
        smoothstep(invLerp(23.72, 24.05, t)) * (1 - smoothstep(invLerp(24.45, 24.95, t)));
      if (bokehA > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gL = ctx.createRadialGradient(CX - 220, CY + 40, 20, CX - 220, CY + 40, 360);
        gL.addColorStop(0, `rgba(62, 118, 255, ${0.44 * bokehA})`);
        gL.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gL;
        ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);

        const gR = ctx.createRadialGradient(CX + 230, CY - 30, 20, CX + 230, CY - 30, 340);
        gR.addColorStop(0, `rgba(195, 76, 128, ${0.34 * bokehA})`);
        gR.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gR;
        ctx.fillRect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);
        ctx.restore();
      }
    }

    // Center "I" spectral progression: Periwinkle -> Coral Red -> Orchid -> Electric Blue
    const colorPhase = invLerp(24.55, 26.55, t);
    let iTop = '#959BFF';
    let iBot = '#7888FF';
    if (layers.geminiGradients) {
      if (colorPhase < 0.35) {
        const k = invLerp(0.0, 0.35, colorPhase);
        iTop = lerpColor('#988EFF', '#EE5664', k);
        iBot = lerpColor('#C96CE2', '#DC3E4C', k);
      } else if (colorPhase < 0.65) {
        const k = invLerp(0.35, 0.65, colorPhase);
        iTop = lerpColor('#EE5664', '#A875F8', k);
        iBot = lerpColor('#DC3E4C', '#6B8BFF', k);
      } else {
        const k = invLerp(0.65, 1.0, colorPhase);
        iTop = lerpColor('#A875F8', '#3B7BFF', k);
        iBot = lerpColor('#6B8BFF', '#2563EB', k);
      }
    } else {
      iTop = '#FFFFFF';
      iBot = '#FFFFFF';
    }

    // Pixel Phone Bezel projected as a TRUE 3D rounded polyline so it spins edge-on at 27.26s!
    const phoneIn = smoothstep(invLerp(24.74, 25.32, t));
    const phoneAlpha = phoneIn * exitAlpha;

    if (layers.phoneSilhouette && phoneAlpha > 0.005) {
      const phoneW = lerp(282, 232, smoothstep(invLerp(24.74, 26.20, t)));
      const phoneH = phoneW * 2.02;
      const phoneR = phoneW * 0.165;
      const hw = phoneW / 2;
      const hh = phoneH / 2;

      // Sample rounded rectangle perimeter in 3D space
      const phonePts3D: Vec3[] = [];
      const pushArc3D = (acx: number, acy: number, a0: number, a1: number) => {
        for (let i = 0; i <= 10; i++) {
          const a = lerp(a0, a1, i / 10);
          phonePts3D.push({ x: acx + Math.cos(a) * phoneR, y: acy + Math.sin(a) * phoneR, z: 0 });
        }
      };
      pushArc3D(hw - phoneR, -hh + phoneR, -Math.PI / 2, 0);
      pushArc3D(hw - phoneR, hh - phoneR, 0, Math.PI / 2);
      pushArc3D(-hw + phoneR, hh - phoneR, Math.PI / 2, Math.PI);
      pushArc3D(-hw + phoneR, -hh + phoneR, Math.PI, Math.PI * 1.5);

      const phoneTr: Transform3D = {
        rx: 0,
        ry: phoneYawDeg,
        rz: 0,
        tx: 0,
        ty: 0,
        tz: 0,
      };

      const traceProjectedPhone = () => {
        ctx.beginPath();
        for (let i = 0; i < phonePts3D.length; i++) {
          const p = projectPoint(phonePts3D[i], phoneTr, layers.camera3D);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.closePath();
      };

      const rimAngle = -1.1 + (t - 24.74) * 1.48;
      // Brighten the specular edge as the monolith turns edge-on at 27.20s–27.26s!
      const edgeFlare = 1 + spinExitU * 0.85;
      const makeRimGrad = (alphaBoost: number) => {
        const g = ctx.createConicGradient(rimAngle, CX, CY);
        g.addColorStop(0.0, `rgba(255, 255, 255, ${Math.min(1, 0.95 * alphaBoost * edgeFlare)})`);
        g.addColorStop(0.12, `rgba(196, 132, 252, ${Math.min(1, 0.78 * alphaBoost * edgeFlare)})`);
        g.addColorStop(0.24, `rgba(24, 22, 36, ${Math.min(1, (0.08 + spinExitU * 0.5) * alphaBoost)})`);
        g.addColorStop(0.45, `rgba(96, 165, 250, ${Math.min(1, 0.86 * alphaBoost * edgeFlare)})`);
        g.addColorStop(0.56, `rgba(255, 255, 255, ${Math.min(1, 0.92 * alphaBoost * edgeFlare)})`);
        g.addColorStop(0.68, `rgba(244, 114, 182, ${Math.min(1, 0.68 * alphaBoost * edgeFlare)})`);
        g.addColorStop(0.84, `rgba(24, 22, 36, ${Math.min(1, (0.06 + spinExitU * 0.5) * alphaBoost)})`);
        g.addColorStop(1.0, `rgba(255, 255, 255, ${Math.min(1, 0.95 * alphaBoost * edgeFlare)})`);
        return g;
      };

      ctx.save();
      if (layers.opticalBlurGlow) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.filter = 'blur(11px)';
        ctx.strokeStyle = makeRimGrad(phoneAlpha * 0.72);
        ctx.lineWidth = 10;
        traceProjectedPhone();
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = makeRimGrad(phoneAlpha);
      ctx.lineWidth = 2.4 + spinExitU * 1.4;
      traceProjectedPhone();
      ctx.stroke();
      ctx.restore();
    }

    // Draw Hero "I" bar inside the 3D spinning Pixel monolith!
    const iTz = lerp(-420, 210, swoopU);
    const iRoll = lerp(-9, 0, swoopU);
    const iBlur = layers.opticalBlurGlow ? lerp(11, 0, swoopU) : 0;

    ctx.save();
    if (iBlur > 0.3) ctx.filter = `blur(${iBlur.toFixed(1)}px)`;
    ctx.globalAlpha = smoothstep(invLerp(23.80, 24.08, t)) * exitAlpha;

    const iGrad = ctx.createLinearGradient(CX, CY - 140, CX, CY + 140);
    iGrad.addColorStop(0, iTop);
    iGrad.addColorStop(1, iBot);

    drawPolygon3D(
      ctx,
      getBarIVerts(44, 265),
      {
        rx: 0,
        ry: lerp(-16, 0, swoopU) + phoneYawDeg,
        rz: iRoll,
        tx: 0,
        ty: 0,
        tz: iTz,
      },
      iGrad,
      layers.camera3D
    );
    ctx.restore();
  }
}

// ============================================================================
// MASTER RENDERER FOR "MADE BY GOOGLE IX" (30.867s @ 60fps)
// ============================================================================

export function renderGoogleFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  rawTime: number,
  layers: GoogleLayerFlags,
  copy: GoogleCustomCopy,
  aspectMode: AspectMode
) {
  const t = ((rawTime % GOOGLE_DURATION) + GOOGLE_DURATION) % GOOGLE_DURATION;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  if (aspectMode === '16:9') {
    const scale = Math.min(canvasWidth / GOOGLE_STAGE_W, canvasHeight / GOOGLE_STAGE_H);
    const ox = (canvasWidth - GOOGLE_STAGE_W * scale) / 2;
    const oy = (canvasHeight - GOOGLE_STAGE_H * scale) / 2;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
  } else {
    const scale = canvasWidth / GOOGLE_STAGE_W;
    const oy = (canvasHeight - GOOGLE_STAGE_H * scale) / 2;
    ctx.translate(0, oy);
    ctx.scale(scale, scale);
  }

  ctx.beginPath();
  ctx.rect(0, 0, GOOGLE_STAGE_W, GOOGLE_STAGE_H);
  ctx.clip();

  // Act 1: 3D Drum-Roll "Made by" -> "Google" -> Hinged 3-Line Stack (0.00s - 3.36s)
  if (t < 3.45) {
    renderMadeByGoogleDrumSequence(ctx, t, layers, copy, false);
  }
  // Act 2: Gemini -> Android -> Google Pixel -> P[IX]el Optical Spotlight (3.34s - 9.56s)
  renderAct2Ecosystem(ctx, t, layers, copy);
  // Act 3: IX Anticipation Backflip -> Sudden Forward Snap-Whip -> VIII Domino & Portal (9.53s - 13.02s)
  renderAct3IxAndViii(ctx, t, layers);
  // Act 4: White-Mode VII -> True 360° Upside-Down Somersault into VI -> Shutter (12.95s - 16.30s)
  renderAct4ViiAndVi(ctx, t, layers);
  // Act 5: Solo V -> True 3D Cylindrical Echo Carousel -> Monumental IV (16.28s - 19.90s)
  renderAct5VCarouselAndIv(ctx, t, layers);
  // Act 6: Portal -> Barrel-Warped White III -> 3D Leaning Twist Cut (19.82s - 21.86s)
  renderAct6IiiWhite(ctx, t, layers);
  // Act 7: II Swing -> Bokeh Swoop -> I + Pixel Phone 90° 3D Monolith Spin Exit (21.85s - 27.32s)
  renderAct7IiAndPhoneI(ctx, t, layers);
  // Act 8: Closing 3D Drum-Roll "Made by" -> "Google" -> Hinged Outro (27.30s - 30.867s)
  if (t >= 27.30) {
    renderMadeByGoogleDrumSequence(ctx, t - 27.30, layers, copy, true);
  }

  ctx.restore();
}
