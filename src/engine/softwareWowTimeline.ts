import { ActDefinition, TARGET_FPS } from './timeline';

export const SOFTWAREWOW_DURATION = 28.97;
export const SOFTWAREWOW_TOTAL_FRAMES = Math.round(SOFTWAREWOW_DURATION * TARGET_FPS); // 1738 frames @ 60fps

export const SOFTWAREWOW_REFERENCE_URL =
  '/assets/aistudio/57c4600d5e10523a83ae6c05d7316511_720w_f2510c54.mp4';

export interface SoftwareWowLayerFlags {
  meshGradient: boolean;
  sparkleVectors: boolean;
  portfolioWall: boolean;
  cardFanStack: boolean;
  portalCircles: boolean;
  eyeMorph: boolean;
  detailWindow: boolean;
  typography: boolean;
}

export const DEFAULT_SOFTWAREWOW_LAYERS: SoftwareWowLayerFlags = {
  meshGradient: true,
  sparkleVectors: true,
  portfolioWall: true,
  cardFanStack: true,
  portalCircles: true,
  eyeMorph: true,
  detailWindow: true,
  typography: true,
};

export interface SoftwareWowCustomCopy {
  openerLine: string;
  openerItalicWord: string;
  marqueeCenterLine: string;
  slamPhrase1: string;
  slamWord2: string;
  levelWord: string;
  outstandingLine1: string;
  outstandingLine2Prefix: string;
  outstandingItalicWord: string;
  eyePillWord: string;
  detailLine: string;
  weAreShort: string;
  weAreFull: string;
  brandName: string;
  brandUrl: string;
  gradStartHex: string;
  gradEndHex: string;
}

export const DEFAULT_SOFTWAREWOW_COPY: SoftwareWowCustomCopy = {
  openerLine: "Don't settle for ordinary",
  openerItalicWord: 'design',
  marqueeCenterLine: 'Unleash your creative power',
  slamPhrase1: 'to the',
  slamWord2: 'next',
  levelWord: 'level',
  outstandingLine1: 'Outstanding style',
  outstandingLine2Prefix: 'and',
  outstandingItalicWord: 'exceptional',
  eyePillWord: 'quality',
  detailLine: 'in every detail',
  weAreShort: 'We are',
  weAreFull: 'We are open to bold ideas',
  brandName: 'SoftwareWOW!',
  brandUrl: 'www.softwarewow.ca',
  gradStartHex: '#5F5ACC',
  gradEndHex: '#EF8B92',
};

const SW_SWATCHES = [
  { name: 'Periwinkle Indigo', hex: '#5F5ACC' },
  { name: 'Coral Rose', hex: '#EF8B92' },
  { name: 'Pure Obsidian', hex: '#000000' },
  { name: 'Matte Stage', hex: '#101010' },
  { name: 'Pure White', hex: '#FFFFFF' },
];

