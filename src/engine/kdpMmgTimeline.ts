import { ActDefinition } from './timeline';

export const KDP_MMG_FPS = 60;

// Three natural, properly-paced clips split cleanly along the 3 visual worlds of the 70.9s reference:
// Clip 1 (Dark Bento + Acid Lime):       21.00s
// Clip 2 (Black-Void Circular Orbitals): 20.00s
// Clip 3 (Crisp White Light-Mode Bento): 19.50s
export const KDP_MMG_DARK_DURATION = 21.0;
export const KDP_MMG_CIRCLES_DURATION = 20.0;
export const KDP_MMG_LIGHT_DURATION = 19.5;

export const KDP_MMG_DARK_TOTAL_FRAMES = Math.round(KDP_MMG_DARK_DURATION * KDP_MMG_FPS);
export const KDP_MMG_CIRCLES_TOTAL_FRAMES = Math.round(KDP_MMG_CIRCLES_DURATION * KDP_MMG_FPS);
export const KDP_MMG_LIGHT_TOTAL_FRAMES = Math.round(KDP_MMG_LIGHT_DURATION * KDP_MMG_FPS);

export const KDP_MMG_REFERENCE_URL =
  '/assets/aistudio/913129b7dcc1a3f6f0af04e1c59a9d90_7df5dfe4.mp4';

export type KdpMmgMode = 'dark' | 'circles' | 'light';

