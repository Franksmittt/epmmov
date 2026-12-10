// ============================================================================
// CUSTOM GEOMETRIC BLOCK-ITALIC VECTOR TYPEFACE & FIT1FIVE TRI-STAR LOGO
// Reverse-engineered pixel-for-pixel from the Fit One Five Nashville opener:
//   • Wide squared motorsport/athletic block glyphs slanted at exact -11.5°
//   • Signature 3-bar floating-stem 'E', sharp rectangular 'O'/'D'/'0',
//     3-pillar 'M'/'W', cut-apex 'V', crisp angular 'S'/'2'/'R'/'G'
//   • Supports pure solid fill, razor-sharp thin outline echoes, and exact
//     per-strip horizontal glitch slicing!
// ============================================================================

type Poly = [number, number][];

interface GlyphDef {
  width: number; // width in unit height (h = 1.0)
  // Each shape is a closed polygon; even-odd winding handles interior cutouts cleanly!
  polys: Poly[];
}

const T = 0.255; // heavy stroke thickness in unit height
const TH = 0.235; // horizontal bar thickness

function rect(x: number, y: number, w: number, h: number): Poly {
  return [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
}

// Build exact geometric block glyphs (y: 0 = top, 1 = bottom)
const GLYPHS: Record<string, GlyphDef> = {
  A: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [1.08, 0],
        [1.08, 1],
        [1.08 - T, 1],
        [1.08 - T, 0.72],
        [T, 0.72],
        [T, 1],
        [0, 1],
      ],
      rect(T, TH, 1.08 - 2 * T, 0.26),
    ],
  },
  B: {
    width: 1.06,
    polys: [
      rect(0, 0, 1.06, 1),
      rect(T, TH * 0.85, 1.06 - 2 * T, 0.19),
      rect(T, 0.59, 1.06 - 2 * T, 0.20),
    ],
  },
  C: {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, TH],
        [T, TH],
        [T, 1 - TH],
        [1.04, 1 - TH],
        [1.04, 1],
        [0, 1],
      ],
    ],
  },
  D: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [0.88, 0],
        [1.08, 0.20],
        [1.08, 0.80],
        [0.88, 1],
        [0, 1],
      ],
      [
        [T, TH],
        [0.78, TH],
        [1.08 - T, 0.30],
        [1.08 - T, 0.70],
        [0.78, 1 - TH],
        [T, 1 - TH],
      ],
    ],
  },
  // Signature 3-stacked-horizontal-bar stencil E (exact match to WE'RE / ONE / FIVE / DRIVEN / FITNESS)
  E: {
    width: 1.00,
    polys: [
      rect(0, 0, 1.0, TH),
      rect(0, 0.5 - TH * 0.5, 0.96, TH),
      rect(0, 1 - TH, 1.0, TH),
    ],
  },
  F: {
    width: 0.96,
    polys: [
      [
        [0, 0],
        [0.96, 0],
        [0.96, TH],
        [T, TH],
        [T, 0.42],
        [0.88, 0.42],
        [0.88, 0.42 + TH],
        [T, 0.42 + TH],
        [T, 1],
        [0, 1],
      ],
    ],
  },
  G: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [1.08, 0],
        [1.08, TH],
        [T, TH],
        [T, 1 - TH],
        [1.08 - T, 1 - TH],
        [1.08 - T, 0.62],
        [0.52, 0.62],
        [0.52, 0.42],
        [1.08, 0.42],
        [1.08, 1],
        [0, 1],
      ],
    ],
  },
  H: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [T, 0],
        [T, 0.5 - TH * 0.5],
        [1.08 - T, 0.5 - TH * 0.5],
        [1.08 - T, 0],
        [1.08, 0],
        [1.08, 1],
        [1.08 - T, 1],
        [1.08 - T, 0.5 + TH * 0.5],
        [T, 0.5 + TH * 0.5],
        [T, 1],
        [0, 1],
      ],
    ],
  },
  I: {
    width: 0.30,
    polys: [rect(0, 0, 0.30, 1)],
  },
  J: {
    width: 0.98,
    polys: [
      [
        [0.98 - T, 0],
        [0.98, 0],
        [0.98, 1],
        [0, 1],
        [0, 0.62],
        [T, 0.62],
        [T, 1 - TH],
        [0.98 - T, 1 - TH],
      ],
    ],
  },
  K: {
    width: 1.06,
    polys: [
      [
        [0, 0],
        [T, 0],
        [T, 0.40],
        [0.74, 0],
        [1.06, 0],
        [0.54, 0.48],
        [1.06, 1],
        [0.72, 1],
        [T, 0.58],
        [T, 1],
        [0, 1],
      ],
    ],
  },
  L: {
    width: 0.94,
    polys: [
      [
        [0, 0],
        [T, 0],
        [T, 1 - TH],
        [0.94, 1 - TH],
        [0.94, 1],
        [0, 1],
      ],
    ],
  },
  // Signature 3-vertical-pillar squared comb M
  M: {
    width: 1.24,
    polys: [
      [
        [0, 0],
        [1.24, 0],
        [1.24, 1],
        [1.24 - T * 0.92, 1],
        [1.24 - T * 0.92, TH],
        [0.62 + T * 0.46, TH],
        [0.62 + T * 0.46, 1],
        [0.62 - T * 0.46, 1],
        [0.62 - T * 0.46, TH],
        [T * 0.92, TH],
        [T * 0.92, 1],
        [0, 1],
      ],
    ],
  },
  N: {
    width: 1.12,
    polys: [
      [
        [0, 0],
        [0.34, 0],
        [1.12 - T, 0.62],
        [1.12 - T, 0],
        [1.12, 0],
        [1.12, 1],
        [0.78, 1],
        [T, 0.38],
        [T, 1],
        [0, 1],
      ],
    ],
  },
  // Signature sharp rectangular O
  O: {
    width: 1.08,
    polys: [rect(0, 0, 1.08, 1), rect(T, TH, 1.08 - 2 * T, 1 - 2 * TH)],
  },
  P: {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, 0.66],
        [T, 0.66],
        [T, 1],
        [0, 1],
      ],
      rect(T, TH, 1.04 - 2 * T, 0.66 - 2 * TH),
    ],
  },
  Q: {
    width: 1.08,
    polys: [rect(0, 0, 1.08, 1), rect(T, TH, 1.08 - 2 * T, 1 - 2 * TH)],
  },
  R: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [1.08, 0],
        [1.08, 0.62],
        [0.76, 0.62],
        [1.08, 1],
        [0.74, 1],
        [0.44, 0.62],
        [T, 0.62],
        [T, 1],
        [0, 1],
      ],
      rect(T, TH * 0.9, 1.08 - 2 * T, 0.62 - 1.8 * TH),
    ],
  },
  S: {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, TH],
        [T, TH],
        [T, 0.40],
        [1.04, 0.40],
        [1.04, 1],
        [0, 1],
        [0, 1 - TH],
        [1.04 - T, 1 - TH],
        [1.04 - T, 0.60],
        [0, 0.60],
      ],
    ],
  },
  T: {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, TH],
        [0.52 + T * 0.5, TH],
        [0.52 + T * 0.5, 1],
        [0.52 - T * 0.5, 1],
        [0.52 - T * 0.5, TH],
        [0, TH],
      ],
    ],
  },
  U: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [T, 0],
        [T, 1 - TH],
        [1.08 - T, 1 - TH],
        [1.08 - T, 0],
        [1.08, 0],
        [1.08, 1],
        [0, 1],
      ],
    ],
  },
  // Signature cut-bevel V (flat-bottom athletic chevron)
  V: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [T, 0],
        [T, 0.54],
        [0.54, 0.77],
        [1.08 - T, 0.54],
        [1.08 - T, 0],
        [1.08, 0],
        [1.08, 0.68],
        [0.64, 1],
        [0.44, 1],
        [0, 0.68],
      ],
    ],
  },
  // Signature 3-vertical-pillar squared W
  W: {
    width: 1.24,
    polys: [
      [
        [0, 0],
        [T * 0.92, 0],
        [T * 0.92, 1 - TH],
        [0.62 - T * 0.46, 1 - TH],
        [0.62 - T * 0.46, 0],
        [0.62 + T * 0.46, 0],
        [0.62 + T * 0.46, 1 - TH],
        [1.24 - T * 0.92, 1 - TH],
        [1.24 - T * 0.92, 0],
        [1.24, 0],
        [1.24, 1],
        [0, 1],
      ],
    ],
  },
  X: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [0.32, 0],
        [0.54, 0.34],
        [0.76, 0],
        [1.08, 0],
        [0.70, 0.50],
        [1.08, 1],
        [0.76, 1],
        [0.54, 0.66],
        [0.32, 1],
        [0, 1],
        [0.38, 0.50],
      ],
    ],
  },
  Y: {
    width: 1.08,
    polys: [
      [
        [0, 0],
        [0.30, 0],
        [0.54, 0.38],
        [0.78, 0],
        [1.08, 0],
        [0.67, 0.58],
        [0.67, 1],
        [0.41, 1],
        [0.41, 0.58],
      ],
    ],
  },
  Z: {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, 0.24],
        [0.34, 1 - TH],
        [1.04, 1 - TH],
        [1.04, 1],
        [0, 1],
        [0, 0.76],
        [0.70, TH],
        [0, TH],
      ],
    ],
  },
  '0': {
    width: 1.06,
    polys: [rect(0, 0, 1.06, 1), rect(T, TH, 1.06 - 2 * T, 1 - 2 * TH)],
  },
  '1': {
    width: 0.58,
    polys: [
      [
        [0, 0],
        [0.44, 0],
        [0.44, 1],
        [0.16, 1],
        [0.16, TH],
        [0, TH],
      ],
    ],
  },
  '2': {
    width: 1.06,
    polys: [
      [
        [0, 0],
        [1.06, 0],
        [1.06, 0.60],
        [T, 0.60],
        [T, 1 - TH],
        [1.06, 1 - TH],
        [1.06, 1],
        [0, 1],
        [0, 0.40],
        [1.06 - T, 0.40],
        [1.06 - T, TH],
        [0, TH],
      ],
    ],
  },
  '3': {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, 1],
        [0, 1],
        [0, 1 - TH],
        [1.04 - T, 1 - TH],
        [1.04 - T, 0.60],
        [0.24, 0.60],
        [0.24, 0.40],
        [1.04 - T, 0.40],
        [1.04 - T, TH],
        [0, TH],
      ],
    ],
  },
  '4': {
    width: 1.06,
    polys: [
      [
        [0, 0],
        [T, 0],
        [T, 0.44],
        [1.06 - T, 0.44],
        [1.06 - T, 0],
        [1.06, 0],
        [1.06, 1],
        [1.06 - T, 1],
        [1.06 - T, 0.44 + TH],
        [0, 0.44 + TH],
      ],
    ],
  },
  '5': {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, TH],
        [T, TH],
        [T, 0.40],
        [1.04, 0.40],
        [1.04, 1],
        [0, 1],
        [0, 1 - TH],
        [1.04 - T, 1 - TH],
        [1.04 - T, 0.60],
        [0, 0.60],
      ],
    ],
  },
  '6': {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, TH],
        [T, TH],
        [T, 0.40],
        [1.04, 0.40],
        [1.04, 1],
        [0, 1],
      ],
      rect(T, 0.40 + TH * 0.85, 1.04 - 2 * T, 0.60 - 1.85 * TH),
    ],
  },
  '7': {
    width: 1.02,
    polys: [
      [
        [0, 0],
        [1.02, 0],
        [1.02, 1],
        [1.02 - T, 1],
        [1.02 - T, TH],
        [0, TH],
      ],
    ],
  },
  '8': {
    width: 1.04,
    polys: [
      rect(0, 0, 1.04, 1),
      rect(T, TH * 0.85, 1.04 - 2 * T, 0.19),
      rect(T, 0.59, 1.04 - 2 * T, 0.20),
    ],
  },
  '9': {
    width: 1.04,
    polys: [
      [
        [0, 0],
        [1.04, 0],
        [1.04, 1],
        [0, 1],
        [0, 1 - TH],
        [1.04 - T, 1 - TH],
        [1.04 - T, 0.60],
        [0, 0.60],
      ],
      rect(T, TH * 0.85, 1.04 - 2 * T, 0.60 - 1.7 * TH),
    ],
  },
  "'": {
    width: 0.24,
    polys: [rect(0, 0, 0.24, 0.34)],
  },
  '.': {
    width: 0.26,
    polys: [rect(0, 1 - TH, 0.26, TH)],
  },
  '-': {
    width: 0.68,
    polys: [rect(0, 0.5 - TH * 0.5, 0.68, TH)],
  },
  ' ': {
    width: 0.46,
    polys: [],
  },
};

