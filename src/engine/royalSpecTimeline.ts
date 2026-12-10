import { ActDefinition } from './timeline';

export const ROYAL_SPEC_DURATION = 10.0;
export const ROYAL_SPEC_FPS = 60;
export const ROYAL_SPEC_TOTAL_FRAMES = Math.round(ROYAL_SPEC_DURATION * ROYAL_SPEC_FPS);
export const ROYAL_SPEC_REFERENCE_URL =
  '/assets/aistudio/gemini_generated_video_e8da50fe_2f3ed556.mp4';

// Exact sub-pixel normalized X centers of the 4 circumferential longitudinal grooves
// measured directly from /public/assets/royal-mile-hollow-front.png
export const ROYAL_SPEC_GROOVE_NORM_X: readonly [number, number, number, number] = [
  0.2942,
  0.4242,
  0.5487,
  0.6751,
];

export const DEFAULT_ROYAL_SPEC_ASSETS = {
  right34: '/assets/royal-mile-hollow-right34.png',
  right34Sticker: '/assets/royal-mile-right34-sticker.png',
  frontTread: '/assets/royal-mile-hollow-front.png',
  left34: '/assets/royal-mile-hollow-left34.png',
} as const;

export interface RoyalSpecLayerFlags {
  whiteStickerOutline: boolean;
  aquaplaningWaterFlow: boolean;
  acousticWaveform: boolean;
  technicalHudLines: boolean;
  studioWallShadow: boolean;
  subtleFilmGrain: boolean;
}

export const DEFAULT_ROYAL_SPEC_LAYERS: RoyalSpecLayerFlags = {
  whiteStickerOutline: true,
  aquaplaningWaterFlow: true,
  acousticWaveform: true,
  technicalHudLines: true,
  studioWallShadow: true,
  subtleFilmGrain: true,
};

export interface RoyalSpecCustomCopy {
  brandName: string;
  modelName: string;
  touringHeadlineA: string;
  touringHeadlineB: string;
  touringSubhead: string;
  aquaplaningTitle: string;
  wetGripLabel: string;
  pitchTitleA: string;
  pitchTitleB: string;
  silentBold: string;
  silentLight: string;
  beltSpec: string;
  wearSpec: string;
  fuelSpec: string;
  speedSpec: string;
  rimSpec: string;
  outroTagline: string;
}

export const DEFAULT_ROYAL_SPEC_COPY: RoyalSpecCustomCopy = {
  brandName: 'ROYAL BLACK',
  modelName: 'ROYAL MILE',
  touringHeadlineA: 'SUMMER',
  touringHeadlineB: 'TOURING TYRE',
  touringSubhead: 'High Mileage Performance',
  aquaplaningTitle: 'AQUAPLANING\nGROOVES',
  wetGripLabel: 'WET GRIP',
  pitchTitleA: '5-FREQUENCY',
  pitchTitleB: 'VARIABLE PITCH',
  silentBold: 'SILENT',
  silentLight: 'CABIN COMFORT',
  beltSpec: 'INTERNAL BELT SHEET',
  wearSpec: 'EVEN TREAD\nWEAR',
  fuelSpec: 'FUEL EFFICIENCY: D',
  speedSpec: 'SPEED RATING: T-W',
  rimSpec: 'RIM SIZE: 12" - 16"',
  outroTagline: 'THE ULTIMATE SUMMER TOURING TYRE',
};

export interface RoyalSpecImages {
  right34?: HTMLImageElement | null;
  right34Sticker?: HTMLImageElement | null;
  frontTread?: HTMLImageElement | null;
  left34?: HTMLImageElement | null;
}

export interface RoyalSpecCustomUrls {
  right34?: string;
  frontTread?: string;
  left34?: string;
}

