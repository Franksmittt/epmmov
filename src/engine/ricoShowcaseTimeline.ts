import { ActDefinition } from './timeline';

/**
 * Project 31 — "Rico® Showcase 08: Swiss Portfolio Grid"
 * Trio reverse-engineered 1:1 recreation of the 10.00-second 4:5 Jitter Showcase 08 template.
 * Native spec: 720×900 (4:5 portrait editorial), 60.0 fps, 600 frames seamless loop.
 */
export const RICO_SHOWCASE_FPS = 60;
export const RICO_SHOWCASE_TOTAL_FRAMES = 600;
export const RICO_SHOWCASE_DURATION = RICO_SHOWCASE_TOTAL_FRAMES / RICO_SHOWCASE_FPS; // 10.00s

export const RICO_SHOWCASE_REFERENCE_URL =
  '/assets/aistudio/4ab7f052eca7a8a477cbdd7e858b76bf_720w_9dc7cdaa.mp4';

export interface RicoShowcaseLayerFlags {
  cornerChrome: boolean;
  behindTitle: boolean;
  galleryGridRows: boolean;
  heroZoomCards: boolean;
  sculptureHandAndChat: boolean;
  kineticPosters: boolean;
  subtlePaperTone: boolean;
}

export const DEFAULT_RICO_SHOWCASE_LAYERS: RicoShowcaseLayerFlags = {
  cornerChrome: true,
  behindTitle: true,
  galleryGridRows: true,
  heroZoomCards: true,
  sculptureHandAndChat: true,
  kineticPosters: true,
  subtlePaperTone: true,
};

export interface RicoShowcaseCustomCopy {
  brandWordmark: string;
  showcaseTitle: string;
  footerLeft: string;
  footerCenter: string;
  footerRight: string;
  chatText: string;
  chatTime: string;
  bluePosterBrand: string;
  bluePosterDate: string;
  redPosterTop: string;
  redPosterBottom: string;
  redPosterScript: string;
}

export const DEFAULT_RICO_SHOWCASE_COPY: RicoShowcaseCustomCopy = {
  brandWordmark: 'RICO',
  showcaseTitle: 'SHOWCASE 08',
  footerLeft: 'JITTER',
  footerCenter: 'VIDEO',
  footerRight: 'TEMPLATE',
  chatText: 'Hello!',
  chatTime: '17:47',
  bluePosterBrand: 'Outter AI',
  bluePosterDate: '13.01.2025',
  redPosterTop: 'I WANT',
  redPosterBottom: 'JAKE PAUL',
  redPosterScript: 'Mike',
};

