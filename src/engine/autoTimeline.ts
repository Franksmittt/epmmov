import { ActDefinition } from './timeline';

export const AUTO_DURATION = 37.3333; // Exact 37.333s (1120f @ 30fps = 2240f @ 60fps)
export const AUTO_TOTAL_FRAMES = 2240;

/**
 * Pixel-sampled AutoStore Brand-in-Motion Design System Palette
 */
export const AUTO_PALETTE = {
  red: '#FD252E',
  coral: '#FF5E67',
  warmSand: '#F7F0EB',
  endOffWhite: '#F4EFEA',
  white: '#FFFFFF',
  ink: '#0E0E10',
  darkCanvas: '#19191B',
  maroon: '#310000',
  typeGrey: '#CAC8C6',
  ramp10: [
    '#FFFFFF',
    '#FEE7E8',
    '#FEB0B1',
    '#FE8485',
    '#FF5D5E',
    '#FD252E',
    '#B01313',
    '#560103',
    '#310000',
    '#000000',
  ] as const,
} as const;

export interface AutoLayerFlags {
  fluidCurves: boolean;
  conveyorCards: boolean;
  spectrumMorph: boolean;
  telemetryGlass: boolean;
  productObjects: boolean;
  proceduralPlates: boolean;
}

export const DEFAULT_AUTO_LAYERS: AutoLayerFlags = {
  fluidCurves: true,
  conveyorCards: true,
  spectrumMorph: true,
  telemetryGlass: true,
  productObjects: true,
  proceduralPlates: true,
};

export interface AutoCustomCopy {
  brandName: string;
  openingPhrase: string;
  heroWord: string;
  bentoHeadline: string;
  billboardLine1: string;
  billboardLine2: string;
  finaleLine: string;
}

export const DEFAULT_AUTO_COPY: AutoCustomCopy = {
  brandName: 'AutoStore',
  openingPhrase: "We're bringing",
  heroWord: 'flow',
  bentoHeadline: 'Think Big.',
  billboardLine1: 'Scale up.',
  billboardLine2: 'Speed up.',
  finaleLine: 'Moving things forward.',
};

