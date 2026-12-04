import { AspectMode } from './timeline';
import {
  DEFAULT_SOFTWAREWOW_COPY,
  DEFAULT_SOFTWAREWOW_LAYERS,
  SOFTWAREWOW_DURATION,
  SoftwareWowCustomCopy,
  SoftwareWowLayerFlags,
} from './softwareWowTimeline';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function seg(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeOutExpo(x: number): number {
  return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x);
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(x: number): number {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number, t: number): number {
  const x = clamp01(t);
  let u = x;
  for (let i = 0; i < 6; i++) {
    const bx = 3 * (1 - u) * (1 - u) * u * p1x + 3 * (1 - u) * u * u * p2x + u * u * u;
    const dbx =
      3 * (1 - u) * (1 - u) * p1x +
      6 * (1 - u) * u * (p2x - p1x) +
      3 * u * u * (1 - p2x);
    if (Math.abs(dbx) < 1e-5) break;
    u = clamp01(u - (bx - x) / dbx);
  }
  return 3 * (1 - u) * (1 - u) * u * p1y + 3 * (1 - u) * u * u * p2y + u * u * u;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawMeshGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  startHex: string,
  endHex: string
): void {
  // Smooth drifting diagonal indigo -> violet -> coral-rose mesh matching Trio Angle 1 RGB samples
  const drift = Math.sin(t * 0.65) * 0.14;
  const g = ctx.createLinearGradient(
    w * (0.05 + drift),
    0,
    w * (0.95 - drift),
    h
  );
  g.addColorStop(0, startHex);
  g.addColorStop(0.42 + drift * 0.4, '#8E6FB5');
  g.addColorStop(0.76, '#DE8498');
  g.addColorStop(1, endHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle floating coral radial glow bottom-right & periwinkle glow top-left
  const r1 = ctx.createRadialGradient(
    w * (0.18 + Math.cos(t * 0.5) * 0.12),
    h * (0.22 + Math.sin(t * 0.4) * 0.1),
    10,
    w * 0.2,
    h * 0.25,
    Math.max(w, h) * 0.72
  );
  r1.addColorStop(0, 'rgba(95, 90, 204, 0.36)');
  r1.addColorStop(1, 'rgba(95, 90, 204, 0)');
  ctx.fillStyle = r1;
  ctx.fillRect(0, 0, w, h);

  const r2 = ctx.createRadialGradient(
    w * (0.85 - Math.sin(t * 0.55) * 0.1),
    h * (0.8 + Math.cos(t * 0.45) * 0.08),
    10,
    w * 0.82,
    h * 0.82,
    Math.max(w, h) * 0.68
  );
  r2.addColorStop(0, 'rgba(246, 144, 143, 0.34)');
  r2.addColorStop(1, 'rgba(246, 144, 143, 0)');
  ctx.fillStyle = r2;
  ctx.fillRect(0, 0, w, h);
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  lineWidth = 1.6,
  filled = false
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.quadraticCurveTo(0, 0, 0, radius);
  ctx.quadraticCurveTo(0, 0, -radius, 0);
  ctx.quadraticCurveTo(0, 0, 0, -radius);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  baseSize: number,
  weight: number | string = 600,
  italic = false
): void {
  const clean = text.trim();
  if (!clean) return;
  const pref = italic ? 'italic ' : '';
  let sz = baseSize;
  ctx.font = `${pref}${weight} ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
  const m = ctx.measureText(clean).width;
  if (m > maxW && m > 0) {
    sz = Math.max(9, Math.floor((baseSize * maxW) / m));
    ctx.font = `${pref}${weight} ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
  }
  ctx.fillText(clean, x, y);
}

interface PortfolioCardSpec {
  bg: string;
  ink: string;
  accent: string;
  title: string;
  sub: string;
  variant:
    | 'trust'
    | 'phone'
    | 'matrix'
    | 'portrait-purple'
    | 'workflow'
    | 'big-ads'
    | 'cloud'
    | 'idea'
    | 'may'
    | 'creativity'
    | 'social'
    | 'portal';
}

const PORTFOLIO_CARDS: PortfolioCardSpec[] = [
  { bg: '#FFFFFF', ink: '#141978', accent: '#3B45E5', title: 'You can\ntrust us.', sub: 'Digital marketing that converts', variant: 'trust' },
  { bg: '#5B42D6', ink: '#FFFFFF', accent: '#FACC15', title: 'Engage.', sub: 'Social Strategy', variant: 'portrait-purple' },
  { bg: '#FFFFFF', ink: '#121216', accent: '#3B45E5', title: 'Voice Search', sub: 'is skyrocketing in 2025.', variant: 'phone' },
  { bg: '#151518', ink: '#FFFFFF', accent: '#94A3B8', title: '94%', sub: 'Enterprises use cloud', variant: 'matrix' },
  { bg: '#FFFFFF', ink: '#111111', accent: '#4F46E5', title: 'Big\nidea', sub: 'Creative Direction', variant: 'idea' },
  { bg: '#FFFFFF', ink: '#111111', accent: '#2563EB', title: 'Reach. Engage.', sub: 'Social Media Marketing', variant: 'social' },
  { bg: '#F4F4F6', ink: '#111114', accent: '#18181B', title: 'Client Portal', sub: 'Secure Payments', variant: 'portal' },
  { bg: '#FFFFFF', ink: '#1B2A80', accent: '#4F46E5', title: 'Workflow Automation', sub: 'You focus on business.', variant: 'workflow' },
  { bg: '#FFFFFF', ink: '#111111', accent: '#27272A', title: 'Big Ads vs\nSmart Ads', sub: 'Small Business Partner', variant: 'big-ads' },
  { bg: '#5263E8', ink: '#FFFFFF', accent: '#93C5FD', title: 'Creativity', sub: 'Ready for launch', variant: 'creativity' },
  { bg: '#FFFFFF', ink: '#111111', accent: '#D97706', title: 'Cloud Business', sub: 'No wires. No limits.', variant: 'cloud' },
  { bg: '#F8F7F4', ink: '#111111', accent: '#EC4899', title: 'Hello\nMay', sub: 'Ready to build?', variant: 'may' },
];

function drawPortfolioCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cardIndex: number,
  radius: number,
  brandName: string
): void {
  const spec = PORTFOLIO_CARDS[((cardIndex % PORTFOLIO_CARDS.length) + PORTFOLIO_CARDS.length) % PORTFOLIO_CARDS.length];
  ctx.save();
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  // Base card fill
  ctx.fillStyle = spec.bg;
  ctx.fillRect(x, y, w, h);

  const pad = w * 0.1;

  if (spec.variant === 'phone') {
    ctx.fillStyle = '#3B45E5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, spec.title, x + w * 0.5, y + h * 0.06, w * 0.84, w * 0.15, 700);
    ctx.fillStyle = '#3F3F46';
    drawFittedText(ctx, spec.sub, x + w * 0.5, y + h * 0.16, w * 0.84, w * 0.065, 500);

    // Sleek iPhone mockup centered in lower 66%
    const pw = w * 0.62;
    const ph = h * 0.56;
    const px = x + (w - pw) * 0.5;
    const py = y + h * 0.34;
    roundRectPath(ctx, px, py, pw, ph, pw * 0.16);
    ctx.fillStyle = '#09090D';
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, w * 0.015);
    ctx.strokeStyle = '#27272A';
    ctx.stroke();

    // Vibrant red/cyan iOS wallpaper inside phone
    const sg = ctx.createLinearGradient(px, py, px + pw, py + ph);
    sg.addColorStop(0, '#0F172A');
    sg.addColorStop(0.45, '#E11D48');
    sg.addColorStop(1, '#22D3EE');
    roundRectPath(ctx, px + 4, py + 4, pw - 8, ph - 8, pw * 0.13);
    ctx.fillStyle = sg;
    ctx.fill();

    // 9:41 Lock screen clock
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    drawFittedText(ctx, '9:41', px + pw * 0.5, py + ph * 0.15, pw * 0.7, pw * 0.28, 700);
  } else if (spec.variant === 'matrix') {
    // Monochrome dot/code matrix grid + 94% stat
    ctx.fillStyle = '#27272A';
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 9; c++) {
        if ((r * 7 + c * 13) % 3 !== 0) {
          ctx.fillRect(
            x + pad + c * ((w - pad * 2) / 9),
            y + pad + r * (h * 0.042),
            w * 0.05,
            h * 0.02
          );
        }
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.fillRect(x, y + h * 0.58, w, h * 0.42);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, '94%', x + pad, y + h * 0.65, w * 0.8, w * 0.28, 800);
    ctx.fillStyle = '#A1A1AA';
    drawFittedText(ctx, spec.sub, x + pad, y + h * 0.81, w * 0.8, w * 0.075, 500);
  } else if (spec.variant === 'portrait-purple') {
    // Rich purple editorial studio card with floating social badge squares
    const pg = ctx.createLinearGradient(x, y, x, y + h);
    pg.addColorStop(0, '#6D4AFF');
    pg.addColorStop(1, '#311D7A');
    ctx.fillStyle = pg;
    ctx.fillRect(x, y, w, h);

    // Stylized silhouette figure
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.34, w * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4C1D95';
    roundRectPath(ctx, x + w * 0.24, y + h * 0.5, w * 0.52, h * 0.52, w * 0.18);
    ctx.fill();

    // Floating LinkedIn-style square badge
    roundRectPath(ctx, x + w * 0.42, y + h * 0.64, w * 0.2, w * 0.2, w * 0.04);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.fillStyle = '#311D7A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, 'in', x + w * 0.52, y + h * 0.64 + w * 0.1, w * 0.16, w * 0.11, 800);
  } else if (spec.variant === 'workflow') {
    ctx.fillStyle = '#2A339A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, 'Workflow', x + pad, y + h * 0.08, w * 0.82, w * 0.145, 700);
    drawFittedText(ctx, 'Automation', x + pad, y + h * 0.16, w * 0.82, w * 0.145, 700);
    ctx.fillStyle = '#52525B';
    drawFittedText(ctx, spec.sub, x + pad, y + h * 0.26, w * 0.82, w * 0.068, 500);

    // Facing monochrome human vs AI silhouette geometry
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.arc(x + w * 0.18, y + h * 0.64, w * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#D4D4D8';
    ctx.beginPath();
    ctx.arc(x + w * 0.84, y + h * 0.64, w * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#27272A';
    ctx.fillRect(x, y + h * 0.8, w * 0.42, h * 0.22);
    ctx.fillStyle = '#A1A1AA';
    ctx.fillRect(x + w * 0.58, y + h * 0.8, w * 0.42, h * 0.22);
  } else if (spec.variant === 'creativity') {
    const cg = ctx.createLinearGradient(x, y, x, y + h);
    cg.addColorStop(0, '#5A6DF5');
    cg.addColorStop(1, '#3730A3');
    ctx.fillStyle = cg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, 'Creativity', x + w * 0.5, y + h * 0.08, w * 0.84, w * 0.16, 700);

    // Glowing floating bulb sphere
    const bg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.48, 2, x + w * 0.5, y + h * 0.48, w * 0.24);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.5, '#C7D2FE');
    bg.addColorStop(1, 'rgba(199,210,254,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.48, w * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(x + w * 0.44, y + h * 0.62, w * 0.12, h * 0.06);
  } else if (spec.variant === 'big-ads') {
    // Diagonal dark phone top-left + bold editorial type + billboard silhouette
    ctx.save();
    ctx.translate(x + w * 0.3, y + h * 0.18);
    ctx.rotate(-0.45);
    roundRectPath(ctx, -w * 0.35, -h * 0.16, w * 0.7, h * 0.3, 10);
    ctx.fillStyle = '#18181B';
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#111111';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, 'Big Ads vs', x + pad, y + h * 0.44, w * 0.82, w * 0.14, 800);
    drawFittedText(ctx, 'Smart Ads', x + pad, y + h * 0.53, w * 0.82, w * 0.14, 800);
    ctx.fillStyle = '#52525B';
    drawFittedText(ctx, spec.sub, x + pad, y + h * 0.66, w * 0.82, w * 0.068, 500);
    ctx.fillStyle = '#18181B';
    ctx.fillRect(x + pad, y + h * 0.78, w * 0.8, h * 0.16);
  } else {
    // Crisp Swiss editorial agency card (trust / idea / social / portal / cloud / may)
    const lines = spec.title.split('\n');
    ctx.fillStyle = spec.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    lines.forEach((ln, idx) => {
      drawFittedText(
        ctx,
        ln,
        x + pad,
        y + h * 0.14 + idx * w * 0.21,
        w * 0.82,
        w * 0.2,
        800
      );
    });
    ctx.fillStyle = spec.accent;
    ctx.fillRect(x + pad, y + h * 0.14 + lines.length * w * 0.21 + 6, w * 0.34, Math.max(2, w * 0.02));

    ctx.fillStyle = '#52525B';
    drawFittedText(ctx, spec.sub, x + pad, y + h * 0.68, w * 0.82, w * 0.075, 500);

    // Subtle geometric accent block
    ctx.fillStyle = spec.accent;
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.arc(x + w * 0.78, y + h * 0.82, w * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Subtle agency watermark footer inside card
  ctx.fillStyle = spec.bg === '#151518' || spec.bg === '#5B42D6' || spec.bg === '#5263E8' ? 'rgba(255,255,255,0.45)' : 'rgba(17,17,20,0.45)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  drawFittedText(ctx, brandName, x + pad, y + h - h * 0.04, w * 0.6, w * 0.06, 700);

  ctx.restore();
}

function drawFanCard(
  ctx: CanvasRenderingContext2D,
  size: number,
  index: number,
  brandName: string
): void {
  const half = size * 0.5;
  const r = size * 0.068;
  const isDark = index === 1;

  ctx.save();
  roundRectPath(ctx, -half, -half, size, size, r);
  ctx.fillStyle = isDark ? '#0B0B0F' : '#FFFFFF';
  ctx.fill();
  if (isDark) {
    ctx.lineWidth = Math.max(1, size * 0.004);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.stroke();
  }
  ctx.clip();

  const pad = size * 0.1;

  if (index === 0) {
    // Classic quote card + monochrome marble bust silhouette with neon violet visor (exact match to 07.5s!)
    ctx.fillStyle = '#111114';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, '“', -half + pad, -half + pad * 0.55, size * 0.2, size * 0.16, 800);
    drawFittedText(ctx, 'Great things never come', -half + pad, -half + size * 0.26, size * 0.64, size * 0.052, 600);
    drawFittedText(ctx, 'from comfort zones.', -half + pad, -half + size * 0.33, size * 0.64, size * 0.052, 600);
    ctx.fillStyle = '#71717A';
    drawFittedText(ctx, '— Anonymous', -half + pad, -half + size * 0.42, size * 0.4, size * 0.038, 500);

    // Stylized classical bust bottom-right with electric violet stripe
    ctx.fillStyle = '#27272A';
    ctx.beginPath();
    ctx.arc(half * 0.34, half * 0.16, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(half * 0.1, half * 0.34, size * 0.34, size * 0.34);
    ctx.fillStyle = '#7C3AED';
    ctx.fillRect(half * 0.06, half * 0.11, size * 0.27, size * 0.07);
  } else if (index === 1) {
    // Dark framed portrait quote card matching 7.75-8.15s reference frames
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, brandName, 0, -half + size * 0.07, size * 0.4, size * 0.036, 700);

    // Subtle dark framed portrait in upper center
    const fw = size * 0.48;
    const fh = size * 0.44;
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = Math.max(1.5, size * 0.008);
    ctx.strokeRect(-fw * 0.5, -half + size * 0.16, fw, fh);
    ctx.fillStyle = '#1C1C22';
    ctx.fillRect(-fw * 0.44, -half + size * 0.19, fw * 0.88, fh * 0.86);
    // Stylized monochrome head/shoulders silhouette inside frame
    ctx.fillStyle = '#52525B';
    ctx.beginPath();
    ctx.arc(0, -half + size * 0.33, size * 0.075, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3F3F46';
    ctx.beginPath();
    ctx.ellipse(0, -half + size * 0.5, size * 0.15, size * 0.1, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Rounded quote container bottom
    roundRectPath(ctx, -size * 0.36, size * 0.08, size * 0.72, size * 0.31, size * 0.04);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, 'Success usually comes to those', 0, size * 0.18, size * 0.62, size * 0.034, 500);
    drawFittedText(ctx, 'who are too busy looking for it.', 0, size * 0.24, size * 0.62, size * 0.034, 500);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    drawFittedText(ctx, '— Henry David Thoreau', 0, size * 0.32, size * 0.5, size * 0.03, 400);
  } else if (index === 2) {
    // Feedback repeating wordmark + royal blue review card (exact match to 08.0s!)
    ctx.fillStyle = '#111114';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let row = -2; row <= 2; row++) {
      drawFittedText(ctx, 'Feedback', 0, row * size * 0.16, size * 0.86, size * 0.15, 900);
    }
    ctx.save();
    ctx.rotate(0.06);
    roundRectPath(ctx, -size * 0.36, -size * 0.18, size * 0.72, size * 0.36, size * 0.03);
    ctx.fillStyle = '#2D3CF0';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    drawFittedText(ctx, '“Skyrocketed our online', -size * 0.3, -size * 0.07, size * 0.6, size * 0.048, 600);
    drawFittedText(ctx, 'presence and sales.”', -size * 0.3, size * 0.01, size * 0.6, size * 0.048, 600);
    ctx.fillStyle = '#FDE047';
    drawFittedText(ctx, '★★★★★', -size * 0.3, size * 0.1, size * 0.35, size * 0.055, 700);
    ctx.restore();
  } else if (index === 3) {
    // Exact match to reference ~8.8s: white card "Then / Big Ads, Limited Reach" + angled billboard
    ctx.fillStyle = '#3F3F46';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, 'Then', -half + pad, -half + size * 0.14, size * 0.3, size * 0.044, 600);
    ctx.fillStyle = '#18181B';
    drawFittedText(ctx, 'Big Ads,', -half + pad, -half + size * 0.21, size * 0.36, size * 0.068, 800);
    ctx.fillStyle = '#4F46E5';
    drawFittedText(ctx, 'Limited Reach', -half + pad + size * 0.34, -half + size * 0.21, size * 0.44, size * 0.068, 800);

    // Monochrome angled roadside billboard silhouette
    ctx.save();
    ctx.translate(0, size * 0.14);
    // Support pole
    ctx.fillStyle = '#18181B';
    ctx.fillRect(-size * 0.04, 0, size * 0.075, size * 0.38);
    // Angled billboard panel
    ctx.rotate(-0.1);
    ctx.fillStyle = '#27272A';
    ctx.fillRect(-size * 0.36, -size * 0.2, size * 0.72, size * 0.3);
    ctx.fillStyle = '#F4F4F5';
    ctx.fillRect(-size * 0.33, -size * 0.17, size * 0.66, size * 0.24);
    ctx.fillStyle = '#18181B';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, 'Your Business', -size * 0.28, -size * 0.07, size * 0.36, size * 0.042, 700);
    drawFittedText(ctx, 'Billboard Ad', -size * 0.28, -size * 0.01, size * 0.36, size * 0.036, 500);
    ctx.fillStyle = '#18181B';
    ctx.fillRect(size * 0.12, -size * 0.15, size * 0.18, size * 0.2);
    ctx.restore();
  } else if (index === 5) {
    // Dark preview card blooming in right before 9.83s drop
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, 'READY?', 0, -size * 0.03, size * 0.7, size * 0.12, 800);
    ctx.fillStyle = '#EF8B92';
    drawFittedText(ctx, 'NEXT LEVEL', 0, size * 0.1, size * 0.64, size * 0.055, 700);
  } else {
    // Final top white card: "Elevate your brand now!" + Brand Guidelines open book (exact match to 09.0s!)
    ctx.fillStyle = '#2D34A8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    drawFittedText(ctx, 'Elevate your brand now!', 0, -half + size * 0.12, size * 0.82, size * 0.072, 800);
    ctx.fillStyle = '#52525B';
    drawFittedText(
      ctx,
      'Enhance your brand identity with our creative services.',
      0,
      -half + size * 0.25,
      size * 0.8,
      size * 0.036,
      500
    );

    // Open Brand Guidelines spread
    const bw = size * 0.76;
    const bh = size * 0.38;
    const bx = -bw * 0.5;
    const by = size * 0.01;
    // Left gradient page
    const lg = ctx.createLinearGradient(bx, by, bx + bw * 0.5, by + bh);
    lg.addColorStop(0, '#5F5ACC');
    lg.addColorStop(1, '#EC4899');
    ctx.fillStyle = lg;
    ctx.fillRect(bx, by, bw * 0.5, bh);
    // Right dark page
    ctx.fillStyle = '#18181B';
    ctx.fillRect(bx + bw * 0.5, by, bw * 0.5, bh);

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    drawFittedText(ctx, 'Brand', bx + bw * 0.05, by + bh * 0.44, bw * 0.4, size * 0.048, 700);
    drawFittedText(ctx, 'Guidelines', bx + bw * 0.05, by + bh * 0.62, bw * 0.4, size * 0.048, 700);
    ctx.textAlign = 'center';
    drawFittedText(ctx, brandName, bx + bw * 0.75, by + bh * 0.5, bw * 0.42, size * 0.048, 800);
  }

  // Corner brand mark
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(17,17,20,0.5)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  drawFittedText(ctx, brandName, -half + pad, half - pad * 0.65, size * 0.45, size * 0.042, 700);

  ctx.restore();
}

