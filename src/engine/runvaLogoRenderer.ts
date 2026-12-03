function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
import {
  RUNVA_LOGO_DURATION,
  RUNVA_LOGO_PNG_URL,
  RUNVA_LOGO_THEMES,
  RunvaLogoCustomCopy,
  RunvaLogoLayerFlags,
  RunvaLogoTheme,
} from './runvaLogoTimeline';

// Normalized glyph X slices measured directly on the 3006x708 Runva PNG
const GLYPH_RANGES: readonly [number, number][] = [
  [0.008, 0.229], // R
  [0.238, 0.411], // u
  [0.440, 0.613], // n
  [0.618, 0.805], // v
  [0.820, 0.994], // a
];

// Normalized R monogram crop inside 3006x708 Runva PNG
const R_CROP = {
  sx: 20 / 3006,
  sy: 4 / 708,
  sw: 672 / 3006,
  sh: 692 / 708,
};

interface CachedTintSet {
  wordSolid: HTMLCanvasElement;
  wordOutline: HTMLCanvasElement;
  rSolid: HTMLCanvasElement;
  rOutline: HTMLCanvasElement;
}

class RunvaSpriteBank {
  private img: HTMLImageElement | null = null;
  private ready = false;
  private loading = false;
  private baseWord: HTMLCanvasElement | null = null;
  private baseWordEdge: HTMLCanvasElement | null = null;
  private baseR: HTMLCanvasElement | null = null;
  private baseREdge: HTMLCanvasElement | null = null;
  private tintCache = new Map<string, CachedTintSet>();

  public ensureLoaded(): boolean {
    if (this.ready) return true;
    if (!this.loading && typeof Image !== 'undefined') {
      this.loading = true;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        this.img = img;
        this.buildBaseCanvases(img);
        this.ready = true;
      };
      img.src = RUNVA_LOGO_PNG_URL;
    }
    return false;
  }

  private buildBaseCanvases(img: HTMLImageElement): void {
    // Wordmark base at 1504x354 (crisp 2x display resolution)
    const ww = 1504;
    const wh = 354;
    const wordCanvas = document.createElement('canvas');
    wordCanvas.width = ww;
    wordCanvas.height = wh;
    const wctx = wordCanvas.getContext('2d')!;
    wctx.drawImage(img, 0, 0, ww, wh);
    this.baseWord = wordCanvas;
    this.baseWordEdge = this.extractEdgeCanvas(wordCanvas, 2);

    // R Monogram base at 480x494
    const rw = 480;
    const rh = Math.round(rw * ((R_CROP.sh * img.naturalHeight) / (R_CROP.sw * img.naturalWidth)));
    const rCanvas = document.createElement('canvas');
    rCanvas.width = rw;
    rCanvas.height = rh;
    const rctx = rCanvas.getContext('2d')!;
    rctx.drawImage(
      img,
      R_CROP.sx * img.naturalWidth,
      R_CROP.sy * img.naturalHeight,
      R_CROP.sw * img.naturalWidth,
      R_CROP.sh * img.naturalHeight,
      0,
      0,
      rw,
      rh
    );
    this.baseR = rCanvas;
    this.baseREdge = this.extractEdgeCanvas(rCanvas, 2);
  }

  // Crisp alpha-boundary wireframe extraction (1-pass erosion difference)
  private extractEdgeCanvas(src: HTMLCanvasElement, thickness = 2): HTMLCanvasElement {
    const w = src.width;
    const h = src.height;
    const sctx = src.getContext('2d')!;
    const srcData = sctx.getImageData(0, 0, w, h).data;

    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const octx = out.getContext('2d')!;
    const outImg = octx.createImageData(w, h);
    const dst = outImg.data;

    const thresh = 110;
    for (let y = thickness; y < h - thickness; y++) {
      for (let x = thickness; x < w - thickness; x++) {
        const idx = (y * w + x) * 4;
        const a = srcData[idx + 3];
        if (a < thresh) continue;
        // Check if any neighbor at radius `thickness` is transparent
        const aL = srcData[(y * w + (x - thickness)) * 4 + 3];
        const aR = srcData[(y * w + (x + thickness)) * 4 + 3];
        const aU = srcData[((y - thickness) * w + x) * 4 + 3];
        const aD = srcData[((y + thickness) * w + x) * 4 + 3];
        const aUL = srcData[((y - thickness) * w + (x - thickness)) * 4 + 3];
        const aDR = srcData[((y + thickness) * w + (x + thickness)) * 4 + 3];
        if (
          aL < thresh ||
          aR < thresh ||
          aU < thresh ||
          aD < thresh ||
          aUL < thresh ||
          aDR < thresh
        ) {
          dst[idx] = 255;
          dst[idx + 1] = 255;
          dst[idx + 2] = 255;
          dst[idx + 3] = 255;
        }
      }
    }
    octx.putImageData(outImg, 0, 0);
    return out;
  }

  private tintCanvas(src: HTMLCanvasElement, color: string): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(src, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'source-over';
    return c;
  }

  public getTinted(color: string): CachedTintSet | null {
    if (!this.ready || !this.baseWord || !this.baseWordEdge || !this.baseR || !this.baseREdge) {
      return null;
    }
    const existing = this.tintCache.get(color);
    if (existing) return existing;
    if (this.tintCache.size > 24) {
      const firstKey = this.tintCache.keys().next().value;
      if (firstKey) this.tintCache.delete(firstKey);
    }
    const set: CachedTintSet = {
      wordSolid: this.tintCanvas(this.baseWord, color),
      wordOutline: this.tintCanvas(this.baseWordEdge, color),
      rSolid: this.tintCanvas(this.baseR, color),
      rOutline: this.tintCanvas(this.baseREdge, color),
    };
    this.tintCache.set(color, set);
    return set;
  }
}

