import { ActDefinition, TARGET_FPS } from './timeline';

export const HAVOLINE_DURATION = 22.0; // Exact 550 frames @ 25fps -> 1320 frames @ 60fps
export const HAVOLINE_TOTAL_FRAMES = Math.round(HAVOLINE_DURATION * TARGET_FPS); // 1320

/**
 * Pixel-verified palette from 3-pass forensic analysis of the 720×1280 Havoline master:
 * - Pure Brand Studio Red: #FE0000
 * - Warm Backlight Radial Halo Core: #FF8C6B -> #FF5A3C -> #FE2014 -> #FE0000
 * - Crisp Headline White: #FFFFFF
 * - Feature Line-Icon Gold: #FFE042
 * - Caltex Star Navy-Teal: #0A3D56 / Crimson: #E21B17
 * - Havoline Script Gold: #FFE62B with #141414 outline
 */
export const HAVOLINE_COLORS = {
  redBg: '#FE0000',
  haloCore: '#FF8C6B',
  haloMid: '#FF5A3C',
  haloOuter: '#FE2014',
  white: '#FFFFFF',
  iconGold: '#FFE042',
  caltexNavy: '#0A3D56',
  caltexRed: '#E21B17',
  havolineGoldTop: '#FFF15A',
  havolineGoldBot: '#F6C219',
  inkBlack: '#141414',
} as const;

export type HavolineBottlePreset = 'havoline' | 'autozone';

export interface HavolineLayerFlags {
  studioBacklight: boolean;
  directionalMotionBlur: boolean;
  featureIcons: boolean;
  opposingHeadlineSlides: boolean;
  contactShadow: boolean;
  endcardLockup: boolean;
}

export const DEFAULT_HAVOLINE_LAYERS: HavolineLayerFlags = {
  studioBacklight: true,
  directionalMotionBlur: true,
  featureIcons: true,
  opposingHeadlineSlides: true,
  contactShadow: true,
  endcardLockup: true,
};

export interface HavolineCustomCopy {
  bottlePreset: HavolineBottlePreset;
  openerWords: string; // comma-separated 4 words
  heroLine1: string;
  heroLine2: string;
  heroLine3: string;
  feat1Line1: string;
  feat1Line2: string;
  feat2Line1: string;
  feat2Line2: string;
  feat3Line1: string;
  feat3Line2: string;
  endBrandTop: string;
  endBrandMain: string;
}

export const DEFAULT_HAVOLINE_COPY: HavolineCustomCopy = {
  bottlePreset: 'havoline',
  openerWords: 'WANT, LONGER, ENGINE, LIFE?',
  heroLine1: 'GET IT WITH',
  heroLine2: 'HAVOLINE FORMULA',
  heroLine3: 'SAE 20W-50',
  feat1Line1: 'SUPERIOR ENGINE',
  feat1Line2: 'PROTECTION',
  feat2Line1: 'SMOOTHER',
  feat2Line2: 'OIL FLOW',
  feat3Line1: 'CLEANER',
  feat3Line2: 'ENGINE',
  endBrandTop: 'CALTEX',
  endBrandMain: 'Havoline',
};

const HAVOLINE_SWATCHES = [
  { name: 'Studio Red', hex: '#FE0000' },
  { name: 'Peach Halo', hex: '#FF6B4B' },
  { name: 'Icon Gold', hex: '#FFE042' },
  { name: 'Caltex Navy', hex: '#0A3D56' },
];

