import {
  ActDefinition,
  AspectMode,
  LOOP_DURATION,
  MOTION_ACTS,
  TOTAL_FRAMES,
} from './timeline';
import {
  GOOGLE_ACTS,
  GOOGLE_DURATION,
  GOOGLE_TOTAL_FRAMES,
} from './googleTimeline';
import {
  STOMP_ACTS,
  STOMP_DURATION,
  STOMP_TOTAL_FRAMES,
} from './stompTimeline';
import {
  OFFROAD_ACTS,
  OFFROAD_DURATION,
  OFFROAD_TOTAL_FRAMES,
} from './offroadTimeline';
import {
  SKY_ACTS,
  SKY_DURATION,
  SKY_TOTAL_FRAMES,
} from './skyTimeline';
import {
  AUTO_ACTS,
  AUTO_DURATION,
  AUTO_TOTAL_FRAMES,
} from './autoTimeline';
import {
  MINIMAL_ACTS,
  MINIMAL_DURATION,
  MINIMAL_TOTAL_FRAMES,
} from './minimalTimeline';
import {
  HAVOLINE_ACTS,
  HAVOLINE_DURATION,
  HAVOLINE_TOTAL_FRAMES,
} from './havolineTimeline';
import {
  DODGE_ACTS,
  DODGE_DURATION,
  DODGE_TOTAL_FRAMES,
} from './dodgeTimeline';
import {
  WINCHIN_AD1_ACTS,
  WINCHIN_AD1_DURATION,
  WINCHIN_AD1_FRAMES,
  WINCHIN_AD2_ACTS,
  WINCHIN_AD2_DURATION,
  WINCHIN_AD2_FRAMES,
  WINCHIN_AD3_ACTS,
  WINCHIN_AD3_DURATION,
  WINCHIN_AD3_FRAMES,
} from './winchinTimeline';
import {
  TURNTABLE_ACTS,
  TURNTABLE_DURATION,
  TURNTABLE_TOTAL_FRAMES,
} from './turntableTimeline';
import {
  RUNVA13K_ACTS,
  RUNVA13K_DURATION,
  RUNVA13K_TOTAL_FRAMES,
} from './runva13kTimeline';
import {
  RUNVA_LOGO_ACTS,
  RUNVA_LOGO_DURATION,
  RUNVA_LOGO_TOTAL_FRAMES,
} from './runvaLogoTimeline';
import {
  BOESMAN_WAGTAIL_ACTS,
  WAGTAIL_ACTS,
  WAGTAIL_DURATION,
  WAGTAIL_TOTAL_FRAMES,
} from './wagtailTimeline';

export type ProjectId =
  | 'aesthetic-therapy'
  | 'made-by-google-ix'
  | 'dynamic-stomp-opener'
  | 'absolute-offroad'
  | 'skyscanner-motion'
  | 'autostore-flow'
  | 'minimal-kinetic'
  | 'havoline-promo'
  | 'dodge-charger'
  | 'winchin-bullbar'
  | 'winchin-runva'
  | 'winchin-overland'
  | 'winchin-turntable'
  | 'winchin-runva-13000'
  | 'winchin-runva-logo'
  | 'wagtail-opener'
  | 'boesman-lc79-wagtail';

export interface ProjectMeta {
  id: ProjectId;
  index: string;
  title: string;
  tagline: string;
  duration: number;
  totalFrames: number;
  defaultAspect: AspectMode;
  nativeResolution: string;
  referenceVideoUrl: string;
  acts: ActDefinition[];
  heroJumpTimes: Record<string, number>;
  description: string;
}

