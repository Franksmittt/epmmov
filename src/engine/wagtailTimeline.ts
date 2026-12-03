import { ActDefinition, TARGET_FPS } from './timeline';

export const WAGTAIL_DURATION = 49.08;
export const WAGTAIL_TOTAL_FRAMES = Math.round(WAGTAIL_DURATION * TARGET_FPS); // 2945 frames @ 60fps

export const WAGTAIL_COLORS = {
  red: '#F91908',
  obsidian: '#00050B',
  white: '#FAFAFA',
  pureWhite: '#FFFFFF',
  mutedGray: '#9CA3AF',
} as const;

export interface WagtailLayerFlags {
  editorialPlates: boolean;
  polarityWipes: boolean;
  marqueeRibbons: boolean;
  concentricTunnel: boolean;
  multiscreenGrids: boolean;
  knockoutType: boolean;
  centerSlitSplits: boolean;
  filmGrain: boolean;
}

export const DEFAULT_WAGTAIL_LAYERS: WagtailLayerFlags = {
  editorialPlates: true,
  polarityWipes: true,
  marqueeRibbons: true,
  concentricTunnel: true,
  multiscreenGrids: true,
  knockoutType: true,
  centerSlitSplits: true,
  filmGrain: true,
};

export interface WagtailCustomCopy {
  dateLabel: string;
  mainTitle: string;
  badgeText: string;
  yearTag: string;
  marqueeWord: string;
  moodWord: string;
  gridWord: string;
  hashtagWord: string;
  inspirationSub: string;
  createWord: string;
  flashWord: string;
  typographyWord: string;
  dynamicWord: string;
  showreelWord: string;
  modernWord: string;
  modernSub: string;
  designWord: string;
  premiumWord: string;
  bestWord: string;
  creditTop: string;
  creditFirst: string;
  creditLast: string;
  creditUrl: string;
  ctaWord: string;
  endBrand: string;
  accentHex: string;
}

export type WagtailPresetId = 'wagtail' | 'boesman';

export const DEFAULT_WAGTAIL_COPY: WagtailCustomCopy = {
  dateLabel: 'MARCH 2022',
  mainTitle: 'WAGTAIL',
  badgeText: 'NEW OPENER',
  yearTag: '2022',
  marqueeWord: 'AWESOME',
  moodWord: 'MOOD.',
  gridWord: 'MULTISCREEN',
  hashtagWord: '#INSPIRATION',
  inspirationSub: 'COME TOGETHER WITH THE MAKERS,\nCREATORS, AND VISIONARIES.',
  createWord: 'CREATE',
  flashWord: 'NEW',
  typographyWord: 'TYPOGRAPHY',
  dynamicWord: 'DYNAMIC',
  showreelWord: 'SHOWREEL',
  modernWord: 'MODERN',
  modernSub: 'ONLY ON ENVATO',
  designWord: 'DESIGN',
  premiumWord: 'PREMIUM QUALITY',
  bestWord: 'BEST',
  creditTop: 'MUSIC BY',
  creditFirst: 'MIKE',
  creditLast: 'GREEN',
  creditUrl: 'WWW.ENVATO.COM',
  ctaWord: 'FOLLOW US',
  endBrand: 'envato',
  accentHex: '#F91908',
};

export const BOESMAN_WAGTAIL_COPY: WagtailCustomCopy = {
  dateLabel: 'TOYOTA LC79',
  mainTitle: 'BOESMAN',
  badgeText: 'FULL HOUSE BUILD',
  yearTag: 'LC79',
  marqueeWord: 'ONCA BUMPER',
  moodWord: 'HELLA',
  gridWord: 'FUEL MAGS',
  hashtagWord: '#LANDCRUISER',
  inspirationSub: 'ONCA ARMOUR · HELLA LIGHTS\nFUEL MAGS · MAXXIS RAZR.',
  createWord: 'MAXXIS RAZR',
  flashWord: '4X4',
  typographyWord: 'ONCA RACK',
  dynamicWord: 'AOR STORAGE',
  showreelWord: 'ONCA REAR',
  modernWord: 'LIFTED',
  modernSub: '35" MAXXIS · FUEL MAGS',
  designWord: 'ARMOUR',
  premiumWord: 'STORAGE BOXES',
  bestWord: 'V8',
  creditTop: 'BUILT BY',
  creditFirst: 'ABSOLUTE',
  creditLast: 'OFFROAD',
  creditUrl: 'ABSOLUTEOFFROAD.CO.ZA',
  ctaWord: 'FULL HOUSE',
  endBrand: 'absolute offroad',
  accentHex: '#F91908',
};

