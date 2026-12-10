import { ActDefinition } from './timeline';

// 8.67-second (520 frames @ 60fps) Exact Seamless Loop Recreation of the Gravity Supernova Cycle
// Full-screen 9:16 edge-to-edge detonation & Newtonian accretion with blazing pure-white lunar orb:
//   - Native video cycle period: 8.67s (first explosion at 2.68s, second at 11.35s -> Δ = 8.67s)
//   - Full-viewport 9:16 physics arena spanning top-to-bottom and edge-to-edge centered at (0.50 W, 0.50 H)
//   - 0.00–1.54s: Lone straggler moon arcs down into left-drifting bright white orb & merges
//   - 1.54–2.68s: Auto-framing centers the complete critical-mass pure-white orb for 1.14s suspense
//   - 2.68–2.95s: Full-screen supernova detonation into 164 pure-white particles blasting across the entire screen
//   - 2.95–4.95s: Real 2D N-body Newtonian gravity accretion + violent binary slingshot capsule streaks
//   - 4.95–7.40s: Dominant pure-white orb wobbles through center swallowing orbiting satellites one by one
//   - 7.40–8.67s: Final high-apogee straggler swings upper-right as hero orb recoils seamlessly to t=0.00s!
export const ORBITAL_COLLAPSE_DURATION = 8.67;
export const ORBITAL_COLLAPSE_TOTAL_FRAMES = 520;

export const ORBITAL_COLLAPSE_REFERENCE_URL =
  '/assets/aistudio/ca33c007a8ee60eb2ec4bcd7ea03601c_be38bbb7.mp4';

export type LunarToneMode = 'pure-white' | 'cold-silver' | 'authentic-matte';

export interface OrbitalCollapseLayerFlags {
  atmosphericHalo: boolean;
  shutterMotionBlur: boolean;
  radialExplosionStreaks: boolean;
  orbitalAccretionMoons: boolean;
  autoDynamicFraming: boolean;
  subtleFilmGrain: boolean;
}

export const DEFAULT_ORBITAL_COLLAPSE_LAYERS: OrbitalCollapseLayerFlags = {
  atmosphericHalo: true,
  shutterMotionBlur: true,
  radialExplosionStreaks: true,
  orbitalAccretionMoons: true,
  autoDynamicFraming: true,
  subtleFilmGrain: false,
};

export interface OrbitalCollapseCustomCopy {
  seedIndex: number;
  toneMode: LunarToneMode;
  particleCount: number;
  haloIntensity: number;
}

export const DEFAULT_ORBITAL_COLLAPSE_COPY: OrbitalCollapseCustomCopy = {
  seedIndex: 0, // Curated Golden Seed 09 (exact original-style floating sway + full-screen explosion)
  toneMode: 'pure-white',
  particleCount: 164,
  haloIntensity: 1.18,
};

export const ORBITAL_COLLAPSE_SEEDS: { label: string; seed: number }[] = [
  { label: 'Original Sway (Seed 09)', seed: 9 },
  { label: 'Floating Drift (Seed 29)', seed: 29 },
  { label: 'Orbital Waltz (Seed 28)', seed: 28 },
  { label: 'Wide Starfield (Seed 14)', seed: 14 },
];

