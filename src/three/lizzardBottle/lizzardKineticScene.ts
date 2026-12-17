import * as THREE from 'three';
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
} from './lizzardBottleGeometry';
import { createLizzardTextures, LizzardTextureBundle } from './lizzardTextures';
import { KINETIC_FILM_DURATION } from '../../audio/lizzardKineticAudio';
import { CommercialActMeta } from './lizzardCommercialScene';

export const LIZZARD_KINETIC_ACTS: CommercialActMeta[] = [
  {
    id: 1,
    title: 'Backlit Silhouette Zoom-In',
    subtitle: 'Jet-black rim contour · slow studio push-in reveal',
    startSec: 0.0,
    endSec: 1.85,
    cameraNote: 'Wide silhouette pulling smoothly closer as studio key blooms across Matte Black',
  },
  {
    id: 2,
    title: 'Close-Up Diagonal & 360° Pullback Flip',
    subtitle: 'Tight right-orbit macro lean · end-over-end tumble zoom-out',
    startSec: 1.85,
    endSec: 3.9,
    cameraNote: 'Zooms in tight on angled profile, then pulls wide through a full 360° flip',
  },
  {
    id: 3,
    title: '3-Part Mid-Air Explode & Push-In Snap',
    subtitle: 'Body + stainless neck · wide lid · fluted cap',
    startSec: 3.9,
    endSec: 5.55,
    cameraNote: 'Camera rises & pulls wide for 3-tier split, then pushes in on magnetic lock',
  },
  {
    id: 4,
    title: 'High-Angle Flip & Extreme Macro Zoom',
    subtitle: 'Overhead arc to upright · rapid push-through wipe',
    startSec: 5.55,
    endSec: 9.18,
    cameraNote: 'Crane-arc flip locking upright before accelerating straight into macro close-up',
  },
  {
    id: 5,
    title: 'Starburst Multi-Angle Orbit & Zooms',
    subtitle: 'High-key gallery · swooping left/right orbits & low-angle push-in',
    startSec: 9.18,
    endSec: 14.7,
    cameraNote: 'Zoom-out reveal, multi-angle orbital swings, low-angle macro push & clean exit',
  },
  {
    id: 6,
    title: 'Chilled Droplets & Final Macro Punch',
    subtitle: '3D condensation · sweeping orbits · wide hold to close-up flash',
    startSec: 14.7,
    endSec: 20.08,
    cameraNote: 'Close condensation orbits, wide architectural hold & accelerating zoom into white',
  },
  {
    id: 7,
    title: 'Pure White Brand Endcard',
    subtitle: 'Gallery white bloom · Lizzard crest & wordmark',
    startSec: 20.08,
    endSec: KINETIC_FILM_DURATION,
    cameraNote: 'Clean whiteout into crisp black Lizzard lockup & smooth fade to black',
  },
];

export function getKineticActForTime(t: number): CommercialActMeta {
  const clamped = Math.max(0, Math.min(KINETIC_FILM_DURATION - 0.001, t));
  for (let i = LIZZARD_KINETIC_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= LIZZARD_KINETIC_ACTS[i].startSec) {
      return LIZZARD_KINETIC_ACTS[i];
    }
  }
  return LIZZARD_KINETIC_ACTS[0];
}

// --- Smooth Continuous Easing & Multi-Keyframe Track Interpolator (Guarantees ZERO jumps!) ---
type EaseName = 'linear' | 'smooth' | 'inOutCubic' | 'inOutQuint' | 'outCubic' | 'inCubic';

interface Keyframe {
  t: number;
  v: number;
  ease?: EaseName;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function seg(t: number, t0: number, t1: number): number {
  return clamp01((t - t0) / Math.max(0.0001, t1 - t0));
}
function smoothstep(e0: number, e1: number, x: number): number {
  const u = clamp01((x - e0) / (e1 - e0));
  return u * u * (3 - 2 * u);
}
function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}
function easeInCubic(t: number): number {
  const u = clamp01(t);
  return u * u * u;
}
function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}
function easeInOutQuint(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 16 * u * u * u * u * u : 1 - Math.pow(-2 * u + 2, 5) / 2;
}

function applyEase(u: number, ease: EaseName = 'inOutCubic'): number {
  switch (ease) {
    case 'linear':
      return clamp01(u);
    case 'smooth':
      return smoothstep(0, 1, u);
    case 'outCubic':
      return easeOutCubic(u);
    case 'inCubic':
      return easeInCubic(u);
    case 'inOutQuint':
      return easeInOutQuint(u);
    case 'inOutCubic':
    default:
      return easeInOutCubic(u);
  }
}

/**
 * Evaluates a continuous piecewise-smooth keyframe timeline at time `t`.
 * Every segment connects directly to the previous segment's exact endpoint — zero accidental teleports!
 */
function sampleTrack(keys: Keyframe[], t: number): number {
  if (t <= keys[0].t) return keys[0].v;
  const last = keys.length - 1;
  if (t >= keys[last].t) return keys[last].v;

  for (let i = 0; i < last; i++) {
    const k0 = keys[i];
    const k1 = keys[i + 1];
    if (t >= k0.t && t <= k1.t) {
      const span = Math.max(0.00001, k1.t - k0.t);
      const u = (t - k0.t) / span;
      return lerp(k0.v, k1.v, applyEase(u, k1.ease ?? 'inOutCubic'));
    }
  }
  return keys[last].v;
}

// ============================================================================
// ARC A (0.00s – 9.18s): DARK STUDIO — 100% CONTINUOUS MULTI-ANGLE ZOOM TRACKS
// ============================================================================
const ARC_A_CAM_X: Keyframe[] = [
  { t: 0.0, v: 0.0 },
  { t: 1.85, v: 0.12, ease: 'inOutCubic' },
  { t: 2.50, v: 1.55, ease: 'inOutCubic' },  // tight right-angle orbit on diagonal lean!
  { t: 3.22, v: -0.65, ease: 'inOutCubic' }, // sweeps left during 360° flip
  { t: 3.90, v: -1.10, ease: 'inOutCubic' }, // angled left-front framing for tilted explode
  { t: 4.35, v: -0.45, ease: 'inOutCubic' },
  { t: 5.15, v: 0.85, ease: 'inOutCubic' },  // sweeps right on magnetic snap-back
  { t: 5.58, v: 0.72, ease: 'smooth' },
  { t: 6.18, v: -1.05, ease: 'inOutCubic' }, // dynamic counter-arc during high flip
  { t: 6.82, v: 0.0, ease: 'inOutCubic' },   // centers dead-on for upright poise
  { t: 8.20, v: 0.36, ease: 'inOutCubic' },
  { t: 9.18, v: 0.0, ease: 'inCubic' },      // locks dead-center for macro push-through
];