// ---------------------------------------------------------------------------
// CLIP 1 — DARK BENTO + ACID LIME (#D2FF00) · 21.00s
// Focus: Exterior House Painting, Roof Coating, Pressure Wash Prep & Waterproofing
// ---------------------------------------------------------------------------
export const KDP_MMG_DARK_ACTS: ActDefinition[] = [
  {
    id: 'kdpmmg1-act-1',
    number: '01',
    title: 'Monochrome Zoom-In → 4-Panel Dark Bento Reveal',
    start: 0.0,
    end: 4.4,
    summary:
      'Opens with a crisp rounded architectural card zooming out of pure black into full bleed, then elastically compresses into a 4-panel dark-mode bento showcasing Krugersdorp Painting exterior facades, acid-lime URL pill, bold white display type, and a tall right portrait card with a neon lime circle & arrow.',
    cameraSpec: 'Centered card zoom-in → elastic bento compression into 4 rounded cards on #000000.',
    easingSpec: 'Quintic ease-out card bloom + crisp spring settle across peripheral panels.',
    shapeSpec: 'Pure black stage, 20px rounded photo cards, solid Acid-Lime (#D2FF00) pill & oversized dot.',
    audioSpec: '110 BPM dark editorial trap-bass opener with crisp snare snap on bento lock.',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Slate Shadow', hex: '#141517' },
    ],
  },
  {
    id: 'kdpmmg1-act-2',
    number: '02',
    title: 'Split Acid-Lime Card → 4-Panel Roof & Prep Matrix',
    start: 4.4,
    end: 8.8,
    summary:
      'Slides smoothly into a dramatic split frame pairing high-contrast roof coating photography ("ROOF COATING" in acid lime) against a massive solid #D2FF00 card ("SEALED"), which then compresses smoothly into the bottom-right slot as prep & roller craft photography expands across the grid.',
    cameraSpec: 'Vertical slide transition → horizontal/vertical bento compression from 2 panels to 4.',
    easingSpec: 'Expo-in-out vertical wipe + synchronized 4-panel height/width morph.',
    shapeSpec: 'Full-height acid-lime neon block with black heavy type, outlined pill chip, circled (C) & (→) badges.',
    audioSpec: 'Punchy sub-bass drop + rhythmic hi-hat pulse + crisp air whoosh.',
    swatches: [
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Charcoal Roof', hex: '#282E36' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpmmg1-act-3',
    number: '03',
    title: 'Center Hero Pull-Back → Symmetrical Bento Showcase',
    start: 8.8,
    end: 12.8,
    summary:
      'Pushes upward into a bold monochrome hero ("ZERO SHORTCUTS REQUIRED") before smoothly pulling back to center while a top full-width brand banner ("KRUGERSDORP PAINTING ®" + 076 471 9933 pill), left sunlit exterior card, and right stacked lime-arrow + roof-ridge cards frame it symmetrically.',
    cameraSpec: 'Vertical push-up → centered scale pull-back surrounded by 4 framing cards.',
    easingSpec: 'Smooth quartic pull-back + staggered edge-card arrival with gentle parallax.',
    shapeSpec: 'Staggered lime-and-white hero typography, top monochrome strip, solid lime arrow card.',
    audioSpec: 'Filtered analog synth chord swell + crisp snare crack on full-grid reveal.',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Highveld Sky', hex: '#2563EB' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpmmg1-act-4',
    number: '04',
    title: '3-Column Staggered Craft Strip · B&W to Full Color',
    start: 12.8,
    end: 17.0,
    summary:
      'Glides into three vertical editorial columns where monochrome craft photos wipe cleanly into vibrant full color on the beat, while the left column compresses to reveal a solid Acid-Lime "UV SHIELD" badge card and the right splits into a crisp dark KDP editorial spec card.',
    cameraSpec: 'Three staggered vertical cards sliding up + live B&W-to-color horizontal reveal.',
    easingSpec: 'Staggered quintic column rise + smooth vertical card split.',
    shapeSpec: '3-column editorial layout, outlined black pill on acid lime, vertical color-reveal wipe.',
    audioSpec: 'Driving trap-house groove + crisp sweep as color wipes across the plaster.',
    swatches: [
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Graphite Slate', hex: '#1A1C20' },
    ],
  },
  {
    id: 'kdpmmg1-act-5',
    number: '05',
    title: 'Panoramic Split → Circled (R) & Free Site Quotes Finale',
    start: 17.0,
    end: KDP_MMG_DARK_DURATION,
    summary:
      'Opens on two wide panoramic ribbons that split into a punchy 4-card closing lockup: monochrome exterior facade with krugersdorppainting.co.za pill, vibrant completed home in full color, iconic oversized Acid-Lime circled (R) badge (Owner-Managed by Rico), and massive "FREE SITE QUOTES · 076 471 9933".',
    cameraSpec: 'Horizontal sweep into dual panoramic bars → crisp 4-panel conversion lockup.',
    easingSpec: 'Expo horizontal entrance + smooth 4-panel split holding cleanly through final second.',
    shapeSpec: 'Oversized neon lime circled (R) mark, bold stacked CTA headline, big lime dot.',
    audioSpec: 'Resolved minor-9th synth chord hold with crisp sub tail.',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Cobalt Sky', hex: '#287BFF' },
    ],
  },
];

