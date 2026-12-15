import { ActDefinition } from './timeline';

export const BORDER_BUST_DURATION = 18.0; // Exact 18.00s VO-synced mixed-media documentary with 1.5s loop hold
export const BORDER_BUST_FPS = 60;
export const BORDER_BUST_TOTAL_FRAMES = Math.round(BORDER_BUST_DURATION * BORDER_BUST_FPS);

export const BORDER_BUST_REFERENCE_URL =
  '/assets/aistudio/35fd1d9be39c20ea352cb182894db202_720w_9bbcbb17.mp4';

export const BORDER_BUST_ACTS: ActDefinition[] = [
  {
    id: 'bb-act-1',
    number: '01',
    title: '582 Passports · One Suspect',
    start: 0.0,
    end: 3.5,
    summary:
      'Opens in signature archival mixed-media collage style: monochrome 35mm border post corridor in 2.5D parallax behind a hand-cut warm-tinted traveler silhouette while an oversized grotesque counter rockets 0 -> 582 over cascading green & navy passport booklets, snapping into a crisp newsprint serif breather: "One suspect."',
    cameraSpec: 'Slow 2.5D parallax push-in through archival B&W border corridor cutting hard into flat overhead newsprint card.',
    easingSpec: 'Exponential 0 -> 582 counter ramp + crisp 12fps stop-motion passport spill & typewriter serif beat.',
    shapeSpec: 'Archival 35mm B&W corridor, hand-cut traveler collage, illustrated emerald/navy passport stack, textured newsprint breather.',
    audioSpec: 'Investigative muted pizzicato pulse layered with rapid mechanical flip-counter ticks and crisp paper snap.',
    swatches: [
      { name: 'Newsprint Paper', hex: '#CBC5B8' },
      { name: 'Passport Emerald', hex: '#144B3C' },
      { name: 'Ink Charcoal', hex: '#141311' },
      { name: 'Stamp Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'bb-act-2',
    number: '02',
    title: 'Intercepted at the Border',
    start: 3.5,
    end: 7.4,
    summary:
      'Voiceover context ("Authorities just intercepted a traveler carrying a massive stack of five hundred and eighty-two passports—"): passport stacks fan out across the blurred customs desk with retro paper callout boxes, cutting into a stark traveler silhouette standing before a towering flickering grid of 582 passport serial codes.',
    cameraSpec: 'Overhead customs-table collage zoom cutting to dramatic low-angle silhouette against glowing document wall.',
    easingSpec: '12fps stop-motion passport fan arcs + snappy paper-callout pop-ins.',
    shapeSpec: 'Cascading illustrated passports, black-bordered notebook callout cards, high-contrast silhouette over 582-code matrix.',
    audioSpec: 'Rhythmic investigative pulse with tactile passport page-riffle foley and taut low drone.',
    swatches: [
      { name: 'Document Navy', hex: '#13263C' },
      { name: 'Callout Cream', hex: '#ECEAD9' },
      { name: 'Archival Slate', hex: '#2A2927' },
      { name: 'Alert Crimson', hex: '#DC2626' },
    ],
  },
  {
    id: 'bb-act-3',
    number: '03',
    title: 'R147,300 Physical Cash · Intercepted',
    start: 7.4,
    end: 12.8,
    summary:
      'Clean lined-paper serif breather ("and physical cash.") snaps into a tactile broadsheet newspaper spread where hand-drawn South African Rand banknote stacks fan out radially behind sliding editorial headline bars ("582 PASSPORTS" + ticking "R147,300 CASH") before a heavy crimson rubber stamp slams down: "INTERCEPTED".',
    cameraSpec: 'Flat-lay broadsheet tabletop zoom with punchy micro-shake on the 11.05s crimson stamp slam.',
    easingSpec: '12fps radial banknote fan + exponential bar slides + damped stamp recoil.',
    shapeSpec: 'Printed vintage newspaper columns, hand-drawn watercolor Rand stacks, kinetic headline strips, distressed ink stamp.',
    audioSpec: 'Crisp banknote flutter foley, rising cash ticker clicks, and heavy wooden rubber-stamp impact thud.',
    swatches: [
      { name: 'Broadsheet Tan', hex: '#BEB7A7' },
      { name: 'Rand Ochre', hex: '#D98A2B' },
      { name: 'Obsidian Bar', hex: '#111110' },
      { name: 'Stamp Red', hex: '#B91C1C' },
    ],
  },
  {
    id: 'bb-act-4',
    number: '04',
    title: 'The Big Question',
    start: 12.8,
    end: 14.55,
    summary:
      'Signature minimalist archival paper sequence: monochrome documentary hands reach vertically from top and bottom across pale grey-cream stock as a passport booklet drops between the fingertips and snaps instantaneously into a stark ink-black serif "?" right on cue with "The big question now:".',
    cameraSpec: 'Locked dead-center minimalist gallery frame with subtle tactile paper breathing.',
    easingSpec: 'Gravity-arc passport drop snapping cleanly into oversized serif question mark.',
    shapeSpec: 'Multiply-composited B&W archival hands on pale linen paper, single dropping passport, bold ink-black "?".',
    audioSpec: 'Music drops to hushed suspended tension with a crisp rim-tick snap on the "?" reveal.',
    swatches: [
      { name: 'Gallery Paper', hex: '#D4D0C8' },
      { name: 'Photo Graphite', hex: '#232220' },
      { name: 'Emerald Gold', hex: '#1B5E48' },
      { name: 'Pure Ink', hex: '#0D0C0B' },
    ],
  },
  {
    id: 'bb-act-5',
    number: '05',
    title: 'Case File Closed · Comment Loop Hold',
    start: 14.55,
    end: BORDER_BUST_DURATION,
    summary:
      'A heavy manila Border Case File swings shut over the evidence polaroids, gets slammed with a bold crimson stamp, and locks onto the cliffhanger hook ("WHO WERE THOSE PASSPORTS MEANT FOR?") with a clean 1.5-second suspenseful hold built for comments and seamless looping.',
    cameraSpec: 'Deliberate tactile push-in onto the closed manila dossier settling into a rock-steady 1.5s comment hold.',
    easingSpec: 'Fast folder-flap swing-shut + heavy stamp slam + serene 1.5s hold.',
    shapeSpec: 'Textured manila case dossier, paper-clipped evidence scraps, crimson rubber stamp, balanced editorial typography.',
    audioSpec: 'Heavy folder slap, final stamp impact, and open-ended unresolved documentary chord decay.',
    swatches: [
      { name: 'Manila Dossier', hex: '#D2C09B' },
      { name: 'Case Ink', hex: '#181614' },
      { name: 'Crimson Stamp', hex: '#B91C1C' },
      { name: 'Evidence Ochre', hex: '#C27D2C' },
    ],
  },
];

export interface BorderBustLayerFlags {
  archivalCollage: boolean;
  passportAndCash: boolean;
  kineticBarsAndStamps: boolean;
  voiceoverCaptions: boolean;
  crtScanAndPaperGrain: boolean;
}

export const DEFAULT_BORDER_BUST_LAYERS: BorderBustLayerFlags = {
  archivalCollage: true,
  passportAndCash: true,
  kineticBarsAndStamps: true,
  voiceoverCaptions: true,
  crtScanAndPaperGrain: true,
};

export interface BorderBustCustomCopy {
  dateline: string;
  brandName: string;
  followCta: string;
  passportCount: string;
  cashAmount: string;
  kickerLabel: string;
  breatherOne: string;
  breatherTwo: string;
  barOneText: string;
  barTwoText: string;
  stampText: string;
  finalQuestion: string;
  finalSubline: string;
  stampHex: string;
}

export const DEFAULT_BORDER_BUST_COPY: BorderBustCustomCopy = {
  dateline: 'SOUTH AFRICA · 11 DECEMBER 2026',
  brandName: 'QUICK POLITICS SA',
  followCta: 'FOLLOW FOR DAILY SA NEWS',
  passportCount: '582',
  cashAmount: 'R147,300',
  kickerLabel: 'BORDER BUST · CASE #582',
  breatherOne: 'One suspect.',
  breatherTwo: 'and physical cash.',
  barOneText: '582 PASSPORTS',
  barTwoText: 'R147,300 CASH',
  stampText: 'INTERCEPTED',
  finalQuestion: 'WHO WERE THOSE PASSPORTS MEANT FOR?',
  finalSubline: '582 Passports · R147,300 Cash · Border Intercept',
  stampHex: '#B91C1C',
};

export function getActiveBorderBustAct(timeSec: number): ActDefinition {
  const t = ((timeSec % BORDER_BUST_DURATION) + BORDER_BUST_DURATION) % BORDER_BUST_DURATION;
  for (let i = BORDER_BUST_ACTS.length - 1; i >= 0; i--) {
    if (t >= BORDER_BUST_ACTS[i].start) return BORDER_BUST_ACTS[i];
  }
  return BORDER_BUST_ACTS[0];
}
