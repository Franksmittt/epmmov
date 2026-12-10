import { ActDefinition } from './timeline';

// 14.00-second (840 frames @ 60fps) 9:16 Vertical Product Commercial
// HELLA ANTARES 9-Inch LED Spotlight — Intro + 3 Main Scenes (Outro left clean for user)
//   Act 01 (0.00–4.35s): Intro · Full-screen pure-white supernova explosion -> Newtonian collapse -> 1:1 flare match-cut into covered Antares 9"
//   Act 02 (4.35–7.85s): Scene 1 · Protective hard cover lifts off -> ^ DRL wakes up -> 52 LEDs & 2 projector domes ignite with specs (8,500 LM · 52 LEDs · 5,700K · 215W)
//   Act 03 (7.85–10.95s): Scene 2 · Studio 3/4 Hero & 3/4 Side Profile showcasing faceted diamond reflectors, die-cast cooling fins, IP67/IP69K durability
//   Act 04 (10.95–14.00s): Scene 3 · Single lamp splits into matched twin pair firing 800m+ / 80m-wide dual beams through pitch black -> dims to twin glowing ^ chevrons for outro handoff
export const HELLA_ANTARES_DURATION = 14.0;
export const HELLA_ANTARES_TOTAL_FRAMES = 840;

export const HELLA_ANTARES_ASSET_PATHS = {
  coverFront: '/assets/antares/antares-cover-front.png',
  frontLit: '/assets/antares/antares-front-lit.png',
  frontClean: '/assets/antares/antares-front-clean.png',
  threeQuarter: '/assets/antares/antares-threequarter.png',
  sideProfile: '/assets/antares/antares-side-profile.png?v=2',
} as const;

export interface HellaAntaresImages {
  coverFront?: HTMLImageElement | null;
  frontLit?: HTMLImageElement | null;
  frontClean?: HTMLImageElement | null;
  threeQuarter?: HTMLImageElement | null;
  sideProfile?: HTMLImageElement | null;
}

export interface HellaAntaresLayerFlags {
  silkParticleIntro: boolean;
  supernovaIntro: boolean;
  coverLiftReveal: boolean;
  stagedLedIgnition: boolean;
  volumetricBeams: boolean;
  specTypography: boolean;
  studioRimLighting: boolean;
}

export const DEFAULT_HELLA_ANTARES_LAYERS: HellaAntaresLayerFlags = {
  silkParticleIntro: true,
  supernovaIntro: false,
  coverLiftReveal: true,
  stagedLedIgnition: true,
  volumetricBeams: true,
  specTypography: true,
  studioRimLighting: true,
};

export interface HellaAntaresCustomCopy {
  brandName: string;
  modelName: string;
  sizeTag: string;
  lumensValue: string;
  ledCountValue: string;
  kelvinValue: string;
  wattsValue: string;
  reachValue: string;
  spreadValue: string;
  ratingLine: string;
}

export const DEFAULT_HELLA_ANTARES_COPY: HellaAntaresCustomCopy = {
  brandName: 'HELLA',
  modelName: 'ANTARES',
  sizeTag: '9 INCH LED',
  lumensValue: '8,500 LM',
  ledCountValue: '52 LEDS',
  kelvinValue: '5,700K',
  wattsValue: '215W',
  reachValue: '800m+',
  spreadValue: '80m',
  ratingLine: 'IP67 / IP69K · 12V / 24V · ECE APPROVED',
};

