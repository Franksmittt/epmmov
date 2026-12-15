import { ActDefinition } from './timeline';

export const MAUMELA_FREEZE_DURATION = 18.0; // Exact 18.00s VO-synced mixed-media SA court documentary
export const MAUMELA_FREEZE_FPS = 60;
export const MAUMELA_FREEZE_TOTAL_FRAMES = Math.round(MAUMELA_FREEZE_DURATION * MAUMELA_FREEZE_FPS);

export const MAUMELA_FREEZE_REFERENCE_URL =
  '/assets/aistudio/35fd1d9be39c20ea352cb182894db202_720w_9bbcbb17.mp4';

export const MAUMELA_FREEZE_ACTS: ActDefinition[] = [
  {
    id: 'mf-act-1',
    number: '01',
    title: 'R900M Ice Crack · Gavel Slam',
    start: 0.0,
    end: 3.95,
    summary:
      'Opens in an archival 35mm monochrome High Court corridor under the SOUTH AFRICAN NEWS · 11 DECEMBER 2026 dateline while massive frosted-ice R900,000,000 display typography shatters beneath a slamming hand-drawn judge gavel, cutting to a newsprint serif breather: "Frozen by the SIU."',
    cameraSpec: 'Slow 2.5D archival corridor push-in with sharp vertical micro-shake on the 1.25s gavel-ice impact.',
    easingSpec: 'Exponential R900M ticker freeze + 12fps stop-motion gavel swing + radial ice-shard burst.',
    shapeSpec: 'Monochrome High Court columns, frosted ice typography, procedural ice fracture web, ink-and-gouache gavel.',
    audioSpec: 'Tense courtroom pizzicato pulse, resonant mahogany gavel crack, crystalline ice-shatter foley, and crisp paper turn.',
    swatches: [
      { name: 'Glacier Frost', hex: '#D8E6EE' },
      { name: 'Court Ink', hex: '#141311' },
      { name: 'Newsprint Tan', hex: '#C8C3B8' },
      { name: 'Seal Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'mf-act-2',
    number: '02',
    title: 'Luxury Assets Locked Behind Bars',
    start: 3.95,
    end: 7.55,
    summary:
      'Hand-drawn editorial cutouts of luxury glass-and-concrete mansions and exotic supercars pin onto a Quick Politics SA broadsheet tabletop before heavy geometric iron preservation bars slam down across the assets with a retro notebook callout.',
    cameraSpec: 'Flat-lay broadsheet tabletop zoom with rhythmic impact shakes as each iron preservation bar locks shut.',
    easingSpec: '12fps stop-motion evidence mounts + exponential vertical bar slams + back-eased paper callout.',
    shapeSpec: 'Broadsheet masthead, hand-drawn mansion & supercar cutouts, geometric steel preservation bars, retro paper callout.',
    audioSpec: 'Investigative bass pulse layered with heavy metallic bar-slam clanks and crisp paper foley.',
    swatches: [
      { name: 'Broadsheet Cream', hex: '#BFB7A7' },
      { name: 'Estate Ochre', hex: '#D98A2B' },
      { name: 'Iron Slate', hex: '#1B1C1E' },
      { name: 'Alert Red', hex: '#B91C1C' },
    ],
  },
  {
    id: 'mf-act-3',
    number: '03',
    title: 'SIU Asset Freeze Challenged in Court',
    start: 7.55,
    end: 12.65,
    summary:
      'High-contrast frozen asset registry wall scrolls behind vertical bars while three kinetic editorial headline bars slam in ("SIU ASSET FREEZE", "CHALLENGED IN COURT", "REMOVE THE CURATOR?"), capped by a crimson R900M FROZEN stamp and a stark gallery breather: "Now the court decides."',
    cameraSpec: 'Tight locked documentary graphic grid with sharp stamp impact recoil cutting into pale gallery paper.',
    easingSpec: 'Alternating left/right exponential headline bar slides + damped stamp recoil + serif typewriter reveal.',
    shapeSpec: 'Glowing asset registry ledger, bold grotesque news strips, distressed crimson rubber stamp, linen breather.',
    audioSpec: 'Driving investigative strings, kinetic swoosh hits, wooden stamp thud, and hushed breath drop.',
    swatches: [
      { name: 'Ledger Obsidian', hex: '#0F0E0D' },
      { name: 'Verdict Gold', hex: '#D98A2B' },
      { name: 'Gallery Linen', hex: '#D4D0C8' },
      { name: 'Stamp Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'mf-act-4',
    number: '04',
    title: 'Scales of Justice Tipping',
    start: 12.65,
    end: 14.65,
    summary:
      'Signature minimalist archival sequence: multiply-composited monochrome brass Scales of Justice rock dramatically on pale gallery paper as R900M luxury assets and the SIU preservation order tip the balance beam back and forth.',
    cameraSpec: 'Dead-center minimalist gallery frame with deliberate slow creep-in on the tipping balance beam.',
    easingSpec: 'Damped pendulum oscillation tipping heavily left-to-right before pausing on a razor knife-edge.',
    shapeSpec: 'Archival monochrome brass scales, weighted editorial tags (R900M vs SIU), clean linen paper stock.',
    audioSpec: 'Suspended cello harmonics with subtle antique brass scale creak and crisp rim tick.',
    swatches: [
      { name: 'Gallery Paper', hex: '#D5D2CA' },
      { name: 'Antique Brass', hex: '#2B2823' },
      { name: 'SIU Crimson', hex: '#B91C1C' },
      { name: 'Asset Ochre', hex: '#C27D2C' },
    ],
  },
  {
    id: 'mf-act-5',
    number: '05',
    title: 'High Court Docket · Quick Politics SA',
    start: 14.65,
    end: MAUMELA_FREEZE_DURATION,
    summary:
      'A heavy South African High Court manila docket swings shut over peeking luxury evidence, stamped with SOUTH AFRICAN NEWS · 11 DECEMBER 2026 and COURT BATTLE, locking onto "WILL THE CURATOR STAY OR GO?" above the Quick Politics SA follow nameplate.',
    cameraSpec: 'Tactile overhead docket close settling into a rock-steady 2.2s comment and follow hold.',
    easingSpec: 'Fast folder-flap sweep + crimson stamp slam + Quick Politics SA nameplate slide-up.',
    shapeSpec: 'Manila High Court docket, peeking mansion/supercar scraps, crimson stamp, SA tricolor Quick Politics SA card.',
    audioSpec: 'Heavy folder slap, final courtroom stamp impact, and unresolved investigative chord tail.',
    swatches: [
      { name: 'Manila Docket', hex: '#D2C09B' },
      { name: 'SA Emerald', hex: '#007749' },
      { name: 'SA Gold', hex: '#FFB612' },
      { name: 'Stamp Crimson', hex: '#B91C1C' },
    ],
  },
];

export interface MaumelaFreezeLayerFlags {
  archivalCollage: boolean;
  iceAndLuxuryAssets: boolean;
  kineticBarsAndStamps: boolean;
  voiceoverCaptions: boolean;
  crtScanAndPaperGrain: boolean;
}

export const DEFAULT_MAUMELA_FREEZE_LAYERS: MaumelaFreezeLayerFlags = {
  archivalCollage: true,
  iceAndLuxuryAssets: true,
  kineticBarsAndStamps: true,
  voiceoverCaptions: true,
  crtScanAndPaperGrain: true,
};

export interface MaumelaFreezeCustomCopy {
  dateline: string;
  brandName: string;
  followCta: string;
  freezeAmount: string;
  subStripLabel: string;
  breatherOne: string;
  breatherTwo: string;
  barOneText: string;
  barTwoText: string;
  barThreeText: string;
  stampText: string;
  finalQuestion: string;
  finalSubline: string;
  stampHex: string;
}

export const DEFAULT_MAUMELA_FREEZE_COPY: MaumelaFreezeCustomCopy = {
  dateline: 'SOUTH AFRICAN NEWS · 11 DECEMBER 2026',
  brandName: 'QUICK POLITICS SA',
  followCta: 'FOLLOW FOR DAILY SA NEWS',
  freezeAmount: 'R900,000,000',
  subStripLabel: 'SIU ASSET FREEZE · HIGH COURT',
  breatherOne: 'Frozen by the SIU.',
  breatherTwo: 'Now the court decides.',
  barOneText: 'SIU ASSET FREEZE',
  barTwoText: 'CHALLENGED IN COURT',
  barThreeText: 'REMOVE THE CURATOR?',
  stampText: 'R900M FROZEN',
  finalQuestion: 'WILL THE CURATOR STAY OR GO?',
  finalSubline: 'Hangwani Maumela · R900M SIU Preservation Order',
  stampHex: '#B91C1C',
};

export function getActiveMaumelaFreezeAct(timeSec: number): ActDefinition {
  const t = ((timeSec % MAUMELA_FREEZE_DURATION) + MAUMELA_FREEZE_DURATION) % MAUMELA_FREEZE_DURATION;
  for (let i = MAUMELA_FREEZE_ACTS.length - 1; i >= 0; i--) {
    if (t >= MAUMELA_FREEZE_ACTS[i].start) return MAUMELA_FREEZE_ACTS[i];
  }
  return MAUMELA_FREEZE_ACTS[0];
}