export const HAVOLINE_ACTS: ActDefinition[] = [
  {
    id: 'hav-act-1',
    number: '01',
    title: 'Stomp Kinetic Opener',
    start: 0.0,
    end: 3.16,
    summary:
      'Pure #FE0000 red canvas. "WANT" slams backward from 4.5× macro blur into center (0.12s–0.40s) and pulls back smoothly, followed by beat-synced hard cuts to "LONGER", "ENGINE", and "LIFE?"—each with a continuous slow dolly pull-out.',
    cameraSpec: 'Static flat #FE0000 backdrop with macro slam-out on "WANT" + steady -12% linear pull-back per word',
    easingSpec: 'Expo ease-out macro slam (0.12s–0.40s) + constant linear scale creep across each word hold',
    shapeSpec: 'Ultra-bold geometric ALL-CAPS white typography dead-centered at y=50%',
    audioSpec: '125 BPM stompy rock-funk intro with vocal "HEY!" hit & heavy kick/clap groove',
    swatches: HAVOLINE_SWATCHES,
  },
  {
    id: 'hav-act-2',
    number: '02',
    title: 'Hero Bottle Slam-Out',
    start: 3.16,
    end: 6.28,
    summary:
      'The oil jug blasts backward from a 3.6× motion-blurred label close-up into centered studio framing (3.16s–3.56s) as the warm radial spotlight blooms behind it, then slowly drifts back (-15% scale) beneath the 3-line mixed-weight headline.',
    cameraSpec: 'Macro zoom-slam from 3.6× to 1.0× (h=704px) followed by linear pull-out to h=596px',
    easingSpec: 'Snappy expo ease-out landing at 3.56s + continuous linear scale decay until 6.24s',
    shapeSpec: 'Light-300 "GET IT WITH" stacked above Heavy-900 "HAVOLINE FORMULA" & "SAE 20W-50"',
    audioSpec: 'Swoosh impact on bottle slam + driving 125 BPM electric guitar & clap groove',
    swatches: HAVOLINE_SWATCHES,
  },
  {
    id: 'hav-act-3',
    number: '03',
    title: 'Superior Engine Protection',
    start: 6.28,
    end: 10.0,
    summary:
      'After a 1-frame red reset, "SUPERIOR ENGINE" and "PROTECTION" slide in from opposite sides while the yellow Shield+Gears+Check icon pops elastically. Below, a 1.55× close-up jug whips in from the right and glides linearly right-to-left.',
    cameraSpec: 'Locked close-up horizon (cap at y=608px) whipping in from right + linear -115 px/s pan left',
    easingSpec: 'Horizontal blur whip-in (6.40s–6.88s) → constant-velocity tracking pan + elastic icon pop',
    shapeSpec: 'Golden-yellow (#FFE042) shield outline enclosing twin gears and sharp checkmark',
    audioSpec: 'Horizontal whip swoosh at 6.40s locked onto bar downbeat of the 125 BPM riff',
    swatches: HAVOLINE_SWATCHES,
  },
  {
    id: 'hav-act-4',
    number: '04',
    title: 'Smoother Oil Flow',
    start: 10.0,
    end: 13.68,
    summary:
      'Opposing horizontal slide-in reveals "SMOOTHER / OIL FLOW" above the gold recycling-arrows oil droplet icon while the centered jug pops rapidly up from tiny (14% scale) and continuously creeps closer (+21% zoom-in).',
    cameraSpec: 'Centered hero zoom-up from 14% scale (10.04s–10.64s) followed by steady +21% linear push-in',
    easingSpec: 'Expo scale-up launch + elastic icon bounce (0→1.10→1.0) + smooth linear dolly-in',
    shapeSpec: 'Dual circular gold arrows orbiting a teardrop oil drop with inner specular crescent',
    audioSpec: 'Bright pop-zoom transient at 10.04s synced to second phrase of the 9.6s guitar loop',
    swatches: HAVOLINE_SWATCHES,
  },
  {
    id: 'hav-act-5',
    number: '05',
    title: 'Cleaner Engine Counter-Pan',
    start: 13.68,
    end: 17.4,
    summary:
      '"CLEANER / ENGINE" converges from opposite directions above the gold V-twin piston & crankshaft icon while the zoomed close-up jug whips in from the left and counter-pans steadily left-to-right across the frame.',
    cameraSpec: 'Locked close-up horizon (cap at y=656px) whipping in from left + linear +88 px/s pan right',
    easingSpec: 'Horizontal blur whip-in (13.72s–14.24s) → constant-velocity counter-pan to 17.36s',
    shapeSpec: 'Gold V-twin 45° dual-piston schematic with concentric crankshaft and twin valve rails',
    audioSpec: 'Directional left-to-right swoosh at 13.72s over full drum-and-guitar rock cadence',
    swatches: HAVOLINE_SWATCHES,
  },
  {
    id: 'hav-act-6',
    number: '06',
    title: 'Clean Hero Bottle Rise',
    start: 17.4,
    end: 19.72,
    summary:
      'Typography and icons clear completely. The full studio bottle rockets up from below the bottom edge with crisp vertical motion blur (17.40s–17.92s) and glides smoothly upward through center frame as the peach studio halo follows.',
    cameraSpec: 'Locked centered scale (472×720px) rocketing upward from y=1200 to y=480, then -104 px/s rise',
    easingSpec: 'Vertical blur rocket launch (0.52s) transitioning seamlessly into steady upward float',
    shapeSpec: 'Unobstructed studio product hero framed by warm radial backlight and soft base shadow',
    audioSpec: 'Upward riser swoosh at 17.40s driving toward the final rock power-chord resolve',
    swatches: HAVOLINE_SWATCHES,
  },
  {
    id: 'hav-act-7',
    number: '07',
    title: 'Caltex Havoline Endcard',
    start: 19.72,
    end: HAVOLINE_DURATION,
    summary:
      'Instant hard cut at 19.72s to pure #FE0000 featuring the iconic white CALTEX geometric wordmark stacked above italic outlined yellow Havoline® beside the split navy/red Caltex Star emblem, gently pulling back into rest.',
    cameraSpec: 'Pure flat #FE0000 endcard with subtle continuous -10% dolly pull-out (1.07× → 0.96×)',
    easingSpec: 'Hard frame-493 cut into calm linear micro pull-back across the final 2.28s hold',
    shapeSpec: 'Chevron-A CALTEX + stroked italic gold Havoline® + circular white-ring Caltex Star',
    audioSpec: 'Final ringing electric guitar power chord & cymbal decay fading cleanly to silence at 21.0s',
    swatches: HAVOLINE_SWATCHES,
  },
];

export function getActiveHavolineAct(time: number): ActDefinition {
  const t = ((time % HAVOLINE_DURATION) + HAVOLINE_DURATION) % HAVOLINE_DURATION;
  for (let i = HAVOLINE_ACTS.length - 1; i >= 0; i--) {
    if (t >= HAVOLINE_ACTS[i].start) {
      return HAVOLINE_ACTS[i];
    }
  }
  return HAVOLINE_ACTS[0];
}
