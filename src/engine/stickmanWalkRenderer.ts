import {
  DEFAULT_STICKMAN_WALK_COPY,
  DEFAULT_STICKMAN_WALK_LAYERS,
  STICKMAN_WALK_DURATION,
  StickmanColorTheme,
  StickmanWalkCustomCopy,
  StickmanWalkLayerFlags,
} from './stickmanWalkTimeline';

// ── Theme Palettes ──
const THEME_PALETTES: Record<
  StickmanColorTheme,
  { bg: string; ink: string; glow: string | null }
> = {
  'classic-noir': { bg: '#000000', ink: '#FFFFFF', glow: null },
  'sketch-paper': { bg: '#F4F1EA', ink: '#141416', glow: null },
  'cyan-blueprint': { bg: '#050C18', ink: '#E0F2FE', glow: 'rgba(56, 189, 248, 0.35)' },
  'amber-crt': { bg: '#090603', ink: '#FDE68A', glow: 'rgba(251, 191, 36, 0.32)' },
};

// ── Deterministic Small Jitter for Optional Hand-Drawn Ink Boil ──
function boilHash(step: number, salt: number): number {
  let x = (Math.imul(step + 17, 374761393) ^ Math.imul(salt + 31, 668265263)) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0;
  return (((x ^ (x >>> 16)) >>> 0) / 4294967296 - 0.5) * 2; // [-1, 1]
}

// ── Helper: Hand-Drawn Slightly Boxy Mitten Fist ──
// Matches the charming hand-inked sketchy rounded-square fists in all 5 original cels
function drawBoxyFist(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angleDeg: number,
  bgFill: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  const hw = w * 0.5;
  const hh = h * 0.5;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.85, -hh * 0.95);
  ctx.quadraticCurveTo(0, -hh * 1.08, hw * 0.9, -hh * 0.88);
  ctx.quadraticCurveTo(hw * 1.08, 0, hw * 0.85, hh * 0.92);
  ctx.quadraticCurveTo(0, hh * 1.08, -hw * 0.92, hh * 0.88);
  ctx.quadraticCurveTo(-hw * 1.08, 0, -hw * 0.85, -hh * 0.95);
  ctx.closePath();
  ctx.fillStyle = bgFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ── Helper: Classic Hollow Hand-Drawn D-Shaped Cartoon Shoe ──
// Flat sole from (heelX, heelY) to (toeX, toeY), curving smoothly over the dome peak
function drawFlatDomeShoe(
  ctx: CanvasRenderingContext2D,
  heelX: number,
  heelY: number,
  toeX: number,
  toeY: number,
  domeHeight: number,
  bgFill: string
): void {
  const mx = heelX + (toeX - heelX) * 0.56;
  const my = heelY + (toeY - heelY) * 0.56 - domeHeight;
  ctx.beginPath();
  ctx.moveTo(heelX, heelY);
  ctx.lineTo(toeX, toeY);
  ctx.quadraticCurveTo(toeX + 0.4, my - domeHeight * 0.15, mx, my);
  ctx.quadraticCurveTo(heelX + (toeX - heelX) * 0.16, my + domeHeight * 0.15, heelX, heelY);
  ctx.closePath();
  ctx.fillStyle = bgFill;
  ctx.fill();
  ctx.stroke();
}

// ── Helper: Sketchy Hand-Inked Head Circle with Subtle Authentic Top Overlap ──
function drawHandHead(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  bgFill: string
): void {
  // Opaque interior fill so neck/overlap stays clean
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, -0.05, 0, Math.PI * 2);
  ctx.fillStyle = bgFill;
  ctx.fill();

  // Slightly hand-drawn outer loop with a subtle sketchy top overlap (just like the original cels!)
  ctx.beginPath();
  const steps = 40;
  const startAngle = -Math.PI * 0.56;
  const endAngle = startAngle + Math.PI * 2.09;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = startAngle + u * (endAngle - startAngle);
    const wobble = 1 + Math.sin(a * 3 + 0.7) * 0.018 + Math.cos(a * 2 - 0.4) * 0.014;
    const px = cx + Math.cos(a) * rx * wobble;
    const py = cy + Math.sin(a) * ry * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

