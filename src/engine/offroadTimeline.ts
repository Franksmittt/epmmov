import { ActDefinition, TARGET_FPS } from './timeline';

export const OFFROAD_DURATION = 25.0;
export const OFFROAD_TOTAL_FRAMES = Math.round(OFFROAD_DURATION * TARGET_FPS); // 1500 frames @ 60fps

export interface OffroadLayerFlags {
  outerBloom: boolean;
  cameraMotion: boolean;
  typingSpark: boolean;
  uiChrome: boolean;
  stompSlits: boolean;
  blueprintPlates: boolean;
  forgePalette: boolean; // true = Forge Amber/Titanium 4x4, false = Original Aesthetic Therapy Spectrum
}

export const DEFAULT_OFFROAD_LAYERS: OffroadLayerFlags = {
  outerBloom: true,
  cameraMotion: true,
  typingSpark: true,
  uiChrome: true,
  stompSlits: true,
  blueprintPlates: true,
  forgePalette: true,
};

export interface OffroadCustomCopy {
  hookPhrase: string;
  brandName: string;
  servicesCsv: string;
  specsCsv: string;
  ctaText: string;
  subline: string;
}

export const DEFAULT_OFFROAD_COPY: OffroadCustomCopy = {
  hookPhrase: 'Meet Boesman.',
  brandName: 'Absolute Offroad',
  servicesCsv:
    'BOESMAN, EXTREME LDX-GEN2, LASER CUT CNC, WINCH & RECOVERY, FLUSH LED & SPOTS, AIRBAG CERTIFIED',
  specsCsv:
    'Dark Charcoal LC79 Double Cab · Full House Build, Onca 4×4 · 70 Series Bull Bar, CNC Bent Steel · Exact Vehicle Fitment, Winch Ready · Front Tow Hitch · High-Lift Points, Flush Driving Light Cutouts · Reinforced Mounts, Crumple Zone Mounting Bracket System',
  ctaText: 'BOOK YOUR LC79 BUILD',
  subline: 'BOESMAN · LC79 DOUBLE CAB · EXTREME LDX-GEN2',
};

export type OffroadPhotoSlotIndex = 0 | 1 | 2 | 3 | 4 | 5;

export type OffroadCustomPhotos = [
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null,
  HTMLImageElement | null,
];

export type OffroadPhotoUrls = [
  string | null,
  string | null,
  string | null,
  string | null,
  string | null,
  string | null,
];

export interface OffroadShowcaseBeat {
  index: OffroadPhotoSlotIndex;
  start: number;
  duration: number;
  kicker: string;
  defaultTitle: string;
  defaultSpec: string;
  shotLabel: string;
  shotHint: string;
  cardTheme: 'light' | 'dark';
  splitDir: 'horizontal' | 'vertical';
  cameraMove: 'pull-out' | 'push-in' | 'pan-right' | 'pan-left';
}

export const OFFROAD_SLIDE_START = 7.45;

const RAW_BEATS: Omit<OffroadShowcaseBeat, 'start'>[] = [
  {
    index: 0,
    duration: 2.7,
    kicker: 'LC79 DOUBLE CAB',
    defaultTitle: 'BOESMAN',
    defaultSpec: 'Dark Charcoal LC79 Double Cab · Full House Build',
    shotLabel: 'Boesman 3/4 Front',
    shotHint: 'Hero 3/4 front angle showing the full dark charcoal LC79 & bumper',
    cardTheme: 'light',
    splitDir: 'horizontal',
    cameraMove: 'pull-out',
  },
  {
    index: 1,
    duration: 2.6,
    kicker: 'ONCA 4×4 · 70 SERIES',
    defaultTitle: 'EXTREME LDX-GEN2',
    defaultSpec: 'Onca 4×4 · 70 Series Bull Bar',
    shotLabel: 'Dead-Center Bumper',
    shotHint: 'Low dead-center front shot straight into the LDX-GEN2 bull bar',
    cardTheme: 'dark',
    splitDir: 'horizontal',
    cameraMove: 'push-in',
  },
  {
    index: 2,
    duration: 2.4,
    kicker: '01 · PRECISION',
    defaultTitle: 'LASER CUT CNC',
    defaultSpec: 'CNC Bent Steel · Exact Vehicle Fitment',
    shotLabel: 'Corner & CNC Seam',
    shotHint: 'Tight close-up of bumper corner wing, folds & grille fitment line',
    cardTheme: 'light',
    splitDir: 'vertical',
    cameraMove: 'pan-right',
  },
  {
    index: 3,
    duration: 2.4,
    kicker: '02 · BUILT TO PULL',
    defaultTitle: 'WINCH & RECOVERY',
    defaultSpec: 'Winch Ready · Front Tow Hitch · High-Lift Points',
    shotLabel: 'Winch & Recovery',
    shotHint: 'Close-up of center winch bay, tow hitch receiver & high-lift points',
    cardTheme: 'light',
    splitDir: 'horizontal',
    cameraMove: 'push-in',
  },
  {
    index: 4,
    duration: 2.4,
    kicker: '03 · NIGHT READY',
    defaultTitle: 'FLUSH LED & SPOTS',
    defaultSpec: 'Flush Driving Light Cutouts · Reinforced Mounts',
    shotLabel: 'LED & Spot Mounts',
    shotHint: 'Close-up of flush LED driving light housing & spotlight mounts',
    cardTheme: 'light',
    splitDir: 'vertical',
    cameraMove: 'pan-left',
  },
  {
    index: 5,
    duration: 2.5,
    kicker: '04 · SAFETY ENGINEERED',
    defaultTitle: 'AIRBAG CERTIFIED',
    defaultSpec: 'Crumple Zone Mounting Bracket System',
    shotLabel: 'Full Rig Stance',
    shotHint: 'Low-angle wide shot of the complete Boesman LC79 double cab build',
    cardTheme: 'light',
    splitDir: 'horizontal',
    cameraMove: 'pull-out',
  },
];

