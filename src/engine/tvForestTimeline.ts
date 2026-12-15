import { ActDefinition } from './timeline';

export const TV_FOREST_DURATION = 14.0; // 0–10.30s surreal CRT forest noise + collapse -> 10.30–14.00s real Power Plus 652 reveal
export const TV_FOREST_FPS = 60;
export const TV_FOREST_TOTAL_FRAMES = Math.round(TV_FOREST_DURATION * TV_FOREST_FPS);

export const TV_FOREST_REFERENCE_URL =
  '/assets/aistudio/1f5972a011e60e50e4576e848856da08_720w_8057b7fc.mp4';

export const TV_FOREST_PRODUCT_IMAGE_URL = '/assets/power_plus_652.png';

export const TV_FOREST_ACTS: ActDefinition[] = [
  {
    id: 'tvf-act-1',
    number: '01',
    title: 'So Many Options · Entering the TV Forest',
    start: 0.0,
    end: 3.4,
    summary:
      'Opens on a hypnotic slow 3D Steadicam dolly into a dark, misty ancient forest where 58 vintage 1980s CRT televisions hang from gnarled mossy branches and lie tumbled across wet roots—every convex glass screen flickering live in high-contrast monochrome with competing battery shop claims ("WE\'RE #1!!", "CHEAPEST!!", "MEGA SALE!!").',
    cameraSpec: 'Continuous slow Steadicam 3D forward dolly with organic gentle handheld float down the misty tree corridor.',
    easingSpec: 'Constant cinematic velocity with true 1/Z perspective projection and volumetric fog attenuation.',
    shapeSpec: 'Photorealistic mossy forest corridors, 3 chroma-keyed vintage CRT TV housings, convex glass glare, and phosphor bloom.',
    audioSpec: 'Deep eerie twilight sub-bass drone layered with muffled competing vintage TV static chatter and 60Hz tube hum.',
    swatches: [
      { name: 'Forest Mist', hex: '#7E919A' },
      { name: 'CRT Phosphor', hex: '#ECF4F8' },
      { name: 'Wet Moss', hex: '#1F301E' },
      { name: 'Charcoal Bark', hex: '#0D100F' },
    ],
  },
  {
    id: 'tvf-act-2',
    number: '02',
    title: 'Everybody Claims They\'re The Best',
    start: 3.4,
    end: 6.8,
    summary:
      'The camera glides deeper through the forest as the competing advertisements escalate into overwhelming noise—flashing monochrome talking heads, starburst promo badges, and scrolling hype banners ("CLAIMING THIS", "CLAIMING THAT", "BLAH BLAH", "TRUST US!!") illuminating the damp dark bark in cold flickering phosphor light.',
    cameraSpec: 'Deepening 3D corridor dolly passing close beside foreground root-buried CRT sets and overhanging tree trunks.',
    easingSpec: 'Accelerating broadcast channel-flicker cadence with rolling 60Hz scanline hum bars and static snow bursts.',
    shapeSpec: '58 depth-sorted 3D CRT televisions across far mist, mid-trunk branches, and mossy foreground floor.',
    audioSpec: 'Intensifying overlapping vintage AM broadcast chatter, glitching VHF static bursts, and rising atmospheric swell.',
    swatches: [
      { name: 'Static White', hex: '#F1F5F9' },
      { name: 'Mist Slate', hex: '#5D707A' },
      { name: 'Tube Charcoal', hex: '#16191D' },
      { name: 'Deep Pine', hex: '#131D15' },
    ],
  },
  {
    id: 'tvf-act-3',
    number: '03',
    title: 'Let\'s Make It Easy For You',
    start: 6.8,
    end: 9.2,
    summary:
      'Locks straight onto a solitary hero CRT television dead-center in the misty corridor as all 57 surrounding noisy forest TVs power down one-by-one into dark silent glass—silencing the hype until only the clear hero screen remains: "LET\'S MAKE IT EASY FOR YOU."',
    cameraSpec: 'Smooth deliberate push-in locking dead-center onto the hero CRT television bezel.',
    easingSpec: 'Cascading back-to-front CRT power-off sequence with crisp white horizontal-collapse flashes.',
    shapeSpec: 'Straight-on vintage Model TV-2080 CRT housing emerging cleanly from the quieted dark forest mist.',
    audioSpec: 'Sequential mechanical TV power-switch relay clicks silencing the forest static into hushed clarity.',
    swatches: [
      { name: 'Hero Phosphor', hex: '#FFFFFF' },
      { name: 'Power Yellow', hex: '#F5D016' },
      { name: 'Quiet Fog', hex: '#2B363C' },
      { name: 'Midnight Bark', hex: '#080A0C' },
    ],
  },
  {
    id: 'tvf-act-4',
    number: '04',
    title: 'CRT Power-Off Collapse & 600 CCA Ignition',
    start: 9.2,
    end: 10.3,
    summary:
      'The hero CRT tube snaps shut in an iconic vintage horizontal white-line collapse into a single glowing phosphor dot, holds a beat of dead silence, then detonates in a blazing Power Plus Yellow 600 CCA high-voltage arc straight into pure full-color studio clarity.',
    cameraSpec: 'Locked dead-center macro hold erupting outward on the 9.85s voltage flash.',
    easingSpec: 'Exponential vertical tube collapse (0.28s) → dot decay → sharp electric ignition flash.',
    shapeSpec: 'Horizontal phosphor line collapse, central glowing cathode point, and multi-pass additive yellow lightning surge.',
    audioSpec: 'Classic CRT downward tube-collapse chirp, silent beat, and crisp high-torque ignition spark drop.',
    swatches: [
      { name: 'Cathode White', hex: '#FFFFFF' },
      { name: 'Ignition Yellow', hex: '#F5D016' },
      { name: 'Void Black', hex: '#040507' },
      { name: 'Arc Glow', hex: '#FDE047' },
    ],
  },
  {
    id: 'tvf-act-5',
    number: '05',
    title: 'Power Plus 652 · Zero Noise, Real Proof',
    start: 10.3,
    end: TV_FOREST_DURATION,
    summary:
      'Clears all the noise into an authoritative obsidian studio reveal of the actual real-color Power Plus 652 car battery photo—featuring Toyota Hilux (Petrol) & Ford Ranger (Diesel) fitment, SKU 652 · 70Ah · 600 CCA · 24 Months Warranty, R 1 950.00 pricing, and Call 010 109 6211 / WhatsApp Quote CTAs.',
    cameraSpec: 'Clean authoritative studio packshot reveal with subtle golden rim sweep and zero distraction.',
    easingSpec: 'Smooth cubic-out gallery card entry with staggered tabular spec and CTA lockup.',
    shapeSpec: 'Actual full-color Power Plus 652 PNG framed on obsidian studio surface with Power Plus Yellow accents.',
    audioSpec: 'Warm authoritative automotive sub-bass power chord resolving cleanly after the ignition snap.',
    swatches: [
      { name: 'Power Plus Yellow', hex: '#F5D016' },
      { name: 'Obsidian Stage', hex: '#0A0B0D' },
      { name: 'Studio White', hex: '#FFFFFF' },
      { name: 'Slate Spec', hex: '#A1A1AA' },
    ],
  },
];

