import {
  EFS_XTREME_DURATION,
  EFS_XTREME_SHOCK_IMAGE_URL,
  EfsXtremeCustomCopy,
  EfsXtremeLayerFlags,
} from './efsXtremeTimeline';
import { clamp, invLerp, lerp } from './timeline';

/**
 * Project 33 — "EFS X-Treme: Obsidian Studio Shock Reveal"
 * Photorealistic Canvas 2D cylindrical studio relighting & 1:1 reverse-engineered choreography
 * of the 11.233s 9:16 obsidian luxury commercial using the real EFS X-Treme shock RGBA cutout.
 */

const REF_W = 720;
const REF_H = 1280;
const SHOCK_NATURAL_W = 248;
const SHOCK_NATURAL_H = 2176;
const SHOCK_ASPECT = SHOCK_NATURAL_W / SHOCK_NATURAL_H; // 0.11397
const EMBLEM_CENTER_Y_NORM = 0.794; // Exact vertical center of EFS X-TREME decal in PNG

function easeOutQuart(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 4);
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutSine(t: number): number {
  const c = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * c) - 1) * 0.5;
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

// --- Built-in EFS X-Treme Shock Preloader ---
let builtInShockImg: HTMLImageElement | null = null;
let shockPreloadStarted = false;

function ensureShockLoaded(): void {
  if (shockPreloadStarted || typeof window === 'undefined') return;
  shockPreloadStarted = true;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.onload = () => {
    builtInShockImg = img;
  };
  img.src = EFS_XTREME_SHOCK_IMAGE_URL;
}

function getActiveShockImage(customPhoto?: HTMLImageElement | null): HTMLImageElement | null {
  ensureShockLoaded();
  if (customPhoto && customPhoto.complete && customPhoto.naturalWidth > 0) {
    return customPhoto;
  }
  if (builtInShockImg && builtInShockImg.complete && builtInShockImg.naturalWidth > 0) {
    return builtInShockImg;
  }
  return null;
}

// --- Offscreen Cylindrical Relighting Buffer ---
let relightCanvas: HTMLCanvasElement | null = null;
let relightCtx: CanvasRenderingContext2D | null = null;

function ensureRelightBuffers(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!relightCanvas) {
    relightCanvas = document.createElement('canvas');
  }
  if (relightCanvas.width !== w || relightCanvas.height !== h) {
    relightCanvas.width = w;
    relightCanvas.height = h;
    relightCtx = relightCanvas.getContext('2d');
  }
  if (!relightCtx) return null;
  return { canvas: relightCanvas, ctx: relightCtx };
}

interface StudioLightRig {
  /** Key softbox azimuth in degrees: -90 = far left, 0 = dead front, +90 = far right */
  keyAngleDeg: number;
  /** Key softbox irradiance strength (0..1.3) */
  keyIntensity: number;
  /** Key specular tightness (higher = sharper vertical strip box) */
  keyTightness: number;
  /** Left studio edge rim strip light (0..1.2) */
  leftRim: number;
  /** Right studio edge rim strip light (0..1.2) */
  rightRim: number;
  /** Base shadow floor ambient (0.01..0.35) */
  ambient: number;
  /** Overall exposure multiplier (0..1, animated to 0 for Act 05 blackout) */
  exposure: number;
  /** Subtle specular white vertical bar strength (0..1) */
  specStrength: number;
  /** Optional subtle crimson studio bounce on rims */
  crimsonBounce: boolean;
  /** Whether dynamic relighting is enabled (layer flag) */
  enabled: boolean;
}

/**
 * Renders the real RGBA shock PNG onto an offscreen canvas with physically-inspired
 * 3D cylindrical normal chiaroscuro shading, material-aware specular strip-box sweeps,
 * and crisp white edge rim lights locked cleanly to the shock's exact alpha channel.
 */
