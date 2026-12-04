import { ActDefinition, TARGET_FPS } from './timeline';

export const KDP_ARROWS_DURATION = 11.0;
export const KDP_ARROWS_TOTAL_FRAMES = Math.round(KDP_ARROWS_DURATION * TARGET_FPS); // 660 frames @ 60fps
export const KDP_ARROWS_BPM = 120;

export interface KdpArrowsLayerFlags {
  asteriskMorph: boolean;
  cornerArrows: boolean;
  splitFrames: boolean;
  photoPlates: boolean;
  microLabels: boolean;
  outroLockup: boolean;
}

export const DEFAULT_KDP_ARROWS_LAYERS: KdpArrowsLayerFlags = {
  asteriskMorph: true,
  cornerArrows: true,
  splitFrames: true,
  photoPlates: true,
  microLabels: false, // Pure visual match to silent editorial reference by default; optional toggle!
  outroLockup: true,
};

export interface KdpArrowsCustomCopy {
  outroBrand: string;
  outroServices: string;
  outroCta: string;
  bgHex: string;
  markHex: string;
  accentHex: string;
}

export const DEFAULT_KDP_ARROWS_COPY: KdpArrowsCustomCopy = {
  outroBrand: 'KRUGERSDORP PAINTING',
  outroServices: 'ROOF PAINTING · WATERPROOFING',
  outroCta: 'FREE QUOTES · WEST RAND',
  bgHex: '#000000',
  markHex: '#FFFFFF',
  accentHex: '#C85A32',
};

