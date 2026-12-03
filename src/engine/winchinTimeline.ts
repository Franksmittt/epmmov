import { ActDefinition } from './timeline';

// =============================================================================
// WINCH-IN (PTY) LTD — BRAND PALETTE (SAMPLED FROM OFFICIAL STEEL BADGE LOGO)
// =============================================================================
export const WINCHIN_COLORS = {
  safetyYellow: '#F5E600',
  mustardYellow: '#E5B81A',
  matteBlack: '#0A0A0C',
  charcoalSteel: '#16171B',
  crimson: '#D91E24',
  runvaMaroon: '#8E1B1F',
  brushedSilver: '#C6C9CC',
  archivalPaper: '#F3F0EC',
  pureWhite: '#FFFFFF',
  inkDark: '#121316',
  inkMuted: '#5B6068',
  ip67Cyan: '#25B8E8',
} as const;

export const WINCHIN_LOGO_URL =
  '/assets/aistudio/536a9129-ee14-4fcd-aa85-63a4d62fb990_677fadf2.png';

// =============================================================================
// PROJECT 10 — WINCH-IN AD 01: MCC PRICE AMBUSH (17.0s, 9:16)
// =============================================================================
export const WINCHIN_AD1_DURATION = 17.0;
export const WINCHIN_AD1_FRAMES = 1020;

export interface WinchInAd1LayerFlags {
  stompHook: boolean;
  barbellWipe: boolean;
  telemetryCounter: boolean;
  specIcons: boolean;
  inlineBundleSplit: boolean;
  spectrumEndcard: boolean;
}

export const DEFAULT_WINCHIN_AD1_LAYERS: WinchInAd1LayerFlags = {
  stompHook: true,
  barbellWipe: true,
  telemetryCounter: true,
  specIcons: true,
  inlineBundleSplit: true,
  spectrumEndcard: true,
};

export interface WinchInAd1Copy {
  rivalPrice: string;
  mccPrice: string;
  savingsBadge: string;
  vehiclesLine: string;
  bundleTotal: string;
  ctaText: string;
}

export const DEFAULT_WINCHIN_AD1_COPY: WinchInAd1Copy = {
  rivalPrice: 'R66,995',
  mccPrice: 'R24,995',
  savingsBadge: 'SAVE R41,000+',
  vehiclesLine: 'HILUX GD-6 · TRAVO · LC79 · RANGER T9',
  bundleTotal: 'R46,485',
  ctaText: 'WHATSAPP FOR FITTED QUOTE',
};

