import { ActDefinition } from './timeline';

/**
 * Project 34 — "Absolute Offroad (AOR): Kinetic Monogram Reveal"
 * 1:1 Forensic reverse-engineering of the 5.067s (304 frames @ 60fps) ARDV Development
 * minimalist kinetic monogram reveal & seamless reverse-collapse loop, rebuilt cleanly
 * around the real Absolute Offroad AOR vector cutout (1812×744 RGBA).
 */

export const AOR_LOGO_FPS = 60;
export const AOR_LOGO_TOTAL_FRAMES = 304;
export const AOR_LOGO_DURATION = AOR_LOGO_TOTAL_FRAMES / AOR_LOGO_FPS; // 5.0667s

export const AOR_LOGO_REFERENCE_URL =
  '/assets/aistudio/ecb8fbdb16e5065b6272c7725be74436__1__236822f1.mp4';
export const AOR_LOGO_ASSET_URL =
  '/assets/aistudio/aorpng_ced16687.png';

export interface AorLogoLayerFlags {
  introStrokeDance: boolean;
  centerOutUnfold: boolean;
  subtitleRipple: boolean;
  reverseCollapseLoop: boolean;
  darkStudioInvert: boolean;
  subtleBreathScale: boolean;
}

export const DEFAULT_AOR_LOGO_LAYERS: AorLogoLayerFlags = {
  introStrokeDance: true,
  centerOutUnfold: true,
  subtitleRipple: true,
  reverseCollapseLoop: true,
  darkStudioInvert: false,
  subtleBreathScale: true,
};

export interface AorLogoCustomCopy {
  customSubtitle: string;
  microTag: string;
}

export const DEFAULT_AOR_LOGO_COPY: AorLogoCustomCopy = {
  customSubtitle: '',
  microTag: '079 507 0901',
};

export const AOR_LOGO_ACTS: ActDefinition[] = [
  {
    id: 'aor-act-1',
    number: '01',
    title: 'Dual Geometric Stroke Dance → Twin Slash Lock',
    start: 0.0,
    end: 1.08,
    summary:
      '0.00–1.08s · Pure white canvas opens with two opposing bold black strokes in 180° point-symmetry that trace sharp geometric chevrons, shear into parallel forward slashes (//), kiss through a tight center pivot, and lock into two parallel diagonal seed bars (\\\\) matching the exact slant of the A|O interlock channel.',
    cameraSpec: 'Static 9:16 minimalist studio frame centered at (360, 640) with zero camera clutter',
    easingSpec: 'Crisp easeInOutQuart stroke draw-on (0.05–0.35s) → chevron whip (0.35–0.72s) → parallel seed lock (0.72–1.05s)',
    shapeSpec: 'Bold uniform-weight geometric strokes matching the exact stem weight & 56° diagonal pitch of the AOR monogram',
    audioSpec: 'Crisp rhythmic minimal synth ticks & filtered air shimmer synced to each directional fold',
    swatches: [
      { name: 'Pure Studio White', hex: '#FFFFFF' },
      { name: 'Monogram Black', hex: '#000000' },
      { name: 'Hairline Shadow', hex: '#1A1A1A' },
      { name: 'Edge Ink', hex: '#0A0A0A' },
    ],
  },
  {
    id: 'aor-act-2',
    number: '02',
    title: 'Center-Outward A|O|R Unfold & Subtitle Ripple',
    start: 1.08,
    end: 1.74,
    summary:
      '1.08–1.74s · From the locked center twin-diagonal seed, the real AOR monogram unfolds symmetrically outward: the central O ring sweeps open while the A wing and R wing glide cleanly outward along their exact bevel channels, paired with a center-outward per-letter reveal of ABSOLUTE OFFROAD underneath.',
    cameraSpec: 'Dead-center horizontal expansion from 14% seed width to 100% full 580px brand lockup',
    easingSpec: 'easeOutExpo horizontal wing glide + smooth radial O-ring unmask + staggered center-outward wordmark ripple',
    shapeSpec: 'Surgical 3-part polygon split of real 1812×744 AOR RGBA cutout (A wing / O ring / R wing) + 15-slice subtitle ripple',
    audioSpec: 'Clean harmonic chord swell blooming right at 1.10s as the monogram expands to full lock',
    swatches: [
      { name: 'Pure Studio White', hex: '#FFFFFF' },
      { name: 'Monogram Black', hex: '#000000' },
      { name: 'Mid-Tone Anti-Alias', hex: '#484848' },
      { name: 'Pure Contrast', hex: '#050505' },
    ],
  },
  {
    id: 'aor-act-3',
    number: '03',
    title: 'Crisp Full-Resolution AOR Brand Hold',
    start: 1.74,
    end: 4.22,
    summary:
      '1.74–4.22s · Untouched full-resolution Absolute Offroad AOR lockup holds razor-sharp and dead-center for 2.48 seconds with an ultra-subtle studio breathing push (1.000× → 1.014×) for maximum readability and executive brand authority.',
    cameraSpec: 'Locked dead-center presentation with whisper-smooth 1.4% optical breath across the hold',
    easingSpec: 'Linear micro-scale breath with zero visual jitter',
    shapeSpec: 'Full 1812×744 native RGBA AOR monogram & ABSOLUTE OFFROAD wordmark rendered seamlessly',
    audioSpec: 'Warm minimalist electronic pad sustain holding cleanly beneath the brand lockup',
    swatches: [
      { name: 'Pure Studio White', hex: '#FFFFFF' },
      { name: 'Monogram Black', hex: '#000000' },
      { name: 'Dark Invert Mode', hex: '#09090B' },
      { name: 'Inverted Ink', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'aor-act-4',
    number: '04',
    title: 'Symmetric Reverse Collapse → Seamless Loop',
    start: 4.22,
    end: AOR_LOGO_DURATION,
    summary:
      '4.22–5.067s · Mirroring the intro unfold in reverse, the A and R wings glide sharply back into center while ABSOLUTE OFFROAD wipes inward from the edges, compressing into the twin parallel diagonal bars (\\\\) that trim rapidly to clean white for a 100% seamless loop.',
    cameraSpec: 'Centered symmetric inward compression back into twin parallel slashes → pure white clear at 4.95s',
    easingSpec: 'easeInOutQuart inward wing collapse (4.22–4.66s) → crisp twin-slash trim-out (4.66–4.95s)',
    shapeSpec: 'Exact reverse polygon fold & edge-to-center subtitle retraction returning cleanly to blank frame',
    audioSpec: 'Taut reverse filtered air-pull & crisp final decay into seamless loop wrap',
    swatches: [
      { name: 'Pure Studio White', hex: '#FFFFFF' },
      { name: 'Monogram Black', hex: '#000000' },
      { name: 'Trim Core', hex: '#141414' },
      { name: 'Clean Exit', hex: '#FAFAFA' },
    ],
  },
];

export function getActiveAorLogoAct(t: number): ActDefinition {
  const clamped = ((t % AOR_LOGO_DURATION) + AOR_LOGO_DURATION) % AOR_LOGO_DURATION;
  for (let i = AOR_LOGO_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= AOR_LOGO_ACTS[i].start) {
      return AOR_LOGO_ACTS[i];
    }
  }
  return AOR_LOGO_ACTS[0];
}