export const ORBITAL_COLLAPSE_ACTS: ActDefinition[] = [
  {
    id: 'oc-act-1',
    number: '01',
    title: 'Final Straggler Plunge & Critical Mass Hold',
    start: 0.0,
    end: 2.68,
    summary:
      '0.00–2.68s · The lone remaining pure-white satellite arcs inward from upper-right and slams into the blazing bright-white orb at 1.54s. Dynamic auto-framing glides the completed orb cleanly into center screen for a breathless 1.14-second silent hold.',
    cameraSpec: 'Full-frame centered framing zooming gently into the critical-mass pure-white orb',
    easingSpec: 'Keplerian two-body plunge into critically damped center settle',
    shapeSpec: 'Blazing pure bright-white (#FFFFFF) orb with radiant exponential white bloom halo',
    audioSpec: 'Ethereal vocal atmosphere holding silent tension before detonation',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Pure White Core', hex: '#FFFFFF' },
      { name: 'Radiant Halo', hex: '#DCE2EC' },
      { name: 'Outer Bloom', hex: '#4A505C' },
    ],
  },
  {
    id: 'oc-act-2',
    number: '02',
    title: 'Full-Screen Supernova Starburst',
    start: 2.68,
    end: 3.55,
    summary:
      '2.68–3.55s · At the exact 2.68s frame, the bright-white orb violently shatters into 164 luminous pure-white particles blasting edge-to-edge across the ENTIRE screen with crisp 360° radial shutter streaks decelerating into a full-screen glittering starfield.',
    cameraSpec: 'Unclipped full-screen 9:16 cosmic arena spanning top edge to bottom edge',
    easingSpec: 'Elliptical full-screen ballistic radial burst + rapid aerodynamic brake (0.11–0.34s)',
    shapeSpec: '164 pure-white shutter-streaked radial rays decelerating into crisp multi-mass stars',
    audioSpec: 'Deep sub-bass shockwave burst dissolving into crystalline starfield shimmer',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Blazing Ray', hex: '#FFFFFF' },
      { name: 'Star Core', hex: '#F4F7FF' },
      { name: 'Halo Feather', hex: '#7B8290' },
    ],
  },
  {
    id: 'oc-act-3',
    number: '03',
    title: 'N-Body Gravity Accretion & Binary Capsule Blur',
    start: 3.55,
    end: 5.05,
    summary:
      '3.55–5.05s · Real 2D Newtonian gravity pulls the entire full-screen starfield inward into colliding bright-white clusters and twin heavy proto-orbs whipping tightly around each other—stretching into luminous white motion-blurred capsules before slamming into one dominant hero orb.',
    cameraSpec: 'Multi-tap 180° shutter motion blur smearing fast orbiting bodies along velocity vectors',
    easingSpec: '5× sub-stepped Newtonian gravity (F = G·m₁m₂ / r²) + momentum-conserving inelastic mergers',
    shapeSpec: 'Dynamic pure-white proto-orbs growing by area conservation (r ∝ m^0.47) with additive bloom',
    audioSpec: 'Rising gravitational hum & kinetic whooshes on high-speed binary slingshots',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Capsule Blur', hex: '#FFFFFF' },
      { name: 'Proto-Orb Glow', hex: '#CDD4E0' },
      { name: 'Satellite Dot', hex: '#F5F7FA' },
    ],
  },
  {
    id: 'oc-act-4',
    number: '04',
    title: 'Satellite Sweep & Seamless Loop Handoff',
    start: 5.05,
    end: ORBITAL_COLLAPSE_DURATION,
    summary:
      '5.05–8.67s · The dominant bright-white hero orb wobbles dynamically through center swallowing the remaining orbiting moons from across the screen—leaving a single final straggler swinging upper-right as the orb recoils seamlessly back to the exact 0.00s starting state.',
    cameraSpec: 'Gentle center-of-mass tracking smoothly returning to exact 0.00s loop coordinates',
    easingSpec: 'Keplerian orbital decay into C²-continuous seamless loop handoff at 8.67s',
    shapeSpec: 'Blazing pure-white hero orb + swirling outer satellites tapering cleanly down to the lone straggler',
    audioSpec: 'Resolving atmospheric swell bridging seamlessly back to frame 001',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Hero Orb', hex: '#FFFFFF' },
      { name: 'Orbital Moon', hex: '#F0F4FA' },
      { name: 'Soft Bloom', hex: '#687080' },
    ],
  },
];

export function getActiveOrbitalCollapseAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % ORBITAL_COLLAPSE_DURATION) + ORBITAL_COLLAPSE_DURATION) %
    ORBITAL_COLLAPSE_DURATION;
  for (let i = ORBITAL_COLLAPSE_ACTS.length - 1; i >= 0; i--) {
    if (t >= ORBITAL_COLLAPSE_ACTS[i].start) {
      return ORBITAL_COLLAPSE_ACTS[i];
    }
  }
  return ORBITAL_COLLAPSE_ACTS[0];
}
