import { ActDefinition, TARGET_FPS } from './timeline';

export const CLEAN_SEAL_LEAD = 9.4;
export const CLEAN_SEAL_BODY = 16.8;
export const CLEAN_SEAL_DURATION = CLEAN_SEAL_LEAD + CLEAN_SEAL_BODY; // 26.20 s
export const CLEAN_SEAL_TOTAL_FRAMES = Math.round(CLEAN_SEAL_DURATION * TARGET_FPS); // 1572 frames @ 60fps

export interface CleanSealBeat {
  id: 'clean' | 'seal' | 'paint';
  wordTop: string;
  wordMain: string;
  fullText: string;
  photoIndex: number;
  // Body-local times (0.00 .. 16.80, absolute = CLEAN_SEAL_LEAD + local)
  card: number;
  closeDur: number; // duration of previous photo slitting shut into this title card
  slit: number; // when this title begins opening onto its roof photo
  open: number; // when the slit completes
  end: number; // when this beat hands off to the next beat or 3x3
}

/**
 * Overlapped, velocity-driven body beat schedule (body-local seconds):
 * - Notice opening (8.75..9.40 absolute) smoothly slits shut into "We clean", so card 0 begins seamlessly.
 * - Each slit is 0.74s quartic in-out (crisper, silkier than the old 0.85s symmetric cubic).
 * - Photo zoom begins AT `slit` and breathes continuously all the way through `end` (zero dead freezes).
 */
export const CLEAN_SEAL_BEATS: CleanSealBeat[] = [
  {
    id: 'clean',
    wordTop: 'We',
    wordMain: 'clean',
    fullText: 'We clean',
    photoIndex: 0, // high-pressure roof wash
    card: 0.0,
    closeDur: 0.0,
    slit: 0.78,
    open: 1.52,
    end: 3.2,
  },
  {
    id: 'seal',
    wordTop: 'We',
    wordMain: 'seal',
    fullText: 'We seal',
    photoIndex: 1, // primer / sealer roller craft
    card: 3.2,
    closeDur: 0.66,
    slit: 4.42,
    open: 5.16,
    end: 6.55,
  },
  {
    id: 'paint',
    wordTop: 'We',
    wordMain: 'paint',
    fullText: 'We paint',
    photoIndex: 2, // airless spray roof painting macro (also center cell of 3x3)
    card: 6.55,
    closeDur: 0.65,
    slit: 7.76,
    open: 8.5,
    end: 9.85,
  },
];

// Overlapped post-beat milestones (body-local seconds; absolute = +9.40s)
export const CLEAN_SEAL_SHAPE_AT = 9.85; // 19.25s abs: "We paint" hero card whips & drops inward
export const CLEAN_SEAL_SHAPE_END = 10.38; // 19.78s abs: impact bounce beat
export const CLEAN_SEAL_EXPAND_AT = 10.32; // 19.72s abs: EXPLOSION — 8 cards blast radially out on impact!
export const CLEAN_SEAL_GRID_AT = 11.24; // 20.64s abs: elastic spring settle into living 3x3 wall
export const CLEAN_SEAL_MERGE_AT = 12.02; // 21.42s abs: anticipation kick + swirling vortex implosion to 1
export const CLEAN_SEAL_MERGE_END = 12.92; // 22.32s abs: cards slam back behind center card
export const CLEAN_SEAL_SOLID_AT = 12.78; // 22.18s abs: center card catches momentum -> 3D flip + Z-spin!
export const CLEAN_SEAL_LOGO_AT = 13.52; // 22.92s abs: spin explodes outward into #050608 + spring KDP logo
export const CLEAN_SEAL_CONTACT_AT = 14.08; // 23.48s abs: frosted dark-glass Contact Dock lifts in

// 3x3 slot map. Center cell 4 is photo 2, the We paint still.
// Clean 0/13/14, seal 1/11/12 and paint 15/2/16 are placed so no two
// of the same job share an edge.
export const CLEAN_SEAL_GRID: number[] = [0, 1, 15, 11, 2, 13, 16, 14, 12];

export interface KdpCleanSealLayerFlags {
  openingSearch: boolean;
  blueGlowTrail: boolean;
  dimensionalSlits: boolean;
  innerParallax: boolean;
  motionShutter: boolean;
  subtleGrain: boolean;
  outroContacts: boolean;
}