export const STUDIO_LIBRARY: ProjectMeta[] = [
  {
    id: 'aesthetic-therapy',
    index: '01',
    title: 'Aesthetic Therapy',
    tagline: 'Kinetic UI prompt box, prism star & orbiting aura',
    duration: LOOP_DURATION,
    totalFrames: TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/81ee1e2d394f59bccd18498fe5c91627_720w_13803451.mp4',
    acts: MOTION_ACTS,
    heroJumpTimes: {
      'act-1': 0.64,
      'act-2': 1.92,
      'act-3': 2.82,
      'act-4': 4.36,
      'act-5': 5.55,
    },
    description:
      'A 7.17-second vertical After Effects kinetic UI sequence repeated in a seamless loop at 60 fps. Select any act below to jump straight to its hero keyframe.',
  },
  {
    id: 'made-by-google-ix',
    index: '02',
    title: 'Made by Google IX',
    tagline: '3D kinetic typography, Roman countdown & Pixel bezel',
    duration: GOOGLE_DURATION,
    totalFrames: GOOGLE_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '736×414',
    referenceVideoUrl: '/assets/aistudio/559f42f8fe34f271fa39278da3f9f5f2_720w_d3143bce.mp4',
    acts: GOOGLE_ACTS,
    heroJumpTimes: {
      'g-act-1': 2.45,
      'g-act-2': 8.45,
      'g-act-3': 11.45,
      'g-act-4': 13.55,
      'g-act-5': 17.65,
      'g-act-6': 20.42,
      'g-act-7': 25.65,
      'g-act-8': 29.65,
    },
    description:
      'A 30.86-second widescreen 3D kinetic typography and Roman-numeral countdown (IX → I) featuring optical spotlight masking, cylindrical echo ribbons, black/white portal inversions, and a Pixel phone rim reveal.',
  },
  {
    id: 'dynamic-stomp-opener',
    index: '03',
    title: 'Dynamic Stomp Opener',
    tagline: '7× center-slit splits, video-knockout type & stomp cuts',
    duration: STOMP_DURATION,
    totalFrames: STOMP_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '736×414',
    referenceVideoUrl: '/assets/aistudio/fd95b261acd604b444882515ecfc9240_60a43b2e.mp4',
    acts: STOMP_ACTS,
    heroJumpTimes: {
      's-act-1': 2.65,
      's-act-2': 5.35,
      's-act-3': 9.65,
      's-act-4': 12.6,
      's-act-5': 21.4,
      's-act-6': 29.35,
      's-act-7': 30.35,
      's-act-8': 34.0,
    },
    description:
      'A 39.24-second percussive stomp-typography promo opener combining video-filled knockout letters, 5-column stair-step polarity wipes, high-velocity marquee flips, 7 horizontal center-slit scene splits, and 15 animated cinema plates.',
  },
  {
    id: 'absolute-offroad',
    index: '04',
    title: 'Absolute Offroad',
    tagline: 'Boesman LC79 × Extreme LDX-GEN2 Bull Bar commercial',
    duration: OFFROAD_DURATION,
    totalFrames: OFFROAD_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/81ee1e2d394f59bccd18498fe5c91627_720w_13803451.mp4',
    acts: OFFROAD_ACTS,
    heroJumpTimes: {
      'ao-act-1': 0.64,
      'ao-act-2': 1.95,
      'ao-act-3': 2.85,
      'ao-act-4': 7.26,
      'ao-act-5': 10.95,
      'ao-act-6': 23.75,
    },
    description:
      'Custom 25.0-second commercial built for Boesman (dark charcoal LC79 Double Cab) featuring the Onca Extreme LDX-GEN2 Bull Bar: kinetic Aesthetic Therapy intro with circular Send (↑) launch, 6 alternating horizontal & vertical split-open still-photo reveals with tailored dolly/slider motion, and the official "Professionally Built at Absolute Offroad" logo lockup.',
  },
  {
    id: 'skyscanner-motion',
    index: '05',
    title: 'Skyscanner in Motion',
    tagline: 'Emphasised Easing, Elastic Bento-Wall & 3D Parallax',
    duration: SKY_DURATION,
    totalFrames: SKY_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '736×414',
    referenceVideoUrl: '/assets/aistudio/6becd1b9eb9881461c5b2c703ded468a_11ceca8a.mp4',
    acts: SKY_ACTS,
    heroJumpTimes: {
      'sky-act-1': 2.05,
      'sky-act-2': 7.95,
      'sky-act-3': 12.65,
      'sky-act-4': 14.55,
      'sky-act-5': 23.05,
      'sky-act-6': 25.95,
      'sky-act-7': 34.45,
      'sky-act-8': 40.65,
      'sky-act-9': 44.35,
      'sky-act-10': 49.85,
      'sky-act-11': 55.95,
      'sky-act-12': 57.95,
    },
    description:
      'A full 61.03-second 12-act procedural study of Skyscanner "Our Brand. In Motion." powered by reusable primitives: exact Newton-Raphson Emphasised Easing cubic-bezier(0.38, 0.00, 0.04, 1.00), Elastic Bento-Wall camera, morphing Responsive Motion Grid, SHIFT vs PUSH grammars, 3D Z-depth parallax planes, and MOGRT toolkit.',
  },
  {
    id: 'autostore-flow',
    index: '06',
    title: 'AutoStore Flow',
    tagline: 'Inline card split, 10-bar crimson morph & 5×5 masonry',
    duration: AUTO_DURATION,
    totalFrames: AUTO_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '736×414',
    referenceVideoUrl: '/assets/aistudio/0ca72f384f78c55954c804e4dbb6ae24_720w_a316a710.mp4',
    acts: AUTO_ACTS,
    heroJumpTimes: {
      'auto-act-1': 2.35,
      'auto-act-2': 6.65,
      'auto-act-3': 9.25,
      'auto-act-4': 16.55,
      'auto-act-5': 22.35,
      'auto-act-6': 25.85,
      'auto-act-7': 29.85,
      'auto-act-8': 32.95,
    },
    description:
      'A frame-accurate 37.33-second 8-act recreation of AutoStore "Moving things forward." showcasing conveyor-belt card rails, frosted telemetry UI cards, inline type-splitting media insertions ("We\'re [3 cards] reimagining"), the 10-bar crimson accordion spectrum morph, 6-module Identity Bento, 3D matte earbuds, and a 5×5 deep-maroon masonry pull-back.',
  },
  {
    id: 'minimal-kinetic',
    index: '07',
    title: 'Minimal Kinetic Physics',
    tagline: 'Monochrome particles, barbell wipe, 2D tank & sand hourglass',
    duration: MINIMAL_DURATION,
    totalFrames: MINIMAL_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/558ad9f7a5a8a2f053b33235c1e6a5ee_dc91b04d.mp4',
    acts: MINIMAL_ACTS,
    heroJumpTimes: {
      'min-act-1': 1.25,
      'min-act-2': 4.85,
      'min-act-3': 8.38,
      'min-act-4': 12.2,
      'min-act-5': 18.0,
      'min-act-6': 21.85,
      'min-act-7': 24.45,
      'min-act-8': 29.15,
      'min-act-9': 33.1,
      'min-act-10': 37.4,
      'min-act-11': 41.85,
      'min-act-12': 45.8,
    },
    description:
      'A 49.32-second 12-act Swiss monochrome (#E5E5E5 / #3F3E4D) kinetic typography & procedural physics study featuring 195 magnetic perimeter bubbles, a 180° motion-blurred barbell propeller wipe, a 260-dot halftone world map, concentric sunburst mitosis, a deterministic 178-ball rigid-body gravity tank with trapdoor drop, radial forcefield repulsion, 3D warp rays, planetary orbits, and a trim-path sand hourglass.',
  },
  {
    id: 'havoline-promo',
    index: '08',
    title: 'Havoline Oil Promo',
    tagline: 'Stomp opener, macro bottle slam, counter-pans & Caltex endcard',
    duration: HAVOLINE_DURATION,
    totalFrames: HAVOLINE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/736594ffe68c1879c45afdb994444f35_2714af03.mp4',
    acts: HAVOLINE_ACTS,
    heroJumpTimes: {
      'hav-act-1': 0.55,
      'hav-act-2': 4.2,
      'hav-act-3': 7.5,
      'hav-act-4': 11.5,
      'hav-act-5': 15.2,
      'hav-act-6': 18.5,
      'hav-act-7': 20.6,
    },
    description:
      'A 22.00-second 9:16 commercial rebuilt from a 3-pass reconciled forensic study (visual cinematography, 550-frame pixel bounding-box tracking, and 25fps audio/transition micro-strips): 125 BPM stomp typography, 3.6× blurred hero bottle slam-out, opposing horizontal slide headlines, golden feature line-icons, counter-panning close-up jugs (-115 px/s left & +88 px/s right), vertical rocket rise, and the Caltex Havoline endcard—with instant switching between the original Havoline 20W-50 bottle and the provided AutoZone 5W-40 PNG.',
  },
  {
    id: 'dodge-charger',
    index: '09',
    title: '1968 Dodge Charger Poster',
    tagline: 'Mustard ↔ paper dissolve, 61° diagonal sun & masked specs',
    duration: DODGE_DURATION,
    totalFrames: DODGE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/a7c33fb36ad566ad40df66bac68c1b58_387edbfe.mp4',
    acts: DODGE_ACTS,
    heroJumpTimes: {
      'dc-act-1': 0.25,
      'dc-act-2': 1.38,
      'dc-act-3': 2.55,
      'dc-act-4': 3.35,
      'dc-act-5': 4.85,
    },
    description:
      'A seamless 6.000-second 9:16 vintage automotive poster loop reconstructed via 3-pass triangulated analysis and Smith-Blinn two-background difference matting: exact 100 ms mustard (#E0AE29) ↔ archival paper (#EFEAE9) dissolve, steep 88% speed-graph Charger vertical whip (+272 px → 0 px), constant-radius (R = 173.3 px) 61° diagonal sun rising behind semi-transparent cabin glass, gliding wide-extended DODGE / CHARGER typography, tire-anchored side-profile pop-up, overflow-masked 1968 | V8 | 375 HP token drop, and 15 fps 16 mm film dust.',
  },
  {
    id: 'winchin-bullbar',
    index: '10',
    title: 'Winch-In Ad 01: MCC Price Ambush',
    tagline: 'R66,995 → R24,995 barbell wipe, spec slides & R46,485 bundle',
    duration: WINCHIN_AD1_DURATION,
    totalFrames: WINCHIN_AD1_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/736594ffe68c1879c45afdb994444f35_2714af03.mp4',
    acts: WINCHIN_AD1_ACTS,
    heroJumpTimes: {
      'wi1-act-1': 0.85,
      'wi1-act-2': 4.15,
      'wi1-act-3': 7.1,
      'wi1-act-4': 12.2,
      'wi1-act-5': 15.6,
    },
    description:
      '17.0-second 9:16 direct-response commercial for Winch-In (Sole SA Importer of MCC 4x4): 125 BPM price-ambush stomp opener ("WHY PAY R66,995 FOR A BARE BULLBAR?"), 180° motion-blurred barbell wipe into a rolling R66,995 → R24,995 telemetry counter, opposing slide spec cards (ADR69, Lights + 3× Bash Plates, 12,000 lb Winch Cradle), AutoStore inline card-split R46,485 Full Front-End Bundle, and 10-bar yellow/crimson accordion morph into the official Winch-In steel badge.',
  },
  {
    id: 'winchin-runva',
    index: '11',
    title: 'Winch-In Ad 02: Runva IP67 Proof',
    tagline: 'Water forcefield, 3.6× winch slam, warranty bento & R14,495',
    duration: WINCHIN_AD2_DURATION,
    totalFrames: WINCHIN_AD2_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/736594ffe68c1879c45afdb994444f35_2714af03.mp4',
    acts: WINCHIN_AD2_ACTS,
    heroJumpTimes: {
      'wi2-act-1': 1.55,
      'wi2-act-2': 4.35,
      'wi2-act-3': 7.2,
      'wi2-act-4': 10.1,
      'wi2-act-5': 13.6,
    },
    description:
      '15.0-second 9:16 engineering trust commercial for Runva Adventure Series 11XPS: 180-particle IP67 water-ingress radial forcefield shockwave, 3.6× motion-blurred macro slam-out onto the Runva 11XPS, counter-panning in-box kit glides (11,000 lb synthetic rope, USB-C torch remote, snatch block & isolator), Skyscanner elastic 3-tile warranty bento wall (Lifetime Mechanical, 5-Year Electrical Water Covered, Alrode Spares), and polarity-flash R14,495 reveal saving R10,000 vs Warn VR EVO.',
  },
  {
    id: 'winchin-overland',
    index: '12',
    title: 'Winch-In Ad 03: Built For Africa',
    tagline: 'Prompt launch, H/V split overland cards & archival poster finale',
    duration: WINCHIN_AD3_DURATION,
    totalFrames: WINCHIN_AD3_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/a7c33fb36ad566ad40df66bac68c1b58_387edbfe.mp4',
    acts: WINCHIN_AD3_ACTS,
    heroJumpTimes: {
      'wi3-act-1': 1.85,
      'wi3-act-2': 4.75,
      'wi3-act-3': 9.45,
      'wi3-act-4': 12.25,
    },
    description:
      '14.0-second 9:16 flagship brand & overlanding showcase for Winch-In: 2.5D glowing prompt-box search ("60-second camp setup SA") with Send (↑) click, 3 alternating horizontal/vertical split-open editorial cards (Wild Land Desert Cruiser 140 RTT R35,995, Flex KID75 -20°C Dual Fridge R9,999, Predator Roof Racks), and a 1968-poster-inspired archival finale with 100 ms yellow→paper dissolve, 88% speed-graph bakkie whip, 61° diagonal sun, wide WINCH-IN / BUILT FOR AFRICA typography, masked ADR69 | IP67 | ALRODE specs, and 15 fps 16 mm dust.',
  },
  {
    id: 'winchin-turntable',
    index: '13',
    title: 'Winch-In Bumper Turntable',
    tagline: '4-bumper clockwise wheel, shadow swatches & ECG logo reveal',
    duration: TURNTABLE_DURATION,
    totalFrames: TURNTABLE_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/6be894536f983a643968951b6c3dee4d_03e101a5.mp4',
    acts: TURNTABLE_ACTS,
    heroJumpTimes: {
      'tt-act-1': 0.5,
      'tt-act-2': 3.0,
      'tt-act-3': 5.0,
      'tt-act-4': 7.85,
      'tt-act-5': 10.6,
    },
    description:
      'Exact 12.067-second 9:16 adaptation of the Oxygo minimalist turntable showcase built for Winch-In 4x4 bumpers: concentric #CCCCC9 left disc (cx=69.2, cy=644.1, R=343), 4-spoke clockwise turntable pivoted at (71, 639) with exact cubic-bezier(0.61, 0, 0.39, 1) Easy Ease, 40-frame linear matte background crossfades, 4 static shadow-sinking color swatches, 4 clean placeholder mounts ready for transparent bumper PNGs, 16-frame fade to black, 4 staggered QRS pulse laser sweeps, and a 25fps-paced dual-pass trim-path WINCH-IN + expanding WINCH-IN.CO.ZA pill endcard.',
  },
  {
    id: 'winchin-runva-13000',
    index: '14',
    title: 'Winch-In: Runva 13000LBS',
    tagline: '"13000lbs?" → Light PNG Kit → Runva Reveal → 7-Blade Wipe → Winch-In',
    duration: RUNVA13K_DURATION,
    totalFrames: RUNVA13K_TOTAL_FRAMES,
    defaultAspect: '9:16',
    nativeResolution: '720×1280',
    referenceVideoUrl: '/assets/aistudio/81ee1e2d394f59bccd18498fe5c91627_720w_13803451.mp4',
    acts: RUNVA13K_ACTS,
    heroJumpTimes: {
      'r13k-act-1': 0.64,
      'r13k-act-2': 2.85,
      'r13k-act-3': 5.85,
      'r13k-act-4': 8.65,
      'r13k-act-5': 15.6,
      'r13k-act-6': 22.45,
      'r13k-act-7': 24.36,
      'r13k-act-8': 26.0,
    },
    description:
      '27.6-second 9:16 flagship commercial for the Runva Adventure Series 13,000LBS Synthetic Rope Winch (R15,995): pure-black Aesthetic Therapy search opener ("Looking for a Winch?" → "13000lbs?" → Send ↑ click), horizontal split onto the real hero winch, vertical split into a cohesive 4-part light-studio "What\'s Included" cycle (Billet Hook, Hawse Fairlead, IP67 Control Box, Free-Spool Clutch), seamless flash into the WEAVE+ARDV Runva Kinetic Logo Reveal, authentic WEAVE reverse slice-collapse & R camera rush breaking into 7 symmetrical center-out architectural chalk blades, and a flat light "AVAILABLE AT" Winch-In steel badge & contact details lockup.',
  },
  {
    id: 'winchin-runva-logo',
    index: '15',
    title: 'Runva Kinetic Logo Reveal',
    tagline: 'WEAVE polarity strobes, R monogram slam, slice-glitch & ARDV subline',
    duration: RUNVA_LOGO_DURATION,
    totalFrames: RUNVA_LOGO_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/01bc822ebf672283ac458819195bc73e_720w_2e8c4098.mp4',
    acts: RUNVA_LOGO_ACTS,
    heroJumpTimes: {
      'rl-act-1': 0.35,
      'rl-act-2': 1.48,
      'rl-act-3': 2.68,
      'rl-act-4': 4.45,
      'rl-act-5': 6.55,
    },
    description:
      '7.20-second seamless kinetic logo reveal fusing the dark WEAVE morph/strobe/slice-glitch architecture with the real 3006×708 Runva wordmark PNG and ARDV center-out architectural subline polish: -26° canted tile shrink & diagonal speed-line plunge, double 2-frame polarity-invert strobes slamming in the stencil-notched Runva "R" monogram with 1px alpha-edge wireframe ghosts, horizontal projectile strike, 7-band per-glyph kinetic slice-glitch reassembly into "Runva" + "WINCH INDUSTRIES · SINCE 1989", and a punchy reverse collapse loop seam—with 5 instant color themes & custom hex tinting.',
  },
  {
    id: 'wagtail-opener',
    index: '16',
    title: 'Wagtail Multiscreen Opener',
    tagline: 'Polarity wipes, 6× MOOD tunnel, 3×2/3×3 grids, MODERN knockout & slit outro',
    duration: WAGTAIL_DURATION,
    totalFrames: WAGTAIL_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/c2cf4f7db785de2995003fce2e7a1a41_91d1170a.mp4',
    acts: WAGTAIL_ACTS,
    heroJumpTimes: {
      'wt-act-1': 0.84,
      'wt-act-2': 6.85,
      'wt-act-3': 10.25,
      'wt-act-4': 15.65,
      'wt-act-5': 18.75,
      'wt-act-6': 27.25,
      'wt-act-7': 30.82,
      'wt-act-8': 45.45,
    },
    description:
      '49.08-second 16:9 Trio-analyzed recreation of the WAGTAIL Multiscreen Opener powered by 38 clean extracted editorial plates, exact sampled Swiss Vermilion (#F91908) / Midnight Obsidian (#00050B) / Gallery White (#FAFAFA) polarity wipes, per-character baseline clip-mask reveals, counter-scrolling AWESOME marquees, 6-layer concentric MOOD. optical tunnel, 3×2 & 3×3 live multiscreen camera pull-backs, offscreen destination-in live photo-knockout MODERN typography, center-slit split transitions, and a 112 BPM future-bass procedural audio engine.',
  },
  {
    id: 'boesman-lc79-wagtail',
    index: '17',
    title: 'Boesman LC79: Full House Build',
    tagline: 'Toyota Land Cruiser 79 · Wagtail kinetic edit, Google Drive photos & AOR outro',
    duration: WAGTAIL_DURATION,
    totalFrames: WAGTAIL_TOTAL_FRAMES,
    defaultAspect: '16:9',
    nativeResolution: '1280×720',
    referenceVideoUrl: '/assets/aistudio/c2cf4f7db785de2995003fce2e7a1a41_91d1170a.mp4',
    acts: BOESMAN_WAGTAIL_ACTS,
    heroJumpTimes: {
      'bw-act-1': 0.84,
      'bw-act-2': 6.85,
      'bw-act-3': 10.25,
      'bw-act-4': 15.65,
      'bw-act-5': 18.75,
      'bw-act-6': 27.25,
      'bw-act-7': 30.82,
      'bw-act-8': 45.45,
    },
    description:
      '49.08-second 16:9 full-house showcase for the Boesman Toyota Land Cruiser 79 Double Cab built by Absolute Offroad: engineered on the calibrated Wagtail multiscreen engine with aspect-aware Google Drive photo injection across all 8 acts, TOYOTA LC79 / BOESMAN polarity wipe opener, 6-shell BUILT. tunnel, 3×2 LAND CRUISER & 3×3 masonry walls, TOUGH photo-knockout typography, and a center-slit obsidian outro unveiling the crisp white AOR · ABSOLUTE OFFROAD logo.',
  },
];

export function getProjectById(id: ProjectId): ProjectMeta {
  return STUDIO_LIBRARY.find((p) => p.id === id) ?? STUDIO_LIBRARY[STUDIO_LIBRARY.length - 1];
}
