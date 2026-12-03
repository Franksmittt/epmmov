import { AspectMode, clamp, invLerp, lerp } from './timeline';
import {
  AUTO_DURATION,
  AUTO_PALETTE,
  AutoCustomCopy,
  AutoLayerFlags,
} from './autoTimeline';
import {
  autoEase,
  autoInOut,
  AutoPlateId,
  drawAutoPlate,
  drawAutoStoreLogo,
  drawMatteEarbud,
  drawRedHeelSneaker,
} from './autoPlates';
import {
  drawBentoTile,
  drawTrackedText,
  FONT_DISPLAY,
  FONT_MONO,
  roundedRectPath,
} from './skyMotionSystem';

/**
 * AutoStore — "Moving things forward." (37.333s @ 60fps)
 * Frame-accurate 8-Act procedural recreation faithfully implementing:
 * - Conveyor-belt rounded card rail & full-bleed crimson flow expand
 * - Automated fulfillment cuts (conveyor, vast R5 grid, rooftop skyline)
 * - Dark spatial glass telemetry wall (live 38.72%->38.83% & uptime graph)
 * - Inline type-splitting 3-card insertion ("We're [3 cards] reimagining")
 * - Word-to-10-bar crimson spectrum accordion morph
 * - 6-module AutoStore Identity Bento Grid ("Think Big." & Circular Std)
 * - Escalator billboard ("Scale up. Speed up.") & 3D matte earbuds ("Bigger & Bolder")
 * - Coral card pull-back into 5×5 oxblood maroon masonry & 6-dot logo finale
 */
export function renderAutoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: AutoLayerFlags,
  copy: AutoCustomCopy,
  aspect: AspectMode
): void {
  const t = ((timeSec % AUTO_DURATION) + AUTO_DURATION) % AUTO_DURATION;
  const fluid = layers.fluidCurves;

  ctx.save();
  // Match outer matte to active act's ambient background when previewing in 9:16
  ctx.fillStyle = getAmbientBg(t);
  ctx.fillRect(0, 0, width, height);

  const stageW = 1280;
  const stageH = 720;
  const stageScale =
    aspect === '9:16' ? width / stageW : Math.min(width / stageW, height / stageH);

  ctx.translate((width - stageW * stageScale) * 0.5, (height - stageH * stageScale) * 0.5);
  ctx.scale(stageScale, stageScale);
  ctx.beginPath();
  ctx.rect(0, 0, stageW, stageH);
  ctx.clip();

  if (t < 4.95) {
    renderAct01(ctx, stageW, stageH, t, layers, copy, fluid);
  } else if (t < 8.12) {
    renderAct02(ctx, stageW, stageH, t, layers, fluid);
  } else if (t < 14.35) {
    renderAct03(ctx, stageW, stageH, t, layers, fluid);
  } else if (t < 21.05) {
    renderAct04(ctx, stageW, stageH, t, layers, fluid);
  } else if (t < 23.62) {
    renderAct05(ctx, stageW, stageH, t, layers, copy, fluid);
  } else if (t < 27.0) {
    renderAct06(ctx, stageW, stageH, t, layers, copy, fluid);
  } else if (t < 32.1) {
    renderAct07(ctx, stageW, stageH, t, layers, fluid);
  } else {
    renderAct08(ctx, stageW, stageH, t, copy, fluid);
  }

  ctx.restore();
}

function getAmbientBg(t: number): string {
  if (t < 0.85) return AUTO_PALETTE.white;
  if (t < 2.9) return AUTO_PALETTE.warmSand;
  if (t < 4.95) return AUTO_PALETTE.red;
  if (t < 14.35) return AUTO_PALETTE.darkCanvas;
  if (t < 20.15) return AUTO_PALETTE.white;
  if (t < 23.62) return AUTO_PALETTE.warmSand;
  if (t < 27.0) return '#ECE8E4';
  if (t < 27.85) return AUTO_PALETTE.coral;
  if (t < 32.1) return AUTO_PALETTE.maroon;
  if (t < 33.9) return AUTO_PALETTE.endOffWhite;
  return AUTO_PALETTE.red;
}

