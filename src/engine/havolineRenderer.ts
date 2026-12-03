import { AspectMode, clamp, invLerp, lerp } from './timeline';
import {
  HAVOLINE_COLORS,
  HAVOLINE_DURATION,
  HavolineCustomCopy,
  HavolineLayerFlags,
} from './havolineTimeline';
import {
  HAVOLINE_FONT,
  drawBottleContactShadow,
  drawCleanerPistonsIcon,
  drawEndcardLockup,
  drawOilBottle,
  drawOilFlowIcon,
  drawProtectionShieldIcon,
  drawStudioBacklight,
  havOut,
  havPop,
} from './havolineMotionSystem';

/* ============================================================================
 * HELPER: Fit-checked heavy uppercase text + opposing horizontal slide headline
 * ============================================================================ */
function drawFittedBoldText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  baseSize: number,
  maxWidth: number,
  weight: string | number = 900
): void {
  if (!text) return;
  let size = baseSize;
  ctx.font = `${weight} ${size}px ${HAVOLINE_FONT}`;
  const measured = ctx.measureText(text).width;
  if (measured > maxWidth && measured > 0) {
    size = baseSize * (maxWidth / measured);
    ctx.font = `${weight} ${size}px ${HAVOLINE_FONT}`;
  }
  ctx.fillText(text, x, y);
}

/**
 * Signature Havoline 2-line feature headline (verified in Pass 3 micro-strips):
 * Line 1 slides in from the RIGHT (+95px -> 0), Line 2 slides in from the LEFT (-95px -> 0)
 * while fading smoothly from 0 -> 1.
 */
function drawOpposingHeadline(
  ctx: CanvasRenderingContext2D,
  line1: string,
  line2: string,
  cx: number,
  y1: number,
  y2: number,
  s: number,
  enterP: number,
  enableSlide: boolean
): void {
  const alpha = clamp(enterP * 1.25, 0, 1);
  if (alpha <= 0.005) return;

  const slideOffset = enableSlide ? lerp(95 * s, 0, havOut(enterP)) : 0;
  const maxW = 630 * s;

  ctx.save();
  ctx.fillStyle = HAVOLINE_COLORS.white;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = alpha;

  drawFittedBoldText(ctx, line1.toUpperCase(), cx + slideOffset, y1, 48 * s, maxW, 900);
  drawFittedBoldText(ctx, line2.toUpperCase(), cx - slideOffset, y2, 48 * s, maxW, 900);
  ctx.restore();
}

/* ============================================================================
 * ACT 01 (0.00s – 3.16s): STOMP KINETIC OPENER ("WANT / LONGER / ENGINE / LIFE?")
 * Pure flat #FE0000 red. Word 1 blasts in from 4.6x macro blur, then every word
 * hard-cuts on beat with a smooth continuous linear dolly pull-back.
 * ============================================================================ */
