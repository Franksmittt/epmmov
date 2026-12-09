import { ActDefinition } from './timeline';

// Standalone 6.70-second Studio Canyon 3D Hero Wheel Intro (402 frames @ 60fps)
// Built specifically around the Fuel Off-Road COVERT D694 (Matte Black) wheel.
export const VARIANT_WHEEL_DURATION = 6.7;
export const VARIANT_WHEEL_TOTAL_FRAMES = 402;

export const VARIANT_WHEEL_REFERENCE_URL =
  '/assets/aistudio/From_Klickpin.com-_65_Quick_Solo_Travel_Tips-pin-id-765612005450431130_ddb19f08.mp4';

// Exact real-world Fuel Off-Road Covert D694 transparent front-face asset uploaded by the user
export const FUEL_COVERT_DEFAULT_FRONT_URL =
  '/assets/aistudio/COVERT-BLACK-3-removebg-preview_x626_2x__1__761e25bf.png';

export type VariantWheelSlotKey = 'frontFace';

export type VariantWheelImages = Partial<Record<VariantWheelSlotKey, HTMLImageElement | null>>;
export type VariantWheelUrls = Partial<Record<VariantWheelSlotKey, string | null>>;

export interface VariantWheelSlotMeta {
  key: VariantWheelSlotKey;
  label: string;
  accentHex: string;
  roleHint: string;
}

export const VARIANT_WHEEL_SLOTS: VariantWheelSlotMeta[] = [
  {
    key: 'frontFace',
    label: 'Custom Mag · Straight Front Face (PNG / JPG)',
    accentHex: '#38bdf8',
    roleHint:
      'Default is your Fuel Covert D694 Matte Black PNG. Upload any other dead-on front wheel photo to swap all 3 spinning 3D wheels instantly.',
  },
];

export type WheelSpokeFinish = 'matte-black' | 'satin-gunmetal' | 'matte-bronze' | 'machined-silver';
export type WheelLipFinish = 'matte-black' | 'satin-black' | 'gloss-black' | 'chrome';

export interface VariantWheelLayerFlags {
  mirroredFrameRims: boolean;
  hardwareBolts: boolean;
  studioReflections: boolean;
  typographyOverlay: boolean;
  autoKnockoutWhiteBg: boolean;
}

export const DEFAULT_VARIANT_WHEEL_LAYERS: VariantWheelLayerFlags = {
  mirroredFrameRims: true,
  hardwareBolts: true,
  studioReflections: true,
  typographyOverlay: true,
  autoKnockoutWhiteBg: true,
};

export interface VariantWheelCustomCopy {
  brandName: string;
  modelCode: string;
  collectionName: string;
  subCredit: string;
  spokeFinish: WheelSpokeFinish;
  lipFinish: WheelLipFinish;
}

export const DEFAULT_VARIANT_WHEEL_COPY: VariantWheelCustomCopy = {
  brandName: 'FUEL',
  modelCode: 'COVERT // D694',
  collectionName: 'MATTE BLACK · 6-LUG',
  subCredit: 'BY FUEL OFF-ROAD WHEELS',
  spokeFinish: 'matte-black',
  lipFinish: 'matte-black',
};

export const VARIANT_WHEEL_ACTS: ActDefinition[] = [
  {
    id: 'vw-act-1',
    number: '01',
    title: 'Studio Canyon · 3D Hero Wheel Intro',
    start: 0.0,
    end: VARIANT_WHEEL_DURATION,
    summary:
      '0.00–6.70s · Dedicated standalone 9:16 intro built around the Fuel Off-Road Covert D694 Matte Black wheel. Opens in a crisp architectural white studio canyon framed top & bottom by giant mirrored slowly rotating 3D Covert rims as the center hero wheel pushes forward (26% → 70% width), turning from deep-dish right-3/4 (+68°) through dead-on straight front (3.50s) to aggressive left-3/4 (-48°) across depth-occluded FUEL COVERT // D694 typography.',
    cameraSpec: '9:16 Three.js PerspectiveCamera (35° FOV) with 3 synchronized 3D Fuel Covert D694 assemblies',
    easingSpec: 'Continuous linear-smoothed push-in & yaw sweep (+68° → 0° → -48°) + mirrored top/bottom rim counter-spin',
    shapeSpec: 'Photogrammetric 3D deep-concave Fuel Covert D694: 20-pocket beadlock ring, 22 hex bolts, 10 volumetric split-Y spokes, 6 chrome lug nuts, protruding F-shield center cap & chrome valve stem',
    audioSpec: '0.00–6.70s reference intro: "This is the dopamine..." vocal build slamming into the 2.20s 125-BPM bass-house drop',
    swatches: [
      { name: 'Studio White', hex: '#EEF2F5' },
      { name: 'Covert Matte Black', hex: '#16181C' },
      { name: 'Chrome Lug & Valve', hex: '#E4EAF0' },
      { name: 'Architectural Ink', hex: '#0A0B0D' },
    ],
  },
];

export function getActiveVariantWheelAct(_timeSec: number): ActDefinition {
  return VARIANT_WHEEL_ACTS[0];
}
