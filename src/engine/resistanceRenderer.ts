import {
  BOESMAN_RESISTANCE_DURATION,
  BOESMAN_RESISTANCE_FLASHES,
  BOESMAN_RESISTANCE_SHOTS,
  RESISTANCE_DURATION,
  RESISTANCE_FLASHES,
  ResistanceColorRegime,
  ResistanceCustomCopy,
  ResistanceFlashEvent,
  ResistanceLayerFlags,
  ResistancePlateKey,
  ResistanceShot,
  getActiveBoesmanResistanceShot,
  getActiveResistanceShot,
} from './resistanceTimeline';
import { AspectMode } from './timeline';

// ── Math & Seeded PRNG Helpers ──────────────────────────────────────────────
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function seededRand(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 111, g: 152, b: 220 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

// ── Clean Neutral Plate Cache ───────────────────────────────────────────────
const ALL_RESISTANCE_PLATES: ResistancePlateKey[] = [
  'vocal_open',
  'vocal_closeup',
  'dj_hands',
  'dj_back',
  'phone_crowd',
  'vocal_side_runway',
  'vocal_beam_hold',
  'bw_crowd_stage',
  'vocal_bw_front',
  'vocal_spin',
  'vocal_squat',
  'vocal_barricade',
  'crowd_drop_wide',
  'vocal_rear_truss',
  'rig_whip_up',
  'crowd_glow',
  'vocal_rear_light',
  'dj_knobs',
  'dj_led_wall',
  'crowd_phones',
  'vocal_runway_walk',
  'dj_side_clean',
  'vocal_vibe_dark',
  'stage_duo_wide',
  'finale_arm_raise',
  'finale_v_pose',
  'trip_crowd_wide',
  'trip_crowd_hands',
  'trip_runway_kneel',
  'trip_whip_blur',
  'trip_smoke_overhead',
  'trip_runway_back',
  'trip_crowd_wave',
  'trip_stage_sil',
  'trip_strobe_crowd',
];

const plateCache: Partial<Record<ResistancePlateKey, HTMLImageElement>> = {};
let platesBooted = false;

const boesmanPlateCache: Record<string, HTMLImageElement> = {};
let boesmanPlatesBooted = false;
let aoLogoWhiteCanvas: HTMLCanvasElement | null = null;
let aoLogoBooted = false;

function ensurePlatesLoaded(boesmanMode = false) {
  if (typeof Image === 'undefined') return;

  if (!platesBooted && !boesmanMode) {
    platesBooted = true;
    for (const key of ALL_RESISTANCE_PLATES) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/assets/resistance/${key}.jpg`;
      plateCache[key] = img;
    }
  }

  if (boesmanMode && !boesmanPlatesBooted) {
    boesmanPlatesBooted = true;
    const uniqueFiles = new Set<string>(BOESMAN_RESISTANCE_SHOTS.map((shot) => shot.file));
    for (const file of uniqueFiles) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `/assets/boesman/${file}`;
      boesmanPlateCache[file] = img;
    }
  }

  if (boesmanMode && !aoLogoBooted && typeof document !== 'undefined') {
    aoLogoBooted = true;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const lw = img.naturalWidth;
        const lh = img.naturalHeight;
        if (!lw || !lh) return;
        const c = document.createElement('canvas');
        c.width = lw;
        c.height = lh;
        const cctx = c.getContext('2d');
        if (!cctx) return;
        cctx.drawImage(img, 0, 0);
        const imgData = cctx.getImageData(0, 0, lw, lh);
        const d = imgData.data;
        // Convert black-on-white AOR logo into razor-crisp pure white on transparent alpha
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const inkAlpha = clamp((235 - lum) / 145, 0, 1);
          d[i] = 255;
          d[i + 1] = 255;
          d[i + 2] = 255;
          d[i + 3] = Math.round(inkAlpha * 255);
        }
        cctx.putImageData(imgData, 0, 0);
        aoLogoWhiteCanvas = c;
      } catch {
        // Fallback to styled text watermark if canvas pixel read is unavailable
      }
    };
    img.src = '/assets/ao-logo.jpg';
  }
}

function getShotImage(
  shot: ResistanceShot,
  customPhotos?: HTMLImageElement[]
): { img: HTMLImageElement | null; focalY: number } {
  if (customPhotos && customPhotos.length > 0) {
    const picked = customPhotos[shot.slotGroup % customPhotos.length];
    if (picked && picked.complete && picked.naturalWidth > 0) {
      return { img: picked, focalY: 0.5 };
    }
  }
  const img = plateCache[shot.plate];
  if (img && img.complete && img.naturalWidth > 0) {
    return { img, focalY: 0.5 };
  }
  return { img: null, focalY: 0.5 };
}

function getBoesmanShotImage(
  file: string,
  focalY: number,
  slotGroup: number,
  customPhotos?: HTMLImageElement[]
): { img: HTMLImageElement | null; focalY: number } {
  if (customPhotos && customPhotos.length > 0) {
    const picked = customPhotos[slotGroup % customPhotos.length];
    if (picked && picked.complete && picked.naturalWidth > 0) {
      return { img: picked, focalY: 0.5 };
    }
  }
  const bImg = boesmanPlateCache[file];
  if (bImg && bImg.complete && bImg.naturalWidth > 0) {
    return { img: bImg, focalY };
  }
  return { img: null, focalY: 0.5 };
}

// ── Reusable Offscreen Buffer for GPU-Accelerated Duotone & Triptych ────────
let offCanvas: HTMLCanvasElement | null = null;
let offCtx: CanvasRenderingContext2D | null = null;

function getOffscreen(w: number, h: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} | null {
  if (typeof document === 'undefined') return null;
  if (!offCanvas) {
    offCanvas = document.createElement('canvas');
    offCtx = offCanvas.getContext('2d');
  }
  if (!offCtx) return null;
  if (offCanvas.width !== w || offCanvas.height !== h) {
    offCanvas.width = w;
    offCanvas.height = h;
  }
  return { canvas: offCanvas, ctx: offCtx };
}

// ── Cover Draw Helper with Zoom, Pan & Optional Kinetic Whip-Smear ──────────
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom: number,
  panX: number,
  panY: number,
  whipBlur = 0,
  focalY = 0.5
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;

  const targetRatio = dw / dh;
  const srcRatio = iw / ih;

  let sw = iw;
  let sh = ih;
  let sx = 0;
  let sy = 0;

  if (srcRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) * 0.5;
  } else {
    sh = iw / targetRatio;
    sy = clamp(ih * focalY - sh * 0.5, 0, Math.max(0, ih - sh));
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();

  const cx = dx + dw * 0.5 + panX;
  const cy = dy + dh * 0.5 + panY;
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);

  if (whipBlur > 0.05) {
    // 5-tap directional motion smear emulating high-speed handheld whip pan
    const spread = whipBlur * Math.min(dw, dh) * 0.045;
    ctx.globalAlpha = 1;
    ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.globalAlpha = 0.24 * whipBlur;
    ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.5 - spread, -dh * 0.5, dw, dh);
    ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.5 + spread, -dh * 0.5, dw, dh);
    ctx.globalAlpha = 0.14 * whipBlur;
    ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.5 - spread * 2, -dh * 0.5, dw, dh);
    ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.5 + spread * 2, -dh * 0.5, dw, dh);
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, -dw * 0.5, -dh * 0.5, dw, dh);
  }

  ctx.restore();
}

// ── Fallback Procedural Concert Lighting Plate (when image hasn't loaded yet)
function drawFallbackConcertStage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number
) {
  const grad = ctx.createRadialGradient(
    x + w * 0.5,
    y + h * 0.32,
    w * 0.04,
    x + w * 0.5,
    y + h * 0.45,
    Math.max(w, h) * 0.72
  );
  const pulse = 0.75 + 0.25 * Math.sin(t * 13.4);
  grad.addColorStop(0, `rgba(220, 232, 245, ${0.72 * pulse})`);
  grad.addColorStop(0.35, 'rgba(65, 80, 102, 0.55)');
  grad.addColorStop(1, '#080B10');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

// ── 3-Regime Real-Time Duotone / B&W Color Grading Pass ─────────────────────
function applyColorGrade(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  regime: ResistanceColorRegime,
  tintHex: string,
  exposureBoost = 0
) {
  const tint = hexToRgb(tintHex);

  if (regime === 'pureBW') {
    // High-contrast silver-gelatin black & white (R == G == B)
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = 'rgba(128, 128, 128, 0.24)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    if (exposureBoost > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(240, 240, 240, ${exposureBoost * 0.55})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    return;
  }

  if (regime === 'slate') {
    // Muted charcoal-slate (measured B-R ≈ +8)
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(218, 222, 236, 0.92)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = 'rgba(12, 14, 24, 0.42)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    return;
  }

  const isIce = regime === 'iceBlue';
  // Shadow floor lift (deep navy midnight slate)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const shadowAlpha = isIce ? 0.34 : 0.22;
  ctx.fillStyle = `rgba(${Math.round(tint.r * 0.14)}, ${Math.round(tint.g * 0.22)}, ${Math.round(
    tint.b * 0.46
  )}, ${shadowAlpha})`;
  ctx.fillRect(0, 0, w, h);

  // Midtone/highlight steel-blue duotone wash via 'color' blend (preserves luminance!)
  ctx.globalCompositeOperation = 'color';
  ctx.fillStyle = `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${isIce ? 0.88 : 0.72})`;
  ctx.fillRect(0, 0, w, h);

  // Electric-ice bloom / highlight tint in 'soft-light' & 'screen'
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = `rgba(${Math.min(255, Math.round(tint.r * 1.15))}, ${Math.min(
    255,
    Math.round(tint.g * 1.25)
  )}, 255, ${isIce ? 0.58 : 0.36})`;
  ctx.fillRect(0, 0, w, h);

  if (isIce || exposureBoost > 0) {
    ctx.globalCompositeOperation = 'screen';
    const boost = (isIce ? 0.14 : 0.04) + exposureBoost * 0.5;
    const beamGrad = ctx.createRadialGradient(
      w * 0.48,
      h * 0.32,
      w * 0.05,
      w * 0.5,
      h * 0.44,
      Math.max(w, h) * 0.65
    );
    beamGrad.addColorStop(0, `rgba(182, 214, 255, ${clamp(boost, 0, 0.42)})`);
    beamGrad.addColorStop(0.55, `rgba(110, 155, 228, ${clamp(boost * 0.45, 0, 0.22)})`);
    beamGrad.addColorStop(1, 'rgba(10, 18, 36, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

// ── Strobe & 16mm "30" Film-Leader Double-Flash Overlay ─────────────────────
function drawFlashEvents(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  regime: ResistanceColorRegime,
  flashes: ResistanceFlashEvent[] = RESISTANCE_FLASHES,
  neutralWhite = false
) {
  for (const ev of flashes) {
    if (t >= ev.time && t <= ev.time + ev.duration) {
      const p = (t - ev.time) / ev.duration;
      const strength = ev.intensity * (1 - p * 0.45);

      if (ev.kind === 'strobe') {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const tint =
          neutralWhite || regime === 'pureBW' ? '255, 255, 255' : '212, 232, 255';
        ctx.fillStyle = `rgba(${tint}, ${clamp(strength * 0.78, 0, 0.88)})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      } else if (ev.kind === 'filmLeader30') {
        // Exact recreation of the n=184 & n=188 16mm film-leader overexposure flash
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = `rgba(232, 236, 242, ${clamp(strength * 0.78, 0, 0.86)})`;
        ctx.fillRect(0, 0, w, h);

        // Softly out-of-focus rotated "30" film edge countdown + glowing punch hole
        ctx.save();
        ctx.filter = `blur(${Math.max(2, w * 0.007)}px)`;
        ctx.fillStyle = `rgba(255, 255, 255, ${clamp(strength * 0.92, 0, 0.95)})`;
        ctx.translate(w * 0.865, h * 0.415);
        ctx.rotate(-Math.PI / 2);
        ctx.font = `800 ${Math.round(w * 0.255)}px "Plus Jakarta Sans", "Archivo", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('30', 0, 0);
        ctx.restore();

        // Glowing circular film-leader punch hole below "30"
        ctx.save();
        ctx.filter = `blur(${Math.max(2, w * 0.008)}px)`;
        ctx.beginPath();
        ctx.arc(w * 0.84, h * 0.755, w * 0.068, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${clamp(strength * 0.92, 0, 0.95)})`;
        ctx.fill();
        ctx.restore();

        ctx.restore();
      }
    }
  }
}

