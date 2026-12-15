import { ActDefinition } from './timeline';

export const PRETORIA_DURATION = 60.0; // Full 60.00s 6-chapter VO-synced SA historical documentary
export const PRETORIA_FPS = 60;
export const PRETORIA_TOTAL_FRAMES = Math.round(PRETORIA_DURATION * PRETORIA_FPS);

export const PRETORIA_REFERENCE_URL =
  '/assets/aistudio/35fd1d9be39c20ea352cb182894db202_720w_9bbcbb17.mp4';

export const PRETORIA_ACTS: ActDefinition[] = [
  {
    id: 'pta-act-1',
    number: '01',
    title: '1855 · Apies River Valley & Founding',
    start: 0.0,
    end: 10.3,
    summary:
      'Opens on archival 35mm photography of the Apies River valley under the SOUTH AFRICAN HISTORY · 12 DECEMBER 2026 dateline as a bold grotesque counter locks onto 1855, honouring indigenous Ndebele and Sotho-Tswana valley roots and Marthinus Wessel Pretorius’s founding before cutting to a newsprint breather: "Today, we call it Pretoria."',
    cameraSpec: 'Slow 2.5D archival valley push-in cutting to flat reverse-bleed newsprint breather.',
    easingSpec: 'Exponential year counter + 12fps archival field tags + typewriter serif.',
    shapeSpec: 'Monochrome Apies River valley, torn-paper year card, historical field tags, vintage compass.',
    audioSpec: 'Warm civic documentary pizzicato pulse, gentle Highveld breeze, and crisp paper turn.',
    swatches: [
      { name: 'Highveld Slate', hex: '#1B1C1E' },
      { name: 'Archival Cream', hex: '#EDE7DA' },
      { name: 'Sandstone Gold', hex: '#C68B3C' },
      { name: 'Stamp Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'pta-act-2',
    number: '02',
    title: '1860 & 1902 · ZAR Capital & Melrose House',
    start: 10.3,
    end: 20.9,
    summary:
      'A hand-drawn Highveld archival map plots the capital shift from Potchefstroom to Pretoria on 1 May 1860, then cuts to an angled broadsheet where the wax-sealed 1902 Treaty of Vereeniging scroll lands under a MELROSE HOUSE callout and crimson TREATY SIGNED stamp.',
    cameraSpec: 'Overhead Highveld chart zoom cutting directly to flat-lay broadsheet peace treaty desk.',
    easingSpec: 'Animated dotted capital route + 12fps treaty scroll settle + damped stamp recoil.',
    shapeSpec: 'Vintage Transvaal parchment map, ink-and-gouache treaty scroll & pen, retro paper callout, crimson stamp.',
    audioSpec: 'Measured editorial strings, antique desk chime, paper swoosh, and wooden stamp thud.',
    swatches: [
      { name: 'Chart Parchment', hex: '#CFC5B2' },
      { name: 'Treaty Sepia', hex: '#6E4B2D' },
      { name: 'Archive Ink', hex: '#181715' },
      { name: 'Seal Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'pta-act-3',
    number: '03',
    title: '1888 & 1906 · The Jacaranda City',
    start: 20.9,
    end: 32.6,
    summary:
      'Opens on a crisp linen breather ("1888. Two trees from Brazil.") before revealing a lush botanical watercolor engraving of flowering violet jacarandas swaying over parchment with drifting 12fps purple petals, celebrating J.D. Cilliers (1888) and James Clark’s 200 saplings (1906).',
    cameraSpec: 'Minimalist botanical gallery frame gently pushing into the blooming violet canopy.',
    easingSpec: 'Gentle botanical sway + 12fps falling jacaranda petals + circular botanical seal slam.',
    shapeSpec: 'Multiply-composited jacaranda branch engraving, violet petals, editorial bars, circular 1888 seal.',
    audioSpec: 'Delicate acoustic harp-like plucks, soft petal rustle, and crisp botanical seal thud.',
    swatches: [
      { name: 'Gallery Linen', hex: '#D8D2C6' },
      { name: 'Jacaranda Violet', hex: '#6D3FA8' },
      { name: 'Botanical Sage', hex: '#4E6346' },
      { name: 'Stamp Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'pta-act-4',
    number: '04',
    title: '1910–1913 · The Union Buildings',
    start: 32.6,
    end: 42.3,
    summary:
      'Monochrome archival photography of Sir Herbert Baker’s sandstone Union Buildings atop Meintjieskop is overlaid with fine golden architectural drafting lines as kinetic headline bars ("1910 · ADMINISTRATIVE CAPITAL" + "UNION BUILDINGS · COMPLETED 1913") and a crimson SEAT OF POWER stamp lock into place.',
    cameraSpec: 'Slow upward architectural tilt across the semicircular sandstone colonnade with micro-shake on stamp.',
    easingSpec: 'Drafting rule sweep + opposing exponential bar slides + rubber stamp recoil.',
    shapeSpec: 'B&W Union Buildings on Meintjieskop, gold elevation crosshairs, obsidian & ochre bars, crimson stamp.',
    audioSpec: 'Driving documentary pizzicato, architectural brass resonance, and heavy stamp impact.',
    swatches: [
      { name: 'Meintjieskop Dark', hex: '#141517' },
      { name: 'Sandstone Ochre', hex: '#D99335' },
      { name: 'Blueprint Cream', hex: '#F3EDE0' },
      { name: 'Stamp Red', hex: '#B91C1C' },
    ],
  },
  {
    id: 'pta-act-5',
    number: '05',
    title: '1956 & 1964 · Women’s March & Rivonia Trial',
    start: 42.3,
    end: 51.9,
    summary:
      'Opens on an emphatic archival breather ("9 August 1956 · 20,000 Women") slashed beneath with crimson archival marker, then cuts to the monochrome Palace of Justice on Church Square paired with a hand-drawn mahogany gavel & brass scales commemorating the 1963–1964 Rivonia Trial.',
    cameraSpec: 'Crisp newsprint breather cutting straight into dramatic slow push-in on Church Square courthouse.',
    easingSpec: '12fps crimson marker underline + spring-settled gavel & scales cutout + courthouse bar slide.',
    shapeSpec: 'Archival linen stock, crimson underline stroke, B&W Palace of Justice, ink-and-gouache gavel & scales.',
    audioSpec: 'Sharp felt-pen stroke, deep courtroom gavel impact, and solemn civic strings.',
    swatches: [
      { name: 'Linen Stock', hex: '#D4CFC4' },
      { name: 'Courthouse Slate', hex: '#15171A' },
      { name: 'Brass Scales', hex: '#D9A441' },
      { name: 'Archive Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'pta-act-6',
    number: '06',
    title: '1994 & Today · Democracy & Quick Politics SA',
    start: 51.9,
    end: PRETORIA_DURATION,
    summary:
      'A rapid-fire 5-era archival ledger snaps from 1855 through Nelson Mandela’s 10 May 1994 presidential inauguration before a heavy manila SA Archives dossier swings shut with "HAVE YOU EVER WALKED PRETORIA?" and the Quick Politics SA follow nameplate.',
    cameraSpec: 'Crisp vertical timeline snap cutting to overhead manila heritage dossier settling into a 3.5s outro hold.',
    easingSpec: 'Rhythmic 12fps ledger reveal + fast folder-flap close + Quick Politics SA nameplate slide-up.',
    shapeSpec: 'Obsidian 5-era ledger, manila SA Archives dossier, crimson 10 MAY 1994 stamp, SA tricolor brand card.',
    audioSpec: 'Rhythmic timeline ticks, folder slap, final stamp thud, and warm resolved acoustic chord decay.',
    swatches: [
      { name: 'Manila Dossier', hex: '#D2C09B' },
      { name: 'SA Emerald', hex: '#007749' },
      { name: 'SA Gold', hex: '#FFB612' },
      { name: 'Stamp Crimson', hex: '#B91C1C' },
    ],
  },
];

export interface PretoriaLayerFlags {
  archivalPhotography: boolean;
  handDrawnCutouts: boolean;
  mapsBarsAndStamps: boolean;
  voiceoverCaptions: boolean;
  crtScanAndPaperGrain: boolean;
}

export const DEFAULT_PRETORIA_LAYERS: PretoriaLayerFlags = {
  archivalPhotography: true,
  handDrawnCutouts: true,
  mapsBarsAndStamps: true,
  voiceoverCaptions: true,
  crtScanAndPaperGrain: true,
};

export interface PretoriaCustomCopy {
  dateline: string;
  brandName: string;
  followCta: string;
  heroYear: string;
  placeName: string;
  breatherOne: string;
  treatyLabel: string;
  jacarandaLabel: string;
  unionBarLabel: string;
  rivoniaLabel: string;
  finalQuestion: string;
  finalSubline: string;
  stampHex: string;
}

export const DEFAULT_PRETORIA_COPY: PretoriaCustomCopy = {
  dateline: 'SOUTH AFRICAN HISTORY · 12 DECEMBER 2026',
  brandName: 'QUICK POLITICS SA',
  followCta: 'FOLLOW FOR DAILY SA STORIES',
  heroYear: '1855',
  placeName: 'PRETORIA',
  breatherOne: 'Today, we call it Pretoria.',
  treatyLabel: 'TREATY OF VEREENIGING',
  jacarandaLabel: 'THE JACARANDA CITY · 1888',
  unionBarLabel: 'UNION BUILDINGS · COMPLETED 1913',
  rivoniaLabel: '1963–64 · THE RIVONIA TRIAL',
  finalQuestion: 'HAVE YOU EVER WALKED PRETORIA?',
  finalSubline: '1855 Founding · Jacarandas · Union Buildings · 1994 Democracy',
  stampHex: '#B91C1C',
};

export function getActivePretoriaAct(timeSec: number): ActDefinition {
  const t = ((timeSec % PRETORIA_DURATION) + PRETORIA_DURATION) % PRETORIA_DURATION;
  for (let i = PRETORIA_ACTS.length - 1; i >= 0; i--) {
    if (t >= PRETORIA_ACTS[i].start) return PRETORIA_ACTS[i];
  }
  return PRETORIA_ACTS[0];
}
