import {
  DEFAULT_KDP_LOGO_SABLE_COPY,
  DEFAULT_KDP_LOGO_SABLE_LAYERS,
  KDP_LOGO_SABLE_DURATION,
  KdpLogoSableCustomCopy,
  KdpLogoSableLayerFlags,
  resolveKdpLogoPalette,
} from './kdpLogoSableTimeline';
import { renderKdpLogoSableFrame } from './kdpLogoSableRenderer';
import { KDP_INTRO_DURATION, renderKdpKineticIntro } from './kdpIntroAndCover';
import { ActDefinition } from './timeline';
import { KDP_STACK_DURATION } from './kdpStackTimeline';
import { KDP_DYNAMIC_DURATION } from './kdpDynamicTimeline';
import { KDP_SPLIT_DURATION } from './kdpSplitTimeline';
import { KDP_CARDFLIP_DURATION } from './kdpCardFlipTimeline';
import { KDP_TNF_DURATION } from './kdpTnfTimeline';
import {
  KDP_MMG_CIRCLES_DURATION,
  KDP_MMG_DARK_DURATION,
  KDP_MMG_LIGHT_DURATION,
} from './kdpMmgTimeline';
import { KDP_TRENDY_DURATION } from './kdpTrendyTimeline';

// ============================================================================
// KRUGERSDORP PAINTING · UNIVERSAL CIRCLE-IRIS → LOGO REVEAL OUTRO COMPOSITOR
// Transitions the last scene of any KDP 4:5 video cleanly into a shrinking
// centered circle that collapses into our near-black charcoal void and blooms
// directly into the K → D → Cobalt Paint Roller logo reveal + 3.75s contact hold.
// ============================================================================

export { KDP_INTRO_DURATION };
export const KDP_CIRCLE_IRIS_DUR = 0.52; // Last scene smoothly collapses into a crisp circle
export const KDP_LOGO_OUTRO_START_OFFSET = 0.82; // Exact Beat 3 onset in renderKdpLogoSableFrame
export const KDP_LOGO_REVEAL_OUTRO_DUR = KDP_LOGO_SABLE_DURATION - KDP_LOGO_OUTRO_START_OFFSET; // 5.68s
export const KDP_CIRCLE_OUTRO_TOTAL_DUR = Number(
  (KDP_CIRCLE_IRIS_DUR + KDP_LOGO_REVEAL_OUTRO_DUR).toFixed(2)
); // 6.20s exact

export type Kdp4x5OutroProjectId =
  | 'kdp-stack-4x5'
  | 'kdp-dynamic-4x5'
  | 'kdp-split-roof-exterior-4x5'
  | 'kdp-split-estates-vacant-4x5'
  | 'kdp-cardflip-4x5'
  | 'kdp-tnf-thermo-4x5'
  | 'kdp-tnf-nuptse-4x5'
  | 'kdp-mmg-dark-4x5'
  | 'kdp-mmg-circles-4x5'
  | 'kdp-mmg-light-4x5'
  | 'kdp-trendy-roof-exterior-4x5'
  | 'kdp-trendy-estates-vacant-4x5';

/**
 * Exact clean last-scene handoff timestamp (in seconds) for each KDP 4:5 video.
 * Chosen so the video's final scene settles cleanly before imploding into the circle
 * without double-wrapping back to scene 1 or showing a redundant old text outro.
 */
export const KDP_4X5_OUTRO_HANDOFF: Record<Kdp4x5OutroProjectId, number> = {
  'kdp-stack-4x5': 10.9, // Card 08 (HOMES) dead-center before rolling back to Card 01
  'kdp-dynamic-4x5': 20.6, // Climax of Scene 8 ("PAINTING") replacing old plain text endcard
  'kdp-split-roof-exterior-4x5': 14.2, // Final bento showcase settled cleanly
  'kdp-split-estates-vacant-4x5': 14.2, // Final bento showcase settled cleanly
  'kdp-cardflip-4x5': Number((KDP_CARDFLIP_DURATION - 0.3).toFixed(2)),
  'kdp-tnf-thermo-4x5': Number((KDP_TNF_DURATION - 0.3).toFixed(2)),
  'kdp-tnf-nuptse-4x5': Number((KDP_TNF_DURATION - 0.3).toFixed(2)),
  'kdp-mmg-dark-4x5': Number((KDP_MMG_DARK_DURATION - 0.3).toFixed(2)),
  'kdp-mmg-circles-4x5': Number((KDP_MMG_CIRCLES_DURATION - 0.3).toFixed(2)),
  'kdp-mmg-light-4x5': Number((KDP_MMG_LIGHT_DURATION - 0.3).toFixed(2)),
  'kdp-trendy-roof-exterior-4x5': Number((KDP_TRENDY_DURATION - 0.3).toFixed(2)),
  'kdp-trendy-estates-vacant-4x5': Number((KDP_TRENDY_DURATION - 0.3).toFixed(2)),
};

