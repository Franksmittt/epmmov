import { AspectMode, clamp, invLerp, lerp, smoothstep } from './timeline';
import {
  MIN_COLORS,
  MINIMAL_DURATION,
  MinimalCustomCopy,
  MinimalLayerFlags,
} from './minimalTimeline';
import {
  MIN_FONT_LIGHT,
  drawKineticDot,
  drawMetaballBridge,
  drawMinimalBrandWordmark,
  drawSoftRevealText,
  getCommunityBubbles,
  getForcefieldGrid,
  getHourglassParticles,
  getTankSimulation,
  getWarpRays,
  getWorldMapDots,
  hexWithAlpha,
  minEaseIn,
  minEaseInOut,
  minEaseOut,
  minEaseOutBack,
} from './minimalMotionSystem';

export function renderMinimalFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTime: number,
  layers: MinimalLayerFlags,
  copy: MinimalCustomCopy,
  _aspectMode: AspectMode
): void {
  const t = ((rawTime % MINIMAL_DURATION) + MINIMAL_DURATION) % MINIMAL_DURATION;
  const cx = width * 0.5;
  const cy = height * 0.5;
  // Exact 16:9 unit = 80px at 1280×720, safely centered for 9:16
  const unit = Math.min(width / 16, height / 9);

  ctx.save();
  ctx.fillStyle = MIN_COLORS.bg;
  ctx.fillRect(0, 0, width, height);

  if (t < 3.15) {
    renderAct01Intro(ctx, cx, cy, unit, t, layers, copy);
  } else if (t < 5.95) {
    renderAct02CommunityWreath(ctx, cx, cy, unit, t, layers, copy);
  } else if (t < 9.85) {
    renderAct03BarbellWipe(ctx, cx, cy, unit, t, layers, copy);
  } else if (t < 15.65) {
    renderAct04WorldMapWaves(ctx, cx, cy, unit, t, layers);
  } else if (t < 20.1) {
    renderAct05SunburstMitosis(ctx, cx, cy, unit, t, layers);
  } else if (t < 22.65) {
    renderAct06ExponentialCurve(ctx, cx, cy, unit, t, layers);
  } else if (t < 26.95) {
    renderAct07GravityTank(ctx, cx, cy, unit, t, layers);
  } else if (t < 31.35) {
    renderAct08ForcefieldMatrix(ctx, cx, cy, width, height, unit, t, layers);
  } else if (t < 35.15) {
    renderAct09HyperspaceWarp(ctx, cx, cy, width, height, unit, t, layers);
  } else if (t < 39.75) {
    renderAct10PlanetaryOrbits(ctx, cx, cy, width, height, unit, t, layers, copy);
  } else if (t < 43.9) {
    renderAct11SandHourglass(ctx, cx, cy, unit, t, layers);
  } else {
    renderAct12TypographicCta(ctx, cx, cy, unit, t, layers, copy);
  }

  ctx.restore();
}

/* ============================================================================
 * ACT 01 (0.00s – 3.15s): Bouncing Dot Intro -> "Hello!" -> "We are" -> slab "fiverr®"
 * ============================================================================ */
function renderAct01Intro(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags,
  copy: MinimalCustomCopy
): void {
  const dotR = unit * 0.095;

  const computeDotPos = (time: number): { x: number; y: number; scale: number } => {
    if (time < 0.55) {
      const p = minEaseOut(invLerp(0.02, 0.55, time));
      const x = lerp(cx - unit * 6.0, cx, p);
      const linearY = lerp(cy + unit * 3.9, cy - unit * 2.2, p);
      const arcLift = Math.sin(p * Math.PI) * unit * 1.5;
      return { x, y: linearY - arcLift, scale: lerp(0.72, 1.05, p) };
    }
    if (time < 1.05) {
      const p = invLerp(0.55, 1.05, time);
      if (p < 0.52) {
        const dp = minEaseIn(p / 0.52);
        return { x: cx, y: lerp(cy - unit * 2.2, cy - unit * 0.45, dp), scale: 1 };
      }
      const rp = minEaseOut((p - 0.52) / 0.48);
      return { x: cx, y: lerp(cy - unit * 0.45, cy - unit * 1.22, rp), scale: 1 };
    }
    if (time < 1.65) {
      const p = invLerp(1.05, 1.65, time);
      const bob = Math.sin(p * Math.PI) * unit * 0.14;
      return { x: cx, y: cy - unit * 1.22 - bob, scale: 1 };
    }
    if (time < 2.45) {
      const p = invLerp(1.65, 2.45, time);
      const tap =
        p < 0.28
          ? lerp(0, unit * 0.48, minEaseInOut(p / 0.28))
          : lerp(unit * 0.48, -unit * 0.06, minEaseOut((p - 0.28) / 0.72));
      return { x: cx, y: cy - unit * 1.22 + tap, scale: 1 };
    }
    const p = minEaseIn(invLerp(2.45, 2.6, time));
    return {
      x: cx,
      y: lerp(cy - unit * 1.26, cy, p),
      scale: lerp(1, 0, clamp(invLerp(2.54, 2.62, time), 0, 1)),
    };
  };

  if (t < 2.62) {
    const pos = computeDotPos(t);
    const prev = computeDotPos(Math.max(0, t - 0.016));
    drawKineticDot(
      ctx,
      pos.x,
      pos.y,
      dotR * pos.scale,
      (pos.x - prev.x) * 1.35,
      (pos.y - prev.y) * 1.35,
      layers.motionBlurTrails,
      MIN_COLORS.ink,
      1
    );
  }

  // "Hello!" (0.92s – 1.74s)
  if (t >= 0.9 && t < 1.78) {
    const inP = minEaseOut(invLerp(0.92, 1.18, t));
    const outP = minEaseIn(invLerp(1.56, 1.74, t));
    const yOff = lerp(unit * 0.24, 0, inP) - lerp(0, unit * 0.16, outP);
    drawSoftRevealText(ctx, copy.greeting || 'Hello!', cx, cy + unit * 0.36 + yOff, unit * 0.68, {
      color: MIN_COLORS.ink,
      weight: 400,
      alpha: inP * (1 - outP),
      useSoftMask: false,
    });
  }

  // "We are" (1.64s – 2.52s)
  if (t >= 1.62 && t < 2.54) {
    const inP = minEaseOut(invLerp(1.64, 1.88, t));
    const outP = minEaseIn(invLerp(2.36, 2.52, t));
    const yOff = lerp(unit * 0.22, 0, inP) - lerp(0, unit * 0.16, outP);
    drawSoftRevealText(ctx, 'We are', cx, cy + unit * 0.36 + yOff, unit * 0.68, {
      color: MIN_COLORS.ink,
      weight: 400,
      alpha: inP * (1 - outP),
      useSoftMask: false,
    });
  }

  // Bold slab-serif "fiverr®" lockup (2.48s – 3.15s)
  if (t >= 2.48) {
    const inP = minEaseOutBack(invLerp(2.5, 2.74, t), 1.32);
    const outP = minEaseIn(invLerp(3.04, 3.15, t));
    const scale = lerp(0.55, 1, inP) * lerp(1, 0.72, outP);
    const alpha = clamp(invLerp(2.48, 2.6, t), 0, 1) * (1 - outP);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    drawMinimalBrandWordmark(ctx, copy.brandWord, 0, 0, unit * 1.02, MIN_COLORS.ink, alpha);
    ctx.restore();
  }
}

