import { ActDefinition } from './timeline';

// Forensically measured tempo & downbeat grid of moodmode_Trap_short-01_49sec_9c1ad328.mp3
// Exact tempo: 106.0 BPM · 1 beat = 0.566038s · 1 bar (4 beats) = 2.264151s
// Structure:
//   Bar  8 (15.849s – 18.113s): Pre-drop buildup + dramatic silence dip -> Act 00 Kinetic Slam Intro
//   Bar  9 (18.113s – 27.170s): MASSIVE BRASS/808 DROP + Bar 12 pocket breakdown -> Acts 01–04 3D Showcase
//   Bar 13 (27.170s – 31.698s): Groove relaunch (2 bars) -> Act 05 Solo Spotlight: Khalas Crew (Free)
//   Bar 15 (31.698s – 36.226s): Driving trap groove (2 bars) -> Act 06 Solo Spotlight: Founders (R499)
//   Bar 17 (36.226s – 40.755s): MONSTER 91%-BASS STUTTER CLIMAX (2 bars) -> Act 07 Solo Spotlight: Black Card (R299/yr)
//   Bar 19 (40.755s – 45.283s): Final climax + Bar 21 (45.283s) REAL ENDING SLAM + natural tail -> Act 08 Outro
export const METAL_CARDS_BPM = 106;
export const METAL_CARDS_BEAT = 60 / METAL_CARDS_BPM; // 0.566038s
export const METAL_CARDS_BAR = METAL_CARDS_BEAT * 4; // 2.264151s

export const METAL_CARDS_AUDIO_URL =
  '/assets/aistudio/moodmode_Trap_short-01_49sec_9c1ad328.mp3';
export const METAL_CARDS_AUDIO_OFFSET = METAL_CARDS_BAR * 7; // 15.849057s (Bar 8 downbeat)

export const METAL_CARDS_INTRO_DURATION = METAL_CARDS_BAR; // 2.264151s (Bar 8)
export const METAL_CARDS_CORE_DURATION = 9.833333; // Untouched 148-frame 3D choreography internal duration
export const METAL_CARDS_SHOWCASE_DURATION = METAL_CARDS_BAR * 4; // 9.056604s (Bars 9–12, crisp 1.086x 106-BPM tempo-lock)
export const METAL_CARDS_SPOTLIGHT_START =
  METAL_CARDS_INTRO_DURATION + METAL_CARDS_SHOWCASE_DURATION; // 11.320755s (Bar 13)
export const METAL_CARDS_SOLO_DURATION = METAL_CARDS_BAR * 2; // 4.528302s (2 full trap bars per solo card)
export const METAL_CARDS_CREW_START = METAL_CARDS_SPOTLIGHT_START; // 11.321s (Bars 13–14)
export const METAL_CARDS_FOUNDERS_START = METAL_CARDS_CREW_START + METAL_CARDS_SOLO_DURATION; // 15.849s (Bars 15–16)
export const METAL_CARDS_BLACK_START = METAL_CARDS_FOUNDERS_START + METAL_CARDS_SOLO_DURATION; // 20.377s (Bars 17–18, Climax!)
export const METAL_CARDS_OUTRO_START = METAL_CARDS_BLACK_START + METAL_CARDS_SOLO_DURATION; // 24.906s (Bars 19–21)
export const METAL_CARDS_FINAL_SLAM_TIME = METAL_CARDS_OUTRO_START + METAL_CARDS_BAR * 2; // 29.434s (Bar 21 = Track 45.283s final slam!)
export const METAL_CARDS_DURATION = 30.75; // Ends cleanly at Track 46.599s after the natural cymbal tail
export const METAL_CARDS_TOTAL_FRAMES = 1845; // 30.75s @ 60fps
export const METAL_CARDS_REFERENCE_URL =
  '/assets/aistudio/72f388f4e427483bf88103e7974f0ed6_720w_3185f040.mp4';

export type MetalCardsSlotKey =
  | 'card1Front'
  | 'card1Back'
  | 'card2Front'
  | 'card2Back'
  | 'card3Front'
  | 'card3Back';