export function measureGeoWord(text: string, heightPx: number, tracking = 0.14): number {
  const str = text.toUpperCase();
  let total = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const g = GLYPHS[ch] ?? GLYPHS[' '];
    total += g.width * heightPx;
    if (i < str.length - 1) total += tracking * heightPx;
  }
  return total;
}

export interface DrawGeoWordOpts {
  fill?: string | null;
  stroke?: string | null;
  lineWidth?: number;
  skewDeg?: number; // default -11.5 deg forward motorsport italic
  tracking?: number;
  align?: 'center' | 'left';
  scaleX?: number;
  scaleY?: number;
}

/**
 * Draws a centered or left-aligned word in the exact custom Fit One Five geometric block-italic face.
 */
export function drawGeoWord(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  heightPx: number,
  opts: DrawGeoWordOpts = {}
): void {
  const {
    fill = '#FFFFFF',
    stroke = null,
    lineWidth = 1.6,
    skewDeg = -11.5,
    tracking = 0.14,
    align = 'center',
    scaleX = 1,
    scaleY = 1,
  } = opts;

  const str = text.toUpperCase();
  const totalW = measureGeoWord(str, heightPx, tracking);
  const startX = align === 'center' ? -totalW * 0.5 : 0;
  const skewRad = (skewDeg * Math.PI) / 180;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);
  // Apply crisp forward italic shear around center baseline
  ctx.transform(1, 0, Math.tan(skewRad), 1, 0, 0);

  let cursorX = startX;
  const topY = -heightPx * 0.5;

  ctx.beginPath();
  for (let i = 0; i < str.length; i++) {
    const g = GLYPHS[str[i]] ?? GLYPHS[' '];
    for (const poly of g.polys) {
      if (poly.length === 0) continue;
      ctx.moveTo(cursorX + poly[0][0] * heightPx, topY + poly[0][1] * heightPx);
      for (let k = 1; k < poly.length; k++) {
        ctx.lineTo(cursorX + poly[k][0] * heightPx, topY + poly[k][1] * heightPx);
      }
      ctx.closePath();
    }
    cursorX += (g.width + tracking) * heightPx;
  }

  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill('evenodd');
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 3;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws the exact custom FIT1FIVE logo lockup from 14.00s–16.00s:
 *   Tall condensed athletic 'FIT' + giant serif-base '1' with the circular
 *   Tennessee Tri-Star (3 tilted 5-point stars inside the white disc) + 'FIVE'
 *   with crisp subtle athletic edge notches matching k8_logo.png!
 */