export interface TvForestLayerFlags {
  forestCorridor: boolean;
  crtForestSets: boolean;
  noisyBroadcasts: boolean;
  phosphorGlowAndFog: boolean;
  narrativeTitles: boolean;
  productReveal: boolean;
}

export const DEFAULT_TV_FOREST_LAYERS: TvForestLayerFlags = {
  forestCorridor: true,
  crtForestSets: true,
  noisyBroadcasts: true,
  phosphorGlowAndFog: true,
  narrativeTitles: true,
  productReveal: true,
};

export interface TvForestCustomCopy {
  act1Headline: string;
  act1Subline: string;
  act2Headline: string;
  act2Subline: string;
  act3Headline: string;
  act3Subline: string;
  brandName: string;
  categoryLine: string;
  productTitle: string;
  skuCode: string;
  capacity: string;
  cca: string;
  warranty: string;
  fitsLine: string;
  priceText: string;
  phoneText: string;
  whatsappText: string;
  accentHex: string;
}

export const DEFAULT_TV_FOREST_COPY: TvForestCustomCopy = {
  act1Headline: 'SO MANY OPTIONS.',
  act1Subline: "Every shop shouting they're #1.",
  act2Headline: "EVERYBODY CLAIMS THEY'RE THE BEST.",
  act2Subline: 'Claiming this. Claiming that. Endless noise.',
  act3Headline: "LET'S MAKE IT EASY FOR YOU.",
  act3Subline: 'NO HYPE · JUST 600 CCA PROOF',
  brandName: 'POWER PLUS',
  categoryLine: 'STANDARD AUTOMOTIVE',
  productTitle: 'Power Plus 652 · Car Battery (70Ah)',
  skuCode: '652',
  capacity: '70Ah',
  cca: '600 CCA',
  warranty: '24 Months',
  fitsLine: 'Fits: Toyota Hilux (Petrol), Ford Ranger (Diesel)',
  priceText: 'R 1 950.00',
  phoneText: 'Call 010 109 6211',
  whatsappText: 'WhatsApp Quote',
  accentHex: '#F5D016',
};

export function getActiveTvForestAct(timeSec: number): ActDefinition {
  const t = ((timeSec % TV_FOREST_DURATION) + TV_FOREST_DURATION) % TV_FOREST_DURATION;
  for (let i = TV_FOREST_ACTS.length - 1; i >= 0; i--) {
    if (t >= TV_FOREST_ACTS[i].start) return TV_FOREST_ACTS[i];
  }
  return TV_FOREST_ACTS[0];
}