export const WINCHIN_AD1_ACTS: ActDefinition[] = [
  {
    id: 'wi1-act-1',
    number: '01',
    title: '125 BPM Price-Ambush Stomp',
    start: 0.0,
    end: 2.4,
    summary:
      'High-impact 125 BPM matte-black and safety-yellow kinetic stomp cuts confront South African bakkie owners immediately: "WHY PAY" → "R66,995" → "FOR A BARE" → "BULLBAR?"',
    cameraSpec: '4× percussive slam-zooms (1.32× → 1.00×) with 100 ms polarity flash on the R66,995 figure.',
    easingSpec: 'Emphasised Easing cubic-bezier(0.38, 0.00, 0.04, 1.00) on every stomp beat.',
    shapeSpec: 'Bold Archivo ExtraBold uppercase lockups framed by crimson hazard rules.',
    audioSpec: '125 BPM kick-stomp & anvil impact hits locked to each cut.',
    swatches: [
      { name: 'Matte Black', hex: '#0A0A0C' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'MCC Crimson', hex: '#D91E24' },
    ],
  },
  {
    id: 'wi1-act-2',
    number: '02',
    title: '180° Barbell Wipe & Price Roll',
    start: 2.4,
    end: 5.4,
    summary:
      'A 180° motion-blurred barbell propeller wipe slices the R66,995 rival bar into clean archival paper, revealing the MCC Post Type Steel Bullbar and a frosted telemetry counter rolling R66,995 down to R24,995.',
    cameraSpec: 'Full-frame angular polar wipe into calm studio hero composition.',
    easingSpec: '5-tap motion-blurred rotational sweep (2.40s–3.15s) + decelerating odometer price roll.',
    shapeSpec: 'Studio-shaded MCC Post Type triple-hoop steel bullbar (or uploaded photo) + frosted glass savings readout.',
    audioSpec: 'Propeller whoosh sweep into crisp digital counter ratchet & low lock chime.',
    swatches: [
      { name: 'Archival Paper', hex: '#F3F0EC' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'Steel Ink', hex: '#121316' },
    ],
  },
  {
    id: 'wi1-act-3',
    number: '03',
    title: 'What’s In The Box Opposing Slides',
    start: 5.4,
    end: 10.6,
    summary:
      'Exposes rival hidden extras using opposing horizontal slide headlines paired with animated vector engineering icons: ADR69 Airbag Tested, Bumper Lights & 3× Bash Plates Included, and 12,000 lb Winch Cradle Built In.',
    cameraSpec: 'Three crisp 1.73s feature plates with alternating dark/paper polarity and opposing slide vectors.',
    easingSpec: 'Line 1 slides from right (+160 px → 0), Line 2 slides from left (-160 px → 0) on Emphasised Easing.',
    shapeSpec: 'Precision line-art shield, twin LED pod + skidplate, and heavy-duty winch cradle technical icons.',
    audioSpec: 'Synced steel-shutter ticks and crisp low-mid punch on each spec reveal.',
    swatches: [
      { name: 'Charcoal Steel', hex: '#16171B' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'MCC Crimson', hex: '#D91E24' },
    ],
  },
  {
    id: 'wi1-act-4',
    number: '04',
    title: 'Inline Card-Split Front-End Bundle',
    start: 10.6,
    end: 13.8,
    summary:
      'AutoStore-style inline typography splits apart horizontally to drop in three hardware cards—MCC Bar (R25,995) + Runva 11XPS (R14,495) + 9" W-Spotties (R5,995) = R46,485—still R20,510 cheaper than ONE bare ARB Summit bar.',
    cameraSpec: 'Horizontal card-rail expansion with crisp vertical rhythm.',
    easingSpec: 'Fluid mechanical ease cubic-bezier(0.22, 1, 0.36, 1) parting headline and expanding 3 cards.',
    shapeSpec: 'Three chamfered steel product cards + bold crimson comparison callout bar.',
    audioSpec: 'Three ascending card-snap transients into warm harmonic chord.',
    swatches: [
      { name: 'Archival Paper', hex: '#F3F0EC' },
      { name: 'MCC Crimson', hex: '#D91E24' },
      { name: 'Safety Yellow', hex: '#F5E600' },
    ],
  },
  {
    id: 'wi1-act-5',
    number: '05',
    title: '10-Bar Spectrum Wipe & Official Badge',
    start: 13.8,
    end: 17.0,
    summary:
      'A 10-bar safety-yellow and crimson accordion spectrum morph sweeps cleanly into matte black, unveiling the official Winch-In / MCC / Runva steel badge, Sole SA Importer credentials, and WhatsApp Quote CTA.',
    cameraSpec: 'Radial accordion transition into locked brand endcard with subtle metallic sheen sweep.',
    easingSpec: 'Staggered 10-column accordion expand + crisp badge scale-settle (1.08× → 1.00×).',
    shapeSpec: 'Official Winch-In steel emblem PNG, Alrode warehouse authority bar & high-contrast CTA pill.',
    audioSpec: 'Full accordion swell resolving into deep sub-bass brand impact.',
    swatches: [
      { name: 'Matte Black', hex: '#0A0A0C' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'Brushed Silver', hex: '#C6C9CC' },
    ],
  },
];

export function getActiveWinchInAd1Act(timeSec: number): ActDefinition {
  const t = ((timeSec % WINCHIN_AD1_DURATION) + WINCHIN_AD1_DURATION) % WINCHIN_AD1_DURATION;
  return (
    WINCHIN_AD1_ACTS.find((a) => t >= a.start && t < a.end) ??
    WINCHIN_AD1_ACTS[WINCHIN_AD1_ACTS.length - 1]
  );
}

// =============================================================================
// PROJECT 11 — WINCH-IN AD 02: RUNVA IP67 PROOF (15.0s, 9:16)
// =============================================================================
export const WINCHIN_AD2_DURATION = 15.0;
export const WINCHIN_AD2_FRAMES = 900;