const ARC_A_CAM_Y: Keyframe[] = [
  { t: 0.0, v: -0.30 },
  { t: 1.85, v: 0.14, ease: 'inOutCubic' },
  { t: 2.50, v: 0.58, ease: 'inOutCubic' },  // slightly elevated close-up on shoulder/lid
  { t: 3.22, v: -0.75, ease: 'inOutCubic' }, // low-angle catch looking up at clean blank base
  { t: 3.90, v: 0.18, ease: 'inOutCubic' },
  { t: 4.35, v: 0.92, ease: 'inOutCubic' },  // rises to frame full 3-tier exploded lid stack
  { t: 5.15, v: 0.12, ease: 'inOutCubic' },
  { t: 5.58, v: 0.08, ease: 'smooth' },
  { t: 6.18, v: 2.75, ease: 'inOutCubic' },  // dramatic overhead crane arc during flip!
  { t: 6.82, v: 0.22, ease: 'inOutCubic' },
  { t: 8.20, v: 0.16, ease: 'smooth' },
  { t: 9.18, v: 1.12, ease: 'inCubic' },     // climbs into tight upper-body/lid macro zoom!
];

const ARC_A_CAM_Z: Keyframe[] = [
  { t: 0.0, v: 17.6 },                       // wide dramatic silhouette
  { t: 1.85, v: 14.5, ease: 'inOutCubic' },  // smooth zoom-in during studio reveal
  { t: 2.50, v: 10.6, ease: 'inOutCubic' },  // CLOSE-UP ZOOM-IN on diagonal lean!
  { t: 3.22, v: 14.8, ease: 'inOutCubic' },  // zoom-out breathing room for mid-air flip
  { t: 3.90, v: 16.0, ease: 'inOutCubic' },
  { t: 4.35, v: 17.6, ease: 'inOutCubic' },  // wide zoom-out to showcase all 3 exploded tiers
  { t: 5.15, v: 14.2, ease: 'inOutCubic' },  // snappy zoom-in on magnetic lock
  { t: 5.58, v: 14.6, ease: 'smooth' },
  { t: 6.18, v: 15.8, ease: 'inOutCubic' },  // wide arc during overhead flip
  { t: 6.82, v: 16.1, ease: 'inOutCubic' },  // clean full-height upright lock
  { t: 8.20, v: 13.2, ease: 'inOutCubic' },  // deliberate cinematic push-in
  { t: 9.18, v: 7.0, ease: 'inCubic' },      // EXTREME MACRO ZOOM-IN wipe into Act 5!
];

const ARC_A_LOOK_Y: Keyframe[] = [
  { t: 0.0, v: -0.08 },
  { t: 1.85, v: 0.04, ease: 'inOutCubic' },
  { t: 2.50, v: 0.48, ease: 'inOutCubic' },
  { t: 3.22, v: -0.05, ease: 'inOutCubic' },
  { t: 3.90, v: 0.15, ease: 'inOutCubic' },
  { t: 4.35, v: 0.52, ease: 'inOutCubic' },
  { t: 5.15, v: 0.08, ease: 'inOutCubic' },
  { t: 6.82, v: 0.05, ease: 'inOutCubic' },
  { t: 8.20, v: 0.18, ease: 'smooth' },
  { t: 9.18, v: 1.18, ease: 'inCubic' },
];

const ARC_A_FOV: Keyframe[] = [
  { t: 0.0, v: 31.0 },
  { t: 2.50, v: 29.5, ease: 'inOutCubic' },
  { t: 4.35, v: 32.5, ease: 'inOutCubic' },
  { t: 6.18, v: 33.0, ease: 'inOutCubic' },
  { t: 6.82, v: 31.5, ease: 'inOutCubic' },
  { t: 8.20, v: 30.5, ease: 'smooth' },
  { t: 9.18, v: 28.0, ease: 'inCubic' },
];

const ARC_A_HERO_Y: Keyframe[] = [
  { t: 0.0, v: 0.0 },
  { t: 3.90, v: 0.0, ease: 'smooth' },
  { t: 4.35, v: -0.38, ease: 'inOutCubic' }, // slight drop as lid & cap separate upward
  { t: 5.15, v: -0.08, ease: 'inOutCubic' }, // recoil impulse on magnetic snap
  { t: 5.55, v: 0.0, ease: 'outCubic' },
  { t: 9.18, v: 0.0, ease: 'linear' },
];

const ARC_A_ROT_X: Keyframe[] = [
  { t: 0.0, v: 0.0 },
  { t: 1.85, v: 0.0, ease: 'smooth' },
  { t: 2.50, v: 0.05, ease: 'inOutCubic' },
  { t: 3.90, v: Math.PI * 2.0, ease: 'inOutQuint' }, // full 360° forward end-over-end tumble!
  { t: 4.35, v: Math.PI * 2.0 + 0.08, ease: 'inOutCubic' },
  { t: 5.15, v: Math.PI * 2.0 + 0.02, ease: 'inOutCubic' },
  { t: 5.58, v: Math.PI * 2.0, ease: 'smooth' },
  { t: 6.82, v: Math.PI * 4.0, ease: 'inOutQuint' }, // clean 360° high-angle flip locking upright!
  { t: 9.18, v: Math.PI * 4.0, ease: 'linear' },
];

const ARC_A_ROT_Y: Keyframe[] = [
  { t: 0.0, v: 0.22 },
  { t: 1.85, v: 0.0, ease: 'outCubic' },
  { t: 2.50, v: 0.62, ease: 'inOutCubic' },          // shows side profile & handle silhouette
  { t: 3.90, v: Math.PI * 2.0 + 0.14, ease: 'inOutQuint' }, // spins cleanly back to front (+Z)!
  { t: 4.35, v: Math.PI * 2.0 + 0.22, ease: 'inOutCubic' },
  { t: 5.15, v: Math.PI * 2.0 - 0.16, ease: 'inOutCubic' },
  { t: 5.58, v: Math.PI * 2.0 - 0.14, ease: 'smooth' },
  { t: 6.82, v: Math.PI * 4.0, ease: 'inOutQuint' }, // locks dead-front (+Z)
  { t: 8.20, v: Math.PI * 4.0 - 0.12, ease: 'inOutCubic' },
  { t: 9.18, v: Math.PI * 4.0 - 0.02, ease: 'inOutCubic' },
];