// ── Continuous 16mm / Super-8 Analog Film Damage Overlay ────────────────────
function drawAnalogFilmDamage(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const frame30 = Math.floor(t * 30);
  const rand = seededRand(frame30 * 9973 + 1337);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // 1. Horizontal dashed/dotted white splice scanlines (spanning full width)
  const lineCount = rand() > 0.28 ? (rand() > 0.65 ? 2 : 1) : 0;
  for (let i = 0; i < lineCount; i++) {
    const bandChoice = i === 0 ? (rand() > 0.45 ? 0.69 : 0.29) : 0.34;
    const y = h * (bandChoice + (rand() - 0.5) * 0.08);
    ctx.save();
    ctx.strokeStyle = `rgba(245, 250, 255, ${0.42 + rand() * 0.42})`;
    ctx.lineWidth = Math.max(1, w * 0.0018);
    ctx.setLineDash([
      w * (0.015 + rand() * 0.04),
      w * (0.006 + rand() * 0.014),
      w * (0.004 + rand() * 0.01),
      w * (0.01 + rand() * 0.02),
    ]);
    ctx.lineDashOffset = rand() * w;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + (rand() - 0.5) * 3);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Organic short-lived white film hairs / curved fibers (1–2 frame flashes)
  const hairGate = seededRand(Math.floor(frame30 / 2) * 4999 + 77)();
  if (hairGate > 0.64) {
    const hRand = seededRand(Math.floor(frame30 / 2) * 7919 + 31);
    const numHairs = hRand() > 0.6 ? 2 : 1;
    for (let i = 0; i < numHairs; i++) {
      const startX = w * (0.08 + hRand() * 0.84);
      const startY = h * (0.08 + hRand() * 0.84);
      const len = w * (0.06 + hRand() * 0.14);
      const angle = hRand() * Math.PI * 2;
      const cx1 = startX + Math.cos(angle + 0.6) * len * 0.55;
      const cy1 = startY + Math.sin(angle + 0.6) * len * 0.55;
      const endX = startX + Math.cos(angle - 0.25) * len;
      const endY = startY + Math.sin(angle - 0.25) * len;

      ctx.strokeStyle = `rgba(248, 252, 255, ${0.55 + hRand() * 0.35})`;
      ctx.lineWidth = Math.max(1, w * 0.0022);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(cx1, cy1, endX, endY);
      ctx.stroke();
    }
  }

  // 3. Emulsion white dust specks & tiny scratches
  const speckCount = 10 + Math.floor(rand() * 12);
  for (let i = 0; i < speckCount; i++) {
    const sx = rand() * w;
    const sy = rand() * h;
    const r = Math.max(0.8, w * (0.0012 + rand() * 0.0024));
    ctx.fillStyle = `rgba(245, 250, 255, ${0.28 + rand() * 0.55})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Subtle occasional vertical emulsion scratch
  if (rand() > 0.72) {
    const vx = w * (0.05 + rand() * 0.9);
    ctx.strokeStyle = `rgba(240, 246, 255, ${0.14 + rand() * 0.2})`;
    ctx.lineWidth = Math.max(0.8, w * 0.0014);
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    ctx.lineTo(vx + (rand() - 0.5) * 4, h);
    ctx.stroke();
  }

  ctx.restore();
}

// ── Persistent Top-Right Watermark with Vertical Double-Exposure Ghost Echo ──
function drawIlluzionWatermark(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  copy: ResistanceCustomCopy,
  alpha = 1,
  boesmanMode = false
) {
  const unit = Math.min(w, h * 0.5625); // scales gracefully in both 9:16 and 16:9
  const cx = w - unit * 0.16;
  const topY = h * 0.036;

  // In Boesman LC79 mode, render the official razor-crisp white AOR · ABSOLUTE OFFROAD logo
  if (boesmanMode && aoLogoWhiteCanvas) {
    const logoW = unit * 0.26;
    const logoH = logoW * (aoLogoWhiteCanvas.height / Math.max(1, aoLogoWhiteCanvas.width));
    const logoCx = w - unit * 0.175;
    const logoCy = h * 0.032 + logoH * 0.5;

    ctx.save();
    ctx.translate(logoCx, logoCy);
    ctx.globalAlpha = alpha * 0.96;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.drawImage(aoLogoWhiteCanvas, -logoW * 0.5, -logoH * 0.5, logoW, logoH);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.globalAlpha = alpha;

  // 1. Circular double-crescent optical aperture icon
  const iconR = unit * 0.025;
  const iconY = topY + iconR;

  ctx.save();
  ctx.translate(cx, iconY);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(0, 0, iconR, 0, Math.PI * 2);
  ctx.fill();

  // Inner subtle spiral crescent cutlines & vertical almond eye aperture
  ctx.globalCompositeOperation = 'destination-out';
  // Instead of destination-out (which punches canvas bg), draw dark slate core over white circle
  ctx.restore();

  ctx.save();
  ctx.translate(cx, iconY);
  // Crisp white circular emblem with translucent interlocking blades
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(0, 0, iconR, 0, Math.PI * 2);
  ctx.fill();

  // Diagonal optical curve dividers
  ctx.strokeStyle = 'rgba(18, 28, 45, 0.55)';
  ctx.lineWidth = Math.max(1, unit * 0.0022);
  ctx.beginPath();
  ctx.arc(-iconR * 0.25, iconR * 0.15, iconR * 0.8, -Math.PI * 0.55, Math.PI * 0.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(iconR * 0.25, -iconR * 0.15, iconR * 0.8, Math.PI * 0.45, Math.PI * 1.45);
  ctx.stroke();

  // Central vertical almond/eye aperture slot
  ctx.fillStyle = 'rgba(15, 22, 34, 0.88)';
  ctx.beginPath();
  ctx.ellipse(0, 0, iconR * 0.22, iconR * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. ILLUZION wordmark with built-in vertical double-exposure ghost echo!
  const title = (copy.watermarkTitle || 'ILLUZION').toUpperCase();
  const titleY = iconY + iconR + unit * 0.032;
  const titleFontSize = Math.round(unit * 0.036);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${titleFontSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;

  const spacedChars = title.split('');
  const charGap = titleFontSize * 0.18;
  const totalW =
    spacedChars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
    Math.max(0, spacedChars.length - 1) * charGap;

  const drawSpacedWord = (
    yPos: number,
    scaleY: number,
    fill: string,
    shadowAlpha: number
  ) => {
    ctx.save();
    ctx.translate(cx, yPos);
    ctx.scale(1, scaleY);
    ctx.fillStyle = fill;
    if (shadowAlpha > 0) {
      ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlpha})`;
      ctx.shadowBlur = 6;
    }
    let cursorX = -totalW * 0.5;
    for (const ch of spacedChars) {
      const cw = ctx.measureText(ch).width;
      ctx.fillText(ch, cursorX + cw * 0.5, 0);
      cursorX += cw + charGap;
    }
    ctx.restore();
  };

  // Vertical double-exposure ghost echo (top/bottom optical blur duplicate)
  drawSpacedWord(titleY, 1.85, 'rgba(255, 255, 255, 0.22)', 0);
  // Crisp sharp primary wordmark
  drawSpacedWord(titleY, 1.0, '#FFFFFF', 0.45);

  // 3. Tiny wide-tracked CLUB & KITCHEN subtitle
  const sub = (copy.watermarkSub || 'CLUB & KITCHEN').toUpperCase();
  const subY = titleY + unit * 0.028;
  const subSize = Math.round(unit * 0.0125);
  ctx.font = `600 ${subSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 4;
  const subChars = sub.split('');
  const subGap = subSize * 0.26;
  const subW =
    subChars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
    Math.max(0, subChars.length - 1) * subGap;
  let sx = cx - subW * 0.5;
  for (const ch of subChars) {
    const cw = ctx.measureText(ch).width;
    ctx.fillText(ch, sx + cw * 0.5, subY);
    sx += cw + subGap;
  }

  ctx.restore();
}

// ── Kinetic "COMING SOON" Trailer Teaser (Project 19 · 3.85s – 6.15s, Bar 2 Stomp Slam) ──
function drawBoesmanComingSoon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: ResistanceCustomCopy
) {
  const phrase = (copy.artistTitle || '').trim().toUpperCase();
  if (!phrase || t < 3.85 || t >= 6.18) return;

  const unit = Math.min(w, h * 0.5625);
  const cx = w * 0.5;
  const cy = h * 0.5;

  const localT = t - 3.85;
  const totalDur = 2.32;

  // Punchy ease-out quint impact arrival right on Bar 2 stomp (0.00s → 0.34s)
  const inP = clamp(localT / 0.34, 0, 1);
  const easeOutQuint = 1 - Math.pow(1 - inP, 5);

  // Smooth cinematic drift fade-out (1.55s → 2.32s, cleanly gone before Bar 3)
  const outP = clamp((localT - 1.55) / 0.77, 0, 1);
  const easeInOut = outP * outP * (3 - 2 * outP);
  const alpha = clamp(inP * 3.2, 0, 1) * (1 - easeInOut);
  if (alpha <= 0.005) return;

  // Dramatic scale slam-in (1.28 → 1.00) followed by slow forward trailer drift (1.00 → 1.07)
  const scale = lerp(1.28, 1.0, easeOutQuint) + lerp(0, 0.07, localT / totalDur);
  const accentHex = copy.ctaAccentHex || '#DF1827';
  const accentRgb = hexToRgb(accentHex);

  // Subtle horizontal cinema contrast scrim behind the title so it pops cleanly over full-color triptychs
  ctx.save();
  const scrimH = unit * 0.34;
  const scrimGrad = ctx.createLinearGradient(0, cy - scrimH * 0.6, 0, cy + scrimH * 0.6);
  scrimGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  scrimGrad.addColorStop(0.5, `rgba(0, 0, 0, ${0.46 * alpha})`);
  scrimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = scrimGrad;
  ctx.fillRect(0, cy - scrimH * 0.6, w, scrimH * 1.2);
  ctx.restore();

  // Compute distinct heavy italic Playfair Display typography with dynamic widening tracking
  let fontSize = Math.round(unit * 0.098);
  const chars = phrase.split('');
  const trackFactor = lerp(0.015, 0.085, clamp(localT / totalDur, 0, 1)) + easeInOut * 0.04;

  const measureTracked = (fs: number) => {
    ctx.font = `italic 900 ${fs}px "Playfair Display", Georgia, serif`;
    const gap = fs * trackFactor;
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const total =
      widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * gap;
    return { widths, gap, total };
  };

  let m = measureTracked(fontSize);
  const maxW = w * 0.86;
  if (m.total > maxW && m.total > 0) {
    fontSize = Math.max(18, Math.round(fontSize * (maxW / m.total)));
    m = measureTracked(fontSize);
  }

  const drawTrackedText = (
    offsetX: number,
    offsetY: number,
    scaleMul: number,
    fillStyle: string | CanvasGradient,
    fillAlpha: number,
    shadowBlur = 0
  ) => {
    if (fillAlpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = fillAlpha;
    ctx.translate(cx + offsetX, cy + offsetY);
    ctx.scale(scale * scaleMul, scale * scaleMul);
    ctx.transform(1, 0, -0.07, 1, 0, 0);
    ctx.font = `italic 900 ${fontSize}px "Playfair Display", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fillStyle;
    if (shadowBlur > 0) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.68)';
      ctx.shadowBlur = shadowBlur;
      ctx.shadowOffsetY = 3;
    }
    let cursorX = -m.total * 0.5;
    for (let i = 0; i < chars.length; i++) {
      const cw = m.widths[i];
      ctx.fillText(chars[i], cursorX + cw * 0.5, 0);
      cursorX += cw + m.gap;
    }
    ctx.restore();
  };

  // 1. High-energy converging kinetic echoes during impact slam (first 0.34s)
  const echoFade = (1 - easeOutQuint) * alpha;
  if (echoFade > 0.01) {
    const spreadX = unit * 0.055 * (1 - easeOutQuint);
    drawTrackedText(
      spreadX,
      0,
      1.04 + 0.08 * (1 - easeOutQuint),
      `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.85)`,
      echoFade * 0.72
    );
    drawTrackedText(
      -spreadX,
      0,
      1.03 + 0.05 * (1 - easeOutQuint),
      'rgba(255, 255, 255, 0.75)',
      echoFade * 0.45
    );
  }

  // 2. Main crisp white Playfair Display heavy italic title with metallic glint gradient sweep
  const glintP = clamp((localT - 0.28) / 0.72, -0.3, 1.3);
  const glintGrad = ctx.createLinearGradient(-m.total * 0.6, -fontSize * 0.4, m.total * 0.6, fontSize * 0.4);
  const gCenter = clamp(glintP, 0, 1);
  if (localT >= 0.28 && localT <= 1.05) {
    const lo = clamp(gCenter - 0.16, 0, 1);
    const hi = clamp(gCenter + 0.16, 0, 1);
    glintGrad.addColorStop(0, '#E8ECF2');
    glintGrad.addColorStop(lo, '#F2F5FA');
    glintGrad.addColorStop(gCenter, '#FFFFFF');
    glintGrad.addColorStop(hi, '#F2F5FA');
    glintGrad.addColorStop(1, '#E8ECF2');
  } else {
    glintGrad.addColorStop(0, '#FFFFFF');
    glintGrad.addColorStop(1, '#FFFFFF');
  }
  drawTrackedText(0, 0, 1.0, glintGrad, alpha, 16);

  // 3. Center-out crimson laser slash below + subtle micro-hairline above
  const barIn = clamp(localT / 0.26, 0, 1);
  const barEase = 1 - Math.pow(1 - barIn, 4);
  const barW = m.total * 0.68 * barEase * (1 - easeInOut * 0.65);
  if (barW > 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    // Glowing red underline bar
    ctx.shadowColor = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.85)`;
    ctx.shadowBlur = 12;
    ctx.fillStyle = accentHex;
    const barH = Math.max(3, unit * 0.0055);
    const barY = cy + fontSize * 0.68 * scale;
    ctx.fillRect(cx - barW * 0.5, barY, barW, barH);

    // Subtle crisp white pinpoint hairline above
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    const topW = barW * 0.42;
    const topY = cy - fontSize * 0.72 * scale;
    ctx.fillRect(cx - topW * 0.5, topY, topW, Math.max(1.2, unit * 0.0022));
    ctx.restore();
  }
}

// ── Dedicated Official Absolute Offroad Logo Outro (Project 19 · 25.39s – 28.00s) ──
function drawBoesmanLogoOutro(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: ResistanceCustomCopy
) {
  if (t < 25.39) return;

  const unit = Math.min(w, h * 0.5625);
  const cx = w * 0.5;
  const cy = h * 0.5;

  const enterP = clamp((t - 25.39) / 0.4, 0, 1);
  const easeOut = 1 - Math.pow(1 - enterP, 3);
  const exitFade = t > 27.7 ? clamp(1 - (t - 27.7) / 0.3, 0, 1) : 1;
  const masterAlpha = easeOut * exitFade;

  ctx.save();
  ctx.globalAlpha = masterAlpha;

  // Subtle dark radial studio glow behind the white AOR emblem
  const halo = ctx.createRadialGradient(cx, cy, unit * 0.04, cx, cy, unit * 0.58);
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.075)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  const scale = lerp(0.93, 1.0, easeOut);
  const kicker = (copy.ctaKicker || '').trim().toUpperCase();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Official AOR · ABSOLUTE OFFROAD Logo (/assets/ao-logo.jpg matted pure white)
  const logoW = Math.min(w * 0.72, unit * 0.74);
  let logoH = logoW * 0.42;

  if (aoLogoWhiteCanvas) {
    logoH = logoW * (aoLogoWhiteCanvas.height / Math.max(1, aoLogoWhiteCanvas.width));
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 18;
    ctx.drawImage(aoLogoWhiteCanvas, -logoW * 0.5, -logoH * 0.5, logoW, logoH);
    ctx.restore();
  } else {
    // Clean typographic fallback only during the single millisecond before ao-logo.jpg finishes decoding
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(unit * 0.14)}px "Archivo", sans-serif`;
    ctx.fillText('AOR', 0, -unit * 0.03);
    ctx.font = `700 ${Math.round(unit * 0.036)}px "Archivo", sans-serif`;
    ctx.fillText('ABSOLUTE OFFROAD', 0, unit * 0.06);
  }

  // Optional crisp kicker above the official logo
  if (kicker.length > 0) {
    const kickerSize = Math.round(unit * 0.022);
    const kickerY = -logoH * 0.5 - unit * 0.068;
    ctx.font = `600 ${kickerSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fillText(kicker, 0, kickerY);

    const kWidth = ctx.measureText(kicker).width;
    const dashLen = unit * 0.032 * easeOut;
    const dashPad = unit * 0.018;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = Math.max(1, unit * 0.0022);
    ctx.beginPath();
    ctx.moveTo(-kWidth * 0.5 - dashPad - dashLen, kickerY);
    ctx.lineTo(-kWidth * 0.5 - dashPad, kickerY);
    ctx.moveTo(kWidth * 0.5 + dashPad, kickerY);
    ctx.lineTo(kWidth * 0.5 + dashPad + dashLen, kickerY);
    ctx.stroke();
  }

  // Expanding crimson accent hairline beneath the official logo
  const accentLineW = logoW * 0.42 * easeOut;
  const accentLineY = logoH * 0.5 + unit * 0.056;
  ctx.fillStyle = copy.ctaAccentHex || '#DF1827';
  ctx.fillRect(-accentLineW * 0.5, accentLineY, accentLineW, Math.max(2.5, unit * 0.005));

  ctx.restore();
  ctx.restore();
}

// ── Center Hard-Cut Typography & Partner / Ticket Badges ────────────────────
function drawCenterTypographyAndBadges(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  copy: ResistanceCustomCopy,
  layers: ResistanceLayerFlags,
  boesmanMode = false
) {
  const unit = Math.min(w, h * 0.5625);
  const cx = w * 0.5;
  const cy = h * 0.5;

  // 1. "RESISTANCE" (0.167s–2.767s) / "BOESMAN" (0.77s Bar 1 stomp – 3.80s)
  const openerText = (copy.openerTitle || '').trim().toUpperCase();
  const openerVisible = boesmanMode ? t >= 0.77 && t < 3.8 : t >= 0.167 && t < 2.767;
  if (layers.kineticTypography && openerText.length > 0 && openerVisible) {
    ctx.save();
    let titleSize = Math.round(unit * 0.118);
    ctx.font = `400 ${titleSize}px "Anton", "Archivo", Impact, sans-serif`;
    const measured = ctx.measureText(openerText).width * 0.95;
    const maxW = w * 0.88;
    if (measured > maxW && measured > 0) {
      titleSize = Math.round(titleSize * (maxW / measured));
      ctx.font = `400 ${titleSize}px "Anton", "Archivo", Impact, sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 14;
    // Slight horizontal scale to match exact condensed proportions
    ctx.translate(cx, cy + h * 0.005);
    ctx.scale(0.95, 1.04);
    ctx.fillText(openerText, 0, 0);
    ctx.restore();
  }

  // In Boesman mode: kinetic "COMING SOON" teaser right after BOESMAN, then pure footage until the AOR Logo Outro
  if (boesmanMode) {
    if (layers.kineticTypography) {
      drawBoesmanComingSoon(ctx, w, h, t, copy);
    }
    if (layers.brandBadges) {
      drawBoesmanLogoOutro(ctx, w, h, t, copy);
    }
    return;
  }

  // 2. "FEATURING / ZEPHYRTONE" — Pre-lap hard snap-in at 4.400s (n=132), snap-off at 9.733s (n=292)
  const featLabel = (copy.featuringLabel || '').trim().toUpperCase();
  const artist = (copy.artistTitle || '').trim().toUpperCase();
  if (
    layers.kineticTypography &&
    (featLabel.length > 0 || artist.length > 0) &&
    t >= 4.4 &&
    t < 9.733
  ) {
    ctx.save();
    const baseY = cy + h * 0.052;

    if (featLabel.length > 0) {
      // Ultra-wide-tracked FEATURING micro-header
      const featSize = Math.round(unit * 0.0175);
      ctx.font = `500 ${featSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 6;

      const fChars = featLabel.split('');
      const fGap = featSize * 0.85;
      const fTotal =
        fChars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
        Math.max(0, fChars.length - 1) * fGap;
      let fx = cx - fTotal * 0.5;
      const featY = baseY - unit * 0.072;
      for (const ch of fChars) {
        const cw = ctx.measureText(ch).width;
        ctx.fillText(ch, fx + cw * 0.5, featY);
        fx += cw + fGap;
      }
    }

    if (artist.length > 0) {
      // Calligraphic heavy italic serif display wordmark (ZEPHYRTONE)
      ctx.save();
      let artSize = Math.round(unit * 0.118);
      ctx.font = `italic 900 ${artSize}px "Playfair Display", Georgia, serif`;
      const measured = ctx.measureText(artist).width;
      const maxW = w * 0.88;
      if (measured > maxW && measured > 0) {
        artSize = Math.round(artSize * (maxW / measured));
        ctx.font = `italic 900 ${artSize}px "Playfair Display", Georgia, serif`;
      }
      ctx.translate(cx, baseY);
      // Subtle calligraphic forward slant matching the custom Zephyrtone swash lockup
      ctx.transform(1, 0, -0.1, 1.02, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 12;
      ctx.fillText(artist, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  // 3. Split-Column Event Date & Time: "Saturday / 06/07" (left) | "8PM / ONWARDS" (right)
  // Hard snap-in at 11.167s (n=335), snap-off at 13.133s (n=394)
  const d1 = (copy.dateLine1 || '').trim();
  const d2 = (copy.dateLine2 || '').trim();
  const t1 = (copy.timeLine1 || '').trim();
  const t2 = (copy.timeLine2 || '').trim();
  if (
    layers.kineticTypography &&
    (d1 || d2 || t1 || t2) &&
    t >= 11.167 &&
    t < 13.133
  ) {
    const marginX = w * 0.068;
    const row1Y = cy - unit * 0.015;
    const row2Y = cy + unit * 0.048;

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(8, 14, 26, 0.52)';
    ctx.shadowBlur = 8;

    // Left column (left-aligned)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (d1) {
      ctx.font = `300 ${Math.round(unit * 0.046)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillText(d1, marginX, row1Y);
    }
    if (d2) {
      ctx.font = `700 ${Math.round(unit * 0.056)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillText(d2, marginX, row2Y);
    }

    // Right column (right-aligned)
    ctx.textAlign = 'right';
    if (t1) {
      ctx.font = `300 ${Math.round(unit * 0.042)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillText(t1, w - marginX, row1Y);
    }
    if (t2) {
      ctx.font = `500 ${Math.round(unit * 0.042)}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      ctx.fillText(t2.toUpperCase(), w - marginX, row2Y);
    }

    ctx.restore();
  }

  // 4. Centered 3-Line Table Reservation Block (14.167s – 16.267s)
  const l1 = (copy.infoLine1 || '').trim();
  const l2 = (copy.infoLine2 || '').trim();
  const l3 = (copy.infoLine3 || '').trim();
  if (
    layers.kineticTypography &&
    (l1 || l2 || l3) &&
    t >= 14.167 &&
    t < 16.267
  ) {
    let fontSize = Math.round(unit * 0.0365);

    ctx.save();
    ctx.font = `400 ${fontSize}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    const maxLineW = Math.max(
      ctx.measureText(l1).width,
      ctx.measureText(l2).width,
      ctx.measureText(l3).width
    );
    if (maxLineW > w * 0.88 && maxLineW > 0) {
      fontSize = Math.round(fontSize * ((w * 0.88) / maxLineW));
      ctx.font = `400 ${fontSize}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    }
    const lineGap = fontSize * 1.42;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(6, 12, 24, 0.58)';
    ctx.shadowBlur = 9;

    if (l1) ctx.fillText(l1, cx, cy - lineGap);
    if (l2) ctx.fillText(l2, cx, cy);
    if (l3) ctx.fillText(l3, cx, cy + lineGap);
    ctx.restore();
  }

  // 5. "∞ incognito" Partner Lockup — Pre-lap snap-in at 16.600s (n=498), snap-off at 18.167s (n=545)
  const partner = (copy.partnerName || '').trim();
  if (layers.brandBadges && partner.length > 0 && t >= 16.6 && t < 18.167) {
    let fontSize = Math.round(unit * 0.056);

    ctx.save();
    ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
    let textW = ctx.measureText(partner).width;
    let infW = unit * 0.092;
    let gap = unit * 0.016;
    let totalW = infW + gap + textW;
    if (totalW > w * 0.86 && totalW > 0) {
      const fitScale = (w * 0.86) / totalW;
      fontSize = Math.round(fontSize * fitScale);
      infW *= fitScale;
      gap *= fitScale;
      ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
      textW = ctx.measureText(partner).width;
      totalW = infW + gap + textW;
    }
    const startX = cx - totalW * 0.5;

    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 8;

    // Geometric crisp white infinity symbol (∞)
    const loopR = infW * 0.24;
    const infCx = startX + infW * 0.5;
    const infCy = cy + unit * 0.002;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2.5, unit * 0.009);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(infCx, infCy);
    ctx.bezierCurveTo(
      infCx - loopR * 0.65,
      infCy - loopR * 1.35,
      infCx - loopR * 2.15,
      infCy - loopR * 1.15,
      infCx - loopR * 2.0,
      infCy
    );
    ctx.bezierCurveTo(
      infCx - loopR * 2.15,
      infCy + loopR * 1.15,
      infCx - loopR * 0.65,
      infCy + loopR * 1.35,
      infCx,
      infCy
    );
    ctx.bezierCurveTo(
      infCx + loopR * 0.65,
      infCy - loopR * 1.35,
      infCx + loopR * 2.15,
      infCy - loopR * 1.15,
      infCx + loopR * 2.0,
      infCy
    );
    ctx.bezierCurveTo(
      infCx + loopR * 2.15,
      infCy + loopR * 1.15,
      infCx + loopR * 0.65,
      infCy + loopR * 1.35,
      infCx,
      infCy
    );
    ctx.stroke();

    // Lowercase rounded geometric "incognito"
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(partner, startX + infW + gap, cy);
    ctx.restore();
  }

  // 6. "— GET TICKETS ONLY ON —" + "bookmyshow" Pill Badge (21.000s – 22.333s)
  // Sits ABOVE color grade so the vibrant red ticket (#DF1827) is the sole chromatic pop!
  if (layers.brandBadges && t >= 21.0) {
    // Gentle fade-out on the very last 0.14s of the video
    const badgeAlpha = t > 22.18 ? clamp(1 - (t - 22.18) / 0.15, 0, 1) : 1;
    const badgeY = cy + h * 0.015;

    ctx.save();
    ctx.globalAlpha = badgeAlpha;

    // Top kicker: "— GET TICKETS ONLY ON —"
    const kicker = (copy.ctaKicker || 'GET TICKETS ONLY ON').toUpperCase();
    const kickerSize = Math.round(unit * 0.022);
    const kickerY = badgeY - unit * 0.068;
    ctx.font = `600 ${kickerSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 5;
    ctx.fillText(kicker, cx, kickerY);

    const kWidth = ctx.measureText(kicker).width;
    const dashLen = unit * 0.028;
    const dashPad = unit * 0.016;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = Math.max(1, unit * 0.0024);
    ctx.beginPath();
    ctx.moveTo(cx - kWidth * 0.5 - dashPad - dashLen, kickerY);
    ctx.lineTo(cx - kWidth * 0.5 - dashPad, kickerY);
    ctx.moveTo(cx + kWidth * 0.5 + dashPad, kickerY);
    ctx.lineTo(cx + kWidth * 0.5 + dashPad + dashLen, kickerY);
    ctx.stroke();

    const leftWord = copy.ctaBrandLeft || 'book';
    const midWord = copy.ctaBrandMid || 'my';
    const rightWord = copy.ctaBrandRight || 'show';

    let wordSize = Math.round(unit * 0.044);
    let innerGap = unit * 0.008;
    const measurePillLockup = (ws: number, ig: number) => {
      ctx.font = `600 ${ws}px "Archivo", "Plus Jakarta Sans", sans-serif`;
      const lW = ctx.measureText(leftWord).width;
      const rW = ctx.measureText(rightWord).width;
      ctx.font = `700 ${Math.round(ws * 0.86)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
      const mW = ctx.measureText(midWord).width;
      const tW = Math.max(unit * 0.068 * (ws / (unit * 0.044)), mW + ws * 0.44);
      const tH = ws * 1.28;
      return { lW, rW, tW, tH, total: lW + ig + tW + ig + rW };
    };

    let m = measurePillLockup(wordSize, innerGap);
    const maxPillContentW = w * 0.78;
    if (m.total > maxPillContentW && m.total > 0) {
      const shrink = maxPillContentW / m.total;
      wordSize = Math.max(12, Math.round(wordSize * shrink));
      innerGap *= shrink;
      m = measurePillLockup(wordSize, innerGap);
    }

    const leftW = m.lW;
    const rightW = m.rW;
    const ticketW = m.tW;
    const ticketH = m.tH;
    const lockupW = m.total;

    // Pure white rounded capsule pill
    const pillW = Math.min(w * 0.9, Math.max(unit * 0.34, lockupW + unit * 0.088));
    const pillH = Math.max(unit * 0.088, ticketH + unit * 0.03);
    const pillR = pillH * 0.26;
    const pillX = cx - pillW * 0.5;
    const pillY = badgeY - pillH * 0.5;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillR);
    ctx.fill();
    ctx.restore();

    const startX = cx - lockupW * 0.5;

    ctx.font = `600 ${wordSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'left';
    ctx.fillText(leftWord, startX, badgeY + 1);

    const tCx = startX + leftW + innerGap + ticketW * 0.5;
    const tCy = badgeY;
    ctx.save();
    ctx.translate(tCx, tCy);
    ctx.rotate(0.2);
    ctx.fillStyle = copy.ctaAccentHex || '#DF1827';

    const hw = ticketW * 0.5;
    const hh = ticketH * 0.5;
    const notchR = ticketH * 0.14;
    ctx.beginPath();
    ctx.moveTo(-hw, -hh);
    ctx.lineTo(hw, -hh);
    ctx.lineTo(hw, hh);
    ctx.lineTo(notchR, hh);
    ctx.arc(0, hh, notchR, 0, Math.PI, true);
    ctx.lineTo(-hw, hh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(wordSize * 0.86)}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(midWord, 0, -1);
    ctx.restore();

    ctx.fillStyle = '#111111';
    ctx.textAlign = 'left';
    ctx.font = `600 ${wordSize}px "Archivo", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(rightWord, startX + leftW + innerGap + ticketW + innerGap, badgeY + 1);

    ctx.restore();
  }
}

// ── Master 60fps Canvas Frame Renderer ──────────────────────────────────────
export function renderResistanceFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: ResistanceLayerFlags,
  copy: ResistanceCustomCopy,
  _aspect: AspectMode,
  customPhotos?: HTMLImageElement[],
  boesmanMode = false
): void {
  ensurePlatesLoaded(boesmanMode);

  const activeDuration = boesmanMode ? BOESMAN_RESISTANCE_DURATION : RESISTANCE_DURATION;
  const t = ((timeSec % activeDuration) + activeDuration) % activeDuration;

  // Pick dedicated smooth-paced Boesman timeline or exact 1:1 Resistance timeline
  const bShot = boesmanMode ? getActiveBoesmanResistanceShot(t) : null;
  const rShot = boesmanMode ? null : getActiveResistanceShot(t);

  const shotStart = bShot ? bShot.start : rShot!.start;
  const shotEnd = bShot ? bShot.end : rShot!.end;
  const shotLayout = bShot ? bShot.layout : rShot!.layout;
  const shotZoomFrom = bShot ? bShot.zoomFrom : rShot!.zoomFrom;
  const shotZoomTo = bShot ? bShot.zoomTo : rShot!.zoomTo;
  const shotPanXFrom = bShot ? bShot.panXFrom ?? 0 : rShot!.panXFrom ?? 0;
  const shotPanXTo = bShot ? bShot.panXTo ?? 0 : rShot!.panXTo ?? 0;
  const shotPanYFrom = bShot ? bShot.panYFrom ?? 0 : rShot!.panYFrom ?? 0;
  const shotPanYTo = bShot ? bShot.panYTo ?? 0 : rShot!.panYTo ?? 0;
  const shotWhipBlur = bShot ? bShot.whipBlur ?? 0 : rShot!.whipBlur ?? 0;
  const shotStutterFps = bShot ? bShot.stutterFps : rShot!.stutterFps;
  const shotRegime: ResistanceColorRegime = rShot ? rShot.regime : 'steelBlue';
  const shotExposureBoost = rShot ? rShot.exposureBoost ?? 0 : 0;

  // Compute local shot progress with optional analog stutter quantization
  const shotDur = Math.max(0.033, shotEnd - shotStart);
  let localElapsed = clamp(t - shotStart, 0, shotDur);
  if (layers.cameraRamps && shotStutterFps && shotStutterFps > 0) {
    const step = 1 / shotStutterFps;
    localElapsed = Math.floor(localElapsed / step) * step;
  }
  const p = clamp(localElapsed / shotDur, 0, 1);

  // Camera zoom, pan & subtle handheld micro-vibration (gentler in Boesman full-color commercial mode)
  const zoom = layers.cameraRamps ? lerp(shotZoomFrom, shotZoomTo, p) : 1.0;
  const shakeAmt = boesmanMode ? 0.65 : 1.0;
  const shakeX = layers.cameraRamps ? Math.sin(t * 27.3) * 1.8 * shakeAmt : 0;
  const shakeY = layers.cameraRamps ? Math.cos(t * 21.7) * 1.4 * shakeAmt : 0;
  const panX = layers.cameraRamps ? lerp(shotPanXFrom, shotPanXTo, p) + shakeX : 0;
  const panY = layers.cameraRamps ? lerp(shotPanYFrom, shotPanYTo, p) + shakeY : 0;
  const whipBlur = layers.cameraRamps ? shotWhipBlur : 0;

  // Clear base frame
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, width, height);

  // ── LAYER 1 & 2: Footage Plate + 3-Panel Stacked Horizontal Triptych ──────
  const useTriptych = layers.triptychSplits && shotLayout === 'triptych3';
  const pickedShot = layers.footagePlates
    ? bShot
      ? getBoesmanShotImage(bShot.file, bShot.focalY, bShot.slotGroup, customPhotos)
      : getShotImage(rShot!, customPhotos)
    : { img: null, focalY: 0.5 };
  const img = pickedShot.img;
  const focalY = pickedShot.focalY;

  const staging = getOffscreen(width, height);
  const targetCtx = staging ? staging.ctx : ctx;

  targetCtx.save();
  targetCtx.fillStyle = '#050507';
  targetCtx.fillRect(0, 0, width, height);

  if (boesmanMode) {
    // Full natural color! Optional crisp contrast/saturation punch with ZERO B&W or blue tint
    targetCtx.filter = layers.colorGrading ? 'contrast(1.06) saturate(1.08)' : 'none';
  } else if (layers.colorGrading) {
    const contrast = shotRegime === 'pureBW' ? 1.24 : shotRegime === 'iceBlue' ? 1.18 : 1.14;
    const bright = shotRegime === 'iceBlue' ? 1.08 : shotRegime === 'slate' ? 0.86 : 1.0;
    targetCtx.filter = `grayscale(1) contrast(${contrast}) brightness(${bright})`;
  } else {
    targetCtx.filter = 'none';
  }

  if (useTriptych) {
    const divider = Math.max(2, Math.round(height * 0.0028));
    const bandH = Math.floor((height - divider * 2) / 3);
    for (let row = 0; row < 3; row++) {
      const y = row * (bandH + divider);
      const h = row === 2 ? height - y : bandH;
      if (img) {
        drawImageCover(targetCtx, img, 0, y, width, h, zoom, panX, panY, whipBlur, focalY);
      } else {
        drawFallbackConcertStage(targetCtx, 0, y, width, h, t);
      }
    }
    // Crisp black celluloid film-gate dividers between the 3 stacked strips
    targetCtx.filter = 'none';
    targetCtx.fillStyle = '#000000';
    targetCtx.fillRect(0, bandH, width, divider);
    targetCtx.fillRect(0, bandH * 2 + divider, width, divider);
  } else {
    if (img) {
      drawImageCover(targetCtx, img, 0, 0, width, height, zoom, panX, panY, whipBlur, focalY);
    } else {
      drawFallbackConcertStage(targetCtx, 0, 0, width, height, t);
    }
  }
  targetCtx.restore();

  if (staging) {
    ctx.drawImage(staging.canvas, 0, 0);
  }

  // ── LAYER 3: Dynamic Color Grading Pass (Project 18 only; Boesman stays full natural color!)
  if (!boesmanMode && layers.colorGrading) {
    applyColorGrade(ctx, width, height, shotRegime, copy.gradeTintHex, shotExposureBoost);
  }

  // ── LAYER 4: Beat-Synced Strobes & Transition Flashes ─────────────────────
  if (layers.strobeFlashes) {
    drawFlashEvents(
      ctx,
      width,
      height,
      t,
      shotRegime,
      boesmanMode ? BOESMAN_RESISTANCE_FLASHES : RESISTANCE_FLASHES,
      boesmanMode
    );
  }

  // ── LAYER 5: Continuous 16mm / Super-8 Analog Film Damage Overlay ─────────
  // Hide film damage cleanly during the final obsidian AOR logo outro in Boesman mode
  if (layers.analogFilmDamage && (!boesmanMode || t < 25.32)) {
    drawAnalogFilmDamage(ctx, width, height, t);
  }

  // Subtle dark edge vignette matching cinema lens falloff
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.38,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, boesmanMode ? 'rgba(0, 0, 0, 0.28)' : 'rgba(2, 5, 12, 0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  // Smooth footage fade-out to deep obsidian black right into the final crash hit (25.39s)
  if (boesmanMode) {
    if (t > 25.05) {
      const fadeP = clamp((t - 25.05) / 0.36, 0, 1);
      ctx.fillStyle = `rgba(5, 5, 7, ${fadeP})`;
      ctx.fillRect(0, 0, width, height);
    }
  } else if (t > 21.85) {
    const fadeP = clamp((t - 21.85) / 0.46, 0, 1);
    ctx.fillStyle = `rgba(0, 0, 0, ${fadeP})`;
    ctx.fillRect(0, 0, width, height);
  }

  // ── LAYER 6: Center Typography & Dedicated Absolute Offroad Logo Outro ────
  drawCenterTypographyAndBadges(ctx, width, height, t, copy, layers, boesmanMode);

  // ── LAYER 7: Persistent Top-Right Official Watermark ──────────────────────
  if (layers.brandBadges) {
    // In Boesman mode, fade out the small top-right logo as the large centered AOR Outro enters
    const wmAlpha = boesmanMode
      ? t > 25.05
        ? clamp(1 - (t - 25.05) / 0.28, 0, 1)
        : 1
      : t > 22.16
      ? clamp(1 - (t - 22.16) / 0.16, 0, 1)
      : 1;
    if (wmAlpha > 0.01) {
      drawIlluzionWatermark(ctx, width, height, copy, wmAlpha, boesmanMode);
    }
  }
}
