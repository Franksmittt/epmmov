import { ActDefinition, TARGET_FPS } from './timeline';

export const STOMP_DURATION = 39.24;
export const STOMP_TOTAL_FRAMES = Math.round(STOMP_DURATION * TARGET_FPS); // 2354 frames @ 60fps

export const STOMP_COLORS = {
  lavender: '#F3F4FD',
  obsidian: '#02010A',
  violet: '#996EFE',
  white: '#FFFFFF',
} as const;

export interface StompLayerFlags {
  cinemaPlates: boolean;
  slitTransitions: boolean;
  knockoutMasks: boolean;
  kineticCamera: boolean;
  filmGrade: boolean;
}

export const DEFAULT_STOMP_LAYERS: StompLayerFlags = {
  cinemaPlates: true,
  slitTransitions: true,
  knockoutMasks: true,
  kineticCamera: true,
  filmGrade: true,
};

export interface StompCustomCopy {
  opener: string;
  heroWord: string;
  titleCard: string;
  statement: string;
  brandMark: string;
}

export const DEFAULT_STOMP_COPY: StompCustomCopy = {
  opener: 'Hello!',
  heroWord: 'New',
  titleCard: 'Stomp Opener',
  statement: 'LOVE THE WORDS.',
  brandMark: 'envato',
};