const ARC_A_ROT_Z: Keyframe[] = [
  { t: 0.0, v: -0.10 },
  { t: 1.55, v: 0.0, ease: 'outCubic' },
  { t: 1.85, v: 0.0, ease: 'linear' },
  { t: 2.50, v: 0.44, ease: 'inOutCubic' },          // sleek −25° left lean
  { t: 3.90, v: -0.40, ease: 'inOutQuint' },         // lands seamlessly at +23° right tilt
  { t: 4.35, v: -0.40, ease: 'smooth' },
  { t: 5.15, v: -0.36, ease: 'inOutCubic' },
  { t: 5.58, v: -0.34, ease: 'smooth' },
  { t: 6.82, v: 0.0, ease: 'inOutCubic' },           // dead vertical upright hold
  { t: 9.18, v: 0.0, ease: 'linear' },
];

const ARC_A_HANDLE: Keyframe[] = [
  { t: 0.0, v: 24 },
  { t: 1.65, v: 8, ease: 'outCubic' },
  { t: 2.50, v: 32, ease: 'inOutCubic' },
  { t: 3.25, v: 40, ease: 'inOutCubic' },
  { t: 3.90, v: 14, ease: 'inOutCubic' },
  { t: 4.35, v: 46, ease: 'inOutCubic' },
  { t: 5.15, v: 10, ease: 'inOutCubic' },
  { t: 6.18, v: 30, ease: 'inOutCubic' },
  { t: 6.82, v: 6, ease: 'outCubic' },
  { t: 9.18, v: 8, ease: 'smooth' },
];

// ============================================================================
// ARC B (9.18s – 20.08s): BRIGHT GALLERY — 100% CONTINUOUS MULTI-ANGLE ZOOM TRACKS
// ============================================================================
const ARC_B_CAM_X: Keyframe[] = [
  { t: 9.18, v: 0.0 },
  { t: 9.85, v: 0.0, ease: 'outCubic' },
  { t: 10.62, v: -2.25, ease: 'inOutCubic' }, // swooping left 3/4 orbit!
  { t: 11.35, v: 2.35, ease: 'inOutCubic' },  // smooth sweeping right 3/4 orbit!
  { t: 11.95, v: 1.40, ease: 'inOutCubic' },
  { t: 12.55, v: -1.55, ease: 'inOutCubic' }, // dynamic left low-angle close-up!
  { t: 13.55, v: 0.45, ease: 'inOutCubic' },  // smoothly centers as starburst fans away
  { t: 14.20, v: 0.0, ease: 'inOutCubic' },
  { t: 14.62, v: 0.0, ease: 'smooth' },
  { t: 15.12, v: 1.45, ease: 'inOutCubic' },  // rises right-angled into chilled droplets reveal!
  { t: 15.80, v: -1.65, ease: 'inOutCubic' }, // sweeps across left in tight macro!
  { t: 16.48, v: 1.55, ease: 'inOutCubic' },  // swings right as subtle depth echoes glide out
  { t: 17.18, v: 0.0, ease: 'inOutCubic' },   // locks dead-center for calm hero hold
  { t: 18.30, v: -0.35, ease: 'smooth' },
  { t: 19.22, v: 0.55, ease: 'inOutCubic' },  // slight dynamic sweep during final macro push
  { t: 20.08, v: 0.0, ease: 'inOutCubic' },
];

const ARC_B_CAM_Y: Keyframe[] = [
  { t: 9.18, v: 0.0 },
  { t: 9.85, v: 0.12, ease: 'outCubic' },
  { t: 10.62, v: -0.82, ease: 'inOutCubic' }, // bold low-angle hero tilt!
  { t: 11.35, v: 0.72, ease: 'inOutCubic' },  // elevated counter-angle!
  { t: 11.95, v: -0.38, ease: 'inOutCubic' },
  { t: 12.55, v: -1.15, ease: 'inOutCubic' }, // dramatic heroic low-angle macro (Frame 12.50s!)
  { t: 13.55, v: 0.25, ease: 'inOutCubic' },
  { t: 14.20, v: 0.08, ease: 'inOutCubic' },
  { t: 14.62, v: 0.40, ease: 'inOutCubic' },
  { t: 15.12, v: 0.42, ease: 'inOutCubic' },
  { t: 15.80, v: 0.65, ease: 'inOutCubic' },  // eye-level-high condensation inspection
  { t: 16.48, v: -0.38, ease: 'inOutCubic' },
  { t: 17.18, v: 0.06, ease: 'inOutCubic' },
  { t: 18.30, v: 0.08, ease: 'smooth' },
  { t: 19.22, v: 0.72, ease: 'inOutCubic' },
  { t: 20.08, v: 1.62, ease: 'inCubic' },     // climbs toward cap & shoulder on final punch-in!
];

const ARC_B_CAM_Z: Keyframe[] = [
  { t: 9.18, v: 11.8 },                       // starts tight off the Act 4 push-through wipe!
  { t: 9.85, v: 16.6, ease: 'outCubic' },     // energetic ZOOM-OUT revealing full starburst ring!
  { t: 10.62, v: 13.6, ease: 'inOutCubic' },  // ZOOM-IN on left orbit!
  { t: 11.35, v: 13.2, ease: 'inOutCubic' },  // holds tight through right orbit
  { t: 11.95, v: 12.0, ease: 'inOutCubic' },  // pushing closer...
  { t: 12.55, v: 10.1, ease: 'inOutCubic' },  // BIG LOW-ANGLE MACRO ZOOM-IN (Frame 12.50s!)
  { t: 13.55, v: 16.2, ease: 'inOutCubic' },  // smooth ZOOM-OUT as starburst disperses!
  { t: 14.20, v: 16.5, ease: 'smooth' },
  { t: 14.62, v: 15.2, ease: 'inOutCubic' },
  { t: 15.12, v: 12.2, ease: 'inOutCubic' },  // ZOOM-IN close on glistening condensation beads!
  { t: 15.80, v: 11.4, ease: 'inOutCubic' },  // ultra-close droplet orbit!
  { t: 16.48, v: 14.0, ease: 'inOutCubic' },  // pulls back as twin depth echoes slide into view
  { t: 17.18, v: 16.3, ease: 'inOutCubic' },  // wide, calm architectural hero framing!
  { t: 18.30, v: 15.5, ease: 'smooth' },      // subtle breathing pull-in
  { t: 19.22, v: 10.4, ease: 'inOutCubic' },  // rapid push-in zoom toward wet Matte Black wall
  { t: 20.08, v: 5.6, ease: 'inCubic' },      // EXTREME FINAL MACRO PUNCH into white flash!
];