export const RICO_SHOWCASE_ACTS: ActDefinition[] = [
  {
    id: 'rs-act-1',
    number: '01',
    title: 'Swiss Grid & Glyph Zoom (Ä → A.)',
    start: 0.0,
    end: 1.55,
    summary:
      '0.00–1.55s · Opens on the 3-row Swiss portfolio wall over giant behind-card "SHOWCASE 08", then executes an exponential 2.45× camera zoom into the center white glyph card as Ä stop-motion cycles to A.',
    cameraSpec: '1.0× → 2.45× exponential zoom locked on center white card; top & bottom rows exit symmetrically',
    easingSpec: 'easeInOutQuint zoom-in (0.18–0.98s) + 5 Hz crisp stop-motion diacritic glyph flips',
    shapeSpec: '3-row × 4-column editorial plate grid on #E2E2E2 Swiss matte with sharp 0px corners',
    audioSpec: 'Crisp minimalist percussive tick & airy sub-swell synced to gallery camera zoom',
    swatches: [
      { name: 'Swiss Matte', hex: '#E2E2E2' },
      { name: 'Poster White', hex: '#FFFFFF' },
      { name: 'Editorial Ink', hex: '#0E0E0E' },
      { name: 'Lunar Slate', hex: '#686675' },
    ],
  },
  {
    id: 'rs-act-2',
    number: '02',
    title: '3D Porcelain Hand & "Hello! 17:47"',
    start: 1.55,
    end: 3.55,
    summary:
      '1.55–3.55s · Sculptural ivory 3D hand sweeps in with zero card frame directly over "SHOWCASE 08", floats the pastel-green "Hello! 17:47" chat bubble, then glides left to uncover "CASE 08".',
    cameraSpec: 'Horizontal whip-pan entry (1.55–1.92s) + smooth lateral drift left (x: 50% → 31%) revealing "CASE 08"',
    easingSpec: 'easeInOutQuint slide entry + easeInOutCubic spatial drift with independent bubble parallax',
    shapeSpec: 'Multi-layered porcelain ceramic 5-finger hand (#F4F3EC → #A6A59B) + #DDF7C8 WhatsApp pill',
    audioSpec: 'Soft glassy pop on chat bubble reveal + clean studio air transition glide',
    swatches: [
      { name: 'Porcelain Ivory', hex: '#F4F3EC' },
      { name: 'Ceramic Shadow', hex: '#A6A59B' },
      { name: 'Chat Mint', hex: '#DDF7C8' },
      { name: 'Ink Black', hex: '#141414' },
    ],
  },
  {
    id: 'rs-act-3',
    number: '03',
    title: 'Outter AI Wireframe Globe Poster',
    start: 3.55,
    end: 4.8,
    summary:
      '3.55–4.80s · Deep ultramarine-blue "Outter AI" poster snaps dead center between "SH" and "08", showcasing a rotating optical-illusion checkerboard wireframe sphere and 13.01.2025 stamp.',
    cameraSpec: 'Crisp horizontal whip-slide into locked center hero frame (w: 55%, h: 59%)',
    easingSpec: 'easeInOutQuint poster swap + continuous 60fps longitude/latitude weave rotation',
    shapeSpec: 'Klein ultramarine #092194 plate, 10px white wireframe torus with alternating woven crossings',
    audioSpec: 'Deep taut synth pulse + subtle high-precision mechanical click on poster lock',
    swatches: [
      { name: 'Klein Cobalt', hex: '#092194' },
      { name: 'Wireframe White', hex: '#FFFFFF' },
      { name: 'Rule Hairline', hex: '#B8C4F0' },
      { name: 'Gallery Grey', hex: '#E2E2E2' },
    ],
  },
  {
    id: 'rs-act-4',
    number: '04',
    title: 'I WANT TO ___ JAKE PAUL Poster',
    start: 4.8,
    end: 6.65,
    summary:
      '4.80–6.65s · Fiery scarlet-red kinetic boxing poster slides into center with translucent Swiss row hairlines, "Mike" script & crossed gloves, and animated slot-machine micro-words above the blank.',
    cameraSpec: 'Whip entry slightly left-of-center (5.0s) settling smoothly into dead center (6.0s)',
    easingSpec: 'easeInOutQuint entry + 22px micro-settle drift + 4 Hz micro-word slot swap',
    shapeSpec: 'Scarlet #FA120B poster divided by 6 fine horizontal white rules + bold condensed white type',
    audioSpec: 'Punchy tight sub-thump on scarlet poster slam + rapid crisp slot-tick foley',
    swatches: [
      { name: 'Scarlet Red', hex: '#FA120B' },
      { name: 'Display White', hex: '#FFFFFF' },
      { name: 'Grid Hairline', hex: '#FF5D57' },
      { name: 'Stage Ink', hex: '#141414' },
    ],
  },
  {
    id: 'rs-act-5',
    number: '05',
    title: 'Pull-Back to 3-Row Wall (Û)',
    start: 6.65,
    end: 7.75,
    summary:
      '6.65–7.75s · Camera pulls cleanly back out (2.45× → 1.0×) to the full 3-row portfolio grid with the center white card displaying "Û", exposing "SHOW" and "SE 08" through the vertical gaps.',
    cameraSpec: '2.45× → 1.0× reverse zoom-out returning all 3 rows smoothly into full gallery overview',
    easingSpec: 'easeInOutQuint zoom pullback synchronized with glyph flip to circumflex Û',
    shapeSpec: 'Full 3-row editorial spread restored with Porsche 911 top-down, ceramic orb, and B&W portraits',
    audioSpec: 'Airy reverse suction whoosh + crisp metronomic snap into overview grid',
    swatches: [
      { name: 'Gallery Matte', hex: '#E2E2E2' },
      { name: 'Pine Floor', hex: '#32423D' },
      { name: 'Obsidian Gloss', hex: '#0A0B0D' },
      { name: 'Card White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'rs-act-6',
    number: '06',
    title: 'Horizontal Wall Pan (GROW / Porsche LED)',
    start: 7.75,
    end: 10.0,
    summary:
      '7.75–10.00s · Entire 3-row Swiss wall glides horizontally rightward with row parallax across GROW×4, cornrow portrait, crimson-LED Porsche rear, bald turtleneck portrait & giant S poster before looping seamlessly.',
    cameraSpec: 'Coordinated horizontal 3-row conveyor glide with subtle top/bottom parallax lead',
    easingSpec: 'easeOutCubic silky gallery deceleration (7.75–9.45s) + seamless wrap into 0.00s',
    shapeSpec: 'Editorial spread #2: GROW×4 black poster, glowing #FF1A1A LED taillight bar & cropped S plate',
    audioSpec: 'Warm percussive groove tail & soft architectural brush glide into seamless loop point',
    swatches: [
      { name: 'GROW Black', hex: '#080808' },
      { name: 'Taillight LED', hex: '#FF1A1A' },
      { name: 'Studio Slate', hex: '#8A8D8E' },
      { name: 'Poster Ash', hex: '#D6D6D6' },
    ],
  },
];

export function getActiveRicoShowcaseAct(t: number): ActDefinition {
  const clamped = ((t % RICO_SHOWCASE_DURATION) + RICO_SHOWCASE_DURATION) % RICO_SHOWCASE_DURATION;
  for (let i = RICO_SHOWCASE_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= RICO_SHOWCASE_ACTS[i].start) {
      return RICO_SHOWCASE_ACTS[i];
    }
  }
  return RICO_SHOWCASE_ACTS[0];
}
