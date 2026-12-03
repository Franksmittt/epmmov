import { AspectMode } from './timeline';
import {
  WINCHIN_AD3_DURATION,
  WINCHIN_COLORS,
  WinchInAd3Copy,
  WinchInAd3LayerFlags,
} from './winchinTimeline';
import {
  beginWinchInStage,
  drawFlexFridgeStudio,
  drawOverlandBakkieHero,
  drawOverlandBakkieProfile,
  drawPredatorRackStudio,
  drawRoundedRect,
  drawUploadedPhotoCover,
  drawUploadedProductContain,
  drawWildLandRttStudio,
  ensureWinchInLogoLoaded,
  wiClamp,
  wiEmphasised,
  wiNorm,
  wiSpringPop,
} from './winchinShared';
import {
  drawMaskedSpecLine,
  drawVintageFilmDust,
  drawWideDisplayLine,
  sampleMonotoneCurve,
} from './dodgeMotionSystem';

const BAKKIE_WHIP_KNOTS: readonly (readonly [number, number])[] = [
  [0.0, 245],
  [0.2, 236],
  [0.35, 212],
  [0.45, 175],
  [0.52, 118],
  [0.6, 72],
  [0.75, 36],
  [0.95, 14],
  [1.2, 4],
  [1.45, 0],
  [6.0, 0],
];

const SUN_DIAGONAL_KNOTS: readonly (readonly [number, number])[] = [
  [0.0, 0],
  [0.52, 0],
  [0.62, 0.28],
  [0.75, 0.56],
  [0.92, 0.78],
  [1.15, 0.93],
  [1.42, 1.0],
  [6.0, 1.0],
];

const PROFILE_POP_KNOTS: readonly (readonly [number, number])[] = [
  [0.0, 0],
  [1.35, 0],
  [1.52, 0.14],
  [1.68, 0.68],
  [1.82, 0.92],
  [2.02, 1.0],
  [6.0, 1.0],
];