const ARC_B_LOOK_Y: Keyframe[] = [
  { t: 9.18, v: 0.0 },
  { t: 10.62, v: 0.12, ease: 'inOutCubic' },
  { t: 12.55, v: 0.36, ease: 'inOutCubic' },
  { t: 13.55, v: 0.0, ease: 'inOutCubic' },
  { t: 15.12, v: 0.28, ease: 'inOutCubic' },
  { t: 15.80, v: 0.22, ease: 'inOutCubic' },
  { t: 17.18, v: 0.02, ease: 'inOutCubic' },
  { t: 18.30, v: 0.06, ease: 'smooth' },
  { t: 19.22, v: 0.78, ease: 'inOutCubic' },
  { t: 20.08, v: 1.72, ease: 'inCubic' },
];

const ARC_B_FOV: Keyframe[] = [
  { t: 9.18, v: 33.5 },
  { t: 10.62, v: 32.0, ease: 'inOutCubic' },
  { t: 12.55, v: 29.8, ease: 'inOutCubic' },
  { t: 13.55, v: 32.5, ease: 'inOutCubic' },
  { t: 15.80, v: 30.2, ease: 'inOutCubic' },
  { t: 17.18, v: 31.8, ease: 'inOutCubic' },
  { t: 18.30, v: 31.2, ease: 'smooth' },
  { t: 20.08, v: 27.8, ease: 'inCubic' },
];

const ARC_B_HERO_Y: Keyframe[] = [
  { t: 9.18, v: 0.0 },
  { t: 14.15, v: 0.0, ease: 'smooth' },
  { t: 14.62, v: -9.6, ease: 'inCubic' },     // clean vertical whip-drop off-screen (Frame 14.64s!)
  { t: 15.14, v: 0.0, ease: 'outCubic' },     // smooth buoyant rise back into frame with droplets!
  { t: 16.48, v: 0.14, ease: 'inOutCubic' },
  { t: 17.18, v: 0.0, ease: 'inOutCubic' },
  { t: 20.08, v: 0.0, ease: 'linear' },
];

const ARC_B_ROT_X: Keyframe[] = [
  { t: 9.18, v: 0.0 },
  { t: 10.62, v: 0.06, ease: 'inOutCubic' },
  { t: 11.35, v: -0.05, ease: 'inOutCubic' },
  { t: 12.55, v: 0.10, ease: 'inOutCubic' },
  { t: 13.55, v: 0.0, ease: 'inOutCubic' },
  { t: 15.14, v: 0.05, ease: 'inOutCubic' },
  { t: 15.80, v: -0.04, ease: 'inOutCubic' },
  { t: 17.18, v: 0.0, ease: 'inOutCubic' },
  { t: 20.08, v: 0.0, ease: 'linear' },
];

const ARC_B_ROT_Y: Keyframe[] = [
  { t: 9.18, v: -0.18 },
  { t: 9.85, v: 0.08, ease: 'outCubic' },
  { t: 10.62, v: 0.55, ease: 'inOutCubic' },
  { t: 11.35, v: -0.42, ease: 'inOutCubic' },
  { t: 12.55, v: -0.18, ease: 'inOutCubic' },
  { t: 13.75, v: Math.PI * 2.0, ease: 'inOutQuint' }, // smooth full 360° hero spin as starburst clears!
  { t: 14.62, v: Math.PI * 2.0 + 0.16, ease: 'inOutCubic' },
  { t: 15.14, v: Math.PI * 2.0 - 0.24, ease: 'outCubic' },
  { t: 15.80, v: Math.PI * 2.0 + 0.30, ease: 'inOutCubic' },
  { t: 16.48, v: Math.PI * 2.0 - 0.20, ease: 'inOutCubic' },
  { t: 17.18, v: Math.PI * 2.0, ease: 'inOutCubic' },
  { t: 18.30, v: Math.PI * 2.0 + 0.06, ease: 'smooth' },
  { t: 19.22, v: Math.PI * 2.0 - 0.10, ease: 'inOutCubic' },
  { t: 20.08, v: Math.PI * 2.0, ease: 'inOutCubic' },
];

const ARC_B_ROT_Z: Keyframe[] = [
  { t: 9.18, v: 0.0 },
  { t: 9.85, v: 0.0, ease: 'smooth' },
  { t: 10.62, v: 0.18, ease: 'inOutCubic' },
  { t: 11.35, v: -0.15, ease: 'inOutCubic' },
  { t: 12.55, v: -0.25, ease: 'inOutCubic' },
  { t: 13.65, v: 0.0, ease: 'inOutCubic' },
  { t: 14.20, v: 0.0, ease: 'smooth' },
  { t: 14.62, v: -0.34, ease: 'inCubic' },
  { t: 15.14, v: -0.30, ease: 'outCubic' },
  { t: 15.80, v: 0.14, ease: 'inOutCubic' },
  { t: 16.48, v: -0.20, ease: 'inOutCubic' },
  { t: 17.18, v: 0.0, ease: 'inOutCubic' },
  { t: 20.08, v: 0.0, ease: 'linear' },
];

const ARC_B_HANDLE: Keyframe[] = [
  { t: 9.18, v: 10 },
  { t: 10.62, v: 24, ease: 'inOutCubic' },
  { t: 11.35, v: 32, ease: 'inOutCubic' },
  { t: 12.55, v: 26, ease: 'inOutCubic' },
  { t: 13.75, v: 8, ease: 'inOutCubic' },
  { t: 15.14, v: 16, ease: 'inOutCubic' },
  { t: 16.48, v: 26, ease: 'inOutCubic' },
  { t: 17.18, v: 8, ease: 'inOutCubic' },
  { t: 20.08, v: 10, ease: 'smooth' },
];

