import { ActDefinition } from './timeline';

// 14.50-second (870 frames @ 60fps) Editorial Automotive Reel for Team A-Line DESTINY (BKMF)
// Structure: INTRO + 3 MAIN SCENES (Outro intentionally left open for the user!)
// - INTRO   (0.00–2.85s): Obsidian Dark Spec Sheet + Rising White-Ink Blueprint (PUR RS44 aesthetic)
// - SCENE 1 (2.85–6.75s): Gallery-White Studio Poster + Live Ink-to-Alloy Laser Morph (SENA // 2P aesthetic)
// - SCENE 2 (6.75–10.65s): Swiss Brutalist Spec Wall, Mirrored Echo Rim & Ink X-Ray Pulse (RIAN // 2P aesthetic)
// - SCENE 3 (10.65–14.50s): Ink Aperture Match-Cut onto Fitted Black Golf Street Shot (clean hero hold at end)
export const ALINE_DESTINY_DURATION = 14.5;
export const ALINE_DESTINY_TOTAL_FRAMES = 870;

export const ALINE_DESTINY_PHOTO_URL =
  '/assets/aistudio/Gemini_Generated_Image_6x5kms6x5kms6x5k__1__6fac7201.png';
export const ALINE_DESTINY_INK_URL =
  '/assets/aistudio/54316e1d-72d4-4af2-9fd5-291f12400bc1_a2164980.webp';
export const ALINE_DESTINY_CAR_URL =
  '/assets/aistudio/73817e38-d560-43df-aec1-08a4f638b503_170085a4.webp';
export const ALINE_DESTINY_REF_POSTER_URL = '/assets/aistudio/image_f9b16d8f.png';
export const ALINE_DESTINY_AUDIO_URL =
  '/assets/aistudio/From_Klickpin.com-_65_Quick_Solo_Travel_Tips-pin-id-765612005450431130_ddb19f08.mp4';

export type AlineDestinySlotKey = 'wheelPhoto' | 'wheelInk' | 'carFitted';
export type AlineDestinyImages = Partial<Record<AlineDestinySlotKey, HTMLImageElement | null>>;
export type AlineDestinyUrls = Partial<Record<AlineDestinySlotKey, string | null>>;

export interface AlineDestinySlotMeta {
  key: AlineDestinySlotKey;
  label: string;
  accentHex: string;
  roleHint: string;
}

export const ALINE_DESTINY_SLOTS: AlineDestinySlotMeta[] = [
  {
    key: 'wheelPhoto',
    label: 'Original Mag Photo (BKMF)',
    accentHex: '#e5e7eb',
    roleHint:
      '2K transparent Team A-Line Destiny Black Machine Face photo revealed live through the diagonal laser wipe.',
  },
  {
    key: 'wheelInk',
    label: 'Ink / Blueprint Drawing',
    accentHex: '#38bdf8',
    roleHint:
      'Pixel-aligned high-contrast ink illustration powering the obsidian intro, Scene 1 morph, and Scene 2 X-ray pulse.',
  },
  {
    key: 'carFitted',
    label: 'Fitted On-Car Street Shot',
    accentHex: '#ef4444',
    roleHint:
      'Real low-angle street photograph of the Team A-Line Destiny BKMF bolted on the car for the Scene 3 reveal.',
  },
];

export interface AlineDestinyLayerFlags {
  obsidianIntro: boolean;
  inkToAlloyLaser: boolean;
  swissKineticBackdrop: boolean;
  blueprintXrayPulse: boolean;
  streetMatchCut: boolean;
  streetSpecHud: boolean;
  studioSheenSweep: boolean;
}

export const DEFAULT_ALINE_DESTINY_LAYERS: AlineDestinyLayerFlags = {
  obsidianIntro: true,
  inkToAlloyLaser: true,
  swissKineticBackdrop: true,
  blueprintXrayPulse: true,
  streetMatchCut: true,
  streetSpecHud: true,
  studioSheenSweep: true,
};

export interface AlineDestinyCustomCopy {
  brandName: string;
  modelName: string;
  finishCode: string;
  finishLabel: string;
  designSpec: string;
  fitmentBar: string;
  streetTag: string;
}

export const DEFAULT_ALINE_DESTINY_COPY: AlineDestinyCustomCopy = {
  brandName: 'TEAM A-LINE',
  modelName: 'DESTINY',
  finishCode: 'BKMF',
  finishLabel: 'BLACK MACHINE FACE',
  designSpec: 'SPLIT 5-SPOKE · DIAMOND-CUT ALLOY',
  fitmentBar: '4-HOLE  |  5-HOLE  |  MULTI-PCD  |  BKMF',
  streetTag: 'FITTED · STREET SPEC',
};