export const KDP_4X5_BODY_DURATIONS: Record<Kdp4x5OutroProjectId, number> = {
  'kdp-stack-4x5': KDP_STACK_DURATION,
  'kdp-dynamic-4x5': KDP_DYNAMIC_DURATION,
  'kdp-split-roof-exterior-4x5': KDP_SPLIT_DURATION,
  'kdp-split-estates-vacant-4x5': KDP_SPLIT_DURATION,
  'kdp-cardflip-4x5': KDP_CARDFLIP_DURATION,
  'kdp-tnf-thermo-4x5': KDP_TNF_DURATION,
  'kdp-tnf-nuptse-4x5': KDP_TNF_DURATION,
  'kdp-mmg-dark-4x5': KDP_MMG_DARK_DURATION,
  'kdp-mmg-circles-4x5': KDP_MMG_CIRCLES_DURATION,
  'kdp-mmg-light-4x5': KDP_MMG_LIGHT_DURATION,
  'kdp-trendy-roof-exterior-4x5': KDP_TRENDY_DURATION,
  'kdp-trendy-estates-vacant-4x5': KDP_TRENDY_DURATION,
};

export function isKdp4x5OutroProjectId(id: string): id is Kdp4x5OutroProjectId {
  return Object.prototype.hasOwnProperty.call(KDP_4X5_OUTRO_HANDOFF, id);
}

export function getKdp4x5OutroHandoff(id: Kdp4x5OutroProjectId): number {
  return KDP_4X5_OUTRO_HANDOFF[id];
}

/** Exact timeline timestamp (including the 2.20s kinetic intro) where the Circle-Iris Outro begins. */
export function getKdp4x5OutroStart(id: Kdp4x5OutroProjectId): number {
  return Number((KDP_INTRO_DURATION + KDP_4X5_OUTRO_HANDOFF[id]).toFixed(2));
}

export function getKdp4x5TotalDuration(id: Kdp4x5OutroProjectId): number {
  return Number(
    (KDP_INTRO_DURATION + KDP_4X5_OUTRO_HANDOFF[id] + KDP_CIRCLE_OUTRO_TOTAL_DUR).toFixed(2)
  );
}

export function getKdp4x5TotalFrames(id: Kdp4x5OutroProjectId, fps = 60): number {
  return Math.round(getKdp4x5TotalDuration(id) * fps);
}

export function wrapKdp4x5ActsWithIntroAndOutro(
  acts: ActDefinition[],
  handoffSec: number,
  introActId: string,
  outroActId: string
): ActDefinition[] {
  const outroStart = Number((KDP_INTRO_DURATION + handoffSec).toFixed(2));
  const totalSec = Number((outroStart + KDP_CIRCLE_OUTRO_TOTAL_DUR).toFixed(2));

  const introAct: ActDefinition = {
    id: introActId,
    number: '01',
    title: 'Kinetic Typography Intro',
    start: 0,
    end: KDP_INTRO_DURATION,
    summary:
      'Short, high-impact 2.20s Swiss kinetic typography opener matched to the near-black charcoal, warm gallery plaster, and cobalt paint-roller brand identity before parting via an architectural curtain wipe straight into Scene 1.',
    cameraSpec: 'Flat editorial poster lock → crisp 0.36s architectural curtain/shutter unveil',
    easingSpec: 'Quintic masked baseline slams + exponential curtain wipe directly into frame 0',
    shapeSpec: 'Bold Archivo / Barlow Condensed kinetic headlines + 1px Swiss hairlines + real KDP mark',
    audioSpec: 'Crisp minimalist typographic ticks + soft curtain air-wipe into beat 1',
    swatches: [
      { name: 'Near-Black Charcoal', hex: '#101012' },
      { name: 'Gallery Plaster', hex: '#F6F6F2' },
      { name: 'Roller Cobalt', hex: '#2563EB' },
    ],
  };

  const shiftedBody = acts.map((act, idx) => ({
    ...act,
    number: String(idx + 2).padStart(2, '0'),
    start: Number((act.start + KDP_INTRO_DURATION).toFixed(2)),
    end:
      idx === acts.length - 1
        ? outroStart
        : Number((Math.min(act.end, handoffSec) + KDP_INTRO_DURATION).toFixed(2)),
  }));

  const outroNum = String(shiftedBody.length + 2).padStart(2, '0');
  const outroAct: ActDefinition = {
    id: outroActId,
    number: outroNum,
    title: 'Circle Iris → KDP Logo Reveal & Contact Outro',
    start: outroStart,
    end: totalSec,
    summary:
      'The final scene collapses smoothly into a centered geometric circle over the near-black charcoal void, transforming directly into the K → D → Cobalt Paint Roller logo reveal, warm plaster polarity bloom, and 3.75s West Rand · 076 471 9933 architectural endcard.',
    cameraSpec: 'Radial circle iris implosion → live paint-roller polarity portal → editorial footer hold',
    easingSpec: '2-stage cinematic circle contraction + quintic logo glide & matte charcoal slab rise',
    shapeSpec: 'Shrinking circular portal with subtle chalk rim → round-capped KDP logo → full-width 076 471 9933',
    audioSpec: 'Clean groove crossfade into iris suction sweep, stroke ticks & warm D-major-9 bloom',
    swatches: [
      { name: 'Near-Black Charcoal', hex: '#101012' },
      { name: 'Gallery Plaster', hex: '#F6F6F2' },
      { name: 'Roller Cobalt', hex: '#2563EB' },
    ],
  };

  return [introAct, ...shiftedBody, outroAct];
}