export const STOMP_ACTS: ActDefinition[] = [
  {
    id: 's-act-1',
    number: '01',
    title: 'Hello! & Video-Knockout "New"',
    start: 0.0,
    end: 4.2,
    summary:
      'Opens on cool lavender-white (#F3F4FD) as "Hello!" slams down from 4.6× scale, expands to "Hello! Meet up with", gets inverted white by a 5-column rising obsidian curtain (#02010A), then pushes into giant staggered knockout letters ("New") filled with a golden-hour aerial cityscape before a 3-column bottom-up reveal turns the word crisp white.',
    cameraSpec: '4.6× slam zoom-out · continuous aerial push-in · 3.25× → 0.64× receding text scale',
    easingSpec: 'easeOutExpo intro slam · staggered 5-column easeOutCubic curtain wipes',
    shapeSpec: '5-column obsidian stair-step mask · live source-in video letter knockout ("New")',
    audioSpec: 'Opening air whoosh → deep wooden foot-stomp (0.28s) → handclap beat lock (2.32s)',
    swatches: [
      { name: 'Lavender Ice', hex: '#F3F4FD' },
      { name: 'Midnight Obsidian', hex: '#02010A' },
      { name: 'Golden Haze', hex: '#C8A888' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 's-act-2',
    number: '02',
    title: 'Dynamic Tile, Stomp Card & "LOVE"',
    start: 4.2,
    end: 8.42,
    summary:
      '"Dynamic" drops from top and tilts +18° clockwise as anticipation for a huge electric-violet square (#996EFE) counter-rotating (-34° → -6°) over riverside cyclist footage with "Stomp Opener". A clean wipe introduces stacked left-aligned violet "LOVE / THE / WORDS.", which inverts to pure white as a warm close-up portrait rises from the bottom.',
    cameraSpec: 'Top-down 3-col matte drop · +18° CW anticipation tilt · -34° → -6° violet square counter-spin',
    easingSpec: 'easeInOutCubic anticipation tilt · easeOutExpo rotating card settle',
    shapeSpec: 'Rotating #996EFE solid square card · 3-line left-aligned bold display stack',
    audioSpec: 'Rim accent on "Dynamic" → sub stomp drop on violet card → triple clap on "LOVE / THE / WORDS."',
    swatches: [
      { name: 'Electric Lilac', hex: '#996EFE' },
      { name: 'Lavender Ice', hex: '#F3F4FD' },
      { name: 'Portrait Warmth', hex: '#D6B196' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 's-act-3',
    number: '03',
    title: 'Purple Marina Shutters & "VIDEO"',
    start: 8.42,
    end: 11.98,
    summary:
      'A purple-duotone skyline opens behind 3 shrinking obsidian shutter bars while "Create your unique" fades in word-by-word and locks onto a fast-sliding black tag bar. Hard cuts slam into colossal obsidian "VIDEO", then into a sunlit travertine plaza with a neon-orange dancer timing "Rythmic. Amazing. Clean." on the clap hits.',
    cameraSpec: '3-column horizontal shutter aperture · left-entry black bar · hard stomp cuts',
    easingSpec: 'Staggered column easeOutCubic · easeOutExpo horizontal tag-bar whip',
    shapeSpec: '3 obsidian shutter columns · full-width horizontal tag ribbon · 46% height "VIDEO"',
    audioSpec: 'Shutter air whoosh → rim accent on bar lock → sub drop on "VIDEO" → triple clap cadence',
    swatches: [
      { name: 'Marina Violet', hex: '#5B2FA0' },
      { name: 'Electric Lilac', hex: '#996EFE' },
      { name: 'Midnight Obsidian', hex: '#02010A' },
      { name: 'Neon Tangerine', hex: '#FF6418' },
    ],
  },
  {
    id: 's-act-4',
    number: '04',
    title: 'Giant Marquee Ticker & "Attention!"',
    start: 11.98,
    end: 15.96,
    summary:
      'Colossal bold white text ("Grab your viewer\'s") flies right-to-left across obsidian while 3 lavender columns invert it mid-flight, landing on wide-tracked copy that snaps tight while scaling up. "Attention!" then hammers through 3 rapid visual states: solid violet, lavender matte, and a symmetrical neon-X diamond stage.',
    cameraSpec: 'Linear high-velocity R→L marquee · 3-column mid-flight polarity inversion · tri-state flash',
    easingSpec: 'Linear ticker rush · easeOutCubic word-spacing kerning snap · easeInOutCubic zoom-in',
    shapeSpec: '44% height marquee typography · glowing warm-gold & neon-magenta X light tubes',
    audioSpec: 'Sweeping marquee whoosh → snap on kerning lock → triple stomp accents on "Attention!"',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#02010A' },
      { name: 'Lavender Ice', hex: '#F3F4FD' },
      { name: 'Electric Lilac', hex: '#996EFE' },
      { name: 'Neon Rose', hex: '#FF68BC' },
    ],
  },
  {
    id: 's-act-5',
    number: '05',
    title: 'Clap-Pulsing "Make awesome" & Slit Chain',
    start: 15.96,
    end: 24.72,
    summary:
      '"Make awesome" slowly recedes into obsidian while alternately flashing each word on every stomp hit. At 18.52s, solid violet "Typography" slices horizontally down the center and peels upward and downward—launching a rapid 5-cut center-slit chain through "Just" (roller skaters), "rhythmic" (arcade dancer), "motion" (purple ink plume), "and" (sky climber bars), and obsidian "Music".',
    cameraSpec: '1.16× → 0.56× receding pulse · 5 consecutive horizontal center-slit scene splits',
    easingSpec: 'easeInOutQuart symmetric center-ribbon expansion on every 1.20s bar',
    shapeSpec: 'Dual-buffer Y=H/2 literal scene slicer peeling Scene A apart as Scene B expands',
    audioSpec: 'Syncopated finger-snaps on word flashes → 5 rapid whoosh-into-stomp slit impacts',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#02010A' },
      { name: 'Electric Lilac', hex: '#996EFE' },
      { name: 'Plume Orchid', hex: '#A974E8' },
      { name: 'Cerulean Sky', hex: '#2B77C9' },
    ],
  },
  {
    id: 's-act-6',
    number: '06',
    title: 'Neon Club Slit-Pinch & "Fast and Easy"',
    start: 24.72,
    end: 29.98,
    summary:
      'A cyan-and-crimson neon club shot drops in typing "So, what about", then gets pinched shut into a razor-thin horizontal line revealing receding "The Future?". After obsidian "CREATE" whips left, ruby-lit retro sunglasses footage types "Fast and Easy" before two sudden stomp scale-jumps explode the typography to 4.45× macro.',
    cameraSpec: 'Top-down drop · reverse center-slit pinch · horizontal whip-left · dual scale jumps (2.1× → 4.45×)',
    easingSpec: 'easeInOutQuart reverse pinch collapse · discrete beat-locked stomp scale leaps',
    shapeSpec: 'Cyan/crimson volumetric club spotlight · retro oval sunglasses · macro cropped display type',
    audioSpec: 'Quiet finger-snaps under "The Future?" → heavy sub drop on "CREATE" & 4.45× macro jump',
    swatches: [
      { name: 'Electric Cyan', hex: '#00A8FF' },
      { name: 'Club Crimson', hex: '#FF2442' },
      { name: 'Lavender Ice', hex: '#F3F4FD' },
      { name: 'Studio Ruby', hex: '#D92038' },
    ],
  },
  {
    id: 's-act-7',
    number: '07',
    title: 'Knockout "Promo" & Courtyard Slot-Roll',
    start: 29.98,
    end: 33.12,
    summary:
      'Purple-duotone portrait footage plays strictly inside the typing letters of "P-r-o-m-o" on lavender matte before wiping downward in 2 columns to fill the frame. A glass-facade courtyard dancer then drives crisp vertical slot-roll word swaps ("Modern" → "clean" → "dynamic") right into another horizontal center-slit burst.',
    cameraSpec: 'Staggered letter-by-letter knockout · 2-column top-down curtain · vertical slot-roll swaps',
    easingSpec: 'easeOutCubic character reveals · easeInOutCubic vertical word-roll crossfades',
    shapeSpec: 'Live purple-duotone source-in letter mask ("Promo") · glass curtain-wall architectural grid',
    audioSpec: 'Clap hits on "Promo" typing → whoosh on curtain drop → crisp clap on each slot-roll swap',
    swatches: [
      { name: 'Lavender Ice', hex: '#F3F4FD' },
      { name: 'Duotone Violet', hex: '#7648D8' },
      { name: 'Glass Olive', hex: '#252B22' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 's-act-8',
    number: '08',
    title: '"Design." Slit, Boardwalk Finale & Endcard',
    start: 33.12,
    end: 39.24,
    summary:
      'Electric-violet "Design." bursts open from center and immediately slices apart again to unveil a golden-hour boardwalk with rhythmic guardrail shadows stepping through "buy the best" → "items" → "follow us", finishing on a crisp midnight-obsidian brand lockup.',
    cameraSpec: 'Dual horizontal center-slit splits (#6 & #7) · boardwalk shadow drift · gentle endcard settle',
    easingSpec: 'easeInOutQuart center-slit splits · subtle 1.06× → 0.96× endcard scale settle',
    shapeSpec: 'Diagonal golden-hour boardwalk shadows · custom geometric organic leaf + wordmark lockup',
    audioSpec: 'Stomp drop on "Design." → boardwalk triple-clap finale → resonant deep bass hit on endcard',
    swatches: [
      { name: 'Electric Lilac', hex: '#996EFE' },
      { name: 'Coastal Sky', hex: '#5B8FD6' },
      { name: 'Sunset Plank', hex: '#B89A88' },
      { name: 'Midnight Obsidian', hex: '#02010A' },
    ],
  },
];

export function getActiveStompAct(time: number): ActDefinition {
  const t = ((time % STOMP_DURATION) + STOMP_DURATION) % STOMP_DURATION;
  for (let i = STOMP_ACTS.length - 1; i >= 0; i--) {
    if (t >= STOMP_ACTS[i].start) return STOMP_ACTS[i];
  }
  return STOMP_ACTS[0];
}
