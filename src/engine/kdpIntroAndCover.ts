import {
  DEFAULT_KDP_LOGO_SABLE_COPY,
  KDP_LOGO_SABLE_PNG_URL,
  KdpLogoSableCustomCopy,
  resolveKdpLogoPalette,
} from './kdpLogoSableTimeline';

// Real bundled Krugersdorp Painting jobsite photography (matched per template)
import stackComplexDuplexUrl from '../assets/images/kdp_p3_complex_duplex_1797174856268.jpg';
import dynamicRoofSplitUrl from '../assets/images/kdp_dyn_roof_split_1797174015879.jpg';
import splitExteriorHomeUrl from '../assets/images/kdp_real_exterior_home_1797105657186.jpg';
import splitTownhouseCrewUrl from '../assets/images/kdp_real_townhouse_crew_1797105657720.jpg';
import cardflipFacadeUrl from '../assets/images/kdp_v2_complex_refresh_1797172818257.jpg';
import tnfExteriorHeroUrl from '../assets/images/kdp_tnf_exterior_hero_1797101277797.jpg';
import tnfRoofMacroUrl from '../assets/images/kdp_tnf_roof_macro_1797101279963.jpg';
import mmgRoofRidgeUrl from '../assets/images/kdp_mmg_roof_ridge_1797100005281.jpg';
import mmgEstateAerialUrl from '../assets/images/kdp_mmg_estate_aerial_1797100002680.jpg';
import mmgEmptyLivingUrl from '../assets/images/kdp_mmg_empty_living_1797100004294.jpg';
import trendyRoofSplitUrl from '../assets/images/kdp_real_roof_split_1797105659168.jpg';
import trendyVacantInteriorUrl from '../assets/images/kdp_real_vacant_interior_1797105662712.jpg';

// ============================================================================
// KRUGERSDORP PAINTING · SHORT KINETIC TYPOGRAPHY INTROS & 4:5 COVER POSTERS
// - 2.20s Swiss/editorial kinetic typography intro per KDP 4:5 video, ending
//   with a smooth 0.36s architectural wipe straight into frame 0.00s of the body.
// - Native 4:5 (1080×1350) editorial cover thumbnails using real KDP photos
//   and the real KDP logo (neutral near-black charcoal #101012 + warm gallery
//   plaster #F6F6F2 + cobalt #2563EB strictly on the paint roller sleeve).
// ============================================================================

export const KDP_INTRO_DURATION = 2.2;
export const KDP_INTRO_WIPE_DUR = 0.36;

export type KdpIntroStyle = 'stack-rise' | 'flash-flip' | 'split-curtain';
export type KdpCoverLayout = 'editorial-band' | 'poster-scrim' | 'plaster-frame';

export interface Kdp4x5IntroCoverSpec {
  introStyle: KdpIntroStyle;
  introLines: [string, string, string];
  introKicker: string;
  coverLayout: KdpCoverLayout;
  coverPhotoUrl: string;
  coverPhotoFocusY?: number; // 0..1 vertical focal anchor for cover crop
  coverHeadline: [string, string];
  coverSubline: string;
  coverTag: string;
  coverFileSlug: string;
}

