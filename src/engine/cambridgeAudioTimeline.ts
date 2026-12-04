import { ActDefinition, TARGET_FPS } from './timeline';

export const CAMBRIDGE_AUDIO_DURATION = 16.5;
export const CAMBRIDGE_AUDIO_TOTAL_FRAMES = Math.round(CAMBRIDGE_AUDIO_DURATION * TARGET_FPS); // 990 frames @ 60fps

export const CAMBRIDGE_AUDIO_REFERENCE_URL =
  '/assets/aistudio/38fb7e45efa8654592f86deaa230c984_720w_6c729e85.mp4';

export interface CambridgeAudioLayerFlags {
  cards: boolean;
  typography: boolean;
  productHardware: boolean;
  motionPortraits: boolean;
  ctaPills: boolean;
  brandEmblem: boolean;
}

export const DEFAULT_CAMBRIDGE_AUDIO_LAYERS: CambridgeAudioLayerFlags = {
  cards: true,
  typography: true,
  productHardware: true,
  motionPortraits: true,
  ctaPills: true,
  brandEmblem: true,
};

export interface CambridgeAudioCustomCopy {
  quote1: string;
  quote2: string;
  posterVerticalWord: string;
  brandWordmark: string;
  heroSpecWord: string;
  product1Title: string;
  product1Sub: string;
  product2Title: string;
  product2Sub: string;
  product3Title: string;
  product3Sub: string;
  ctaLabel: string;
  canvasHex: string;
  darkCardHex: string;
}

export const DEFAULT_CAMBRIDGE_AUDIO_COPY: CambridgeAudioCustomCopy = {
  quote1: 'Great\nsound\ndemands\nattention',
  quote2: 'Tuned\nby ear,\nnot\nmachine',
  posterVerticalWord: 'ALVA',
  brandWordmark: 'CAMBRIDGE',
  heroSpecWord: 'MKII',
  product1Title: 'Edge A',
  product1Sub: 'Integrated Amplifier',
  product2Title: 'CXA81 MKII',
  product2Sub: 'Integrated Stereo Amplifier',
  product3Title: 'Alva TT V2',
  product3Sub: 'Direct Drive Turntable',
  ctaLabel: 'Shop now',
  canvasHex: '#000000',
  darkCardHex: '#131313',
};

const CA_SWATCHES = [
  { name: 'Obsidian Stage', hex: '#000000' },
  { name: 'Matte Slate Card', hex: '#131313' },
  { name: 'Gallery Pure White', hex: '#FFFFFF' },
  { name: 'Anodized Aluminum', hex: '#D4D5D9' },
  { name: 'Warm Vinyl Cream', hex: '#EAE3D7' },
];