// ============================================================================
// ACT 01 (0.00s – 4.95s): WHITE CARD -> CONVEYOR RAIL -> RED "FLOW" EXPAND
// ============================================================================
function renderAct01(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: AutoLayerFlags,
  copy: AutoCustomCopy,
  fluid: boolean
): void {
  // Phase 1 (0.00 – 0.85s): Crisp Pure White Opening ("We're" -> "We're bringing")
  if (t < 0.85) {
    ctx.fillStyle = AUTO_PALETTE.white;
    ctx.fillRect(0, 0, W, H);

    const parts = copy.openingPhrase.trim().split(/\s+/);
    const firstWord = parts[0] || "We're";
    const restWords = parts.slice(1).join(' ') || 'bringing';

    const bringIn = autoEase(invLerp(0.18, 0.45, t), fluid);
    const gapClose = autoEase(invLerp(0.22, 0.62, t), fluid);
    const extraGap = lerp(34, 0, gapClose);

    ctx.fillStyle = AUTO_PALETTE.ink;
    ctx.font = `600 54px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';

    if (t < 0.18) {
      drawTrackedText(ctx, firstWord, W * 0.5, H * 0.5, -0.03, 'center');
    } else {
      const w1 = ctx.measureText(firstWord).width * 0.97;
      const w2 = ctx.measureText(restWords).width * 0.97;
      const space = 16 + extraGap;
      const total = w1 + space + w2;
      const x0 = W * 0.5 - total * 0.5;
      drawTrackedText(ctx, firstWord, x0, H * 0.5, -0.03, 'left');
      ctx.save();
      ctx.globalAlpha = bringIn;
      drawTrackedText(ctx, restWords, x0 + w1 + space, H * 0.5, -0.03, 'left');
      ctx.restore();
    }
    return;
  }

  // Phase 2 (0.85 – 2.95s): Shrink onto Warm Sand (#F7F0EB) -> Horizontal Conveyor Rail -> Red Flow Expand!
  if (t < 2.95) {
    ctx.fillStyle = AUTO_PALETTE.warmSand;
    ctx.fillRect(0, 0, W, H);

    const shrinkP = autoInOut(invLerp(0.85, 1.25, t), fluid);
    const railSlide = layers.conveyorCards
      ? autoInOut(invLerp(1.15, 2.28, t), fluid)
      : 1;
    const redExpand = autoInOut(invLerp(2.55, 2.94, t), fluid);

    // Base card geometry on the conveyor belt
    const cardW = lerp(W, 740, shrinkP);
    const cardH = lerp(H, 440, shrinkP);
    const cardR = lerp(0, 22, shrinkP);
    const gap = 22;

    // Total conveyor travel brings Card #4 (the AutoStore Red "flow" card) dead center!
    const railCards: {
      w: number;
      h: number;
      kind: 'white' | 'plate' | 'red';
      plate?: AutoPlateId;
    }[] = [
      { w: cardW, h: cardH, kind: 'white' },
      { w: 460, h: 356, kind: 'plate', plate: 'robot-grid-close' },
      { w: 470, h: 356, kind: 'plate', plate: 'engineer-calibrating' },
      { w: 460, h: 356, kind: 'plate', plate: 'packing-boxes' },
      { w: 780, h: 468, kind: 'red' },
      { w: 460, h: 356, kind: 'plate', plate: 'robot-grid-close' },
    ];

    // Compute exact horizontal center of each card along the rail
    let cursorX = (W - cardW) * 0.5;
    const positions: number[] = [];
    for (let i = 0; i < railCards.length; i++) {
      positions.push(cursorX);
      cursorX += railCards[i].w + gap;
    }

    // Distance to center the red card (index 4) at W * 0.5
    const redCenterAt0 = positions[4] + railCards[4].w * 0.5;
    const travelDist = redCenterAt0 - W * 0.5;
    const railOffset = -travelDist * railSlide;

    // Draw non-red cards first so expanding red card smoothly rises above them
    for (let i = 0; i < railCards.length; i++) {
      const c = railCards[i];
      if (c.kind === 'red') continue;
      const cx = positions[i] + railOffset;
      const cy = (H - c.h) * 0.5;
      if (cx + c.w < -40 || cx > W + 40) continue;

      if (c.kind === 'white') {
        drawBentoTile(
          ctx,
          { x: cx, y: cy, w: c.w, h: c.h },
          AUTO_PALETTE.white,
          (g, r) => {
            g.fillStyle = AUTO_PALETTE.ink;
            const fs = lerp(54, 34, shrinkP);
            g.font = `600 ${fs}px ${FONT_DISPLAY}`;
            g.textBaseline = 'middle';
            drawTrackedText(g, copy.openingPhrase, r.x + r.w * 0.5, r.y + r.h * 0.5, -0.03, 'center');
          },
          cardR
        );
      } else if (c.plate) {
        drawBentoTile(
          ctx,
          { x: cx, y: cy, w: c.w, h: c.h },
          '#202024',
          (g, r) => {
            drawAutoPlate(g, r.x, r.y, r.w, r.h, c.plate!, t, layers.proceduralPlates, 1.03);
          },
          20
        );
      }
    }

    // Draw Hero Crimson Red Card ("flow") — expands smoothly to full 1280×720 at 2.55s–2.94s!
    const baseRedX = positions[4] + railOffset;
    const baseRedW = railCards[4].w;
    const baseRedH = railCards[4].h;
    const baseRedY = (H - baseRedH) * 0.5;

    const rx = lerp(baseRedX, 0, redExpand);
    const ry = lerp(baseRedY, 0, redExpand);
    const rw = lerp(baseRedW, W, redExpand);
    const rh = lerp(baseRedH, H, redExpand);
    const rr = lerp(22, 0, redExpand);

    drawBentoTile(
      ctx,
      { x: rx, y: ry, w: rw, h: rh },
      AUTO_PALETTE.red,
      (g, r) => {
        const fs = lerp(124, 44, redExpand);
        g.fillStyle = AUTO_PALETTE.white;
        g.font = `700 ${fs}px ${FONT_DISPLAY}`;
        g.textBaseline = 'middle';
        drawTrackedText(g, copy.heroWord, r.x + r.w * 0.5, r.y + r.h * 0.5, -0.04, 'center');
      },
      rr
    );
    return;
  }

  // Phase 3 (2.95 – 4.95s): Full-bleed AutoStore Red (#FD252E) Word-by-Word Kinetic Sentence
  ctx.fillStyle = AUTO_PALETTE.red;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = AUTO_PALETTE.white;
  ctx.font = `600 44px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';

  if (t < 3.92) {
    // 2.95s: "flow to order" -> 3.16s: "flow to order fulfillment" -> 3.72s: "to   fulfillment" dissolve!
    const lineWords = [copy.heroWord, 'to', 'order', 'fulfillment'];
    const showFlags = [
      t < 3.68,
      t >= 2.98,
      t >= 3.04 && t < 3.72,
      t >= 3.16,
    ];
    const fullStr = lineWords.join(' ');
    const fullW = ctx.measureText(fullStr).width;
    let curX = W * 0.5 - fullW * 0.5;
    for (let i = 0; i < lineWords.length; i++) {
      const ww = ctx.measureText(lineWords[i] + ' ').width;
      if (showFlags[i]) {
        drawTrackedText(ctx, lineWords[i], curX, H * 0.5, -0.025, 'left');
      }
      curX += ww;
    }
  } else {
    // 3.92 – 4.95s: "so that" -> drops "so" cleanly at 4.72s leaving "that"
    const words = ['so', 'that'];
    const fullW = ctx.measureText('so that').width;
    const x0 = W * 0.5 - fullW * 0.5;
    if (t < 4.72) {
      drawTrackedText(ctx, words[0], x0, H * 0.5, -0.025, 'left');
    }
    const w0 = ctx.measureText('so ').width;
    drawTrackedText(ctx, words[1], x0 + w0, H * 0.5, -0.025, 'left');
  }
}

// ============================================================================
// ACT 02 (4.95s – 8.12s): AUTOMATED WAREHOUSE TRIO ("supply can move...")
// ============================================================================
function renderAct02(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: AutoLayerFlags,
  fluid: boolean
): void {
  let plate: AutoPlateId = 'warehouse-conveyor';
  let text = 'supply can move';
  let segStart = 4.95;
  let segEnd = 6.08;

  if (t >= 6.08 && t < 7.18) {
    plate = 'warehouse-grid-wide';
    text = 'at the speed of';
    segStart = 6.08;
    segEnd = 7.18;
  } else if (t >= 7.18) {
    plate = 'rooftop-city';
    text = 'demand.';
    segStart = 7.18;
    segEnd = 8.12;
  }

  const localP = invLerp(segStart, segEnd, t);
  drawAutoPlate(ctx, 0, 0, W, H, plate, t, layers.proceduralPlates, lerp(1.0, 1.07, localP));

  // Subtle dark center contrast gradient so crisp white type reads effortlessly
  const scrim = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, W * 0.55);
  scrim.addColorStop(0, 'rgba(0,0,0,0.32)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.08)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Crisp centered white geometric type with subtle staggered dissolve right at segment end
  const fadeOut = t > segEnd - 0.16 && t < 7.18 ? 1 - autoEase(invLerp(segEnd - 0.16, segEnd, t), fluid) : 1;
  ctx.save();
  ctx.globalAlpha = fadeOut;
  ctx.fillStyle = AUTO_PALETTE.white;
  ctx.font = `600 48px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, text, W * 0.5, H * 0.5, -0.025, 'center');
  ctx.restore();
}

// ============================================================================
// ACT 03 (8.12s – 14.35s): FLOATING TELEMETRY WALL & ENGINEERING ZOOM
// ============================================================================
function renderAct03(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: AutoLayerFlags,
  fluid: boolean
): void {
  // Phase 1 (8.12 – 11.15s): Dark Spatial Telemetry Wall ("Empowered by our community")
  if (t < 11.15) {
    ctx.fillStyle = AUTO_PALETTE.darkCanvas;
    ctx.fillRect(0, 0, W, H);

    const pullP = autoEase(invLerp(8.12, 8.65, t), fluid);
    const zoomIntoCenter = autoInOut(invLerp(10.65, 11.15, t), fluid);
    const drift = (t - 8.12) * 18;

    // Surrounding Floating Parallax Cards (fade gently when center card punches in at 10.65s)
    const surroundAlpha = pullP * (1 - zoomIntoCenter);
    if (surroundAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = surroundAlpha;

      // 1. Frosted Glass Telemetry Card Top-Left ("Total task percentage 38.72% -> 38.83%")
      if (layers.telemetryGlass) {
        const tx = 44;
        const ty = 112 - drift * 0.55;
        const tw = 285;
        const th = 212;
        drawBentoTile(
          ctx,
          { x: tx, y: ty, w: tw, h: th },
          'rgba(48, 48, 54, 0.88)',
          (c, r) => {
            // Subtle glass inner sheen
            const sheen = c.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
            sheen.addColorStop(0, 'rgba(255,255,255,0.09)');
            sheen.addColorStop(1, 'rgba(255,255,255,0.02)');
            c.fillStyle = sheen;
            c.fillRect(r.x, r.y, r.w, r.h);

            c.fillStyle = 'rgba(255,255,255,0.65)';
            c.font = `500 13px ${FONT_DISPLAY}`;
            c.textAlign = 'left';
            c.fillText('Total task percentage', r.x + 22, r.y + 34);

            // Live ticking percentage 38.72% -> 38.83%
            const pct = lerp(38.72, 38.83, invLerp(8.12, 10.5, t)).toFixed(2);
            c.fillStyle = AUTO_PALETTE.white;
            c.font = `500 54px ${FONT_DISPLAY}`;
            drawTrackedText(c, `${pct}%`, r.x + 22, r.y + 154, -0.03, 'left');

            // Live red status dot next to percentage
            c.fillStyle = AUTO_PALETTE.red;
            c.beginPath();
            c.arc(r.x + 242, r.y + 154, 7.5, 0, Math.PI * 2);
            c.fill();
          },
          18
        );

        // 2. Frosted Glass Telemetry Card Bottom-Right ("System uptime" crimson area chart)
        const ux = 824;
        const uy = 505 - drift * 0.65;
        const uw = 290;
        const uh = 215;
        drawBentoTile(
          ctx,
          { x: ux, y: uy, w: uw, h: uh },
          'rgba(52, 46, 48, 0.88)',
          (c, r) => {
            c.fillStyle = 'rgba(255,255,255,0.72)';
            c.font = `500 13px ${FONT_DISPLAY}`;
            c.textAlign = 'left';
            c.fillText('System uptime', r.x + 20, r.y + 30);

            // Stepped red telemetry area chart matching reference frame 0:09.0!
            const gGrad = c.createLinearGradient(0, r.y + 60, 0, r.y + r.h);
            gGrad.addColorStop(0, 'rgba(253, 37, 46, 0.55)');
            gGrad.addColorStop(1, 'rgba(253, 37, 46, 0.04)');
            c.fillStyle = gGrad;
            c.beginPath();
            c.moveTo(r.x, r.y + r.h);
            c.lineTo(r.x, r.y + 84);
            c.lineTo(r.x + 95, r.y + 84);
            c.lineTo(r.x + 115, r.y + 112);
            c.lineTo(r.x + 168, r.y + 112);
            c.lineTo(r.x + 195, r.y + 148);
            c.lineTo(r.x + r.w, r.y + 148);
            c.lineTo(r.x + r.w, r.y + r.h);
            c.closePath();
            c.fill();

            c.strokeStyle = AUTO_PALETTE.red;
            c.lineWidth = 2.5;
            c.beginPath();
            c.moveTo(r.x, r.y + 84);
            c.lineTo(r.x + 95, r.y + 84);
            c.lineTo(r.x + 115, r.y + 112);
            c.lineTo(r.x + 168, r.y + 112);
            c.lineTo(r.x + 195, r.y + 148);
            c.lineTo(r.x + r.w, r.y + 148);
            c.stroke();
          },
          18
        );
      }

      // 3. Surrounding Rounded Community / Robotics Cards drifting subtly upward
      const floatCards: { x: number; y: number; w: number; h: number; plate: AutoPlateId; spd: number }[] = [
        { x: 350, y: -35, w: 280, h: 155, plate: 'robot-grid-close', spd: 0.4 },
        { x: 824, y: 118, w: 295, h: 185, plate: 'circuit-hands', spd: 0.65 },
        { x: 1095, y: 385, w: 230, h: 155, plate: 'robot-dark-led', spd: 0.55 },
        { x: 300, y: 505, w: 305, h: 190, plate: 'van-delivery', spd: 0.5 },
        { x: -30, y: 390, w: 255, h: 195, plate: 'portrait-smile', spd: 0.45 },
      ];
      for (const fc of floatCards) {
        drawBentoTile(
          ctx,
          { x: fc.x, y: fc.y - drift * fc.spd, w: fc.w, h: fc.h },
          '#26262A',
          (c, r) => {
            drawAutoPlate(c, r.x, r.y, r.w, r.h, fc.plate, t, layers.proceduralPlates, 1.04);
          },
          16
        );
      }

      ctx.restore();
    }

    // Center Hero Card: shrinks from full-bleed rooftop (8.12–8.65s), switches to engineer at 9.85s,
    // then punches smoothly back to FULL 1280×720 at 10.65–11.15s!
    const cw = lerp(lerp(W, 475, pullP), W, zoomIntoCenter);
    const ch = lerp(lerp(H, 275, pullP), H, zoomIntoCenter);
    const cr = lerp(lerp(0, 18, pullP), 0, zoomIntoCenter);
    const cx = (W - cw) * 0.5;
    const cy = (H - ch) * 0.5;
    const centerPlate: AutoPlateId = t < 9.85 ? 'rooftop-city' : 'engineer-calibrating';

    drawBentoTile(
      ctx,
      { x: cx, y: cy, w: cw, h: ch },
      '#222226',
      (c, r) => {
        drawAutoPlate(c, r.x, r.y, r.w, r.h, centerPlate, t, layers.proceduralPlates, 1.04);
      },
      cr
    );

    // Bold White Overlay Headline ("Empowered by our community")
    const titleAlpha = (1 - zoomIntoCenter);
    if (titleAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = titleAlpha;
      ctx.fillStyle = AUTO_PALETTE.white;
      ctx.font = `700 46px ${FONT_DISPLAY}`;
      ctx.textBaseline = 'middle';
      const label = t < 8.42 ? 'Empowered by' : 'Empowered by our community';
      drawTrackedText(ctx, label, W * 0.5, H * 0.5, -0.03, 'center');
      ctx.restore();
    }
    return;
  }

  // Phase 2 (11.15 – 14.35s): Full-bleed Engineering ("fostering an ecosystem of innovation")
  const plate: AutoPlateId = t < 12.95 ? 'engineer-calibrating' : 'belt-closeup';
  const zoom = lerp(1.0, 1.08, invLerp(11.15, 14.35, t));
  drawAutoPlate(ctx, 0, 0, W, H, plate, t, layers.proceduralPlates, zoom);

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = AUTO_PALETTE.white;
  ctx.font = `600 44px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  const phrase = t < 11.2 ? 'fostering an ecosystem of' : 'fostering an ecosystem of innovation';
  drawTrackedText(ctx, phrase, W * 0.5, H * 0.5, -0.028, 'center');
}

// ============================================================================
// ACT 04 (14.35s – 21.05s): INLINE TYPE-SPLIT CARDS & 10-BAR SPECTRUM MORPH
// ============================================================================
function renderAct04(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: AutoLayerFlags,
  fluid: boolean
): void {
  ctx.fillStyle = AUTO_PALETTE.white;
  ctx.fillRect(0, 0, W, H);

  // Part A (14.35 – 17.55s): "We're" -> "We're reimagining" -> 3 Cards Bloom INSIDE THE GAP!
  if (t < 17.55) {
    const showSecond = t >= 14.9;
    // Exact 3-stage inline card expansion verified from burst_split.jpg!
    const pCenter = autoEase(invLerp(15.8, 16.28, t), fluid);
    const pLeft = autoEase(invLerp(16.05, 16.48, t), fluid);
    const pRight = autoEase(invLerp(16.2, 16.62, t), fluid);
    const collapse = autoEase(invLerp(17.3, 17.54, t), fluid);
    const k = 1 - collapse;

    const cW = 225 * pCenter * k;
    const cH = 410 * pCenter * k;
    const lW = 192 * pLeft * k;
    const lH = 192 * pLeft * k;
    const rW = 192 * pRight * k;
    const rH = 192 * pRight * k;

    const gapInner = 20 * pCenter * k;
    const totalCardsW =
      (lW > 1 ? lW + gapInner : 0) +
      cW +
      (rW > 1 ? rW + gapInner : 0);

    ctx.fillStyle = AUTO_PALETTE.ink;
    ctx.font = `600 42px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';

    if (!showSecond) {
      drawTrackedText(ctx, "We're", W * 0.5, H * 0.5, -0.03, 'center');
      return;
    }

    const wLeft = ctx.measureText("We're").width;
    const wRight = ctx.measureText('reimagining').width;
    const textGap = totalCardsW > 2 ? totalCardsW + 36 : 14;
    const fullW = wLeft + textGap + wRight;
    const startX = W * 0.5 - fullW * 0.5;

    // Words physically pushed apart by the expanding inline cards!
    drawTrackedText(ctx, "We're", startX, H * 0.5, -0.03, 'left');
    drawTrackedText(ctx, 'reimagining', startX + wLeft + textGap, H * 0.5, -0.03, 'left');

    // Draw the 3 blooming inline cards right in the center gap!
    if (totalCardsW > 2) {
      let curX = startX + wLeft + 18;
      if (lW > 2) {
        drawBentoTile(
          ctx,
          { x: curX, y: H * 0.5 - lH * 0.5, w: lW, h: lH },
          '#DCDAD7',
          (c, r) => drawAutoPlate(c, r.x, r.y, r.w, r.h, 'laptop-red', t, layers.proceduralPlates, 1.03),
          14 * pLeft
        );
        curX += lW + gapInner;
      }
      if (cW > 2) {
        drawBentoTile(
          ctx,
          { x: curX, y: H * 0.5 - cH * 0.5, w: cW, h: cH },
          '#E2DDD6',
          (c, r) => drawAutoPlate(c, r.x, r.y, r.w, r.h, 'packing-boxes', t, layers.proceduralPlates, 1.03),
          16 * pCenter
        );
        curX += cW + gapInner;
      }
      if (rW > 2) {
        drawBentoTile(
          ctx,
          { x: curX, y: H * 0.5 - rH * 0.5, w: rW, h: rH },
          '#DCDAD7',
          (c, r) => drawAutoPlate(c, r.x, r.y, r.w, r.h, 'robot-dark-led', t, layers.proceduralPlates, 1.03),
          14 * pRight
        );
      }
    }
    return;
  }

  // Part B (17.55 – 21.05s): "Our visual expression" -> 10-BAR CRIMSON SPECTRUM ACCORDION MORPH!
  if (t < 19.05) {
    ctx.fillStyle = AUTO_PALETTE.ink;
    ctx.font = `600 40px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    const gapClose = autoEase(invLerp(17.65, 18.15, t), fluid);
    const wOur = ctx.measureText('Our').width;
    const wRest = ctx.measureText('visual expression').width;
    const sp = lerp(32, 12, gapClose);
    const x0 = W * 0.5 - (wOur + sp + wRest) * 0.5;
    drawTrackedText(ctx, 'Our', x0, H * 0.5, -0.028, 'left');
    drawTrackedText(ctx, 'visual expression', x0 + wOur + sp, H * 0.5, -0.028, 'left');
    return;
  }

  // 19.05 – 21.05s: Exact 10-stripe radial accordion expansion verified from burst_ramp.jpg!
  const ramp = AUTO_PALETTE.ramp10;
  const expandFull = autoInOut(invLerp(19.12, 20.18, t), fluid);
  const zoomRed = autoInOut(invLerp(20.52, 21.05, t), fluid);

  // Brief flash of "Our [coral pill] expression" at 19.05–19.22s before bars cover text
  if (t < 19.28) {
    ctx.fillStyle = AUTO_PALETTE.ink;
    ctx.font = `600 40px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, 'Our', W * 0.5 - 125, H * 0.5, -0.028, 'right');
    drawTrackedText(ctx, 'expression', W * 0.5 + 95, H * 0.5, -0.028, 'left');
  }

  if (!layers.spectrumMorph) {
    ctx.fillStyle = AUTO_PALETTE.red;
    ctx.fillRect(0, 0, W, H);
    return;
  }

  // 10 stripes radiating outward from center index 4.5 (coral/red) -> filling full 1280×720!
  ctx.save();
  // Smooth zoom into coral/red stripes right at 20.52–21.05s before Bento Grid snaps in!
  if (zoomRed > 0.005) {
    const s = lerp(1.0, 2.5, zoomRed);
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(s, s);
    ctx.translate(-W * 0.44, -H * 0.5);
  }

  const barCount = ramp.length;
  const targetBarW = W / barCount + 1.5;

  for (let i = 0; i < barCount; i++) {
    const distFromCenter = Math.abs(i - 4.5); // 0.5 (innermost) .. 4.5 (outermost)
    const barStart = 19.05 + distFromCenter * 0.14;
    const barGrow = autoEase(invLerp(barStart, barStart + 0.42, t), fluid);
    if (barGrow <= 0.005) continue;

    const finalX = i * (W / barCount);
    const barW = lerp(74, targetBarW, expandFull);
    const bx = lerp(W * 0.5 + (i - 4.5) * 76 - barW * 0.5, finalX, expandFull);
    const bh = lerp(74, H + 8, barGrow);
    const by = (H - bh) * 0.5;
    const br = lerp(14, 0, expandFull);

    ctx.fillStyle = ramp[i];
    roundedRectPath(ctx, bx, by, barW, bh, br);
    ctx.fill();
  }

  ctx.restore();
}

// ============================================================================
// ACT 05 (21.05s – 23.62s): AUTOSTORE 6-MODULE IDENTITY BENTO GRID
// ============================================================================
function renderAct05(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: AutoLayerFlags,
  copy: AutoCustomCopy,
  fluid: boolean
): void {
  ctx.fillStyle = AUTO_PALETTE.warmSand;
  ctx.fillRect(0, 0, W, H);

  const settle = autoEase(invLerp(21.05, 21.55, t), fluid);
  const pad = 18;
  const g = 16;
  const colW = (W - pad * 2 - g * 2) / 3;
  const topH = 224;
  const botY = pad + topH + g;
  const botH = H - botY - pad;
  const radius = 18;

  ctx.save();
  const s = lerp(1.08, 1.0, settle);
  ctx.translate(W * 0.5, H * 0.5);
  ctx.scale(s, s);
  ctx.translate(-W * 0.5, -H * 0.5);

  // 1. Top-Left: Pure White AutoStore Logo Tile
  drawBentoTile(
    ctx,
    { x: pad, y: pad, w: colW, h: topH },
    AUTO_PALETTE.white,
    (c, r) => {
      drawAutoStoreLogo(
        c,
        r.x + r.w * 0.5,
        r.y + r.h * 0.5,
        1.15,
        copy.brandName,
        AUTO_PALETTE.ink,
        AUTO_PALETTE.red,
        autoEase(invLerp(21.05, 21.65, t), fluid)
      );
    },
    radius
  );

  // 2. Top-Center: Live Breathing 10-Step Crimson Spectrum Tile
  drawBentoTile(
    ctx,
    { x: pad + colW + g, y: pad, w: colW, h: topH },
    AUTO_PALETTE.white,
    (c, r) => {
      const ramp = AUTO_PALETTE.ramp10;
      const expandP = autoEase(invLerp(21.1, 22.15, t), fluid);
      // Starts as 4 bold red stripes (frame 21.25s) and smoothly subdivides into all 10 steps!
      const sw = r.w / ramp.length;
      for (let i = 0; i < ramp.length; i++) {
        c.fillStyle = ramp[i];
        const x = r.x + lerp(r.w * 0.12 + i * (r.w * 0.088), i * sw, expandP);
        c.fillRect(x, r.y, sw + 2, r.h);
      }
    },
    radius
  );

  // 3. Top-Right: Overhead Isometric AutoStore Robot Cube Grid
  drawBentoTile(
    ctx,
    { x: pad + (colW + g) * 2, y: pad, w: colW, h: topH },
    '#141417',
    (c, r) => {
      drawAutoPlate(c, r.x, r.y, r.w, r.h, 'robot-grid-overhead', t, layers.proceduralPlates, 1.03);
    },
    radius
  );

  // 4. Bottom-Left: Warm Editorial Portrait
  drawBentoTile(
    ctx,
    { x: pad, y: botY, w: colW, h: botH },
    '#231C1B',
    (c, r) => {
      drawAutoPlate(c, r.x, r.y, r.w, r.h, 'portrait-smile', t, layers.proceduralPlates, 1.03);
    },
    radius
  );

  // 5a. Bottom-Center Upper: Hands Holding Tablet UI
  const midUpperH = (botH - g) * 0.5;
  drawBentoTile(
    ctx,
    { x: pad + colW + g, y: botY, w: colW, h: midUpperH },
    '#CFC8C2',
    (c, r) => {
      drawAutoPlate(c, r.x, r.y, r.w, r.h, 'tablet-hands', t, layers.proceduralPlates, 1.02);
    },
    radius
  );

  // 5b. Bottom-Center Lower: Circular Std / Book / Bold / AaBbCc / 1234 Specimen Tile
  drawBentoTile(
    ctx,
    { x: pad + colW + g, y: botY + midUpperH + g, w: colW, h: botH - midUpperH - g },
    AUTO_PALETTE.typeGrey,
    (c, r) => {
      c.fillStyle = AUTO_PALETTE.ink;
      c.font = `500 16px ${FONT_DISPLAY}`;
      c.textAlign = 'left';
      c.fillText('Circular', r.x + 22, r.y + 34);
      c.fillText('Std', r.x + 22, r.y + 52);

      c.fillText('Book', r.x + 114, r.y + 34);
      c.font = `700 16px ${FONT_DISPLAY}`;
      c.fillText('Bold', r.x + 114, r.y + 52);

      c.font = `600 66px ${FONT_DISPLAY}`;
      drawTrackedText(c, 'AaBbCc', r.x + 20, r.y + 132, -0.035, 'left');
      c.fillStyle = 'rgba(14,14,16,0.45)';
      c.font = `700 54px ${FONT_DISPLAY}`;
      drawTrackedText(c, '1234', r.x + 22, r.y + 186, -0.025, 'left');
    },
    radius
  );

  // 6. Bottom-Right: Deep Oxblood Maroon (#310000) "Think Big." Hero Tile
  drawBentoTile(
    ctx,
    { x: pad + (colW + g) * 2, y: botY, w: colW, h: botH },
    AUTO_PALETTE.maroon,
    (c, r) => {
      const words = copy.bentoHeadline.trim().split(/\s+/);
      const line1 = words[0] || 'Think';
      const line2 = words.slice(1).join(' ') || 'Big.';

      const p1 = autoEase(invLerp(21.15, 21.55, t), fluid);
      const p2 = autoEase(invLerp(21.45, 21.85, t), fluid);

      c.fillStyle = AUTO_PALETTE.red;
      c.font = `700 94px ${FONT_DISPLAY}`;
      c.textBaseline = 'top';
      if (p1 > 0.01) {
        c.save();
        c.globalAlpha = p1;
        drawTrackedText(c, line1, r.x + 24, r.y + 26 + (1 - p1) * 18, -0.04, 'left');
        c.restore();
      }
      if (p2 > 0.01) {
        c.save();
        c.globalAlpha = p2;
        drawTrackedText(c, line2, r.x + 24, r.y + 114 + (1 - p2) * 18, -0.04, 'left');
        c.restore();
      }

      // Bottom-left crimson dot + "Read more"
      c.fillStyle = AUTO_PALETTE.red;
      c.beginPath();
      c.arc(r.x + 28, r.y + r.h - 28, 5.5, 0, Math.PI * 2);
      c.fill();
      c.font = `500 15px ${FONT_DISPLAY}`;
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      c.fillText('Read more', r.x + 42, r.y + r.h - 28);
    },
    radius
  );

  ctx.restore();
}

// ============================================================================
// ACT 06 (23.62s – 27.00s): ESCALATOR BILLBOARD & "BIGGER & BOLDER" 3D EARBUDS
// ============================================================================
function renderAct06(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: AutoLayerFlags,
  copy: AutoCustomCopy,
  fluid: boolean
): void {
  // Phase 1 (23.62 – 25.00s): Modern Architectural Escalator Billboard ("Scale up. Speed up.")
  if (t < 25.0) {
    // Sleek warm-grey brushed-metal concourse ceiling & wall
    const wall = ctx.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, '#44413F');
    wall.addColorStop(0.2, '#6A6562');
    wall.addColorStop(0.84, '#56514F');
    wall.addColorStop(1, '#1C1B1C');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, H);

    // Subtle recessed ceiling spotlights
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(W * (0.14 + i * 0.24), 22, 54, 8);
    }

    // Large backlit crisp white digital billboard frame
    const bx = 92;
    const by = 148;
    const bw = W - 184;
    const bh = 412;
    ctx.fillStyle = '#0F0F12';
    ctx.fillRect(bx - 10, by - 10, bw + 20, bh + 20);

    drawBentoTile(
      ctx,
      { x: bx, y: by, w: bw, h: bh },
      AUTO_PALETTE.white,
      (c, r) => {
        const line2P = autoEase(invLerp(23.82, 24.15, t), fluid);
        const prodP = autoEase(invLerp(23.75, 24.45, t), fluid);

        // Left Bold Typography: "Scale up." / "Speed up."
        c.fillStyle = AUTO_PALETTE.ink;
        c.font = `700 66px ${FONT_DISPLAY}`;
        c.textBaseline = 'top';
        drawTrackedText(c, copy.billboardLine1, r.x + 28, r.y + 34, -0.04, 'left');
        if (line2P > 0.01) {
          c.save();
          c.globalAlpha = line2P;
          drawTrackedText(c, copy.billboardLine2, r.x + 28, r.y + 102 + (1 - line2P) * 14, -0.04, 'left');
          c.restore();
        }

        // Bottom-left AutoStore lockup
        drawAutoStoreLogo(c, r.x + 104, r.y + r.h - 38, 0.7, copy.brandName, AUTO_PALETTE.ink, AUTO_PALETTE.red, 1);

        // Right Coral-backed Sneaker Card + Sculptural Matte Earbuds
        if (layers.productObjects) {
          const cardX = r.x + r.w - 320 + (1 - prodP) * 80;
          const cardY = r.y + 18;
          const cardW = 300;
          const cardH = r.h - 36;
          drawBentoTile(
            c,
            { x: cardX, y: cardY, w: cardW, h: cardH },
            '#FF9FA2',
            (sc, sr) => {
              drawRedHeelSneaker(sc, sr.x, sr.y, sr.w, sr.h);
            },
            18
          );

          // Matte-black earbuds gliding gracefully beside the sneaker card
          const earDrift = (t - 23.62) * 0.25;
          drawMatteEarbud(c, r.x + r.w * 0.56, r.y + 125, 0.92, -0.35 + earDrift * 0.3, false);
          drawMatteEarbud(c, r.x + r.w * 0.65, r.y + 150, 0.88, 0.42 - earDrift * 0.25, true);
        }
      },
      0
    );

    // Foreground diagonal escalator stainless-steel handrail & glass balustrade
    ctx.fillStyle = '#18181A';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.87);
    ctx.lineTo(W, H * 0.78);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.87);
    ctx.lineTo(W, H * 0.78);
    ctx.stroke();
    return;
  }

  // Phase 2 (25.00 – 27.00s): Full-Bleed "Bigger & Bolder" with Sculptural 3D Matte Earbuds!
  ctx.fillStyle = '#ECE8E4';
  ctx.fillRect(0, 0, W, H);

  const localT = t - 25.0;
  const line2P = autoEase(invLerp(25.14, 25.42, t), fluid);
  const floatP = invLerp(25.0, 27.0, t);

  // Oversized Black "Bigger" + Vivid AutoStore Red "& Bolder"
  ctx.fillStyle = AUTO_PALETTE.ink;
  ctx.font = `700 228px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, 'Bigger', 48, H * 0.31, -0.055, 'left');

  if (line2P > 0.01) {
    ctx.save();
    ctx.globalAlpha = line2P;
    ctx.fillStyle = AUTO_PALETTE.red;
    drawTrackedText(ctx, '& Bolder', 44, H * 0.71 + (1 - line2P) * 32, -0.055, 'left');
    ctx.restore();
  }

  // Sculptural Matte-Black 3D Earbuds floating & orbiting gracefully across the right side!
  if (layers.productObjects) {
    const e1x = lerp(965, 860, floatP);
    const e1y = lerp(310, 250, floatP) + Math.sin(localT * 2.2) * 14;
    const e2x = lerp(1090, 1045, floatP);
    const e2y = lerp(475, 420, floatP) + Math.cos(localT * 1.9) * 14;

    drawMatteEarbud(ctx, e1x, e1y, 2.15, lerp(-0.38, -0.22, floatP), false);
    drawMatteEarbud(ctx, e2x, e2y, 2.08, lerp(0.55, 0.35, floatP), true);
  }
}

// ============================================================================
// ACT 07 (27.00s – 32.10s): CORAL CARD PULL-BACK INTO DEEP MAROON 5×5 MASONRY
// ============================================================================
function renderAct07(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: AutoLayerFlags,
  fluid: boolean
): void {
  // Deep oxblood maroon canvas behind the expanding 5×5 universe
  ctx.fillStyle = AUTO_PALETTE.maroon;
  ctx.fillRect(0, 0, W, H);

  // Smooth exponential pull-back from full-bleed Coral Card -> 5×5 Masonry Wall!
  const zoomP = autoInOut(invLerp(27.78, 31.85, t), fluid);
  const worldScale = lerp(1.0, 0.275, zoomP);

  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.scale(worldScale, worldScale);
  ctx.translate(-W * 0.5, -H * 0.5);

  const cardW = W;
  const cardH = H;
  const gapX = 115;
  const gapY = 105;

  const masonryPlates: AutoPlateId[] = [
    'portrait-smile',
    'packing-boxes',
    'robot-grid-overhead',
    'lifestyle-red',
    'retail-shelf',
    'van-delivery',
    'tablet-hands',
    'robot-grid-close',
    'circuit-hands',
    'engineer-calibrating',
    'laptop-red',
    'robot-dark-led',
  ];

  // Draw surrounding 5×5 cards once pull-back begins
  if (zoomP > 0.01) {
    for (let col = -2; col <= 2; col++) {
      // Alternating opposing vertical column conveyor flow!
      const colFlow = col === 0 ? 0 : (col % 2 === 0 ? 1 : -1) * (t - 27.78) * 145;
      for (let row = -2; row <= 2; row++) {
        if (col === 0 && row === 0) continue;
        const tx = col * (cardW + gapX);
        const ty = row * (cardH + gapY) + colFlow;
        const pIdx = Math.abs(col * 5 + row * 3 + 12) % masonryPlates.length;

        drawBentoTile(
          ctx,
          { x: tx, y: ty, w: cardW, h: cardH },
          '#231515',
          (c, r) => {
            drawAutoPlate(c, r.x, r.y, r.w, r.h, masonryPlates[pIdx], t, layers.proceduralPlates, 1.04);
          },
          48
        );
      }
    }
  }

  // Center Hero Coral Card ("Reimagining / fulfillment from / top to bottom.")
  const centerR = lerp(0, 52, clamp(zoomP * 4, 0, 1));
  drawBentoTile(
    ctx,
    { x: 0, y: 0, w: cardW, h: cardH },
    AUTO_PALETTE.coral,
    (c, r) => {
      const l1 = autoEase(invLerp(27.0, 27.18, t), fluid);
      const l2 = autoEase(invLerp(27.14, 27.32, t), fluid);
      const l3 = autoEase(invLerp(27.28, 27.46, t), fluid);

      c.fillStyle = AUTO_PALETTE.maroon;
      c.font = `700 108px ${FONT_DISPLAY}`;
      c.textBaseline = 'top';
      const tx = r.x + 86;
      if (l1 > 0.01) drawTrackedText(c, 'Reimagining', tx, r.y + 115, -0.04, 'left');
      if (l2 > 0.01) drawTrackedText(c, 'fulfillment from', tx, r.y + 230, -0.04, 'left');
      if (l3 > 0.01) drawTrackedText(c, 'top to bottom.', tx, r.y + 345, -0.04, 'left');
    },
    centerR
  );

  ctx.restore();
}

// ============================================================================
// ACT 08 (32.10s – 37.333s): AUTOSTORE 6-DOT LOGO & CRIMSON FINALE
// ============================================================================
function renderAct08(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  copy: AutoCustomCopy,
  fluid: boolean
): void {
  // Phase 1 (32.10 – 33.90s): Warm Off-White (#F4EFEA) with 6-Dot Robot-Step Logo Assembly
  if (t < 33.9) {
    ctx.fillStyle = AUTO_PALETTE.endOffWhite;
    ctx.fillRect(0, 0, W, H);

    const danceP = autoEase(invLerp(32.12, 32.85, t), fluid);
    // Right at 33.65–33.90s, subtle anticipation pulse before the crimson flash!
    const preFlash = invLerp(33.65, 33.9, t);
    const scale = lerp(1.22, 1.15, preFlash);

    drawAutoStoreLogo(
      ctx,
      W * 0.5,
      H * 0.5,
      scale,
      copy.brandName,
      AUTO_PALETTE.ink,
      AUTO_PALETTE.red,
      danceP,
      true
    );
    return;
  }

  // Phase 2 (33.90 – 37.333s): Vivid AutoStore Red (#FD252E) Word-by-Word Sign-Off!
  ctx.fillStyle = AUTO_PALETTE.red;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = AUTO_PALETTE.white;
  ctx.font = `600 44px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';

  const cleanLine = copy.finaleLine.trim() || 'Moving things forward.';
  const hasDot = cleanLine.endsWith('.');
  const body = hasDot ? cleanLine.slice(0, -1) : cleanLine;
  const words = body.split(/\s+/);
  const fullW = ctx.measureText(cleanLine).width;
  const startX = W * 0.5 - fullW * 0.5;

  // Exact micro-choreography verified from burst_logo.jpg:
  // 33.90s: single period "." sits at the final period coordinate!
  // 34.00s: Word 1 ("Moving") appears
  // 34.10s: Word 2 ("things") appears
  // 34.20s: Word 3+ ("forward") locks into the period!
  const visibleCount =
    t < 34.0 ? 0 : t < 34.1 ? 1 : t < 34.2 ? 2 : words.length;

  let curX = startX;
  for (let i = 0; i < words.length; i++) {
    const ww = ctx.measureText(words[i] + (i < words.length - 1 ? ' ' : '')).width;
    if (i < visibleCount) {
      drawTrackedText(ctx, words[i], curX, H * 0.5, -0.025, 'left');
    }
    curX += ww;
  }

  // Always show the trailing white dot (carried seamlessly from the AutoStore 6-dot logo!)
  if (hasDot) {
    drawTrackedText(ctx, '.', curX - 2, H * 0.5, 0, 'left');
  }
}
