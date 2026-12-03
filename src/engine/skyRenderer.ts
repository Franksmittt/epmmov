import { AspectMode, clamp, invLerp, lerp } from './timeline';
import {
  SKY_DURATION,
  SKY_PALETTE,
  SKY_SECONDARY_SWATCHES,
  SkyCustomCopy,
  SkyLayerFlags,
} from './skyTimeline';
import {
  actEase,
  drawBentoTile,
  drawEmphasisedEasingGraph,
  drawLocationPin,
  drawPhoneFrame,
  drawResponsiveMotionGrid,
  drawScenicPlate,
  drawSkyscannerLogo,
  drawSpeechBubble,
  drawTrackedText,
  easeLerp,
  FONT_DISPLAY,
  FONT_MONO,
  FONT_SERIF,
  roundedRectPath,
  ScenicPlateId,
  skyEase,
  staggeredProgress,
} from './skyMotionSystem';

/**
 * Skyscanner — "Our Brand. In Motion." (61.033s @ 60fps)
 * Full 12-Act procedural Canvas 2D recreation built atop the reusable
 * primitives in skyMotionSystem.ts.
 */
export function renderSkyFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  aspect: AspectMode
): void {
  const t = ((timeSec % SKY_DURATION) + SKY_DURATION) % SKY_DURATION;
  const emp = layers.emphasisedEasing;

  ctx.save();
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.fillRect(0, 0, width, height);

  // Use a clean responsive 1280×720 virtual stage that fills 16:9 natively
  // and centers crisply inside 9:16 with matching ambient ground color.
  const isPortrait = aspect === '9:16';
  const stageScale = isPortrait ? width / 1280 : Math.min(width / 1280, height / 720);
  const stageW = 1280;
  const stageH = 720;

  // Fill full canvas background color on full-bleed blue/white acts so 9:16 feels native
  if (isPortrait) {
    if (
      (t >= 13.75 && t < 19.75) ||
      (t >= 22.05 && t < 24.05) ||
      t >= 58.65
    ) {
      ctx.fillStyle = SKY_PALETTE.skyBlue;
      ctx.fillRect(0, 0, width, height);
    } else if (t >= 29.95 && t < 32.15) {
      ctx.fillStyle = SKY_PALETTE.white;
      ctx.fillRect(0, 0, width, height);
    }
  }

  ctx.translate((width - stageW * stageScale) * 0.5, (height - stageH * stageScale) * 0.5);
  ctx.scale(stageScale, stageScale);
  ctx.beginPath();
  ctx.rect(0, 0, stageW, stageH);
  ctx.clip();

  if (t < 4.0) {
    renderAct01(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 8.55) {
    renderAct02(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 13.75) {
    renderAct03(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 15.45) {
    renderAct04(ctx, stageW, stageH, t, layers, emp);
  } else if (t < 24.05) {
    renderAct05(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 29.95) {
    renderAct06(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 36.85) {
    renderAct07(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 43.45) {
    renderAct08(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 47.0) {
    renderAct09(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 52.8) {
    renderAct10(ctx, stageW, stageH, t, layers, copy, emp);
  } else if (t < 57.1) {
    renderAct11(ctx, stageW, stageH, t, layers, copy, emp);
  } else {
    renderAct12(ctx, stageW, stageH, t, layers, copy, emp);
  }

  ctx.restore();
}

// ============================================================================
// ACT 01 (0.00s – 4.00s): BLACK-SAND BEACH SLAM & CUT TO DARK SKY
// ============================================================================
function renderAct01(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.fillRect(0, 0, W, H);

  // 0.00 – 0.85s: pure anticipation black
  if (t < 0.85) return;

  // 0.85 – 3.05s: moody black-sand shoreline fades in, hard-cuts to black at 3.05s
  if (t < 3.05) {
    const bgAlpha = actEase(t, 0.85, 1.3, emp);
    const bgZoom = lerp(1.06, 1.0, invLerp(0.85, 3.05, t));
    ctx.save();
    ctx.globalAlpha = bgAlpha;
    drawScenicPlate(ctx, 0, 0, W, H, 'black-sand-beach', t, layers.scenicPlates, bgZoom);
    // Subtle center contrast wash behind giant white type
    const wash = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.48, W * 0.55);
    wash.addColorStop(0, 'rgba(0,0,0,0.22)');
    wash.addColorStop(1, 'rgba(0,0,0,0.06)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Hero display type: slams backward 2.65× -> 1.00× (1.10s–2.25s),
  // then drops cleanly 1.00× -> 0.40× on jet black (3.05s–3.70s)
  if (t >= 1.08) {
    const slamIn = actEase(t, 1.08, 2.25, emp);
    const shrinkOut = actEase(t, 3.05, 3.68, emp);
    const fadeOut = 1 - actEase(t, 3.78, 3.98, emp);

    const scale = lerp(2.55, 1.0, slamIn) * lerp(1.0, 0.4, shrinkOut);
    const typeAlpha = actEase(t, 1.08, 1.45, emp) * fadeOut;

    ctx.save();
    ctx.globalAlpha = typeAlpha;
    ctx.translate(W * 0.5, H * 0.48);
    ctx.scale(scale, scale);

    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `800 104px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, copy.heroLine1, 0, -48, -0.055, 'center');
    drawTrackedText(ctx, copy.heroLine2, 0, 46, -0.055, 'center');

    // Bottom Skyscanner horizontal mark fades in cleanly once headline settles
    const logoAlpha = actEase(t, 1.78, 2.28, emp);
    if (logoAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = typeAlpha * logoAlpha;
      const logoY = lerp(195, 148, shrinkOut);
      drawSkyscannerLogo(ctx, 0, logoY, 0.72, SKY_PALETTE.white, 'horizontal', copy.brandName);
      ctx.restore();
    }

    ctx.restore();
  }
}

// ============================================================================
// ACT 02 (4.00s – 8.55s): EDITORIAL MANIFESTO & OOH PUSH CAROUSEL
// ============================================================================
function renderAct02(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.fillRect(0, 0, W, H);

  const gutter = 10;

  // PUSH timeline:
  // 4.00 – 5.20s: Editorial serif manifesto centered on black
  // 5.15 – 6.40s: Urban "FIRE & ICE" OOH pushes in from right (occupying right 34% then sliding left)
  // 6.25 – 7.70s: Concrete station "DESERT DREAMS" pushes full-frame
  // 7.60 – 8.55s: Wide concourse "ICE ADVENTURE" with glossy floor mirror reflection

  const pFire = actEase(t, 5.12, 6.0, emp);
  const pDesert = actEase(t, 6.2, 6.95, emp);
  const pIce = actEase(t, 7.55, 8.2, emp);

  // Panel 1: Editorial Serif Manifesto on Dark Sky
  if (pDesert < 0.99) {
    const xShift = -pFire * (W * 0.16) - pDesert * (W * 0.92);
    const manifestoAlpha = actEase(t, 4.02, 4.45, emp) * (1 - pDesert);
    const textScale = lerp(1.0, 0.78, pFire);
    ctx.save();
    ctx.globalAlpha = manifestoAlpha;
    ctx.translate(W * 0.5 + xShift, H * 0.5);
    ctx.scale(textScale, textScale);
    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `300 44px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(copy.manifestoLine1, 0, -26);
    ctx.fillText(copy.manifestoLine2, 0, 26);
    ctx.restore();
  }

  // Panel 2: Urban Corner Digital Billboard ("FIRE & ICE")
  if (pFire > 0.005 && pIce < 0.99) {
    const fw = W * 0.34;
    const fx = lerp(W + gutter, W - fw, pFire) - pDesert * (W + gutter);
    if (fx + fw > 0 && fx < W) {
      drawBentoTile(ctx, { x: fx, y: 0, w: fw, h: H }, '#121318', (c, r) => {
        // Dusk urban architecture surround
        const dusk = c.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
        dusk.addColorStop(0, '#1A1E24');
        dusk.addColorStop(1, '#090A0D');
        c.fillStyle = dusk;
        c.fillRect(r.x, r.y, r.w, r.h);

        // Architectural corner glass screen
        const sx = r.x + r.w * 0.14;
        const sy = r.y + r.h * 0.14;
        const sw = r.w * 0.72;
        const sh = r.h * 0.52;
        drawScenicPlate(c, sx, sy, sw, sh, 'fire-ice', t, layers.scenicPlates, 1.04);

        c.fillStyle = SKY_PALETTE.white;
        c.font = `800 44px ${FONT_DISPLAY}`;
        c.textBaseline = 'middle';
        drawTrackedText(c, 'FIRE & ICE', sx + sw * 0.5, sy + sh * 0.52, -0.05, 'center');

        // Dark window grid mullions
        c.strokeStyle = 'rgba(0,0,0,0.55)';
        c.lineWidth = 4;
        c.strokeRect(sx, sy, sw, sh);
        c.beginPath();
        c.moveTo(sx + sw * 0.5, sy);
        c.lineTo(sx + sw * 0.5, sy + sh);
        c.stroke();
      });
    }
  }

  // Panel 3: Concrete Transit Station ("DESERT DREAMS")
  if (pDesert > 0.005 && pIce < 0.99) {
    const dx = lerp(W + gutter, 0, pDesert) - pIce * (W + gutter);
    if (dx + W > 0 && dx < W) {
      drawBentoTile(ctx, { x: dx, y: 0, w: W, h: H }, '#C8C3BC', (c, r) => {
        // Architectural station concrete & daylight sky
        const wall = c.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
        wall.addColorStop(0, '#E2DDD6');
        wall.addColorStop(0.68, '#9A9691');
        wall.addColorStop(0.7, '#2A292A');
        wall.addColorStop(1, '#121214');
        c.fillStyle = wall;
        c.fillRect(r.x, r.y, r.w, r.h);

        // Station ceiling canopy slab
        c.fillStyle = '#3B393A';
        c.beginPath();
        c.moveTo(r.x, r.y);
        c.lineTo(r.x + r.w, r.y);
        c.lineTo(r.x + r.w, r.y + r.h * 0.16);
        c.lineTo(r.x, r.y + r.h * 0.04);
        c.closePath();
        c.fill();

        // Architectural concrete piers
        c.fillStyle = '#B7B2AB';
        c.fillRect(r.x + r.w * 0.14, r.y + r.h * 0.04, r.w * 0.08, r.h * 0.78);
        c.fillRect(r.x + r.w * 0.72, r.y + r.h * 0.1, r.w * 0.07, r.h * 0.72);

        // Backlit vertical "DESERT DREAMS" digital totem
        const px = r.x + r.w * 0.42;
        const py = r.y + r.h * 0.17;
        const pw = r.w * 0.18;
        const ph = r.h * 0.56;
        c.fillStyle = '#141418';
        c.fillRect(px - 10, py - 10, pw + 20, ph + 20);
        drawScenicPlate(c, px, py, pw, ph, 'desert-dreams', t, layers.scenicPlates, 1.03);

        c.fillStyle = 'rgba(255,255,255,0.95)';
        c.font = `800 32px ${FONT_DISPLAY}`;
        c.textBaseline = 'middle';
        drawTrackedText(c, 'DESERT', px + pw * 0.5, py + ph * 0.44, -0.05, 'center');
        drawTrackedText(c, 'DREAMS', px + pw * 0.5, py + ph * 0.54, -0.05, 'center');
      });
    }
  }

  // Panel 4: Wide Glossy Concourse LED Wall ("ICE ADVENTURE") with Floor Mirror Reflection
  if (pIce > 0.005) {
    const ix = lerp(W + gutter, 0, pIce);
    drawBentoTile(ctx, { x: ix, y: 0, w: W, h: H }, '#0C1016', (c, r) => {
      // Dark ribbed glass ceiling rafters
      c.fillStyle = '#0D1219';
      c.fillRect(r.x, r.y, r.w, r.h);
      c.strokeStyle = 'rgba(255,255,255,0.12)';
      c.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const rx = r.x + (r.w * i) / 14;
        c.beginPath();
        c.moveTo(rx, r.y);
        c.lineTo(rx - 70, r.y + r.h * 0.2);
        c.stroke();
      }

      // Main LED billboard screen
      const bx = r.x + r.w * 0.14;
      const by = r.y + r.h * 0.25;
      const bw = r.w * 0.72;
      const bh = r.h * 0.34;
      const drawLedContent = (ctx2: CanvasRenderingContext2D) => {
        drawScenicPlate(ctx2, bx, by, bw, bh, 'ice-adventure', t, layers.scenicPlates, 1.02);
        ctx2.fillStyle = SKY_PALETTE.white;
        ctx2.font = `800 72px ${FONT_DISPLAY}`;
        ctx2.textBaseline = 'middle';
        drawTrackedText(ctx2, 'ICE ADVENTURE', bx + bw * 0.5, by + bh * 0.52, -0.045, 'center');
      };

      drawLedContent(c);

      // Glossy marble floor specular mirror reflection directly below LED wall!
      c.save();
      c.beginPath();
      c.rect(r.x, by + bh + 18, r.w, r.h - (by + bh + 18));
      c.clip();
      c.globalAlpha = 0.26;
      c.translate(0, (by + bh) * 2 + 26);
      c.scale(1, -0.82);
      drawLedContent(c);
      c.restore();

      // Floor gradient falloff over reflection
      const floorFade = c.createLinearGradient(0, by + bh + 18, 0, r.y + r.h);
      floorFade.addColorStop(0, 'rgba(8, 12, 18, 0.25)');
      floorFade.addColorStop(1, 'rgba(8, 12, 18, 0.94)');
      c.fillStyle = floorFade;
      c.fillRect(r.x, by + bh + 18, r.w, r.h - (by + bh + 18));
    });
  }
}

// ============================================================================
// ACT 03 (8.55s – 13.75s): ELASTIC BENTO-WALL PT. 1 + LIVE EMPHASISED EASING
// ============================================================================
function renderAct03(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.fillRect(0, 0, W, H);
  const g = 12; // Exact crisp black Bento gutter

  // Phase A (8.55 – 9.85s): Sky Blue Banner over Kiosks + "AND RELAX" pool
  // Phase B (9.65 – 11.65s): Elastic Bento -> Logos / Timings / Colour / Typography
  // Phase C (11.35 – 13.75s): 50/50 Emphasised Easing Curve + "dynamic out / extended in"

  const pB = actEase(t, 9.55, 10.25, emp);
  const pC = actEase(t, 11.25, 12.05, emp);
  const camShiftA = layers.bentoCamera ? -pB * W : -Math.round(pB) * W;

  // --- SECTION A: Sky Blue Hero Banner + Lower 3 Tiles ---
  if (pB < 0.995) {
    ctx.save();
    ctx.translate(camShiftA, 0);

    const topH = H * lerp(0.46, 0.42, actEase(t, 8.55, 9.45, emp));
    drawBentoTile(ctx, { x: 0, y: 0, w: W, h: topH }, SKY_PALETTE.skyBlue, (c, r) => {
      const s = easeLerp(t, 8.55, 9.3, 1.25, 1.0, emp);
      drawSkyscannerLogo(c, r.x + r.w * 0.5, r.y + r.h * 0.52, s * 1.15, SKY_PALETTE.white, 'stacked', copy.brandName);
    });

    const botY = topH + g;
    const botH = H - botY;
    const w1 = W * 0.56;
    const w2 = W - w1 - g;

    // Lower-Left: Urban double transit kiosks
    drawBentoTile(ctx, { x: 0, y: botY, w: w1, h: botH }, '#9A9B9F', (c, r) => {
      c.fillStyle = '#B8BABE';
      c.fillRect(r.x, r.y, r.w, r.h);
      const kx1 = r.x + r.w * 0.1;
      const kx2 = r.x + r.w * 0.46;
      const kw = r.w * 0.3;
      const kh = r.h * 0.84;
      const ky = r.y + r.h * 0.08;
      for (const [idx, kx] of [kx1, kx2].entries()) {
        c.fillStyle = '#181A20';
        c.fillRect(kx - 6, ky - 6, kw + 12, kh + 12);
        drawScenicPlate(c, kx, ky, kw, kh, idx === 0 ? 'ice-adventure' : 'waterfall-green', t, layers.scenicPlates, 1.05);
        c.fillStyle = SKY_PALETTE.white;
        c.font = `700 20px ${FONT_DISPLAY}`;
        c.textAlign = 'center';
        c.fillText(idx === 0 ? 'Make a' : 'Explore', kx + kw * 0.5, ky + kh * 0.42);
        c.fillText(idx === 0 ? 'holiday of it' : 'Nature', kx + kw * 0.5, ky + kh * 0.54);
      }
    });

    // Lower-Right: "AND RELAX" turquoise pool overhead
    drawBentoTile(ctx, { x: w1 + g, y: botY, w: w2, h: botH }, '#2C7F79', (c, r) => {
      drawScenicPlate(c, r.x, r.y, r.w, r.h, 'pool-relax', t, layers.scenicPlates, 1.04);
      c.fillStyle = SKY_PALETTE.white;
      c.font = `800 64px ${FONT_DISPLAY}`;
      c.textBaseline = 'middle';
      drawTrackedText(c, 'AND RELAX', r.x + r.w * 0.5, r.y + r.h * 0.5, -0.05, 'center');
    });

    ctx.restore();
  }

  // --- SECTION B: Elastic Brand System Bento (Logos / Timings / Colour / Typography) ---
  if (pB > 0.005 && pC < 0.995) {
    const enterX = lerp(W, 0, pB);
    const exitX = -pC * W;
    ctx.save();
    ctx.translate(enterX + exitX, 0);

    // Dynamic elastic column widths morphing live while on screen!
    const morph = actEase(t, 10.1, 11.15, emp);
    const col1W = W * lerp(0.25, 0.23, layers.bentoCamera ? morph : 0);
    const col2W = W * lerp(0.46, 0.49, layers.bentoCamera ? morph : 0);
    const col3W = W - col1W - col2W - g * 2;

    // Col 1 Top: Logos (Sky Blue)
    const c1TopH = H * 0.46;
    drawBentoTile(ctx, { x: 0, y: 0, w: col1W, h: c1TopH }, SKY_PALETTE.skyBlue, (c, r) => {
      c.fillStyle = 'rgba(255,255,255,0.68)';
      c.font = `500 13px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('Logos', r.x + r.w * 0.5, r.y + 24);
      drawSkyscannerLogo(c, r.x + r.w * 0.5, r.y + r.h * 0.55, 0.88, SKY_PALETTE.white, 'stacked', copy.brandName);
    });

    // Col 1 Bottom: Timings (White card with animated 1.00 / 2.00 / 3.00 arcs)
    drawBentoTile(ctx, { x: 0, y: c1TopH + g, w: col1W, h: H - c1TopH - g }, SKY_PALETTE.white, (c, r) => {
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.font = `500 13px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('Timings', r.x + r.w * 0.5, r.y + 26);

      const hopT = (t * 0.9) % 1;
      const baseY = r.y + r.h * 0.65;
      const pts = [r.x + r.w * 0.2, r.x + r.w * 0.5, r.x + r.w * 0.8];
      const labels = ['1.00', '2.00', '3.00'];

      c.strokeStyle = 'rgba(9, 98, 221, 0.45)';
      c.lineWidth = 2;
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        c.moveTo(pts[i], baseY);
        c.quadraticCurveTo((pts[i] + pts[i + 1]) * 0.5, baseY - 56, pts[i + 1], baseY);
        c.stroke();
      }

      // Labels & animated hopping bead
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.font = `600 15px ${FONT_MONO}`;
      for (let i = 0; i < 3; i++) {
        c.fillText(labels[i], pts[i], baseY - (i === 1 ? 38 : 22));
        c.beginPath();
        c.arc(pts[i], baseY, 4, 0, Math.PI * 2);
        c.fill();
      }
      const seg = hopT < 0.5 ? 0 : 1;
      const segU = skyEase((hopT * 2) % 1, emp);
      const bx = lerp(pts[seg], pts[seg + 1], segU);
      const by = baseY - Math.sin(segU * Math.PI) * 28;
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.beginPath();
      c.arc(bx, by, 6.5, 0, Math.PI * 2);
      c.fill();
    });

    // Col 2: Colour System Card (Dark Charcoal with Sky Blue, White, Dark Sky + 6 Secondary Swatches)
    drawBentoTile(ctx, { x: col1W + g, y: 0, w: col2W, h: H }, SKY_PALETTE.charcoal, (c, r) => {
      c.fillStyle = 'rgba(255,255,255,0.68)';
      c.font = `500 13px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('Colour', r.x + r.w * 0.5, r.y + 26);

      const pad = 42;
      const innerX = r.x + pad;
      const innerW = r.w - pad * 2;
      const primaryY = r.y + 72;
      const primaryH = r.h * 0.36;

      // Sky Blue primary block
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.fillRect(innerX, primaryY, innerW, primaryH);
      c.fillStyle = 'rgba(255,255,255,0.85)';
      c.font = `500 14px ${FONT_DISPLAY}`;
      c.textAlign = 'left';
      c.fillText('Sky Blue', innerX + 14, primaryY + 24);

      // White & Dark Sky split row
      const splitY = primaryY + primaryH;
      const splitH = r.h * 0.28;
      c.fillStyle = SKY_PALETTE.white;
      c.fillRect(innerX, splitY, innerW * 0.5, splitH);
      c.fillStyle = SKY_PALETTE.darkSky;
      c.fillRect(innerX + innerW * 0.5, splitY, innerW * 0.5, splitH);

      c.fillStyle = '#22242A';
      c.fillText('White', innerX + 14, splitY + 24);
      c.fillStyle = 'rgba(255,255,255,0.85)';
      c.fillText('Dark Sky', innerX + innerW * 0.5 + 14, splitY + 24);

      // 6 Secondary Accent Bars sliding in with staggered offsets!
      const barY = splitY + splitH + 22;
      const barH = 38;
      const segW = innerW / SKY_SECONDARY_SWATCHES.length;
      for (let i = 0; i < SKY_SECONDARY_SWATCHES.length; i++) {
        const sp = staggeredProgress(t, 9.75, 0.55, i, 0.06, emp);
        c.fillStyle = SKY_SECONDARY_SWATCHES[i];
        c.fillRect(innerX + i * segW, barY + (1 - sp) * 20, segW + 0.5, barH * sp);
      }
    });

    // Col 3: Typography Specimen Card (Sky Blue)
    drawBentoTile(ctx, { x: col1W + col2W + g * 2, y: 0, w: col3W, h: H }, SKY_PALETTE.skyBlue, (c, r) => {
      c.fillStyle = 'rgba(255,255,255,0.68)';
      c.font = `500 13px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('Typography', r.x + r.w * 0.5, r.y + 26);

      c.fillStyle = SKY_PALETTE.white;
      c.font = `300 32px ${FONT_SERIF}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('Inspired by our', r.x + r.w * 0.5, r.y + r.h * 0.47);
      c.fillText('desire to travel.', r.x + r.w * 0.5, r.y + r.h * 0.53);
    });

    ctx.restore();
  }

  // --- SECTION C (11.25 – 13.75s): 50/50 EMPHASISED EASING GRAPH & CAPTION ---
  if (pC > 0.005) {
    const enterX = lerp(W, 0, pC);
    ctx.save();
    ctx.translate(enterX, 0);

    const halfW = (W - g) * 0.5;

    // Left 50%: Sky Blue live animated Emphasised Easing graph
    drawBentoTile(ctx, { x: 0, y: 0, w: halfW, h: H }, SKY_PALETTE.skyBlue, (c, r) => {
      c.fillStyle = 'rgba(255,255,255,0.72)';
      c.font = `500 14px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('Emphasised Easing', r.x + r.w * 0.5, r.y + 30);

      // Animate curve drawing out (11.45 -> 12.65s), then gently pulse tracker
      const drawP = actEase(t, 11.45, 12.65, emp);
      const gw = r.w * 0.56;
      const gh = r.h * 0.52;
      drawEmphasisedEasingGraph(
        c,
        r.x + (r.w - gw) * 0.5,
        r.y + (r.h - gh) * 0.52,
        gw,
        gh,
        drawP,
        SKY_PALETTE.white,
        true,
        emp
      );

      // Clean subtle cubic-bezier specification readout underneath
      c.fillStyle = 'rgba(255,255,255,0.68)';
      c.font = `400 12px ${FONT_MONO}`;
      c.textAlign = 'center';
      c.fillText(
        emp ? 'cubic-bezier(0.38, 0.00, 0.04, 1.00)' : 'smoothstep (standard fallback)',
        r.x + r.w * 0.5,
        r.y + r.h - 42
      );
    });

    // Right 50%: Charcoal Card with editorial serif "dynamic out / extended in"
    drawBentoTile(ctx, { x: halfW + g, y: 0, w: halfW, h: H }, SKY_PALETTE.charcoal, (c, r) => {
      const textP = actEase(t, 11.7, 12.35, emp);
      c.save();
      c.globalAlpha = textP;
      c.fillStyle = SKY_PALETTE.white;
      c.font = `300 32px ${FONT_SERIF}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('dynamic out / extended in', r.x + r.w * 0.5, r.y + r.h * 0.5 + (1 - textP) * 18);
      c.restore();
    });

    ctx.restore();
  }
}

// ============================================================================
// ACT 04 (13.75s – 15.45s): RHYTHM DASHBOARD & 3 MORPHING ICE-CYAN PILLS
// ============================================================================
function renderAct04(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  emp: boolean
): void {
  ctx.fillStyle = SKY_PALETTE.skyBlue;
  ctx.fillRect(0, 0, W, H);

  const localT = t - 13.75;
  const enter = actEase(t, 13.75, 14.15, emp);

  // Flanking 4 hairline blueprint schematic widgets (visible when motionGrids toggle is on)
  if (layers.motionGrids) {
    const boxW = 190;
    const boxH = 195;
    const lx = 38;
    const rx = W - 38 - boxW;
    const ty = 135;
    const by = ty + boxH + 22;

    const drawBox = (x: number, y: number, title: string, content: () => void) => {
      ctx.save();
      ctx.globalAlpha = enter;
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, boxW, boxH);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = `500 11px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText(title, x + boxW * 0.5, y + 20);
      content();
      ctx.restore();
    };

    // Top-Left: Type
    drawBox(lx, ty, 'Type', () => {
      ctx.fillStyle = SKY_PALETTE.white;
      ctx.font = `800 16px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText('TYPOGRAPHY1', lx + boxW * 0.5, ty + 92);
      ctx.font = `300 16px ${FONT_SERIF}`;
      ctx.fillText('Typography2', lx + boxW * 0.5, ty + 124);
    });

    // Bottom-Left: Offsets (3 cascading fading dots)
    drawBox(lx, by, 'Offsets', () => {
      for (let i = 0; i < 3; i++) {
        const bounce = Math.sin((localT * 3.8 - i * 0.45) * Math.PI) * 14;
        ctx.fillStyle = `rgba(255,255,255,${1 - i * 0.3})`;
        ctx.beginPath();
        ctx.arc(lx + boxW * 0.5, by + 72 + i * 32 + bounce * 0.25, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Top-Right: Timings
    drawBox(rx, ty, 'Timings', () => {
      ctx.fillStyle = SKY_PALETTE.white;
      ctx.font = `500 12px ${FONT_MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText('1.00', rx + 42, ty + 88);
      ctx.fillText('2.00', rx + 95, ty + 110);
      ctx.fillText('3.00', rx + 148, ty + 132);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.moveTo(rx + 36, ty + 105);
      ctx.quadraticCurveTo(rx + 68, ty + 78, rx + 95, ty + 126);
      ctx.quadraticCurveTo(rx + 122, ty + 98, rx + 150, ty + 146);
      ctx.stroke();
    });

    // Bottom-Right: Easing
    drawBox(rx, by, 'Easing', () => {
      const cycle = (localT * 0.85) % 1;
      drawEmphasisedEasingGraph(
        ctx,
        rx + 42,
        by + 58,
        boxW - 84,
        boxH - 88,
        cycle,
        SKY_PALETTE.white,
        false,
        emp
      );
    });
  }

  // Center Stage: 3 Ice Cyan Morphing Rhythm Pills demonstrating Offsets + Emphasised Easing
  const pillSpecs = [
    { w: 510, h: 52, y: H * 0.41, offset: 0.0, travel: 92 },
    { w: 210, h: 16, y: H * 0.525, offset: 0.085, travel: 118 },
    { w: 140, h: 14, y: H * 0.605, offset: 0.17, travel: 135 },
  ];

  for (let i = 0; i < pillSpecs.length; i++) {
    const p = pillSpecs[i];
    // Ping-pong Emphasised glide with staggered offset
    const cycleT = Math.max(0, localT - p.offset);
    const phase = (cycleT * 1.15) % 2;
    const eased = phase < 1 ? skyEase(phase, emp) : 1 - skyEase(phase - 1, emp);
    const offsetX = lerp(-p.travel * 0.55, p.travel * 0.55, eased);
    const stretchW = p.w * (1 + Math.sin(eased * Math.PI) * 0.12);

    ctx.save();
    ctx.fillStyle = SKY_PALETTE.iceCyan;
    roundedRectPath(
      ctx,
      W * 0.5 - stretchW * 0.5 + offsetX,
      p.y - p.h * 0.5,
      stretchW,
      p.h,
      p.h * 0.5
    );
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// ACT 05 (15.45s – 24.05s): RESPONSIVE MOTION GRID & 3D PARALLAX SEPARATION
// ============================================================================
function renderAct05(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  // Phase 1 (15.45 – 19.75s): Sky Blue Responsive Motion Grid morphing 16:9 -> 4:3 -> 1:1 -> 9:16
  if (t < 19.75) {
    ctx.fillStyle = SKY_PALETTE.skyBlue;
    ctx.fillRect(0, 0, W, H);

    // Smoothly morph box dimensions through 4 real social/cinema aspect ratios
    let boxW = 640;
    let boxH = 360;
    if (t < 17.2) {
      const p = actEase(t, 15.45, 16.3, emp);
      boxW = lerp(520, 640, p);
      boxH = lerp(292, 360, p);
    } else if (t < 18.05) {
      const p = actEase(t, 17.2, 17.95, emp);
      boxW = lerp(640, 480, p);
      boxH = lerp(360, 360, p);
    } else if (t < 18.85) {
      const p = actEase(t, 18.05, 18.75, emp);
      boxW = lerp(480, 340, p);
      boxH = lerp(360, 340, p);
    } else {
      const p = actEase(t, 18.85, 19.55, emp);
      boxW = lerp(340, 214, p);
      boxH = lerp(340, 380, p);
    }

    if (layers.motionGrids) {
      drawResponsiveMotionGrid(ctx, W * 0.5, H * 0.54, boxW, boxH, 1.0);
    }

    // Editorial serif caption at top
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = `300 22px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (t < 17.15) {
      ctx.fillText('Motion Grid', W * 0.5, 92);
    } else {
      ctx.fillText('defines relationships between', W * 0.5, 82);
      ctx.fillText('elements beyond the frame.', W * 0.5, 110);
    }

    // Bold EXTRAORDINARY scales responsively inside the morphing safe-area!
    if (t >= 16.15) {
      const textIn = actEase(t, 16.15, 16.75, emp);
      const fitFont = clamp(boxW * 0.125, 22, 68);
      ctx.save();
      ctx.globalAlpha = textIn;
      ctx.fillStyle = SKY_PALETTE.white;
      ctx.font = `800 ${fitFont}px ${FONT_DISPLAY}`;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, copy.gridWord, W * 0.5, H * 0.54, -0.05, 'center');
      ctx.restore();
    }

    // Aspect ratio readout micro-tag inside grid corner
    if (layers.motionGrids) {
      const ratioLabel =
        t < 17.2 ? '16:9' : t < 18.05 ? '4:3' : t < 18.85 ? '1:1' : '9:16';
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.font = `500 12px ${FONT_MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText(ratioLabel, W * 0.5, H * 0.54 + boxH * 0.5 + 34);
    }
    return;
  }

  // Phase 2 (19.75 – 20.55s): Vertical 9:16 Phone Surfer Showcase on Dark Sky
  if (t < 20.55) {
    ctx.fillStyle = SKY_PALETTE.darkSky;
    ctx.fillRect(0, 0, W, H);
    const pw = 310;
    const ph = 610;
    const px = (W - pw) * 0.5;
    const py = (H - ph) * 0.5;
    const zoom = lerp(1.06, 1.0, actEase(t, 19.75, 20.45, emp));

    if (layers.deviceFrames) {
      drawPhoneFrame(ctx, px, py, pw, ph, (c, sx, sy, sw, sh) => {
        drawScenicPlate(c, sx, sy, sw, sh, 'surfer-sunset', t, layers.scenicPlates, zoom);
        c.fillStyle = SKY_PALETTE.white;
        c.font = `800 32px ${FONT_DISPLAY}`;
        c.textBaseline = 'middle';
        drawTrackedText(c, copy.gridWord, sx + sw * 0.5, sy + sh * 0.5, -0.05, 'center');
        drawSkyscannerLogo(c, sx + sw * 0.5, sy + sh * 0.88, 0.58, SKY_PALETTE.white, 'horizontal', copy.brandName);
      });
    } else {
      drawScenicPlate(ctx, px, py, pw, ph, 'surfer-sunset', t, layers.scenicPlates, zoom);
    }
    return;
  }

  // Phase 3 (20.55 – 22.05s): Wide Airport Escalator LED Display + Sky Blue Grid Wipe
  if (t < 22.05) {
    ctx.fillStyle = '#181A1F';
    ctx.fillRect(0, 0, W, H);

    // Metallic concourse wall surround
    const wall = ctx.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, '#2C2F36');
    wall.addColorStop(0.75, '#191B20');
    wall.addColorStop(1, '#0C0D10');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, H);

    // Wide LED Billboard
    const bx = W * 0.08;
    const by = H * 0.22;
    const bw = W * 0.84;
    const bh = H * 0.46;
    ctx.fillStyle = '#090A0D';
    ctx.fillRect(bx - 12, by - 12, bw + 24, bh + 24);
    drawScenicPlate(ctx, bx, by, bw, bh, 'surfer-sunset', t, layers.scenicPlates, 1.03);

    // Sky Blue grid wipe sweeping across LED screen from 21.35s – 22.00s!
    const wipeP = actEase(t, 21.35, 22.0, emp);
    if (wipeP > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx, by, bw * wipeP, bh);
      ctx.clip();
      ctx.fillStyle = SKY_PALETTE.skyBlue;
      ctx.fillRect(bx, by, bw, bh);
      if (layers.motionGrids) {
        drawResponsiveMotionGrid(ctx, bx + bw * 0.5, by + bh * 0.5, bw * 0.8, bh * 0.72, 0.75);
      }
      ctx.restore();
    }

    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `800 84px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, copy.gridWord, bx + bw * 0.5, by + bh * 0.5, -0.05, 'center');
    drawSkyscannerLogo(ctx, bx + bw * 0.5, by + bh * 0.84, 0.65, SKY_PALETTE.white, 'horizontal', copy.brandName);

    // Subtle foreground escalator handrail silhouettes (bottom corners)
    ctx.fillStyle = '#0E1014';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.74);
    ctx.lineTo(W * 0.28, H);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, H);
    ctx.lineTo(W, H * 0.72);
    ctx.lineTo(W * 0.72, H);
    ctx.closePath();
    ctx.fill();
    return;
  }

  // Phase 4 (22.05 – 24.05s): 3D PERSPECTIVE PARALLAX SEPARATION ON SKY BLUE
  ctx.fillStyle = SKY_PALETTE.skyBlue;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `300 22px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('Parallax deepens visual perspective.', W * 0.5, 76);

  const tiltP = actEase(t, 22.05, 23.85, emp);
  const sep = layers.parallax3D ? lerp(28, 92, tiltP) : 0;
  const skewY = layers.parallax3D ? lerp(0.18, 0.34, tiltP) : 0;
  const scaleX = layers.parallax3D ? lerp(0.84, 0.68, tiltP) : 1.0;

  const cardW = 620;
  const cardH = 310;
  const cx = W * 0.5;
  const cy = H * 0.55;

  // Helper to apply isometric 3D Z-plane perspective transform
  const drawPlane = (zOffset: number, fn: () => void) => {
    ctx.save();
    ctx.translate(cx + zOffset * 1.15, cy + zOffset * 0.38);
    ctx.transform(scaleX, skewY, 0, 1, 0, 0);
    fn();
    ctx.restore();
  };

  // Plane 1 (Back Z-depth): Surfer Sunset Photo Slab
  drawPlane(sep * 0.9, () => {
    ctx.save();
    ctx.shadowColor = 'rgba(3, 28, 74, 0.38)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = -18;
    ctx.shadowOffsetY = 22;
    drawScenicPlate(
      ctx,
      -cardW * 0.5,
      -cardH * 0.5,
      cardW,
      cardH,
      'surfer-sunset',
      t,
      layers.scenicPlates,
      1.04
    );
    ctx.restore();
  });

  // Plane 2 (Middle Z-depth): Crisp Floating Display Type
  drawPlane(0, () => {
    if (layers.motionGrids) {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH);
    }
    ctx.save();
    ctx.shadowColor = 'rgba(0, 20, 60, 0.35)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `800 72px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, copy.gridWord, 0, 0, -0.05, 'center');
    ctx.restore();
  });

  // Plane 3 (Front Z-depth): Foreground Brand Lockup & Safe-Zone Corner Pins
  drawPlane(-sep * 0.85, () => {
    if (layers.motionGrids) {
      ctx.strokeStyle = 'rgba(168, 244, 253, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-cardW * 0.44, -cardH * 0.42, cardW * 0.88, cardH * 0.84);
    }
    drawSkyscannerLogo(ctx, 0, cardH * 0.3, 0.72, SKY_PALETTE.white, 'horizontal', copy.brandName);
  });
}

// ============================================================================
// ACT 06 (24.05s – 29.95s): BENTO PT. 2 (DISPLAY 0–4, SHIFT/PUSH) & SOCIAL
// ============================================================================
function renderAct06(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.fillRect(0, 0, W, H);
  const g = 12;

  // 24.05 – 26.95s: Elastic Bento-Wall Pt. 2 sliding continuously from Type Scale -> SHIFT / PUSH
  if (t < 26.95) {
    const panP = actEase(t, 25.15, 26.0, emp);
    const shiftX = layers.bentoCamera ? -panP * W : -Math.round(panP) * W;

    ctx.save();
    ctx.translate(shiftX, 0);

    // ---- SLIDE 1 (0 .. W): DISPLAY 0–4 + Skyscanner Relative / Larken ----
    const leftW = W * 0.5;
    drawBentoTile(ctx, { x: 0, y: 0, w: leftW, h: H }, SKY_PALETTE.charcoal, (c, r) => {
      const rows = [
        { label: 'DISPLAY 0', spec: '240/80% -5%', size: 42 },
        { label: 'DISPLAY 1', spec: '192/80% -5%', size: 34 },
        { label: 'DISPLAY 2', spec: '144/80% -5%', size: 28 },
        { label: 'DISPLAY 3', spec: '96/85% -5%', size: 22 },
        { label: 'DISPLAY 4', spec: '76/85% -5%', size: 17 },
      ];
      let curY = r.y + 125;
      for (let i = 0; i < rows.length; i++) {
        const sp = staggeredProgress(t, 24.08, 0.55, i, 0.065, emp);
        c.save();
        c.globalAlpha = sp;
        c.fillStyle = SKY_PALETTE.white;
        c.font = `800 ${rows[i].size}px ${FONT_DISPLAY}`;
        c.textBaseline = 'top';
        drawTrackedText(c, rows[i].label, r.x + 76 + (1 - sp) * -32, curY, -0.04, 'left');
        c.font = `700 ${Math.round(rows[i].size * 0.85)}px ${FONT_DISPLAY}`;
        c.fillStyle = 'rgba(255,255,255,0.82)';
        drawTrackedText(c, rows[i].spec, r.x + 76 + (1 - sp) * -32, curY + rows[i].size * 0.92, -0.04, 'left');
        c.restore();
        curY += rows[i].size * 2.1 + 16;
      }
    });

    // Top-Right: Skyscanner Relative / Larken
    const rightX = leftW + g;
    const rightW = W - rightX;
    const topH = H * 0.47;
    drawBentoTile(ctx, { x: rightX, y: 0, w: rightW, h: topH }, SKY_PALETTE.skyBlue, (c, r) => {
      c.fillStyle = SKY_PALETTE.white;
      c.font = `700 42px ${FONT_DISPLAY}`;
      c.textAlign = 'left';
      c.fillText(copy.brandName, r.x + 36, r.y + r.h * 0.36);
      c.fillText('Relative', r.x + 36, r.y + r.h * 0.53);

      c.fillStyle = 'rgba(255,255,255,0.72)';
      c.font = `300 22px ${FONT_SERIF}`;
      c.textAlign = 'right';
      c.fillText('Larken', r.x + r.w - 42, r.y + r.h * 0.64);
      c.fillText('Regular', r.x + r.w - 42, r.y + r.h * 0.74);
      c.fillText('Light', r.x + r.w - 42, r.y + r.h * 0.84);
    });

    // Bottom-Right: White card "Typography drives motion in the frame."
    drawBentoTile(ctx, { x: rightX, y: topH + g, w: rightW, h: H - topH - g }, SKY_PALETTE.white, (c, r) => {
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.font = `300 30px ${FONT_SERIF}`;
      c.textAlign = 'left';
      c.fillText('Typography drives', r.x + 42, r.y + r.h * 0.45);
      c.fillText('motion in the frame.', r.x + 42, r.y + r.h * 0.57);
    });

    // ---- SLIDE 2 (W + g .. 2W): Cities + SHIFT vs PUSH Live Wireframes ----
    const s2x = W + g;
    const cCityW = W * 0.24;
    const cModeW = (W - cCityW - g * 2) * 0.5;
    const topCardH = H * 0.34;
    const botCardY = topCardH + g;
    const botCardH = H - botCardY;

    // Far-left City Stagger Column
    drawBentoTile(ctx, { x: s2x, y: 0, w: cCityW, h: H }, SKY_PALETTE.charcoal, (c, r) => {
      const cities = ['Paris', 'Singapore', 'Berlin', 'Sydney', 'London', 'Nairobi'];
      c.font = `600 24px ${FONT_DISPLAY}`;
      c.textAlign = 'left';
      for (let i = 0; i < cities.length; i++) {
        const sp = staggeredProgress(t, 25.3, 0.5, i, 0.06, emp);
        c.fillStyle = i % 2 === 0 ? SKY_PALETTE.white : SKY_PALETTE.iceCyan;
        c.fillText(cities[i], r.x + 36 + (1 - sp) * 28, r.y + 84 + i * 44);
      }
    });

    // SHIFT Top Card (White)
    const shiftX0 = s2x + cCityW + g;
    drawBentoTile(ctx, { x: shiftX0, y: 0, w: cModeW, h: topCardH }, SKY_PALETTE.white, (c, r) => {
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.font = `500 13px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('Typography Style 01', r.x + r.w * 0.5, r.y + 28);
      c.font = `800 72px ${FONT_DISPLAY}`;
      c.textBaseline = 'middle';
      drawTrackedText(c, 'SHIFT', r.x + r.w * 0.5, r.y + r.h * 0.56, -0.05, 'center');
    });

    // SHIFT Bottom Live Demo Wireframe (Overlapping Z-layers gliding independently!)
    drawBentoTile(ctx, { x: shiftX0, y: botCardY, w: cModeW, h: botCardH }, SKY_PALETTE.charcoal, (c, r) => {
      const loopP = skyEase(((t - 25.2) * 0.85) % 1, emp);
      const pw = 180;
      const ph = 320;
      const px = r.x + (r.w - pw) * 0.5;
      const py = r.y + (r.h - ph) * 0.5;
      c.save();
      roundedRectPath(c, px, py, pw, ph, 16);
      c.clip();
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.fillRect(px, py, pw, ph);
      // Overlapping foreground layer sliding asynchronously over background type
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.fillRect(px + 18, py + lerp(40, 140, loopP), pw - 36, 110);
      c.fillStyle = SKY_PALETTE.white;
      c.font = `800 32px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('TOKYO', px + pw * 0.5, py + lerp(195, 110, loopP));
      c.restore();
    });

    // PUSH Top Card (Sky Blue)
    const pushX0 = shiftX0 + cModeW + g;
    drawBentoTile(ctx, { x: pushX0, y: 0, w: cModeW, h: topCardH }, SKY_PALETTE.skyBlue, (c, r) => {
      c.fillStyle = 'rgba(255,255,255,0.72)';
      c.font = `500 13px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('Typography Style 02', r.x + r.w * 0.5, r.y + 28);
      c.fillStyle = SKY_PALETTE.white;
      c.font = `800 72px ${FONT_DISPLAY}`;
      c.textBaseline = 'middle';
      drawTrackedText(c, 'PUSH', r.x + r.w * 0.5, r.y + r.h * 0.56, -0.05, 'center');
    });

    // PUSH Bottom Live Demo Wireframe (Zero-overlap edge-to-edge container push!)
    drawBentoTile(ctx, { x: pushX0, y: botCardY, w: cModeW, h: botCardH }, SKY_PALETTE.white, (c, r) => {
      const loopP = skyEase(((t - 25.2) * 0.85) % 1, emp);
      const pw = 180;
      const ph = 320;
      const px = r.x + (r.w - pw) * 0.5;
      const py = r.y + (r.h - ph) * 0.5;
      const splitY = py + lerp(ph * 0.25, ph * 0.72, loopP);
      c.save();
      roundedRectPath(c, px, py, pw, ph, 16);
      c.clip();
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.fillRect(px, py, pw, splitY - py - 4);
      c.fillStyle = '#0D4FB5';
      c.fillRect(px, splitY + 4, pw, py + ph - splitY);
      c.fillStyle = SKY_PALETTE.white;
      c.font = `700 18px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('PUSH', px + pw * 0.5, py + (splitY - py) * 0.5);
      c.restore();
    });

    ctx.restore();
    return;
  }

  // 26.95 – 28.85s: 3 Synchronized TOKYO iPhones on Dark Sky
  if (t < 28.85) {
    const fanP = actEase(t, 27.15, 28.05, emp);
    const pw = 232;
    const ph = 472;
    const gap = lerp(18, 42, fanP);

    const drawTokyoPhone = (idx: number, cx: number) => {
      const stagger = staggeredProgress(t, 26.98, 0.55, idx, 0.08, emp);
      const py = (H - ph) * 0.5 + (1 - stagger) * 55;
      drawPhoneFrame(ctx, cx - pw * 0.5, py, pw, ph, (c, sx, sy, sw, sh) => {
        if (idx === 0) {
          c.fillStyle = '#181E2C';
          c.fillRect(sx, sy, sw, sh);
          drawScenicPlate(c, sx, sy, sw, sh * 0.42, 'tokyo-dusk', t, layers.scenicPlates, 1.05);
          c.fillStyle = SKY_PALETTE.white;
          c.font = `700 22px ${FONT_DISPLAY}`;
          c.textAlign = 'left';
          c.fillText("Tokyo's", sx + 18, sy + sh * 0.54);
          c.fillText('secret', sx + 18, sy + sh * 0.61);
          c.fillText('spots', sx + 18, sy + sh * 0.68);
        } else if (idx === 1) {
          c.fillStyle = SKY_PALETTE.white;
          c.fillRect(sx, sy, sw, sh);
          drawScenicPlate(c, sx, sy, sw, sh * 0.45, 'tokyo-dusk', t, layers.scenicPlates, 1.02);
          c.fillStyle = SKY_PALETTE.skyBlue;
          c.font = `800 44px ${FONT_DISPLAY}`;
          c.textAlign = 'center';
          drawTrackedText(c, 'TOKYO', sx + sw * 0.5, sy + sh * 0.58, -0.05, 'center');
          c.fillStyle = SKY_PALETTE.skyBlue;
          c.fillRect(sx + 16, sy + sh * 0.72, sw - 32, sh * 0.22);
        } else {
          c.fillStyle = SKY_PALETTE.skyBlue;
          c.fillRect(sx, sy, sw, sh);
          drawScenicPlate(c, sx, sy, sw, sh * 0.46, 'surf-ocean', t, layers.scenicPlates, 1.05);
          c.fillStyle = SKY_PALETTE.white;
          c.font = `700 20px ${FONT_DISPLAY}`;
          c.textAlign = 'left';
          c.fillText("Japan's", sx + 18, sy + sh * 0.58);
          c.fillText('overlooked', sx + 18, sy + sh * 0.65);
          c.fillText('islands', sx + 18, sy + sh * 0.72);
        }
      });
    };

    drawTokyoPhone(0, W * 0.5 - (pw + gap));
    drawTokyoPhone(1, W * 0.5);
    drawTokyoPhone(2, W * 0.5 + (pw + gap));
    return;
  }

  // 28.85 – 29.95s: 3 Square Social / Instagram Cards (SURF · TOKYO'S HIDDEN WONDERS · CANADA)
  const cardS = 284;
  const cardGap = 32;
  const totalW = cardS * 3 + cardGap * 2;
  const startX = (W - totalW) * 0.5;
  const cardY = (H - cardS) * 0.5;

  const cards = [
    { bg: SKY_PALETTE.skyBlue, fg: SKY_PALETTE.white, title: ['SURF'], plate: 'surf-ocean' as ScenicPlateId },
    { bg: '#F7F4EE', fg: SKY_PALETTE.skyBlue, title: ["TOKYO'S", 'HIDDEN', 'WONDERS'], plate: 'tokyo-dusk' as ScenicPlateId },
    { bg: SKY_PALETTE.white, fg: SKY_PALETTE.skyBlue, title: ['CANADA'], plate: 'canada-peaks' as ScenicPlateId },
  ];

  for (let i = 0; i < 3; i++) {
    const sp = staggeredProgress(t, 28.85, 0.48, i, 0.075, emp);
    const cx = startX + i * (cardS + cardGap);
    const cy = cardY + (1 - sp) * 44;
    ctx.save();
    ctx.globalAlpha = sp;
    drawBentoTile(ctx, { x: cx, y: cy, w: cardS, h: cardS }, cards[i].bg, (c, r) => {
      if (i === 0) {
        c.fillStyle = cards[i].fg;
        c.font = `800 66px ${FONT_DISPLAY}`;
        c.textBaseline = 'middle';
        drawTrackedText(c, 'SURF', r.x + r.w * 0.5, r.y + r.h * 0.5, -0.05, 'center');
      } else if (i === 1) {
        drawScenicPlate(c, r.x + 22, r.y + r.h * 0.56, r.w - 44, r.h * 0.34, cards[i].plate, t, layers.scenicPlates, 1.03);
        c.fillStyle = cards[i].fg;
        c.font = `800 28px ${FONT_DISPLAY}`;
        c.textBaseline = 'middle';
        drawTrackedText(c, "TOKYO'S", r.x + r.w * 0.5, r.y + 52, -0.04, 'center');
        drawTrackedText(c, 'HIDDEN', r.x + r.w * 0.5, r.y + 82, -0.04, 'center');
        drawTrackedText(c, 'WONDERS', r.x + r.w * 0.5, r.y + 112, -0.04, 'center');
      } else {
        drawScenicPlate(c, r.x, r.y + r.h * 0.62, r.w, r.h * 0.38, cards[i].plate, t, layers.scenicPlates, 1.04);
        c.fillStyle = cards[i].fg;
        c.font = `800 54px ${FONT_DISPLAY}`;
        c.textBaseline = 'middle';
        drawTrackedText(c, 'CANADA', r.x + r.w * 0.5, r.y + r.h * 0.34, -0.05, 'center');
      }
    });
    // Minimal monochrome IG icon strip under each square
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(cx + 12, cy + cardS + 18, 5, 0, Math.PI * 2);
    ctx.arc(cx + 30, cy + cardS + 18, 5, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy + cardS + 18, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// ACT 07 (29.95s – 36.85s): SPEECH BUBBLES & 3D Z-SPACE LOCATION PINS
// ============================================================================
function renderAct07(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  // Phase 1 (29.95 – 32.15s): Crisp White Editorial Canvas with Bouncing Speech Bubbles + Reykjavik Split
  if (t < 32.15) {
    ctx.fillStyle = SKY_PALETTE.white;
    ctx.fillRect(0, 0, W, H);

    const splitP = actEase(t, 30.8, 31.45, emp);

    // Left Split Card ("Reykjavik") pushing in from left at 30.80s!
    if (splitP > 0.01) {
      const rw = W * 0.44 * splitP;
      drawBentoTile(ctx, { x: 0, y: 0, w: rw, h: H }, SKY_PALETTE.skyBlue, (c, r) => {
        c.fillStyle = SKY_PALETTE.white;
        c.fillRect(r.x + 24, r.y + 165, r.w - 48, 220);
        c.fillStyle = SKY_PALETTE.skyBlue;
        c.font = `800 54px ${FONT_DISPLAY}`;
        c.textBaseline = 'middle';
        drawTrackedText(c, 'Reykjavik', r.x + r.w * 0.5, r.y + 275, -0.04, 'center');
      });
    }

    // Speech Bubbles Cluster shifting smoothly right as Reykjavik enters
    const clusterX = W * lerp(0.5, 0.72, splitP);
    const clusterScale = lerp(1.0, 0.76, splitP);

    ctx.save();
    ctx.translate(clusterX, H * 0.5);
    ctx.scale(clusterScale, clusterScale);

    // Center Sky Blue "Bonjour"
    const s1 = staggeredProgress(t, 29.95, 0.42, 0, 0.08, emp);
    drawSpeechBubble(ctx, 0, -10, 320, 152, SKY_PALETTE.skyBlue, SKY_PALETTE.white, ['Bonjour'], 54, 'bottom-left', s1);

    // Top-Left Deep Navy "Direct flights from £39"
    const s2 = staggeredProgress(t, 29.95, 0.42, 1, 0.09, emp);
    drawSpeechBubble(ctx, -235, -142, 224, 96, SKY_PALETTE.deepBlue, SKY_PALETTE.white, ['Direct flights', 'from £39'], 22, 'bottom-right', s2);

    // Bottom-Left/Center Sky Blue Bell Notification Bubble
    const s3 = staggeredProgress(t, 29.95, 0.42, 2, 0.09, emp);
    drawSpeechBubble(ctx, -110, 165, 134, 92, SKY_PALETTE.skyBlue, SKY_PALETTE.white, [''], 24, 'bottom-center', s3);
    if (s3 > 0.1) {
      ctx.save();
      ctx.translate(-110, 165);
      ctx.scale(s3, s3);
      ctx.rotate(Math.sin(t * 14) * 0.14);
      ctx.fillStyle = SKY_PALETTE.white;
      ctx.beginPath();
      ctx.arc(0, -4, 14, Math.PI, 0);
      ctx.lineTo(18, 12);
      ctx.lineTo(-18, 12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 16, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Bottom-Right Deep Navy "'Crocodiles not included"
    const s4 = staggeredProgress(t, 29.95, 0.42, 3, 0.09, emp);
    drawSpeechBubble(ctx, 210, 142, 206, 92, SKY_PALETTE.deepBlue, SKY_PALETTE.white, ["'Crocodiles", 'not included'], 20, 'bottom-left', s4);

    ctx.restore();
    return;
  }

  // Phase 2 (32.15 – 35.15s): Pure Black Void -> Z-Space Zooming Location Pins
  if (t < 35.15) {
    ctx.fillStyle = SKY_PALETTE.darkSky;
    ctx.fillRect(0, 0, W, H);

    const zoomP = actEase(t, 33.05, 34.45, emp);
    const centerScale = lerp(1.0, 0.28, zoomP);

    // Center "Location" pin receding deeply into Z-space
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(centerScale, centerScale);
    drawLocationPin(ctx, -135, 0, 48, SKY_PALETTE.white);
    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `300 68px ${FONT_SERIF}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Location', -88, 2);
    ctx.restore();

    // Surrounding spatial Z-depth city pins emerging as camera pulls back!
    const cities = [
      { name: 'Madrid', x: 0.24, y: 0.24, scale: 0.74, delay: 0.1 },
      { name: 'Hong Kong', x: 0.72, y: 0.34, scale: 0.48, delay: 0.22 },
      { name: 'Vancouver', x: 0.26, y: 0.7, scale: 0.56, delay: 0.34 },
      { name: 'Sweden', x: 0.68, y: 0.78, scale: 0.98, delay: 0.44 },
    ];

    for (const c of cities) {
      const cp = actEase(t, 33.4 + c.delay, 34.35 + c.delay, emp);
      if (cp <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = cp;
      const sx = W * lerp(0.5, c.x, 0.55 + cp * 0.45);
      const sy = H * lerp(0.5, c.y, 0.55 + cp * 0.45);
      ctx.translate(sx, sy);
      ctx.scale(c.scale * lerp(0.55, 1.0, cp), c.scale * lerp(0.55, 1.0, cp));
      drawLocationPin(ctx, -68, 0, 38, SKY_PALETTE.white);
      ctx.fillStyle = SKY_PALETTE.white;
      ctx.font = `300 54px ${FONT_SERIF}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.name, -30, 2);
      ctx.restore();
    }
    return;
  }

  // Phase 3 (35.15 – 36.85s): Twilight Tokyo Square Card -> Vertical Mobile Reveal
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.fillRect(0, 0, W, H);
  const shrinkP = actEase(t, 35.15, 36.05, emp);
  const toPhoneP = actEase(t, 36.1, 36.75, emp);

  if (toPhoneP < 0.5) {
    const size = lerp(490, 360, shrinkP);
    const x = (W - size) * 0.5;
    const y = (H - size) * 0.5;
    drawScenicPlate(ctx, x, y, size, size, 'tokyo-dusk', t, layers.scenicPlates, 1.05);
    drawLocationPin(ctx, W * 0.5 - 52, y + size - 32, 13, SKY_PALETTE.white);
    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `400 18px ${FONT_SERIF}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Tokyo, Japan', W * 0.5 - 38, y + size - 32);
  } else {
    // Sleek bright studio transition phone preview
    const pw = 290;
    const ph = 560;
    drawPhoneFrame(ctx, (W - pw) * 0.5, (H - ph) * 0.5, pw, ph, (c, sx, sy, sw, sh) => {
      drawScenicPlate(c, sx, sy, sw, sh, 'tokyo-dusk', t, layers.scenicPlates, 1.08);
      drawSkyscannerLogo(c, sx + sw * 0.5, sy + sh * 0.88, 0.54, SKY_PALETTE.white, 'horizontal', copy.brandName);
    });
  }
}

// ============================================================================
// ACT 08 (36.85s – 43.45s): COLOR-BORDERED FRAMING & AIRPORT CONCOURSE CAROUSEL
// ============================================================================
function renderAct08(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  // Phase 1 (36.85 – 38.85s): Misty Peruvian Mountain Stairway snapping into Sky Blue Structural Border
  if (t < 38.85) {
    const borderP = actEase(t, 37.3, 38.2, emp);
    const padX = lerp(0, 128, borderP);
    const padY = lerp(18, 92, borderP);

    ctx.fillStyle = SKY_PALETTE.skyBlue;
    ctx.fillRect(0, 0, W, H);
    drawScenicPlate(ctx, padX, padY, W - padX * 2, H - padY * 2, 'peru-stairs', t, layers.scenicPlates, lerp(1.12, 1.0, borderP));

    if (borderP > 0.25) {
      const ta = invLerp(0.25, 0.7, borderP);
      ctx.save();
      ctx.globalAlpha = ta;
      ctx.fillStyle = SKY_PALETTE.white;
      ctx.font = `300 28px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillText('Peru', W * 0.5, H * 0.41);
      ctx.font = `800 84px ${FONT_DISPLAY}`;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'EXPLORER', W * 0.5, H * 0.5, -0.05, 'center');
      drawSkyscannerLogo(ctx, W * 0.5, H - padY * 0.5, 0.65, SKY_PALETTE.white, 'horizontal', copy.brandName);
      ctx.restore();
    }
    return;
  }

  // Phase 2 (38.85 – 42.55s): Glass-and-Steel Airport Concourse Horizontal PUSH Carousel
  if (t < 42.55) {
    // Luminous modern airport glass atrium background
    const atrium = ctx.createLinearGradient(0, 0, 0, H);
    atrium.addColorStop(0, '#D4DDE6');
    atrium.addColorStop(0.68, '#95A2B0');
    atrium.addColorStop(0.7, '#2A2F38');
    atrium.addColorStop(1, '#12151A');
    ctx.fillStyle = atrium;
    ctx.fillRect(0, 0, W, H);

    // Diagonal architectural steel truss ribs
    ctx.strokeStyle = 'rgba(20, 26, 36, 0.62)';
    ctx.lineWidth = 8;
    for (let i = -2; i < 14; i++) {
      const x0 = i * 115;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + 180, H * 0.72);
      ctx.moveTo(x0 + 180, 0);
      ctx.lineTo(x0, H * 0.72);
      ctx.stroke();
    }

    // Suspended Concourse Billboard Carousel (PUSH left across 3 color-bordered posters!)
    const slide1 = actEase(t, 39.75, 40.45, emp); // EXPLORER -> ADVENTURE AWAITS
    const slide2 = actEase(t, 41.2, 41.95, emp); // ADVENTURE AWAITS -> WHEN IN ROME
    const stepX = 760;
    const baseOffset = -(slide1 + slide2) * stepX;

    const posters: { border: string; title: string; plate: ScenicPlateId; textColor: string }[] = [
      { border: SKY_PALETTE.skyBlue, title: 'EXPLORER', plate: 'peru-stairs', textColor: SKY_PALETTE.white },
      { border: SKY_PALETTE.coralFlame, title: 'ADVENTURE AWAITS', plate: 'adventure-canyon', textColor: SKY_PALETTE.white },
      { border: SKY_PALETTE.white, title: 'WHEN IN ROME', plate: 'rome-arches', textColor: SKY_PALETTE.white },
    ];

    const bw = 640;
    const bh = 370;
    const by = H * 0.24;

    for (let i = 0; i < posters.length; i++) {
      const bx = (W - bw) * 0.5 + i * stepX + baseOffset;
      if (bx + bw < -80 || bx > W + 80) continue;

      // Dark suspended steel billboard casing
      ctx.fillStyle = '#0D0F14';
      ctx.fillRect(bx - 14, by - 14, bw + 28, bh + 28);
      // Support stanchion poles
      ctx.fillRect(bx + 70, by + bh + 14, 16, 120);
      ctx.fillRect(bx + bw - 86, by + bh + 14, 16, 120);

      // Thick structural color border
      ctx.fillStyle = posters[i].border;
      ctx.fillRect(bx, by, bw, bh);

      const inset = 46;
      drawScenicPlate(
        ctx,
        bx + inset,
        by + inset * 0.82,
        bw - inset * 2,
        bh - inset * 1.64,
        posters[i].plate,
        t,
        layers.scenicPlates,
        1.03
      );

      ctx.fillStyle = posters[i].textColor;
      ctx.font = `800 ${i === 1 ? 46 : 54}px ${FONT_DISPLAY}`;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, posters[i].title, bx + bw * 0.5, by + bh * 0.5, -0.05, 'center');
    }
    return;
  }

  // Phase 3 (42.55 – 43.45s): Tactile Mobile Feed Card Flick (WHEN IN ROME / ADVENTURE AWAITS)
  ctx.fillStyle = '#0E1015';
  ctx.fillRect(0, 0, W, H);
  const flickP = actEase(t, 42.65, 43.25, emp);
  const pw = 310;
  const ph = 590;
  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.rotate(-0.14);
  drawPhoneFrame(ctx, -pw * 0.5, -ph * 0.5, pw, ph, (c, sx, sy, sw, sh) => {
    c.fillStyle = '#111319';
    c.fillRect(sx, sy, sw, sh);
    const yOff = -flickP * 140;
    // Card 1: White border WHEN IN ROME
    c.fillStyle = SKY_PALETTE.white;
    c.fillRect(sx + 14, sy + 52 + yOff, sw - 28, 220);
    drawScenicPlate(c, sx + 28, sy + 66 + yOff, sw - 56, 192, 'rome-arches', t, layers.scenicPlates, 1.04);
    c.fillStyle = SKY_PALETTE.white;
    c.font = `800 26px ${FONT_DISPLAY}`;
    drawTrackedText(c, 'WHEN IN ROME', sx + sw * 0.5, sy + 162 + yOff, -0.04, 'center');

    // Card 2: Coral border ADVENTURE AWAITS
    c.fillStyle = SKY_PALETTE.coralFlame;
    c.fillRect(sx + 14, sy + 292 + yOff, sw - 28, 220);
    drawScenicPlate(c, sx + 28, sy + 306 + yOff, sw - 56, 192, 'adventure-canyon', t, layers.scenicPlates, 1.04);
    c.fillStyle = SKY_PALETTE.white;
    c.font = `800 24px ${FONT_DISPLAY}`;
    drawTrackedText(c, 'ADVENTURE', sx + sw * 0.5, sy + 402 + yOff, -0.04, 'center');
  });
  ctx.restore();
}

// ============================================================================
// ACT 09 (43.45s – 47.00s): CO-BRAND BLUEPRINT GRID & 3×3 CREATOR MASONRY
// ============================================================================
function renderAct09(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  // Phase 1 (43.45 – 45.05s): Surgical Hairline Co-Brand Lockup ("Skyscanner | Exceptional ALIEN")
  if (t < 45.05) {
    ctx.fillStyle = SKY_PALETTE.darkSky;
    ctx.fillRect(0, 0, W, H);

    const gridP = actEase(t, 43.55, 44.55, emp);
    if (layers.motionGrids) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      // Vertical center & alignment axes
      const vxList = [W * 0.28, W * 0.5, W * 0.72];
      for (const vx of vxList) {
        ctx.beginPath();
        ctx.moveTo(vx, H * 0.5 - H * 0.5 * gridP);
        ctx.lineTo(vx, H * 0.5 + H * 0.5 * gridP);
        ctx.stroke();
      }
      // Horizontal cap-height & baseline guides
      const hyList = [H * 0.5 - 32, H * 0.5, H * 0.5 + 32];
      for (const hy of hyList) {
        ctx.beginPath();
        ctx.moveTo(W * 0.5 - W * 0.5 * gridP, hy);
        ctx.lineTo(W * 0.5 + W * 0.5 * gridP, hy);
        ctx.stroke();
      }
      ctx.restore();
    }

    const logoA = actEase(t, 43.48, 43.95, emp);
    ctx.save();
    ctx.globalAlpha = logoA;
    // Left: Skyscanner lockup
    drawSkyscannerLogo(ctx, W * 0.37, H * 0.5, 0.92, SKY_PALETTE.white, 'horizontal', copy.brandName);
    // Center hairline divider
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.5 - 38);
    ctx.lineTo(W * 0.5, H * 0.5 + 38);
    ctx.stroke();
    // Right: Exceptional ALIEN lockup
    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `500 28px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, 'Exceptional ALIEN', W * 0.65, H * 0.5, -0.02, 'center');
    ctx.restore();
    return;
  }

  // Phase 2 (45.05 – 47.00s): Handheld Phone Pulling Out into 3×3 Creator Masonry Grid
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.fillRect(0, 0, W, H);

  const zoomOut = actEase(t, 45.2, 46.55, emp);
  const gridScale = lerp(1.72, 0.72, zoomOut);

  ctx.save();
  ctx.translate(W * 0.5, H * 0.5);
  ctx.scale(gridScale, gridScale);
  ctx.translate(-W * 0.5, -H * 0.5);

  const masonryPlates: ScenicPlateId[] = [
    'rome-arches',
    'surfer-sunset',
    'tokyo-dusk',
    'adventure-canyon',
    'black-sand-beach',
    'peru-stairs',
    'waterfall-green',
    'ice-adventure',
    'desert-dreams',
  ];

  const colW = 540;
  const rowH = 380;
  const gap = 22;

  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      const idx = (row + 1) * 3 + (col + 1);
      const driftY = col === 0 ? 0 : (col < 0 ? 1 : -1) * (t - 45.05) * 42;
      const tx = W * 0.5 - colW * 0.5 + col * (colW + gap);
      const ty = H * 0.5 - rowH * 0.5 + row * (rowH + gap) + driftY;

      if (row === 0 && col === 0) {
        // Center hero studio card with sleek dark CITY GUIDES phone
        drawBentoTile(ctx, { x: tx, y: ty, w: colW, h: rowH }, '#E5E3DF', (c, r) => {
          const pw = 172;
          const ph = 330;
          drawPhoneFrame(c, r.x + (r.w - pw) * 0.5, r.y + (r.h - ph) * 0.5, pw, ph, (sc, sx, sy, sw, sh) => {
            drawScenicPlate(sc, sx, sy, sw, sh, 'tokyo-dusk', t, layers.scenicPlates, 1.05);
            sc.fillStyle = SKY_PALETTE.white;
            sc.font = `800 20px ${FONT_DISPLAY}`;
            sc.textAlign = 'center';
            sc.fillText('CITY GUIDES', sx + sw * 0.5, sy + sh * 0.5);
          });
        });
      } else {
        drawBentoTile(ctx, { x: tx, y: ty, w: colW, h: rowH }, '#181A20', (c, r) => {
          drawScenicPlate(c, r.x, r.y, r.w, r.h, masonryPlates[idx], t, layers.scenicPlates, 1.04);
          c.fillStyle = 'rgba(255,255,255,0.88)';
          c.font = `300 22px ${FONT_SERIF}`;
          c.textAlign = 'left';
          c.fillText(['Kyoto', 'Lisbon', 'Reykjavik', 'Melbourne', '', 'Lima', 'Cape Town', 'Oslo', 'Marrakesh'][idx], r.x + 22, r.y + r.h - 24);
        });
      }
    }
  }

  ctx.restore();
}

// ============================================================================
// ACT 10 (47.00s – 52.80s): SCALABLE MOGRT TOOLKIT, RIBBON & SUBWAY TOTEM
// ============================================================================
function renderAct10(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  // Phase 1 (47.00 – 50.35s): "A scalable / consistent system / and toolkit." + Vivid Violet MOGRT UI
  if (t < 50.35) {
    ctx.fillStyle = SKY_PALETTE.darkSky;
    ctx.fillRect(0, 0, W, H);

    if (t < 47.9) {
      const a = actEase(t, 47.02, 47.42, emp);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = SKY_PALETTE.white;
      ctx.font = `300 32px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('A scalable', W * 0.5, H * 0.5);
      ctx.restore();
      return;
    }

    const toolkitP = actEase(t, 49.05, 49.65, emp);
    const cardW = 216;
    const cardH = 384;
    const cardX = lerp(W * 0.42 - cardW * 0.5, W * 0.56 - cardW * 0.5, toolkitP);
    const cardY = (H - cardH) * 0.5;

    // Live vertical travel template card ("Explore the world on a budget.")
    drawBentoTile(ctx, { x: cardX, y: cardY, w: cardW, h: cardH }, SKY_PALETTE.skyBlue, (c, r) => {
      drawScenicPlate(c, r.x, r.y, r.w, r.h * 0.52, 'adventure-canyon', t, layers.scenicPlates, 1.03);
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.fillRect(r.x, r.y + r.h * 0.52, r.w, r.h * 0.48);
      c.fillStyle = SKY_PALETTE.white;
      c.font = `700 20px ${FONT_DISPLAY}`;
      c.textAlign = 'left';
      c.fillText('Explore the world', r.x + 18, r.y + r.h * 0.65);
      c.fillText('on a budget.', r.x + 18, r.y + r.h * 0.72);
      drawSkyscannerLogo(c, r.x + 68, r.y + r.h * 0.9, 0.42, SKY_PALETTE.white, 'horizontal', copy.brandName);
    }, 6);

    // Right-side editorial serif caption
    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `300 26px ${FONT_SERIF}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (toolkitP < 0.45) {
      ctx.fillText('consistent', cardX + cardW + 34, H * 0.48);
      ctx.fillText('system', cardX + cardW + 34, H * 0.53);
    } else {
      ctx.fillText('and toolkit.', cardX + cardW + 34, H * 0.5);
    }

    // Left-side Vivid Violet MOGRT Inspector Controls sliding in at 49.05s!
    if (toolkitP > 0.02) {
      const pills = ['Edit Format', 'Edit Colour', 'Edit Font', 'Edit Text'];
      const pillX = lerp(-240, 145, toolkitP);
      const inspectorX = pillX + 165;

      // Dark inspector drawer panel
      ctx.save();
      ctx.globalAlpha = toolkitP;
      ctx.fillStyle = '#14151B';
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      roundedRectPath(ctx, inspectorX, cardY, 175, cardH, 10);
      ctx.fill();
      ctx.stroke();

      // Swatches inside inspector
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = `500 11px ${FONT_DISPLAY}`;
      ctx.fillText('Brand Colour', inspectorX + 18, cardY + 120);
      const swColors = [SKY_PALETTE.skyBlue, SKY_PALETTE.white, SKY_PALETTE.coralFlame];
      for (let i = 0; i < swColors.length; i++) {
        ctx.fillStyle = swColors[i];
        ctx.fillRect(inspectorX + 18 + i * 44, cardY + 136, 36, 36);
      }

      // 4 Vivid Violet pill switches
      for (let i = 0; i < pills.length; i++) {
        const sp = staggeredProgress(t, 49.05, 0.45, i, 0.06, emp);
        const py = cardY + 42 + i * 86;
        ctx.fillStyle = SKY_PALETTE.vividViolet;
        roundedRectPath(ctx, pillX - (1 - sp) * 40, py, 136, 34, 17);
        ctx.fill();
        ctx.fillStyle = SKY_PALETTE.white;
        ctx.font = `600 13px ${FONT_DISPLAY}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pills[i], pillX - (1 - sp) * 40 + 68, py + 17);
      }
      ctx.restore();
    }
    return;
  }

  // Phase 2 (50.35 – 51.45s): Synchronized Multi-Aspect Ribbon (16:9 / 1:1 / 9:16 / 4:5 / 9:16)
  if (t < 51.45) {
    ctx.fillStyle = SKY_PALETTE.darkSky;
    ctx.fillRect(0, 0, W, H);
    const glideX = lerp(180, -340, actEase(t, 50.35, 51.45, emp));

    const items: { w: number; h: number; plate: ScenicPlateId; title: string; bg: string }[] = [
      { w: 290, h: 164, plate: 'surfer-sunset', title: copy.gridWord, bg: SKY_PALETTE.skyBlue },
      { w: 164, h: 164, plate: 'peru-stairs', title: 'EXPLORE', bg: SKY_PALETTE.skyBlue },
      { w: 102, h: 180, plate: 'adventure-canyon', title: 'DISCOVER', bg: SKY_PALETTE.coralFlame },
      { w: 148, h: 180, plate: 'rome-arches', title: 'ROME', bg: SKY_PALETTE.white },
      { w: 102, h: 180, plate: 'tokyo-dusk', title: 'TOKYO', bg: SKY_PALETTE.skyBlue },
      { w: 290, h: 164, plate: 'ice-adventure', title: 'ICE', bg: SKY_PALETTE.skyBlue },
    ];

    let curX = 160 + glideX;
    for (const item of items) {
      const y = (H - item.h) * 0.5;
      drawBentoTile(ctx, { x: curX, y, w: item.w, h: item.h }, item.bg, (c, r) => {
        drawScenicPlate(c, r.x + 8, r.y + 8, r.w - 16, r.h - 16, item.plate, t, layers.scenicPlates, 1.04);
        c.fillStyle = SKY_PALETTE.white;
        c.font = `800 ${Math.min(28, item.w * 0.14)}px ${FONT_DISPLAY}`;
        c.textBaseline = 'middle';
        drawTrackedText(c, item.title, r.x + r.w * 0.5, r.y + r.h * 0.5, -0.04, 'center');
      });
      curX += item.w + 20;
    }
    return;
  }

  // Phase 3 (51.45 – 52.80s): Underground Subway Platform EXPLORE Totem + Streaking Train
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#13161D');
  bg.addColorStop(0.7, '#22262E');
  bg.addColorStop(1, '#0C0E12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Motion-blurred silver subway train streaking across behind the platform pillars!
  const trainX = lerp(-680, W + 240, invLerp(51.45, 52.8, t));
  ctx.save();
  ctx.fillStyle = 'rgba(130, 138, 150, 0.35)';
  ctx.fillRect(trainX, H * 0.18, 920, H * 0.58);
  // Streaked warm glowing train windows
  for (let wIdx = 0; wIdx < 6; wIdx++) {
    ctx.fillStyle = 'rgba(255, 224, 170, 0.28)';
    ctx.fillRect(trainX + 40 + wIdx * 145, H * 0.28, 108, H * 0.22);
  }
  ctx.restore();

  // Foreground dark steel station columns
  ctx.fillStyle = '#0F1218';
  ctx.fillRect(W * 0.14, 0, 48, H);
  ctx.fillRect(W * 0.8, 0, 48, H);

  // Illuminated vertical EXPLORE platform totem (left-center)
  const tx = W * 0.36;
  const ty = H * 0.14;
  const tw = 195;
  const th = 390;
  ctx.fillStyle = '#181A20';
  ctx.fillRect(tx - 10, ty - 10, tw + 20, th + 20);
  // Stanchion legs
  ctx.fillRect(tx + 24, ty + th + 10, 16, H - (ty + th));
  ctx.fillRect(tx + tw - 40, ty + th + 10, 16, H - (ty + th));

  drawScenicPlate(ctx, tx, ty, tw, th, 'desert-dreams', t, layers.scenicPlates, 1.04);
  ctx.fillStyle = SKY_PALETTE.white;
  ctx.font = `800 34px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, 'EXPLORE', tx + tw * 0.5, ty + th * 0.44, -0.045, 'center');
  drawSkyscannerLogo(ctx, tx + tw * 0.5, ty + th * 0.88, 0.45, SKY_PALETTE.white, 'horizontal', copy.brandName);
}

// ============================================================================
// ACT 11 (52.80s – 57.10s): DATA BENTO, EASING CALLBACK & LOGO CONSTRUCTION GRID
// ============================================================================
function renderAct11(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  ctx.fillStyle = SKY_PALETTE.darkSky;
  ctx.fillRect(0, 0, W, H);
  const g = 12;

  // Phase 1 (52.80 – 54.45s): Barcelona $910 Flight UI Bento + Live Easing Callback
  if (t < 54.45) {
    const halfW = (W - g) * 0.5;
    const halfH = (H - g) * 0.5;

    // Left 50%: Warm studio backdrop + Barcelona $910 Mobile Card
    drawBentoTile(ctx, { x: 0, y: 0, w: halfW, h: H }, '#E7E4DF', (c, r) => {
      const pw = 250;
      const ph = 500;
      c.save();
      c.translate(r.x + r.w * 0.5, r.y + r.h * 0.52);
      c.rotate(-0.14);
      drawPhoneFrame(c, -pw * 0.5, -ph * 0.5, pw, ph, (sc, sx, sy, sw, sh) => {
        sc.fillStyle = SKY_PALETTE.offWhite;
        sc.fillRect(sx, sy, sw, sh);
        sc.fillStyle = SKY_PALETTE.skyBlue;
        sc.fillRect(sx, sy, sw, sh * 0.3);
        sc.fillStyle = SKY_PALETTE.white;
        sc.font = `700 22px ${FONT_DISPLAY}`;
        sc.textAlign = 'left';
        sc.fillText('Barcelona', sx + 20, sy + sh * 0.22);

        // Clean flight price rows
        sc.fillStyle = SKY_PALETTE.white;
        roundedRectPath(sc, sx + 14, sy + sh * 0.34, sw - 28, 92, 10);
        sc.fill();
        sc.fillStyle = SKY_PALETTE.skyBlue;
        sc.font = `800 32px ${FONT_DISPLAY}`;
        sc.fillText('$910', sx + 28, sy + sh * 0.45);
        sc.fillStyle = '#5B6472';
        sc.font = `500 12px ${FONT_DISPLAY}`;
        sc.fillText('Direct · Return · Economy', sx + 28, sy + sh * 0.5);

        sc.fillStyle = SKY_PALETTE.white;
        roundedRectPath(sc, sx + 14, sy + sh * 0.58, sw - 28, 92, 10);
        sc.fill();
        sc.fillStyle = '#181E2C';
        sc.font = `700 24px ${FONT_DISPLAY}`;
        sc.fillText('$1,045', sx + 28, sy + sh * 0.68);
      });
      c.restore();
    });

    // Top-Right 50%: Clean White Data Card ($910)
    drawBentoTile(ctx, { x: halfW + g, y: 0, w: halfW, h: halfH }, SKY_PALETTE.white, (c, r) => {
      c.fillStyle = '#6A7280';
      c.font = `500 14px ${FONT_DISPLAY}`;
      c.textAlign = 'center';
      c.fillText('Barcelona · Direct', r.x + r.w * 0.5, r.y + r.h * 0.34);
      c.fillStyle = SKY_PALETTE.skyBlue;
      c.font = `800 64px ${FONT_DISPLAY}`;
      drawTrackedText(c, '$910', r.x + r.w * 0.5, r.y + r.h * 0.54, -0.04, 'center');
      c.fillStyle = SKY_PALETTE.butterYellow;
      roundedRectPath(c, r.x + r.w * 0.5 - 64, r.y + r.h * 0.72, 128, 28, 14);
      c.fill();
      c.fillStyle = '#181E2C';
      c.font = `600 12px ${FONT_DISPLAY}`;
      c.fillText('Best Value', r.x + r.w * 0.5, r.y + r.h * 0.72 + 18);
    });

    // Bottom-Right 50%: Sky Blue Live Emphasised Easing Curve + Offset Dots Callback
    drawBentoTile(ctx, { x: halfW + g, y: halfH + g, w: halfW, h: halfH }, SKY_PALETTE.skyBlue, (c, r) => {
      const p = actEase(t, 52.88, 54.15, emp);
      drawEmphasisedEasingGraph(c, r.x + 120, r.y + 66, 220, 210, p, SKY_PALETTE.white, true, emp);
      // Offset cascading circles on the right
      for (let i = 0; i < 2; i++) {
        c.fillStyle = i === 0 ? SKY_PALETTE.white : 'rgba(255,255,255,0.45)';
        c.beginPath();
        c.arc(r.x + r.w - 110, r.y + r.h * 0.44 + i * 48, 20, 0, Math.PI * 2);
        c.fill();
      }
    });
    return;
  }

  // Phase 2 (54.45 – 57.10s): 3-Pane Logo Construction Grid + Waterfall + Sky Blue Lockup
  const splitP = actEase(t, 54.8, 55.65, emp);
  const leftW = lerp(0, W * 0.45, splitP);
  const rightX = leftW > 2 ? leftW + g : 0;
  const rightW = W - rightX;

  if (leftW > 4) {
    const topH = H * 0.46;
    // Top-Left: White Architectural Sunburst Construction Grid
    drawBentoTile(ctx, { x: 0, y: 0, w: leftW, h: topH }, SKY_PALETTE.white, (c, r) => {
      drawSkyscannerLogo(
        c,
        r.x + r.w * 0.5,
        r.y + r.h * 0.52,
        1.1,
        SKY_PALETTE.skyBlue,
        'stacked',
        copy.brandName,
        layers.motionGrids
      );
    });

    // Bottom-Left: Lush Emerald Waterfall Vista with White Skyscanner Lockup
    drawBentoTile(ctx, { x: 0, y: topH + g, w: leftW, h: H - topH - g }, '#1D442B', (c, r) => {
      drawScenicPlate(c, r.x, r.y, r.w, r.h, 'waterfall-green', t, layers.scenicPlates, 1.05);
      drawSkyscannerLogo(c, r.x + r.w * 0.5, r.y + r.h * 0.52, 0.86, SKY_PALETTE.white, 'stacked', copy.brandName);
    });
  }

  // Right Hero Pane: Pure Sky Blue Stacked Sunburst Mark
  drawBentoTile(ctx, { x: rightX, y: 0, w: rightW, h: H }, SKY_PALETTE.skyBlue, (c, r) => {
    const scale = lerp(1.55, 1.15, splitP);
    drawSkyscannerLogo(c, r.x + r.w * 0.5, r.y + r.h * 0.5, scale, SKY_PALETTE.white, 'stacked', copy.brandName);
  });
}

// ============================================================================
// ACT 12 (57.10s – 61.033s): CONCRETE SUBWAY BOOKEND & SKY BLUE FINALE
// ============================================================================
function renderAct12(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  layers: SkyLayerFlags,
  copy: SkyCustomCopy,
  emp: boolean
): void {
  // Phase 1 (57.10 – 58.65s): Symmetrical Concrete Subway Corridor Framing "JOURNEY BEGINS"
  if (t < 58.65) {
    const push = lerp(1.0, 1.12, invLerp(57.1, 58.65, t));

    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(push, push);
    ctx.translate(-W * 0.5, -H * 0.5);

    // Architectural concrete corridor back wall
    ctx.fillStyle = '#C7C5C0';
    ctx.fillRect(0, 0, W, H);

    // Perspective concrete side walls
    ctx.fillStyle = '#AAA8A2';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * 0.14, H * 0.12);
    ctx.lineTo(W * 0.14, H * 0.86);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W * 0.86, H * 0.12);
    ctx.lineTo(W * 0.86, H * 0.86);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Ribbed concrete ceiling
    ctx.fillStyle = '#9D9B96';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W * 0.86, H * 0.12);
    ctx.lineTo(W * 0.14, H * 0.12);
    ctx.closePath();
    ctx.fill();

    // Concrete floor with symmetrical yellow tactile safety strips
    ctx.fillStyle = '#96948E';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(W * 0.14, H * 0.86);
    ctx.lineTo(W * 0.86, H * 0.86);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#D9B64E';
    ctx.beginPath();
    ctx.moveTo(W * 0.12, H);
    ctx.lineTo(W * 0.24, H * 0.86);
    ctx.lineTo(W * 0.265, H * 0.86);
    ctx.lineTo(W * 0.165, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W * 0.88, H);
    ctx.lineTo(W * 0.76, H * 0.86);
    ctx.lineTo(W * 0.735, H * 0.86);
    ctx.lineTo(W * 0.835, H);
    ctx.closePath();
    ctx.fill();

    // Recessed Black-Bezel Wide LED Billboard showing Opening Black-Sand Beach Bookend!
    const bx = W * 0.19;
    const by = H * 0.19;
    const bw = W * 0.62;
    const bh = H * 0.56;
    ctx.fillStyle = '#0D0E12';
    ctx.fillRect(bx - 14, by - 14, bw + 28, bh + 28);
    drawScenicPlate(ctx, bx, by, bw, bh, 'black-sand-beach', t, layers.scenicPlates, 1.04);

    ctx.fillStyle = SKY_PALETTE.white;
    ctx.font = `800 58px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, copy.finaleWord, bx + bw * 0.5, by + bh * 0.5, -0.05, 'center');
    drawSkyscannerLogo(ctx, bx + bw * 0.5, by + bh * 0.82, 0.55, SKY_PALETTE.white, 'horizontal', copy.brandName);

    ctx.restore();
    return;
  }

  // Phase 2 (58.65 – 61.033s): Pure Skyscanner Sky Blue Centered Lockup Resolve
  ctx.fillStyle = SKY_PALETTE.skyBlue;
  ctx.fillRect(0, 0, W, H);

  const settle = actEase(t, 58.65, 59.5, emp);
  const logoScale = lerp(1.1, 1.0, settle);
  drawSkyscannerLogo(ctx, W * 0.5, H * 0.5, logoScale * 1.15, SKY_PALETTE.white, 'horizontal', copy.brandName);
}