function drawCraftTabletScene(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  p: number
): void {
  // Stylized warm studio desk + sleek black drawing tablet + hand holding stylus (exact homage to 20.0s!)
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#F5F2EE');
  bg.addColorStop(0.55, '#E4D8CE');
  bg.addColorStop(1, '#CFC0B4');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Subtle ambient warm studio bokeh accents top-left
  ctx.fillStyle = 'rgba(234, 88, 12, 0.28)';
  ctx.beginPath();
  ctx.arc(x + w * 0.25, y + h * 0.14, w * 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Dark slate pen tablet angled cleanly in lower half
  ctx.save();
  ctx.translate(x + w * 0.56, y + h * 0.76);
  ctx.rotate(-0.18 + Math.sin(p * Math.PI) * 0.02);
  roundRectPath(ctx, -w * 0.58, -h * 0.24, w * 1.12, h * 0.54, 16);
  ctx.fillStyle = '#1C1D21';
  ctx.fill();
  // Lime-yellow accent trim strip matching Wacom Bamboo reference
  ctx.fillStyle = '#D9F99D';
  ctx.fillRect(-w * 0.58, -h * 0.24, w * 0.04, h * 0.54);
  ctx.restore();

  // Animated drawing stylus gliding smoothly across the tablet
  const drawX = x + w * lerp(0.32, 0.48, easeInOutCubic(p));
  const drawY = y + h * lerp(0.52, 0.44, easeInOutCubic(p));

  ctx.save();
  ctx.translate(drawX, drawY);
  ctx.rotate(0.28);
  // Stylus barrel
  roundRectPath(ctx, -w * 0.032, -h * 0.34, w * 0.064, h * 0.42, w * 0.03);
  ctx.fillStyle = '#18181B';
  ctx.fill();
  // Yellow stylus cap tip
  ctx.fillStyle = '#EAB308';
  ctx.beginPath();
  ctx.arc(0, -h * 0.33, w * 0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Warm stylized foreground hand framing the stylus
  const hg = ctx.createLinearGradient(x, y + h * 0.35, x + w * 0.65, y + h);
  hg.addColorStop(0, '#F5B89E');
  hg.addColorStop(1, '#D88D73');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.05, y + h * 0.96);
  ctx.quadraticCurveTo(x + w * 0.14, y + h * 0.44, drawX + w * 0.16, drawY + h * 0.04);
  ctx.quadraticCurveTo(drawX + w * 0.24, drawY + h * 0.22, x + w * 0.38, y + h * 1.04);
  ctx.closePath();
  ctx.fill();

  // Subtle dark center scrim so "in every detail" stays crisp white
  const scrim = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, 10, x + w * 0.5, y + h * 0.5, w * 0.72);
  scrim.addColorStop(0, 'rgba(0,0,0,0.34)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.08)');
  ctx.fillStyle = scrim;
  ctx.fillRect(x, y, w, h);
}