function buildRelitShockCanvas(
  img: HTMLImageElement,
  rig: StudioLightRig
): HTMLCanvasElement | null {
  const W = SHOCK_NATURAL_W;
  const H = SHOCK_NATURAL_H;
  const buf = ensureRelightBuffers(W, H);
  if (!buf) return null;
  const { canvas, ctx } = buf;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, W, H);

  if (rig.exposure <= 0.004) {
    ctx.restore();
    return canvas;
  }

  // 1. Base real product photo
  ctx.drawImage(img, 0, 0, W, H);

  if (!rig.enabled) {
    if (rig.exposure < 0.999) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgba(0, 0, 0, ${(1 - rig.exposure).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    return canvas;
  }

  // 2. Cylindrical Normal-Mapped Studio Chiaroscuro Shadow Pass (multiply locked to alpha)
  const keyRad = (rig.keyAngleDeg * Math.PI) / 180;
  const lx = Math.sin(keyRad);
  const lz = Math.cos(keyRad);

  const shadeGrad = ctx.createLinearGradient(0, 0, W, 0);
  const stops = 20;
  for (let i = 0; i <= stops; i++) {
    const u = i / stops;
    const nx = u * 2 - 1; // -1 left edge .. +1 right edge
    const nz = Math.sqrt(Math.max(0.02, 1 - nx * nx));

    // Lambertian directional key light
    const ndotl = Math.max(0, nx * lx + nz * lz);
    const shapedKey = Math.pow(ndotl, rig.keyTightness) * rig.keyIntensity;

    // Grazing Fresnel rim illumination at cylinder silhouettes
    const fresnelLeft = Math.pow(clamp(1 - u / 0.34, 0, 1), 2.1) * rig.leftRim * 0.92;
    const fresnelRight = Math.pow(clamp((u - 0.66) / 0.34, 0, 1), 2.1) * rig.rightRim * 0.92;

    const totalLum = clamp((rig.ambient + shapedKey + fresnelLeft + fresnelRight) * rig.exposure, 0, 1.15);
    const rCh = Math.round(clamp(totalLum * 255, 0, 255));
    const gCh = Math.round(clamp(totalLum * (rig.crimsonBounce ? 244 : 255), 0, 255));
    const bCh = Math.round(clamp(totalLum * (rig.crimsonBounce ? 242 : 255), 0, 255));
    shadeGrad.addColorStop(u, `rgb(${rCh},${gCh},${bCh})`);
  }

  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = shadeGrad;
  ctx.fillRect(0, 0, W, H);

  // Re-clip strictly to original shock alpha mask after multiply
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(img, 0, 0, W, H);

  // 3. Sweeping Vertical Studio Softbox Specular Strip (screen locked to alpha)
  const specU = clamp(0.5 + 0.43 * Math.sin(keyRad * 0.85), 0.04, 0.96);
  const specAlpha = clamp(rig.specStrength * rig.exposure, 0, 1);

  if (specAlpha > 0.01) {
    ctx.globalCompositeOperation = 'source-atop';

    // Glossy crimson steel tube softbox reflection (y = 0.468 .. 0.896)
    const tubeSpec = ctx.createLinearGradient(0, 0, W, 0);
    const hw = 0.13;
    tubeSpec.addColorStop(0, 'rgba(255,255,255,0)');
    tubeSpec.addColorStop(clamp(specU - hw, 0, 1), 'rgba(255,255,255,0)');
    tubeSpec.addColorStop(clamp(specU - hw * 0.32, 0, 1), `rgba(255,244,240,${(0.32 * specAlpha).toFixed(3)})`);
    tubeSpec.addColorStop(specU, `rgba(255,255,255,${(0.72 * specAlpha).toFixed(3)})`);
    tubeSpec.addColorStop(clamp(specU + hw * 0.32, 0, 1), `rgba(255,244,240,${(0.32 * specAlpha).toFixed(3)})`);
    tubeSpec.addColorStop(clamp(specU + hw, 0, 1), 'rgba(255,255,255,0)');
    tubeSpec.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    // Paint full-height specular strip then mask to alpha
    ctx.fillStyle = tubeSpec;
    ctx.fillRect(0, H * 0.468, W, H * 0.428);

    // Satin rubber boot highlight (softer, slightly broader across ribs: y = 0.10 .. 0.468)
    const bootSpec = ctx.createLinearGradient(0, 0, W, 0);
    const bhw = 0.19;
    bootSpec.addColorStop(0, 'rgba(220,230,245,0)');
    bootSpec.addColorStop(clamp(specU - bhw, 0, 1), 'rgba(220,230,245,0)');
    bootSpec.addColorStop(specU, `rgba(235,242,255,${(0.32 * specAlpha).toFixed(3)})`);
    bootSpec.addColorStop(clamp(specU + bhw, 0, 1), 'rgba(220,230,245,0)');
    bootSpec.addColorStop(1, 'rgba(220,230,245,0)');
    ctx.fillStyle = bootSpec;
    ctx.fillRect(0, H * 0.095, W, H * 0.375);

    // Eyelet metallic catchlight (top & bottom)
    ctx.fillStyle = bootSpec;
    ctx.fillRect(0, 0, W, H * 0.1);
    ctx.fillRect(0, H * 0.896, W, H * 0.104);

    // 4. Razor-Sharp Dual Studio Edge Rim Strips (left & right outer edges)
    if (rig.leftRim * rig.exposure > 0.02) {
      const lr = clamp(rig.leftRim * rig.exposure, 0, 1);
      const lGrad = ctx.createLinearGradient(0, 0, W * 0.2, 0);
      lGrad.addColorStop(0, `rgba(255,255,255,${(0.76 * lr).toFixed(3)})`);
      lGrad.addColorStop(0.35, `rgba(240,245,255,${(0.32 * lr).toFixed(3)})`);
      lGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lGrad;
      ctx.fillRect(0, 0, W * 0.22, H);
    }

    if (rig.rightRim * rig.exposure > 0.02) {
      const rr = clamp(rig.rightRim * rig.exposure, 0, 1);
      const rGrad = ctx.createLinearGradient(W, 0, W * 0.8, 0);
      rGrad.addColorStop(0, `rgba(255,255,255,${(0.76 * rr).toFixed(3)})`);
      rGrad.addColorStop(0.35, `rgba(240,245,255,${(0.32 * rr).toFixed(3)})`);
      rGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rGrad;
      ctx.fillRect(W * 0.78, 0, W * 0.22, H);
    }

    ctx.restore();

    // Final exact alpha clip so zero specular pixels leak outside the shock silhouette!
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(img, 0, 0, W, H);
  }

  ctx.restore();
  return canvas;
}

/**
 * Draws the relit shock positioned by an arbitrary anchor point along its vertical axis
 * (anchorYNorm = 0.5 for center, 0.794 for EFS X-Treme emblem center, 1.0 for bottom eyelet).
 */
function drawPositionedShock(
  ctx: CanvasRenderingContext2D,
  relit: HTMLCanvasElement,
  cx: number,
  cy: number,
  drawW: number,
  rotationDeg: number,
  anchorYNorm = 0.5,
  alpha = 1
): void {
  if (alpha <= 0.005) return;
  const drawH = drawW / SHOCK_ASPECT;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(cx, cy);
  if (rotationDeg !== 0) {
    ctx.rotate((rotationDeg * Math.PI) / 180);
  }
  ctx.drawImage(relit, -drawW * 0.5, -drawH * anchorYNorm, drawW, drawH);
  ctx.restore();
}

/**
 * Act 05 Signature Reveal: Isolated Pure-Studio Illuminated EFS / X-TREME Wordmark
 * emerging cleanly dead-center on pure #000000 as the shock lights extinguish.
 */
function drawIsolatedLogoOutro(
  ctx: CanvasRenderingContext2D,
  copy: EfsXtremeCustomCopy,
  revealAlpha: number,
  settleT: number,
  crimsonBounce: boolean
): void {
  if (revealAlpha <= 0.005) return;

  const cx = REF_W * 0.5;
  const cy = REF_H * 0.5;
  const mainText = (copy.brandMain || 'EFS').toUpperCase().trim();
  const subText = (copy.brandSub || 'X-TREME').toUpperCase().trim();
  const tagText = (copy.tagline || '').toUpperCase().trim();

  ctx.save();
  ctx.globalAlpha = clamp(revealAlpha, 0, 1);

  // Subtle initial atmospheric studio bloom that settles cleanly into stark obsidian clarity
  const bloomStrength = (1 - settleT) * 0.32 + 0.06;
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 240);
  glow.addColorStop(
    0,
    crimsonBounce
      ? `rgba(220, 32, 26, ${(bloomStrength * 0.42).toFixed(3)})`
      : `rgba(255, 255, 255, ${(bloomStrength * 0.25).toFixed(3)})`
  );
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, cy - 260, REF_W, 520);

  // Slight razor-crisp scale lock-in (0.985 -> 1.000)
  const lockScale = lerp(0.985, 1.0, easeOutCubic(settleT));
  ctx.translate(cx, cy);
  ctx.scale(lockScale, lockScale);

  // Primary bold geometric pure-white wordmark ("EFS")
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = `rgba(255, 255, 255, ${(0.32 * (1 - settleT * 0.65)).toFixed(3)})`;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 94px "Inter", "Helvetica Neue", Arial, sans-serif';
  const mainY = subText ? -24 : 0;
  ctx.fillText(mainText, 0, mainY);

  if (subText) {
    // Crisp crimson & white horizontal hairline accent
    ctx.shadowBlur = 0;
    const lineW = 196;
    ctx.fillStyle = crimsonBounce ? '#E51D17' : 'rgba(255,255,255,0.85)';
    ctx.fillRect(-lineW * 0.5, 26, lineW, 3);

    // Secondary tracked bold sub-lockup ("X-TREME")
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "Inter", "Helvetica Neue", Arial, sans-serif';
    const spaced = subText.split('').join(' ');
    ctx.fillText(spaced, 0, 62);
  }

  if (tagText) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.font = '600 13px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(tagText.split('').join(' '), 0, subText ? 104 : 58);
  }

  ctx.restore();
}