export const HELLA_ANTARES_ACTS: ActDefinition[] = [
  {
    id: 'ha-act-1',
    number: '01',
    title: 'Intro · 3-in-1 Silk Particle Morph',
    start: 0.0,
    end: 4.35,
    summary:
      '0.00–4.35s · 51,984 GPU-driven monochrome micro-particles flow from oblique depth-occluded terrain waves into a spinning silk torus with a sweeping C-arc dissolve, then elastically crystallize pixel-for-pixel onto the HELLA Antares 9" silhouette before an optical wave from the ^ chevron materializes the real spotlight.',
    cameraSpec: 'Oblique terrain glide -> head-on torus swing -> subtle 3/4 parallax reveal locking 1:1 dead-on at 3.68s',
    easingSpec: '3D Simplex fBm waves + divergence-free Curl Noise silk folds -> staged quartic spring lock -> radial optical sweep',
    shapeSpec: '51,984 crisp 1.5px additive GL_POINTS + black Z-buffer valley occluder morphing 1:1 into antares-cover-front.png',
    audioSpec: 'Deep obsidian sub-drone -> silk vortex sweep -> rising magnetic crystallization harmonic -> 5,700K ignition lock',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: '5700K Pure White', hex: '#FFFFFF' },
      { name: 'Matte Shell', hex: '#1B1D21' },
      { name: 'Caustic Silver', hex: '#CBD5E1' },
    ],
  },
  {
    id: 'ha-act-2',
    number: '02',
    title: 'Scene 1 · Cover Off & 52-LED Ignition',
    start: 4.35,
    end: 7.85,
    summary:
      '4.35–7.85s · The matte-black protective cover smoothly lifts clear of the 1:1 aligned front bezel, unveiling the glowing ^ DRL chevron and outer contour bars before all 7 diamond-faceted umbrella reflectors and twin bottom projector domes ignite in crisp staggered sequence.',
    cameraSpec: 'Dead-on 0° symmetric macro push-in locked to the ^ chevron apex',
    easingSpec: 'Cubic-out protective cover glide + rapid staggered LED optical ignition',
    shapeSpec: '1:1 pixel-registered cover -> dark-lit DRL -> full 52-LED bright optical array with 8,500 LM / 52 LEDS / 5,700K / 215W specs',
    audioSpec: 'Pneumatic cover unclip + crisp staggered electrical relay ignitions',
    swatches: [
      { name: 'Obsidian Studio', hex: '#050608' },
      { name: 'Daylight White', hex: '#FFFFFF' },
      { name: 'Diamond Chrome', hex: '#D8DEE6' },
      { name: 'Steel Rule', hex: '#333842' },
    ],
  },
  {
    id: 'ha-act-3',
    number: '03',
    title: 'Scene 2 · 3/4 Optics & Die-Cast Heatsink',
    start: 7.85,
    end: 10.95,
    summary:
      '7.85–10.95s · Dramatic dark-slate studio turn: glides from the sculpted 3/4 front-left angle (highlighting the 7 faceted reflectors & twin projector domes) into a crisp whip-swap onto the 3/4 side profile showcasing the heavy-duty die-cast aluminum heatsink fins and stainless pivot hardware.',
    cameraSpec: 'Opposing parallax studio glides with sweeping overhead softbox rim highlights',
    easingSpec: 'Quartic deceleration settle into sharp kinetic angle whip-cut',
    shapeSpec: 'Transparent HD 3/4 hero & 3/4 side-profile cutouts paired with minimal Swiss spec callouts',
    audioSpec: 'Tactile low-end camera whip transitions + metallic studio shimmer',
    swatches: [
      { name: 'Architectural Slate', hex: '#0A0C10' },
      { name: 'Anodised Alloy', hex: '#262A32' },
      { name: 'Crisp White', hex: '#F8FAFC' },
      { name: 'Muted Silver', hex: '#94A3B8' },
    ],
  },
  {
    id: 'ha-act-4',
    number: '04',
    title: 'Scene 3 · Twin Pair 800m+ Beam Punch',
    start: 10.95,
    end: HELLA_ANTARES_DURATION,
    summary:
      '10.95–14.00s · Snaps back to pitch-black night as the single spotlight splits symmetrically into a matched twin pair, firing intense 5,700K volumetric beams (800m+ reach · 80m spread) before dimming cleanly to twin glowing ^ chevrons—ready for your custom outro.',
    cameraSpec: 'Symmetric twin-pair split + slow heroic pullback through volumetric 5,700K beam cones',
    easingSpec: 'Expo-out twin split -> sustained beam bloom -> clean dark fade-down handoff',
    shapeSpec: 'Matched twin lit Antares 9" pair with additive volumetric light cones and crisp 800m+ / 80m figures',
    audioSpec: 'Sub-bass twin split -> high-output 215W beam surge -> clean trailing hum for outro',
    swatches: [
      { name: 'Night Black', hex: '#000000' },
      { name: 'Beam Core', hex: '#FFFFFF' },
      { name: '5700K Cone', hex: '#DCE8F8' },
      { name: 'Twin DRL', hex: '#E2E8F0' },
    ],
  },
];

export function getActiveHellaAntaresAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % HELLA_ANTARES_DURATION) + HELLA_ANTARES_DURATION) %
    HELLA_ANTARES_DURATION;
  for (let i = HELLA_ANTARES_ACTS.length - 1; i >= 0; i--) {
    if (t >= HELLA_ANTARES_ACTS[i].start) {
      return HELLA_ANTARES_ACTS[i];
    }
  }
  return HELLA_ANTARES_ACTS[0];
}