/** Dark atmospheric steel-blue/slate rim studio for Acts 1–4 (keeps Matte Black rich jet black + luminous edges!) */
function buildDarkKineticEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#06080d');

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    look: [number, number, number],
    hex: string,
    intensity: number
  ) => {
    const g = new THREE.PlaneGeometry(w, h);
    const m = new THREE.MeshBasicMaterial({
      color: new THREE.Color(hex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...pos);
    mesh.lookAt(...look);
    envScene.add(mesh);
    geos.push(g);
    mats.push(m);
  };

  addPanel(3.2, 15.0, [5.8, 3.2, 7.0], [0, 3.0, 0], '#f5f8ff', 3.4);
  addPanel(2.0, 16.0, [-8.2, 3.2, -4.6], [0, 3.0, 0], '#dce8ff', 4.4);
  addPanel(2.0, 16.0, [8.2, 3.2, -4.6], [0, 3.0, 0], '#dce8ff', 4.0);
  addPanel(6.5, 4.0, [0.5, 10.5, 3.8], [0, 3.2, 0], '#ffffff', 2.6);
  addPanel(10.0, 10.0, [0, -8.5, 2.0], [0, 0, 0], '#9db0cc', 1.35);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}

/** High-key editorial monochrome gallery studio with black negative-fill flags for Acts 5–6! */
function buildBrightGalleryEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#101216');

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    look: [number, number, number],
    hex: string,
    intensity: number
  ) => {
    const g = new THREE.PlaneGeometry(w, h);
    const m = new THREE.MeshBasicMaterial({
      color: new THREE.Color(hex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...pos);
    mesh.lookAt(...look);
    envScene.add(mesh);
    geos.push(g);
    mats.push(m);
  };

  addPanel(4.2, 14.0, [6.4, 3.6, 7.2], [0, 3.0, 0], '#ffffff', 3.6);
  addPanel(2.4, 14.0, [-8.6, 3.4, 1.5], [0, 3.0, 0], '#f2f6ff', 2.4);
  addPanel(7.5, 5.5, [0.8, 10.2, 4.2], [0, 3.0, 0], '#ffffff', 2.5);
  addPanel(12.0, 12.0, [0, -8.5, 2.5], [0, 0, 0], '#c8d0dc', 1.1);

  const rt = pmrem.fromScene(envScene, 0.038);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}

/** Extracts crisp Matte Black shield silhouette from `/assets/aistudio/image_51d315a6.png` for the pure white endcard. */
function buildDarkShieldCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.clearRect(0, 0, size, size);
  const s = Math.min((size - 16) / img.width, (size - 16) / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.drawImage(img, (size - dw) * 0.5, (size - dh) * 0.5, dw, dh);

  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const alpha = clamp01((228 - luma) / 72) * (d[i + 3] / 255);
    d[i] = 16;
    d[i + 1] = 18;
    d[i + 2] = 22;
    d[i + 3] = Math.round(alpha * 255);
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

export interface LizzardKineticDirector {
  setLogoImage: (img: HTMLImageElement) => void;
  resizeWebGL: (width: number, height: number, maxPixelRatio?: number) => void;
  renderCompositeFrame: (
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    timeSec: number
  ) => void;
  dispose: () => void;
}

/**
 * Reverse-engineered 9:16 Matte Black Kinetic Bottle Commercial Director (`22.68s`).
 * Continuous multi-angle zoom-in/zoom-out keyframe cinematography — 100% Matte Black Lizzard Flask!
 */
export function createLizzardKineticDirector(
  initialWidth: number,
  initialHeight: number
): LizzardKineticDirector {
  const glCanvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });

  const gl = renderer.getContext();
  const glRendererStr = String(gl.getParameter(gl.RENDERER) ?? '');
  const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(glRendererStr);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = null;

  const darkEnvRT = buildDarkKineticEnv(renderer);
  const brightEnvRT = buildBrightGalleryEnv(renderer);
  scene.environment = darkEnvRT.texture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(31, initialWidth / initialHeight, 0.1, 120);
  camera.position.set(0, 0, 17.6);
  camera.lookAt(0, 0, 0);

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: LizzardTextureBundle = createLizzardTextures(maxAniso);

  // Strictly Matte Black for ALL bottles (center hero + 6 radial starburst / echo units!)
  const matteBlackSpec = LIZZARD_FINISHES.find((f) => f.id === 'matte-black') ?? LIZZARD_FINISHES[0];

  const heroCenterPivot = new THREE.Group();
  heroCenterPivot.name = 'KineticHeroCenterPivot';
  const heroRig = createLizzardBottle(textures, matteBlackSpec);
  heroRig.root.position.y = -3.02;
  heroCenterPivot.add(heroRig.root);
  scene.add(heroCenterPivot);

  const starburstGroup = new THREE.Group();
  starburstGroup.name = 'MatteBlackStarburstRing';
  scene.add(starburstGroup);

  const ringPivots: THREE.Group[] = [];
  const ringRigs: LizzardBottleRig[] = [];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Group();
    const r = createLizzardBottle(textures, matteBlackSpec);
    r.root.position.y = -3.02;
    p.add(r.root);
    p.visible = false;
    starburstGroup.add(p);
    ringPivots.push(p);
    ringRigs.push(r);
  }

  // --- Dynamic Studio Lights ---
  const hemiLight = new THREE.HemisphereLight('#dce6f8', '#141822', 0.25);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
  keyLight.position.set(4.8, 5.2, 6.2);
  scene.add(keyLight);

  const rimLeft = new THREE.DirectionalLight('#e4eeff', 3.2);
  rimLeft.position.set(-7.5, 3.0, -4.5);
  scene.add(rimLeft);

  const rimRight = new THREE.DirectionalLight('#e4eeff', 3.2);
  rimRight.position.set(7.5, 3.0, -4.5);
  scene.add(rimRight);

  const fillLight = new THREE.DirectionalLight('#dce4f2', 0.35);
  fillLight.position.set(-3.2, 1.5, 7.5);
  scene.add(fillLight);

  const kickerLight = new THREE.DirectionalLight('#ffffff', 1.4);
  kickerLight.position.set(2.5, 4.5, 5.5);
  scene.add(kickerLight);

  let darkShieldCanvas: HTMLCanvasElement | null = null;

  const setLogoImage = (img: HTMLImageElement) => {
    heroRig.setEmbossedLogoFromImage(img, maxAniso);
    ringRigs.forEach((r) => r.setEmbossedLogoFromImage(img, maxAniso));
    darkShieldCanvas = buildDarkShieldCanvas(img);
  };

  const resizeWebGL = (width: number, height: number, maxPixelRatio?: number) => {
    const dpr = maxPixelRatio ?? Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  // --- Deterministic Continuous 3D Choreography Evaluator (0.00s -> 22.68s) ---
  const evaluate3DScene = (t: number) => {
    heroCenterPivot.visible = true;
    heroCenterPivot.position.set(0, 0, 0);
    heroCenterPivot.rotation.set(0, 0, 0);
    heroCenterPivot.scale.set(1, 1, 1);

    heroRig.root.position.set(0, -3.02, 0);
    heroRig.root.rotation.set(0, 0, 0);
    heroRig.setLidUnscrewFactor(0);
    heroRig.setSpoutOpenFactor(0);
    heroRig.setChugCapPopFactor(0);
    heroRig.setHandleAngleDeg(8);
    heroRig.setCondensationFactor(0);

    starburstGroup.visible = false;
    starburstGroup.position.set(0, 0, 0);
    starburstGroup.rotation.set(0, 0, 0);
    for (let i = 0; i < ringPivots.length; i++) {
      ringPivots[i].visible = false;
      ringPivots[i].position.set(0, 0, 0);
      ringPivots[i].rotation.set(0, 0, 0);
      ringPivots[i].scale.set(1, 1, 1);
      ringRigs[i].setHandleAngleDeg(14);
      ringRigs[i].setCondensationFactor(0);
    }

    const isBrightGallery = t >= 9.18;
    const targetEnv = isBrightGallery ? brightEnvRT.texture : darkEnvRT.texture;
    if (scene.environment !== targetEnv) {
      scene.environment = targetEnv;
    }

    if (t < 9.18) {
      // ================================================================
      // ARC A (0.00s – 9.18s): 100% CONTINUOUS DARK STUDIO CINEMATOGRAPHY
      // ================================================================
      const camX = sampleTrack(ARC_A_CAM_X, t);
      const camY = sampleTrack(ARC_A_CAM_Y, t);
      const camZ = sampleTrack(ARC_A_CAM_Z, t);
      const lookY = sampleTrack(ARC_A_LOOK_Y, t);
      const fov = sampleTrack(ARC_A_FOV, t);

      if (Math.abs(camera.fov - fov) > 0.001) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, lookY, 0);

      heroCenterPivot.position.set(0, sampleTrack(ARC_A_HERO_Y, t), 0);
      heroCenterPivot.rotation.set(
        sampleTrack(ARC_A_ROT_X, t),
        sampleTrack(ARC_A_ROT_Y, t),
        sampleTrack(ARC_A_ROT_Z, t)
      );
      heroRig.setHandleAngleDeg(sampleTrack(ARC_A_HANDLE, t));

      // Smooth 3-Part Mid-Air Separation (3.92s -> 4.35s hold -> 5.12s magnetic snap-back)
      const sepOpen = easeInOutCubic(seg(t, 3.92, 4.34));
      const sepClose = easeInOutCubic(seg(t, 4.58, 5.12));
      const sep = clamp01(sepOpen * (1 - sepClose));
      heroRig.setLidUnscrewFactor(sep * 0.96);
      heroRig.setChugCapPopFactor(sep * 0.95);

      // Continuous smooth studio lighting (silhouette rim bloom -> key sweep -> metallic thread highlight!)
      const reveal = smoothstep(0.74, 1.62, t);
      const keySweepX =
        lerp(7.5, 4.5, reveal) +
        Math.sin(smoothstep(1.85, 6.8, t) * Math.PI * 2.0) * -4.2 +
        smoothstep(6.8, 9.0, t) * 1.4;

      scene.environmentIntensity = lerp(0.06, 0.94, reveal) + sep * 0.08;
      hemiLight.intensity = lerp(0.02, 0.28, reveal);
      keyLight.intensity = lerp(0.0, 2.85, reveal) + sep * 0.15;
      keyLight.position.set(keySweepX, lerp(5.2, 6.0, sep), 6.4);

      rimLeft.intensity = lerp(5.4, 2.8, reveal);
      rimLeft.position.set(-8.2, 2.8, -5.0);
      rimRight.intensity = lerp(5.6, 2.7, reveal);
      rimRight.position.set(8.2, 2.8, -5.0);

      fillLight.intensity = 0.32 * reveal;
      kickerLight.intensity = 1.25 * reveal + sep * 1.7;
      kickerLight.position.set(lerp(2.0, -2.2, sep), lerp(-1.5, 4.8, sep), 6.0);
      renderer.toneMappingExposure = 1.09;
    } else if (t < 20.08) {
      // ================================================================
      // ARC B (9.18s – 20.08s): 100% CONTINUOUS HIGH-KEY GALLERY CINEMATOGRAPHY
      // ================================================================
      const camX = sampleTrack(ARC_B_CAM_X, t);
      const camY = sampleTrack(ARC_B_CAM_Y, t);
      const camZ = sampleTrack(ARC_B_CAM_Z, t);
      const lookY = sampleTrack(ARC_B_LOOK_Y, t);
      const fov = sampleTrack(ARC_B_FOV, t);

      if (Math.abs(camera.fov - fov) > 0.001) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, lookY, 0);

      // Gentle float only while starburst is hovering, smoothly damping to zero for vertical exit & hero hold
      const floatWeight = smoothstep(9.2, 9.8, t) * (1 - smoothstep(13.4, 14.1, t));
      const floatY = Math.sin((t - 9.18) * 2.2) * 0.07 * floatWeight;

      heroCenterPivot.position.set(0, sampleTrack(ARC_B_HERO_Y, t) + floatY, 0.55);
      heroCenterPivot.rotation.set(
        sampleTrack(ARC_B_ROT_X, t),
        sampleTrack(ARC_B_ROT_Y, t),
        sampleTrack(ARC_B_ROT_Z, t)
      );
      heroRig.setHandleAngleDeg(sampleTrack(ARC_B_HANDLE, t));

      // Real 3D glistening condensation beads appear cleanly as flask rises back in at 14.70s!
      const dropAppear = smoothstep(14.72, 15.55, t);
      heroRig.setCondensationFactor(dropAppear);

      // A) Act 5 Matte Black Radial Starburst Ring (9.18s -> 13.85s, smoothly expands & fans off-screen!)
      if (t < 13.95) {
        const enterU = easeOutCubic(seg(t, 9.18, 9.85));
        const disperseU = easeInOutCubic(seg(t, 12.70, 13.88));
        starburstGroup.visible = disperseU < 0.995;

        if (starburstGroup.visible) {
          const ringRadius = lerp(2.6, 5.25, enterU) + disperseU * 10.5;
          const ringSpin =
            (t - 9.18) * 0.24 +
            easeInOutCubic(seg(t, 10.15, 10.75)) * 0.48 -
            easeInOutCubic(seg(t, 11.10, 11.75)) * 0.42 +
            disperseU * 0.85;

          for (let i = 0; i < 6; i++) {
            const p = ringPivots[i];
            p.visible = true;
            const angle = (i / 6) * Math.PI * 2 + ringSpin + Math.PI / 6;
            p.position.set(
              Math.cos(angle) * ringRadius * 0.88,
              Math.sin(angle) * ringRadius * 1.16,
              -3.6 - (i % 2) * 0.75 - disperseU * 3.2
            );
            p.rotation.set(0.14, i * 0.55 + (t - 9.18) * 0.25, angle - Math.PI / 2);
            const sc = lerp(0.84, 0.94, enterU) * (1 - disperseU * 0.22);
            p.scale.setScalar(sc);
            ringRigs[i].setHandleAngleDeg(18);
          }
        }
      }

      // B) Act 6 Subtle Twin Matte Black Depth Echoes (15.75s -> 19.65s, glide smoothly out & back behind hero!)
      if (t >= 15.75 && t < 19.65) {
        const echoIn = easeInOutCubic(seg(t, 15.75, 16.55));
        const echoOut = easeInOutCubic(seg(t, 18.85, 19.55));
        const spread = lerp(0.0, 1.48, echoIn) * (1 - echoOut * 0.2) + echoOut * 1.65;
        const depthZ = lerp(-1.1, -2.35, echoIn) - echoOut * 2.5;

        if (echoIn > 0.01 && echoOut < 0.99) {
          starburstGroup.visible = true;

          const leftEcho = ringPivots[0];
          leftEcho.visible = true;
          leftEcho.position.set(-spread, -0.06, depthZ);
          leftEcho.rotation.set(0, 0.24, 0);
          leftEcho.scale.setScalar(lerp(0.86, 0.95, echoIn));
          ringRigs[0].setHandleAngleDeg(30);
          ringRigs[0].setCondensationFactor(dropAppear);

          const rightEcho = ringPivots[1];
          rightEcho.visible = true;
          rightEcho.position.set(spread, -0.06, depthZ);
          rightEcho.rotation.set(0, -0.24, 0);
          rightEcho.scale.setScalar(lerp(0.86, 0.95, echoIn));
          ringRigs[1].setHandleAngleDeg(22);
          ringRigs[1].setCondensationFactor(dropAppear);
        }
      }

      // Continuous high-key gallery lighting tracking the orbiting camera angles cleanly
      const punchU = smoothstep(18.5, 20.08, t);
      scene.environmentIntensity = lerp(0.82, 0.90, dropAppear);
      hemiLight.intensity = 0.35;
      keyLight.intensity = lerp(2.65, 2.95, dropAppear);
      keyLight.position.set(lerp(5.6, 3.4, punchU) + camX * 0.45, 6.4, 6.8);
      rimLeft.intensity = 2.05;
      rimLeft.position.set(-7.8, 3.4, 1.4);
      rimRight.intensity = 1.55;
      rimRight.position.set(7.8, 3.4, -2.2);
      fillLight.intensity = 0.24;
      kickerLight.intensity = lerp(0.95, 1.45, dropAppear);
      kickerLight.position.set(2.6, 1.2, 7.2);
      renderer.toneMappingExposure = 1.05;
    } else {
      // ================================================================
      // ACT 7 (20.08s – 22.68s): Pure White Editorial Brand Endcard
      // ================================================================
      heroCenterPivot.visible = false;
    }
  };

  const drawTrackedText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    centerX: number,
    centerY: number,
    letterSpacingPx: number
  ) => {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW =
      widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * letterSpacingPx;
    let curX = centerX - totalW * 0.5;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], curX, centerY);
      curX += widths[i] + letterSpacingPx;
    }
  };

  // --- Composite Renderer: Dynamic Studio Backdrop -> 3D Matte Black Flask(s) -> Clean Foreground Endcard ---
  const renderCompositeFrame = (
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    timeSec: number
  ) => {
    const t = ((timeSec % KINETIC_FILM_DURATION) + KINETIC_FILM_DURATION) % KINETIC_FILM_DURATION;
    const scale = outW / 1080;

    // ------------------------------------------------------------------
    // LAYER 1: Smooth Reference-Matched Studio Cyclorama Backdrop (Zero Floor!)
    // ------------------------------------------------------------------
    ctx.save();
    if (t < 9.18) {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, outH);
      const glowBoost = smoothstep(0.0, 1.25, t);
      bgGrad.addColorStop(0.0, '#07090f');
      bgGrad.addColorStop(0.45, '#121722');
      bgGrad.addColorStop(
        0.78,
        `rgb(${Math.round(36 + glowBoost * 24)}, ${Math.round(43 + glowBoost * 28)}, ${Math.round(58 + glowBoost * 36)})`
      );
      bgGrad.addColorStop(
        1.0,
        `rgb(${Math.round(68 + glowBoost * 34)}, ${Math.round(78 + glowBoost * 38)}, ${Math.round(98 + glowBoost * 46)})`
      );
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, outW, outH);

      const bloom = ctx.createRadialGradient(
        outW * 0.5,
        outH * 0.72,
        outW * 0.05,
        outW * 0.5,
        outH * 0.72,
        outW * 0.85
      );
      bloom.addColorStop(0, `rgba(148, 168, 206, ${0.22 + glowBoost * 0.16})`);
      bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, outW, outH);

      // Motivated dark vignette closing right at the climax of the macro push-through (9.08s -> 9.18s)
      if (t >= 9.06) {
        const darkPunch = smoothstep(9.06, 9.17, t);
        ctx.fillStyle = `rgba(4, 6, 10, ${darkPunch * 0.85})`;
        ctx.fillRect(0, 0, outW, outH);
      }
    } else if (t < 20.08) {
      // Smoothly blended editorial monochrome gallery tones (zero hard color pops between beats!)
      const warmShift = Math.sin(smoothstep(9.5, 14.5, t) * Math.PI);
      const coolShift = smoothstep(14.5, 16.5, t);
      const topR = Math.round(lerp(214, 224, warmShift) - coolShift * 12);
      const topG = Math.round(lerp(218, 221, warmShift) - coolShift * 10);
      const topB = Math.round(lerp(226, 217, warmShift) - coolShift * 6);

      const g = ctx.createLinearGradient(0, 0, 0, outH);
      g.addColorStop(0.0, `rgb(${topR}, ${topG}, ${topB})`);
      g.addColorStop(0.62, '#e8eaee');
      g.addColorStop(1.0, '#f7f8fa');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, outW, outH);

      const glow = ctx.createRadialGradient(
        outW * 0.5,
        outH * 0.52,
        outW * 0.04,
        outW * 0.5,
        outH * 0.52,
        outW * 0.8
      );
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, outW, outH);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
    }
    ctx.restore();

    // ------------------------------------------------------------------
    // LAYER 2: 3D Matte Black Lizzard Flask WebGL Render (Transparent Alpha)
    // ------------------------------------------------------------------
    if (t < 20.08) {
      const targetGlW = Math.min(outW, isSoftwareGl ? 540 : 1080);
      const targetGlH = Math.round(targetGlW * (outH / outW));
      if (glCanvas.width !== targetGlW || glCanvas.height !== targetGlH) {
        renderer.setPixelRatio(1);
        renderer.setSize(targetGlW, targetGlH, false);
        camera.aspect = targetGlW / targetGlH;
        camera.updateProjectionMatrix();
      }

      evaluate3DScene(t);
      renderer.render(scene, camera);
      ctx.drawImage(glCanvas, 0, 0, outW, outH);
    }

    // ------------------------------------------------------------------
    // LAYER 3: Clean Foreground Accents, White Flash Transition & Mobile-Readable Endcard
    // ------------------------------------------------------------------
    ctx.save();

    if (t >= 19.72 && t < 20.08) {
      const flash = smoothstep(19.72, 20.08, t);
      ctx.fillStyle = `rgba(255, 255, 255, ${flash})`;
      ctx.fillRect(0, 0, outW, outH);
    }

    const drawCleanSafeCaption = (
      title: string,
      sub: string,
      yPos: number,
      alpha: number,
      darkMode: boolean
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      if (darkMode) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
        ctx.shadowBlur = 16 * scale;
      }
      ctx.font = `600 ${Math.round(46 * scale)}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = darkMode
        ? `rgba(248, 250, 255, ${alpha})`
        : `rgba(16, 18, 22, ${alpha})`;
      drawTrackedText(ctx, title, outW * 0.5, yPos, 5.2 * scale);

      ctx.font = `400 ${Math.round(26 * scale)}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = darkMode
        ? `rgba(206, 214, 228, ${alpha * 0.88})`
        : `rgba(74, 78, 88, ${alpha * 0.88})`;
      drawTrackedText(ctx, sub, outW * 0.5, yPos + 50 * scale, 2.4 * scale);
      ctx.restore();
    };

    // Act 3 Exploded Assembly safe-zone callout (open bottom safe band, zero overlap!)
    if (t >= 4.02 && t < 5.18) {
      const a = smoothstep(4.02, 4.24, t) * (1 - smoothstep(4.92, 5.18, t));
      drawCleanSafeCaption('3-PART PRECISION LID', 'wide mouth · hinged chug cap', outH * 0.84, a * 0.96, true);
    }

    // Act 6 Chilled Condensation safe-zone callout (open top safe band on bright gallery!)
    if (t >= 17.0 && t < 18.75) {
      const a = smoothstep(17.0, 17.32, t) * (1 - smoothstep(18.42, 18.75, t));
      drawCleanSafeCaption('MATTE BLACK', 'cold 24h · hot 12h', outH * 0.145, a * 0.96, false);
    }

    // ACT 7 (20.08s – 22.68s): Pure White Editorial Endcard -> Smooth Fade to Black!
    if (t >= 20.08) {
      const logoIn = easeOutCubic(seg(t, 20.14, 20.68));
      const tagIn = smoothstep(20.52, 20.96, t);

      if (logoIn > 0.01 && darkShieldCanvas) {
        const sSize = lerp(116, 134, logoIn) * scale;
        const sY = outH * 0.5 - 88 * scale;
        ctx.save();
        ctx.globalAlpha = logoIn;
        ctx.beginPath();
        ctx.rect(
          outW * 0.5 - sSize * 0.55,
          sY - sSize * 0.55,
          sSize * 1.1 * logoIn,
          sSize * 1.1
        );
        ctx.clip();
        ctx.drawImage(
          darkShieldCanvas,
          outW * 0.5 - sSize * 0.5,
          sY - sSize * 0.5,
          sSize,
          sSize
        );
        ctx.restore();
      }

      if (logoIn > 0.01) {
        ctx.font = `600 ${Math.round(84 * scale)}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = `rgba(14, 15, 18, ${logoIn})`;
        const tracking = lerp(28, 18, logoIn) * scale;
        drawTrackedText(ctx, 'LIZZARD', outW * 0.5, outH * 0.5 + 32 * scale, tracking);
      }

      if (tagIn > 0.01) {
        ctx.font = `500 ${Math.round(30 * scale)}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = `rgba(68, 72, 82, ${tagIn})`;
        drawTrackedText(
          ctx,
          'Get to know your Lizzard Flask',
          outW * 0.5,
          outH * 0.5 + 106 * scale,
          1.4 * scale
        );
      }

      if (t >= 22.18) {
        const fadeOut = smoothstep(22.18, 22.58, t);
        ctx.fillStyle = `rgba(0, 0, 0, ${fadeOut})`;
        ctx.fillRect(0, 0, outW, outH);
      }
    }

    ctx.restore();
  };

  return {
    setLogoImage,
    resizeWebGL,
    renderCompositeFrame,
    dispose: () => {
      heroRig.dispose();
      ringRigs.forEach((r) => r.dispose());
      textures.dispose();
      darkEnvRT.dispose();
      brightEnvRT.dispose();
      renderer.dispose();
    },
  };
}