// ============================================================================
// EASING & GRAIN HELPERS
// ============================================================================
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInCubic = (x: number) => x * x * x;

let outroGrainCanvas: HTMLCanvasElement | null = null;
function getOutroGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (outroGrainCanvas) return outroGrainCanvas;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  const id = gctx.createImageData(160, 160);
  let seed = 133791;
  for (let i = 0; i < id.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 0xff;
    id.data[i] = v;
    id.data[i + 1] = v;
    id.data[i + 2] = v;
    id.data[i + 3] = 255;
  }
  gctx.putImageData(id, 0, 0);
  outroGrainCanvas = c;
  return c;
}

/**
 * Computes the exact KDP Logo starting anchor coordinates (matching kdpLogoSableRenderer.ts
 * with footerLiftP = 0) so the closing circle releases the 3 seed dots directly onto the
 * logo's opening stroke positions with zero jump.
 */
function computeLogoSeedCoords(
  stageW: number,
  stageH: number,
  scaleMult: number,
  hasWordmark: boolean
): Array<[number, number, boolean]> {
  const isLandscape = stageW > stageH * 1.15;
  const baseTargetW = isLandscape ? stageH * 0.66 : stageW * 0.78;
  const targetW = Math.min(stageW * 0.86, baseTargetW) * Math.max(0.75, Math.min(1.2, scaleMult));
  const aspect = 1252 / 680;
  const targetH = targetW / aspect;

  const wordmarkGap = hasWordmark ? Math.max(24, stageH * 0.048) : 0;
  const wordmarkVisualH = hasWordmark ? Math.max(24, (isLandscape ? stageH : stageW) * 0.058) : 0;
  const lockupH = targetH + wordmarkGap + wordmarkVisualH;

  const x = (stageW - targetW) * 0.5;
  const y = Math.max(stageH * 0.065, (stageH - lockupH) * 0.5);

  return [
    [x + targetW * 0.062, y + targetH * 0.105, false], // K vertical stem top
    [x + targetW * 0.362, y + targetH * 0.295, false], // D inner bar top
    [x + targetW * 0.642, y + targetH * 0.176, true], // Cobalt paint roller sleeve
  ];
}

/**
 * Master frame compositor: plays the main KDP video up to `handoffSec`, smoothly collapses
 * its last scene into a crisp centered circle over the near-black charcoal void, and hands
 * off pixel-for-pixel into the KDP Kinetic Polarity Logo Reveal + 3.75s contact hold.
 */
