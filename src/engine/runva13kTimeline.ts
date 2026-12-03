import { ActDefinition } from './timeline';

export const RUNVA13K_DURATION = 27.6; // 1656 frames @ 60fps
export const RUNVA13K_TOTAL_FRAMES = 1656;
export const RUNVA13K_HERO_START = 7.45;
export const RUNVA13K_CYCLE_START = 11.2;
export const RUNVA13K_LOGO_START = 18.6;
export const RUNVA13K_MORPH_START = 23.6;
export const RUNVA13K_ENDCARD_START = 24.18;

export const RUNVA13K_DEFAULT_ASSETS = {
  heroWinch: '/assets/aistudio/runva-winch_c3ae4d57.png',
  hook: '/assets/aistudio/13000-lbs-runva-adventure-winch-with-synthetic-rope_1___2__63b09fac.png',
  fairlead: '/assets/aistudio/c278a9f2-9179-4b39-8471-e1d09b44ad41_50a9795d.png',
  controlBox: '/assets/aistudio/13000-lbs-runva-adventure-winch-with-synthetic-rope_1__8e7babfa.png',
  clutch: '/assets/aistudio/13000-lbs-runva-adventure-winch-with-synthetic-rope_1___1__b2b02945.png',
} as const;

export type Runva13kSlotIndex = 0 | 1 | 2 | 3 | 4;

export type Runva13kCustomPhotos = [
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null,
];

export type Runva13kPhotoUrls = [
  string | null,
  string | null,
  string | null,
  string | null,
  string | null,
];

export interface Runva13kIncludedItem {
  index: number;
  slotIndex: Runva13kSlotIndex;
  code: string;
  title: string;
  subtitle: string;
  specLine: string;
  start: number;
  end: number;
  bgHex: string;
  bgRgb: [number, number, number];
  isDark: boolean;
  accentHex: string;
  framedMacro?: boolean;
}

// All 4 "What's Included" cards use cohesive bright matte gallery backgrounds
export const RUNVA13K_INCLUDED_ITEMS: Runva13kIncludedItem[] = [
  {
    index: 0,
    slotIndex: 1,
    code: '01 / 04',
    title: 'BILLET HOOK',
    subtitle: '16,000 LB RATED',
    specLine: 'Anodized Forged Alloy · Stainless Latch',
    start: 11.2,
    end: 13.05,
    bgHex: '#EFECE6',
    bgRgb: [239, 236, 230],
    isDark: false,
    accentHex: '#C8102E',
  },
  {
    index: 1,
    slotIndex: 2,
    code: '02 / 04',
    title: 'HAWSE FAIRLEAD',
    subtitle: 'CNC ALUMINIUM',
    specLine: 'Satin-Black Finish · Synthetic Rope Radius',
    start: 13.05,
    end: 14.9,
    bgHex: '#D8DBE0',
    bgRgb: [216, 219, 224],
    isDark: false,
    accentHex: '#18181B',
  },
  {
    index: 2,
    slotIndex: 3,
    code: '03 / 04',
    title: 'IP67 CONTROL BOX',
    subtitle: 'WATERPROOF 12V',
    specLine: 'Sealed Solenoid Housing · Heavy-Duty Leads',
    start: 14.9,
    end: 16.75,
    bgHex: '#EFECE6',
    bgRgb: [239, 236, 230],
    isDark: false,
    accentHex: '#C8102E',
  },
  {
    index: 3,
    slotIndex: 4,
    code: '04 / 04',
    title: 'FREE-SPOOL CLUTCH',
    subtitle: 'MACHINED CHROME',
    specLine: 'Ergonomic Heavy-Duty Lever',
    start: 16.75,
    end: 18.6,
    bgHex: '#D8DBE0',
    bgRgb: [216, 219, 224],
    isDark: false,
    accentHex: '#18181B',
    framedMacro: true,
  },
];

