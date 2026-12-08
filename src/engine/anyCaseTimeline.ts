import { ActDefinition } from './timeline';

/**
 * Project 30 — "Any Case / Any Need: 3D Obsidian Ring"
 * Trio reverse-engineered 1:1 recreation of the 60fps `youmotion` seamless loop.
 * Native spec: 720×1280 (9:16), 60.0 fps, exact seamless loop = 289 frames (4.8167s).
 */
export const ANY_CASE_FPS = 60;
export const ANY_CASE_TOTAL_FRAMES = 289;
export const ANY_CASE_DURATION = ANY_CASE_TOTAL_FRAMES / ANY_CASE_FPS; // 4.816667s

export const ANY_CASE_REFERENCE_URL =
  '/assets/aistudio/127c5376a31b6a80ca809086164ca545_720w_6fd6fdf9.mp4';

export interface AnyCaseLayerFlags {
  portalTorus: boolean;
  ghostEchoType: boolean;
  obsidianTiles: boolean;
  animatedIcons: boolean;
  centerTypography: boolean;
  auraAndArrow: boolean;
  watermark: boolean;
}

export const DEFAULT_ANY_CASE_LAYERS: AnyCaseLayerFlags = {
  portalTorus: true,
  ghostEchoType: true,
  obsidianTiles: true,
  animatedIcons: true,
  centerTypography: true,
  auraAndArrow: true,
  watermark: true,
};

export interface AnyCaseCustomCopy {
  phrase1: string;
  phrase2: string;
  watermarkText: string;
}

export const DEFAULT_ANY_CASE_COPY: AnyCaseCustomCopy = {
  phrase1: 'Any case',
  phrase2: 'Any Need',
  watermarkText: 'youmotion',
};

