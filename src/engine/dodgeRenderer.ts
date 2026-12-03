import {
  DODGE_COLORS,
  DODGE_DURATION,
  DodgeCustomCopy,
  DodgeLayerFlags,
} from './dodgeTimeline';
import {
  dcEaseInCubic,
  dcEaseOutCubic,
  dcNorm,
  drawMaskedSpecLine,
  drawVintageFilmDust,
  drawWideDisplayLine,
  ensureDodgeAssetsLoaded,
  lerpDodgeBackdrop,
  sampleMonotoneCurve,
} from './dodgeMotionSystem';
import { AspectMode } from './timeline';

// =============================================================================
// EXACT PASS-2 PIXEL-TRACKED MOTION CURVES (720×1280 NATIVE SPACE, 6.000s LOOP)
// =============================================================================

/** Hero Charger vertical offset dy(t) relative to peak (y=640). Rest=+272px, Peak=0px. */
const HERO_CAR_DY_KNOTS: readonly (readonly [number, number])[] = [
  [0.0, 272],
  [0.167, 271],
  [0.333, 268],
  [0.533, 261],
  [0.667, 252],
  [0.8, 236],
  [0.867, 224],
  [0.933, 205],
  [0.967, 189],
  [1.0, 162],
  [1.033, 113],
  [1.067, 82],
  [1.1, 65],
  [1.2, 38],
  [1.333, 21],
  [1.467, 11],
  [1.6, 5],
  [1.733, 2],
  [1.867, 0],
  [3.6, 0],
  [3.733, 2],
  [3.867, 5],
  [4.0, 10],
  [4.133, 19],
  [4.267, 35],
  [4.333, 49],
  [4.4, 69],
  [4.433, 85],
  [4.467, 109],
  [4.5, 144],
  [4.533, 175],
  [4.567, 194],
  [4.667, 226],
  [4.8, 247],
  [4.933, 258],
  [5.067, 265],
  [5.2, 269],
  [5.333, 271],
  [5.5, 272],
  [6.0, 272],
];

/**
 * Yellow Sun Disc progress u(t) along the exact Pass 2 Kasa-fitted 61° diagonal:
 * u=0 => hidden behind left fender (-25, 945), u=1 => peak (86.9, 737.9), constant R=173.3px.
 */
const SUN_RISE_KNOTS: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [1.08, 0.0],
  [1.133, 0.18],
  [1.2, 0.35],
  [1.267, 0.53],
  [1.333, 0.67],
  [1.4, 0.77],
  [1.467, 0.85],
  [1.533, 0.91],
  [1.6, 0.95],
  [1.667, 0.975],
  [1.76, 0.995],
  [1.867, 1.0],
  [3.76, 1.0],
  [3.867, 0.965],
  [3.933, 0.928],
  [4.0, 0.875],
  [4.067, 0.805],
  [4.133, 0.695],
  [4.2, 0.545],
  [4.267, 0.34],
  [4.333, 0.12],
  [4.4, 0.0],
  [6.0, 0.0],
];

/** Top Mini Side-Profile Charger scale s(t) from bottom-center tire anchor (355, 208). */
const MINI_CAR_SCALE_KNOTS: readonly (readonly [number, number])[] = [
  [0.0, 0.0],
  [1.86, 0.0],
  [1.933, 0.025],
  [2.0, 0.05],
  [2.067, 0.085],
  [2.133, 0.135],
  [2.2, 0.2],
  [2.267, 0.35],
  [2.333, 0.79],
  [2.4, 0.905],
  [2.467, 0.955],
  [2.533, 0.98],
  [2.6, 0.994],
  [2.7, 1.0],
  [5.14, 1.0],
  [5.2, 0.99],
  [5.267, 0.97],
  [5.333, 0.92],
  [5.4, 0.8],
  [5.467, 0.32],
  [5.533, 0.14],
  [5.6, 0.035],
  [5.65, 0.0],
  [6.0, 0.0],
];

/** Exact 3-frame (100ms) linear dissolve between Mustard Yellow and Archival Paper */
function getPaperMix(t: number): number {
  if (t < 0.9) return 0;
  if (t < 1.0) return dcNorm(t, 0.9, 1.0);
  if (t < 4.4) return 1;
  if (t < 4.5) return 1 - dcNorm(t, 4.4, 4.5);
  return 0;
}

/**
 * Renders one 60fps frame of Project 09: "1968 Dodge Charger Poster"
 */
