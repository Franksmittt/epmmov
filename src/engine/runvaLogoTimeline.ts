import { ActDefinition, TARGET_FPS } from './timeline';

export const RUNVA_LOGO_DURATION = 7.2;
export const RUNVA_LOGO_TOTAL_FRAMES = Math.round(RUNVA_LOGO_DURATION * TARGET_FPS); // 432 frames @ 60fps

export const RUNVA_LOGO_PNG_URL =
  '/assets/aistudio/Gemini_Generated_Image_tuol5rtuol5rtuol_6310b900.png';

export type RunvaLogoThemeId =
  | 'weave-ice'
  | 'runva-crimson'
  | 'winchin-yellow'
  | 'ardv-light'
  | 'titanium-chrome';

export interface RunvaLogoTheme {
  id: RunvaLogoThemeId;
  label: string;
  bg: string;
  fg: string;
  watermark: string;
  accentLine: string;
  invertBg: string;
  invertFg: string;
  ghostAlpha: number;
}

export const RUNVA_LOGO_THEMES: Record<RunvaLogoThemeId, RunvaLogoTheme> = {
  'weave-ice': {
    id: 'weave-ice',
    label: 'WEAVE Ice Steel',
    bg: '#0C161A',
    fg: '#D4EDF8',
    watermark: '#122128',
    accentLine: '#9FD4EC',
    invertBg: '#D4EDF8',
    invertFg: '#0B232F',
    ghostAlpha: 0.26,
  },
  'runva-crimson': {
    id: 'runva-crimson',
    label: 'Runva Forge Crimson',
    bg: '#0A0B0F',
    fg: '#E31E3A',
    watermark: '#171116',
    accentLine: '#FF4B64',
    invertBg: '#E31E3A',
    invertFg: '#0B0C10',
    ghostAlpha: 0.30,
  },
  'winchin-yellow': {
    id: 'winchin-yellow',
    label: 'Winch-In Tactical Yellow',
    bg: '#0B0B0D',
    fg: '#F5E600',
    watermark: '#181812',
    accentLine: '#FFF36B',
    invertBg: '#F5E600',
    invertFg: '#0B0B0D',
    ghostAlpha: 0.28,
  },
  'titanium-chrome': {
    id: 'titanium-chrome',
    label: 'Pure Titanium White',
    bg: '#08090C',
    fg: '#F4F6FA',
    watermark: '#13161D',
    accentLine: '#C9D3E0',
    invertBg: '#F4F6FA',
    invertFg: '#090B10',
    ghostAlpha: 0.24,
  },
  'ardv-light': {
    id: 'ardv-light',
    label: 'ARDV Architectural White',
    bg: '#FFFFFF',
    fg: '#0C0D11',
    watermark: '#F0F1F4',
    accentLine: '#2B2E38',
    invertBg: '#0C0D11',
    invertFg: '#FFFFFF',
    ghostAlpha: 0.22,
  },
};

export interface RunvaLogoLayerFlags {
  invertFlashes: boolean;
  ghostWireframes: boolean;
  watermarkParallax: boolean;
  sliceGlitch: boolean;
  speedLines: boolean;
  ardvSubline: boolean;
  microSparks: boolean;
}

export const DEFAULT_RUNVA_LOGO_LAYERS: RunvaLogoLayerFlags = {
  invertFlashes: true,
  ghostWireframes: true,
  watermarkParallax: true,
  sliceGlitch: true,
  speedLines: true,
  ardvSubline: true,
  microSparks: true,
};

export interface RunvaLogoCustomCopy {
  themeId: RunvaLogoThemeId;
  customFgHex: string; // empty string = use theme fg
  sublineText: string;
}

export const DEFAULT_RUNVA_LOGO_COPY: RunvaLogoCustomCopy = {
  themeId: 'weave-ice',
  customFgHex: '',
  sublineText: 'WINCH INDUSTRIES  ·  SINCE 1989',
};