export const SOFTWAREWOW_ACTS: ActDefinition[] = [
  {
    id: 'sw-act-1',
    number: '01',
    title: 'Mesh Gradient & Sparkle Opener',
    start: 0.0,
    end: 2.58,
    summary:
      'Drifting Periwinkle-Indigo (#5F5ACC) to Coral-Rose (#EF8B92) mesh gradient with a dancing 4-point sparkle revealing "Don\'t settle for ordinary design" word-by-word before erasing right-to-left ahead of the arriving cards.',
    cameraSpec: 'Static centered optical anchor with diagonal gradient drift',
    easingSpec: 'cubic-bezier(0.16, 1, 0.3, 1) word-by-word reveal & right-to-left clear',
    shapeSpec: '4-point star sparkle gliding along baseline + seamless right-edge card conveyor',
    audioSpec: 'Filtered atmospheric 107.1 BPM intro pulse',
    swatches: SW_SWATCHES,
  },
  {
    id: 'sw-act-2',
    number: '02',
    title: 'Dual Marquee → Full 4-Row Card Wall',
    start: 2.58,
    end: 9.29,
    summary:
      'Top and bottom showcase rows glide smoothly across obsidian framing "Unleash your creative power", zoom out cleanly at 4.92s into a full-bleed 4-row card wall with unhurried showcase hold, then extinguish in crisp inward waves down to one survivor card that morphs smoothly into Act 03.',
    cameraSpec: '1.00× dual-row strip -> 0.64× full-bleed 4-row wall -> smooth center survivor morph',
    easingSpec: 'cubic-bezier(0.22, 1, 0.36, 1) zoom-out + 6-wave inward extinction + 0.74s morph',
    shapeSpec: 'Full-screen 4-row rounded showcase card wall (zero modulo wrap, zero edge gaps)',
    audioSpec: 'Steady 107.1 BPM build (+4 beats breathing room) leading cleanly into Act 03',
    swatches: SW_SWATCHES,
  },
  {
    id: 'sw-act-3',
    number: '03',
    title: 'Rotating Stacked Card Fan Deck',
    start: 9.29,
    end: 12.07,
    summary:
      'Begins seamlessly with the single morphed survivor card rotating counter-clockwise and deals each subsequent square card from center at one steady 0.46s pace under "Bring your brand".',
    cameraSpec: 'Centered rotating deck (-26.4°/s CCW) with smooth per-card bloom',
    easingSpec: 'easeOutCubic 0.24s card bloom every 0.46s on a continuous CCW spin',
    shapeSpec: '56% square rounded cards stacked with subtle separation rims',
    audioSpec: 'Pre-drop rhythmic ticks escalating into 12.07s bass drop',
    swatches: SW_SWATCHES,
  },
  {
    id: 'sw-act-4',
    number: '04',
    title: 'Beat-Drop Kinetic Type (to the / next)',
    start: 12.07,
    end: 14.94,
    summary:
      'Hard cut back to the animated gradient on the bass drop: giant 4.2× "to the" slams to center, slides left, and cuts into "next" which stretches wide letter-by-letter ("n  e  x  t") before snapping tight.',
    cameraSpec: '4.2× -> 1.0× downbeat slam + horizontal nudge on beat',
    easingSpec: 'easeOutExpo giant zoom lock + elastic kerning stretch',
    shapeSpec: 'Full-bleed indigo-coral mesh + clean sans-serif tracking choreography',
    audioSpec: '107.1 BPM four-on-the-floor bass & kick drop (0.560s beat grid)',
    swatches: SW_SWATCHES,
  },
  {
    id: 'sw-act-5',
    number: '05',
    title: 'Matte "level" + Dual Coral Portal Circles',
    start: 14.94,
    end: 17.31,
    summary:
      'Hard polarity switch to matte charcoal (#101010) with scaling "level"; two oversized coral-rose (#EE8A93) circles orbit in from opposite corners, sweep past center, and collide to reopen the gradient.',
    cameraSpec: '0.58× -> 1.00× text scale while opposing portal orbs sweep inward',
    easingSpec: 'cubic-bezier(0.55, 0, 0.25, 1) dual orbital portal collision',
    shapeSpec: 'Dual coral-rose geometric circles expanding to full-bleed portal fill',
    audioSpec: 'Locked 107.1 BPM kicks driving into 17.31s bloom',
    swatches: SW_SWATCHES,
  },
  {
    id: 'sw-act-6',
    number: '06',
    title: '4-Point Sparkle Bloom → Editorial Copy',
    start: 17.31,
    end: 18.44,
    summary:
      'Delicate thin-stroke 4-point star sparkle with floating micro-dots blooms cleanly at center and resolves into "Outstanding style / and exceptional" with italic contrast.',
    cameraSpec: 'Centered star burst expanding into crisp 2-line editorial stack',
    easingSpec: 'easeOutExpo star expansion + clean cross-dissolve into type',
    shapeSpec: '1.5px vector 4-point astroid star + 6 orbiting micro-sparkles',
    audioSpec: 'Bright harmonic shimmer synced to 17.31s beat',
    swatches: SW_SWATCHES,
  },
  {
    id: 'sw-act-7',
    number: '07',
    title: 'Watching Eye → "quality" Pill Morph',
    start: 18.44,
    end: 20.94,
    summary:
      'Hard cut to #030303: minimalist white oval eye blinks open from a 2px slit, circular eyeball glances Left -> Center -> Right, then clears as the oval morphs into a pill framing "quality".',
    cameraSpec: 'Dead-center vector icon choreography with precision pupil saccades',
    easingSpec: 'cubic-bezier(0.22, 1, 0.36, 1) eyelid blink & 3-stop gaze tracking',
    shapeSpec: '2.5px white almond-to-pill outline + circular white iris & black pupil',
    audioSpec: 'Beat-locked hits on eye open, gaze sweep, and pill morph',
    swatches: SW_SWATCHES,
  },
  {
    id: 'sw-act-8',
    number: '08',
    title: '"in every detail" + Blooming Craft Window',
    start: 20.94,
    end: 23.27,
    summary:
      'Centered white "in every detail" appears on #030303 while a rounded vertical portrait craft window (custom photo or studio pen-tablet closeup) blooms from a tiny center pill and snaps shut.',
    cameraSpec: 'Vertical 68%×58% rounded portal blooming behind crisp centered type',
    easingSpec: 'cubic-bezier(0.16, 1, 0.3, 1) bloom open + snap close',
    shapeSpec: '24px rounded vertical media viewport with slow Ken Burns push-in',
    audioSpec: 'Smooth rhythmic pulse peaking cleanly on shutter close',
    swatches: SW_SWATCHES,
  },
  {
    id: 'sw-act-9',
    number: '09',
    title: 'Scale-Out Brand Sign-Off',
    start: 23.27,
    end: 28.97,
    summary:
      'Bold "We are" expands smoothly into "We are open to bold ideas", then pops from micro-scale up to hero "SoftwareWOW!" with "www.softwarewow.ca" resolving below.',
    cameraSpec: 'Clean typographic scale-down expansion -> hero micro-to-1.0× logo pop',
    easingSpec: 'cubic-bezier(0.22, 1, 0.36, 1) expansion & hero logo lock',
    shapeSpec: 'Pure #030303 matte stage + crisp geometric bold sans-serif wordmark',
    audioSpec: 'Resolving 107.1 BPM groove fading gracefully over final logo hold',
    swatches: SW_SWATCHES,
  },
];

export function getActiveSoftwareWowAct(timeSec: number): ActDefinition {
  const t = ((timeSec % SOFTWAREWOW_DURATION) + SOFTWAREWOW_DURATION) % SOFTWAREWOW_DURATION;
  for (let i = SOFTWAREWOW_ACTS.length - 1; i >= 0; i--) {
    if (t >= SOFTWAREWOW_ACTS[i].start) return SOFTWAREWOW_ACTS[i];
  }
  return SOFTWAREWOW_ACTS[0];
}