export const ALINE_DESTINY_ACTS: ActDefinition[] = [
  {
    id: 'ad-act-1',
    number: '00',
    title: 'INTRO · Obsidian Spec Sheet & Blueprint Rise',
    start: 0.0,
    end: 2.85,
    summary:
      '0.00–2.85s · Pitch-black luxury spec intro inspired by editorial forged-wheel sheets: centered TEAM A-LINE / DESTINY / BKMF typography locks in above the white-on-black ink drawing emerging from darkness, before an architectural vertical shutter wipes into gallery white.',
    cameraSpec: 'Vertical architectural rise with micro scale breath + bottom-to-top shutter inversion',
    easingSpec: 'Quartic deceleration on spec stack + smooth blueprint scan highlight sweep',
    shapeSpec: '2K white-ink Team A-Line Destiny illustration emerging monumentally from obsidian',
    audioSpec: 'Deep sub-bass swell, crystalline spec clicks & crisp vertical shutter inversion hit',
    swatches: [
      { name: 'Obsidian Black', hex: '#060709' },
      { name: 'Blueprint White', hex: '#F4F6FA' },
      { name: 'A-Line Crimson', hex: '#D9262E' },
      { name: 'Spec Silver', hex: '#8E95A2' },
    ],
  },
  {
    id: 'ad-act-2',
    number: '01',
    title: 'SCENE 1 · Ink-to-Alloy Laser Reveal',
    start: 2.85,
    end: 6.75,
    summary:
      '2.85–6.75s · Pure gallery-white studio poster: the charcoal ink illustration lands with a crisp angled cast shadow, then a glowing 24° diamond-cut laser beam sweeps across the rim—materializing the drawing pixel-for-pixel into the real 2K Black Machine Face photograph above bold DESTINY // BKMF typography.',
    cameraSpec: 'Clean gallery-white vertical poster with directional studio floor shadow & laser pass',
    easingSpec: 'Weighted settle (2.85–3.50s) + silky quintic diagonal laser morph (3.60–5.20s)',
    shapeSpec: '1:1 pixel-registered Ink Drawing → Real 2K Diamond-Cut Photo transformation',
    audioSpec: 'Weighty alloy touchdown + sweeping metallic diamond-cut lathe laser shimmer',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Gloss Barrel', hex: '#14161A' },
      { name: 'Machined Face', hex: '#E4E8EE' },
      { name: 'A-Line Red Cap', hex: '#CF242C' },
    ],
  },
  {
    id: 'ad-act-3',
    number: '02',
    title: 'SCENE 2 · Swiss Brutalist Spec Wall & X-Ray Pulse',
    start: 6.75,
    end: 10.65,
    summary:
      '6.75–10.65s · Monumental cropped DESTINY // BKMF typography glides in parallax physically behind the transparent split 5-spoke rim while a mirrored echo wheel peeks up from the bottom border. A sleek ink-blueprint X-ray ring pulses across the machined spokes before snapping into the street match-cut.',
    cameraSpec: 'Depth-occluded Swiss marquee parallax + mirrored bottom echo rim + radial X-ray wave',
    easingSpec: 'Silky opposing typographic drift + crisp radial blueprint scan ring (7.85–9.35s)',
    shapeSpec: 'Transparent 2K photo layered over giant cropped charcoal & silver architectural type',
    audioSpec: 'Punchy architectural transition slam + sonar-like blueprint X-ray shimmer',
    swatches: [
      { name: 'Gallery White', hex: '#FFFFFF' },
      { name: 'Header Charcoal', hex: '#1C1F24' },
      { name: 'Silver Backplate', hex: '#C6CBD2' },
      { name: 'Vertical Spec Ink', hex: '#3A3E46' },
    ],
  },
  {
    id: 'ad-act-4',
    number: '03',
    title: 'SCENE 3 · Fitted on the Street (Ready for Outro)',
    start: 10.65,
    end: ALINE_DESTINY_DURATION,
    summary:
      '10.65–14.50s · An ink-blueprint flash locks directly onto the wheel hub and bursts open via a radial shutter iris into the real low-angle street photograph of the Team A-Line Destiny BKMF bolted on the slammed black Golf—gliding smoothly to a crisp hero hold at 14.50s ready for your outro.',
    cameraSpec: 'Hub-anchored radial aperture match-cut + weighty low-angle street push-out (1.13 → 1.015)',
    easingSpec: 'Snap iris unlock (10.65–11.35s) + luxury automotive deceleration into clean end hold',
    shapeSpec: 'Full-bleed 9:16 real street photography with minimal sky-zone editorial stamp (no outro)',
    audioSpec: 'Deep pneumatic street drop impact + subtle alloy glint settling cleanly at 14.50s',
    swatches: [
      { name: 'Asphalt Slate', hex: '#23262B' },
      { name: 'Overcast Sky', hex: '#F3F4F6' },
      { name: 'Machined Silver', hex: '#DCE1E8' },
      { name: 'A-Line Crimson', hex: '#D9262E' },
    ],
  },
];

export function getActiveAlineDestinyAct(timeSec: number): ActDefinition {
  const t = ((timeSec % ALINE_DESTINY_DURATION) + ALINE_DESTINY_DURATION) % ALINE_DESTINY_DURATION;
  for (let i = ALINE_DESTINY_ACTS.length - 1; i >= 0; i--) {
    if (t >= ALINE_DESTINY_ACTS[i].start) {
      return ALINE_DESTINY_ACTS[i];
    }
  }
  return ALINE_DESTINY_ACTS[0];
}
