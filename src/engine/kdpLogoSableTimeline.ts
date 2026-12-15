import { ActDefinition } from './timeline';

export const KDP_LOGO_SABLE_DURATION = 6.5; // 6.50s purposeful reveal with generous 3.75s mobile-readable contact hold
export const KDP_LOGO_SABLE_TOTAL_FRAMES = 390; // 6.50s @ 60fps
export const KDP_LOGO_SABLE_REFERENCE_URL =
  '/assets/aistudio/0c4c403895c4e1fbebdf5bcac4aea9ea_a76116d7.mp4';
export const KDP_LOGO_SABLE_PNG_URL = '/assets/aistudio/kdp_of_b0158fb0.png';

export type KdpLogoThemeId =
  | 'sable-mono'
  | 'kdp-cobalt'
  | 'highveld-terracotta'
  | 'estate-emerald'
  | 'obsidian-gold'
  | 'custom';

export interface KdpLogoThemePalette {
  id: KdpLogoThemeId;
  label: string;
  lightBg: string;
  darkBg: string;
  lightStageLogo: string;
  darkStageLogo: string;
  rollerAccent: string;
  useTwoToneRoller: boolean;
}

export const KDP_LOGO_THEMES: KdpLogoThemePalette[] = [
  {
    id: 'kdp-cobalt',
    label: 'KDP Charcoal & Cobalt Roller',
    lightBg: '#F6F6F2',
    darkBg: '#101012',
    lightStageLogo: '#141416',
    darkStageLogo: '#F7F7F5',
    rollerAccent: '#2563EB',
    useTwoToneRoller: true,
  },
  {
    id: 'sable-mono',
    label: 'Obsidian & Chalk (Classic)',
    lightBg: '#FAFAFA',
    darkBg: '#040406',
    lightStageLogo: '#08080B',
    darkStageLogo: '#FAFAFA',
    rollerAccent: '#08080B',
    useTwoToneRoller: false,
  },
  {
    id: 'highveld-terracotta',
    label: 'Highveld Terracotta',
    lightBg: '#F4F0E8',
    darkBg: '#121215',
    lightStageLogo: '#16161A',
    darkStageLogo: '#F4F0E8',
    rollerAccent: '#D45735',
    useTwoToneRoller: true,
  },
  {
    id: 'estate-emerald',
    label: 'Estate Charcoal & Pine',
    lightBg: '#F5F7F4',
    darkBg: '#070E0B',
    lightStageLogo: '#0D1914',
    darkStageLogo: '#F5F7F4',
    rollerAccent: '#16A34A',
    useTwoToneRoller: true,
  },
  {
    id: 'obsidian-gold',
    label: 'Midnight & Warm Brass',
    lightBg: '#F7F4EE',
    darkBg: '#070709',
    lightStageLogo: '#111114',
    darkStageLogo: '#F7F4EE',
    rollerAccent: '#C9932B',
    useTwoToneRoller: true,
  },
];

export interface KdpLogoSableLayerFlags {
  polarityIris: boolean;
  sequentialStrokeReveal: boolean;
  rollerAccentTint: boolean;
  paintDropPulse: boolean;
  brandWordmark: boolean;
  contactSubline: boolean;
  subtlePaperGrain: boolean;
}

export const DEFAULT_KDP_LOGO_SABLE_LAYERS: KdpLogoSableLayerFlags = {
  polarityIris: true,
  sequentialStrokeReveal: true,
  rollerAccentTint: true,
  paintDropPulse: true,
  brandWordmark: true,
  contactSubline: true,
  subtlePaperGrain: true,
};

export type KdpLogoEndcardStyle = 'polarity-slab' | 'swiss-poster' | 'editorial-split';

export const KDP_LOGO_ENDCARD_STYLES: Array<{
  id: KdpLogoEndcardStyle;
  label: string;
}> = [
  { id: 'polarity-slab', label: 'Polarity Slab' },
  { id: 'swiss-poster', label: 'Swiss Poster' },
  { id: 'editorial-split', label: 'Editorial Split' },
];

export interface KdpLogoSableCustomCopy {
  themeId: KdpLogoThemeId;
  endcardStyle: KdpLogoEndcardStyle;
  customLightBg: string;
  customDarkBg: string;
  customLightLogo: string;
  customDarkLogo: string;
  customRollerAccent: string;
  wordmarkText: string;
  phoneText: string;
  sublineText: string;
  logoScale: number; // 0.75 to 1.25
}

export const DEFAULT_KDP_LOGO_SABLE_COPY: KdpLogoSableCustomCopy = {
  themeId: 'kdp-cobalt',
  endcardStyle: 'polarity-slab',
  customLightBg: '#F6F6F2',
  customDarkBg: '#101012',
  customLightLogo: '#141416',
  customDarkLogo: '#F7F7F5',
  customRollerAccent: '#2563EB',
  wordmarkText: 'KRUGERSDORP PAINTING',
  phoneText: '076 471 9933',
  sublineText: 'West Rand · Free Site Quotes',
  logoScale: 1.0,
};

export function resolveKdpLogoPalette(
  copy: KdpLogoSableCustomCopy,
  useAccentFlag: boolean
): KdpLogoThemePalette {
  if (copy.themeId === 'custom') {
    return {
      id: 'custom',
      label: 'Custom Colours',
      lightBg: copy.customLightBg,
      darkBg: copy.customDarkBg,
      lightStageLogo: copy.customLightLogo,
      darkStageLogo: copy.customDarkLogo,
      rollerAccent: copy.customRollerAccent,
      useTwoToneRoller: useAccentFlag,
    };
  }
  const found = KDP_LOGO_THEMES.find((t) => t.id === copy.themeId) ?? KDP_LOGO_THEMES[0];
  return {
    ...found,
    useTwoToneRoller: found.useTwoToneRoller && useAccentFlag,
  };
}