export const WAGTAIL_ACTS: ActDefinition[] = [
  {
    id: 'wt-act-1',
    number: '01',
    title: 'WAGTAIL Title & Polarity Matte Sweep',
    start: 0.0,
    end: 2.12,
    summary:
      'Opens on looking-up skyscraper canyon as WAGTAIL and MARCH 2022 rise per-character from invisible baselines over a #F91908 NEW OPENER bar, before a crisp #FAFAFA matte sweeps left-to-right inverting all typography to cool obsidian #00050B.',
    cameraSpec: '1.00× → 1.07× vertical architectural drift + rapid left/upward exit push at 1.92–2.12s',
    easingSpec: 'Per-glyph Expo-Out baseline rise (38ms stagger) + Cubic-In-Out matte polarity sweep (0.65–1.02s)',
    shapeSpec: 'Full-frame polarity clip split + #F91908 centered pill-free editorial bar (360×68px)',
    audioSpec: 'Opening chord bloom + crisp matte sweep whoosh (0.68s) + dark transition punch (2.05s)',
    swatches: [
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
    ],
  },
  {
    id: 'wt-act-2',
    number: '02',
    title: '2022 Portrait, AWESOME Marquee & MOOD Tunnel',
    start: 2.12,
    end: 7.58,
    summary:
      'Square blazer portrait snaps onto #00050B flanked by twin 2022 counters, then expands into counter-scrolling AWESOME ribbons, a 3-tile horizontal photo rail with 1px hollow AWESOME outline, a full-bleed MOOD. snap, and a 6-layer concentric optical tunnel zoom-out.',
    cameraSpec: 'Square zoom-in → 3-panel conveyor glide → vertical full-bleed snap (5.18s) → 6× nested echo zoom-out (6.35–7.45s)',
    easingSpec: 'Expo-Out portrait scale + constant-velocity opposing marquee bands + stepped 75ms concentric frame echoes',
    shapeSpec: '380×380 center square + opposing solid/outlined 128px type rails + 6 nested aspect-locked tunnel rectangles',
    audioSpec: 'Beat drop kicks in at 5.38s (112 BPM future-bass groove) synced to MOOD. snap & stepped echo tail',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#00050B' },
      { name: 'Crisp White', hex: '#FFFFFF' },
      { name: 'Tangerine Accent', hex: '#F97316' },
    ],
  },
  {
    id: 'wt-act-3',
    number: '03',
    title: '3×2 MULTISCREEN Pull-Back & Red Expansion',
    start: 7.58,
    end: 12.32,
    summary:
      'Full-bleed bridge shadow shot zooms smoothly backward into a live 3×2 6-panel sliding grid, interrupted by a #F91908 center ribbon carrying white MULTISCREEN that expands to 100% red before a #FAFAFA white matte sweeps downward inverting the headline to obsidian.',
    cameraSpec: 'Full-frame bridge → 0.33× smooth multiscreen pull-out (8.35–9.05s) + horizontal rail shift across rows',
    easingSpec: 'Quart-In-Out camera zoom-out + Expo-Out ribbon expansion (9.80–10.25s) + vertical polarity inversion (11.20–11.68s)',
    shapeSpec: '3×2 edge-to-edge editorial matrix + expanding #F91908 band (34% → 100% height) + top-down white curtain',
    audioSpec: 'Grid pull-out whoosh (8.40s) + vermilion band slam (9.82s) + bright polarity shimmer (11.25s)',
    swatches: [
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
    ],
  },
  {
    id: 'wt-act-4',
    number: '04',
    title: '#INSPIRATION Split, CREATE Frame & NEW Slam',
    start: 12.32,
    end: 17.78,
    summary:
      'Split-screen macro wire-glasses portrait over obsidian #INSPIRATION lower third with date & manifesto copy, punching back into a centered letterbox spanned by oversized CREATE, then hard-cutting to a scaling black NEW box on white and a colossal full-red NEW slam.',
    cameraSpec: '62/38 horizontal split → full portrait expand → 0.62× letterbox pull-back (15.10s) → 2× hard smash cuts',
    easingSpec: 'Per-letter baseline rise on #INSPIRATION & CREATE + linear creeping zoom on NEW box (16.38–17.18s)',
    shapeSpec: '760×430 centered editorial matte + 480×220 obsidian NEW plaque + full-bleed #F91908 poster slam',
    audioSpec: 'Sub-bass hit on CREATE (15.25s) + dual percussion smash cuts on black NEW (16.38s) & red NEW (17.20s)',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#00050B' },
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Vermilion Red', hex: '#F91908' },
    ],
  },
  {
    id: 'wt-act-5',
    number: '05',
    title: 'Center-Slit TYPOGRAPHY, 4-Col Strip & DYNAMIC',
    start: 17.78,
    end: 24.18,
    summary:
      'Colossal red NEW splits open from dead center (y=50%) revealing a dancer, TYPOGRAPHY, and top/bottom #INSPIRATION white ticker strips, sliding into a 4-column portrait gallery, then a 3-column vertical hollow DYNA/MIC conveyor, finishing with an expanding red DYNAMIC plaque.',
    cameraSpec: 'Center-out horizontal split-reveal → 4-col lateral carousel → 3-col vertical scroll → full-bleed dark suit lock',
    easingSpec: 'Quart-In-Out center slit (17.78–18.22s) + smooth lateral conveyor + horizontal center-out red bar expand (22.55–23.05s)',
    shapeSpec: 'Dual 34px white ticker bars + 4×320px portrait slices + 1px hollow stacked DYNA/MIC outlines + 580×156 red badge',
    audioSpec: 'Zipper slit sweep (17.80s) + rhythmic 4-column ticks + vermilion DYNAMIC bar impact (22.65s)',
    swatches: [
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
    ],
  },
  {
    id: 'wt-act-6',
    number: '06',
    title: 'SHOWREEL Canal, #HASHTAG Strip & Skyscraper Rush',
    start: 24.18,
    end: 30.38,
    summary:
      'Canal BMX cyclist sweeps full-bleed beneath rising white SHOWREEL typography, pushing into an obsidian cinema frame with 4 corner #HASHTAG anchors framing a 5-photo horizontal filmstrip that glides smoothly into a zooming full-bleed urban skyscraper canyon.',
    cameraSpec: 'Full-bleed lateral wipe → obsidian letterbox filmstrip glide (26.35–28.85s) → full-screen skyscraper scale-up',
    easingSpec: 'Expo-Out horizontal push + velvety Ease-In-Out continuous strip velocity + Expo-Out full-frame expand',
    shapeSpec: '44%-height continuous horizontal filmstrip (5 square editorial frames) + 4 symmetric corner #HASHTAG micro-tags',
    audioSpec: 'Canal wipe whoosh (24.20s) + filmstrip mechanical clicks + skyscraper upward swell (28.95s)',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#00050B' },
      { name: 'Crisp White', hex: '#FFFFFF' },
      { name: 'Urban Slate', hex: '#334155' },
    ],
  },
  {
    id: 'wt-act-7',
    number: '07',
    title: 'MODERN Photo-Knockout, 3×3 Masonry & DESIGN',
    start: 30.38,
    end: 35.55,
    summary:
      'Pure #FAFAFA white canvas reveals MODERN filled with the live cobalt-suit fashion photograph via canvas destination-in knockout masking; the photo wipes upward flipping MODERN + ONLY ON ENVATO to crisp white, zooms out into a 3×3 9-tile masonry grid, and dives into the balcony sunset DESIGN shot.',
    cameraSpec: 'White wipe up → photo curtain reveal → 0.33× 3×3 masonry zoom-out (32.35–33.65s) → bottom-right tile dive (33.75–34.25s)',
    easingSpec: 'Per-letter knockout rise (30.45–30.92s) + seamless vertical curtain flip + Quart-In-Out 3×3 matrix camera',
    shapeSpec: 'Offscreen live-photo text mask + 3×3 edge-to-edge 9-tile photo wall + centered DESIGN typographic lockup',
    audioSpec: 'Knockout chime + fashion reveal drop (30.95s) + 3×3 grid pullback whoosh (32.40s) + balcony dive (33.85s)',
    swatches: [
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Cobalt Suit', hex: '#1D4ED8' },
      { name: 'Sunset Amber', hex: '#D97706' },
    ],
  },
  {
    id: 'wt-act-8',
    number: '08',
    title: 'PREMIUM/BEST Stack, MIKE GREEN, FOLLOW US & Split Outro',
    start: 35.55,
    end: 49.08,
    summary:
      'White 3-tier vertical wide-banner stack cycles PREMIUM QUALITY and BEST, slams to red MUSIC BY, collapses into square MIKE | portrait | GREEN on white then obsidian dark, whips through 3 fast outdoor vistas, expands red FOLLOW US, and splits from dead center to unveil the obsidian brand endcard.',
    cameraSpec: 'Vertical 3-strip carousel → square portrait split → 3× whip-pan vistas (42.85–44.20s) → center-out slit outro (45.10–45.75s)',
    easingSpec: 'Expo-Out horizontal ribbon wipe + symmetrical split push + sharp center-slit reveal into calm 3.3s brand hold',
    shapeSpec: '1060×260 wide cinema strips + 370×420 square portrait + #F91908 FOLLOW US banner splitting vertically from y=50%',
    audioSpec: 'Music credit red slam (39.38s) + 3 fast whip pans (42.9/43.45/43.85s) + center-slit finale chord & fade-out (45.20s)',
    swatches: [
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
      { name: 'Gallery White', hex: '#FAFAFA' },
    ],
  },
];

