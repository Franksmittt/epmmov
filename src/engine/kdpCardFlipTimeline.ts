import { ActDefinition } from './timeline';

export const KDP_CARDFLIP_FPS = 60;
export const KDP_CARDFLIP_CARD_COUNT = 5;
export const KDP_CARDFLIP_SLIDE_DUR = 2.5;
export const KDP_CARDFLIP_DURATION = KDP_CARDFLIP_CARD_COUNT * KDP_CARDFLIP_SLIDE_DUR; // 12.50s seamless loop
export const KDP_CARDFLIP_TOTAL_FRAMES = Math.round(KDP_CARDFLIP_DURATION * KDP_CARDFLIP_FPS);

export const KDP_CARDFLIP_REFERENCE_URL =
  '/assets/aistudio/958591e473622fec12ba49150b13961d_95b2cdce.mp4';

export const KDP_CARDFLIP_9X16_ACTS: ActDefinition[] = [
  {
    id: 'kdpcf-act-1',
    number: '01',
    title: 'Card 01 · Exterior Painting (Optical Postcard Lens)',
    start: 0.0,
    end: 2.5,
    summary:
      'Opens on a sunlit contemporary Krugersdorp double-storey home sliding seamlessly behind a floating warm-cream postcard (#F5F3EC) with an oversized rounded photo window (69% card height, zero subtext/icons) and bold heavyweight Fraunces serif title: "Exterior / Painting".',
    cameraSpec: 'Full-bleed horizontal background glide + projective 3D rotateY card flip at seam.',
    easingSpec: '1.46s calm readable dwell + 1.04s cubic-bezier(0.76, 0, 0.24, 1) swipe & 180° flip.',
    shapeSpec: 'Warm cream rounded postcard, oversized inner photo window, zero blank white space.',
    audioSpec: '96 BPM warm editorial Rhodes & brushed beat + tactile silk card-flip whoosh.',
    swatches: [
      { name: 'Warm Cream Card', hex: '#F5F3EC' },
      { name: 'Deep Forest Ink', hex: '#0E1A15' },
      { name: 'Highveld Cloud', hex: '#94A3B8' },
      { name: 'Charcoal Trim', hex: '#262B32' },
    ],
  },
  {
    id: 'kdpcf-act-2',
    number: '02',
    title: 'Card 02 · Roof Coating (Tiled & IBR Waterproofing)',
    start: 2.5,
    end: 5.0,
    summary:
      'Glides horizontally as the card pivots cleanly in 3D perspective to unveil a dramatic charcoal roof ridge against cobalt Highveld sky — matching the peak-in-window optical lens effect with bold "Roof / Coating" serif typography.',
    cameraSpec: 'Synchronized background swipe + mid-seam 3D edge-on card swap into Roof Coating.',
    easingSpec: 'Symmetric S-curve horizontal background pan locked to 3D Y-axis flip inertia.',
    shapeSpec: 'Large rounded hero photo frame occupying 69% of card height + bold 2-line display serif.',
    audioSpec: 'Soft paper-turn brush click + warm Rhodes seventh chord change.',
    swatches: [
      { name: 'Warm Cream Card', hex: '#F5F3EC' },
      { name: 'Deep Forest Ink', hex: '#0E1A15' },
      { name: 'Cobalt Highveld Sky', hex: '#2563EB' },
      { name: 'Roof Charcoal', hex: '#28303B' },
    ],
  },
  {
    id: 'kdpcf-act-3',
    number: '03',
    title: 'Card 03 · Estates & Complexes (Body Corporates & HOAs)',
    start: 5.0,
    end: 7.5,
    summary:
      'Sweeps into a symmetrical West Rand townhouse estate complex with crisp freshly painted facades and charcoal tiled roofs, framed tightly in the expanded card window above "Estates & / Complexes".',
    cameraSpec: 'Optical magnifying-lens alignment between sliding estate aerial & inner card window.',
    easingSpec: 'Silky deceleration to dead-flat 0° tilt for effortless mobile readability.',
    shapeSpec: 'Clean cream border frame, dynamic shadow shift, realistic 3D card thickness edge.',
    audioSpec: 'Warm bass walk + gentle lo-fi snare groove.',
    swatches: [
      { name: 'Warm Cream Card', hex: '#F5F3EC' },
      { name: 'Deep Forest Ink', hex: '#0E1A15' },
      { name: 'Estate Sandstone', hex: '#C8B9A6' },
      { name: 'Slate Roof', hex: '#333B46' },
    ],
  },
  {
    id: 'kdpcf-act-4',
    number: '04',
    title: 'Card 04 · Vacant & New Builds (Move-In Ready)',
    start: 7.5,
    end: 10.0,
    summary:
      'Flips cleanly into a sunlit, completely empty unfurnished modern architectural interior with freshly painted matte white plaster walls and clean floor geometry above "Vacant & / New Builds".',
    cameraSpec: 'Continuous right-to-left architectural strip + 3D perspective card flip.',
    easingSpec: 'Smooth spring-free deceleration with subtle ambient optical depth.',
    shapeSpec: 'Oversized 69% photo aperture highlighting clean vacant architectural finishes.',
    audioSpec: 'Warm airy chord lift + subtle percussive swipe.',
    swatches: [
      { name: 'Warm Cream Card', hex: '#F5F3EC' },
      { name: 'Deep Forest Ink', hex: '#0E1A15' },
      { name: 'Alabaster Plaster', hex: '#EDEAE3' },
      { name: 'Window Graphite', hex: '#1F242B' },
    ],
  },
  {
    id: 'kdpcf-act-5',
    number: '05',
    title: 'Card 05 · Krugersdorp Painting (Owner-Managed · 076 471 9933)',
    start: 10.0,
    end: KDP_CARDFLIP_DURATION,
    summary:
      'Resolves on our bespoke editorial portrait of master painter Rico outside a freshly painted Krugersdorp home beneath "Krugersdorp / Painting" and a clean single-line contact bar (076 471 9933 · krugersdorppainting.co.za), before flipping seamlessly back into Card 01.',
    cameraSpec: 'Seamless wrap-around loop transition back to Exterior Painting.',
    easingSpec: 'Balanced dwell + identical 3D flip cadence ensuring zero loop seam.',
    shapeSpec: 'Oversized portrait window + clean brand title + unobtrusive single-line phone/URL.',
    audioSpec: 'Resolved major-9th warm Rhodes chord looping cleanly into bar 1.',
    swatches: [
      { name: 'Warm Cream Card', hex: '#F5F3EC' },
      { name: 'Deep Forest Ink', hex: '#0E1A15' },
      { name: 'Workwear Charcoal', hex: '#373D45' },
      { name: 'Chalk Facade', hex: '#F4F4F1' },
    ],
  },
];

