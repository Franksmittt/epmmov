import { ActDefinition, TARGET_FPS } from './timeline';

export const POWER_OF_LIGHT_DURATION = 20.0; // Exact 20.000s MP4 master (600f @ 30fps -> 1200f @ 60fps)
export const POWER_OF_LIGHT_TOTAL_FRAMES = Math.round(POWER_OF_LIGHT_DURATION * TARGET_FPS); // 1200 frames @ 60fps

export const POWER_OF_LIGHT_REFERENCE_URL =
  '/assets/aistudio/Light_is_doing_more_work_than_you_think.This_is_built_entirely_in_After_Effects___no_plugins._A__e2096430.mp4';

export interface PowerOfLightLayerFlags {
  volumetricBeams: boolean;
  chromaticDispersion: boolean;
  geometricVectors: boolean;
  lumaTypography: boolean;
  horizonBloom: boolean;
  voidVignette: boolean;
}

export const DEFAULT_POWER_OF_LIGHT_LAYERS: PowerOfLightLayerFlags = {
  volumetricBeams: true,
  chromaticDispersion: true,
  geometricVectors: true,
  lumaTypography: true,
  horizonBloom: true,
  voidVignette: true,
};

export interface PowerOfLightCustomCopy {
  phrase1: string;
  phrase2: string;
  phrase3: string;
  phrase4: string;
  phrase5: string;
  brandUrl: string;
  phrase7: string;
}

export const DEFAULT_POWER_OF_LIGHT_COPY: PowerOfLightCustomCopy = {
  phrase1: 'welcome',
  phrase2: 'This is the power',
  phrase3: 'of light',
  phrase4: 'revealing details',
  phrase5: 'in motion',
  brandUrl: 'neuronfx.com',
  phrase7: 'start creating',
};

const LIGHT_SWATCHES = [
  { name: 'Void Midnight', hex: '#02030A' },
  { name: 'Coral Fringe', hex: '#FDCCBC' },
  { name: 'Electric Core', hex: '#A1E4FF' },
  { name: 'Royal Cobalt', hex: '#2952E6' },
  { name: 'Stage Silver', hex: '#EAEEF4' },
];

