import {
  AspectMode,
  clamp,
  easeInExpo,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  invLerp,
  lerp,
  smoothstep,
} from './timeline';
import {
  POWER_OF_LIGHT_DURATION,
  PowerOfLightCustomCopy,
  PowerOfLightLayerFlags,
} from './powerOfLightTimeline';

const DESIGN_SIZE = 720;
const CX = 360;
const CY = 360;
const MASTER_R = 187; // Exact measured master circle radius on 720x720 (52% canvas)

const FONT_STACK = '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, sans-serif';

// Reusable offscreen compositing buffers (720x720 logical space) for zero-GC 60fps rendering
let beamCanvas: HTMLCanvasElement | null = null;
let beamCtx: CanvasRenderingContext2D | null = null;
let textCanvas: HTMLCanvasElement | null = null;
let textCtx: CanvasRenderingContext2D | null = null;

function ensureBuffers(): {
  bCanvas: HTMLCanvasElement;
  bCtx: CanvasRenderingContext2D;
  tCanvas: HTMLCanvasElement;
  tCtx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!beamCanvas) {
    beamCanvas = document.createElement('canvas');
    beamCanvas.width = DESIGN_SIZE;
    beamCanvas.height = DESIGN_SIZE;
    beamCtx = beamCanvas.getContext('2d');
  }
  if (!textCanvas) {
    textCanvas = document.createElement('canvas');
    textCanvas.width = DESIGN_SIZE;
    textCanvas.height = DESIGN_SIZE;
    textCtx = textCanvas.getContext('2d');
  }
  if (!beamCtx || !textCtx) return null;
  return { bCanvas: beamCanvas, bCtx: beamCtx, tCanvas: textCanvas, tCtx: textCtx };
}

function easeInCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * c;
}

function easeInQuart(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * c * c;
}

function easeOutQuint(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 5);
}

/**
 * Draw the ultra-dark void canvas with the subtle deep-midnight radial vignette
 * measured in the original master (#000202 corners -> #02030a center -> #00040c lower glow).
 */
function drawVoidBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  vignetteOn: boolean
): void {
  ctx.fillStyle = '#000202';
  ctx.fillRect(0, 0, width, height);

  if (!vignetteOn) return;

  const r = Math.min(width, height) * 0.62;
  const g = ctx.createRadialGradient(
    width * 0.5,
    height * 0.72,
    r * 0.04,
    width * 0.5,
    height * 0.58,
    r * 1.15
  );
  g.addColorStop(0, 'rgba(3, 9, 24, 0.92)');
  g.addColorStop(0.45, 'rgba(2, 5, 14, 0.65)');
  g.addColorStop(1, 'rgba(0, 2, 2, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
}

interface SlitBeamParams {
  cx: number;
  cy: number;
  /** Outward beam normal angle in radians (PI = left, 0 = right, -PI/2 = up) */
  beamAngle: number;
  /** Length of the razor white emitter slit */
  slitLength: number;
  /** Half-spread angle of the volumetric cone in radians */
  coneSpread: number;
  /** Max light travel reach in px */
  reach: number;
  /** Master luminance intensity 0..1.3 */
  intensity: number;
  /** True for RGB chromatic dispersion (Acts 2-4), false for pure monochrome silver-white (Acts 6-7) */
  chromatic: boolean;
  /** Chromatic angular dispersion scale (default 1.0) */
  dispersionScale?: number;
  /** Extra top/bottom asymmetry in spread */
  blueReachMult?: number;
  warmReachMult?: number;
}

/**
 * Renders an authentic After Effects CC Radial Fast Blur + Shift Channels volumetric light cone
 * onto the offscreen beamCtx (720x720) with strict half-plane cutoff behind the slit (u >= 0).
 */
function renderVolumetricBeamToBuffer(
  bCtx: CanvasRenderingContext2D,
  p: SlitBeamParams,
  chromaticEnabled: boolean
): void {
  bCtx.clearRect(0, 0, DESIGN_SIZE, DESIGN_SIZE);
  if (p.intensity <= 0.002 || p.slitLength <= 0.5) return;

  const useChroma = p.chromatic && chromaticEnabled;
  const halfL = p.slitLength * 0.5;
  const disp = p.dispersionScale ?? 1.0;

  const drawChannelCone = (
    rgb: [number, number, number],
    angleOffset: number,
    spreadMult: number,
    reachPx: number,
    strength: number,
    lateralShift: number
  ) => {
    if (strength <= 0.001) return;
    bCtx.save();
    bCtx.translate(p.cx, p.cy);
    bCtx.rotate(p.beamAngle);

    // Hard back-plane cutoff: ZERO light behind the emitter slit (u < 0)
    bCtx.beginPath();
    bCtx.rect(0, -DESIGN_SIZE, DESIGN_SIZE * 2, DESIGN_SIZE * 2);
    bCtx.clip();

    // Pivot channel angular offset slightly behind the slit so lip stays fused white while cone disperses
    bCtx.translate(-14, lateralShift);
    bCtx.rotate(angleOffset);
    bCtx.translate(14, 0);

    bCtx.globalCompositeOperation = 'lighter';

    const spread = Math.max(0.015, p.coneSpread * spreadMult);
    const passes: Array<{
      blurPx: number;
      spreadFactor: number;
      reachFactor: number;
      alphaScale: number;
      lipExpand: number;
    }> = [
      { blurPx: 2.5, spreadFactor: 0.94, reachFactor: 0.72, alphaScale: 0.78, lipExpand: 0.4 },
      { blurPx: 11, spreadFactor: 1.12, reachFactor: 0.94, alphaScale: 0.52, lipExpand: 2.5 },
      { blurPx: 28, spreadFactor: 1.38, reachFactor: 1.14, alphaScale: 0.28, lipExpand: 6.0 },
    ];

    for (const pass of passes) {
      const rLen = reachPx * pass.reachFactor;
      const farHalf = halfL + pass.lipExpand + rLen * Math.tan(spread * pass.spreadFactor);
      const nearHalf = halfL + pass.lipExpand;

      const grad = bCtx.createLinearGradient(0, 0, rLen, 0);
      const a0 = clamp(strength * pass.alphaScale, 0, 1);
      grad.addColorStop(0.0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a0.toFixed(4)})`);
      grad.addColorStop(0.12, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(a0 * 0.76).toFixed(4)})`);
      grad.addColorStop(0.32, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(a0 * 0.40).toFixed(4)})`);
      grad.addColorStop(0.58, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(a0 * 0.14).toFixed(4)})`);
      grad.addColorStop(0.82, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(a0 * 0.035).toFixed(4)})`);
      grad.addColorStop(1.0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);

      bCtx.filter = `blur(${pass.blurPx}px)`;
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.moveTo(-2, -nearHalf);
      bCtx.lineTo(rLen, -farHalf);
      bCtx.lineTo(rLen, farHalf);
      bCtx.lineTo(-2, nearHalf);
      bCtx.closePath();
      bCtx.fill();
    }

    bCtx.filter = 'none';
    bCtx.restore();
  };

  if (useChroma) {
    // Authentic Shift-Channels RGB dispersion:
    // Local +v points UP when beam points LEFT (PI), and DOWN when beam points RIGHT (0),
    // automatically inverting warm/cool polarity between Acts 2/4 and Act 3!
    const warmReach = p.reach * (p.warmReachMult ?? 0.76);
    const coreReach = p.reach * 0.86;
    const blueReach = p.reach * (p.blueReachMult ?? 1.15);

    // 1. Warm Coral / Peach Red-shifted fringe (local +v)
    drawChannelCone(
      [255, 118, 86],
      0.088 * disp,
      0.86,
      warmReach,
      0.72 * p.intensity,
      halfL * 0.24 * disp
    );

    // 2. Electric Cyan-Green central core
    drawChannelCone(
      [78, 224, 255],
      -0.015 * disp,
      0.92,
      coreReach,
      0.66 * p.intensity,
      -halfL * 0.04 * disp
    );

    // 3. Deep Royal Cobalt Blue-shifted wide fan (local -v)
    drawChannelCone(
      [34, 82, 255],
      -0.115 * disp,
      1.16,
      blueReach,
      0.92 * p.intensity,
      -halfL * 0.22 * disp
    );

    // 4. White-hot lip flare right at the aperture edge (u in 0..42px)
    drawChannelCone([220, 244, 255], 0, 0.72, Math.min(95, p.reach * 0.28), 0.55 * p.intensity, 0);
  } else {
    // Pure monochrome cool-silver / white volumetric shaft (Acts 6 & 7)
    drawChannelCone([188, 204, 220], 0, 1.0, p.reach, 0.68 * p.intensity, 0);
    drawChannelCone([232, 240, 248], 0, 0.76, p.reach * 0.45, 0.42 * p.intensity, 0);
  }
}

/**
 * Draws razor-sharp white emitter slit line on top of the volumetric beam.
 */
function drawEmitterSlit(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  beamAngle: number,
  slitLength: number,
  alpha: number,
  lineWidth = 1.65
): void {
  if (alpha <= 0.01 || slitLength <= 0.5) return;
  const halfL = slitLength * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(beamAngle);
  ctx.strokeStyle = `rgba(255, 255, 255, ${clamp(alpha, 0, 1).toFixed(4)})`;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -halfL);
  ctx.lineTo(0, halfL);
  ctx.stroke();
  ctx.restore();
}

/**
 * Luma-matted typography: text is revealed and shaded pixel-by-pixel by the actual
 * volumetric light field in beamCanvas (just like After Effects Luma Matte + Screen).
 */
function drawBeamIlluminatedText(
  ctx: CanvasRenderingContext2D,
  bCanvas: HTMLCanvasElement,
  tCanvas: HTMLCanvasElement,
  tCtx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  alphaBoost: number,
  clipHalfPlane?: { cx: number; cy: number; beamAngle: number },
  monochrome = false
): void {
  if (!text || alphaBoost <= 0.005) return;

  tCtx.save();
  tCtx.setTransform(1, 0, 0, 1, 0, 0);
  tCtx.clearRect(0, 0, DESIGN_SIZE, DESIGN_SIZE);

  // Optional strict half-plane clip matching the emitter slit
  if (clipHalfPlane) {
    tCtx.translate(clipHalfPlane.cx, clipHalfPlane.cy);
    tCtx.rotate(clipHalfPlane.beamAngle);
    tCtx.beginPath();
    tCtx.rect(0, -DESIGN_SIZE, DESIGN_SIZE * 2, DESIGN_SIZE * 2);
    tCtx.clip();
    tCtx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // Draw crisp solid white text mask
  tCtx.font = `400 ${fontSize}px ${FONT_STACK}`;
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  tCtx.fillStyle = '#ffffff';
  tCtx.fillText(text, x, y);

  // Modulate strictly by the volumetric beam luminance field!
  tCtx.globalCompositeOperation = 'source-in';
  tCtx.drawImage(bCanvas, 0, 0);

  // Add a second brightness lift pass inside the text silhouette so dim falloff letters still read softly
  tCtx.globalCompositeOperation = 'source-atop';
  tCtx.globalAlpha = monochrome ? 0.55 : 0.72;
  tCtx.drawImage(bCanvas, 0, 0);
  tCtx.globalAlpha = 1;

  // Add crisp white core boost strictly where the beam is bright
  tCtx.globalCompositeOperation = 'source-atop';
  tCtx.fillStyle = monochrome ? 'rgba(225, 234, 244, 0.34)' : 'rgba(218, 236, 255, 0.28)';
  tCtx.fillRect(0, 0, DESIGN_SIZE, DESIGN_SIZE);
  tCtx.restore();

  // Composite illuminated letters onto stage
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = clamp(alphaBoost, 0, 1);
  ctx.drawImage(tCanvas, 0, 0);
  // Subtle crisp legibility reinforce inside bright areas
  ctx.globalAlpha = clamp(alphaBoost * 0.62, 0, 1);
  ctx.drawImage(tCanvas, 0, 0);
  ctx.restore();
}

/**
 * ACT 01 (0.00s - 4.87s): Orbital trim-path arc, stepped "welcome" type-on/left-erase,
 * inscribed rotating 45° diamond with soft inward edge lighting, and chevron -> vertical slit fold.
 */
function renderAct1(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: PowerOfLightLayerFlags,
  copy: PowerOfLightCustomCopy
): void {
  // 1. Master Circle Trim-Path Arc (0.12s - 3.93s)
  if (layers.geometricVectors && t >= 0.12 && t <= 3.96) {
    ctx.save();
    ctx.strokeStyle = 'rgba(190, 196, 206, 0.88)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';

    const drawArc = (aStart: number, aEnd: number, alpha = 1) => {
      if (Math.abs(aEnd - aStart) < 0.01 || alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.beginPath();
      ctx.arc(CX, CY, MASTER_R, aStart, aEnd, true); // counter-clockwise
      ctx.stroke();
      ctx.restore();
    };

    if (t < 1.35) {
      // Sweeping CCW arc from ~2:30 (-0.2 rad) around top, left, bottom, right
      const pLead = easeOutCubic(invLerp(0.12, 1.35, t));
      const pTail = easeInOutCubic(invLerp(0.32, 1.12, t));
      const head = lerp(-0.18, -Math.PI * 2.15, pLead);
      // Slight whip compression around 0.50s-0.75s then opens into 270deg horseshoe
      const tailOffset = lerp(0.18, Math.PI * 1.62, smoothstep(invLerp(0.12, 0.95, t)));
      const tail = head + tailOffset * (1 - 0.12 * Math.sin(pTail * Math.PI));
      drawArc(tail, head, smoothstep(invLerp(0.12, 0.22, t)));
    } else if (t < 3.05) {
      // Nearly closed delicate ring with two subtle breathing gaps (around 10:00 and 4:30)
      const settle = easeInOutCubic(invLerp(1.35, 2.0, t));
      const gap1 = lerp(0.85, 0.34, settle); // upper-left gap around -2.65 rad
      const gap2 = lerp(0.05, 0.22, smoothstep(invLerp(1.5, 2.05, t))); // lower-right gap around +0.78 rad
      const rotDrift = (t - 1.35) * 0.08;
      // Upper-right to lower-right segment
      drawArc(0.78 - gap2 * 0.5 - rotDrift, -2.65 + gap1 * 0.5 - rotDrift, 0.9);
      // Lower-left segment
      drawArc(-2.65 - gap1 * 0.5 - rotDrift, 0.78 + gap2 * 0.5 - Math.PI * 2 - rotDrift, 0.9);
    } else {
      // Trims cleanly away from right side into a left crescent behind (173, 360) and vanishes at 3.93s
      const trimP = easeInOutCubic(invLerp(3.05, 3.93, t));
      const halfSpan = lerp(Math.PI * 0.82, 0.0, trimP);
      const fade = 1 - smoothstep(invLerp(3.75, 3.94, t));
      // Centered around left tangent (Math.PI)
      drawArc(Math.PI + halfSpan, Math.PI - halfSpan, fade * 0.88);
    }
    ctx.restore();
  }

  // 2. Stepped Type-On & Left-Erase "welcome" (1.86s - 4.47s)
  if (layers.lumaTypography && t >= 1.85 && t <= 4.48) {
    const word = copy.phrase1 || 'welcome';
    const len = word.length;
    let visibleStr = word;

    if (t < 2.07) {
      // Stepped character type-on (f56-f62: we -> welc -> welco -> welcom -> welcome)
      const p = invLerp(1.86, 2.07, t);
      const count = Math.max(1, Math.min(len, Math.ceil(p * len)));
      visibleStr = word.slice(0, count);
    } else if (t > 3.83) {
      // Stepped character erase from the LEFT in-place (f115-f134: welcome -> lcome -> ome -> e)
      const p = invLerp(3.83, 4.45, t);
      const trimLeft = Math.min(len, Math.floor(p * (len + 0.25)));
      visibleStr = word.slice(trimLeft);
    }

    if (visibleStr.length > 0) {
      ctx.save();
      ctx.font = `400 29px ${FONT_STACK}`;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#edf0f5';

      // Subtle drift from slightly left-of-center (x=322) to centered (x=358) as diamond locks
      const driftP = easeInOutCubic(invLerp(1.9, 3.45, t));
      const anchorCenterX = lerp(322, 358, driftP);
      const fullW = ctx.measureText(word).width;
      const startX = anchorCenterX - fullW * 0.5;

      if (t > 3.83) {
        // Keep right edge locked in-place while trimming left characters
        ctx.textAlign = 'right';
        ctx.fillText(visibleStr, startX + fullW, CY);
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(visibleStr, startX, CY);
      }
      ctx.restore();
    }
  }

  // 3. Inscribed Rotating Square -> 45° Diamond -> Left Chevron -> Vertical Slit (2.06s - 4.87s)
  if (layers.geometricVectors && t >= 2.06 && t <= 4.88) {
    // Vertex 0 angle sweeps CCW from +1.14 rad (~5:10) at 2.06s -> 0 rad (Right 3:00) at 3.50s
    const rotP = easeOutQuart(invLerp(2.06, 3.52, t));
    const baseAngle = lerp(1.14, 0.0, rotP);

    // 4 vertices of the inscribed square on MASTER_R circle:
    // v0 = Right (0), v1 = Top (-PI/2), v2 = Left (PI), v3 = Bottom (+PI/2) when baseAngle = 0
    const pts = [0, -Math.PI * 0.5, Math.PI, Math.PI * 0.5].map((off) => ({
      x: CX + Math.cos(baseAngle + off) * MASTER_R,
      y: CY + Math.sin(baseAngle + off) * MASTER_R,
    }));

    const [v0, v1, v2, v3] = pts;

    if (t < 4.44) {
      // Edge build progress (2.07s - 2.95s)
      const e01Build = easeOutCubic(invLerp(2.1, 2.55, t)); // v0 -> v1 (right-top chord)
      const e03Build = easeOutCubic(invLerp(2.1, 2.55, t)); // v0 -> v3 (right-bottom chord)
      const e12Build = easeOutCubic(invLerp(2.62, 3.12, t)); // v1 -> v2 (top-left chord)
      const e32Build = easeOutCubic(invLerp(2.62, 3.12, t)); // v3 -> v2 (bottom-left chord)

      // Right edges trim open away from v0 (3.25s - 3.92s)
      const rightOpen = easeInOutCubic(invLerp(3.25, 3.9, t));
      // Left chevron arms shrink toward v2 (3.92s - 4.44s)
      const chevronShrink = easeInOutCubic(invLerp(3.92, 4.44, t));

      // Soft inward edge lighting inside the inscribed diamond (2.42s - 3.95s)
      const glowEnv =
        smoothstep(invLerp(2.42, 2.95, t)) * (1 - smoothstep(invLerp(3.52, 3.96, t)));
      if (glowEnv > 0.01 && layers.volumetricBeams) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(v0.x, v0.y);
        ctx.lineTo(v1.x, v1.y);
        ctx.lineTo(v2.x, v2.y);
        ctx.lineTo(v3.x, v3.y);
        ctx.closePath();
        ctx.clip();

        const drawEdgeWash = (
          ax: number,
          ay: number,
          bx: number,
          by: number,
          strength: number,
          depth: number
        ) => {
          const mx = (ax + bx) * 0.5;
          const my = (ay + by) * 0.5;
          // Inward normal pointing toward center (CX, CY)
          const dx = CX - mx;
          const dy = CY - my;
          const dist = Math.hypot(dx, dy) || 1;
          const nx = dx / dist;
          const ny = dy / dist;

          const grad = ctx.createLinearGradient(mx, my, mx + nx * depth, my + ny * depth);
          grad.addColorStop(0, `rgba(218, 226, 244, ${(strength * glowEnv).toFixed(4)})`);
          grad.addColorStop(0.28, `rgba(145, 162, 194, ${(strength * 0.42 * glowEnv).toFixed(4)})`);
          grad.addColorStop(0.7, `rgba(48, 62, 92, ${(strength * 0.14 * glowEnv).toFixed(4)})`);
          grad.addColorStop(1, 'rgba(10, 16, 30, 0)');

          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, DESIGN_SIZE, DESIGN_SIZE);
        };

        // Dominant bottom-right and top-right inward light washes matching f85-f110
        drawEdgeWash(v3.x, v3.y, v0.x, v0.y, 0.54, 125);
        drawEdgeWash(v1.x, v1.y, v0.x, v0.y, 0.44, 115);

        // Subtle volumetric corner glow at Bottom (v3) and Top (v1) vertices
        for (const vtx of [v3, v1]) {
          const rg = ctx.createRadialGradient(vtx.x, vtx.y, 2, vtx.x, vtx.y, 92);
          rg.addColorStop(0, `rgba(235, 242, 255, ${(0.45 * glowEnv).toFixed(4)})`);
          rg.addColorStop(0.45, `rgba(130, 150, 188, ${(0.16 * glowEnv).toFixed(4)})`);
          rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rg;
          ctx.fillRect(0, 0, DESIGN_SIZE, DESIGN_SIZE);
        }
        ctx.restore();
      }

      // Draw crisp white square/diamond edges
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 230, 240, 0.92)';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';

      const drawSegment = (
        ax: number,
        ay: number,
        bx: number,
        by: number,
        startFrac: number,
        endFrac: number,
        alpha = 1
      ) => {
        if (endFrac <= startFrac + 0.005 || alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.beginPath();
        ctx.moveTo(lerp(ax, bx, startFrac), lerp(ay, by, startFrac));
        ctx.lineTo(lerp(ax, bx, endFrac), lerp(ay, by, endFrac));
        ctx.stroke();
        ctx.restore();
      };

      // Right two edges grow from v0 -> v1/v3, then retract away from v0 toward v1/v3
      const rightAlpha = 1 - smoothstep(invLerp(3.75, 3.96, t));
      drawSegment(v0.x, v0.y, v1.x, v1.y, rightOpen, e01Build, rightAlpha);
      drawSegment(v0.x, v0.y, v3.x, v3.y, rightOpen, e03Build, rightAlpha);

      // Left two chevron edges grow from v1/v3 -> v2, then shrink toward v2
      const leftStart = chevronShrink * 0.72; // At t=4.44 leaves ~74px chevron arms
      drawSegment(v1.x, v1.y, v2.x, v2.y, leftStart, e12Build, 1);
      drawSegment(v3.x, v3.y, v2.x, v2.y, leftStart, e32Build, 1);

      // Glowing corner vertex dots
      const drawDot = (x: number, y: number, r: number, alpha: number) => {
        if (r <= 0.2 || alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      const dot0Alpha =
        smoothstep(invLerp(2.06, 2.15, t)) * (1 - smoothstep(invLerp(3.0, 3.25, t)));
      const dot13Alpha =
        smoothstep(invLerp(2.55, 2.68, t)) * (1 - smoothstep(invLerp(3.55, 3.78, t)));
      const dot2Alpha = smoothstep(invLerp(3.15, 3.32, t));

      drawDot(v0.x, v0.y, 3.4, dot0Alpha);
      drawDot(v1.x, v1.y, 3.1, dot13Alpha);
      drawDot(v3.x, v3.y, 3.1, dot13Alpha);
      drawDot(v2.x, v2.y, 3.3, dot2Alpha);
      ctx.restore();
    } else {
      // 4.44s - 4.87s: Chevron arms fold symmetrically from +-45° into vertical +-90° at left tangent (173, 360)
      const foldP = easeInOutCubic(invLerp(4.44, 4.78, t));
      const armLen = lerp(74, 50, foldP);
      const halfAngle = lerp(Math.PI * 0.25, Math.PI * 0.5, foldP);
      const ax = CX - MASTER_R; // 173px exact left tangent
      const ay = CY;

      ctx.save();
      ctx.strokeStyle = 'rgba(245, 248, 255, 0.96)';
      ctx.lineWidth = lerp(1.4, 1.65, foldP);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax + Math.cos(-halfAngle) * armLen, ay + Math.sin(-halfAngle) * armLen);
      ctx.lineTo(ax, ay);
      ctx.lineTo(ax + Math.cos(halfAngle) * armLen, ay + Math.sin(halfAngle) * armLen);
      ctx.stroke();

      // Center white dot shrinks cleanly into the vertical slit right before ignition (4.76s - 4.87s)
      const dotR = lerp(3.3, 0, smoothstep(invLerp(4.74, 4.87, t)));
      if (dotR > 0.2) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ax, ay, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

/**
 * ACT 02 (4.87s - 6.87s): Chromatic Beam I — "This is the power"
 */
function renderAct2(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: PowerOfLightLayerFlags,
  copy: PowerOfLightCustomCopy,
  bCanvas: HTMLCanvasElement,
  bCtx: CanvasRenderingContext2D,
  tCanvas: HTMLCanvasElement,
  tCtx: CanvasRenderingContext2D
): void {
  // Slit glides left (173) -> right tangent (542) during 4.90s - 5.37s, then drifts & pinches shut
  const launchP = easeOutQuart(invLerp(4.9, 5.38, t));
  const closeP = easeInCubic(invLerp(6.38, 6.83, t));

  const cx = lerp(CX - MASTER_R, CX + MASTER_R - 5, launchP) - closeP * 115;
  const cy = CY + closeP * 8;

  // Beam normal starts pointing straight LEFT (PI), tilts slightly clockwise during hold,
  // then rotates steeply toward horizontal (-PI/2 + 0.14) as it collapses
  const openTilt = lerp(0, 0.25, launchP); // slight clockwise tilt so top leans right
  const hoverDrift =
    t >= 5.38 && t <= 6.38 ? -0.09 * Math.sin(invLerp(5.38, 6.38, t) * Math.PI) : 0;
  const closeRot = closeP * -1.32;
  const beamAngle = Math.PI + openTilt + hoverDrift + closeRot;

  // Slit length ~100px -> 94px -> 82px bare line at f205
  const slitLength = lerp(100, 94, launchP) - closeP * 16;

  // Cone spread: thin jet at 4.90s -> full 0.36 rad cone -> pinches to 0 at 6.80s
  const jetOpen = smoothstep(invLerp(4.87, 5.02, t));
  const fullOpen = easeOutCubic(invLerp(5.0, 5.42, t));
  const coneSpread = lerp(0.035, 0.34, fullOpen) * (1 - closeP * 0.96);
  const reach = lerp(180, 420, fullOpen) * (1 - closeP * 0.72);
  const intensity =
    jetOpen * (0.55 + 0.55 * fullOpen) * (1 - smoothstep(invLerp(6.52, 6.82, t)));

  if (layers.volumetricBeams && intensity > 0.005) {
    renderVolumetricBeamToBuffer(
      bCtx,
      {
        cx,
        cy,
        beamAngle,
        slitLength,
        coneSpread,
        reach,
        intensity,
        chromatic: true,
        dispersionScale: lerp(0.25, 1.0, fullOpen),
      },
      layers.chromaticDispersion
    );

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(bCanvas, 0, 0);
    ctx.restore();

    if (layers.lumaTypography) {
      drawBeamIlluminatedText(
        ctx,
        bCanvas,
        tCanvas,
        tCtx,
        copy.phrase2,
        CX - 10,
        CY,
        29,
        clamp(intensity * 1.15, 0, 1),
        { cx, cy, beamAngle },
        !layers.chromaticDispersion
      );
    }
  }

  if (layers.geometricVectors) {
    drawEmitterSlit(ctx, cx, cy, beamAngle, slitLength, 0.96, 1.7);
  }
}

/**
 * ACT 03 (6.87s - 9.53s): Inverted Spectrum — "of light"
 */
function renderAct3(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: PowerOfLightLayerFlags,
  copy: PowerOfLightCustomCopy,
  bCanvas: HTMLCanvasElement,
  bCtx: CanvasRenderingContext2D,
  tCanvas: HTMLCanvasElement,
  tCtx: CanvasRenderingContext2D
): void {
  const unfoldP = easeOutQuart(invLerp(6.87, 7.45, t));
  const sweepP = smoothstep(invLerp(7.45, 9.0, t));
  const snapP = easeInQuart(invLerp(8.98, 9.48, t));

  // Slides from handover position (~425, 368) over to the left arc (x ~ 196)
  const cx = lerp(420, CX - MASTER_R + 26, unfoldP) + sweepP * 38 + snapP * 68;
  const cy = lerp(368, CY + 8, unfoldP) + sweepP * 28 + snapP * 4;

  // Beam normal points RIGHT (0 rad) — rotating the emitter 180deg automatically puts
  // ROYAL BLUE ON TOP and WARM CORAL ON BOTTOM!
  // Slow counter-clockwise pivot from ~+0.10 rad (f225) through 0 down to -0.85 rad, then snaps to -PI/2 (horizontal slit)
  const startAngle = lerp(-1.35, 0.1, unfoldP);
  const beamAngle = startAngle - sweepP * 0.86 - snapP * 0.81;

  const slitLength = lerp(78, 98, unfoldP) - snapP * 14;
  const coneSpread = lerp(0.02, 0.37, unfoldP) * (1 - snapP * 0.96);
  const reach = lerp(110, 445, unfoldP) * (1 - snapP * 0.65);
  const intensity =
    smoothstep(invLerp(6.89, 7.22, t)) * (1 - smoothstep(invLerp(9.3, 9.5, t))) * 1.08;

  if (layers.volumetricBeams && intensity > 0.005) {
    renderVolumetricBeamToBuffer(
      bCtx,
      {
        cx,
        cy,
        beamAngle,
        slitLength,
        coneSpread,
        reach,
        intensity,
        chromatic: true,
        dispersionScale: lerp(0.4, 1.05, unfoldP) * (1 - snapP * 0.5),
        blueReachMult: 1.22,
        warmReachMult: 0.82,
      },
      layers.chromaticDispersion
    );

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(bCanvas, 0, 0);
    ctx.restore();

    if (layers.lumaTypography) {
      // Bright white flash across "of light" right as the horizontal core sweeps over it (9.12s - 9.38s)
      const flashBoost =
        smoothstep(invLerp(9.05, 9.24, t)) * (1 - smoothstep(invLerp(9.3, 9.44, t)));
      drawBeamIlluminatedText(
        ctx,
        bCanvas,
        tCanvas,
        tCtx,
        copy.phrase3,
        CX + 8,
        CY + 6,
        29,
        clamp(intensity * (0.95 + flashBoost * 0.65), 0, 1),
        { cx, cy, beamAngle },
        !layers.chromaticDispersion
      );
    }
  }

  if (layers.geometricVectors) {
    drawEmitterSlit(ctx, cx, cy, beamAngle, slitLength, 0.94, 1.65);
  }
}

/**
 * ACT 04 (9.53s - 12.03s): Bare Line Spin -> Diagonal Sweep "revealing details" -> Center Singularity
 */
function renderAct4(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: PowerOfLightLayerFlags,
  copy: PowerOfLightCustomCopy,
  bCanvas: HTMLCanvasElement,
  bCtx: CanvasRenderingContext2D,
  tCanvas: HTMLCanvasElement,
  tCtx: CanvasRenderingContext2D
): void {
  const spinP = easeInOutCubic(invLerp(9.53, 9.83, t));
  const openP = easeOutQuart(invLerp(9.8, 10.42, t));
  const driftP = smoothstep(invLerp(10.42, 11.4, t));
  const closeP = easeInOutCubic(invLerp(11.38, 11.83, t));
  const shrinkP = easeInCubic(invLerp(11.78, 12.03, t));

  // Bare line glides from center-left (~340, 398) to right arc (534, 342), then back to exact center (360, 360)
  let cx = lerp(330, CX + MASTER_R - 14, spinP);
  let cy = lerp(398, CY - 16, spinP);
  if (t > 11.38) {
    const recenterP = easeInOutCubic(invLerp(11.38, 12.0, t));
    cx = lerp(CX + MASTER_R - 14, CX, recenterP);
    cy = lerp(CY - 16, CY, recenterP);
  }

  // Beam normal pivots from horizontal (-PI/2 -> ~PI - 0.38 downward-left) -> gentle drift -> horizontal collapse
  let beamAngle: number;
  if (t < 9.83) {
    beamAngle = lerp(Math.PI * 0.5, Math.PI - 0.36, spinP);
  } else {
    beamAngle = Math.PI - 0.36 + openP * 0.08 + driftP * 0.42 + closeP * 1.15 + shrinkP * 0.32;
  }

  const slitLength = lerp(82, 102, openP) * (1 - shrinkP);
  const coneSpread = lerp(0.01, 0.39, openP) * (1 - closeP * 0.96);
  const reach = lerp(120, 480, openP) * (1 - closeP * 0.72);
  const intensity =
    smoothstep(invLerp(9.8, 10.05, t)) * (1 - smoothstep(invLerp(11.62, 11.85, t))) * 1.12;

  if (layers.volumetricBeams && intensity > 0.005) {
    renderVolumetricBeamToBuffer(
      bCtx,
      {
        cx,
        cy,
        beamAngle,
        slitLength,
        coneSpread,
        reach,
        intensity,
        chromatic: true,
        dispersionScale: lerp(0.55, 1.15, openP) * (1 - closeP * 0.4),
        blueReachMult: 1.28,
        warmReachMult: 0.78,
      },
      layers.chromaticDispersion
    );

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(bCanvas, 0, 0);
    ctx.restore();

    if (layers.lumaTypography) {
      drawBeamIlluminatedText(
        ctx,
        bCanvas,
        tCanvas,
        tCtx,
        copy.phrase4,
        CX + 4,
        CY - 2,
        29,
        clamp(intensity * 1.15, 0, 1),
        { cx, cy, beamAngle },
        !layers.chromaticDispersion
      );
    }
  }

  if (layers.geometricVectors) {
    if (slitLength > 2.5) {
      drawEmitterSlit(ctx, cx, cy, beamAngle, slitLength, 0.95, 1.65);
    }
    // Single white singularity point forming right at 11.96s - 12.03s
    const dotA = smoothstep(invLerp(11.94, 12.02, t));
    if (dotA > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${dotA.toFixed(4)})`;
      ctx.beginPath();
      ctx.arc(CX, CY, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/**
 * ACT 05 (12.03s - 14.34s): Chromatic Orb "in motion" + Portal Scale-Through
 */
function renderAct5(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: PowerOfLightLayerFlags,
  copy: PowerOfLightCustomCopy
): void {
  if (t < 12.02 || t > 14.38) return;

  // Radius: 0 -> 187px master hold (12.05s - 13.70s) -> exponential portal fly-through (13.70s - 14.36s)
  const growP = easeOutQuart(invLerp(12.06, 13.05, t));
  const breatheP = smoothstep(invLerp(13.05, 13.72, t));
  const portalP = easeInExpo(invLerp(13.68, 14.36, t));
  const radius = lerp(2, MASTER_R - 8, growP) + breatheP * 14 + portalP * 460;

  // Center nucleation dot shrinks out cleanly at 12.67s
  const dotR = lerp(3.4, 0, smoothstep(invLerp(12.48, 12.68, t)));
  if (layers.geometricVectors && dotR > 0.15) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(CX, CY, dotR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (radius <= 1.5) return;

  // Clipped Chromatic Inner Rim Light (12.34s - 14.36s)
  const rimAppear = smoothstep(invLerp(12.34, 12.9, t));
  const rimFadeOut = 1 - smoothstep(invLerp(14.18, 14.37, t));
  const rimEnv = rimAppear * rimFadeOut;

  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, radius, 0, Math.PI * 2);
  ctx.clip();

  if (layers.volumetricBeams && rimEnv > 0.005) {
    const orbitP = invLerp(12.35, 14.25, t);
    const useChroma = layers.chromaticDispersion;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const drawRimLobe = (
      angleRad: number,
      distFrac: number,
      radFrac: number,
      stops: Array<[number, string]>
    ) => {
      const lx = CX + Math.cos(angleRad) * radius * distFrac;
      const ly = CY + Math.sin(angleRad) * radius * distFrac;
      const lr = Math.max(8, radius * radFrac);
      const g = ctx.createRadialGradient(lx, ly, lr * 0.05, lx, ly, lr);
      for (const [pos, col] of stops) g.addColorStop(pos, col);
      ctx.fillStyle = g;
      ctx.fillRect(CX - radius - 4, CY - radius - 4, radius * 2 + 8, radius * 2 + 8);
    };

    // Specular cyan-white peak sweeps clockwise from 12:30 (-1.35) -> 2:00 (-0.52) -> dims during portal
    const specAngle = lerp(-1.45, -0.35, smoothstep(invLerp(12.5, 13.75, t)));
    const specEnv = rimEnv * (1 - smoothstep(invLerp(13.68, 14.18, t)) * 0.72);

    if (useChroma) {
      // 1. Deep Royal Cobalt crown (top 12:00)
      drawRimLobe(-Math.PI * 0.52 + orbitP * 0.14, 0.94, 0.72, [
        [0.0, `rgba(42, 94, 255, ${(0.88 * rimEnv).toFixed(4)})`],
        [0.35, `rgba(26, 60, 210, ${(0.45 * rimEnv).toFixed(4)})`],
        [0.75, `rgba(12, 26, 95, ${(0.12 * rimEnv).toFixed(4)})`],
        [1.0, 'rgba(0, 0, 0, 0)'],
      ]);

      // 2. Electric Cyan-White Specular Highlight (sweeping 1:00 -> 2:30)
      const cyanAppear = smoothstep(invLerp(12.72, 13.05, t));
      drawRimLobe(specAngle, 0.88, 0.68, [
        [0.0, `rgba(235, 255, 255, ${(0.95 * specEnv * cyanAppear).toFixed(4)})`],
        [0.24, `rgba(148, 242, 255, ${(0.62 * specEnv * cyanAppear).toFixed(4)})`],
        [0.58, `rgba(54, 118, 178, ${(0.22 * specEnv * cyanAppear).toFixed(4)})`],
        [1.0, 'rgba(0, 0, 0, 0)'],
      ]);

      // 3. Warm Amber / Coral Rim Trail (3:30 - 5:00)
      const warmAppear = smoothstep(invLerp(12.78, 13.15, t));
      const warmAngle = lerp(0.45, 0.78, orbitP);
      drawRimLobe(warmAngle, 0.96, 0.62, [
        [0.0, `rgba(255, 198, 152, ${(0.84 * rimEnv * warmAppear).toFixed(4)})`],
        [0.32, `rgba(218, 108, 66, ${(0.44 * rimEnv * warmAppear).toFixed(4)})`],
        [0.72, `rgba(110, 42, 24, ${(0.12 * rimEnv * warmAppear).toFixed(4)})`],
        [1.0, 'rgba(0, 0, 0, 0)'],
      ]);

      // 4. Soft atmospheric interior haze so the orb feels volumetric
      drawRimLobe(specAngle + 0.15, 0.35, 0.95, [
        [0.0, `rgba(120, 154, 194, ${(0.22 * specEnv * cyanAppear).toFixed(4)})`],
        [0.65, `rgba(38, 56, 88, ${(0.08 * rimEnv).toFixed(4)})`],
        [1.0, 'rgba(0, 0, 0, 0)'],
      ]);
    } else {
      // Monochrome fallback when chromatic dispersion toggle is off
      drawRimLobe(specAngle, 0.9, 0.72, [
        [0.0, `rgba(235, 242, 250, ${(0.88 * rimEnv).toFixed(4)})`],
        [0.4, `rgba(130, 145, 165, ${(0.35 * rimEnv).toFixed(4)})`],
        [1.0, 'rgba(0, 0, 0, 0)'],
      ]);
    }

    ctx.restore();
  }

  // "in motion" delicately illuminated inside the orb (12.68s - 14.08s)
  if (layers.lumaTypography && t >= 12.68 && t <= 14.12) {
    const textIn = smoothstep(invLerp(12.68, 13.02, t));
    const textOut = 1 - smoothstep(invLerp(13.6, 14.05, t));
    const ta = textIn * textOut * 0.72;
    if (ta > 0.01) {
      ctx.save();
      ctx.font = `400 29px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(182, 198, 218, ${ta.toFixed(4)})`;
      ctx.fillText(copy.phrase5, CX, CY);
      ctx.restore();
    }
  }

  ctx.restore(); // end circle clip

  // Crisp 1.25px silver outer orb hairline
  if (layers.geometricVectors) {
    const strokeFade = 1 - smoothstep(invLerp(14.22, 14.37, t));
    ctx.save();
    ctx.strokeStyle = `rgba(202, 208, 220, ${(0.86 * strokeFade).toFixed(4)})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(CX, CY, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * ACT 06 (14.13s - 17.53s): Vertical Light Needle -> Monochrome Stage Trapezoid
 * -> "neuronfx.com" Masked Rise & Horizon Bloom -> Lateral Laser Compression
 */
function renderAct6(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: PowerOfLightLayerFlags,
  copy: PowerOfLightCustomCopy,
  bCanvas: HTMLCanvasElement,
  bCtx: CanvasRenderingContext2D
): void {
  if (t < 14.12 || t > 17.56) return;

  const stageY = 365;

  // Phase 6A (14.13s - 14.30s): Needle-thin vertical white ray shooting upward from (360, 365)
  if (t < 14.32 && layers.volumetricBeams) {
    const needleP = smoothstep(invLerp(14.13, 14.28, t));
    const needleOut = 1 - smoothstep(invLerp(14.27, 14.32, t));
    const needleH = lerp(60, 295, needleP);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(CX, stageY, CX, stageY - needleH);
    g.addColorStop(0, `rgba(240, 246, 255, ${(0.82 * needleP * needleOut).toFixed(4)})`);
    g.addColorStop(0.55, `rgba(170, 185, 205, ${(0.36 * needleP * needleOut).toFixed(4)})`);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.filter = 'blur(2.5px)';
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(CX - 1.5, stageY);
    ctx.lineTo(CX - 6, stageY - needleH);
    ctx.lineTo(CX + 6, stageY - needleH);
    ctx.lineTo(CX + 1.5, stageY);
    ctx.closePath();
    ctx.fill();
    ctx.filter = 'none';
    ctx.restore();
  }

  if (t < 14.28) return;

  // Phase 6B (14.28s - 17.28s): Expanding horizontal slit -> Horizon Bloom
  // Phase 6C (17.28s - 17.55s): Rapid lateral & vertical collapse toward apex (476, 400)
  const expandP = easeOutQuart(invLerp(14.28, 15.65, t));
  const bloomP = easeOutQuart(invLerp(15.73, 16.45, t));
  const collapseP = easeInCubic(invLerp(17.22, 17.54, t));

  const slitWidth = lerp(8, 240, expandP);
  const currentStageY = lerp(stageY, 400, collapseP);

  // 1. Trapezoidal Upward Stage Beam (14.28s - 16.25s, blending seamlessly into Horizon Bloom)
  const trapAlpha =
    smoothstep(invLerp(14.28, 14.42, t)) * (1 - smoothstep(invLerp(15.85, 16.45, t)) * 0.72) * (1 - collapseP);

  if (layers.volumetricBeams && trapAlpha > 0.005) {
    renderVolumetricBeamToBuffer(
      bCtx,
      {
        cx: CX,
        cy: currentStageY,
        beamAngle: -Math.PI * 0.5, // straight UP
        slitLength: slitWidth,
        coneSpread: lerp(0.14, 0.64, easeOutCubic(invLerp(14.28, 15.15, t))),
        reach: lerp(190, 390, expandP),
        intensity: 0.92 * trapAlpha,
        chromatic: false,
      },
      false
    );
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(bCanvas, 0, 0);
    ctx.restore();
  }

  // 2. Blinding Anamorphic Horizon Bloom (15.73s - 17.54s)
  if (layers.horizonBloom && layers.volumetricBeams && bloomP > 0.005) {
    ctx.save();
    // Clip strictly above the horizon stage line (with slight soft floor bleed during peak)
    const floorBleed = lerp(0, 14, bloomP) * (1 - collapseP * 0.5);
    ctx.beginPath();
    ctx.rect(0, 0, DESIGN_SIZE, currentStageY + floorBleed);
    ctx.clip();

    ctx.globalCompositeOperation = 'lighter';

    // During collapse, the bloom's center shifts left while its right boundary pinches hard at x = 476
    const rightBound = lerp(DESIGN_SIZE + 80, 476, collapseP);
    if (collapseP > 0.01) {
      ctx.beginPath();
      ctx.rect(0, 0, rightBound, currentStageY + floorBleed);
      ctx.clip();
    }

    const domeCx = lerp(CX, 320, collapseP);
    const domeRx = lerp(260, 370, bloomP) * lerp(1.0, 0.72, collapseP);
    const domeRy = lerp(160, 310, bloomP) * lerp(1.0, 0.075, collapseP);

    // Wide atmospheric dome filling upper canvas
    ctx.save();
    ctx.translate(domeCx, currentStageY);
    ctx.scale(1, domeRy / Math.max(1, domeRx));
    const domeGrad = ctx.createRadialGradient(0, 0, domeRx * 0.04, 0, 0, domeRx);
    const dAlpha = bloomP * (1 - collapseP * 0.25);
    domeGrad.addColorStop(0.0, `rgba(255, 255, 255, ${(0.88 * dAlpha).toFixed(4)})`);
    domeGrad.addColorStop(0.22, `rgba(220, 232, 240, ${(0.56 * dAlpha).toFixed(4)})`);
    domeGrad.addColorStop(0.52, `rgba(148, 164, 178, ${(0.22 * dAlpha).toFixed(4)})`);
    domeGrad.addColorStop(0.82, `rgba(60, 72, 84, ${(0.06 * dAlpha).toFixed(4)})`);
    domeGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(0, 0, domeRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Blazing white floor core strip right beneath "neuronfx.com"
    const coreRx = lerp(120, 225, bloomP) * lerp(1.0, 0.85, collapseP);
    const coreRy = lerp(14, 34, bloomP) * lerp(1.0, 0.26, collapseP);
    ctx.save();
    ctx.translate(lerp(CX, 395, collapseP), currentStageY - 2);
    ctx.scale(1, coreRy / Math.max(1, coreRx));
    const coreGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, coreRx);
    coreGrad.addColorStop(0.0, `rgba(255, 255, 255, ${(0.98 * bloomP).toFixed(4)})`);
    coreGrad.addColorStop(0.45, `rgba(235, 244, 250, ${(0.62 * bloomP).toFixed(4)})`);
    coreGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, coreRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // 3. Crisp Horizontal Stage Slit Line (visible while trapezoid holds, melts into bloom)
  if (layers.geometricVectors && t <= 16.2) {
    const lineAlpha = smoothstep(invLerp(14.28, 14.36, t)) * (1 - smoothstep(invLerp(15.85, 16.2, t)));
    if (lineAlpha > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${lineAlpha.toFixed(4)})`;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(CX - slitWidth * 0.5, stageY);
      ctx.lineTo(CX + slitWidth * 0.5, stageY);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 4. "neuronfx.com" Masked Upward Rise out of the Horizontal Slit (15.75s - 17.52s)
  if (layers.lumaTypography && t >= 15.75 && t <= 17.53) {
    const riseP = easeOutQuint(invLerp(15.75, 16.06, t));
    const textY = lerp(stageY + 18, stageY - 23, riseP);
    const exitWipeP = easeInCubic(invLerp(17.28, 17.52, t));
    const textFade = 1 - smoothstep(invLerp(17.32, 17.52, t));

    ctx.save();
    // Hard mask at the slit Y-line (and shrinking right boundary during collapse!)
    const rightMask = lerp(DESIGN_SIZE, 385, exitWipeP);
    ctx.beginPath();
    ctx.rect(0, 0, rightMask, currentStageY);
    ctx.clip();

    ctx.font = `400 29px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.55)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = `rgba(248, 252, 255, ${clamp(textFade, 0, 1).toFixed(4)})`;
    ctx.fillText(copy.brandUrl, CX, textY);
    ctx.restore();
  }
}

/**
 * ACT 07 (17.53s - 20.00s): Tapered White Laser Pivot -> Monochrome Finale "start creating" -> Shutter Close
 */
function renderAct7(
  ctx: CanvasRenderingContext2D,
  t: number,
  layers: PowerOfLightLayerFlags,
  copy: PowerOfLightCustomCopy,
  bCanvas: HTMLCanvasElement,
  bCtx: CanvasRenderingContext2D,
  tCanvas: HTMLCanvasElement,
  tCtx: CanvasRenderingContext2D
): void {
  if (t < 17.52 || t > 20.0) return;

  // Phase 7A (17.53s - 18.08s): Piercing tapered monochrome laser pinned at right apex (476, 400)
  // rotating counter-clockwise downward-left (0° -> -26°)
  if (t < 18.12 && layers.volumetricBeams) {
    const pivotP = easeInOutCubic(invLerp(17.53, 18.08, t));
    const laserFade = 1 - smoothstep(invLerp(18.02, 18.12, t));
    const apexX = lerp(476, 496, pivotP);
    const apexY = lerp(400, 388, pivotP);
    // Pointing left (PI), swinging downward-left (PI - 0.45 rad)
    const laserAngle = Math.PI - pivotP * 0.46;
    const beamLen = 405;

    ctx.save();
    ctx.translate(apexX, apexY);
    ctx.rotate(laserAngle);
    ctx.globalCompositeOperation = 'lighter';

    // Clip cleanly at apex u >= 0
    ctx.beginPath();
    ctx.rect(0, -240, 600, 480);
    ctx.clip();

    const passes: Array<{ blur: number; tipHalf: number; farHalf: number; alpha: number }> = [
      { blur: 1.5, tipHalf: 1.4, farHalf: 7.5, alpha: 0.95 * laserFade },
      { blur: 8, tipHalf: 2.8, farHalf: 16, alpha: 0.58 * laserFade },
      { blur: 22, tipHalf: 5, farHalf: 34, alpha: 0.25 * laserFade },
    ];

    for (const ps of passes) {
      const g = ctx.createLinearGradient(0, 0, beamLen, 0);
      g.addColorStop(0.0, `rgba(255, 255, 255, ${ps.alpha.toFixed(4)})`);
      g.addColorStop(0.28, `rgba(225, 234, 244, ${(ps.alpha * 0.72).toFixed(4)})`);
      g.addColorStop(0.68, `rgba(145, 160, 176, ${(ps.alpha * 0.24).toFixed(4)})`);
      g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.filter = `blur(${ps.blur}px)`;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -ps.tipHalf);
      ctx.lineTo(beamLen, -ps.farHalf);
      ctx.lineTo(beamLen, ps.farHalf);
      ctx.lineTo(0, ps.tipHalf);
      ctx.closePath();
      ctx.fill();
    }
    ctx.filter = 'none';
    ctx.restore();
  }

  // Phase 7B (18.04s - 20.00s): Monochrome Right-Side Emitter Slit -> "start creating" -> Final Shutter Close
  if (t >= 18.04) {
    const openP = easeOutQuart(invLerp(18.05, 18.55, t));
    const driftP = smoothstep(invLerp(18.55, 19.12, t));
    const closeP = easeInCubic(invLerp(19.08, 19.72, t));
    const endFade = 1 - smoothstep(invLerp(19.74, 19.95, t));

    const cx = lerp(496, CX + MASTER_R - 2, openP) - closeP * 52;
    const cy = lerp(388, CY - 2, openP) + closeP * 38;

    // Beam normal sweeps counter-clockwise matching f545-f595:
    // '/' slit (PI+0.36) at 18.17s -> vertical '|' (PI) at 18.67s -> '\' (PI-0.85) at 19.33s -> flat '—' (PI/2) at 19.67s
    const beamAngle = Math.PI + 0.38 - openP * 0.22 - driftP * 0.34 - closeP * 1.38;
    const slitLength = lerp(16, 98, openP) * lerp(1.0, 0.72, closeP);
    const coneSpread = lerp(0.05, 0.36, openP) * (1 - closeP * 0.96);
    const reach = lerp(240, 440, openP) * (1 - closeP * 0.48);
    const intensity = smoothstep(invLerp(18.05, 18.24, t)) * endFade * 0.92;

    if (layers.volumetricBeams && intensity > 0.005) {
      renderVolumetricBeamToBuffer(
        bCtx,
        {
          cx,
          cy,
          beamAngle,
          slitLength,
          coneSpread,
          reach,
          intensity,
          chromatic: false,
        },
        false
      );

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(bCanvas, 0, 0);
      ctx.restore();

      if (layers.lumaTypography) {
        drawBeamIlluminatedText(
          ctx,
          bCanvas,
          tCanvas,
          tCtx,
          copy.phrase7,
          CX + 2,
          CY + 4,
          29,
          clamp(intensity * 1.18, 0, 1),
          { cx, cy, beamAngle },
          true
        );
      }
    }

    if (layers.geometricVectors) {
      const slitAlpha = smoothstep(invLerp(18.06, 18.2, t)) * endFade;
      drawEmitterSlit(ctx, cx, cy, beamAngle, slitLength, slitAlpha * 0.95, 1.6);
    }
  }
}

/**
 * Master 60fps Canvas 2D Entrypoint for Project 29: Power of Light
 */
export function renderPowerOfLightFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  _aspect: AspectMode,
  layers: PowerOfLightLayerFlags,
  copy: PowerOfLightCustomCopy
): void {
  const t = ((timeSec % POWER_OF_LIGHT_DURATION) + POWER_OF_LIGHT_DURATION) % POWER_OF_LIGHT_DURATION;

  // 1. Fill full viewport (1:1, 9:16, or 16:9) seamlessly with the midnight void backdrop
  drawVoidBackdrop(ctx, width, height, layers.voidVignette);

  const buffers = ensureBuffers();
  if (!buffers) return;

  // 2. Transform into centered 720x720 logical design space
  const scale = Math.min(width, height) / DESIGN_SIZE;
  const offsetX = (width - DESIGN_SIZE * scale) * 0.5;
  const offsetY = (height - DESIGN_SIZE * scale) * 0.5;

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Dispatch exact active act(s) with seamless overlap windows
  if (t < 4.87) {
    renderAct1(ctx, t, layers, copy);
  } else if (t < 6.87) {
    renderAct2(ctx, t, layers, copy, buffers.bCanvas, buffers.bCtx, buffers.tCanvas, buffers.tCtx);
  } else if (t < 9.53) {
    renderAct3(ctx, t, layers, copy, buffers.bCanvas, buffers.bCtx, buffers.tCanvas, buffers.tCtx);
  } else if (t < 12.03) {
    renderAct4(ctx, t, layers, copy, buffers.bCanvas, buffers.bCtx, buffers.tCanvas, buffers.tCtx);
  } else if (t < 14.38) {
    // Act 5 overlaps seamlessly with Act 6's vertical light needle (14.13s - 14.38s)
    renderAct5(ctx, t, layers, copy);
    if (t >= 14.12) {
      renderAct6(ctx, t, layers, copy, buffers.bCanvas, buffers.bCtx);
    }
  } else if (t < 17.53) {
    renderAct6(ctx, t, layers, copy, buffers.bCanvas, buffers.bCtx);
  } else {
    renderAct7(ctx, t, layers, copy, buffers.bCanvas, buffers.bCtx, buffers.tCanvas, buffers.tCtx);
  }

  ctx.restore();
}