export function renderWithKdpCircleOutro(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  handoffSec: number,
  renderBodyFrame: (c: CanvasRenderingContext2D, w: number, h: number, bodyT: number) => void,
  outroLayers: KdpLogoSableLayerFlags = DEFAULT_KDP_LOGO_SABLE_LAYERS,
  outroCopy: KdpLogoSableCustomCopy = DEFAULT_KDP_LOGO_SABLE_COPY,
  projectId: string = 'kdp-stack-4x5'
): void {
  const outroStart = KDP_INTRO_DURATION + handoffSec;
  const totalDur = outroStart + KDP_CIRCLE_OUTRO_TOTAL_DUR;
  const t = ((timeSec % totalDur) + totalDur) % totalDur;

  // PHASE 0: Short & Sweet Kinetic Typography Intro (0.00s → 2.20s)
  if (t < KDP_INTRO_DURATION) {
    renderKdpKineticIntro(
      ctx,
      width,
      height,
      t,
      projectId,
      (c, w, h) => renderBodyFrame(c, w, h, 0),
      outroCopy
    );
    return;
  }

  // PHASE 1: Main video body (2.20s → 2.20s + handoffSec)
  if (t < outroStart) {
    renderBodyFrame(ctx, width, height, t - KDP_INTRO_DURATION);
    return;
  }

  const outroElapsed = t - outroStart;

  // PHASE 2: Last Scene → Crisp Centered Circle Iris Collapse (0.00s → 0.52s)
  if (outroElapsed < KDP_CIRCLE_IRIS_DUR) {
    const irisP = clamp01(outroElapsed / KDP_CIRCLE_IRIS_DUR);
    const palette = resolveKdpLogoPalette(outroCopy, outroLayers.rollerAccentTint);
    const cx = width * 0.5;
    const cy = height * 0.5;

    // 1. Matte near-black charcoal backdrop matching Beat 3 of the KDP Logo Reveal
    ctx.save();
    ctx.fillStyle = palette.darkBg;
    ctx.fillRect(0, 0, width, height);
    if (outroLayers.subtlePaperGrain) {
      const gc = getOutroGrainCanvas();
      if (gc) {
        ctx.save();
        ctx.globalAlpha = 0.026;
        const pat = ctx.createPattern(gc, 'repeat');
        if (pat) {
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
      }
    }

    // 2. Two-stage circular iris radius:
    //    - 0.00 -> 0.44: Corners swiftly round into a bold, unmistakable circle (~36% min-dim radius)
    //    - 0.44 -> 0.90: Circle tightens smoothly down to 0px at center
    const maxR = Math.hypot(width, height) * 0.54;
    const holdCircleR = Math.min(width, height) * 0.34;
    let portalR = 0;
    if (irisP < 0.44) {
      const u = easeOutCubic(irisP / 0.44);
      portalR = maxR + (holdCircleR - maxR) * u;
    } else if (irisP < 0.92) {
      const u = easeInCubic((irisP - 0.44) / 0.48);
      portalR = holdCircleR * (1 - u);
    } else {
      portalR = 0;
    }

    // Draw the video's final scene inside the shrinking circle with a subtle lens pull-in
    if (portalR > 0.75) {
      const lensScale = 1 - 0.1 * easeInOutCubic(irisP);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, portalR, 0, Math.PI * 2);
      ctx.clip();

      ctx.translate(cx, cy);
      ctx.scale(lensScale, lensScale);
      ctx.translate(-cx, -cy);
      // Hold cleanly at the exact handoff frame so no scene loop jump occurs during collapse
      renderBodyFrame(ctx, width, height, Math.max(0, handoffSec - 0.01));
      ctx.restore();

      // Subtle crisp chalk rim around the circle so dark scenes still read unmistakably circular
      const rimAlpha =
        Math.sin(clamp01((irisP - 0.06) / 0.84) * Math.PI) * 0.32;
      if (rimAlpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = palette.darkStageLogo;
        ctx.globalAlpha = rimAlpha;
        ctx.lineWidth = Math.max(1.5, Math.min(width, height) * 0.003);
        ctx.beginPath();
        ctx.arc(cx, cy, portalR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. As the circle closes at center (0.72 -> 1.00), release the 3 KDP Logo anchor seeds
    //    out from center (cx, cy) straight onto the opening stroke positions of Beat 3!
    if (irisP > 0.7) {
      const seedP = easeOutCubic(clamp01((irisP - 0.7) / 0.3));
      const baseW = (width > height * 1.15 ? height * 0.66 : width * 0.78) * (outroCopy.logoScale || 1);
      const rDot = Math.max(3, baseW * 0.012) * clamp01(seedP * 1.25);
      const seeds = computeLogoSeedCoords(
        width,
        height,
        outroCopy.logoScale || 1.0,
        outroLayers.brandWordmark
      );
      const accentCol = palette.useTwoToneRoller ? palette.rollerAccent : palette.darkStageLogo;

      ctx.save();
      seeds.forEach(([tx, ty, isRoller]) => {
        const sx = cx + (tx - cx) * seedP;
        const sy = cy + (ty - cy) * seedP;
        ctx.fillStyle = isRoller ? accentCol : palette.darkStageLogo;
        ctx.beginPath();
        ctx.arc(sx, sy, rDot, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  // PHASE 3: KDP Kinetic Polarity Logo Reveal Outro (Beat 3 -> Beat 4 -> 3.75s Contact Hold)
  const logoElapsed = outroElapsed - KDP_CIRCLE_IRIS_DUR;
  const logoTime = Math.min(
    KDP_LOGO_SABLE_DURATION - 0.001,
    KDP_LOGO_OUTRO_START_OFFSET + logoElapsed
  );
  renderKdpLogoSableFrame(ctx, width, height, logoTime, outroLayers, outroCopy);
}
