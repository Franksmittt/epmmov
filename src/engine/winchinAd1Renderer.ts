import { AspectMode } from './timeline';
import {
  WINCHIN_AD1_DURATION,
  WINCHIN_COLORS,
  WinchInAd1Copy,
  WinchInAd1LayerFlags,
} from './winchinTimeline';
import {
  beginWinchInStage,
  drawBarbellPropellerWipe,
  drawMccBullbarStudio,
  drawRoundedRect,
  drawTenBarSpectrumWipe,
  drawUploadedProductContain,
  drawWinchInBadgeEndcard,
  wiClamp,
  wiEmphasised,
  wiFluidOut,
  wiNorm,
  wiSpringPop,
} from './winchinShared';

/** Helper to draw clean vector technical icons for Act 03 ("What's Actually In The Box") */
function drawSpecIcon(
  ctx: CanvasRenderingContext2D,
  kind: 'adr69' | 'lights' | 'winch',
  cx: number,
  cy: number,
  progress: number,
  strokeColor: string,
  accentColor: string
): void {
  const p = wiEmphasised(progress);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(0.84 + p * 0.16, 0.84 + p * 0.16);
  ctx.globalAlpha = p;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer dashed precision engineering ring
  ctx.strokeStyle = strokeColor;
  ctx.globalAlpha = p * 0.25;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = p;

  if (kind === 'adr69') {
    // Shield + Airbag Checkmark
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(48, -36);
    ctx.lineTo(44, 14);
    ctx.quadraticCurveTo(38, 44, 0, 62);
    ctx.quadraticCurveTo(-38, 44, -44, 14);
    ctx.lineTo(-48, -36);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.lineTo(-4, 20);
    ctx.lineTo(24, -14);
    ctx.stroke();
  } else if (kind === 'lights') {
    // Twin LED Fog Light Pods + 3-Piece Bash Plate Under-Guard
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 5;
    for (const dx of [-36, 36]) {
      ctx.beginPath();
      ctx.arc(dx, -22, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(dx, -22, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // 3-piece steel bash plate below
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-54, 18);
    ctx.lineTo(54, 18);
    ctx.lineTo(42, 52);
    ctx.lineTo(-42, 52);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, 35);
    ctx.lineTo(22, 35);
    ctx.stroke();
  } else {
    // 12,000 lb Winch Cradle & Fairlead
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, -56, -24, 112, 52, 8);
    ctx.stroke();
    // Wound drum lines
    for (let x = -34; x <= 34; x += 11) {
      ctx.beginPath();
      ctx.moveTo(x, -22);
      ctx.lineTo(x, 26);
      ctx.stroke();
    }
    // Red/Yellow tow hook below
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 48, 15, -Math.PI * 0.4, Math.PI * 1.1);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Renders Project 10 — Winch-In Ad 01: "MCC Price Ambush" (17.0s, 9:16)
 */
export function renderWinchInAd1Frame(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  rawTimeSec: number,
  layers: WinchInAd1LayerFlags,
  copy: WinchInAd1Copy,
  aspectMode: AspectMode,
  customBullbarImg?: HTMLImageElement | null
): void {
  const t = ((rawTimeSec % WINCHIN_AD1_DURATION) + WINCHIN_AD1_DURATION) % WINCHIN_AD1_DURATION;
  beginWinchInStage(ctx, canvasW, canvasH, aspectMode);

  // ===========================================================================
  // ACT 01 (0.00s – 2.40s): 125 BPM STOMP HOOK ("WHY PAY / R66,995 / FOR A BARE / BULLBAR?")
  // ===========================================================================
  const drawAct1 = (time: number) => {
    const beats = [
      { start: 0.0, end: 0.58, line1: 'WHY', line2: 'PAY', bg: WINCHIN_COLORS.matteBlack, fg: WINCHIN_COLORS.pureWhite, accent: WINCHIN_COLORS.safetyYellow },
      { start: 0.58, end: 1.22, line1: copy.rivalPrice || 'R66,995', line2: 'FOR A RIVAL BAR?', bg: WINCHIN_COLORS.safetyYellow, fg: WINCHIN_COLORS.matteBlack, accent: WINCHIN_COLORS.crimson },
      { start: 1.22, end: 1.82, line1: 'WITH NO', line2: 'FOG LIGHTS', bg: WINCHIN_COLORS.matteBlack, fg: WINCHIN_COLORS.pureWhite, accent: WINCHIN_COLORS.crimson },
      { start: 1.82, end: 3.15, line1: 'BARE', line2: 'STEEL?', bg: WINCHIN_COLORS.crimson, fg: WINCHIN_COLORS.pureWhite, accent: WINCHIN_COLORS.safetyYellow },
    ];
    const b = beats.find((x) => time >= x.start && time < x.end) ?? beats[beats.length - 1];
    const u = wiNorm(time, b.start, Math.min(b.end, b.start + 0.34));
    const slam = 1 + (1 - wiEmphasised(u)) * 0.28;

    ctx.save();
    ctx.fillStyle = b.bg;
    ctx.fillRect(0, 0, 720, 1280);

    // 100ms polarity flash on beat 2 impact (R66,995)
    if (time >= 0.58 && time < 0.67) {
      ctx.fillStyle = WINCHIN_COLORS.pureWhite;
      ctx.fillRect(0, 0, 720, 1280);
    }

    // Crisp industrial hazard corner brackets
    ctx.strokeStyle = b.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(48, 120);
    ctx.lineTo(48, 72);
    ctx.lineTo(96, 72);
    ctx.moveTo(672, 1160);
    ctx.lineTo(672, 1208);
    ctx.lineTo(624, 1208);
    ctx.stroke();

    // Top kicker label
    ctx.fillStyle = b.accent;
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SOUTH AFRICA 4×4 REALITY CHECK', 360, 132);

    ctx.translate(360, 620);
    ctx.scale(slam, slam);
    ctx.textAlign = 'center';
    ctx.fillStyle = b.fg;
    ctx.font = '800 116px "Archivo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(b.line1, 0, -24);

    ctx.fillStyle = b.accent;
    ctx.font = '800 66px "Archivo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(b.line2, 0, 68);
    ctx.restore();
  };

  // ===========================================================================
  // ACT 02 (2.40s – 5.40s): 180° BARBELL WIPE → MCC HERO + TELEMETRY PRICE ROLL
  // ===========================================================================
  const drawAct2 = (time: number) => {
    const enter = wiEmphasised(wiNorm(time, 2.58, 3.35));
    const rollU = wiEmphasised(wiNorm(time, 2.95, 4.45));
    const pulse = 0.85 + 0.15 * Math.sin(time * 8);

    ctx.save();
    ctx.fillStyle = WINCHIN_COLORS.archivalPaper;
    ctx.fillRect(0, 0, 720, 1280);

    // Architectural top yellow & crimson bar
    ctx.fillStyle = WINCHIN_COLORS.matteBlack;
    ctx.fillRect(0, 0, 720, 92);
    ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
    ctx.fillRect(0, 92, 720, 6);

    ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
    ctx.font = '800 22px "Archivo", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WINCH-IN · SOLE SA MCC IMPORTER', 42, 56);
    ctx.fillStyle = WINCHIN_COLORS.pureWhite;
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('ADR69 CERTIFIED', 678, 56);

    // Hero Headline
    ctx.textAlign = 'center';
    ctx.fillStyle = WINCHIN_COLORS.inkDark;
    ctx.font = '800 56px "Archivo", sans-serif';
    ctx.fillText('MCC POST TYPE', 360, 212 + (1 - enter) * 28);
    ctx.fillStyle = WINCHIN_COLORS.crimson;
    ctx.font = '800 32px "Archivo", sans-serif';
    ctx.fillText('STEEL REPLACEMENT BULLBAR', 360, 260 + (1 - enter) * 28);

    // Subtle graphic yellow half-sun disc behind bullbar (nod to Project 09)
    ctx.fillStyle = 'rgba(245, 230, 0, 0.28)';
    ctx.beginPath();
    ctx.arc(360, 520, 215 * enter, 0, Math.PI * 2);
    ctx.fill();

    // Hero MCC Bullbar (Uploaded photo or crisp studio render)
    ctx.save();
    const carScale = 0.86 + enter * 0.14;
    if (customBullbarImg && customBullbarImg.complete && customBullbarImg.naturalWidth > 0) {
      drawUploadedProductContain(ctx, customBullbarImg, 360, 520, 610 * carScale, 390 * carScale, 16);
    } else {
      drawMccBullbarStudio(ctx, 360, 535, 1.06 * carScale, pulse);
    }
    ctx.restore();

    // AutoStore-style Frosted Telemetry Price Roll Card
    if (layers.telemetryCounter) {
      const cardY = 768 + (1 - enter) * 44;
      drawRoundedRect(ctx, 56, cardY, 608, 250, 20);
      ctx.fillStyle = WINCHIN_COLORS.matteBlack;
      ctx.fill();
      ctx.strokeStyle = WINCHIN_COLORS.safetyYellow;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Strikethrough Rival Price Row
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9AA0AC';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillText('TIER-1 RIVAL BAR (NO LIGHTS):', 92, cardY + 52);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#7D838E';
      ctx.font = '700 26px "JetBrains Mono", monospace';
      ctx.fillText(copy.rivalPrice || 'R66,995', 628, cardY + 54);
      // Crimson slash across rival price
      ctx.strokeStyle = WINCHIN_COLORS.crimson;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(506, cardY + 46);
      ctx.lineTo(632, cardY + 46);
      ctx.stroke();

      // Live rolling MCC ZAR price (66,995 -> 24,995)
      const targetNum = parseInt((copy.mccPrice || '24995').replace(/[^0-9]/g, ''), 10) || 24995;
      const startNum = parseInt((copy.rivalPrice || '66995').replace(/[^0-9]/g, ''), 10) || 66995;
      const curNum = Math.round(startNum + (targetNum - startNum) * rollU);
      const formatted = `R${curNum.toLocaleString('en-US')}`;

      ctx.textAlign = 'left';
      ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
      ctx.font = '800 84px "Archivo", sans-serif';
      ctx.fillText(rollU > 0.98 ? copy.mccPrice || 'R24,995' : formatted, 88, cardY + 158);

      ctx.fillStyle = '#B8BEC8';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText('INCL. VAT · STARTING FROM', 92, cardY + 196);

      // Savings stamp pill
      const badgePop = wiSpringPop(wiNorm(time, 3.85, 4.45));
      if (badgePop > 0.02) {
        ctx.save();
        ctx.translate(546, cardY + 148);
        ctx.scale(badgePop, badgePop);
        drawRoundedRect(ctx, -96, -28, 192, 56, 10);
        ctx.fillStyle = WINCHIN_COLORS.crimson;
        ctx.fill();
        ctx.fillStyle = WINCHIN_COLORS.pureWhite;
        ctx.font = '800 21px "Archivo", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(copy.savingsBadge || 'SAVE R41,000+', 0, 8);
        ctx.restore();
      }
    }

    // Supported SA Bakkie Platforms footer strip
    ctx.textAlign = 'center';
    ctx.fillStyle = WINCHIN_COLORS.inkMuted;
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText(copy.vehiclesLine || 'HILUX GD-6 · TRAVO · LC79 · RANGER T9', 360, 1110);
    ctx.fillStyle = WINCHIN_COLORS.inkDark;
    ctx.font = '600 18px "DM Sans", sans-serif';
    ctx.fillText('IN STOCK AT ALRODE WAREHOUSE · NATIONWIDE FITMENT', 360, 1148);

    ctx.restore();
  };

  if (t < 2.4 && layers.stompHook) {
    drawAct1(t);
  } else if (t < 3.15 && layers.barbellWipe) {
    const wipeU = wiNorm(t, 2.4, 3.15);
    const p = wiEmphasised(wipeU);
    // Underlying Act 1 clipped to one side of the rotating 180° barbell line, Act 2 revealed on the other!
    drawAct1(t);
    ctx.save();
    ctx.translate(360, 640);
    ctx.rotate(-Math.PI * 0.5 + p * Math.PI);
    ctx.beginPath();
    ctx.rect(-1100, -1100, 1100, 2200);
    ctx.clip();
    ctx.rotate(-(-Math.PI * 0.5 + p * Math.PI));
    ctx.translate(-360, -640);
    drawAct2(t);
    ctx.restore();
    drawBarbellPropellerWipe(ctx, wipeU, WINCHIN_COLORS.safetyYellow);
  } else if (t < 5.4) {
    drawAct2(t);
  } else if (t < 10.6) {
    // =========================================================================
    // ACT 03 (5.40s – 10.60s): "WHAT'S ACTUALLY IN THE BOX" OPPOSING SLIDES
    // =========================================================================
    const cards: {
      start: number;
      end: number;
      num: string;
      line1: string;
      line2: string;
      sub: string;
      dark: boolean;
      icon: 'adr69' | 'lights' | 'winch';
    }[] = [
      {
        start: 5.4,
        end: 7.13,
        num: 'INCLUDED 01 / 03',
        line1: 'ADR69 AIRBAG',
        line2: 'CRASH TESTED',
        sub: 'Australian crush-zone steel mount · Short-term insurance compliant',
        dark: true,
        icon: 'adr69',
      },
      {
        start: 7.13,
        end: 8.86,
        num: 'INCLUDED 02 / 03',
        line1: 'BUMPER LIGHTS',
        line2: '& 3× BASH PLATES',
        sub: 'LED fog pods, DRL indicators & 3-piece steel skidplates in the box',
        dark: false,
        icon: 'lights',
      },
      {
        start: 8.86,
        end: 10.6,
        num: 'INCLUDED 03 / 03',
        line1: '12,000 LB WINCH',
        line2: 'CRADLE BUILT IN',
        sub: '4.5 mm chassis-mounted steel cradle + dual hi-lift jacking points',
        dark: true,
        icon: 'winch',
      },
    ];
    const card = cards.find((c) => t >= c.start && t < c.end) ?? cards[cards.length - 1];
    const enter = wiEmphasised(wiNorm(t, card.start, card.start + 0.52));
    const exit = wiEmphasised(wiNorm(t, card.end - 0.24, card.end));

    const bg = card.dark ? WINCHIN_COLORS.charcoalSteel : WINCHIN_COLORS.archivalPaper;
    const fg = card.dark ? WINCHIN_COLORS.pureWhite : WINCHIN_COLORS.inkDark;
    const accent = card.dark ? WINCHIN_COLORS.safetyYellow : WINCHIN_COLORS.crimson;
    const subCol = card.dark ? '#A4AAB5' : '#4C525C';

    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 720, 1280);

    // Top section header
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(`WHAT'S ACTUALLY IN THE BOX · ${card.num}`, 360, 180);

    // Animated Engineering Vector Icon (Project 08 + 07)
    if (layers.specIcons) {
      drawSpecIcon(ctx, card.icon, 360, 420, enter * (1 - exit * 0.4), fg, accent);
    }

    // Opposing Horizontal Slide Headlines (Line 1 from RIGHT, Line 2 from LEFT!)
    const slide1 = (1 - enter) * 210 - exit * 160;
    const slide2 = -(1 - enter) * 210 + exit * 160;

    ctx.globalAlpha = wiClamp(enter * 1.4) * (1 - exit);
    ctx.fillStyle = fg;
    ctx.font = '800 68px "Archivo", sans-serif';
    ctx.fillText(card.line1, 360 + slide1, 660);

    ctx.fillStyle = accent;
    ctx.font = '800 68px "Archivo", sans-serif';
    ctx.fillText(card.line2, 360 + slide2, 742);

    // Divider rule
    ctx.fillStyle = accent;
    ctx.fillRect(360 - 110 * enter, 788, 220 * enter, 5);

    // Clean subtitle
    ctx.fillStyle = subCol;
    ctx.font = '500 25px "DM Sans", sans-serif';
    ctx.fillText(card.sub.split(' · ')[0], 360, 860);
    if (card.sub.includes(' · ')) {
      ctx.fillText(card.sub.split(' · ')[1], 360, 898);
    }

    // Progress dots at bottom
    const activeIdx = cards.indexOf(card);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === activeIdx ? accent : card.dark ? '#333842' : '#D0CCC6';
      drawRoundedRect(ctx, 294 + i * 48, 1120, i === activeIdx ? 36 : 16, 8, 4);
      ctx.fill();
    }

    ctx.restore();
  } else if (t < 14.55) {
    // =========================================================================
    // ACT 04 (10.60s – 13.80s): INLINE CARD-SPLIT FULL FRONT-END BUNDLE EQUATION
    // =========================================================================
    const local = t - 10.6;
    const splitP = layers.inlineBundleSplit ? wiFluidOut(wiNorm(local, 0.25, 1.15)) : 1;
    const totalPop = wiSpringPop(wiNorm(local, 1.35, 2.05));

    ctx.save();
    ctx.fillStyle = WINCHIN_COLORS.archivalPaper;
    ctx.fillRect(0, 0, 720, 1280);

    // AutoStore-style Inline Split Header parting vertically as the 3 cards expand between them
    const topY = 210 - splitP * 70;
    ctx.textAlign = 'center';
    ctx.fillStyle = WINCHIN_COLORS.inkDark;
    ctx.font = '800 50px "Archivo", sans-serif';
    ctx.fillText('BUILD YOUR ENTIRE', 360, topY);
    ctx.fillStyle = WINCHIN_COLORS.crimson;
    ctx.font = '800 50px "Archivo", sans-serif';
    ctx.fillText('FRONT-END RIG', 360, topY + 58);

    // 3 Expanding Inline Hardware Cards
    const items = [
      { tag: '01 · ARMOUR', title: 'MCC POST BULLBAR', spec: 'ADR69 · Lights · 3× Bash Plates', price: 'R25,995' },
      { tag: '02 · RECOVERY', title: 'RUNVA 11XPS WINCH', spec: '11,000 lb Synthetic · IP67 Water Warranty', price: 'R14,495' },
      { tag: '03 · LIGHTING', title: '9" W-SPOTTIES PAIR', spec: 'IP68 Diecast LED Driving Lights', price: 'R5,995' },
    ];

    for (let i = 0; i < items.length; i++) {
      const cardU = wiFluidOut(wiNorm(local, 0.35 + i * 0.22, 0.95 + i * 0.22));
      const cy = 320 + i * 168;
      const cw = 616 * (0.2 + 0.8 * cardU);
      const cx = 360 - cw * 0.5;

      ctx.save();
      ctx.globalAlpha = cardU;
      drawRoundedRect(ctx, cx, cy, cw, 144, 16);
      ctx.fillStyle = WINCHIN_COLORS.matteBlack;
      ctx.fill();
      ctx.fillStyle = i === 1 ? WINCHIN_COLORS.crimson : WINCHIN_COLORS.safetyYellow;
      ctx.fillRect(cx, cy + 20, 7, 104);

      if (cardU > 0.45) {
        ctx.textAlign = 'left';
        ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
        ctx.font = '700 16px "JetBrains Mono", monospace';
        ctx.fillText(items[i].tag, cx + 28, cy + 40);

        ctx.fillStyle = WINCHIN_COLORS.pureWhite;
        ctx.font = '800 30px "Archivo", sans-serif';
        ctx.fillText(items[i].title, cx + 28, cy + 80);

        ctx.fillStyle = '#9EA4B0';
        ctx.font = '500 18px "DM Sans", sans-serif';
        ctx.fillText(items[i].spec, cx + 28, cy + 114);

        ctx.textAlign = 'right';
        ctx.fillStyle = WINCHIN_COLORS.pureWhite;
        ctx.font = '800 32px "JetBrains Mono", monospace';
        ctx.fillText(items[i].price, cx + cw - 26, cy + 84);
      }
      ctx.restore();
    }

    // Total Equation Punch Bar
    if (totalPop > 0.02) {
      ctx.save();
      ctx.translate(360, 938);
      ctx.scale(totalPop, totalPop);
      drawRoundedRect(ctx, -308, -88, 616, 176, 18);
      ctx.fillStyle = WINCHIN_COLORS.crimson;
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = WINCHIN_COLORS.safetyYellow;
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('ALL 3 COMBINED AT WINCH-IN', 0, -44);

      ctx.fillStyle = WINCHIN_COLORS.pureWhite;
      ctx.font = '800 72px "Archivo", sans-serif';
      ctx.fillText(copy.bundleTotal || 'R46,485', 0, 28);

      ctx.fillStyle = '#FFE5E6';
      ctx.font = '700 20px "DM Sans", sans-serif';
      ctx.fillText(`STILL R20,510 LESS THAN ONE BARE ${copy.rivalPrice || 'R66,995'} BAR`, 0, 66);
      ctx.restore();
    }

    ctx.restore();

    // 10-Bar Yellow/Crimson Accordion Spectrum Wipe into Act 05 Endcard (13.80s – 14.55s)
    if (t >= 13.8 && layers.spectrumEndcard) {
      drawTenBarSpectrumWipe(ctx, wiNorm(t, 13.8, 14.55), WINCHIN_COLORS.matteBlack);
    }
  } else {
    // =========================================================================
    // ACT 05 (14.55s – 17.00s): OFFICIAL WINCH-IN STEEL BADGE ENDCARD
    // =========================================================================
    drawWinchInBadgeEndcard(ctx, t - 14.55, {
      kicker: 'SOLE SOUTH AFRICAN MCC IMPORTER',
      headline: `MCC BARS FROM ${copy.mccPrice || 'R24,995'}`,
      subline: 'ADR69 Tested · Lights & Bash Plates Included',
      ctaText: copy.ctaText || 'WHATSAPP FOR FITTED QUOTE',
      accentColor: WINCHIN_COLORS.safetyYellow,
    });
  }

  ctx.restore();
}