// --- Master 60fps Renderer ---
export function renderEfsXtremeFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSeconds: number,
  layers: EfsXtremeLayerFlags,
  copy: EfsXtremeCustomCopy,
  customShockPhoto?: HTMLImageElement | null
): void {
  ensureShockLoaded();

  const t = ((timeSeconds % EFS_XTREME_DURATION) + EFS_XTREME_DURATION) % EFS_XTREME_DURATION;
  const shockImg = getActiveShockImage(customShockPhoto);

  // 1. Pitch-Black Obsidian Studio Void (#000000) edge-to-edge
  ctx.save();
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  // Fit 720×1280 9:16 logical stage proportionally into any preview/export canvas
  const scale = Math.min(width / REF_W, height / REF_H);
  const offsetX = (width - REF_W * scale) * 0.5;
  const offsetY = (height - REF_H * scale) * 0.5;
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Clip cleanly to the 720×1280 stage bounds
  ctx.beginPath();
  ctx.rect(0, 0, REF_W, REF_H);
  ctx.clip();

  if (!shockImg) {
    // Clean minimal fallback while PNG decodes on very first paint
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '600 14px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LOADING EFS X-TREME STUDIO ASSET...', REF_W * 0.5, REF_H * 0.5);
    ctx.restore();
    return;
  }

  // =========================================================================
  // ACT 01 (0.00s – 2.00s) & ACT 02 (2.00s – 4.633s)
  // Upright Hero on Reflective Floor -> Twin Anti-Parallel Macro Fly-In & Tilt
  // =========================================================================
  if (t < 4.633) {
    // Background hero shock + floor reflection (visible 0.00s -> 3.20s until eclipsed by macro twins)
    if (t < 3.25) {
      const sweepT = clamp(t / 2.0, 0, 1);
      const bgDim = 1 - easeInOutCubic(invLerp(2.55, 3.18, t));

      const heroRig: StudioLightRig = {
        keyAngleDeg: lerp(80, -34, easeInOutSine(sweepT)),
        keyIntensity: lerp(0.88, 1.15, easeOutCubic(sweepT)),
        keyTightness: lerp(2.6, 1.55, sweepT),
        leftRim: lerp(0.03, 0.92, easeInOutCubic(invLerp(0.55, 1.95, t))),
        rightRim: lerp(1.05, 0.78, sweepT),
        ambient: lerp(0.04, 0.2, sweepT),
        exposure: bgDim,
        specStrength: lerp(0.82, 0.95, sweepT),
        crimsonBounce: layers.crimsonRimBounce,
        enabled: layers.studioRimSweep,
      };

      const relitHero = buildRelitShockCanvas(shockImg, heroRig);
      if (relitHero) {
        const heroH = 1040;
        const heroW = heroH * SHOCK_ASPECT;
        drawPositionedShock(ctx, relitHero, REF_W * 0.5, REF_H * 0.5, heroW, 0, 0.5, bgDim);
      }
    }

    // ACT 02 Foreground Twin Anti-Parallel Macro Shocks (2.02s -> 4.633s)
    if (t >= 2.02 && layers.twinAntiParallel) {
      const flyP = easeOutQuart(invLerp(2.04, 3.12, t));
      const tiltP = easeInOutSine(invLerp(3.1, 4.633, t));

      // Both enter tilted -11.5° -> lock 0° at 3.12s -> co-rotate clockwise to +14.5° by 4.633s
      const rigAngleDeg = lerp(-11.5, 0, flyP) + lerp(0, 14.5, tiltP);

      // Massive macro width filling the 720px portrait frame side-by-side with razor black channel
      const macroW = lerp(218, 286, flyP);
      const halfSpreadX = lerp(555, 162, flyP); // 324px center-to-center -> 38px obsidian channel!

      // Counter-sliding motion along shared axis
      const counterSlide = lerp(-240, 0, flyP) + lerp(0, 195, tiltP);

      // Sweeping studio softbox light across both macro cylinders
      const twinKeyAngle = lerp(52, -32, invLerp(2.04, 4.633, t));

      // Right Foreground Shock (UPRIGHT 0°)
      const rightRig: StudioLightRig = {
        keyAngleDeg: twinKeyAngle,
        keyIntensity: 1.18,
        keyTightness: 1.65,
        leftRim: 0.96,
        rightRim: 0.72,
        ambient: 0.16,
        exposure: 1.0,
        specStrength: 0.95,
        crimsonBounce: layers.crimsonRimBounce,
        enabled: layers.studioRimSweep,
      };
      const relitRight = buildRelitShockCanvas(shockImg, rightRig);

      ctx.save();
      ctx.translate(REF_W * 0.5, REF_H * 0.5);
      ctx.rotate((rigAngleDeg * Math.PI) / 180);

      if (relitRight) {
        // Anchor at y=0.67 so both the ribbed boot transition, crimson tube, & EFS X-Treme decal fill the macro frame!
        drawPositionedShock(ctx, relitRight, halfSpreadX, -counterSlide, macroW, 0, 0.67, 1);
      }

      // Left Foreground Shock (UPSIDE-DOWN 180°) — mirror key light for coherent studio softbox direction!
      const leftRig: StudioLightRig = {
        keyAngleDeg: -twinKeyAngle,
        keyIntensity: 1.14,
        keyTightness: 1.65,
        leftRim: 0.72,
        rightRim: 0.96,
        ambient: 0.16,
        exposure: 1.0,
        specStrength: 0.92,
        crimsonBounce: layers.crimsonRimBounce,
        enabled: layers.studioRimSweep,
      };
      const relitLeft = buildRelitShockCanvas(shockImg, leftRig);
      if (relitLeft) {
        drawPositionedShock(ctx, relitLeft, -halfSpreadX, counterSlide, macroW, 180, 0.67, 1);
      }

      ctx.restore();
    }
  }

  // =========================================================================
  // ACT 03 (4.633s – 6.300s) — HARD CUT
  // Medium-Wide Floating Anti-Parallel Shocks Rotating Clockwise (+9° -> +20.5°)
  // =========================================================================
  else if (t < 6.3) {
    const p = clamp(invLerp(4.633, 6.3, t), 0, 1);
    const rigAngle = lerp(9.0, 20.5, p);
    const rigScale = lerp(1.0, 1.075, p);
    const shockW = 162 * rigScale;
    const halfSpreadX = 99 * rigScale; // crisp ~36px dark channel separating the two floating shocks
    const driftY = lerp(0, 72, p);
    const sweepKey = lerp(36, -24, p);

    ctx.save();
    ctx.translate(REF_W * 0.5, REF_H * 0.5);
    ctx.rotate((rigAngle * Math.PI) / 180);

    if (layers.twinAntiParallel) {
      // Left Floating Shock (UPSIDE-DOWN 180° — sits slightly higher-left, showing eyelet, badge, tube & boot)
      const leftRig: StudioLightRig = {
        keyAngleDeg: -sweepKey,
        keyIntensity: 1.12,
        keyTightness: 1.7,
        leftRim: 0.78,
        rightRim: 0.98,
        ambient: 0.14,
        exposure: 1.0,
        specStrength: 0.9,
        crimsonBounce: layers.crimsonRimBounce,
        enabled: layers.studioRimSweep,
      };
      const relitLeft = buildRelitShockCanvas(shockImg, leftRig);
      if (relitLeft) {
        drawPositionedShock(ctx, relitLeft, -halfSpreadX, -150 - driftY, shockW, 180, 0.52, 1);
      }
    }

    // Right Floating Shock (UPRIGHT 0° — hero foreground right, showing top eyelet, ribbed boot, crimson tube & emblem)
    const rightRig: StudioLightRig = {
      keyAngleDeg: sweepKey,
      keyIntensity: 1.18,
      keyTightness: 1.65,
      leftRim: 0.98,
      rightRim: 0.82,
      ambient: 0.15,
      exposure: 1.0,
      specStrength: 0.95,
      crimsonBounce: layers.crimsonRimBounce,
      enabled: layers.studioRimSweep,
    };
    const relitRight = buildRelitShockCanvas(shockImg, rightRig);
    if (relitRight) {
      drawPositionedShock(
        ctx,
        relitRight,
        layers.twinAntiParallel ? halfSpreadX : 0,
        115 + driftY,
        shockW,
        0,
        0.52,
        1
      );
    }

    ctx.restore();
  }

  // =========================================================================
  // ACT 04 (6.300s – 8.533s) & ACT 05 (8.533s – 11.233s) — HARD CUT
  // Upright Macro Push-In Centered on EFS X-Treme Emblem -> Studio Light Extinguish
  // -> Isolated Illuminated EFS / X-TREME Signature in Pure #000000 Void
  // =========================================================================
  else {
    const pushP = easeOutCubic(invLerp(6.3, 8.65, t));
    const macroW = lerp(318, 362, pushP);

    // Light sweep rolls left (-68°) -> across EFS X-Treme badge (0° at 7.45s) -> right (+62°)
    const sweepP = clamp(invLerp(6.3, 8.533, t), 0, 1);
    const keyAngle = lerp(-68, 62, easeInOutSine(sweepP));

    // Act 05 studio blackout exposure curve (8.50s -> 9.42s)
    const blackoutP = easeInOutCubic(invLerp(8.5, 9.42, t));
    const bodyExposure = layers.logoIsolationOutro ? 1 - blackoutP : 1;

    if (layers.macroHeroSweep && bodyExposure > 0.004) {
      const macroRig: StudioLightRig = {
        keyAngleDeg: keyAngle,
        keyIntensity: 1.24,
        keyTightness: 1.48,
        leftRim: lerp(1.05, 0.42, sweepP),
        rightRim: lerp(0.42, 1.02, sweepP),
        ambient: 0.18,
        exposure: bodyExposure,
        specStrength: 0.96,
        crimsonBounce: layers.crimsonRimBounce,
        enabled: layers.studioRimSweep,
      };
      const relitMacro = buildRelitShockCanvas(shockImg, macroRig);
      if (relitMacro) {
        // Framed squarely so the real EFS X-Treme decal sits DEAD-CENTER at (360, 640)
        drawPositionedShock(
          ctx,
          relitMacro,
          REF_W * 0.5,
          REF_H * 0.5,
          macroW,
          0,
          EMBLEM_CENTER_Y_NORM,
          1
        );
      }
    }

    // Act 05: Pure-studio isolated glowing EFS / X-TREME wordmark emerges seamlessly as lights extinguish
    if (layers.logoIsolationOutro && t >= 8.52) {
      const revealAlpha = easeInOutCubic(invLerp(8.55, 9.25, t));
      const settleT = clamp(invLerp(8.55, 9.85, t), 0, 1);
      drawIsolatedLogoOutro(ctx, copy, revealAlpha, settleT, layers.crimsonRimBounce);
    }
  }

  ctx.restore();
}