/** Lerp Mustard Gold (#E5B81A) -> Archival Paper (#F3F0EC) */
function lerpPosterBg(mix: number): string {
  const m = wiClamp(mix);
  const r = Math.round(229 + (243 - 229) * m);
  const g = Math.round(184 + (240 - 184) * m);
  const b = Math.round(26 + (236 - 26) * m);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Renders Project 12 — Winch-In Ad 03: "Built For Africa" (14.0s, 9:16)
 * Fuses Project 01 Prompt Search Launch + Project 04 Split-Open Overland Cards +
 * Project 09 1968 Charger Archival Poster Finale stamped with the official Winch-In badge!
 */
export function renderWinchInAd3Frame(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  rawTimeSec: number,
  layers: WinchInAd3LayerFlags,
  copy: WinchInAd3Copy,
  aspectMode: AspectMode,
  customOverlandImg?: HTMLImageElement | null,
  customBakkieImg?: HTMLImageElement | null
): void {
  const t = ((rawTimeSec % WINCHIN_AD3_DURATION) + WINCHIN_AD3_DURATION) % WINCHIN_AD3_DURATION;
  beginWinchInStage(ctx, canvasW, canvasH, aspectMode);

  // ===========================================================================
  // ACT 01 (0.00s – 3.10s): 2.5D PROMPT BOX SEARCH + SEND (↑) CLICK (Project 01 + 04)
  // ===========================================================================
  if (t < 3.1 && layers.promptBoxIntro) {
    const enter = wiEmphasised(wiNorm(t, 0, 0.65));
    const zoomPush = 1 + wiEmphasised(wiNorm(t, 0.4, 2.75)) * 0.12 + wiEmphasised(wiNorm(t, 2.72, 3.1)) * 0.36;
    const roll = Math.sin(t * 1.1) * 0.012 * (1 - wiNorm(t, 2.6, 3.1));

    ctx.save();
    ctx.fillStyle = WINCHIN_COLORS.matteBlack;
    ctx.fillRect(0, 0, 720, 1280);

    ctx.translate(360, 640);
    ctx.rotate(roll);
    ctx.scale(zoomPush, zoomPush);

    // Orbiting Safety-Yellow & Crimson Conic Bloom Aura behind Prompt Box
    const orbitAng = t * 1.9;
    const gx = Math.cos(orbitAng) * 180;
    const gy = Math.sin(orbitAng) * 42;
    const aura = ctx.createRadialGradient(gx, gy, 20, 0, 0, 340);
    aura.addColorStop(0, 'rgba(245, 230, 0, 0.34)');
    aura.addColorStop(0.5, 'rgba(217, 30, 36, 0.18)');
    aura.addColorStop(1, 'rgba(10, 10, 12, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(-380, -260, 760, 520);

    // Top subtle kicker
    ctx.globalAlpha = enter;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8B919E';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText('WINCH-IN OVERLAND SEARCH · ALRODE SA', 0, -118);

    // Dark Glassmorphic Prompt Box (588 × 146)
    const bw = 588;
    const bh = 148;
    drawRoundedRect(ctx, -bw * 0.5, -bh * 0.5, bw, bh, 26);
    ctx.fillStyle = 'rgba(16, 17, 21, 0.94)';
    ctx.fill();

    // Iridescent yellow-to-crimson perimeter highlight
    const rimGrad = ctx.createLinearGradient(-bw * 0.5, -bh * 0.5, bw * 0.5, bh * 0.5);
    rimGrad.addColorStop(0, WINCHIN_COLORS.safetyYellow);
    rimGrad.addColorStop(0.5, '#FFFFFF');
    rimGrad.addColorStop(1, WINCHIN_COLORS.crimson);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Typed Prompt Text
    const fullPrompt = copy.searchPrompt || '60-second camp setup SA';
    const typeP = wiNorm(t, 0.35, 2.02);
    const charCount = Math.floor(typeP * fullPrompt.length + 0.25);
    const shown = fullPrompt.slice(0, Math.min(fullPrompt.length, charCount));

    ctx.textAlign = 'left';
    ctx.fillStyle = WINCHIN_COLORS.pureWhite;
    ctx.font = '500 29px "DM Sans", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(shown, -bw * 0.5 + 32, -10);

    // Blinking Safety-Yellow Cursor
    const textW = ctx.measureText(shown).width;
    if (Math.floor(t * 7) % 2 === 0 || typeP < 1) {
      ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
      ctx.fillRect(-bw * 0.5 + 34 + textW, -35, 3, 32);
    }

    // Bottom chrome tag pills (no upload icon — clean vehicle tags + Send ↑ button!)
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    drawRoundedRect(ctx, -bw * 0.5 + 28, 22, 138, 34, 8);
    ctx.fill();
    drawRoundedRect(ctx, -bw * 0.5 + 178, 22, 132, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#A6ACB8';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('WILD LAND RTT', -bw * 0.5 + 42, 44);
    ctx.fillText('FLEX -20°C', -bw * 0.5 + 194, 44);

    // Circular Yellow Send (↑) Launch Button (bottom right of prompt box)
    const sendX = bw * 0.5 - 46;
    const sendY = 36;
    const clickP = wiNorm(t, 2.48, 2.66);
    const clickDip = clickP > 0 && clickP < 1 ? 1 - Math.sin(clickP * Math.PI) * 0.16 : 1;

    ctx.save();
    ctx.translate(sendX, sendY);
    ctx.scale(clickDip, clickDip);
    ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = WINCHIN_COLORS.matteBlack;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.lineTo(0, -9);
    ctx.moveTo(-7, -2);
    ctx.lineTo(0, -9);
    ctx.lineTo(7, -2);
    ctx.stroke();
    ctx.restore();

    // Expanding yellow launch ripple after Send click
    if (t >= 2.58) {
      const rip = wiEmphasised(wiNorm(t, 2.58, 3.05));
      ctx.strokeStyle = WINCHIN_COLORS.safetyYellow;
      ctx.globalAlpha = (1 - rip) * 0.85;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sendX, sendY, 24 + rip * 160, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Hollow Vector Delta Pointer gliding to click Send (↑)
    const curU = wiEmphasised(wiNorm(t, 1.75, 2.46));
    if (curU > 0.01) {
      const cxCur = -40 + (sendX + 6 - -40) * curU;
      const cyCur = 180 + (sendY + 8 - 180) * curU - Math.sin(curU * Math.PI) * 32;
      ctx.save();
      ctx.translate(cxCur, cyCur);
      ctx.scale(clickDip, clickDip);
      ctx.fillStyle = WINCHIN_COLORS.matteBlack;
      ctx.strokeStyle = WINCHIN_COLORS.pureWhite;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 28);
      ctx.lineTo(8, 21);
      ctx.lineTo(19, 23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  } else if (t < 8.3) {
    // =========================================================================
    // ACT 02 (3.10s – 8.30s): 3 ALTERNATING H/V SPLIT-OPEN OVERLANDING CARDS
    // (Clean Archival Paper Typography → Splits Open to Clean Product Plate!)
    // =========================================================================
    const beats: {
      start: number;
      end: number;
      dir: 'horizontal' | 'vertical';
      kicker: string;
      title1: string;
      title2: string;
      price: string;
      spec: string;
      kind: 'rtt' | 'fridge' | 'rack';
    }[] = [
      {
        start: 3.1,
        end: 4.85,
        dir: 'horizontal',
        kicker: '60-SECOND GAS-STRUT SETUP',
        title1: 'WILD LAND',
        title2: 'DESERT CRUISER 140',
        price: 'R35,995  ·  SAVE R5,000',
        spec: 'Hard-Shell Aluminium · 7cm Mattress · Alloy Ladder',
        kind: 'rtt',
      },
      {
        start: 4.85,
        end: 6.6,
        dir: 'vertical',
        kicker: 'DUAL-ZONE BLUETOOTH COOLING',
        title1: 'FLEX KID75',
        title2: 'COOLS TO -20°C',
        price: 'FROM R9,999  ·  3-YR WARRANTY',
        spec: '12/24V DC + 220V AC · iOS & Android App Control',
        kind: 'fridge',
      },
      {
        start: 6.6,
        end: 8.3,
        dir: 'horizontal',
        kicker: 'VEHICLE-SPECIFIC MODULAR DECK',
        title1: 'PREDATOR',
        title2: 'FLAT ROOF RACKS',
        price: 'ONE-STOP OVERLAND BUNDLE',
        spec: 'Hilux · LC79 · Ranger T9 · Amarok · Fortuner · Jimny',
        kind: 'rack',
      },
    ];

    const beat = beats.find((b) => t >= b.start && t < b.end) ?? beats[beats.length - 1];
    const local = t - beat.start;
    const dur = beat.end - beat.start;
    const splitP = layers.splitOpenCards ? wiEmphasised(wiNorm(local, 0.56, 1.06)) : 1;
    const plateZoom = 1 + wiNorm(local, 0.56, dur) * 0.06;

    // 1. UNDERNEATH LAYER: Clean Studio Product Plate (Zero cluttered text over hero visual!)
    ctx.save();
    ctx.fillStyle = WINCHIN_COLORS.charcoalSteel;
    ctx.fillRect(0, 0, 720, 1280);

    // Subtle warm studio spotlight
    const spot = ctx.createRadialGradient(360, 560, 40, 360, 560, 420);
    spot.addColorStop(0, 'rgba(245, 230, 0, 0.16)');
    spot.addColorStop(1, 'rgba(22, 23, 27, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, 720, 1280);

    // Render custom uploaded overland photo on beat 1 if provided, else crisp animated studio products!
    if (
      beat.kind === 'rtt' &&
      customOverlandImg &&
      customOverlandImg.complete &&
      customOverlandImg.naturalWidth > 0
    ) {
      drawUploadedPhotoCover(ctx, customOverlandImg, 0, 0, 720, 1280, plateZoom, 0, 0);
      // Subtle bottom dark gradient solely for crisp spec caption legibility
      const g = ctx.createLinearGradient(0, 940, 0, 1280);
      g.addColorStop(0, 'rgba(10,10,12,0)');
      g.addColorStop(1, 'rgba(10,10,12,0.88)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 940, 720, 340);
    } else if (beat.kind === 'rtt') {
      const rttOpen = wiNorm(local, 0.62, 1.38);
      drawWildLandRttStudio(ctx, 360, 590, rttOpen, 1.18 * plateZoom);
    } else if (beat.kind === 'fridge') {
      const coolU = wiNorm(local, 0.62, 1.45);
      drawFlexFridgeStudio(ctx, 360, 585, coolU, 1.24 * plateZoom);
    } else {
      drawPredatorRackStudio(ctx, 360, 580, 1.22 * plateZoom);
    }

    // Minimal clean bottom caption bar (only appears cleanly below product!)
    const capU = wiEmphasised(wiNorm(local, 0.72, 1.12));
    ctx.save();
    ctx.globalAlpha = capU;
    ctx.textAlign = 'center';
    ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
    ctx.font = '800 32px "Archivo", sans-serif';
    ctx.fillText(beat.price, 360, 1086 + (1 - capU) * 18);
    ctx.fillStyle = '#C4C9D4';
    ctx.font = '500 21px "DM Sans", sans-serif';
    ctx.fillText(beat.spec, 360, 1130 + (1 - capU) * 18);
    ctx.restore();
    ctx.restore();

    // 2. TOP EDITORIAL PAPER CARD THAT SPLITS CLEANLY OPEN (H or V!)
    if (splitP < 0.998) {
      const drawEditorialHalf = (isSecond: boolean) => {
        ctx.save();
        if (beat.dir === 'horizontal') {
          const offset = (isSecond ? 1 : -1) * splitP * 660;
          ctx.beginPath();
          ctx.rect(0, isSecond ? 640 + offset : offset, 720, 640);
          ctx.clip();
          ctx.translate(0, offset);
        } else {
          const offset = (isSecond ? 1 : -1) * splitP * 380;
          ctx.beginPath();
          ctx.rect(isSecond ? 360 + offset : offset, 0, 360, 1280);
          ctx.clip();
          ctx.translate(offset, 0);
        }

        ctx.fillStyle = WINCHIN_COLORS.archivalPaper;
        ctx.fillRect(0, 0, 720, 1280);

        // Clean seam hairline before split
        ctx.strokeStyle = WINCHIN_COLORS.crimson;
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (beat.dir === 'horizontal') {
          ctx.moveTo(0, 640);
          ctx.lineTo(720, 640);
        } else {
          ctx.moveTo(360, 0);
          ctx.lineTo(360, 1280);
        }
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = WINCHIN_COLORS.crimson;
        ctx.font = '700 22px "JetBrains Mono", monospace';
        ctx.fillText(beat.kicker, 360, 520);

        ctx.fillStyle = WINCHIN_COLORS.inkDark;
        ctx.font = '800 84px "Archivo", sans-serif';
        ctx.fillText(beat.title1, 360, 622);

        ctx.fillStyle = WINCHIN_COLORS.inkDark;
        ctx.font = '800 50px "Archivo", sans-serif';
        ctx.fillText(beat.title2, 360, 704);

        ctx.restore();
      };

      drawEditorialHalf(false);
      drawEditorialHalf(true);
    }
  } else {
    // =========================================================================
    // ACT 03–04 (8.30s – 14.00s): 1968 CHARGER ARCHIVAL POSTER FINALE
    // (100ms Yellow→Paper Dissolve, 88% Whip, 61° Sun, Gliding Type, Masked Specs, Badge!)
    // =========================================================================
    const local = t - 8.3; // 0.00s .. 5.70s
    const paperMix = layers.posterDissolveSun ? wiNorm(local, 0.42, 0.52) : 1; // exact 100ms 3-frame dissolve!
    const heroDy = sampleMonotoneCurve(local, BAKKIE_WHIP_KNOTS);
    const sunU = sampleMonotoneCurve(local, SUN_DIAGONAL_KNOTS);
    const miniScale = sampleMonotoneCurve(local, PROFILE_POP_KNOTS);

    ctx.save();
    // 1. Backdrop (#E5B81A Mustard Gold -> #F3F0EC Archival Paper)
    ctx.fillStyle = lerpPosterBg(paperMix);
    ctx.fillRect(0, 0, 720, 1280);

    // 2. Constant-Radius 61° Diagonal Yellow Sun Disc Behind Bakkie Cabin Glass!
    if (layers.posterDissolveSun && sunU > 0.002 && paperMix > 0.02) {
      const sunR = 172;
      const sunCx = -24 + (88 - -24) * sunU;
      const sunCy = 950 + (738 - 950) * sunU;
      ctx.save();
      ctx.globalAlpha = paperMix;
      ctx.fillStyle = WINCHIN_COLORS.mustardYellow;
      ctx.beginPath();
      ctx.arc(sunCx, sunCy, sunR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Wide-Extended Gliding Typography ("WINCH-IN" / flush-right "BUILT FOR AFRICA")
    if (layers.wideGlidingType) {
      drawWideDisplayLine(ctx, copy.posterTitle || 'WINCH-IN', {
        anchorX: 360,
        align: 'center',
        baselineY: 530,
        fontSize: 98,
        fontWeight: 800,
        scaleX: 1.2,
        letterSpacing: 1.2,
        color: WINCHIN_COLORS.inkDark,
        timeSec: local,
        enterStart: 0.54,
        staggerSec: 0.052,
        charDurSec: 0.4,
        slidePx: 30,
        exitStart: 99,
        exitEnd: 99,
        maxWidth: 616,
      });

      drawWideDisplayLine(ctx, copy.posterSub || 'BUILT FOR AFRICA', {
        anchorX: 642,
        align: 'right',
        baselineY: 572,
        fontSize: 34,
        fontWeight: 700,
        scaleX: 1.22,
        letterSpacing: 1.2,
        color: WINCHIN_COLORS.crimson,
        timeSec: local,
        enterStart: 0.85,
        staggerSec: 0.032,
        charDurSec: 0.24,
        slidePx: 14,
        exitStart: 99,
        exitEnd: 99,
        maxWidth: 460,
      });
    }

    // 4. Tire-Anchored Top Side-Profile Overland Bakkie Pop-Up (y = 208)
    if (miniScale > 0.004) {
      ctx.save();
      ctx.translate(360, 208);
      ctx.scale(miniScale, miniScale);
      drawOverlandBakkieProfile(ctx);
      ctx.restore();
    }

    // 5. Overflow-Masked Downward Spec Token Drop ("ADR69 | IP67 | ALRODE")
    if (layers.maskedSpecStrip) {
      // Shift local time into drawMaskedSpecLine's 2.36s..5.10s active window
      const mappedSpecT = 2.34 + wiNorm(local, 1.78, 2.55) * 0.72;
      if (local >= 1.78) {
        drawMaskedSpecLine(ctx, copy.specStrip || 'ADR69 | IP67 | ALRODE', {
          centerX: 360,
          topY: 236,
          height: 24,
          fontSize: 27,
          scaleX: 1.22,
          color: WINCHIN_COLORS.inkDark,
          timeSec: mappedSpecT,
        });
      }
    }

    // 6. Hero Kitted Overland Bakkie + Wet Concrete Studio Floor (or custom uploaded photo!)
    const heroY = 640 + heroDy;
    if (customBakkieImg && customBakkieImg.complete && customBakkieImg.naturalWidth > 0) {
      drawUploadedProductContain(ctx, customBakkieImg, 360, heroY + 260, 720, 620, 0);
    } else {
      drawOverlandBakkieHero(ctx, heroY, 0.92 + 0.08 * Math.sin(local * 6));
    }

    // 7. Official Winch-In Steel Badge Stamp + CTA Strip in Bottom Concrete Reflection (local >= 2.75s)
    const badgePop = wiSpringPop(wiNorm(local, 2.75, 3.35));
    if (badgePop > 0.02) {
      const logo = ensureWinchInLogoLoaded();
      ctx.save();
      ctx.globalAlpha = wiClamp(badgePop);

      // Subtle dark grounding band at very bottom for razor contrast
      const grad = ctx.createLinearGradient(0, 960, 0, 1280);
      grad.addColorStop(0, 'rgba(10,10,12,0)');
      grad.addColorStop(0.45, 'rgba(10,10,12,0.78)');
      grad.addColorStop(1, 'rgba(10,10,12,0.96)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 960, 720, 320);

      if (logo && logo.complete && logo.naturalWidth > 0) {
        const bw = 290 * (0.88 + 0.12 * badgePop);
        const bh = bw * (logo.naturalHeight / Math.max(1, logo.naturalWidth));
        ctx.drawImage(logo, 360 - bw * 0.5, 1020, bw, bh);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
      ctx.font = '800 20px "Archivo", sans-serif';
      ctx.fillText((copy.ctaText || 'ONE-STOP OVERLANDING · RENT-TO-BUY').toUpperCase(), 360, 1200);

      ctx.fillStyle = '#B4BAC4';
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillText('4 COMBRINCK ST, ALRODE  ·  WINCH-IN.CO.ZA  ·  +27 82 375 6051', 360, 1234);
      ctx.restore();
    }

    // 8. 15fps 16mm Vintage Archival Film Dust (Project 09 signature texture!)
    if (layers.vintageFilmDust) {
      drawVintageFilmDust(ctx, 720, 1280, local, paperMix);
    }

    ctx.restore();
  }

  ctx.restore();
}