export interface WinchInAd2LayerFlags {
  waterForcefield: boolean;
  macroSlamBlur: boolean;
  counterPanDetails: boolean;
  elasticBentoWall: boolean;
  polarityFlash: boolean;
  badgeEndcard: boolean;
}

export const DEFAULT_WINCHIN_AD2_LAYERS: WinchInAd2LayerFlags = {
  waterForcefield: true,
  macroSlamBlur: true,
  counterPanDetails: true,
  elasticBentoWall: true,
  polarityFlash: true,
  badgeEndcard: true,
};

export interface WinchInAd2Copy {
  hookLine1: string;
  hookLine2: string;
  modelName: string;
  priceTag: string;
  savingsSub: string;
  ctaText: string;
}

export const DEFAULT_WINCHIN_AD2_COPY: WinchInAd2Copy = {
  hookLine1: 'WATER KILLS MOST WINCHES.',
  hookLine2: 'NOT RUNVA.',
  modelName: 'RUNVA 11XPS ADVENTURE',
  priceTag: 'R14,495',
  savingsSub: 'SAVE R10,000 VS WARN VR EVO 12S',
  ctaText: 'ORDER DIRECT · WINCH-IN.CO.ZA',
};

export const WINCHIN_AD2_ACTS: ActDefinition[] = [
  {
    id: 'wi2-act-1',
    number: '01',
    title: 'IP67 Water-Ingress Forcefield',
    start: 0.0,
    end: 3.0,
    summary:
      '180 turbulent water droplets surge across a dark steel stage and violently deflect off an expanding safety-yellow IP67 1M DEPTH radial forcefield shockwave: "WATER KILLS MOST WINCHES." → "NOT RUNVA."',
    cameraSpec: 'Locked dark industrial stage with radial shockwave ripple.',
    easingSpec: 'Deterministic physics repulsion forcefield + crisp kinetic type snap.',
    shapeSpec: '180 water particles, double-ring yellow IP67 seal gauge & bold uppercase display type.',
    audioSpec: 'Filtered water-rush noise cut dead by a heavy sub-bass forcefield thud.',
    swatches: [
      { name: 'Matte Black', hex: '#0A0A0C' },
      { name: 'IP67 Water', hex: '#25B8E8' },
      { name: 'Safety Yellow', hex: '#F5E600' },
    ],
  },
  {
    id: 'wi2-act-2',
    number: '02',
    title: '3.6× Macro Winch Slam-Out',
    start: 3.0,
    end: 5.8,
    summary:
      'Havoline-inspired 3.6× motion-blurred macro slam-out locks cleanly onto the Runva Adventure Series 11XPS synthetic winch backlit by a warm golden-yellow studio halo.',
    cameraSpec: 'High-velocity 3.6× → 1.0× optical pull-back with 7-tap radial motion smear.',
    easingSpec: 'Exponential deceleration slam (3.00s–3.45s) into subtle 3% macro float.',
    shapeSpec: 'Precision-rendered Runva 11XPS drum, yellow synthetic rope & hawse fairlead (or uploaded PNG).',
    audioSpec: 'Heavy hydraulic slam-in with metallic clutch click.',
    swatches: [
      { name: 'Charcoal Steel', hex: '#16171B' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'Runva Crimson', hex: '#8E1B1F' },
    ],
  },
  {
    id: 'wi2-act-3',
    number: '03',
    title: 'Counter-Panning In-Box Kit Glides',
    start: 5.8,
    end: 8.8,
    summary:
      'Opposing -115 px/s left and +88 px/s right close-up detail bands showcase everything included in the box: 11,000 lb Synthetic Rope, USB-C Torch Wireless Remote, Snatch Block & Battery Isolator Switch.',
    cameraSpec: 'Continuous counter-panning macro strips with crisp typographic labels.',
    easingSpec: 'Constant-velocity opposing parallax sweeps with Emphasised Easing entry/exit.',
    shapeSpec: 'Three architectural hardware detail plates with crimson & yellow telemetry callouts.',
    audioSpec: 'Rhythmic mechanical clicks synced to each kit callout.',
    swatches: [
      { name: 'Archival Paper', hex: '#F3F0EC' },
      { name: 'Matte Black', hex: '#0A0A0C' },
      { name: 'Safety Yellow', hex: '#F5E600' },
    ],
  },
  {
    id: 'wi2-act-4',
    number: '04',
    title: 'Elastic 3-Tile Warranty Bento Wall',
    start: 8.8,
    end: 12.0,
    summary:
      'A Skyscanner-inspired elastic bento grid dynamically expands each column weight in sequence to prove Winch-In’s three trust moats: Lifetime Mechanical, 5-Year Electrical (Water Covered), and Alrode Spares Shelf.',
    cameraSpec: 'Live elastic bento layout morphing across 3 vertical proof tiles.',
    easingSpec: 'Emphasised Easing column-weight transfers every 1.05s.',
    shapeSpec: 'High-contrast black, yellow, and crimson bento modules with live animated line icons.',
    audioSpec: 'Three taut elastic synth pulses locked to each tile expansion.',
    swatches: [
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'MCC Crimson', hex: '#D91E24' },
      { name: 'Charcoal Steel', hex: '#16171B' },
    ],
  },
  {
    id: 'wi2-act-5',
    number: '05',
    title: 'Polarity Flash Price & Winch-In Badge',
    start: 12.0,
    end: 15.0,
    summary:
      'A crisp black ↔ white optical polarity flash punches R14,495 INCL. VAT (Save R10,000 vs Warn VR EVO 12S) before rising cleanly into the official Winch-In / MCC / Runva steel badge.',
    cameraSpec: '120 ms polarity invert into locked endcard with specular badge sweep.',
    easingSpec: 'Vertical rocket rise into damped brand hold.',
    shapeSpec: 'Giant tabular ZAR price lockup + official Winch-In steel emblem PNG.',
    audioSpec: 'Stomp polarity flash hit resolving into resonant bass tail.',
    swatches: [
      { name: 'Matte Black', hex: '#0A0A0C' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Safety Yellow', hex: '#F5E600' },
    ],
  },
];

