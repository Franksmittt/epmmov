import { ActDefinition } from './timeline';

export const THEATRE_DROSTE_DURATION = 280 / 24; // Exact 11.6667s (280 frames @ 24fps)
export const THEATRE_DROSTE_FPS = 60;
export const THEATRE_DROSTE_TOTAL_FRAMES = Math.round(
  THEATRE_DROSTE_DURATION * THEATRE_DROSTE_FPS
); // 700
export const THEATRE_DROSTE_REFERENCE_URL =
  '/assets/aistudio/560bfd2732f631a02f34ad27d2a868df_720w_c93057f8.mp4';

export interface TheatreDrosteLayerFlags {
  backdropAndLighting: boolean;
  womanPortraitAndEyes: boolean;
  operaGlassesAndHandle: boolean;
  artDecoCollar: boolean;
  theatreArchitecture: boolean;
}

export const DEFAULT_THEATRE_DROSTE_LAYERS: TheatreDrosteLayerFlags = {
  backdropAndLighting: true,
  womanPortraitAndEyes: true,
  operaGlassesAndHandle: true,
  artDecoCollar: true,
  theatreArchitecture: true,
};

export interface TheatreDrosteCustomCopy {
  theatreTitle: string;
  crimsonHex: string;
  oxbloodHex: string;
  inkBlackHex: string;
  peachHex: string;
  ivoryHex: string;
}

export const DEFAULT_THEATRE_DROSTE_COPY: TheatreDrosteCustomCopy = {
  theatreTitle: 'THEATRE DES CHAMPS-ELYSEES',
  crimsonHex: '#DC0010',
  oxbloodHex: '#64000C',
  inkBlackHex: '#080000',
  peachHex: '#F8A46C',
  ivoryHex: '#F8F4E8',
};