export const ANY_CASE_ACTS: ActDefinition[] = [
  {
    id: 'ac-act-1',
    number: '01',
    title: 'Portal Torus & Entry',
    start: 0.0,
    end: 40 / 60,
    summary:
      'f000–f040 · Expanding hollow-core electric-indigo torus ring launches 6 radial-blurred Cool obsidian tiles into orbit while "Any case" fades in out-of-order letter by letter.',
    cameraSpec: 'Exponential Z-zoom launch (R: 112 → 442 px), clockwise entry spin (-79° → -13°)',
    easingSpec: 'easeOutExpo (k=9) radial expansion + staggered 17-frame per-character opacity ramp',
    shapeSpec: '6 squircles (radius 24.5%) inside expanding radial torus halo + 7.5× blurred ghost echo',
    audioSpec: '3.8–8.3 kHz crystalline chime burst layered over warm 84→52 Hz sub-bass bloom',
    swatches: [
      { name: 'Portal Cobalt', hex: '#1E46E6' },
      { name: 'Indigo Torus', hex: '#2324C1' },
      { name: 'Deep Void', hex: '#000000' },
      { name: 'Pearl Rim', hex: '#FCF5FF' },
    ],
  },
  {
    id: 'ac-act-2',
    number: '02',
    title: 'Cool Ring ("Any case")',
    start: 40 / 60,
    end: 82 / 60,
    summary:
      'f041–f081 · Clockwise orbital cruise of Photo, Eye, Magnifier, Wave, Sparkle & Music Note with rotating cobalt/magenta-white dual-lobe obsidian rim shaders and subtle text shimmer.',
    cameraSpec: 'Flat XY circular orbit (R=442 px, focal=920) with gentle ±5° per-tile Z-roll sway',
    easingSpec: 'Linear constant angular glide (+0.52 rad over 42f) + travelling cosine letter shimmer',
    shapeSpec: 'Opaque #010104 squircles (296×296 px), 26px inner bevel bleed + 2.8px razor rim',
    audioSpec: 'Airy dark ambient harmonic pad centered at 474 Hz (A#4) & 947 Hz octave',
    swatches: [
      { name: 'Photo Mint', hex: '#72FC9D' },
      { name: 'Eye Cyan', hex: '#0BF1FF' },
      { name: 'Wave Amber', hex: '#FF982A' },
      { name: 'Sparkle Violet', hex: '#A330FC' },
    ],
  },
  {
    id: 'ac-act-3',
    number: '03',
    title: '3D Yaw & Occlusion Swap',
    start: 82 / 60,
    end: 124 / 60,
    summary:
      'f082–f124 · 360° 3D Y-axis carousel flip: Eye sweeps across front occluding text, hard 1-frame Cool→Warm swap at f104→f105 behind text, and Flower masks the f115–f116 "Any case" → "Any Need" swap.',
    cameraSpec: 'Continuous 0→2π Y-axis yaw + bell-curve Z-push (+580 px peak @ f104.5) + Z=0 occlusion plane',
    easingSpec: 'easeInOutCubic full-turn yaw + sharp sin^2.2 Z-recession curve',
    shapeSpec: 'Billboarded front-facing tiles scaled by focal/(focal+z) for clean Z-depth sorting',
    audioSpec: 'Resonant 237–301 Hz bandpass whoosh + sub-sweep peaking at f096 (-9.4 dB)',
    swatches: [
      { name: 'Cobalt Lobe', hex: '#1668FF' },
      { name: 'Magenta Lobe', hex: '#B147D3' },
      { name: 'Amber Rim', hex: '#FFC32D' },
      { name: 'Lilac Rim', hex: '#BF97FF' },
    ],
  },
  {
    id: 'ac-act-4',
    number: '04',
    title: 'Warm Ring ("Any Need")',
    start: 124 / 60,
    end: 165 / 60,
    summary:
      'f125–f164 · Clockwise orbit of Smiling Flower, Liquid Purple Flame, Glowing Heart, Speech Bubble, Three Dots & Faceted Diamond lit by amber-gold and ice-lilac bevel rims.',
    cameraSpec: 'XY plane orbit (R=438 px) with orbiting clockwise dual-lobe rim speculars',
    easingSpec: 'Linear steady clockwise rotation + individual icon procedural micro-loops',
    shapeSpec: 'Warm obsidian squircles (amber-gold & ice-lilac lobes) + soft drop-glow on "Any Need"',
    audioSpec: 'Warm floating harmonic pad at 581 Hz & 797 Hz over soft low foundation',
    swatches: [
      { name: 'Molten Gold', hex: '#FFC32D' },
      { name: 'Flame Violet', hex: '#752BFB' },
      { name: 'Heart Cyan', hex: '#3FABC9' },
      { name: 'Diamond Orchid', hex: '#DC6EFE' },
    ],
  },
  {
    id: 'ac-act-5',
    number: '05',
    title: 'Radial Exit & Isolation',
    start: 165 / 60,
    end: 215 / 60,
    summary:
      'f165–f214 · "Any Need" drifts down 26px and fades out as 5 tiles accelerate outward into Z-darkness while the "..." tile peels in tilted -28° and glides upright to dead center.',
    cameraSpec: 'Ring expands R: 438 → 720 px & recedes +340 px in Z; "..." tile isolates to (360, 688)',
    easingSpec: 'easeInOutQuart ring dispersal + easeInOutCubic isolation arc & -28°→0° un-tilt',
    shapeSpec: 'Centered hero squircle expands to exact 330×330 px with amber top & lilac bottom bevel',
    audioSpec: 'Velvet sub-glide (115→74 Hz) & descending 452→301 Hz resonant tail',
    swatches: [
      { name: 'Top Amber', hex: '#FFC32D' },
      { name: 'Warm Bleed', hex: '#B56722' },
      { name: 'Bottom Lilac', hex: '#BF97FF' },
      { name: 'Dot White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'ac-act-6',
    number: '06',
    title: 'Dot Drop & Aura Charge',
    start: 215 / 60,
    end: 250 / 60,
    summary:
      'f215–f249 · Three white dots ripple horizontally then drop the center dot +43.5px into a tense inverted triangle while the outer aura expands royal blue → indigo → electric violet.',
    cameraSpec: 'Locked center macro composition (360, 688) with expanding radial energy halo',
    easingSpec: 'easeInOutCubic +43.5px center-dot drop + easeOutCubic aura bloom (R: 195→365 px)',
    shapeSpec: 'Three r=11.5 px white dots (75 px spacing) + blurred squircle perimeter aura boost',
    audioSpec: 'Rising dual-octave glassy shimmer (301→602 Hz / 903→1806 Hz) building anticipation',
    swatches: [
      { name: 'Royal Charge', hex: '#0058FF' },
      { name: 'Electric Indigo', hex: '#451BFB' },
      { name: 'Ultraviolet Peak', hex: '#5523FF' },
      { name: 'Deep Haze', hex: '#320279' },
    ],
  },
  {
    id: 'ac-act-7',
    number: '07',
    title: 'Glass Arrow Snap & Lift',
    start: 250 / 60,
    end: ANY_CASE_DURATION,
    summary:
      'f250–f289 · 1-frame snap to 3D liquid-silver glass ↑ arrow igniting cyan → violet-white, obsidian card & aura dissolve into black void, and lone white arrow lifts into the f000 portal burst.',
    cameraSpec: 'Static macro lock through f285, then crisp -18px upward lift with soft motion blur into loop seam',
    easingSpec: 'Hard 1-frame morph @ f250 + easeOutCubic 14-frame neon ignition + smoothstep void fade',
    shapeSpec: '154×166 px bevelled liquid-silver ↑ tube (10 px stem, recessed glass core & white rim)',
    audioSpec: 'Glassy 2.4 kHz snap + 1.42 kHz bell into deep 151 Hz sub-riser & 8.3 kHz portal release',
    swatches: [
      { name: 'Glass Core', hex: '#DADCF5' },
      { name: 'Cyan Ignite', hex: '#4AD6FF' },
      { name: 'Violet Bloom', hex: '#7462FF' },
      { name: 'Void White', hex: '#FAFAFF' },
    ],
  },
];

export function getActiveAnyCaseAct(t: number): ActDefinition {
  const clamped = ((t % ANY_CASE_DURATION) + ANY_CASE_DURATION) % ANY_CASE_DURATION;
  for (let i = ANY_CASE_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= ANY_CASE_ACTS[i].start) {
      return ANY_CASE_ACTS[i];
    }
  }
  return ANY_CASE_ACTS[0];
}