export const KDP_4X5_INTRO_COVER_SPECS: Record<string, Kdp4x5IntroCoverSpec> = {
  'kdp-stack-4x5': {
    introStyle: 'stack-rise',
    introLines: ['PREP.', 'PRIME.', 'FINISH.'],
    introKicker: 'WEST RAND · CRAFTSMANSHIP',
    coverLayout: 'editorial-band',
    coverPhotoUrl: stackComplexDuplexUrl,
    coverPhotoFocusY: 0.45,
    coverHeadline: ['CRAFT', 'THAT LASTS.'],
    coverSubline: 'EXTERIORS · ROOFS · DETAIL',
    coverTag: 'WEST RAND',
    coverFileSlug: 'kdp-01-craft-detail-cover-4x5',
  },
  'kdp-dynamic-4x5': {
    introStyle: 'flash-flip',
    introLines: ['ROOFS.', 'WALLS.', 'ESTATES.'],
    introKicker: 'KRUGERSDORP PAINTING',
    coverLayout: 'poster-scrim',
    coverPhotoUrl: dynamicRoofSplitUrl,
    coverPhotoFocusY: 0.42,
    coverHeadline: ['ROOFS. WALLS.', 'ESTATES.'],
    coverSubline: 'FULL-SERVICE PAINTING · WEST RAND',
    coverTag: 'BEFORE & AFTER',
    coverFileSlug: 'kdp-02-roofs-walls-estates-cover-4x5',
  },
  'kdp-split-roof-exterior-4x5': {
    introStyle: 'split-curtain',
    introLines: ['EXTERIOR', '& ROOFS.', 'FREE SITE QUOTES'],
    introKicker: 'KRUGERSDORP · WEST RAND',
    coverLayout: 'plaster-frame',
    coverPhotoUrl: splitExteriorHomeUrl,
    coverPhotoFocusY: 0.48,
    coverHeadline: ['EXTERIOR &', 'ROOF COATING'],
    coverSubline: 'FREE SITE QUOTES · WEST RAND',
    coverTag: 'FREE QUOTES',
    coverFileSlug: 'kdp-03-exterior-roofs-cover-4x5',
  },
  'kdp-split-estates-vacant-4x5': {
    introStyle: 'split-curtain',
    introLines: ['ESTATES', '& COMPLEXES.', 'BODY CORPORATE SPEC'],
    introKicker: 'OWNER-MANAGED CREWS',
    coverLayout: 'plaster-frame',
    coverPhotoUrl: splitTownhouseCrewUrl,
    coverPhotoFocusY: 0.44,
    coverHeadline: ['ESTATES &', 'NEW BUILDS'],
    coverSubline: 'COMPLEXES · BODY CORPORATES',
    coverTag: 'WEST RAND',
    coverFileSlug: 'kdp-estates-vacant-cover-4x5',
  },
  'kdp-cardflip-4x5': {
    introStyle: 'stack-rise',
    introLines: ['CLEAN.', 'SEAL.', 'COAT.'],
    introKicker: 'KRUGERSDORP PAINTING',
    coverLayout: 'editorial-band',
    coverPhotoUrl: cardflipFacadeUrl,
    coverPhotoFocusY: 0.48,
    coverHeadline: ['BUILT FOR', 'HIGHVELD SUN.'],
    coverSubline: 'EXTERIOR · ROOF · WATERPROOFING',
    coverTag: 'WEST RAND',
    coverFileSlug: 'kdp-cardflip-cover-4x5',
  },
  'kdp-tnf-thermo-4x5': {
    introStyle: 'flash-flip',
    introLines: ['SEAL.', 'PROTECT.', 'FINISH.'],
    introKicker: 'WEATHERPROOF SYSTEMS',
    coverLayout: 'poster-scrim',
    coverPhotoUrl: tnfExteriorHeroUrl,
    coverPhotoFocusY: 0.45,
    coverHeadline: ['EXTERIOR &', 'WATERPROOF.'],
    coverSubline: 'KRUGERSDORP · WEST RAND',
    coverTag: 'WEATHERPROOF',
    coverFileSlug: 'kdp-tnf-exterior-cover-4x5',
  },
  'kdp-tnf-nuptse-4x5': {
    introStyle: 'flash-flip',
    introLines: ['ROOFING.', 'ESTATES.', 'FOREVER.'],
    introKicker: 'AIRLESS ROOF COATING',
    coverLayout: 'poster-scrim',
    coverPhotoUrl: tnfRoofMacroUrl,
    coverPhotoFocusY: 0.45,
    coverHeadline: ['ROOFING &', 'ESTATES.'],
    coverSubline: 'TILE & IBR COATING · WEST RAND',
    coverTag: 'ROOF SYSTEMS',
    coverFileSlug: 'kdp-tnf-roofing-cover-4x5',
  },
  'kdp-mmg-dark-4x5': {
    introStyle: 'stack-rise',
    introLines: ['STRIP.', 'WATERPROOF.', 'COAT.'],
    introKicker: 'KRUGERSDORP PAINTING',
    coverLayout: 'editorial-band',
    coverPhotoUrl: mmgRoofRidgeUrl,
    coverPhotoFocusY: 0.45,
    coverHeadline: ['EXTERIOR &', 'ROOFING.'],
    coverSubline: 'WATERPROOFING · HIGHVELD SPEC',
    coverTag: 'WEST RAND',
    coverFileSlug: 'kdp-mmg-dark-cover-4x5',
  },
  'kdp-mmg-circles-4x5': {
    introStyle: 'split-curtain',
    introLines: ['ESTATES', 'ON TIME.', 'OWNER-MANAGED TEAMS'],
    introKicker: 'COMPLEX MAINTENANCE',
    coverLayout: 'poster-scrim',
    coverPhotoUrl: mmgEstateAerialUrl,
    coverPhotoFocusY: 0.45,
    coverHeadline: ['ESTATES &', 'COMPLEXES.'],
    coverSubline: 'OWNER-MANAGED · WEST RAND',
    coverTag: 'COMPLEX SPEC',
    coverFileSlug: 'kdp-mmg-estates-cover-4x5',
  },
  'kdp-mmg-light-4x5': {
    introStyle: 'split-curtain',
    introLines: ['VACANT', 'NEW BUILDS.', 'HANDOVER READY'],
    introKicker: 'KRUGERSDORP PAINTING',
    coverLayout: 'plaster-frame',
    coverPhotoUrl: mmgEmptyLivingUrl,
    coverPhotoFocusY: 0.5,
    coverHeadline: ['VACANT UNITS', '& NEW BUILDS'],
    coverSubline: 'CRISP INTERIOR HANDOVERS · WEST RAND',
    coverTag: 'NEW BUILDS',
    coverFileSlug: 'kdp-mmg-vacant-cover-4x5',
  },
  'kdp-trendy-roof-exterior-4x5': {
    introStyle: 'flash-flip',
    introLines: ['PRESSURE.', 'PRIME.', 'PROTECT.'],
    introKicker: 'KRUGERSDORP PAINTING',
    coverLayout: 'editorial-band',
    coverPhotoUrl: trendyRoofSplitUrl,
    coverPhotoFocusY: 0.45,
    coverHeadline: ['ROOF &', 'EXTERIOR.'],
    coverSubline: 'CLEAN · SEAL · COAT · WEST RAND',
    coverTag: 'WEST RAND',
    coverFileSlug: 'kdp-trendy-roof-cover-4x5',
  },
  'kdp-trendy-estates-vacant-4x5': {
    introStyle: 'stack-rise',
    introLines: ['ESTATES.', 'UNITS.', 'DELIVERED.'],
    introKicker: 'KRUGERSDORP PAINTING',
    coverLayout: 'plaster-frame',
    coverPhotoUrl: trendyVacantInteriorUrl,
    coverPhotoFocusY: 0.5,
    coverHeadline: ['ESTATES &', 'VACANT UNITS'],
    coverSubline: 'COMMERCIAL & RESIDENTIAL · WEST RAND',
    coverTag: 'WEST RAND',
    coverFileSlug: 'kdp-trendy-estates-cover-4x5',
  },
};