export const THEATRE_DROSTE_ACTS: ActDefinition[] = [
  {
    id: 'td-act-1',
    number: '01',
    title: 'Lens Emergence & Portrait Unfold',
    start: 0.0,
    end: 3.55,
    summary:
      'Opens full-frame on the three-quarter Art-Deco limestone façade of the Théâtre des Champs-Élysées perched inside the circular black rim of a left opera-glass lens, then decelerates smoothly outward in continuous log-scale space to unveil the twin lenses, chiaroscuro crimson/ivory face, chignon bun, and gold-filigree collar.',
    cameraSpec: 'Continuous logarithmic fixed-point Droste zoom-out (S ≈ 5.1× → 1.0×) centered on the left-lens affine fixed point.',
    easingSpec: 'C²-continuous wrapped S-curve decelerating cleanly to zero velocity at 3.55s.',
    shapeSpec: 'Strict 5-ink flat geometric vector portrait inspired by Malika Favre Art-Deco poster craft.',
    audioSpec: 'Warm Parisian harp arpeggio & muted cello swell settling into poised theatre hushed ambience.',
    swatches: [
      { name: 'Vermilion Red', hex: '#DC0010' },
      { name: 'Deep Oxblood', hex: '#64000C' },
      { name: 'Art-Deco Peach', hex: '#F8A46C' },
      { name: 'Ivory Spotlight', hex: '#F8F4E8' },
      { name: 'Noir Ink', hex: '#080000' },
    ],
  },
  {
    id: 'td-act-2',
    number: '02',
    title: 'The Coquettish Peek & Slow Blink',
    start: 3.55,
    end: 8.45,
    summary:
      'Holding dead-still in regal 4:5 portrait framing, she gracefully lowers her long-handled lorgnette opera glasses down her nose bridge (shifting the cast shadow across her ivory highlight) to reveal her arched eyebrows and sultry almond eyes, delivers a slow poised blink at 6.58s, and raises the lenses smoothly back into place.',
    cameraSpec: 'Locked 720×900 4:5 portrait stage with articulated lorgnette translation (+46px Y) and eyelid kinematics.',
    easingSpec: 'Cubic ease-in-out lower (4.45s–5.55s) → smooth asymmetric blink (6.40s–6.88s) → cubic raise (7.75s–8.65s).',
    shapeSpec: 'Almond eyes with ivory sclera corners, crimson-tinted irises, shifting nose-bridge light mask & twin lens reflections.',
    audioSpec: 'Delicate pizzicato string pluck & subtle velvet brass sigh synced to the lowering glasses and blink.',
    swatches: [
      { name: 'Deep Oxblood', hex: '#64000C' },
      { name: 'Ivory Spotlight', hex: '#F8F4E8' },
      { name: 'Vermilion Red', hex: '#DC0010' },
      { name: 'Noir Ink', hex: '#080000' },
    ],
  },
  {
    id: 'td-act-3',
    number: '03',
    title: 'Window Mullion & Noir Shadow Wipe',
    start: 8.45,
    end: 10.05,
    summary:
      'As the Droste pull-back accelerates smoothly out of the portrait hold, the peach-gold vertical window mullion glides in from the left and a crisp diagonal shadow sweeps left-to-right across her lenses, ivory cheek, and rose-scallop collar—transforming her into a stark noir silhouette inside the glowing crimson theatre window.',
    cameraSpec: 'Accelerating logarithmic zoom-out (S = 1.0× → 0.24×) revealing the tall interior balcony window frame.',
    easingSpec: 'Continuous exponential zoom acceleration coupled with a synchronized 0.58s diagonal shadow wipe (9.32s–9.90s).',
    shapeSpec: 'Dynamic clipped diagonal shadow plane extinguishing left lens reflection, right lens reflection, and collar filigree in sequence.',
    audioSpec: 'Rising Parisian string glissando and warm orchestral crescendo building toward the architectural reveal.',
    swatches: [
      { name: 'Art-Deco Peach', hex: '#F8A46C' },
      { name: 'Vermilion Red', hex: '#DC0010' },
      { name: 'Noir Ink', hex: '#080000' },
    ],
  },
  {
    id: 'td-act-4',
    number: '04',
    title: 'Architectural Pull-Back & Infinite Droste Lock',
    start: 10.05,
    end: THEATRE_DROSTE_DURATION,
    summary:
      'Pulling rapidly back through the tall central upper window, all three fluted limestone bays, lower mezzanine windows, the inscribed THÉÂTRE DES CHAMPS-ÉLYSÉES frieze, cantilevered marquee canopy, entrance steps, and curved right pavilion assemble in full perspective—receding seamlessly right back into the left circular lens at 11.67s.',
    cameraSpec: 'Peak-velocity logarithmic zoom-out passing C²-continuously through the 100× Droste loop seam at 11.67s === 0.00s.',
    easingSpec: 'Peak velocity right across the loop seam (z = 0.64) ensuring zero speed bump or visual jump.',
    shapeSpec: 'Full 3/4 perspective Art-Deco façade with 4 fluted pilasters, 6 crimson windows, ribbed marquee & curved east wing.',
    audioSpec: 'Full-bodied Art-Deco chord resolution looping seamlessly back into Act 01.',
    swatches: [
      { name: 'Art-Deco Peach', hex: '#F8A46C' },
      { name: 'Deep Oxblood', hex: '#64000C' },
      { name: 'Vermilion Red', hex: '#DC0010' },
      { name: 'Noir Ink', hex: '#080000' },
    ],
  },
];

export function getActiveTheatreDrosteAct(time: number): ActDefinition {
  const t =
    ((time % THEATRE_DROSTE_DURATION) + THEATRE_DROSTE_DURATION) %
    THEATRE_DROSTE_DURATION;
  for (let i = THEATRE_DROSTE_ACTS.length - 1; i >= 0; i--) {
    if (t >= THEATRE_DROSTE_ACTS[i].start) return THEATRE_DROSTE_ACTS[i];
  }
  return THEATRE_DROSTE_ACTS[0];
}
