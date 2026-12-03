import { ActDefinition, TARGET_FPS } from './timeline';

export const MINIMAL_DURATION = 49.316;
export const MINIMAL_TOTAL_FRAMES = Math.round(MINIMAL_DURATION * TARGET_FPS); // 2959 frames @ 60fps

/**
 * Pixel-sampled monochrome palette directly from the 1280×720 reference master:
 * - Paper Light Silver Background: #E5E5E5
 * - Deep Indigo-Charcoal Ink (dots, circles, map, sand, brand): #3F3E4D
 * - Crisp Body Ink (light geometric sans-serif): #434343
 * - Hairline Orbit / Rule Stroke: #8F8E9B
 * - Knocked-out Light Text inside #3F3E4D discs: #EAEAEF
 */
export const MIN_COLORS = {
  bg: '#E5E5E5',
  ink: '#3F3E4D',
  inkDeep: '#353442',
  text: '#434343',
  textMuted: '#6D6C78',
  hairline: '#8F8E9B',
  hairlineLight: '#B6B5BF',
  onDark: '#EAEAEF',
} as const;

export interface MinimalLayerFlags {
  physicsParticles: boolean;
  trimPathLines: boolean;
  radialForcefield: boolean;
  orbitalMotion: boolean;
  motionBlurTrails: boolean;
  typographicMasks: boolean;
}

export const DEFAULT_MINIMAL_LAYERS: MinimalLayerFlags = {
  physicsParticles: true,
  trimPathLines: true,
  radialForcefield: true,
  orbitalMotion: true,
  motionBlurTrails: true,
  typographicMasks: true,
};

export interface MinimalCustomCopy {
  greeting: string;
  brandWord: string;
  communityTitle: string;
  qualityLine1: string;
  qualityLine2: string;
  ctaLine1: string;
  ctaLine2: string;
}

export const DEFAULT_MINIMAL_COPY: MinimalCustomCopy = {
  greeting: 'Hello!',
  brandWord: 'fiverr',
  communityTitle: 'Great freelance\ncommunity',
  qualityLine1: 'We always provide',
  qualityLine2: 'high quality freelancers',
  ctaLine1: 'Order this gig for professional projects',
  ctaLine2: 'Exclusively on fiverr',
};

const CORE_SWATCHES = [
  { name: 'Silver Paper', hex: '#E5E5E5' },
  { name: 'Indigo Slate', hex: '#3F3E4D' },
  { name: 'Graphite Type', hex: '#434343' },
  { name: 'Orbit Hairline', hex: '#8F8E9B' },
];