export const AUTO_ACTS: ActDefinition[] = [
  {
    id: 'auto-act-1',
    number: '01',
    title: 'White-to-Conveyor Rail & Red Flow Expand',
    start: 0.0,
    end: 4.95,
    summary:
      'Opens crisp on pure white as "We\'re" pulls "bringing" inward, shrinks into a rounded card on warm sand (#F7F0EB), and glides along a horizontal conveyor rail of AutoStore robot & fulfillment cards before a vivid crimson (#FD252E) "flow" card expands full-bleed to deliver "flow to order fulfillment" → "so that".',
    cameraSpec: 'Full-screen shrink-to-card (1.0× → 0.62×) → smooth horizontal conveyor pan → full-bleed red expand.',
    easingSpec: 'Custom fluid ease-in-out quintic curves with snappy mechanical settling on each conveyor card.',
    shapeSpec: 'Rounded cards (r = 18px) on warm sand + geometric Circular-style medium/bold typography.',
    audioSpec: 'Crisp electronic plucks and rhythmic synth riser peaking as the crimson "flow" card fills the frame.',
    swatches: [
      { name: 'AutoStore Red', hex: '#FD252E' },
      { name: 'Warm Sand', hex: '#F7F0EB' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Carbon Ink', hex: '#0E0E10' },
    ],
  },
  {
    id: 'auto-act-2',
    number: '02',
    title: 'Automated Warehouse Cut Trio',
    start: 4.95,
    end: 8.12,
    summary:
      'Three kinetic architectural cuts lock the speed narrative: a roller conveyor carrying a cardboard parcel ("supply can move"), an expansive overhead robotic cube grid with red R5 robots zipping along aluminum rails ("at the speed of"), and a sunlit facility rooftop facing a distant city skyline ("demand.").',
    cameraSpec: 'Three architectural tracking shots: lateral conveyor dolly, elevated grid glide, and rooftop pan.',
    easingSpec: 'Staggered character fade-dissolve between lines over smooth continuous camera motion.',
    shapeSpec: 'Perspective aluminum grid array, red LED-numbered R5 bots, and warm architectural skylights.',
    audioSpec: 'Deep resonant bass pulse + airy filtered sweep propelling the warehouse sequence.',
    swatches: [
      { name: 'Aluminum Grid', hex: '#7A7D82' },
      { name: 'Robot Red', hex: '#FD252E' },
      { name: 'Kraft Parcel', hex: '#B89572' },
      { name: 'Skyline Dusk', hex: '#D8CFC6' },
    ],
  },
  {
    id: 'auto-act-3',
    number: '03',
    title: 'Spatial Telemetry Wall & Engineering Zoom',
    start: 8.12,
    end: 14.35,
    summary:
      'The rooftop shot contracts into a rounded center card on dark charcoal (#19191B), surrounded by floating glass telemetry cards ("Total task percentage 38.72% → 38.83%" and "System uptime" red area chart) plus team cards around "Empowered by our community" — before zooming full-bleed into a technician tuning a precision belt drive ("fostering an ecosystem of innovation").',
    cameraSpec: 'Z-pull reveal into floating 2D parallax collage → rapid punch-in zoom into center technician card.',
    easingSpec: 'Smooth continuous Z-zoom + live counting tabular numerals (38.72% → 38.83%) and floating drift.',
    shapeSpec: 'Frosted dark glass UI cards with live red status dot & glowing crimson area graph + mechanical pulleys.',
    audioSpec: 'Driving syncopated 120 BPM bassline & crisp rim-snare groove locking into the community montage.',
    swatches: [
      { name: 'Dark Canvas', hex: '#19191B' },
      { name: 'Glass Card', hex: '#2D2C30' },
      { name: 'Telemetry Red', hex: '#FD252E' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'auto-act-4',
    number: '04',
    title: 'Inline Type-Split Cards & 10-Bar Spectrum Morph',
    start: 14.35,
    end: 21.05,
    summary:
      'Two signature Kurppa Hosk kinetic grammar moves back-to-back on pure white: first, three rounded cards bloom directly INSIDE the space between "We\'re" and "reimagining", physically pushing the words apart; next, the word "visual" in "Our visual expression" morphs into a coral pill that sprouts outward like an accordion into 10 full-height crimson-to-black spectrum stripes.',
    cameraSpec: 'Static white studio canvas letting inline layout expansion and radial stripe blooming drive all motion.',
    easingSpec: 'Sequential 160ms staggered elastic card blooms + symmetrical outward spectrum bar wave.',
    shapeSpec: 'Inline dynamic-gap typography + 10-step exact crimson color ramp (#FFFFFF → #FD252E → #000000).',
    audioSpec: 'Triple tactile pop hits on each inline card expansion + sweeping harmonic chord on spectrum bloom.',
    swatches: [
      { name: 'Blush Tint', hex: '#FEB0B1' },
      { name: 'Soft Coral', hex: '#FF5D5E' },
      { name: 'AutoStore Red', hex: '#FD252E' },
      { name: 'Deep Maroon', hex: '#310000' },
    ],
  },
  {
    id: 'auto-act-5',
    number: '05',
    title: 'AutoStore Identity Bento Grid',
    start: 21.05,
    end: 23.62,
    summary:
      'The full-bleed spectrum stripe zooms neatly into the top-center tile of a 6-card rounded Bento showcase on warm sand (#F7F0EB): AutoStore 6-dot logo tile, live sliding 10-step color ramp, overhead robotic cube grid, warm portrait, tablet UI preview, Circular Std "AaBbCc / 1234" specimen, and deep oxblood (#310000) "Think Big." card.',
    cameraSpec: 'Zoom-out snap from color ramp into crisp 3-column architectural rounded Bento matrix.',
    easingSpec: 'Elastic spring settle on Bento tiles + staggered line reveal on "Think" → "Big." + sliding color strip.',
    shapeSpec: '6 rounded Bento modules (r = 16px), 6-dot isometric AutoStore mark, and Circular Std typography tile.',
    audioSpec: 'Punchy snare accent on Bento lock + rhythmic synth arpeggio across the system showcase.',
    swatches: [
      { name: 'Warm Sand', hex: '#F7F0EB' },
      { name: 'Deep Maroon', hex: '#310000' },
      { name: 'Type Grey', hex: '#CAC8C6' },
      { name: 'AutoStore Red', hex: '#FD252E' },
    ],
  },
  {
    id: 'auto-act-6',
    number: '06',
    title: 'Airport Billboard & "Bigger & Bolder" 3D Earbuds',
    start: 23.62,
    end: 27.0,
    summary:
      'Cuts to a sleek architectural escalator billboard ("Scale up. / Speed up.") where matte-black wireless earbuds and a crimson-sole white sneaker animate into rounded pink/white frames — then punches directly inside to "Bigger" (black) & "& Bolder" (red) with sculptural 3D-shaded matte earbuds sweeping smoothly across the type.',
    cameraSpec: 'Wide horizontal concourse billboard framing → bold full-bleed typographic macro cut.',
    easingSpec: 'Snappy slide-in product reveal on billboard + fluid orbital rotation & float on sculptural earbuds.',
    shapeSpec: 'Architectural LED wall frame + 3D-shaded procedural earbuds + athletic crimson-heel sneaker.',
    audioSpec: 'Crisp double-beat downbeat locking "Scale up / Speed up" → bold bass hit on "Bigger & Bolder".',
    swatches: [
      { name: 'Warm Plaster', hex: '#ECE8E4' },
      { name: 'AutoStore Red', hex: '#FD252E' },
      { name: 'Coral Accent', hex: '#FF8485' },
      { name: 'Matte Onyx', hex: '#18181A' },
    ],
  },
  {
    id: 'auto-act-7',
    number: '07',
    title: 'Coral Card Pull-Back into Deep Maroon 5×5 Masonry',
    start: 27.0,
    end: 32.1,
    summary:
      'Full-bleed soft coral (#FF5E67) bursts in with deep-maroon stacked type ("Reimagining / fulfillment from / top to bottom."), then smoothly contracts into a centered rounded square inside a #310000 oxblood void as a massive 5×5 masonry wall of lifestyle, logistics, robotics, and product cards zooms back with alternating column flow.',
    cameraSpec: 'Full-screen coral card shrinking smoothly (1.0× → 0.28×) revealing a multi-column kinetic 5×5 wall.',
    easingSpec: 'Smooth exponential Z-pull back paired with opposing vertical conveyor column parallax.',
    shapeSpec: 'Rounded hero coral tile (r = 14px) centered inside 25 synchronized rounded editorial cards.',
    audioSpec: 'Expansive stereo chord swell opening up as the 25-card masonry universe reveals itself.',
    swatches: [
      { name: 'Soft Coral', hex: '#FF5E67' },
      { name: 'Deep Maroon', hex: '#310000' },
      { name: 'Warm Sand', hex: '#F7F0EB' },
      { name: 'AutoStore Red', hex: '#FD252E' },
    ],
  },
  {
    id: 'auto-act-8',
    number: '08',
    title: 'AutoStore Dot-Choreography & Crimson Finale',
    start: 32.1,
    end: 37.3333,
    summary:
      'Clean hard cut to warm off-white (#F4EFEA) where the 6 red dots of the AutoStore mark dance sequentially like cube robots before locking next to "AutoStore". At 33.90s, a crimson red (#FD252E) flash turns the logo dot into the final period as "Moving" → "Moving things" → "Moving things forward." locks cleanly to close.',
    cameraSpec: 'Static surgical brand resolve on warm off-white → crisp full-bleed crimson sign-off.',
    easingSpec: 'Step-choreographed robot-dot assembly → snappy 100ms word-by-word typographic reveal.',
    shapeSpec: '6-dot staggered isometric AutoStore logo mark + centered white geometric display tagline.',
    audioSpec: 'Clean robotic chime on logo lock → warm final chord resolving smoothly into silence.',
    swatches: [
      { name: 'End Off-White', hex: '#F4EFEA' },
      { name: 'AutoStore Red', hex: '#FD252E' },
      { name: 'Carbon Ink', hex: '#0E0E10' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
];

export function getActiveAutoAct(t: number): ActDefinition {
  const modT = ((t % AUTO_DURATION) + AUTO_DURATION) % AUTO_DURATION;
  for (let i = AUTO_ACTS.length - 1; i >= 0; i--) {
    if (modT >= AUTO_ACTS[i].start) {
      return AUTO_ACTS[i];
    }
  }
  return AUTO_ACTS[0];
}