export function getActiveWinchInAd2Act(timeSec: number): ActDefinition {
  const t = ((timeSec % WINCHIN_AD2_DURATION) + WINCHIN_AD2_DURATION) % WINCHIN_AD2_DURATION;
  return (
    WINCHIN_AD2_ACTS.find((a) => t >= a.start && t < a.end) ??
    WINCHIN_AD2_ACTS[WINCHIN_AD2_ACTS.length - 1]
  );
}

// =============================================================================
// PROJECT 12 — WINCH-IN AD 03: BUILT FOR AFRICA (14.0s, 9:16)
// =============================================================================
export const WINCHIN_AD3_DURATION = 14.0;
export const WINCHIN_AD3_FRAMES = 840;

export interface WinchInAd3LayerFlags {
  promptBoxIntro: boolean;
  splitOpenCards: boolean;
  posterDissolveSun: boolean;
  wideGlidingType: boolean;
  maskedSpecStrip: boolean;
  vintageFilmDust: boolean;
}

export const DEFAULT_WINCHIN_AD3_LAYERS: WinchInAd3LayerFlags = {
  promptBoxIntro: true,
  splitOpenCards: true,
  posterDissolveSun: true,
  wideGlidingType: true,
  maskedSpecStrip: true,
  vintageFilmDust: true,
};

export interface WinchInAd3Copy {
  searchPrompt: string;
  posterTitle: string;
  posterSub: string;
  specStrip: string;
  ctaText: string;
}

export const DEFAULT_WINCHIN_AD3_COPY: WinchInAd3Copy = {
  searchPrompt: '60-second camp setup SA',
  posterTitle: 'WINCH-IN',
  posterSub: 'BUILT FOR AFRICA',
  specStrip: 'ADR69 | IP67 | ALRODE',
  ctaText: 'ONE-STOP OVERLANDING · RENT-TO-BUY',
};

