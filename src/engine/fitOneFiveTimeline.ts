import { ActDefinition } from './timeline';

export const FIT15_DURATION = 16.0;
export const FIT15_FPS = 60;
export const FIT15_TOTAL_FRAMES = Math.round(FIT15_DURATION * FIT15_FPS);
export const FIT15_REFERENCE_URL =
  '/assets/aistudio/70addb13ac8b372b8161b90098a60056_9e5e2ed5.mp4';

export interface FitOneFiveLayerFlags {
  echoOutlines: boolean;
  horizontalGlitchSlices: boolean;
  polarityStrobeGrid: boolean;
  inkSplatterTransition: boolean;
  dotGridsAndCrosses: boolean;
  filmDustOverlay: boolean;
}

export const DEFAULT_FIT15_LAYERS: FitOneFiveLayerFlags = {
  echoOutlines: true,
  horizontalGlitchSlices: true,
  polarityStrobeGrid: true,
  inkSplatterTransition: true,
  dotGridsAndCrosses: true,
  filmDustOverlay: true,
};

export interface FitOneFiveCustomCopy {
  cityWord: string;
  comingWord: string;
  openingWord: string;
  yearWord: string;
  beatWord1: string;
  beatWord2: string;
  beatWord3: string;
  stackWord1: string;
  stackWord2: string;
  categoryWord: string;
  brandFullWord: string;
  websiteUrl: string;
  logoLeft: string;
  logoRight: string;
}

export const DEFAULT_FIT15_COPY: FitOneFiveCustomCopy = {
  cityWord: 'NASHVILLE',
  comingWord: "WE'RE COMING",
  openingWord: 'OPENING',
  yearWord: '2020',
  beatWord1: 'FIT',
  beatWord2: 'ONE',
  beatWord3: 'FIVE',
  stackWord1: 'COMMUNITY',
  stackWord2: 'DRIVEN',
  categoryWord: 'FITNESS',
  brandFullWord: 'FIT ONE FIVE',
  websiteUrl: 'WWW.FITONEFIVETN.COM',
  logoLeft: 'FIT',
  logoRight: 'FIVE',
};