export const KDP_ARROWS_ACTS: ActDefinition[] = [
  {
    id: 'kdpa-act-1',
    number: '01',
    title: 'Asterisk Morph & Hero Square',
    start: 0.0,
    end: 2.43,
    summary:
      'Opens on pitch black (#000000) with a crisp 8-ray white asterisk (*) that splits at 0.53s into opposing horizontal arrows (→ ←) at Top-Left & Bottom-Right, springing open a square portal showcasing a freshly painted matte charcoal Highveld roof before vertically pinching to a 0px horizon line at 2.43s.',
    cameraSpec: 'Static 96px asterisk (0–0.53s) → 2D spring bloom (0.83–1.20s) → vertical shutter pinch (2.13–2.43s)',
    easingSpec: 'Emphasised spring bloom cubic-bezier(0.22, 1, 0.36, 1) & symmetric shutter pinch',
    shapeSpec: '8-ray asterisk splitting into 2 opposing diagonal corner arrows framing 1:1 roof hero',
    audioSpec: 'Mechanical dial click on asterisk split + crisp hydraulic whoosh on 2.43s pinch',
    swatches: [
      { name: 'Pitch Black Stage', hex: '#000000' },
      { name: 'Pure Vector White', hex: '#FFFFFF' },
      { name: 'Anthracite Roof', hex: '#282E36' },
    ],
  },
  {
    id: 'kdpa-act-2',
    number: '02',
    title: 'Before / After Roof Split',
    start: 2.43,
    end: 4.03,
    summary:
      'At the exact 2.43s zero-height pinch, the corner arrows flip diagonal polarity to Top-Right (←) and Bottom-Left (→), springing open a razor 50/50 horizontal split comparing weathered, lichen-faded roof tiles on top against glistening freshly coated anthracite tiles below.',
    cameraSpec: 'Polarity flip at 2.43s → vertical 50/50 split open (2.43–2.87s) → hold → pinch shut (3.73–4.03s)',
    easingSpec: 'Snappy exponential out-in shutter cadence matching 30fps reference frame-for-frame',
    shapeSpec: 'Split-frame 1:1 square bracketed by TR (←) and BL (→) diagonal arrows',
    audioSpec: 'Tactile woodblock click on polarity flip + soft breathy riser into 4.03s pinch',
    swatches: [
      { name: 'Weathered Tile', hex: '#A4644B' },
      { name: 'Fresh Wet Sheen', hex: '#21262D' },
      { name: 'Pure Vector White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpa-act-3',
    number: '03',
    title: 'Hydro-Wash & Airless Spray Split',
    start: 4.03,
    end: 5.63,
    summary:
      'Flips arrow polarity back to Top-Left (→) and Bottom-Right (←) at 4.03s, revealing a 50/50 roof preparation and coating diptych (high-pressure hydro-cleaning above, backlit IBR corrugated airless spraying below) before pinching shut while simultaneously compressing width from square to portrait pillar.',
    cameraSpec: 'Polarity flip (4.03s) → 50/50 split open → compound height + width squeeze (5.33–5.63s)',
    easingSpec: 'Coupled Y-shutter collapse & X-width narrowing (75% → 50.5% viewport width)',
    shapeSpec: 'Dynamic aspect morphing container transitioning seamlessly from 1:1 square to 2:3 portrait',
    audioSpec: 'Double-tick aperture click + pitched mechanical slide during width narrowing',
    swatches: [
      { name: 'Hydro Mist', hex: '#DCE5EC' },
      { name: 'IBR Steel Coat', hex: '#262C34' },
      { name: 'Sunlit Spray', hex: '#E3B980' },
    ],
  },
  {
    id: 'kdpa-act-4',
    number: '04',
    title: 'Portrait Pillar & Asterisk Re-Fusion',
    start: 5.63,
    end: 7.67,
    summary:
      'Opens in the sleek narrow portrait aspect ratio (TR ← / BL →) pairing our South African roof craftsman standing on the charcoal ridge above with the restored suburban Krugersdorp home below, then implodes smoothly in both axes back into the exact 8-ray white asterisk at 7.67s.',
    cameraSpec: 'Portrait split bloom (5.63–6.07s) → poised editorial hold → full 2D implosion to asterisk (6.93–7.67s)',
    easingSpec: 'Silky cubic deceleration pulling opposing arrows back into central 8-ray asterisk fusion',
    shapeSpec: '2:3 vertical stacked diptych collapsing into 96px center geometric asterisk (*)',
    audioSpec: 'Warm sub-bass pulse on portrait reveal + crisp precision click on 7.67s asterisk lock',
    swatches: [
      { name: 'Highveld Golden Sky', hex: '#D8B478' },
      { name: 'Restored Slate Roof', hex: '#282E36' },
      { name: 'Pure Vector White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpa-act-5',
    number: '05',
    title: 'Arrow-Bracket Official KDP Outro',
    start: 7.67,
    end: 11.0,
    summary:
      'The reunited asterisk spins 45° and parts horizontally into opposing white arrows that bracket the official Krugersdorp Painting paint-roller logo, a Highveld terracotta accent hairline, and clean service typography before smoothly pinching back to the asterisk for an infinite seamless loop.',
    cameraSpec: 'Asterisk breath → horizontal bracket expand (8.10–8.65s) → hold → loop-ready close (10.35–10.80s)',
    easingSpec: 'Emphasised architectural spring with center-out terracotta hairline draw',
    shapeSpec: 'Official KDP warm-linen PNG (#E1D5CE) framed cleanly between opposing horizontal white arrows',
    audioSpec: 'Warm acoustic chord resolve + gentle mechanical return click at loop boundary',
    swatches: [
      { name: 'Official KDP Linen', hex: '#E1D5CE' },
      { name: 'Highveld Terracotta', hex: '#C85A32' },
      { name: 'Pitch Black Stage', hex: '#000000' },
    ],
  },
];

export function getActiveKdpArrowsAct(time: number): ActDefinition {
  const t = ((time % KDP_ARROWS_DURATION) + KDP_ARROWS_DURATION) % KDP_ARROWS_DURATION;
  return (
    KDP_ARROWS_ACTS.find((a) => t >= a.start && t < a.end) ??
    KDP_ARROWS_ACTS[KDP_ARROWS_ACTS.length - 1]
  );
}