export const DEFAULT_KDP_CLEAN_SEAL_LAYERS: KdpCleanSealLayerFlags = {
  openingSearch: true,
  blueGlowTrail: true,
  dimensionalSlits: true,
  innerParallax: true,
  motionShutter: true,
  subtleGrain: true,
  outroContacts: true,
};

export interface KdpCleanSealCopy {
  brandName: string;
  searchPrompt: string;
  beat1Word: string;
  beat2Word: string;
  beat3Word: string;
  phone: string;
  email: string;
  website: string;
  tagline: string;
  brandBlue: string;
  navyBg: string;
  outroBg: string;
}

export const DEFAULT_KDP_CLEAN_SEAL_COPY: KdpCleanSealCopy = {
  brandName: 'Krugersdorp Painting',
  searchPrompt: 'Need your roof Painted?',
  beat1Word: 'We clean',
  beat2Word: 'We seal',
  beat3Word: 'We paint',
  phone: '076 471 9933',
  email: 'info@krugersdorppainting.co.za',
  website: 'krugersdorppainting.co.za',
  tagline: 'Free on-site quotes · West Rand',
  brandBlue: '#2563EB',
  navyBg: '#0B1F33',
  outroBg: '#050608',
};

export const KDP_CLEAN_SEAL_ACTS: ActDefinition[] = [
  {
    id: 'cs-lead',
    number: '01',
    title: 'Roof Mark, Kinetic Name & Curved Search Launch',
    start: 0.0,
    end: 9.4,
    summary:
      'Opens on black with the geometric KDP roof gable mark sweeping into a brand-blue (#2563EB) flash. "Krugersdorp Painting" types with humanized rhythm as a continuous luminous blue filament flows right into the orbiting pill button. A sleek search bar types "Need your roof Painted?", a Bezier-arcing cursor clicks Send with spring recoil, and the bar spins 180° directly into an overlapping full-roof unfold that slits seamlessly into Act 02.',
    cameraSpec: 'Safe living micro-drift (1.00×→1.032×) with momentum-linked spin→expand handoff at 6.88s',
    easingSpec: 'Quartic in-out spin, Quint out arrivals, quadratic Bezier cursor arc & spring click recoil',
    shapeSpec: 'Architectural gable roof mark, 600×76 glass search bar (r=38→28) & 620×1180 hero roof card',
    audioSpec: 'Crystalline riser, humanized keystrokes, pill glass chime, tactile click & overlapping spin-to-expand whoosh',
    swatches: [
      { name: 'KDP Brand Blue', hex: '#2563EB' },
      { name: 'Click Flash', hex: '#D7E6FF' },
      { name: 'Search Linen', hex: '#F4EFE6' },
      { name: 'Deep Canvas', hex: '#050608' },
    ],
  },
  {
    id: 'cs-clean',
    number: '02',
    title: 'We Clean · Dimensional Center Slit',
    start: 9.4,
    end: 12.6,
    summary:
      'The hero roof slits shut seamlessly into a radial-lit brand blue card. "We clean" rises word-by-word out of an invisible baseline clip mask before parting on a dimensional horizontal center slit with inner edge shadows and sine-faded hairlines to unveil high-pressure roof hydro-cleaning already breathing softly in motion.',
    cameraSpec: 'Continuous photo breathe (1.11×→1.00×) active from slit open through hold — zero frozen frames',
    easingSpec: 'Asymmetric easeInOutQuart (0.74s slit) + 65ms staggered easeOutQuint masked typography',
    shapeSpec: 'Radial-lit #2563EB split curtain with feathered cut-edge shadows & 1.5px sine-modulated hairline',
    audioSpec: 'Bridged warm ambient pad + velocity-shaped bandpass air whoosh peaking at mid-slit',
    swatches: [
      { name: 'Lit Brand Blue', hex: '#2F6EF5' },
      { name: 'Deep Edge Blue', hex: '#1D4ED8' },
      { name: 'Hydro Mist', hex: '#DCE5EC' },
    ],
  },
  {
    id: 'cs-seal',
    number: '03',
    title: 'We Seal · Reverse Peel & Primer Reveal',
    start: 12.6,
    end: 15.95,
    summary:
      'The hydro-cleaning photograph peels shut smoothly on a 0.66s reverse slit into "We seal", then parts again with counter-scaling depth parallax onto a distinct primer & waterproofing roller coat plate.',
    cameraSpec: 'Reverse curtain close → staggered baseline title reveal → counter-scaling photo push-out',
    easingSpec: 'Quartic in-out reverse & forward slits with zero hard cuts between roofs',
    shapeSpec: 'Full-bleed split aperture over deep navy (#0B1F33) backing',
    audioSpec: 'Soft reverse suction sweep into warm harmonic pulse & forward air whoosh',
    swatches: [
      { name: 'Brand Blue', hex: '#2563EB' },
      { name: 'Slate Navy', hex: '#0B1F33' },
      { name: 'Sealer Coat', hex: '#8A98A8' },
    ],
  },
  {
    id: 'cs-paint',
    number: '04',
    title: 'We Paint · Airless Spray Macro Reveal',
    start: 15.95,
    end: 19.25,
    summary:
      'Peels seamlessly from sealing into "We paint", opening onto a dramatic airless spray-gun roof coating photograph that carries uninterrupted straight into the center cell of the 3×3 showcase.',
    cameraSpec: 'Continuous breathing drift bridging straight into the 19.25s center-tile compression',
    easingSpec: 'Quartic in-out slit paired with Quint out typographic tracking settle',
    shapeSpec: 'Seamless single-object photo continuity into center tile index 4',
    audioSpec: 'Air whoosh transition + subtle low sub-lift priming the 3×3 climax',
    swatches: [
      { name: 'Brand Blue', hex: '#2563EB' },
      { name: 'Anthracite Sheen', hex: '#1F242A' },
      { name: 'Backlit Mist', hex: '#E3B980' },
    ],
  },
  {
    id: 'cs-nine',
    number: '05',
    title: 'Kinetic Drop-Explosion to 9 Cards & Vortex Implosion',
    start: 19.25,
    end: 22.18,
    summary:
      'The paint roof drops inward with elastic impact recoil and a luminous blue shockwave, exploding outward into eight orbiting roof cards with spring overshoot, curved fling arcs, flight rotation, and zero-G floating drift—before snapping outward in anticipation and swirling back into one center card on a tight vortex arc.',
    cameraSpec: 'Drop-impact camera punch (1.04×) → living zero-G 3×3 float → vortex implosion whip',
    easingSpec: 'easeOutBack radial explosion, easeInBack anticipation kick & spiral vortex collapse',
    shapeSpec: '9 floating rounded roof cards with radial shockwave ring, curved fling trajectories & inner parallax',
    audioSpec: 'Drop suction sweep, low impact pop, explosive burst whoosh, rapid crystal taps & vortex gather',
    swatches: [
      { name: 'Body Navy', hex: '#0B1F33' },
      { name: 'Shockwave Blue', hex: '#3B82F6' },
      { name: 'Brand Blue', hex: '#2563EB' },
    ],
  },
  {
    id: 'cs-outro',
    number: '06',
    title: '3D Card Spin-Expand, KDP Logo & Glass Contact Dock',
    start: 22.18,
    end: 26.2,
    summary:
      'Catching the vortex momentum, the reunited center card whips through a 360° Z-spin + 180° 3D card-flip flashing luminous brand blue and the KDP roof mark mid-turn, then expands mid-spin directly into obsidian (#050608) as the official KDP logo springs in above the frosted dark-glass Contact Dock.',
    cameraSpec: 'Momentum-coupled 3D flip + Z-spin → explosive full-bleed expand → spring KDP logo pop',
    easingSpec: 'Continuous quartic spin-to-expand curve + easeOutBack logo pop + easeOutQuint Contact Dock lift',
    shapeSpec: '3D-flipped hero card with glowing blue rim → frosted obsidian Contact Dock & sheen-swept CTA',
    audioSpec: 'Silky spin-expand whoosh, mid-flip chime, major-9th logo resolve & subtle Contact Dock ticks',
    swatches: [
      { name: 'Outro Obsidian', hex: '#050608' },
      { name: 'Glass Dock', hex: '#0E1525' },
      { name: 'CTA Brand Blue', hex: '#2563EB' },
      { name: 'KDP Roller Linen', hex: '#E1D5CE' },
    ],
  },
];

export function getActiveKdpCleanSealAct(time: number): ActDefinition {
  const t = ((time % CLEAN_SEAL_DURATION) + CLEAN_SEAL_DURATION) % CLEAN_SEAL_DURATION;
  return (
    KDP_CLEAN_SEAL_ACTS.find((a) => t >= a.start && t < a.end) ??
    KDP_CLEAN_SEAL_ACTS[KDP_CLEAN_SEAL_ACTS.length - 1]
  );
}