function drawCoverImageRect(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  scrimAlpha = 0,
  zoom = 1
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  ctx.save();
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  const boxRatio = w / Math.max(1, h);
  const imgRatio = iw / ih;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }
  const dx = x + (w - drawW) * 0.5;
  const dy = y + (h - drawH) * 0.5;
  ctx.drawImage(img, dx, dy, drawW, drawH);

  if (scrimAlpha > 0) {
    const grad = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      w * 0.08,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.72
    );
    grad.addColorStop(0, `rgba(0,0,0,${scrimAlpha})`);
    grad.addColorStop(1, `rgba(0,0,0,${scrimAlpha * 0.45})`);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

export function renderSoftwareWowFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTime: number,
  aspect: AspectMode = '9:16',
  layers: SoftwareWowLayerFlags = DEFAULT_SOFTWAREWOW_LAYERS,
  copy: SoftwareWowCustomCopy = DEFAULT_SOFTWAREWOW_COPY,
  customImages?: HTMLImageElement[]
): void {
  const t = ((rawTime % SOFTWAREWOW_DURATION) + SOFTWAREWOW_DURATION) % SOFTWAREWOW_DURATION;
  const w = width;
  const h = height;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const unit = Math.min(w, h);
  const isWide = aspect === '16:9' || w > h;
  const validPhotos = (customImages ?? []).filter((img) => img && img.complete && img.naturalWidth > 0);
  const pickPhoto = (idx: number): HTMLImageElement | null =>
    validPhotos.length > 0 ? validPhotos[((idx % validPhotos.length) + validPhotos.length) % validPhotos.length] : null;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  // =========================================================================
  // ACT 1 & ACT 2 UNIFIED CONTINUUM (0.00 – 9.29s):
  // Seamless right-to-left card conveyor bridging mesh gradient -> obsidian black,
  // full-bleed 4-row card wall with unhurried hold (+2.24s), crisp 6-wave inward
  // extinction, and smooth survivor morph into Act 03.
  // =========================================================================
  const ACT2_EXT = 2.24; // +4 exact beats at 107.14 BPM for unhurried Act 02 wall & handoff
  const ACT2_END = 7.05 + ACT2_EXT; // 9.29s

  if (t < ACT2_END) {
    // 1. Background: Mesh gradient (0.00–2.50s) -> crisp beat-timed transition to #000000 (2.50–2.64s)
    const bgToBlack = cubicBezier(0.4, 0, 0.2, 1, seg(t, 2.5, 2.64));
    if (layers.meshGradient && bgToBlack < 1) {
      drawMeshGradient(ctx, w, h, t, copy.gradStartHex, copy.gradEndHex);
    }
    if (bgToBlack > 0) {
      ctx.save();
      ctx.globalAlpha = bgToBlack;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 2. Act 01 Opener Headline (0.00–2.52s): left->right reveal + right->left clean erase before cards arrive
    if (t < 2.54) {
      const words = [
        ...copy.openerLine.trim().split(/\s+/).filter(Boolean),
        copy.openerItalicWord.trim(),
      ].filter(Boolean);
      const baseSize = unit * (isWide ? 0.056 : 0.052);
      const totalWords = words.length;

      if (layers.typography && totalWords > 0) {
        ctx.save();
        ctx.textBaseline = 'middle';

        const widths = words.map((word, idx) => {
          const isLast = idx === totalWords - 1;
          ctx.font = `${isLast ? 'italic ' : ''}600 ${baseSize}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
          return ctx.measureText(word).width;
        });
        const spaceW = baseSize * 0.3;
        const rawTotalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, totalWords - 1);
        const scaleFit = rawTotalW > w * 0.88 ? (w * 0.88) / rawTotalW : 1;

        ctx.translate(cx, cy);
        ctx.scale(scaleFit, scaleFit);

        let cursorX = -rawTotalW * 0.5;
        words.forEach((word, idx) => {
          const isLast = idx === totalWords - 1;
          const wStart = idx * 0.13;
          const wIn = easeOutCubic(seg(t, wStart, wStart + 0.32));
          // Erase cleanly right-to-left ("design" -> "ordinary" -> "for" -> "settle" -> "Don't")
          const reverseIdx = totalWords - 1 - idx;
          const wOut = 1 - seg(t, 1.92 + reverseIdx * 0.095, 2.1 + reverseIdx * 0.095);
          const alpha = wIn * clamp01(wOut);

          if (alpha > 0.005) {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#FFFFFF';
            ctx.textAlign = 'left';
            ctx.font = `${isLast ? 'italic ' : ''}600 ${baseSize}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
            ctx.fillText(word, cursorX, lerp(10, 0, wIn));
            ctx.restore();
          }

          cursorX += widths[idx] + spaceW;
        });

        // Dancing 4-point sparkle gliding above the baseline during reveal
        if (layers.sparkleVectors && t < 1.35) {
          const spP = seg(t, 0.12, 1.25);
          const spAlpha = Math.sin(spP * Math.PI);
          const sx = lerp(-rawTotalW * 0.44, rawTotalW * 0.42, easeInOutCubic(spP));
          const sy = -baseSize * 0.72 + Math.sin(spP * Math.PI * 3) * 8;
          ctx.globalAlpha = spAlpha * 0.9;
          drawFourPointStar(ctx, sx, sy, baseSize * 0.34, '#FFFFFF', 1.4, false);
        }
        ctx.restore();
      }
    }

    // 3. Unified Portfolio Card Conveyor -> Full-Bleed 4-Row Wall -> Inward Wave Extinction -> Survivor Morph (2.15–9.29s)
    if (layers.portfolioWall && t >= 2.15) {
      // Silky 0.93s zoom-out (4.92->5.85s), calm full-screen hold (5.85->7.45s),
      // 6-wave inward extinction (7.45->8.50s), solo beat hold (8.50->8.62s), unhurried morph (8.62->9.29s)
      const zoomP = cubicBezier(0.22, 1, 0.36, 1, seg(t, 4.92, 5.85));
      const finalMorph = cubicBezier(0.45, 0, 0.2, 1, seg(t, 8.62, ACT2_END));
      const wallScale = lerp(1.0, 0.64, zoomP);

      // Tall editorial showcase card proportions so 4 rows fill 100% of screen height at wallScale = 0.64 (zero black bars!)
      const cardW = isWide ? h * 0.34 : w * 0.35;
      const cardH = isWide ? h * 0.38 : h * 0.39;
      const gapX = cardW * 0.085;
      const gapY = Math.min(cardW, cardH) * 0.075;
      const stepX = cardW + gapX;

      const centerBandH = lerp(h * 0.22, gapY, zoomP);
      const rowYs = [
        -(centerBandH * 0.5 + cardH * 2 + gapY),
        -(centerBandH * 0.5 + cardH),
        centerBandH * 0.5,
        centerBandH * 0.5 + cardH + gapY,
      ];

      // Continuous, zero-modulo horizontal motion that glides in cleanly and decelerates to stillness by 7.40s
      const sweepIn = w * 0.88 * cubicBezier(0.42, 0, 0.2, 1, seg(t, 2.15, 3.45));
      const mainDrift = w * 0.84 * easeOutCubic(seg(t, 2.15, 7.4));
      const leadX = w * 0.52 - sweepIn - mainDrift;

      // Pick the row-1 card closest to dead center at rest (t = 7.40s) as our survivor
      const survivorCol = Math.max(0, Math.round((1.2 * w - cardW * 0.5) / stepX));

      // Crisp 6-wave inward extinction (7.45 -> 8.50s)
      const extRaw = seg(t, 7.45, 8.5);
      const extStep = extRaw <= 0 ? 0 : Math.ceil(extRaw * 6) / 6;

      let survivorDraw:
        | { px: number; py: number; cardIdx: number; photo: HTMLImageElement | null }
        | null = null;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(wallScale, wallScale);

      const halfVisW = (w * 0.56) / wallScale;
      const halfVisH = (h * 0.56) / wallScale;

      for (let r = 0; r < 4; r++) {
        const isInner = r === 1 || r === 2;
        if (!isInner && zoomP < 0.005) continue;

        const cStart = isInner ? 0 : -3;
        const cEnd = isInner ? 12 : 11;

        // Smooth bounded counter-drift during full-screen 4-row showcase — ZERO % stepX wrapping/flickering!
        const rowOffset = isInner
          ? r === 2
            ? stepX * 0.36 * easeInOutCubic(seg(t, 4.92, 7.4))
            : 0
          : -w * 1.15 + (r === 0 ? 1 : -1) * stepX * 0.45 * easeOutCubic(seg(t, 4.92, 7.4));

        for (let c = cStart; c <= cEnd; c++) {
          const isSurvivor = r === 1 && c === survivorCol;
          const px = (isInner ? leadX : 0) + c * stepX + rowOffset;
          const py = rowYs[r];

          // Cull cards fully outside the visible wall viewport
          if (
            !isSurvivor &&
            (px > halfVisW || px + cardW < -halfVisW || py > halfVisH || py + cardH < -halfVisH)
          ) {
            continue;
          }

          // Clean geometric inward extinction waves: outer corners & edges blink off first, center neighbors last
          if (!isSurvivor && extStep > 0) {
            if (extStep >= 1) continue;
            const cardCx = px + cardW * 0.5;
            const cardCy = py + cardH * 0.5;
            const normDist = Math.hypot(cardCx / (w * 0.82), cardCy / (h * 0.82));
            const jitter = (((r * 7 + (c + 11) * 13) % 5) - 2) * 0.025;
            const waveScore = clamp01(1.06 - normDist * 0.78 + jitter);
            if (extStep > waveScore * 0.94) {
              continue;
            }
          }

          // Map column 0 top/bottom to iconic cards 0 & 5; survivor uses photo 0 for seamless Act 03 handoff
          const cardIdx = isSurvivor
            ? 0
            : r === 1
              ? c
              : r === 2
                ? c + 5
                : r * 5 + c + 4;
          const cardPhoto = pickPhoto(cardIdx);

          if (isSurvivor) {
            survivorDraw = { px, py, cardIdx, photo: cardPhoto };
            continue;
          }

          if (cardPhoto) {
            drawCoverImageRect(ctx, cardPhoto, px, py, cardW, cardH, 20);
          } else {
            drawPortfolioCard(ctx, px, py, cardW, cardH, cardIdx, 20, copy.brandName);
          }
        }
      }
      ctx.restore();

      // Draw survivor card in screen space so it morphs cleanly into Act 03 Card 1 (exact square size, deck Y & +0.22 rad)
      if (survivorDraw) {
        const isPortrait = h > w * 1.15;
        const startCx = cx + (survivorDraw.px + cardW * 0.5) * wallScale;
        const startCy = cy + (survivorDraw.py + cardH * 0.5) * wallScale;
        const startW = cardW * wallScale;
        const startH = cardH * wallScale;
        const act3Size = unit * (isPortrait ? 0.56 : 0.48);
        const act3Cy = isPortrait ? cy - h * 0.035 : cy - h * 0.07;

        const curCx = lerp(startCx, cx, finalMorph);
        const curCy = lerp(startCy, act3Cy, finalMorph);
        const curW = lerp(startW, act3Size, finalMorph);
        const curH = lerp(startH, act3Size, finalMorph);
        const curR = lerp(20 * wallScale, act3Size * 0.068, finalMorph);
        const curRot = lerp(0, 0.22, finalMorph);

        ctx.save();
        ctx.translate(curCx, curCy);
        ctx.rotate(curRot);
        if (survivorDraw.photo) {
          drawCoverImageRect(
            ctx,
            survivorDraw.photo,
            -curW * 0.5,
            -curH * 0.5,
            curW,
            curH,
            curR,
            lerp(0, 0.16, finalMorph),
            lerp(1, 1.03, finalMorph)
          );
          if (finalMorph > 0.05) {
            roundRectPath(ctx, -curW * 0.5, -curH * 0.5, curW, curH, curR);
            ctx.lineWidth = Math.max(1.5, act3Size * 0.006);
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.22 * finalMorph})`;
            ctx.stroke();
          }
        } else {
          if (finalMorph < 0.99) {
            ctx.save();
            ctx.globalAlpha = 1 - finalMorph;
            drawPortfolioCard(ctx, -curW * 0.5, -curH * 0.5, curW, curH, survivorDraw.cardIdx, curR, copy.brandName);
            ctx.restore();
          }
          if (finalMorph > 0.01) {
            ctx.save();
            ctx.globalAlpha = finalMorph;
            ctx.scale(curW / act3Size, curH / act3Size);
            drawFanCard(ctx, act3Size, 0, copy.brandName);
            ctx.restore();
          }
        }
        ctx.restore();
      }
    }

    // 4. Act 02 Centered Black Strip Headline ("Unleash your creative power"):
    // Reveals smoothly word-by-word once black stage settles, shrinks & fades cleanly as 4-row zoom-out closes the band
    if (layers.typography && t >= 2.66) {
      const zoomP = cubicBezier(0.22, 1, 0.36, 1, seg(t, 4.92, 5.85));
      if (zoomP < 0.58) {
        const stripOut = 1 - zoomP / 0.58;
        const textZoomScale = lerp(1.0, 0.68, zoomP);
        const mWords = copy.marqueeCenterLine.trim().split(/\s+/).filter(Boolean);
        const mSize = unit * 0.056;

        if (mWords.length > 0 && stripOut > 0.005) {
          ctx.save();
          ctx.textBaseline = 'middle';
          ctx.font = `600 ${mSize}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
          const mWidths = mWords.map((mw) => ctx.measureText(mw).width);
          const spW = mSize * 0.3;
          const totalMW = mWidths.reduce((a, b) => a + b, 0) + spW * Math.max(0, mWords.length - 1);
          const fitScale = (totalMW > w * 0.86 ? (w * 0.86) / totalMW : 1) * textZoomScale;

          ctx.translate(cx, cy);
          ctx.scale(fitScale, fitScale);
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'left';

          let curX = -totalMW * 0.5;
          mWords.forEach((mw, idx) => {
            const wStart = 2.68 + idx * 0.14;
            const wIn = easeOutCubic(seg(t, wStart, wStart + 0.26));
            const alpha = wIn * stripOut;
            if (alpha > 0.005) {
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.fillText(mw, curX, lerp(8, 0, wIn));
              ctx.restore();
            }
            curX += mWidths[idx] + spW;
          });
          ctx.restore();
        }
      }
    }
  }

  // =========================================================================
  // ACTS 3 – 9 (9.29 – 28.97s): Shifted cleanly by +ACT2_EXT (ts = t - 2.24s)
  // =========================================================================
  else {
    const ts = t - ACT2_EXT;

    // =======================================================================
    // ACT 3 (9.29 – 12.07s | ts: 7.05 – 9.83s): STEADY 1-CARD-START ROTATING STACK
    // =======================================================================
    if (ts < 9.83) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      if (layers.cardFanStack) {
        const isPortrait = h > w * 1.15;
        const cardSize = unit * (isPortrait ? 0.56 : 0.48);
        const deckCy = isPortrait ? cy - h * 0.035 : cy - h * 0.07;
        const half = cardSize * 0.5;
        const cardR = cardSize * 0.068;
        const deckSpinRate = 0.46;

        const allCards = [
          { tIn: 7.05, birthAngle: 0.22, idx: 0, popDur: 0.24, startsFull: true },  // Card 1 (seamless handoff from Act 02!)
          { tIn: 7.51, birthAngle: 0.22, idx: 1, popDur: 0.24, startsFull: false }, // Card 2 (+0.46s)
          { tIn: 7.97, birthAngle: 0.22, idx: 2, popDur: 0.24, startsFull: false }, // Card 3 (+0.46s)
          { tIn: 8.43, birthAngle: 0.22, idx: 3, popDur: 0.24, startsFull: false }, // Card 4 (+0.46s)
          { tIn: 8.89, birthAngle: 0.22, idx: 4, popDur: 0.24, startsFull: false }, // Card 5 (+0.46s)
          { tIn: 9.35, birthAngle: 0.22, idx: 5, popDur: 0.24, startsFull: false }, // Card 6 (+0.46s)
        ];

        const activeCards = allCards.filter((c) => ts >= c.tIn);

        activeCards.forEach((item, idxInStack) => {
          const age = ts - item.tIn;
          const s = item.startsFull ? 1 : easeOutCubic(clamp01(age / item.popDur));
          if (s <= 0.01) return;

          const rot = item.birthAngle - age * deckSpinRate;
          const customPhoto = pickPhoto(item.idx);

          ctx.save();
          ctx.translate(cx, deckCy);
          ctx.rotate(rot);
          ctx.scale(s, s);
          if (idxInStack >= activeCards.length - 2) {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
            ctx.shadowBlur = Math.max(10, cardSize * 0.05);
            ctx.shadowOffsetY = 4;
          }

          if (customPhoto) {
            drawCoverImageRect(ctx, customPhoto, -half, -half, cardSize, cardSize, cardR, 0.16, 1.03);
            ctx.shadowColor = 'transparent';
            roundRectPath(ctx, -half, -half, cardSize, cardSize, cardR);
            ctx.lineWidth = Math.max(1.5, cardSize * 0.006);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.stroke();
          } else {
            drawFanCard(ctx, cardSize, item.idx % 5, copy.brandName);
          }
          ctx.restore();
        });

        // Crisp white "Bring your brand" headline positioned cleanly BELOW the rotating card stack on pure obsidian black
        if (layers.typography && ts >= 7.51) {
          const textIn = easeOutCubic(seg(ts, 7.51, 7.75));
          const textY = isPortrait ? h * 0.785 : h * 0.88;
          ctx.save();
          ctx.globalAlpha = textIn;
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          drawFittedText(ctx, 'Bring your brand', cx, textY + lerp(10, 0, textIn), w * 0.84, unit * 0.06, 700);
          ctx.restore();
        }
      }
    }

    // =======================================================================
    // ACT 4 (12.07 – 14.94s | ts: 9.83 – 12.70s): BEAT-DROP KINETIC TYPE ("to the" -> "n e x t")
    // =======================================================================
    else if (ts < 12.7) {
      if (layers.meshGradient) {
        drawMeshGradient(ctx, w, h, t, copy.gradStartHex, copy.gradEndHex);
      }

      if (layers.typography) {
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (ts < 11.15) {
          const slam = easeOutExpo(seg(ts, 9.83, 10.34));
          const nudgeLeft = cubicBezier(0.76, 0, 0.24, 1, seg(ts, 10.72, 11.12));
          const scale = lerp(4.2, 1.0, slam);
          ctx.translate(cx - nudgeLeft * w * 0.14, cy);
          ctx.scale(scale, scale);
          drawFittedText(ctx, copy.slamPhrase1, 0, 0, w * 0.72, unit * 0.115, 700);
        } else {
          const word = copy.slamWord2.trim() || 'next';
          const chars = word.split('');
          const spreadIn = easeOutCubic(seg(ts, 11.15, 11.55));
          const snapTight = cubicBezier(0.22, 1, 0.36, 1, seg(ts, 11.68, 12.12));
          const extraTrack = unit * 0.055 * spreadIn * (1 - snapTight);
          const fontSize = unit * 0.135;

          ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
          const charWidths = chars.map((ch) => ctx.measureText(ch).width);
          const totalW =
            charWidths.reduce((a, b) => a + b, 0) + extraTrack * Math.max(0, chars.length - 1);

          let curX = cx - totalW * 0.5;
          chars.forEach((ch, idx) => {
            const chW = charWidths[idx];
            ctx.fillText(ch, curX + chW * 0.5, cy);
            curX += chW + extraTrack;
          });
        }
        ctx.restore();
      }
    }

    // =======================================================================
    // ACT 5 (14.94 – 17.31s | ts: 12.70 – 15.07s): MATTE "level" + DUAL CORAL PORTAL CIRCLES
    // =======================================================================
    else if (ts < 15.07) {
      ctx.fillStyle = '#101010';
      ctx.fillRect(0, 0, w, h);

      if (layers.typography) {
        const grow = easeOutCubic(seg(ts, 12.7, 13.35));
        ctx.save();
        ctx.translate(cx, cy);
        const s = lerp(0.58, 1.0, grow);
        ctx.scale(s, s);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        drawFittedText(ctx, copy.levelWord, 0, 0, w * 0.7, unit * 0.082, 600);
        ctx.restore();
      }

      if (layers.portalCircles && ts > 13.45) {
        const orbit = cubicBezier(0.55, 0, 0.25, 1, seg(ts, 13.45, 15.07));
        const baseR = unit * lerp(0.32, 0.44, clamp01(orbit * 1.2));
        const bloomR = orbit > 0.78 ? lerp(baseR, Math.hypot(w, h) * 0.82, easeOutExpo(seg(orbit, 0.78, 1.0))) : baseR;

        const x1 = lerp(-w * 0.26, cx, orbit);
        const y1 = lerp(h * 0.92, cy, orbit);
        const x2 = lerp(w * 1.26, cx, orbit);
        const y2 = lerp(h * 0.08, cy, orbit);

        ctx.save();
        ctx.fillStyle = '#EE8A93';
        ctx.beginPath();
        ctx.arc(x1, y1, bloomR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#E2869A';
        ctx.beginPath();
        ctx.arc(x2, y2, bloomR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (layers.typography && orbit < 0.82) {
          ctx.save();
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          drawFittedText(ctx, copy.levelWord, cx, cy, w * 0.7, unit * 0.082, 600);
          ctx.restore();
        }
      }
    }

    // =======================================================================
    // ACT 6 (17.31 – 18.44s | ts: 15.07 – 16.20s): 4-POINT SPARKLE BLOOM -> EDITORIAL COPY
    // =======================================================================
    else if (ts < 16.2) {
      if (layers.meshGradient) {
        drawMeshGradient(ctx, w, h, t, copy.gradStartHex, copy.gradEndHex);
      }

      const starP = seg(ts, 15.07, 15.65);
      if (layers.sparkleVectors && starP < 1) {
        const sAlpha = Math.sin(starP * Math.PI);
        const r = unit * lerp(0.05, 0.2, easeOutExpo(starP));
        ctx.save();
        ctx.globalAlpha = sAlpha;
        drawFourPointStar(ctx, cx, cy, r, '#FFFFFF', 1.5, false);

        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + starP * 0.9;
          const dist = r * (1.25 + (i % 2) * 0.45);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (layers.typography && ts > 15.32) {
        const tp = easeOutCubic(seg(ts, 15.32, 15.72));
        const sz = unit * 0.064;
        ctx.save();
        ctx.globalAlpha = tp;
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        drawFittedText(ctx, copy.outstandingLine1, cx, cy - sz * 0.65, w * 0.86, sz, 600);

        const prefix = copy.outstandingLine2Prefix.trim();
        const ital = copy.outstandingItalicWord.trim();
        ctx.font = `600 ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
        const pw = ctx.measureText(prefix + ' ').width;
        ctx.font = `italic 500 ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
        const iw = ctx.measureText(ital).width;
        const tot = pw + iw;
        const startX = cx - tot * 0.5;
        ctx.textAlign = 'left';
        ctx.font = `600 ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
        ctx.fillText(prefix, startX, cy + sz * 0.65);
        ctx.font = `italic 500 ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
        ctx.fillText(ital, startX + pw, cy + sz * 0.65);
        ctx.restore();
      }
    }

    // =======================================================================
    // ACT 7 (18.44 – 20.94s | ts: 16.20 – 18.70s): WATCHING EYE -> "quality" PILL MORPH
    // =======================================================================
    else if (ts < 18.7) {
      ctx.fillStyle = '#030303';
      ctx.fillRect(0, 0, w, h);

      if (layers.eyeMorph) {
        const openP = cubicBezier(0.22, 1, 0.36, 1, seg(ts, 16.2, 16.58));
        const morphP = cubicBezier(0.22, 1, 0.36, 1, seg(ts, 17.55, 17.92));
        const fadeOut = 1 - seg(ts, 18.42, 18.68);

        const eyeW = unit * lerp(0.46, 0.44, morphP);
        const eyeH = unit * lerp(0.015, 0.145, openP) * lerp(1.0, 0.86, morphP);

        ctx.save();
        ctx.globalAlpha = fadeOut;

        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, eyeW * 0.5, Math.max(2, eyeH * 0.5), 0, 0, Math.PI * 2);
        ctx.clip();

        if (morphP < 0.72) {
          let gaze = -0.3;
          if (ts > 16.75 && ts <= 17.12) {
            gaze = lerp(-0.3, 0.0, easeInOutCubic(seg(ts, 16.75, 17.05)));
          } else if (ts > 17.12) {
            gaze = lerp(0.0, 0.3, easeInOutCubic(seg(ts, 17.12, 17.42)));
          }
          const irisR = eyeH * 0.44;
          const irisX = cx + gaze * eyeW * 0.62;
          ctx.globalAlpha = fadeOut * (1 - morphP / 0.72);

          ctx.fillStyle = '#F7F7F2';
          ctx.beginPath();
          ctx.arc(irisX, cy, irisR, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#030303';
          ctx.beginPath();
          ctx.arc(irisX + gaze * irisR * 0.45, cy, irisR * 0.32, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        ctx.strokeStyle = '#F7F7F2';
        ctx.lineWidth = Math.max(2, unit * 0.0045);
        ctx.beginPath();
        ctx.ellipse(cx, cy, eyeW * 0.5, Math.max(2, eyeH * 0.5), 0, 0, Math.PI * 2);
        ctx.stroke();

        if (layers.typography && morphP > 0.25) {
          ctx.globalAlpha = fadeOut * seg(morphP, 0.25, 0.95);
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          drawFittedText(ctx, copy.eyePillWord, cx, cy, eyeW * 0.76, unit * 0.058, 600);
        }

        ctx.restore();
      }
    }

    // =======================================================================
    // ACT 8 (20.94 – 23.27s | ts: 18.70 – 21.03s): "in every detail" + BLOOMING CRAFT WINDOW
    // =======================================================================
    else if (ts < 21.03) {
      ctx.fillStyle = '#030303';
      ctx.fillRect(0, 0, w, h);

      if (layers.detailWindow && ts > 19.42) {
        const open = cubicBezier(0.16, 1, 0.3, 1, seg(ts, 19.42, 20.02));
        const close = cubicBezier(0.65, 0, 0.35, 1, seg(ts, 20.76, 21.02));
        const winScale = open * (1 - close);

        if (winScale > 0.01) {
          const targetW = isWide ? h * 0.46 : w * 0.68;
          const targetH = isWide ? h * 0.74 : h * 0.58;
          const curW = lerp(unit * 0.08, targetW, winScale);
          const curH = lerp(unit * 0.14, targetH, winScale);
          const wx = cx - curW * 0.5;
          const wy = cy - curH * 0.5;

          const craftPhoto = pickPhoto(validPhotos.length - 1);
          if (craftPhoto) {
            const kbZoom = lerp(1.0, 1.08, seg(ts, 19.42, 21.02));
            drawCoverImageRect(ctx, craftPhoto, wx, wy, curW, curH, 24, 0.36, kbZoom);
          } else {
            ctx.save();
            roundRectPath(ctx, wx, wy, curW, curH, 24);
            ctx.clip();
            drawCraftTabletScene(ctx, wx, wy, curW, curH, seg(ts, 19.42, 21.02));
            ctx.restore();
          }
        }
      }

      if (layers.typography) {
        const words = copy.detailLine.trim().split(/\s+/).filter(Boolean);
        const sz = unit * 0.056;
        const fadeOut = 1 - seg(ts, 20.88, 21.02);

        ctx.save();
        ctx.globalAlpha = fadeOut;
        ctx.font = `600 ${sz}px "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif`;
        const ws = words.map((wd) => ctx.measureText(wd).width);
        const sp = sz * 0.3;
        const total = ws.reduce((a, b) => a + b, 0) + sp * Math.max(0, words.length - 1);
        let curX = cx - total * 0.5;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        words.forEach((wd, idx) => {
          const a = easeOutCubic(seg(ts, 18.75 + idx * 0.16, 19.05 + idx * 0.16));
          ctx.globalAlpha = a * fadeOut;
          ctx.fillText(wd, curX, cy);
          curX += ws[idx] + sp;
        });
        ctx.restore();
      }
    }

    // =======================================================================
    // ACT 9 (23.27 – 28.97s | ts: 21.03 – 26.73s): SCALE-OUT BRAND SIGN-OFF
    // =======================================================================
    else {
      ctx.fillStyle = '#030303';
      ctx.fillRect(0, 0, w, h);

      if (layers.typography) {
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (ts < 24.3) {
          const expand = cubicBezier(0.22, 1, 0.36, 1, seg(ts, 21.92, 22.45));
          const out = 1 - seg(ts, 24.08, 24.3);
          ctx.globalAlpha = out;

          if (expand < 0.08) {
            const introS = lerp(0.9, 1.0, easeOutCubic(seg(ts, 21.03, 21.35)));
            ctx.translate(cx, cy);
            ctx.scale(introS, introS);
            drawFittedText(ctx, copy.weAreShort, 0, 0, w * 0.78, unit * 0.145, 700);
          } else {
            const sz = lerp(unit * 0.115, unit * 0.058, expand);
            const xOff = lerp(w * 0.18, 0, expand);
            drawFittedText(ctx, copy.weAreFull, cx + xOff, cy, w * 0.88, sz, 600);
          }
        } else {
          const pop = cubicBezier(0.16, 1, 0.3, 1, seg(ts, 24.3, 25.45));
          const urlIn = easeOutCubic(seg(ts, 25.05, 25.55));
          const scale = lerp(0.36, 1.0, pop);

          ctx.save();
          ctx.translate(cx, cy - unit * 0.015);
          ctx.scale(scale, scale);
          ctx.globalAlpha = clamp01(pop * 2.2);
          drawFittedText(ctx, copy.brandName, 0, 0, w * 0.82, unit * 0.095, 800);
          ctx.restore();

          ctx.save();
          ctx.globalAlpha = urlIn * 0.86;
          ctx.fillStyle = '#E4E4E7';
          drawFittedText(ctx, copy.brandUrl, cx, cy + unit * 0.095, w * 0.72, unit * 0.032, 500);
          ctx.restore();
        }

        ctx.restore();
      }
    }
  }
}
