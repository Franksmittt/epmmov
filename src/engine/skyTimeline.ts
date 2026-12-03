import { ActDefinition } from './timeline';

export const SKY_DURATION = 61.033; // 3662 frames @ 60fps (exact 61.033s reference)
export const SKY_TOTAL_FRAMES = 3662;

/**
 * Measured Skyscanner "Brand in Motion" Design Tokens
 * Reusable across any brand-in-motion commercial or editorial system.
 */
export const SKY_PALETTE = {
  skyBlue: '#0962DD',
  deepBlue: '#05203C',
  white: '#FFFFFF',
  offWhite: '#F4F5F7',
  darkSky: '#000000',
  charcoal: '#161616',
  charcoalLight: '#22242A',
  butterYellow: '#FBF087',
  iceCyan: '#A8F4FD',
  mint: '#9AFFDF',
  vividViolet: '#8937B4',
  coralFlame: '#F36F5C',
  orchidPink: '#F993E1',
} as const;

export const SKY_SECONDARY_SWATCHES = [
  SKY_PALETTE.butterYellow,
  SKY_PALETTE.iceCyan,
  SKY_PALETTE.mint,
  SKY_PALETTE.vividViolet,
  SKY_PALETTE.coralFlame,
  SKY_PALETTE.orchidPink,
] as const;

export interface SkyLayerFlags {
  emphasisedEasing: boolean;
  bentoCamera: boolean;
  motionGrids: boolean;
  parallax3D: boolean;
  scenicPlates: boolean;
  deviceFrames: boolean;
}

export const DEFAULT_SKY_LAYERS: SkyLayerFlags = {
  emphasisedEasing: true,
  bentoCamera: true,
  motionGrids: true,
  parallax3D: true,
  scenicPlates: true,
  deviceFrames: true,
};

export interface SkyCustomCopy {
  brandName: string;
  heroLine1: string;
  heroLine2: string;
  manifestoLine1: string;
  manifestoLine2: string;
  gridWord: string;
  finaleWord: string;
}

export const DEFAULT_SKY_COPY: SkyCustomCopy = {
  brandName: 'Skyscanner',
  heroLine1: 'OUR BRAND.',
  heroLine2: 'IN MOTION.',
  manifestoLine1: 'Skyscanner is a brand by',
  manifestoLine2: 'travellers, for travellers.',
  gridWord: 'EXTRAORDINARY',
  finaleWord: 'JOURNEY BEGINS',
};

