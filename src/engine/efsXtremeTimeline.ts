import { ActDefinition } from './timeline';

/**
 * Project 33 — "EFS X-Treme: Obsidian Studio Shock Reveal"
 * 1:1 Forensic reverse-engineering of the 11.233s 9:16 dark-studio product commercial,
 * custom-built around the real EFS X-Treme off-road shock absorber (248×2176 RGBA):
 * - Act 01 (0.00–2.00s): Full-length upright hero on glossy black mirror floor + sweeping strip-box light
 * - Act 02 (2.00–4.633s): Twin anti-parallel foreground macro fly-in & co-rotating diagonal glide (0° → +14.5°)
 * - Act 03 (4.633–6.300s): Hard cut to medium-wide twin anti-parallel floating shocks rotating (+9° → +20.5°)
 * - Act 04 (6.300–8.533s): Hard cut to upright macro push-in centered on EFS X-Treme decal + left-to-right light sweep
 * - Act 05 (8.533–11.233s): Studio light extinguish to pure #000000 void + isolated glowing EFS X-TREME signature reveal
 */

export const EFS_XTREME_FPS = 60;
export const EFS_XTREME_TOTAL_FRAMES = 674;
export const EFS_XTREME_DURATION = EFS_XTREME_TOTAL_FRAMES / EFS_XTREME_FPS; // 11.2333s

export const EFS_XTREME_REFERENCE_URL =
  '/assets/aistudio/36c711ac6406245c3a8a7122f15e84cd_074f536f.mp4';
export const EFS_XTREME_SHOCK_IMAGE_URL =
  '/assets/aistudio/efsxtreme_cf81f640.png';

export interface EfsXtremeLayerFlags {
  studioRimSweep: boolean;
  twinAntiParallel: boolean;
  macroHeroSweep: boolean;
  logoIsolationOutro: boolean;
  crimsonRimBounce: boolean;
}

export const DEFAULT_EFS_XTREME_LAYERS: EfsXtremeLayerFlags = {
  studioRimSweep: true,
  twinAntiParallel: true,
  macroHeroSweep: true,
  logoIsolationOutro: true,
  crimsonRimBounce: true,
};

export interface EfsXtremeCustomCopy {
  brandMain: string;
  brandSub: string;
  tagline: string;
}

export const DEFAULT_EFS_XTREME_COPY: EfsXtremeCustomCopy = {
  brandMain: 'EFS',
  brandSub: 'X-TREME',
  tagline: '',
};