// ---------------------------------------------------------------------------
// CLIP 2 — BLACK-VOID CIRCULAR ORBITALS & CURVED ARC TEXT · 20.00s
// Focus: Estates, Complexes, Body Corporates, HOAs & Owner-Managed by Rico
// ---------------------------------------------------------------------------
export const KDP_MMG_CIRCLES_ACTS: ActDefinition[] = [
  {
    id: 'kdpmmg2-act-1',
    number: '01',
    title: 'Solar Eclipse Circle Bloom + Curved Lime Arc Title',
    start: 0.0,
    end: 4.0,
    summary:
      'A crisp sunlit estate circle pops out of pitch black as two satellite monochrome circles bloom symmetrically behind it, while bold Acid-Lime curved typography ("ESTATES & COMPLEXES") traces along the right rim with a bottom-left circled (R) badge and editorial spec copy.',
    cameraSpec: 'Center circular portal pop → dual lateral eclipse expansion with arc-path text.',
    easingSpec: 'Elastic pop-in + smooth radial orbit sweep for curved perimeter typography.',
    shapeSpec: 'True circular clip portals on #000000, curved perimeter display lettering, lime (R) ring.',
    audioSpec: '102 BPM smooth editorial hip-hop groove with glossy vinyl-clean pluck hook.',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Estate Sandstone', hex: '#C6B9A5' },
    ],
  },
  {
    id: 'kdpmmg2-act-2',
    number: '02',
    title: '9-Portal Orbital Constellation · Body Corporates & HOAs',
    start: 4.0,
    end: 8.0,
    summary:
      'Lifts cleanly from below into a dramatic crimson-lit center portal surrounded by eight orbiting estate, roof, and exterior photo circles floating in pure black space beneath staggered bold white-and-lime typography: "BODY CORPORATE SPECIALISTS".',
    cameraSpec: 'Vertical lift → radial constellation bloom of 9 circular portals with gentle float.',
    easingSpec: 'Quintic radial burst + continuous micro-orbital drift across outer portals.',
    shapeSpec: 'Center crimson-tinted hero portal, 8 crisp satellite circles, flanking KDP badges.',
    audioSpec: 'Deep round sub-bass groove + crisp finger-snap percussion.',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Editorial Crimson', hex: '#991B1B' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpmmg2-act-3',
    number: '03',
    title: 'Floating Lime Spheres · Owner-Managed by Rico',
    start: 8.0,
    end: 12.0,
    summary:
      'Pans diagonally across a constellation of photographic portals and three bold solid Acid-Lime spheres drifting through deep black space, locking onto the crisp contractor portrait portal with bold split-title "OWNER-MANAGED / BY RICO" and direct-supervision spec note.',
    cameraSpec: 'Smooth diagonal orbital camera pan → lock-in on hero portrait & lime spheres.',
    easingSpec: 'Expo-out pan settle with subtle independent depth parallax on solid lime orbs.',
    shapeSpec: 'Solid #D2FF00 floating circles, crisp portrait circle, white + lime split display title.',
    audioSpec: 'Bouncy bass walk + airy synth swell across the diagonal pan.',
    swatches: [
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Charcoal Polo', hex: '#262A30' },
    ],
  },
  {
    id: 'kdpmmg2-act-4',
    number: '04',
    title: 'Emerald Spotlight Portal · Noordheuwel to Featherbrooke',
    start: 12.0,
    end: 16.0,
    summary:
      'Glides horizontally into an editorial emerald-tinted ribbed spotlight circle paired with a cascading cluster of sunlit West Rand suburb homes & estates, stamped with crisp bold "NOORDHEUWEL / TO FEATHERBROOKE" and top-left KDP badge.',
    cameraSpec: 'Horizontal sweep → dual-zone focal lock (hero spotlight left, 5-circle cluster right).',
    easingSpec: 'Quintic horizontal glide + staggered orbital settle on right cluster.',
    shapeSpec: 'Vertical-ribbed emerald editorial gel circle, crisp multi-size architectural circles.',
    audioSpec: 'Syncopated snare & hi-hat groove with bright chord accent.',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Editorial Emerald', hex: '#15803D' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpmmg2-act-5',
    number: '05',
    title: '3-Circle Architectural Carousel → Krugersdorp Painting ®',
    start: 16.0,
    end: KDP_MMG_CIRCLES_DURATION,
    summary:
      'Contracts briefly to a single center circle before expanding into the iconic 3-circle horizontal carousel that smoothly cycles featured West Rand projects beneath giant centered "KRUGERSDORP PAINTING ®", 076 471 9933, and circled lime arrow.',
    cameraSpec: 'Single-circle focus → symmetrical 3-portal carousel with smooth lateral slide-cycle.',
    easingSpec: 'Quartic bloom + gentle carousel rotation holding cleanly on final brand frame.',
    shapeSpec: '3 balanced circular portals, bold registered brand wordmark, lime dot + (→) footer.',
    audioSpec: 'Warm resolved hip-hop Rhodes chord with clean ring-out.',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Editorial Crimson', hex: '#991B1B' },
    ],
  },
];