export const KDP_LOGO_SABLE_ACTS: ActDefinition[] = [
  {
    id: 'kdpls-act-1',
    number: '01',
    title: 'Light Stage Flash & Roller Anticipation',
    start: 0.0,
    end: 0.35,
    summary:
      'Clean gallery-light opening holding the oversized Krugersdorp Painting mark with a crisp anticipation pulse before the circular iris collapses.',
    cameraSpec: 'Static mobile-first 4:5 lockup with 0.97× anticipation micro-dip',
    easingSpec: 'Sine anticipation pulse leading directly into expo iris onset',
    shapeSpec: 'Real KDP KD + Paint Roller PNG offscreen source-in tinted + two-tone roller sleeve',
    audioSpec: 'Clean opening breath priming the iris suction sweep',
    swatches: [
      { name: 'Gallery Plaster', hex: '#F6F6F2' },
      { name: 'Deep Charcoal', hex: '#141416' },
      { name: 'Roller Cobalt', hex: '#2563EB' },
    ],
  },
  {
    id: 'kdpls-act-2',
    number: '02',
    title: 'Circular Iris Implosion into Dark Void',
    start: 0.35,
    end: 0.82,
    summary:
      'A smooth circular iris collapses inward toward center to unveil the deep charcoal void while every stroke of K, D, and the paint roller retracts softly along its true centerline.',
    cameraSpec: 'Center-anchored radial portal clipping inward (R: 1.45× diag → 0px)',
    easingSpec: 'Exponential InOut collapse with feathered centerline stroke retraction',
    shapeSpec: 'Round-capped skeleton trim paths eliminating hard boxy mask edges',
    audioSpec: 'Velvet sub-frequency suction sweep & filtered bandpass air pull',
    swatches: [
      { name: 'Near-Black Charcoal', hex: '#101012' },
      { name: 'Gallery Plaster', hex: '#F6F6F2' },
      { name: 'Roller Cobalt', hex: '#2563EB' },
    ],
  },
  {
    id: 'kdpls-act-3',
    number: '03',
    title: 'Velvet Centerline K → D → Paint Roller Draw',
    start: 0.82,
    end: 2.15,
    summary:
      'On the near-black charcoal void, the oversized light logo flows smoothly along exact pixel-measured centerline skeletons: K vertical & leg, continuous calligraphic K→D top/belly ribbon, D inner bar, rounded roller sleeve, and curved wire handle.',
    cameraSpec: 'Locked dark charcoal void framing 78%-wide mobile-first liquid stroke draw',
    easingSpec: 'Uniform arc-length polyline trimming with dynamic soft-tip feathering',
    shapeSpec: 'Zero-sharp-edge round-capped strokes + baseline-masked KRUGERSDORP PAINTING rise',
    audioSpec: 'Tactile stroke transients (K, D curve, wet-roller glide)',
    swatches: [
      { name: 'Near-Black Charcoal', hex: '#101012' },
      { name: 'Warm Chalk', hex: '#F7F7F5' },
      { name: 'Roller Cobalt', hex: '#2563EB' },
    ],
  },
  {
    id: 'kdpls-act-4',
    number: '04',
    title: 'Paint-Roller Polarity Portal Bloom',
    start: 2.15,
    end: 2.75,
    summary:
      'Signature radial polarity wave: the paint roller head pops and explodes outward as a crisp expanding light portal flipping every stroke and letter live from light-on-dark to dark-on-light.',
    cameraSpec: 'Dual-pass radial clip anchored at paint-roller center (0.750W, 0.176H)',
    easingSpec: 'Exponential InOut radial bloom + subtle 1.022× resonance pop',
    shapeSpec: 'Pixel-locked live polarity inversion',
    audioSpec: 'Crisp roller pop transient blooming into a warm architectural D-major-9 chord',
    swatches: [
      { name: 'Roller Cobalt', hex: '#2563EB' },
      { name: 'Gallery Plaster', hex: '#F6F6F2' },
      { name: 'Deep Charcoal', hex: '#141416' },
    ],
  },
  {
    id: 'kdpls-act-5',
    number: '05',
    title: 'Extended Mobile-Readable Contact Hold (3.75s)',
    start: 2.75,
    end: 6.5,
    summary:
      'Holds cleanly for 3.75 full seconds as the logo settles into the upper gallery field and a matte near-black charcoal footer rises with crisp West Rand · Free Site Quotes metadata and oversized 076 471 9933 numerals.',
    cameraSpec: 'Steady 3.75s high-legibility hold with ultra-subtle micro-settle',
    easingSpec: 'Quintic Out contact reveal settling into zero-distraction hold',
    shapeSpec: 'Oversized KDP mark, bold KRUGERSDORP PAINTING title & full-width architectural 076 471 9933 footer',
    audioSpec: 'Warm chord bloom decaying cleanly across the readable CTA hold',
    swatches: [
      { name: 'Gallery Plaster', hex: '#F6F6F2' },
      { name: 'Near-Black Charcoal', hex: '#101012' },
      { name: 'Roller Cobalt', hex: '#2563EB' },
    ],
  },
];

export function getActiveKdpLogoSableAct(timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_LOGO_SABLE_DURATION) + KDP_LOGO_SABLE_DURATION) % KDP_LOGO_SABLE_DURATION;
  for (let i = KDP_LOGO_SABLE_ACTS.length - 1; i >= 0; i--) {
    if (t >= KDP_LOGO_SABLE_ACTS[i].start) return KDP_LOGO_SABLE_ACTS[i];
  }
  return KDP_LOGO_SABLE_ACTS[0];
}