export function renderDodgeFrame(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  rawTimeSec: number,
  layers: DodgeLayerFlags,
  copy: DodgeCustomCopy,
  aspectMode: AspectMode,
  customHeroCar?: HTMLImageElement | null,
  customProfileCar?: HTMLImageElement | null
): void {
  const t = ((rawTimeSec % DODGE_DURATION) + DODGE_DURATION) % DODGE_DURATION;
  const assets = ensureDodgeAssetsLoaded();
  const heroImg = customHeroCar ?? assets.heroCar;
  const profileImg = customProfileCar ?? assets.profileCar;

  // Logical poster space is exact 720 × 1280
  const POSTER_W = 720;
  const POSTER_H = 1280;

  ctx.save();

  // Compute stage transform (native 9:16 fills full canvas; 16:9 centers poster cleanly on dark archival matte)
  let scale = canvasW / POSTER_W;
  let offsetX = 0;
  let offsetY = 0;

  if (aspectMode === '16:9' || canvasW / canvasH > POSTER_W / POSTER_H + 0.05) {
    ctx.fillStyle = DODGE_COLORS.matteDark;
    ctx.fillRect(0, 0, canvasW, canvasH);
    scale = canvasH / POSTER_H;
    const drawW = POSTER_W * scale;
    offsetX = (canvasW - drawW) * 0.5;
    offsetY = 0;

    // Soft ambient warm halo behind centered vertical poster in 16:9 view
    const pm = getPaperMix(t);
    const halo = ctx.createRadialGradient(
      canvasW * 0.5,
      canvasH * 0.5,
      drawW * 0.25,
      canvasW * 0.5,
      canvasH * 0.5,
      canvasW * 0.55
    );
    halo.addColorStop(0, pm > 0.5 ? 'rgba(239, 234, 233, 0.08)' : 'rgba(224, 174, 41, 0.14)');
    halo.addColorStop(1, 'rgba(12, 11, 10, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, canvasW, canvasH);

    ctx.beginPath();
    ctx.rect(offsetX, offsetY, drawW, canvasH);
    ctx.clip();
  } else {
    scale = Math.max(canvasW / POSTER_W, canvasH / POSTER_H);
    offsetX = (canvasW - POSTER_W * scale) * 0.5;
    offsetY = (canvasH - POSTER_H * scale) * 0.5;
  }

  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // ===========================================================================
  // LAYER 1: FULL-BLEED BACKDROP (#E0AE29 Mustard ↔ #EFEAE9 Archival Paper)
  // ===========================================================================
  const paperMix = getPaperMix(t);
  ctx.fillStyle = lerpDodgeBackdrop(paperMix);
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);

  // ===========================================================================
  // LAYER 2: RISING & SETTING CONSTANT-RADIUS YELLOW SUN DISC (BEHIND CAR!)
  // ===========================================================================
  const heroDy = sampleMonotoneCurve(t, HERO_CAR_DY_KNOTS);
  const sunU = sampleMonotoneCurve(t, SUN_RISE_KNOTS);

  if (layers.sunDisc && sunU > 0.002 && paperMix > 0.02) {
    const sunR = 173.3;
    const sunCx = -25 + (86.9 - -25) * sunU;
    const sunCy = 945 + (737.9 - 945) * sunU;

    ctx.save();
    // Clip above the concrete horizon line so the sun never leaks below the car if layer toggled
    const horizonY = 782 + heroDy;
    ctx.beginPath();
    ctx.rect(0, 0, POSTER_W, horizonY + 120);
    ctx.clip();

    ctx.globalAlpha = paperMix;
    ctx.fillStyle = DODGE_COLORS.mustard;
    ctx.beginPath();
    ctx.arc(sunCx, sunCy, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===========================================================================
  // LAYER 3: WIDE EXTENDED FOREST-GREEN HERO TYPOGRAPHY ("DODGE" / "CHARGER")
  // ===========================================================================
  if (layers.heroTypography) {
    // "DODGE": exact Pass 2 ink bounds y=[446..533] (h=88px), x=[89..623] (w=535px, cx=356)
    drawWideDisplayLine(ctx, copy.brandTitle || 'DODGE', {
      anchorX: 356,
      align: 'center',
      baselineY: 533,
      fontSize: 120,
      fontWeight: 800,
      scaleX: 1.24,
      letterSpacing: 1.5,
      color: DODGE_COLORS.forest,
      timeSec: t,
      enterStart: 1.07,
      staggerSec: 0.062,
      charDurSec: 0.44,
      slidePx: 32,
      exitStart: 4.333,
      exitEnd: 4.533,
      maxWidth: 600,
    });

    // "CHARGER": exact Pass 2 ink bounds y=[544..572] (h=29px), right-aligned flush at x=623
    drawWideDisplayLine(ctx, copy.modelSubtitle || 'CHARGER', {
      anchorX: 623,
      align: 'right',
      baselineY: 572,
      fontSize: 40,
      fontWeight: 700,
      scaleX: 1.28,
      letterSpacing: 1.4,
      color: DODGE_COLORS.forestSpec,
      timeSec: t,
      enterStart: 1.33,
      staggerSec: 0.046,
      charDurSec: 0.25,
      slidePx: 16,
      exitStart: 4.333,
      exitEnd: 4.533,
      maxWidth: 420,
    });
  }

  // ===========================================================================
  // LAYER 4: TOP MINI SIDE-PROFILE 1968 CHARGER (SCALES FROM TIRE LINE y=208)
  // ===========================================================================
  const miniScale = sampleMonotoneCurve(t, MINI_CAR_SCALE_KNOTS);
  if (layers.miniProfileCar && miniScale > 0.004) {
    // Extracted /assets/charger-profile.png is 380×120 from x=[165..545], y=[112..232].
    // Anchor at tire ground-contact center: global (355, 208) => local (190, 96).
    const anchorX = 355;
    const anchorY = 208;

    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.scale(miniScale, miniScale);

    if (profileImg && profileImg.complete && profileImg.naturalWidth > 0) {
      if (customProfileCar) {
        // Fit any user-uploaded side profile PNG cleanly into 365×104 box above tire line
        const maxW = 365;
        const maxH = 104;
        const imgAspect = profileImg.naturalWidth / Math.max(1, profileImg.naturalHeight);
        let drawW = maxW;
        let drawH = drawW / imgAspect;
        if (drawH > maxH) {
          drawH = maxH;
          drawW = drawH * imgAspect;
        }
        // Subtle studio contact shadow under custom car
        const shad = ctx.createRadialGradient(0, 4, 8, 0, 4, drawW * 0.46);
        shad.addColorStop(0, 'rgba(18, 22, 16, 0.34)');
        shad.addColorStop(1, 'rgba(18, 22, 16, 0)');
        ctx.fillStyle = shad;
        ctx.beginPath();
        ctx.ellipse(0, 4, drawW * 0.48, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.drawImage(profileImg, -drawW * 0.5, -drawH, drawW, drawH);
      } else {
        ctx.drawImage(profileImg, -190, -96, 380, 120);
      }
    }
    ctx.restore();
  }

  // ===========================================================================
  // LAYER 5: MASKED VERTICAL SLIDE-DOWN SPEC LINE ("1968 | V8 | 375 HP")
  // ===========================================================================
  if (layers.specMaskReveal) {
    drawMaskedSpecLine(ctx, copy.specLine || '1968 | V8 | 375 HP', {
      centerX: 360,
      topY: 236,
      height: 24,
      fontSize: 28,
      scaleX: 1.24,
      color: DODGE_COLORS.forestSpec,
      timeSec: t,
    });
  }

  // ===========================================================================
  // LAYER 6: HERO 1968 DODGE CHARGER + WET REFLECTIVE CONCRETE FLOOR
  // ===========================================================================
  const heroDrawY = 640 + heroDy;

  if (!layers.windowTransparency && layers.sunDisc) {
    // Optional diagnostic toggle: show solid matte behind car cabin windows if user toggles transparency OFF
    ctx.save();
    ctx.fillStyle = lerpDodgeBackdrop(paperMix);
    ctx.beginPath();
    ctx.moveTo(100, heroDrawY + 95);
    ctx.lineTo(220, heroDrawY + 26);
    ctx.lineTo(395, heroDrawY + 26);
    ctx.lineTo(425, heroDrawY + 95);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
    if (customHeroCar) {
      // Fit user-uploaded hero car photo cleanly into the lower hero composition
      const targetW = POSTER_W;
      const targetH = POSTER_H - heroDrawY;
      const imgAspect = heroImg.naturalWidth / Math.max(1, heroImg.naturalHeight);
      let drawW = targetW;
      let drawH = drawW / imgAspect;
      if (drawH < targetH) {
        drawH = targetH;
        drawW = drawH * imgAspect;
      }
      ctx.drawImage(heroImg, (POSTER_W - drawW) * 0.5, heroDrawY, drawW, drawH);
    } else {
      ctx.drawImage(heroImg, 0, heroDrawY, 720, 640);
      // Extend bottom wet-concrete edge cleanly if sub-pixel rounding leaves 1px gap
      if (heroDrawY + 640 < POSTER_H) {
        ctx.fillStyle = '#6B6B6B';
        ctx.fillRect(0, heroDrawY + 639, POSTER_W, POSTER_H - (heroDrawY + 639) + 2);
      }
    }
  } else {
    // Graceful dark-concrete placeholder only for the first millisecond while PNG decodes
    ctx.fillStyle = '#3A3D39';
    ctx.fillRect(0, heroDrawY + 145, POSTER_W, POSTER_H - heroDrawY);
  }

  // ===========================================================================
  // LAYER 7: VINTAGE 16MM ARCHIVAL FILM DUST & SPECKLES (FULL POSTER)
  // ===========================================================================
  if (layers.vintageFilmDust) {
    drawVintageFilmDust(ctx, POSTER_W, POSTER_H, t, paperMix);
  }

  // Subtle unused-import guard for dcEaseInCubic / dcEaseOutCubic? Both used in dodgeMotionSystem;
  // keep a subtle 1-frame micro-vignette around the 16:9 poster frame if needed.
  void dcEaseInCubic;
  void dcEaseOutCubic;

  ctx.restore();
}