// ---------------------------------------------------------------------------
// CLIP 3 — CRISP WHITE LIGHT-MODE BENTO + BLACK & ACID LIME · 19.50s
// Focus: Vacant Units, New Builds Only, Move-In Ready Turnovers & Free Quotes
// ---------------------------------------------------------------------------
export const KDP_MMG_LIGHT_ACTS: ActDefinition[] = [
  {
    id: 'kdpmmg3-act-1',
    number: '01',
    title: 'Pure White Dual Banners → Black & Lime Bento Split',
    start: 0.0,
    end: 3.9,
    summary:
      'Opens on gallery white (#FFFFFF) with two wide rounded photo banners (color empty new build on top, crisp B&W exterior below) that elastically slide right to reveal two jet-black cards: top KDP badge + URL pill, bottom circled (R) + "CLEAN AND VACANT" + long lime arrow.',
    cameraSpec: 'Stacked full-width banners on white → elastic rightward compression into 4 cards.',
    easingSpec: 'Quintic spring compression with synchronized text reveal & long arrow draw.',
    shapeSpec: 'Pure #FFFFFF canvas, jet-black #000000 rounded cards, Acid-Lime #D2FF00 badges & arrows.',
    audioSpec: '118 BPM upbeat nu-disco / funk bass groove with bright Rhodes chord hit.',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Jet Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Alabaster Wall', hex: '#EFECE6' },
    ],
  },
  {
    id: 'kdpmmg3-act-2',
    number: '02',
    title: 'Horizontal Wipe → "WE PAINT VACANT UNITS" Banner Lock',
    start: 3.9,
    end: 7.8,
    summary:
      'Glides horizontally on pure white into fresh dual banners before the top banner compresses right to reveal a bold jet-black card ("WE PAINT / VACANT UNITS" + "EMPTY ONLY" lime outline pill), anchored by a full-bleed color empty-interior banner with big lime dot & long arrow.',
    cameraSpec: 'Horizontal slide on white → top-row 2-panel split above full-width hero banner.',
    easingSpec: 'Expo horizontal wipe + snappy top-left black card expansion.',
    shapeSpec: 'Jet-black typography card, outlined acid-lime pill, bottom full-width sunlit banner.',
    audioSpec: 'Funky slap-bass riff + snappy disco clap on card lock.',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Jet Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Warm Sunlight', hex: '#E5DCCB' },
    ],
  },
  {
    id: 'kdpmmg3-act-3',
    number: '03',
    title: 'Vertical Push → Tall Craft Column + "NEW BUILDS"',
    start: 7.8,
    end: 11.7,
    summary:
      'Pushes up into dual banners that smoothly compress left as a tall right portrait card rises in with a circled lime arrow & editorial craft caption, while the left stack stamps bold lime "NEW BUILDS" above a sunlit facade with a 076 471 9933 lime pill.',
    cameraSpec: 'Vertical push-up → asymmetric 2-left + 1-tall-right light-mode bento.',
    easingSpec: 'Smooth quintic vertical transition + horizontal compression.',
    shapeSpec: 'Tall right portrait card, crisp B&W top banner + vivid color bottom banner.',
    audioSpec: 'Upbeat funk guitar-style pluck + tight four-on-the-floor kick.',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Jet Black', hex: '#000000' },
      { name: 'Cobalt Sky', hex: '#287BFF' },
    ],
  },
  {
    id: 'kdpmmg3-act-4',
    number: '04',
    title: '"MOVE-IN READY FINISH" + "THE EMPTY SPECIALISTS"',
    start: 11.7,
    end: 15.6,
    summary:
      'Slides cleanly into a full-width top hero banner stamped with bold lime "MOVE-IN / READY FINISH" and "NEW BUILDS" outline pill, while the bottom sunlit interior compresses right to expose a punchy jet-black card: "THE EMPTY SPECIALISTS" with circled lime arrow.',
    cameraSpec: 'Horizontal slide → full-width top hero + bottom 2-panel black-and-photo split.',
    easingSpec: 'Expo lateral slide + crisp bottom-left black card expansion.',
    shapeSpec: 'High-contrast top banner headline, jet-black staggered white stack, long bottom arrow.',
    audioSpec: 'Energetic disco drum fill into final showcase drop.',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Jet Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Warm Concrete', hex: '#D4CFC6' },
    ],
  },
  {
    id: 'kdpmmg3-act-5',
    number: '05',
    title: '5-Panel White-Canvas Finale → Free Quotes & 076 471 9933',
    start: 15.6,
    end: KDP_MMG_LIGHT_DURATION,
    summary:
      'Locks into the signature 5-panel light-mode closing bento on crisp #FFFFFF: top-left black card ("FREE SITE QUOTES" + URL pill), top-center photo with giant Acid-Lime circled (R), top-right sunlit roof card, bottom-left exterior with long lime arrow, and bottom-right bold black contact card ("076 471 9933" in acid lime + circled arrow).',
    cameraSpec: 'Vertical lift into balanced 3-top + 2-bottom 5-panel closing bento.',
    easingSpec: 'Quintic pop-in across all 5 panels settling cleanly for a 2.5s readable hold.',
    shapeSpec: '5-card gallery-white grid, giant circled (R) seal, high-impact phone & URL conversion.',
    audioSpec: 'Bright resolved major-9th funk chord stab with crisp reverb tail.',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Jet Black', hex: '#000000' },
      { name: 'Acid Lime', hex: '#D2FF00' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
];

export const KDP_MMG_DARK_4X5_ACTS: ActDefinition[] = KDP_MMG_DARK_ACTS.map((act, idx) => ({
  ...act,
  id: `kdpmmg1v-act-${idx + 1}`,
  cameraSpec: `Native 4:5 portrait bento layout — ${act.cameraSpec}`,
}));

export const KDP_MMG_CIRCLES_4X5_ACTS: ActDefinition[] = KDP_MMG_CIRCLES_ACTS.map((act, idx) => ({
  ...act,
  id: `kdpmmg2v-act-${idx + 1}`,
  cameraSpec: `Native 4:5 portrait orbital constellation — ${act.cameraSpec}`,
}));

export const KDP_MMG_LIGHT_4X5_ACTS: ActDefinition[] = KDP_MMG_LIGHT_ACTS.map((act, idx) => ({
  ...act,
  id: `kdpmmg3v-act-${idx + 1}`,
  cameraSpec: `Native 4:5 portrait light-mode bento — ${act.cameraSpec}`,
}));

export interface KdpMmgLayerFlags {
  photography: boolean;
  acidLimeAndCards: boolean;
  editorialUiBadges: boolean; // Pills, circled (R)/(C)/(→), oversized lime dots & long arrows
  bwToColorReveal: boolean; // Signature monochrome-to-color contrast wipes & spotlight gels
}

export const DEFAULT_KDP_MMG_LAYERS: KdpMmgLayerFlags = {
  photography: true,
  acidLimeAndCards: true,
  editorialUiBadges: true,
  bwToColorReveal: true,
};

export interface KdpMmgCustomCopy {
  monogram: string;
  pillBadge: string;
  scene1Line1: string;
  scene1Line2: string;
  scene2Line1: string;
  scene2Line2: string;
  scene2AccentWord: string;
  scene3Line1: string;
  scene3Line2: string;
  scene4Line1: string;
  scene4Line2: string;
  scene5Line1: string;
  scene5Line2: string;
  editorialCaption: string;
  phoneNumber: string;
  website: string;
  accentLimeHex: string;
  stageBgHex: string;
}

export const DEFAULT_KDP_MMG_DARK_COPY: KdpMmgCustomCopy = {
  monogram: 'KDP',
  pillBadge: 'KRUGERSDORPPAINTING.CO.ZA',
  scene1Line1: 'KRUGERSDORP',
  scene1Line2: 'EXTERIOR PAINTING',
  scene2Line1: 'ROOF',
  scene2Line2: 'COATING',
  scene2AccentWord: 'SEALED',
  scene3Line1: 'ZERO SHORTCUTS',
  scene3Line2: 'REQUIRED',
  scene4Line1: 'PREP, PRIME',
  scene4Line2: '& UV SHIELD',
  scene5Line1: 'FREE SITE',
  scene5Line2: 'QUOTES',
  editorialCaption:
    'EXTERIOR HOUSE PAINTING, TILED & IBR ROOF COATING AND WATERPROOFING ACROSS KRUGERSDORP & THE WEST RAND.',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  accentLimeHex: '#D2FF00',
  stageBgHex: '#000000',
};

export const DEFAULT_KDP_MMG_CIRCLES_COPY: KdpMmgCustomCopy = {
  monogram: 'KDP',
  pillBadge: 'ESTATES & HOAS',
  scene1Line1: 'ESTATES & COMPLEXES',
  scene1Line2: 'WEST RAND',
  scene2Line1: 'BODY CORPORATE',
  scene2Line2: 'SPECIALISTS',
  scene2AccentWord: 'HOAS',
  scene3Line1: 'OWNER-MANAGED',
  scene3Line2: 'BY RICO',
  scene4Line1: 'NOORDHEUWEL',
  scene4Line2: 'TO FEATHERBROOKE',
  scene5Line1: 'KRUGERSDORP',
  scene5Line2: 'PAINTING',
  editorialCaption:
    'TRUSTED BY BODY CORPORATES, HOAS AND COMPLEX TRUSTEES FOR CLEAN, ON-SCHEDULE EXTERIOR & ROOF REPAINTS.',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  accentLimeHex: '#D2FF00',
  stageBgHex: '#000000',
};

export const DEFAULT_KDP_MMG_LIGHT_COPY: KdpMmgCustomCopy = {
  monogram: 'KDP',
  pillBadge: 'EMPTY ONLY',
  scene1Line1: 'CLEAN',
  scene1Line2: 'AND VACANT',
  scene2Line1: 'WE PAINT',
  scene2Line2: 'VACANT UNITS',
  scene2AccentWord: 'EMPTY ONLY',
  scene3Line1: 'NEW',
  scene3Line2: 'BUILDS',
  scene4Line1: 'MOVE-IN',
  scene4Line2: 'READY FINISH',
  scene5Line1: 'FREE SITE',
  scene5Line2: 'QUOTES',
  editorialCaption:
    'WE PAINT VACANT UNITS AND NEW BUILDS ONLY — ZERO FURNITURE RISK, RAZOR-SHARP LINES AND FAST HANDOVERS.',
  phoneNumber: '076 471 9933',
  website: 'KRUGERSDORPPAINTING.CO.ZA',
  accentLimeHex: '#D2FF00',
  stageBgHex: '#FFFFFF',
};

function resolveAct(acts: ActDefinition[], duration: number, timeSec: number): ActDefinition {
  const t = ((timeSec % duration) + duration) % duration;
  for (let i = acts.length - 1; i >= 0; i--) {
    if (t >= acts[i].start) return acts[i];
  }
  return acts[0];
}

export const getActiveKdpMmgDarkAct = (t: number) =>
  resolveAct(KDP_MMG_DARK_ACTS, KDP_MMG_DARK_DURATION, t);
export const getActiveKdpMmgCirclesAct = (t: number) =>
  resolveAct(KDP_MMG_CIRCLES_ACTS, KDP_MMG_CIRCLES_DURATION, t);
export const getActiveKdpMmgLightAct = (t: number) =>
  resolveAct(KDP_MMG_LIGHT_ACTS, KDP_MMG_LIGHT_DURATION, t);
export const getActiveKdpMmgDark4x5Act = (t: number) =>
  resolveAct(KDP_MMG_DARK_4X5_ACTS, KDP_MMG_DARK_DURATION, t);
export const getActiveKdpMmgCircles4x5Act = (t: number) =>
  resolveAct(KDP_MMG_CIRCLES_4X5_ACTS, KDP_MMG_CIRCLES_DURATION, t);
export const getActiveKdpMmgLight4x5Act = (t: number) =>
  resolveAct(KDP_MMG_LIGHT_4X5_ACTS, KDP_MMG_LIGHT_DURATION, t);