export const MINIMAL_ACTS: ActDefinition[] = [
  {
    id: 'min-act-1',
    number: '01',
    title: 'Bouncing Dot Intro',
    start: 0.0,
    end: 3.15,
    summary:
      'A single indigo-charcoal dot (#3F3E4D) arcs into frame with velocity-elongated motion blur, bounces softly above ultra-light geometric type ("Hello!" → "We are"), and snaps into the bold lowercase brand mark.',
    cameraSpec: 'Static centered Swiss frame; velocity-stretched dot follows parabolic arc from bottom-left',
    easingSpec: 'cubic-bezier(0.16, 1, 0.3, 1) arc-in + damped gravity rebound + 1.35× back-out brand pop',
    shapeSpec: 'r = 0.082u dot with directional smear ellipse; 300-weight light sans → 800-weight fiverr®',
    audioSpec: 'Soft 116 BPM marimba plucks + pitched sine pops synchronized to each dot bounce',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-2',
    number: '02',
    title: 'Magnetic Bubble Wreath',
    start: 3.15,
    end: 5.95,
    summary:
      'The center dot blooms into a large 2.60u #3F3E4D disc ("Great freelance / community") while 223 inverted-scale bubbles (tiny tight circles hugging the core, medium mid-ring, chunky outer circles + blurred stragglers) stream inward and detonate outward.',
    cameraSpec: 'Centered 2.60u disc blooms, swells 1.22× on detonation, then collapses cleanly to one dot',
    easingSpec: 'Inverted radial size packing + asymmetric staggered gather + fast annular ring blast',
    shapeSpec: '223 collision-packed circles (tiny inner → large outer) + soft radial blur on late stragglers',
    audioSpec: 'Low-passed harmonic core swell + filtered band-pass explosion whoosh on blast',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-3',
    number: '03',
    title: 'Barbell Split & Propeller Wipe',
    start: 5.95,
    end: 9.85,
    summary:
      'The center dot splits into a solid 1.8px #3F3E4D barbell; huge 0.68u lines slide up and down out of the centerline while the horizontal bar stays locked between them before spinning 180° with motion blur to angularly erase the text.',
    cameraSpec: 'Horizontal center-slit reveal with locked center rule, 180° propeller wipe & vertical dot launch',
    easingSpec: 'cubic-bezier(0.65, 0, 0.35, 1) symmetrical 180° rotation with 5-tap angular blur trails',
    shapeSpec: 'Persistent 1.8px #3F3E4D barbell + polar-sector clip mask erasing typography behind the bar',
    audioSpec: 'Main 116 BPM kick/clap groove drops in on text split + sweeping propeller whoosh at 8.16s',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-4',
    number: '04',
    title: 'Apollonian Globe & DNA Waves',
    start: 9.85,
    end: 15.65,
    summary:
      'A dot traces a 360° hairline globe (r = 2.53u) that glides left while Apollonian circle-packed continents pan smoothly right-to-left inside the rotating aperture beside two-tone "We are known throughout the world...", dissolving into intersecting twin sine waves.',
    cameraSpec: 'Globe glides left (-3.68u) with rotating horizontal continent pan, exiting into twin DNA waves',
    easingSpec: 'Trim-path 360° arc draw + smooth planetary right-to-left pan across circular clip aperture',
    shapeSpec: '225 Apollonian hierarchical continent circles + two-tone typography + antiphase DNA sine waves',
    audioSpec: 'Steady indie groove + warm major chord pad on globe reveal + airy wave sweep at 13.85s',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-5',
    number: '05',
    title: 'Gooey Metaball Sunburst',
    start: 15.65,
    end: 20.1,
    summary:
      'Ten large circular petals bud off the 1.81u "We are trusted by millions" core with concave liquid metaball meniscus bridges, splitting outward into 20-dot rings and alternating outer dots & rounded metaball teardrop triangles.',
    cameraSpec: 'Centered floral expansion radiating across 4 harmonic rings with slow counter-drift',
    easingSpec: 'Staggered ring bloom (10 → 20 → 20 → 10+10 teardrops) with liquid metaball detachment necks',
    shapeSpec: 'Concave quadratic metaball tangent bridges + alternating outer dots & organic rounded triangles',
    audioSpec: 'Full groove lift + stacked major-triad bloom harmonics + inward retraction whoosh',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-6',
    number: '06',
    title: '9-Dot Exponential Curve',
    start: 20.1,
    end: 22.7,
    summary:
      'The core stretches horizontally into a 9-lobe overlapping bar, shrinks into 9 crisp equidistant dots above "Always improving the freelance community", then cascades upward into an exponential growth curve.',
    cameraSpec: 'Single disc stretches to 9-lobe caterpillar pill, tightens to dots, then rises exponentially',
    easingSpec: 'Right-to-left staggered lift following y = x^2.35 exponential power curve',
    shapeSpec: '9 uniform #3F3E4D dots + left-to-right feathered linear-gradient text mask reveal',
    audioSpec: '9-note ascending exponential marimba scale locked 1:1 to each dot lift (21.02s–21.85s)',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-7',
    number: '07',
    title: 'Gravity Column & Corner Drain',
    start: 22.65,
    end: 26.95,
    summary:
      '205 uniform rigid-body spheres (r = 0.182u) rain onto the flattened 9-dot curve, stacking all the way to the top edge directly above "And the amount of users" until a bottom-left corner opening funnels the entire column diagonally down.',
    cameraSpec: 'Full-height 5.72u ball column flush above 0.63u caption; diagonal funnel avalanche wipes text',
    easingSpec: 'Deterministic 60fps Verlet gravity (g = 8.4) + 6-pass rigid circle-circle collision solver',
    shapeSpec: '205 uniform #3F3E4D spheres + progressive bottom-left corner funnel opening',
    audioSpec: 'Tactile micro-drop percussion bursts during tank pour + low-mid avalanche whoosh at 25.32s',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-8',
    number: '08',
    title: '10×6 Forcefield Dot Lattice',
    start: 26.95,
    end: 31.35,
    summary:
      'Sixty bold varied-radius dots snap onto a clean 10×6 Cartesian grid around "We push the boundaries of the familiar", then an expanding circular shockwave pushes inner dots onto a crisp circular halo while outer columns hold steady.',
    cameraSpec: 'Full-viewport 10×6 varied-size lattice displaced radially outward onto expanding circle R(t)',
    easingSpec: 'Scattered-to-grid ease-out convergence + cubic ease-in circular halo forcefield push',
    shapeSpec: '60 varied-radius circles (6.5px–13.5px) riding shockwave rim + feathered caption dissolve',
    audioSpec: 'Continuous groove + deep low-passed sub-swell synchronized to the circular forcefield push',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-9',
    number: '09',
    title: 'Hyperspace Warp Horizons',
    start: 31.35,
    end: 35.15,
    summary:
      '112 razor-sharp 3D-projected radial streaks accelerate past the lens (thin at center, bold at edges, zero box mask) while "We strive for new horizons" glides smoothly through Z-space and rockets past camera.',
    cameraSpec: 'Forward Z-axis push from vanishing point; headline scales 0.84× → 1.48× → 2.9× with zero halo box',
    easingSpec: 'Continuous 1/z perspective acceleration + ease-in fly-past dissolve at 34.15s',
    shapeSpec: '112 depth-thickening radial lines (0.6px → 4.5px) directly behind clean 0.66u type',
    audioSpec: 'Peak filter-swept hyperspace riser climaxing right before the orbital breakdown',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-10',
    number: '10',
    title: '2-Orbit Planetary System',
    start: 35.15,
    end: 39.75,
    summary:
      'Two concentric hairline rings (inner 3.58u + cropped outer 6.25u) draw around the bold slab-serif fiverr® core as four large satellites ("Quality", "Reliability", "Creative", "Speed") with dark moons orbit before full-bleed swell.',
    cameraSpec: 'Centered 2-orbit solar system zooming outward as the 1.25u slab-serif core swells 100% full-bleed',
    easingSpec: 'Staggered trim-path ring draw + constant angular velocity orbits + rapid full-bleed iris swell',
    shapeSpec: '2 concentric 1.5px orbits, 4 big #E5E5E5-masked satellites (0.88u), dark moons & Arvo slab core',
    audioSpec: 'Airy breakdown with 4 crystalline pentatonic satellite pings + deep core-swell impact',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-11',
    number: '11',
    title: 'Curved S-Bulb Sand Hourglass',
    start: 39.75,
    end: 43.9,
    summary:
      'An open-ended curved S-bulb hairline hourglass draws around 190 packed micro-sand dots funneling in a sinuous falling stream onto 210 micro-dots piled across the full base between two-tone "Save your time" and "and your money".',
    cameraSpec: 'Centered curved glass illustration flanked by dark #3F3E4D left copy & muted #6D6C78 right copy',
    easingSpec: 'Continuous polyline trim-path walls + concave upper drain + sinuous falling micro-grain stream',
    shapeSpec: 'Asymmetric cubic-curve S-bulb hourglass + 442 individual micro-dots (upper, stream & base mound)',
    audioSpec: 'Uplifting groove return + high-passed delicate micro-grain shaker ticks synced to sand flow',
    swatches: CORE_SWATCHES,
  },
  {
    id: 'min-act-12',
    number: '12',
    title: 'Two-Tone Typographic CTA',
    start: 43.9,
    end: MINIMAL_DURATION,
    summary:
      'A silky left-to-right feathered mask unveils huge 0.75u Quicksand typography ("Order this gig for professional projects" / dark "Exclusively" + soft-grey "on fiverr") on pure #E5E5E5 before looping seamlessly.',
    cameraSpec: 'Locked Swiss negative-space endcard fading cleanly to #E5E5E5 for seamless loop restart',
    easingSpec: 'Feathered linear-gradient left-to-right opacity sweep across two stacked 0.75u lines',
    shapeSpec: 'Two-tone #3F3E4D / #6D6C78 rounded geometric sans centered in pure silver-paper space',
    audioSpec: 'Warm major-7th harmonic chord resolution with gentle tail decay to silence at 49.32s',
    swatches: CORE_SWATCHES,
  },
];

export function getActiveMinimalAct(time: number): ActDefinition {
  const t = ((time % MINIMAL_DURATION) + MINIMAL_DURATION) % MINIMAL_DURATION;
  for (let i = MINIMAL_ACTS.length - 1; i >= 0; i--) {
    if (t >= MINIMAL_ACTS[i].start) {
      return MINIMAL_ACTS[i];
    }
  }
  return MINIMAL_ACTS[0];
}