export const CAMBRIDGE_AUDIO_ACTS: ActDefinition[] = [
  {
    id: 'ca-act-1',
    number: '01',
    title: 'Editorial Quote & ALVA Split Poster',
    start: 0.0,
    end: 3.0,
    summary:
      'Opens on #000000 with 3 centered 4:5 editorial cards + symmetrical 30% side peeks: #131313 serif quote ("Great sound demands attention"), live Melomania headphone portrait cut, and vertical "ALVA" turntable poster advancing on exact 1.50s stepped detents.',
    cameraSpec: 'Fixed optical stage; horizontal stepped conveyor advancing 1 card/1.50s',
    easingSpec: '0.48s dead-still dwell + 0.97s cubic-bezier(0.16, 1, 0.3, 1) whip-settle',
    shapeSpec: '4:5 cards (7px architectural corner radius, 14px uniform black gutters)',
    audioSpec: 'Silent native source -> synthesized audiophile Rhodes ambient pad + detent clicks',
    swatches: CA_SWATCHES,
  },
  {
    id: 'ca-act-2',
    number: '02',
    title: 'Gallery-Framed Vinyl & CAMBRIDGE Blur',
    start: 3.0,
    end: 6.0,
    summary:
      'White gallery-bordered lifestyle card (live cut from headphone listening to vinyl crate browsing) glides past a monochrome motion-blurred musician card anchored by crisp bold "CAMBRIDGE" typography.',
    cameraSpec: '1.50s stepped horizontal advance with live beat-synced internal photo cuts',
    easingSpec: 'cubic-bezier(0.16, 1, 0.3, 1) glide + subtle monochrome light streak drift',
    shapeSpec: '16% white gallery matte frame + high-contrast B&W motion-blur plate',
    audioSpec: 'Warm vinyl crackle texture + soft mechanical carousel detent at 3.48s & 4.98s',
    swatches: CA_SWATCHES,
  },
  {
    id: 'ca-act-3',
    number: '03',
    title: 'Edge A Amplifier & "Tuned by ear"',
    start: 6.0,
    end: 9.0,
    summary:
      'Brushed anodized-aluminum Edge A Integrated Amplifier floats cleanly on pure #FFFFFF with its concentric volume dial and "Shop now" pill, paired directly beside the second #131313 serif quote ("Tuned by ear, not machine").',
    cameraSpec: 'Symmetrical 3-up retail showcase rhythm contrasting white hardware vs obsidian type',
    easingSpec: 'Exact 1.50s dwell-and-glide cadence (6.48s & 7.98s launches)',
    shapeSpec: 'Floating rounded aluminum chassis, twin-ring center dial & black pill CTA',
    audioSpec: 'Warm analog harmonic chord shift + tactile rotary click',
    swatches: CA_SWATCHES,
  },
  {
    id: 'ca-act-4',
    number: '04',
    title: 'Studio Portrait & CXA81 MKII Monolith',
    start: 9.0,
    end: 12.0,
    summary:
      'Editorial warm-cream studio portrait leads into the high-impact white CXA81 MKII card: inverted Cambridge Audio speaker-dot mark top-left, massive tight-tracked "MKII" centerpiece, and crisp e-commerce footer bar.',
    cameraSpec: 'High-contrast portrait-to-typography pairing on dead-level carousel rail',
    easingSpec: '0.48s crisp hold + 0.97s long-tail exponential glide (9.48s & 10.98s)',
    shapeSpec: 'Oversized 88%-width display wordmark + inverted circular emblem',
    audioSpec: 'Subtle sub-harmonic shimmer + soft detent clicks',
    swatches: CA_SWATCHES,
  },
  {
    id: 'ca-act-5',
    number: '05',
    title: 'Chassis Macro, Alva TT V2 & Seamless Loop',
    start: 12.0,
    end: 16.5,
    summary:
      'Twin curved brushed-aluminum enclosures with sweeping metallic specular highlights give way to the overhead Alva TT V2 direct-drive turntable (33⅓ RPM platter rotation), wrapping seamlessly back into Card 0 at 16.50s.',
    cameraSpec: '11-card circular modular loop wrapping with 0px seam back to t=0.00s',
    easingSpec: 'Identical 1.50s stepped detents at 12.48s, 13.98s & 15.48s',
    shapeSpec: 'Chamfered dark-silver macro curves + top-down spinning vinyl platter & tonearm',
    audioSpec: 'Seamless 16.50s ambient pad loop resolving cleanly into opening chord',
    swatches: CA_SWATCHES,
  },
];

export function getActiveCambridgeAudioAct(timeSec: number): ActDefinition {
  const t = ((timeSec % CAMBRIDGE_AUDIO_DURATION) + CAMBRIDGE_AUDIO_DURATION) % CAMBRIDGE_AUDIO_DURATION;
  for (let i = CAMBRIDGE_AUDIO_ACTS.length - 1; i >= 0; i--) {
    if (t >= CAMBRIDGE_AUDIO_ACTS[i].start) return CAMBRIDGE_AUDIO_ACTS[i];
  }
  return CAMBRIDGE_AUDIO_ACTS[0];
}