export const ROYAL_SPEC_ACTS: ActDefinition[] = [
  {
    id: 'rs-act-1',
    number: '01',
    title: 'Sticker Pop & Touring Slide',
    start: 0.0,
    end: 2.0,
    summary:
      'Hollow 3/4 right-sidewall Royal Black Royal Mile pops center with bold die-cut white vinyl sticker backing, architectural framing brackets, then glides left to 11.5% X as the SUMMER TOURING TYRE bullseye leader locks onto the dark inner carcass.',
    cameraSpec: 'Scale 0.56→1.00 center pop (0.00–0.62s) · Smooth left pan to x=11.5% (0.92–1.46s)',
    easingSpec: 'easeOutBack(1.25) pop · easeInOutCubic horizontal pan · easeOutQuart title unveil',
    shapeSpec: '36px dilated white die-cut sticker PNG + hollow right-3/4 cutout + 45° HUD leader',
    audioSpec: '58Hz studio sub-boom on pop · 420Hz bandpass pan swoosh · 1320Hz reticle chirp',
    swatches: [
      { name: 'Studio Slate Key', hex: '#545A5D' },
      { name: 'Die-Cut Vinyl', hex: '#FAFBFD' },
      { name: 'Graphite Floor', hex: '#1C2022' },
    ],
  },
  {
    id: 'rs-act-2',
    number: '02',
    title: '4× Aquaplaning Grooves',
    start: 2.0,
    end: 4.0,
    summary:
      'Dead-straight frontal tread elevation slides smoothly right-of-center as 4 glowing electric-cyan water-evacuation streams shoot vertically down the exact pixel-measured X-coordinates (0.2942, 0.4242, 0.5487, 0.6751) of all four real longitudinal grooves.',
    cameraSpec: 'Clean cut to 0° frontal elevation · Subtle settle x=51%→61.5%, height 58%→65%',
    easingSpec: 'easeOutQuart camera settle · Staggered easeOutCubic hydraulic flow rockets',
    shapeSpec: '3-layer additive cyan bloom shafts + chevron arrowheads + circular Wet Grip emblem',
    audioSpec: '640Hz cut swoosh · 3 staggered crystalline aqua bandpass sweeps (520–720Hz)',
    swatches: [
      { name: 'Aqua Core', hex: '#E0F2FE' },
      { name: 'Hydro Cyan', hex: '#38BDF8' },
      { name: 'Deep Groove', hex: '#0284C7' },
    ],
  },
  {
    id: 'rs-act-3',
    number: '03',
    title: '5-Frequency Variable Pitch',
    start: 4.0,
    end: 5.8,
    summary:
      'Continuous macro whip-pan drives the straight-on tread to the right edge (x=93%, 84% height), spotlighting the outer shoulder pitch blocks with a 5-slash diagonal hatch indicator, SILENT CABIN COMFORT typography, and a live damped acoustic cancellation waveform.',
    cameraSpec: 'Continuous whip-pan x=61.5%→93% · Macro push-in height 65%→84% (3.92–4.34s)',
    easingSpec: 'easeInOutCubic macro pan · Continuous multi-harmonic damped sine wave',
    shapeSpec: '5-bar diagonal hatch strip + bold/light italic contrast + live Gaussian-damped waveform',
    audioSpec: '380Hz deep zoom-pan glide · 5-tone damped sine harmonic chord (220–660Hz)',
    swatches: [
      { name: 'Matte Rubber', hex: '#2B2F32' },
      { name: 'HUD Crisp White', hex: '#FFFFFF' },
      { name: 'Muted Subhead', hex: '#DCE2E8' },
    ],
  },
  {
    id: 'rs-act-4',
    number: '04',
    title: 'Full Engineering Breakdown',
    start: 5.8,
    end: 8.0,
    summary:
      'Camera pulls back smoothly to dead-center (x=50%, 45.5% height), deploying 6 staggered dual-sided automotive HUD callouts cleanly inside safe vertical margins: Internal Belt Sheet, Even Tread Wear, Fuel Efficiency D, Speed Rating T-W, Rim Size 12"-16", and tonal load squares.',
    cameraSpec: 'Smooth pull-back x=93%→50% · Height 84%→45.5% centered spec plate (5.72–6.18s)',
    easingSpec: 'easeInOutCubic pull-back · 140ms staggered HUD leader reveals',
    shapeSpec: 'Dual-sided bullseye anchors + frosted 8% spec plates + corner brackets + 4 tonal squares',
    audioSpec: '460Hz air pull-back whoosh · 5 ascending digital reticle ticks (1200–1760Hz)',
    swatches: [
      { name: 'Frosted HUD', hex: '#3D4347' },
      { name: 'Spec Ink', hex: '#FFFFFF' },
      { name: 'Shadow Cast', hex: '#07090B' },
    ],
  },
  {
    id: 'rs-act-5',
    number: '05',
    title: 'Hollow 3/4 Hero Lockup',
    start: 8.0,
    end: 10.0,
    summary:
      'Clean rotational unfold transitions from frontal tread into the unmounted hollow left-3/4 tyre (showing the dark slate cyclorama directly through the hollow center bore with zero sticker outline), anchored beneath the bold italic ROYAL BLACK / ROYAL MILE lockup.',
    cameraSpec: 'Rotational scaleX 0.74→1.00 unfold · Lower-stage hero float scale 0.97→1.035',
    easingSpec: 'easeOutQuart unfold & stacked headline lockup · Left-to-right clip reveal on ROYAL MILE',
    shapeSpec: 'Unmounted hollow left-3/4 PNG + 5-pass 46° raking wall shadow + Barlow Condensed 800 Italic',
    audioSpec: '52Hz cinematic trailer bass drop + 440Hz metallic lockup shimmer',
    swatches: [
      { name: 'Hero White', hex: '#FFFFFF' },
      { name: 'Cyclorama Mid', hex: '#33383B' },
      { name: 'Deep Vignette', hex: '#1C2022' },
    ],
  },
];

export function getActiveRoyalSpecAct(timeSec: number): ActDefinition {
  const t = ((timeSec % ROYAL_SPEC_DURATION) + ROYAL_SPEC_DURATION) % ROYAL_SPEC_DURATION;
  return (
    ROYAL_SPEC_ACTS.find((a) => t >= a.start && t < a.end) ??
    ROYAL_SPEC_ACTS[ROYAL_SPEC_ACTS.length - 1]
  );
}