// ── Draw Exact Forensically Traced 5-Pose Hand-Drawn Walk Cycle ──
// All coordinates are in the exact 120×140 local grid measured from the source 576×1024 video
// (absX = 228 + localX, absY = 435 + localY; ground line at localY = 129.0)
function drawStickmanPose(
  ctx: CanvasRenderingContext2D,
  poseIndex: number,
  showShoesAndFists: boolean,
  bgFill: string
): void {
  const p = ((poseIndex % 5) + 5) % 5;

  if (p === 0) {
    // ── POSE 0: CONTACT / WIDE JAUNTY STRIDE ──
    // Back arm (left, swinging back)
    ctx.beginPath();
    ctx.moveTo(61, 59);
    ctx.quadraticCurveTo(41, 61, 28, 76);
    ctx.stroke();
    if (showShoesAndFists) drawBoxyFist(ctx, 23, 81, 11.2, 11.0, -26, bgFill);

    // Back leg (left, pushing off behind)
    ctx.beginPath();
    ctx.moveTo(54, 96);
    ctx.quadraticCurveTo(44, 111, 27, 118);
    ctx.stroke();
    if (showShoesAndFists) {
      // Heel-lifted rounded bean shoe tilting down-right
      ctx.save();
      ctx.translate(31.5, 122.5);
      ctx.rotate((36 * Math.PI) / 180);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.6, 4.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Spine (graceful forward curve)
    ctx.beginPath();
    ctx.moveTo(63, 55.5);
    ctx.quadraticCurveTo(62, 77, 54, 96);
    ctx.stroke();

    // Front leg (right, reaching forward into heel strike)
    ctx.beginPath();
    ctx.moveTo(54, 96);
    ctx.quadraticCurveTo(72, 105, 78, 123);
    ctx.stroke();
    if (showShoesAndFists) {
      // Heel-strike oval shoe resting heel on ground, toe angled forward-up
      ctx.save();
      ctx.translate(85.5, 122.5);
      ctx.rotate((-38 * Math.PI) / 180);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8.6, 5.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Front arm (right, jaunty upward scoop!)
    ctx.beginPath();
    ctx.moveTo(63.5, 59.5);
    ctx.quadraticCurveTo(75, 81, 87, 70);
    ctx.stroke();
    if (showShoesAndFists) drawBoxyFist(ctx, 92, 66, 11.2, 11.2, 12, bgFill);

    // Head (medium height)
    drawHandHead(ctx, 63.5, 36.5, 19.5, 19.0, bgFill);
    return;
  }

  if (p === 1) {
    // ── POSE 1: DOWN / SQUASH RECOIL (LOWEST HEAD!) ──
    // Back arm (left)
    ctx.beginPath();
    ctx.moveTo(61, 62);
    ctx.quadraticCurveTo(44, 67, 33, 87);
    ctx.stroke();
    if (showShoesAndFists) drawBoxyFist(ctx, 31, 91, 10.5, 9.8, 22, bgFill);

    // Back leg (sharp 90-degree rear kickback!)
    ctx.beginPath();
    ctx.moveTo(54, 98);
    ctx.quadraticCurveTo(50, 109, 46, 113);
    ctx.lineTo(27, 112);
    ctx.stroke();
    if (showShoesAndFists) {
      // Vertical hanging wedge shoe pointing straight down
      ctx.beginPath();
      ctx.moveTo(27, 111.5);
      ctx.lineTo(27, 127.5);
      ctx.quadraticCurveTo(35.5, 121.5, 34, 113.5);
      ctx.closePath();
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.stroke();
    }

    // Spine
    ctx.beginPath();
    ctx.moveTo(63, 59);
    ctx.quadraticCurveTo(61, 80, 54, 98);
    ctx.stroke();

    // Front leg (planted solidly with bent knee)
    ctx.beginPath();
    ctx.moveTo(54, 98);
    ctx.quadraticCurveTo(71, 104, 71, 114);
    ctx.lineTo(68.5, 128);
    ctx.stroke();
    if (showShoesAndFists) {
      drawFlatDomeShoe(ctx, 68.5, 128, 86.5, 128, 8.6, bgFill);
    }

    // Front arm (right, dipped elbow)
    ctx.beginPath();
    ctx.moveTo(64, 63);
    ctx.quadraticCurveTo(72, 86, 85, 83);
    ctx.stroke();
    if (showShoesAndFists) drawBoxyFist(ctx, 88, 78.5, 9.4, 11.2, -5, bgFill);

    // Head (lowest squat position!)
    drawHandHead(ctx, 64.5, 40.5, 18.8, 18.8, bgFill);
    return;
  }

  if (p === 2) {
    // ── POSE 2: PASSING-IN / RISING ──
    // Back arm (pulling close to torso)
    ctx.beginPath();
    ctx.moveTo(63.5, 55);
    ctx.quadraticCurveTo(53, 71, 48.5, 85);
    ctx.stroke();
    if (showShoesAndFists) drawBoxyFist(ctx, 48.5, 89, 9.6, 9.6, 10, bgFill);

    // Back leg (trailing kick tucked higher)
    ctx.beginPath();
    ctx.moveTo(59, 95);
    ctx.lineTo(56, 108);
    ctx.lineTo(41.5, 108);
    ctx.stroke();
    if (showShoesAndFists) {
      // Vertical hanging hollow D-shoe lifted cleanly off ground
      ctx.beginPath();
      ctx.moveTo(41.5, 108);
      ctx.lineTo(42, 124);
      ctx.quadraticCurveTo(50.5, 120.5, 48.5, 110.5);
      ctx.closePath();
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.stroke();
    }

    // Spine (rising upright)
    ctx.beginPath();
    ctx.moveTo(65, 51.5);
    ctx.quadraticCurveTo(63.5, 74, 59, 95);
    ctx.stroke();

    // Front leg (standing weight-bearing leg)
    ctx.beginPath();
    ctx.moveTo(59, 95);
    ctx.lineTo(68, 107.5);
    ctx.lineTo(59, 128);
    ctx.stroke();
    if (showShoesAndFists) {
      drawFlatDomeShoe(ctx, 59, 128, 76.5, 128, 8.6, bgFill);
    }

    // Front arm (tucked forward-down)
    ctx.beginPath();
    ctx.moveTo(65, 56);
    ctx.quadraticCurveTo(66, 78, 74, 83);
    ctx.stroke();
    if (showShoesAndFists) drawBoxyFist(ctx, 77, 86, 9.6, 10.6, -4, bgFill);

    // Head (rising sharply!)
    drawHandHead(ctx, 66.5, 32.0, 19.0, 19.4, bgFill);
    return;
  }

  if (p === 3) {
    // ── POSE 3: HIGH PASSING / PEAK (HIGHEST HEAD!) ──
    // Back arm (passing straight down beside hip)
    ctx.beginPath();
    ctx.moveTo(65, 48);
    ctx.lineTo(56.5, 82);
    ctx.stroke();
    if (showShoesAndFists) drawBoxyFist(ctx, 55.5, 86, 9.4, 9.8, 12, bgFill);

    // Passing tucked leg behind standing shin (knee pokes forward, shoe tucked back-left)
    ctx.beginPath();
    ctx.moveTo(62, 88);
    ctx.quadraticCurveTo(73, 94, 72.5, 101);
    ctx.quadraticCurveTo(65, 109, 52.5, 110.5);
    ctx.stroke();
    if (showShoesAndFists) {
      // Small triangular tucked hanging shoe behind standing leg
      ctx.beginPath();
      ctx.moveTo(52.5, 110.5);
      ctx.lineTo(55.5, 123);
      ctx.quadraticCurveTo(61.5, 117, 59.5, 111.5);
      ctx.closePath();
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.stroke();
    }

    // Tall vertical spine + standing leg
    ctx.beginPath();
    ctx.moveTo(66, 45);
    ctx.quadraticCurveTo(64, 67, 62, 88);
    ctx.quadraticCurveTo(63.5, 108, 56.5, 128);
    ctx.stroke();

    if (showShoesAndFists) {
      drawFlatDomeShoe(ctx, 56.5, 128, 73.5, 128, 8.6, bgFill);
    }

    // Front arm (passing closely along front of torso)
    ctx.beginPath();
    ctx.moveTo(66, 49);
    ctx.lineTo(65, 82);
    ctx.stroke();
    if (showShoesAndFists) drawBoxyFist(ctx, 66, 86.5, 8.8, 9.4, -6, bgFill);

    // Head (tallest peak position!)
    drawHandHead(ctx, 66.5, 25.5, 21.0, 19.5, bgFill);
    return;
  }

  // ── POSE 4: UP / REACH FORWARD (HOVERING FRONT SHOE!) ──
  // Back arm (swinging back-left)
  ctx.beginPath();
  ctx.moveTo(62, 53);
  ctx.quadraticCurveTo(50, 70, 45, 84);
  ctx.stroke();
  if (showShoesAndFists) drawBoxyFist(ctx, 44.5, 87.5, 9.8, 9.8, 12, bgFill);

  // Back push-off leg (diagonal stretch back to planted rear shoe)
  ctx.beginPath();
  ctx.moveTo(59, 90);
  ctx.quadraticCurveTo(49, 112, 35.5, 128);
  ctx.stroke();
  if (showShoesAndFists) {
    drawFlatDomeShoe(ctx, 35.5, 128, 54.5, 128, 8.5, bgFill);
  }

  // Spine
  ctx.beginPath();
  ctx.moveTo(63, 50);
  ctx.quadraticCurveTo(62.5, 71, 59, 90);
  ctx.stroke();

  // Front reaching leg (bent knee lifting forward, shoe hovering cleanly above ground!)
  ctx.beginPath();
  ctx.moveTo(59, 90);
  ctx.quadraticCurveTo(74, 96, 75, 102);
  ctx.lineTo(70.5, 118);
  ctx.stroke();
  if (showShoesAndFists) {
    drawFlatDomeShoe(ctx, 68.5, 118.5, 90.5, 118.5, 9.2, bgFill);
  }

  // Front arm (swinging forward-down)
  ctx.beginPath();
  ctx.moveTo(64, 54);
  ctx.quadraticCurveTo(70, 76, 82, 81.5);
  ctx.stroke();
  if (showShoesAndFists) drawBoxyFist(ctx, 85, 84.5, 10.2, 10.6, -24, bgFill);

  // Head
  drawHandHead(ctx, 64.5, 31.0, 19.5, 19.0, bgFill);
}

// ── Main 60fps Canvas Renderer ──
export function renderStickmanWalkFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layersInput?: Partial<StickmanWalkLayerFlags>,
  copyInput?: Partial<StickmanWalkCustomCopy>
): void {
  const layers: StickmanWalkLayerFlags = {
    ...DEFAULT_STICKMAN_WALK_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: StickmanWalkCustomCopy = {
    ...DEFAULT_STICKMAN_WALK_COPY,
    ...(copyInput ?? {}),
  };

  const palette = THEME_PALETTES[copy.colorTheme] ?? THEME_PALETTES['classic-noir'];
  const t = ((timeSec % STICKMAN_WALK_DURATION) + STICKMAN_WALK_DURATION) % STICKMAN_WALK_DURATION;

  // 1. Solid Background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  // Compute exact 576×1024-proportional stage scale (centered cleanly for any aspect ratio!)
  const unit = Math.min(width / 576, height / 1024);
  const stageLeft = (width - 576 * unit) * 0.5;
  const stageTop = (height - 1024 * unit) * 0.5;

  // Measured ground line geometry in 576×1024 coordinates:
  // absY = 564 (55.08%), x = [135 .. 440] (width = 305px)
  const groundY = stageTop + 564 * unit;
  const groundX0 = stageLeft + 135 * unit;
  const groundX1 = stageLeft + 440 * unit;
  const groundWidth = groundX1 - groundX0;

  // Authentic 10fps stepped time vs smooth continuous scroll
  const cadence = Math.max(4, Math.min(24, copy.cadenceFps || 10));
  const rawStep = t * cadence;
  const discreteStep = Math.floor(rawStep);
  const poseIndex = discreteStep % 5;

  // Subtle optional hand-drawn ink boil jitter
  const boilX = layers.subtleInkBoil ? boilHash(discreteStep, 1) * 0.55 * unit : 0;
  const boilY = layers.subtleInkBoil ? boilHash(discreteStep, 2) * 0.45 * unit : 0;

  ctx.save();
  if (palette.glow) {
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 10 * unit;
  }

  // 2. Floating Horizontal Ground Line (x ∈ [23.44%, 76.39%], y = 55.08%)
  const lineWeight = 2.75 * unit * copy.strokeScale;
  if (layers.groundLine) {
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = lineWeight;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(groundX0, groundY + boilY * 0.35);
    ctx.lineTo(groundX1, groundY + boilY * 0.35);
    ctx.stroke();
  }

  // 3. Scrolling Pebbles & Horizontal Road Dashes (100% matched -19.2px/step velocity & 20-step 2.00s cycle!)
  if (layers.scrollingPebbles) {
    const scrollStep = layers.stepped10fpsTiming ? discreteStep : rawStep;
    // Period = 20 steps = 384px in source space (moves 19.2px left per 0.10s step)
    const trackLen = 384; // source px
    const speedPerStep = 19.2; // source px per step
    const offset = (scrollStep * speedPerStep) % trackLen;

    // Exact measured elements inside one 384px (2.00s) cycle:
    // - Pebble (dot) starts near x=424 at s=0 (posInTrack = 289 from groundX0=135)
    // - Elongated 20px dash enters right edge at s=11 (posInTrack = 289 + 11*19.2 = 500 -> wraps to 116!)
    const groundItems: Array<{ basePos: number; kind: 'pebble' | 'dash' }> = [
      { basePos: 289, kind: 'pebble' },
      { basePos: 116, kind: 'dash' },
    ];

    // Clip strictly to the horizontal ground bar width so pebbles/dashes enter & exit cleanly at x0..x1
    ctx.save();
    ctx.beginPath();
    ctx.rect(groundX0, groundY - 14 * unit, groundWidth, 18 * unit);
    ctx.clip();

    ctx.fillStyle = palette.ink;
    for (const item of groundItems) {
      // Wrap smoothly in [ -40 .. trackLen - 40 ]
      let localX = ((item.basePos - offset) % trackLen + trackLen) % trackLen;
      if (localX > trackLen - 42) localX -= trackLen;
      const sx = groundX0 + localX * unit;

      if (item.kind === 'pebble') {
        // Small rounded pebble sitting directly atop the ground line (~6px wide × 3.4px tall)
        const pw = 6.2 * unit * copy.strokeScale;
        const ph = 3.6 * unit * copy.strokeScale;
        ctx.beginPath();
        ctx.ellipse(sx, groundY - ph * 0.55, pw * 0.5, ph * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Elongated flat-bottomed capsule road dash (~20px wide × 4.2px tall)
        const dw = 20.5 * unit * copy.strokeScale;
        const dh = 4.0 * unit * copy.strokeScale;
        ctx.beginPath();
        ctx.roundRect(sx - dw * 0.5, groundY - dh * 0.92, dw, dh, dh * 0.5);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 4. Hand-Drawn 5-Pose Stickman (anchored cleanly onto groundY at localY = 129!)
  if (layers.handDrawnStickman) {
    const walkScale = Math.max(0.5, Math.min(2.4, copy.walkScale || 1.0));
    const charScale = unit * walkScale;
    // Character anchor: local (60, 129) maps dead-center onto (288, 564) in 576×1024 space
    const anchorX = stageLeft + 288 * unit + boilX;
    const anchorY = groundY + boilY;

    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.scale(charScale, charScale);
    ctx.translate(-60, -129);

    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 2.75 * copy.strokeScale;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    drawStickmanPose(ctx, poseIndex, layers.cartoonShoesAndFists, palette.bg);
    ctx.restore();
  }

  ctx.restore();
}