/* ============================================================================
 * ACT 02 (3.15s – 5.95s): Exact Inverted-Size Magnetic Bubble Wreath (hd_wreath.png!)
 * - Core circle: r = 2.60u (416px diameter @ 720p)
 * - Tiny bubbles pack tightest against core, medium mid, big chunky circles on outer rim
 * - Late-arriving outer stragglers glide in with subtle radial blur halo
 * ============================================================================ */
function renderAct02CommunityWreath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags,
  copy: MinimalCustomCopy
): void {
  const baseCoreR = unit * 2.6;
  const openP = minEaseOutBack(invLerp(3.15, 3.52, t), 1.2);
  const swellP = minEaseInOut(invLerp(5.12, 5.48, t));
  const collapseP = minEaseInOut(invLerp(5.52, 5.9, t));

  const coreR =
    collapseP > 0
      ? lerp(baseCoreR * 1.22, unit * 0.118, collapseP)
      : baseCoreR * openP * lerp(1, 1.22, swellP);

  if (layers.physicsParticles && t >= 3.38 && t < 5.92) {
    const bubbles = getCommunityBubbles();
    const gatherPhase = invLerp(3.42, 5.02, t);
    const blastPhase = invLerp(5.08, 5.86, t);

    ctx.save();
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      let distNorm: number;
      let ang = b.angle;
      let speedBlur = 0;

      if (blastPhase <= 0) {
        const localP = clamp((gatherPhase - b.delay) / (1 - b.delay + 0.001), 0, 1);
        if (localP <= 0.001) continue;
        const eased = minEaseOut(localP);
        distNorm = lerp(b.startDist, b.targetDist, eased);
        ang = b.angle + b.startAngleOffset * (1 - eased);
        // Moving outer stragglers exhibit soft motion blur just like hd_wreath.png!
        speedBlur = localP < 0.94 ? (1 - localP) * (b.isStraggler ? 1.0 : 0.45) : 0;
      } else {
        const localBlast = clamp((blastPhase - b.blastDelay) / (1 - b.blastDelay + 0.001), 0, 1);
        const eased = minEaseIn(localBlast);
        distNorm = b.targetDist + eased * 4.5 * b.blastSpeed;
        ang = b.angle + eased * 0.1;
        speedBlur = localBlast * 0.85;
      }

      const bx = cx + Math.cos(ang) * distNorm * baseCoreR;
      const by = cy + Math.sin(ang) * distNorm * baseCoreR;
      const br = b.radius * baseCoreR;

      if (br <= 0.4) continue;

      if (layers.motionBlurTrails && speedBlur > 0.18) {
        ctx.fillStyle = hexWithAlpha(MIN_COLORS.ink, 0.24);
        ctx.beginPath();
        ctx.arc(bx, by, br * (1 + speedBlur * 0.18), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = MIN_COLORS.ink;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Central dark indigo-charcoal disc
  ctx.save();
  ctx.fillStyle = MIN_COLORS.ink;
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0.5, coreR), 0, Math.PI * 2);
  ctx.fill();

  const textAlpha =
    clamp(invLerp(3.2, 3.45, t), 0, 1) * (1 - clamp(invLerp(5.45, 5.66, t), 0, 1));
  if (textAlpha > 0.01 && coreR > unit * 0.4) {
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.clip();

    const lines = (copy.communityTitle || 'Great freelance\ncommunity').split('\n');
    const line1 = lines[0] || 'Great freelance';
    const line2 = lines[1] || '';
    const fSize = unit * 0.63 * lerp(1, 1.05, swellP);

    ctx.fillStyle = '#F5F5F7';
    ctx.globalAlpha = textAlpha;
    ctx.font = `400 ${fSize}px ${MIN_FONT_LIGHT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (line2) {
      ctx.fillText(line1, cx, cy - fSize * 0.66);
      ctx.fillText(line2, cx, cy + fSize * 0.66);
    } else {
      ctx.fillText(line1, cx, cy);
    }
  }
  ctx.restore();
}

/* ============================================================================
 * ACT 03 (5.95s – 9.85s): Exact Barbell Split & 180° Propeller Wipe (hd_barbell.png!)
 * Forensic fix:
 * - Solid 1.8px #3F3E4D line STAYS VISIBLE right between the two large 0.68u lines!
 * - Flanking dots r = 0.118u at ±2.35u
 * ============================================================================ */
function renderAct03BarbellWipe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags,
  copy: MinimalCustomCopy
): void {
  const dotR = unit * 0.118;
  const maxHalfW = unit * 2.35;

  const expandP = minEaseOut(invLerp(5.96, 6.42, t));
  const textSplitP = minEaseOut(invLerp(6.55, 7.12, t));
  const spinP = minEaseInOut(invLerp(8.12, 8.82, t));
  const contractP = minEaseInOut(invLerp(8.98, 9.42, t));
  const shootUpP = minEaseOut(invLerp(9.45, 9.84, t));

  if (t < 9.45) {
    const halfW = maxHalfW * expandP * (1 - contractP);
    const angle = spinP * Math.PI;

    // Large 0.68u text tightly tucked above & below the solid horizontal barbell!
    if (t >= 6.55 && t < 8.82) {
      const fSize = unit * 0.68;
      const splitOffset = unit * 0.48;

      ctx.save();
      if (layers.typographicMasks && spinP > 0.005) {
        const clipR = unit * 10;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, clipR, angle, Math.PI, false);
        ctx.closePath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, clipR, Math.PI + angle, Math.PI * 2, false);
        ctx.closePath();
        ctx.clip();
      }

      // Upper line emerging upward out of the horizontal slit
      ctx.save();
      if (layers.typographicMasks) {
        ctx.beginPath();
        ctx.rect(0, 0, cx * 2, cy);
        ctx.clip();
      }
      const upperY = lerp(cy + fSize * 0.55, cy - splitOffset, textSplitP);
      ctx.fillStyle = MIN_COLORS.ink;
      ctx.font = `400 ${fSize}px ${MIN_FONT_LIGHT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(copy.qualityLine1 || 'We always provide', cx, upperY);
      ctx.restore();

      // Lower line emerging downward out of the horizontal slit
      ctx.save();
      if (layers.typographicMasks) {
        ctx.beginPath();
        ctx.rect(0, cy, cx * 2, cy);
        ctx.clip();
      }
      const lowerY = lerp(cy - fSize * 0.55, cy + splitOffset, textSplitP);
      ctx.fillStyle = MIN_COLORS.ink;
      ctx.font = `400 ${fSize}px ${MIN_FONT_LIGHT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(copy.qualityLine2 || 'high quality freelancers', cx, lowerY);
      ctx.restore();

      ctx.restore();
    }

    // Solid barbell line stays crisp throughout the entire hold & 180° wipe!
    const lineAlpha = 1 - clamp(invLerp(9.35, 9.44, t), 0, 1);

    const drawBarbellAt = (rot: number, alphaMul: number) => {
      const dx = Math.cos(rot) * halfW;
      const dy = Math.sin(rot) * halfW;
      ctx.save();
      ctx.globalAlpha = alphaMul;

      if (layers.trimPathLines && lineAlpha > 0.01 && halfW > dotR) {
        ctx.strokeStyle = hexWithAlpha(MIN_COLORS.ink, lineAlpha * 0.88);
        ctx.lineWidth = Math.max(1.3, unit * 0.022);
        ctx.beginPath();
        ctx.moveTo(cx - dx, cy - dy);
        ctx.lineTo(cx + dx, cy + dy);
        ctx.stroke();
      }

      ctx.fillStyle = MIN_COLORS.ink;
      ctx.beginPath();
      ctx.arc(cx - dx, cy - dy, dotR, 0, Math.PI * 2);
      ctx.arc(cx + dx, cy + dy, dotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const spinSpeed = spinP > 0.02 && spinP < 0.98 ? Math.sin(spinP * Math.PI) : 0;
    if (layers.motionBlurTrails && spinSpeed > 0.08) {
      const taps = 5;
      for (let k = taps; k >= 1; k--) {
        const lagAngle = angle - spinSpeed * 0.068 * k;
        drawBarbellAt(lagAngle, (0.3 / taps) * (taps - k + 1));
      }
    }
    drawBarbellAt(angle, 1);
  } else {
    // 9.45s – 9.85s: Single dot shoots straight up to top of Act 04's globe orbit!
    const globeR = unit * 2.53;
    const dotY = lerp(cy, cy - globeR, shootUpP);
    const prevY = lerp(cy, cy - globeR, minEaseOut(invLerp(9.45, 9.84, t - 0.016)));
    drawKineticDot(ctx, cx, dotY, dotR * 0.78, 0, (dotY - prevY) * 1.4, layers.motionBlurTrails);

    if (layers.trimPathLines) {
      const sparkP = invLerp(9.46, 9.82, t);
      const sparkAlpha = Math.sin(sparkP * Math.PI) * 0.45;
      if (sparkAlpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = hexWithAlpha(MIN_COLORS.hairline, sparkAlpha);
        ctx.lineWidth = Math.max(1, unit * 0.015);
        const rIn = lerp(unit * 0.16, unit * 0.48, sparkP);
        const rOut = rIn + unit * 0.14 * (1 - sparkP * 0.5);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
          ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }
}

/* ============================================================================
 * ACT 04 (9.85s – 15.65s): Apollonian Circle-Packed Globe Pan & Twin DNA Sine Waves
 * Forensic fixes from hd_worldmap.png & d1_world_waves.jpg:
 * - Globe r = 2.53u at x = cx - 3.68u with crisp 1.5px #3F3E4D border
 * - Continents PAN horizontally right-to-left inside circular globe window!
 * - Huge 0.70u two-tone text ("the " dark + "world..." soft grey) right beside globe
 * ============================================================================ */
function renderAct04WorldMapWaves(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags
): void {
  const globeR = unit * 2.53;
  const dotR = unit * 0.088;

  const orbitDrawP = minEaseInOut(invLerp(9.88, 11.12, t));
  const slideLeftP = minEaseInOut(invLerp(10.65, 11.82, t));
  const exitLeftP = minEaseIn(invLerp(13.48, 14.62, t));

  const globeX = cx - unit * 3.68 * slideLeftP - unit * 11.8 * exitLeftP;

  if (t < 14.68) {
    // 1. Hairline trim-path orbit circle
    if (layers.trimPathLines && orbitDrawP > 0.002) {
      ctx.save();
      ctx.strokeStyle = MIN_COLORS.ink;
      ctx.lineWidth = Math.max(1.2, unit * 0.019);
      ctx.beginPath();
      const startAng = -Math.PI * 0.5;
      ctx.arc(globeX, cy, globeR, startAng, startAng + Math.PI * 2 * orbitDrawP);
      ctx.stroke();
      ctx.restore();
    }

    const leadAlpha = 1 - clamp(invLerp(10.95, 11.2, t), 0, 1);
    if (leadAlpha > 0.01) {
      const a = -Math.PI * 0.5 + Math.PI * 2 * orbitDrawP;
      drawKineticDot(
        ctx,
        globeX + Math.cos(a) * globeR,
        cy + Math.sin(a) * globeR,
        dotR,
        0,
        0,
        false,
        MIN_COLORS.ink,
        leadAlpha
      );
    }

    // 2. Apollonian Circle-Packed Continents panning right-to-left across rotating globe!
    if (layers.physicsParticles && t >= 10.42) {
      const mapDots = getWorldMapDots();
      const panInP = minEaseOut(invLerp(10.45, 12.15, t));
      // Pan from right edge (+1.72 * globeR) smoothly into centered Americas/Africa/Eurasia view!
      const panOffset = lerp(globeR * 1.72, 0, panInP) - (t > 12.15 ? (t - 12.15) * unit * 0.08 : 0);

      ctx.save();
      ctx.beginPath();
      ctx.arc(globeX, cy, globeR * 0.985, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = MIN_COLORS.ink;

      for (let i = 0; i < mapDots.length; i++) {
        const d = mapDots[i];
        const px = globeX + d.x * globeR + panOffset;
        const py = cy + d.y * globeR;
        const pr = d.r * globeR;
        // Skip dots still outside the circular clip aperture
        if (Math.hypot(px - globeX, py - cy) - pr > globeR) continue;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.8, pr), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Large 0.70u two-tone text sliding out cleanly from right edge of globe
    if (t >= 10.92) {
      const textSlideP = minEaseOut(invLerp(10.95, 11.98, t));
      const textX = globeX + globeR + unit * 0.2 - lerp(unit * 1.6, 0, textSlideP);
      const fSize = unit * 0.7;

      ctx.save();
      if (layers.typographicMasks) {
        ctx.beginPath();
        ctx.rect(globeX + globeR + 2, 0, cx * 2.8, cy * 2);
        ctx.clip();
      }
      drawSoftRevealText(ctx, 'We are known throughout', textX, cy - fSize * 0.56, fSize, {
        color: MIN_COLORS.ink,
        weight: 400,
        align: 'left',
        reveal: clamp(invLerp(10.98, 11.68, t), 0, 1),
        useSoftMask: layers.typographicMasks,
      });
      drawSoftRevealText(ctx, 'the world...', textX, cy + fSize * 0.58, fSize, {
        color: MIN_COLORS.ink,
        secondaryColor: MIN_COLORS.textMuted,
        splitAfterIndex: 4, // "the " dark, "world..." soft grey just like hd_worldmap.png!
        weight: 400,
        align: 'left',
        reveal: clamp(invLerp(11.35, 12.15, t), 0, 1),
        useSoftMask: layers.typographicMasks,
      });
      ctx.restore();
    }
  }

  // 4. Intersecting Antiphase DNA Sine-Wave Trim-Paths (13.68s – 15.65s)
  if (layers.trimPathLines && t >= 13.68) {
    const waveP = invLerp(13.68, 15.62, t);
    const pinchP = minEaseInOut(invLerp(14.72, 15.58, t));
    const leftEdge = lerp(cx - unit * 7.8, cx - unit * 0.35, pinchP);
    const rightEdge = lerp(cx + unit * 5.2, cx + unit * 0.35, pinchP);
    const amp = lerp(unit * 0.62, 0, pinchP) * Math.sin(clamp(waveP * 1.15, 0, 1) * Math.PI);
    const phaseShift = waveP * Math.PI * 3.4;
    const waveAlpha =
      clamp(invLerp(13.68, 13.95, t), 0, 1) * (1 - clamp(invLerp(15.52, 15.65, t), 0, 1));

    if (waveAlpha > 0.01) {
      ctx.save();
      ctx.strokeStyle = hexWithAlpha(MIN_COLORS.hairline, waveAlpha * 0.92);
      ctx.lineWidth = Math.max(1.1, unit * 0.018);

      for (const sign of [-1, 1]) {
        ctx.beginPath();
        const steps = 84;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = lerp(leftEdge, rightEdge, u);
          const env = Math.sin(u * Math.PI);
          const y = cy + sign * Math.sin(u * Math.PI * 2.4 - phaseShift) * amp * env;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

/* ============================================================================
 * ACT 05 (15.65s – 20.10s): Gooey Metaball Scallop Sunburst (hd_sunburst.png!)
 * Forensic fixes:
 * - Core r = 1.81u ("We are / trusted / by millions" at 0.48u pure white)
 * - Ring 1: 10 big circles (r = 0.47u, 36° apart) with liquid metaball tangent bridges
 * - Ring 2: 20 medium circles (10 staggered +18° + 10 radial)
 * - Ring 3: 20 smaller circles
 * - Ring 4: 10 alternating crisp dots + 10 organic rounded metaball teardrop triangles!
 * ============================================================================ */
function renderAct05SunburstMitosis(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags
): void {
  const coreBaseR = unit * 1.81;
  const popInP = minEaseOutBack(invLerp(15.88, 16.28, t), 1.28);
  const shrinkEndP = minEaseInOut(invLerp(19.65, 20.08, t));
  const coreR = lerp(coreBaseR * popInP, unit * 0.78, shrinkEndP);

  if (layers.physicsParticles && t >= 16.28 && t < 19.96) {
    const retractP = minEaseIn(invLerp(19.12, 19.92, t));
    const slowRot = (t - 16.3) * 0.055;

    ctx.save();
    ctx.fillStyle = MIN_COLORS.ink;

    // Ring 1: 10 big bold circles (36° apart) budding with gooey liquid metaball necks from core!
    const r1Grow = minEaseOut(invLerp(16.3, 17.05, t));
    const r1Retract = minEaseIn(clamp((retractP - 0.25) / 0.75, 0, 1));
    const r1Dist = lerp(coreBaseR * 0.78, coreBaseR * 1.48, r1Grow) * lerp(1, 0.35, r1Retract);
    const r1Rad = unit * 0.47 * lerp(0.55, 1, r1Grow) * (1 - r1Retract);

    // Ring 2A (10 valley circles at +18°) & Ring 2B (10 radial spoke circles at 0°)
    const r2Grow = minEaseOut(invLerp(16.86, 17.62, t));
    const r2Retract = minEaseIn(clamp((retractP - 0.16) / 0.72, 0, 1));
    const r2ValleyDist = lerp(r1Dist, coreBaseR * 2.02, r2Grow) * lerp(1, 0.35, r2Retract);
    const r2SpokeDist = lerp(r1Dist, coreBaseR * 2.22, r2Grow) * lerp(1, 0.35, r2Retract);
    const r2Rad = unit * 0.36 * lerp(0.4, 1, r2Grow) * (1 - r2Retract);

    // Ring 3: 20 smaller circles
    const r3Grow = minEaseOut(invLerp(17.22, 17.98, t));
    const r3Retract = minEaseIn(clamp((retractP - 0.08) / 0.68, 0, 1));
    const r3Dist = lerp(r2SpokeDist, coreBaseR * 2.74, r3Grow) * lerp(1, 0.35, r3Retract);
    const r3Rad = unit * 0.25 * lerp(0.35, 1, r3Grow) * (1 - r3Retract);

    // Ring 4: 10 crisp small dots + 10 organic rounded metaball teardrops/triangles!
    const r4Grow = minEaseOut(invLerp(17.52, 18.28, t));
    const r4Retract = minEaseIn(clamp(retractP / 0.64, 0, 1));
    const r4Dist = lerp(r3Dist, coreBaseR * 3.36, r4Grow) * lerp(1, 0.35, r4Retract);
    const r4Rad = unit * 0.18 * lerp(0.3, 1, r4Grow) * (1 - r4Retract);

    const baseN = 10;

    // Draw Ring 1 + gooey metaball bridges to Core while budding
    if (r1Rad > 0.5) {
      for (let i = 0; i < baseN; i++) {
        const a = (i / baseN) * Math.PI * 2 - Math.PI * 0.5 + slowRot;
        const x1 = cx + Math.cos(a) * r1Dist;
        const y1 = cy + Math.sin(a) * r1Dist;

        // Liquid metaball meniscus bridge connecting budding petals to core disc!
        if (r1Grow < 0.88 && r1Retract < 0.2) {
          drawMetaballBridge(ctx, cx, cy, coreR, x1, y1, r1Rad, 1.32);
        }
        ctx.beginPath();
        ctx.arc(x1, y1, r1Rad, 0, Math.PI * 2);
        ctx.fill();

        // Ring 2 valley & spoke circles + metaball mitosis bridge during split!
        if (r2Rad > 0.5 && r2Grow > 0.01) {
          const aValley = a + Math.PI / baseN;
          const x2v = cx + Math.cos(aValley) * r2ValleyDist;
          const y2v = cy + Math.sin(aValley) * r2ValleyDist;
          const x2s = cx + Math.cos(a) * r2SpokeDist;
          const y2s = cy + Math.sin(a) * r2SpokeDist;

          if (r2Grow < 0.72 && r2Retract < 0.2) {
            drawMetaballBridge(ctx, x1, y1, r1Rad, x2s, y2s, r2Rad, 1.48);
          }

          ctx.beginPath();
          ctx.arc(x2v, y2v, r2Rad, 0, Math.PI * 2);
          ctx.arc(x2s, y2s, r2Rad * 0.92, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Ring 3 (20 circles)
    if (r3Rad > 0.5 && r3Grow > 0.01) {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 - Math.PI * 0.5 + slowRot + Math.PI / 20;
        const px = cx + Math.cos(a) * r3Dist;
        const py = cy + Math.sin(a) * r3Dist;
        ctx.beginPath();
        ctx.arc(px, py, r3Rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Ring 4 (alternating 10 dots and 10 rounded metaball teardrop triangles matching hd_sunburst.png!)
    if (r4Rad > 0.5 && r4Grow > 0.01) {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 - Math.PI * 0.5 + slowRot;
        const px = cx + Math.cos(a) * r4Dist;
        const py = cy + Math.sin(a) * r4Dist;
        if (i % 2 === 0) {
          ctx.beginPath();
          ctx.arc(px, py, r4Rad * 0.85, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Organic gooey rounded triangle blob (matching the exact outer shapes in hd_sunburst.png!)
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(a);
          const s = r4Rad * 1.45;
          ctx.beginPath();
          ctx.moveTo(s, 0);
          ctx.quadraticCurveTo(s * 0.2, s * 1.15, -s * 0.85, s * 0.72);
          ctx.quadraticCurveTo(-s * 1.15, 0, -s * 0.85, -s * 0.72);
          ctx.quadraticCurveTo(s * 0.2, -s * 1.15, s, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  // Central dark circle with "We are / trusted / by millions"
  if (coreR > 0.5) {
    ctx.save();
    ctx.fillStyle = MIN_COLORS.ink;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fill();

    const textAlpha =
      clamp(invLerp(15.96, 16.25, t), 0, 1) * (1 - clamp(invLerp(19.62, 19.9, t), 0, 1));
    if (textAlpha > 0.01) {
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.clip();

      const fSize = unit * 0.48;
      ctx.fillStyle = '#F5F5F7';
      ctx.globalAlpha = textAlpha;
      ctx.font = `400 ${fSize}px ${MIN_FONT_LIGHT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('We are', cx, cy - fSize * 1.18);
      ctx.fillText('trusted', cx, cy);
      ctx.fillText('by millions', cx, cy + fSize * 1.18);
    }
    ctx.restore();
  }
}

/* ============================================================================
 * ACT 06 (20.10s – 22.65s): 9-Dot Caterpillar Pill -> Steep Exponential Curve (hd_curve.png!)
 * Forensic fixes:
 * - Much bigger dots (r = 0.182u ≈ 14.6px @ 720p) matching exact ball size of Act 07!
 * - Huge crisp 0.63u caption "Always improving the freelance community"
 * ============================================================================ */
function renderAct06ExponentialCurve(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags
): void {
  const dotCount = 9;
  const spreadP = minEaseOut(invLerp(20.1, 20.42, t));
  const tightenP = minEaseInOut(invLerp(20.28, 20.68, t));

  const halfRowW = unit * 1.88 * spreadP;
  const dotR = lerp(unit * 0.52, unit * 0.182, tightenP);
  const baseY = cy + unit * 0.02;

  ctx.save();
  ctx.fillStyle = MIN_COLORS.ink;
  for (let i = 0; i < dotCount; i++) {
    const frac = i / (dotCount - 1);
    const x = lerp(cx - halfRowW, cx + halfRowW, frac);

    const delay = (1 - frac) * 0.34;
    const liftP = minEaseOut(invLerp(21.0 + delay, 21.78 + delay, t));
    const curveLift = Math.pow(frac, 2.25) * unit * 2.25 * liftP;
    const y = baseY - curveLift;

    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.5, dotR), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const revealP = clamp(invLerp(20.62, 21.62, t), 0, 1);
  const fadeOutP = clamp(invLerp(22.42, 22.65, t), 0, 1);
  drawSoftRevealText(
    ctx,
    'Always improving the freelance community',
    cx,
    cy + unit * 0.82,
    unit * 0.63,
    {
      color: MIN_COLORS.ink,
      weight: 400,
      reveal: revealP,
      fadeOut: fadeOutP,
      useSoftMask: layers.typographicMasks,
    }
  );
}

/* ============================================================================
 * ACT 07 (22.65s – 26.95s): 205-Ball Tall Column & Bottom-Left Funnel Drain (hd_tank.png!)
 * Forensic fixes:
 * - Giant uniform 0.182u balls filling ALL THE WAY TO TOP OF SCREEN (y = 0 -> cy + 0.36u)
 * - Sits FLUSH directly on top of huge 0.63u "And the amount of users" (cy + 0.78u)
 * - Drains diagonally out the bottom-left funnel corner!
 * ============================================================================ */
function renderAct07GravityTank(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags
): void {
  const localT = t - 22.65;
  const tankHalf = unit * 2.86; // ~458px wide column matching hd_tank.png!
  const tankBottomY = cy + unit * 0.36; // Flush directly above "And the amount of users"
  const tankCenterY = tankBottomY - tankHalf;

  // Caption directly below the packed ball block
  const capIn = minEaseOut(invLerp(22.72, 23.22, t));
  const capWipeOut = clamp(invLerp(25.35, 25.98, t), 0, 1);
  drawSoftRevealText(ctx, 'And the amount of users', cx, cy + unit * 0.78, unit * 0.63, {
    color: MIN_COLORS.ink,
    weight: 400,
    reveal: capIn,
    fadeOut: capWipeOut,
    useSoftMask: layers.typographicMasks,
  });

  if (!layers.physicsParticles) return;

  // Brief carry-over of Act 06's 9-dot curve flattening down as the rain hits (22.65s – 23.05s)
  if (t < 23.05) {
    const flattenP = minEaseIn(invLerp(22.65, 23.02, t));
    const halfRowW = unit * 1.88;
    const dotR = unit * 0.182;
    ctx.save();
    ctx.fillStyle = MIN_COLORS.ink;
    ctx.globalAlpha = 1 - flattenP;
    for (let i = 0; i < 9; i++) {
      const frac = i / 8;
      const x = lerp(cx - halfRowW, cx + halfRowW, frac);
      const y = lerp(cy + unit * 0.02 - Math.pow(frac, 2.25) * unit * 2.25, tankBottomY - dotR, flattenP);
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const sim = getTankSimulation();
  const exactFrame = clamp(localT * sim.fps, 0, sim.frames.length - 1);
  const f0 = Math.floor(exactFrame);
  const f1 = Math.min(sim.frames.length - 1, f0 + 1);
  const frac = exactFrame - f0;

  const frameA = sim.frames[f0];
  const frameB = sim.frames[f1];
  const pr = sim.radius * tankHalf * 0.96;

  ctx.save();
  ctx.fillStyle = MIN_COLORS.ink;
  for (let i = 0; i < frameA.length; i++) {
    const nx = lerp(frameA[i].x, frameB[i].x, frac);
    const ny = lerp(frameA[i].y, frameB[i].y, frac);
    const px = cx + nx * tankHalf;
    const py = tankCenterY + ny * tankHalf;
    if (py + pr < -40 || py - pr > cy * 2 + 50) continue;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* ============================================================================
 * ACT 08 (26.95s – 31.35s): Exact 10×6 Varied-Size Forcefield Matrix (hd_matrix.png!)
 * Forensic fixes:
 * - 60 bold varied-size dots (10 cols × 6 rows, r = 6.5px – 13.5px)
 * - Outer columns stay rock-steady while expanding circular boundary R(t) forms
 *   a crisp circular halo ring around 0.68u "We push the boundaries of the familiar"!
 * ============================================================================ */
function renderAct08ForcefieldMatrix(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags
): void {
  const grid = getForcefieldGrid();
  const maxDiag = Math.hypot(width * 0.54, height * 0.54);

  // Expanding circular boundary starts at 28.65s -> hits hd_matrix.png halo at 29.3s -> clears by 30.9s
  const shockP = minEaseIn(invLerp(28.62, 30.92, t));
  const forcefieldR = layers.radialForcefield ? shockP * (maxDiag * 1.18) : 0;

  if (layers.physicsParticles && t < 31.05) {
    ctx.save();
    ctx.fillStyle = MIN_COLORS.ink;

    for (let i = 0; i < grid.length; i++) {
      const d = grid[i];
      const assembleP = minEaseOut(invLerp(26.98 + d.delay * 0.9, 28.25 + d.delay * 0.55, t));
      if (assembleP <= 0.002) continue;

      let px = lerp(d.sx * width, d.gx * width, assembleP);
      let py = lerp(d.sy * height, d.gy * height, assembleP);

      // Physical circular forcefield wall: inner dots ride directly onto the expanding circle perimeter!
      if (forcefieldR > 1) {
        const dx = px - cx;
        const dy = py - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < forcefieldR) {
          const ang = Math.atan2(dy, dx);
          const pushedDist = forcefieldR * (1 + d.rimJitter) + (forcefieldR - dist) * 0.06;
          px = cx + Math.cos(ang) * pushedDist;
          py = cy + Math.sin(ang) * pushedDist;
        }
      }

      if (px < -35 || px > width + 35 || py < -35 || py > height + 35) continue;
      const r = d.r * (unit / 80) * lerp(0.55, 1, assembleP);
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.5, r), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const revealP = clamp(invLerp(27.08, 28.0, t), 0, 1);
  const fadeOutP = clamp(invLerp(30.35, 31.28, t), 0, 1);
  drawSoftRevealText(
    ctx,
    'We push the boundaries of the familiar',
    cx,
    cy,
    unit * 0.68,
    {
      color: MIN_COLORS.ink,
      weight: 400,
      reveal: revealP,
      fadeOut: fadeOutP,
      useSoftMask: layers.typographicMasks,
    }
  );
}

/* ============================================================================
 * ACT 09 (31.35s – 35.15s): Clean 3D Radial Star-Streak Warp (hd_warp.png!)
 * Forensic fix:
 * - NO opaque rectangle behind text!
 * - 112 crisp radial lines thin near vanishing center, thickening up to 4.5px at edges
 * ============================================================================ */
function renderAct09HyperspaceWarp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags
): void {
  const localT = t - 31.35;
  const maxR = Math.hypot(width * 0.56, height * 0.56);
  const fadeIn = clamp(invLerp(31.35, 31.78, t), 0, 1);
  const fadeOut = 1 - clamp(invLerp(34.55, 35.15, t), 0, 1);

  if (layers.trimPathLines && fadeIn * fadeOut > 0.005) {
    const rays = getWarpRays();
    ctx.save();
    for (let i = 0; i < rays.length; i++) {
      const ray = rays[i];
      const cycle = (ray.zOffset + localT * ray.speed * 0.65) % 1;
      const zHead = 1 - cycle * 0.94;
      const zTail = Math.min(1, zHead + ray.length * 0.52);

      const rNear = clamp((0.11 / zTail - 0.095) * maxR * 0.85, unit * 0.14, maxR * 1.1);
      const rFar = clamp((0.11 / zHead - 0.095) * maxR * 0.96, rNear + 6, maxR * 1.25);
      if (rNear >= maxR) continue;

      const cos = Math.cos(ray.angle);
      const sin = Math.sin(ray.angle);
      const depthAlpha =
        smoothstep(invLerp(0.04, 0.26, cycle)) * (1 - smoothstep(invLerp(0.88, 1.0, cycle)));
      const a = ray.alpha * depthAlpha * fadeIn * fadeOut;
      if (a <= 0.01) continue;

      ctx.strokeStyle = hexWithAlpha(MIN_COLORS.ink, a * 0.85);
      ctx.lineWidth = ray.thickness * (unit / 80) * lerp(0.35, 1.85, cycle);
      ctx.beginPath();
      ctx.moveTo(cx + cos * rNear, cy + sin * rNear);
      ctx.lineTo(cx + cos * rFar, cy + sin * rFar);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (t >= 31.5 && t < 34.72) {
    const inP = clamp(invLerp(31.52, 32.0, t), 0, 1);
    const cruiseP = clamp(invLerp(31.52, 34.25, t), 0, 1);
    const rocketP = minEaseIn(invLerp(34.15, 34.68, t));

    const scale = lerp(0.84, 1.48, cruiseP) + rocketP * 1.45;
    const alpha = inP * (1 - rocketP);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    drawSoftRevealText(ctx, 'We strive for new horizons', 0, 0, unit * 0.66, {
      color: MIN_COLORS.ink,
      weight: 400,
      alpha,
      useSoftMask: false,
    });
    ctx.restore();
  }
}

/* ============================================================================
 * ACT 10 (35.15s – 39.75s): Exact 2-Orbit Planetary System & Slab fiverr® (hd_orbits.png!)
 * Forensic fixes:
 * - EXACTLY TWO concentric thin #3F3E4D orbit circles: R1 = 3.58u, R2 = 6.25u (crops top/bottom!)
 * - Big crisp satellite circles (r = 0.85u–0.90u) with 0.38u text & bold orbiting moons
 * - Central core r = 1.25u holding bold slab-serif white fiverr® -> swells full-bleed!
 * ============================================================================ */
function renderAct10PlanetaryOrbits(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags,
  copy: MinimalCustomCopy
): void {
  const maxFullR = Math.hypot(width * 0.56, height * 0.56);
  const corePopP = minEaseOutBack(invLerp(35.35, 35.85, t), 1.24);
  const zoomOutP = minEaseIn(invLerp(38.82, 39.42, t));
  const coreSwellP = minEaseIn(invLerp(39.12, 39.52, t));
  const cutRevealP = minEaseOut(invLerp(39.62, 39.75, t));

  const orbitScale = lerp(1, 2.25, zoomOutP);
  const orbitFade = 1 - clamp(invLerp(39.1, 39.42, t), 0, 1);

  const ringRadii = [unit * 3.58, unit * 6.25];

  // 1. Two crisp concentric hairline trim-path orbit circles
  if (layers.trimPathLines && orbitFade > 0.01) {
    ctx.save();
    ctx.strokeStyle = hexWithAlpha(MIN_COLORS.ink, 0.82 * orbitFade);
    ctx.lineWidth = Math.max(1.2, unit * 0.018);

    for (let i = 0; i < ringRadii.length; i++) {
      const drawP = minEaseInOut(invLerp(35.18 + i * 0.18, 36.12 + i * 0.18, t));
      if (drawP <= 0.005) continue;
      const startA = -Math.PI * 0.5 + i * 0.9;
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadii[i] * orbitScale, startA, startA + Math.PI * 2 * drawP);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Four big clean satellites matching exact hd_orbits.png layout at 37.5s!
  if (layers.orbitalMotion && orbitFade > 0.01) {
    const satellites = [
      {
        label: 'Quality',
        ringIdx: 0,
        satR: unit * 0.84,
        startTime: 36.02,
        angleAt375: -2.86, // left-upper on inner orbit
        omega: -0.32,
        moonAngle0: 0.72,
        moonSpeed: 1.8,
        moonSize: 0.095,
      },
      {
        label: 'Reliability',
        ringIdx: 0,
        satR: unit * 0.88,
        startTime: 36.26,
        angleAt375: -0.1, // right on inner orbit
        omega: -0.26,
        moonAngle0: Math.PI - 0.15,
        moonSpeed: -2.1,
        moonSize: 0.095,
      },
      {
        label: 'Speed',
        ringIdx: 1,
        satR: unit * 0.88,
        startTime: 36.48,
        angleAt375: 0.54, // bottom-right on outer orbit
        omega: -0.22,
        moonAngle0: Math.PI * 0.5,
        moonSpeed: 2.3,
        moonSize: 0.095,
      },
      {
        label: 'Creative',
        ringIdx: 1,
        satR: unit * 0.92,
        startTime: 36.7,
        angleAt375: -2.4, // top-left on outer orbit
        omega: -0.24,
        moonAngle0: 2.4,
        moonSpeed: -1.9,
        moonSize: 0.09,
      },
    ];

    for (let i = 0; i < satellites.length; i++) {
      const s = satellites[i];
      const pop = minEaseOutBack(invLerp(s.startTime, s.startTime + 0.45, t), 1.25);
      if (pop <= 0.01) continue;

      const ang = s.angleAt375 + (t - 37.5) * s.omega;
      const dist = ringRadii[s.ringIdx] * orbitScale;
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist;
      const r = s.satR * pop;

      ctx.save();
      ctx.globalAlpha = orbitFade;
      ctx.fillStyle = MIN_COLORS.bg;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = MIN_COLORS.ink;
      ctx.lineWidth = Math.max(1.2, unit * 0.018);
      ctx.stroke();

      ctx.fillStyle = MIN_COLORS.ink;
      ctx.font = `400 ${unit * 0.37 * pop}px ${MIN_FONT_LIGHT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.label, sx, sy);

      // Bold dark orbiting moon dot
      const mAng = s.moonAngle0 + (t - 37.5) * s.moonSpeed;
      const mDist = r + unit * 0.18;
      ctx.fillStyle = MIN_COLORS.ink;
      ctx.beginPath();
      ctx.arc(
        sx + Math.cos(mAng) * mDist,
        sy + Math.sin(mAng) * mDist,
        unit * s.moonSize * pop,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }
  }

  // 3. Central #3F3E4D slab-serif fiverr® core -> swells to full-bleed dark slate
  const baseCoreR = unit * 1.25 * corePopP;
  const coreR = lerp(baseCoreR, maxFullR, coreSwellP);
  const fullAlpha = 1 - cutRevealP;

  if (coreR > 0.5 && fullAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha = fullAlpha;
    ctx.fillStyle = MIN_COLORS.ink;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fill();

    const logoScale = lerp(1, 1.32, clamp(coreSwellP * 1.4, 0, 1));
    drawMinimalBrandWordmark(
      ctx,
      copy.brandWord,
      cx,
      cy,
      unit * 0.64 * corePopP * logoScale,
      '#F5F5F7',
      fullAlpha
    );
    ctx.restore();
  }
}

/* ============================================================================
 * ACT 11 (39.75s – 43.90s): Curved S-Bulb Hourglass & Micro-Dot Sand (hd_hourglass.png!)
 * Forensic fixes:
 * - Graceful CURVED cubic-bezier S-bulb hourglass with open-ended artistic trim-path
 * - 190 packed individual micro-dots draining from curved upper bulb
 * - Sinuous falling micro-grain stream through curved waist
 * - 210 micro-dots accumulating across full flat floor into a bumpy central hill
 * - Huge 0.66u two-tone captions: "Save your time" (#3F3E4D) | "and your money" (#6B6B72)
 * ============================================================================ */
function renderAct11SandHourglass(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags
): void {
  const hgHalfH = unit * 2.42; // Tall graceful hourglass matching hd_hourglass.png!
  const hgHalfW = unit * 1.36;
  const neckHalfW = unit * 0.075;
  const fadeOut = 1 - clamp(invLerp(43.28, 43.88, t), 0, 1);

  const drawGlassP = minEaseInOut(invLerp(39.78, 41.25, t));
  const drainP = clamp(invLerp(39.85, 43.5, t), 0, 1);

  // Curved glass wall half-width helper as a function of normalized height s ∈ [0..1] from waist
  const bulbHalfW = (s: number) => neckHalfW + (hgHalfW - neckHalfW) * Math.pow(s, 0.72);

  ctx.save();
  ctx.globalAlpha = fadeOut;

  // 1. Packed micro-dot sand inside the curved upper bulb + falling stream + full-width bottom pile!
  if (layers.physicsParticles) {
    const sand = getHourglassParticles();
    const sandFadeIn = clamp(invLerp(39.78, 40.12, t), 0, 1);
    const maxV = lerp(0.56, 0.14, drainP); // Draining top surface height inside upper funnel

    ctx.fillStyle = MIN_COLORS.ink;

    // Upper funnel micro-dots
    for (let i = 0; i < sand.upper.length; i++) {
      const g = sand.upper[i];
      if (g.v > maxV) continue;
      const s = g.v + g.jitterY;
      const halfW = bulbHalfW(clamp(s, 0.02, 1)) * 0.88;
      // Subtle concave funnel dimple dipping toward center neck as sand drains
      const centerDip = (1 - Math.abs(g.u)) * unit * 0.16 * clamp(drainP * 1.6, 0, 1);
      const gx = cx + (g.u + g.jitterX) * halfW;
      const gy = cy - s * hgHalfH + centerDip;
      if (gy > cy - unit * 0.04) continue;
      ctx.beginPath();
      ctx.arc(gx, gy, g.r * (unit / 80) * sandFadeIn, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sinuous falling micro-grain stream through narrow waist to bottom floor
    if (drainP > 0.01 && drainP < 0.99) {
      const topY = cy - unit * 0.06;
      const botY = cy + hgHalfH - unit * 0.08;
      for (let i = 0; i < sand.stream.length; i++) {
        const g = sand.stream[i];
        const p = (g.phase + (t - 39.75) * 1.15) % 1;
        const gy = lerp(topY, botY, p);
        const sway =
          Math.sin(p * g.swayFreq + t * 5.2 + i) * g.swayAmp * (unit / 80) * smoothstep(p);
        const gx = cx + sway;
        ctx.beginPath();
        ctx.arc(gx, gy, g.r * (unit / 80), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bottom floor micro-dot accumulation across FULL cap width with bumpy central mound!
    const baseY = cy + hgHalfH - unit * 0.04;
    const maxMoundH = hgHalfH * 0.24 * Math.pow(drainP, 0.78);
    for (let i = 0; i < sand.bottom.length; i++) {
      const g = sand.bottom[i];
      if (g.yOrder > drainP * 1.08 + 0.05) continue;
      const gx = cx + g.xNorm * (hgHalfW * 0.96);
      const gy = baseY - g.layer * maxMoundH;
      ctx.beginPath();
      ctx.arc(gx, gy, g.r * (unit / 80), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Curved S-Bulb Artistic Single-Line Hourglass (matching hd_hourglass.png open hairline style!)
  if (layers.trimPathLines && drawGlassP > 0.01) {
    ctx.strokeStyle = MIN_COLORS.ink;
    ctx.lineWidth = Math.max(1.2, unit * 0.018);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawTrimmedPolyline = (pts: [number, number][], progress: number) => {
      if (pts.length < 2 || progress <= 0.002) return;
      const segLens: number[] = [];
      let total = 0;
      for (let i = 1; i < pts.length; i++) {
        const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        segLens.push(d);
        total += d;
      }
      let target = total * clamp(progress, 0, 1);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 0; i < segLens.length; i++) {
        if (target >= segLens[i]) {
          ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
          target -= segLens[i];
        } else {
          const f = target / (segLens[i] + 1e-6);
          ctx.lineTo(
            lerp(pts[i][0], pts[i + 1][0], f),
            lerp(pts[i][1], pts[i + 1][1], f)
          );
          break;
        }
      }
      ctx.stroke();
    };

    // Sample smooth S-bulb right wall + partial top cap (exact silhouette from hd_hourglass.png!)
    const rightCurve: [number, number][] = [];
    // Partial top horizontal cap (from x = cx + 0.35*hgHalfW to right corner)
    rightCurve.push([cx + hgHalfW * 0.25, cy - hgHalfH]);
    rightCurve.push([cx + hgHalfW, cy - hgHalfH]);
    // Upper-right curved wall descending into waist
    for (let i = 1; i <= 20; i++) {
      const s = 1 - i / 20;
      rightCurve.push([cx + bulbHalfW(s), cy - s * hgHalfH]);
    }
    // Lower-right curved wall flaring gracefully (stops artistically ~75% down like hd_hourglass.png!)
    for (let i = 1; i <= 15; i++) {
      const s = (i / 20) * 0.85;
      rightCurve.push([cx + bulbHalfW(s), cy + s * hgHalfH]);
    }

    // Left wall + full flat bottom cap
    const leftCurve: [number, number][] = [];
    // Upper-left curved wall starting ~68% up descending into waist
    for (let i = 0; i <= 16; i++) {
      const s = 0.68 * (1 - i / 16);
      leftCurve.push([cx - bulbHalfW(s), cy - s * hgHalfH]);
    }
    // Lower-left curved wall descending to bottom-left corner
    for (let i = 1; i <= 20; i++) {
      const s = i / 20;
      leftCurve.push([cx - bulbHalfW(s), cy + s * hgHalfH]);
    }
    // Full crisp bottom base cap across to bottom-right
    leftCurve.push([cx + hgHalfW, cy + hgHalfH]);

    drawTrimmedPolyline(rightCurve, drawGlassP);
    drawTrimmedPolyline(leftCurve, drawGlassP);
  }

  // 3. Large Two-Tone Flanking Captions: "Save your time" (#3F3E4D) | "and your money" (#6B6B72)
  const leftReveal = clamp(invLerp(40.62, 41.28, t), 0, 1);
  const rightReveal = clamp(invLerp(41.15, 41.82, t), 0, 1);
  const fSize = unit * 0.66;

  drawSoftRevealText(
    ctx,
    'Save your time',
    cx - hgHalfW * 0.56,
    cy - unit * 0.08,
    fSize,
    {
      color: MIN_COLORS.ink,
      weight: 400,
      align: 'right',
      reveal: leftReveal,
      alpha: fadeOut,
      useSoftMask: layers.typographicMasks,
    }
  );

  drawSoftRevealText(
    ctx,
    'and your money',
    cx + hgHalfW * 0.56,
    cy - unit * 0.08,
    fSize,
    {
      color: MIN_COLORS.textMuted,
      weight: 400,
      align: 'left',
      reveal: rightReveal,
      alpha: fadeOut,
      useSoftMask: layers.typographicMasks,
    }
  );

  ctx.restore();
}

/* ============================================================================
 * ACT 12 (43.90s – 49.316s): Huge Two-Tone Minimalist Typographic CTA (hd_cta.png!)
 * Forensic fixes:
 * - Huge crisp 0.75u Quicksand 400 typography
 * - Line 2 splits cleanly into dark "Exclusively " (#3F3E4D) + muted "on fiverr" (#6B6B72)
 * ============================================================================ */
function renderAct12TypographicCta(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  unit: number,
  t: number,
  layers: MinimalLayerFlags,
  copy: MinimalCustomCopy
): void {
  const line1Reveal = clamp(invLerp(43.94, 45.05, t), 0, 1);
  const line2Reveal = clamp(invLerp(44.32, 45.32, t), 0, 1);
  const tailFade = 1 - clamp(invLerp(48.55, 49.28, t), 0, 1);

  const fSize = unit * 0.75;
  const line1 = copy.ctaLine1 || 'Order this gig for professional projects';
  const line2 = copy.ctaLine2 || `Exclusively on ${copy.brandWord || 'fiverr'}`;
  const firstSpace = line2.indexOf(' ');

  drawSoftRevealText(ctx, line1, cx, cy - fSize * 0.64, fSize, {
    color: MIN_COLORS.ink,
    weight: 400,
    reveal: line1Reveal,
    alpha: tailFade,
    useSoftMask: layers.typographicMasks,
  });

  drawSoftRevealText(ctx, line2, cx, cy + fSize * 0.68, fSize, {
    color: MIN_COLORS.ink,
    secondaryColor: MIN_COLORS.textMuted,
    splitAfterIndex: firstSpace > 0 ? firstSpace + 1 : undefined,
    weight: 400,
    reveal: line2Reveal,
    alpha: tailFade,
    useSoftMask: layers.typographicMasks,
  });
}