function renderAct01KineticOpener(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  t: number,
  layers: HavolineLayerFlags,
  copy: HavolineCustomCopy
): void {
  if (t < 0.12) return; // 0.00s–0.12s: pure red intro frames

  const rawWords = (copy.openerWords || 'WANT, LONGER, ENGINE, LIFE?')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean);
  const words = [
    rawWords[0] || 'WANT',
    rawWords[1] || 'LONGER',
    rawWords[2] || 'ENGINE',
    rawWords[3] || 'LIFE?',
  ];

  let word = words[0];
  let scale = 1;
  let alpha = 1;
  let radialSmear = 0;

  if (t < 1.0) {
    // Word 1: "WANT" — giant 4.6x macro zoom-slam (0.12s–0.40s) -> linear pull-back (0.40s–1.00s)
    word = words[0];
    if (t < 0.4) {
      const p = havOut(invLerp(0.12, 0.4, t));
      scale = lerp(4.6, 1.0, p);
      alpha = clamp(invLerp(0.12, 0.34, t), 0.04, 1);
      radialSmear = (1 - p) * 0.85;
    } else {
      scale = lerp(1.0, 0.89, invLerp(0.4, 1.0, t));
    }
  } else if (t < 1.64) {
    // Word 2: "LONGER" — hard cut + steady pull-back
    word = words[1];
    scale = lerp(1.04, 0.9, invLerp(1.0, 1.64, t));
  } else if (t < 2.28) {
    // Word 3: "ENGINE" — hard cut + steady pull-back
    word = words[2];
    scale = lerp(1.02, 0.88, invLerp(1.64, 2.28, t));
  } else {
    // Word 4: "LIFE?" — hard cut + steady pull-back
    word = words[3];
    scale = lerp(1.0, 0.8, invLerp(2.28, 3.16, t));
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = HAVOLINE_COLORS.white;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = 610 * s;
  if (layers.directionalMotionBlur && radialSmear > 0.04) {
    const taps = 6;
    for (let i = taps - 1; i >= 0; i--) {
      const f = i / (taps - 1);
      const tapScale = scale * (1 + f * radialSmear * 0.28);
      ctx.save();
      ctx.scale(tapScale, tapScale);
      ctx.globalAlpha = clamp(alpha * (i === 0 ? 0.62 : 0.16 * (1 - f * 0.45)), 0, 1);
      drawFittedBoldText(ctx, word.toUpperCase(), 0, 0, 108 * s, maxW, 900);
      ctx.restore();
    }
  } else {
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    drawFittedBoldText(ctx, word.toUpperCase(), 0, 0, 108 * s, maxW, 900);
  }
  ctx.restore();
}

/* ============================================================================
 * ACT 02 (3.16s – 6.28s): HERO BOTTLE SLAM-OUT + 3-LINE MIXED-WEIGHT HEADLINE
 * ============================================================================ */
function renderAct02HeroBottle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cx: number,
  s: number,
  rx: (x: number) => number,
  ry: (y: number) => number,
  t: number,
  layers: HavolineLayerFlags,
  copy: HavolineCustomCopy,
  customBottleImg: HTMLImageElement | null
): void {
  if (t >= 6.24) return; // Clean 1-frame empty red hard-cut reset at 6.24s–6.28s

  // 1. Jug zoom-slam from 3.55x macro blur -> 704px hero -> continuous linear pull-back to 596px
  let jugH: number;
  let jugCy: number;
  let zoomBlur = 0;
  let haloIntensity = 1;
  let shadowAlpha = 1;

  if (t < 3.56) {
    const p = havOut(invLerp(3.16, 3.56, t));
    jugH = lerp(2520 * s, 704 * s, p);
    jugCy = lerp(ry(640), ry(792), p);
    zoomBlur = clamp(1 - p, 0, 1);
    haloIntensity = clamp(invLerp(3.26, 3.54, t), 0, 1);
    shadowAlpha = clamp(invLerp(3.42, 3.56, t), 0, 1);
  } else {
    const p = invLerp(3.56, 6.24, t);
    jugH = lerp(704 * s, 596 * s, p);
    jugCy = lerp(ry(792), ry(778), p);
  }

  const jugCx = rx(370);

  if (layers.studioBacklight) {
    drawStudioBacklight(ctx, width, height, jugCx, jugCy, 420 * s * (jugH / (704 * s)), haloIntensity);
  }

  // 3-Line Mixed-Weight Headline ("GET IT WITH" Light 300 / "HAVOLINE FORMULA" 900 / "SAE 20W-50" 900)
  const textP = clamp(invLerp(3.24, 3.66, t), 0, 1);
  if (textP > 0.01) {
    ctx.save();
    ctx.fillStyle = HAVOLINE_COLORS.white;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = textP;
    const maxW = 635 * s;
    drawFittedBoldText(ctx, (copy.heroLine1 || 'GET IT WITH').toUpperCase(), cx, ry(162), 46 * s, maxW, 300);
    drawFittedBoldText(ctx, (copy.heroLine2 || 'HAVOLINE FORMULA').toUpperCase(), cx, ry(218), 49 * s, maxW, 900);
    drawFittedBoldText(ctx, (copy.heroLine3 || 'SAE 20W-50').toUpperCase(), cx, ry(274), 50 * s, maxW, 900);
    ctx.restore();
  }

  const estW = jugH * (470 / 726);
  if (layers.contactShadow) {
    drawBottleContactShadow(ctx, jugCx, jugCy + jugH * 0.495, estW, shadowAlpha);
  }

  drawOilBottle(ctx, copy.bottlePreset, customBottleImg, jugCx, jugCy, jugH, {
    zoomBlur,
    enableBlur: layers.directionalMotionBlur,
  });
}