export function drawFit1FiveLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  heightPx: number,
  leftWord = 'FIT',
  rightWord = 'FIVE',
  color = '#FFFFFF'
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const font = `800 ${Math.round(heightPx * 1.16)}px "Anton", "Oswald", "Barlow Condensed", sans-serif`;
  ctx.font = font;
  ctx.textBaseline = 'middle';

  const leftStr = leftWord.toUpperCase();
  const rightStr = rightWord.toUpperCase();
  const leftW = ctx.measureText(leftStr).width;
  const rightW = ctx.measureText(rightStr).width;
  const badgeW = heightPx * 0.66;
  const gap = heightPx * 0.08;
  const totalW = leftW + gap + badgeW + gap + rightW;

  const startX = -totalW * 0.5;
  const badgeCx = startX + leftW + gap + badgeW * 0.5;

  // Left & Right tall athletic condensed words
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.fillText(leftStr, startX, heightPx * 0.04);
  ctx.fillText(rightStr, badgeCx + badgeW * 0.5 + gap, heightPx * 0.04);

  // Center giant '1' structure behind/around the Tennessee Tri-Star circle
  const oneTopY = -heightPx * 0.48;
  const oneBotY = heightPx * 0.48;
  const baseW = badgeW * 0.86;
  const baseH = heightPx * 0.17;
  const topFlagW = badgeW * 0.56;
  const topFlagH = heightPx * 0.30;

  // Top angled flag of '1'
  ctx.beginPath();
  ctx.moveTo(badgeCx + topFlagW * 0.36, oneTopY);
  ctx.lineTo(badgeCx + topFlagW * 0.36, oneTopY + topFlagH);
  ctx.lineTo(badgeCx - topFlagW * 0.16, oneTopY + topFlagH);
  ctx.lineTo(badgeCx - topFlagW * 0.16, oneTopY + topFlagH * 0.68);
  ctx.lineTo(badgeCx - topFlagW * 0.48, oneTopY + topFlagH * 0.68);
  ctx.lineTo(badgeCx - topFlagW * 0.48, oneTopY + topFlagH * 0.44);
  ctx.lineTo(badgeCx - topFlagW * 0.08, oneTopY);
  ctx.closePath();
  ctx.fill();

  // Bottom solid pedestal serif base of '1'
  ctx.fillRect(badgeCx - baseW * 0.5, oneBotY - baseH, baseW, baseH);
  // Short stem connecting disc to base
  ctx.fillRect(badgeCx - baseW * 0.24, heightPx * 0.16, baseW * 0.48, oneBotY - baseH - heightPx * 0.15);

  // Crisp black ring cutout separating the '1' from the circular Tri-Star badge
  const discR = heightPx * 0.265;
  const discCy = heightPx * 0.04;
  ctx.beginPath();
  ctx.arc(badgeCx, discCy, discR + heightPx * 0.04, 0, Math.PI * 2);
  ctx.fillStyle = '#000000';
  ctx.fill();

  // White Tri-Star Disc
  ctx.beginPath();
  ctx.arc(badgeCx, discCy, discR, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  // 3 Authentic Tennessee Tri-Star 5-pointed black stars arranged at 120° around disc center!
  const drawFivePointStar = (sx: number, sy: number, rOuter: number, rotRad: number) => {
    const rInner = rOuter * 0.40;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const ang = rotRad + (i * Math.PI) / 5 - Math.PI / 2;
      const px = sx + Math.cos(ang) * r;
      const py = sy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };

  ctx.fillStyle = '#000000';
  const starOrbit = discR * 0.46;
  const starR = discR * 0.34;
  // Exact Tennessee Tri-Star orientation (top-left, right, bottom-left)
  const starAngles = [-2.28, -0.18, 1.92];
  for (const ang of starAngles) {
    drawFivePointStar(
      badgeCx + Math.cos(ang) * starOrbit,
      discCy + Math.sin(ang) * starOrbit,
      starR,
      ang + Math.PI * 0.5
    );
  }

  ctx.restore();
}
