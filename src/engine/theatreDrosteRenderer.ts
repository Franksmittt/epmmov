import {
  DEFAULT_THEATRE_DROSTE_COPY,
  DEFAULT_THEATRE_DROSTE_LAYERS,
  THEATRE_DROSTE_DURATION,
  TheatreDrosteCustomCopy,
  TheatreDrosteLayerFlags,
} from './theatreDrosteTimeline';

const REF_W = 720;
const REF_H = 900;

// Exact Droste nested similarity constants (Portrait -> Theatre inside Left Lens -> Woman inside Center Window)
const LENS_LX = 368;
const LENS_RX = 560;
const LENS_Y_UP = 436;
const LENS_INNER_R = 69;
const LENS_OUTER_R = 77;
const GLASS_DROP_MAX = 72; // Lowers lens center to y=508 (top bezel y=431), fully exposing almond eyes above rims!

// Scale of the 720x900 Theatre inside the 138px-diameter Left Lens
const S_LENS = 0.198;
const THEATRE_IN_LENS_X = LENS_LX - REF_W * S_LENS * 0.495;
const THEATRE_IN_LENS_Y = LENS_Y_UP - REF_H * S_LENS * 0.485;

// Scale & position of the 720x900 Woman Portrait standing inside Bay 2's RIGHT glass pane!
// Bay 2 glass spans x=[318..400], vertical peach mullion sits at x=[338..342.2],
// so right pane spans x=[342.2..400.0] (w=57.8) and y=[364..496].
// Placing the 720x900 portrait at S_WIN=0.080 (57.6 x 72.0) at (342.4, 422.0) puts it
// 100% inside the glass pane with the peach mullion sitting 0.2px offscreen left at z=0!
const S_WIN = 0.08;
const WOMAN_IN_WIN_X = 342.4;
const WOMAN_IN_WIN_Y = 422.0;

// Composed 1-cycle Droste similarity transform: p_inner = (AX, AY) + K_INV * p_outer
const K_INV = S_LENS * S_WIN; // 0.01584 -> 1 cycle = 63.13x continuous zoom!
const K_CYCLE = 1 / K_INV;
const AX = THEATRE_IN_LENS_X + S_LENS * WOMAN_IN_WIN_X;
const AY = THEATRE_IN_LENS_Y + S_LENS * WOMAN_IN_WIN_Y;

// Unique mathematical fixed point P* = A / (1 - K_INV) for zero-drift infinite Droste zoom!
const FIXED_PX = AX / (1 - K_INV);
const FIXED_PY = AY / (1 - K_INV);

// Perspective slope of Théâtre des Champs-Élysées horizontal lines (rising gently left -> right)
const BLDG_SLOPE = -0.138;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

interface Palette {
  red: string;
  ox: string;
  ink: string;
  peach: string;
  ivory: string;
}

/**
 * Draw a perspective-sheared parallelogram (vertical sides vertical, top/bottom parallel to BLDG_SLOPE).
 */
function fillSlopedQuad(
  ctx: CanvasRenderingContext2D,
  x: number,
  yAtX: number,
  w: number,
  h: number,
  slope: number,
  fill: string
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, yAtX);
  ctx.lineTo(x + w, yAtX + w * slope);
  ctx.lineTo(x + w, yAtX + w * slope + h);
  ctx.lineTo(x, yAtX + h);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw a crisp 2-tone minimalist silhouette woman inside the center balcony window
 * (used for deep recursion levels inside the lenses when small).
 */
function drawTinyWindowWomanSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: Palette
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const cx = x + w * 0.58;
  const headY = y + h * 0.64;
  const s = w / 72;

  // High chignon bun + head hair
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.ellipse(cx, headY - 19 * s, 9.5 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, headY - 4 * s, 12.5 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep oxblood face silhouette
  ctx.fillStyle = pal.ox;
  ctx.beginPath();
  ctx.ellipse(cx, headY + 2 * s, 10.5 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Black opera glasses silhouette + handle
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.arc(cx - 4.4 * s, headY + 1.5 * s, 4.2 * s, 0, Math.PI * 2);
  ctx.arc(cx + 4.4 * s, headY + 1.5 * s, 4.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 9.4 * s, headY + 2 * s, 1.8 * s, 24 * s);

  // Neck & black shoulder bodice
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.moveTo(cx - 5.5 * s, headY + 12 * s);
  ctx.lineTo(cx + 5.5 * s, headY + 12 * s);
  ctx.lineTo(cx + 22 * s, headY + 34 * s);
  ctx.lineTo(cx + 24 * s, y + h + 8);
  ctx.lineTo(cx - 24 * s, y + h + 8);
  ctx.lineTo(cx - 22 * s, headY + 34 * s);
  ctx.closePath();
  ctx.fill();

  // Subtle curved collar band highlight
  ctx.strokeStyle = pal.ox;
  ctx.lineWidth = 3.2 * s;
  ctx.beginPath();
  ctx.arc(cx, headY + 10 * s, 17 * s, 0.35, Math.PI - 0.35);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw the complete 3/4-perspective Art-Deco façade of the THÉÂTRE DES CHAMPS-ÉLYSÉES
 * in 720×900 Theatre Coordinate Space.
 * Optionally renders a live custom callback inside Bay 2 (the center tall window)
 * for true infinite Droste recursion!
 */
function drawTheatreFacade(
  ctx: CanvasRenderingContext2D,
  pal: Palette,
  theatreTitle: string,
  drawCenterWindowContent?: () => void
) {
  ctx.save();

  // 1. Dramatic diagonal crimson sky (top-left) + deep oxblood lower horizon
  ctx.fillStyle = pal.ox;
  ctx.fillRect(-160, -180, REF_W + 380, REF_H + 360);

  ctx.fillStyle = pal.red;
  ctx.beginPath();
  ctx.moveTo(-160, -180);
  ctx.lineTo(REF_W + 240, -180);
  ctx.lineTo(REF_W + 240, 140);
  ctx.lineTo(-160, 295);
  ctx.closePath();
  ctx.fill();

  // 2. Curved Right East Pavilion Wing (wrapping behind right edge)
  const wingX = 638;
  fillSlopedQuad(ctx, wingX, 72, 130, 795, 0.14, pal.peach);
  // Wing dark curved recessed shadow wall
  fillSlopedQuad(ctx, wingX + 76, 84, 90, 785, 0.14, pal.ox);
  // Wing stacked vertical Art-Deco windows
  for (let row = 0; row < 3; row++) {
    const wy = 230 + row * 195;
    fillSlopedQuad(ctx, wingX + 20, wy, 44, 122, 0.14, pal.ox);
    fillSlopedQuad(ctx, wingX + 28, wy + 18, 28, 96, 0.14, pal.red);
    fillSlopedQuad(ctx, wingX + 20, wy, 44, 16, 0.14, pal.ink);
  }
  // Wing cornice shadow band
  fillSlopedQuad(ctx, wingX - 6, 48, 136, 26, 0.14, pal.ink);

  // 3. Main Grand Limestone Façade Body (x = 40 .. 648)
  const bLeft = 40;
  const bRight = 648;
  const bW = bRight - bLeft;
  const roofYAtLeft = 92;

  // Main peach-gold stone block
  fillSlopedQuad(ctx, bLeft, roofYAtLeft, bW, 770, BLDG_SLOPE, pal.peach);

  // Deep oxblood left corner side shadow strip
  fillSlopedQuad(ctx, bLeft - 14, roofYAtLeft + 14, 14, 756, BLDG_SLOPE, pal.ox);

  // Top overhanging Art-Deco stepped cornice
  fillSlopedQuad(ctx, bLeft - 24, roofYAtLeft - 48, bW + 40, 26, BLDG_SLOPE, pal.peach);
  fillSlopedQuad(ctx, bLeft - 16, roofYAtLeft - 22, bW + 24, 18, BLDG_SLOPE, pal.ox);
  fillSlopedQuad(ctx, bLeft - 8, roofYAtLeft - 4, bW + 12, 16, BLDG_SLOPE, pal.ink);

  // 4. Upper Attic Recessed Shadow Band & Three Attic Relief Bays (x = 122 .. 600)
  const innerL = 118;
  const innerW = 486;
  const yAt = (x: number, baseAtInnerL: number) =>
    baseAtInnerL + (x - innerL) * BLDG_SLOPE;

  // Deep recessed attic backing
  fillSlopedQuad(ctx, innerL, yAt(innerL, 84), innerW, 92, BLDG_SLOPE, pal.ox);
  // 3 lighter peach attic relief frieze panels
  const panelXs = [138, 284, 444];
  const panelWs = [126, 140, 140];
  for (let i = 0; i < 3; i++) {
    const px = panelXs[i];
    const pw = panelWs[i];
    fillSlopedQuad(ctx, px, yAt(px, 108), pw, 62, BLDG_SLOPE, pal.peach);
    fillSlopedQuad(ctx, px, yAt(px, 108), pw, 8, BLDG_SLOPE, pal.ink);
    fillSlopedQuad(ctx, px, yAt(px, 108), 8, 62, BLDG_SLOPE, pal.ox);
  }

  // 5. Monumental Title Frieze Band ("THEATRE DES CHAMPS-ELYSEES")
  fillSlopedQuad(ctx, innerL, yAt(innerL, 174), innerW, 88, BLDG_SLOPE, pal.peach);
  // Top & bottom thin carved frieze trim lines
  fillSlopedQuad(ctx, innerL + 10, yAt(innerL + 10, 186), innerW - 20, 4, BLDG_SLOPE, pal.ox);
  fillSlopedQuad(ctx, innerL - 4, yAt(innerL - 4, 256), innerW + 8, 12, BLDG_SLOPE, pal.peach);
  fillSlopedQuad(ctx, innerL, yAt(innerL, 268), innerW, 6, BLDG_SLOPE, pal.ox);

  // Etched condensed Art-Deco title lettering sheared smoothly along BLDG_SLOPE!
  ctx.save();
  const titleMidX = innerL + innerW * 0.49;
  const titleMidY = yAt(titleMidX, 224);
  ctx.translate(titleMidX, titleMidY);
  // Exact vertical-preserving shear matrix matching BLDG_SLOPE!
  ctx.transform(1, BLDG_SLOPE, 0, 1, 0, 0);
  ctx.scale(0.56, 1.28);
  ctx.fillStyle = pal.ox;
  ctx.font = '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((theatreTitle || 'THEATRE DES CHAMPS-ELYSEES').toUpperCase(), 0, 0);
  ctx.restore();

  // 6. Three Grand Colonade Window Bays (Bay 0 Left, Bay 1 CENTER, Bay 2 Right)
  // Deep oxblood shadow recess behind the 4 fluted pilasters
  fillSlopedQuad(ctx, innerL, yAt(innerL, 274), innerW, 384, BLDG_SLOPE, pal.ox);

  // Define the 3 bays: [bayX, bayW, winX, winW]
  const bays: Array<[number, number, number, number]> = [
    [154, 108, 178, 60], // Left bay
    [296, 124, 318, 82], // CENTER HERO BAY (Bay 1: glass x=[318..400], mullion x=[338..342.2])
    [456, 130, 486, 74], // Right bay
  ];

  // Recessed limestone wall inside each bay + top overhang shadows
  for (let b = 0; b < bays.length; b++) {
    const [bx, bw, wx, ww] = bays[b];
    // Bay limestone face
    fillSlopedQuad(ctx, bx, yAt(bx, 282), bw, 372, BLDG_SLOPE, pal.peach);
    // Deep black upper bay soffit shadow right under the frieze cornice
    fillSlopedQuad(ctx, bx - 4, yAt(bx - 4, 274), bw + 4, 24, BLDG_SLOPE, pal.ink);
    fillSlopedQuad(ctx, bx, yAt(bx, 298), bw, 18, BLDG_SLOPE, pal.ox);

    // Subtle Art-Deco stepped relief frame above each tall window
    fillSlopedQuad(ctx, bx + 10, yAt(bx + 10, 326), bw - 20, 4, BLDG_SLOPE, pal.ox);
    fillSlopedQuad(ctx, bx + 10, yAt(bx + 10, 358), bw - 20, 4, BLDG_SLOPE, pal.ox);

    // --- UPPER TALL BALCONY WINDOW ---
    const uTop = yAt(wx, 384);
    const uH = 148;

    // Deep recessed outer dark frame (left oxblood jamb + top jet-black overhang)
    fillSlopedQuad(ctx, wx - 12, uTop - 16, ww + 12, uH + 16, BLDG_SLOPE, pal.ox);
    fillSlopedQuad(ctx, wx - 12, uTop - 16, ww + 12, 24, BLDG_SLOPE, pal.ink);

    // Glowing Vermilion Crimson window interior!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx, uTop + 6);
    ctx.lineTo(wx + ww, uTop + 6 + ww * BLDG_SLOPE);
    ctx.lineTo(wx + ww, uTop + uH + ww * BLDG_SLOPE);
    ctx.lineTo(wx, uTop + uH);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = pal.red;
    ctx.fillRect(wx - 4, uTop - 20, ww + 8, uH + 40);

    // Dark crimson interior ceiling shadow inside top of window room
    fillSlopedQuad(ctx, wx - 2, uTop + 4, ww + 4, 22, BLDG_SLOPE, pal.ox);

    // CENTER BAY (b === 1): Draw LIVE RECURSIVE WOMAN PORTRAIT or silhouette!
    if (b === 1) {
      if (drawCenterWindowContent) {
        drawCenterWindowContent();
      } else {
        drawTinyWindowWomanSilhouette(ctx, wx + 22, uTop + 12, ww - 22, uH - 12, pal);
      }
    }

    // Crisp Art-Deco vertical peach window mullion & top transom bar
    // For Bay 1 (center), mullion sits cleanly at x=338..342.2 (just 0.2px left of Inner Portrait!)
    const mulX = b === 1 ? 338.0 : wx + ww * 0.44;
    const mulW = b === 1 ? 4.2 : Math.max(2.2, ww * 0.055);
    ctx.fillStyle = pal.peach;
    ctx.fillRect(mulX, uTop - 10, mulW, uH + 24);
    ctx.fillStyle = pal.ox;
    ctx.fillRect(mulX - mulW * 0.45, uTop - 10, mulW * 0.45, uH + 24);
    // Horizontal upper glass transom bar
    fillSlopedQuad(ctx, wx - 2, uTop + 24, ww + 4, 3.5, BLDG_SLOPE, pal.ox);
    ctx.restore();

    // --- LOWER MEZZANINE SQUARE WINDOW ---
    const lTop = yAt(wx, 560);
    const lH = 62;
    // Decorative sill lintel above lower window
    fillSlopedQuad(ctx, wx - 14, lTop - 16, ww + 18, 4, BLDG_SLOPE, pal.ox);
    fillSlopedQuad(ctx, wx - 10, lTop - 6, ww + 10, lH + 6, BLDG_SLOPE, pal.ox);
    fillSlopedQuad(ctx, wx - 10, lTop - 6, ww + 10, 14, BLDG_SLOPE, pal.ink);
    fillSlopedQuad(ctx, wx, lTop + 6, ww, lH - 6, BLDG_SLOPE, pal.red);
    // Center mullion on lower square window
    ctx.fillStyle = pal.peach;
    ctx.fillRect(wx + ww * 0.45, lTop + 2, Math.max(2, ww * 0.05), lH - 2);
  }

  // 4 Tall Fluted Limestone Pilasters separating the 3 bays (with crisp vertical shadow channels)
  const pilasterXs = [122, 260, 420, 584];
  const pilasterWs = [32, 36, 36, 36];
  for (let p = 0; p < pilasterXs.length; p++) {
    const px = pilasterXs[p];
    const pw = pilasterWs[p];
    fillSlopedQuad(ctx, px, yAt(px, 272), pw, 386, BLDG_SLOPE, pal.peach);
    // Left vertical shadow edge of pilaster
    fillSlopedQuad(ctx, px - 10, yAt(px - 10, 274), 10, 384, BLDG_SLOPE, pal.ox);
    // Crisp dark fluting groove down center of pilaster
    fillSlopedQuad(ctx, px + pw * 0.48, yAt(px + pw * 0.48, 286), 3.5, 368, BLDG_SLOPE, pal.ox);
  }

  // Horizontal limestone balustrade / mezzanine band below all 3 bays
  fillSlopedQuad(ctx, innerL, yAt(innerL, 646), innerW, 28, BLDG_SLOPE, pal.peach);
  fillSlopedQuad(ctx, innerL, yAt(innerL, 674), innerW, 26, BLDG_SLOPE, pal.ox);

  // Left & Right Monumental Outer Framing Piers
  fillSlopedQuad(ctx, bLeft, roofYAtLeft + 22, 76, 740, BLDG_SLOPE, pal.peach);
  fillSlopedQuad(ctx, bLeft + 18, roofYAtLeft + 52, 42, 660, BLDG_SLOPE, pal.peach);
  ctx.strokeStyle = pal.ox;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(bLeft + 18, roofYAtLeft + 52);
  ctx.lineTo(bLeft + 18, roofYAtLeft + 690);
  ctx.moveTo(bLeft + 68, roofYAtLeft + 46);
  ctx.lineTo(bLeft + 68, roofYAtLeft + 684);
  ctx.stroke();

  fillSlopedQuad(ctx, bRight - 42, roofYAtLeft + (bW - 42) * BLDG_SLOPE + 20, 42, 750, BLDG_SLOPE, pal.peach);
  fillSlopedQuad(ctx, bRight - 42, roofYAtLeft + (bW - 42) * BLDG_SLOPE + 20, 8, 750, BLDG_SLOPE, pal.ox);

  // 7. Ground Floor Cantilevered Ribbed Art-Deco Marquee Canopy (y ≈ 705)
  const mqL = 40;
  const mqR = 606;
  const mqY = 716;
  // Deep black marquee under-shadow across all entrance doors
  ctx.fillStyle = pal.ink;
  ctx.fillRect(108, mqY + 18, 496, 128);

  // 5 Ground-Level Recessed Entrance Portals under marquee
  const doors: Array<[number, number]> = [
    [162, 66],
    [244, 42],
    [306, 78],
    [400, 42],
    [462, 78],
  ];
  for (const [dx, dw] of doors) {
    ctx.fillStyle = pal.ox;
    ctx.fillRect(dx, mqY + 34, dw, 108);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(dx, mqY + 34, dw, 108);
    if (dw > 50) {
      ctx.beginPath();
      ctx.moveTo(dx + dw * 0.5, mqY + 34);
      ctx.lineTo(dx + dw * 0.5, mqY + 142);
      ctx.stroke();
    }
  }
  // Lit peach pillars between entrance doors
  for (const px of [124, 228, 286, 384, 442, 540]) {
    ctx.fillStyle = pal.peach;
    ctx.fillRect(px, mqY + 62, 16, 80);
  }

  // Ribbed metallic horizontal marquee overhang (5 crisp stripes!)
  ctx.fillStyle = pal.peach;
  ctx.beginPath();
  ctx.moveTo(mqL, mqY);
  ctx.lineTo(mqR - 55, mqY - 4);
  ctx.lineTo(mqR, mqY + 4);
  ctx.lineTo(mqR, mqY + 26);
  ctx.lineTo(mqR - 55, mqY + 20);
  ctx.lineTo(mqL, mqY + 22);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.6;
  for (let r = 0; r < 5; r++) {
    const ry = mqY + 2 + r * 4.8;
    ctx.beginPath();
    ctx.moveTo(mqL, ry);
    ctx.lineTo(mqR - 55, ry - 3.5);
    ctx.lineTo(mqR, ry + 4);
    ctx.stroke();
  }

  // 8. Three Wide Limestone Entrance Steps & Warm Peach Sidewalk Forecourt
  for (let s = 0; s < 3; s++) {
    const sy = 842 + s * 10;
    ctx.fillStyle = pal.peach;
    ctx.fillRect(102 - s * 12, sy, 488 + s * 24, 5);
    ctx.fillStyle = pal.ox;
    ctx.fillRect(102 - s * 12, sy + 5, 488 + s * 24, 5);
  }
  // Broad warm peach sidewalk forecourt sloping along bottom
  ctx.fillStyle = pal.peach;
  ctx.beginPath();
  ctx.moveTo(-160, 872);
  ctx.lineTo(REF_W + 240, 898);
  ctx.lineTo(REF_W + 240, REF_H + 180);
  ctx.lineTo(-160, REF_H + 180);
  ctx.closePath();
  ctx.fill();

  // Sharp dark sidewalk curb shadow band
  ctx.fillStyle = pal.ox;
  ctx.beginPath();
  ctx.moveTo(0, 864);
  ctx.lineTo(REF_W + 60, 882);
  ctx.lineTo(REF_W + 60, 898);
  ctx.lineTo(0, 876);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw the ornate Art-Deco scalloped rose-petal choker & sunburst pleated bodice (y = 665..920).
 */
function drawArtDecoCollar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  pal: Palette,
  shadowWipe: number
) {
  ctx.save();

  // Base neck & flared Art-Deco shoulders silhouette
  const buildBodicePath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - 116, 650);
    ctx.lineTo(cx + 116, 650);
    ctx.bezierCurveTo(cx + 114, 735, cx + 132, 785, cx + 220, 845);
    ctx.lineTo(cx + 310, 915);
    ctx.lineTo(cx - 320, 915);
    ctx.lineTo(cx - 210, 845);
    ctx.bezierCurveTo(cx - 128, 785, cx - 114, 735, cx - 116, 650);
    ctx.closePath();
  };

  buildBodicePath();
  ctx.fillStyle = pal.ox;
  ctx.fill();

  ctx.save();
  buildBodicePath();
  ctx.clip();

  // Left half deeper shadow under jawline
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.moveTo(cx - 320, 640);
  ctx.lineTo(cx + 42, 640);
  ctx.lineTo(cx - 48, 920);
  ctx.lineTo(cx - 320, 920);
  ctx.closePath();
  ctx.fill();

  // Radiating Art-Deco pleated sunburst stripes across shoulders!
  const sunOriginY = 740;
  const rays = 34;
  for (let i = 0; i < rays; i++) {
    const a0 = lerp(0.18, Math.PI - 0.18, i / rays);
    const a1 = lerp(0.18, Math.PI - 0.18, (i + 0.5) / rays);
    const isLitRight = a0 < Math.PI * 0.46;
    ctx.fillStyle = isLitRight ? pal.peach : i % 2 === 0 ? pal.ox : pal.ink;
    ctx.beginPath();
    ctx.moveTo(cx, sunOriginY);
    ctx.lineTo(cx + Math.cos(a0) * 420, sunOriginY + Math.sin(a0) * 340);
    ctx.lineTo(cx + Math.cos(a1) * 420, sunOriginY + Math.sin(a1) * 340);
    ctx.closePath();
    ctx.fill();
  }

  // Crisp crimson accent scalloped outer border arches along lower collar edge
  ctx.strokeStyle = pal.red;
  ctx.lineWidth = 6;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.arc(cx + k * 68, 892, 46, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }

  // Concentric overlapping Art-Deco Rose / Camellia Scallop Petals wrapping her neck!
  const roseCx = cx - 4;
  const roseCy = 742;
  const petalRings: Array<[number, number, number, number]> = [
    // [ringRadius, petalRadius, count, angleOffset]
    [106, 48, 9, 0.2],
    [76, 40, 8, 0.55],
    [48, 30, 7, 0.15],
  ];

  for (const [ringR, petR, cnt, offset] of petalRings) {
    for (let i = 0; i < cnt; i++) {
      const a = offset + (i / cnt) * Math.PI * 2;
      const px = roseCx + Math.cos(a) * ringR;
      const py = roseCy + Math.sin(a) * ringR * 0.92;
      const isRightLit = px > cx - 22;

      ctx.fillStyle = isRightLit ? pal.ox : pal.ink;
      ctx.beginPath();
      ctx.arc(px, py, petR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isRightLit ? pal.peach : pal.ox;
      ctx.lineWidth = isRightLit ? 4.4 : 3.2;
      ctx.stroke();
    }
  }

  // Center golden camellia medallion ring
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.arc(roseCx - 4, roseCy - 2, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.peach;
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Subtle curved peach shoulder rib when zoomed out into silhouette
  if (shadowWipe > 0.05) {
    ctx.fillStyle = `rgba(8,0,0,${clamp01(shadowWipe * 0.92).toFixed(3)})`;
    ctx.fillRect(0, 640, REF_W, 300);
    // Iconic curved burgundy collar arc visible in the window silhouette!
    ctx.strokeStyle = pal.ox;
    ctx.lineWidth = 22;
    ctx.globalAlpha = clamp01(shadowWipe);
    ctx.beginPath();
    ctx.arc(cx, 705, 165, 0.35, Math.PI - 0.35);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Draw the complete Malika Favre-style Art-Deco Woman Portrait in 720×900 Portrait Space.
 * Supports:
 * - `glassDrop`: 0 (glasses over eyes) .. 1 (glasses gracefully lowered +46px revealing almond eyes)
 * - `blink`: 0 (eyes open) .. 1 (eyelids gently closed)
 * - `shadowWipe`: 0 (full dramatic chiaroscuro portrait) .. 1 (diagonal shadow wipes her into dark window silhouette!)
 * - `drawLeftLensCustom`: optional callback rendering the recursive inner Droste world inside the LEFT lens!
 */
function drawWomanPortrait(
  ctx: CanvasRenderingContext2D,
  pal: Palette,
  layers: TheatreDrosteLayerFlags,
  theatreTitle: string,
  glassDrop: number,
  blink: number,
  shadowWipe: number,
  drawLeftLensCustom?: () => void
) {
  const cx = 468;
  const dropY = glassDrop * GLASS_DROP_MAX;
  const ly = LENS_Y_UP + dropY;

  ctx.save();

  // 1. Solid Vermilion Crimson Background Wall
  if (layers.backdropAndLighting) {
    ctx.fillStyle = pal.red;
    ctx.fillRect(-120, -120, REF_W + 240, REF_H + 240);
  }

  // 2. Ornate Art-Deco Rose-Scallop & Sunburst Collar (behind chin)
  if (layers.artDecoCollar) {
    drawArtDecoCollar(ctx, cx, pal, shadowWipe);
  }

  // 3. Sculpted Chignon Bun, Cranial Hair & Ears
  if (layers.womanPortraitAndEyes) {
    ctx.save();
    // High sculpted chignon bun at top
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.ellipse(cx + 2, 74, 174, 134, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Two delicate deep-oxblood curved hair-sheen slices on right side of bun
    ctx.fillStyle = pal.ox;
    ctx.beginPath();
    ctx.moveTo(cx + 118, -32);
    ctx.quadraticCurveTo(cx + 188, 42, cx + 150, 145);
    ctx.quadraticCurveTo(cx + 152, 46, cx + 104, -22);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 68, -28);
    ctx.quadraticCurveTo(cx + 148, 32, cx + 124, 128);
    ctx.quadraticCurveTo(cx + 124, 40, cx + 58, -18);
    ctx.closePath();
    ctx.fill();

    // Main cranial hair wrap framing forehead & temples
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.ellipse(cx, 332, 232, 224, 0, 0, Math.PI * 2);
    ctx.fill();

    // Right temple curved burgundy lock highlight
    ctx.fillStyle = pal.ox;
    ctx.beginPath();
    ctx.moveTo(cx + 188, 220);
    ctx.quadraticCurveTo(cx + 236, 330, cx + 198, 430);
    ctx.quadraticCurveTo(cx + 216, 335, cx + 178, 235);
    ctx.closePath();
    ctx.fill();

    // Sculpted Left & Right Ears
    for (const dir of [-1, 1]) {
      const ex = cx + dir * 204;
      ctx.fillStyle = pal.ox;
      ctx.beginPath();
      ctx.ellipse(ex, 488, 24, 58, dir * -0.14, 0, Math.PI * 2);
      ctx.fill();
      // Inner concha shadow curve
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ex - dir * 2, 488, 12, dir < 0 ? 1.0 : -2.1, dir < 0 ? 4.4 : 1.3);
      ctx.stroke();
    }

    // --- 4. SCULPTED FACE SILHOUETTE (#64000C Deep Oxblood) ---
    const buildFacePath = () => {
      ctx.beginPath();
      // Iconic center widow's-peak hair parting!
      ctx.moveTo(cx, 162);
      ctx.bezierCurveTo(cx + 42, 248, cx + 128, 266, cx + 188, 262);
      ctx.bezierCurveTo(cx + 204, 345, cx + 206, 448, cx + 188, 524);
      ctx.bezierCurveTo(cx + 162, 622, cx + 92, 696, cx + 2, 712);
      ctx.bezierCurveTo(cx - 90, 696, cx - 162, 622, cx - 188, 524);
      ctx.bezierCurveTo(cx - 206, 448, cx - 204, 345, cx - 188, 262);
      ctx.bezierCurveTo(cx - 128, 266, cx - 42, 248, cx, 162);
      ctx.closePath();
    };

    buildFacePath();
    ctx.fillStyle = pal.ox;
    ctx.fill();

    // --- 5. DRAMATIC #F8F4E8 IVORY SPOTLIGHT SLASH ON RIGHT CHEEK & NOSE ---
    if (layers.backdropAndLighting) {
      ctx.save();
      buildFacePath();
      ctx.clip();

      // Diagonal moonlight/spotlight wiping smoothly off during Act 3 shadowWipe!
      if (shadowWipe < 0.98) {
        ctx.save();
        if (shadowWipe > 0) {
          // Crisp diagonal shadow plane sweeping left -> right across her face!
          const wipeX = lerp(240, 740, easeInOutCubic(shadowWipe));
          ctx.beginPath();
          ctx.moveTo(wipeX, 0);
          ctx.lineTo(REF_W + 120, 0);
          ctx.lineTo(REF_W + 120, REF_H);
          ctx.lineTo(wipeX - 180, REF_H);
          ctx.closePath();
          ctx.clip();
        }

        // Main lit ivory cheek & chin shape
        ctx.fillStyle = pal.ivory;
        ctx.beginPath();
        // Nose bridge & cheek shadow shifts smoothly down as the opera glasses lower!
        const dropEase = easeInOutCubic(glassDrop);
        const noseLitTopY = lerp(420, 558, dropEase);
        const cheekLitTopY = lerp(518, 566, dropEase);
        ctx.moveTo(cx - 8, noseLitTopY);
        ctx.bezierCurveTo(cx + 28, noseLitTopY + 24, cx + 62, cheekLitTopY - 4, cx + 112, cheekLitTopY);
        ctx.bezierCurveTo(cx + 158, cheekLitTopY + 2, cx + 190, cheekLitTopY - 2, cx + 194, cheekLitTopY + 30);
        ctx.bezierCurveTo(cx + 188, 636, cx + 108, 704, cx + 2, 718);
        ctx.bezierCurveTo(cx - 32, 714, cx - 44, 686, cx - 22, 650);
        ctx.bezierCurveTo(cx - 6, 628, cx + 8, 616, cx - 4, 588);
        ctx.bezierCurveTo(cx - 18, 566, cx - 4, 546, cx + 8, 536);
        ctx.bezierCurveTo(cx - 22, 528, cx - 26, 488, cx - 8, noseLitTopY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // --- 6. ARCHED EYEBROWS & SULTRY ALMOND EYES (Clearly revealed above lowered rims at y=431!) ---
    if (shadowWipe < 0.85) {
      const eyeFade = 1 - clamp01((shadowWipe - 0.3) / 0.55);
      ctx.save();
      ctx.globalAlpha = eyeFade;

      // Center eyes directly over the twin lenses (midpoint 464, +/- 90px -> 374 & 554)
      const eyeCenters: Array<{ ex: number; dir: number }> = [
        { ex: LENS_LX + 6, dir: -1 },
        { ex: LENS_RX - 6, dir: 1 },
      ];

      // Sleek tapered Art-Deco arched eyebrows (peak y=373, hidden behind lenses when UP at y=359)
      for (const { ex, dir } of eyeCenters) {
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.moveTo(ex - dir * 42, 386);
        ctx.quadraticCurveTo(ex + dir * 2, 362, ex + dir * 44, 386);
        ctx.quadraticCurveTo(ex + dir * 4, 374, ex - dir * 42, 391);
        ctx.closePath();
        ctx.fill();
      }

      // Almond eyes at ey = 408 (aperture y = 394..420, sitting cleanly above lowered bezel y = 431!)
      const blinkEased = easeInOutCubic(blink);
      const eyeOpen = 1 - blinkEased;
      for (const { ex, dir } of eyeCenters) {
        const ey = 408;
        const openH = 15 * eyeOpen;

        if (eyeOpen > 0.04) {
          // Crisp almond sclera aperture clip
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(ex - 36, ey + 4);
          ctx.quadraticCurveTo(ex, ey - openH * 1.25, ex + 36, ey + 4);
          ctx.quadraticCurveTo(ex, ey + openH * 0.95 + 2, ex - 36, ey + 4);
          ctx.closePath();
          ctx.clip();

          // Bright high-contrast ivory sclera
          ctx.fillStyle = pal.ivory;
          ctx.fillRect(ex - 42, ey - 24, 84, 48);

          // Large dark Art-Deco iris & pupil
          ctx.fillStyle = pal.ink;
          ctx.beginPath();
          ctx.arc(ex, ey + 4, 15.5, 0, Math.PI * 2);
          ctx.fill();

          // Subtle crisp ivory specular catchlight glint inside pupil
          ctx.fillStyle = pal.ivory;
          ctx.beginPath();
          ctx.arc(ex - 4.5, ey + 0.5, 3.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Bold sculpted Malika Favre jet-black winged upper eyelid / lash hood
        // Sweeps smoothly down to close over the sclera during blink!
        const lidPeakY = lerp(ey - 22, ey + 3, blinkEased);
        const lidInnerY = lerp(ey - 11, ey + 12, blinkEased);
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.moveTo(ex - 42 - (dir < 0 ? 4 : 0), ey + 5);
        ctx.quadraticCurveTo(ex, lidPeakY, ex + 42 + (dir > 0 ? 4 : 0), ey + 5);
        ctx.quadraticCurveTo(ex, lidInnerY, ex - 42 - (dir < 0 ? 4 : 0), ey + 5);
        ctx.closePath();
        ctx.fill();

        // Subtle dark lower-lid crease line when open, strengthening into full closed crescent on blink
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = lerp(2.6, 5.2, blinkEased);
        ctx.beginPath();
        ctx.moveTo(ex - 35, ey + 5);
        ctx.quadraticCurveTo(ex, ey + lerp(14, 12, blinkEased), ex + 35, ey + 5);
        ctx.stroke();
      }
      ctx.restore();
    }

    // --- 7. MINIMALIST ART-DECO NOSE SHADOWS & NOSTRILS ---
    ctx.fillStyle = pal.ink;
    // Left nostril shadow wing
    ctx.beginPath();
    ctx.ellipse(cx - 18, 534, 13, 6.5, -0.22, 0, Math.PI * 2);
    ctx.fill();
    // Right nostril shadow wing
    ctx.beginPath();
    ctx.ellipse(cx + 18, 534, 12, 6, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Subtle dark septum arc under nose tip
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 26, 528);
    ctx.quadraticCurveTo(cx, 546, cx + 25, 528);
    ctx.stroke();

    // --- 8. ICONIC SPLIT-TONE FRENCH LIPS (Left #080000 Shadow / Right #DC0010 Lipstick!) ---
    const lipY = 598;
    const buildLipsPath = () => {
      ctx.beginPath();
      ctx.moveTo(cx - 65, lipY);
      ctx.bezierCurveTo(cx - 44, lipY - 22, cx - 16, lipY - 34, cx, lipY - 22);
      ctx.bezierCurveTo(cx + 16, lipY - 34, cx + 44, lipY - 22, cx + 65, lipY);
      ctx.bezierCurveTo(cx + 42, lipY + 26, cx + 16, lipY + 32, cx, lipY + 32);
      ctx.bezierCurveTo(cx - 16, lipY + 32, cx - 42, lipY + 26, cx - 65, lipY);
      ctx.closePath();
    };

    ctx.save();
    buildLipsPath();
    ctx.clip();

    // Entire lip base in deep jet black shadow
    ctx.fillStyle = pal.ink;
    ctx.fillRect(cx - 75, lipY - 40, 150, 80);

    // Vivid vermilion crimson lipstick on the lit right half (extinguished cleanly by shadowWipe!)
    if (shadowWipe < 0.92) {
      const lipSplitX = lerp(cx - 8, cx + 78, easeInOutCubic(shadowWipe));
      ctx.fillStyle = pal.red;
      ctx.beginPath();
      ctx.moveTo(lipSplitX, lipY - 40);
      ctx.lineTo(cx + 76, lipY - 40);
      ctx.lineTo(cx + 76, lipY + 40);
      ctx.lineTo(lipSplitX - 6, lipY + 40);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp curved dark mouth parting crease
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 56, lipY + 1);
    ctx.quadraticCurveTo(cx, lipY - 5, cx + 56, lipY + 1);
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // ==========================================================================
  // 9. LONG-HANDLED LORGNETTE OPERA GLASSES & DUAL THEATRE REFLECTIONS!
  // ==========================================================================
  if (layers.operaGlassesAndHandle) {
    ctx.save();

    // Soft cast shadow underneath the twin lenses on her cheeks
    ctx.fillStyle = 'rgba(8,0,0,0.38)';
    ctx.beginPath();
    ctx.arc(LENS_LX + 2, ly + 10, LENS_OUTER_R + 2, 0, Math.PI * 2);
    ctx.arc(LENS_RX + 2, ly + 10, LENS_OUTER_R + 2, 0, Math.PI * 2);
    ctx.fill();

    // --- 3D SCULPTED OPERA-GLASS BRIDGE BETWEEN LENSES ---
    const bTopY = ly - 32;
    const bBotY = ly + 36;
    ctx.fillStyle = shadowWipe > 0.45 ? pal.ink : pal.ox;
    ctx.beginPath();
    ctx.moveTo(LENS_LX + 48, bTopY);
    ctx.quadraticCurveTo(cx, bTopY + 16, LENS_RX - 48, bTopY);
    ctx.lineTo(LENS_RX - 52, bBotY);
    ctx.quadraticCurveTo(cx, bBotY - 18, LENS_LX + 52, bBotY);
    ctx.closePath();
    ctx.fill();

    // Vivid crimson lit triangular facet on left side of bridge
    if (shadowWipe < 0.55) {
      ctx.fillStyle = pal.red;
      ctx.beginPath();
      ctx.moveTo(LENS_LX + 50, bTopY + 4);
      ctx.lineTo(cx + 16, bTopY + 14);
      ctx.lineTo(LENS_LX + 54, bBotY - 6);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp black upper & lower bridge nose-saddle rim
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(LENS_LX + 46, bBotY - 2);
    ctx.quadraticCurveTo(cx, bBotY - 22, LENS_RX - 46, bBotY - 2);
    ctx.stroke();

    // --- TWIN CIRCULAR BLACK-RIMMED LENSES WITH THÉÂTRE REFLECTIONS ---
    const lensDefs: Array<{ x: number; isLeft: boolean }> = [
      { x: LENS_LX, isLeft: true },
      { x: LENS_RX, isLeft: false },
    ];

    for (const { x: lx, isLeft } of lensDefs) {
      // Thick outer black opera-glass bezel
      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.arc(lx, ly, LENS_OUTER_R, 0, Math.PI * 2);
      ctx.fill();

      // Subtle oxblood metallic bezel highlight on top-left
      ctx.strokeStyle = pal.ox;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(lx, ly, LENS_OUTER_R - 2, -2.5, -0.6);
      ctx.stroke();

      // Clip interior lens glass circle!
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, LENS_INNER_R, 0, Math.PI * 2);
      ctx.clip();

      // Compute lens-specific shadow wipe (left lens goes dark FIRST at 9.45s, right lens at 9.72s!)
      const lensDarken = isLeft
        ? clamp01((shadowWipe - 0.08) / 0.34)
        : clamp01((shadowWipe - 0.38) / 0.36);

      if (lensDarken < 0.99 && layers.theatreArchitecture) {
        if (isLeft && drawLeftLensCustom) {
          // LIVE RECURSIVE INNER DROSTE WORLD INSIDE LEFT LENS!
          drawLeftLensCustom();
        } else {
          // Mirror reflection of the Théâtre des Champs-Élysées inside lens!
          ctx.save();
          const tx = lx - REF_W * S_LENS * 0.495;
          const ty = ly - REF_H * S_LENS * 0.485;
          ctx.translate(tx, ty);
          ctx.scale(S_LENS, S_LENS);
          drawTheatreFacade(ctx, pal, theatreTitle);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = pal.ink;
        ctx.fillRect(lx - LENS_INNER_R - 4, ly - LENS_INNER_R - 4, LENS_INNER_R * 2 + 8, LENS_INNER_R * 2 + 8);
      }

      // Diagonal noir shadow curtain sweeping across the glass lens!
      if (lensDarken > 0.01 && lensDarken < 0.99) {
        const edgeX = lerp(lx - LENS_INNER_R - 30, lx + LENS_INNER_R + 50, easeInOutCubic(lensDarken));
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.moveTo(lx - LENS_INNER_R - 40, ly - LENS_INNER_R - 20);
        ctx.lineTo(edgeX, ly - LENS_INNER_R - 20);
        ctx.lineTo(edgeX - 42, ly + LENS_INNER_R + 20);
        ctx.lineTo(lx - LENS_INNER_R - 40, ly + LENS_INNER_R + 20);
        ctx.closePath();
        ctx.fill();
      }

      // Subtle inner lens rim shadow crescent for optical glass depth
      ctx.strokeStyle = 'rgba(8,0,0,0.45)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(lx, ly + 2, LENS_INNER_R + 1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    // --- SLENDER VERTICAL ART-DECO LORGNETTE HANDLE ON OUTER LEFT RIM ---
    const hx = LENS_LX - LENS_OUTER_R - 5; // x = 286
    const hingeY = ly + 6;
    const gripTopY = hingeY + 250;

    // Circular hinge ring lug attached to left rim
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.arc(hx, hingeY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.ox;
    ctx.beginPath();
    ctx.arc(hx, hingeY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Thin vertical metal stem rod
    ctx.fillStyle = pal.ink;
    ctx.fillRect(hx - 5, hingeY + 8, 10, gripTopY - hingeY);
    // Crisp peach-gold specular highlight along right edge of rod
    if (shadowWipe < 0.75) {
      ctx.fillStyle = pal.peach;
      ctx.fillRect(hx + 2, hingeY + 12, 2.5, gripTopY - hingeY - 8);
    }

    // Faceted beveled Art-Deco cylindrical handle grip
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.moveTo(hx - 6, gripTopY);
    ctx.lineTo(hx + 6, gripTopY);
    ctx.lineTo(hx + 15, gripTopY + 16);
    ctx.lineTo(hx + 15, REF_H + 60);
    ctx.lineTo(hx - 15, REF_H + 60);
    ctx.lineTo(hx - 15, gripTopY + 16);
    ctx.closePath();
    ctx.fill();

    // Peach-gold chamfer shoulder & crimson vertical sheen stripe on grip
    if (shadowWipe < 0.75) {
      ctx.fillStyle = pal.peach;
      ctx.beginPath();
      ctx.moveTo(hx - 4, gripTopY);
      ctx.lineTo(hx + 6, gripTopY);
      ctx.lineTo(hx + 14, gripTopY + 15);
      ctx.lineTo(hx + 4, gripTopY + 15);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.red;
      ctx.fillRect(hx + 5, gripTopY + 16, 4.5, 240);
      ctx.fillStyle = pal.peach;
      ctx.fillRect(hx + 11, gripTopY + 16, 2.5, 240);
    }

    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// MAIN FRAME RENDERER — Study 52: Théâtre des Champs-Élysées Droste Loop
// ============================================================================

export function renderTheatreDrosteFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  layers: TheatreDrosteLayerFlags = DEFAULT_THEATRE_DROSTE_LAYERS,
  copy: TheatreDrosteCustomCopy = DEFAULT_THEATRE_DROSTE_COPY
): void {
  const t =
    ((time % THEATRE_DROSTE_DURATION) + THEATRE_DROSTE_DURATION) %
    THEATRE_DROSTE_DURATION;

  const pal: Palette = {
    red: copy.crimsonHex || '#DC0010',
    ox: copy.oxbloodHex || '#64000C',
    ink: copy.inkBlackHex || '#080000',
    peach: copy.peachHex || '#F8A46C',
    ivory: copy.ivoryHex || '#F8F4E8',
  };
  const title = copy.theatreTitle || 'THEATRE DES CHAMPS-ELYSEES';

  // Full-canvas backdrop (deep oxblood pillarbox on non-4:5 ratios)
  ctx.save();
  ctx.fillStyle = pal.ink;
  ctx.fillRect(0, 0, width, height);

  // Uniform 4:5 stage fit (720×900 native)
  const fitScale = Math.min(width / REF_W, height / REF_H);
  const stageW = REF_W * fitScale;
  const stageH = REF_H * fitScale;
  const offX = (width - stageW) * 0.5;
  const offY = (height - stageH) * 0.5;

  ctx.translate(offX, offY);
  ctx.scale(fitScale, fitScale);

  // Clip strictly to the 720x900 Art-Deco poster frame
  ctx.beginPath();
  ctx.rect(0, 0, REF_W, REF_H);
  ctx.clip();

  // --------------------------------------------------------------------------
  // 1. COMPUTE EXACT WRAPPED C²-CONTINUOUS LOGARITHMIC DROSTE ZOOM z ∈ [0, 1]
  // --------------------------------------------------------------------------
  // Portrait hold: t ∈ [3.55s .. 8.45s]  -> z = 0.0 (Scale = 1.0 full portrait)
  // Zoom-out arc:  t ∈ [8.45s .. 11.667s] wrapping seamlessly into [0.00s .. 3.55s]
  //   At t = 8.45s: z = 0.000 -> S = K_CYCLE (inner woman fills 720x900!)
  //   At t = 11.667s === 0.000s: z ≈ 0.625 -> Full Théâtre des Champs-Élysées fills screen!
  //   At t = 3.55s: z = 1.000 -> S = 1.0 (outer woman fills 720x900 — IDENTICAL TO z = 0!)
  const HOLD_START = 3.55;
  const HOLD_END = 8.45;
  const ZOOM_DUR = THEATRE_DROSTE_DURATION - HOLD_END + HOLD_START; // 6.7667s

  let z = 0; // 0 = Inner Woman full frame; 1 = Outer Woman full frame
  let inZoomArc = false;
  if (t >= HOLD_END) {
    const u = (t - HOLD_END) / ZOOM_DUR;
    z = smootherstep(Math.pow(clamp01(u), 0.78));
    inZoomArc = true;
  } else if (t < HOLD_START) {
    const u = (t + (THEATRE_DROSTE_DURATION - HOLD_END)) / ZOOM_DUR;
    z = smootherstep(Math.pow(clamp01(u), 0.78));
    inZoomArc = true;
  } else {
    // Dead-still regal portrait hold (render outer woman directly at S = 1.0 for crispest detail!)
    z = 1.0;
    inZoomArc = false;
  }

  // --------------------------------------------------------------------------
  // 2. COMPUTE OPERA-GLASS LOWERING, BLINK & DIAGONAL SHADOW WIPE KINEMATICS
  // --------------------------------------------------------------------------
  // Glasses lower: 4.45s -> 5.50s; hold down 5.50s -> 7.55s; raise cleanly back up by 8.40s (before HOLD_END=8.45s!)
  let glassDrop = 0;
  if (t >= 4.45 && t < 5.5) {
    glassDrop = easeInOutCubic((t - 4.45) / 1.05);
  } else if (t >= 5.5 && t < 7.55) {
    glassDrop = 1;
  } else if (t >= 7.55 && t < 8.42) {
    glassDrop = 1 - easeInOutCubic((t - 7.55) / 0.87);
  }

  // Slow poised blink at 6.30s -> 6.94s (clean closed plateau 6.52s -> 6.64s so blink reads unmistakably!)
  let blink = 0;
  if (t >= 6.30 && t < 6.52) {
    blink = easeInOutCubic((t - 6.30) / 0.22);
  } else if (t >= 6.52 && t < 6.64) {
    blink = 1;
  } else if (t >= 6.64 && t < 6.94) {
    blink = 1 - easeInOutCubic((t - 6.64) / 0.30);
  }

  // Diagonal noir shadow wipe across the zooming-out INNER woman as she enters the window!
  // Active strictly during Act 3 (9.28s -> 9.90s), stays dark silhouette through 11.67s -> 3.55s!
  let innerShadowWipe = 0;
  if (t >= 9.28) {
    innerShadowWipe = clamp01((t - 9.28) / 0.62);
  } else if (t < HOLD_START) {
    innerShadowWipe = 1;
  }

  // --------------------------------------------------------------------------
  // 3. APPLY EXACT FIXED-POINT AFFINE DROSTE CAMERA TRANSFORM
  // --------------------------------------------------------------------------
  // S = K_CYCLE^(1 - z) smoothly maps z=0 -> S=57.39x (inner woman full screen)
  // down to z=1 -> S=1.0x (outer woman full screen), centered on (FIXED_PX, FIXED_PY)!
  const camScale = inZoomArc ? Math.pow(K_CYCLE, 1 - z) : 1.0;

  ctx.save();
  if (inZoomArc) {
    ctx.translate(FIXED_PX, FIXED_PY);
    ctx.scale(camScale, camScale);
    ctx.translate(-FIXED_PX, -FIXED_PY);
  }

  // Render Outer Woman Portrait (Level -1) with LIVE Recursive Theatre inside her Left Lens!
  // And inside that Theatre's Center Tall Window (Bay 2), render the LIVE Inner Woman (Level 0)!
  const renderOuterPortrait = () => {
    const outerGlassDrop = inZoomArc ? 0 : glassDrop;
    const outerBlink = inZoomArc ? 0 : blink;

    drawWomanPortrait(
      ctx,
      pal,
      layers,
      title,
      outerGlassDrop,
      outerBlink,
      0,
      // Custom callback for LEFT LENS interior: live Théâtre des Champs-Élysées + Inner Woman!
      () => {
        ctx.save();
        ctx.translate(THEATRE_IN_LENS_X, THEATRE_IN_LENS_Y + outerGlassDrop * GLASS_DROP_MAX);
        ctx.scale(S_LENS, S_LENS);

        drawTheatreFacade(ctx, pal, title, () => {
          // Inside Bay 2 (Center Tall Window): Render the LIVE Inner Woman Portrait!
          // (Only draw full high-detail inner portrait when zoomed in enough to see her clearly)
          if (camScale > 2.2) {
            ctx.save();
            ctx.translate(WOMAN_IN_WIN_X, WOMAN_IN_WIN_Y);
            ctx.scale(S_WIN, S_WIN);
            drawWomanPortrait(
              ctx,
              pal,
              layers,
              title,
              t >= HOLD_END ? glassDrop : 0,
              0,
              innerShadowWipe
            );
            ctx.restore();
          } else {
            // Clean crisp silhouette when tiny inside the lens
            drawTinyWindowWomanSilhouette(ctx, 324, 388, 70, 124, pal);
          }
        });

        ctx.restore();
      }
    );
  };

  renderOuterPortrait();
  ctx.restore();

  ctx.restore();
}
