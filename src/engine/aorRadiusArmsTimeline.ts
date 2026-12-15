import { ActDefinition } from './timeline';

/**
 * Projects 86 & 87 — Absolute Offroad · Toyota Land Cruiser Radius Arms
 * ("Available in Any Colour You Want" — 11.00s True 3D Three.js WebGL Studio Commercial)
 *
 * Frame-accurate 3D recreation of /public/assets/aistudio/Download__1__293d2f91.mp4
 * with pure 3D CAD radius arm models, PBR powder-coat finishes, real 3D camera moves,
 * 3D glossy liquid splash burst, and ZERO text/logo outro overlay:
 *  - Shot 1 (0.00–1.60s): 5 3D arms tumble & bounce onto bright studio sweep -> 5-arm V-lineup
 *  - Shot 2 (1.60–3.55s): 3D camera smash-zoom -> zero-gravity floating 3D diagonal trio orbit
 *  - Shot 3 (3.55–4.77s): White flash -> high-speed 3D horizontal whip-pan colour carousel
 *  - Shot 4 (4.77–5.85s): Rapid beat-locked 3D diagonal macro colour-swap showcase
 *  - Shot 5 (5.85–7.57s): 5-colour 3D lineup snap-back & cinematic dolly orbit hold
 *  - Shot 6 (7.57–9.27s): Electric colour-matched backdrop -> rising 3D macro sweep & pull-back
 *  - Shot 7 (9.27–11.00s): Pure climax snap-back + 3D glossy liquid paint splash burst (zero outro card)
 */

export const AOR_RADIUS_ARMS_DURATION = 11.0;
export const AOR_RADIUS_ARMS_FPS = 60;
export const AOR_RADIUS_ARMS_TOTAL_FRAMES = Math.round(
  AOR_RADIUS_ARMS_DURATION * AOR_RADIUS_ARMS_FPS
);

export const AOR_RADIUS_ARMS_REFERENCE_URL =
  '/assets/aistudio/Download__1__293d2f91.mp4';

export type AorCameraMode = 'commercial' | 'turntable' | 'axle-macro' | 'badge-macro';
export type AorFinishStyle = 'auto' | 'gloss' | 'hammer';

export interface AorColourPreset {
  id: string;
  label: string;
  shortLabel: string;
  hex: string;
  backdropHex: string;
  splashHex: string;
  splashHighlightHex: string;
  texturedDefault?: boolean;
  lightBackdrop?: boolean;
}

export const AOR_COLOUR_PRESETS: AorColourPreset[] = [
  {
    id: 'lime',
    label: 'Kawasaki Lime',
    shortLabel: 'KAWASAKI LIME',
    hex: '#43D62C',
    backdropHex: '#68CF16',
    splashHex: '#B6F527',
    splashHighlightHex: '#F0FFA8',
    texturedDefault: false,
    lightBackdrop: false,
  },
  {
    id: 'black',
    label: 'Satin Black',
    shortLabel: 'SATIN BLACK',
    hex: '#1E2126',
    backdropHex: '#5FC616',
    splashHex: '#9FE81E',
    splashHighlightHex: '#E5FF8C',
    texturedDefault: true,
    lightBackdrop: false,
  },
  {
    id: 'red',
    label: 'Candy Racing Red',
    shortLabel: 'CANDY RED',
    hex: '#D41926',
    backdropHex: '#BE1220',
    splashHex: '#FF4757',
    splashHighlightHex: '#FFC2C8',
    texturedDefault: false,
    lightBackdrop: false,
  },
  {
    id: 'blue',
    label: 'Electric Cobalt',
    shortLabel: 'COBALT BLUE',
    hex: '#0C6CE3',
    backdropHex: '#0A5FD1',
    splashHex: '#33B4FF',
    splashHighlightHex: '#C2ECFF',
    texturedDefault: false,
    lightBackdrop: false,
  },
  {
    id: 'orange',
    label: 'Safety Orange',
    shortLabel: 'SAFETY ORANGE',
    hex: '#F25A08',
    backdropHex: '#EA580C',
    splashHex: '#FF9B26',
    splashHighlightHex: '#FFE1A8',
    texturedDefault: false,
    lightBackdrop: false,
  },
  {
    id: 'yellow',
    label: 'Signal Yellow',
    shortLabel: 'SIGNAL YELLOW',
    hex: '#F2C100',
    backdropHex: '#EAB308',
    splashHex: '#FFF04A',
    splashHighlightHex: '#FFFCC2',
    texturedDefault: false,
    lightBackdrop: true,
  },
  {
    id: 'cyan',
    label: 'Hyper Cyan',
    shortLabel: 'HYPER CYAN',
    hex: '#00C8E8',
    backdropHex: '#00A3C4',
    splashHex: '#4FF2FF',
    splashHighlightHex: '#D1FDFF',
    texturedDefault: false,
    lightBackdrop: false,
  },
  {
    id: 'purple',
    label: 'Ultraviolet',
    shortLabel: 'ULTRAVIOLET',
    hex: '#8B2CFF',
    backdropHex: '#6D28D9',
    splashHex: '#C084FC',
    splashHighlightHex: '#F3E8FF',
    texturedDefault: false,
    lightBackdrop: false,
  },
];