export const OFFROAD_BEATS: OffroadShowcaseBeat[] = (() => {
  let cursor = OFFROAD_SLIDE_START;
  return RAW_BEATS.map((b) => {
    const beat: OffroadShowcaseBeat = { ...b, start: Number(cursor.toFixed(3)) };
    cursor += b.duration;
    return beat;
  });
})();

export const OFFROAD_ENDCARD_START = Number(
  (OFFROAD_BEATS[OFFROAD_BEATS.length - 1].start + OFFROAD_BEATS[OFFROAD_BEATS.length - 1].duration).toFixed(3)
); // 22.45s

export const OFFROAD_ACTS: ActDefinition[] = [
  {
    id: 'ao-act-1',
    number: '01',
    title: '6-Lug Hub & Compass Ignition',
    start: 0.0,
    end: 1.55,
    summary:
      'Custom Toyota Land Cruiser 6-lug locking-hub & overland compass reticle ignites from midnight black through forge amber and steel-blue as it arcs up-left.',
    cameraSpec: 'Static midnight void · exponential radial swell · quadratic bezier flight arc',
    easingSpec: 'easeInExpo ignition swell · easeOutCubic upper-left arc deceleration',
    shapeSpec: 'Precision 6-lug LC79 hub ring · 4 cardinal compass ticks · additive forge bloom',
    audioSpec: 'Crystalline metallic spark chime + warm sub-ember swell',
    swatches: [
      { name: 'Forge Amber', hex: '#FF5A1F' },
      { name: 'Desert Gold', hex: '#FACC15' },
      { name: 'Steel Ice', hex: '#38BDF8' },
      { name: 'Midnight Pitch', hex: '#020204' },
    ],
  },
  {
    id: 'ao-act-2',
    number: '02',
    title: 'Dutch-Roll Horizon & "Meet Boesman."',
    start: 1.0,
    end: 2.65,
    summary:
      'A razor titanium horizon fades in while the 2.5D camera banks -4.3° Dutch angle and pushes in as "Meet Boesman." types out with molten amber-white welding sparks.',
    cameraSpec: '2.5D Dutch roll (-4.3°) · smooth 1.0× → 1.14× camera push-in',
    easingSpec: 'easeInOutCubic camera bank · crisp per-character keystroke cadence',
    shapeSpec: 'Plasma horizon filament · jittering electric weld-spark glyph echoes',
    audioSpec: 'Tactile mechanical keystrokes · warm analog low-end pad rise',
    swatches: [
      { name: 'Molten Orange', hex: '#FF5A1F' },
      { name: 'Spark Gold', hex: '#FDE047' },
      { name: 'Alloy Cyan', hex: '#38BDF8' },
      { name: 'Carbon Void', hex: '#040407' },
    ],
  },
  {
    id: 'ao-act-3',
    number: '03',
    title: 'Orbiting LC79 Selector Pill',
    start: 2.5,
    end: 4.18,
    summary:
      'The dancing reticle spark dives into an orbiting dual-hemisphere pill badge displaying crisp "LC79" lettering, snapping open while the camera whips across -4.3° → +5.4° → 0°.',
    cameraSpec: 'Counter-whip Dutch roll (-4.3° → +5.4° → 0°) · forward tension creep',
    easingSpec: 'easeOutBack pill pop-in · easeInExpo pre-punch acceleration',
    shapeSpec: 'Rotating ember/steel conic capsule · weld-spark impact ring · crisp LC79 emblem',
    audioSpec: 'Sub-bass lock thump + metallic switch click + shimmer ring',
    swatches: [
      { name: 'Ember Red', hex: '#FF3B1F' },
      { name: 'Ice Blue', hex: '#38BDF8' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Jet Mask', hex: '#040407' },
    ],
  },
  {
    id: 'ao-act-4',
    number: '04',
    title: 'LC79 Configurator & Send Launch',
    start: 4.15,
    end: 7.45,
    summary:
      'A 2.38× macro pull-back reveals the glowing LC79 Double Cab & LDX-GEN2 configurator box with AOR mark. "Absolute Offroad" types out with sparks before the hollow cursor clicks the circular Send (↑) button to launch Boesman.',
    cameraSpec: '2.38× top-left corner macro → buttery easeOutQuart pull-back to 1.0× center',
    easingSpec: 'easeOutQuart camera reveal · tactile Send (↑) button press & pulse launch',
    shapeSpec: 'Multi-pass conic bloom box · LC79 Double Cab & LDX-GEN2 pills · solid Send button',
    audioSpec: 'Deep cinematic swell → rapid keystrokes → crisp Send button click at 7.28s',
    swatches: [
      { name: 'Forge Amber', hex: '#FF6B1A' },
      { name: 'Sand Gold', hex: '#FACC15' },
      { name: 'Studio Chalk', hex: '#F4F3EF' },
      { name: 'Velvet Black', hex: '#020204' },
    ],
  },
  {
    id: 'ao-act-5',
    number: '05',
    title: 'Boesman × Extreme LDX-GEN2 (6-Shot Split Reel)',
    start: 7.45,
    end: 22.45,
    summary:
      'Six editorial title cards (Boesman, Extreme LDX-GEN2, Laser Cut CNC, Winch & Recovery, Flush LED & Spots, Airbag Certified) physically split open—alternating horizontal & vertical splits—to reveal 100% clean, zero-text phone photographs brought to life with bespoke dolly & slider camera motion.',
    cameraSpec: 'Alternating H/V split peels · tailored dolly pull-out, push-in & horizontal slider pans on still photos',
    easingSpec: 'easeOutExpo baseline title reveals · easeInOutCubic physical split peels with cast shadows',
    shapeSpec: 'Warm-light & obsidian contrast title cards · zero text or overlays over photography',
    audioSpec: 'Crisp shutter close + editorial pop → smooth split-open whoosh & deep sub-stomp per shot',
    swatches: [
      { name: 'Studio Chalk', hex: '#F4F3EF' },
      { name: 'Obsidian Ink', hex: '#0B0B0E' },
      { name: 'Charcoal LC79', hex: '#1F2024' },
      { name: 'Warm Slate', hex: '#52525B' },
    ],
  },
  {
    id: 'ao-act-6',
    number: '06',
    title: 'Professionally Built at Absolute Offroad',
    start: 22.45,
    end: 25.0,
    summary:
      'A 5-column bottom-up obsidian stair-step curtain sweeps into midnight black—revealing "PROFESSIONALLY BUILT AT", the official AOR · ABSOLUTE OFFROAD logo with brushed-titanium specular glint, Boesman · LC79 Double Cab · Extreme LDX-GEN2 subline, and clean CTA.',
    cameraSpec: '5-column staggered bottom-up curtain · 1.05× → 1.00× hero logo settle',
    easingSpec: 'Staggered easeOutCubic columns · easeOutExpo logo reveal & specular sweep',
    shapeSpec: 'Official AOR · ABSOLUTE OFFROAD logo · "PROFESSIONALLY BUILT AT" eyebrow · solid CTA',
    audioSpec: 'Final sub-bass stomp drop + resonant warm fifth chord tail',
    swatches: [
      { name: 'Midnight Pitch', hex: '#050507' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Studio Chalk', hex: '#F4F3EF' },
      { name: 'Forge Accent', hex: '#FF5A1F' },
    ],
  },
];

export function getActiveOffroadAct(time: number): ActDefinition {
  const t = ((time % OFFROAD_DURATION) + OFFROAD_DURATION) % OFFROAD_DURATION;
  for (let i = OFFROAD_ACTS.length - 1; i >= 0; i--) {
    if (t >= OFFROAD_ACTS[i].start) return OFFROAD_ACTS[i];
  }
  return OFFROAD_ACTS[0];
}