export const POWER_OF_LIGHT_ACTS: ActDefinition[] = [
  {
    id: 'pol-act-1',
    number: '01',
    title: 'Orbital Arc & Inscribed Diamond',
    start: 0.0,
    end: 4.87,
    summary:
      'A razor 1.4px silver arc sweeps counter-clockwise along the R=187px master circle. "welcome" types on character-by-character as a bright vertex dot ignites on the circumference and projects an inscribed rotating 45° diamond with soft inward edge lighting, before erasing from the left and folding into a vertical slit at the left tangent (x=173).',
    cameraSpec:
      'Locked 1:1 square frame anchored around the invisible R=187px (52% canvas) master geometry circle.',
    easingSpec:
      'Fluid cubic-quartic trim-path sweep, 0%-smoothness stepped typewriter reveal/erase, and easeInOutCubic 45° diamond lock.',
    shapeSpec:
      '1.4px circular trim path, 3.5px glowing vertex dots, inscribed square with inward cool-silver edge gradients, and chevron→slit fold.',
    audioSpec: 'Atmospheric synth pulse opening into the 156/78 BPM rhythmic grid with beat locks at 1.33s, 2.67s, and 4.00s.',
    swatches: [
      { name: 'Void Canvas', hex: '#000202' },
      { name: 'Silver Hairline', hex: '#BCC0C6' },
      { name: 'Vertex Core', hex: '#FFFFFF' },
      { name: 'Inner Edge Glow', hex: '#D6D7DE' },
    ],
  },
  {
    id: 'pol-act-2',
    number: '02',
    title: 'Chromatic Beam I: This is the power',
    start: 4.87,
    end: 6.87,
    summary:
      'A blue jet leaks leftward from the vertical slit at x=173 before the slit whips across to the right tangent (x=546), flaring open an additive RGB-dispersed volumetric cone (warm coral top, cyan-white core, royal cobalt bottom) that progressively reveals and lights "This is the power" before pinching back to a floating hairline.',
    cameraSpec:
      'Static dark void; emitter slit travels across the full master circle diameter (x=173 → x=546) in 0.47s.',
    easingSpec:
      'Snappy easeOutQuart lateral slit launch, subtle floating rotational drift, and easeInCubic cone shutter pinch.',
    shapeSpec:
      'Razor 1.6px white emitter slit + 3-channel additive angular-offset volumetric radial cone + beam luma-matted typography.',
    audioSpec: 'Electronic kick & chord drop at 4.90s with crisp rhythmic peaks at 6.07s and 6.47s.',
    swatches: LIGHT_SWATCHES,
  },
  {
    id: 'pol-act-3',
    number: '03',
    title: 'Inverted Spectrum: of light',
    start: 6.87,
    end: 9.53,
    summary:
      'The bare hairline swings onto the opposite left arc and unfolds rightward—naturally inverting the chromatic dispersion (royal cobalt top, cyan-white core, warm coral bottom). It pivots slowly counter-clockwise across "of light", accelerating flat to horizontal so the bright core flashes across the word before snapping shut.',
    cameraSpec:
      'Emitter orbits along the left arc of the R=187px circle while sweeping continuously from near-vertical to 0° horizontal.',
    easingSpec:
      'Smooth easeOutCubic beam unfold (6.87s–7.40s), meditative counter-clockwise drift, and fast easeInQuart horizontal snap-shut.',
    shapeSpec:
      'Inverted-polarity 3-channel chromatic cone with hard back-plane cutoff and luminance-coupled letter illumination.',
    audioSpec: 'Steady 0.385s quarter-note pulse driving the continuous rotational sweep into the 9.37s closure flash.',
    swatches: LIGHT_SWATCHES,
  },
  {
    id: 'pol-act-4',
    number: '04',
    title: 'Diagonal Sweep: revealing details',
    start: 9.53,
    end: 12.03,
    summary:
      'With light extinguished, the bare white line spins clockwise across the frame to the right arc and erupts into a high-contrast downward-left chromatic beam. "details" blazes inside the cyan-white core while "revealing" fades softly into the shadowed slate-blue tail, before the slit collapses to dead center as a single point.',
    cameraSpec:
      'Right-arc diagonal emitter projecting steeply toward the bottom-left quadrant, then centering to (360, 360).',
    easingSpec:
      'Crisp 270ms bare-line spin, punchy easeOutQuart beam ignition at 9.83s, and smooth contraction into a central singularity.',
    shapeSpec:
      'Steeply canted emitter aperture, elongated cobalt lower falloff, and linear length collapse into a 3px white point.',
    audioSpec: 'Strong transient hit on 9.73s spin-up and 11.03s peak luminance surge.',
    swatches: LIGHT_SWATCHES,
  },
  {
    id: 'pol-act-5',
    number: '05',
    title: 'Chromatic Orb: in motion',
    start: 12.03,
    end: 14.3,
    summary:
      'From the central singularity, a hairline ring blooms outward to the exact R=187px master radius as its center dot dissolves. An additive cobalt-cyan-amber rim light sweeps clockwise inside the circular mask around "in motion" before the orb accelerates exponentially past the frame edges as a portal transition.',
    cameraSpec:
      'Concentric radial expansion (R=0 → R=187px hold → R=580px portal fly-through) locked to canvas center.',
    easingSpec:
      'EaseOutQuart nucleation to R=187px, smooth linear clockwise rim orbit, and easeInExpo portal scale-through.',
    shapeSpec:
      '1.2px silver outer circle stroke enclosing a clipped 3-channel chromatic inner-rim gradient and cool-lit center type.',
    audioSpec: 'Atmospheric synth swell at 12.80s building momentum into the 13.93s–14.33s portal surge.',
    swatches: [
      { name: 'Orb Cobalt', hex: '#2850FF' },
      { name: 'Specular Cyan', hex: '#9FFDFF' },
      { name: 'Amber Rim', hex: '#F3DDC0' },
      { name: 'Ember Edge', hex: '#D46E3C' },
    ],
  },
  {
    id: 'pol-act-6',
    number: '06',
    title: 'Monochrome Horizon: neuronfx.com',
    start: 14.13,
    end: 17.53,
    summary:
      'Overlapping the exiting orb, a needle-thin vertical white ray stretches horizontally into a razor stage slit projecting a pure monochrome upward trapezoid. On the beat, "neuronfx.com" rises out from behind the masked slit as the light melts into a blinding anamorphic horizon bloom before collapsing laterally into a laser wedge.',
    cameraSpec:
      'Locked horizontal stage at y=365px with strict lower-half darkness and full-width upper atmospheric bloom.',
    easingSpec:
      'EaseOutQuart slit expansion (14.30s–15.67s), crisp masked vertical text rise (15.77s–16.03s), and rapid lateral collapse.',
    shapeSpec:
      'Zero-chroma cool-white volumetric trapezoid morphing into an anamorphic elliptical horizon flare.',
    audioSpec: 'Percussive lift at 14.33s, beat-locked horizon bloom burst at 15.87s, and 17.37s compression sweep.',
    swatches: [
      { name: 'Pure Core', hex: '#FFFFFF' },
      { name: 'Stage Silver', hex: '#EAEEF4' },
      { name: 'Cool Mist', hex: '#8FA0AE' },
      { name: 'Void Floor', hex: '#000202' },
    ],
  },
  {
    id: 'pol-act-7',
    number: '07',
    title: 'Laser Pivot & Finale: start creating',
    start: 17.53,
    end: 20.0,
    summary:
      'The collapsed horizon becomes a piercing tapered white laser pivoting counter-clockwise from its right apex before opening into a monochrome right-side emitter slit. "start creating" glows cleanly in pure silver-white beam falloff as the slit rotates clockwise to horizontal, slicing the phrase away cleanly into darkness.',
    cameraSpec:
      'Apex-pinned laser pivot transitioning back to the right tangent (x=546) of the R=187px master circle.',
    easingSpec:
      'Smooth angular laser sweep (17.57s–18.07s), easeOutQuart cone open, and decisive easeInCubic clockwise shutter close.',
    shapeSpec:
      'Tapered monochrome laser shaft, pure cool-white volumetric aperture cone, and final razor-line fade to void.',
    audioSpec: 'Final beat cascade (17.77s–19.50s) resolving cleanly into silence at 20.00s.',
    swatches: [
      { name: 'Laser White', hex: '#FFFFFF' },
      { name: 'Silver Core', hex: '#BCC5D1' },
      { name: 'Shadow Tail', hex: '#171D25' },
      { name: 'Void End', hex: '#000202' },
    ],
  },
];

export function getActivePowerOfLightAct(time: number): ActDefinition {
  const t = ((time % POWER_OF_LIGHT_DURATION) + POWER_OF_LIGHT_DURATION) % POWER_OF_LIGHT_DURATION;
  for (let i = POWER_OF_LIGHT_ACTS.length - 1; i >= 0; i--) {
    if (t >= POWER_OF_LIGHT_ACTS[i].start) return POWER_OF_LIGHT_ACTS[i];
  }
  return POWER_OF_LIGHT_ACTS[0];
}