export interface Runva13kLayerFlags {
  outerBloom: boolean;
  coreRim: boolean;
  cameraMotion: boolean;
  typingSpark: boolean;
  uiChrome: boolean;
  wireframeCursor: boolean;
  splitTransitions: boolean;
  studioShadows: boolean;
}

export const DEFAULT_RUNVA13K_LAYERS: Runva13kLayerFlags = {
  outerBloom: true,
  coreRim: true,
  cameraMotion: true,
  typingSpark: true,
  uiChrome: true,
  wireframeCursor: true,
  splitTransitions: true,
  studioShadows: true,
};

export interface Runva13kCustomCopy {
  introPhrase: string;
  promptPhrase: string;
  heroTitle: string;
  heroSubline: string;
  priceText: string;
  ctaUrl: string;
  contactPhone: string;
  footerLine: string;
}

export const DEFAULT_RUNVA13K_COPY: Runva13kCustomCopy = {
  introPhrase: 'Looking for a Winch?',
  promptPhrase: '13000lbs?',
  heroTitle: '13,000 LBS',
  heroSubline: '5,897 KG  ·  IP67',
  priceText: 'R15,995',
  ctaUrl: 'WINCH-IN.CO.ZA',
  contactPhone: '+27 82 375 6051',
  footerLine: '4 COMBRINCK ST  ·  ALRODE, ALBERTON',
};

