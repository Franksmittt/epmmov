import { ActDefinition } from './timeline';

export const DODGE_DURATION = 6.0;
export const DODGE_TOTAL_FRAMES = 360; // 6.000s @ 60fps seamless loop

export const DODGE_COLORS = {
  mustard: '#E0AE29',
  mustardRgb: [224, 174, 41] as const,
  paper: '#EFEAE9',
  paperRgb: [240, 235, 234] as const,
  forest: '#436040',
  forestSpec: '#4B6447',
  dustDark: '#2A2620',
  dustLight: '#FAF6F0',
  matteDark: '#0C0B0A',
} as const;

export interface DodgeLayerFlags {
  sunDisc: boolean;
  windowTransparency: boolean;
  heroTypography: boolean;
  miniProfileCar: boolean;
  specMaskReveal: boolean;
  vintageFilmDust: boolean;
}

export const DEFAULT_DODGE_LAYERS: DodgeLayerFlags = {
  sunDisc: true,
  windowTransparency: true,
  heroTypography: true,
  miniProfileCar: true,
  specMaskReveal: true,
  vintageFilmDust: true,
};

export interface DodgeCustomCopy {
  brandTitle: string;
  modelSubtitle: string;
  specLine: string;
}

export const DEFAULT_DODGE_COPY: DodgeCustomCopy = {
  brandTitle: 'DODGE',
  modelSubtitle: 'CHARGER',
  specLine: '1968 | V8 | 375 HP',
};

