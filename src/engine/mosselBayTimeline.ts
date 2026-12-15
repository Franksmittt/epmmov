import { ActDefinition } from './timeline';

export const MOSSEL_BAY_DURATION = 60.0; // Full 60.00s 6-chapter VO-synced SA historical documentary
export const MOSSEL_BAY_FPS = 60;
export const MOSSEL_BAY_TOTAL_FRAMES = Math.round(MOSSEL_BAY_DURATION * MOSSEL_BAY_FPS);

export const MOSSEL_BAY_REFERENCE_URL =
  '/assets/aistudio/35fd1d9be39c20ea352cb182894db202_720w_9bbcbb17.mp4';

export const MOSSEL_BAY_ACTS: ActDefinition[] = [
  {
    id: 'mb-act-1',
    number: '01',
    title: '164,000 Yrs Ago · Pinnacle Point Caves',
    start: 0.0,
    end: 10.3,
    summary:
      'Opens on archival 35mm Pinnacle Point sea cliffs under the SOUTH AFRICAN HISTORY · 11 DECEMBER 2026 dateline as a massive grotesque timeline counter rockets to 164,000 YRS AGO, highlighting early human coastal survival before cutting to a newsprint breather: "Today, we call it Mossel Bay."',
    cameraSpec: 'Slow 2.5D archival cliff push-in cutting to flat reverse-bleed newsprint breather.',
    easingSpec: 'Exponential reverse-era counter + 12fps archaeological field tags + typewriter serif.',
    shapeSpec: 'Monochrome sea cliffs & caves, torn-paper counter strip, archaeological ochre tags, vintage compass.',
    audioSpec: 'Warm investigative pizzicato pulse, subtle Indian Ocean surf texture, and crisp paper turn.',
    swatches: [
      { name: 'Cliff Slate', hex: '#1B1C1E' },
      { name: 'Archival Cream', hex: '#EDE7DA' },
      { name: 'Ochre Earth', hex: '#C67B2E' },
      { name: 'Stamp Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'mb-act-2',
    number: '02',
    title: '1488 · Khoikhoi Coast & Bartolomeu Dias',
    start: 10.3,
    end: 20.9,
    summary:
      'A hand-drawn archival nautical chart traces the Cape sea route past Khoikhoi coastal pastures straight into Mossel Bay, cutting to Bartolomeu Dias’s flagship caravel São Cristóvão sailing across 12fps ink swells with a crimson FIRST LANDING stamp.',
    cameraSpec: 'Overhead nautical chart pan zooming into Mossel Bay before cutting to broadsheet sea horizon.',
    easingSpec: 'Animated dotted sea-route plot + 12fps rocking wooden caravel + damped stamp recoil.',
    shapeSpec: 'Vintage parchment coastline map, ink-and-gouache caravel cutout, retro notebook callout, crimson stamp.',
    audioSpec: 'Rhythmic maritime strings, distant ship bell chime, paper swoosh, and wooden stamp thud.',
    swatches: [
      { name: 'Chart Parchment', hex: '#CFC5B2' },
      { name: 'Caravel Sepia', hex: '#6E4B2D' },
      { name: 'Ocean Ink', hex: '#1D2B36' },
      { name: 'Order Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'mb-act-3',
    number: '03',
    title: '1501 · The Legendary Post Office Tree',
    start: 20.9,
    end: 32.6,
    summary:
      'Opens with a crisp linen breather ("1501. An old sailor’s boot.") before revealing the gnarled monochrome Milkwood Tree on parchment as Pêro de Ataíde’s wax-sealed leather postal boot swings from a branch, stamped with a circular 1501 postal cancellation mark.',
    cameraSpec: 'Minimalist archival gallery frame creeping slowly toward the swinging leather postal boot.',
    easingSpec: 'Natural pendulum boot sway + sliding editorial bar + circular postmark impact.',
    shapeSpec: 'Multiply-composited giant milkwood tree, leather boot with wax-sealed scroll, circular postal mark.',
    audioSpec: 'Hushed acoustic strings, gentle branch wind rustle, and sharp brass postal cancellation stamp.',
    swatches: [
      { name: 'Gallery Linen', hex: '#D6D1C6' },
      { name: 'Milkwood Ink', hex: '#191816' },
      { name: 'Boot Leather', hex: '#6B4226' },
      { name: 'Wax Crimson', hex: '#B91C1C' },
    ],
  },
  {
    id: 'mb-act-4',
    number: '04',
    title: '1601 · Paulus van Caerden & Mosselbaai',
    start: 32.6,
    end: 42.3,
    summary:
      'On an angled Quick Politics SA vintage broadsheet tabletop, engraved hand-drawn mussel shell clusters fan out radially in 12fps stop-motion behind sliding kinetic bars ("1601 · PAULUS VAN CAERDEN" + "MOSSELBAAI = MUSSEL BAY") and a crimson NAMED 1601 stamp.',
    cameraSpec: 'Flat-lay broadsheet tabletop zoom with punchy micro-shake on the 1601 stamp slam.',
    easingSpec: '12fps radial mussel shell cascade + opposing exponential bar slides + stamp recoil.',
    shapeSpec: 'Angled vintage broadsheet columns, natural-history mussel clusters, obsidian & ochre headline bars.',
    audioSpec: 'Driving documentary pizzicato, crisp shell/paper foley, and heavy rubber-stamp impact.',
    swatches: [
      { name: 'Broadsheet Tan', hex: '#BFB7A7' },
      { name: 'Mussel Navy', hex: '#28384A' },
      { name: 'Archive Gold', hex: '#D98A2B' },
      { name: 'Stamp Red', hex: '#B91C1C' },
    ],
  },
  {
    id: 'mb-act-5',
    number: '05',
    title: '1848–1864 · Aliwal South & St Blaize Lighthouse',
    start: 42.3,
    end: 51.9,
    summary:
      'A crisp archival breather writes "1848: Aliwal South" before a bold crimson pen slashes straight through it in favor of "Mossel Bay ✓", cutting to the monochrome Cape St Blaize stone lighthouse sweeping a warm golden volumetric beam over the Indian Ocean.',
    cameraSpec: 'Flat archival pen-edit cut directly into slow dramatic push-in on the headland lighthouse.',
    easingSpec: '12fps crimson marker strikethrough + continuous sweeping volumetric lighthouse beam.',
    shapeSpec: 'Archival linen breather, crimson marker stroke, B&W Cape St Blaize cliff lighthouse, golden light cone.',
    audioSpec: 'Sharp felt-pen scratch, resonant distant maritime horn shimmer, and soaring strings.',
    swatches: [
      { name: 'Linen Stock', hex: '#D3CEC4' },
      { name: 'Headland Dark', hex: '#14171A' },
      { name: 'Beacon Gold', hex: '#F3C969' },
      { name: 'Editor Red', hex: '#B91C1C' },
    ],
  },
  {
    id: 'mb-act-6',
    number: '06',
    title: 'Today · SA Heritage Dossier & Quick Politics SA',
    start: 51.9,
    end: MOSSEL_BAY_DURATION,
    summary:
      'A rapid-fire 5-era archival ledger montage locks 164,000 years into one glance before a heavy manila SA Archives dossier swings shut with "HAVE YOU EVER WALKED MOSSEL BAY?" and the Quick Politics SA follow nameplate.',
    cameraSpec: 'Crisp vertical timeline snap cutting to overhead manila heritage dossier settling into a 3.5s outro hold.',
    easingSpec: 'Rhythmic 12fps ledger reveal + fast folder-flap close + Quick Politics SA nameplate slide-up.',
    shapeSpec: 'Obsidian 5-era ledger, manila SA Archives dossier, crimson 164,000 YRS stamp, SA tricolor brand card.',
    audioSpec: 'Rhythmic timeline ticks, folder slap, final stamp thud, and warm resolved acoustic chord decay.',
    swatches: [
      { name: 'Manila Dossier', hex: '#D2C09B' },
      { name: 'SA Emerald', hex: '#007749' },
      { name: 'SA Gold', hex: '#FFB612' },
      { name: 'Stamp Crimson', hex: '#B91C1C' },
    ],
  },
];

export interface MosselBayLayerFlags {
  archivalPhotography: boolean;
  handDrawnCutouts: boolean;
  mapsBarsAndStamps: boolean;
  voiceoverCaptions: boolean;
  crtScanAndPaperGrain: boolean;
}

export const DEFAULT_MOSSEL_BAY_LAYERS: MosselBayLayerFlags = {
  archivalPhotography: true,
  handDrawnCutouts: true,
  mapsBarsAndStamps: true,
  voiceoverCaptions: true,
  crtScanAndPaperGrain: true,
};

export interface MosselBayCustomCopy {
  dateline: string;
  brandName: string;
  followCta: string;
  heroYear: string;
  placeName: string;
  breatherOne: string;
  diasLabel: string;
  postOfficeLabel: string;
  musselBarLabel: string;
  lighthouseLabel: string;
  finalQuestion: string;
  finalSubline: string;
  stampHex: string;
}

export const DEFAULT_MOSSEL_BAY_COPY: MosselBayCustomCopy = {
  dateline: 'SOUTH AFRICAN HISTORY · 11 DECEMBER 2026',
  brandName: 'QUICK POLITICS SA',
  followCta: 'FOLLOW FOR DAILY SA STORIES',
  heroYear: '164,000 YRS AGO',
  placeName: 'MOSSEL BAY',
  breatherOne: 'Today, we call that place Mossel Bay.',
  diasLabel: 'BAHIA DOS VAQUEIROS',
  postOfficeLabel: "SA'S FIRST POST OFFICE · 1501",
  musselBarLabel: 'MOSSELBAAI = MUSSEL BAY',
  lighthouseLabel: '1864 · CAPE ST BLAIZE LIGHTHOUSE',
  finalQuestion: 'HAVE YOU EVER WALKED MOSSEL BAY?',
  finalSubline: 'Pinnacle Point · Dias 1488 · Post Office Tree · St Blaize',
  stampHex: '#B91C1C',
};

export function getActiveMosselBayAct(timeSec: number): ActDefinition {
  const t = ((timeSec % MOSSEL_BAY_DURATION) + MOSSEL_BAY_DURATION) % MOSSEL_BAY_DURATION;
  for (let i = MOSSEL_BAY_ACTS.length - 1; i >= 0; i--) {
    if (t >= MOSSEL_BAY_ACTS[i].start) return MOSSEL_BAY_ACTS[i];
  }
  return MOSSEL_BAY_ACTS[0];
}