export type MetalCardsImages = Partial<Record<MetalCardsSlotKey, HTMLImageElement | null>>;
export type MetalCardsUrls = Partial<Record<MetalCardsSlotKey, string | null>>;

export interface MetalCardsSlotMeta {
  key: MetalCardsSlotKey;
  cardIndex: 1 | 2 | 3;
  cardLabel: string;
  side: 'Front' | 'Back';
  accentHex: string;
  roleHint: string;
}

export const METAL_CARDS_SLOTS: MetalCardsSlotMeta[] = [
  {
    key: 'card1Front',
    cardIndex: 1,
    cardLabel: 'Card 1 · Khalas Founders (Black & Gold)',
    side: 'Front',
    accentHex: '#d8b467',
    roleHint: 'Lead solo hero, Founders spotlight & middle centerpiece in finale stack',
  },
  {
    key: 'card1Back',
    cardIndex: 1,
    cardLabel: 'Card 1 · Khalas Founders (Black & Gold)',
    side: 'Back',
    accentHex: '#d8b467',
    roleHint: 'Bay QR & collector details revealed during 3D orbital carousel',
  },
  {
    key: 'card2Front',
    cardIndex: 2,
    cardLabel: 'Card 2 · Khalas Crew (Brushed Titanium)',
    side: 'Front',
    accentHex: '#cbd5e1',
    roleHint: 'Digital pass — Crew solo spotlight & top card in finale stack',
  },
  {
    key: 'card2Back',
    cardIndex: 2,
    cardLabel: 'Card 2 · Khalas Crew (Brushed Titanium)',
    side: 'Back',
    accentHex: '#cbd5e1',
    roleHint: 'Bay QR & vehicle profile revealed during 3D orbital carousel',
  },
  {
    key: 'card3Front',
    cardIndex: 3,
    cardLabel: 'Card 3 · Khalas Black Card (Carbon & Yellow)',
    side: 'Front',
    accentHex: '#facc15',
    roleHint: 'Annual renewing pass — Black Card spotlight & foreground card in stack',
  },
  {
    key: 'card3Back',
    cardIndex: 3,
    cardLabel: 'Card 3 · Khalas Black Card (Carbon & Yellow)',
    side: 'Back',
    accentHex: '#facc15',
    roleHint: 'Bay QR & benefits wallet revealed during 3D orbital carousel',
  },
];

export interface MetalCardsLayerFlags {
  anisotropicMetal: boolean;
  studioKeySweep: boolean;
  crimsonBackdrop: boolean;
  metallicBevelRim: boolean;
  customArtworkSheen: boolean;
  headerAndFooter: boolean;
  introAndOutro: boolean;
  soloSpotlights: boolean;
}

export const DEFAULT_METAL_CARDS_LAYERS: MetalCardsLayerFlags = {
  anisotropicMetal: true,
  studioKeySweep: true,
  crimsonBackdrop: true,
  metallicBevelRim: true,
  customArtworkSheen: true,
  headerAndFooter: true,
  introAndOutro: true,
  soloSpotlights: true,
};

export interface MetalCardsCustomCopy {
  brandName: string;
  networkLabel: string;
  cardNumber: string;
  validThru: string;
  cvv: string;
  serviceLine: string;
  introSubtitle: string;
  outroCta: string;
  outroWebsite: string;
}

export const DEFAULT_METAL_CARDS_COPY: MetalCardsCustomCopy = {
  brandName: 'KHALAS',
  networkLabel: 'It pays to belong.',
  cardNumber: '0027 / 1000',
  validThru: '09/27',
  cvv: '001247',
  serviceLine: "More than fitment. It's a lifestyle.",
  introSubtitle: '3 Cards. 1 Club.',
  outroCta: 'Join the Crew',
  outroWebsite: 'khalas.co.za',
};

// Showcase internal act ratios mapped cleanly across Bars 9–12 (9.057s @ 106 BPM)
const SHOWCASE_SCALE = METAL_CARDS_SHOWCASE_DURATION / METAL_CARDS_CORE_DURATION;
const ACT1_END = +(METAL_CARDS_INTRO_DURATION + 2.35 * SHOWCASE_SCALE).toFixed(3); // 4.429s (Bar 10)
const ACT2_END = +(METAL_CARDS_INTRO_DURATION + 3.53 * SHOWCASE_SCALE).toFixed(3); // 5.515s (Bar 10.3 snare)
const ACT3_END = +(METAL_CARDS_INTRO_DURATION + 7.07 * SHOWCASE_SCALE).toFixed(3); // 8.776s (Bar 12 pocket dip)