export const KDP_CARDFLIP_4X5_ACTS: ActDefinition[] = KDP_CARDFLIP_9X16_ACTS.map((act, idx) => ({
  ...act,
  id: `kdpcf4x5-act-${idx + 1}`,
  cameraSpec: `Native 4:5 portrait postcard ratio (zero cropping) — ${act.cameraSpec}`,
}));

export interface KdpCardFlipLayerFlags {
  backgroundSlide: boolean;
  floating3dCard: boolean;
  opticalLensPop: boolean;
  outroContactLine: boolean;
}

export const DEFAULT_KDP_CARDFLIP_LAYERS: KdpCardFlipLayerFlags = {
  backgroundSlide: true,
  floating3dCard: true,
  opticalLensPop: true,
  outroContactLine: true,
};

export interface KdpCardFlipCustomCopy {
  card1Line1: string;
  card1Line2: string;
  card2Line1: string;
  card2Line2: string;
  card3Line1: string;
  card3Line2: string;
  card4Line1: string;
  card4Line2: string;
  card5Line1: string;
  card5Line2: string;
  contactLine: string;
  cardBgHex: string;
  inkHex: string;
}

export const DEFAULT_KDP_CARDFLIP_COPY: KdpCardFlipCustomCopy = {
  card1Line1: 'Exterior',
  card1Line2: 'Painting',
  card2Line1: 'Roof',
  card2Line2: 'Coating',
  card3Line1: 'Estates &',
  card3Line2: 'Complexes',
  card4Line1: 'Vacant &',
  card4Line2: 'New Builds',
  card5Line1: 'Krugersdorp',
  card5Line2: 'Painting',
  contactLine: '076 471 9933 · krugersdorppainting.co.za',
  cardBgHex: '#F5F3EC',
  inkHex: '#0E1A15',
};

function resolveAct(acts: ActDefinition[], timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_CARDFLIP_DURATION) + KDP_CARDFLIP_DURATION) % KDP_CARDFLIP_DURATION;
  for (let i = acts.length - 1; i >= 0; i--) {
    if (t >= acts[i].start) return acts[i];
  }
  return acts[0];
}

export const getActiveKdpCardFlip9x16Act = (t: number) => resolveAct(KDP_CARDFLIP_9X16_ACTS, t);
export const getActiveKdpCardFlip4x5Act = (t: number) => resolveAct(KDP_CARDFLIP_4X5_ACTS, t);