export const RUNVA13K_ACTS: ActDefinition[] = [
  {
    id: 'r13k-act-1',
    number: '01',
    title: 'Reticle Prism Ignition',
    start: 0.0,
    end: 1.55,
    summary:
      'A machined octagonal recovery reticle swells exponentially on pure black, flashes through the full chromatic prism (Crimson → Magenta → Cobalt → Cyan → Emerald), and arcs up-left into a crisp resting outline.',
    cameraSpec: 'Static locked 1.00× studio frame isolating the prism trajectory.',
    easingSpec: 'easeInExpo anticipation surge (0.00–0.62s) into easeOutCubic quadratic arc flight (0.62–1.12s).',
    shapeSpec: 'Chamfered octagonal recovery ring with cardinal precision ticks and additive bloom.',
    audioSpec: 'Low sine riser + crystalline flash chime at 0.62s.',
    swatches: [
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Runva Crimson', hex: '#FF1230' },
      { name: 'Cobalt Arc', hex: '#1E6BFF' },
      { name: 'Emerald Pin', hex: '#26F05C' },
    ],
  },
  {
    id: 'r13k-act-2',
    number: '02',
    title: '"Looking for a Winch?" + Search Pill',
    start: 1.05,
    end: 4.16,
    summary:
      'A blinking caret on the indigo baseline ignites a dual-tone crimson-to-cyan plasma horizon as "Looking for a Winch?" types out in mobile-first scale under a 2.5D Dutch roll (-4.3° → +5.4° → 0°), snapping open the orbiting neon search pill.',
    cameraSpec: '2.5D Dutch roll -4.3° with 1.13× push-in, swinging through +5.4° on pill ignition.',
    easingSpec: 'easeInOutCubic camera tilt + easeOutBack elastic pill spring.',
    shapeSpec: '1.6px plasma horizon beam + 92×46px stadium pill with search lens icon.',
    audioSpec: 'Crystalline typing micro-clicks + dual-harmonic glass pill ignition chime at 2.55s.',
    swatches: [
      { name: 'Crimson Trail', hex: '#FF2438' },
      { name: 'Plasma Blue', hex: '#1D5BFF' },
      { name: 'Ice Spark', hex: '#60EFFF' },
      { name: 'Jet Core', hex: '#040407' },
    ],
  },
  {
    id: 'r13k-act-3',
    number: '03',
    title: 'Search Bar: "13000lbs?" & Send Launch',
    start: 4.15,
    end: 7.45,
    summary:
      'Macro corner sweep pulls smoothly back on a full-frame pure black backdrop into a sleek stadium search bar with 4-pass iridescent aura. "13000lbs?" types beside the search icon before the wireframe cursor glides to Send (↑) and clicks at 7.18s.',
    cameraSpec: '2.28× → 1.00× easeOutQuart cinema pull-back anchored on the rounded top-left corner.',
    easingSpec: 'easeOutQuart pull-back + continuous 0.56 rad/s rotating spectral conic aura.',
    shapeSpec: '612×114px stadium search bar (r = 56px) on pure #000000 black with search lens & Send (↑).',
    audioSpec: 'Filtered stereo whoosh riser + major-9th shimmer pad + tactile Send click pop at 7.18s.',
    swatches: [
      { name: 'Pure Black', hex: '#000000' },
      { name: 'Cobalt Cloud', hex: '#1D4ED8' },
      { name: 'Aqua Cyan', hex: '#38BDF8' },
      { name: 'Lemon Gold', hex: '#FDE047' },
    ],
  },
  {
    id: 'r13k-act-4',
    number: '04',
    title: 'Hero Reveal: Runva Adventure 13,000LBS',
    start: 7.45,
    end: 11.2,
    summary:
      'A crisp horizontal center-slit splits the black search bar open onto a warm architectural chalk studio stage (#F4F3EF). Bold mobile-sized typography frames the real Runva Adventure 13,000LBS synthetic-rope winch cutout.',
    cameraSpec: 'Horizontal center-slit split (0.44s) followed by whisper-smooth 1.00× → 1.055× cinema push-in.',
    easingSpec: 'easeInOutCubic center split + 88% speed-graph landing curve on the hero winch cutout.',
    shapeSpec: '1174×538 real transparent PNG + multi-layer elliptical floor shadow + clean bold spec lockup.',
    audioSpec: 'Punchy studio split impact + warm low-end sub thump on winch touchdown.',
    swatches: [
      { name: 'Studio Chalk', hex: '#F4F3EF' },
      { name: 'Obsidian Ink', hex: '#0B0B0E' },
      { name: 'Runva Red', hex: '#C8102E' },
      { name: 'Steel Muted', hex: '#52525B' },
    ],
  },
  {
    id: 'r13k-act-5',
    number: '05',
    title: "What's Included — 4-Part Light Studio Cycle",
    start: 11.2,
    end: 18.6,
    summary:
      'Seamless Emphasised-Easing carousel cycling through all 4 real cutout components on cohesive bright matte gallery backdrops: Billet Hook (#EFECE6), Hawse Fairlead (#D8DBE0), IP67 Control Box (#EFECE6), and Free-Spool Clutch (#D8DBE0).',
    cameraSpec: 'Horizontal Emphasised-Easing conveyor glide (0.50s) + subtle 1.00× → 1.045× breathing hold per item.',
    easingSpec: 'Exact cubic-bezier(0.38, 0.00, 0.04, 1.00) product glide + 0.44s linear matte backdrop crossfades.',
    shapeSpec: '4 real transparent PNGs, grounded studio shadows, clean light loupe card & 4-dot swatch rail.',
    audioSpec: '4 crisp metallic crystalline chime transitions synced to each component arrival.',
    swatches: [
      { name: 'Warm Chalk', hex: '#EFECE6' },
      { name: 'Studio Stone', hex: '#D8DBE0' },
      { name: 'Runva Red', hex: '#C8102E' },
      { name: 'Obsidian Ink', hex: '#18181B' },
    ],
  },
  {
    id: 'r13k-act-6',
    number: '06',
    title: 'Runva Kinetic Logo Reveal (WEAVE + ARDV)',
    start: 18.6,
    end: 23.6,
    summary:
      '1-frame bright flash cuts directly into the Runva kinetic logo reveal: -25° shrinking tile, diagonal plunge, double polarity-invert strobes slamming in the stencil-notched R monogram, laser strike, and 7-band per-glyph slice-glitch assembling "Runva" + ARDV center-out subline.',
    cameraSpec: 'Frame-locked 2-frame invert cuts with subtle background watermark parallax & 1px wireframe trails.',
    easingSpec: 'Ease-Out Expo tile shrink → Ease-In Expo laser strike → 24fps stepped slice-glitch assembly.',
    shapeSpec: 'Real 3006×708 Runva PNG split into R·u·n·v·a glyphs with auto-extracted alpha-edge wireframes.',
    audioSpec: 'Sub-booms, diagonal air whooshes, crunchy glitch slices, and resonant harmonic lock chord.',
    swatches: [
      { name: 'Petrol Obsidian', hex: '#0C161A' },
      { name: 'WEAVE Ice Steel', hex: '#D4EDF8' },
      { name: 'Accent Vector', hex: '#9FD4EC' },
    ],
  },
  {
    id: 'r13k-act-7',
    number: '07',
    title: 'WEAVE Collapse & Center-Out Blade Reveal',
    start: 23.6,
    end: 24.66,
    summary:
      'Runva executes its signature 7-band horizontal slice-glitch collapse into the centered R monogram and punches rapidly toward camera into a crisp bright flash—triggering 7 symmetrical center-out AutoStore/ARDV architectural blades with Winch-In yellow leading edges that unveil the flat light stage.',
    cameraSpec: 'Aggressive 5.4× R camera rush colliding cleanly into a symmetrical 7-column center-out wipe.',
    easingSpec: 'WEAVE reverse slice collapse (0.30s) → Ease-In Expo R rush (0.28s) → Emphasised-Easing 7-blade fan-out (0.48s).',
    shapeSpec: 'Collapsing 7-band Runva strips → zooming R monogram → 7 symmetrical #F4F3EF chalk blades with 2px #F5E600 seams.',
    audioSpec: 'Reverse glitch crunch → rising zoom air → crisp polarity snap & expanding studio chord.',
    swatches: [
      { name: 'Petrol Obsidian', hex: '#0C161A' },
      { name: 'Flat Chalk BG', hex: '#F4F3EF' },
      { name: 'Winch-In Yellow', hex: '#F5E600' },
    ],
  },
  {
    id: 'r13k-act-8',
    number: '08',
    title: '"Available At" Winch-In Light Endcard & Contact',
    start: 24.18,
    end: 27.6,
    summary:
      'Unveiled cleanly by the center-out chalk blades on a pure flat matte light canvas (#F4F3EF, zero radial gradients): "AVAILABLE AT" eyebrow, official Winch-In steel badge with metallic sheen sweep, R15,995 pricing, expanding WINCH-IN.CO.ZA CTA pill, and Alrode contact details.',
    cameraSpec: 'Clean static flat architectural gallery lockup emerging symmetrically from center outward.',
    easingSpec: 'Overflow-clipped typography slide-up + Oxygo circle-to-pill CTA expansion.',
    shapeSpec: 'Official Winch-In steel badge PNG + jet-black/yellow CTA pill + phone & Alrode address lockup.',
    audioSpec: 'Warm bright architectural lockup chord settling smoothly to loop seam.',
    swatches: [
      { name: 'Flat Chalk BG', hex: '#F4F3EF' },
      { name: 'Obsidian Ink', hex: '#0B0B0E' },
      { name: 'Winch-In Yellow', hex: '#F5E600' },
      { name: 'Runva Crimson', hex: '#C8102E' },
    ],
  },
];

export function getActiveRunva13kAct(t: number): ActDefinition {
  const modT = ((t % RUNVA13K_DURATION) + RUNVA13K_DURATION) % RUNVA13K_DURATION;
  if (modT < 1.35) return RUNVA13K_ACTS[0];
  if (modT < 4.15) return RUNVA13K_ACTS[1];
  if (modT < RUNVA13K_HERO_START) return RUNVA13K_ACTS[2];
  if (modT < RUNVA13K_CYCLE_START) return RUNVA13K_ACTS[3];
  if (modT < RUNVA13K_LOGO_START) return RUNVA13K_ACTS[4];
  if (modT < RUNVA13K_MORPH_START) return RUNVA13K_ACTS[5];
  if (modT < 24.66) return RUNVA13K_ACTS[6];
  return RUNVA13K_ACTS[7];
}