export const RUNVA_LOGO_ACTS: ActDefinition[] = [
  {
    id: 'rl-act-1',
    number: '01',
    title: 'Flash Entry, Shrinking Tile & Diagonal Plunge',
    start: 0.0,
    end: 1.4,
    summary:
      '1-frame full polarity flash (#D4EDF8) snaps into a -25.2° canted rounded tile shrinking rapidly with trailing 1px wireframe ghosts, stretching into an upper-right anchor before plunging downward with 3 parallel diagonal speed-lines.',
    cameraSpec: 'Static locked frame · oversized matte R watermark drifting in background parallax',
    easingSpec: 'Ease-Out Expo shrink (0.04–0.68s) → Ease-Out Expo snap (0.68–0.86s) → Ease-In Expo plunge (1.22–1.40s)',
    shapeSpec: 'Rounded square tile (330→112px @ -25.2°) + 2 lagging 1.5px wireframe trails + 3 parallel razor speed-lines',
    audioSpec: '2.9 kHz flash click (0.00s), 138→38 Hz sub-boom (0.56s), rising 340→2400 Hz diagonal air whoosh (1.16–1.40s)',
    swatches: [
      { name: 'Petrol Obsidian', hex: '#0C161A' },
      { name: 'WEAVE Ice Steel', hex: '#D4EDF8' },
      { name: 'Watermark Slate', hex: '#122128' },
    ],
  },
  {
    id: 'rl-act-2',
    number: '02',
    title: 'Polarity-Invert Strobes & Runva R Monogram',
    start: 1.4,
    end: 2.2,
    summary:
      'Double 2-frame polarity-invert strobes (1.40s & 1.53s) slam in the authentic stencil-notched Runva "R" monogram, alternating isolated vertical stem & diagonal notched leg pieces against 1px auto-extracted alpha-edge wireframes.',
    cameraSpec: '1.16× → 1.00× impact punch-in with rapid left/right piece-flicker & micro pixel sparks',
    easingSpec: 'Frame-locked 2-frame invert cuts (30fps cadence) + Ease-Out Cubic ghost echo settle (1.80–2.02s)',
    shapeSpec: 'Real cropped Runva R glyph (672×692px @ 2×) + 8-neighbor alpha-edge wireframe silhouette',
    audioSpec: '150→34 Hz strobe slam (1.40s), crunchy 1.18–1.62 kHz sawtooth glitch slices (1.47s & 1.53s), crisp clicks',
    swatches: [
      { name: 'Invert Flash BG', hex: '#D4EDF8' },
      { name: 'Invert Navy Ink', hex: '#0B232F' },
      { name: 'Accent Vector', hex: '#9FD4EC' },
    ],
  },
  {
    id: 'rl-act-3',
    number: '03',
    title: 'Monogram Settle & Horizontal Projectile Strike',
    start: 2.2,
    end: 3.133,
    summary:
      'Giant R snaps down cleanly to center scale at 2.20s into a deliberate audio silence pocket while a small satellite rounded tile glides from far left, elongates into a 290px horizontal laser streak, and slams the R at 3.133s.',
    cameraSpec: 'Center lock with subtle pre-impact squash-compression (scaleX 0.92 / scaleY 1.05) at 3.04–3.13s',
    easingSpec: 'Ease-Out Expo scale-down (2.20–2.44s) · Ease-Out Cubic glide (2.34–2.90s) · Ease-In Expo laser strike (2.90–3.13s)',
    shapeSpec: 'Medium R monogram + 24px rounded projectile stretching into 290×9px streak with dual laser wake lines',
    audioSpec: 'Crisp snap-down (2.14s) → deliberate silence pocket (2.45–2.90s) → 300→3200 Hz horizontal streak ramp (2.92s)',
    swatches: [
      { name: 'Matte Stage', hex: '#0C161A' },
      { name: 'Projectile Core', hex: '#D4EDF8' },
      { name: 'Ghost Wireframe', hex: '#9FD4EC' },
    ],
  },
  {
    id: 'rl-act-4',
    number: '04',
    title: 'Slice-Glitch Assembly, Runva Hold & ARDV Subline',
    start: 3.133,
    end: 6.08,
    summary:
      'Impact invert flash triggers 7-band horizontal strip-sliced kinetic reassembly across all 5 real Runva glyphs (R·u·n·v·a), locking on a 2-frame invert flash (3.57s) into a 2.4s hero hold with an ARDV-style center-out hairline & wide-tracked subline.',
    cameraSpec: 'Micro-breathing 1.000→1.015× cinema drift across 2.3s hero hold with 1-frame micro-spark warnings at 5.50s & 5.95s',
    easingSpec: '24fps stepped slice seeds (3.13–3.57s) → 2-frame invert lock → Ease-Out Expo ARDV center-out reveal (3.66–4.12s)',
    shapeSpec: '3006×708 Runva PNG split into 5 exact glyph bounds × 7 horizontal bands + center-out 1.5px hairline & tracked type',
    audioSpec: 'Peak track hit 165→32 Hz + glitch bursts (3.13–3.43s) → 3.57s lock boom & A-major harmonic tail → 6 kHz sparks',
    swatches: [
      { name: 'Ice Steel Default', hex: '#D4EDF8' },
      { name: 'Runva Crimson', hex: '#E31E3A' },
      { name: 'Winch-In Yellow', hex: '#F5E600' },
    ],
  },
  {
    id: 'rl-act-5',
    number: '05',
    title: 'Reverse Slice Collapse, R Zoom & Strobe Seam',
    start: 6.08,
    end: 7.2,
    summary:
      'High-frequency micro sparks ignite a horizontal slice collapse back into the centered R monogram (6.40s), rushing aggressively 5.4× toward camera through twin polarity-invert strobes (6.77s & 6.90s) to a seamless dark loop cut.',
    cameraSpec: 'Aggressive 1.0× → 5.4× camera rush into R monogram with trailing ghost wireframe & twin flash cuts',
    easingSpec: 'Ease-In-Out Quart slice collapse (6.08–6.40s) → Ease-In Expo 5.4× camera rush (6.40–6.94s)',
    shapeSpec: 'Collapsing 7-band Runva strips → zooming R monogram with right-leg flicker & horizontal edge speed-lines',
    audioSpec: '2.1 kHz collapse glitches (6.10–6.32s), sub-thump (6.39s), rising zoom air (6.48s), final twin clicks & bass cut (6.90s)',
    swatches: [
      { name: 'Strobe Flash', hex: '#D4EDF8' },
      { name: 'Loop Cut Dark', hex: '#0C161A' },
      { name: 'Forge Accent', hex: '#E31E3A' },
    ],
  },
];

export function getActiveRunvaLogoAct(time: number): ActDefinition {
  const t = ((time % RUNVA_LOGO_DURATION) + RUNVA_LOGO_DURATION) % RUNVA_LOGO_DURATION;
  return (
    RUNVA_LOGO_ACTS.find((a) => t >= a.start && t < a.end) ??
    RUNVA_LOGO_ACTS[RUNVA_LOGO_ACTS.length - 1]
  );
}