export function getKdpIntroCoverSpec(projectId: string): Kdp4x5IntroCoverSpec {
  return KDP_4X5_INTRO_COVER_SPECS[projectId] ?? KDP_4X5_INTRO_COVER_SPECS['kdp-stack-4x5'];
}

// ============================================================================
// IMAGE & REAL KDP LOGO ASSET LOADER / TINT CACHE
// ============================================================================
const photoCache = new Map<string, HTMLImageElement>();
const photoPending = new Map<string, Promise<HTMLImageElement | null>>();

function getOrLoadImage(url: string): HTMLImageElement | null {
  const existing = photoCache.get(url);
  if (existing && existing.complete && existing.naturalWidth > 0) return existing;
  if (!photoPending.has(url) && typeof Image !== 'undefined') {
    const p = new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        photoCache.set(url, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
    photoPending.set(url, p);
  }
  return null;
}

async function loadImageAsync(url: string): Promise<HTMLImageElement | null> {
  const cached = photoCache.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) return cached;
  getOrLoadImage(url);
  const p = photoPending.get(url);
  return p ? p : null;
}

const miniLogoCache = new Map<string, HTMLCanvasElement>();

function getTintedKdpMark(
  logoImg: HTMLImageElement,
  bodyHex: string,
  rollerHex: string
): HTMLCanvasElement {
  const key = `${bodyHex}|${rollerHex}`;
  const cached = miniLogoCache.get(key);
  if (cached) return cached;

  const w = logoImg.naturalWidth || 1252;
  const h = logoImg.naturalHeight || 680;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.clearRect(0, 0, w, h);
  octx.drawImage(logoImg, 0, 0, w, h);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = bodyHex;
  octx.fillRect(0, 0, w, h);

  // Exact roller sleeve bounds matching kdpLogoSableRenderer.ts
  octx.globalCompositeOperation = 'source-atop';
  octx.fillStyle = rollerHex;
  octx.beginPath();
  octx.roundRect(w * 0.585, h * 0.05, w * 0.327, h * 0.252, w * 0.024);
  octx.fill();
  octx.globalCompositeOperation = 'source-over';

  miniLogoCache.set(key, off);
  return off;
}

let grainTile: HTMLCanvasElement | null = null;
function getGrainTile(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainTile) return grainTile;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const g = c.getContext('2d');
  if (!g) return null;
  const id = g.createImageData(160, 160);
  let s = 294173;
  for (let i = 0; i < id.data.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = (s >>> 24) & 0xff;
    id.data[i] = v;
    id.data[i + 1] = v;
    id.data[i + 2] = v;
    id.data[i + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  grainTile = c;
  return c;
}

function drawSubtleGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.026): void {
  const tile = getGrainTile();
  if (!tile) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const pat = ctx.createPattern(tile, 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  focusY = 0.5
): void {
  const iw = img.naturalWidth || 1;
  const ih = img.naturalHeight || 1;
  const srcRatio = iw / ih;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (srcRatio > dstRatio) {
    sw = ih * dstRatio;
    sx = (iw - sw) * 0.5;
  } else {
    sh = iw / dstRatio;
    sy = (ih - sh) * Math.max(0, Math.min(1, focusY));
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontWeight: number,
  baseSize: number,
  fontFamily: string,
  align: CanvasTextAlign = 'left'
): number {
  let size = baseSize;
  ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
  const measured = ctx.measureText(text).width;
  if (measured > maxWidth && measured > 0) {
    size = Math.floor(size * (maxWidth / measured));
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
  }
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  return size;
}

// ============================================================================
// EASING HELPERS
// ============================================================================
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(0.0001, b - a));
const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOutExpo = (x: number) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
};

// ============================================================================
// PART 1: SHORT & SWEET KINETIC TYPOGRAPHY INTRO RENDERER (0.00s → 2.20s)
// Draws directly on top of frame 0 of the video body during the final 0.36s
// curtain/shutter wipe so the opening seamlessly unveils the video!
// ============================================================================
let introOffscreen: HTMLCanvasElement | null = null;
function getIntroOffscreen(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!introOffscreen) introOffscreen = document.createElement('canvas');
  if (introOffscreen.width !== w || introOffscreen.height !== h) {
    introOffscreen.width = w;
    introOffscreen.height = h;
  }
  return introOffscreen;
}