export const FIT15_ACTS: ActDefinition[] = [
  {
    id: 'f15-act-1',
    number: '01',
    title: 'Nashville · We’re Coming',
    start: 0.0,
    end: 2.08,
    summary:
      '0.00–2.08s · Horizontal multi-strip raster zip-converge assembles NASHVILLE dead-center with expanding upper/lower 1.5px outline echoes, alternating 6×6 dot-grid matrices, and jumping white × marks before cutting into WE’RE COMING with a crisp shrink-out punch.',
    cameraSpec: '1280×720 16:9 · Smooth scale pull-back (1.06→0.90) + rapid punch-shrink at 1.96s',
    easingSpec: 'Multi-strip horizontal phase convergence + easeOutQuart outline accordion',
    shapeSpec: 'Custom -11.5° geometric block-italic vector typeface (3-bar E, square O/D/0)',
    audioSpec: 'Heavy sub kick + crisp trap clap rhythm with metallic glitch zaps',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Stark White', hex: '#FFFFFF' },
      { name: 'Outline Echo', hex: '#4B4F54' },
    ],
  },
  {
    id: 'f15-act-2',
    number: '02',
    title: 'Opening · 2020 Strobe & 3×3 Grid',
    start: 2.08,
    end: 5.52,
    summary:
      '2.08–5.52s · OPENING hits with horizontal slice glitch and 3-row outline stack before snapping to 2020, escalating into an exact 12.5Hz black/white polarity strobe (4.72–4.99s) that explodes into a 3×3 tiled 2020 polarity-flashing matrix (5.00–5.39s) followed by a 120ms black breath before the drop.',
    cameraSpec: 'Solo 2020 zoom-out → instant 3×3 grid split pull-back → 3-frame black beat pause',
    easingSpec: 'Hard 25fps (40ms) alternating polarity strobe locked to snare roll buildup',
    shapeSpec: 'Sharp rectangular 2 & 0 polygons inverting cleanly between #000000 and #FFFFFF',
    audioSpec: 'Rapid 16th-note trap snare roll + rising pitch sweep into silence before drop',
    swatches: [
      { name: 'Strobe White', hex: '#FFFFFF' },
      { name: 'Pure Black', hex: '#000000' },
    ],
  },
  {
    id: 'f15-act-3',
    number: '03',
    title: 'The Drop: FIT · ONE · FIVE',
    start: 5.52,
    end: 8.08,
    summary:
      '5.52–8.08s · Heavy beat drop: FIT slams from top with vertical motion blur and outline echoes; ONE expands into solid-grey (#444) 3-row ghost echoes with right-side dot matrix; FIVE locks center flanked by a vertical 8-row scrolling dark-outline column.',
    cameraSpec: 'Vertical drop slam (5.52s) · Center zoom pulse (6.40s) · Left-column scroll (7.68s)',
    easingSpec: 'High-velocity vertical shutter-blur drop + crisp ghost echo expansion',
    shapeSpec: 'Solid-grey (#484A4E) vertical echo rows + 8-row stacked outline side column',
    audioSpec: 'Massive 808 bass drop at 5.52s with punchy half-time trap bounce',
    swatches: [
      { name: 'Hero White', hex: '#FFFFFF' },
      { name: 'Ghost Grey', hex: '#484A4E' },
      { name: 'Dot Matrix', hex: '#888B90' },
    ],
  },
  {
    id: 'f15-act-4',
    number: '04',
    title: 'Community · Driven · Ink Splatter · Fitness',
    start: 8.08,
    end: 11.90,
    summary:
      '8.08–11.90s · Warm dark film-grain backdrop (#0C0E0D) with floating white dust motes: COMMUNITY and DRIVEN surge outward into monumental 5-to-7-row full-frame outline stacks, cut sharply by an organic white hand-painted brush-blob stutter flash (10.12–10.78s), resolving into FITNESS dropping into its pre-framed outline echoes.',
    cameraSpec: 'Monumental zoom-in stacks (scale 0.44→1.08) + hard stutter cuts at 10.12–10.78s',
    easingSpec: 'Organic procedural rough-edge paint brush matte + drop-in center settle',
    shapeSpec: '7-row full-height outline stacks + dusty 16mm film speckles + rough ink blob',
    audioSpec: 'Gritty bass growl + brush-whip stutter hits + driving trap groove',
    swatches: [
      { name: 'Film Base', hex: '#0C0E0D' },
      { name: 'Brush Ink', hex: '#FFFFFF' },
      { name: 'Stack Stroke', hex: '#52565B' },
    ],
  },
  {
    id: 'f15-act-5',
    number: '05',
    title: 'Marquee · URL Zip · FIT1FIVE Logo',
    start: 11.90,
    end: FIT15_DURATION,
    summary:
      '11.90–16.00s · FIT ONE FIVE rises into center framed by counter-scrolling top & bottom outline marquee bars, zip-converges across 8 horizontal scan-strips into WWW.FITONEFIVETN.COM (12.72–13.98s), and resolves into the tall condensed FIT1FIVE logo housing the circular Tennessee Tri-Star emblem inside the 1.',
    cameraSpec: 'Bottom rise (11.90s) → 8-strip horizontal zip (12.72s) → slow logo pull-back (14.00s)',
    easingSpec: 'Linear counter-scrolling ticker marquees + easeOutExpo strip alignment',
    shapeSpec: 'Custom condensed FIT1FIVE lockup with exact 3-star Tennessee Tri-Star disc',
    audioSpec: 'High-impact final 808 hit at 14.00s decaying cleanly into silence at 15.85s',
    swatches: [
      { name: 'Logo White', hex: '#FFFFFF' },
      { name: 'Marquee Outline', hex: '#2F3236' },
      { name: 'Void Black', hex: '#000000' },
    ],
  },
];

export function getActiveFit15Act(timeSec: number): ActDefinition {
  const t = ((timeSec % FIT15_DURATION) + FIT15_DURATION) % FIT15_DURATION;
  return FIT15_ACTS.find((a) => t >= a.start && t < a.end) ?? FIT15_ACTS[FIT15_ACTS.length - 1];
}