export const DODGE_ACTS: ActDefinition[] = [
  {
    id: 'dc-act-1',
    number: '01',
    title: 'Mustard Stage & Anticipation',
    start: 0.0,
    end: 0.9,
    summary:
      'The 1968 Dodge Charger rests low on wet studio concrete (+272 px below peak) against a full-bleed mustard-yellow (#E0AE29) backdrop while 16 mm archival dust speckles dance at 15 fps and the hero car begins an imperceptible upward acceleration.',
    cameraSpec: 'Locked 9:16 editorial poster camera (720×1280); hero Charger anchored at dy = +272 px.',
    easingSpec: 'Gradual AE 88% speed-graph lead-in (+272 px → +216 px across 0.00s–0.90s).',
    shapeSpec: 'Smith-Blinn difference-matted 1968 Charger + wet concrete floor & 15 fps procedural 16 mm dust.',
    audioSpec: 'Silent archival poster reference (-120 dB); optional understated synth foley available on Sound toggle.',
    swatches: [
      { name: 'Mustard Stage', hex: '#E0AE29' },
      { name: 'Charger Green', hex: '#284C26' },
      { name: 'Wet Concrete', hex: '#5E6061' },
      { name: '16mm Dust', hex: '#2A2620' },
    ],
  },
  {
    id: 'dc-act-2',
    number: '02',
    title: 'Paper Dissolve, Car Whip & Diagonal Sun',
    start: 0.9,
    end: 1.9,
    summary:
      'At peak upward velocity (0.90s–1.00s), the backdrop snaps via a crisp 3-frame dissolve from mustard yellow to archival paper (#EFEAE9). A constant-radius (R = 173.3 px) yellow sun disc rises diagonally at 61° behind the rear quarter panel—visible right through the Charger’s side glass—while DODGE and flush-right CHARGER glide left-to-right into place.',
    cameraSpec: 'Vertical hero whip (+272 px → 0 px) revealing 360 px of reflective wet studio concrete.',
    easingSpec: '100 ms linear backdrop dissolve (0.90s–1.00s) + monotone Hermite car whip peaking at 1.02s + right-to-left glyph glide (+32 px → 0).',
    shapeSpec: 'Constant-radius sun disc (R = 173.3 px, 61° diagonal cx -25→87, cy 945→738) behind semi-transparent cabin glass; wide extended DODGE / CHARGER.',
    audioSpec: 'Optional warm analog sub-swell + linen paper whoosh locked to the 0.96s whip apex.',
    swatches: [
      { name: 'Archival Paper', hex: '#EFEAE9' },
      { name: 'Mustard Sun', hex: '#E0AE29' },
      { name: 'Forest Ink', hex: '#436040' },
      { name: 'Model Ink', hex: '#4B6447' },
    ],
  },
  {
    id: 'dc-act-3',
    number: '03',
    title: 'Profile Pop-Up & Masked Spec Drop',
    start: 1.9,
    end: 3.05,
    summary:
      'A side-profile 1968 Dodge Charger scales upward from its tire ground-line anchor (cx = 355, y = 208) with a soft contact shadow, followed by 1968 | V8 | 375 HP dropping token-by-token downward out of an invisible horizontal overflow track matte.',
    cameraSpec: 'Static hero frame; top editorial header builds cleanly in upper third (y = 119–259 px).',
    easingSpec: 'Steep bottom-anchored S-curve scale pop (0 → 1.0, peak velocity 2.30s) + cubic ease-out masked downward slide (dy -31 px → 0).',
    shapeSpec: 'Difference-matted side-profile Charger with alpha contact shadow & glass; horizontal clip matte (y ≥ 235 px) revealing 6 space-delimited tokens.',
    audioSpec: 'Optional soft triangle pop at 2.26s + four crisp mechanical letterpress micro-clicks.',
    swatches: [
      { name: 'Archival Paper', hex: '#EFEAE9' },
      { name: 'Forest Spec', hex: '#4B6447' },
      { name: 'Profile Shadow', hex: '#2B3428' },
      { name: 'Mustard Sun', hex: '#E0AE29' },
    ],
  },
  {
    id: 'dc-act-4',
    number: '04',
    title: 'Archival Poster Hold',
    start: 3.05,
    end: 3.76,
    summary:
      'The complete vertical automotive poster holds in serene typographic balance—side profile, specs, wide extended forest-green DODGE / CHARGER lockup, mustard sun behind glass, and wet studio floor—kept alive solely by subtle 16 mm dust.',
    cameraSpec: 'Zero-drift archival print hold so the metallic green bodywork and concrete reflections breathe.',
    easingSpec: 'Full 1.0 plateau hold across hero car, diagonal sun, typography, and top profile header.',
    shapeSpec: 'Balanced 9:16 poster grid centered at x = 356 with CHARGER flush-right to E at x = 623.',
    audioSpec: 'Quiet editorial pause before the mirrored sunset return.',
    swatches: [
      { name: 'Archival Paper', hex: '#EFEAE9' },
      { name: 'Forest Ink', hex: '#436040' },
      { name: 'Mustard Sun', hex: '#E0AE29' },
      { name: 'Wet Concrete', hex: '#5E6061' },
    ],
  },
  {
    id: 'dc-act-5',
    number: '05',
    title: 'Sunset, Yellow Return & Seamless Reset',
    start: 3.76,
    end: 6.0,
    summary:
      'The yellow sun sets back down its exact 61° diagonal behind the rear fender as the Charger whips back down (+272 px). DODGE / CHARGER fades in unison while the backdrop dissolves back to mustard yellow (4.40s–4.50s); the top profile car and 1968 | V8 | 375 HP linger on yellow before retracting up into their mask and shrinking back to zero for a seamless 6.000s loop.',
    cameraSpec: 'Mirrored downward whip (0 px → +272 px) returning frame 360 to exact frame 0 pixel identity.',
    easingSpec: '61° diagonal sunset (3.76s–4.40s), unified 200 ms title fade (4.33s–4.53s), 100 ms paper → mustard dissolve (4.40s–4.50s), delayed reverse top-unit exit (5.18s–5.65s).',
    shapeSpec: 'Top profile Charger & spec strip composite cleanly on #E0AE29 mustard before reverse right-to-left upward mask retract & scale-down to 0.',
    audioSpec: 'Optional descending sub-swell at 4.42s + soft downward pop at 5.42s closing the 6.000s loop.',
    swatches: [
      { name: 'Mustard Return', hex: '#E0AE29' },
      { name: 'Archival Paper', hex: '#EFEAE9' },
      { name: 'Forest Ink', hex: '#436040' },
      { name: '16mm Dust', hex: '#2A2620' },
    ],
  },
];

export function getActiveDodgeAct(timeSec: number): ActDefinition {
  const t = ((timeSec % DODGE_DURATION) + DODGE_DURATION) % DODGE_DURATION;
  return (
    DODGE_ACTS.find((act) => t >= act.start && t < act.end) ??
    DODGE_ACTS[DODGE_ACTS.length - 1]
  );
}