export const SKY_ACTS: ActDefinition[] = [
  {
    id: 'sky-act-1',
    number: '01',
    title: 'Black-Sand Slam & Cut',
    start: 0.0,
    end: 4.0,
    summary:
      'Opens from pure black into a moody black-sand shoreline with a solitary silhouette at the tide line. Giant white display type "OUR BRAND. IN MOTION." slams backward in Z-scale (2.6× → 1.0×), then the backdrop hard-cuts to jet black while the title collapses sharply to 0.42×.',
    cameraSpec: 'Locked horizon plate + rapid Z-pull typography slam (2.6× → 1.0× → 0.42×).',
    easingSpec: 'Signature Emphasised Easing cubic-bezier(0.38, 0.00, 0.04, 1.00) — dynamic out, extended in.',
    shapeSpec: 'Tightly tracked (-5%) geometric display sans + 9-ray Skyscanner sunburst lockup.',
    audioSpec: 'Warm sub-bass swell rising from silence into a crisp downbeat drop at 1.15s.',
    swatches: [
      { name: 'Dark Sky', hex: '#000000' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Horizon Mist', hex: '#9FAAB5' },
      { name: 'Wet Basalt', hex: '#2B353F' },
    ],
  },
  {
    id: 'sky-act-2',
    number: '02',
    title: 'Manifesto & OOH PUSH Carousel',
    start: 4.0,
    end: 8.55,
    summary:
      'High-contrast editorial serif ("Skyscanner is a brand by travellers, for travellers.") anchors on pure black before a seamless edge-to-edge PUSH carousel slides through urban "FIRE & ICE", concrete station "DESERT DREAMS", and a mirror-floor airport concourse "ICE ADVENTURE" wall.',
    cameraSpec: 'Horizontal edge-to-edge PUSH conveyor with zero overlap and 10px black structural gutters.',
    easingSpec: 'Emphasised Easing on every container handoff so each billboard locks with silky deceleration.',
    shapeSpec: 'Editorial serif bridge (Larken/Fraunces) + architectural OOH screen frames + floor specular reflection.',
    audioSpec: '118 BPM crisp rim-click groove enters with warm Rhodes pad chords on each billboard slide.',
    swatches: [
      { name: 'Dark Sky', hex: '#000000' },
      { name: 'Glacial Cyan', hex: '#4FB4E8' },
      { name: 'Desert Sand', hex: '#D7B28E' },
      { name: 'Concrete Mist', hex: '#B8B5B0' },
    ],
  },
  {
    id: 'sky-act-3',
    number: '03',
    title: 'Elastic Bento-Wall Pt. 1 & Easing Graph',
    start: 8.55,
    end: 13.75,
    summary:
      'The signature Elastic Bento-Wall pans continuously while columns dynamically resize: Sky Blue hero banner & "AND RELAX" pool → Logos, Timings (1.00 / 2.00 / 3.00), Colour palette with 6 secondary accent bars, Typography → culminating in the live 50/50 Emphasised Easing bezier curve.',
    cameraSpec: 'Simultaneous 2D Bento camera pan + live column-weight morphing separated by 10px black gutters.',
    easingSpec: 'Live animated cubic-bezier(0.38, 0.00, 0.04, 1.00) with P1/P2 tangent handles & velocity dot.',
    shapeSpec: 'Multi-tile elastic bento matrix + 6-bar accent spectrum + mathematically plotted Bezier curve.',
    audioSpec: 'Syncopated marimba plucks & soft filtered whooshes locked to each Bento column expansion.',
    swatches: [
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Charcoal Card', hex: '#161616' },
      { name: 'Butter Yellow', hex: '#FBF087' },
      { name: 'Ice Cyan', hex: '#A8F4FD' },
      { name: 'Coral Flame', hex: '#F36F5C' },
    ],
  },
  {
    id: 'sky-act-4',
    number: '04',
    title: 'Rhythm Dashboard & Morphing Pills',
    start: 13.75,
    end: 15.45,
    summary:
      'Punches full-bleed into Sky Blue. Three Ice Cyan horizontal pills glide left and right in staggered 80ms offset cascades, flanked by four crisp hairline blueprint boxes documenting Type, Offsets, Timings, and Easing simultaneously.',
    cameraSpec: 'Full-bleed Sky Blue punch-in locking the 3-tier pill choreography dead center.',
    easingSpec: 'Emphasised Easing ping-pong oscillations staggered by 0ms, 80ms, and 160ms Offsets.',
    shapeSpec: '3 Ice Cyan stadium capsules + 4 translucent 1px hairline schematic widgets.',
    audioSpec: 'Triple staggered crystalline synth ticks echoing the 3 staggered pills.',
    swatches: [
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Ice Cyan', hex: '#A8F4FD' },
      { name: 'Blueprint Line', hex: '#7FB3F5' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'sky-act-5',
    number: '05',
    title: 'Responsive Motion Grid & 3D Parallax',
    start: 15.45,
    end: 24.05,
    summary:
      'A translucent blueprint Motion Grid frames "EXTRAORDINARY" and morphs fluidly from 16:9 → 4:3 → 1:1 → 9:16, cuts to a vertical surfer phone and an airport escalator LED display, wipes with blue gridlines, then tilts into 3D perspective separating 3 floating Z-depth parallax planes.',
    cameraSpec: 'Continuous aspect-ratio container morph + isometric 3D yaw tilt (-24° → -42°) separating Z-planes.',
    easingSpec: 'Emphasised Easing across each aspect morph step + continuous perspective parallax drift.',
    shapeSpec: 'Concentric safe-area blueprint grid + mobile & LED screen frames + 3 sheared 3D Z-depth slabs.',
    audioSpec: 'Deep resonant sweep across the aspect morphs, rising into an atmospheric shimmer on 3D tilt.',
    swatches: [
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Grid Tint', hex: '#3B88F0' },
      { name: 'Sunset Gold', hex: '#E4A85B' },
      { name: 'Deep Ocean', hex: '#1B2D45' },
    ],
  },
  {
    id: 'sky-act-6',
    number: '06',
    title: 'Bento Pt. 2: Type Scale, SHIFT vs PUSH & Social',
    start: 24.05,
    end: 29.95,
    summary:
      'Returns to the Elastic Bento-Wall showcasing DISPLAY 0–4 scale hierarchy, Skyscanner Relative & Larken pairing, city offset list, and live animated SHIFT (overlapping layers) vs PUSH (edge-to-edge) wireframes, flowing into 3 synced TOKYO iPhones and 3 square Instagram cards.',
    cameraSpec: 'Elastic Bento-Wall horizontal travel → 3-phone synchronized fan → 3-up square social grid.',
    easingSpec: 'Staggered 70ms cascade on DISPLAY 0–4 waterfall; contrasting SHIFT vs PUSH motion loops.',
    shapeSpec: 'Dual-font specimen tiles + animated phone wireframes + 3 iPhone mockups + IG card frames.',
    audioSpec: 'Crisp double-time percussion groove accenting SHIFT/PUSH beats and social card snaps.',
    swatches: [
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Charcoal Card', hex: '#161616' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Warm Cream', hex: '#F6F3EC' },
    ],
  },
  {
    id: 'sky-act-7',
    number: '07',
    title: 'Speech Bubbles & Z-Space Location Pins',
    start: 29.95,
    end: 36.85,
    summary:
      'Playful rounded speech bubbles ("Bonjour", "Direct flights from £39", bell icon, "\'Crocodiles not included") spring onto white alongside a Reykjavik split tile, then hard-cut to black where a pulsing Location pin pulls far back in 3D Z-space surrounded by Madrid, Hong Kong, Vancouver & Sweden before landing on Twilight Tokyo.',
    cameraSpec: 'White editorial split-push → exponential Z-pull through floating spatial city markers → Tokyo card.',
    easingSpec: 'Overshoot-free Emphasised pop-ins on speech bubbles + smooth exponential Z-depth camera pull-back.',
    shapeSpec: 'Rounded vector chat bubbles with corner tails + teardrop map pins + twilight Tokyo Tower plate.',
    audioSpec: 'Playful vocal-style synth pops on bubbles → cavernous spatial chime & sub-drop in Z-space.',
    swatches: [
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Deep Navy', hex: '#05203C' },
      { name: 'Dark Sky', hex: '#000000' },
      { name: 'Tokyo Dusk', hex: '#D97B6C' },
    ],
  },
  {
    id: 'sky-act-8',
    number: '08',
    title: 'Color-Bordered Framing & Airport Concourse',
    start: 36.85,
    end: 43.45,
    summary:
      'A misty Peruvian mountain stairway snaps inside a bold Sky Blue frame ("Peru / EXPLORER"), then pulls back into a sunlit glass-and-steel airport concourse where a massive suspended screen PUSH-carousels across Coral Flame ("ADVENTURE AWAITS") and Crisp White ("WHEN IN ROME").',
    cameraSpec: 'Full-bleed reveal → architectural concourse pull-back → horizontal PUSH screen carousel → mobile flick.',
    easingSpec: 'Emphasised Easing on border snap-in and concourse billboard sliding handoffs.',
    shapeSpec: 'Thick structural color borders (Sky Blue, Coral Flame, White) + perspective concourse trusses.',
    audioSpec: 'Driving melodic bassline + crisp snare backbeat propelling the concourse billboard switches.',
    swatches: [
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Coral Flame', hex: '#F36F5C' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Andes Mist', hex: '#687C82' },
    ],
  },
  {
    id: 'sky-act-9',
    number: '09',
    title: 'Co-Brand Blueprint & Creator Masonry',
    start: 43.45,
    end: 47.0,
    summary:
      'Ultra-clean hairline construction crosshairs draw across pure black to lock "Skyscanner | Exceptional ALIEN" with surgical alignment, cutting to a handheld "CITY GUIDES" phone that zooms out rapidly into a moving 3×3 masonry wall of travel creators and destinations.',
    cameraSpec: 'Static surgical grid lock → rapid zoom-out (1.85× → 0.68×) into counter-scrolling 3×3 masonry.',
    easingSpec: 'Crisp hairline Trim Paths reveal + Emphasised zoom-out revealing multi-column parallax.',
    shapeSpec: '1px architectural alignment grid + center phone bezel + 9-tile creator masonry collage.',
    audioSpec: 'Clean precision click on crosshairs → lush full-spectrum chord swell on masonry reveal.',
    swatches: [
      { name: 'Dark Sky', hex: '#000000' },
      { name: 'Hairline White', hex: '#3E424A' },
      { name: 'Paper Light', hex: '#E6E4DF' },
      { name: 'Sky Blue', hex: '#0962DD' },
    ],
  },
  {
    id: 'sky-act-10',
    number: '10',
    title: 'Scalable MOGRT Toolkit & Subway Totem',
    start: 47.0,
    end: 52.8,
    summary:
      'Editorial narrative ("A scalable / consistent system / and toolkit.") unfolds alongside a live MOGRT inspector with Vivid Violet parameter pills and color chips, launches a synchronized 5-aspect ribbon (16:9 / 1:1 / 9:16 / 4:5), and lands on a moody subway platform EXPLORE totem as a train blurs past.',
    cameraSpec: 'Modular UI panel expansion → rapid horizontal multi-aspect ribbon glide → subtle subway push-in.',
    easingSpec: 'Staggered violet pill slide-ins + linear high-speed motion-blurred subway train pass.',
    shapeSpec: 'Vivid Violet MOGRT pill UI + 5-aspect synchronized ribbon + backlit steel station lightbox.',
    audioSpec: 'Tactile UI toggle clicks + filtered rushing train whoosh panning across the stereo field.',
    swatches: [
      { name: 'Vivid Violet', hex: '#8937B4' },
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Dark Sky', hex: '#000000' },
      { name: 'Subway Steel', hex: '#4B5059' },
    ],
  },
  {
    id: 'sky-act-11',
    number: '11',
    title: 'Data Bento, Easing Callback & Logo Grid',
    start: 52.8,
    end: 57.1,
    summary:
      'Elastic Bento callback pairs a live Barcelona $910 flight-price phone UI with a clean price card and animated Emphasised Easing graph, then expands into a 3-pane Logo Construction Grid pairing sunburst ray geometry, a lush waterfall vista, and a commanding Sky Blue lockup.',
    cameraSpec: 'Bento split-screen transition expanding smoothly into the 3-pane sunburst construction layout.',
    easingSpec: 'Emphasised Easing on every panel expansion + live velocity dot tracing the bezier curve.',
    shapeSpec: 'Flight price card UI + 9-ray geometric construction grid + waterfall & Sky Blue lockup.',
    audioSpec: 'Uplifting harmonic turnaround building final emotional momentum toward the bookend.',
    swatches: [
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Waterfall Moss', hex: '#2D6B43' },
      { name: 'Blueprint Ink', hex: '#C6D9F5' },
    ],
  },
  {
    id: 'sky-act-12',
    number: '12',
    title: 'Concrete Subway Bookend & Sky Blue Finale',
    start: 57.1,
    end: 61.033,
    summary:
      'A symmetrical concrete subway corridor frames the exact opening black-sand shoreline inside a wide backlit billboard reading "JOURNEY BEGINS" — closing the visual narrative circle before cutting cleanly to pure Sky Blue with the centered white Skyscanner sunburst mark.',
    cameraSpec: 'Gentle dolly push-in along architectural subway corridor → static centered Sky Blue resolve.',
    easingSpec: 'Smooth linear architectural push-in + gentle Emphasised ease-out settle on the final mark.',
    shapeSpec: 'Perspective concrete subway corridor + recessed black-bezel LED wall + centered brand lockup.',
    audioSpec: 'Final warm tonic chord drop at 58.65s decaying cleanly into airy silence by 61.03s.',
    swatches: [
      { name: 'Sky Blue', hex: '#0962DD' },
      { name: 'Concrete Wall', hex: '#B9B7B2' },
      { name: 'Tactile Yellow', hex: '#D8B44B' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
];

export function getActiveSkyAct(t: number): ActDefinition {
  const modT = ((t % SKY_DURATION) + SKY_DURATION) % SKY_DURATION;
  for (let i = SKY_ACTS.length - 1; i >= 0; i--) {
    if (modT >= SKY_ACTS[i].start) {
      return SKY_ACTS[i];
    }
  }
  return SKY_ACTS[0];
}
