import { ActDefinition } from './timeline';
import fuelCovertHdFrontUrl from '../assets/images/fuel_covert_d694_hd_front_1796799437968.jpg';

// 13.50-second (810 frames @ 60fps) Two-Scene Editorial Automotive Motion Poster
// Scene 1 (0.00–5.65s): Dual real-photo Fuel Covert D694 opposing Top-Drop & Bottom-Rise poster
// Scene 2 (5.65–13.50s): Left mag drops away while Right HD 1024px mag zooms seamlessly into a
//                        colossal top-to-bottom Half-Moon macro showcase and slowly spins!
export const FUEL_COVERT_DURATION = 13.5;
export const FUEL_COVERT_TOTAL_FRAMES = 810;

export const FUEL_COVERT_POSTER_REF_URL = '/assets/aistudio/image_a3a8e3c5.png';
export const FUEL_COVERT_ANGLED_IMG_URL =
  '/assets/aistudio/Fuel-Off-road-Mags-COVERT-Model-D694-Matte-Black_53668ba0.jpg';
// Ultra-sharp 1024x1024 pixel-exact straight-front Fuel Off-Road Covert D694 master
export const FUEL_COVERT_FRONT_IMG_URL = fuelCovertHdFrontUrl;
export const FUEL_COVERT_AUDIO_URL =
  '/assets/aistudio/From_Klickpin.com-_65_Quick_Solo_Travel_Tips-pin-id-765612005450431130_ddb19f08.mp4';

export type FuelCovertSlotKey = 'leftAngled' | 'rightFront';
export type FuelCovertImages = Partial<Record<FuelCovertSlotKey, HTMLImageElement | null>>;
export type FuelCovertUrls = Partial<Record<FuelCovertSlotKey, string | null>>;

export interface FuelCovertSlotMeta {
  key: FuelCovertSlotKey;
  label: string;
  accentHex: string;
  roleHint: string;
}

export const FUEL_COVERT_SLOTS: FuelCovertSlotMeta[] = [
  {
    key: 'leftAngled',
    label: 'Left Mag · 3/4 Angled Deep-Dish',
    accentHex: '#38bdf8',
    roleHint:
      'Drops down from the top in Scene 1, then drops cleanly off the bottom as Scene 2 begins.',
  },
  {
    key: 'rightFront',
    label: 'Right Mag · HD Straight Front Face',
    accentHex: '#e2c175',
    roleHint:
      'Rises from bottom in Scene 1, then zooms straight into the full-height spinning Half-Moon macro detail showcase (1024px Fuel Covert D694 HD master).',
  },
];

export interface FuelCovertLayerFlags {
  monumentalWatermark: boolean;
  editorialTypography: boolean;
  dynamicFloorShadows: boolean;
  rightWheelSpin: boolean;
  studioSheenSweep: boolean;
  macroHalfMoonScene: boolean;
  seamlessLoopExit: boolean;
  darkStudioMode: boolean;
}

export const DEFAULT_FUEL_COVERT_LAYERS: FuelCovertLayerFlags = {
  monumentalWatermark: true,
  editorialTypography: true,
  dynamicFloorShadows: true,
  rightWheelSpin: true,
  studioSheenSweep: true,
  macroHalfMoonScene: true,
  seamlessLoopExit: true,
  darkStudioMode: false,
};

export interface FuelCovertCustomCopy {
  watermarkCode: string;
  brandName: string;
  collectionTitle: string;
  subCredit: string;
}

export const DEFAULT_FUEL_COVERT_COPY: FuelCovertCustomCopy = {
  watermarkCode: 'D694',
  brandName: 'FUEL',
  collectionTitle: 'COVERT SERIES',
  subCredit: 'BY FUEL OFF-ROAD WHEELS',
};