export const METAL_CARDS_ACTS: ActDefinition[] = [
  {
    id: 'mc-act-0',
    number: '00',
    title: 'Intro · Pre-Drop Build (Bar 8)',
    start: 0.0,
    end: +METAL_CARDS_INTRO_DURATION.toFixed(3),
    summary:
      '0.00–2.26s (Track 15.85–18.11s) · Rides the exact 1-bar buildup & silence dip before the drop: Beat 1 "MORE THAN FITMENT." → Beat 2 "IT\'S A LIFESTYLE." → Beats 3–4 "KHALAS · 3 CARDS. 1 CLUB." launching straight into the 18.11s main drop.',
    cameraSpec: 'Punchy 106-BPM kinetic slam cuts sized for instant vertical mobile impact',
    easingSpec: 'Impact scale snap (1.18 → 1.00) locked dead-on every 0.566s beat',
    shapeSpec: 'Bold Archivo 800 & Plus Jakarta Sans typography with 1-2-3 metallic tier bars',
    audioSpec: 'Track Bar 8 (15.85–18.11s): 4-beat trap buildup & dramatic pre-drop dip',
    swatches: [
      { name: 'Velvet Void', hex: '#000000' },
      { name: 'Founders Gold', hex: '#E2C175' },
      { name: 'Crew Titanium', hex: '#D4D8E0' },
      { name: 'Black Card Yellow', hex: '#FACC15' },
    ],
  },
  {
    id: 'mc-act-1',
    number: '01',
    title: '3D Drop · Founders Emergence (Bar 9)',
    start: +METAL_CARDS_INTRO_DURATION.toFixed(3),
    end: ACT1_END,
    summary:
      '2.26–4.43s (Track 18.11–20.28s) · SLAMS in dead-on the massive 18.11s brass/808 drop as the 3D WebGL Founders card emerges from shadow under sweeping studio light, framed by "3 Distinct Cards." above.',
    cameraSpec: '9:16 Three.js PerspectiveCamera (36° FOV, Z = 14.6) with clean mobile safe zones',
    easingSpec: '1:1 forensic 3D emergence tempo-locked (1.086×) to 106 BPM Bar 9',
    shapeSpec: 'Extruded ISO metallic slab with brushed black aluminium & 24K gold engraving',
    audioSpec: 'Track Bar 9 (18.11–20.38s): MASSIVE distorted trap brass & 808 main drop',
    swatches: [
      { name: 'Anodized Obsidian', hex: '#0E1014' },
      { name: 'Founders 24K Gold', hex: '#E2C175' },
      { name: 'Studio Void', hex: '#000000' },
      { name: 'Oxblood Vignette', hex: '#5C0616' },
    ],
  },
  {
    id: 'mc-act-2',
    number: '02',
    title: '3D Showcase · Tilt-Back & Edge Lock (Bar 10)',
    start: ACT1_END,
    end: ACT2_END,
    summary:
      '4.43–5.52s (Track 20.28–21.36s) · Founders pitches -68° backward right on Bar 10, igniting its machined 24K gold beveled edge before snapping upright on the snare.',
    cameraSpec: 'Untouched rx: -1.5° → -70° → 0° pitch-back with 2.55× rim boost',
    easingSpec: 'easeInOutCubic upward pitch-back → poised hover → easeOutQuart snare lock',
    shapeSpec: 'High-metalness extruded gold bevel rim catches studio softbox strips edge-on',
    audioSpec: 'Track Bar 10 (20.38–21.51s): Heavy 808 roll & crisp trap snare snap',
    swatches: [
      { name: 'Gold Bevel Glint', hex: '#F4DFAA' },
      { name: 'Silhouette Black', hex: '#0B0C0E' },
      { name: 'Dark Studio Floor', hex: '#28030A' },
      { name: 'Champagne Rim', hex: '#D8B467' },
    ],
  },
  {
    id: 'mc-act-3',
    number: '03',
    title: '3D Showcase · 3-Card Orbital Carousel (Bar 11)',
    start: ACT2_END,
    end: ACT3_END,
    summary:
      '5.52–8.78s (Track 21.36–24.63s) · All three Khalas cards unfurl into the synchronized 3D vertical carousel revealing every front face & Bay Scan QR back, dipping into shadow right on the Bar 12 breakdown.',
    cameraSpec: 'Camera pulls gently to Z = 15.8 while all 3 cards orbit cleanly between header & footer',
    easingSpec: '3-card 120°-phased orbital carousel synced across Bar 11 into the Bar 12 pocket dip',
    shapeSpec: 'All 3 bespoke 2048px substrates (Black Aluminium, Brushed Titanium, Forged Carbon)',
    audioSpec: 'Track Bar 11 (21.51–24.91s): Full-power drop phrase dipping into Bar 12 pocket break',
    swatches: [
      { name: 'Founders Gold', hex: '#E2C175' },
      { name: 'Crew Titanium', hex: '#D4D8E0' },
      { name: 'Black Card Yellow', hex: '#FACC15' },
      { name: 'Forged Carbon', hex: '#181A1F' },
    ],
  },
  {
    id: 'mc-act-4',
    number: '04',
    title: '3D Showcase · Stacked Trio Hero (Bar 12)',
    start: ACT3_END,
    end: +METAL_CARDS_SPOTLIGHT_START.toFixed(3),
    summary:
      '8.78–11.32s (Track 24.63–27.17s) · Studio lights rise out of the Bar 12 pocket breather onto the iconic +16.2° stacked trio hero fan ("Meet All 3 Cards."), building directly into the Bar 13 groove relaunch.',
    cameraSpec: 'Staggered Z-layer stack tilted +16.2° with generous margins',
    easingSpec: 'easeOutCubic light rise + easeOutQuart fan settlement peaking at Bar 13',
    shapeSpec: 'Unified anisotropic sunburst across Crew, Founders & Black Card',
    audioSpec: 'Track Bar 12 (24.91–27.17s): Stripped-back percussion pocket & vocal "Yeah!" launch',
    swatches: [
      { name: 'Crew Platinum', hex: '#DCE1E8' },
      { name: 'Founders Gold', hex: '#E2C175' },
      { name: 'Black Card Yellow', hex: '#FACC15' },
      { name: 'Oxblood Glow', hex: '#4B0513' },
    ],
  },
  {
    id: 'mc-act-5',
    number: '05',
    title: 'Card 01 · Khalas Crew · Free (Bars 13–14)',
    start: +METAL_CARDS_CREW_START.toFixed(3),
    end: +METAL_CARDS_FOUNDERS_START.toFixed(3),
    summary:
      '11.32–15.85s (Track 27.17–31.70s · 2 exact bars) · Hits dead-on the Bar 13 groove relaunch! Khalas Crew (Brushed Titanium) whips in solo with giant "FREE · Digital Pass" pricing and 3 beat-staggered perks.',
    cameraSpec: 'Solo 3D Crew card banking smoothly at upper-middle stage (y = +1.18) with beat-reactive titanium glow',
    easingSpec: 'Fast 3D whip-in on Bar 13.1 → beat-pulsed sheen hover → crisp snap-out before Bar 15',
    shapeSpec: 'Solo Brushed Titanium 3D card + giant FREE price callout + 3 beat-staggered benefits',
    audioSpec: 'Track Bars 13–14 (27.17–31.70s): Crisp 106-BPM groove relaunch & vocal chops',
    swatches: [
      { name: 'Crew Titanium', hex: '#D4D8E0' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Steel Glow', hex: '#64748B' },
      { name: 'Obsidian', hex: '#050608' },
    ],
  },
  {
    id: 'mc-act-6',
    number: '06',
    title: 'Card 02 · Founders · R499 (Bars 15–16)',
    start: +METAL_CARDS_FOUNDERS_START.toFixed(3),
    end: +METAL_CARDS_BLACK_START.toFixed(3),
    summary:
      '15.85–20.38s (Track 31.70–36.23s · 2 exact bars) · Hits dead-on Bar 15! Khalas Founders (Black Metal & 24K Gold) blasts in solo with huge "R499 · First Year · 1 000 Only" pricing and collectible scarcity perks.',
    cameraSpec: 'Solo 3D Founders card rotating dynamically under beat-reactive 24K gold light sweep',
    easingSpec: 'Fast 3D slam-in on Bar 15.1 → smooth showcase float → snap-out into the Bar 17 climax',
    shapeSpec: 'Solo Black & Gold 3D card + bold R499 callout + gold-accented benefit rows',
    audioSpec: 'Track Bars 15–16 (31.70–36.23s): Driving trap phrase ramping into the Bar 17 monster climax',
    swatches: [
      { name: 'Founders 24K Gold', hex: '#E2C175' },
      { name: 'Black Aluminium', hex: '#101216' },
      { name: 'Warm Gold Glow', hex: '#9A6F22' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'mc-act-7',
    number: '07',
    title: 'Card 03 · Black Card · R299/yr (Bars 17–18 Climax)',
    start: +METAL_CARDS_BLACK_START.toFixed(3),
    end: +METAL_CARDS_OUTRO_START.toFixed(3),
    summary:
      '20.38–24.91s (Track 36.23–40.76s · 2 exact bars) · SLAMS dead-on Bar 17 — the track\'s monster 91%-bass stutter climax! Forged Carbon & Motorsport Yellow slashes in solo with "R299/yr · Just 82c a day" and bay perks.',
    cameraSpec: 'Solo 3D Black Card banking cleanly with beat-pulsing motorsport yellow edge highlights',
    easingSpec: 'Sharp motorsport-paced 3D entry on Bar 17.1 → confident tilt & glint → snap to Outro',
    shapeSpec: 'Solo Forged Carbon & Yellow 3D card + R299/yr callout + signal-yellow benefit list',
    audioSpec: 'Track Bars 17–18 (36.23–40.76s): MONSTER 91%-bass stutter groove ("bam-bam-bam — YEAH!")',
    swatches: [
      { name: 'Motorsport Yellow', hex: '#FACC15' },
      { name: 'Forged Carbon', hex: '#181A1F' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Obsidian', hex: '#050608' },
    ],
  },
  {
    id: 'mc-act-8',
    number: '08',
    title: 'Outro · Compare, Join & Final Slam (Bars 19–21)',
    start: +METAL_CARDS_OUTRO_START.toFixed(3),
    end: METAL_CARDS_DURATION,
    summary:
      '24.91–30.75s (Track 40.76–46.60s) · All 3 card rows slam in on Bar 19 beats 1-2-3, the solid white "Join the Crew" CTA punches in on Bar 20 (27.17s), and the lockup flashes on the track\'s REAL Bar 21 final slam (29.43s / 45.28s) + natural cymbal tail.',
    cameraSpec: 'Mobile-first vertical endcard with beat-synced row slams & final impact pulse',
    easingSpec: '106-BPM beat-staggered lockup + Bar 21 impact punch + clean natural tail resolve',
    shapeSpec: 'Full-width color-coded card summary rows + solid white CTA button + khalas.co.za',
    audioSpec: 'Track Bars 19–21 (40.76–46.60s): Peak climax into the real 45.28s final brass slam & ring-out',
    swatches: [
      { name: 'Crew Silver', hex: '#D4D8E0' },
      { name: 'Founders Gold', hex: '#E2C175' },
      { name: 'Black Card Yellow', hex: '#FACC15' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
];

export function getActiveMetalCardsAct(timeSec: number): ActDefinition {
  const t = ((timeSec % METAL_CARDS_DURATION) + METAL_CARDS_DURATION) % METAL_CARDS_DURATION;
  for (let i = METAL_CARDS_ACTS.length - 1; i >= 0; i--) {
    if (t >= METAL_CARDS_ACTS[i].start) {
      return METAL_CARDS_ACTS[i];
    }
  }
  return METAL_CARDS_ACTS[0];
}
