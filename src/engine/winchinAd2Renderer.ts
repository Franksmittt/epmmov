import { AspectMode } from './timeline';
import {
  WINCHIN_AD2_DURATION,
  WINCHIN_COLORS,
  WinchInAd2Copy,
  WinchInAd2LayerFlags,
} from './winchinTimeline';
import {
  beginWinchInStage,
  drawRoundedRect,
  drawRunvaWinchStudio,
  drawUploadedProductContain,
  drawWinchInBadgeEndcard,
  wiClamp,
  wiEmphasised,
  wiNorm,
  wiSpringPop,
} from './winchinShared';

function hash2(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Renders Project 11 — Winch-In Ad 02: "Runva IP67 Proof" (15.0s, 9:16)
 */
export function renderWinchInAd2Frame(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  rawTimeSec: number,
  layers: WinchInAd2LayerFlags,
  copy: WinchInAd2Copy,
  aspectMode: AspectMode,
  customWinchImg?: HTMLImageElement | null
): void {
  const t = ((rawTimeSec % WINCHIN_AD2_DURATION) + WINCHIN_AD2_DURATION) % WINCHIN_AD2_DURATION;
  beginWinchInStage(ctx, canvasW, canvasH, aspectMode);

  // ===========================================================================
  // ACT 01 (0.00s – 3.00s): PHYSICS WATER-INGRESS RADIAL FORCEFIELD (Project 07)
  // ===========================================================================
  if (t < 3.0) {
    ctx.save();
    ctx.fillStyle = WINCHIN_COLORS.matteBlack;
    ctx.fillRect(0, 0, 720, 1280);

    const cx = 360;
    const cy = 620;
    const shieldU = wiEmphasised(wiNorm(t, 1.38, 2.05));
    const shieldR = 40 + shieldU * 235;

    // 180 deterministic water droplets rushing inward then deflected violently off IP67 ring
    if (layers.waterForcefield) {
      for (let i = 0; i < 180; i++) {
        const ang = hash2(i * 3.1) * Math.PI * 2;
        const speed = 130 + hash2(i * 7.3) * 260;
        const startDist = 90 + hash2(i * 11.7) * 560;
        let dist = ((startDist - t * speed) % 620 + 620) % 620;
        const rDot = 2.6 + hash2(i * 5.9) * 5.2;

        // Radial forcefield repulsion once IP67 seal activates at t=1.38s
        let deflected = false;
        if (t >= 1.38 && dist < shieldR + 26) {
          dist = shieldR + 26 + (shieldR + 26 - dist) * 0.55;
          deflected = true;
        }

        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist;
        ctx.fillStyle = deflected ? WINCHIN_COLORS.safetyYellow : WINCHIN_COLORS.ip67Cyan;
        ctx.globalAlpha = deflected ? 0.85 : 0.42 + hash2(i * 9.1) * 0.45;
        ctx.beginPath();
        ctx.arc(px, py, rDot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Glowing IP67 Radial Forcefield Shockwave Ring
      if (t >= 1.38) {
        const pulseR = Math.max(1, shieldR + Math.sin((t - 1.38) * 14) * 4);
        const innerR = Math.max(0, pulseR - 42);
        const outerR = Math.max(innerR + 1, pulseR + 36);
        const ringGlow = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
        ringGlow.addColorStop(0, 'rgba(245, 230, 0, 0)');
        ringGlow.addColorStop(0.55, 'rgba(245, 230, 0, 0.28)');
        ringGlow.addColorStop(1, 'rgba(245, 230, 0, 0)');
        ctx.fillStyle = ringGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = WINCHIN_COLORS.safetyYellow;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(245, 230, 0, 0.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1, pulseR - 22), t * 1.4, t * 1.4 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Act 01 Kinetic Copy
    ctx.textAlign = 'center';
    if (t < 1.42) {
      const u1 = wiEmphasised(wiNorm(t, 0.05, 0.55));
      ctx.globalAlpha = u1;
      ctx.fillStyle = WINCHIN_COLORS.ip67Cyan;
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText('RIVER CROSSINGS · MUD · CORRUGATIONS', 360, 500);

      const words = (copy.hookLine1 || 'WATER KILLS MOST WINCHES.').toUpperCase();
      const parts = words.split(' ');
      const mid = Math.ceil(parts.length / 2);
      ctx.fillStyle = WINCHIN_COLORS.pureWhite;
      ctx.font = '800 58px "Archivo", sans-serif';
      ctx.fillText(parts.slice(0, mid).join(' '), 360, 595 + (1 - u1) * 24);
      ctx.fillStyle = WINCHIN_COLORS.crimson;
      ctx.fillText(parts.slice(mid).join(' '), 360, 665 + (1 - u1) * 24);

      ctx.fillStyle = '#9EA5B2';
      ctx.font = '500 22px "DM Sans", sans-serif';
      ctx.fillText('Most brands void your warranty the second water gets inside.', 360, 740);
    } else {
      const u2 = wiSpringPop(wiNorm(t, 1.42, 1.98));
      ctx.save();
      ctx.translate(360, 620);
      ctx.scale(0.84 + u2 * 0.16, 0.84 + u2 * 0.16);
      ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
      ctx.font = '700 24px "JetBrains Mono", monospace';
      ctx.fillText('IP67 SEALED · 1M SUBMERSION', 0, -56);

      ctx.fillStyle = WINCHIN_COLORS.pureWhite;
      ctx.font = '800 88px "Archivo", sans-serif';
      ctx.fillText((copy.hookLine2 || 'NOT RUNVA.').toUpperCase(), 0, 26);

      ctx.fillStyle = '#D2D7E0';
      ctx.font = '600 22px "DM Sans", sans-serif';
      ctx.fillText('WATER INGRESS NOT EXCLUDED FROM WARRANTY', 0, 80);
      ctx.restore();
    }

    ctx.restore();
  } else if (t < 5.8) {
    // =========================================================================
    // ACT 02 (3.00s – 5.80s): 3.6× MACRO BLURRED WINCH SLAM-OUT (Project 08)
    // =========================================================================
    const local = t - 3.0;
    const slamU = wiEmphasised(wiNorm(local, 0, 0.58));
    const macroScale = 3.55 - slamU * 2.55 + Math.sin(local * 2.2) * 0.025;
    const blurAmt = layers.macroSlamBlur ? Math.max(0, 1 - slamU * 1.15) : 0;

    ctx.save();
    ctx.fillStyle = WINCHIN_COLORS.charcoalSteel;
    ctx.fillRect(0, 0, 720, 1280);

    // Warm safety-yellow studio radial backlight behind winch
    const halo = ctx.createRadialGradient(360, 620, 40, 360, 620, 410);
    halo.addColorStop(0, 'rgba(245, 230, 0, 0.34)');
    halo.addColorStop(0.55, 'rgba(142, 27, 31, 0.18)');
    halo.addColorStop(1, 'rgba(22, 23, 27, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 720, 1280);

    // 7-tap radial zoom-blur slam-out onto Runva 11XPS
    const taps = blurAmt > 0.04 ? 6 : 1;
    for (let tap = taps - 1; tap >= 0; tap--) {
      const sTap = macroScale + tap * 0.16 * blurAmt;
      ctx.save();
      ctx.globalAlpha = tap === 0 ? 1 : 0.16 * blurAmt;
      if (customWinchImg && customWinchImg.complete && customWinchImg.naturalWidth > 0) {
        drawUploadedProductContain(ctx, customWinchImg, 360, 620, 560 * sTap, 420 * sTap, 16);
      } else {
        drawRunvaWinchStudio(ctx, 360, 625, 1.16 * sTap, local * 0.8);
      }
      ctx.restore();
    }

    // Crisp Model Title & Load Rating Lockup
    const textU = wiEmphasised(wiNorm(local, 0.42, 0.95));
    ctx.globalAlpha = textU;
    ctx.textAlign = 'center';
    ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('AFRICA’S LARGEST RUNVA DISTRIBUTOR', 360, 184 + (1 - textU) * 18);

    ctx.fillStyle = WINCHIN_COLORS.pureWhite;
    ctx.font = '800 54px "Archivo", sans-serif';
    ctx.fillText((copy.modelName || 'RUNVA 11XPS ADVENTURE').toUpperCase(), 360, 250 + (1 - textU) * 22);

    // Bottom 3-column spec strip
    const specs = [
      { k: 'PULL RATING', v: '11,000 LB' },
      { k: 'SEALING', v: 'IP67 FULL' },
      { k: 'GEAR RATIO', v: '191 : 1' },
    ];
    for (let i = 0; i < 3; i++) {
      const bx = 56 + i * 208;
      drawRoundedRect(ctx, bx, 955 + (1 - textU) * 28, 192, 110, 14);
      ctx.fillStyle = 'rgba(10, 10, 12, 0.82)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 230, 0, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#9EA5B2';
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.fillText(specs[i].k, bx + 96, 994 + (1 - textU) * 28);
      ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
      ctx.font = '800 28px "Archivo", sans-serif';
      ctx.fillText(specs[i].v, bx + 96, 1038 + (1 - textU) * 28);
    }

    ctx.restore();
  } else if (t < 8.8) {
    // =========================================================================
    // ACT 03 (5.80s – 8.80s): COUNTER-PANNING IN-BOX KIT GLIDES (-115 / +88 px/s)
    // =========================================================================
    const local = t - 5.8;
    const enter = wiEmphasised(wiNorm(local, 0, 0.45));

    ctx.save();
    ctx.fillStyle = WINCHIN_COLORS.archivalPaper;
    ctx.fillRect(0, 0, 720, 1280);

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = WINCHIN_COLORS.crimson;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('ZERO HIDDEN EXTRAS · COMPLETE IN THE BOX', 360, 124);
    ctx.fillStyle = WINCHIN_COLORS.inkDark;
    ctx.font = '800 50px "Archivo", sans-serif';
    ctx.fillText('EVERYTHING INCLUDED', 360, 184);

    // Three counter-panning architectural bands (exact Project 08 velocities!)
    const bands = [
      {
        y: 250,
        vel: layers.counterPanDetails ? -115 : 0,
        bg: WINCHIN_COLORS.matteBlack,
        accent: WINCHIN_COLORS.safetyYellow,
        num: '01',
        title: 'SYNTHETIC ROPE & HAWSE',
        sub: 'Lightweight high-strength synthetic line + aluminium fairlead',
        ticker: '11,000 LB SYNTHETIC  ·  ALUMINIUM FAIRLEAD  ·  ZERO STEEL KINK  ·  ',
      },
      {
        y: 560,
        vel: layers.counterPanDetails ? 88 : 0,
        bg: WINCHIN_COLORS.crimson,
        accent: WINCHIN_COLORS.pureWhite,
        num: '02',
        title: 'USB-C TORCH WIRELESS REMOTE',
        sub: 'Wired hand controller + rechargeable wireless remote with LED torch',
        ticker: 'WIRELESS + WIRED REMOTES  ·  BUILT-IN LED TORCH  ·  USB-C RECHARGEABLE  ·  ',
      },
      {
        y: 870,
        vel: layers.counterPanDetails ? -115 : 0,
        bg: WINCHIN_COLORS.charcoalSteel,
        accent: WINCHIN_COLORS.safetyYellow,
        num: '03',
        title: 'SNATCH BLOCK + ISOLATOR',
        sub: 'Heavy-duty recovery pulley block & battery power isolator switch',
        ticker: 'SNATCH BLOCK INCLUDED  ·  BATTERY ISOLATOR SWITCH  ·  READY TO FIT  ·  ',
      },
    ];

    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      const bu = wiEmphasised(wiNorm(local, i * 0.16, i * 0.16 + 0.45));
      ctx.save();
      ctx.globalAlpha = bu;
      drawRoundedRect(ctx, 36, b.y + (1 - bu) * 32, 648, 272, 20);
      ctx.fillStyle = b.bg;
      ctx.fill();

      // Clipped counter-panning background kinetic marquee strip
      ctx.save();
      drawRoundedRect(ctx, 36, b.y + (1 - bu) * 32, 648, 272, 20);
      ctx.clip();

      const panX = ((local * b.vel) % 620 + 620) % 620;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.font = '800 54px "Archivo", sans-serif';
      ctx.textAlign = 'left';
      const txt = b.ticker + b.ticker;
      ctx.fillText(txt, -620 + panX, b.y + 82 + (1 - bu) * 32);

      // Foreground clean editorial callout
      ctx.fillStyle = b.accent;
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.fillText(`KIT ITEM ${b.num}`, 72, b.y + 72 + (1 - bu) * 32);

      ctx.fillStyle = WINCHIN_COLORS.pureWhite;
      ctx.font = '800 36px "Archivo", sans-serif';
      ctx.fillText(b.title, 72, b.y + 132 + (1 - bu) * 32);

      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '500 20px "DM Sans", sans-serif';
      ctx.fillText(b.sub, 72, b.y + 174 + (1 - bu) * 32);

      // Mini winch silhouette icon watermark bottom right
      ctx.strokeStyle = b.accent;
      ctx.globalAlpha = 0.25 * bu;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(624, b.y + 216, 42, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
      ctx.restore();
    }

    void enter;
    ctx.restore();
  } else if (t < 12.0) {
    // =========================================================================
    // ACT 04 (8.80s – 12.00s): ELASTIC 3-TILE WARRANTY BENTO WALL (Project 05)
    // =========================================================================
    const local = t - 8.8; // 3.20s across 3 focused tiles
    ctx.save();
    ctx.fillStyle = WINCHIN_COLORS.matteBlack;
    ctx.fillRect(0, 0, 720, 1280);

    // Smooth elastic weight distribution shifting focus tile 0 -> 1 -> 2
    const phase1 = wiEmphasised(wiNorm(local, 0.95, 1.4));
    const phase2 = wiEmphasised(wiNorm(local, 2.0, 2.45));

    const w0 = layers.elasticBentoWall ? 0.56 - phase1 * 0.34 : 0.333;
    const w1 = layers.elasticBentoWall ? 0.22 + phase1 * 0.34 - phase2 * 0.34 : 0.333;
    const w2 = layers.elasticBentoWall ? 0.22 + phase2 * 0.34 : 0.334;
    const weights = [w0, w1, w2];

    const tiles = [
      {
        bg: WINCHIN_COLORS.safetyYellow,
        fg: WINCHIN_COLORS.matteBlack,
        subFg: '#322E00',
        kicker: 'MECHANICAL PROTECTION',
        big: 'LIFETIME',
        detail: 'Limited Lifetime Mechanical Warranty · Gears, Drum & Frame',
      },
      {
        bg: WINCHIN_COLORS.crimson,
        fg: WINCHIN_COLORS.pureWhite,
        subFg: '#FFE0E2',
        kicker: 'WATER INGRESS COVERED',
        big: '5-YEAR',
        detail: '5-Year Electrical Warranty · Off-Road Water Ingress NOT Excluded',
      },
      {
        bg: WINCHIN_COLORS.archivalPaper,
        fg: WINCHIN_COLORS.inkDark,
        subFg: '#4B505A',
        kicker: 'NO BACKORDER WAITS',
        big: 'ALRODE SPARES',
        detail: 'Motors, Solenoids, Remotes & Synthetic Ropes On Our Shelf',
      },
    ];

    const totalH = 1040;
    const gap = 18;
    const usableH = totalH - gap * 2;
    let curY = 148;

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9EA4B0';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('WHY SOUTH AFRICA TRUSTS RUNVA', 360, 96);

    for (let i = 0; i < 3; i++) {
      const th = usableH * weights[i];
      const tile = tiles[i];
      const expanded = wiClamp((weights[i] - 0.22) / 0.34);

      drawRoundedRect(ctx, 42, curY, 636, th, 22);
      ctx.fillStyle = tile.bg;
      ctx.fill();

      const midY = curY + th * 0.5;
      ctx.textAlign = 'center';
      ctx.fillStyle = tile.subFg;
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(tile.kicker, 360, midY - 26 - expanded * 26);

      const bigSize = Math.round(52 + expanded * 36);
      ctx.fillStyle = tile.fg;
      ctx.font = `800 ${bigSize}px "Archivo", sans-serif`;
      ctx.fillText(tile.big, 360, midY + 28 + expanded * 4);

      if (expanded > 0.25) {
        ctx.save();
        ctx.globalAlpha = wiNorm(expanded, 0.25, 0.75);
        ctx.fillStyle = tile.subFg;
        ctx.font = '600 22px "DM Sans", sans-serif';
        const parts = tile.detail.split(' · ');
        ctx.fillText(parts[0], 360, midY + 86);
        if (parts[1]) ctx.fillText(parts[1], 360, midY + 118);
        ctx.restore();
      }

      curY += th + gap;
    }

    ctx.restore();
  } else if (t < 13.05) {
    // =========================================================================
    // ACT 05A (12.00s – 13.05s): POLARITY FLASH PRICE PUNCH (Project 02 + 08)
    // =========================================================================
    const local = t - 12.0;
    const isFlash = layers.polarityFlash && local < 0.14;
    const pop = wiSpringPop(wiNorm(local, 0.04, 0.52));

    ctx.save();
    ctx.fillStyle = isFlash ? WINCHIN_COLORS.pureWhite : WINCHIN_COLORS.matteBlack;
    ctx.fillRect(0, 0, 720, 1280);

    ctx.translate(360, 620);
    ctx.scale(0.84 + pop * 0.16, 0.84 + pop * 0.16);
    ctx.textAlign = 'center';

    ctx.fillStyle = isFlash ? WINCHIN_COLORS.matteBlack : WINCHIN_COLORS.safetyYellow;
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText('RUNVA 11XPS · 11,000 LB SYNTHETIC', 0, -96);

    ctx.fillStyle = isFlash ? WINCHIN_COLORS.crimson : WINCHIN_COLORS.pureWhite;
    ctx.font = '800 124px "Archivo", sans-serif';
    ctx.fillText(copy.priceTag || 'R14,495', 0, 28);

    ctx.fillStyle = isFlash ? WINCHIN_COLORS.matteBlack : WINCHIN_COLORS.crimson;
    drawRoundedRect(ctx, -264, 68, 528, 58, 10);
    ctx.fill();
    ctx.fillStyle = WINCHIN_COLORS.pureWhite;
    ctx.font = '800 22px "Archivo", sans-serif';
    ctx.fillText((copy.savingsSub || 'SAVE R10,000 VS WARN VR EVO 12S').toUpperCase(), 0, 105);

    ctx.restore();
  } else {
    // =========================================================================
    // ACT 05B (13.05s – 15.00s): OFFICIAL WINCH-IN STEEL BADGE ENDCARD
    // =========================================================================
    drawWinchInBadgeEndcard(ctx, t - 13.05, {
      kicker: 'DIRECT RUNVA IMPORTER · SINCE 1989',
      headline: `RUNVA 11XPS · ${copy.priceTag || 'R14,495'}`,
      subline: 'IP67 Sealed · Lifetime Mechanical · Alrode Spares',
      ctaText: copy.ctaText || 'ORDER DIRECT · WINCH-IN.CO.ZA',
      accentColor: WINCHIN_COLORS.safetyYellow,
    });
  }

  ctx.restore();
}