export function getActiveWagtailAct(time: number): ActDefinition {
  const t = ((time % WAGTAIL_DURATION) + WAGTAIL_DURATION) % WAGTAIL_DURATION;
  return (
    WAGTAIL_ACTS.find((a) => t >= a.start && t < a.end) ??
    WAGTAIL_ACTS[WAGTAIL_ACTS.length - 1]
  );
}

export const BOESMAN_WAGTAIL_ACTS: ActDefinition[] = [
  {
    id: 'bw-act-1',
    number: '01',
    title: 'BOESMAN Title & Polarity Matte Sweep',
    start: 0.0,
    end: 2.12,
    summary:
      'Opens on the dead-centre front hero shot (#05) as TOYOTA LC79 and BOESMAN rise per-character above a vermilion FULL HOUSE BUILD bar, before a crisp #FAFAFA white matte sweeps left-to-right inverting typography to midnight obsidian #00050B.',
    cameraSpec: '1.00× → 1.07× symmetrical front push-in + rapid left exit push at 1.88–2.12s',
    easingSpec: 'Per-glyph Expo-Out baseline rise (35ms stagger) + Quart-In-Out polarity sweep (0.64–1.00s)',
    shapeSpec: 'Full-frame polarity clip split + #F91908 editorial bar (448×86px)',
    audioSpec: 'Original reference soundtrack synced to matte sweep (0.68s) & dark cut (2.08s)',
    swatches: [
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
    ],
  },
  {
    id: 'bw-act-2',
    number: '02',
    title: 'ONCA Front Bumper Marquee & HELLA Spotlights Tunnel',
    start: 2.12,
    end: 7.58,
    summary:
      'Centered ground-level LC79 front 3/4 (#14) flanked by twin LC79 tags expands into opposing ONCA BUMPER marquee rails across 4 bumper angles (#05, #14, #12, #34), snapping into a full-bleed HELLA spotlights close-up (#12) and a 6-shell concentric optical tunnel zoom-out.',
    cameraSpec: 'Square scale-in → 4-panel bumper rail glide → full-bleed HELLA drop (5.34s) → 6× nested tunnel zoom-out',
    easingSpec: 'Expo-Out portrait reveal + constant-velocity opposing marquees + stepped 85ms tunnel echoes',
    shapeSpec: '514×514 center square + opposing 168px ONCA BUMPER rails + 6 nested aspect-locked tunnel shells',
    audioSpec: 'Beat drop synced at 5.36s onto HELLA spotlights close-up & 6-layer echo tail',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#00050B' },
      { name: 'Crisp White', hex: '#FFFFFF' },
      { name: 'Vermilion Red', hex: '#F91908' },
    ],
  },
  {
    id: 'bw-act-3',
    number: '03',
    title: '3×2 FUEL MAGS Pull-Back & Red Expansion',
    start: 7.58,
    end: 12.32,
    summary:
      'Pure side-profile Fuel Mags & Safari Armax shot (#16) zooms smoothly back into a 3×2 6-panel wheel and stance showcase (#20, #16, #07, #06, #15, #02), slammed by an expanding #F91908 FUEL MAGS banner before a #FAFAFA white curtain drops downward inverting the headline.',
    cameraSpec: '3.0× side profile → 1.52× 2×2 view → 1.0× 3×2 wheel matrix with opposing row parallax',
    easingSpec: 'Quart-In-Out camera pull-back + Expo-Out red ribbon expansion + vertical polarity invert',
    shapeSpec: '3×2 edge-to-edge wheel & stance grid + expanding #F91908 FUEL MAGS band (39% → 100%)',
    audioSpec: 'Grid pull-out whoosh (8.40s) + vermilion FUEL MAGS slam (9.82s) + polarity drop (11.24s)',
    swatches: [
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
    ],
  },
  {
    id: 'bw-act-4',
    number: '04',
    title: '#LANDCRUISER Split, MAXXIS RAZR Macro & 4X4 Slam',
    start: 12.32,
    end: 17.78,
    summary:
      '62/38 split pairs the macro Maxxis RAZR MT 35×12.50R17 tread & Fuel beadlock shot (#20) over obsidian #LANDCRUISER build specs, punching into a 640×360 letterbox spanned by oversized MAXXIS RAZR, then double smash-cutting to black and colossal full-red 4X4.',
    cameraSpec: '62/38 editorial split → full macro expand → 0.50× letterbox pull-back → 2× hard smash cuts',
    easingSpec: 'Per-letter baseline rise on #LANDCRUISER & MAXXIS RAZR + creeping zoom on black 4X4 plaque',
    shapeSpec: '640×360 centered letterbox + 690×266 obsidian 4X4 box + full-bleed #F91908 slam',
    audioSpec: 'Heavy downbeat on MAXXIS RAZR (15.18s) + dual smash hits on black & red 4X4 (16.38s/17.18s)',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#00050B' },
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Vermilion Red', hex: '#F91908' },
    ],
  },
  {
    id: 'bw-act-5',
    number: '05',
    title: 'ONCA Roof Rack Slit, 4-Col Detail & AOR Storage Boxes',
    start: 17.78,
    end: 24.18,
    summary:
      'Colossal red 4X4 splits open from center revealing ONCA RACK over the upward roof rack & snorkel hero (#10), sliding through a 4-column detail gallery (#31, #09, #29, #32), a 3-column vertical AOR/STORAGE conveyor (#21, #22, #28), and an expanding red AOR STORAGE plaque.',
    cameraSpec: 'Center-out horizontal slit → 4-col portrait detail strip → 3-col vertical storage conveyor → full-bleed lock',
    easingSpec: 'Quart-In-Out center slit (17.78–18.28s) + smooth lateral carousel + center-out red bar expand',
    shapeSpec: 'Dual 32px inset white tickers + 4×320px portrait columns + hollow AOR/STORAGE rails + 716×194 red plaque',
    audioSpec: 'Center-slit drop (17.80s) + rhythmic gallery steps + vermilion AOR STORAGE slam (22.58s)',
    swatches: [
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
    ],
  },
  {
    id: 'bw-act-6',
    number: '06',
    title: 'ONCA Rear Bumper Sweep, 360° Strip & Stance Rush',
    start: 24.18,
    end: 30.38,
    summary:
      'Low rear hero (#23) showing the Onca Rear Bumper, swing-away spare & red shackle sweeps under ONCA REAR, pushing into an obsidian cinema filmstrip of rear & underbody shots (#25, #26, #27, #08, #36) before zooming into the ground-level front axle stance (#13).',
    cameraSpec: 'Full-bleed lateral push → obsidian 5-tile filmstrip glide (26.36–28.68s) → full-screen ground-level rush',
    easingSpec: 'Expo-Out horizontal push + Cubic-In-Out continuous strip velocity + Quart-In-Out expand',
    shapeSpec: '274px continuous horizontal filmstrip (372px rear/armour tiles) + 4 symmetric #LANDCRUISER corner tags',
    audioSpec: 'Rear hero sweep (24.20s) + filmstrip groove + ground-level lift swell (28.95s)',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#00050B' },
      { name: 'Crisp White', hex: '#FFFFFF' },
      { name: 'Charcoal Steel', hex: '#334155' },
    ],
  },
  {
    id: 'bw-act-7',
    number: '07',
    title: 'LIFTED Photo-Knockout, 3×3 Build Wall & ARMOUR',
    start: 30.38,
    end: 35.55,
    summary:
      'Pure #FAFAFA canvas reveals LIFTED filled live with the ground-level suspension hero (#13) via destination-in knockout masking; the photo wipes upward flipping LIFTED + 35" MAXXIS · FUEL MAGS to crisp white, pulls out to a 9-tile 3×3 LC79 wall, and dives into ARMOUR (#15).',
    cameraSpec: 'White rise → photo curtain reveal → 0.33× 3×3 masonry pull-out → bottom-right tile dive',
    easingSpec: 'Per-letter knockout rise + seamless vertical curtain flip + Quart-In-Out 3×3 matrix camera',
    shapeSpec: 'Offscreen live-photo text mask + 3×3 edge-to-edge 9-tile build wall + centered ARMOUR lockup',
    audioSpec: 'Knockout chime + reveal drop (30.92s) + 3×3 grid pullback (32.35s) + front 3/4 dive (33.82s)',
    swatches: [
      { name: 'Gallery White', hex: '#FAFAFA' },
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
    ],
  },
  {
    id: 'bw-act-8',
    number: '08',
    title: 'STORAGE BOXES / V8 Stack, ABSOLUTE OFFROAD & AOR Outro',
    start: 35.55,
    end: 49.08,
    summary:
      'White 3-tier wide-banner stack cycles STORAGE BOXES and V8 across the AOR bed rack, dual boxes & Brown Davis underbody guard (#21, #28, #35), slams to red BUILT BY, frames the AOR bracket (#21) between ABSOLUTE | OFFROAD, whips through 3 hero angles (#03, #26, #05), and splits to the white AOR logo.',
    cameraSpec: 'Vertical 3-strip carousel → square AOR bracket split → 3× whip-pan angles → center-slit logo outro',
    easingSpec: 'Expo-Out wide ribbon wipe + symmetrical credit spread + sharp center-slit reveal into 3.3s AOR logo hold',
    shapeSpec: '1140×316 cinema strips + 384×432 AOR bracket portrait + #F91908 FULL HOUSE slit unveiling white AOR logo',
    audioSpec: 'Red credit slam (39.38s) + 3 fast whip pans (42.88/43.42/43.84s) + center-slit finale chord & fade',
    swatches: [
      { name: 'Vermilion Red', hex: '#F91908' },
      { name: 'Midnight Obsidian', hex: '#00050B' },
      { name: 'Gallery White', hex: '#FAFAFA' },
    ],
  },
];

export function getActiveBoesmanWagtailAct(time: number): ActDefinition {
  const t = ((time % WAGTAIL_DURATION) + WAGTAIL_DURATION) % WAGTAIL_DURATION;
  return (
    BOESMAN_WAGTAIL_ACTS.find((a) => t >= a.start && t < a.end) ??
    BOESMAN_WAGTAIL_ACTS[BOESMAN_WAGTAIL_ACTS.length - 1]
  );
}