export const WINCHIN_AD3_ACTS: ActDefinition[] = [
  {
    id: 'wi3-act-1',
    number: '01',
    title: '2.5D Prompt Box & Send Launch',
    start: 0.0,
    end: 3.1,
    summary:
      'Opens on the glowing 2.5D glassmorphic prompt bar infused with Winch-In safety-yellow and crimson orbiting bloom, typing "60-second camp setup SA" as the custom vector pointer glides in and clicks Send (↑).',
    cameraSpec: '2.5D subtle Dutch-roll push-in (1.00× → 1.12×) snapping forward on click.',
    easingSpec: 'Stepped organic keystroke typing + Bézier cursor spline + crisp 180 ms button press.',
    shapeSpec: 'Dark obsidian prompt bar, orbiting safety-yellow/crimson aura, circular yellow Send (↑) button.',
    audioSpec: 'Crisp tactile mechanical keystrokes + warm click launch sweep.',
    swatches: [
      { name: 'Matte Black', hex: '#0A0A0C' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'MCC Crimson', hex: '#D91E24' },
    ],
  },
  {
    id: 'wi3-act-2',
    number: '02',
    title: 'Alternating H/V Split-Open Overland Cards',
    start: 3.1,
    end: 8.3,
    summary:
      'Three bold archival-paper typography cards split cleanly open (Horizontal → Vertical → Horizontal) to reveal Winch-In’s overlanding range: Wild Land Desert Cruiser 140 RTT (R35,995), Flex KID75 Dual-Zone -20°C Fridge (R9,999), and Predator Roof Racks.',
    cameraSpec: 'Full-bleed split-open shutter reveals with subtle dolly drift on each studio plate.',
    easingSpec: 'Emphasised Easing split doors revealing animated RTT gas struts & live -20°C dual readout.',
    shapeSpec: 'Clean paper title plates splitting onto dark studio overlanding hardware renders (or uploaded photos).',
    audioSpec: 'Alternating crisp shutter splits & rhythmic groove pulses.',
    swatches: [
      { name: 'Archival Paper', hex: '#F3F0EC' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'Charcoal Steel', hex: '#16171B' },
    ],
  },
  {
    id: 'wi3-act-3',
    number: '03',
    title: 'Mustard → Paper Dissolve & Bakkie Whip',
    start: 8.3,
    end: 10.6,
    summary:
      'Channeling our 1968 Charger study into Winch-In’s world: a crisp 100 ms yellow → archival paper dissolve locks to an 88% speed-graph vertical whip of a kitted overland bakkie, while a constant-radius 61° diagonal yellow sun rises behind the canopy.',
    cameraSpec: 'Vertical hero whip (+250 px → 0 px) revealing reflective studio concrete.',
    easingSpec: '100 ms linear yellow → paper dissolve + monotone Hermite whip + diagonal sun ascent.',
    shapeSpec: 'Kitted dark-charcoal overland bakkie with MCC bar & RTT, 172 px mustard sun disc & 15 fps 16 mm dust.',
    audioSpec: 'Warm analog sub-swell + linen paper whoosh locked to the whip apex.',
    swatches: [
      { name: 'Mustard Gold', hex: '#E5B81A' },
      { name: 'Archival Paper', hex: '#F3F0EC' },
      { name: 'Steel Ink', hex: '#121316' },
    ],
  },
  {
    id: 'wi3-act-4',
    number: '04',
    title: 'Gliding Poster Type, Masked Specs & Badge',
    start: 10.6,
    end: 14.0,
    summary:
      'Wide-extended WINCH-IN and flush-right BUILT FOR AFRICA glide right-to-left while the tire-anchored side-profile overland rig pops up above overflow-masked ADR69 | IP67 | ALRODE specs and the official Winch-In steel badge.',
    cameraSpec: 'Balanced 9:16 editorial poster lockup alive with 15 fps 16 mm archival film dust.',
    easingSpec: 'Per-character tracking glide (+32 px → 0), bottom-anchored S-curve scale pop & masked downward token drop.',
    shapeSpec: 'Wide extended display typography, masked spec bar, and official Winch-In / MCC / Runva emblem PNG.',
    audioSpec: 'Crisp letterpress spec clicks into warm archival brand resolution.',
    swatches: [
      { name: 'Archival Paper', hex: '#F3F0EC' },
      { name: 'Safety Yellow', hex: '#F5E600' },
      { name: 'MCC Crimson', hex: '#D91E24' },
    ],
  },
];

export function getActiveWinchInAd3Act(timeSec: number): ActDefinition {
  const t = ((timeSec % WINCHIN_AD3_DURATION) + WINCHIN_AD3_DURATION) % WINCHIN_AD3_DURATION;
  return (
    WINCHIN_AD3_ACTS.find((a) => t >= a.start && t < a.end) ??
    WINCHIN_AD3_ACTS[WINCHIN_AD3_ACTS.length - 1]
  );
}