export interface AorRadiusArmsLayerFlags {
  studioSweep: boolean;
  floorShadows: boolean;
  motionBlurWhips: boolean;
  pigmentSplashBurst: boolean;
  filmGrain: boolean;
}

export const DEFAULT_AOR_RADIUS_ARMS_LAYERS: AorRadiusArmsLayerFlags = {
  studioSweep: true,
  floorShadows: true,
  motionBlurWhips: true,
  pigmentSplashBurst: true,
  filmGrain: true,
};

export interface AorRadiusArmsCustomCopy {
  /** Preset ID from AOR_COLOUR_PRESETS or 'custom' */
  heroColourId: string;
  /** Custom hex used when heroColourId === 'custom' */
  customHex: string;
  /** Interactive 3D camera mode (full commercial choreography or live 3D angle inspection) */
  cameraMode: AorCameraMode;
  /** Powder-coat surface finish override (auto uses hammer on black, gloss on colours) */
  finishStyle: AorFinishStyle;
}

export const DEFAULT_AOR_RADIUS_ARMS_COPY: AorRadiusArmsCustomCopy = {
  heroColourId: 'lime',
  customHex: '#FF1F7A',
  cameraMode: 'commercial',
  finishStyle: 'auto',
};

function buildAorRadiusArmsScenes(prefix: 'aorarm' | 'aorarm4x5'): ActDefinition[] {
  return [
    {
      id: `${prefix}-act-1`,
      number: '01',
      title: '3D Tumbling Drop-In & 5-Arm V-Lineup',
      start: 0.0,
      end: 1.6,
      summary:
        'Five CAD-accurate 3D Toyota Land Cruiser radius arms tumble in true 3D pitch, yaw, and roll onto a bright seamless studio cyclorama, bouncing cleanly with real ground shadows into a symmetric 5-colour V-formation.',
      cameraSpec: '35mm studio perspective camera -> gentle 1.00x -> 1.04x dolly poise.',
      easingSpec: 'Ballistic gravity drop + damped elastic floor bounce (`easeBounceSettle`).',
      shapeSpec: '5 full 3D extruded steel radius arms with hollow chamfered bushing sleeves.',
      audioSpec: '808 sub-kick impact + 5 ascending steel floor-bounce clinks at 90 BPM.',
      swatches: [
        { name: 'Kawasaki Lime', hex: '#43D62C' },
        { name: 'Satin Black', hex: '#1E2126' },
        { name: 'Electric Cobalt', hex: '#0C6CE3' },
        { name: 'Studio Sweep', hex: '#E6E7EA' },
      ],
    },
    {
      id: `${prefix}-act-2`,
      number: '02',
      title: '3D Smash-Zoom & Zero-G Diagonal Trio',
      start: 1.6,
      end: 3.55,
      summary:
        'Rapid 3D camera smash-zoom cuts into a weightless diagonal Hero arm rotating smoothly in 3D space (revealing steel thickness, hollow bushing bores, and the embossed ABSOLUTE OFFROAD plate) as Satin Black and Cobalt Blue glide out in Z-depth parallax.',
      cameraSpec: 'High-speed Z-dolly zoom-through -> floating 3D perspective orbital drift.',
      easingSpec: 'Cubic smash-zoom -> weightless 3D yaw/pitch roll (-26° -> +22°).',
      shapeSpec: '3 floating 3D PBR powder-coated radius arms reflecting studio softboxes.',
      audioSpec: 'High-velocity vertical riser whoosh into dark F-minor sub-pad.',
      swatches: [
        { name: 'Kawasaki Lime', hex: '#43D62C' },
        { name: 'Satin Black', hex: '#1E2126' },
        { name: 'Electric Cobalt', hex: '#0C6CE3' },
        { name: 'Softbox White', hex: '#FFFFFF' },
      ],
    },
    {
      id: `${prefix}-act-3`,
      number: '03',
      title: 'White Flash & 3D Whip-Pan Carousel',
      start: 3.55,
      end: 4.77,
      summary:
        'A crisp 2-frame studio white flash snaps the 3D Hero arm upward with live 3D yaw rotation, launching into a high-speed horizontal 3D camera whip-pan sweeping past all 6 custom powder-coat finishes.',
      cameraSpec: 'Vertical whip-up lock -> rapid lateral 3D tracking pan across 6 arms.',
      easingSpec: 'Exponential vertical brake (`easeOutExpo`) -> sinusoidal lateral whip velocity.',
      shapeSpec: '6 distinct 3D powder-coated arms lined up in perspective depth.',
      audioSpec: 'Snappy studio flash air-cut + triple horizontal whooshes locked to 16th hi-hats.',
      swatches: [
        { name: 'Safety Orange', hex: '#F25A08' },
        { name: 'Signal Yellow', hex: '#F2C100' },
        { name: 'Candy Red', hex: '#D41926' },
        { name: 'Studio Flash', hex: '#FFFFFF' },
      ],
    },
    {
      id: `${prefix}-act-4`,
      number: '04',
      title: 'Beat-Locked 3D Diagonal Colour-Swap Macro',
      start: 4.77,
      end: 5.85,
      summary:
        'Tight 3D diagonal macro camera glides across the raised ABSOLUTE OFFROAD stencil badge and heavy-wall cylindrical bushing rings while the arm PBR material snaps on every beat through Satin Black, Candy Red, Electric Cobalt, Safety Orange, and the active Hero colour.',
      cameraSpec: 'Tight 3D macro tracking pass with subtle parallax yaw across embossed steel.',
      easingSpec: 'Razor hard-cuts on 0.21s beat grid with real-time PBR clearcoat reflections.',
      shapeSpec: 'Close-up 3D raised stadium badge & machined cylindrical bushing chamfers.',
      audioSpec: '5 ascending precision metallic clicks synced to each colour swap.',
      swatches: [
        { name: 'Satin Black', hex: '#1E2126' },
        { name: 'Candy Red', hex: '#D41926' },
        { name: 'Electric Cobalt', hex: '#0C6CE3' },
        { name: 'Safety Orange', hex: '#F25A08' },
      ],
    },
    {
      id: `${prefix}-act-5`,
      number: '05',
      title: '3D Lineup Snap-Back & 3D Pigment Splash Climax',
      start: 5.85,
      end: 11.0,
      summary:
        'All 5 3D arms snap back into V-formation with a gentle 3D orbital dolly (5.85–7.57s), hard-cut onto an electric colour-matched studio backdrop as the 3D Hero arm sweeps up in dramatic macro perspective and pulls back (7.57–9.27s), and erupts in a pure 3D glossy liquid paint splash burst with zero outro text clutter (9.27–11.00s).',
      cameraSpec: 'Orbital lineup push -> rising 3D macro arc -> explosive 9.27s pull-back.',
      easingSpec: 'Overshoot snap-in (`easeOutBack`) -> exponential 3D liquid splash burst.',
      shapeSpec: 'Pure 3D Hero arm + sculpted 3D liquid splash ribbons & 64 glossy droplets.',
      audioSpec: 'Trap hi-hat build -> massive 808 sub drop at 7.57s -> liquid spray impact at 9.27s.',
      swatches: [
        { name: 'Hero Backdrop', hex: '#68CF16' },
        { name: 'Glossy Splash', hex: '#B6F527' },
        { name: 'Specular Sheen', hex: '#F0FFA8' },
        { name: 'Pure Cinema', hex: '#14161A' },
      ],
    },
  ];
}

export const AOR_RADIUS_ARMS_SCENES: ActDefinition[] = buildAorRadiusArmsScenes('aorarm');
export const AOR_RADIUS_ARMS_4X5_SCENES: ActDefinition[] = buildAorRadiusArmsScenes('aorarm4x5');

export function getActiveAorRadiusArmsScene(
  t: number,
  is4x5 = false
): ActDefinition {
  const list = is4x5 ? AOR_RADIUS_ARMS_4X5_SCENES : AOR_RADIUS_ARMS_SCENES;
  const clamped = Math.max(0, Math.min(AOR_RADIUS_ARMS_DURATION - 0.001, t));
  for (const s of list) {
    if (clamped >= s.start && clamped < s.end) return s;
  }
  return list[list.length - 1];
}