export const EFS_XTREME_ACTS: ActDefinition[] = [
  {
    id: 'efs-act-1',
    number: '01',
    title: 'Obsidian Silhouette & Strip-Light Sweep',
    start: 0.0,
    end: 2.0,
    summary:
      '0.00–2.00s · Full upright EFS X-Treme shock stands centered in pure obsidian darkness; a vertical softbox strip light orbits from the right rim across the corrugated boot and crimson steel tube to dual sculpted rim lighting.',
    cameraSpec: 'Locked 9:16 vertical totem framing (1040px shock height) centered cleanly in pitch-black studio void',
    easingSpec: 'Continuous sinusoidal studio softbox orbit (+78° → -38°) + gradual ambient chiaroscuro lift',
    shapeSpec: 'Cylindrical normal-mapped relighting over real 248×2176 RGBA shock cutout with material-aware boot vs enamel gloss',
    audioSpec: 'Gritty blues-rock electric guitar intro riff + heavy studio stomp building into twin fly-in',
    swatches: [
      { name: 'Obsidian Void', hex: '#000000' },
      { name: 'EFS Crimson', hex: '#C81814' },
      { name: 'Boot Charcoal', hex: '#1B1C1F' },
      { name: 'Studio Rim White', hex: '#F4F6FA' },
    ],
  },
  {
    id: 'efs-act-2',
    number: '02',
    title: 'Twin Anti-Parallel Macro Fly-In & Tilt',
    start: 2.0,
    end: 4.633,
    summary:
      '2.00–4.633s · Two massive close-up foreground shocks sweep in from outer left (inverted 180°) and outer right (upright 0°) at -12°, locking side-by-side across the frame before rotating smoothly clockwise (0° → +14.5°) in counter-sliding macro parallax.',
    cameraSpec: 'Foreground twin macro sweep (282px cylinder width each) eclipsing background hero → locked parallel diagonal rig',
    easingSpec: 'easeOutQuart foreground convergence (2.04–3.12s) → smooth easeInOutSine clockwise rig rotation (3.12–4.633s)',
    shapeSpec: 'Anti-parallel inverted/upright twin cylinders separated by a crisp 38px obsidian studio channel',
    audioSpec: 'Heavy bass-driven rock riff + filtered air-sweep whoosh synced to foreground cylinder convergence',
    swatches: [
      { name: 'Obsidian Void', hex: '#000000' },
      { name: 'Clearcoat Red', hex: '#DC1C17' },
      { name: 'Chrome Specular', hex: '#FFFFFF' },
      { name: 'Ribbed Rubber', hex: '#16171A' },
    ],
  },
  {
    id: 'efs-act-3',
    number: '03',
    title: 'Hard Cut: Twin Floating Diagonal Drift',
    start: 4.633,
    end: 6.3,
    summary:
      '4.633–6.300s · Hard cut to medium-wide anti-parallel floating shocks suspended in pure obsidian space, rotating smoothly clockwise (+9° → +20.5°) with subtle camera push-in and counter-gliding axial drift.',
    cameraSpec: 'Hard cut at exact 4.633s to medium-wide twin rig (164px cylinder width, 1.00× → 1.07× slow push-in)',
    easingSpec: 'Linear-weighted cinematic drift (+9° → +20.5°) + opposing axial slide along shared twin axis',
    shapeSpec: 'Sculptural floating dual-eyelet & corrugated-boot silhouette carved by opposing white studio rim strips',
    audioSpec: 'Hard stomp accent on exact 4.633s cut + driving blues-rock snare/guitar groove',
    swatches: [
      { name: 'Obsidian Void', hex: '#000000' },
      { name: 'Deep Crimson', hex: '#B51410' },
      { name: 'Eyelet Steel', hex: '#A8ABB2' },
      { name: 'Rim Specular', hex: '#EEF2F8' },
    ],
  },
  {
    id: 'efs-act-4',
    number: '04',
    title: 'Hard Cut: Macro Emblem Push-In & Light Sweep',
    start: 6.3,
    end: 8.533,
    summary:
      '6.300–8.533s · Hard cut to a commanding upright macro close-up locked squarely on the EFS X-Treme emblem; the camera pushes slowly inward (318px → 362px) while a studio strip light glides cleanly from left rim across the badge to right rim.',
    cameraSpec: 'Hard cut at exact 6.300s to upright macro close-up centered on EFS X-Treme decal (y=0.794) at dead center',
    easingSpec: 'Smooth easeOutCubic push-in + continuous left-to-right cylindrical specular sweep (-68° → +58°)',
    shapeSpec: 'High-gloss powder-coated crimson tube macro with razor vertical softbox highlight bar',
    audioSpec: 'Hard cut guitar hit at 6.300s + ascending tension chord leading into the blackout reveal',
    swatches: [
      { name: 'Obsidian Void', hex: '#000000' },
      { name: 'Powdercoat Red', hex: '#D81915' },
      { name: 'Emblem Chrome', hex: '#E4E7EC' },
      { name: 'Softbox White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'efs-act-5',
    number: '05',
    title: 'Light Extinguish & Isolated EFS X-TREME Reveal',
    start: 8.533,
    end: EFS_XTREME_DURATION,
    summary:
      '8.533–11.233s · Studio lights smoothly extinguish across the shock cylinder until the product dissolves completely into pitch-black obsidian, leaving the razor-sharp illuminated EFS / X-TREME signature glowing starkly dead-center in pure void.',
    cameraSpec: 'Locked dead-center composition matching Act 04 final frame for seamless emblem-to-wordmark isolation',
    easingSpec: 'easeInOutCubic exposure blackout (8.53–9.40s) + clean studio luminescence lock through 11.233s',
    shapeSpec: 'Stark high-contrast pure-white geometric EFS mark + crimson-accented X-TREME lockup on pure #000000',
    audioSpec: 'Final heavy rock power-chord hit fading into deep moody guitar sustain',
    swatches: [
      { name: 'Obsidian Void', hex: '#000000' },
      { name: 'Pure Logo White', hex: '#FFFFFF' },
      { name: 'EFS Signal Red', hex: '#E51B17' },
      { name: 'Soft Glow', hex: '#2B0808' },
    ],
  },
];

export function getActiveEfsXtremeAct(t: number): ActDefinition {
  const clamped = ((t % EFS_XTREME_DURATION) + EFS_XTREME_DURATION) % EFS_XTREME_DURATION;
  for (let i = EFS_XTREME_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= EFS_XTREME_ACTS[i].start) {
      return EFS_XTREME_ACTS[i];
    }
  }
  return EFS_XTREME_ACTS[0];
}