/* ============================================================================
 * ACT 03 (6.28s – 10.00s): SUPERIOR ENGINE PROTECTION + RIGHT-TO-LEFT CLOSE-UP PAN
 * ============================================================================ */
function renderAct03ProtectionPan(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cx: number,
  s: number,
  rx: (x: number) => number,
  ry: (y: number) => number,
  t: number,
  layers: HavolineLayerFlags,
  copy: HavolineCustomCopy,
  customBottleImg: HTMLImageElement | null
): void {
  if (t < 6.32 || t >= 9.96) return; // Clean 1-frame empty red reset beats

  const jugH = 1140 * s;
  const jugW = jugH * (470 / 726);
  const jugCy = ry(608) + jugH * 0.5; // Cap top locked at exact y = 608px!

  let xLeft = 740;
  let blurX = 0;
  let jugVisible = false;

  if (t >= 6.4) {
    jugVisible = true;
    if (t < 6.88) {
      const p = havOut(invLerp(6.4, 6.88, t));
      xLeft = lerp(740, 175, p);
      blurX = (1 - p) * 115 * s;
    } else {
      // Exact Pass 2 linear tracking velocity: -115 px/sec right-to-left!
      xLeft = 175 - (t - 6.88) * 115;
    }
  }

  const jugCx = rx(xLeft) + jugW * 0.5;

  // Warm radial studio backlight tracking behind the close-up jug
  if (layers.studioBacklight) {
    const haloP = clamp(invLerp(6.32, 6.68, t), 0, 1);
    drawStudioBacklight(ctx, width, height, clamp(jugCx, rx(180), rx(580)), ry(910), 470 * s, haloP * 0.95);
  }

  // Opposing horizontal slide-fade headline
  const textP = clamp(invLerp(6.36, 6.84, t), 0, 1);
  drawOpposingHeadline(
    ctx,
    copy.feat1Line1 || 'SUPERIOR ENGINE',
    copy.feat1Line2 || 'PROTECTION',
    cx,
    ry(164),
    ry(220),
    s,
    textP,
    layers.opposingHeadlineSlides
  );

  // Golden Shield + Twin Gears + Checkmark Icon (elastic scale pop)
  if (layers.featureIcons) {
    const iconP = invLerp(6.32, 6.8, t);
    drawProtectionShieldIcon(
      ctx,
      cx,
      ry(396),
      192 * s,
      havPop(iconP),
      clamp(iconP * 3.5, 0, 1)
    );
  }

  // Close-up bottle panning right-to-left
  if (jugVisible) {
    drawOilBottle(ctx, copy.bottlePreset, customBottleImg, jugCx, jugCy, jugH, {
      blurX,
      enableBlur: layers.directionalMotionBlur,
    });
  }
}

/* ============================================================================
 * ACT 04 (10.00s – 13.68s): SMOOTHER OIL FLOW + TINY-TO-HERO PUSH-IN
 * ============================================================================ */
