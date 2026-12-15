import { ActDefinition } from './timeline';

export const POWER_PLUS_FPS = 24000 / 1001; // 23.976 fps — exact match to reference video
export const POWER_PLUS_MONTAGE_END = 312 / POWER_PLUS_FPS; // 13.013s — exact 312-frame montage
export const POWER_PLUS_DURATION = 16.2; // 0–13.01s 1:1 xerox montage + 13.01–16.20s real Power Plus 652 reveal
export const POWER_PLUS_TOTAL_FRAMES = Math.round(POWER_PLUS_DURATION * 60);

export const POWER_PLUS_REFERENCE_URL =
  '/assets/aistudio/94c24197997865551ef48f18ea8fc605_720w_2526e6b1.mp4';

export const POWER_PLUS_PRODUCT_IMAGE_URL = '/assets/power_plus_652.png';

export const POWER_PLUS_ACTS: ActDefinition[] = [
  {
    id: 'pp-act-1',
    number: '01',
    title: 'Spark Macro & 600 CCA Chalk Hook',
    start: 0.0,
    end: 2.09,
    summary:
      'Frames 0–49: Four 1-frame macro cuts of lead battery terminals and clamps slashed by black-ink and white-chalk lightning cracks, whipping out into vertically stretched boiling chalk "600", flashing chalk emblem strobes (f=20, f=26), and staggered dripping "CCA · COLD · CRANK · RAW · POWER".',
    cameraSpec: '23.976fps 9:16 locked darkroom frame with 1-frame whip-pan blur (f=009) and 24fps analog gate weave.',
    easingSpec: 'Hard 1-frame jump cuts paired with frame-by-frame squash, stretch, and diagonal stagger across chalk lettering.',
    shapeSpec: 'Hand-scratched multi-pass dry-chalk stroke glyphs with stippled chalk-dust spray and vertical ink drips.',
    audioSpec: 'Distorted 117.5 BPM industrial 808 kick + electrical arc crackle on every negative strobe.',
    swatches: [
      { name: 'Darkroom Void', hex: '#030304' },
      { name: 'Xerox Paper', hex: '#EFEFEF' },
      { name: 'Silver Halide', hex: '#A1A1AA' },
      { name: 'Chalk Dust', hex: '#D4D4D8' },
    ],
  },
  {
    id: 'pp-act-2',
    number: '02',
    title: 'Battery Monolith & Hilux Headlight Strobes',
    start: 2.09,
    end: 4.17,
    summary:
      'Frames 50–99: Pure white 1-frame impact flash (f=50) into the towering monochrome Power Plus monolith with negative-invert + X-X terminal graffiti (f=52), crackling white chalk arcs (f=53–54), 4-frame x-ray negative (f=55–58), 2-frame subliminal lightning bolt flash (f=76–77), and blazing bakkie headlight invert strobes (f=90–99).',
    cameraSpec: 'Low-angle towering monolith push-in cut cleanly into head-on night bakkie grille.',
    easingSpec: 'Exact 1-frame & 4-frame negative polarity strobes anchored by steady brooding zoom holds.',
    shapeSpec: 'High-contrast B&W xerox darkroom plates overlaid with hand-scratched X-X and lightning graffiti.',
    audioSpec: 'Sharp bandpass spark transients synced to frames 50, 52, 55, 76, 80, 90, and 96.',
    swatches: [
      { name: 'Inverted Paper', hex: '#ECECEC' },
      { name: 'Crushed Ink', hex: '#060608' },
      { name: 'Smoke Midtone', hex: '#52525B' },
      { name: 'Headlight Glare', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'pp-act-3',
    number: '03',
    title: 'Hilux / Ranger Chalk & Sparking Clamps',
    start: 4.17,
    end: 6.71,
    summary:
      'Frames 100–160: White-paper inverted "POWER+" flashes (f=100, f=105), kinetic "652 · 70AH · HILUX · RANGER · START" with hourglass morph (f=124–125), violent xerox jumper-clamp spark barrage with flickering "600 CCA" micro-tag (f=141–145), and "NEVER STALL" culminating in a white-paper flash (f=160).',
    cameraSpec: 'Tight macro terminal clamp framing with aggressive 24fps shake and 1-frame whip transitions (f=130, f=150).',
    easingSpec: 'Rapid word-per-beat escalation building tension into the sliced strip breakdown.',
    shapeSpec: 'Stippled halftone steel clamps, white spark bursts, and inverted paper chalk cards.',
    audioSpec: 'Heavy half-time trap snare snaps layered with electrical arc crackles.',
    swatches: [
      { name: 'Paper Invert', hex: '#EFEFEF' },
      { name: 'Charcoal Ink', hex: '#070709' },
      { name: 'Arc White', hex: '#FFFFFF' },
      { name: 'Steel Halftone', hex: '#71717A' },
    ],
  },
  {
    id: 'pp-act-4',
    number: '04',
    title: 'Headlight Slice Glitch & Turn-Key Morph',
    start: 6.71,
    end: 8.8,
    summary:
      'Frames 161–210: 6-row counter-scrolling horizontal xerox strips of headlights & battery posts (f=161–170), switching to 3 wide zoomed rows (f=171–175), 6 rapid rows (f=176–179), and 2-frame inverted white strips (f=180–181), followed by macro pulsing terminal strobes (f=182–188) and zooming "TURN · THE · KEY · 24M · 24 MO".',
    cameraSpec: 'Multi-band horizontal parallax slit-scan framing with crisp dark seam dividers.',
    easingSpec: 'Counter-directional 24fps horizontal slip followed by giant 4.2×-to-1.0× zoom slam on "24M".',
    shapeSpec: 'Sliced high-contrast monochrome headlight/terminal bands and colossal dry-chalk numerals.',
    audioSpec: 'Metallic 8th-note hi-hat momentum leading into the f=180 invert flash hit.',
    swatches: [
      { name: 'Void Black', hex: '#050507' },
      { name: 'Slit White', hex: '#F2F2F2' },
      { name: 'Graphite', hex: '#27272A' },
      { name: 'Chalk White', hex: '#EFEFEF' },
    ],
  },
  {
    id: 'pp-act-5',
    number: '05',
    title: 'Ignition Strobe, Push-In & Kaleidoscope',
    start: 8.8,
    end: 13.01,
    summary:
      'Frames 211–311: 5-frame alternating B/W invert strobe on the mechanic clamping both battery terminals with + / - chalk mask doodles (f=211–215), 2-frame symmetrical Rorschach flash (f=236–237), hypnotic 21-frame darkening headlight push-in (f=242–262), diagonal voltage bar into "R1950 · ONLY · 70AH · 600CCA · 652", crown strobe (f=292–295), and 2×3 mirrored halftone kaleidoscope (f=302–310).',
    cameraSpec: 'Contrasts violent 1-frame strobes against a slow 21-frame darkening push-in before the 2×3 mirror grid.',
    easingSpec: 'Exact 1-frame alternation (f=211–215 & f=292–295) resolving via f=311 horizontal whip-blur into pitch black.',
    shapeSpec: 'Symmetrical Rorschach arcs, Basquiat-style chalk crown & bolt, and 6-cell mirrored halftone grid.',
    audioSpec: 'Rapid multi-hit spark crescendo peaking across the 2×3 kaleidoscope slam.',
    swatches: [
      { name: 'Solarized White', hex: '#F4F4F4' },
      { name: 'Pitch Black', hex: '#030304' },
      { name: 'Halftone Smoke', hex: '#3F3F46' },
      { name: 'Twin Glint', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'pp-act-6',
    number: '06',
    title: 'Power Plus 652 Real Product Reveal',
    start: 13.01,
    end: POWER_PLUS_DURATION,
    summary:
      'Frames 312–388: Brief blackout pause (13.01–13.25s) erupts through an electric yellow ignition flash straight into full living color — showcasing the actual Power Plus 652 car battery photo, tabular specs (SKU 652 · 70Ah · 600 CCA · 24 Months Warranty), Hilux/Ranger fitment, R 1 950.00 price, and Call 010 109 6211 / WhatsApp Quote CTA.',
    cameraSpec: 'Clean studio obsidian stage with subtle rim spotlight and cubic-out gallery card lock-in.',
    easingSpec: 'Exponential ignition flash snap settling into crisp staggered spec & price entrance.',
    shapeSpec: 'Actual real-color Power Plus 652 PNG framed cleanly with high-contrast tabular automotive typography.',
    audioSpec: 'High-torque electrical ignition transient resolving into a deep warm automotive power chord.',
    swatches: [
      { name: 'Power Plus Yellow', hex: '#F5D016' },
      { name: 'Obsidian Stage', hex: '#0A0B0D' },
      { name: 'Studio White', hex: '#FFFFFF' },
      { name: 'Cool Slate', hex: '#A1A1AA' },
    ],
  },
];

export interface PowerPlusLayerFlags {
  xeroxPlates: boolean;
  chalkTypography: boolean;
  invertStrobes: boolean;
  scribbleDoodles: boolean;
  filmGrainOverlay: boolean;
  productReveal: boolean;
}

export const DEFAULT_POWER_PLUS_LAYERS: PowerPlusLayerFlags = {
  xeroxPlates: true,
  chalkTypography: true,
  invertStrobes: true,
  scribbleDoodles: true,
  filmGrainOverlay: true,
  productReveal: true,
};

export interface PowerPlusCustomCopy {
  brandName: string;
  categoryLine: string;
  productTitle: string;
  skuCode: string;
  capacity: string;
  cca: string;
  warranty: string;
  fitsLine: string;
  priceText: string;
  phoneText: string;
  whatsappText: string;
  accentHex: string;
  paperHex: string;
}

export const DEFAULT_POWER_PLUS_COPY: PowerPlusCustomCopy = {
  brandName: 'POWER PLUS',
  categoryLine: 'STANDARD AUTOMOTIVE',
  productTitle: 'Power Plus 652 · Car Battery (70Ah)',
  skuCode: '652',
  capacity: '70Ah',
  cca: '600 CCA',
  warranty: '24 Months',
  fitsLine: 'Fits: Toyota Hilux (Petrol), Ford Ranger (Diesel)',
  priceText: 'R 1 950.00',
  phoneText: 'Call 010 109 6211',
  whatsappText: 'WhatsApp Quote',
  accentHex: '#F5D016',
  paperHex: '#EFEFEF',
};

export function getActivePowerPlusAct(timeSec: number): ActDefinition {
  const clamped = ((timeSec % POWER_PLUS_DURATION) + POWER_PLUS_DURATION) % POWER_PLUS_DURATION;
  for (let i = POWER_PLUS_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= POWER_PLUS_ACTS[i].start) {
      return POWER_PLUS_ACTS[i];
    }
  }
  return POWER_PLUS_ACTS[0];
}