function drawIntroGraphic(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  spec: Kdp4x5IntroCoverSpec,
  copy: KdpLogoSableCustomCopy
): void {
  const palette = resolveKdpLogoPalette(copy, true);
  const darkBg = palette.darkBg; // #101012
  const lightBg = palette.lightBg; // #F6F6F2
  const darkInk = palette.lightStageLogo; // #141416
  const lightInk = palette.darkStageLogo; // #F7F7F5
  const rollerHex = palette.rollerAccent; // #2563EB (strictly on paint roller head!)
  const logoImg = getOrLoadImage(KDP_LOGO_SABLE_PNG_URL);

  const marginX = w * 0.072;
  const contentW = w - marginX * 2;
  const brandName = (copy.wordmarkText || 'KRUGERSDORP PAINTING').toUpperCase();

  // --------------------------------------------------------------------------
  // STYLE A: 'stack-rise' (Editorial Swiss 3-line kinetic stack on #101012)
  // --------------------------------------------------------------------------
  if (spec.introStyle === 'stack-rise') {
    ctx.fillStyle = darkBg;
    ctx.fillRect(0, 0, w, h);
    drawSubtleGrain(ctx, w, h, 0.028);

    const ruleP = easeOutCubic(prog(t, 0.0, 0.3));
    const headerAlpha = easeOutCubic(prog(t, 0.04, 0.28));

    // Top Swiss masthead hairline & index
    ctx.save();
    ctx.strokeStyle = 'rgba(246, 246, 242, 0.22)';
    ctx.lineWidth = Math.max(1, h * 0.0016);
    ctx.beginPath();
    ctx.moveTo(marginX, h * 0.092);
    ctx.lineTo(marginX + contentW * ruleP, h * 0.092);
    ctx.stroke();

    ctx.globalAlpha = headerAlpha;
    ctx.fillStyle = 'rgba(246, 246, 242, 0.72)';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `600 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(brandName, marginX, h * 0.072);
    ctx.textAlign = 'right';
    ctx.fillText(spec.introKicker, w - marginX, h * 0.072);
    ctx.restore();

    // 3 monumental baseline-masked kinetic lines
    const lineStarts = [0.08, 0.48, 0.88];
    const rowH = h * 0.162;
    const blockTop = h * 0.255;

    spec.introLines.forEach((word, idx) => {
      const p = easeOutQuint(prog(t, lineStarts[idx], lineStarts[idx] + 0.44));
      if (p <= 0.001) return;
      const yTop = blockTop + idx * rowH;

      // Line 3 gets the signature Polarity Slab inversion (#F6F6F2 slab + #101012 type)
      if (idx === 2) {
        const slabP = easeOutQuint(prog(t, lineStarts[idx], lineStarts[idx] + 0.36));
        const slabPadX = w * 0.026;
        const slabX = marginX - slabPadX;
        const slabW = (contentW + slabPadX * 2) * slabP;
        const slabY = yTop - rowH * 0.06;
        const slabH = rowH * 0.94;

        ctx.save();
        ctx.fillStyle = lightBg;
        ctx.fillRect(slabX, slabY, slabW, slabH);

        ctx.beginPath();
        ctx.rect(slabX, slabY, slabW, slabH);
        ctx.clip();

        ctx.fillStyle = darkInk;
        ctx.textBaseline = 'middle';
        const slideY = (1 - p) * rowH * 0.78;
        drawFittedText(
          ctx,
          word,
          marginX,
          slabY + slabH * 0.53 + slideY,
          contentW,
          800,
          Math.round(w * 0.215),
          '"Archivo", "DM Sans", sans-serif',
          'left'
        );
        ctx.restore();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.rect(marginX - 4, yTop - rowH * 0.08, contentW + 8, rowH * 0.94);
        ctx.clip();

        ctx.fillStyle = lightInk;
        ctx.textBaseline = 'middle';
        const slideY = (1 - p) * rowH * 0.95;
        drawFittedText(
          ctx,
          word,
          marginX,
          yTop + rowH * 0.44 + slideY,
          contentW,
          800,
          Math.round(w * 0.215),
          '"Archivo", "DM Sans", sans-serif',
          'left'
        );
        ctx.restore();
      }
    });

    // Bottom hairline + real KDP logo mark flush-right
    const footP = easeOutCubic(prog(t, 0.22, 0.56));
    ctx.save();
    ctx.strokeStyle = 'rgba(246, 246, 242, 0.22)';
    ctx.lineWidth = Math.max(1, h * 0.0016);
    ctx.beginPath();
    ctx.moveTo(marginX, h * 0.855);
    ctx.lineTo(marginX + contentW * footP, h * 0.855);
    ctx.stroke();

    ctx.globalAlpha = footP;
    ctx.fillStyle = 'rgba(246, 246, 242, 0.65)';
    ctx.font = `600 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(copy.phoneText || '076 471 9933', marginX, h * 0.91);

    if (logoImg) {
      const tinted = getTintedKdpMark(logoImg, lightInk, rollerHex);
      const lw = w * 0.175;
      const lh = lw / (1252 / 680);
      ctx.drawImage(tinted, w - marginX - lw, h * 0.91 - lh * 0.52, lw, lh);
    }
    ctx.restore();
    return;
  }

  // --------------------------------------------------------------------------
  // STYLE B: 'flash-flip' (High-energy polarity-snap kinetic word cuts)
  // --------------------------------------------------------------------------
  if (spec.introStyle === 'flash-flip') {
    const step = t < 0.58 ? 0 : t < 1.16 ? 1 : 2;
    const stepStart = step === 0 ? 0.0 : step === 1 ? 0.58 : 1.16;
    const localT = t - stepStart;
    const isLight = step !== 1;
    const bg = isLight ? lightBg : darkBg;
    const fg = isLight ? darkInk : lightInk;
    const lineAlpha = isLight ? 'rgba(20, 20, 22, 0.18)' : 'rgba(246, 246, 242, 0.20)';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    drawSubtleGrain(ctx, w, h, 0.024);

    // Architectural framing hairlines
    ctx.save();
    ctx.strokeStyle = lineAlpha;
    ctx.lineWidth = Math.max(1, h * 0.0016);
    ctx.beginPath();
    ctx.moveTo(marginX, h * 0.115);
    ctx.lineTo(w - marginX, h * 0.115);
    ctx.moveTo(marginX, h * 0.885);
    ctx.lineTo(w - marginX, h * 0.885);
    ctx.stroke();

    // Top row: real KDP mark left, beat index right
    if (logoImg) {
      const tinted = getTintedKdpMark(logoImg, fg, rollerHex);
      const lw = w * 0.165;
      const lh = lw / (1252 / 680);
      ctx.drawImage(tinted, marginX, h * 0.068 - lh * 0.5, lw, lh);
    }
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.65;
    ctx.font = `600 ${Math.round(w * 0.025)}px "JetBrains Mono", monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillText(`0${step + 1} / 03`, w - marginX, h * 0.068);

    // Bottom footer row
    ctx.textAlign = 'left';
    ctx.fillText(brandName, marginX, h * 0.93);
    ctx.textAlign = 'right';
    ctx.fillText('WEST RAND', w - marginX, h * 0.93);
    ctx.restore();

    // Center monumental word with rapid kinetic mask punch
    const punchP = easeOutQuint(prog(localT, 0.0, 0.34));
    const scale = 1.14 - 0.14 * punchP;
    const offsetX = step === 1 ? (1 - punchP) * w * 0.22 : (1 - punchP) * -w * 0.16;

    ctx.save();
    ctx.beginPath();
    ctx.rect(marginX * 0.5, h * 0.24, w - marginX, h * 0.52);
    ctx.clip();

    ctx.translate(w * 0.5 + offsetX, h * 0.51);
    ctx.scale(scale, scale);
    ctx.fillStyle = fg;
    ctx.textBaseline = 'middle';
    drawFittedText(
      ctx,
      spec.introLines[step],
      0,
      0,
      contentW * 0.98,
      800,
      Math.round(w * 0.3),
      '"Barlow Condensed", "Archivo", sans-serif',
      'center'
    );
    ctx.restore();

    // Crisp horizontal step progress rule underneath word
    ctx.save();
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.85;
    const barW = contentW * ((step + clamp01(localT / 0.56)) / 3);
    ctx.fillRect(marginX, h * 0.885 - Math.max(2, h * 0.003), barW, Math.max(2, h * 0.003));
    ctx.restore();
    return;
  }

  // --------------------------------------------------------------------------
  // STYLE C: 'split-curtain' (2-band Swiss hinge — plaster top / charcoal bottom)
  // --------------------------------------------------------------------------
  const horizonY = h * 0.5;
  ctx.fillStyle = lightBg;
  ctx.fillRect(0, 0, w, horizonY);
  ctx.fillStyle = darkBg;
  ctx.fillRect(0, horizonY, w, h - horizonY);
  drawSubtleGrain(ctx, w, h, 0.022);

  // Top plaster half: real KDP mark + masthead
  const headAlpha = easeOutCubic(prog(t, 0.0, 0.26));
  ctx.save();
  ctx.globalAlpha = headAlpha;
  if (logoImg) {
    const tinted = getTintedKdpMark(logoImg, darkInk, rollerHex);
    const lw = w * 0.175;
    const lh = lw / (1252 / 680);
    ctx.drawImage(tinted, marginX, h * 0.068 - lh * 0.45, lw, lh);
  }
  ctx.fillStyle = 'rgba(20, 20, 22, 0.62)';
  ctx.font = `600 ${Math.round(w * 0.024)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(spec.introKicker, w - marginX, h * 0.072);
  ctx.restore();

  // Line 1 rises UP out of the center horizon onto the warm plaster top half
  const topWordP = easeOutQuint(prog(t, 0.06, 0.56));
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, horizonY);
  ctx.clip();
  ctx.fillStyle = darkInk;
  ctx.textBaseline = 'alphabetic';
  const topTargetY = horizonY - h * 0.036;
  const topStartY = horizonY + h * 0.18;
  drawFittedText(
    ctx,
    spec.introLines[0],
    marginX,
    topStartY + (topTargetY - topStartY) * topWordP,
    contentW,
    800,
    Math.round(w * 0.205),
    '"Archivo", "DM Sans", sans-serif',
    'left'
  );
  ctx.restore();

  // Line 2 drops DOWN out of the center horizon onto the near-black bottom half
  const botWordP = easeOutQuint(prog(t, 0.36, 0.88));
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, w, h - horizonY);
  ctx.clip();
  ctx.fillStyle = lightInk;
  ctx.textBaseline = 'top';
  const botTargetY = horizonY + h * 0.038;
  const botStartY = horizonY - h * 0.18;
  drawFittedText(
    ctx,
    spec.introLines[1],
    marginX,
    botStartY + (botTargetY - botStartY) * botWordP,
    contentW,
    800,
    Math.round(w * 0.205),
    '"Archivo", "DM Sans", sans-serif',
    'left'
  );

  // Subtle line 3 micro-callout in bottom slab
  const subP = easeOutCubic(prog(t, 0.82, 1.24));
  ctx.globalAlpha = subP * 0.72;
  ctx.fillStyle = lightInk;
  ctx.font = `600 ${Math.round(w * 0.028)}px "JetBrains Mono", monospace`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillText(spec.introLines[2], marginX, h * 0.915);
  ctx.textAlign = 'right';
  ctx.fillText(copy.phoneText || '076 471 9933', w - marginX, h * 0.915);
  ctx.restore();

  // Crisp horizon hairline
  const horizP = easeOutCubic(prog(t, 0.0, 0.32));
  ctx.save();
  ctx.strokeStyle = 'rgba(246, 246, 242, 0.28)';
  ctx.lineWidth = Math.max(1, h * 0.0016);
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(w * horizP, horizonY);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders the 2.20s Kinetic Typography Intro with a razor-smooth 0.36s architectural
 * curtain/shutter reveal directly over frame `0.00s` of the main video body.
 */
export function renderKdpKineticIntro(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  projectId: string,
  renderBodyFrameAtZero: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  outroCopy: KdpLogoSableCustomCopy = DEFAULT_KDP_LOGO_SABLE_COPY
): void {
  const spec = getKdpIntroCoverSpec(projectId);
  const wipeStart = KDP_INTRO_DURATION - KDP_INTRO_WIPE_DUR;

  if (timeSec < wipeStart) {
    ctx.save();
    drawIntroGraphic(ctx, width, height, timeSec, spec, outroCopy);
    ctx.restore();
    return;
  }

  // Final 0.36s: draw frame 0.00s of the video body underneath, then part the intro cleanly!
  const wipeP = easeInOutExpo(prog(timeSec, wipeStart, KDP_INTRO_DURATION));
  ctx.save();
  renderBodyFrameAtZero(ctx, width, height);
  ctx.restore();

  const off = getIntroOffscreen(Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
  if (!off) return;
  const octx = off.getContext('2d');
  if (!octx) return;

  octx.save();
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.clearRect(0, 0, off.width, off.height);
  drawIntroGraphic(octx, off.width, off.height, timeSec, spec, outroCopy);
  octx.restore();

  ctx.save();
  if (spec.introStyle === 'stack-rise') {
    // Architectural upward curtain lift
    const dy = -height * wipeP;
    ctx.drawImage(off, 0, 0, off.width, off.height, 0, dy, width, height);
    ctx.fillStyle = 'rgba(246, 246, 242, 0.42)';
    ctx.fillRect(0, height + dy - Math.max(1.5, height * 0.0022), width, Math.max(1.5, height * 0.0022));
  } else {
    // Clean horizontal shutter split (top rises up, bottom drops down)
    const halfH = height * 0.5;
    const shift = halfH * wipeP;
    const srcHalf = off.height * 0.5;

    ctx.drawImage(off, 0, 0, off.width, srcHalf, 0, -shift, width, halfH);
    ctx.drawImage(off, 0, srcHalf, off.width, srcHalf, 0, halfH + shift, width, halfH);

    // Subtle razor edge on both parting shutters
    const edgeH = Math.max(1.5, height * 0.0022);
    ctx.fillStyle = 'rgba(246, 246, 242, 0.36)';
    ctx.fillRect(0, halfH - shift - edgeH, width, edgeH);
    ctx.fillRect(0, halfH + shift, width, edgeH);
  }
  ctx.restore();
}

// ============================================================================
// PART 2: 4:5 EDITORIAL COVER IMAGE / THUMBNAIL RENDERER (1080×1350 READY)
// ============================================================================
export function renderKdp4x5CoverImage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  projectId: string,
  outroCopy: KdpLogoSableCustomCopy = DEFAULT_KDP_LOGO_SABLE_COPY,
  preloadedPhoto?: HTMLImageElement | null,
  preloadedLogo?: HTMLImageElement | null
): void {
  const spec = getKdpIntroCoverSpec(projectId);
  const palette = resolveKdpLogoPalette(outroCopy, true);
  const darkBg = palette.darkBg; // #101012
  const lightBg = palette.lightBg; // #F6F6F2
  const darkInk = palette.lightStageLogo; // #141416
  const lightInk = palette.darkStageLogo; // #F7F7F5
  const rollerHex = palette.rollerAccent; // #2563EB strictly on paint roller!

  const photo = preloadedPhoto ?? getOrLoadImage(spec.coverPhotoUrl);
  const logoImg = preloadedLogo ?? getOrLoadImage(KDP_LOGO_SABLE_PNG_URL);

  const marginX = width * 0.068;
  const contentW = width - marginX * 2;
  const phoneText = outroCopy.phoneText || '076 471 9933';
  const brandName = (outroCopy.wordmarkText || 'KRUGERSDORP PAINTING').toUpperCase();

  ctx.save();

  // --------------------------------------------------------------------------
  // LAYOUT 1: 'editorial-band' (66% full-bleed photo + 34% Polarity Charcoal Slab)
  // --------------------------------------------------------------------------
  if (spec.coverLayout === 'editorial-band') {
    const splitY = Math.round(height * 0.655);

    // Photo top zone
    ctx.fillStyle = '#18181B';
    ctx.fillRect(0, 0, width, splitY);
    if (photo) {
      drawImageCover(ctx, photo, 0, 0, width, splitY, spec.coverPhotoFocusY ?? 0.46);
    }

    // Subtle top architectural scrim for crisp masthead readability
    const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.22);
    topGrad.addColorStop(0, 'rgba(16, 16, 18, 0.72)');
    topGrad.addColorStop(1, 'rgba(16, 16, 18, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, height * 0.22);

    // Top masthead: Real KDP mark left + brand/location right + razor rule
    if (logoImg) {
      const tinted = getTintedKdpMark(logoImg, lightInk, rollerHex);
      const lw = width * 0.185;
      const lh = lw / (1252 / 680);
      ctx.drawImage(tinted, marginX, height * 0.044, lw, lh);
    }
    ctx.fillStyle = lightInk;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.font = `700 ${Math.round(width * 0.026)}px "JetBrains Mono", monospace`;
    ctx.fillText(brandName, width - marginX, height * 0.048);
    ctx.fillStyle = 'rgba(246, 246, 242, 0.74)';
    ctx.font = `500 ${Math.round(width * 0.022)}px "JetBrains Mono", monospace`;
    ctx.fillText(spec.coverTag, width - marginX, height * 0.078);

    // Bottom solid matte charcoal architectural slab
    ctx.fillStyle = darkBg;
    ctx.fillRect(0, splitY, width, height - splitY);
    drawSubtleGrain(ctx, width, height, 0.024);

    // Crisp 1px warm-plaster architectural divider rule
    ctx.fillStyle = 'rgba(246, 246, 242, 0.32)';
    ctx.fillRect(0, splitY, width, Math.max(1.5, height * 0.0018));

    // Massive flush-left 2-line display headline
    ctx.fillStyle = lightInk;
    ctx.textBaseline = 'top';
    drawFittedText(
      ctx,
      spec.coverHeadline[0],
      marginX,
      splitY + height * 0.036,
      contentW,
      800,
      Math.round(width * 0.132),
      '"Archivo", "DM Sans", sans-serif',
      'left'
    );
    drawFittedText(
      ctx,
      spec.coverHeadline[1],
      marginX,
      splitY + height * 0.144,
      contentW,
      800,
      Math.round(width * 0.132),
      '"Archivo", "DM Sans", sans-serif',
      'left'
    );

    // Bottom architectural metadata row
    const footRuleY = height * 0.924;
    ctx.strokeStyle = 'rgba(246, 246, 242, 0.22)';
    ctx.lineWidth = Math.max(1, height * 0.0014);
    ctx.beginPath();
    ctx.moveTo(marginX, footRuleY);
    ctx.lineTo(width - marginX, footRuleY);
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(246, 246, 242, 0.68)';
    ctx.font = `600 ${Math.round(width * 0.024)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(spec.coverSubline, marginX, height * 0.958);

    ctx.fillStyle = lightInk;
    ctx.font = `700 ${Math.round(width * 0.028)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(phoneText, width - marginX, height * 0.958);

    ctx.restore();
    return;
  }

  // --------------------------------------------------------------------------
  // LAYOUT 2: 'poster-scrim' (Full-bleed dramatic hero photo + editorial scrim)
  // --------------------------------------------------------------------------
  if (spec.coverLayout === 'poster-scrim') {
    ctx.fillStyle = darkBg;
    ctx.fillRect(0, 0, width, height);
    if (photo) {
      drawImageCover(ctx, photo, 0, 0, width, height, spec.coverPhotoFocusY ?? 0.44);
    }

    // Clean editorial top & bottom gradients (never muddy middle)
    const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.24);
    topGrad.addColorStop(0, 'rgba(16, 16, 18, 0.78)');
    topGrad.addColorStop(1, 'rgba(16, 16, 18, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, height * 0.24);

    const botGrad = ctx.createLinearGradient(0, height * 0.44, 0, height);
    botGrad.addColorStop(0, 'rgba(16, 16, 18, 0)');
    botGrad.addColorStop(0.55, 'rgba(16, 16, 18, 0.80)');
    botGrad.addColorStop(1, 'rgba(16, 16, 18, 0.96)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, height * 0.44, width, height * 0.56);

    drawSubtleGrain(ctx, width, height, 0.022);

    // Top Swiss masthead bar
    ctx.strokeStyle = 'rgba(246, 246, 242, 0.30)';
    ctx.lineWidth = Math.max(1, height * 0.0014);
    ctx.beginPath();
    ctx.moveTo(marginX, height * 0.118);
    ctx.lineTo(width - marginX, height * 0.118);
    ctx.stroke();

    ctx.fillStyle = lightInk;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `700 ${Math.round(width * 0.027)}px "JetBrains Mono", monospace`;
    ctx.fillText(brandName, marginX, height * 0.068);
    ctx.fillStyle = 'rgba(246, 246, 242, 0.72)';
    ctx.font = `500 ${Math.round(width * 0.022)}px "JetBrains Mono", monospace`;
    ctx.fillText(spec.coverTag, marginX, height * 0.095);

    if (logoImg) {
      const tinted = getTintedKdpMark(logoImg, lightInk, rollerHex);
      const lw = width * 0.185;
      const lh = lw / (1252 / 680);
      ctx.drawImage(tinted, width - marginX - lw, height * 0.075 - lh * 0.5, lw, lh);
    }

    // Monumental condensed display lockup over bottom scrim
    ctx.fillStyle = lightInk;
    ctx.textBaseline = 'alphabetic';
    drawFittedText(
      ctx,
      spec.coverHeadline[0],
      marginX,
      height * 0.768,
      contentW,
      800,
      Math.round(width * 0.185),
      '"Barlow Condensed", "Archivo", sans-serif',
      'left'
    );
    drawFittedText(
      ctx,
      spec.coverHeadline[1],
      marginX,
      height * 0.892,
      contentW,
      800,
      Math.round(width * 0.185),
      '"Barlow Condensed", "Archivo", sans-serif',
      'left'
    );

    // Bottom crisp hairline + subline & phone
    ctx.strokeStyle = 'rgba(246, 246, 242, 0.28)';
    ctx.beginPath();
    ctx.moveTo(marginX, height * 0.922);
    ctx.lineTo(width - marginX, height * 0.922);
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(246, 246, 242, 0.76)';
    ctx.font = `600 ${Math.round(width * 0.023)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(spec.coverSubline, marginX, height * 0.956);

    ctx.fillStyle = lightInk;
    ctx.font = `700 ${Math.round(width * 0.028)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(phoneText, width - marginX, height * 0.956);

    ctx.restore();
    return;
  }

  // --------------------------------------------------------------------------
  // LAYOUT 3: 'plaster-frame' (Warm Gallery Plaster #F6F6F2 Swiss Poster)
  // --------------------------------------------------------------------------
  ctx.fillStyle = lightBg;
  ctx.fillRect(0, 0, width, height);
  drawSubtleGrain(ctx, width, height, 0.022);

  // Top header: Real dark + cobalt-roller KDP logo left, service tag right
  if (logoImg) {
    const tinted = getTintedKdpMark(logoImg, darkInk, rollerHex);
    const lw = width * 0.185;
    const lh = lw / (1252 / 680);
    ctx.drawImage(tinted, marginX, height * 0.042, lw, lh);
  }
  ctx.fillStyle = darkInk;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.font = `700 ${Math.round(width * 0.025)}px "JetBrains Mono", monospace`;
  ctx.fillText(brandName, width - marginX, height * 0.046);
  ctx.fillStyle = 'rgba(20, 20, 22, 0.58)';
  ctx.font = `600 ${Math.round(width * 0.022)}px "JetBrains Mono", monospace`;
  ctx.fillText(spec.coverTag, width - marginX, height * 0.075);

  // Razor dark hairline under masthead
  ctx.strokeStyle = 'rgba(20, 20, 22, 0.20)';
  ctx.lineWidth = Math.max(1, height * 0.0015);
  ctx.beginPath();
  ctx.moveTo(marginX, height * 0.122);
  ctx.lineTo(width - marginX, height * 0.122);
  ctx.stroke();

  // Monumental dark editorial display title on warm gallery plaster
  ctx.fillStyle = darkInk;
  ctx.textBaseline = 'top';
  drawFittedText(
    ctx,
    spec.coverHeadline[0],
    marginX,
    height * 0.146,
    contentW,
    800,
    Math.round(width * 0.128),
    '"Archivo", "DM Sans", sans-serif',
    'left'
  );
  drawFittedText(
    ctx,
    spec.coverHeadline[1],
    marginX,
    height * 0.246,
    contentW,
    800,
    Math.round(width * 0.128),
    '"Archivo", "DM Sans", sans-serif',
    'left'
  );

  // Crisp 0px-radius inset architectural photo frame
  const photoTop = Math.round(height * 0.365);
  const photoH = Math.round(height * 0.542);
  ctx.fillStyle = '#E4E4DE';
  ctx.fillRect(marginX, photoTop, contentW, photoH);
  if (photo) {
    drawImageCover(ctx, photo, marginX, photoTop, contentW, photoH, spec.coverPhotoFocusY ?? 0.48);
  }
  ctx.strokeStyle = 'rgba(20, 20, 22, 0.16)';
  ctx.lineWidth = Math.max(1, height * 0.0014);
  ctx.strokeRect(marginX, photoTop, contentW, photoH);

  // Crisp single-line Swiss footer
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(20, 20, 22, 0.65)';
  ctx.font = `600 ${Math.round(width * 0.024)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(spec.coverSubline, marginX, height * 0.952);

  ctx.fillStyle = darkInk;
  ctx.font = `700 ${Math.round(width * 0.029)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.fillText(phoneText, width - marginX, height * 0.952);

  ctx.restore();
}

/**
 * Exports a crisp native 1080×1350 (4:5) PNG cover image for any KDP 4:5 template.
 * Waits for the bundled photo, KDP logo PNG, and web fonts to be ready before rendering.
 */
export async function downloadKdp4x5CoverPng(
  projectId: string,
  outroCopy: KdpLogoSableCustomCopy = DEFAULT_KDP_LOGO_SABLE_COPY,
  filenameOverride?: string
): Promise<void> {
  if (typeof document === 'undefined') return;
  const spec = getKdpIntroCoverSpec(projectId);

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const [photo, logo] = await Promise.all([
    loadImageAsync(spec.coverPhotoUrl),
    loadImageAsync(KDP_LOGO_SABLE_PNG_URL),
  ]);

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  renderKdp4x5CoverImage(ctx, W, H, projectId, outroCopy, photo, logo);

  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${filenameOverride || spec.coverFileSlug}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