export const FUEL_COVERT_ACTS: ActDefinition[] = [
  {
    id: 'fc-act-1',
    number: '01',
    title: 'Architectural Spine · Watermark Reveal',
    start: 0.0,
    end: 1.0,
    summary:
      '0.00–1.00s · Pure gallery-white studio canvas opens with a crisp vertical curtain mask revealing the monumental rotated D694 typography down the center spine.',
    cameraSpec: 'Static architectural 9:16 editorial poster frame with subtle optical scale settle',
    easingSpec: 'Quintic vertical clip reveal + gentle 1.04 → 1.00 spine settle',
    shapeSpec: 'Monumental 90°-rotated silver-grey D694 typography anchoring the vertical center axis',
    audioSpec: 'Clean studio air swell & subtle sub-bass tension build',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Spine Silver', hex: '#D4D7DC' },
      { name: 'Editorial Slate', hex: '#4B4F57' },
      { name: 'Covert Matte', hex: '#14161A' },
    ],
  },
  {
    id: 'fc-act-2',
    number: '02',
    title: 'Opposing Mag Entry · Top Drop & Bottom Rise',
    start: 1.0,
    end: 2.85,
    summary:
      '1.00–2.85s · Left 3/4 deep-dish Fuel Covert D694 drops from the top with weighty alloy inertia and dynamic floor shadow. Staggered 0.30s later, the right 1024px HD straight-front Covert D694 rises cleanly from the bottom rolling into dead-upright alignment.',
    cameraSpec: 'Opposing vertical vector motion (Top → Floor vs Bottom → Floor) with real photography',
    easingSpec: 'Weighted gravity deceleration + micro cushion settle & height-coupled floor shadow tightening',
    shapeSpec: 'Real photographic Fuel Covert D694 pair (auto-cutout 3/4 profile + 1024px HD front master)',
    audioSpec: 'Deep sub-bass thud on left mag landing (1.66s) + sleek metallic lock click on right mag (2.18s)',
    swatches: [
      { name: 'Covert Matte Black', hex: '#14161A' },
      { name: 'Chrome Lug Glint', hex: '#F2F5F9' },
      { name: 'Contact Shadow', hex: '#23262B' },
      { name: 'Gallery White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'fc-act-3',
    number: '03',
    title: 'Editorial Poster Hold · Typography & Sheen',
    start: 2.85,
    end: 5.65,
    summary:
      '2.85–5.65s · Rotated FUEL top-right brand lockup and COVERT SERIES / BY FUEL OFF-ROAD WHEELS bottom-left credit lock crisply against the giant D694 spine while a soft studio sheen glides across both mags.',
    cameraSpec: 'Crisp editorial hero composition with subtle optical breath',
    easingSpec: 'Masked directional typographic wipe + smooth softbox specular pass (3.35s – 4.75s)',
    shapeSpec: 'Exact Swiss automotive poster geometry matching the reference vertical lockup',
    audioSpec: 'Clean driving groove holding confident brand authority',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Brand Charcoal', hex: '#4B4F57' },
      { name: 'Credit Grey', hex: '#818690' },
      { name: 'Spine Silver', hex: '#D4D7DC' },
    ],
  },
  {
    id: 'fc-act-4',
    number: '04',
    title: 'Seamless Transition · Left Drops & Right Zooms',
    start: 5.65,
    end: 7.35,
    summary:
      '5.65–7.35s · Left 3/4 mag drops cleanly out the bottom and Scene 1 copy clears away, while the right HD Fuel Covert D694 NEVER leaves—zooming continuously up until its outer beadlock ring touches both the top and bottom of the frame as half the wheel glides past the right edge.',
    cameraSpec: 'Continuous zoom push (43% W → 99% H diameter) sliding axle cleanly onto right border',
    easingSpec: 'Silky quintic in-out camera zoom coupled with left-mag gravity departure',
    shapeSpec: '1024×1024 super-resolved straight-front Covert D694 expanding seamlessly into full-height macro',
    audioSpec: 'Descending air drop on left mag + deep cinematic zoom swell into macro detail reveal',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Beadlock Matte', hex: '#181B20' },
      { name: 'Chrome Lug', hex: '#F4F7FB' },
      { name: 'Soft Macro Halo', hex: '#D4D8DF' },
    ],
  },
  {
    id: 'fc-act-5',
    number: '05',
    title: 'Half-Moon Macro Detail Spin & Clean Exit',
    start: 7.35,
    end: FUEL_COVERT_DURATION,
    summary:
      '7.35–13.50s · A colossal half-circle of the Fuel Covert D694 touches top and bottom of the screen and spins slowly (~24°/s) so every beadlock pocket, hex bolt, debossed FUEL logo, split-Y spoke bevel, chrome lug nut, and valve stem glides past in razor-sharp macro—before sliding cleanly off for a seamless loop.',
    cameraSpec: 'Full-height 180° half-moon macro detail showcase with subtle left-margin vertical spec caption',
    easingSpec: 'Silky continuous slow spin (~135° total) + subtle softbox sheen pass & optional loop exit',
    shapeSpec: 'Every real beadlock pocket, hex bolt, spoke bevel, lug nut & silver F-shield at full screen height',
    audioSpec: 'Deep automotive groove & crystalline studio sheen resolving cleanly at 13.50s',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Covert Matte Black', hex: '#14161A' },
      { name: 'Silver F-Shield', hex: '#E8EDF3' },
      { name: 'Editorial Slate', hex: '#555A64' },
    ],
  },
];

export function getActiveFuelCovertAct(timeSec: number): ActDefinition {
  const t = ((timeSec % FUEL_COVERT_DURATION) + FUEL_COVERT_DURATION) % FUEL_COVERT_DURATION;
  for (let i = FUEL_COVERT_ACTS.length - 1; i >= 0; i--) {
    if (t >= FUEL_COVERT_ACTS[i].start) {
      return FUEL_COVERT_ACTS[i];
    }
  }
  return FUEL_COVERT_ACTS[0];
}