function renderAct04SmootherFlow(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cx: number,
  s: number,
  rx: (x: number) => number,
  ry: (y: number) => number,
  t: number,
  layers: HavolineLayerFlags,
  copy: HavolineCustomCopy,
  customBottleImg: HTMLImageElement | null
): void {
  if (t < 10.04 || t >= 13.64) return; // Clean 1-frame empty red reset beats

  let jugH: number;
  let jugCy: number;
  let haloIntensity = 1;

  if (t < 10.64) {
    const p = havOut(invLerp(10.04, 10.64, t));
    jugH = lerp(100 * s, 536 * s, p);
    jugCy = lerp(ry(896), ry(898), p);
    haloIntensity = p;
  } else {
    // Exact Pass 2 linear push-in creep: h 536px -> 648px (+21%!)
    const p = invLerp(10.64, 13.64, t);
    jugH = lerp(536 * s, 648 * s, p);
    jugCy = lerp(ry(898), ry(908), p);
  }

  const jugCx = rx(368);

  if (layers.studioBacklight) {
    drawStudioBacklight(ctx, width, height, jugCx, jugCy, 390 * s * (jugH / (580 * s)), haloIntensity);
  }

  const textP = clamp(invLerp(10.08, 10.68, t), 0, 1);
  drawOpposingHeadline(
    ctx,
    copy.feat2Line1 || 'SMOOTHER',
    copy.feat2Line2 || 'OIL FLOW',
    cx,
    ry(164),
    ry(220),
    s,
    textP,
    layers.opposingHeadlineSlides
  );

  if (layers.featureIcons) {
    const iconP = invLerp(10.04, 10.56, t);
    drawOilFlowIcon(ctx, cx, ry(396), 192 * s, havPop(iconP), clamp(iconP * 3.5, 0, 1));
  }

  const estW = jugH * (470 / 726);
  if (layers.contactShadow) {
    drawBottleContactShadow(ctx, jugCx, jugCy + jugH * 0.495, estW, clamp(haloIntensity, 0, 1));
  }

  drawOilBottle(ctx, copy.bottlePreset, customBottleImg, jugCx, jugCy, jugH, {
    enableBlur: layers.directionalMotionBlur,
  });
}

/* ============================================================================
 * ACT 05 (13.68s – 17.40s): CLEANER ENGINE + LEFT-TO-RIGHT COUNTER-PAN
 * ============================================================================ */
function renderAct05CleanerCounterPan(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cx: number,
  s: number,
  rx: (x: number) => number,
  ry: (y: number) => number,
  t: number,
  layers: HavolineLayerFlags,
  copy: HavolineCustomCopy,
  customBottleImg: HTMLImageElement | null
): void {
  if (t < 13.72 || t >= 17.36) return; // Clean 1-frame empty red reset beats

  const jugH = 1085 * s;
  const jugW = jugH * (470 / 726);
  const jugCy = ry(656) + jugH * 0.5; // Cap top locked at exact y = 656px!

  let xLeft: number;
  let blurX = 0;

  if (t < 14.24) {
    const p = havOut(invLerp(13.72, 14.24, t));
    xLeft = lerp(-560, 0, p);
    blurX = (1 - p) * 115 * s;
  } else {
    // Exact Pass 2 linear left-to-right counter-pan: +88 px/sec!
    xLeft = (t - 14.24) * 88;
  }

  const jugCx = rx(xLeft) + jugW * 0.5;

  if (layers.studioBacklight) {
    const haloP = clamp(invLerp(13.72, 14.08, t), 0, 1);
    drawStudioBacklight(ctx, width, height, clamp(jugCx, rx(150), rx(560)), ry(940), 460 * s, haloP * 0.95);
  }

  const textP = clamp(invLerp(13.74, 14.32, t), 0, 1);
  drawOpposingHeadline(
    ctx,
    copy.feat3Line1 || 'CLEANER',
    copy.feat3Line2 || 'ENGINE',
    cx,
    ry(164),
    ry(220),
    s,
    textP,
    layers.opposingHeadlineSlides
  );

  if (layers.featureIcons) {
    const iconP = invLerp(13.72, 14.2, t);
    drawCleanerPistonsIcon(ctx, cx, ry(396), 192 * s, havPop(iconP), clamp(iconP * 3.5, 0, 1));
  }

  drawOilBottle(ctx, copy.bottlePreset, customBottleImg, jugCx, jugCy, jugH, {
    blurX,
    enableBlur: layers.directionalMotionBlur,
  });
}