const spriteBank = new RunvaSpriteBank();

// Deterministic pseudo-random helper for frame-locked kinetic glitch stability
function hash1(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Steep snappy motion curves matching After Effects speed graphs
function easeOutExpo(x: number): number {
  const t = clamp(x, 0, 1);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeInExpo(x: number): number {
  const t = clamp(x, 0, 1);
  return t === 0 ? 0 : Math.pow(2, 10 * t - 10);
}

function easeInOutQuart(x: number): number {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutCubic(x: number): number {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function isValidHex(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim());
}

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function resolveTheme(copy: RunvaLogoCustomCopy): RunvaLogoTheme {
  const base = RUNVA_LOGO_THEMES[copy.themeId] ?? RUNVA_LOGO_THEMES['weave-ice'];
  const custom = copy.customFgHex.trim();
  if (!isValidHex(custom)) return base;
  const isLightFg = hexLuminance(custom) > 0.42;
  return {
    ...base,
    fg: custom,
    accentLine: custom,
    invertBg: custom,
    invertFg: isLightFg ? '#091116' : '#F4F8FB',
  };
}

// Exact Pass-2 reconciled WEAVE polarity-invert flash windows
function isInvertStrobeFrame(t: number): boolean {
  return (
    (t >= 0.0 && t < 0.036) || // f000: 1-frame flash entry
    (t >= 1.4 && t < 1.462) || // f042-43: 2-frame Act 2 Slam #1
    (t >= 1.533 && t < 1.595) || // f046-47: 2-frame Act 2 Slam #2
    (t >= 3.133 && t < 3.175) || // f094: 1-frame Projectile Impact
    (t >= 3.567 && t < 3.628) || // f107-108: 2-frame Wordmark Lock
    (t >= 6.267 && t < 6.305) || // f188: 1-frame Collapse Glitch #1
    (t >= 6.367 && t < 6.405) || // f191: 1-frame Collapse Glitch #2
    (t >= 6.767 && t < 6.828) || // f203-204: 2-frame Zoom Strobe #1
    (t >= 6.9 && t < 6.942) // f207: 1-frame Final Cut Strobe
  );
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawMicroSparks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spreadX: number,
  spreadY: number,
  count: number,
  seed: number,
  color: string,
  unit: number
): void {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const rx = (hash1(seed + i * 7.13) - 0.5) * 2 * spreadX;
    const ry = (hash1(seed + i * 13.71) - 0.5) * 2 * spreadY;
    const sz = lerp(2.0, 5.2, hash1(seed + i * 29.3)) * unit;
    const alpha = lerp(0.35, 0.95, hash1(seed + i * 41.9));
    ctx.globalAlpha = alpha;
    if (i % 3 === 0) {
      // Crisp micro horizontal dash fleck
      ctx.fillRect(cx + rx, cy + ry, sz * 3.4, Math.max(1.2, sz * 0.45));
    } else {
      ctx.fillRect(cx + rx, cy + ry, sz, sz);
    }
  }
  ctx.restore();
}

export function renderRunvaLogoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rawTime: number,
  layers: RunvaLogoLayerFlags,
  copy: RunvaLogoCustomCopy
): void {
  const t = ((rawTime % RUNVA_LOGO_DURATION) + RUNVA_LOGO_DURATION) % RUNVA_LOGO_DURATION;
  const theme = resolveTheme(copy);
  const inverted = layers.invertFlashes && isInvertStrobeFrame(t);

  const bgColor = inverted ? theme.invertBg : theme.bg;
  const fgColor = inverted ? theme.invertFg : theme.fg;

  // Responsive unit & wordmark sizing (cinema-grade in both 16:9 and 9:16)
  const isPortrait = height > width;
  const unit = isPortrait ? width / 720 : Math.min(width / 1280, height / 720);
  const cx = width * 0.5;
  const cy = height * 0.5;

  // Trigger async load of the authentic Runva PNG
  const loaded = spriteBank.ensureLoaded();
  const fgSprites = loaded ? spriteBank.getTinted(fgColor) : null;
  const wmSprites = loaded ? spriteBank.getTinted(theme.watermark) : null;

  // 1. Flat matte background
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle dark matte vignette on non-inverted dark themes (preserves crisp flat aesthetic)
  if (!inverted && theme.id !== 'ardv-light') {
    const vig = ctx.createRadialGradient(
      cx,
      cy,
      Math.min(width, height) * 0.18,
      cx,
      cy,
      Math.max(width, height) * 0.78
    );
    vig.addColorStop(0, 'rgba(255,255,255,0.018)');
    vig.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Giant slow-drifting background watermark (exact WEAVE depth layer)
  if (layers.watermarkParallax && !inverted && wmSprites) {
    ctx.save();
    const driftX = Math.sin(t * 0.55) * 95 * unit + lerp(-120, 120, t / RUNVA_LOGO_DURATION) * unit;
    const driftY = Math.cos(t * 0.42) * 32 * unit;
    const wmH = Math.max(width, height) * 0.92;
    const wmW = wmH * (wmSprites.rSolid.width / wmSprites.rSolid.height);
    ctx.translate(cx + driftX * 0.85, cy + driftY);
    ctx.rotate(-0.14 + Math.sin(t * 0.35) * 0.03);
    ctx.globalAlpha = theme.id === 'ardv-light' ? 0.55 : 0.85;
    ctx.drawImage(wmSprites.rSolid, -wmW * 0.5, -wmH * 0.5, wmW, wmH);

    // Secondary distant angled slash watermark
    ctx.rotate(0.28);
    ctx.globalAlpha = theme.id === 'ardv-light' ? 0.32 : 0.45;
    ctx.drawImage(wmSprites.rOutline, -wmW * 0.42 + 240 * unit, -wmH * 0.48, wmW * 0.9, wmH * 0.9);
    ctx.restore();
  }

  // Helper to draw R monogram (with optional stem/leg piece filter & wireframe ghost)
  const drawRMonogram = (
    x: number,
    y: number,
    h: number,
    rot = 0,
    piece: 'full' | 'left' | 'right' = 'full',
    withGhost = true,
    ghostOffsetX = 0,
    ghostOffsetY = 0
  ) => {
    if (!fgSprites) {
      // Clean geometric fallback for the 1–2 frames before PNG finishes decoding
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = fgColor;
      ctx.font = `900 ${Math.round(h)}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('R', 0, 0);
      ctx.restore();
      return;
    }

    const aspect = fgSprites.rSolid.width / fgSprites.rSolid.height;
    const w = h * aspect;

    // Ghost wireframe trail
    if (withGhost && layers.ghostWireframes) {
      ctx.save();
      ctx.translate(x + ghostOffsetX, y + ghostOffsetY);
      ctx.rotate(rot);
      ctx.globalAlpha = inverted ? 0.36 : theme.ghostAlpha * 1.45;
      ctx.drawImage(fgSprites.rOutline, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
    }

    // Solid R (or isolated stem / diagonal leg piece)
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    if (piece === 'left') {
      ctx.beginPath();
      ctx.rect(-w * 0.52, -h * 0.52, w * 0.44, h * 1.04);
      ctx.clip();
    } else if (piece === 'right') {
      ctx.beginPath();
      ctx.rect(-w * 0.14, -h * 0.52, w * 0.68, h * 1.04);
      ctx.clip();
    }
    ctx.drawImage(fgSprites.rSolid, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  };

  // Helper to draw full Runva wordmark (solid or horizontally strip-sliced!)
  const wordTargetW = isPortrait ? width * 0.78 : Math.min(width * 0.56, 740 * unit);
  const wordAspect = 3006 / 708; // 4.2458
  const wordTargetH = wordTargetW / wordAspect;

  const drawRunvaWordmark = (
    x: number,
    y: number,
    scale = 1,
    glitchAmt = 0, // 0 = perfectly locked, 0..1 = kinetic slice displacement
    seed = 0,
    showWireframeEcho = false
  ) => {
    const w = wordTargetW * scale;
    const h = wordTargetH * scale;
    const left = x - w * 0.5;
    const top = y - h * 0.5;

    if (!fgSprites) {
      ctx.save();
      ctx.fillStyle = fgColor;
      ctx.font = `900 ${Math.round(h * 0.95)}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Runva', x, y);
      ctx.restore();
      return;
    }

    // Optional subtle offset wireframe ghost echo during glitch/lock
    if (showWireframeEcho && layers.ghostWireframes) {
      const gx = (hash1(seed + 19.4) - 0.5) * 44 * glitchAmt * unit;
      const gy = (hash1(seed + 37.2) - 0.5) * 18 * glitchAmt * unit;
      ctx.save();
      ctx.globalAlpha = inverted ? 0.35 : theme.ghostAlpha * 1.5;
      ctx.drawImage(fgSprites.wordOutline, left + gx, top + gy, w, h);
      ctx.restore();
    }

    if (glitchAmt <= 0.002 || !layers.sliceGlitch) {
      ctx.drawImage(fgSprites.wordSolid, left, top, w, h);
      return;
    }

    // Authentic WEAVE horizontal strip-sliced per-glyph reassembly
    const srcW = fgSprites.wordSolid.width;
    const srcH = fgSprites.wordSolid.height;
    const numBands = 7;

    for (let g = 0; g < GLYPH_RANGES.length; g++) {
      const [gx0, gx1] = GLYPH_RANGES[g];
      const glyphW = (gx1 - gx0) * w;
      const glyphBaseX = left + gx0 * w;

      // Per-glyph staggered settle (outer letters fly further during peak glitch)
      const centerDist = Math.abs(g - 2) / 2;
      const glyphKickX =
        (hash1(seed * 1.7 + g * 11.3) - 0.5) * 2 * (140 + centerDist * 165) * glitchAmt * unit;

      for (let b = 0; b < numBands; b++) {
        const by0 = b / numBands;
        const by1 = (b + 1) / numBands;

        // Occasional 1-frame razor dropout during intense glitch (>0.55)
        if (glitchAmt > 0.55 && hash1(seed * 3.1 + g * 19 + b * 7) < 0.18) {
          continue;
        }

        const bandDir = b % 2 === 0 ? 1 : -1;
        const bandJitter =
          bandDir *
          lerp(28, 220, hash1(seed * 2.3 + b * 23.7 + g * 5.1)) *
          Math.pow(glitchAmt, 1.15) *
          unit;

        const sx = gx0 * srcW;
        const sw = (gx1 - gx0) * srcW;
        const sy = by0 * srcH;
        const sh = (by1 - by0) * srcH;

        const dx = glyphBaseX + glyphKickX + bandJitter;
        const dy = top + by0 * h;
        const dh = (by1 - by0) * h + 0.6;

        // Draw crisp wireframe echo on selected high-velocity slices
        if (layers.ghostWireframes && b % 3 === 1 && glitchAmt > 0.25) {
          ctx.save();
          ctx.globalAlpha = inverted ? 0.34 : 0.32;
          ctx.drawImage(
            fgSprites.wordOutline,
            sx,
            sy,
            sw,
            sh,
            dx - bandJitter * 0.45,
            dy,
            glyphW,
            dh
          );
          ctx.restore();
        }

        ctx.drawImage(fgSprites.wordSolid, sx, sy, sw, sh, dx, dy, glyphW, dh);
      }
    }

    // Horizontal razor laser scanlines shooting across the wordmark during slice glitch
    if (layers.speedLines && glitchAmt > 0.08) {
      ctx.save();
      ctx.fillStyle = fgColor;
      const lineCount = Math.round(lerp(2, 9, glitchAmt));
      for (let i = 0; i < lineCount; i++) {
        const ly = y + (hash1(seed * 4.7 + i * 17.3) - 0.5) * h * 1.9;
        const lw = lerp(90, width * 0.62, hash1(seed * 2.9 + i * 31.1)) * glitchAmt;
        const lx = cx + (hash1(seed * 5.3 + i * 11.7) - 0.5) * width * 0.72 - lw * 0.5;
        const lh = lerp(1.2, 4.2, hash1(seed + i * 3.7)) * unit;
        ctx.globalAlpha = lerp(0.35, 0.95, hash1(seed + i * 9.1));
        ctx.fillRect(lx, ly, lw, lh);
      }
      ctx.restore();
    }
  };

  // =========================================================================
  // ACT 1 (0.00s – 1.40s): 1-Frame Flash → Shrinking Canted Tile → Diagonal Plunge
  // =========================================================================
  if (t < 1.4) {
    const angle = -0.44; // ~ -25.2 deg matching WEAVE Pass 2 measurements

    if (t < 0.036) {
      // Pure 1-frame flash entry with subtle ghost square silhouette
      if (layers.ghostWireframes) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.strokeStyle = fgColor;
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 1.6 * unit;
        const sz = 360 * unit;
        drawRoundedRectPath(ctx, -sz * 0.5, -sz * 0.5, sz, sz, 48 * unit);
        ctx.stroke();
        ctx.restore();
      }
    } else if (t < 0.68) {
      // f001–f020: Rounded square rapidly shrinks from 330px down to 112px with wireframe trail
      const p = easeOutExpo((t - 0.036) / (0.68 - 0.036));
      const sz = lerp(330, 112, p) * unit;
      const rad = sz * 0.16;

      // Trailing wireframe echoes (2 steps behind in time)
      if (layers.ghostWireframes) {
        for (let k = 1; k <= 2; k++) {
          const pLag = easeOutExpo(clamp((t - 0.036 - k * 0.045) / (0.68 - 0.036), 0, 1));
          const szLag = lerp(330, 112, pLag) * unit;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle - k * 0.025 * (1 - p));
          ctx.strokeStyle = fgColor;
          ctx.globalAlpha = (0.28 / k) * (1 - p * 0.65);
          ctx.lineWidth = 1.5 * unit;
          drawRoundedRectPath(ctx, -szLag * 0.5, -szLag * 0.5, szLag, szLag, szLag * 0.16);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = fgColor;
      drawRoundedRectPath(ctx, -sz * 0.5, -sz * 0.5, sz, sz, rad);
      ctx.fill();
      ctx.restore();
    } else if (t < 1.22) {
      // f021–f036: Tile stretches into diagonal bar & snaps up-right, holding with micro-drift
      const pSnap = easeOutExpo(clamp((t - 0.68) / 0.18, 0, 1));
      const drift = clamp((t - 0.86) / 0.36, 0, 1);

      const targetX = cx + 195 * unit + drift * 18 * unit;
      const targetY = cy - 175 * unit - drift * 12 * unit;
      const px = lerp(cx, targetX, pSnap);
      const py = lerp(cy, targetY, pSnap);

      // Brief stretch during snap, then tight crisp slanted rectangle at upper-right
      const stretchSpike = Math.sin(pSnap * Math.PI);
      const barW = lerp(112, 86, pSnap) * unit + stretchSpike * 125 * unit;
      const barH = lerp(112, 54, pSnap) * unit - stretchSpike * 22 * unit;
      const rad = Math.min(barW, barH) * 0.24;

      if (layers.ghostWireframes) {
        const pGhost = easeOutExpo(clamp((t - 0.68 - 0.04) / 0.18, 0, 1));
        const gx = lerp(cx, targetX, pGhost);
        const gy = lerp(cy, targetY, pGhost);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(angle);
        ctx.strokeStyle = fgColor;
        ctx.globalAlpha = 0.26;
        ctx.lineWidth = 1.4 * unit;
        drawRoundedRectPath(ctx, -barW * 0.56, -barH * 0.56, barW * 1.12, barH * 1.12, rad);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.fillStyle = fgColor;
      drawRoundedRectPath(ctx, -barW * 0.5, -barH * 0.5, barW, barH, rad);
      ctx.fill();
      ctx.restore();
    } else {
      // f037–f041 (1.22s–1.40s): Plunges aggressively down-left with 3 parallel razor speed-lines!
      const pPlunge = easeInExpo((t - 1.22) / (1.4 - 1.22));
      const startX = cx + 213 * unit;
      const startY = cy - 187 * unit;
      const endX = cx - 42 * unit;
      const endY = cy + 68 * unit;
      const px = lerp(startX, endX, pPlunge);
      const py = lerp(startY, endY, pPlunge);

      const barW = lerp(86, 420, pPlunge) * unit;
      const barH = lerp(54, 18, pPlunge) * unit;

      // 3 parallel diagonal speed-lines
      if (layers.speedLines) {
        ctx.save();
        ctx.translate(cx + 60 * unit, cy - 55 * unit);
        ctx.rotate(angle);
        ctx.fillStyle = fgColor;
        const offsets = [-68, 0, 68];
        offsets.forEach((oy, idx) => {
          const lineLen = lerp(180, 680, pPlunge) * unit * (idx === 1 ? 1.18 : 0.85);
          const lineShift = lerp(140, -180, pPlunge) * unit;
          ctx.globalAlpha = idx === 1 ? 0.9 : 0.42;
          ctx.fillRect(lineShift - lineLen * 0.5, oy * unit, lineLen, (idx === 1 ? 3.2 : 1.6) * unit);
        });
        ctx.restore();
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.fillStyle = fgColor;
      drawRoundedRectPath(ctx, -barW * 0.5, -barH * 0.5, barW, barH, barH * 0.35);
      ctx.fill();
      ctx.restore();
    }
  }

  // =========================================================================
  // ACT 2 (1.40s – 2.20s): Polarity-Invert Strobes & Giant Runva R Monogram Slam
  // =========================================================================
  else if (t < 2.2) {
    const actT = t - 1.4;
    const giantH = isPortrait ? width * 0.54 : height * 0.56;

    // Slight energetic punch-in settling scale after 1.40s slam
    const punchScale = lerp(1.16, 1.0, easeOutExpo(clamp(actT / 0.28, 0, 1)));
    const h = giantH * punchScale;

    // Exact WEAVE rapid piece-flicker choreography across 1.40s–1.83s
    let piece: 'full' | 'left' | 'right' = 'full';
    let gx = 0;
    let gy = 0;

    if (t < 1.462) {
      // Invert strobe #1: Full bold R + diagonal speed-lines slashing behind
      piece = 'full';
      gx = -26 * unit;
      gy = 14 * unit;
      if (layers.speedLines) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.44);
        ctx.fillStyle = fgColor;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(-width * 0.45, -92 * unit, width * 0.9, 2.5 * unit);
        ctx.fillRect(-width * 0.45, 86 * unit, width * 0.9, 2.5 * unit);
        ctx.restore();
      }
    } else if (t < 1.533) {
      // Dark flash: Full R + crisp offset wireframe echo
      piece = 'full';
      gx = 24 * unit;
      gy = -12 * unit;
    } else if (t < 1.595) {
      // Invert strobe #2: Isolated iconic notched diagonal leg (right half) + full wireframe!
      piece = 'right';
      gx = -18 * unit;
      gy = 0;
    } else if (t < 1.66) {
      // Flicker: Left vertical stem + full wireframe
      piece = 'left';
      gx = 20 * unit;
      gy = -8 * unit;
    } else if (t < 1.73) {
      // Flicker: Right notched leg + full wireframe
      piece = 'right';
      gx = -16 * unit;
      gy = 8 * unit;
    } else if (t < 1.80) {
      // Flicker: Full R + dual offset echo
      piece = 'full';
      gx = 14 * unit;
      gy = -6 * unit;
    } else {
      // Clean giant R hold (1.80s–2.20s) with crisp settling echo
      const settle = clamp((t - 1.8) / 0.22, 0, 1);
      piece = 'full';
      gx = lerp(12, 0, easeOutCubic(settle)) * unit;
      gy = lerp(-5, 0, easeOutCubic(settle)) * unit;
    }

    drawRMonogram(cx, cy, h, 0, piece, t < 1.98, gx, gy);

    // Subtle micro-sparks during strobe bursts
    if (layers.microSparks && t < 1.85) {
      const step = Math.floor(t * 24);
      drawMicroSparks(ctx, cx, cy, h * 0.9, h * 0.65, 10, step * 17.3, fgColor, unit);
    }
  }

  // =========================================================================
  // ACT 3 (2.20s – 3.133s): Monogram Snap-Down & Satellite Projectile Strike
  // =========================================================================
  else if (t < 3.133) {
    const giantH = isPortrait ? width * 0.54 : height * 0.56;
    const medH = isPortrait ? width * 0.26 : height * 0.27;

    // Fast snappy scale-down from giant to medium center (2.20s–2.42s)
    const pDown = easeOutExpo(clamp((t - 2.2) / 0.24, 0, 1));
    const curH = lerp(giantH, medH, pDown);

    // Trailing scale-down wireframe echo during snap
    if (layers.ghostWireframes && t < 2.48 && fgSprites) {
      const pLag = easeOutExpo(clamp((t - 2.24) / 0.24, 0, 1));
      const lagH = lerp(giantH, medH, pLag);
      const lagW = lagH * (fgSprites.rOutline.width / fgSprites.rOutline.height);
      ctx.save();
      ctx.globalAlpha = 0.24 * (1 - pDown);
      ctx.drawImage(fgSprites.rOutline, cx - lagW * 0.5, cy - lagH * 0.5, lagW, lagH);
      ctx.restore();
    }

    // Subtle anticipation compression right before projectile strikes at 3.133s
    const preHit = clamp((t - 3.04) / 0.093, 0, 1);
    const scaleX = 1 - preHit * 0.08;
    const scaleY = 1 + preHit * 0.05;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);
    drawRMonogram(0, 0, curH, 0, 'full', false);
    ctx.restore();

    // Satellite rounded tile glides in from far left (2.36s–2.90s), then rockets into R (2.90s–3.133s)
    if (t >= 2.34) {
      const leftEdge = isPortrait ? width * 0.14 : width * 0.11;
      const poiseX = isPortrait ? width * 0.22 : width * 0.19;
      let px = leftEdge;
      let pw = 24 * unit;
      let ph = 24 * unit;
      let alpha = 1;

      if (t < 2.9) {
        const pGlide = easeOutCubic((t - 2.34) / (2.9 - 2.34));
        px = lerp(leftEdge - 60 * unit, poiseX, pGlide);
        alpha = clamp((t - 2.34) / 0.14, 0, 1);
        const bob = Math.sin((t - 2.34) * 5.0) * 2.5 * unit;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fgColor;
        drawRoundedRectPath(ctx, px - pw * 0.5, cy + bob - ph * 0.5, pw, ph, 6 * unit);
        ctx.fill();
        if (layers.ghostWireframes) {
          ctx.strokeStyle = fgColor;
          ctx.globalAlpha = alpha * 0.28;
          ctx.lineWidth = 1.2 * unit;
          drawRoundedRectPath(
            ctx,
            px - pw * 0.85,
            cy + bob - ph * 0.85,
            pw * 1.7,
            ph * 1.7,
            8 * unit
          );
          ctx.stroke();
        }
        ctx.restore();
      } else {
        // Horizontal laser streak strike (2.90s–3.133s)
        const pStrike = easeInExpo((t - 2.9) / (3.133 - 2.9));
        px = lerp(poiseX, cx - curH * 0.18, pStrike);
        pw = lerp(24, 290, pStrike) * unit;
        ph = lerp(24, 9, pStrike) * unit;

        if (layers.speedLines) {
          ctx.save();
          ctx.fillStyle = fgColor;
          ctx.globalAlpha = 0.35 * pStrike;
          ctx.fillRect(px - pw * 1.3, cy - 18 * unit, pw * 1.1, 1.6 * unit);
          ctx.fillRect(px - pw * 1.1, cy + 18 * unit, pw * 0.9, 1.6 * unit);
          ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = fgColor;
        drawRoundedRectPath(ctx, px - pw * 0.5, cy - ph * 0.5, pw, ph, ph * 0.45);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // =========================================================================
  // ACT 4 (3.133s – 6.08s): Slice-Glitch Assembly → Hero Runva Hold + ARDV Subline
  // =========================================================================
  else if (t < 6.08) {
    const wordY = layers.ardvSubline && copy.sublineText.trim() ? cy - 18 * unit : cy;

    if (t < 3.567) {
      // f094–f106 (3.133s–3.567s): High-energy horizontal strip-sliced glitch assembly!
      const p = clamp((t - 3.133) / (3.567 - 3.133), 0, 1);
      // Stepped 24fps-feel glitch seeds so slices snap cleanly instead of mushy blur
      const stepSeed = Math.floor(t * 24);
      const glitchAmt = lerp(1.0, 0.22, easeOutCubic(p));
      const popScale = lerp(1.08, 1.0, easeOutExpo(p));

      drawRunvaWordmark(cx, wordY, popScale, glitchAmt, stepSeed, true);

      if (layers.microSparks) {
        drawMicroSparks(
          ctx,
          cx,
          wordY,
          wordTargetW * 0.68,
          wordTargetH * 1.25,
          14,
          stepSeed * 23.1,
          fgColor,
          unit
        );
      }
    } else if (t < 3.78) {
      // f107–f113 (3.567s–3.78s): 2-frame polarity-invert LOCK + micro final slice settle
      const pSettle = clamp((t - 3.628) / (3.78 - 3.628), 0, 1);
      const residualGlitch = t < 3.628 ? 0.14 : lerp(0.16, 0, easeOutExpo(pSettle));
      const stepSeed = Math.floor(t * 30);

      drawRunvaWordmark(cx, wordY, 1.0, residualGlitch, stepSeed, t < 3.66);

      if (layers.speedLines && t < 3.68) {
        // Sharp crisp horizontal lock flash beam
        ctx.save();
        ctx.fillStyle = fgColor;
        ctx.globalAlpha = lerp(0.7, 0, clamp((t - 3.567) / 0.11, 0, 1));
        ctx.fillRect(cx - wordTargetW * 0.62, wordY - 1 * unit, wordTargetW * 1.24, 2 * unit);
        ctx.restore();
      }
    } else {
      // f114–f182 (3.78s–6.08s): Razor-sharp Hero Runva Wordmark Hold!
      // Subtle micro-breathing scale (1.000 -> 1.014) keeps the frame alive like pro cinema grading
      const holdP = clamp((t - 3.78) / (6.08 - 3.78), 0, 1);
      const breathScale = lerp(1.0, 1.015, holdP);

      // Tiny 1-frame micro-spark flicker warnings at 5.50s & 5.95s (Pass 3 audio sync!)
      const microFlicker =
        (t >= 5.5 && t < 5.545) || (t >= 5.95 && t < 5.995) ? 0.08 : 0;

      drawRunvaWordmark(
        cx,
        wordY,
        breathScale,
        microFlicker,
        Math.floor(t * 30),
        microFlicker > 0
      );

      if (layers.microSparks && microFlicker > 0) {
        drawMicroSparks(
          ctx,
          cx,
          wordY,
          wordTargetW * 0.6,
          wordTargetH * 1.1,
          8,
          Math.floor(t * 60) * 13.7,
          fgColor,
          unit
        );
      }
    }

    // ARDV-inspired Architectural Center-Out Hairline & Wide-Tracked Subline (3.68s–6.08s)
    const subText = copy.sublineText.trim().toUpperCase();
    if (layers.ardvSubline && subText.length > 0 && t >= 3.66) {
      const pIn = easeOutExpo(clamp((t - 3.66) / 0.46, 0, 1));
      const pOut = clamp((t - 5.96) / 0.12, 0, 1);
      const vis = pIn * (1 - pOut);

      if (vis > 0.01) {
        const ruleY = wordY + wordTargetH * 0.5 + 24 * unit;
        const ruleW = wordTargetW * 0.96 * pIn * (1 - pOut * 0.5);

        ctx.save();
        // Crisp center-out hairline
        ctx.fillStyle = inverted ? fgColor : theme.accentLine;
        ctx.globalAlpha = 0.52 * vis;
        ctx.fillRect(cx - ruleW * 0.5, ruleY, ruleW, Math.max(1.2, 1.5 * unit));

        // Center-out clipped wide-tracked typography (ARDV "DEVELOPMENT" technique)
        const textY = ruleY + 26 * unit;
        const clipW = wordTargetW * 1.05 * easeOutCubic(clamp((t - 3.74) / 0.42, 0, 1));
        ctx.beginPath();
        ctx.rect(cx - clipW * 0.5, ruleY + 2 * unit, clipW, 56 * unit);
        ctx.clip();

        const fontSize = Math.max(11, Math.round((isPortrait ? 15 : 17) * unit));
        const tracking = lerp(fontSize * 0.55, fontSize * 0.34, easeOutCubic(pIn));
        ctx.font = `600 ${fontSize}px "Inter", system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = fgColor;
        ctx.globalAlpha = 0.84 * vis;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Manual letter-spacing render for razor-accurate tracking across all browsers
        const chars = Array.from(subText);
        const charWidths = chars.map((ch) => ctx.measureText(ch).width);
        const totalW =
          charWidths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * tracking;
        let curX = cx - totalW * 0.5;
        for (let i = 0; i < chars.length; i++) {
          ctx.fillText(chars[i], curX + charWidths[i] * 0.5, textY);
          curX += charWidths[i] + tracking;
        }
        ctx.restore();
      }
    }
  }

  // =========================================================================
  // ACT 5 (6.08s – 7.20s): Reverse Slice Collapse → R Monogram Zoom → Strobe Loop Cut
  // =========================================================================
  else {
    const wordY = layers.ardvSubline && copy.sublineText.trim() ? cy - 18 * unit : cy;

    if (t < 6.4) {
      // f182–f191 (6.08s–6.40s): Horizontal slice glitch collapsing Runva back into center
      const p = clamp((t - 6.08) / (6.4 - 6.08), 0, 1);
      const stepSeed = Math.floor(t * 26);
      const glitchAmt = lerp(0.18, 1.0, easeInOutQuart(p));
      const squeeze = lerp(1.015, 0.72, easeInExpo(p));

      drawRunvaWordmark(cx, lerp(wordY, cy, p), squeeze, glitchAmt, stepSeed, true);

      if (layers.microSparks) {
        drawMicroSparks(
          ctx,
          cx,
          cy,
          wordTargetW * 0.65,
          wordTargetH * 1.2,
          12,
          stepSeed * 31.7,
          fgColor,
          unit
        );
      }
    } else if (t < 6.942) {
      // f192–f207 (6.40s–6.942s): Centered R monogram rockets aggressively toward camera through twin invert strobes!
      const pZoom = clamp((t - 6.4) / (6.942 - 6.4), 0, 1);
      const startH = isPortrait ? width * 0.28 : height * 0.28;
      const zoomScale = lerp(1.0, 5.4, easeInExpo(pZoom));
      const curH = startH * zoomScale;

      // Trailing wireframe echo behind zooming R
      const ghostDist = pZoom * 38 * unit;
      const piece: 'full' | 'left' | 'right' =
        t >= 6.828 && t < 6.865 ? 'right' : 'full';

      drawRMonogram(cx, cy, curH, 0, piece, true, -ghostDist, ghostDist * 0.35);

      if (layers.speedLines && pZoom > 0.45) {
        ctx.save();
        ctx.fillStyle = fgColor;
        ctx.globalAlpha = 0.38 * pZoom;
        ctx.fillRect(cx - width * 0.48, cy - curH * 0.26, width * 0.96, 2.2 * unit);
        ctx.fillRect(cx - width * 0.48, cy + curH * 0.26, width * 0.96, 2.2 * unit);
        ctx.restore();
      }
    } else {
      // f208–f216 (6.942s–7.20s): Clean dark breath before seamless loop back to 0.00s flash!
    }
  }

  ctx.restore();
}