/* ============================================================================
 * ACT 06 (17.40s – 19.72s): CLEAN HERO BOTTLE VERTICAL ROCKET RISE
 * ============================================================================ */
function renderAct06VerticalRise(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  s: number,
  rx: (x: number) => number,
  ry: (y: number) => number,
  t: number,
  layers: HavolineLayerFlags,
  copy: HavolineCustomCopy,
  customBottleImg: HTMLImageElement | null
): void {
  const jugH = 720 * s;
  const jugW = jugH * (470 / 726);
  const jugCx = rx(364);

  let yTop: number;
  let blurY = 0;

  if (t < 17.92) {
    const p = havOut(invLerp(17.4, 17.92, t));
    yTop = lerp(1200, 480, p);
    blurY = (1 - p) * 140 * s;
  } else {
    // Exact Pass 2 steady upward glide: -104 px/sec!
    yTop = 480 - (t - 17.92) * 104;
  }

  const jugCy = ry(yTop) + jugH * 0.5;

  if (layers.studioBacklight) {
    drawStudioBacklight(ctx, width, height, jugCx, jugCy, 445 * s, 1.0);
  }

  if (layers.contactShadow) {
    const shAlpha = clamp(invLerp(17.64, 17.94, t), 0, 1);
    drawBottleContactShadow(ctx, jugCx, jugCy + jugH * 0.495, jugW, shAlpha);
  }

  drawOilBottle(ctx, copy.bottlePreset, customBottleImg, jugCx, jugCy, jugH, {
    blurY,
    enableBlur: layers.directionalMotionBlur,
  });
}

/* ============================================================================
 * ACT 07 (19.72s – 22.00s): PURE RED CALTEX HAVOLINE ENDCARD
 * ============================================================================ */
function renderAct07Endcard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  t: number,
  layers: HavolineLayerFlags,
  copy: HavolineCustomCopy
): void {
  if (!layers.endcardLockup) return;
  const p = invLerp(19.72, HAVOLINE_DURATION, t);
  const scale = lerp(1.07, 0.96, p);
  drawEndcardLockup(ctx, cx, cy, s, scale, copy.endBrandTop, copy.endBrandMain);
}

/* ============================================================================
 * MASTER 60FPS ENTRYPOINT — HAVOLINE OIL PROMO (0.000s – 22.000s)
 * ============================================================================ */
export function renderHavolineFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: HavolineLayerFlags,
  copy: HavolineCustomCopy,
  _aspect: AspectMode,
  customBottleImg: HTMLImageElement | null = null
): void {
  const t = ((timeSec % HAVOLINE_DURATION) + HAVOLINE_DURATION) % HAVOLINE_DURATION;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const s = Math.min(width / 720, height / 1280);
  const rx = (x720: number) => cx + (x720 - 360) * s;
  const ry = (y1280: number) => cy + (y1280 - 640) * s;

  ctx.save();
  // Pure studio crimson red foundation (#FE0000) across the full canvas
  ctx.fillStyle = HAVOLINE_COLORS.redBg;
  ctx.fillRect(0, 0, width, height);

  if (t < 3.16) {
    renderAct01KineticOpener(ctx, cx, cy, s, t, layers, copy);
  } else if (t < 6.28) {
    renderAct02HeroBottle(ctx, width, height, cx, s, rx, ry, t, layers, copy, customBottleImg);
  } else if (t < 10.0) {
    renderAct03ProtectionPan(ctx, width, height, cx, s, rx, ry, t, layers, copy, customBottleImg);
  } else if (t < 13.68) {
    renderAct04SmootherFlow(ctx, width, height, cx, s, rx, ry, t, layers, copy, customBottleImg);
  } else if (t < 17.4) {
    renderAct05CleanerCounterPan(ctx, width, height, cx, s, rx, ry, t, layers, copy, customBottleImg);
  } else if (t < 19.72) {
    renderAct06VerticalRise(ctx, width, height, s, rx, ry, t, layers, copy, customBottleImg);
  } else {
    renderAct07Endcard(ctx, cx, cy, s, t, layers, copy);
  }

  ctx.restore();
}
